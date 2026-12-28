import AVFoundation
import Speech

/// Nhận giọng nói tiếng Đức. Nếu iPhone có gói tiếng Đức thì chạy ngay trên máy, không cần mạng.
final class SpeechBridge {
    /// Nhận một đối tượng JSON: {text}, {error} hoặc {end}.
    var send: (String) -> Void = { _ in }

    private let engine = AVAudioEngine()
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
    private var wanted = false
    private var heard = false

    func start() {
        guard !wanted else { return }
        wanted = true
        heard = false
        SFSpeechRecognizer.requestAuthorization { status in
            AVAudioSession.sharedInstance().requestRecordPermission { micAllowed in
                DispatchQueue.main.async {
                    guard self.wanted else { return self.finish() }
                    status == .authorized && micAllowed ? self.listen() : self.finish(error: "not-allowed")
                }
            }
        }
    }

    func stop() {
        guard wanted else { return emit(["end": true]) }
        guard let request else { wanted = false; return } // đang hỏi quyền, start() sẽ kết thúc
        if engine.isRunning {
            engine.stop()
            engine.inputNode.removeTap(onBus: 0)
        }
        request.endAudio()
        // Bình thường kết quả cuối đến ngay; nếu không thì tự kết thúc.
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) { [weak self] in
            if self?.request === request { self?.finish() }
        }
    }

    private func listen() {
        guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "de-DE")) else {
            return finish(error: "language-not-supported")
        }
        guard recognizer.isAvailable else { return finish(error: "network") }
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        request.requiresOnDeviceRecognition = recognizer.supportsOnDeviceRecognition
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .measurement, options: [.duckOthers, .defaultToSpeaker])
            try session.setActive(true)
            let format = engine.inputNode.outputFormat(forBus: 0)
            guard format.sampleRate > 0, format.channelCount > 0 else { return finish(error: "audio-capture") }
            engine.inputNode.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in request.append(buffer) }
            engine.prepare()
            try engine.start()
        } catch {
            return finish(error: "audio-capture")
        }
        self.request = request
        task = recognizer.recognitionTask(with: request) { [weak self] result, error in
            DispatchQueue.main.async {
                guard let self, self.request === request else { return }
                if let result {
                    self.heard = true
                    self.emit(["text": result.bestTranscription.formattedString])
                }
                if result?.isFinal == true { return self.finish() }
                if error != nil { self.finish(error: self.heard ? nil : "no-speech") }
            }
        }
    }

    private func finish(error: String? = nil) {
        if engine.isRunning { engine.stop() }
        engine.inputNode.removeTap(onBus: 0)
        task?.cancel()
        task = nil
        request = nil
        wanted = false
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
        var event: [String: Any] = ["end": true]
        if let error { event["error"] = error }
        emit(event)
    }

    private func emit(_ event: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: event) else { return }
        send(String(decoding: data, as: UTF8.self))
    }
}

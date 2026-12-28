import Foundation

/// Đoạn mã chạy trước mã của trang. Trang web giữ nguyên, không cần biết mình đang ở trong app.
enum Scripts {
    static let key = "deA2.v1" // trùng KEY trong src/web/lib.js

    static func start(saved: String?) -> String {
        let data = try! JSONSerialization.data(withJSONObject: [saved ?? ""])
        let literal = String(decoding: data, as: UTF8.self)
        return """
        (() => {
          const KEY = '\(key)', saved = \(literal)[0], post = (n, m) => webkit.messageHandlers[n].postMessage(m);
          if (saved && !localStorage.getItem(KEY)) localStorage.setItem(KEY, saved);
          const set = Storage.prototype.setItem;
          Storage.prototype.setItem = function (k, v) {
            if (k === KEY) post('tienDo', String(v));
            return set.call(this, k, v);
          };
          // Nhận giọng nói của iOS, cùng cách gọi với SpeechRecognition của trình duyệt.
          let live = null;
          window.SpeechRecognition = class {
            start() { if (live) throw new Error('busy'); live = this; post('giongNoi', 'start'); }
            stop() { post('giongNoi', 'stop'); }
            abort() { this.stop(); }
          };
          window.__giongNoi = e => {
            const r = live;
            if (!r) return;
            if (e.text !== undefined) r.onresult?.({ results: [[{ transcript: e.text }]] });
            if (e.error) r.onerror?.({ error: e.error });
            if (e.end) { live = null; r.onend?.(); }
          };
        })();
        """
    }
}

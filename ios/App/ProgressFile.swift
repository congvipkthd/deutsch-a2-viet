import Foundation

/// Bản sao tiến độ học trong Application Support. iOS có thể dọn localStorage khi máy đầy;
/// tệp này thì không bị dọn và nằm trong bản sao lưu iCloud của iPhone.
final class ProgressFile {
    private let url: URL
    private let queue = DispatchQueue(label: "tien-do")

    init(name: String = "tien-do.json") {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        url = dir.appendingPathComponent(name)
    }

    func read() -> String? { queue.sync { try? String(contentsOf: url, encoding: .utf8) } }

    func write(_ json: String) {
        guard json.hasPrefix("{") else { return }
        queue.async { [url] in try? Data(json.utf8).write(to: url, options: .atomic) }
    }
}

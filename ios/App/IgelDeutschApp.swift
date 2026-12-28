import SwiftUI
import AVFoundation

/// Vỏ iOS của Igel Deutsch. Toàn bộ bài học nằm trong thư mục `web` của app (chép từ docs/igel/ khi dựng),
/// nên app chạy ngay từ lần mở đầu mà không cần mạng.
@main
struct IgelDeutschApp: App {
    init() {
        // Bài nghe vẫn phát khi iPhone gạt chế độ im lặng.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
    }

    var body: some Scene {
        WindowGroup {
            WebScreen().ignoresSafeArea()
        }
    }
}

struct WebScreen: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> WebController { WebController() }
    func updateUIViewController(_ controller: WebController, context: Context) {}
}

import UIKit
import WebKit

/// Mở giao diện web nằm trong app và nối nó với phần chỉ iOS mới có: giữ tiến độ, nhận giọng nói, micro.
final class WebController: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler {
    static let home = URL(string: "\(BundleFiles.scheme)://app/index.html")!

    private(set) var web: WKWebView!
    private let progress: ProgressFile
    private let speech = SpeechBridge()

    init(progress: ProgressFile = ProgressFile()) {
        self.progress = progress
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { fatalError("Không dùng storyboard") }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleFiles(), forURLScheme: BundleFiles.scheme)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let content = config.userContentController
        content.add(WeakHandler(self), name: "tienDo")
        content.add(WeakHandler(self), name: "giongNoi")
        content.addUserScript(WKUserScript(source: Scripts.start(saved: progress.read()),
                                           injectionTime: .atDocumentStart, forMainFrameOnly: true))

        web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false // trang tự cuộn bên trong
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.122, green: 0.478, blue: 0.361, alpha: 1)
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true
        #endif
        view = web

        speech.send = { [weak self] event in self?.web.evaluateJavaScript("window.__giongNoi(\(event))") }
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.load(URLRequest(url: Self.home))
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.name {
        case "tienDo":
            if let json = message.body as? String { progress.write(json) }
        case "giongNoi":
            message.body as? String == "start" ? speech.start() : speech.stop()
        default:
            break
        }
    }

    // iOS đã hỏi quyền micro một lần; không để trang hỏi thêm lần nữa.
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                 initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                 decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(type == .microphone && origin.protocol == BundleFiles.scheme ? .grant : .deny)
    }

    // Liên kết ra ngoài mở bằng Safari, không mở trong app.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, let scheme = url.scheme else { return decisionHandler(.cancel) }
        if scheme == BundleFiles.scheme || scheme == "about" || scheme == "blob" { return decisionHandler(.allow) }
        if scheme == "https" { UIApplication.shared.open(url) }
        decisionHandler(.cancel)
    }

    // iOS có thể dừng trang khi thiếu bộ nhớ; tải lại, tiến độ vẫn còn.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: Self.home))
    }
}

/// WKUserContentController giữ chặt đối tượng nhận tin, nên đi qua một lớp tham chiếu yếu.
private final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}

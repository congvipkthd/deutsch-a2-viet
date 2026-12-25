package io.github.congvipkthd.deutscha2;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Map;

/** Mở bản web nằm sẵn trong APK, đọc hoàn toàn từ assets nên không cần mạng. */
public class MainActivity extends Activity {
    // Tên miền Google dành riêng cho nội dung trong app. Đổi địa chỉ này sẽ làm mất tiến độ đã lưu.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final int XIN_THU_AM = 1, XIN_NHAN_GIONG = 2;
    private static final Map<String, String> KIEU = Map.of(
            "html", "text/html", "js", "text/javascript", "css", "text/css", "json", "application/json",
            "mp3", "audio/mpeg", "woff2", "font/woff2", "png", "image/png");

    private WebView web;
    private PermissionRequest choThuAm;
    private SpeechRecognizer mic;
    private String micLang;
    private boolean micDung;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        boolean toi = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        int nen = Color.parseColor(toi ? "#15140F" : "#FFFFFF");
        // Dải trên vàng như đầu trang, dải dưới cùng màu thanh điều hướng của app
        View tren = new View(this), duoi = new View(this);
        tren.setBackgroundColor(getColor(R.color.dau_trang));
        duoi.setBackgroundColor(nen);
        root.setBackgroundColor(nen);
        web = new WebView(this);
        web.setBackgroundColor(nen);
        root.addView(tren, new FrameLayout.LayoutParams(-1, 0, android.view.Gravity.TOP));
        root.addView(duoi, new FrameLayout.LayoutParams(-1, 0, android.view.Gravity.BOTTOM));
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, w) -> {
                Insets b = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets k = w.getInsets(WindowInsets.Type.ime());
                int day = Math.max(b.bottom, k.bottom);
                cao(tren, b.top);
                cao(duoi, day);
                FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) web.getLayoutParams();
                p.setMargins(b.left, b.top, b.right, day);
                web.setLayoutParams(p);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Cau(), "AndroidNative");
        web.setWebViewClient(new Khach());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                boolean amThanh = r.getResources().length == 1
                        && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0]);
                if (!amThanh || !HOST.equals(r.getOrigin().getHost())) r.deny();
                else if (coQuyenMic()) r.grant(r.getResources());
                else {
                    choThuAm = r;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, XIN_THU_AM);
                }
            }
        });
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::quayLai);
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    private static void cao(View v, int h) {
        v.getLayoutParams().height = h;
        v.requestLayout();
    }

    private void quayLai() {
        if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { quayLai(); }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (mic != null) ketThucMic();
        // Dừng tiếng khi rời app
        web.evaluateJavascript("window.snd||typeof snd!=='undefined'&&snd.stop()", null);
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (mic != null) mic.destroy();
        web.destroy();
        super.onDestroy();
    }

    private boolean coQuyenMic() {
        return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] kq) {
        boolean ok = kq.length > 0 && kq[0] == PackageManager.PERMISSION_GRANTED;
        if (code == XIN_THU_AM && choThuAm != null) {
            if (ok) choThuAm.grant(choThuAm.getResources());
            else choThuAm.deny();
            choThuAm = null;
        } else if (code == XIN_NHAN_GIONG) {
            if (ok) nghe();
            else { bao("e", "not-allowed"); bao("x", ""); }
        }
    }

    /** Đọc tệp trong assets; địa chỉ lạ trả về 404 và không bao giờ ra mạng. */
    private class Khach extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            String sch = q.getUrl().getScheme();
            if (!"https".equals(sch) && !"http".equals(sch)) return null; // blob:, data:
            String path = q.getUrl().getPath();
            try {
                if (!HOST.equals(q.getUrl().getHost()) || path == null) throw new IOException();
                if (path.equals("/")) path = "/index.html";
                String kieu = KIEU.getOrDefault(path.substring(path.lastIndexOf('.') + 1), "application/octet-stream");
                boolean chu = kieu.startsWith("text/") || kieu.endsWith("json");
                return new WebResourceResponse(kieu, chu ? "utf-8" : null, 200, "OK",
                        Map.of("Cache-Control", "no-cache"), getAssets().open("web" + path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            if (HOST.equals(q.getUrl().getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, q.getUrl()));
            } catch (Exception ignored) { }
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Máy thiếu bộ nhớ có thể tắt phần hiển thị; mở lại thay vì văng app. Tiến độ đã lưu.
            finish();
            startActivity(new Intent(MainActivity.this, MainActivity.class));
            return true;
        }
    }

    /** Các hàm web gọi được. */
    private class Cau {
        @JavascriptInterface
        public boolean micOk() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }

        @JavascriptInterface
        public void micStart(String lang) {
            runOnUiThread(() -> {
                micLang = lang;
                micDung = false;
                if (coQuyenMic()) nghe();
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, XIN_NHAN_GIONG);
            });
        }

        @JavascriptInterface
        public void micStop() {
            runOnUiThread(() -> {
                micDung = true;
                if (mic != null) mic.stopListening();
            });
        }

        @JavascriptInterface
        public void copy(String t) {
            runOnUiThread(() -> getSystemService(ClipboardManager.class)
                    .setPrimaryClip(ClipData.newPlainText("Đức A2", t)));
        }
    }

    private void bao(String k, String v) {
        web.evaluateJavascript("_mic(" + JSONObject.quote(k) + "," + JSONObject.quote(v) + ")", null);
    }

    private void ketThucMic() {
        if (mic != null) { mic.destroy(); mic = null; }
        bao("x", "");
    }

    /** Nghe từng câu; câu xong thì nghe tiếp đến khi người học bấm dừng hoặc im lặng. */
    private void nghe() {
        if (mic == null) {
            mic = SpeechRecognizer.createSpeechRecognizer(this);
            mic.setRecognitionListener(new Nghe());
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, micLang)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                // Tắt mạng: dùng gói tiếng Đức đã tải trong máy, nếu có
                .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,
                        getSystemService(ConnectivityManager.class).getActiveNetwork() == null);
        mic.startListening(i);
    }

    private class Nghe implements RecognitionListener {
        private String chu(Bundle b) {
            ArrayList<String> a = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            return a == null || a.isEmpty() ? "" : a.get(0);
        }

        @Override public void onPartialResults(Bundle b) {
            String t = chu(b);
            if (!t.isEmpty()) bao("p", t);
        }

        @Override public void onResults(Bundle b) {
            String t = chu(b);
            bao("f", t);
            if (micDung || t.isEmpty()) ketThucMic();
            else nghe();
        }

        @Override public void onError(int e) {
            String m;
            switch (e) {
                case SpeechRecognizer.ERROR_NO_MATCH:
                case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: m = "no-speech"; break;
                case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: m = "not-allowed"; break;
                case SpeechRecognizer.ERROR_AUDIO: m = "audio-capture"; break;
                case SpeechRecognizer.ERROR_CLIENT:
                case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: m = "aborted"; break;
                case 12: // ERROR_LANGUAGE_NOT_SUPPORTED
                case 13: m = "language-not-supported"; break; // ERROR_LANGUAGE_UNAVAILABLE
                default: m = "network";
            }
            bao("e", m);
            ketThucMic();
        }

        @Override public void onReadyForSpeech(Bundle b) { }
        @Override public void onBeginningOfSpeech() { }
        @Override public void onRmsChanged(float r) { }
        @Override public void onBufferReceived(byte[] b) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onEvent(int t, Bundle b) { }
    }
}

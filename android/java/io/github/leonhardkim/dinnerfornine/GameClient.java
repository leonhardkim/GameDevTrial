package io.github.leonhardkim.dinnerfornine;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** https://appassets.local/ 요청만 assets/game/ 에서 답하고 나머지는 전부 막는다. */
final class GameClient extends WebViewClient {
    static final String HOST = "appassets.local";
    static final String START = "https://" + HOST + "/index.html";
    private static final String CSP =
            "default-src 'self' 'unsafe-inline' data: blob:; object-src 'none'; frame-src 'none'; form-action 'none'";

    interface Listener {
        void onPageReady(WebView view);
        void onRendererGone(WebView view);
    }

    private final AssetManager assets;
    private final Listener listener;

    GameClient(AssetManager assets, Listener listener) {
        this.assets = assets;
        this.listener = listener;
    }

    private static boolean isOurs(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPort() == -1;
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        if (!isOurs(uri)) return empty(403, "Blocked");
        if (!"GET".equals(request.getMethod())) return empty(405, "Method Not Allowed");
        String path = uri.getPath(); // 퍼센트 인코딩이 풀린 경로
        if (path == null || path.isEmpty() || path.equals("/")) path = "/index.html";
        if (path.contains("..") || path.contains("//") || path.indexOf('\\') >= 0) return empty(404, "Not Found");
        try {
            InputStream in = assets.open("game" + path);
            String mime = mime(path);
            boolean text = mime.startsWith("text/") || mime.equals("application/json") || mime.equals("image/svg+xml");
            return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", headers(), in);
        } catch (IOException e) {
            return empty(404, "Not Found");
        }
    }

    private static Map<String, String> headers() {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store"); // 앱을 업데이트한 뒤 옛 파일이 섞이지 않게
        h.put("X-Content-Type-Options", "nosniff");
        h.put("Content-Security-Policy", CSP);
        return h;
    }

    private static WebResourceResponse empty(int code, String reason) {
        return new WebResourceResponse("text/plain", "utf-8", code, reason, headers(),
                new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String path) {
        switch (path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "js":
            case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json":
            case "webmanifest": return "application/json";
            case "svg": return "image/svg+xml";
            case "woff2": return "font/woff2";
            case "png": return "image/png";
            case "webp": return "image/webp";
            case "jpg":
            case "jpeg": return "image/jpeg";
            case "ico": return "image/x-icon";
            case "ogg": return "audio/ogg";
            case "mp3": return "audio/mpeg";
            case "wasm": return "application/wasm";
            case "txt": return "text/plain";
            default: return "application/octet-stream";
        }
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        return !isOurs(request.getUrl());
    }

    @Override
    public void onPageFinished(WebView view, String url) {
        listener.onPageReady(view);
    }

    @Override
    public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
        listener.onRendererGone(view);
        return true; // 앱까지 죽지 않게 한다
    }
}

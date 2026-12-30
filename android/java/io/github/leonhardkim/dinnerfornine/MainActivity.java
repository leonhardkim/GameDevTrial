package io.github.leonhardkim.dinnerfornine;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Rect;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.window.OnBackInvokedDispatcher;

import java.util.Arrays;
import java.util.Locale;

/** 게임 화면 하나. 규칙은 전부 assets/game/ 안에 있고 여기는 껍데기만 맡는다. */
public final class MainActivity extends Activity implements GameClient.Listener {
    private static final String TAG = "DinnerForNine";
    private static final int MIN_WEBVIEW = 100;
    private static final int NIGHT = Color.rgb(0x17, 0x14, 0x33);

    private final Handler ui = new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private WebView web;
    private SaveStore saves;
    private boolean debug;
    private boolean resumed;
    private boolean webPaused;
    private boolean backPending;
    private int[] safe = new int[4]; // 위, 오른쪽, 아래, 왼쪽 (물리 px)
    private long lastCrash;
    private int crashes;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        debug = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        saves = new SaveStore(getFilesDir());
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        root = new FrameLayout(this);
        root.setBackgroundColor(NIGHT);
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            onInsets(insets);
            return insets; // WebView의 env(safe-area-inset-*)도 살도록 소비하지 않는다
        });
        root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> excludeEdgeGestures(r - l, b - t));

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        hideBars();

        if (webViewTooOld()) {
            TextView msg = new TextView(this);
            msg.setText(R.string.webview_old);
            msg.setTextColor(Color.WHITE);
            msg.setTextSize(18);
            msg.setGravity(Gravity.CENTER);
            root.addView(msg, new FrameLayout.LayoutParams(-1, -1));
            return;
        }
        createWeb();
    }

    private static boolean webViewTooOld() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        if (p == null || p.versionName == null) return p == null;
        try {
            return Integer.parseInt(p.versionName.split("\\.")[0]) < MIN_WEBVIEW;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    // ---------------------------------------------------------------- WebView

    private void createWeb() {
        WebView.setWebContentsDebuggingEnabled(debug);
        web = new WebView(this);
        web.setBackgroundColor(NIGHT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        // 길게 눌러 글자가 선택되는 것과 그때의 진동을 막는다. 게임 진동은 root가 낸다.
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setGeolocationEnabled(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMediaPlaybackRequiresUserGesture(false); // 복귀했을 때 소리가 바로 이어지게
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setTextZoom(100); // 글자 크기는 게임 설정에서 바꾼다. 시스템 배율이 겹치면 화면이 깨진다.

        web.setWebViewClient(new GameClient(getAssets(), this));
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (debug) Log.i(TAG, m.messageLevel() + " " + m.message() + " @" + m.sourceId() + ":" + m.lineNumber());
                return true;
            }
        });
        web.addJavascriptInterface(new Host(), "AndroidHost");
        root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(GameClient.START);
    }

    private void destroyWeb() {
        if (web == null) return;
        root.removeView(web);
        web.destroy();
        web = null;
    }

    private void js(String code, android.webkit.ValueCallback<String> done) {
        if (web != null) web.evaluateJavascript(code, done);
    }

    @Override
    public void onPageReady(WebView view) {
        if (view == web) pushInsets();
    }

    @Override
    public void onRendererGone(WebView view) {
        Log.e(TAG, "WebView renderer gone");
        if (view != web) return;
        destroyWeb();
        backPending = false;
        webPaused = false;
        long now = SystemClock.elapsedRealtime();
        crashes = now - lastCrash < 60_000 ? crashes + 1 : 1;
        lastCrash = now;
        if (crashes > 3) { // 1분 안에 되풀이되면 무한 재시작 대신 닫는다. 세이브는 파일에 남아 있다.
            finish();
            return;
        }
        // 배경에서 메모리 때문에 죽었다면 돌아올 때 만든다
        if (resumed) createWeb();
    }

    // ---------------------------------------------------------------- 수명 주기

    @Override
    protected void onPause() {
        super.onPause();
        resumed = false;
        if (web == null) return;
        // evaluateJavascript는 비동기라, 게임의 저장이 끝난 뒤에 멈추도록 콜백에서 멈춘다.
        // 응답이 없으면 0.8초 뒤 강제로 멈춘다.
        js("try{window.__onHostPause&&window.__onHostPause()}catch(e){console.error(e)}", r -> pauseWeb());
        ui.postDelayed(this::pauseWeb, 800);
    }

    private void pauseWeb() {
        if (resumed || webPaused || web == null) return;
        webPaused = true;
        web.onPause();
        web.pauseTimers();
    }

    @Override
    protected void onResume() {
        super.onResume();
        resumed = true;
        ui.removeCallbacksAndMessages(null);
        backPending = false;
        hideBars();
        if (web == null) {
            if (!webViewTooOld()) {
                createWeb();
                web.resumeTimers();
            }
            return;
        }
        webPaused = false;
        web.onResume();
        web.resumeTimers();
        js("try{window.__onHostResume&&window.__onHostResume()}catch(e){console.error(e)}", null);
    }

    @Override
    protected void onDestroy() {
        ui.removeCallbacksAndMessages(null);
        destroyWeb();
        super.onDestroy();
    }

    // ---------------------------------------------------------------- 뒤로가기

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { // Android 12 이하
        handleBack();
    }

    private void handleBack() {
        if (web == null) {
            moveTaskToBack(true);
            return;
        }
        if (backPending) return;
        backPending = true;
        Runnable stuck = () -> { // 게임이 멈춰 대답이 없어도 나갈 수는 있게
            if (backPending) {
                backPending = false;
                moveTaskToBack(true);
            }
        };
        ui.postDelayed(stuck, 1500);
        js("(function(){try{return window.__onHostBack?window.__onHostBack():false}catch(e){console.error(e);return false}})()", r -> {
            if (!backPending) return;
            backPending = false;
            ui.removeCallbacks(stuck);
            if ("false".equals(r)) moveTaskToBack(true);
        });
    }

    // ---------------------------------------------------------------- 화면

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    /** 조이스틱을 잡는 화면 아래쪽 60%의 양 가장자리에서는 "뒤로" 쓸기가 끼어들지 않게 한다. 위쪽 40%는 그대로. */
    private void excludeEdgeGestures(int w, int h) {
        if (Build.VERSION.SDK_INT < 29) return;
        int edge = Math.round(40 * getResources().getDisplayMetrics().density);
        int top = Math.round(h * 0.4f);
        root.setSystemGestureExclusionRects(Arrays.asList(new Rect(0, top, edge, h), new Rect(w - edge, top, w, h)));
    }

    private void onInsets(WindowInsets insets) {
        int[] n = new int[4];
        if (Build.VERSION.SDK_INT >= 30) {
            Insets i = insets.getInsets(WindowInsets.Type.displayCutout());
            n = new int[]{i.top, i.right, i.bottom, i.left};
        } else if (Build.VERSION.SDK_INT >= 28) {
            DisplayCutout c = insets.getDisplayCutout();
            if (c != null) n = new int[]{c.getSafeInsetTop(), c.getSafeInsetRight(), c.getSafeInsetBottom(), c.getSafeInsetLeft()};
        }
        if (Arrays.equals(n, safe)) return;
        safe = n;
        pushInsets();
    }

    /** WebView 판에 따라 env(safe-area-inset-*)가 비어 있을 수 있어 같은 값을 --sat/--sar/--sab/--sal 로도 준다. */
    private void pushInsets() {
        float d = getResources().getDisplayMetrics().density;
        js(String.format(Locale.ROOT,
                "(function(s){s.setProperty('--sat','%.2fpx');s.setProperty('--sar','%.2fpx');"
                        + "s.setProperty('--sab','%.2fpx');s.setProperty('--sal','%.2fpx');"
                        + "window.dispatchEvent(new Event('resize'))})(document.documentElement.style)",
                safe[0] / d, safe[1] / d, safe[2] / d, safe[3] / d), null);
    }

    // ---------------------------------------------------------------- window.AndroidHost

    /** 메서드는 WebView의 전용 스레드에서 불린다. UI를 만지는 것은 ui로 넘긴다. */
    private final class Host {
        @JavascriptInterface
        public boolean save(String slot, String text) {
            return saves.save(slot, text);
        }

        @JavascriptInterface
        public String load(String slot) {
            return saves.load(slot);
        }

        @JavascriptInterface
        public boolean exists(String slot) {
            return saves.exists(slot);
        }

        @JavascriptInterface
        public void haptic(String kind) {
            int c = hapticConstant(kind == null ? "" : kind);
            runOnUiThread(() -> root.performHapticFeedback(c));
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(MainActivity.this::finishAndRemoveTask);
        }
    }

    private static int hapticConstant(String kind) {
        boolean r = Build.VERSION.SDK_INT >= 30;
        switch (kind) {
            case "light": return HapticFeedbackConstants.CLOCK_TICK;
            case "medium": return HapticFeedbackConstants.CONTEXT_CLICK;
            case "heavy": return HapticFeedbackConstants.LONG_PRESS;
            case "success": return r ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.CONTEXT_CLICK;
            case "error": return r ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
            default: return HapticFeedbackConstants.VIRTUAL_KEY; // "tap"
        }
    }
}

package com.studiopleiades.chessknight;

import android.app.Activity;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.view.WindowInsets;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;

/** Full-screen shell around the game, which ships inside the app. Only Custom Floors uses the network. */
public class MainActivity extends Activity {
    private WebView web;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(0xFF120D1C);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(true);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) { return true; }
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            /** Links (rules, privacy, email) open outside the game. */
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("https://") || url.startsWith("mailto:"))
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { /* no browser */ }
                return true;
            }
        });
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xFF120D1C);
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                int keys = keyboard(in);
                v.setPadding(cutout(in, "Left"), cutout(in, "Top"), cutout(in, "Right"), Math.max(keys, cutout(in, "Bottom")));
                return keys > 0 ? in.consumeSystemWindowInsets() : in;
            }
        });
        setContentView(frame);
        catchBack();
        web.loadUrl("file:///android_asset/index.html");
        hideBars();
    }

    /** Space taken by a camera hole or notch (Android 9 and newer), so the buttons stay clear of it. */
    private static int cutout(WindowInsets in, String side) {
        try {
            Object c = WindowInsets.class.getMethod("getDisplayCutout").invoke(in);
            return c == null ? 0 : (Integer) c.getClass().getMethod("getSafeInset" + side).invoke(c);
        } catch (Exception e) { return 0; }
    }

    /** Height of the open keyboard, so it never covers what is being typed. */
    private int keyboard(WindowInsets in) {
        if (Build.VERSION.SDK_INT >= 30)
            try {
                int ime = (Integer) Class.forName("android.view.WindowInsets$Type").getMethod("ime").invoke(null);
                Object i = WindowInsets.class.getMethod("getInsets", int.class).invoke(in, ime);
                return i.getClass().getField("bottom").getInt(i);
            } catch (Exception e) { return 0; }
        int b = in.getSystemWindowInsetBottom();
        return b > 120 * getResources().getDisplayMetrics().density ? b : 0;
    }

    /** Android 16 no longer calls onBackPressed; it wants a registered callback instead. */
    private void catchBack() {
        if (Build.VERSION.SDK_INT < 36) return;
        try {
            Class<?> type = Class.forName("android.window.OnBackInvokedCallback");
            Object call = Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, new InvocationHandler() {
                @Override public Object invoke(Object me, Method m, Object[] a) {
                    String n = m.getName();
                    if (n.equals("onBackInvoked")) onBackPressed();
                    else if (n.equals("hashCode")) return System.identityHashCode(me);
                    else if (n.equals("equals")) return me == a[0];
                    else if (n.equals("toString")) return "back";
                    return null;
                }
            });
            Object to = Activity.class.getMethod("getOnBackInvokedDispatcher").invoke(this);
            Class.forName("android.window.OnBackInvokedDispatcher").getMethod("registerOnBackInvokedCallback", int.class, type).invoke(to, 0, call);
        } catch (Exception e) { /* the system then closes the game on back */ }
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) hideBars(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); hideBars(); }
    @Override protected void onDestroy() { ((ViewGroup) web.getParent()).removeView(web); web.destroy(); super.onDestroy(); }

    /** Back closes whatever is open in the game first, and only then leaves it. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.gameBack&&window.gameBack())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) moveTaskToBack(true); }
        });
    }
}

package com.feridtola.mendja;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;

public class MainActivity extends Activity {
    private final Music music = new Music(this);
    @Override protected void onResume() { super.onResume(); music.enter(); plus.refresh(); }
    @Override protected void onPause() { music.leave(); super.onPause(); }

    private WebView web;
    private Plus plus;
    private static final String ORIGIN = "https://appassets.androidplatform.net";

    static void insets(View view) {
        view.setOnApplyWindowInsetsListener((v, w) -> {
            v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(),
                         w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
            return w.consumeSystemWindowInsets();
        });
    }

    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        web = new WebView(this);
        web.setBackgroundColor(0xff0d1626);
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.addView(web);
        insets(frame);
        setContentView(frame);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        web.addJavascriptInterface(music,"MendjaMusic");
        plus = new Plus(this,web);
        web.addJavascriptInterface(plus,"MendjaPlus");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (r.isForMainFrame() && "mendja-local://account".equals(u.toString()))
                    startActivity(new Intent(MainActivity.this,AccountActivity.class).putExtra("profile",true));
                if (r.isForMainFrame() && r.hasGesture() && "https".equals(u.getScheme())
                        && "www.google.com".equals(u.getAuthority()) && "/maps/search/".equals(u.getPath())
                        && "1".equals(u.getQueryParameter("api"))) {
                    String query = u.getQueryParameter("query");
                    if (query != null && query.startsWith("Psikolog ") && query.length() <= 109) {
                        Uri maps = Uri.parse("https://www.google.com/maps/search/").buildUpon()
                            .appendQueryParameter("api","1").appendQueryParameter("query",query).build();
                        try { startActivity(new Intent(Intent.ACTION_VIEW,maps)); }
                        catch (android.content.ActivityNotFoundException e) {
                            android.widget.Toast.makeText(MainActivity.this,"Google Maps nuk u hap.",android.widget.Toast.LENGTH_LONG).show();
                        }
                    }
                    return true;
                }
                if (r.hasGesture() && "tel".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_DIAL,u)); }
                    catch (android.content.ActivityNotFoundException ignored) {}
                }
                return !u.toString().startsWith(ORIGIN + "/");
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                Uri uri = r.getUrl();
                String path = uri.getPath();
                if (uri.toString().startsWith(ORIGIN + "/") && path != null && !path.contains("..")) {
                    if (r.isForMainFrame()) path = "/static/index.html";
                    if (path.startsWith("/static/") || path.startsWith("/audio/")) {
                        String ext = path.substring(path.lastIndexOf('.')+1);
                        String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                        if ("js".equals(ext)) mime = "application/javascript";
                        if ("json".equals(ext)) mime = "application/json";
                        if ("svg".equals(ext)) mime = "image/svg+xml";
                        try {
                            return new WebResourceResponse(mime,null,getAssets().open(path.substring(1)));
                        } catch (IOException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain","utf-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        web.loadUrl(ORIGIN + "/");
    }
    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
    @Override public void onDestroy() { plus.close(); web.destroy(); super.onDestroy(); }
}

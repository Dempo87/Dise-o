package com.dempostudio87.camalapiz;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.ActivityManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/** Muestra Camalápiz a pantalla completa, fijada para que los niños no salgan sin permiso. */
public class MainActivity extends Activity {
    private static final String ORIGEN = "https://camalapiz.app/";
    private static final int ELEGIR = 7;
    private WebView web;
    private TextToSpeech voz;
    private boolean vozLista, saliendo, eligiendo, cargada;
    private ValueCallback<Uri[]> archivo;
    private String pendiente;

    @SuppressLint({"SetJavaScriptEnabled"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        web = new WebView(this);
        web.setBackgroundColor(0xFFE9E3F7);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "Android");
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams q) {
                if (archivo != null) archivo.onReceiveValue(null);
                archivo = cb; eligiendo = true; soltar();
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(imagenes(q.getAcceptTypes()) ? "image/*" : "*/*");
                try { startActivityForResult(i, ELEGIR); } catch (Exception e) { archivo = null; eligiendo = false; cb.onReceiveValue(null); fijar(); }
                return true;
            }
        });
        voz = new TextToSpeech(this, r -> { if (r == TextToSpeech.SUCCESS) { voz.setLanguage(new Locale("es", "ES")); voz.setPitch(1.15f); voz.setSpeechRate(.92f); vozLista = true; } });
        recibir(getIntent());
        web.loadUrl(ORIGEN + "index.html");
    }

    /* ---------- Pantalla completa y bloqueo ---------- */
    private void inmersiva() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    private void fijar() {
        if (saliendo || eligiendo) return;
        ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        if (am.getLockTaskModeState() == ActivityManager.LOCK_TASK_MODE_NONE) try { startLockTask(); } catch (Exception ignorada) { }
    }
    private static boolean imagenes(String[] t) { for (String s : t) if (s.startsWith("image/")) return true; return false; }
    private void soltar() { try { stopLockTask(); } catch (Exception ignorada) { } }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) inmersiva(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.postDelayed(this::fijar, 900); }
    @Override protected void onPause() { super.onPause(); if (voz != null) voz.stop(); web.evaluateJavascript("window.__estudio&&__estudio.guardar()", null); web.onPause(); }
    @Override protected void onDestroy() { if (voz != null) voz.shutdown(); web.destroy(); super.onDestroy(); }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { web.evaluateJavascript("window.__atras&&__atras()", null); }

    /* ---------- Imágenes ---------- */
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); recibir(i); }
    @SuppressWarnings("deprecation")
    private void recibir(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return;
        Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
        if (u == null || !"content".equals(u.getScheme())) return;
        new Thread(() -> { try (InputStream in = getContentResolver().openInputStream(u)) { String d = reducir(leer(in)); runOnUiThread(() -> { pendiente = d; entregar(); }); } catch (Exception ignorada) { } }).start();
    }
    private void entregar() {
        if (!cargada || pendiente == null) return;
        String d = pendiente; pendiente = null;
        web.evaluateJavascript("(function f(n){document.documentElement.dataset.listo?__compartido(" + JSONObject.quote(d) + "):n&&setTimeout(f,300,n-1)})(40)", null);
    }
    @Override protected void onActivityResult(int c, int r, Intent d) {
        super.onActivityResult(c, r, d);
        if (c != ELEGIR) return;
        eligiendo = false;
        if (archivo != null) { archivo.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); archivo = null; }
        web.postDelayed(this::fijar, 600);
    }
    private static byte[] leer(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
        while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 30_000_000) throw new IOException("grande"); }
        return o.toByteArray();
    }
    /** Convierte cualquier imagen a PNG de 2000 píxeles como máximo. */
    private static String reducir(byte[] b) throws IOException {
        BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(b, 0, b.length, o);
        if (o.outWidth <= 0) throw new IOException("no es imagen");
        int s = 1; while (Math.max(o.outWidth, o.outHeight) / s > 2000) s *= 2;
        o = new BitmapFactory.Options(); o.inSampleSize = s;
        Bitmap m = BitmapFactory.decodeByteArray(b, 0, b.length, o);
        if (m == null) throw new IOException("no es imagen");
        ByteArrayOutputStream p = new ByteArrayOutputStream(); m.compress(Bitmap.CompressFormat.PNG, 100, p);
        return "data:image/png;base64," + Base64.encodeToString(p.toByteArray(), Base64.NO_WRAP);
    }

    /** Sirve la aplicación desde dentro del APK y no deja navegar a ningún otro sitio. */
    private class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest q) {
            String u = q.getUrl().toString();
            if (!u.startsWith(ORIGEN)) return null;
            String r = q.getUrl().getPath(); if (r == null || r.equals("/")) r = "/index.html";
            try { return new WebResourceResponse(tipo(r), "utf-8", getAssets().open("app" + r)); }
            catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", null, new ByteArrayInputStream(new byte[0])); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest q) { return !q.getUrl().toString().startsWith(ORIGEN); }
        @Override public void onPageFinished(WebView w, String u) { cargada = true; entregar(); }
        @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) { recreate(); return true; }
    }
    private static String tipo(String r) {
        if (r.endsWith(".html")) return "text/html"; if (r.endsWith(".js")) return "text/javascript"; if (r.endsWith(".css")) return "text/css";
        if (r.endsWith(".json")) return "application/json"; if (r.endsWith(".svg")) return "image/svg+xml"; if (r.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    /** Lo único que la aplicación puede pedirle a la tableta. */
    private class Puente {
        @JavascriptInterface public void hablar(String t) { if (vozLista) voz.speak(t, TextToSpeech.QUEUE_FLUSH, null, "lapi"); }
        @JavascriptInterface public void callar() { if (vozLista) voz.stop(); }
        @JavascriptInterface public void bloquear() { runOnUiThread(MainActivity.this::fijar); }
        @JavascriptInterface public void salir() { runOnUiThread(() -> { saliendo = true; soltar(); finishAndRemoveTask(); }); }
        @JavascriptInterface public void bajarImagen(String dir, String cb) {
            if (!cb.matches("cb[a-z0-9]+")) return;
            new Thread(() -> {
                String r;
                try {
                    URL u = new URL(dir); if (!u.getProtocol().equals("https")) throw new IOException("https");
                    HttpURLConnection c = (HttpURLConnection) u.openConnection(); c.setConnectTimeout(15000); c.setReadTimeout(20000);
                    try (InputStream in = c.getInputStream()) { r = reducir(leer(in)); } finally { c.disconnect(); }
                } catch (Exception e) { r = "error"; }
                String s = r; runOnUiThread(() -> web.evaluateJavascript("window." + cb + "&&" + cb + "(" + JSONObject.quote(s) + ")", null));
            }).start();
        }
        /* Copia de seguridad en Descargas, por trozos para no llenar la memoria */
        private OutputStream copia;
        @JavascriptInterface public boolean copiaAbrir(String nombre) {
            String n = nombre.replaceAll("[^\\w.-]", "_");
            try {
                if (copia != null) copia.close();
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues(); v.put(MediaStore.Downloads.DISPLAY_NAME, n); v.put(MediaStore.Downloads.MIME_TYPE, "application/octet-stream");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); if (u == null) return false;
                    copia = getContentResolver().openOutputStream(u);
                } else copia = new FileOutputStream(new File(getExternalFilesDir(null), n));
                return copia != null;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean copiaTrozo(String t) { try { copia.write(t.getBytes(java.nio.charset.StandardCharsets.UTF_8)); return true; } catch (Exception e) { return false; } }
        @JavascriptInterface public String copiaCerrar() throws IOException { copia.close(); copia = null; return Build.VERSION.SDK_INT >= 29 ? "Descargas" : "la carpeta de Camalápiz"; }
        @JavascriptInterface public String guardar(String nombre, String datos) throws IOException {
            byte[] b = Base64.decode(datos.substring(datos.indexOf(',') + 1), Base64.DEFAULT); String n = nombre.replaceAll("[^\\w.-]", "_");
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues(); v.put(MediaStore.Images.Media.DISPLAY_NAME, n); v.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Camalapiz");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); if (u == null) throw new IOException("guardar");
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(b); }
                return "la galería de fotos";
            }
            File d = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
            try (FileOutputStream o = new FileOutputStream(new File(d, n))) { o.write(b); }
            return "la carpeta de Camalápiz";
        }
    }
}

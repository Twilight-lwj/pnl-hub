package com.pnlboard.pnlhub;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;

/**
 * 内置同花顺投资账本网页版：登录 → 在页面里导出 Excel → 本 Activity 拦下下载，
 * 存到私有目录后交给主页面自动导入，用户不用再去文件管理器里找。
 *
 * 注意：能否自动接到导出文件，取决于同花顺网页版是否提供「导出」入口。
 * 没有导出入口时，这个页面仍可当普通账本浏览器用，不影响主功能。
 */
public class LedgerWebActivity extends Activity {

    public static final String LEDGER_URL = "https://tzzb.10jqka.com.cn/";

    /** 兜底：记住页面最近生成的较大 blob（导出 xlsx 通常 >10KB），fetch 失败时再用。 */
    private static final String BLOB_HOOK_JS =
            "(function(){if(window.__pnlBlobHooked)return;window.__pnlBlobHooked=1;"
            + "var o=URL.createObjectURL;URL.createObjectURL=function(b){"
            + "try{if(b&&b.size>10240&&b.size<33554432){var f=new FileReader();"
            + "f.onload=function(){try{var s=String(f.result||''),i=s.indexOf(',');"
            + "if(i>=0&&(!window.__pnlLastBlob||b.size>window.__pnlLastBlobSize)){"
            + "window.__pnlLastBlob=s.substring(i+1);window.__pnlLastBlobSize=b.size;}}catch(e){}};"
            + "f.readAsDataURL(b);}}catch(e){}return o.apply(URL,arguments);};})();";

    /** 下载完成待主页面领取的绝对路径（一次一个）。 */
    static volatile String sDeliveredPath = null;

    private WebView web;
    /** 一次导出只回传一次：blob 抓取与 createObjectURL 钩子可能同时命中。 */
    private boolean delivered = false;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);

        TextView tip = new TextView(this);
        tip.setText("电脑版模式：登录后点「数据导出」选 Excel，文件会自动导入账本");
        tip.setTextSize(12f);
        tip.setTextColor(Color.parseColor("#5A6B80"));
        tip.setBackgroundColor(Color.parseColor("#EEF4FF"));
        tip.setPadding(dp(12), dp(8), dp(12), dp(8));
        root.addView(tip, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        web = new WebView(this);
        root.addView(web, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        setContentView(root);

        WebSettings s = web.getSettings();
        // 同花顺账本网页版按 UA 判定移动端，移动端会禁用「数据导出」。
        // 这里固定成桌面 Chrome UA，让它走电脑版页面和 PC 导出分支。
        s.setUserAgentString("Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                + "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36");
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        }

        // 登录态：同花顺用主域 cookie，第三方 cookie 也要放行
        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
            cm.setAcceptThirdPartyCookies(web, true);
        }

        web.setWebChromeClient(new WebChromeClient());
        // blob 指向 WebView 内存，原生层 fetch 不到；让 JS 读成 base64 再回传
        web.addJavascriptInterface(new BlobHook(), "PnlLedgerHook");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                android.net.Uri u = req.getUrl();
                String scheme = u == null ? "" : u.getScheme();
                return !(scheme != null && scheme.startsWith("http"));
            }
            @Override
            public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript(BLOB_HOOK_JS, null);
            }
        });

        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimeType, long contentLength) {
                startDownload(url, contentDisposition, mimeType);
            }
        });

        web.loadUrl(LEDGER_URL);
    }

    private int dp(int v) {
        return Math.round(getResources().getDisplayMetrics().density * v);
    }

    private void toast(final String msg) {
        runOnUiThread(new Runnable() {
            @Override public void run() { Toast.makeText(LedgerWebActivity.this, msg, Toast.LENGTH_SHORT).show(); }
        });
    }

    private void startDownload(final String url, final String disposition, final String mime) {
        if (url == null) return;
        if (url.startsWith("data:")) {
            saveDataUrl(url, disposition);
            return;
        }
        if (url.startsWith("blob:")) {
            toast("正在读取导出文件…");
            fetchBlob(url, disposition, mime);
            return;
        }
        if (!url.startsWith("http")) {
            toast("无法识别的下载地址");
            return;
        }
        toast("正在下载导出文件…");
        new Thread(new Runnable() {
            @Override public void run() {
                String err = null;
                File out = null;
                try {
                    out = fetch(url, disposition, mime);
                } catch (Exception e) {
                    err = (e.getMessage() == null || e.getMessage().isEmpty())
                            ? e.getClass().getSimpleName() : e.getMessage();
                }
                if (out == null) {
                    toast("下载失败：" + (err == null ? "未知错误" : err));
                    return;
                }
                sDeliveredPath = out.getAbsolutePath();
                toast("已下载 " + out.getName() + "，正在导入…");
                runOnUiThread(new Runnable() {
                    @Override public void run() { finish(); }
                });
            }
        }, "pnl-dl").start();
    }

    /** 在 WebView 上下文里 fetch(blob:) → base64；blob 已释放时用钩子缓存的内容。 */
    private void fetchBlob(final String url, final String disposition, final String mime) {
        final String name = pickName(url, disposition, mime);
        final String js = "(function(){var u=" + jsStr(url) + ";"
                + "fetch(u).then(function(r){return r.arrayBuffer();}).then(function(b){"
                + "var a=new Uint8Array(b),s='',i=0;while(i<a.length){"
                + "s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));i+=8192;}"
                + "window.PnlLedgerHook.deliver(" + jsStr(name) + ",btoa(s));"
                + "}).catch(function(){var c=window.__pnlLastBlob;"
                + "if(c){window.PnlLedgerHook.deliver(" + jsStr(name) + ",c);}"
                + "else{window.PnlLedgerHook.fail('blob 已失效');}});})();";
        runOnUiThread(new Runnable() {
            @Override public void run() { web.evaluateJavascript(js, null); }
        });
    }

    /** 把 Java 字符串变成安全的 JS 字符串字面量。 */
    private static String jsStr(String s) {
        String v = s == null ? "" : s;
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < v.length(); i++) {
            char c = v.charAt(i);
            if (c == '\\') sb.append("\\\\");
            else if (c == '"') sb.append("\\\"");
            else if (c == '\n') sb.append("\\n");
            else if (c == '\r') sb.append("\\r");
            else if (c == 0x2028 || c == 0x2029) sb.append("\\u").append(Integer.toHexString(c));
            else sb.append(c);
        }
        return sb.append('"').toString();
    }

    /** JS 侧读出的导出文件字节。 */
    public class BlobHook {
        @JavascriptInterface
        public void deliver(String name, String b64) {
            if (delivered) return;
            delivered = true;
            try {
                byte[] data = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                final File out = write(data, (name == null || name.isEmpty())
                        ? "ths_ledger_" + System.currentTimeMillis() + ".xlsx" : name);
                sDeliveredPath = out.getAbsolutePath();
                toast("已读取 " + out.getName() + "，正在导入…");
                runOnUiThread(new Runnable() {
                    @Override public void run() { finish(); }
                });
            } catch (Exception e) {
                delivered = false;
                String m = e.getMessage();
                toast("导出文件读取失败：" + (m == null || m.isEmpty() ? e.getClass().getSimpleName() : m));
            }
        }

        @JavascriptInterface
        public void fail(String msg) {
            toast("导出文件读取失败：" + msg);
        }
    }

    /** 带登录 cookie 再下一次，避免直接交给系统下载器丢失会话。 */
    private File fetch(String url, String disposition, String mime) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(60000);
        c.setInstanceFollowRedirects(true);
        String cookie = CookieManager.getInstance().getCookie(url);
        if (cookie != null && !cookie.isEmpty()) c.setRequestProperty("Cookie", cookie);
        c.setRequestProperty("User-Agent", web.getSettings().getUserAgentString());
        c.setRequestProperty("Referer", web.getUrl());
        int code = c.getResponseCode();
        if (code >= 400) throw new Exception("HTTP " + code);
        InputStream is = c.getInputStream();
        byte[] data = readAll(is, 16 * 1024 * 1024);
        is.close();
        c.disconnect();
        return write(data, pickName(url, disposition, mime));
    }

    private void saveDataUrl(String url, String disposition) {
        try {
            int comma = url.indexOf(',');
            if (comma < 0) throw new Exception("格式错误");
            String head = url.substring(5, comma);
            String body = url.substring(comma + 1);
            byte[] data = head.contains("base64")
                    ? android.util.Base64.decode(body, android.util.Base64.DEFAULT)
                    : URLDecoder.decode(body, "UTF-8").getBytes("UTF-8");
            File out = write(data, pickName("", disposition, ""));
            sDeliveredPath = out.getAbsolutePath();
            toast("已下载 " + out.getName() + "，正在导入…");
            finish();
        } catch (Exception e) {
            toast("下载失败：" + e.getMessage());
        }
    }

    private File write(byte[] data, String name) throws Exception {
        File dir = new File(getCacheDir(), "ledger_dl");
        if (!dir.exists() && !dir.mkdirs()) throw new Exception("无法创建缓存目录");
        File f = new File(dir, name);
        FileOutputStream os = new FileOutputStream(f);
        os.write(data);
        os.flush();
        os.close();
        return f;
    }

    private static byte[] readAll(InputStream is, int limit) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n, total = 0;
        while ((n = is.read(buf)) > 0) {
            total += n;
            if (total > limit) throw new Exception("文件过大");
            bos.write(buf, 0, n);
        }
        return bos.toByteArray();
    }

    /** 文件名优先级：Content-Disposition → URL 末段 → 时间戳兜底。 */
    private String pickName(String url, String disposition, String mime) {
        String name = "";
        if (disposition != null) {
            int i = disposition.toLowerCase().indexOf("filename*=");
            if (i >= 0) {
                String v = disposition.substring(i + 10);
                int j = v.indexOf("''");
                if (j >= 0) v = v.substring(j + 2);
                int k = v.indexOf(';');
                if (k >= 0) v = v.substring(0, k);
                try { name = URLDecoder.decode(v.trim().replace("\"", ""), "UTF-8"); } catch (Exception ignored) { }
            }
            if (name.isEmpty()) {
                int i2 = disposition.toLowerCase().indexOf("filename=");
                if (i2 >= 0) {
                    String v = disposition.substring(i2 + 9);
                    int k = v.indexOf(';');
                    if (k >= 0) v = v.substring(0, k);
                    name = v.trim().replace("\"", "");
                }
            }
        }
        if (name.isEmpty() && url != null && !url.isEmpty()) {
            String p = url;
            int q = p.indexOf('?');
            if (q >= 0) p = p.substring(0, q);
            int sl = p.lastIndexOf('/');
            if (sl >= 0) name = p.substring(sl + 1);
        }
        name = sanitize(name);
        if (name.isEmpty()) {
            String ext = (mime != null && mime.contains("csv")) ? ".csv" : ".xlsx";
            name = "ths_ledger_" + System.currentTimeMillis() + ext;
        } else if (!name.contains(".")) {
            name = name + ((mime != null && mime.contains("csv")) ? ".csv" : ".xlsx");
        }
        return name;
    }

    private static String sanitize(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '/' || ch == '\\' || ch == ':' || ch == '*' || ch == '?' ||
                    ch == '"' || ch == '<' || ch == '>' || ch == '|' || ch < ' ') continue;
            sb.append(ch);
        }
        String out = sb.toString().trim();
        return out.length() > 80 ? out.substring(out.length() - 80) : out;
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent e) {
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) {
            web.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, e);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            CookieManager.getInstance().flush();
            web.setWebChromeClient(null);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}

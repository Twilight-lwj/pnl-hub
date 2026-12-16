package com.pnlboard.pnlhub;

import android.content.Intent;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 页面原生桥，接口名必须是 PnlAndroid —— 与页面里的调用保持一致：
 *
 *   PnlAndroid.setSystemBars(colorHex, dark)
 *   PnlAndroid.nsRequest(id, method, user, pass, path, probe, body, keep)
 *       → 完成后回调页面 window.__pnlNsDone(id, status, jsonBody)
 *
 * nsRequest 把坚果云 WebDAV 请求放在后台线程跑，语义与桌面壳 源码/linux/app.py 的 /ns 中继一致：
 *   probe=1        确保目录存在 + 探活，返回 {ok, mkdir?}
 *   path 以 / 结尾  PROPFIND Depth:1 列目录，返回 {files:[...]}
 *   PUT / POST     上传；404/409 时先建目录再重试；成功后按 keep 清理旧备份
 *   GET / HEAD     下载并解析成 JSON 对象直接返回
 *   其它           原样转发
 */
public class PnlBridge {

    private static final String DAV_ROOT = "https://dav.jianguoyun.com/dav/";
    private static final String UA = "PnlHub-Android/1.0";
    private static final Pattern BACKUP_NAME =
            Pattern.compile("^backup_\\d{8}_\\d{6}\\.json$");
    private static final Pattern HREF =
            Pattern.compile("<[^>]*href[^>]*>(.*?)</[^>]*href>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);

    private final MainActivity act;
    private final WebView web;

    PnlBridge(MainActivity act, WebView web) {
        this.act = act;
        this.web = web;
    }

    // ---------------- 状态栏 ----------------

    @JavascriptInterface
    public void setSystemBars(final String color, final boolean dark) {
        if (act == null || act.isFinishing()) return;
        act.runOnUiThread(new Runnable() {
            @Override public void run() { act.applySystemBars(color, dark); }
        });
    }

    /** 同步返回系统栏安全区（CSS 像素，字符串 "top,bottom"）。
     *  供页面首帧脚本在首次绘制前设好 --sat/--sab，避免顶栏先冲进状态栏再弹下来。 */
    @JavascriptInterface
    public String getSafeArea() {
        if (act == null) return "0,0";
        return act.getSafeAreaCss();
    }

    /** 屏幕方向：landscape 横屏 / portrait 竖屏 / 其它 跟随系统。 */
    @JavascriptInterface
    public void setOrientation(final String mode) {
        if (act == null || act.isFinishing()) return;
        act.runOnUiThread(new Runnable() {
            @Override public void run() { act.applyOrientation(mode); }
        });
    }

    // ---------------- 坚果云 WebDAV ----------------

    @JavascriptInterface
    public void nsRequest(final String id, final String method, final String user,
                          final String pass, final String path, final String probe,
                          final String body, final String keep) {
        final byte[] payload = (body == null || body.isEmpty()) ? null : utf8(body);
        new Thread(new Runnable() {
            @Override public void run() {
                JSONObject out;
                int status;
                try {
                    int keepN = 0;
                    try { keepN = Integer.parseInt((keep == null ? "" : keep.trim())); } catch (Exception ignored) { }
                    Object[] r = relay(method, path, user, pass, payload,
                            keepN, "1".equals(trim(probe)));
                    status = (Integer) r[0];
                    out = (JSONObject) r[1];
                } catch (Exception e) {
                    status = 502;
                    out = new JSONObject();
                    try { out.put("error", "连接坚果云失败：" + msg(e)); } catch (Exception ignored) { }
                }
                done(id, status, out);
            }
        }, "pnl-ns").start();
    }

    // ---------------- 内置同花顺网页版（导出文件自动导入） ----------------

    /** 打开内置同花顺账本网页版；用户在里面导出 Excel 后由 LedgerWebActivity 拦下并回传路径。 */
    @JavascriptInterface
    public void openLedgerWeb() {
        if (act == null || act.isFinishing()) return;
        act.runOnUiThread(new Runnable() {
            @Override public void run() {
                try { act.startActivity(new Intent(act, LedgerWebActivity.class)); }
                catch (Exception e) { /* 启动失败时静默，页面会提示不可用 */ }
            }
        });
    }

    /** 读取下载到私有目录的账本文件，返回 base64（供页面构造 File 直接导入）。 */
    @JavascriptInterface
    public String readFileBase64(String path) {
        if (path == null || path.isEmpty()) return "";
        File f = new File(path);
        if (!f.isFile() || f.length() <= 0 || f.length() > 16L * 1024 * 1024) return "";
        try {
            FileInputStream in = new FileInputStream(f);
            ByteArrayOutputStream bos = new ByteArrayOutputStream((int) f.length());
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
            in.close();
            return Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    /** 导入完成后删掉缓存文件，避免占空间。 */
    @JavascriptInterface
    public void deleteFile(String path) {
        if (path == null || path.isEmpty()) return;
        try {
            File f = new File(path);
            if (f.isFile()) f.delete();
        } catch (Exception ignored) { }
    }

    // ---------------- 原始文件下载（账本 xlsx 等二进制） ----------------

    /**
     * 下载云端任意文件，按 base64 回调页面：
     *   window.__pnlNsFile(id, status, jsonString)
     *   jsonString = {ok:true, name:"ths_ledger.xlsx", b64:"..."} 或 {ok:false, error:"..."}
     * 与 nsRequest 分开，避免把二进制塞进只能装 JSON 的备份通道。
     */
    @JavascriptInterface
    public void nsGetFile(final String id, final String user, final String pass, final String path) {
        new Thread(new Runnable() {
            @Override public void run() {
                int status = 502;
                String b64 = "";
                String name = "";
                String error = "";
                try {
                    if (isBlank(user) || isBlank(pass)) {
                        status = 401;
                        error = "请先在设置里填写坚果云账号与第三方应用密码";
                    } else {
                        String p = path == null ? "/" : path;
                        if (!p.startsWith("/")) p = "/" + p;
                        Resp g = dav("GET", p, user, pass, null, null);
                        status = g.status;
                        if (g.status == 200 && g.bytes != null && g.bytes.length > 0) {
                            b64 = Base64.encodeToString(g.bytes, Base64.NO_WRAP);
                            int i = p.lastIndexOf('/');
                            name = i >= 0 ? p.substring(i + 1) : p;
                        } else if (g.status == 200) {
                            status = 204;
                            error = "云端文件为空";
                        } else if (g.status == 404) {
                            error = "云端暂无账本文件：" + p;
                        } else if (g.status == 401) {
                            error = "账号或密码错误（坚果云请使用「第三方应用密码」）";
                        } else {
                            error = "HTTP " + g.status;
                        }
                    }
                } catch (Exception e) {
                    status = 502;
                    error = "连接坚果云失败：" + msg(e);
                }
                JSONObject o = new JSONObject();
                try {
                    if (b64.isEmpty()) {
                        o.put("ok", false);
                        o.put("error", error.isEmpty() ? "下载失败" : error);
                    } else {
                        o.put("ok", true);
                        o.put("name", name);
                        o.put("b64", b64);
                    }
                } catch (Exception ignored) { }
                fileDone(id, status, o);
            }
        }, "pnl-nsfile").start();
    }

    private void fileDone(final String id, final int status, final JSONObject data) {
        final String js = "window.__pnlNsFile(" + JSONObject.quote(id) + "," + status + ","
                + JSONObject.quote(data.toString()) + ")";
        if (web == null) return;
        web.post(new Runnable() {
            @Override public void run() {
                try { web.evaluateJavascript(js, null); } catch (Exception ignored) { }
            }
        });
    }

    private Object[] relay(String method, String rawPath, String user, String pass,
                           byte[] body, int keep, boolean probe) throws Exception {
        String path = rawPath == null ? "/" : rawPath;
        if (!path.startsWith("/")) path = "/" + path;
        String m = (method == null ? "GET" : method).toUpperCase();

        if (isBlank(user) || isBlank(pass)) {
            return res(401, err("请先在设置里填写坚果云账号与第三方应用密码"));
        }

        // 连接测试 + 建目录
        if (probe) {
            String tip = ensureDir(path, user, pass);
            Resp g = dav("GET", path, user, pass, null, null);
            if (g.status == 401) return res(401, err("账号或密码错误（坚果云请使用「第三方应用密码」）"));
            JSONObject o = new JSONObject();
            o.put("ok", true);
            if (tip != null && !tip.isEmpty()) o.put("mkdir", tip);
            return res(200, o);
        }

        // 列目录
        if (path.endsWith("/")) {
            Resp p = dav("PROPFIND", path, user, pass, null, "1");
            if (p.status == 404 || p.status == 409) {
                JSONObject o = new JSONObject();
                o.put("files", new JSONArray());
                o.put("error", "远程目录不存在，先备份一次即可创建");
                return res(404, o);
            }
            if (p.status == 401) return res(401, err("账号或密码错误（坚果云请使用「第三方应用密码」）"));
            if (p.status >= 300) return res(p.status, err("HTTP " + p.status));
            JSONObject o = new JSONObject();
            o.put("files", new JSONArray(parsePropfind(p.bytes)));
            return res(200, o);
        }

        // 上传
        if ("PUT".equals(m) || "POST".equals(m)) {
            Resp u = dav("PUT", path, user, pass, body, null);
            if (u.status == 404 || u.status == 409) {
                ensureDir(path, user, pass);
                u = dav("PUT", path, user, pass, body, null);
            }
            if (u.status == 401) return res(401, err("账号或密码错误（坚果云请使用「第三方应用密码」）"));
            if (u.status >= 300) return res(u.status, err("HTTP " + u.status));
            if (keep > 0) {
                try { prune(path, user, pass, keep); } catch (Exception ignored) { }
            }
            JSONObject o = new JSONObject();
            o.put("ok", true);
            return res(200, o);
        }

        // 下载
        if ("GET".equals(m) || "HEAD".equals(m)) {
            Resp g = dav("GET", path, user, pass, null, null);
            if (g.status == 404) return res(404, err("云端暂无备份文件：" + path));
            if (g.status == 401) return res(401, err("账号或密码错误（坚果云请使用「第三方应用密码」）"));
            if (g.status >= 300) return res(g.status, err("HTTP " + g.status));
            JSONObject parsed;
            try {
                parsed = new JSONObject(new String(g.bytes, "UTF-8"));
            } catch (Exception e) {
                return res(502, err("云端文件不是有效的备份 JSON"));
            }
            return res(200, parsed);
        }

        // 其它方法原样转发
        Resp r = dav(m, path, user, pass, body, null);
        if (r.status == 401) return res(401, err("账号或密码错误（坚果云请使用「第三方应用密码」）"));
        if (r.status >= 300) return res(r.status, err("HTTP " + r.status));
        JSONObject o = new JSONObject();
        o.put("ok", true);
        return res(r.status, o);
    }

    /** 逐级确保远程目录存在，返回创建提示。 */
    private String ensureDir(String path, String user, String pass) throws Exception {
        String folder = splitDir(path).replaceAll("^/+|/+$", "");
        if (folder.isEmpty()) return "";
        StringBuilder cur = new StringBuilder();
        List<String> created = new ArrayList<>();
        for (String seg : folder.split("/")) {
            if (seg.isEmpty()) continue;
            if (cur.length() > 0) cur.append('/');
            cur.append(seg);
            Resp r = dav("PROPFIND", "/" + cur + "/", user, pass, null, "0");
            if (r.status == 404 || r.status == 409) {
                Resp mk = dav("MKCOL", "/" + cur + "/", user, pass, null, null);
                if (mk.status == 201 || mk.status == 200 || mk.status == 204 || mk.status == 405) {
                    created.add(cur.toString());
                }
            } else if (r.status == 401) {
                throw new Exception("账号或密码错误（坚果云请使用「第三方应用密码」）");
            }
        }
        return created.isEmpty() ? "" : "已创建远程目录 /" + join(created, "/");
    }

    /** 只保留最新 keep 份 backup_YYYYMMDD_HHMMSS.json。 */
    private void prune(String path, String user, String pass, int keep) throws Exception {
        String folder = splitDir(path).replaceAll("^/+|/+$", "");
        if (folder.isEmpty()) return;
        Resp r = dav("PROPFIND", "/" + folder + "/", user, pass, null, "1");
        if (r.status >= 300) return;
        List<String> hist = new ArrayList<>();
        for (String n : parsePropfind(r.bytes)) {
            if (BACKUP_NAME.matcher(n).matches()) hist.add(n);
        }
        Collections.sort(hist);
        int drop = hist.size() - keep;
        for (int i = 0; i < drop; i++) {
            dav("DELETE", "/" + folder + "/" + hist.get(i), user, pass, null, null);
        }
    }

    private List<String> parsePropfind(byte[] xmlBytes) {
        String xml;
        try { xml = new String(xmlBytes == null ? new byte[0] : xmlBytes, "UTF-8"); }
        catch (Exception e) { xml = ""; }
        List<String> names = new ArrayList<>();
        Matcher m = HREF.matcher(xml);
        while (m.find()) {
            String href = m.group(1).trim();
            try { href = URLDecoder.decode(href, "UTF-8"); } catch (Exception ignored) { }
            href = href.replaceAll("/+$", "");
            int i = href.lastIndexOf('/');
            String name = i >= 0 ? href.substring(i + 1) : href;
            if (!name.isEmpty()) names.add(name);
        }
        return names;
    }

    // ---------------- HTTP ----------------

    private static class Resp {
        int status;
        byte[] bytes;
    }

    private Resp dav(String method, String path, String user, String pass,
                    byte[] body, String depth) throws Exception {
        URL url = new URL(DAV_ROOT + encodePath(path));
        HttpURLConnection c = (HttpURLConnection) url.openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(25000);
        String auth = Base64.encodeToString((user + ":" + pass).getBytes("UTF-8"), Base64.NO_WRAP);
        c.setRequestProperty("Authorization", "Basic " + auth);
        c.setRequestProperty("User-Agent", UA);
        c.setRequestProperty("Accept", "*/*");
        if (depth != null) c.setRequestProperty("Depth", depth);
        if (body != null) {
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        }
        setMethod(c, method);
        if (body != null) {
            OutputStream os = c.getOutputStream();
            os.write(body);
            os.flush();
            os.close();
        }
        Resp r = new Resp();
        r.status = c.getResponseCode();
        InputStream is = null;
        try {
            is = r.status >= 400 ? c.getErrorStream() : c.getInputStream();
            r.bytes = is == null ? new byte[0] : readAll(is);
        } finally {
            if (is != null) try { is.close(); } catch (Exception ignored) { }
            c.disconnect();
        }
        return r;
    }

    /** Android 的 HttpURLConnection 对 PROPFIND/MKCOL 这类方法通常放行，个别实现会拦，兜底降级。 */
    private void setMethod(HttpURLConnection c, String method) throws Exception {
        try {
            c.setRequestMethod(method);
            return;
        } catch (Exception direct) {
            try {
                java.lang.reflect.Field f = c.getClass().getDeclaredField("method");
                f.setAccessible(true);
                f.set(c, method);
                return;
            } catch (Exception ignored) { }
            throw new Exception("当前系统不支持 " + method + " 请求");
        }
    }

    private static byte[] readAll(InputStream is) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
        return bos.toByteArray();
    }

    // ---------------- JS 回调 ----------------

    private void done(final String id, final int status, final JSONObject data) {
        final String js = "window.__pnlNsDone(" + JSONObject.quote(id) + "," + status + ","
                + JSONObject.quote(data.toString()) + ")";
        if (web == null) return;
        web.post(new Runnable() {
            @Override public void run() {
                try { web.evaluateJavascript(js, null); } catch (Exception ignored) { }
            }
        });
    }

    // ---------------- 工具 ----------------

    private static Object[] res(int status, JSONObject data) {
        return new Object[]{status, data};
    }

    private static JSONObject err(String msg) {
        JSONObject o = new JSONObject();
        try { o.put("error", msg); } catch (Exception ignored) { }
        return o;
    }

    private static String splitDir(String path) {
        String p = path == null ? "/" : path;
        if (!p.startsWith("/")) p = "/" + p;
        if (p.endsWith("/")) return p.replaceAll("/+$", "");
        int i = p.lastIndexOf('/');
        return i <= 0 ? "/" : p.substring(0, i);
    }

    /** 按段 URL 编码，保留斜杠。 */
    private static String encodePath(String path) throws Exception {
        StringBuilder sb = new StringBuilder();
        for (String seg : path.split("/", -1)) {
            if (sb.length() > 0) sb.append('/');
            if (seg.isEmpty()) continue;
            sb.append(URLEncoder.encode(seg, "UTF-8").replace("+", "%20"));
        }
        return sb.toString();
    }

    private static byte[] utf8(String s) {
        try { return s.getBytes("UTF-8"); } catch (Exception e) { return s.getBytes(); }
    }

    private static String trim(String s) { return s == null ? "" : s.trim(); }

    private static boolean isBlank(String s) { return s == null || s.trim().isEmpty(); }

    private static String join(List<String> xs, String sep) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < xs.size(); i++) {
            if (i > 0) sb.append(sep);
            sb.append(xs.get(i));
        }
        return sb.toString();
    }

    private static String msg(Throwable t) {
        String m = t.getMessage();
        return (m == null || m.isEmpty()) ? t.getClass().getSimpleName() : m;
    }
}

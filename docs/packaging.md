# 打包说明 · 组合收益回测中枢

本文件说明：**从一个干净的克隆出发，如何构建出 APK**，以及签名密钥、口令、版本号该怎么管。
仓库只保存构建输入与脚本；每次构建的产物落在仓库根的 `发行版/` 下，由 `.gitignore` 排除。

自 v1.0.8 起**只发布 APK**，不再构建 Linux AppImage（`src/linux/` 保留但停用，见 §五）。

---

## 一、产物与前置条件

| 产物 | 文件名 | 位置 |
|---|---|---|
| 网页版 | `src/index.html` | **随仓库分发**（页面源码本体，构建输入） |
| 安卓包 | `发行版/组合收益回测中枢-发行版X.Y.Z.apk` | 本地构建产物 |

| 依赖 | 用途 | 版本要求 | 探测方式 |
|---|---|---|---|
| Python 3 | 跑构建脚本 | ≥ 3.9 | `python3 -V` |
| JDK 17 | `javac` / `d8` / `apksigner` 运行时 | 17 | `$ANDROID_TOOLS/jdk*/bin/javac -version` |
| Android build-tools | `aapt2` / `d8` / `zipalign` / `apksigner` | 14（API 34） | `$ANDROID_TOOLS/android-14/` 存在 |
| Android platform | `android.jar`（compileSdk 34） | API 34 | `$ANDROID_TOOLS/android-34/android.jar` 存在 |
| Node.js | 跑 `tests/test-algorithm.js` | ≥ 18 | `node -v` |

工具链目录约定：`ANDROID_TOOLS` 指向一个含 `android-14/`、`android-34/` 与 `jdk-*/` 的目录。脚本按
`$ANDROID_TOOLS` → `~/android-tools` → `/opt/android-tools` → `/usr/local/android-tools` 依次探测，都没有就报错退出。

> `android.jar` 不在 build-tools 里，需单独取一份 platform 包（官方 `platform-34-ext7_r03.zip`），
> 解压出 `android-34/android.jar` 放进工具链目录即可。它只在编译期使用，不进仓库。

## 二、构建输入清单（缺一不可）

| 输入 | 位置 | 说明 |
|---|---|---|
| 页面 | `src/index.html` | 构建时复制为 `assets/index.html`，与仓库内页面逐字节相同 |
| 清单 | `src/android/app/AndroidManifest.xml` | 包名、权限、Activity；**不写版本号**，由脚本注入 |
| 资源 | `src/android/app/res/` | 应用名、主题、图标（含 adaptive icon 与各密度 PNG） |
| Java 源码 | `src/android/app/src/com/pnlboard/pnlhub/MainActivity.java` | WebView 壳：加载内嵌页、开 localStorage、文件选择回调 |
| 原生桥 | `src/android/app/src/com/pnlboard/pnlhub/PnlBridge.java` | `PnlAndroid` 接口：坚果云 WebDAV 中转 `nsRequest`、状态栏着色 `setSystemBars` |
| 构建脚本 | `src/android/build-apk.py` | aapt2 → javac → d8 → 组装 → zipalign → 签名，逐步断言 |

目录内只保留全新构建所需的源码与资源，不附带任何二进制外壳：`app/` 下的清单、资源与 Java 源码全部可读、可审，`classes.dex` 与 `resources.arsc` 均由本工程现场生成。

## 三、签名密钥

仓库**不含**任何密钥。首次构建需自建一套，之后长期复用同一套（换钥 = 换血统，已装机用户必须卸载重装、localStorage 数据全丢）。

```bash
cd 组合收益回测中枢
mkdir -p 密钥 && chmod 700 密钥

# 1) 生成 RSA 3072、有效期 10000 天的签名密钥
"$ANDROID_TOOLS/jdk-17.0.21+9/bin/keytool" -genkeypair \
  -keystore 密钥/组合收益回测中枢_Android签名密钥.jks -storetype PKCS12 \
  -alias pnlhub -keyalg RSA -keysize 3072 -validity 10000 \
  -dname "CN=PnlHub, OU=PnlHub, O=PnlHub, C=CN" \
  -storepass "$(cat 密钥/keystore.pass)" -keypass "$(cat 密钥/keystore.pass)"

# 2) 口令单独存文件（600），或用环境变量 PNLHUB_KS_PASS
printf '%s' '把口令写这里' > 密钥/keystore.pass && chmod 600 密钥/keystore.pass
```

- `密钥/` 与 `*.jks` 均在 `.gitignore` 内，**永远不要 `git add -f`**。
- 口令只用两种来源：环境变量 `PNLHUB_KS_PASS` ＞ `密钥/keystore.pass`。脚本里不写字面量。
- 别名默认 `pnlhub`，可用 `PNLHUB_KS_ALIAS` 覆盖；密钥路径可用 `PNLHUB_KS` 指定，或用 `PNLHUB_KS_DIR` 指定密钥目录，否则取 `密钥/` 下第一个 `*.jks`。
- 指纹断言失败时，先 `apksigner verify --print-certs` 看实际值，再决定是换密钥还是改脚本常量——**不要**为了过断言去放宽 `EXPECT_CERT_SHA`。指纹变了意味着老用户无法覆盖安装。

## 四、构建 Android APK

```bash
cd 组合收益回测中枢
ANDROID_TOOLS=/path/to/android-tools python3 src/android/build-apk.py
# 产物：发行版/组合收益回测中枢-发行版1.0.0.apk
```

脚本七步，任何一步不过都会中止：

1. 页面复制进临时 `assets/index.html`；
2. `aapt2 compile --dir app/res` 编译资源；
3. `aapt2 link` 链接清单与资源，同时注入 `--version-code` / `--version-name` / `--min-sdk-version 24` / `--target-sdk-version 34`，`-A assets` 打入页面；
4. `javac -source 8 -target 8 -bootclasspath android.jar` 编译 WebView 壳；
5. `d8 --lib android.jar --min-api 24` 生成 `classes.dex`；
6. 把 `classes.dex` 写进 aapt2 产物，`zipalign -p 4` 对齐；
7. `apksigner sign`（v1 + v2，v4 关）。

每一步产出的都是本产品自己的文件，APK 里没有任何来自其它应用的东西。

构建完自动校验：`aapt2 dump badging` 的包名/应用名/versionName/versionCode/minSdk/targetSdk/启动 Activity；
`apksigner verify` 的签名 DN 与证书指纹；`zipalign -c` 对齐；ZIP 内 `assets/index.html` 与页面源码逐字节相同。

## 五、关于 Linux 包（已停用）

v1.0.8 起不再构建 AppImage，本节仅作历史说明。

`src/linux/` 下的 `app.py`（本地 HTTP 服务 + 坚果云 WebDAV 中继）、`app.desktop`、`runtime-x86-64`、
`build-appimage.sh` 均已停用，保留是为了必要时能回滚出旧版本的桌面形态。若确需重建，参考 v1.0.7 及更早的说明。

## 六、构建后校验

```bash
cd 组合收益回测中枢
sha256sum src/index.html 发行版/组合收益回测中枢-发行版1.0.0.apk
"$ANDROID_TOOLS/android-14/apksigner" verify --print-certs 发行版/组合收益回测中枢-发行版1.0.0.apk | head -8
"$ANDROID_TOOLS/android-14/aapt2" dump badging 发行版/组合收益回测中枢-发行版1.0.0.apk | head -6
node tests/test-algorithm.js | tail -3
```

- 两载体一致性判据：仓库内页面与 APK 内 `assets/index.html` **sha256 相同**（脚本已断言）。
- **APK 逐字节可复现**：同一源码 + 同一密钥 + 同一工具链，两次构建得到同一个 sha256，可以直接拿哈希当发布指纹。
  注意 `classes.dex` 由 javac/d8 生成，换 JDK 或 build-tools 版本会改变结果——换工具链后哈希变了属正常，不是产物出错。

## 七、版本号同步点

自 v1.0.8 起版本号**只有一处**：

| 位置 | 字段 |
|---|---|
| `src/android/build-apk.py` | `VERSION_NAME`、`VERSION_CODE`（每次发布 +1） |

`AndroidManifest.xml` 里刻意不写 `versionCode`/`versionName`，全部由脚本在 `aapt2 link` 时注入，避免两处不同步。
产物文件名由脚本按 `VERSION_NAME` 自动拼成 `产品名-发行版X.Y.Z.apk`，不要手工改名。
另需同步的只有文档：`README.md` 版本表、`CHANGELOG.md` 新条目。

## 八、常见故障

| 现象 | 原因 | 处理 |
|---|---|---|
| `未找到 Android 工具链` | `ANDROID_TOOLS` 未设且三个默认位置都没有 `android-14/` | 指向含 `android-14/`、`android-34/`、`jdk-*/` 的目录 |
| `缺输入：…/android.jar` | 没放 platform 包 | 解压官方 platform 包，把 `android-34/android.jar` 放到位 |
| `缺少签名口令` | 环境变量与 `密钥/keystore.pass` 都没有 | 二选一提供；不要临时写进脚本 |
| `签名 DN 不符` | 用了别项目的 keystore | 换回本产品密钥 |
| `签名证书指纹不符` | 同上，或密钥被重新生成过 | 换回原密钥；换钥会让老用户无法覆盖安装 |
| `javac: invalid target release: 8` | 用了 JDK 8 以下 | 用 JDK 17 |
| `d8` 报 `--lib` 找不到类 | `android.jar` 版本低于代码里用的 API | 换 API 34 的 platform jar |
| 装好后白屏 | 页面路径不对或 `setAllowFileAccess` 被关 | 确认 `loadUrl("file:///android_asset/index.html")` 且未关闭 file 访问 |
| 数据不保存 | `setDomStorageEnabled` 没开 | 页面全部数据在 localStorage，这行必需 |

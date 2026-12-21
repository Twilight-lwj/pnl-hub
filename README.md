# 组合收益回测中枢

单文件网页回测看板：同花顺账本导入 + FIFO 成本口径 + 持仓净值曲线 + 多策略页管理。页面完全离线可打开，行情与分红数据联网刷新，数据只存本机。

## 当前版本

| 项 | 值 |
|---|---|
| 版本 | **v1.1.14** |
| 发布形态 | 无数据版，出厂内置账本数据已清空，首次打开为全 0 空态 |
| 仓库形态 | 源码仓库：构建输入、构建脚本与文档 |
| 许可证 | 木兰宽松许可证，第 2 版，见仓库根 `LICENSE` |

逐版变更见 [CHANGELOG.md](CHANGELOG.md)。

## 交付形态

| 平台 | 载体 | 说明 |
|---|---|---|
| 网页版 | `src/index.html` | **随仓库分发**。完全离线单文件，ECharts 5.4.3 / SheetJS 0.18.5 已内联，双击即用 |
| Android | 构建得到 `发行版/组合收益回测中枢-发行版1.1.14.apk` | **从 GitHub Release 下载**（构建后即上传，本地不存档）。包名 `com.pnlboard.pnlhub` |
| Linux（可选） | 已停用，仅保留 `src/linux/` 源码 | 不再构建 AppImage，桌面形态仅可回滚重建旧版 |

网页版是页面源码本体，APK 由它重新构建。

## 快速开始

- **网页版**：浏览器直接打开 `src/index.html`，无需联网；数据存在本机 `localStorage`
- **Android**：先构建 APK 再安装，见 [docs/packaging.md](docs/packaging.md)，首次打开为空态
- **Linux（可选）**：`bash src/linux/build-appimage.sh` 构建 AppImage

## 功能

- **同花顺账本页**：导入账本流水（xlsx / csv），按 FIFO + 费用 + 现金分红摊薄推算单位成本，生成持仓净值日 K 与成本基准线；「更新明细」以桌面 UA 打开内置同花顺账本网页版，导出文件在 WebView 内读回并自动导入
- **策略页**：出厂只内置「同花顺投资账本」一页，其余页面在「设置 → 自定义页面」自行新增，逐笔录入，代码与名称可互相查询补全；可从其他页面勾选股票连同买卖记录导入，非交易日流水归到最近交易日
- **指标卡**：总资产 / 持有市值 / 持仓盈亏 / 今日盈亏（含百分比）；货币收益 / 清仓盈亏（点击查看清仓收益与股息缴税）/ 累计分红；仓位程度 / 最大回撤 / 成本股息率
- **企业分析**：按持仓市值占比分国有企业 / 私营企业 / 外资企业 / 合资企业 / 集体企业 / 港澳台企业 / 其他（企业性质取东方财富 F10 的 `ORG_FORM`）
- **市值分析**：按总市值分大盘股（≥500 亿）/ 中盘股（100–500 亿）/ 小盘股（30–100 亿）/ 微盘股（<30 亿）
- **瀑布图**：个股当日 / 累计盈亏按 0 轴对称绘制，0 线落在卡片水平中线，正负条向两侧生长
- **顶栏**：设置 / 策略 / 刷新三个按键（刷新靠右），三键与净值卡的「30日 / 90日 / 全部」严格等长（宽度实测同步）；「策略」弹出策略卡片列表供切换
- **设置页**：长按标题或右键打开，含明暗切换、导入同花顺账本流水、自定义页面管理、坚果云备份配置、导出与导入数据

## 数据契约

- `localStorage` 键：`pnl_ths_v1`（同花顺明细快照）、`pnl_pages_v1`（页面配置）、`pnl_cash_yield_v4`（货币收益）等
- 导出备份标记：`app: pnl-hub-backup`，导入仅接受本页导出的文件
- 坚果云备份：Android 走 `PnlAndroid.nsRequest` 原生桥，Linux 壳走同源 `/ns` 中继

## 仓库结构

```
.
├── README.md                    # 本文件，含当前版本
├── CHANGELOG.md                 # 变更记录
├── LICENSE                      # 木兰宽松许可证 v2
├── SECURITY.md                  # 漏洞与凭据泄漏的私下上报渠道
├── CONTRIBUTING.md              # 分支、提交与 PR 约定
├── .env.example                 # 构建环境变量样例
├── .gitignore                   # 排除产物、缓存
├── docs/
│   ├── file-naming.md           # 文件命名规范
│   ├── privacy-security.md      # 源码隐私与安全规范
│   ├── upload-checklist.md      # 上传清单与推送前自检
│   ├── features.md              # 功能说明
│   ├── packaging.md             # 从源码构建 APK / AppImage
│   ├── strategy.md              # 策略算法说明
│   └── third-party-notices.md   # 第三方组件声明
├── src/
│   ├── index.html               # 网页版页面源码本体（随仓库分发）
│   ├── android/                 # Android WebView 壳与 APK 构建脚本
│   ├── linux/                   # Linux 启动器与 AppImage 构建
│   └── web/                     # 页面生成工具与第三方依赖原件
├── tests/
│   └── test-algorithm.js        # 141 项口径断言（node 直接可跑）
└── tools/
    ├── check-version.py         # 版本号一致性校验（发版前跑一次）
    └── release.py               # 构建 → 发 GitHub Release → 清本地包（一条命令）
```

## 构建与测试

```bash
# Android APK（需 ANDROID_TOOLS 指向构建工具链）
ANDROID_TOOLS=/path/to/android-tools python3 src/android/build-apk.py
# Linux AppImage（可选）
bash src/linux/build-appimage.sh
# 口径断言
node tests/test-algorithm.js
# 版本号一致性校验（发版前跑，任一处不一致即退出码 1）
python3 tools/check-version.py
# 一条命令发版：构建 → 传 GitHub Release → 清本地包（GITHUB_TOKEN 从环境变量读）
GITHUB_TOKEN=ghp_xxx ANDROID_TOOLS=/path/to/android-tools python3 tools/release.py
```

环境变量样例见 [.env.example](.env.example)；签名密钥管理见 [docs/packaging.md](docs/packaging.md)。

## 文档索引

- [docs/features.md](docs/features.md) — 功能说明与数据口径
- [docs/packaging.md](docs/packaging.md) — 构建步骤、签名密钥与校验
- [docs/strategy.md](docs/strategy.md) — 算法链路、成本口径与示例演算
- [docs/third-party-notices.md](docs/third-party-notices.md) — 第三方组件声明
- [docs/file-naming.md](docs/file-naming.md) / [docs/privacy-security.md](docs/privacy-security.md) / [docs/upload-checklist.md](docs/upload-checklist.md) — 仓库规范

## 隐私与安全

页面无遥测；行情刷新仅向腾讯行情接口发起只读请求。漏洞请按 [SECURITY.md](SECURITY.md) 私下上报。

## 贡献与许可

欢迎 Issue 与 PR，约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。本项目以木兰宽松许可证第 2 版发布，见 [LICENSE](LICENSE)。

## 免责声明

本项目按「现状」提供，不附带任何明示或默示的担保。行情接口与第三方网页版行为不受本仓库控制，由此产生的计算偏差请自行核对；作者不对投资损失承担责任。

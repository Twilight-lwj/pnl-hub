# 更新日志

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

## 1.6.2 - 2026-12-31

**分析与股息页夜间胶囊修复（黑底白字）**

- **问题**：夜间模式下，分析页「数据分析」与股息页「股息定投」卡片内的 2×2 胶囊仍是白底（`#F3F4F5`），数值（`#F2F6FF`）几乎不可见、标签（`#B9C6E0`）发灰、股息率（`#3F49AD`）发暗。
- **根因**：本页夜间主题挂在 `body.dark`（不是与 `:root` 同一元素），`:root` 中用 `var()` 派生的令牌 `--ink-cap-bg: var(--ink-fill)`、`--ink-cap-pri-ink: var(--ink-accent-text)`、`--ink-primary-ink` 在 `:root` 上就已求值成日间值并向下继承，`body.dark` 只改 `--ink-fill` / `--ink-accent-text` 不会让它们重新解析。
- **修复**：`--ink-cap-bg` 改指向页面底色 `--ink-canvas`（日 `#F5F6F7` / 夜 `#000000`），并在 `body.dark` 重声明 `--ink-cap-bg`、`--ink-cap-pri-ink`、`--ink-primary-ink`、`--ink-primary-soft-ink`。夜间两页胶囊为黑底白字（数值 `#F2F6FF`、标签 `#B9C6E0`、股息率 / 主色值 `#878ED3`、涨红 `#FF6B6B` / 跌绿 `#3FD6A4`）；卡片底色仍为 `--ink-surface`（夜 `#242424`），与组合 / 复盘页卡片一致。日间外观基本不变（胶囊 `#F3F4F5` → `#F5F6F7`）。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.6.2 / versionCode 55**；`tests/test-algorithm.js` 更新并新增 4 条夜间胶囊断言，**560 项通过 / 0 失败**。

## 1.6.1 - 2026-12-31

**组合顶栏三键紧凑档 · 持仓明细移除股数 · 删除导出 CSV**

- **组合顶栏三按键改紧凑档**：inkline v2.1.0 默认中档 `.ink-btn` 为 44 高 / `8px 16px` / 13·500（v1.6.0 已应用），为让按键框更紧凑，组合顶栏「更新明细 / 策略 / 刷新」改用与图表工具条同规格的小档 `--sm` 几何——视觉壳 34 高 / 最小宽 36 / `6px 10px` / r10 / 12·500·1.25，`::before` 把点击热区外扩到 44×44（`.top-right .ghost-btn,.topbar .nav-refresh`）。
- **持仓明细移除股数列**：表头去掉「股数」，行与汇总行同步去掉 `fmt0(h.qty)` / `sumQty`，空态 `colspan` 8 → 7；表格保留 名称｜成本｜现价｜市值｜持有盈亏｜收益率｜占比 七列（股息明细弹窗的股数列保留）。
- **删除导出 CSV 功能**：移除持仓明细卡头「导出 CSV」按钮（`#holdCsv`）、`csvCell` / `exportHoldingsCsv` 函数与事件绑定。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.6.1 / versionCode 54**；`tests/test-algorithm.js` 更新并新增断言，**556 项通过 / 0 失败**。

## 1.6.0 - 2026-12-31

**对齐 inkline v2.1.0 字阶 · 按钮统一中档几何**

- **字阶与字体对齐 inkline v2.1.0**（提交 `9e0b8ced`，`tokens/inkline.tokens.css` + `docs/typography.md`）：根字号解耦（`html{font-size:100%;-webkit-text-size-adjust:100%}`，`body` 承接 `--ink-fs-body`）；行高全部改为无单位倍数（1.25 主档、title-page / title-root 1.3、body-lg 1.28、dialog-body 1.6、tag 1.2），字距统一归零，金额 `tabular-nums`；字阶值更新为 display-xl 34 / metric-lg 24 / metric 20 / display-l 18 / title-page 18 / title-section 16 / num 16 / body-lg 15 / body 14 / control 13 / caption 12 / micro 11，新增 title-root 23 / title-lg / title-card / title-md 15 / list-title 14·500（compact 13）/ input-text / amount（16·600，md 18 / lg 24 / hero 34，small .75em / .6em）/ dialog-body 14 / tag 10·1.2 / btn-lg·md 13 / btn-sm 12；字重分工 400 正文 / caption / micro / tag、500 列表主标题 / title-md / 中·小按钮 / 分段选中、600 标题 / 金额 / control / 大按钮 / 导航选中（常规标题与金额不再 w700）。
- **按钮三档 × 颜色正交**：默认中档 `.ink-btn` 为 `min-height:max(44px, var(--ink-h-lg))`、`padding:8px 16px`、r14、13/500/1.25、图标 16、gap 6；大档 `--lg` 48 高 / 最小宽 120 / `10px 20px` / 13·600 / 图标 18；小档 `--sm` 34 高 / 最小宽 36 / `6px 10px` / r10 / 12·500 / 图标 14，`::before` 将热区扩到 44；颜色类（primary / solid / ghost / danger）只改颜色不改几何，`--solid` 由 14·600 改为 13·500；新增 `.ink-btn-group` / `.ink-dialog-actions` / `.ink-cta-bar`。
- **业务按键统一中档**：顶栏「更新明细 / 策略 / 刷新」、`.tab`、`.ghost-btn`、`.ok-btn` 等由 8×14 / 600 统一为 8×16 / 13·500·1.25 / r14；图表工具条 `.k-tools .mini-btn` 改用小档（6×10 / 12·500 / r10，`::before` 44 热区，选中保持 500）；删除 `fitBtnText` / `syncBtnWidth` 两段自动缩字脚本与各宽度压缩内距覆盖，`--navbtn-w` 归零。
- **角色类与业务字阶**：`.brand` title-page 18/1.3/600、`.time` caption 12/400、`.m-label` caption 600、`.m-val` metric 20/600（≥600px metric-lg 24）、`.ms-val` num 16/600、`.c-title` title-section 16/600、`.c-badge` tag 10/500、`.rb-name` body 14/500、`.rb-amt` num 16/600、`.rb-tag` tag 10/500、`.rb-seq` / `.rb-date` micro 400、`.val-row-name` title-page 18/600、`.val-input` / `.ink-input input` 400、`.ink-sheet .ink-title-page` / `.sheet h3` title-card 16/600 等。
- **全局规范化**：`font-weight:700` → 600，所有非零 `letter-spacing` → 0（仅保留图表留白 `-.6px` 一处），移除字阶 `calc(... - 1px / 2px)` 偏移。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.6.0 / versionCode 53**；`tests/test-algorithm.js` 更新旧断言并新增 [33] inkline 2.1.0 字阶与按钮三档断言，**554 项通过 / 0 失败**。

## 1.5.1 - 2026-12-31

**墨线靛蓝主题回归 · 表头字重统一 · 字号微调 · 导航滑块对齐 · 清仓间距修复**

- **主题色改回墨线靛蓝**：默认主题色由蜜金 `#F8C91C` 改为墨线靛蓝 `#3F49AD`（inkline 27+1 兼容色 `inklineIndigo`）——`--ink-accent #3F49AD`、`--ink-accent-rgb 63,73,173`、`--ink-accent-hover #374097`、`--ink-accent-pressed #303884`、`--ink-on-accent #FFFFFF`、`--ink-accent-text` 日 `#3F49AD` / 夜 `#878ED3`；选中态、主按钮、Dock 滑块、导航短下划线同步切换。
- **持仓走势表头字重修复**：`.c-title-btn` 去掉 `font:inherit`（改为 `font-family:inherit`），按钮式表头不再被重置回 400 字重 / 20px 行高，与「回调榜单」等普通表头一致（600 / 22px）。
- **字号下调**：卡片表头 `.c-title` 16 → 15px；复盘榜单股票名称 `.rb-name` 16 → 15px、金额 `.rb-amt` 16 → 15px；组合页顶部六个卡片金额数值下调 2px（四卡 `.m-val` 24 → 22 / 行高 30，宽卡 `.ms-val` 16 → 14 / 行高 18，≤330px 降档同步为 18）。
- **最近调仓间距**：金额列由定宽 48 / 42px 改为 `auto`（≤360px 为 `14px 36px minmax(0,1fr) auto auto`、间距 6px），5 位金额不再溢出贴住「清仓」。
- **实体导航栏对齐**：滑块格宽扣除左右 8px 内距后按内容区 5 等分（`--dock-cell: calc((100% - 16px) / 5)`），18×3 短下划线精确居中于各格。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.5.1 / versionCode 52**；`tests/test-algorithm.js` 更新并新增断言，**525 项通过 / 0 失败**。

## 1.5.0 - 2026-12-31

**Inkline 2.0 界面重构（蜜金主题色 · 系统字体栈 · v2 字阶与圆角）· 移除 Linux 桌面壳**

- **设计系统对齐 inkline v2.0.0**：以 `Twilight-lwj/inkline` v2.0.0 的 `tokens/inkline.tokens.css` 与 `css/inkline.css` 为基准重写令牌层与组件层——默认主题色改为蜜金 `#F8C91C`（`--ink-accent` 实底 / `--ink-on-accent` 深色字 / `--ink-accent-text` 文字色，日 `#856904`、夜 `#F8C91C`）；灰底白卡表面体系（日 `#F5F6F7` 画布 / `#FFFFFF` 白卡 / `#F3F4F5` 软面 / `#E8EAED` 按压，夜 `#000000` / `#242424` / `#2E2E2E` / `#3A3A3C`）；圆角阶梯 `--ink-r-xs 6 / sm 10 / md 14 / lg 20 / xl 24 / 2xl 28 / full 999`；字阶 11+1 档全部 `calc(px * --ink-font-scale)`：display-xl 32/40、metric-lg 24/32、metric 20/26、display-l 18/24、title-page 20/26、title-section 16/22、num 16/20、body-lg 15/19、body 14/20、control 13/18、caption 12/16、micro 11/14、nav-label 11；删除 ≥840px 自动上浮。
- **系统字体（零内嵌字体）**：删除 4 条 `@font-face`（Outfit / Nunito base64），界面与图表统一系统字族 `--ink-font-interface`，页面体积约 3.1MB → 2.7MB。
- **组件层**：按钮最小热区 44 / 圆角 14 / 内距 8×14 / control 600；卡片圆角 20 + `--ink-shadow-card`、卡片间距 12；输入框 40 高圆角 14 + 焦点环；底部抽屉圆角 24 + `--ink-shadow-sheet`；遮罩取 `--ink-scrim`；选中态与主按钮改蜜金实底深色字，按压反馈改中性 `--ink-pressed`；盈亏红涨绿跌改用 `--ink-cap-pos-ink #A31B1B` / `--ink-cap-neg-ink #056044`（夜 `#FF6B6B` / `#3FD6A4`）。
- **导航栏三形态单滑块**：悬浮 Dock 栏高 56 / 内衬 4 / 滑块 44 高圆角 22 / 格宽上限 72（`--ink-shadow-dock`）；实体导航栏贴底通栏 + 18×3 短下划线（`--ink-nav-on`）；横屏 ≥720px 左侧 Rail 84px、项 68×64、竖排 accent-soft 选中块；滑块定位改为纯 CSS（`--dock-cell` × `--dock-idx`），三种形态共用同一套令牌。
- **图表与主题**：`CHART_FONT` 走系统字族，`UP #A31B1B` / `DOWN #056044`，`palette()` 取 inkline 令牌；`applyTheme` 同步 `documentElement[data-theme]` 与 `theme-color` / 系统栏 `#F5F6F7`（夜 `#000000`）；窄屏图表工具条收紧内距并允许换行，360px 无横向溢出。
- **移除 Linux**：删除 `src/linux/`（`app.py`、`app.desktop`、`build-appimage.sh`、`make-embedded.py`、`runtime-x86-64`、图标）及 README / docs / CHANGELOG / `.env.example` / `.gitignore` / 模板 / `PnlBridge.java` 注释 / `tools/check-version.py` 中的 Linux 与 AppImage 描述，仓库只保留 Android APK 构建链路；`src/android/build-apk.py` 支持 Windows 工具链（自动选用 `.exe` / `.bat`）。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.5.0 / versionCode 51**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 断言更新为 inkline v2 规范，**520 项通过 / 0 失败**。

## 1.4.1 - 2026-12-28

**走势统计与 KPI 口径改弹窗 · 默认折线走势 · 最近调仓置顶 · 各页首卡同距**

- **持仓走势弹窗**：移除走势卡内联「持仓统计 ▾」折叠条（`#statFold` / `#statStrip` / `pnl_stat_fold_v1`）；点「持仓走势」卡片标题（`#kTrendOpen`）打开底部弹窗「持仓走势」（`#kTrendMask` / `#kTrendSheet`）：meta 显示区间，磁贴展示持有市值 / 持有成本 / 持有盈亏（红涨绿跌）/ 入金合计 / 总资产（通栏）；空态保留导入提示。
- **KPI 口径弹窗**：顶栏四卡标题（总资产 / 持仓市值 / 持仓盈亏 / 今日盈亏）点按由 toast 改为底部弹窗（`#kpiMask` / `#kpiSheet`），显示指标名、当前值（保留千分位与红绿）、副值与口径说明；保留 `title`、键盘 Enter/Space 可达，Esc / 点遮罩 / 关闭键可关。
- **默认折线走势**：持仓走势「折线走势 / K线走势」按钮换位（`#kType` 折线在前且 `.active`），默认 `kType = 'line'`，图例 `data-type="line"` 同步；最高 / 最低标注仍仅在「全部」+ K 线走势显示。
- **复盘页**：最近调仓（`#rbRecentCard`）移到最上——最近调仓 → 回调榜单 → 踏空榜单；横屏下回调 / 踏空并排、最近调仓通栏。
- **顶栏与首卡间距**：移除复盘 / 分析 / 股息三页 `header.ana-head` 说明行与页内隐藏标题；分析 / 股息状态胶囊（`#anaState` / `#valState`）内嵌顶栏时间行 `.time-line`（仅这两页显示）；各页顶栏到底部首卡间距实测 10px，与组合页一致。
- **字号**：分析页 / 股息页股票名称 20px（`--ink-fs-title-page`，≤330px 降 15px），复盘页股票名称 15px（`--ink-fs-title-section`）。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.4.1 / versionCode 50**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 更新至 **520 项通过 / 0 失败**。

## 1.4.0 - 2026-12-28

**改名「价值投资」· 买卖复盘页独立 · 底部导航栏（悬浮 / 实体）· 组合页卡片换位**

- **产品改名**：组合回撤中枢 → **价值投资**——页面 `<title>` / 顶栏 / 导出文件名 `价值投资_*.json`，Android `LABEL` 与 `strings.xml`，APK 文件名 `价值投资-发行版1.4.0.apk`，README 与 docs 全量同步（包名 `com.pnlboard.pnlhub`、签名证书不变，可覆盖安装）。
- **页面标题去「中枢」**：组合「价值投资」、复盘「买卖复盘」、分析「数据分析」、股息「股息定投」、设置「设置」；股息页副行同步「股息 · 更新 HH:MM / 股息 · 待刷新」。
- **买卖复盘页独立**：回调榜单 / 踏空榜单 / 最近调仓三卡从组合页移入 `#tabReview`，顶栏标题「买卖复盘」并隐藏时间与按键；横屏下回调 / 踏空并排、最近调仓通栏。
- **组合页换位**：持仓走势（`#kCard`）移到今日盈亏（`#wfDayCard`）上方；横屏排序改为 指标卡 → 持仓走势 → 今日 / 持有盈亏 → 其余卡片。
- **底部导航栏**：Dock 由四格改为五格「组合 / 复盘 / 分析 / 股息 / 设置」（原「求值」改「股息」，格宽 `(100vw−24)/5`、滑块索引 0~4，新增 `dkReview` 图标）；设置页新增「导航栏」选项——悬浮导航栏 / 实体导航栏（默认实体，`pnl_navbar_v1` 持久化并纳入导出 / 导入）：实体导航栏贴底通栏、顶部 1px 分隔线、图标 22px 上 / 文字 11px 下、选中项主色粗体 + 18×3 下划线（日间 `#3F49AD` / 夜间 `#8C96F2`），页面 / Toast / 悬浮键同步上移避让；横屏 ≥720px 仍为左侧 Rail。
- **分析页股票卡片**：名称独行 + 下方 2×2 胶囊（现价 ｜ 股息率（实时 `yieldText = 每股分红 ÷ 现价`，主色） / 0%增速回本价格 ｜ 距回本价），标签与数值统一 13px、配色同股息页；文案同步「0%增速回本价格 / 5%增速回本价格 / 距回本价」（列表与估值弹窗一致）。
- **股息卡片**：名称独行 + 2×2 胶囊（初始成本 ｜ 距解锁价 / 预估成本 ｜ 定投次数），标签与数值统一 13px，≤330 降 11px。
- **走势卡**：最高 / 最低标注仅在「全部」+ K 线走势显示；回调榜恢复常显实际条数。
- **深色 Dock**：栏体 `#32343C`、滑块实底 `#454A66`、未选图标 `#A2A7B4` / 选中 `#D2D7FF`（无描边）。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.4.0 / versionCode 49**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 更新至最新断言。

## 1.3.47 - 2026-12-28

**改名「组合回撤中枢」· 分析/求值卡片改版 · 极值标注与回调榜修正 · 深色 Dock 提亮**

- **产品改名**：组合收益回测中枢 → **组合回撤中枢**——页面 `<title>` / 顶栏 / 导出文件名 / 无障碍标签，Android `LABEL` 与 `strings.xml`，APK 文件名，README 与 docs 全量同步（包名 `com.pnlboard.pnlhub`、签名密钥不变，可覆盖安装）。
- **分析页股票卡片**：名称独行（`title-page` 20px，≤330 降 15px），下方 2×2 胶囊均分整宽——现价 ｜ 股息率 / 0%增速回本价格 ｜ 距回本价；新增实时股息率 `yieldText`（每股分红 ÷ 现价 × 100，2 位小数，主色），`applyPrices` 刷新时同步重算；文案 `无增长买入价`→`0%增速回本价格`、`5% 增速回本价`→`5%增速回本价格`、`差值`→`距回本价`（估值弹窗 `千金表·差值`→`距回本价`），副标题 / 空态 / aria-label 同步；胶囊高 26px、内距 `0 7px`，标签与数值统一 `--ink-fs-control` 13px（数值 700 等宽），配色同求值页（市值 `cap-val`、股息率主色、距回本价正红负绿）；≤360 / ≤330 收紧，≤330 降 micro 11px / 高 24px。
- **求值页股票卡片**：`.val-row` 改纵向 flex，名称 20px 独行靠左，下方 `.val-row-kvs` 2×2 胶囊均分（初始成本 ｜ 距解锁价 / 预估成本 ｜ 定投次数）；标签与数值统一 13px；≤330 名称 15px、胶囊 11px。
- **走势卡**：最高 / 最低标注仅在「全部」+ K 线走势生成（`showExt = kWin === 0 && kType === 'k'`），grid top 24 / 8 随标注显隐。
- **回调榜**：取消「不足 6 条整卡隐藏」，常显实际条数，空态「暂无回调个股 / 暂无踏空个股」。
- **深色 Dock**：`--ink-dock-solid-bg` `#32343C`、`--ink-dock-solid-pill` 实底 `#454A66`、`--ink-dock-icon-off` `#A2A7B4`、`--ink-dock-icon-on` `#D2D7FF`，不加高亮描边；横屏 Rail 选中块同色。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.47 / versionCode 48**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 增至 **496 项通过**。

## 1.3.46 - 2026-12-28

**顶栏四卡收紧 · 字阶精简（删 mono / reading / display-2xl，18/26 统一 20）· 走势卡改版 · 坚果云备份折叠 · 回调/踏空榜修正**

- **顶栏四卡**：新增 `--ink-fs-metric-lg`（手机 20/26、桌面 22/28）仅用于 `.m-val`；卡片内距 10/12、数值上距 3、副行上距 2、宽卡小指标行内距 1，四卡与宽卡同高 82，底部留白 15px → 1px；≤330 降档补 `!important`。
- **字阶精简为 11 个 role（6 文本 + 5 数值）**：删 `mono`（`--ink-font-mono / --ink-fs-mono / --ink-lh-mono`、`.ink-mono`）、删 `reading`（`--ink-font-reading / --ink-fs-reading / --ink-lh-reading`、`.ink-reading`）、删 `display-2xl`（`--ink-fs-display-2xl / --ink-lh-display-2xl`、`.ink-display-2xl`、`--ink-font-display`）；手机端 `--ink-fs-micro` 10.5→11px、`CH_FS.axis` 10.5→11、`fitBtnText` fsMin 10.5→11；`display-l / title-page / metric / metric-lg` 手机统一 20/26、桌面 22/28；≤360 持仓表字距 -.6px；≤380 顶栏左右 8 / gap 4 / 按钮组 4 / 刷新键左边距 0（20px 标题完整显示）。手机端实际字号仅剩 11 / 13 / 15 / 20 / 32 五档。
- **走势卡改版**：图例移到卡片底部（DOM `#kLegend`：累计盈亏 / 盈亏线 / 零轴，空态隐藏）；工具条 `.chart-tools.k-tools` 左 `#kType`（K线走势 / 折线走势）右 `#kRange`（30日 / 90日 / 全部）；折线模式 series[0] 改收盘折线（2px 红），最高/最低、盈亏线、零轴保留，图例图标随类型切换；grid top 40→24；≤345 五键内距 4px、字号 micro 11px。
- **坚果云备份折叠**：标题右侧 `#nsFold`（展开 ▾ / 收起 ▴），默认收起只露「云端恢复 / 立即备份」与状态行，展开显示邮箱 / 许可密码 / 目录与说明，状态记 `pnl_ns_fold_v1`；按钮「从云端恢复」→「云端恢复」。
- **设置页**：移除最底部「返回」按键（`#setClose` 及监听）。
- **回调 / 踏空榜修正**：回调榜仅取下跌（`chg < 0`）升序 TOP6、踏空榜仅取上涨（`chg > 0`）降序 TOP6，不再互相凑数；回调榜不足 6 条整卡隐藏；已卖出个股行情失败改 60 秒冷却重试（`rbQuoteFailAt`），手动刷新 / 更新明细时 `rbRefreshSold()` 并行重取已卖出个股现价覆盖 `rbQuoteCache`。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.46 / versionCode 47**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 增至 **480 项通过**。

## 1.3.45 - 2026-12-28

**P1 交互补全 + P2 呈现：持仓表排序与盈亏行底纹 · 刷新 loading · 走势区间 · KPI 千分位/口径 · 导出 CSV**

- **持仓明细表头排序**：市值 / 持有盈亏 / 收益率 / 占比 四列可点（`.th-sort`，`aria-sort` 同步、`▲/▼` 指示）；默认市值升序，同列点按 asc ⇄ desc，换列默认降序；排序只在内存（`holdSort`），刷新行情重渲染时保留；同值按市值兜底。排序表头内距收紧（`.th-sort` padding `4px 1px`、`th[aria-sort]` 左右 1px），箭头 `.th-ar` 由固定 8px 改为按内容自适应，避免「市值▲」与「持有盈亏」相贴（390 / 360 宽下间隙 3px+）。
- **盈亏行浅底**：`--ink-row-pos-bg`（日 `rgba(198,40,40,.08)` / 夜 `rgba(255,107,107,.12)`）与 `--ink-row-neg-bg`（日 `rgba(15,138,95,.08)` / 夜 `rgba(52,211,153,.12)`），红涨绿跌，只染个股行；打印时背景置透明。
- **行情刷新 loading**：`setQuoteBusy(on)` — `#btnRefresh` 禁用 + `is-busy` 旋转小圈、`.metric-grid.top` 与 `#kCard` 加 `is-loading`（opacity .55）；`state.quoting` 防并发重复请求，`finally` 恢复；`prefers-reduced-motion` 下关闭动画与过渡。
- **走势区间 30 / 90 / 全部**：`#kRange` 组按钮，切换只改 `dataZoom[0].start`（`kWin`），不做框选；默认「全部」。
- **KPI 口径点按**：总资产 / 持仓市值 / 持仓盈亏 / 今日盈亏四个标签可点（`role="button"`、`tabIndex=0`、Enter/Space 触发），手机弹 toast、桌面保留 `title`。
- **KPI 金额千分位**：`fmtKpi` / `signedKpi` 仅用于显示层，7 位以内千分位（`442,240.00`），≥1e7 走万（`1234.6万`）、≥1e8 走亿（`12.35亿`）；`maxDD` 同步；计算与 `title` 仍走 `fmt`。
- **持仓明细导出 CSV**：表头「导出 CSV」按钮（`#holdCsv`），UTF-8 BOM、与表格同源公式与当前排序、含汇总行。
- **样式与 token**：股票卡片文本位置覆盖（`.ana-row` 两列等宽、`ana-kv-*` / `val-kv-*` 标签左值右、长名截断）；夜间 `--ink-cap-pos-ink` `#FF7676 → #FF6B6B`、夜间 Dock 滑块 `rgba(140,150,242,.17)`；≤380 顶栏标题省略、≤330 极窄屏兜底（KPI 数值降档、求值卡片「名称 + 次数」弹性列）。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.45 / versionCode 46**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 增至 **454 项通过**。

## 1.3.44 - 2026-12-28

**图表配色统一：企业类型条 8 槽位色值微调**

- **`bucketColors()` 色值微调**（企业类型横向条，槽位顺序 国有 / 私营 / 外资 / 合资 / 集体 / 港澳台 / 其他 / 未分类）：
  - 日间：橙 `#A86412 → #BE7C24`、青 `#1F7A8C → #2B93A6`、绿 `#5C7A1F → #75962B`
  - 夜间：紫 `#C3A4E8 → #A994D6`、绿 `#A8C95E → #98BE56`
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.44 / versionCode 45**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 438 项通过。

## 1.3.43 - 2026-12-28

**第二批微调：夜间 token 对比 · Dock 图标选中态（夜间主色）**

- **夜间 token 微调**：`--ink-surface-alt` `#1F1F22 → #232326`（次表面回到主表面附近）；`--ink-border` `#3D3D3D → #45454A`（分割线更清晰）；`--ink-cap-pos-ink` `#FF8A8A → #FF7676`（盈利胶囊文字更饱和）。
- **Dock 图标选中态**：新增 `--ink-dock-icon-off / --ink-dock-icon-on`——日间两者均 `#000000`（保持「图标不变色、选中只由滑块表达」）；夜间未选中 `#8E8E8E`、选中 `#8C96F2` 主色。夜间滑块 `--ink-dock-solid-pill` 由 `#333338` 改 `var(--ink-primary-soft)`（主色 12% 淡底），`--ink-dock-solid-icon` 由 `#FFFFFF` 改 `#8E8E8E`。`.ink-dock-item` 图标色改取 `--ink-dock-icon-off`（含 `.pressed`），新增 `[aria-selected="true"]` 及 `.pressed` 取 `--ink-dock-icon-on`。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.43 / versionCode 44**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 438 项通过。

## 1.3.42 - 2026-12-28

**第一批微调：指标卡间距 8px · 夜间 token 对比微调**

- **间距**：`.metric-grid` 的 `gap` 与 `margin-bottom` 由 7px 调到 8px；顶部宽卡三行小指标 `.metric-grid.top .ms-item` 上下内距 `1px 0 → 2px 0`，六项数值行距更松。
- **夜间 token 微调**：`--ink-surface-alt` `#1A1A1A → #1F1F22`（深色次表面与主表面拉开层次）；`--ink-text-tertiary` `#9A9A9A → #A6A6A6`（三级文字提亮）；`--ink-cap-pos-ink` `#FF9A9A → #FF8A8A`（盈利胶囊文字更饱和）；`--ink-dock-solid-pill` `#000000 → #333338`（Dock 滑块在深色底上可辨）。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.42 / versionCode 43**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 438 项通过。

## 1.3.41 - 2026-12-28

**全站样式并入 Inkline token 体系 · 图表字号统一 CH_FS · 字体改系统字体栈**

- **全站旧变量替换为 `--ink-*` token**：v8–v11 样式层里的本地变量（`--bg / --card / --ink / --ink2 / --ink3 / --line / --edge / --edge-strong / --surface-2 / --surface-3 / --accent* / --red / --green / --blue / --gold / --amber* / --warn* / --r-*`）全部改写为 Inkline token 并删除旧定义——页面底色 `--ink-canvas`（日 `#FFFFFF` / 夜 `#000000`）、卡片 `--ink-surface`（日 `#EEF0F4` / 夜 `#242424`）、主色 `--ink-primary`（日 `#3F49AD` / 夜 `#5B68D6`）、涨跌 `--ink-danger` / `--ink-success`、圆角 `--ink-r-sm 10 / -md 12 / -lg 14`、间距 `--ink-s-3 12 / -s-4 16`；日夜仍由 `body.dark` 一套开关切换。
- **字体改系统字体栈**：移除内嵌 `WenYuan Round`（约 1.9MB）与 `Maple Mono`（约 26KB）两个 `@font-face`，界面字体改 `--ink-font-interface`（Nunito / Noto Sans CJK SC / PingFang SC…），图表字体 `CHART_FONT` 改 Outfit / Nunito / Noto Sans CJK SC；页面体积 5.0MB → 3.1MB，离线仍可打开。
- **ECharts 字号统一**：新增 `CH_FS = { axis: 10.5, legend: 11, tip: 11 }`，走势图与三张环形图的轴标签 / 图例 / tooltip / 最高最低标注全部由字面量 9 / 10 / 11 改为 `CH_FS.*`；日期标签量宽同步取 `CH_FS.axis`。
- **顶栏自动缩字下限**：`fitBtnText` 最小字号由 8px 提到 10.5px（micro 档），不再把按钮文字缩到不可读。
- **版本与测试**：`src/android/build-apk.py` 升至 **1.3.41 / versionCode 42**；`src/index.html` build 注释、README / docs / CHANGELOG 同步；`tests/test-algorithm.js` 同步被替换的 token 文本断言（438 项通过）。

## 1.3.4 - 2026-12-28

**求值 / 分析页卡片全胶囊化 · 全站字号统一 13 个 role · Inkline token 补全**

- **求值页卡片全胶囊**：列表卡片四个文本项（定投次数 / 初始成本 / 预估成本 / 现价距离）全部改为胶囊——`.val-kv` 高 24px、内距 `0 10px`，`.val-row-dist` 高 22px、内距 `0 9px`，全圆角、`justify-content: center`，标签 micro 10.5px + 数值 num 15px 同胶囊内中轴对齐；新增「现价距离解锁价格 ±x%」胶囊（现价 ÷ 起始档档位价 − 1 的整数百分比，正红 / 负绿 / 零主色 / 无分红弱化）；胶囊底 `--ink-cap-bg: var(--ink-canvas)` 跟随页面底色（日 `#FFFFFF` / 深 `#000000`），初始成本有值时同样使用页面底色、文字 `--ink-cap-pri-ink` 主色高亮（删除 `--ink-cap-pri-bg`）；卡片内距 `12px 14px 13px`、行距 `5px`。
- **分析页卡片移植求值页胶囊状态**：第 1 行名称 + 差值胶囊（高 22px、内距 `0 9px`），第 2 行现价胶囊（贴左）+ 无增长买入价胶囊（贴右，高 24px、内距 `0 10px`）；语义色走 `--ink-cap-pos-ink / neg-ink / pri-ink / val / ink`，数值为「—」时胶囊标 `data-na="1"` 弱化（新增 `markKvNa()`，渲染与刷新同步）；新增 `.ana-row:focus-visible` 焦点环，打印 / 强制色样式纳入 `.ana-kv`；≤360px 胶囊内距 8 / 7px、高 23 / 21px。
- **全站字号统一为 13 个 role（11 文本 + 2 数值）**：新增 `--ink-fs-metric: 18px / --ink-lh-metric: 24px`、`--ink-fs-num: 15px / --ink-lh-num: 20px` 与 `.ink-metric / .ink-num`；5 个 `<style>` 块 201 条含字号规则中 134 条改写为 `var(--ink-fs-*)` 并同步 `line-height`，删除 9 条冗余覆盖（`html{font-size:15px}` 及各窄屏降档）；JS 内联 2 处改 token，全站无字面量 `font-size`。层级：品牌 / 页面标题 18 · 卡片标题 15 · 指标大数 18 · 次级数值 15 · 正文 / 输入 / 按钮 13 · 标签 11 · 角标 / 胶囊标签 10.5 · 表格 11（≤360px 10.5）。
- **Inkline token 补全**：`--ink-focus / focus-halo / focus-w / focus-off` 统一 `:focus-visible` 焦点环；`--ink-ease-in / out / spring` 三档缓动；`--ink-z-sticky 20 / fab 40 / dock 45 / overlay 70 / toast 90` 五档层级；`--ink-link / hover / visited / active` 链接四态；`--ink-shadow-color` + `--ink-shadow-strength` 派生三档阴影；新增 `@media print` 与 `@media (forced-colors: active)` 样式。
- **排版挤压修正**：组合页顶部两张宽卡六项小指标全屏宽改为「标签左 / 数值右」三行（15px 数值不再互压）；顶栏「更新明细」内距 `0 7px → 0 5px`（13px 不再被自动缩到 12.5px）；持仓明细 8 列表格收紧列距与字距（首列 4 / 末列 2 / 中间列 1 / 字距 -0.4px），自然宽 399 → 352px ≤ 354px，≤360px 表格降一档 micro（10.5px）。
- **版本戳与测试**：`tests/test-algorithm.js` 更新至 438 项通过并新增 [30] v1.3.4 断言；`src/android/build-apk.py` 升至 **1.3.4 / versionCode 41**；README / docs / CHANGELOG 同步。

## 1.3.3 - 2026-12-26

**横屏微调：四卡改回靠左、第二行宽卡压矮；坚果云备份覆盖组合 / 分析 / 定投三页**

- **顶部四卡改回靠左（仅横屏）**：移除横屏 `.card.metric` 卡内 flex 居中覆盖，四张指标卡（总资产 / 持仓市值 / 持仓盈亏 / 今日盈亏）恢复左对齐。
- **第二行两张宽卡压矮（仅横屏）**：`.metric-grid.top` 行高由 `1fr` 改为 `auto`，宽卡上下内边距 8px → 5px，两张宽卡高度由 85px 降到 44px，内容完整居中。
- **坚果云备份三页通备（通用）**：导出 / 云端备份数据结构覆盖——组合 `ths`（持仓明细 / 流水 / 入金）、分析 `watchlist` + `dividends`（`pnl_dividends_v1` 分红缓存，股息率与档位价依赖）、定投 `valCfg`（档位区间 / 各档买入价 / 初始成本）；新增 `pnlAna.getDivs / setDivs`，恢复后自动重绘分析行情与求值列表；备份成功与恢复完成状态显示「组合 N 只 · 分析 M 只 · 定投 K 只」；设置页补充覆盖范围说明。
- **版本戳与测试**：`tests/test-algorithm.js` 更新至 430 项通过并新增 [29] v1.3.3 断言；`src/android/build-apk.py` 升至 **1.3.3 / versionCode 40**；README / docs / CHANGELOG 同步。

## 1.3.2 - 2026-12-26

**平板横屏微调：持仓走势与双榜换位 · 侧栏按钮组靠顶 · 顶部四卡居中**

仅 `@media (orientation: landscape) and (min-width: 720px)` 生效，竖屏布局不变。

- **持仓走势 ↔ 回调/踏空榜单互换位置**：持仓走势卡片加 `id="kCard"`，横屏 `#comboPanel` 子项用 `order` 重排——指标卡 1 → 今日/持有盈亏 2 → 回调/踏空榜单 3 → `#kCard` 4 → 最近调仓等其余卡片 5；页面顺序变为：顶部指标卡 → 今日盈亏 + 持有盈亏 → 回调榜单 + 踏空榜单 → 持仓走势 → 最近调仓 → 其余分析卡片。
- **侧栏按钮组靠顶**：横屏 Rail `justify-content: center` 改为 `flex-start`，顶部内边距 16px（原 12px），四个按钮自栏顶向下排列。
- **顶部一行四卡片居中**：横屏 `.metric-grid.top .card.metric` 改 `display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center`，四张指标卡（总资产 / 持仓市值 / 持仓盈亏 / 今日盈亏）标签、数值、副行水平垂直居中。
- **版本戳与测试**：`tests/test-algorithm.js` 更新版本戳并新增 [28] v1.3.2 断言；`src/android/build-apk.py` 升至 **1.3.2 / versionCode 39**；README / docs / CHANGELOG 同步。

## 1.3.1 - 2026-12-26

**平板横屏适配：左侧 Rail 侧边栏 + 组合页卡片并排 / 四列 + 分析求值双列**

仅 `@media (orientation: landscape) and (min-width: 720px)` 生效，**竖屏模式布局保持原样**（基础 Dock 胶囊、两列三行指标卡、今日→走势→持有、回调→踏空上下堆叠、分析求值一行一张均未改写）。

- **Dock → 左侧 Rail（Inkline 平板 Rail 规范）**：横屏时 `#inkDock` 由底部胶囊改为左侧固定侧栏，栏宽 84px（`--ink-rail-w`）、底色 `--ink-canvas` 无分割线与阴影、项 68×64（`--ink-rail-item-w/-h`）、圆角 14、项间距 8、组在栏内垂直居中；图标 24 + 间隙 4 + 文字标签 12px（Dock 按钮内新增 `.ink-dock-label`「组合 / 分析 / 求值 / 设置」，竖屏 `display:none` 保持原样）。选中态改为 Inkline Rail 规范：`--ink-rail-selected-bg`（浅 `rgba(63,73,173,.11)` / 深 `rgba(140,150,242,.12)`）淡底块 + `--ink-rail-selected-ink`（浅 `#3F49AD` / 深 `#8C96F2`）图标与 700 标签；未选中透明底 + 次要图标 / 三级文字；滑块隐藏、按压抵住墨账 `pressed` 靛蓝底。`body` 左侧留 84px，内容区在剩余宽度居中；`aria-orientation` 随横竖切换（vertical / horizontal），侧栏与 Dock 共用上下/左右方向键移项；悬浮「添加自选」与 Toast 按内容区居中，横屏取消底部 Dock 让位。
- **组合页顶部指标卡**：`.metric-grid.top` 横屏改 `repeat(4, minmax(0, 1fr))` 一行四列均分（总资产 / 持仓市值 / 持仓盈亏 / 今日盈亏），两张宽卡（货币收益 / 清仓盈亏 / 累计分红 与 仓位程度 / 持有回撤 / 成本股息率）各 `grid-column: span 2` 仍在第二行并列。
- **今日盈亏 / 持有盈亏并排**：`#comboPanel` 横屏改两列网格（`grid-auto-flow: row dense`），`#wfDayCard` 第 1 列、`#wfPnlCard` 第 2 列同排均分，置于今日盈亏原位置（走势图上方）；其余卡片跨两列；卡片外边距归零由 10px 网格间距统一。
- **回调榜单 / 踏空榜单并排**：`#rbOppCard` 第 1 列、`#rbMissCard` 第 2 列同排均分，置于回调榜原位置（最近调仓上方）。
- **分析 / 求值页双列**：`.ana-rows` / `.val-rows` 横屏改为 `repeat(2, minmax(0, 1fr))` 等宽网格（间距 8px），一行两张股票卡片均分。
- **版本戳与测试**：`tests/test-algorithm.js` 更新版本戳并新增 [27] v1.3.1 断言；`src/android/build-apk.py` 升至 **1.3.1 / versionCode 38**；README / docs/features / docs/packaging / CHANGELOG 同步。

## 1.3.0 - 2026-12-25

**组合页：回调榜单 / 踏空榜单双榜 + 最近调仓序号与列序**

- **修复「调仓机会只显示 3 个」**：原逻辑 `rows.filter(chg < 0)` 只保留下跌记录后再取前 6，卖出后上涨/持平的票全部被丢弃；现改为全部卖出按涨跌幅排序取个股前 6，始终 6 行。
- **双榜口径：按最新一笔卖出为时间节点**：`renderRebalance` 用 `latest = new Map()` 按个股取**最新一笔卖出**（`date` 最新；同日取流水 `idx` 靠后）作为时间节点与基准价，`chg=(cur−price)/price×100`、`opp=qty×(cur−price)`；更早的卖出不再参与（样例中永新股份 10-23 卖 11.29、12-17 再卖 12.88 → 取 12-17 / 12.88）。回调榜单（原「调仓机会」）按 `chg` 升序 TOP6、右侧「`回调xx元`」（旧文案「避免损失」全面移除，title 同步）；**新增「踏空榜单」**（`#rbMissCard` / `#rbMissList`，置于回调榜单下方、最近调仓上方，纳入 `EXTRA_CARDS`）按 `chg` 降序 TOP6、右侧「`踏空xx元`」；不足 6 只时由上涨/持平个股补齐并按方向显示文案；两榜 `data-label` 为 `pullback / miss / flat`，保留 `data-code / date / pct / opp` 与 title 明细；空态「暂无调仓记录 / 暂无卖出后行情数据」。
- **最近调仓：序号 + 列重排 + 间距统一**：列为 `序号 ｜ 日期 ｜ 股票名称 ｜ 状态 ｜ 金额`（`rb-seq / rb-date / rb-name / rb-tag / rb-amt`，序号 `i+1` 金色 700），网格固定 `16px 42px minmax(0,1fr) auto 48px` + `column-gap: 8px`（≤360px `14px 38px minmax(0,1fr) auto 42px` + 5px），`rb-tag` 左对齐、`rb-amt` 右对齐；日期倒序规则不变。
- **测试与版本戳**：`tests/test-algorithm.js` 更新调仓相关旧断言并新增 [26] v1.3.0 断言（共 **412 项全过**）；`src/android/build-apk.py` 升至 **1.3.0 / versionCode 37**；README / docs/features / docs/packaging / CHANGELOG 同步。

## 1.2.1 - 2026-12-24

**分析页卡片左滑删除 + 求值页初始成本手动填写高亮 / 未填显示 `--`**

- **分析页侧滑删除**：自选卡片改为 `.ana-item`（`position: relative; overflow: hidden; border-radius: var(--ink-r-lg)`）包裹 `.ana-row` 与红色「删除」键 `.ana-del`——独立圆角矩形：宽 60px、右侧内缩 2px、上下各内缩 4px、`border-radius: 12px`，与卡片右缘留 10px 间隙不贴卡；默认 `opacity: 0; transform: scale(.88)`，加 `transition: transform .2s var(--ink-ease), opacity .16s linear`，滑动中 / 展开后放大淡入。指针事件左滑（触摸 / 鼠标拖动均可，`touch-action: pan-y` 不影响竖向滚动）：拖动跟手，松手过半（36px）吸附展开、否则回弹；同时只开一张；点击展开中的卡片只收起、不误进详情；点击其他区域自动收起。删除键默认 `aria-hidden="true"` + `tabIndex=-1`，展开后可聚焦；点击「删除」从自选移除、写 `pnl_watchlist_v1`、同步求值列表、关闭该股详情并提示「已删除：名称」（无二次确认弹窗）。
- **求值页初始成本**：`valCalc` 的 `init` 仅取手动填写的起始档买入价（`cfg.over[cfg.s]`），未填写为 `null`、`yld` 为 `null`；起始档输入框默认空、placeholder `--`，不预填档位价。未填写时顶部「初始成本」显示 `--`（副行「起始档 x% · 未填写」）、股息率显示 `--`（副行「请填写初始成本」）；手动填写后初始成本数值加 `.is-manual` 高亮（`--ink-primary-ink` 文字 + `--ink-primary-soft` 浅底、圆角 6px），副行「手动输入」，股息率按 `每股分红 ÷ 初始成本` 重算；清空删除 `over[s]` 回到 `--`，失焦不自动回填；非法输入标红提示且顶部显示 `--`；求值列表卡片同步 `--` / 高亮。预估成本仍按区间各档买入价均值计算。
- **测试与版本戳**：`tests/test-algorithm.js` 更新求值页旧断言并新增 [25] v1.2.1 断言（共 402 项全过）；`src/android/build-apk.py` 升至 **1.2.1 / versionCode 36**；README / docs/features / docs/packaging / CHANGELOG 同步。

## 1.2.0 - 2026-12-24

**组合页：今日盈亏显示全部个股 + 持仓走势标题行右侧盈亏 + 卡头右侧字号统一**

- **今日盈亏显示全部个股**：`renderExtra` 的 `dayItems` 去掉 `.filter(x => Math.abs(x.v) >= 0.005)`，列出全部持仓个股——当日持平（涨跌 0.00）的票也显示 `0`（无条、金额 0，排序按贡献降序、0 居中）；无昨收（`prev<=0`）时按 0 计，不再误算为 价×量。持有盈亏的过滤口径保持不变。
- **持仓走势标题行右侧盈亏**：`card-head` 右侧 `.head-ops` 内（「添加明细」按钮之后）新增 `#kHeadPnl`（`aria-label="走势盈亏"`），与「持仓走势」标题同行、靠右贴齐卡头右缘；显示 `盈亏 ±x.xx`——取走势图 `pnlSeries` 最新收盘累计盈亏（总资产 − 总入金 / 手动页 市值 − 成本），随 `renderChart` 更新（刷新行情 / 更新或添加明细 / resize / 旋屏 / 字体就绪重绘同步），`title` 注明口径、`data-v` 存原值；空态由 `showEmptyStrategy` 隐藏并清空（含 `data-v`）。数值复用 `.pos/.neg/.neutral` 着色（涨红跌绿/零灰）。不展示「最大累计盈利」。
- **卡头右侧字号统一**：新增 `.k-headpnl, .rb-meta { display:inline-flex; align-items:baseline; gap:4px; font-size:.76rem; font-weight:600; color:var(--ink2); white-space:nowrap; font-variant-numeric:tabular-nums }`、`.k-headpnl b { font-weight: inherit }`——盈亏、调仓机会「TOP6」、最近调仓「近 6 笔」与「合计」（`body #wfDayBadge / #wfPnlBadge`）字号 / 字重 / 颜色完全一致（0.76rem ≈ 9.88px、600、ink2；此前分别为 10/13px、0.62rem/400/ink3），不再有独立字号与窄屏降档；走势图例保持原居中配置（不设 left）。
- **测试与版本戳**：`tests/test-algorithm.js` 新增 [24] v1.2.0 断言并更新版本戳（共 396 项全过）；`src/android/build-apk.py` 升至 **1.2.0 / versionCode 35**；README / docs/features / docs/packaging / CHANGELOG 同步。语义化版本按用户要求由 1.1.29 跳至 1.2.0。

## 1.1.29 - 2026-12-24

**分析 / 求值页 UI 收口 + 持仓走势铺满对齐、y 轴刻度移到左侧**

- **分析页副标题与添加自选**：副标题改为「现价 · 无增长买入价 · 差值 · 点击查看详情」；「添加自选」由列表顶部整行虚线按钮改为**底部居中圆形悬浮键**（50×50 实心主色、白「+」22px，`position: fixed` 位于 Dock 上方 14px，`aria-label="添加自选"`），`#tabAnalysis` 底部留白 78px 避免遮住末张卡片。
- **求值页副标题与来源行**：副标题改为「初始成本 · 定投次数 · 预估成本 · 分析同源 · 点击调整」；移除下方「自选与分红取自『分析』页 · 24 档数据同源」说明（DOM `.val-source` / `#valSource`、JS 赋值、CSS 全清）。
- **灰色副标题字号统一**：分析 / 求值两页共用同一规则——>360px 沿用 `--ink-fs-caption`（11px），≤360px 两页都降为 10px（`letter-spacing: 0`），320 宽一行完整不截断。
- **未满一屏不可滚动**：`.app` 的 `min-height` 由 `100vh` 改为 `var(--ink-vvh, 100vh)`（沿用 `syncKb` 写入的真实可视高度），并移除 `body` 底部安全区 `padding-bottom`，消除移动浏览器大视口高度导致的可滚动余量。
- **持仓走势铺满并对齐卡片、y 轴移到左侧**：`grid` 左右由 22 / 8 改为 0 / 0（整体与上方信息条 / 卡片内容左右边缘对齐），`yAxis.position` 由 `right` 改为 `left`（0/1K~4K 刻度列在左）；日期标签左对齐刻度，`pnlPlot` 自定义 `interval`（`i % step === 0 && i <= maxLast`）——步长按实测字宽 + 6px 计算、末位按 `W − 1 − yLabW − labW` 反推不越右缘；极值标注改为左伸避让左轴刻度列、右伸避让画布右缘。
- **量宽与重绘**：`extTextWidth(label, fontSize, fontWeight)` 改用 2D canvas `measureText` 按绘制同款 `font` 简写现测（不缓存，避免 Web 字体加载前后的旧字宽）；`document.fonts.ready` 后重绘一次，`resizeAll` 在 `chart.resize()` 后重算日期标签间隔。
- **测试与版本戳**：`tests/test-algorithm.js` 更新并新增 v1.1.29 断言（共 387 项，全过）；`build-apk.py` 1.1.29 / versionCode 34；README / docs/features / docs/packaging 同步。

## 1.1.28 - 2026-12-24

**组合页布局与展示调整：更新明细移顶栏、今日 / 持有盈亏重排、走势图右轴整数刻度、新增调仓机会与最近调仓、极值标注去框改虚线**

- **顶栏三键**：「更新明细」从走势卡头移到顶栏「策略」左侧，组合页（同花顺账本页）为「更新明细 / 策略 / 刷新」三键，高 28px 等规格；更新明细比另两键宽 14px（`--navbtn-w + 14px`，`syncBtnWidth` 保护上限先扣 14px 再均分，320 宽下仍 ≥44px）；≤340px 标题字号降为 13px 防标题被截断；手动策略页隐藏顶栏更新明细、走势卡头保留「添加明细」。
- **今日盈亏 / 持有盈亏**：「个股当日盈亏」更名「今日盈亏」并移到持仓走势上方；「个股累计盈亏」更名「持有盈亏」留在走势下方（头顶合计徽标文字随之为「今日 / 持有」）；移除单位净值块（`#navBox / #navValue`）、`setNav()`、`fixNavDecimals` 与相关调用，空态提示文案同步改为「点走势卡头「添加明细」」。
- **走势图右轴整数刻度**：y 轴移到右侧，步长在 `1/2/5 × 10ⁿ` 中取 ≥1000 且分段 ≤5 的最小者，刻度按步长取整显示 `K / W`（≥1 万用 `W`、≥1 千用 `K`，0 固定显示 `0` 不显示 `0K`；不足 1000 显示整数元）；`grid.left` 由 2 调到 22 让首个日期标签完整不裁切；`axisLabel` 距轴 5px。
- **极值标注去框改虚线**：移除 `markPoint` 胶囊标签（含底色 / 圆点 7px），改 `custom` 系列 `__ext`——全区间最高（盘中最高，红）/ 最低（盘中最低，蓝）各一个圆点（r 2.6）+ 同色水平虚线（`lineDash [3,2]`）从圆点外侧 5px 拉到数值文本末端下方再外延 5px（覆盖整段数值）+ 无框文字 10px/700（`最高 x` / `最低 x`），文字起点距圆点 5px、**底部与虚线齐平悬浮在虚线上方**，不再贴零轴；虚线长度用 `echarts.graphic.Text`（zrender 实测文字宽）自适应，贴边自动翻转方向，配色取 `palette()`（深色主题自动 `#ff6b6b / #5b68d6`）；空数据不生成标注。
- **调仓机会（TOP6 跌幅榜）**：组合页在行业分析上方新增「调仓机会」（meta「TOP6」）与「最近调仓」（meta「近 6 笔」）两卡，随 `EXTRA_CARDS` 与持仓一起显隐。调仓机会取当前页全部卖出流水（同花顺账本 `state.thsTrades` / 策略页 `strategyTrades`），现价优先当前持仓价、否则 `fetchQuotes` 拉取缓存 `rbQuoteCache`（`rbQuoteTried` 防重复请求），只取现价低于卖出价的记录，按跌幅由大到小、**同股去重**（保留跌幅最大一笔）取前 6；每行「金色序号 ｜ 名称 + 副行 `MM-DD 卖出至今股价下跌 x.xx%`（不带负号、绿字） ｜ 右侧红字 `避免损失xx元`（正数，金额 ≥1 万显示 x.x万）」，行 `title` 给卖出价 / 现价 / 避免损失；空态分「暂无调仓记录 / 暂无下跌的调仓记录 / 暂无卖出后行情数据」。
- **最近调仓**：流水按日期倒序（同日取靠后流水在前）取近 6 笔，逐笔经 `rebalanceEvents()` 推定类型（买入 = 加仓红色、卖出后该股清零 = 清仓绿色、否则 = 减仓绿色，分红等非买卖流水忽略）；每行「MM-DD ｜ 标签 ｜ 名称 ｜ 金额（千分位，≥1 万 x.x万）」；空态「暂无调仓记录」；股票名统一经 `wfEsc` 转义。
- **测试与版本戳**：`tests/test-algorithm.js` 更新并新增 v1.1.28 断言（共 379 项，全过）；`build-apk.py` 1.1.28 / versionCode 33；README / docs/features / docs/packaging 同步。

## 1.1.27 - 2026-12-24

**组合收益口径自动读账本 + 个股盈亏条改为行式列表 + 持仓走势高低点标注与持有回撤**（合并 v1.1.25 / v1.1.26 / v1.1.27 三批预览）

- **逆回购利息自动读取同花顺账本（v1.1.25）**：`analyzeFlow` 识别「逆回购初始 / 逆回购」与「购回交易」，按代码 FIFO 配对未到期出借批次（`repoLots`）——已到账净利息 = Σ购回（发生金额 − 成交金额）− 出借手续费；未到账 = 未配对本金 × 年化利率 ÷ 100 × 期限 ÷ 365（期限取名称 `GC/R-00x` 解析，常见代码表兜底）。`analyzeFlow` 返回值新增 `repoAccrued`，`showData` 把 `repoInt / repoAccrued` 传入 `state.extra`；总资产 = 入金合计 + 持有盈亏 + 逆回购利息（已到账 + 未到账）+ 理财收益 + 货币收益 + 清仓盈亏。
  - 货币收益弹层：逆回购利息改为只读虚线块（「自动读取」胶囊 + 大字金额 + 副行「已到账 x · 未到账 y」，无输入框、无账本时提示导入后自动计算）；理财收益保留手填；「货币基金利息」改名「货币收益」（券商给活期资金的利息）手填；合计 = 自动逆回购 + 两项手填。`pnl_cash_yield_v4` 仅存 `{wealth, money}`，旧手填 `repo` 自动忽略。
- **个股当日 / 累计盈亏改为行式盈亏条（v1.1.26）**：移除 ECharts 瀑布图（含量程取整、柱外标签、零轴 markLine 等），改为纯 DOM 列表——名称 ｜ 零轴双向条 ｜ 金额三列网格（29% · 1fr · 3.7em），按盈亏降序；条长按全表最大绝对值统一比例（96% 封顶），盈利红向右、亏损绿向左（`var(--red)` / `var(--green)`，沿用全站红涨绿跌）；零轴为每行独立 14px 短段（居中，不接上下分隔线、不跨行连成整线），行高 30px + 1px 分隔线（31px）；金额 ≥1 万显示 `x.x万`、其余千分位整数带符号，精确值放 `data-v` 与 `title`；卡头去掉「瀑布图」胶囊，合计显示「合计 ±x」，空态「暂无持仓数据 / 合计 —」。窄屏（≤360px）列距 5px、字号 0.78rem。
- **持仓走势标注最高 / 最低点（v1.1.27）**：K 线序列加 `markPoint`——全区间盘中最高（红）与盘中最低（蓝）各一个 7px 圆点 + 胶囊标签「最高 x」（圆点左侧）/「最低 x」（右侧上移 10px 避开零轴）；胶囊底色取当前卡片底色（深色主题自动切 `#242424` 底、`#ff6b6b` / `#5b68d6`）；空数据不生成标注点（避免坐标 undefined 报错中断启动与 resize）。`grid` 调整为顶 40 / 底 18（顶部给「最高」标注留空，底部日期轴下方留白收紧；图例与三条序列不变）。
- **最大回撤 → 持有回撤**：移除 `maxDrawdown`（净值峰谷跌幅百分比），新增 `pnlSeries(data)`（有资金流水：OHLC + 现金余额 − 总入金；手动策略页：OHLC − 成本，走势图与指标共用）与 `holdDrawdown(data)`——**持有回撤 = 全区间最高点盈利 − 当前累计盈亏**（元，创新高为 0，空数据 `null` 显示「—」）；`#maxDD` 显示 `-x.xx`（绿色 .green），悬停 title 给出最高点盈利 / 日期、回落金额、当前累计盈亏 / 日期。
- **测试与版本戳**：`tests/test-algorithm.js` 更新「持有回撤 / 盈亏条 / 网格留白 / build 注释」断言并新增 v1.1.25–v1.1.27 断言（共 357 项，全过）；`build-apk.py` 1.1.27 / versionCode 32；README / docs/features / docs/packaging 同步。

## 1.1.24 - 2026-12-23

**新增求值页「股息定投中枢」：四格 Dock、24 档定投求值弹窗、1% 容差解锁、选档弹窗**

- **四格 Dock**：底部胶囊改为「组合 / 分析 / 求值 / 设置」四格（`--ink-dock-cell-w` 分母 3 → 4，每格上限 72，四格宽 294 居中；`data-sel="valuation"` 滑块第 3 格、`settings` 移到第 4 格）；求值弹窗打开时 Dock 淡出。求值页顶栏标题「股息定投中枢」、时间标签「求值 · 更新 HH:MM」（未刷新为「求值 · 待刷新」），隐藏「策略 / 刷新」按键。
- **求值页列表**：沿用分析页自选与分红数据，卡片为两行网格（名称 + 定投次数 / 初始成本 + 预估成本），圆角 14px、`surface` 底、68px 高、间距 8px；无分红显示「—」并标 `data-na`；空态「暂无自选股」；页内有说明行、来源行与状态胶囊（与分页同步）。
- **求值弹窗**：顶部两张并排大字卡压矮到 78px（数值 26px / 行高 31px，≤360px 24/29、卡高 76px），分别显示初始成本与股息率（= 每股分红 ÷ 初始成本）；「定投区间 · 读取分析页 24 档」两张可点小卡（起始 / 结束股息率）与区间汇总；下方 24 档定投档位（每行情：股息率 + 起始 / 结束标签 ｜ 档位价 ｜ 实际买入价）；吸底条显示预估成本与「保存」，底栏副行为「n 次均值 · 已校正 m 档」。
- **解锁规则**：档位价 = 每股分红 ÷ 目标股息率（1.0% ~ 12.5%，每 0.5% 一格共 24 档）。现价 ≤ 档位价 →「已到档位价」可填；现价 ≤ 档位价 × 1.01 →「1% 内可解锁」可填（输入框 aria 注明容差）；否则显示「现价高 x%」且为只读虚线锁框（36px、≤360px 34px，不生成输入框，不参与校正）。
- **求值口径**：默认区间起始档 = 现价对应股息率向下取 0.5% 档（含 1% 容差，钳制 2..25），结束档 = 起始 + 3（4 档，12.5% 封顶）。初始成本 = 起始档买入价；股息率 = 每股分红 ÷ 初始成本；预估成本 = 区间各档买入价均值（未解锁档取档位价）；「已校正 n 档」只统计已解锁且偏离档位价超过 0.005 的档；保存前清理未解锁档的校正值。
- **选档弹窗**：z-index 80 叠在求值弹窗（70）之上，最大高 `min(72vh, 600px)`、宽上限 520px 居中，24 档纵向滚动（行高 52px）；当前起始 / 结束档选中并自动滚到列表中间；每行显示档位价与状态（已到档位价 / 1% 内可解锁主色加粗 / 现价高 x%）；点选写回并夹紧（结束低于起始则收成单档，起始高于结束同理）。
- **输入联动与取整**：只允许数字与小数点；空值或非法值顶部两卡与底栏显示「—」并提示「起始档 x 买入价无效 / 请填写有效的初始成本 / 请填写有效的实际买入价」，失焦还原为当前买入价；合法值失焦十进制四舍五入到两位小数（35.555 → 35.56）；「现价高 x%」按十进制保留一位（51.25% → 51.3%）。
- **持久化与接口**：定投配置存 `pnl_valcfg_v1`（`{code:{s,e,over:{k:price}}}`）；导出备份新增 `valCfg` 字段，`pnlAna` 新增 `getValCfg / setValCfg / toValuation`；行情 / 分红刷新与自动刷新同时驱动求值页列表及已打开的弹窗（加载中 / 无分红分别提示）；Esc 先关选档弹窗再关求值弹窗；设置页「返回」支持回到求值页。
- 版本戳同步：`src/android/build-apk.py` 1.1.24 / versionCode 31；`tests/test-algorithm.js` 更新四格 Dock 与品牌断言并新增 v1.1.24 求值页断言（共 332 项）；README / docs/features / docs/packaging 同步。

## 1.1.23 - 2026-12-23

**分析页股票详情：两行三列千金表、标题靠左、字号统一、25年每股分红**

- 分组标题靠左：`价值千金表 · 十年股息回本`、`存股 · 股息估值法`、`股息率 → 股价 对应表` 的标题与副行，以及无分红提示行全部改为左对齐（`text-align:left`，左边距 2px）。
- 千金表六卡合并为**两行三列**（`#anaDValAll` 用 `.ana-tiles.ana-vg`，等宽 3 列）：第一行 当前股息率 ｜ 25年每股分红 ｜ 十年回本所需增速；第二行 无增长买入价 ｜ 5% 增速回本价 ｜ 分级（A~E 胶囊）。≤360px 三列间距收 5px、左右内边距 1px；无分红时 4 张派生卡隐藏（`v-derived`），网格回两列（`.no-div`）只留 无增长买入价 ｜ 分级。
- 字号统一为一套层级，去掉按列数 / 按卡片的临时特例：
  - 分组标题、24 档卡标题 15px / 700；副行 11px / 400（原样）。
  - 所有卡片标签 11px（去掉四列卡 10.5px 特例；≤360px 统一 10.5px）。
  - 分级胶囊 11px；24 档档位 11px、对应股价 14px；无分红占位「—」18px。
  - 标准指标数值一律 **18px**（无增长买入价去掉 22/24px 特例，估值四列卡去掉 17px、存股三列不再单独声明）。
  - 主值（现价 / 千金表·差值）仍 32px（≤360px 28px）。
- 每股分红标签改为「**25年每股分红**」（按数据年度取后两位动态生成，如 2026 年即「26年每股分红」）；「（2025 年度）」旧写法移除。
- JS 同步：`fillValue()` 改为切换 `#anaDValAll` 内 `.v-derived` 四卡与 `.no-div` 类（不再有 `#anaDValGrid` / `anaDDpsYear`）；`anaDDpsLabel` 写入年度标签。
- 版本戳同步：`build-apk.py` 1.1.23 / versionCode 30；`tests/test-algorithm.js` 更新 v1.1.23 断言（共 282 项）；README / docs/features / docs/packaging 同步。

## 1.1.22 - 2026-12-23

**分析页与股票详情 UI 改版：卡片化列表（方案 A）+ 逐指标独立小卡片 + 24 档常显**

- 分析页自选列表：
  - 「添加自选」按钮移到**列表顶部**（虚线描边整行按钮，44px 高），列表在其下。
  - 卡片改为**方案 A 两行网格**（`grid-template-areas: "name diff" "px buy"`）：第 1 行左「个股名称」贴左、右「差值 ±x%」贴右；第 2 行左「现价 y」，右「无增长买入价 z」贴右。数值基线对齐、列间距 12px、行距 2px；圆角 14px、`surface` 底、卡片间距 8px。≤360px 字号降一档（差值 16px、数值 14px），不溢出、不截断。
- 股票详情弹窗：
  - 每个「标签 + 数值」拆为**独立圆角小卡片**（`.ana-tiles` + `.ana-tile`，2/3/4 列等宽均分整列、间隙 8px、标签 11px 灰在上、数值 Outfit 700 在下、全部居中）；分组标题与说明为画布居中文本，不再用发丝线大卡分格。
  - 第 1 行两卡：**现价**（32px）｜**千金表·差值**（32px，正红负绿，无分红「—」）。
  - 第 2 行四卡：市净率 ｜ 静态 PE ｜ 动态 PE ｜ TTM PE（17px）。
  - 「价值千金表 · 十年股息回本」分组：行 3 为**无增长买入价**（24px）与**分级**（A~E 胶囊）各一张卡；行 4/5 为 2×2 四卡：当前股息率 ｜ 每股分红（年度）｜ 十年回本所需增速 ｜ 5% 增速回本价。
  - 「存股 · 股息估值法」分组：三卡均分（2.5% / 5% / 10% 目标）。
  - 「股息率 → 股价 对应表」：整张卡片，**24 档常显、移除折叠功能**（删除折叠按钮、`data-open`、展开/收起逻辑与相关样式）；4 列 × 6 行（≥600px 6 列 × 4 行），摘要「每 0.5% 一档 · 已达 x% ~ y% 共 n 档」，已达档位主色软底高亮。
  - 无分红股票：千金表·差值、无增长买入价、分级显示「—」（分级胶囊换成占位短横）；估值四卡照常；千金表 4 格、存股与 24 档整块隐藏，提示合并为「近年无现金分红，无法测算价值千金表、存股估值与股息率对应表」。
  - 底部操作条（更新时间 + 刷新按钮）吸底，刷新按钮补图标。
  - JS 同步：`renderList()` 输出方案 A 网格结构；`fillValue()` 更新 `anaDRel.dataset.sign`、`anaDGrade` / `anaDGradeDash` 切换与 `anaDValGrid` 显隐；`fillSchemes()` 常显并更新摘要文案。
- 版本戳同步：`build-apk.py` 1.1.22 / versionCode 29；`tests/test-algorithm.js` 更新自选卡片与详情断言并新增 v1.1.22 结构断言（共 275 项）；README / docs/features / docs/packaging 同步。

## 1.1.21 - 2026-12-23

**组合页累计盈亏口径改为「总资产 − 总入金」**

- 累计盈亏不再用「持仓市值 − 持仓成本」，改为账本口径：**累计盈亏 = 总资产 − 总入金**，逐日 OHLC 同口径（基准零轴）。
  - **总入金**：账本流水「银行转证券 / 证券转银行」的发生金额按日累计（转出为负）。
  - **总资产** = 持仓市值（K 线逐日收盘计算的持有市值）+ 现金余额（全部流水发生金额累计）+ 未到期逆回购本金（逆回购初始交易借出、购回交易收回，按成交金额跟踪余额）。入金、逆回购、分红、股息个税、费用都自然计入。
- `analyzeFlow` 新增返回 `dayFlow`（按日期排序的 `[日期, 现金变动, 逆回购本金变动, 入金变动]`）；`buildSeries(trades, klines, dayFlow)` 依此输出逐日 `liquid`（现金 + 未到期逆回购本金）与 `deps`（累计入金）数组；页面按 `持仓盈亏` 实时刷新时随行情自动重算。
- `renderChart`：有资金流（同花顺账本页 / 导入账本）时按 `累计盈亏 = 持仓市值 + 现金类资产 − 总入金` 绘制；提示框改为累计盈亏开/收/高/低、总资产、总入金、持仓市值与盈亏率（累计盈亏 ÷ 总入金）。手动策略页（无资金流）回退原「持仓市值 − 持仓成本」口径，提示框仍显示持仓成本。
- 兼容旧版导出：账单里没有逆回购初始交易记录时不做本金还原（本金列按 0），避免把「购回」误减成负余额。
- 副标题与元信息同步为「累计盈亏日 K（总资产 − 总入金）」。
- 版本戳同步：`build-apk.py` 1.1.21 / versionCode 28；`tests/test-algorithm.js` 新增「累计盈亏 = 总资产 − 总入金」19 项（共 255 项）；README / docs/features / docs/packaging 同步。

## 1.1.20 - 2026-12-23

**分析详情新增另外两个估值方案（存股股息估值法 / 股息率对应股价 24 档）；组合页持仓走势改为累计盈亏**

- 分析页估值详情在「价值千金表」之后新增两个区块（算法来自腾讯文档《长江电力》工作表同页）：
  - **存股 · 股息估值法**：目标股息率买价 = 每股分红 × 40 / 20 / 10（即 2.5% / 5% / 10% 目标股息率），三格并排显示，无分红显示「—」。
  - **股息率 → 股价 对应表**：目标股息率 1.0% ~ 12.5%、每 0.5% 一档共 24 档，每格 `对应股价 = 每股分红 ÷ 目标股息率`；现价 ≤ 该档对应价（当前股息率 ≥ 目标股息率）即视为已达成，按主色底高亮。手机 3 列 × 8 行，宽屏 4 列 × 6 行；无分红隐藏档位网格并提示「近年无现金分红，无法测算存股估值与股息率对应表」，加载中 / 取数失败沿用同一套提示。
  - 与价值千金表共用同一份每股分红（东财 `RPT_SHAREBONUS_DET`，最新完整年度合计 ÷ 10）；`fillValue()` 末尾调用 `fillSchemes()`，明细刷新与分红到达时同步重算。
- 组合页「持仓走势」卡片：图表由「单位净值」「持仓市值」两个视图改为单一**累计盈亏**日 K——累计盈亏 = 持仓市值 − 持仓成本（逐日 OHLC 同口径），图例为「累计盈亏 / 盈亏线 / 零轴」，提示框列累计盈亏开收高低、持仓市值开收高低、持仓成本与盈亏率；固定显示全部区间。
- 移除「单位净值 / 持仓市值」视图切换与「30日 / 90日 / 全部」区间切换按钮（`#viewGroup`、`#winGroup` 及 `state.view`、`state.win`），卡片顶部「更新明细」按钮与「单位净值」小块保持不变；顶栏按键宽度改按卡头整组宽 ÷ 3 推算（保持原视觉宽度），`syncWinWidth` 删除。
- 版本戳同步：`build-apk.py` 1.1.20 / versionCode 27；`tests/test-algorithm.js` 新增「另外两个方案 + 累计盈亏」22 项（共 236 项）；README / docs/features / docs/packaging 同步。

## 1.1.19 - 2026-12-23

**分析页自选卡片去表头，改为行内一句话显示；差值改为百分比**

- 移除 `#anaCols` 表头行与 v1.1.18 的四列栅格；每张卡片内容改为一段行内文字：`长江电力 无增长买入价13.93，现价30.66，差值+120%`，窄屏自动折行（卡片 `min-height:48px`、宽屏 `50px`，圆角 12px、间距 8px 不变）。
- 差值口径由「元」改为「百分比」：`差值 = 现价 ÷ 无增长买入价 − 1`，四舍五入为带符号整数百分比（+120% 表示现价高出无增长买入价 120%，负值为低于），与弹窗「现价相对无增长买入价」同一口径；每个「标签+数值+逗号」为不可拆分的 nowrap 片段，只在逗号后折行。
- 字体层级：名称 15px 粗体主色；「无增长买入价 / 现价 / 差值」13px 次级色；三项数值 Outfit 等宽粗体 15px，正红 / 负绿 / 无分红灰。
- 版本戳同步：`build-apk.py` 1.1.19 / versionCode 26；`tests/test-algorithm.js` 更新自选卡片断言（共 219 项）；README / docs/features / docs/packaging 同步。

## 1.1.18 - 2026-12-23

**分析页自选列表：独立卡片 + 四列（名称 / 无增长买入 / 现价 / 差值），列纵向对齐**

- 自选列表由「整块卡片 + 行间发丝线」改为每只股票一张独立卡片（`background: var(--ink-surface)`、圆角 12px、间距 8px、行高 48px / 宽屏 50px）；点击整卡仍打开估值详情（价值千金表）。
- 卡片内四列等宽栅格：名称（左对齐，可省略）｜无增长买入价｜现价｜差值（均右对齐，Outfit 等宽数字）；表头「名称 / 无增长买入 / 现价 / 差值」与卡片共用 `--ana-cols` 列宽与 `--ana-colgap` 列距，卡片之间上下逐列对齐。
- 差值 = 现价 − 无增长买入价（元，带符号两位小数）：正（现价高于买入价）红、负（现价低于买入价）绿、零或缺失为灰；无分红时显示「—」。列表刷新时与买入价、现价同步重算。
- 自适应列宽：手机默认 `1fr / 74 / 62 / 68`，窄屏（≤359px）`1fr / 60 / 66 / 66`，宽屏（≥840px）`1fr / 96 / 78 / 88`；说明行改为「自选股显示无增长买入价与现价 · 点击查看价值千金表」。
- 版本戳同步：`build-apk.py` 1.1.18 / versionCode 25；`tests/test-algorithm.js` 新增「自选卡片」断言；README / docs/features / docs/packaging 同步。

## 1.1.17 - 2026-12-23

**分析页注入「价值千金表」：自选列表行显示无增长买入价，估值详情显示十年股息回本明细**

- 自选列表行由两列改三列「名称 + 无增长买入价 + 现价」（行高 44 → 48px，宽屏 50px）：无增长买入价 = 每股分红 D ÷ 7.177%（7.177% = 2^(1/10) − 1，零增长十年股息回本所需股息率）；无分红数据显示「—」。
- 估值详情弹窗新增「价值千金表 · 十年股息回本」区块（发丝线上分隔，6 项指标 + 分级胶囊）：当前股息率 E（D ÷ 现价，2 位）、每股分红（标注年度）、十年回本所需增速（精确模型：解 E·(x^10−1)/(x−1)=1，x=(1+E)(1+g)，1 位小数，不增长即可回本时为负）、无增长买入价（D ÷ 7.177%）、5% 增速回本价（D ÷ 6%）、现价相对无增长买入价（C ÷ H − 1，带符号整数百分比）；难度分级 A 分红可降（≤0）/ B 分红稳即可（≤3%）/ C 小幅增长（≤6%）/ D 需较快增长（≤10%）/ E 几乎不可达（>10%），按 A 绿 / B、C 主色 / D 橙 / E 红着色。
- 数据：东方财富分红送配 `RPT_SHAREBONUS_DET`（`datacenter-web.eastmoney.com` JSONP，与成本股息率 / 行业分类同一通道，WebView 内可用）。按 `REPORT_DATE` 年份归属取「最新完整年度」（≤ 上一年）的 Σ每 10 股税前派息 ÷ 10 为 D；`SECURITY_CODE in (...)` 每 20 只一批，只取 2018 年起且派息 > 0 的记录；结果缓存 `pnl_dividends_v1`（7 天 TTL），无分红记 `{d:0}` 并缓存；列表刷新与打开详情时按需（过期才取）补齐。
- 兜底：无分红提示「近年无现金分红，无法测算价值千金表」，取数失败提示「分红数据获取失败，请稍后刷新」，加载中提示「分红数据加载中…」；所有值先占位「—」，不阻塞行情与骨架屏。
- 口径来源：腾讯文档《长江电力》价值千金表与公众号「吃息佬大贝」6 篇文章逐格校验；零增长 / 5% 增速回本价沿用原文口径，十年回本所需增速采用修正后的精确模型（原表 F 列闭式近似仅适用于 E∈[3.5%,7%]），分级阈值 0/3/6/10 为按样本反推的候选阈值。
- 版本戳同步：`build-apk.py` 1.1.17 / versionCode 24；`tests/test-algorithm.js` 新增「价值千金表」20 项断言（共 205 项）；README / docs/features / docs/packaging 同步。

## 1.1.16 - 2026-12-23

**顶栏随页切换（移除顶栏「设置」）、设置改整页、修复软键盘遮挡「添加自选」弹窗**

- 顶栏按页切换：组合页只留标题「组合收益回测中枢」与「策略 / 刷新」两键，移除原「设置」按键（设置入口统一到 Dock 第三格）；分析页移除「组合收益回测中枢」与全部按键，顶栏标题改为「数据分析中枢」（页内重复标题隐藏，只留说明行与状态胶囊）；设置页顶栏标题为「设置」，隐藏时间与按键。长按顶栏标题仍可进入设置。
- Dock「设置」改为整页：`#setMask` 从遮罩弹层搬进 `.app`（分析页之后，随整页滚动、顶栏之下、Dock 之上），去掉遮罩 / 圆角 / 阴影 / 弹出动画；底部「关闭」改「返回」，回到进入前的页面（组合或分析）；移除「点遮罩关闭」；Dock 点组合 / 分析直接离开设置页；设置页内管理自定义页面不再把用户拉回组合页。
- 修复软键盘遮挡「添加自选」弹窗：Android 边到边窗口下 `MainActivity` 读取 `WindowInsets.Type.ime()` 把软键盘高度注入页面 `--ime`（CSS px）；页面 `syncKb()` 优先用 `--ime`、浏览器兜底 `visualViewport`，写入 `--ink-kb` / `--ink-vvh`；弹层遮罩 `bottom: var(--ink-kb)` 贴键盘上沿，弹层高度上限 `min(90vh, var(--ink-vvh) - 12px)` 并内部滚动。
- 版本戳同步：`build-apk.py` 1.1.16 / versionCode 23；`tests/test-algorithm.js` 更新 2 项并新增 18 项断言（共 185 项）；README / docs 同步。

## 1.1.15 - 2026-12-23

**新增「分析」页（数据分析中枢）与 Inkline 悬浮 Dock：组合 / 分析 / 设置三格导航**

- 新增内置「分析」页（`#tabAnalysis`）：自选股列表只显示个股名称与现价，点击弹出估值详情——现价与市净率、市盈率（静）、动态市盈率、TTM 市盈率五项数据；详情 10 秒、列表 30 秒自动刷新（只在分析页前台可见时运行）；加载态为骨架屏，失败可重试，空态提供「添加自选」入口。
- 「添加自选」弹层：输入股票名称或 6 位代码查询 A 股（东方财富 suggest JSONP，只保留名称以 A 结尾的沪深京 A 股），点结果加入自选并即时刷新行情；查询失败时 6 位代码回退腾讯行情兜底；重复添加提示「已在自选列表中」；输入法组合期间不误触发查询，Enter 立即查询、Esc 关闭。自选列表存 `pnl_watchlist_v1`，随「导出数据 / 导入数据」备份恢复。
- 行情口径：腾讯 `qt.gtimg.cn`——3 现价、39 TTM 市盈率、46 市净率、52 动态市盈率、53 静态市盈率；市场前缀自动判定（`^(92|4|8)` → bj，`^(6|9)` → sh，其余 sz）。
- 底部悬浮 Dock（Inkline 设计系统悬浮 Dock 规范）：三格「组合 / 分析 / 设置」，栏高 48、内衬 3、滑块 48×34、格宽 `min((屏宽−24)/3, 72)`、图标 22；选中只由滑块表达、图标不变色；同格 400ms 防抖；整格 48×格宽 命中，按压只缩放图标；方向键移格、Enter 激活；设置弹层打开时滑块停在「设置」格、关闭回到原页；详情/添加弹层打开时 Dock 淡出；`prefers-reduced-motion` 下动效时长归零、骨架静止。
- 页面让位 Dock：`.app` 底部留白 68px（Dock 净高 56 + 12），Toast 贴 Dock 上沿 +12，整页内容不再被 Dock 遮挡；分析页切回组合时派发 `resize` 重算 ECharts 并恢复滚动位置。
- 顶栏刷新策略保留：组合页刷新逻辑不变；在分析页点「刷新」改为刷新自选股行情并提示数量，顶栏时间显示「分析 · 更新 HH:MM」，切回恢复组合更新时间。「策略」弹窗选页（含当前页）统一回到组合视图。
- UI 基于 Inkline 设计系统（inkline-design 仓库）：明暗两套 `--ink-*` token（浅 `#FFFFFF/#EEF0F4/#E9EBF2/#DFE3EB`、深 `#000000/#242424/#1A1A1A/#2E2E2E`；主色 `#3F49AD` / `#5B68D6`），Outfit / Nunito 四个 ttf 以 base64 内嵌（零外部请求）；按钮 44 高 / 圆角 12（≥840 38/10）、输入框 40 高带 1px 描边与 2px 聚焦外圈、手机底部抽屉 / ≥600 居中面板（最大宽 520）。
- 版本戳同步：`build-apk.py` 1.1.15 / versionCode 22；`tests/test-algorithm.js` 新增「分析页与 Inkline Dock」结构断言；`docs/third-party-notices.md` 增列 Outfit / Nunito（SIL OFL 1.1）。

## 1.1.14 - 2026-12-21

**「清仓收益」改名「清仓盈亏」并新增股息缴税口径；点击弹窗查看清仓收益与股息缴税**

- 顶部指标卡「清仓收益」改名「清仓盈亏」，数值 = 清仓收益 − 股息缴税：清仓收益仍为卖出流水按 FIFO 结转的已实现盈亏（含费用）；股息缴税汇总同花顺账本中「股息个税征收」流水的发生金额绝对值（如 `-2.80` 记为 `2.80`）。
- 「清仓盈亏」改为可点击项（与货币收益 / 累计分红同为点线下划线标识），点击（或右键）弹出「清仓盈亏明细」，分两行展示「清仓收益」与「股息缴税」两项。
- 同花顺页总资产公式同步扣减股息缴税：入金合计 + 持有盈亏 + 货币收益 + 清仓盈亏（清仓收益 − 股息缴税）；手动策略页仍为入金合计 + 浮动盈亏。
- 导入、同花顺快照与导出备份携带 `dividendTax`，旧快照缺该字段按 0 处理。
- 公开仓库形态：签名密钥与口令不随仓库分发（`.gitignore` 排除 `密钥/`、`*.jks`、`*.keystore`），构建时由 `PNLHUB_KS_DIR` / `PNLHUB_KS_PASS` 或本地未入库的 `密钥/` 目录提供。
- 版本戳同步：`build-apk.py` 1.1.14 / versionCode 21；`tests/test-algorithm.js` 新增清仓盈亏与股息缴税断言。

## 1.1.13 - 2026-12-16

**平板适配：瀑布图并列、屏幕方向设置、旋转缩放修复、持仓明细不滚动**

- **个股当日/累计盈亏瀑布并列均分**：两张瀑布图卡片包进 `.wf-row`，平板（≥600px）`flex-direction: row` 各占 50% 宽度，手机保持上下堆叠。ECharts 实例随视口 resize（既有 `resizeAll` / `orientationchange` 已覆盖），并列后画布宽度正确重算。
- **屏幕方向设置**：设置页「外观」下新增「屏幕方向」三选一（跟随系统 / 竖屏模式 / 横屏模式），存入 `pnl_orientation_v1` 并纳入导出/导入。App 内经桥 `PnlAndroid.setOrientation` 调 `setRequestedOrientation`（SENSOR 变体，允许 180° 翻转）；浏览器/桌面壳无桥只保存不生效。启动即恢复上次方向。
- **平板旋转缩放修复**：viewport 锁定 `minimum-scale=1, maximum-scale=1, user-scalable=no`；`MainActivity.onConfigurationChanged` 在方向变化后重新写入 viewport 并派发 `resize`，强制页面按新尺寸重排，修复部分平板旋转后「页面变小」。
- **持仓明细表头间隔缩小、消除横向滚动**：移除平板断点 `table{min-width:620px}`（600–650px 窄平板会溢出横向滚动），平板端 `th/td` 内距缩至 `6px 3px`、首列左内距 10px，8 列一屏显示不再滚动。
- 版本戳同步：`build-apk.py` 1.1.13 / versionCode 20；`tests/test-algorithm.js` 新增对应断言。

## 1.1.12 - 2026-12-11

**个股瀑布图：金额一律标在柱外，刻度量程自动取整，个股名仍贴左边缘**

- 撤掉 1.1.11 的「柱长得下就把金额压进柱内当白字」自适应，`.label` 一律 `position: right / left` 摆在柱端外侧；四位数、五位数金额不再需要为塞进柱子而折字。`-3025` / `+7040` 在 419 / 360 / 320 三档宽度下均完整显示。
- 量程自动取整：`lim` 由「纯数值绝对值最大者」向上取到**两位有效数字**（1678 → 1700、7120 → 7200、228 → 230、126 → 130），步长按数量级取且不低于 1（避免 0.5 这类小数刻度）。最长的那根条不再顶死边界，两端刻度也落到整齐值上。
- 刻度只取 `-lim / 0 / +lim` 三点。1.1.11 用 `lim/2` 步长，在 1700 量程下会冒出 `-850` 这种零头，与取整的初衷相悖。
- 两端刻度恢复显示。1.1.11 隐藏它们是因 `grid.right: 0` 时右端必被画布裁成「+9」；现在右侧留出金额标签宽度，`±7200` 完整可见。
- 柱外金额预留宽度 `outW` 按 `±lim` 刻度文字实测宽 + 10px，随量程字号自适应。
- **个股名贴边**：左侧让位不能加在 `grid.left` 上——`containLabel: true` 会把 `left` 视为「含轴标签在内的左边界」，等于把名字区整体右推一个 `outW`（实测缩进 30px）。改为把 `outW` 加进 `yAxis.axisLabel.margin`：`containLabel` 会把 `margin` 计进左侧占位，柱区左边界照样推到 `nameW + outW`，而名字右端仍钉在 `nameW`、左端落在 0。实测 419 / 360 / 320 三档名字左端均为 0。
- `tests/test-algorithm.js` 增至 **115 项**：量程取整步长、`outW` 右留、y 轴 `margin` 让位、标签外置、两端刻度各一条。
- 版本戳同步：`build-apk.py` 1.1.12 / versionCode 19

## 1.1.11 - 2026-12-11

**货币收益改点击弹层；顶部三行卡片等高、标签同粗细；个股瀑布图 0 轴居中且刻度随数据自适应**

- `货币收益` 由长按 460ms 改**单击**即弹层：删掉 `pressTimer` 与 `pointerdown` 计时那套，改挂 `click`；`contextmenu` 保留。
- 顶部「今日盈亏 / 总市值 / 持仓盈亏」与两行六指标合入同一个 `.metric-grid.top`，加 `grid-auto-rows: 1fr`、`.card.wide` 加 `display:flex; align-items:center`。实测 419 / 390 / 360 / 320px 四档宽度下六张卡均为 76–79px 等高、同宽，不再因文本长短彼此错位。
- 卡内小标签 `.m-label` / `.ms-label` 统一 `font-weight: 700`，`今日盈亏` 与 `货币收益` 粗细一致；可点标识只留点线下划线（不再靠加粗区分）。
- 个股「当日盈亏 / 累计盈亏」瀑布图换新几何：删掉 `niceLim` 整齐值取整与 1.25 余量，刻度上限直接取**纯数值绝对值最大者**；`grid.left/right` 归零 + `containLabel`，0 轴恒在「个股名末尾 → 卡片右边缘」的中点（实测 212 = (49+375)/2，右留白 0）。
- 瀑布图金额标签自适应：柱长足够容纳文字时改 `insideRight / insideLeft` 白字压柱内，否则回到柱外，五位数金额不再顶出卡片。
- 瀑布图两端刻度不画（`±lim` 处返回空串）：右端在 value 轴上会被裁成「+9」，索性两端都不标。
- `tests/test-algorithm.js` 增至 **113 项**：删 2 条旧断言（`niceLim`、右留白补平），新增 6 条瀑布几何 + 4 条顶部卡片与交互断言。
- 版本戳同步：`build-apk.py` 1.1.11 / versionCode 18

## 1.1.10 - 2026-12-11

**六指标卡片在任何宽度都并排：极窄屏改成「标签在左、数值在右」的三行**

- 撤掉 1.1.9 的「≤360px 上下堆叠」，两张 `.card.wide` 始终并排；卡内 `.m-stats` 由三列改三行（`display:block` + `.ms-item` 改 flex、`space-between`、文字左对齐）
- 空间账：并排时每格仅约 40px 装不下五字的「成本股息率」，但整卡内宽 127–147px 足够一行放下「成本股息率 + 3.00%」（45.5 + 6 + 50 ≈ 102px）。实测 320/340/360px 六项余量 23–64px，零截断零溢出
- 卡高 74.6px，比堆叠版（两卡 55px×2 + 10px 间距 ≈ 120px）反而矮约 45px
- 361px 以上布局、字号、间距一律不变；夜间点线下划线自动跟随 `--ink3`
- 版本戳同步：`build-apk.py` 1.1.10 / versionCode 17

## 1.1.9 - 2026-12-11

**指标小标签不再被省略号截断：去掉 ⓘ 角标，改字体高亮；极窄屏六指标改单列**

- `货币收益` / `累计分红` 后面的 `ⓘ` 角标删除 —— 它占约 12px，把四个字挤成「货币收…」。改为 `font-weight: 700` + 点线下划线（日间 `--ink3`，夜间自动跟随）标识可点，点线不占字符宽度
- `≤360px` 时两张「六指标」卡片由并排改上下单列：此前每格仅约 40px，五字的「成本股息率」需要 45.5px 被切掉，金额 `+3020.00` 需要 41.4px 溢出到邻格（`.ms-val` 是 `overflow: visible`）。单列后每格约 93px，标签最宽 52px、金额 41.4px，居中偏差与溢出实测为 0
- 单列下字号回调：标签 `0.7rem → 0.8rem`、数值 `0.6rem → 0.9rem`（原值是为塞进 40px 才压到 9.1px 的）
- 361–414px 仍保持并排原样式（四位数金额下数字间留 6–10px；五位数金额会溢出 2–6px，属已知取舍，未改布局）
- `tools/check-version.py` 新增「`<!-- build vX.Y.Z -->` 注释」校验项（有则校验、无则跳过）：该注释此前从 1.1.4 静默漂到 1.1.8
- 版本戳同步：`build-apk.py` 1.1.9 / versionCode 16

## 1.1.8 - 2026-12-11

**金额一律不加千分位：`25186.70` 而不是 `25,186.70`**

- `fmt()` / `fmt0()` 改走 `toFixed()`，去掉 `toLocaleString('zh-CN')` 的分组逗号；资产总额、市值、流水明细、股息、图表轴标签与浮层统一生效
- 图表轴「万」简写（≥ 10000 折成 `1.4万`）保留，只去掉四位数带逗号的形态
- `tests/test-algorithm.js` 增至 108 项：新增「fmt 两位小数不加千分位」「fmt0 四舍五入不加千分位」两条断言
- 版本戳同步：`build-apk.py`（1.1.8，versionCode 15）

## 1.1.7 - 2026-12-11

**中文字形子集扩到 GB2312 一级 3755 字，个股名/策略名不再回退系统字体**

- 中文子集 1055 → **3763 字**（页面用字 ∪ GB2312 一级全量 ∪ 记账补充词），一级常用字零缺失
- 字重轴收窄到 `400 800`（图表与界面实际只用 400–800），体积 **1391 KB**，比保留 300–850 省 624 KB
- 页面 2.7 MB → **4.4 MB**、APK 约 +1.4 MB；换来任意股票名、自定义策略名、备注都用圆体，Android 上不落回黑体

## 1.1.6 - 2026-12-11

- 界面：全站字体换成 **Maple Mono**（数字与拉丁，圆角等宽）+ **文源圆体**（中文，即 Maple Mono CN 的中文来源）。两份都以 `woff2` 子集 base64 内嵌页面——拉丁 18.9 KB（121 字形）、中文 553 KB（1055 字，覆盖界面全部用字 + GB2312 常见记账词），断网可用、零外部字体请求，也不再依赖设备上有没有装圆体。原方案只内嵌了数字字体，中文靠系统圆体兜底，在 Android / Windows 上会退回黑体。
- 界面：ECharts 画布文字同步换字。新增 `CHART_FONT` 常量并注入 4 处 `setOption` 的 `textStyle`，轴标签、图例、浮层与界面同一套字形，不再出现「界面圆体、图表黑体」的割裂。
- 版本戳同步：`build-apk.py`（1.1.6，versionCode 13）；`tests/test-algorithm.js` 仍为 105 项（本次只动字体层，未触碰算法口径）。

## 1.1.5 - 2026-12-10

- 界面：个股当日 / 累计盈亏两张瀑布图改为**零轴对称**。原先 x 轴按数据自动取值（如 -400 ~ +640），正条都挤在零线右侧、左侧留一大片负向空白，整图看起来偏右。现取最大绝对盈亏并向上归到 `1 / 1.2 / 1.5 / 2 / 2.5 / 3 / 4 / 5 / 6 / 8 ×10^k` 的整齐量程，x 轴取 ±lim、刻度按 `lim ÷ 2` 等距（端点不再出现 ±804 这类随手数字），正负条自中线对称生长。
- 界面：右留白不再写死 62px，改为渲染后实测 y 轴名标签宽度并补到右侧，使 0 线落在卡片水平中线（实测偏差 ≤2px）；极窄屏右留白上限 26%，避免 320px 下绘图区被压没。
- 界面：三处关闭键统一样式——「切换策略」「设置」「股息明细（累计分红）」原先股息明细用主色实心、另两处用中性描边，现统一为中性描边（`btn plain`）。
- 版本戳同步：`build-apk.py`（1.1.5，versionCode 12）；`tests/test-algorithm.js` 增至 105 项断言（关闭键样式、对称量程、整齐端点、右留白补平）。

## 1.1.4 - 2026-12-10

- 界面：持仓走势的 K 线图向两侧延展。栅格左右留白由 `left: 54 / right: 14` 收到 `left: 2 / right: 6` 并改用 `containLabel`——y 轴标签宽度由 ECharts 自适应占位，图形贴到卡片两侧，单位净值与持仓市值两种视图下 y 轴数字（`1.140` / `290,000`）均不被裁切，绘图区横向净增约 28px。
- 变更：出厂策略页只保留内置的「同花顺投资账本」。`DEFAULT_PAGES` 移除施洛斯 / 大肥猫两个预置页，首次使用不再自动创建；同时新增 `LEGACY_PAGES`，历史配置里已建的这两页及其买卖记录继续保留（不因升级凭空消失），一次性迁移仍会把它们在新配置中隐藏，可在「设置 → 自定义页面」恢复。
- 变更：企业分析把原「其他」拆为四类，共七类——国有企业 / 私营企业 / **外资企业**（外资、外商独资）/ **合资企业**（中外合资、中外合作、合营）/ **集体企业** / **港澳台企业**（港澳台、台资、港资）/ 其他。归并顺序即优先级，合资先于外资判定，避免「中外合资」被外资规则抢先；取不到性质的仍单列「未分类」，不并入「其他」。国有与私营两行恒显示，其余类别有持仓才出现。
- 界面：分类配色由 4 槽扩到 8 槽（国有靛蓝 / 私营赭 / 外资青 / 合资紫 / 集体橄榄 / 港澳台玫 / 其他中灰 / 未分类浅灰），明暗各一套；市值四档随之变为靛蓝 / 赭 / 青 / 紫，「未取到」仍走浅灰槽。
- 版本戳同步：`build-apk.py`（1.1.4，versionCode 11）；`tests/test-algorithm.js` 增至 98 项断言（出厂页面清单、企业七类与归并优先级、配色槽位、栅格留白）。

## 1.1.3 - 2026-12-10

- 界面：顶栏「设置 / 策略 / 刷新」三键与净值卡的「30日 / 90日 / 全部」三键严格等长。周期键是弹性宽度（随「更新明细 + 单位净值」整组宽度联动），故顶栏键宽不再写死，改由 `syncBtnWidth()` 实测周期键宽度后经 `--navbtn-w` 变量下发，内边距归零、文字居中；窗口缩放、字号自适应与周期组宽度变化（`ResizeObserver`）都会重算，宽屏下保留两位小数（如 59.66px）以免比周期键多出 0.3px。
- 界面：同步撤掉窄屏（≤380px）下 `.ghost-btn` 的 `padding:5px 8px` 收紧规则——宽度既已固定，再压内边距会把文字挤歪；标题仍按 15px + 省略号收尾，并为标题保留最少 88px 可用宽度，320px 屏下三键与标题互不挤压。
- 版本戳同步：`build-apk.py`（1.1.3，versionCode 10）；`tests/test-algorithm.js` 增至 89 项断言（键宽变量同源、实测下发、resize 与 ResizeObserver 重算、两位小数精度）。

## 1.1.2 - 2026-12-10

- 修复：夜间模式无法跨重启保持。根因两处——① 首帧定色脚本用原始字符串比对 `pnl_theme_v1`，而 `saveLS` 写入的是 JSON（`"night"` 带引号），比对永不命中；② 启动流程从未调用 `applyTheme`，只有点按主题键、或「跟随系统 / 日出日落」轮询时才会应用，于是重启后回到日间。现改为读主题时兼容 JSON 与历史裸值（`readTheme()`），首帧脚本同口径解析，并在启动装载数据前 `applyTheme(readTheme(), true, true)` 落地，首屏即正确、不闪白。
- 界面：顶栏按键改为「设置 / 策略 / 刷新」，刷新为高频动作靠最右排列（原为「刷新行情 / 设置」），三个键统一 28px 高。
- 界面：窄屏（≤380px）顶栏收紧留白与字阶（标题 15px、按键 5×8 内边距），三键不再挤压标题。
- 界面：策略切换从页内常驻切换条改为独立卡片列表，收进顶栏「策略」打开的「切换策略」弹窗——每页一张卡片，当前页墨印靛描边并带「当前」角标，点选即切换并收起弹窗；关闭键或点遮罩亦可收起。页内省下一行高度留给净值曲线与明细。
- 版本戳同步：`build-apk.py`（1.1.2，versionCode 9）；`tests/test-algorithm.js` 增至 83 项断言（顶栏按键顺序与靠右规则、弹窗与卡片结构、主题持久化路径）。

## 1.1.1 - 2026-12-10

- 功能：新增「企业分析」卡片——按持仓市值占比把持仓分为**国有企业**（央企子公司 / 中央金融企业 / 地方国有企业 / 其他国有企业）、**私营企业**（大型民企 / 中小微民企）与**其他**（外资、中外合资、港澳台、集体、其他企业）。企业性质取东方财富 F10 公司概况 `RPT_F10_ORG_BASICINFO` 的 `ORG_FORM` 字段，JSONP 一次批量取全部持仓并内存缓存；悬浮可看每只个股的组织形式与占比。取不到性质的单列「未分类」，不并入其他。
- 功能：新增「市值分析」卡片——按**总市值**分四档：大盘股 ≥500 亿、中盘股 100–500 亿、小盘股 30–100 亿、微盘股 <30 亿，按持仓市值占比绘制；总市值取腾讯行情第 45 字段（亿元），随「刷新行情」一并缓存并写入持仓快照，离线重启不必重新取数；取不到市值的单列「未取到」，避免误判成微盘。
- 界面：两张卡与行业分析同一视觉语言（横向占比条 + 悬浮明细），明暗主题共用一套配色（未分类 / 未取到为灰阶），百分比统一两位小数；性质或市值未取到前显示「取数中…」占位，不再闪一下「未分类 100%」。
- 修复：无持仓时不再摆出一排空白分析卡（个股当日 / 累计盈亏、行业、企业、市值五张卡统一按 `EXTRA_CARDS` 显隐）。
- 版本戳同步：`build-apk.py`（1.1.1，versionCode 8）；`tests/test-algorithm.js` 增至 75 项断言，并修正 v1.1.0 主题改版后失效的状态栏取色断言。

## 1.0.6 - 2026-12-06

- 修复：「跟随系统」明暗切换在原生壳里不生效。根因是 Manifest 的 `configChanges` 声明了 `uiMode`，系统换肤时 Activity 不重建，WebView 的 `prefers-color-scheme` 在部分机型上不刷新、或刷新了也不派发 `change` 事件，而页面只挂了 `change` 监听，于是永不触发。现改为三条路兜底：`change` 事件、壳回调 `__pnlNativeDark`（原生推送 `uiMode` 结果）、800ms 轮询比对；另在 `visibilitychange` 回到前台时补一次。
- 原生侧：`MainActivity` 新增 `pushSystemDark()`（读 `uiMode & UI_MODE_NIGHT_MASK` 后 `evaluateJavascript` 调页面钩子），并在 `onPageFinished` / `onConfigurationChanged` / `onResume` 各推一次。
- 界面：顶栏去掉独立深色块，改用整页底色 `var(--bg)`，随明暗整体翻转（日 `#f1f1f3` / 夜 `#0a0a0b` 一档到底，不再「上面一块黑、下面一片白」）。`--bar-bg/--bar-ink/--bar-muted` 改为指向 `--bg/--ink/--ink2`，`.time` 用 `--ink2`；顶栏两个按键基态改灰边白底黑字、夜间灰边深底白字，与页面其余按键同规格；状态栏与 `meta theme-color` 取色跟着顶栏走，`setSystemBars` 第二参纠正为真实明暗（原先固定传 false，夜间状态栏图标是深色）。
- 版本戳同步：`build-apk.py`（1.0.6，versionCode 7）。

## 1.0.5 - 2026-12-06

- 修复：切换按键等长名按键文字显示不全。根因两处——① 按键文字自动缩字号脚本 `fitBtnText` 写入的是普通内联样式，打不过统一规格块的 `font-size:12px!important`，降字号全程无效；② 文字截断发生在内层 `.tab-label`（`overflow:hidden`），脚本只检查按键自身的 `scrollWidth`，被裁剪后看起来不溢出，降字号条件永不触发。改为内联样式带 `!important` 写入，并把溢出检查扩展到子元素层。现长名按键 12px 起自动降到约 8.5–10px 完整显示，下限 8px（与账号管理中枢 8sp 口径一致），短名保持 12px。

## 1.0.4 - 2026-12-06

- 修复：按键文字观感明显发黑、与另两中枢不一致。根因是全局字体栈缺 `MiSans` / `Noto Sans CJK SC` / `Source Han Sans SC` / `Roboto` 等回退项，600 字重请求落到没有中粗字面的回退字体上，系统改用合成伪加粗（描边式），笔画糊成一团。字体栈补齐为与资产管理中枢同款完整栈，其余样式未动。

## 1.0.3 - 2026-12-06

- 界面：顶栏「更新于 …」时间戳从右侧按键区移到标题下方，改为标题 + 时间戳的纵向 `brand-block` 结构；顶栏字号对齐三中枢统一规格。

## 1.0.2 - 2026-12-06

- 界面：极简令牌版式统一——按键状态（日间灰边白底黑字 / 夜间灰边黑底白字 / 选中与点击固化蓝底白字）、顶栏标题加大、按键高度 28px、字号整体降一档、按键文本溢出自动缩字号（下限 8px）、单位净值块与顶栏按键齐平、卡片「元」单位字重与数值一致、盈亏红涨绿跌修复（.green/.red 补全定义）。
- 修复：图表工具条、设置页与弹窗底部按键整行自动均分；顶栏 ⓘ 符号移除。

## 1.0.1 - 2026-12-06

- 修复：打开应用时顶栏先冲进系统状态栏、随后被弹下来的跳动——页面首帧脚本在绘制前同步读取壳注入的安全区（新增 `PnlAndroid.getSafeArea()` 桥），先设好 `--sat/--sab`；insets 就绪后由壳用真值覆盖，未就绪时不再写 0 覆盖兜底值。
- 功能：设置 →「外观」四模式——日间模式 / 夜间模式 / 跟随系统 / 日出日落，四个按钮等宽均分行内。跟随系统响应系统深浅变化，日出日落按 18:00–06:00 自动切换；仅明暗实际变化时才重绘图表。兼容旧值 light/dark。

## 1.0.0 - 2026-12-05

首个公开发布。

- 功能：同花顺账本导入（xlsx / csv）、FIFO + 费用回补 + 现金分红摊薄成本、持仓净值日 K 与成本基准线、多策略页管理与跨页导入、行情与分红联网刷新、坚果云 WebDAV 备份、导入导出。
- 交付形态：网页版单文件（随仓库分发）、Android APK（WebView 壳，`com.pnlboard.pnlhub`）。
- 出厂为无数据空态。

#!/usr/bin/env node
/* 组合收益回测中枢 v1.0.0 算法自检：从 HTML 抽函数进 vm，验证核心口径与页面结构。 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const V = __dirname;
const htmlPath = path.join(V, '..', 'src', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ✓ ' + msg); } else { fail++; console.log('  ✗ ' + msg); } }

// ---- 1. 页面结构 ----
console.log('\n[1] 页面结构');
ok(html.includes('组合收益回测中枢'), '版本/产品名称存在');
ok(!html.includes('data-page-node-id'), '无预览器回写属性');
ok(!html.includes('cdn.bootcdn.net'), 'CDN 已内联（无外链依赖）');
ok(html.includes('const EMBED = {"dates":[],"ohlc":[],"cost":[],"holdings":[]'), 'EMBED 为无数据空态');
ok(html.includes('pnl_cash_yield_v4'), '货币收益存储键为 v4（默认 0）');
ok(html.includes('simple: true'), '手动策略页 simple 口径存在');
ok(html.includes('appstock/app/kline/kline'), '日K主接口 kline/kline 已内联');
ok(html.includes('appstock/app/fqkline/get'), '旧接口 fqkline/get 兜底保留');
ok(/for \(const base of bases\)/.test(html), 'fetchKline 双接口轮询存在');
ok(html.includes('setSystemBars'), '状态栏桥 setSystemBars 调用存在');
ok(html.includes("var bar = dark ? '#000000' : '#ffffff'"), '状态栏取色跟随顶栏整页底色（明 / 暗）');
ok(html.includes("LS.ths = 'pnl_ths_v1'"), '同花顺明细持久化键存在');
ok(/ths:\s*loadThs\(\)/.test(html), '导出备份含 ths 股票明细快照');
ok(html.includes('saveThs()'), '导入/刷新后保存股票明细');
ok(html.includes('function thsLoad('), 'thsLoad 统一装载函数存在');
ok(/const p = thsLoad\(\)/.test(html), 'boot 从快照恢复同花顺页');
ok(!html.includes('tryCloudLedger') && !html.includes('NS_LEDGER_FILE') && !html.includes('nsGetFile') && !html.includes('__pnlNsFile'),
   '坚果云账本取数链路已移除（设置页备份功能保留）');
ok(html.includes('__pnlLedgerDownload'), '内置网页版下载回传 __pnlLedgerDownload 存在');
ok(html.includes('btnLedgerWeb'), '设置页内置同花顺网页版入口存在');
ok(/if \(window\.PnlAndroid && typeof window\.PnlAndroid\.openLedgerWeb/.test(html),
   '更新明细直接绑定内置同花顺网页版');
ok(/<div class="head-ops">[\s\S]{0,400}id="navUpd"[\s\S]{0,120}id="navAdd"[\s\S]{0,200}id="navBox"/.test(html),
   '更新明细 / 添加明细 / 单位净值 依次排列，两个按钮均在净值前面');
ok(/id="navUpd"[^>]*>更新明细</.test(html) && /id="navAdd"[^>]*>添加明细</.test(html),
   '同花顺页「更新明细」与策略页「添加明细」为两个独立按钮');
ok(!/class="strategy-bar"/.test(html), '页内不再保留策略切换条');
ok(/class="topbar"[\s\S]{0,700}id="btnSettings"[\s\S]{0,220}id="btnStrategy"/.test(html), '顶栏按键为 设置 → 策略');
ok(/id="btnRefresh"[^>]*>刷新</.test(html) && /\.nav-refresh \{[^}]*margin-left/.test(html), '刷新键独立靠右排列');
ok(/\.top-right \.ghost-btn,\.nav-refresh\{[^}]*width:var\(--navbtn-w/.test(html), '顶栏三键宽度走 --navbtn-w，与周期键同源');
ok(/function syncBtnWidth\(\)[\s\S]{0,300}winGroup[\s\S]{0,400}getBoundingClientRect\(\)\.width/.test(html), '顶栏键宽实测周期键后下发');
ok(/setProperty\('--navbtn-w'/.test(html), '同步写入 --navbtn-w 变量');
ok(/addEventListener\('resize', function\(\)\{ syncWinWidth\(\); syncBtnWidth\(\); \}\)/.test(html), '窗口尺寸变化后键宽重新对齐');
ok(/new ResizeObserver\(function\(\)\{ syncBtnWidth\(\); \}\)\.observe\(wg\)/.test(html), '周期组宽度变动（字阶/容器变化）时同步');
ok(/var w = Math\.round\(key\.getBoundingClientRect\(\)\.width \* 100\) \/ 100/.test(html), '键宽保留两位小数，与周期键严格等长');
ok(/<div class="mask" id="pageMask">/.test(html) && /class="page-list" id="strategyBar"/.test(html), '策略切换收进「切换策略」弹窗');
ok(/\.page-card\{?\.?/.test(html) && /class="page-card\$\{on \? ' active' : ''\}"/.test(html), '弹窗内每个策略页为独立卡片');

// 主题持久化：启动即落地 + 首帧脚本兼容 JSON 存储
ok(/applyTheme\(readTheme\(\), true, true\);/.test(html), '启动按存档主题应用明暗');
ok(/function readTheme\(\)[\s\S]{0,400}JSON\.parse\(raw\)/.test(html), '读主题兼容 JSON 与历史裸值');
ok(/var raw = localStorage\.getItem\('pnl_theme_v1'\);[\s\S]{0,200}JSON\.parse\(raw\)/.test(html), '首帧定色脚本同步兼容 JSON 存储');
ok(/const DEFAULT_PAGES = \[\s*\{ key: 'ths', name: '同花顺投资账本', builtin: true, visible: true \}\s*\];/.test(html), '出厂只带同花顺账本一页');
ok(/LEGACY_PAGES = \[[\s\S]{0,220}'schloss'[\s\S]{0,220}'bigfish'/.test(html), '历史预置页仅作兼容保留，新装不再创建');
const ledgerJava = fs.readFileSync(path.join(V, '..', 'src', 'android', 'app', 'src', 'com', 'pnlboard', 'pnlhub', 'LedgerWebActivity.java'), 'utf8');
ok(ledgerJava.includes('setUserAgentString') && ledgerJava.includes('Windows NT 10.0'),
   '内置账本浏览器固定桌面 UA（移动端禁用导出）');
ok(ledgerJava.includes('PnlLedgerHook.deliver') && ledgerJava.includes('fetchBlob'),
   'blob 导出文件在 WebView 内读回并自动导入');
ok(!ledgerJava.includes('该文件由页面临时生成'), '不再拒绝页面临时生成的导出文件');
ok(/function renderTabs\(/.test(html), '动态页签渲染函数存在');
ok(/id="pageClose"/.test(html) && /\$\('pageMask'\)\.classList\.remove\('show'\)/.test(html), '策略弹窗可关闭（关闭键 / 点遮罩）');
ok(html.includes('pnl_pages_v1'), '页面配置存储键存在');
ok(!html.includes('持股持息A策略') && html.includes('施洛斯A股指数') && html.includes('大肥猫A股指数'), '持股持息已移除且策略页改名');
ok(html.includes('function stocksOfPage('), '跨页股票提取函数存在');
ok(html.includes('tradeImportStocks'), '手动添加弹层跨页导入入口存在');
ok(html.includes('const merged = mergeImportedTrades'), '导入走「先清除同股票旧明细、再写入来源流水」');
ok(html.includes('state.thsTrades = ana.trades'), '同花顺逐笔流水写入内存');
ok(/trades: state\.thsTrades \|\| \[\]/.test(html), '同花顺快照持久化逐笔流水');
ok(!html.includes('按当前持仓成本生成一笔今日买入记录'), '旧的「今日买入」提示已移除');
ok(!html.includes('setTabNav') && !html.includes('tabNav_'), '页签净值显示已移除');
ok(html.includes('id="importFlow"') && !html.includes('id="tabImport"'), '导入入口已迁至设置页');
ok(/if \(state\.key !== key\) return;/.test(html), '策略异步竞态守卫存在');

// ---- 2. 抽 assetCalc 函数验证口径 ----
console.log('\n[2] 资产口径函数');
const ctx = {
  console,
  localStorage: { getItem: () => null, setItem: () => {} },
  // loadLS 桩：无现金数据时返回全 0（货币收益默认 0 的口径）
  loadLS: () => ({ repo: 0, wealth: 0, money: 0 }),
  LS: { cash: 'pnl_cash_yield_v4' },
};
vm.createContext(ctx);
const m = html.match(/function assetCalc\(s, extra\) \{[\s\S]*?\n\}/);
ok(!!m, '找到 assetCalc 函数');
if (m) {
  vm.runInContext(m[0] + '\nglobalThis._fns = { assetCalc };', ctx);
  const { assetCalc } = ctx._fns;
  // 同花顺页：入金 + 盈亏 + 货币 + 清仓
  const s = { mv: 44164, cost: 46230.04 };
  const extra = { realized: 30.24, deposits: 350000 };
  const a = assetCalc(s, extra);
  ok(Math.abs(a.ta - (350000 - 2066.04 + 30.24)) < 0.01, '同花顺页总资产 = 入金+盈亏+货币+清仓 (' + a.ta.toFixed(2) + ')');
  ok(!a.simple, '同花顺页非 simple');
  // 手动页：入金 + 盈亏（不含货币/清仓）
  const b = assetCalc(s, { ...extra, simple: true });
  ok(Math.abs(b.ta - (350000 - 2066.04)) < 0.01, '手动页总资产 = 入金+盈亏 (' + b.ta.toFixed(2) + ')');
  ok(b.simple, '手动页 simple=true');
}

// ---- 2b. 金额格式：两位小数，不加千分位 ----
console.log('\n[2b] 金额格式');
const fmtM = html.match(/const fmt = [^\n]*\nconst fmt0 = [^\n]*/);
ok(!!fmtM, '找到金额格式化函数');
if (fmtM) {
  const c2 = {};
  vm.createContext(c2);
  vm.runInContext(fmtM[0] + '\nglobalThis._f = { fmt, fmt0 };', c2);
  const f = c2._f;
  ok(f.fmt(-25186.7) === '-25186.70', 'fmt 两位小数、不加千分位 (' + f.fmt(-25186.7) + ')');
  ok(f.fmt0(1420350.6) === '1420351', 'fmt0 四舍五入、不加千分位 (' + f.fmt0(1420350.6) + ')');
}

// ---- 3. FIFO 成本口径 ----
console.log('\n[3] FIFO 成本口径');
const bs = html.match(/function buildSeries\(trades, klines\) \{[\s\S]*?\n\}/);
ok(!!bs, '找到 buildSeries 函数');
if (bs) {
  const body = bs[0];
  ok(body.includes('p.avg * p.qty + t.price * t.qty'), '买入按加权均价');
  ok(body.includes('p.avg - t.amt / p.qty'), '分红冲减成本（摊薄）');
  ok(body.includes('snapDay'), '非交易日流水归到最近交易日');
}

// ---- 4. 交付物存在性（发行版不入库，未构建时跳过而非判失败）----
console.log('\n[4] 交付物');
for (const f of [
  '发行版/组合收益回测中枢-发行版1.0.0.apk',
]) {
  if (fs.existsSync(path.join(V, f))) ok(true, f + ' 存在');
  else console.log('  - ' + f + ' 未构建，跳过');
}

// ---- 5. 跨页导入：同股票替换 + 买入日期保留 ----
console.log('\n[5] 跨页导入回归');
const sigM = html.match(/function tradeSig\(t\)[^\n]*/);
const mergeM = html.match(/function mergeImportedTrades\(existing, stocks\) \{[\s\S]*?\n\}/);
ok(!!sigM && !!mergeM, '找到跨页导入合并函数');
if (sigM && mergeM) {
  const c5 = { console };
  vm.createContext(c5);
  vm.runInContext(sigM[0] + '\n' + mergeM[0] + '\nglobalThis.mergeImportedTrades = mergeImportedTrades;', c5);
  const merge = c5.mergeImportedTrades;
  const oldA = { date: '2026-01-10', code: '600000', side: 'buy', qty: 100, price: 10 };
  const oldB = { date: '2026-01-11', code: '000001', side: 'buy', qty: 200, price: 12 };
  const src = [{ code: '600000', name: '浦发银行', qty: 300, trades: [
    { date: '2025-08-01', code: '600000', side: 'buy', qty: 300, price: 9 },
    { date: '2025-09-01', code: '600000', side: 'div', qty: 0, price: 0, amt: 60 }
  ] }];
  const r = merge([oldA, oldB], src);
  ok(r.trades.length === 3 && !r.trades.includes(oldA), '同股票旧明细被清除，其余股票保留');
  ok(r.trades.some(t => t.code === '000001'), '未选中的 000001 明细保留');
  ok(r.trades.some(t => t.code === '600000' && t.date === '2025-08-01'), '导入流水保留真实买入日期');
  ok(r.added === 2 && r.replaced === 1, '统计：替换 1 只股票，导入 2 条流水');
  const dup = merge([], [{ code: '600000', trades: [src[0].trades[0]] }]);
  ok(dup.added === 1, '来源页内重复流水按签名去重');
}
const sosM = html.match(/function stocksOfPage\(key\) \{[\s\S]*?\n\}/);
ok(!!sosM, '找到 stocksOfPage 函数');
if (sosM) {
  const c6 = { console, state: { thsTrades: [] }, strategyTrades: () => [],
    loadThs: () => ({ data: { holdings: [] }, trades: [
      { date: '2025-08-01', code: '600000', name: '浦发银行', side: 'buy', qty: 300, price: 9 },
      { date: '2025-08-20', code: '600000', name: '浦发银行', side: 'sell', qty: 100, price: 10 }
    ] }) };
  vm.createContext(c6);
  vm.runInContext(sosM[0] + '\nglobalThis.stocksOfPage = stocksOfPage;', c6);
  const g = c6.stocksOfPage('ths')[0];
  ok(!!g && g.qty === 200 && g.trades.length === 2, '同花顺页按逐笔流水计算持股数');
  ok(!!g && g.trades[0].date === '2025-08-01', '同花顺页跨页导入保留原始买入日期');
  // 老快照无 trades 时，按持仓首次日期兜底，不再记成导入当天
  c6.loadThs = () => ({ data: { holdings: [{ code: '000001', name: '平安银行', qty: 100, cost: 12, first: '2024-03-05' }] } });
  const g2 = c6.stocksOfPage('ths')[0];
  ok(!!g2 && g2.trades[0].date === '2024-03-05', '老快照兜底用首次持仓日期');
}

// ---- 6. 企业分析 / 市值分析 ----
console.log('\n[6] 企业分析与市值分析');
ok(html.includes('id="entCard"') && html.includes('id="mcapCard"'), '企业分析 / 市值分析两张卡片存在');
ok(html.includes('>企业分析<') && html.includes('>市值分析<'), '卡片标题为「企业分析」「市值分析」');
ok(/const ENT_GROUPS = \['国有企业', '私营企业', '外资企业', '合资企业', '集体企业', '港澳台企业', '其他'\]/.test(html), '企业分析七类：国有 / 私营 / 外资 / 合资 / 集体 / 港澳台 / 其他');
ok(/const bucketColors = \(\) => document\.body[\.\s\S]{0,260}#9c3f6b[\s\S]{0,120}#a8a8a8/.test(html), '分类配色扩到七槽 + 「未分类」灰槽');
ok(/x\.name === '未分类' \|\| x\.name === '未取到'\) \? C\[7\]/.test(html), '未分类 / 未取到 走灰槽 C[7]');
ok(/const CAP_GROUPS = \['大盘股', '中盘股', '小盘股', '微盘股'\]/.test(html), '市值分析四档：大 / 中 / 小 / 微盘');
ok(html.includes('RPT_F10_ORG_BASICINFO') && html.includes('ORG_FORM'), '企业性质取东方财富 F10 的 ORG_FORM');
ok(html.includes('const totalMv = +f[45]'), '总市值取腾讯行情第 45 字段');
ok(/grid: \[\{ left: 2, right: 6, top: 26, bottom: 32, containLabel: true \}\]/.test(html), '走势图左右留白收紧（2 / 6px）并自适应 y 轴标签');
ok(!/grid: \[\{ left: 54, right: 14/.test(html), '旧的大留白栅格已移除');
ok(/renderEnterprise\(data\);/.test(html) && /renderMarketCap\(data\);/.test(html), '两卡随持仓数据一起重绘');
ok(/EXTRA_CARDS = \[[^\]]*'entCard', 'mcapCard'\]/.test(html), '空态与切页时和瀑布·行业卡同批显隐');
ok(html.includes('capCache') && html.includes('entCache'), '企业性质与总市值均有缓存，避免重复取数');

const c7 = { console };
vm.createContext(c7);
const orgSrc = html.match(/function orgGroup\(form\) \{[\s\S]*?\n\}/)[0];
const capSrc = html.match(/const CAP_EDGES = [^\n]*\n/)[0] + html.match(/function mcapBucket\(capYi\) \{[\s\S]*?\n\}/)[0];
vm.runInContext(orgSrc + '\n' + capSrc + '\nglobalThis._e = { orgGroup, mcapBucket };', c7);
const { orgGroup, mcapBucket } = c7._e;
ok(orgGroup('央企子公司') === '国有企业' && orgGroup('地方国有企业') === '国有企业', '央企子公司 / 地方国有企业 → 国有企业');
ok(orgGroup('中央金融企业') === '国有企业' && orgGroup('其他国有企业') === '国有企业', '中央金融企业 / 其他国有企业 → 国有企业');
ok(orgGroup('大型民企') === '私营企业' && orgGroup('中小微民企(中型)') === '私营企业', '大型民企 / 中小微民企 → 私营企业');
ok(orgGroup('中外合资企业') === '合资企业' && orgGroup('中外合作经营企业') === '合资企业', '中外合资 / 中外合作 → 合资企业');
ok(orgGroup('外资企业') === '外资企业' && orgGroup('外商独资企业') === '外资企业', '外资 / 外商独资 → 外资企业');
ok(orgGroup('集体企业') === '集体企业' && orgGroup('集体所有制企业') === '集体企业', '集体 → 集体企业');
ok(orgGroup('港澳台企业') === '港澳台企业' && orgGroup('台资企业') === '港澳台企业' && orgGroup('港资企业') === '港澳台企业', '港澳台 / 台资 / 港资 → 港澳台企业');
ok(orgGroup('其他企业') === '其他' && orgGroup('') === '其他', '其他企业 / 空值 → 其他');
ok(mcapBucket(14220) === '大盘股' && mcapBucket(500) === '大盘股', '≥500 亿 → 大盘股');
ok(mcapBucket(421) === '中盘股' && mcapBucket(100) === '中盘股', '100–500 亿 → 中盘股');
ok(mcapBucket(40) === '小盘股' && mcapBucket(30) === '小盘股', '30–100 亿 → 小盘股');
ok(mcapBucket(17) === '微盘股' && mcapBucket(0) === '' && mcapBucket(undefined) === '', '<30 亿 → 微盘股；无值不误判');

// ---- 7. 瀑布图零轴居中 / 关闭键统一样式 ----
console.log('\n[7] 瀑布图居中与关闭键配色');
ok(/class="btn plain" id="pageClose"/.test(html) && /class="btn plain" id="setClose"/.test(html)
   && /class="btn plain" id="divClose"/.test(html), '三处关闭键（策略 / 设置 / 股息明细）同为中性样式');
ok(!/class="btn primary" id="divClose"/.test(html), '股息明细关闭键不再是主色实心');
ok(/min: -lim, max: lim, interval: lim,/.test(html), '瀑布图 x 轴以 0 对称，刻度只取 -lim / 0 / +lim');
ok(/const maxAbs = Math\.max\(1, \.\.\.vals\.map\(v => Math\.abs\(v\)\)\);/.test(html)
   && /Math\.ceil\(maxAbs \/ mag - 1e-9\) \* mag/.test(html), '量程向上取到两位有效数字（1678 → 1700、228 → 230）');
ok(/Math\.max\(1, Math\.pow\(10, Math\.floor\(Math\.log10\(maxAbs\)\) - 1\)\)/.test(html), '取整步长按数量级取，且不低于 1（避免小数刻度）');
ok(/grid: \{ left: 0, right: outW, top: 8, bottom: 22, containLabel: true \}/.test(html), '右侧留 outW 给柱外金额');
ok(/color: wfNameColor\(\), margin: outW/.test(html), '左侧让位走 y 轴 margin → 个股名仍贴左边缘');
ok(/axisLabel: \{ fontSize: 9, color: P\.axis, hideOverlap: true, formatter: axisFmt \}/.test(html), '两端刻度照常显示（不再被裁成「+9」）');
ok(/position: v >= 0 \? 'right' : 'left', distance: 4/.test(html) && !/insideRight|insideLeft/.test(html), '金额标签一律摆柱外');
ok(!/const niceLim = v =>/.test(html) && !/right: Math\.min\(labelW, cap\)/.test(html), '旧的整齐值量程与右留白补平已移除');

// ---- 8. 顶部三行卡片与交互 ----
console.log('\n[8] 顶部三行卡片与交互');
ok(/class="metric-grid top"/.test(html), '三行六卡合入同一网格');
ok(/\.metric-grid\.top \{ grid-auto-rows: 1fr; \}/.test(html), '行高等分 → 三行卡片尺寸一致');
ok(/\.m-label \{ font-size: 0\.7rem; font-weight: 700;/.test(html), '卡内小标签统一 700 粗体（今日盈亏与货币收益同粗）');
ok(/cashItem\.addEventListener\('click', openCashModal\)/.test(html) && !/pressTimer/.test(html), '货币收益点击即弹层（长按计时器已移除）');

// ---- 9. 平板适配（瀑布并列 / 屏幕方向 / 缩放 / 明细表） ----
console.log('\n[9] 平板适配');
ok(/<div class="wf-row">/.test(html) && /id="wfDayCard"/.test(html) && /id="wfPnlCard"/.test(html),
   '个股当日/累计盈亏瀑布包进 .wf-row 容器');
ok(/\.wf-row \{ display: flex; flex-direction: column; \}/.test(html), '手机端瀑布图默认上下堆叠');
ok(/\.wf-row \{ flex-direction: row; gap: 8px; \}/.test(html) && /\.wf-row \.chart-card \{ flex: 1 1 0; \}/.test(html),
   '平板端瀑布图并列均分（各 50%）');
ok(/minimum-scale=1\.0, maximum-scale=1\.0, user-scalable=no/.test(html), 'viewport 锁定缩放，杜绝手势/双击缩放残留');
ok(/id="oriSeg"/.test(html) && /data-ori="system"/.test(html) && /data-ori="portrait"/.test(html) && /data-ori="landscape"/.test(html),
   '设置页屏幕方向三选一（跟随系统 / 竖屏 / 横屏）存在');
ok(/LS\.orientation = 'pnl_orientation_v1'/.test(html), '屏幕方向存储键存在');
ok(/window\.PnlAndroid && window\.PnlAndroid\.setOrientation/.test(html), '屏幕方向走原生桥 setOrientation');
ok(/orientation: readOrientation\(\)/.test(html) && /if \(d\.orientation\) applyOrientation\(d\.orientation, true\)/.test(html),
   '屏幕方向纳入导出/导入');
ok(/applyOrientation\(readOrientation\(\), true\)/.test(html), '启动即恢复上次屏幕方向');
ok(!/table \{ min-width: 620px/.test(html), '移除平板端 table min-width:620px（消除横向滚动）');
ok(/\.chart-card th, \.chart-card td \{ padding: 6px 3px; \}/.test(html), '平板端持仓明细表头间隔缩小');

// 原生壳：屏幕方向 + 旋转重排
const actJava = fs.readFileSync(path.join(V, '..', 'src', 'android', 'app', 'src', 'com', 'pnlboard', 'pnlhub', 'MainActivity.java'), 'utf8');
ok(actJava.includes('SCREEN_ORIENTATION_SENSOR_LANDSCAPE') && actJava.includes('SCREEN_ORIENTATION_SENSOR_PORTRAIT')
   && actJava.includes('SCREEN_ORIENTATION_UNSPECIFIED'), '原生壳三种方向映射（横 / 竖 / 跟随系统）');
ok(/lastOrientation/.test(actJava) && /dispatchEvent\(new Event\('resize'\)/.test(actJava), '旋转后重新写 viewport 并派发 resize 强制重排');
const bridgeJava = fs.readFileSync(path.join(V, '..', 'src', 'android', 'app', 'src', 'com', 'pnlboard', 'pnlhub', 'PnlBridge.java'), 'utf8');
ok(bridgeJava.includes('public void setOrientation') && bridgeJava.includes('act.applyOrientation'), '桥接层 setOrientation 转发到 Activity');

// ---- 10. 清仓盈亏与股息缴税 ----
console.log('\n[10] 清仓盈亏与股息缴税');
ok(/class="ms-item tappable" id="realizedItem"><div class="ms-label">清仓盈亏<\/div>/.test(html),
   '顶部指标改名「清仓盈亏」且可点击');
ok(/id="realizedMask"[\s\S]{0,500}>清仓收益<[\s\S]{0,200}id="rzGross"[\s\S]{0,120}>股息缴税<[\s\S]{0,200}id="rzTax"/.test(html),
   '清仓盈亏弹层含「清仓收益」「股息缴税」两项');
ok(/\$\('realizedItem'\)\.addEventListener\('click', openRealizedModal\)/.test(html)
   && /function openRealizedModal\(\)/.test(html), '点击清仓盈亏打开明细弹层');
ok(/realized: ana\.realized, dividend: ana\.dividend, dividendTax: ana\.dividendTax/.test(html),
   '导入时清仓收益与股息缴税一并写入 extra');
ok(/realized: 0, dividend: 0, dividendTax: 0, deposits: state\.deposits/.test(html),
   '旧快照缺 dividendTax 时按 0 兜底');
const afM = html.match(/function analyzeFlow\(rows, bookCost\) \{[\s\S]*?\n\}/);
ok(!!afM, '找到 analyzeFlow 函数');
if (afM) {
  const c10 = { console, Map, Set, Math, Number, String, parseFloat, isNaN, Object, Array };
  vm.createContext(c10);
  vm.runInContext(afM[0] + '\nglobalThis.analyzeFlow = analyzeFlow;', c10);
  const rows = [
    { date: '2026-01-05', cat: '买入', code: '600901', name: '江苏金租', qty: 1000, price: 5, amt: 5000, delta: -5005, fee: 5 },
    { date: '2026-06-10', cat: '除权除息', code: '600901', name: '江苏金租', qty: 0, price: 0, amt: 28, delta: 28, fee: 0 },
    { date: '2026-06-20', cat: '股息个税征收', code: '600901', name: '江苏金租', qty: 0, price: 0, amt: -2.8, delta: -2.8, fee: 0 },
    { date: '2026-07-01', cat: '卖出', code: '600901', name: '江苏金租', qty: 1000, price: 6, amt: 6000, delta: 5995, fee: 5 }
  ];
  const r = c10.analyzeFlow(rows, null);
  ok(Math.abs(r.dividendTax - 2.8) < 0.001, '股息个税征收按绝对值计入股息缴税 (' + r.dividendTax + ')');
  ok(Math.abs(r.dividend - 28) < 0.001, '股息个税不混入累计分红 (' + r.dividend + ')');
  ok(Math.abs(r.realized - 1018) < 0.01, '清仓收益仍为 FIFO 结转，不被个税影响 (' + r.realized + ')');
  ok(Math.abs((r.realized - r.dividendTax) - 1015.2) < 0.01, '清仓盈亏 = 清仓收益 − 股息缴税 (' + (r.realized - r.dividendTax).toFixed(2) + ')');
}
if (m) {
  const { assetCalc } = ctx._fns;
  const s10 = { mv: 44164, cost: 46230.04 };
  const a10 = assetCalc(s10, { realized: 30.24, dividendTax: 2.8, deposits: 350000 });
  ok(Math.abs(a10.ta - (350000 - 2066.04 + 30.24 - 2.8)) < 0.01, '总资产按清仓盈亏（扣股息缴税）计入 (' + a10.ta.toFixed(2) + ')');
  ok(Math.abs(a10.rz - 27.44) < 0.01 && a10.rzGross === 30.24 && a10.tax === 2.8,
     'assetCalc 同时返回清仓收益 / 股息缴税 / 清仓盈亏');
}

console.log('\n结果：%d 通过，%d 失败', pass, fail);
process.exit(fail ? 1 : 0);

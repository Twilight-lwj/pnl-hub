#!/usr/bin/env node
/* 价值投资 v1.0.0 算法自检：从 HTML 抽函数进 vm，验证核心口径与页面结构。 */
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
ok(html.includes('价值投资') && !html.includes('组合收益回测中枢'), '产品名已改为「价值投资」（旧名全站无残留）');
ok(!html.includes('data-page-node-id'), '无预览器回写属性');
ok(!html.includes('cdn.bootcdn.net'), 'CDN 已内联（无外链依赖）');
ok(html.includes('const EMBED = {"dates":[],"ohlc":[],"cost":[],"holdings":[]'), 'EMBED 为无数据空态');
ok(html.includes('pnl_cash_yield_v4'), '货币收益存储键为 v4（默认 0）');
ok(html.includes('simple: true'), '手动策略页 simple 口径存在');
ok(html.includes('appstock/app/kline/kline'), '日K主接口 kline/kline 已内联');
ok(html.includes('appstock/app/fqkline/get'), '旧接口 fqkline/get 兜底保留');
ok(/for \(const base of bases\)/.test(html), 'fetchKline 双接口轮询存在');
ok(html.includes('setSystemBars'), '状态栏桥 setSystemBars 调用存在');
ok(html.includes("var bar = dark ? '#000000' : '#F5F6F7'"), '状态栏取色跟随整页底色（明 #F5F6F7 / 暗 #000000）');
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
ok(/<div class="top-right">[\s\S]{0,300}id="navUpd"[\s\S]{0,120}id="btnStrategy"/.test(html),
   '更新明细移到顶栏「策略」左侧（top-right 内 navUpd → btnStrategy）');
ok(/id="navUpd"[^>]*>更新明细</.test(html) && /id="navAdd"[^>]*>添加明细</.test(html),
   '同花顺页「更新明细」与策略页「添加明细」为两个独立按钮');
ok(!/class="strategy-bar"/.test(html), '页内不再保留策略切换条');
ok(/class="topbar"[\s\S]{0,1500}id="btnStrategy"[\s\S]{0,220}id="btnRefresh"/.test(html) && !html.includes('id="btnSettings"'), '顶栏按键为 策略 → 刷新（设置已移到底部 Dock）');
ok(/id="btnRefresh"[^>]*>刷新</.test(html) && /\.nav-refresh \{[^}]*margin-left/.test(html), '刷新键独立靠右排列');
ok(!html.includes('.top-right .ghost-btn,.nav-refresh{') && !html.includes('.top-right #navUpd'), '顶栏三键不再做内距 / 固定键宽覆写（严格走中档按键 8px 16px 内距）');
ok(!html.includes('function syncBtnWidth') && !html.includes('--navbtn-w'), '顶栏键宽脚本已移除（中档按键按内容自适应宽度，不再下发 --navbtn-w）');
ok(!html.includes('--navbtn-w'), '不再写入 --navbtn-w 变量');
ok(!html.includes('syncBtnWidth'), '无 syncBtnWidth resize 监听');
ok(!html.includes('syncBtnWidth'), '无卡头 ResizeObserver 同步');
ok(!html.includes('var cap = Math.floor((avail - 14) / 3);'), '顶栏键宽均分推算已移除');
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
const bs = html.match(/function buildSeries\(trades, klines, dayFlow\) \{[\s\S]*?\n\}/);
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
  '发行版/价值投资-发行版1.0.0.apk',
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
ok(/grid: \[\{ left: 0, right: 0, top: showExt \? 24 : 8, bottom: 18, containLabel: true \}\]/.test(html), '走势图栅格左右 0（与卡片内容左右边缘对齐；y 轴在左由 containLabel 让列）；显示最高/最低标注时顶 24、否则 8，底 18 收紧');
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
ok(/class="btn plain" id="pageClose"/.test(html) && /class="btn plain" id="divClose"/.test(html)
   && !html.includes('id="setClose"'), '策略 / 股息明细关闭键同为中性样式；设置页底部「返回」已移除');
ok(!/class="btn primary" id="divClose"/.test(html), '股息明细关闭键不再是主色实心');
ok(/\.wf-list \.wf-item \{[\s\S]{0,200}grid-template-columns: minmax\(0, 29%\) minmax\(0, 1fr\) minmax\(3\.7em, auto\)/.test(html), '盈亏条为行式列表：名称 / 双向轨道 / 金额三列（29% · 1fr · 3.7em）');
ok(/\.wf-list \.wf-item \{[^}]*min-height: 30px/.test(html) && /\.wf-list \.wf-axis \{[^}]*height: 14px/.test(html), '行高 30px（含 1px 分隔线 31px），零轴为每行独立 14px 短段');
ok(html.includes('.wf-list .wf-bar--pos { background: var(--ink-danger);') && html.includes('.wf-list .wf-bar--neg { background: var(--ink-success);'), '盈亏条沿用红涨绿跌：盈利向右红、亏损向左绿');
ok(!html.includes('wfInst[id] = echarts.init(el)') && !/type: 'bar', barMaxWidth: 14/.test(html), '瀑布图已移除 ECharts 实例（改为纯 DOM 双向条）');
ok(/function wfShortNum\(v\)/.test(html) && html.includes("toFixed(1) + '万'") && html.includes("replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',')"), '金额格式：≥1 万显示 x.x万，否则千分位整数');
ok(html.includes('pct = Math.min(100, Math.abs(v) / maxAbs * 96)') && html.includes('wf-bar--pos') && html.includes('wf-bar--neg'), '条长按全表最大绝对值统一比例（96% 封顶），盈利右半区 / 亏损左半区');
ok(html.includes("badge.innerHTML = '合计 <span class=\"' + clsOf(sum) + '\">' + wfTagNum(sum) + '</span>'") && html.includes("badge.textContent = '合计 —'"), '卡头合计显示「合计 ±x」；空态「合计 —」');

// ---- 8. 顶部三行卡片与交互 ----
console.log('\n[8] 顶部三行卡片与交互');
ok(/class="metric-grid top"/.test(html), '三行六卡合入同一网格');
ok(/\.metric-grid\.top \{ grid-auto-rows: 1fr; \}/.test(html), '行高等分 → 三行卡片尺寸一致');
ok(html.includes('.m-label,.m-sub,.m-note,.c-sub,.ms-label,.nav-label{font-size:var(--ink-fs-caption)!important;line-height:var(--ink-lh-caption);letter-spacing:0}')
   && html.includes('.m-label,.ms-label{font-weight:var(--ink-fw-semibold)}'),
   '卡内标签统一 caption 12 / 600 / 1.25（inkline 2.1.0 .ink-kpi__label 语义）');
ok(/cashItem\.addEventListener\('click', openCashModal\)/.test(html) && !/pressTimer/.test(html), '货币收益点击即弹层（长按计时器已移除）');

// ---- 9. 平板适配（瀑布并列 / 屏幕方向 / 缩放 / 明细表） ----
console.log('\n[9] 平板适配');
ok(!html.includes('<div class="wf-row">') && /id="wfDayCard"/.test(html) && /id="wfPnlCard"/.test(html),
   'v1.1.28：今日盈亏 / 持有盈亏不再包 .wf-row（上下分列持仓走势两侧）');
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

// ---- 11. 分析页与 Inkline 悬浮 Dock（v1.1.15） ----
console.log('\n[11] 分析页与 Inkline 悬浮 Dock');
ok(/<section id="tabAnalysis"[^>]*hidden>/.test(html), '分析页 section 存在且默认隐藏');
ok(/<div class="content" id="comboPanel" role="tabpanel"/.test(html), '组合内容区标为 tabpanel（comboPanel）');
ok(html.includes('id="anaRows"') && html.includes('id="anaAddBtn"') && html.includes('id="anaEmpty"'), '分析页含自选列表 / 添加按钮 / 空态');
ok(html.includes('id="anaDetailMask"') && html.includes('id="anaAddMask"'), '详情与添加弹层存在');
ok(['anaDPrice','anaDPb','anaDPeS','anaDPeD','anaDPeT'].every(function(id){return html.includes('id="'+id+'"');})
   && html.includes('>市净率<') && html.includes('>静态 PE<') && html.includes('>动态 PE<') && html.includes('>TTM PE<'),
   '详情含现价 / 市净率 / 静态 PE / 动态 PE / TTM PE');
ok(/id="inkDock"[\s\S]{0,4000}id="dkCombo"[\s\S]{0,800}id="dkReview"[\s\S]{0,800}id="dkAnalysis"[\s\S]{0,800}id="dkVal"[\s\S]{0,800}id="dkSettings"/.test(html), 'Dock 五格顺序：组合 → 复盘 → 分析 → 股息 → 设置');
ok((html.match(/class="ink-dock-item"/g) || []).length === 5 && html.includes('class="ink-dock-pill"'), 'Dock 为 5 格 + 1 枚滑块');
ok(html.includes('--ink-dock-h: 56px;') && html.includes('--ink-dock-pill-h: 44px;') && html.includes('--ink-dock-pill-r: 22px;') && html.includes('--ink-dock-cell-max: 72px;') && html.includes('--ink-dock-icon: 22px;') && html.includes('--ink-dock-inset: 4px;'),
   'Dock token（inkline v2）：栏高 56 / 滑块 44 高 r22 / 格上限 72 / 图标 22 / 内衬 4');
ok(/\.ink-dock\[data-sel="combo"\]\{--dock-idx:0\}/.test(html) && /\.ink-dock\[data-sel="review"\]\{--dock-idx:1\}/.test(html) && /\.ink-dock\[data-sel="analysis"\]\{--dock-idx:2\}/.test(html) && /\.ink-dock\[data-sel="valuation"\]\{--dock-idx:3\}/.test(html) && /\.ink-dock\[data-sel="settings"\]\{--dock-idx:4\}/.test(html), '滑块按 data-sel 映射到四格');
ok(/\.ink-dock\[data-sel="none"\] \.ink-dock-pill\{opacity:0\}/.test(html), '无选中态滑块淡出且不钉在第 0 格');
ok(/\.ink-dock-item svg\{[^}]*pointer-events:none/.test(html) && /\.ink-dock-item:active svg\{transform:scale\(var\(--ink-icon-press-scale\)\)\}/.test(html) && html.includes('--ink-icon-press-scale: .94;'), '按压只缩放图标 0.94（--ink-icon-press-scale）');
ok(/#inkDock \.ink-dock-item\.pressed\{background:transparent !important/.test(html), 'Dock 按压态抵住墨账 pressed 靛蓝底（图标不变色）');
ok(html.includes("A_KEY = 'pnl_watchlist_v1'"), '自选列表持久化键 pnl_watchlist_v1');
ok(html.includes("TENCENT = 'https://qt.gtimg.cn/q='") && html.includes("SEARCH = 'https://searchapi.eastmoney.com/api/suggest/get'"), '行情走腾讯、查询走东财');
ok(/pb: num\(46\), peDyn: num\(52\), peStatic: num\(53\), peTtm: num\(39\)/.test(html), '腾讯字段：46 市净率 / 52 动态 / 53 静态 / 39 TTM');
ok(/if \(\/\^\(92\|4\|8\)\/\.test\(code\)\) return 'bj'/.test(html) && /if \(\/\^\(6\|9\)\/\.test\(code\)\) return 'sh'/.test(html), '市场前缀自动判定（北交所 92/4/8，沪市 6/9，其余深市）');
ok(/if \(!\/A\$\/\.test\(typeName\)\) return;/.test(html), '查询结果只保留 A 股');
ok(/window\.pnlAna = \{/.test(html), '对外接口 pnlAna 存在');
ok(/if \(window\.pnlAna && pnlAna\.isActive\(\)\) \{ await pnlAna\.refresh\(\); return; \}/.test(html), '顶栏刷新：分析页刷新自选，组合页保留原逻辑');
ok(/if \(card\.dataset\.key === state\.key\) \{ if \(window\.pnlAna\) pnlAna\.toCombo\(\); return; \}/.test(html), '策略弹窗点当前页也回到组合视图');
ok(/pnlAna\.toCombo\(\);\s*state\.key = key;/.test(html), 'activatePage 先回到组合视图');
ok(/watchlist: window\.pnlAna \? pnlAna\.getList\(\) : \[\]/.test(html) && /if \(d\.watchlist && window\.pnlAna\) pnlAna\.setList\(d\.watchlist\)/.test(html), '导出/导入包含自选列表');
ok(/if \(window\.pnlAna\) pnlAna\.rememberComboTime\(updTxt\)/.test(html) && /if \(window\.pnlAna\) pnlAna\.rememberComboTime\(label\)/.test(html), '组合重绘（含空策略页）只记录时间，不抢分析/设置页顶栏');
ok(!html.includes('__FONT_'), '字体占位符已全部替换为 base64');
ok(!html.includes('@font-face') && !html.includes('fonts.googleapis') && !html.includes('fonts.gstatic') && html.includes('--ink-font-interface: "Helvetica Neue", Roboto, "PingFang SC", "Noto Sans CJK SC", "NotoSans", Arial, system-ui, sans-serif;'), '零内嵌 / 零网络字体：界面统一系统字族（已删 Outfit / Nunito @font-face）');
ok(/prefers-reduced-motion: reduce[\s\S]{0,200}--ink-mo-tab:0ms/.test(html), 'reduced-motion 下动效时长归零');

// ---- 12. v1.1.16 顶栏随页切换 / 设置整页 / 键盘避让 ----
console.log('\n[12] 顶栏随页切换 / 设置整页 / 键盘避让');
ok(!html.includes('id="btnSettings"') && !html.includes("$('btnSettings')"), '顶栏设置按钮与绑定已移除');
ok(html.includes('id="brand" title="长按打开设置页"'), '标题长按提示更新（不再提顶部设置键）');
ok(/body\.page-analysis \.topbar \.top-right,\s*body\.page-analysis \.topbar \.nav-refresh,\s*body\.page-review \.topbar \.top-right,\s*body\.page-review \.topbar \.nav-refresh,\s*body\.page-settings \.topbar \.top-right,\s*body\.page-settings \.topbar \.nav-refresh\{display:none !important\}/.test(html),
   '分析页 / 复盘页 / 设置页顶栏按键全部隐藏');
ok(html.includes("A('brand').textContent = page === 'review' ? '买卖复盘'\n      : (page === 'analysis' ? '数据分析' : (page === 'valuation' ? '股息定投' : (page === 'settings' ? '设置' : st.brandCombo)));"), '顶栏标题按页切换：买卖复盘 / 数据分析 / 股息定投 / 设置 / 价值投资（均已去掉「中枢」）');
ok(/body\.page-analysis #anaTitle\{display:none\}/.test(html), '分析页页内标题隐藏（不重复顶栏标题）');
ok(/body\.page-settings \.time,\nbody\.page-review \.time\{display:none\}/.test(html), '设置页 / 复盘页隐藏顶栏时间');
ok(/<div class="set-page" id="setMask" role="tabpanel" aria-label="设置">/.test(html) && !html.includes('<div class="mask" id="setMask">'), '设置改为整页容器（不再使用遮罩弹层）');
ok(html.indexOf('id="tabAnalysis"') < html.indexOf('<div class="set-page" id="setMask"') && html.indexOf('<div class="set-page" id="setMask"') < html.indexOf('<!-- 切换策略 -->'), '设置页位于 .app 内（分析页之后、遮罩之前）');
ok(/#setMask\{display:none;padding:10px\}/.test(html) && /#setMask\.show\{display:block\}/.test(html) && /#setMask > \.sheet\{/.test(html) && /background:transparent;border-radius:0;box-shadow:none;animation:none;/.test(html), '设置整页样式：静态文档流、透明承载、无圆角/阴影/动画');
ok(!html.includes('id="setClose"') && !html.includes('>返回</button>\n    </div>\n  </div>\n</div>')
   && !html.includes('点顶部「设置」键或长按标题可随时打开本页'), '设置页底部「返回」按键已移除，顶部提示不再出现');
ok(html.includes('aria-controls="setMask"'), 'Dock 设置格 aria-controls 指向设置页');
ok(/function goPage\(page\)/.test(html) && /goPage\(kind\);/.test(html) && /if \(shown && st\.page !== 'settings'\)/.test(html), 'Dock / openSettings 统一走 goPage 与整页观察器');
ok(/isActive: function \(\) \{ return st\.page === 'analysis'; \}/.test(html) && /page: function \(\) \{ return st\.page; \}/.test(html), 'pnlAna 暴露当前页（isActive 仅在分析页为真）');
ok(/if \(window\.pnlAna && pnlAna\.isActive\(\)\) pnlAna\.toCombo\(\);/.test(html), '切换策略页时仅在分析页才拉回组合视图（设置页停留）');
ok(html.includes('.mask.ink-mask{bottom:var(--ink-kb,0px)}') && html.includes('.ink-sheet{max-height:min(90vh,calc(var(--ink-vvh,100vh) - 12px))}'), '弹层按键盘高度抬升并限制在可视区');
ok(/function syncKb\(\)/.test(html) && html.includes("cssNumeric('--ime')") && html.includes('visualViewport.addEventListener') && html.includes("root.setProperty('--ink-kb'") && html.includes("root.setProperty('--ink-vvh'"), '页面键盘避让：原生 --ime 优先，visualViewport 兜底');
const mainJava = fs.readFileSync(path.join(V, '..', 'src', 'android', 'app', 'src', 'com', 'pnlboard', 'pnlhub', 'MainActivity.java'), 'utf8');
ok(mainJava.includes('WindowInsets.Type.ime()') && mainJava.includes("setProperty('--ime'") && mainJava.includes('removeProperty(\'--ime\')') && mainJava.includes("new Event('resize')"), 'App 端注入软键盘高度 --ime 并触发 resize');
ok(html.includes("document.body.classList.add('page-combo')") && html.includes("body.classList.add('page-' + page)"), '页面基类 page-combo/page-analysis/page-settings 初始化与切换');

// ---- 13. v1.1.17 价值千金表：列表无增长买入价 + 弹窗十年股息回本 ----
console.log('\n[13] 价值千金表（无增长买入价 + 弹窗明细）');
ok(html.includes('<!-- build v1.6.2 -->'), '页面 build 注释为 v1.6.2');
ok(html.includes('V_RZERO = Math.pow(2, 0.1) - 1') && /V_RFIVE = 0\.06/.test(html), '常数：零增长回本股息率 7.177%（2^(1/10)−1）、5% 增速口径 6%');
ok(html.includes("DIV_API = 'https://datacenter-web.eastmoney.com/api/data/v1/get'") && html.includes('reportName=RPT_SHAREBONUS_DET') && html.includes('&callback='), '分红数据：东财 RPT_SHAREBONUS_DET（datacenter-web JSONP，与成本股息率同通道）');
ok(html.includes("REPORT_DATE>='\" + DIV_SINCE + \"'") && html.includes('(PRETAX_BONUS_RMB>0)') && html.includes("DIV_SINCE = '2018-01-01'"), '分红查询：每股派息 > 0 且 2018 年起（控制单批条数）');
ok(/function vGain\(E, g, n\)/.test(html) && /function vGrowthNeed\(E, n\)/.test(html) && /function valueCalc\(price, dps, n\)/.test(html), '算法：精确模型 E·(x^10−1)/(x−1)=1 数值解（可为负）');
ok(/var lo = -0\.9, hi = 5;/.test(html) && html.includes('if (vGain(E, 0, n) >= 1) hi = 0; else lo = 0;'), '增速二分区间：不增长已回本时 hi=0（得负增速），否则 lo=0');
ok(html.includes("if (g <= 0) return { k: 'A', t: '分红可降' }") && html.includes("if (g <= 0.03) return { k: 'B', t: '分红稳即可' }") && html.includes("if (g <= 0.06) return { k: 'C', t: '小幅增长' }") && html.includes("if (g <= 0.10) return { k: 'D', t: '需较快增长' }") && html.includes("return { k: 'E', t: '几乎不可达' }"), '难度分级 A ≤0 / B ≤3% / C ≤6% / D ≤10% / E >10%');
ok(html.includes('var zero = dps / V_RZERO;') && html.includes('five: dps / V_RFIVE') && html.includes('rel: price / zero - 1'), '无增长买入价 = D/7.177%、5% 增速回本价 = D/6%、相对偏离 = 现价/无增长买入价 − 1');
ok(/function aggDivs\(rows, codes\)/.test(html) && html.includes('y > lastFull') && html.includes('by[c][ys[0]] / 10'), '每股分红 = 最新完整年度（≤ 上一年）Σ每 10 股派息 ÷ 10，按年归属');
ok(html.includes("DIV_KEY = 'pnl_dividends_v1'") && html.includes('DIV_TTL = 7 * 86400000'), '分红缓存 pnl_dividends_v1（7 天 TTL）');
ok(html.includes("kv('现价', 'ana-kv-px', 'ana-row-price'") && html.includes("kv('股息率', 'ana-kv-yield', 'ana-row-yield'") && html.includes("kv('0%增速回本价格', 'ana-kv-buy', 'ana-row-buy-num'") && html.includes("kv('距回本价', 'ana-kv-diff', 'ana-row-diff'") && html.includes('kvs.appendChild(kvPx.w); kvs.appendChild(kvYield.w); kvs.appendChild(kvBuy.w); kvs.appendChild(kvDiff.w);') && html.includes('btn.appendChild(nm); btn.appendChild(kvs);'), '列表卡片：名称独行 + 2×2 胶囊「现价 / 股息率 / 0%增速回本价格 / 距回本价」');
ok(/function buyText\(code\)/.test(html) && /return \(q && d\) \? fmt2\(d\.d \/ V_RZERO\) : '—'/.test(html), '无增长买入价 = 每股分红 ÷ 7.177%（无分红显示 —）');
ok(html.includes('.ana-row-price,.ana-row-yield,.ana-row-buy-num,.ana-row-diff{flex:none;margin:0;font-family:var(--ink-font-metric);font-size:var(--ink-fs-control);line-height:1;font-weight:600;letter-spacing:0;font-variant-numeric:tabular-nums}')
   && html.includes('color:var(--ink-cap-val)') && html.includes('.ana-kv[data-na="1"] .ana-row-price'),
   '三项数值用等宽数字字体，control 13 / 600 / 字距 0，缺数据走 cap-ink 弱化');
ok(['anaDYield', 'anaDDps', 'anaDGrowth', 'anaDZero', 'anaDFive', 'anaDRel', 'anaDGrade', 'anaDValueNote'].every(function (id) { return html.includes('id="' + id + '"'); }), '弹窗：价值千金表 6 项数值 + 分级胶囊 + 提示行');
ok(html.includes('>价值千金表 · 十年股息回本<') && html.includes('>当前股息率<') && html.includes('>十年回本所需增速<') && html.includes('>0%增速回本价格<') && html.includes('>5%增速回本价格<') && html.includes('>距回本价<') && html.includes('<span class="ana-tile-k" id="anaDDpsLabel">25年每股分红</span>') && !html.includes('千金表·差值') && !html.includes('>无增长买入价<') && !html.includes('>5% 增速回本价<'), '弹窗字段：股息率 / 25年每股分红 / 增速 / 0%增速回本价格 / 5%增速回本价格 / 距回本价');
ok(html.includes("grade.textContent = v.grade.k + ' · ' + v.grade.t") && html.includes('grade.dataset.grade = v.grade.k') && /\.ana-grade\[data-grade="A"\]\{color:var\(--ink-success-ink\)/.test(html) && /\.ana-grade\[data-grade="E"\]\{color:var\(--ink-danger-ink\)/.test(html), '分级胶囊按 A~E 语义着色');
ok(html.includes('近年无现金分红，无法测算价值千金表') && html.includes('分红数据获取失败，请稍后刷新') && html.includes('分红数据加载中…'), '无分红 / 取数失败 / 加载中的提示文案');
ok(/ensureDivs\(st\.list\.map\(function \(it\) \{ return it\.code; \}\)\);/.test(html) && /^\s*ensureDivs\(\[code\]\);\s*$/m.test(html), '列表刷新与打开详情时确保分红已取');
ok(/function fillDetail\(q\) \{[\s\S]{0,420}fillValue\(\);/.test(html) && /A\('anaDPeT'\)\.textContent = fmt2\(q\.peTtm\);/.test(html), 'fillDetail 填完 4 项估值后同步刷新价值千金表');
ok(html.includes("(v.rel >= 0 ? '+' : '-')") && html.includes("(v.g * 100).toFixed(1) + '%'") && html.includes("(v.E * 100).toFixed(2) + '%'"), '显示格式：股息率 2 位 / 增速 1 位 / 相对偏离带符号整数百分比');


// ---- 14. v1.1.22 自选卡片：独立卡片 + 方案 A 两行（名称+差值 / 现价+无增长买入价）----
console.log('\n[14] 自选卡片（独立卡片 / 无表头 / 方案 A 两行）');
ok(!html.includes('id="anaCols"') && !html.includes('ana-cols'), '不显示表头（已移除 #anaCols 与 .ana-cols 样式）');
ok(html.includes('id="anaListCard" hidden>\n      <ul class="ana-rows" id="anaRows"'), '自选列表容器仅作卡片列表包装（不用整块 ink-card）');
ok(/function diffInfo\(code\)/.test(html) && html.includes('var pct = Math.round((q.price / (d.d / V_RZERO) - 1) * 100);') && html.includes("return { t: (pct > 0 ? '+' : '') + pct + '%', s: pct > 0 ? 'pos' : (pct < 0 ? 'neg' : 'zero') };"), '差值 = 现价 ÷ 无增长买入价 − 1，带符号整数百分比（pos/neg/zero）');
ok(/function setDiff\(el, code\)/.test(html) && html.includes("el.dataset.sign = x.s") && html.includes("if (!q || !d) return { t: '—', s: 'na' };"), '差值写入 data-sign；无行情或无分红显示「—」');
ok(/function kv\(label, areaCls, cls, val\)/.test(html) && html.includes("w.className = 'ana-kv ' + areaCls;") && html.includes("k.className = 'ana-k';") && html.includes("w.appendChild(k);\n        w.appendChild(v);"), '每个「标签+数值」包在 nowrap 的 .ana-kv（去掉逗号分隔）');
ok(html.includes("var kvs = document.createElement('span');") && html.includes("kvs.className = 'ana-row-kvs';") && html.includes("var kvPx = kv('现价', 'ana-kv-px', 'ana-row-price', priceText(item.code));") && html.includes("var kvYield = kv('股息率', 'ana-kv-yield', 'ana-row-yield', yieldText(item.code));") && html.includes("var kvBuy = kv('0%增速回本价格', 'ana-kv-buy', 'ana-row-buy-num', buyText(item.code));") && html.includes("var kvDiff = kv('距回本价', 'ana-kv-diff', 'ana-row-diff', '');") && html.includes('btn.appendChild(nm); btn.appendChild(kvs);'), '卡片结构：名称独行 + 2×2 胶囊（现价｜股息率 / 0%增速回本价格｜距回本价）');
ok(/setDiff\(btn\.querySelector\('\.ana-row-diff'\), btn\.dataset\.code\);/.test(html) && /if \(el\) el\.textContent = priceText\(btn\.dataset\.code\);/.test(html) && /if \(bn\) bn\.textContent = buyText\(btn\.dataset\.code\);/.test(html), '刷新：行情更新时同步重算现价、买入价与差值%');
ok(/\.ana-row\{display:grid;grid-template-columns:minmax\(0,1fr\) auto;grid-template-areas:"name diff" "px buy";align-items:center;column-gap:12px;row-gap:5px;/.test(html) && /\.ana-row\{display:grid[^}]*padding:12px 14px 13px;/.test(html) && /\.ana-row-name\{grid-area:name;min-width:0;/.test(html), '方案 A 两行网格：第 1 行名称 + 差值胶囊，第 2 行现价胶囊 + 无增长买入价胶囊（行距 5px、内距 12/14/13 同求值页）');
ok(/\.ana-kv-px\{grid-area:px;justify-self:start;min-width:0;overflow:hidden\}/.test(html) && /\.ana-kv-buy\{grid-area:buy;justify-self:end\}/.test(html) && /\.ana-kv-diff\{grid-area:diff;justify-self:end;height:22px;padding:0 9px;gap:3px\}/.test(html), '现价胶囊贴左、无增长买入价与差值胶囊贴右，两列对齐');
ok(/\.ana-rows\{display:flex;flex-direction:column;gap:8px/.test(html) && /\.ana-rows li\+li\{border-top:0\}/.test(html), '卡片列表：纵向排列、间距 8px、无行间发丝线');
ok(/\.ana-row-name\{[^}]*font-size:var\(--ink-fs-title-section\);line-height:var\(--ink-lh-title-section\);font-weight:600/.test(html) && /\.ana-k\{[^}]*font-size:var\(--ink-fs-micro\);line-height:1;font-weight:400/.test(html) && /\.ana-kv\{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:24px;padding:0 10px;border-radius:var\(--ink-r-full\);background:var\(--ink-cap-bg\);white-space:nowrap\}/.test(html), '名称 title-section 16 / 600；胶囊底取页面底色 --ink-cap-bg，标签 micro 11 + 数值 control 13 同胶囊内居中');
ok(/@media \(max-width:360px\)\{\n  \.ana-row\{column-gap:8px;padding-left:12px;padding-right:12px\}\n  \.ana-kv\{padding:0 8px;gap:3px;height:23px\}\n  \.ana-kv-diff\{padding:0 7px;gap:2px;height:21px\}/.test(html) && !html.includes('.ana-row-diff{font-size:16px}') && !html.includes('.ana-row-price,.ana-row-buy-num{font-size:14px}'), '≤360px 胶囊内距 8/7px、高 23/21px，数值不单独降档（统一 num 15px）');
ok(/\.ana-row-diff\[data-sign="pos"\]\{color:var\(--ink-cap-pos-ink\)\}/.test(html) && /\.ana-row-diff\[data-sign="neg"\]\{color:var\(--ink-cap-neg-ink\)\}/.test(html) && /\.ana-row-diff\[data-sign="zero"\]\{color:var\(--ink-cap-pri-ink\)\}/.test(html) && /\.ana-row-diff\{margin:0;[^}]*color:var\(--ink-cap-ink\)\}/.test(html), '差值胶囊着色：正红（高于买入价）/ 负绿 / 零主色 / 无分红弱化（同求值页距离胶囊）');
ok(html.includes("item.name + '，现价 ' + priceText(item.code) + '，股息率 ' + yieldText(item.code) + '，0%增速回本价格 ' + buyText(item.code) + '，距回本价 ' + diffInfo(item.code).t"), '无障碍标签含现价、股息率、0%增速回本价格与距回本价');
ok(!html.includes('>现价 · 股息率 · 回本价格 · 距回本价 · 点击查看详情<') && html.includes('<!-- build v1.6.2 -->'), '说明行已移除（首卡上提与组合页同距），版本戳保留');
ok(!html.includes("A('anaCols')"), '脚本不再引用已移除的表头节点');
ok(html.indexOf('id="anaRows"') < html.indexOf('id="anaAddBtn"') && /#tabAnalysis \.ana-add\{[^}]*position:fixed;left:50%;bottom:calc\(70px \+ var\(--sab, 0px\)\);transform:translateX\(-50%\)[^}]*width:50px;height:50px[^}]*border-radius:var\(--ink-r-full\);background: var\(--ink-accent\);color:var\(--ink-on-primary\)/.test(html) && !html.includes('border:1px dashed var(--ink-primary-soft-line)'), '「添加自选」改底部居中圆形悬浮键（50×50 实心蜜金、圆角 full、Dock 上方 14px）');



// ---- 15. v1.1.20 另外两个方案（存股股息估值法 + 24 档对应表）与组合页累计盈亏 ----
console.log('\n[15] 另外两个方案注入 + 组合页累计盈亏');
ok(html.includes('id="anaStockVal"') && html.includes('>存股 · 股息估值法<') && html.includes('>2.5% 目标<') && html.includes('>5% 目标<') && html.includes('>10% 目标<'), '存股股息估值法区块：2.5% / 5% / 10% 三档目标股息率');
ok(html.includes("A('anaDSv25').textContent = dv ? fmt2(dv.d * 40) : '—'") && html.includes("A('anaDSv5').textContent = dv ? fmt2(dv.d * 20) : '—'") && html.includes("A('anaDSv10').textContent = dv ? fmt2(dv.d * 10) : '—'"), '存股估值法：每股分红 × 40 / 20 / 10（无分红 —）');
ok(html.includes('id="anaYieldTable"') && html.includes('>股息率 → 股价 对应表<') && html.includes('id="anaTiers"'), '股息率 → 股价 对应表区块（24 档网格）');
ok(html.includes("for (k = 2; k <= 25; k++) a.push(k / 2)") && html.includes('TIER_YIELDS.forEach(function (y)'), '档位：1.0% ~ 12.5% 每 0.5% 一档，共 24 档');
ok(html.includes('var tier = dv.d / (y / 100);') && html.includes('li.dataset.yield = y.toFixed(1);') && html.includes("yEl.textContent = y.toFixed(1) + '%';") && html.includes('pEl.textContent = fmt2(tier);'), '对应股价 = 每股分红 ÷ 目标股息率，格内显示股息率 + 对应价');
ok(html.includes('var on = price > 0 && price <= tier + 1e-9;') && html.includes("li.dataset.on = on ? '1' : '0';") && /\.ana-tier\[data-on="1"\]\{background:var\(--ink-primary-soft\)\}/.test(html), '现价 ≤ 该档对应价（当前股息率 ≥ 目标股息率）即高亮');
ok(/\.ana-tiers\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/.test(html) && /@media \(min-width:600px\)\{\.ana-tiers\{grid-template-columns:repeat\(6,minmax\(0,1fr\)\)\}\}/.test(html), '24 档网格：手机 4 列 × 6 行、≥600 6 列 × 4 行');
ok(html.includes('fillSchemes();') && html.includes("'近年无现金分红，无法测算价值千金表、存股估值与股息率对应表'") && html.includes("secStock.hidden = true; secYield.hidden = true; ol.hidden = true;"), '无分红：提示合并一行，存股与 24 档整块隐藏');
ok(html.includes('  /* ---------- 另两个方案（同一工作表）：存股·股息估值法 + 股息率→股价 24 档对应表（常显，不折叠） ---------- */') && html.includes("    fillSchemes();\n  }\n  /* ---------- 另两个方案") && /function fillDetail\(q\) \{[\s\S]{0,500}fillValue\(\);/.test(html), 'fillValue 末尾同步刷新两个方案，fillDetail 仍串起价值千金表');

// 组合页：持仓走势 → 累计盈亏（全部区间，移除区间与视图切换）
ok(!html.includes('id="winGroup"') && !html.includes('id="viewGroup"') && !html.includes('data-view="mv"') && html.includes('id="kRange"') && html.includes('data-win="30"') && html.includes('data-win="90"') && html.includes('data-win="0"'), '走势区间快捷以独立 kRange 分组回归（P2-1），旧 winGroup / 单位净值 / 持仓市值切换不再出现');
ok(!/\\$\\('winGroup'\\)\\.addEventListener/.test(html) && !/\\$\\('viewGroup'\\)\\.addEventListener/.test(html) && !html.includes('state.win') && !html.includes('state.view'), '移除区间 / 视图切换监听与 state.win / state.view');
ok(html.includes('function pnlSeries(data) {') && html.includes('const off = (liquid[i] || 0) - (deps[i] || 0);') && html.includes('return [r[0] + off, r[1] + off, r[2] + off, r[3] + off];') && html.includes('return [r[0] - c, r[1] - c, r[2] - c, r[3] - c];') && html.includes('const pnl = pnlSeries(data);'), '累计盈亏 = 总资产 − 总入金（账本口径）；手动页无资金流时回退 持仓市值 − 持仓成本（pnlSeries 共用）');
ok(html.includes("const names = ['累计盈亏', '盈亏线', '零轴'];") && html.includes('data: zeroLine') && html.includes('累计盈亏 开 ${signed(k[0])}'), '图表标题 / 图例 / 提示改为累计盈亏，基准线为零轴');
ok(html.includes('const dates = data.dates;\n  const mv = data.ohlc;') && !html.includes('state.win === \'all\''), '固定显示全部区间（不再按 30 / 90 日切片）');
ok(html.includes('累计盈亏日 K（总资产 − 总入金）') && html.includes("$('chartSub').textContent = '导入/录入买卖记录后，自动拉取腾讯行情计算累计盈亏';"), '副标题口径同步为 总资产 − 总入金');
ok(html.includes('id="navUpd"') && !html.includes('id="navBox"') && !html.includes('>单位净值<') && !html.includes('id="navValue"'), '单位净值块已移除，更新明细保留（移至顶栏）');
ok(!html.includes("var head = document.querySelector('.chart-card .head-ops');") && !html.includes('syncBtnWidth'), '周期组 / 卡头推算已移除（按钮按中档内距自适应宽度）');
// ---- 16. v1.1.21 累计盈亏 = 总资产 − 总入金（账本每日资金流） ----
console.log('\n[16] 累计盈亏 = 总资产 − 总入金');
{
  const afSrc = html.match(/function analyzeFlow\(rows, bookCost\) \{[\s\S]*?\n\}/)[0];
  const bsSrc = html.match(/function buildSeries\(trades, klines, dayFlow\) \{[\s\S]*?\n\}/)[0];
  const c16 = { console };
  vm.createContext(c16);
  vm.runInContext(afSrc + '\n' + bsSrc + '\nglobalThis._f = { analyzeFlow, buildSeries };', c16);
  const { analyzeFlow, buildSeries } = c16._f;
  const rows = [
    { date: '2026-03-04', cat: '银行转证券', code: '', name: '', qty: 0, price: 0, amt: 120000, delta: 120000, fee: 0 },
    { date: '2026-03-06', cat: '上海债券质押逆回购初始交易', code: '204001', name: 'GC001', qty: 1190, price: 1.37, amt: 119000, delta: -119000.12, fee: 0.12 },
    { date: '2026-03-09', cat: '上海债券质押逆回购购回交易', code: '204001', name: 'GC001', qty: 1190, price: 1.37, amt: 119000, delta: 119004.47, fee: 0 },
    { date: '2026-03-09', cat: '买入', code: '600000', name: '浦发银行', qty: 1000, price: 10, amt: 10000, delta: -10005, fee: 5 },
    { date: '2026-04-02', cat: '银行转证券', code: '', name: '', qty: 0, price: 0, amt: 60000, delta: 60000, fee: 0 },
    { date: '2026-04-02', cat: '卖出', code: '600000', name: '浦发银行', qty: 1000, price: 10.5, amt: 10500, delta: 10495, fee: 5 },
    { date: '2026-04-03', cat: '除权除息', code: '600000', name: '浦发银行', qty: 0, price: 0, amt: 50, delta: 50, fee: 0 },
    { date: '2026-04-03', cat: '股息个税征收', code: '600000', name: '浦发银行', qty: 0, price: 0, amt: 2.8, delta: -2.8, fee: 0 },
  ];
  const fa = analyzeFlow(rows, null);
  const df = Object.fromEntries(fa.dayFlow.map(r => [r[0], r]));
  ok(Array.isArray(fa.dayFlow) && fa.dayFlow.length === 5 && fa.dayFlow.map(r => r[0]).join(',') === '2026-03-04,2026-03-06,2026-03-09,2026-04-02,2026-04-03', 'analyzeFlow 返回按日期排序的 dayFlow');
  ok(df['2026-03-04'][1] === 120000 && df['2026-03-04'][2] === 0 && df['2026-03-04'][3] === 120000, '入金日：现金 +120000 / 逆回购本金 0 / 入金 +120000');
  ok(df['2026-03-06'][1] === -119000.12 && df['2026-03-06'][2] === 119000 && df['2026-03-06'][3] === 0, '逆回购初始交易：现金 −(本金+手续费)，本金余额 +成交金额');
  ok(df['2026-03-09'][1] === 108999.47 && df['2026-03-09'][2] === -119000, '逆回购购回 + 买入：现金 = 购回本息 − 买入发生额，本金余额归零');
  ok(df['2026-04-02'][1] === 70495 && df['2026-04-02'][3] === 60000, '卖出 + 再入金：入金累计 +60000');
  ok(df['2026-04-03'][1] === 47.2 && df['2026-04-03'][2] === 0 && df['2026-04-03'][3] === 0, '分红与股息税计入现金，不影响本金/入金');
  const totCash = fa.dayFlow.reduce((t, r) => t + r[1], 0), totRepo = fa.dayFlow.reduce((t, r) => t + r[2], 0), totDep = fa.dayFlow.reduce((t, r) => t + r[3], 0);
  ok(Math.abs(totCash - 180541.55) < 1e-6 && Math.abs(totRepo) < 1e-6 && Math.abs(totDep - 180000) < 1e-6, '全期：现金 180541.55 / 未到期逆回购 0 / 入金 180000');
  ok(Math.abs(fa.realized - 490) < 1e-6 && Math.abs(fa.dividend - 50) < 1e-6 && Math.abs(fa.dividendTax - 2.8) < 1e-6 && Math.abs((totCash - totDep) - 541.55) < 0.01, '账实核对：现金净增（= 清仓 490 + 分红 50 − 股息税 2.8 + 回购净息 4.35）= 总资产 − 总入金 = 541.55');
  const noInit = rows.filter(r => !/初始交易/.test(r.cat) && !/逆回购/.test(r.cat) || /购回交易/.test(r.cat));
  ok(analyzeFlow(noInit, null).dayFlow.every(r => r[2] === 0), '旧版导出无逆回购初始交易：不做本金还原（本金列为 0）');

  const kl = { '600000': [
    { d: '2026-03-09', o: 10, c: 10, h: 10.2, l: 9.9 },
    { d: '2026-03-10', o: 10, c: 10.5, h: 10.6, l: 10 },
    { d: '2026-04-02', o: 10.5, c: 10.5, h: 10.6, l: 10.4 },
    { d: '2026-04-03', o: 10.5, c: 10.5, h: 10.5, l: 10.5 },
  ] };
  const bs = buildSeries(fa.trades, kl, fa.dayFlow);
  ok(!!bs && Array.isArray(bs.liquid) && Array.isArray(bs.deps) && bs.liquid.length === 4, 'buildSeries 输出 liquid（现金+逆回购本金）与 deps（累计入金）逐日数组');
  ok(Math.abs(bs.liquid[0] - 109999.35) < 0.01 && Math.abs(bs.deps[0] - 120000) < 1e-6, '03-09：现金类资产 109999.35 / 入金 120000');
  ok(Math.abs(bs.liquid[2] - 180494.35) < 0.01 && Math.abs(bs.deps[2] - 180000) < 1e-6, '04-02：现金类资产 180494.35 / 入金 180000');
  ok(Math.abs(bs.liquid[3] - 180541.55) < 0.01, '04-03：分红与股息税计入，现金类资产 180541.55');
  const pnlAt = i => bs.ohlc[i][1] + bs.liquid[i] - bs.deps[i];
  ok(Math.abs(pnlAt(0) - (-0.65)) < 0.02, '03-09 累计盈亏 = 总资产 119999.35 − 总入金 120000 = −0.65');
  ok(Math.abs(pnlAt(1) - 499.35) < 0.02, '03-10 累计盈亏 = 109999.35 + 10500 − 120000 = 499.35');
  ok(Math.abs(pnlAt(2) - 494.35) < 0.02 && Math.abs(pnlAt(3) - 541.55) < 0.02, '04-02 清仓 494.35 → 04-03 541.55（+ 分红 − 税）');
  ok(buildSeries(fa.trades, kl).liquid === undefined && buildSeries(fa.trades, kl).deps === undefined, '无 dayFlow（手动策略页）不附 liquid/deps，走回退口径');
  ok(html.includes("const liquid = data.liquid, deps = data.deps;") && html.includes('const hasFlow = Array.isArray(liquid) && Array.isArray(deps);') && html.includes('总资产 ${fmt(asset)} / 总入金 ${fmt(dep)}'), '图表按账本口径算累计盈亏，提示框列总资产 / 总入金');
  ok(html.includes('buildSeries(ana.trades, klines, ana.dayFlow)'), '导入账本时把每日资金流交给 buildSeries');
}

// ---- 17. v1.1.22 详情逐指标独立小卡片 + 千金表·差值 + 24 档常显 ----
console.log('\n[17] v1.1.22 详情独立小卡片 / 千金表·差值 / 24 档常显');
ok(html.includes('<span class="ana-tile-k">距回本价</span>') && html.includes('<span class="ana-tile-v" id="anaDRel" data-sign="na">—</span>'), '结论行：现价 与 距回本价 两张独立卡片');
ok(html.includes('<div class="ana-tiles cols-2" aria-label="现价与千金表差值">') && html.includes('<div class="ana-tiles cols-4" aria-label="估值指标">'), '两卡均分整列（cols-2）+ 估值四卡均分整列（cols-4）');
ok(['anaDPb','anaDPeS','anaDPeD','anaDPeT'].every(function (id) { return new RegExp('<div class="ana-tile"><span class="ana-tile-k">[^<]+</span><span class="ana-tile-v" id="' + id + '">').test(html); }), '市净率 / 静态 PE / 动态 PE / TTM PE 各一张小卡片');
ok(html.includes('<div class="ana-tiles ana-vg" id="anaDValAll" aria-label="价值千金表">') && html.includes('<div class="ana-tile t-zero"><span class="ana-tile-k">0%增速回本价格</span><span class="ana-tile-v" id="anaDZero">—</span></div>') && html.includes('<span class="ana-tile-k">分级</span>') && html.includes('id="anaDGrade"') && html.includes('id="anaDGradeDash"'), '0%增速回本价格与分级各一张卡片（并入千金表网格，分级为胶囊、无数据时显示 —）');
ok(html.includes('<div class="ana-tile t-yield v-derived"><span class="ana-tile-k">当前股息率</span><span class="ana-tile-v" id="anaDYield">—</span></div>') && html.includes('<div class="ana-tile t-dps v-derived"><span class="ana-tile-k" id="anaDDpsLabel">25年每股分红</span><span class="ana-tile-v" id="anaDDps">—</span></div>') && html.includes('<div class="ana-tile t-growth v-derived"><span class="ana-tile-k">十年回本所需增速</span><span class="ana-tile-v" id="anaDGrowth">—</span></div>') && html.includes('<div class="ana-tile t-five v-derived"><span class="ana-tile-k">5%增速回本价格</span><span class="ana-tile-v" id="anaDFive">—</span></div>'), '千金表六卡同网格：当前股息率 / 25年每股分红 / 十年回本所需增速 / 0%增速回本价格 / 5%增速回本价格 / 分级');
ok(html.includes('<span class="ana-tile-k">2.5% 目标</span><span class="ana-tile-v" id="anaDSv25">—</span>') && html.includes('<div class="ana-tiles cols-3">'), '存股三卡等宽均分（cols-3）');
ok(/\.ana-tiles\.cols-2\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/.test(html) && /\.ana-tiles\.cols-3\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}/.test(html) && /\.ana-tiles\.cols-4\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}/.test(html), '卡片行等宽均分：2 / 3 / 4 列');
ok(/\.ana-tile\{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;margin:0;padding:11px 6px 12px;border-radius:var\(--ink-r-lg\);background:var\(--ink-surface\);text-align:center\}/.test(html) && /\.ana-tile-k\{display:block;max-width:100%;/.test(html), '单张指标卡：surface 底 14px 圆角，标签与数值居中');
ok(/\.ana-tile--lg \.ana-tile-v\{font-size:var\(--ink-fs-display-xl\);line-height:var\(--ink-lh-display-xl\)\}/.test(html) && /\.ana-tile-v\{display:block;font-family:var\(--ink-font-metric\);font-size:var\(--ink-fs-metric\);line-height:var\(--ink-lh-metric\);font-weight:600/.test(html) && !html.includes('ana-tile--md') && !/\.ana-tiles\.cols-4 \.ana-tile-v\{/.test(html) && !/\.ana-tiles\.cols-3 \.ana-tile-v\{/.test(html), '字号统一：现价/差值 display-xl 34 / 600，其余指标一律 metric 20 / 600');
ok(html.includes("rel.dataset.sign = v.rel > 0 ? 'pos' : (v.rel < 0 ? 'neg' : 'zero');") && /\.ana-tile-v\[data-sign="pos"\]\{color:var\(--ink-danger-ink\)\}/.test(html) && /\.ana-tile-v\[data-sign="neg"\]\{color:var\(--ink-success-ink\)\}/.test(html), '千金表·差值按正红负绿着色');
ok(html.includes("grade.hidden = false;\n      dash.hidden = true;") && html.includes("grade.hidden = true; dash.hidden = false;"), '分级胶囊与「—」占位互斥切换');
ok(html.includes("note.textContent = '近年无现金分红，无法测算价值千金表、存股估值与股息率对应表';") && html.includes("Array.prototype.forEach.call(derived, function (t) { t.hidden = true; });\n      valAll.classList.add('no-div');"), '无分红：隐藏 4 张派生卡（回两列），提示合并为一行');
ok(!html.includes('anaFoldBtn') && !html.includes('anaFoldSum') && !html.includes('展开 24 档') && !html.includes('ana-fold'), '24 档移除折叠功能（无折叠开关 / 文案残留）');
ok(/\.ana-card\{margin-top:8px;padding:14px 12px 13px;border-radius:var\(--ink-r-lg\);background:var\(--ink-surface\)\}/.test(html) && html.includes('<h3 class="ana-card-t">股息率 → 股价 对应表</h3>') && html.includes('<p class="ana-card-c" id="anaTiersCap">'), '24 档为一张常显卡片（标题 + 摘要 + 网格）');
ok(html.includes("cap.textContent = ons.length\n        ? '每 0.5% 一档 · 已达 ' + ons[0].toFixed(1) + '% ~ ' + ons[ons.length - 1].toFixed(1) + '% 共 ' + ons.length + ' 档'") && html.includes("'每 0.5% 一档（1.0% ~ 12.5%）· 现价已达成的档位高亮'"), '摘要动态显示已达档位区间与档数');
ok(/\.ana-tier\{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;padding:6px 2px 7px;border-radius:var\(--ink-r-xs\);background:transparent;text-align:center\}/.test(html), '档位居中，未达档位无底色（已达档位 primary 软底高亮）');
ok(/\.ana-d-foot\{position:sticky;bottom:0;z-index:2;/.test(html) && html.includes("margin:12px -16px 0;padding:10px 16px calc(12px + var(--sab, 0px))"), '底部操作条吸底（更新时间 + 刷新）');


// ---- 18. v1.1.23 详情标题靠左 + 千金表两行三列 + 字号统一 + 25年每股分红 ----
console.log('\n[18] v1.1.23 标题靠左 / 千金表两行三列 / 字号统一 / 25年每股分红');
ok(/\.ana-grp\{margin:16px 2px 0;text-align:left\}/.test(html) && /\.ana-grp-t\{margin:0;text-align:left;/.test(html) && /\.ana-grp-c\{margin:2px 0 0;text-align:left;/.test(html) && /\.ana-note\{margin:10px 2px 0;text-align:left;/.test(html) && /\.ana-card-t\{margin:0;text-align:left;/.test(html) && /\.ana-card-c\{margin:2px 0 0;text-align:left;/.test(html), '详情全部分组标题 / 副行 / 提示 / 24 档卡标题靠左');
ok(/\.ana-vg\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}/.test(html) && /\.ana-vg \.ana-tile\{padding:11px 3px 12px\}/.test(html) && /\.ana-vg\.no-div\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/.test(html), '千金表六卡两行三列（等宽 3 列），无分红回两列');
ok(html.indexOf('id="anaDYield"') < html.indexOf('id="anaDDpsLabel"') && html.indexOf('id="anaDDpsLabel"') < html.indexOf('id="anaDGrowth"') && html.indexOf('id="anaDGrowth"') < html.indexOf('id="anaDZero"') && html.indexOf('id="anaDZero"') < html.indexOf('id="anaDFive"') && html.indexOf('id="anaDFive"') < html.indexOf('id="anaDGrade"'), '两行三列顺序：股息率｜25年每股分红｜增速 → 无增长买入价｜5% 增速回本价｜分级');
ok(html.includes("A('anaDDpsLabel').textContent = String(dv.y).slice(-2) + '年每股分红';") && !html.includes('anaDDpsYear'), '标签按年度动态取名（25年每股分红）');
ok(/\.ana-grade\{[^}]*font-size:var\(--ink-fs-caption\);line-height:var\(--ink-lh-caption\);font-weight:600/.test(html) && /\.ana-tier-y\{[^}]*font-size:var\(--ink-fs-caption\);line-height:var\(--ink-lh-caption\);font-weight:400/.test(html) && /\.ana-tier-p\{font-family:var\(--ink-font-metric\);font-size:var\(--ink-fs-body\);line-height:var\(--ink-lh-body\);font-weight:600/.test(html) && /\.ana-tile-dash\{font-family:var\(--ink-font-metric\);font-size:var\(--ink-fs-metric\);line-height:var\(--ink-lh-metric\);font-weight:600/.test(html), '分级胶囊 / 24 档标签 caption 12 / 600，股价 body 14 / 600，占位符 metric 20 / 600');
ok(/@media \(max-width:360px\)\{[\s\S]{0,400}\.ana-tile-k\{font-size:var\(--ink-fs-micro\);line-height:var\(--ink-lh-micro\);letter-spacing:0\}/.test(html) && /@media \(max-width:360px\)\{[\s\S]{0,400}\.ana-vg\{gap:5px\}/.test(html) && /@media \(max-width:360px\)\{[\s\S]{0,400}\.ana-vg \.ana-tile\{padding:10px 1px 11px\}/.test(html), '≤360px：标签统一 10.5px、千金表三列间距 5px / 左右 1px');
ok(html.includes("var valAll = A('anaDValAll'), derived = valAll.querySelectorAll('.v-derived');") && html.includes("Array.prototype.forEach.call(derived, function (t) { t.hidden = false; });\n      valAll.classList.remove('no-div');"), '有分红：显示 4 张派生卡并移除 no-div');


// ---- 19. v1.1.24 求值页（股息定投中枢）：四格 Dock + 两行卡片 + 求值弹窗 + 选档弹窗 + 解锁规则 ----
console.log('\n[19] v1.1.24 股息定投中枢（求值页 / 选档弹窗 / 解锁规则）');
ok(html.includes('id="tabValuation"') && /<section id="tabValuation" role="tabpanel" aria-labelledby="dkVal" hidden>/.test(html), '求值页 section 存在且默认隐藏');
ok(html.includes('id="valRows"') && html.includes('id="valEmpty"') && !html.includes('id="valSource"') && !html.includes('id="valAddBtn"'), '求值页含列表 / 空态（v1.1.29 移除来源说明），不放添加自选按钮（沿用分析页自选）');
ok(!html.includes('初始成本 · 定投次数 · 预估成本 · 分析同源 · 点击调整') && !html.includes('自选与分红取自「分析」页 · 24 档数据同源') && !html.includes('.val-source'), '股息页说明行已移除（首卡与组合页同距）');
ok(html.includes('id="valMask"') && html.includes('id="valSheet"') && html.includes('id="valTiers"') && html.includes('id="valSave"') && html.includes('定投区间 · 读取分析页 24 档'), '求值弹窗（区间选择 + 定投档位 + 保存）存在');
ok(html.includes('id="valPickMask"') && html.includes('id="valPickSheet"') && html.includes('id="valPickList"') && html.includes('24 档 · 1.0%~12.5% · 每 0.5% 一档'), '选档弹窗（24 档滚动列表）存在');
ok(html.includes('起始档买入价即初始成本 · 现价到达档位价（最多高出 1%）才解锁填写'), '解锁说明文案（现价到达档位价，最多高出 1%）');
ok(html.includes("A('brand').textContent = page === 'review' ? '买卖复盘'") && html.includes(": (page === 'analysis' ? '数据分析' : (page === 'valuation' ? '股息定投' : (page === 'settings' ? '设置' : st.brandCombo)));"), '顶栏标题按页切换：买卖复盘 / 数据分析 / 股息定投 / 设置 / 价值投资');
ok(/body\.page-valuation \.topbar \.top-right,\nbody\.page-valuation \.topbar \.nav-refresh\{display:none !important\}/.test(html) && html.includes('body.page-valuation .brand{font-family:var(--ink-font-interface);color:var(--ink-text-primary)}'), '求值页隐藏顶栏按键，标题走界面字体');
ok(html.includes('--ink-dock-cell-w: min(var(--ink-dock-cell-max), calc((100vw - 32px) / var(--ink-dock-count)))') && html.includes('left:calc(var(--ink-dock-inset) + var(--dock-idx) * var(--dock-cell) + 4px)') && html.includes("else if (b.id === 'dkReview') dockTap('review');"), '五格 Dock：格宽按 5 格分（--dock-cell），滑块纯 CSS 定位，点复盘 / 股息格切页');
ok(/<button class="ink-dock-item" id="dkVal"[^>]*aria-controls="tabValuation"/.test(html) && /<section id="tabValuation"[^>]*aria-labelledby="dkVal"/.test(html), '求值格与求值页无障碍关联（aria-controls / aria-labelledby）');
ok(/body\.val-sheet \.ink-dock\{opacity:0;pointer-events:none\}/.test(html) && html.includes("document.body.classList.add('val-sheet')"), '打开求值弹窗隐藏 Dock');
ok(html.includes('.val-row{display:flex;flex-direction:column;align-items:stretch;row-gap:7px;') && html.includes('.val-row-kvs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:0}') && html.includes("var kvs = document.createElement('span'); kvs.className = 'val-row-kvs';") && html.includes("kvs.appendChild(valKv('预估成本', 'val-kv-est', 'val-row-num val-est-num', estTxt));") && html.includes("kvs.appendChild(valKv('定投次数', 'val-kv-count', 'val-count-num', countTxt));") && html.includes("btn.appendChild(kvs);"), '求值卡片：股票名单开一行靠左，下方 2×2 胶囊（初始成本+距解锁价 / 预估成本+定投次数）每行两键均分整宽');
ok(html.includes("var VAL_KEY = 'pnl_valcfg_v1', VAL_MIN = 2, VAL_MAX = 25;") && /function loadValCfg\(\)/.test(html) && /function saveValCfg\(\)/.test(html) && html.includes('valCfg: loadValCfg(),'), '定投配置持久化键 pnl_valcfg_v1（档位 k=2→1.0% … k=25→12.5%）');
ok(/function valTierTheo\(dps, k\) \{ return dps \/ \(\(k \/ 2\) \/ 100\); \}/.test(html), '档位价 = 每股分红 ÷ 目标股息率（与分析页 24 档同源）');
ok(html.includes("if (price <= theo + 1e-9) return { on: true, kind: 'hit', txt: '已到档位价' };") && html.includes("if (price <= theo * 1.01 + 1e-9) return { on: true, kind: 'near', txt: '1% 内可解锁' };") && html.includes("var pct = Number(((price / theo - 1) * 100).toFixed(6));") && html.includes("return { on: false, kind: 'far', txt: '现价高 ' + pct.toFixed(1) + '%' };"), '解锁规则：现价 ≤ 档位价（已到）或 ≤ 档位价×1.01（1% 内可解锁），否则未解锁（超出量按十进制一位小数）');
ok(html.includes("if (t.on) {") && /inp\.className = 'val-input';/.test(html) && /lk\.className = 'val-locked';/.test(html) && html.includes("if (!t.on) li.dataset.locked = '1';"), '未解锁行不生成输入框，只渲染只读 .val-locked（data-locked=1）');
ok(/\.val-locked\{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;width:100%;height:36px;border:1px dashed var\(--ink-border\);/.test(html) && /\.val-locked-s\{display:block;font-size:var\(--ink-fs-micro\)/.test(html), '未解锁框：36px 高虚线只读框 +「未解锁」+ 现价高出量第二行');
ok(/\.val-locked\{height:34px\}/.test(html) && /\.val-tr\{grid-template-columns:78px minmax\(0,1fr\) 88px;column-gap:6px\}/.test(html), '≤360px 未解锁框 34px、三列收窄');
ok(html.includes("var msg = '近年无现金分红，无法测算定投求值与股息率';") && html.includes("if (!(r.price > 0)) msg = '行情数据加载中，请稍后刷新';") && html.includes("else if (!r.dv) msg = '分红数据加载中，请稍后刷新';"), '无分红 / 行情加载中 / 分红加载中三态提示');
ok(/\.vpk-sheet\{display:flex;flex-direction:column;width:100%;max-width:520px;max-height:min\(72vh,600px\);overflow:hidden;padding:8px 0 0\}/.test(html) && /#valPickMask\{z-index:var\(--ink-z-overlay\);background:rgba\(9,9,11,\.36\)\}/.test(html), '选档弹窗叠在求值弹窗之上（z-index 80、最大高 min(72vh,600px)、居中 520px）');
ok(/\.vpk-list\{flex:1;min-height:0;margin:0;padding:0 8px[^}]*overflow-y:auto/.test(html) && html.includes('for (var k = VAL_MIN; k <= VAL_MAX; k++) {'), '选档列表 24 档纵向滚动（1.0%~12.5%）');
ok(html.includes("var tagTxt = (k === cfg.s && k === cfg.e) ? '起止' : (k === cfg.s ? '起始' : (k === cfg.e ? '结束' : ''));") && html.includes("var sel = valPickWhich === 'start' ? k === cfg.s : k === cfg.e;"), '选档行标出起始 / 结束 / 起止，按起始或结束高亮当前值');
ok(/\.vpk-st\[data-kind="near"\]\{color:var\(--ink-primary-ink\);font-weight:600\}/.test(html) && /\.vpk-row\[aria-selected="true"\]\{background:var\(--ink-primary-soft\);box-shadow:inset 0 0 0 1\.5px var\(--ink-primary\)\}/.test(html), '选档状态着色（1% 内可解锁主色加粗 w600），选中行主色软底 + 内描边');
ok(html.includes("list.scrollTop += Math.round((sr.top + sr.height / 2) - (lr.top + lr.height / 2));") && html.includes("A('valPickT').textContent = which === 'start' ? '选择起始股息率' : '选择结束股息率';"), '选档弹窗标题随起始/结束切换，打开时把当前档滚到中间');
ok(html.includes("if (valPickWhich === 'start') { cfg.s = k; if (cfg.e < k) cfg.e = k; }") && html.includes("else { cfg.e = k; if (cfg.s > k) cfg.s = k; }") && html.includes("closeValPicker();\n    renderValSheet();"), '点选档位写回区间并夹紧（结束 < 起始时互为下限），关闭选档并刷新求值弹窗');
ok(/\.val-foot\{position:sticky;bottom:0;z-index:3;display:flex;align-items:center;justify-content:space-between;/.test(html) && html.includes('id="valEstBig"') && html.includes('id="valSave"'), '吸底条：预估成本（24px 主色）+ 保存');
ok(html.includes("var s = Math.floor(r.dps / r.price * 200 * 1.01 + 1e-9);") && html.includes("return { s: s, e: Math.min(VAL_MAX, s + 3), over: {} };"), '默认区间：起始 = 现价可解锁的最大档，结束 = 起始 + 3 档（4 档，12.5% 封顶）');
ok(html.includes("var hasInit = !!(startOn && cfg.over[cfg.s] != null);") && html.includes("var init = hasInit ? cfg.over[cfg.s] : null;") && html.includes("yld: hasInit ? (r.dps / init * 100) : null,") && html.includes("est: sum / prices.length, count: prices.length, corrected: corrected,"), '口径：初始成本 = 手动填写的起始档买入价（未填写 null，股息率 null），股息率 = 每股分红 ÷ 初始成本，预估成本 = 各档买入价均值');
ok(html.includes("if (valTierState(r.price, r.dps, kk).on && cfg.over[kk] != null &&\n          Math.abs(cfg.over[kk] - valTierTheo(r.dps, kk)) > 0.005) corrected++;"), '已校正档数只统计已解锁档（未解锁按档位价计）');
ok(html.includes("'起始档 ' + valFmtY(c.ks[0]) + ' 买入价无效'") && html.includes("' · 未填写'") && html.includes("' · 手动输入'") && html.includes("A('valFootSub').textContent = bad ? '请填写有效的实际买入价' : (c.count + ' 次均值' + (c.corrected ? ' · 已校正 ' + c.corrected + ' 档' : ''));"), '未填写/非法输入提示（起始档买入价无效 · 未填写 / 请填写初始成本 / 请填写有效的实际买入价）');
ok(html.includes("inp.value = fmt2(valTierPrice(code, k));") && html.includes("inp.removeAttribute('data-invalid');") && html.includes("inp.value = fmt2(round2(v));") && html.includes("cfg.over[k] = round2(v);") && html.includes("function round2(v) {\n    var n = Number(v), r = Math.round(Number(n + 'e2')) / 100;"), '失焦恢复：非法值还原为当前买入价，合法值十进制四舍五入到两位小数（35.555 → 35.56）');
ok(html.includes("if (input[i].value.trim()") === false && html.includes("if (!valTierState(r.price, r.dps, kk2).on) delete cfg.over[kk];") || html.includes("!valTierState(r.price, r.dps, kk2).on) delete cfg.over[kk];"), '保存前清理未解锁档的校正值');
ok(html.includes("saveValCfg();") && html.includes("toast('已保存 · ' + name + ' 预估成本 ' + fmt2(c.est));"), '保存落 localStorage 并轻提示「已保存 · 名称 预估成本 x」');
ok(html.includes("'股息 · 更新 ' + hmText(st.lastAt) : '股息 · 待刷新'") && html.includes("if ((st.on || st.valOn) && !document.hidden && st.list.length) refreshList(false);") && html.includes("if (document.hidden || !(st.on || st.valOn)) return;"), '求值页自动刷新与时间标签（求值 · 更新 HH:MM）');
ok(html.includes("st.returnPage = (st.page === 'analysis' || st.page === 'valuation' || st.page === 'review') ? st.page : 'combo';") && html.includes("applyPage(st.returnPage === 'analysis' || st.returnPage === 'valuation' || st.returnPage === 'review' ? st.returnPage : 'combo');"), '设置页返回回到进入前的分析 / 求值 / 复盘页');
ok(html.includes("valCfg: window.pnlAna ? pnlAna.getValCfg() : {},") && html.includes("if (d.valCfg && window.pnlAna) pnlAna.setValCfg(d.valCfg);") && html.includes('getValCfg: function () { return JSON.parse(JSON.stringify(st.valCfg || {})); },'), '导出 / 导入包含定投配置 valCfg');
ok(html.includes("toValuation: toValuation,") && html.includes("A('valPickMask').classList.contains('show')) closeValPicker();") && html.includes("else if (A('valMask').classList.contains('show')) closeValSheet();"), 'pnlAna.toValuation 对外可切页；Esc 先关选档再关求值弹窗');
ok(html.includes("A('valRows').addEventListener('click', function (e) {") && html.includes("if (b && b.dataset.code) openValSheet(b.dataset.code);"), '点求值列表卡片打开求值弹窗');
ok(/\.vpk-y\{font-family:var\(--ink-font-metric\);font-size:var\(--ink-fs-num\);line-height:var\(--ink-lh-num\);font-weight:600/.test(html) && /\.vpk-mv\{font-family:var\(--ink-font-metric\);font-size:var\(--ink-fs-num\);line-height:var\(--ink-lh-num\);font-weight:600/.test(html) && /@media \(max-width:360px\)\{\n  \.vpk-row\{column-gap:6px;padding:6px 8px\}\n\}/.test(html) && !html.includes('.vpk-y{font-size:15px;line-height:21px}'), '选档行字号：股息率与档位价统一 num 16 / 600 / 1.25，≤360px 仅收窄间距');
ok(/\.ana-tile-sub\{display:block;max-width:100%;margin-top:1px;font-family:var\(--ink-font-interface\);font-size:var\(--ink-fs-micro\);line-height:var\(--ink-lh-micro\);/.test(html) && html.includes('#valSheet .ana-tile--lg .ana-tile-v{font-size:var(--ink-fs-display-l);line-height:var(--ink-lh-display-l)}') && !html.includes('#valSheet .ana-tile--lg .ana-tile-v{font-size:24px'), '求值弹窗大字卡：数值 display-l 26px（窄屏不再单独降档），仅作用于弹窗内（不影响分析页 32px）');
ok(!html.includes('val-toast') && !html.includes('id="valToast"'), '求值页复用全局 toast（不再单独建 valToast）');

// 纯函数口径（vm 抽取）
const vtM = html.match(/  function valTierTheo\(dps, k\) \{[^\n]*\n/);
const vsM = html.match(/  function valTierState\(price, dps, k\) \{[\s\S]*?\n  \}\n/);
const vdM = html.match(/  function defaultValCfg\(r\) \{[\s\S]*?\n  \}\n/);
const vc = { VAL_MIN: 2, VAL_MAX: 25 };
vm.createContext(vc);
vm.runInContext(vtM[0] + '\n' + vsM[0] + '\n' + vdM[0] + '\nglobalThis._v = { valTierTheo, valTierState, defaultValCfg };', vc);
const { valTierTheo, valTierState, defaultValCfg } = vc._v;
ok(Math.abs(valTierTheo(1.00, 5) - 40) < 1e-9 && Math.abs(valTierTheo(0.60, 10) - 12) < 1e-9, '档位价 = 每股分红 ÷ 目标股息率（2.5%→40.00，5.0%→12.00）');
ok(valTierState(30.66, 1.00, 6).on && valTierState(30.66, 1.00, 6).kind === 'hit' && !valTierState(30.66, 1.00, 7).on, '现价到达档位价才解锁（30.66 ≤ 33.33 已到；3.5% 档 28.57 未解锁）');
ok(valTierState(12.06, 0.60, 10).on && valTierState(12.06, 0.60, 10).kind === 'near' && valTierState(12.06, 0.60, 10).txt === '1% 内可解锁', '现价高出档位价 0.5%（≤1%）解锁（平安 5.0%：档位价 12.00、现价 12.06）');
ok(!valTierState(12.06, 0.60, 11).on && valTierState(12.06, 0.60, 11).txt === '现价高 10.6%', '高出 1% 以上未解锁并给出「现价高 x%」（5.5% 档位价 10.91 → 10.6%）');
ok(valTierState(12.10, 0.60, 15).txt === '现价高 51.3%' && valTierState(12.10, 0.60, 21).txt === '现价高 111.8%', '「现价高 x%」十进制半入：51.25% → 51.3%、111.75% → 111.8%（不被二进制误差舍掉）');
ok(defaultValCfg({ price: 30.66, dps: 1.00 }).s === 6 && defaultValCfg({ price: 30.66, dps: 1.00 }).e === 9, '默认区间：长江电力 3.0%~4.5%（4 档）');
ok(defaultValCfg({ price: 12.06, dps: 0.60 }).s === 10 && defaultValCfg({ price: 12.06, dps: 0.60 }).e === 13, '默认区间：平安银行 5.0%~6.5%（1% 容差内 5.0% 起始）');
ok(defaultValCfg({ price: 1529.55, dps: 52 }).s === 6 && defaultValCfg({ price: 1529.55, dps: 52 }).e === 9, '默认区间：贵州茅台 3.0%~4.5%');
ok(defaultValCfg({ price: 2, dps: 1 }).s === 25 && defaultValCfg({ price: 2, dps: 1 }).e === 25, '区间封顶：现价对应股息率 >12.5% 时起止都收到 12.5%（单档）');


// ---- 20. v1.1.25 组合收益口径（逆回购利息自动读账本） ----
console.log('\n[20] v1.1.25 组合收益口径（逆回购自动 + 理财/货币手填）');
ok(html.includes('function repoAuto() {') && html.includes("const has = e.repoInt != null || e.repoAccrued != null;"), 'repoAuto()：从 state.extra 取已到账 / 未到账逆回购利息');
ok(html.includes("$('inRepo').textContent = fmt(r.sum);") && html.includes("'已到账 ' + fmt(r.int) + ' · 未到账 ' + fmt(r.accrued)"), '逆回购利息改为只读文本（已到账 + 未到账），无手填输入框');
ok(html.includes('<span class="cash-src">自动读取</span>') && !html.includes('<input type="number" step="0.01" id="inRepo">'), '弹层：逆回购行只读展示「自动读取」+ 虚线块，移除 #inRepo 输入');
ok(html.includes('>货币收益（元）<') && html.includes('>理财收益（元）<') && html.includes('id="inCash">') && html.includes('id="inWealth">'), '理财收益保留手填、货币基金利息改名「货币收益」手填');
ok(html.includes("const t = repoAuto().sum + (+$('inWealth').value || 0) + (+$('inCash').value || 0);") && html.includes("['inWealth', 'inCash'].forEach(id => $(id).addEventListener('input', updateCashTotal));"), '合计 = 自动逆回购 + 理财 + 货币收益，仅两个手填输入触发重算');
ok(html.includes('function repoTermDays(code, name) {') && html.includes("'204001': 1") && html.includes("'131806': 182") && html.includes('(?:GC|R-?)\\s*0*(\\d+)'), '逆回购期限：名称 GC/R-00x 解析，常见代码表兜底');
ok(html.includes('const repoLots = new Map();') && html.includes('repoFee += r.fee > 0 ? r.fee : Math.max(0, -r.delta - amt);') && html.includes('repoInt = +(repoInt - repoFee).toFixed(2);'), '已到账净利息 = 购回毛利息 − 出借手续费');
ok(html.includes('repoAccrued += lot.amt * lot.rate / 100 * lot.days / 365;') && html.includes('repoInt: repoInt, repoAccrued: repoAccrued,'), '未到账 = 未配对出借本金 × 年化 ÷ 100 × 期限 ÷ 365，并随 analyzeFlow 返回');
ok(html.includes('repoInt: ana.repoInt, repoAccrued: ana.repoAccrued,') && html.includes("const repo = repoInt + repoAccrued;") && html.includes('const ta = !hasBase ? s.mv : (simple ? deposits + pnl : deposits + pnl + cashSum + rz);'), 'showData 透传并计入总资产：入金 + 持有盈亏 + 逆回购利息（到账+未到账）+ 理财/货币 + 清仓盈亏');

// ---- 21. v1.1.26 / v1.1.27 个股盈亏条 + 走势高低点 + 持有回撤 ----
console.log('\n[21] v1.1.26 / v1.1.27 盈亏条 · 高低点 · 持有回撤');
ok(html.includes('<div class="c-title">今日盈亏</div>') && html.includes('<span class="wf-sum" id="wfDayBadge">—</span>') && html.includes('<div class="c-title">持有盈亏</div>'), '盈亏卡改名「今日盈亏 / 持有盈亏」，合计挂在 #wfDayBadge / #wfPnlBadge');
ok(html.includes('function renderWaterfall(id, badgeId, items, label, subId) {') && html.includes("el.innerHTML = list.map(it => {") && html.includes('return `<div class="wf-item" data-v="${v.toFixed(2)}" title="${wfEsc(it.name)} · ${label}盈亏 ${signed(v)} 元">`'), '盈亏列表逐只输出 .wf-item（data-v 精确值 + title 全称）');
const wfFns = html.slice(html.indexOf('const wfEsc = s =>'), html.indexOf('function renderWaterfall('));
const wfv = {}; vm.createContext(wfv);
vm.runInContext('const wfEsc = s => String(s == null ? \'\' : s).replace(/[&<>"\']/g, c => ({ \'&\': \'&amp;\', \'<\': \'&lt;\', \'>\': \'&gt;\', \'"\': \'&quot;\', "\'": \'&#39;\' }[c]));\n'
  + 'function wfShortNum(v) { const a = Math.abs(+v || 0); if (a >= 10000) return (Math.round(a / 1000) / 10).toFixed(1) + \'万\'; return String(Math.round(a)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \',\'); }\n'
  + 'function wfTagNum(v) { const n = +v || 0; return (n > 0 ? \'+\' : n < 0 ? \'-\' : \'\') + wfShortNum(n); }\n'
  + 'globalThis._w = { wfShortNum, wfTagNum };', wfv);
ok(wfv._w.wfTagNum(18500) === '+1.9万' && wfv._w.wfTagNum(-20000) === '-2.0万' && wfv._w.wfTagNum(9999) === '+9,999' && wfv._w.wfTagNum(10000) === '+1.0万' && wfv._w.wfTagNum(0) === '0', '金额格式：18,500→+1.9万、-20,000→-2.0万、9,999→+9,999、10,000→+1.0万、0→0');
ok(wfFns.includes("const wfEsc = s => String(s == null ? '' : s)") && wfFns.includes('&amp;') && wfFns.includes('&lt;') && wfFns.includes('&quot;'), 'wfEsc 转义 HTML 特殊字符（防 XSS）');
ok(html.includes('<div class="ms-item"><div class="ms-label">持有回撤</div><div class="ms-val" id="maxDD">—</div></div>') && !html.includes('最大回撤'), '指标卡「最大回撤」改名「持有回撤」');
ok(!html.includes('function maxDrawdown(') && html.includes('function holdDrawdown(data) {') && html.includes('function pnlSeries(data) {'), '移除 maxDrawdown（净值跌幅%），新增 holdDrawdown / pnlSeries');
ok(html.includes('dEl.innerHTML = `<span class="${hd.diff > 0 ? \'green\' : \'\'}">${hd.diff > 0 ? \'-\' : \'\'}${fmtKpi(hd.diff)}</span>`;') && html.includes('dEl.title = `较高点盈利 ${fmt(hd.peak)} 元（${hd.peakDate}）回落 ${fmt(hd.diff)} 元；当前累计盈亏 ${signed(hd.cur)} 元（${hd.curDate}）`;'), '持有回撤显示金额差值（-x.xx 绿色，显示层千分位），title 带最高点/当前盈亏明细');
ok(!html.includes('markPoint') && html.includes("name: '__ext', type: 'custom'") && html.includes('renderItem: (params, api) => {'), '走势图极值改用 custom 系列 __ext（移除 markPoint 胶囊）');
ok(html.includes('const showExt = pnl.length && kType === \'k\' && kWin === 0;') && html.includes('const extMarks = [];') && html.includes("extMarks.push({ name: '最高', date: dates[hiI], v: pnl[hiI][3], color: P.up, dir: 'left' });") && html.includes("extMarks.push({ name: '最低', date: dates[loI], v: pnl[loI][2], color: P.down, dir: 'right' });") && html.includes('function extTextWidth(label, fontSize, fontWeight) {'), '最高/最低标注仅在「全部」+ K线走势且已加载数据时生成，取盘中最高/最低与 palette 配色；extTextWidth 支持字号/字重实测宽');
ok(html.includes("const gap = 5, pad = 5, total = gap + tw + pad;") && html.includes("lineDash: [3, 2]") && html.includes("textVerticalAlign: 'bottom'"), '虚线从圆点延伸到数值文本末端下方（gap/pad 5px），文字底部贴线悬浮在虚线上方');

const pnlFn = (() => { const i = html.indexOf('function pnlSeries(data) {'); const j = html.indexOf('\n}', i); return html.slice(i, j + 2); })();
const hdFn = (() => { const i = html.indexOf('function holdDrawdown(data) {'); const j = html.indexOf('\n}', i); return html.slice(i, j + 2); })();
const hdv = {}; vm.createContext(hdv);
vm.runInContext(pnlFn + '\n' + hdFn + '\nglobalThis._h = { pnlSeries, holdDrawdown };', hdv);
const H = hdv._h;
ok(JSON.stringify(H.pnlSeries({ ohlc: [[10, 12, 8, 14]], liquid: [100], deps: [50] })) === JSON.stringify([[60, 62, 58, 64]]), 'pnlSeries：有资金流时 = OHLC + (现金余额 − 总入金)');
ok(JSON.stringify(H.pnlSeries({ ohlc: [[12, 10, 8, 14]], cost: [4] })) === JSON.stringify([[8, 6, 4, 10]]), 'pnlSeries：无资金流（手动策略页）时 = OHLC − 成本');
const h1 = H.holdDrawdown({ dates: ['d1', 'd2', 'd3', 'd4'], ohlc: [[10, 12, 8, 14], [11, 13, 9, 15], [12, 9, 7, 13], [13, 11, 10, 12]], liquid: [100, 100, 100, 100], deps: [50, 50, 50, 50] });
ok(h1 && h1.peak === 65 && h1.peakDate === 'd2' && h1.cur === 61 && h1.curDate === 'd4' && h1.diff === 4 && h1.low === 57 && h1.lowDate === 'd3', 'holdDrawdown（有资金流）：最高 65@d2 − 当前 61@d4 = 4，最低 57@d3');
const h2 = H.holdDrawdown({ dates: ['d1', 'd2'], ohlc: [[100, 110, 90, 120], [100, 105, 95, 108]], cost: [50, 50] });
ok(h2 && h2.peak === 70 && h2.cur === 55 && h2.diff === 15 && h2.low === 40, 'holdDrawdown（手动页）：最高 70 − 当前 55 = 15');
const h3 = H.holdDrawdown({ dates: ['d1', 'd2'], ohlc: [[1, 1, 1, 1], [1, 5, 1, 5]] });
ok(h3 && h3.diff === 0 && h3.peak === 5 && h3.cur === 5, 'holdDrawdown：末根创新高时回撤为 0');
ok(H.holdDrawdown({ dates: [], ohlc: [] }) === null && H.holdDrawdown(null) === null, 'holdDrawdown：空数据返回 null（指标显示 —）');


// ---- 22. v1.1.28 组合页布局 / 右轴刻度 / 调仓机会与最近调仓 ----
console.log('\n[22] v1.1.28 组合页 · 右轴刻度 · 调仓机会 / 最近调仓');
ok(/<div class="top-right">[\s\S]{0,300}id="navUpd"[\s\S]{0,120}id="btnStrategy"[\s\S]{0,120}id="btnRefresh"[\s\S]{0,80}<\/div>/.test(html),
   '顶栏三键：更新明细 → 策略 → 刷新');
ok(!html.includes('.top-right #navUpd { width: calc(var(--navbtn-w, 56px) + 14px) !important; padding: 0 5px !important; }')
   && !html.includes('@media (max-width: 340px) { .brand'),
   '更新明细不再固定加宽 14px（中档按键内容宽度 + 8px 16px 内距）');
ok(!html.includes('function setNav(') && !html.includes('function fixNavDecimals(') && !html.includes("getElementById('navValue')")
   && !html.includes('id="navBox"') && !html.includes('id="navValue"') && !html.includes('>单位净值<'),
   '单位净值：DOM / setNav / fixNavDecimals / navValue 引用全部移除');
const iDay = html.indexOf('id="wfDayCard"'), iChart = html.indexOf('id="kchart"'),
      iPnl = html.indexOf('id="wfPnlCard"'), iOpp = html.indexOf('id="rbOppCard"'),
      iMiss = html.indexOf('id="rbMissCard"'), iRec = html.indexOf('id="rbRecentCard"'), iInd = html.indexOf('id="indCard"');
ok(iChart > 0 && iChart < iDay && iDay < iPnl && iPnl < iInd && iRec < iOpp && iOpp < iMiss,
   '组合页顺序：持仓走势 → 今日盈亏 → 持有盈亏 → 行业分析；复盘页三卡：最近调仓 → 回调榜单 → 踏空榜单',
   [iChart, iDay, iPnl, iInd, iRec, iOpp, iMiss]);
ok(html.includes("renderWaterfall('wfDay', 'wfDayBadge', dayItems, '今日', 'wfDaySub');")
   && html.includes("renderWaterfall('wfPnl', 'wfPnlBadge', pnlItems, '持有', 'wfPnlSub');")
   && !html.includes('<div class="c-title">个股当日盈亏</div>') && !html.includes('<div class="c-title">个股累计盈亏</div>'),
   '改名：今日盈亏（在走势上方）/ 持有盈亏（在走势下方），合计前缀「今日 / 持有」');
ok(html.includes("EXTRA_CARDS = ['wfDayCard', 'wfPnlCard', 'rbOppCard', 'rbMissCard', 'rbRecentCard', 'indCard', 'entCard', 'mcapCard']"),
   'EXTRA_CARDS 纳入 rbOppCard / rbMissCard / rbRecentCard（随持仓显隐）');
ok(html.split('<span class="rb-meta">TOP6</span>').length - 1 === 2 && html.includes('<span class="rb-meta">近 6 笔</span>')
   && html.includes('id="rbOppList"') && html.includes('id="rbMissList"') && html.includes('id="rbRecentList"') && html.includes('renderRebalance(data);'),
   '回调榜单 / 踏空榜单均 TOP6，最近调仓 近 6 笔，renderExtra 调用 renderRebalance');
ok(html.includes("position: 'left', min: yAxisCfg.min, max: yAxisCfg.max, interval: yAxisCfg.interval")
   && !html.includes("position: 'right', min: yAxisCfg.min")
   && html.includes('formatter: yAxisCfg.fmtTick')
   && html.includes("const unitTag = unit === 10000 ? 'W' : unit === 1000 ? 'K' : '';")
   && html.includes("if (Math.round(v) === 0) return '0';"),
   'y 轴在左侧（v1.1.29 由右侧左移）：步长 1/2/5×10ⁿ，刻度取整 K / W，0 显示 0');
const yFn = (() => { const i = html.indexOf('const yAxisCfg = (() => {'); const j = html.indexOf('})();', i); return html.slice(i, j + 5).replace('const yAxisCfg =', 'globalThis._y ='); })();
function yRun(pnl) { const ctx = {}; vm.createContext(ctx); vm.runInContext('const pnl = ' + JSON.stringify(pnl) + ';\n' + yFn, ctx); return ctx._y; }
const y1 = yRun([[0, 600, 500, 800], [0, 1400, 700, 1500]]);
ok(y1.min === 0 && y1.max === 2000 && y1.interval === 1000 && [0, 1000, 2000].map(y1.fmtTick).join('/') === '0/1K/2K',
   '刻度合成 500–1500：0 / 1K / 2K（步长 1K）', [y1.min, y1.max, y1.interval, [0, 1000, 2000].map(y1.fmtTick)]);
const y2 = yRun([[0, 12000, 10000, 15000], [0, 28000, 20000, 30000]]);
ok(y2.min === 0 && y2.max === 30000 && y2.interval === 10000 && [0, 10000, 20000, 30000].map(y2.fmtTick).join('/') === '0/1W/2W/3W',
   '刻度合成 10000–30000：0 / 1W / 2W / 3W（步长 1W）', [y2.min, y2.max, y2.interval, [0, 10000, 20000, 30000].map(y2.fmtTick)]);
const y3 = yRun([[0, 300, 300, 700]]);
ok(y3.interval === 200 && y3.fmtTick(0) === '0' && y3.fmtTick(200) === '200' && y3.fmtTick(800) === '800',
   '刻度不足 1000 显示整数元（200 / 400 / 600 / 800），不带 K', [y3.interval, y3.fmtTick(0), y3.fmtTick(200), y3.fmtTick(800)]);
ok(html.includes('if (!pnl.length) { lo = 0; hi = 1; }'), '空数据 y 轴范围兜底 0..1');
ok(html.includes("const gap = 5, pad = 5, total = gap + tw + pad;")
   && html.includes("const x0 = pt[0] + sgn * gap, x1 = pt[0] + sgn * (gap + tw + pad);")
   && html.includes("const tx = pt[0] + sgn * gap")
   && html.includes("if (dir === 'left' && pt[0] - total < pnlPlot.yLabW + 2) dir = 'right';")
   && html.includes("else if (dir === 'right' && pt[0] + total > W - 2) dir = 'left';"),
   '虚线从圆点 5px 拉到文字末端下方再外延 5px，文字起点距圆点 5px；左伸避让左轴刻度列、右伸避让画布右缘');
ok(html.includes('function currentTrades() {') && html.includes('function rebalanceEvents(trades) {') && html.includes('function renderRebalance(data) {')
   && html.includes('const rbQuoteCache = {};') && html.includes('const rbQuoteFailAt = {};'),
   '调仓渲染器：currentTrades / rebalanceEvents / renderRebalance / 行情缓存与失败冷却重试');
ok(html.includes("const latest = new Map();")
   && html.includes("if (!p || e.date > p.date || (e.date === p.date && e.idx > p.idx)) latest.set(e.code, e);")
   && html.includes("latest.forEach(e => {")
   && html.includes("const pull = rows.filter(e => e.chg < 0).sort((a, b) => a.chg - b.chg).slice(0, 6);")
   && html.includes("const miss = rows.filter(e => e.chg > 0).sort((a, b) => b.chg - a.chg).slice(0, 6);")
   && html.includes("renderTop(listEl, pull, 'pullback');")
   && html.includes("renderTop(missEl, miss, 'miss');"),
   '双榜口径：每只股票取最新一笔卖出为基准；回调榜仅 chg<0 升序、踏空榜仅 chg>0 降序，各取 TOP6');
ok(html.includes(`const amtTxt = e.opp < 0 ? '回调' + rbFmtAmt(e.opp) + '元'`)
   && html.includes(`: (e.opp > 0 ? '踏空' + rbFmtAmt(e.opp) + '元' : '持平');`)
   && html.includes(`+ ' · ' + (e.opp < 0 ? '回调 ' + rbFmtAmt(e.opp) + ' 元' : e.opp > 0 ? '踏空 ' + rbFmtAmt(e.opp) + ' 元' : '持平') + '">'`)
   && html.includes(`data-label="' + (e.opp < 0 ? 'pullback' : e.opp > 0 ? 'miss' : 'flat') + '"`)
   && html.includes(`data-pct="' + e.chg.toFixed(4) + '" data-opp="' + e.opp.toFixed(2) + '"`)
   && html.includes(`' 卖出至今股价' + dirTxt`)
   && html.includes(`const dirTxt = e.chg > 0 ? '上涨' : e.chg < 0 ? '下跌' : '持平';`)
   && !html.includes('避免损失'),
   '双榜行：副行「MM-DD 卖出至今股价涨/跌 x.xx%」，右侧「回调xx元 / 踏空xx元 / 持平」（旧文案「避免损失」移除），data-label 标 pullback/miss/flat');
ok(html.includes(`class="rb-row rb-row--opp rb-row--' + kind + '"`) && html.includes('class="rb-row rb-row--recent"')
   && html.includes('.rb-row--opp { grid-template-columns: 18px minmax(0, 1fr) auto; }')
   && html.includes('.rb-tag--buy { color: var(--ink-danger); }') && html.includes('.rb-tag--sell { color: var(--ink-success); }')
   && html.includes("2 笔") === false,
   '调仓卡片样式：双榜 序号/主列/金额三列（rb-row--pullback / rb-row--miss），最近调仓 序号/日期/名称/状态/金额五列；加仓红、减仓·清仓绿');
ok(html.includes('暂无调仓记录') && html.includes('暂无回调个股') && html.includes('暂无踏空个股') && !html.includes('暂无下跌的调仓记录'),
   '调仓空态：无流水「暂无调仓记录」、无下跌「暂无回调个股」、无上涨「暂无踏空个股」');
ok((html.match(/wfEsc\(e\.name\)/g) || []).length >= 4, '调仓卡片股票名经 wfEsc 转义（防 XSS）', (html.match(/wfEsc\(e\.name\)/g) || []).length);

const rbFns = (() => { const i = html.indexOf('function rebalanceEvents(trades) {'); const j = html.indexOf('function renderRebalance(data) {', i); return html.slice(i, j); })();
const rbv = {}; vm.createContext(rbv);
vm.runInContext(rbFns + '\nglobalThis._rb = { rebalanceEvents, rbFmtAmt, rbPct };', rbv);
const RBX = rbv._rb;
const evs = RBX.rebalanceEvents([
  { side: 'buy', code: 'A', name: '甲', date: '2026-01-01', qty: 100, price: 10 },
  { side: 'div', code: 'A', name: '甲', date: '2026-01-02', qty: 0, price: 0 },
  { side: 'sell', code: 'A', name: '甲', date: '2026-01-03', qty: 40, price: 11 },
  { side: 'sell', code: 'A', name: '甲', date: '2026-01-04', qty: 60, price: 12 },
  { side: 'buy', code: 'B', name: '乙', date: '2026-01-05', qty: 200, price: 5 },
]);
ok(evs.length === 4 && evs.map(e => e.tag).join('/') === '加仓/减仓/清仓/加仓' && evs[1].amt === 440 && evs[2].amt === 720,
   'rebalanceEvents：买入=加仓、部分卖出=减仓、卖光=清仓、忽略分红、金额=量×价', evs.map(e => e.tag));
ok(RBX.rbFmtAmt(9999) === '9,999' && RBX.rbFmtAmt(10000) === '1.0万' && RBX.rbFmtAmt(-86700) === '8.7万',
   'rbFmtAmt：千分位整数 / ≥1 万 x.x万（取绝对值）', [RBX.rbFmtAmt(9999), RBX.rbFmtAmt(10000), RBX.rbFmtAmt(-86700)]);
ok(RBX.rbPct(2.23) === '+2.23%' && RBX.rbPct(-1.26) === '1.26%' && RBX.rbPct(0) === '0.00%',
   'rbPct：涨带 +，跌不带符号（文案已写「下跌」），持平 0.00%', [RBX.rbPct(2.23), RBX.rbPct(-1.26), RBX.rbPct(0)]);


// ---- 23. v1.1.29 分析/求值页 UI 收口 + 持仓走势铺满与 y 轴左移 ----
console.log('\n[23] v1.1.29 分析/求值页 · 圆形添加键 · 副标题 · 不可滚动 · 走势图 y 轴左移');
ok(html.includes('<!-- build v1.6.2 -->') && !html.includes('>现价 · 股息率 · 回本价格 · 距回本价 · 点击查看详情<')
   && !html.includes('初始成本 · 定投次数 · 预估成本 · 分析同源 · 点击调整')
   && html.includes('body.page-analysis .time-line #anaState') && html.includes('body.page-valuation .time-line #valState'),
   '副标题说明行已移除；状态胶囊内嵌顶栏时间行（分析 / 股息页各显其一颗）');
ok(html.includes('id="anaAddBtn"') && html.includes('aria-label="添加自选"')
   && html.includes('.ana-add svg{width:22px;height:22px;flex:none;display:block}')
   && html.includes('z-index:var(--ink-z-fab)') && html.includes('#tabAnalysis{padding:10px 10px 78px}')
   && html.includes('@media (min-width:840px){#tabAnalysis{padding:14px 18px 78px}}'),
   '圆形添加键：固定悬浮（z-index 40）、图标 22px、列表底部留白 78px 不被遮');
ok(!html.includes("A('valSource')") && !html.includes('id="valSource"') && !html.includes('.val-source{'),
   '求值页来源说明行：DOM / JS / CSS 全部移除');
ok(html.includes('@media (max-width:360px){#tabAnalysis .ana-sub,#tabValuation .ana-sub{font-size:var(--ink-fs-micro);letter-spacing:0;line-height:var(--ink-lh-micro);}')
   && !html.includes('@media (max-width:360px){#tabValuation .ana-sub{font-size:var(--ink-fs-micro)'),
   '≤360px 两页灰色副标题同一规则 micro 11px（字号统一取求值页）');
ok(html.includes('.app { max-width: 760px; margin: 0 auto; min-height: var(--ink-vvh, 100vh); background: var(--ink-canvas); padding-bottom: 20px; }')
   && !html.includes('padding-bottom: var(--sab, 0px);'),
   '不满一屏不可滚动：.app 高度取真实可视高度 --ink-vvh，移除 body 底部安全区 padding');
ok(html.includes("grid: [{ left: 0, right: 0, top: showExt ? 24 : 8, bottom: 18, containLabel: true }],")
   && html.includes("yAxis: {\n      scale: true, position: 'left', min: yAxisCfg.min"),
   '持仓走势：grid 左右 0 与卡片内容对齐、y 轴刻度移到左侧');
ok(html.includes('const pnlPlot = (() => {') && html.includes("extTextWidth(yAxisCfg.fmtTick(v), CH_FS.axis, 'normal')")
   && html.includes('Math.floor(maxLast / step) * step')
   && html.includes("axisLabel: { color: P.axis, fontSize: CH_FS.axis, align: 'left', interval: function (i) { return i % pnlPlot.step === 0 && i <= pnlPlot.maxLast; }, hideOverlap: true },"),
   '日期标签左对齐刻度：间隔按实测字宽、末个不越右缘（自定义 interval 函数，计入左侧 y 轴占位）');
ok(html.includes("const _twCtx = document.createElement('canvas').getContext('2d');")
   && html.includes("_twCtx.font = 'normal ' + fontWeight + ' ' + fontSize + 'px ' + CHART_FONT;")
   && html.includes('return _twCtx.measureText(label).width;') && !html.includes('_extWCache'),
   'extTextWidth 改用 2D canvas measureText 现测（不缓存，避免字体加载前后的旧字宽）');
ok(html.includes('if (!state.fontRerender && document.fonts && document.fonts.ready)')
   && html.includes('document.fonts.ready.then(function () { try { if (state.chart && state.data) renderChart(state.data); } catch (e) {} });')
   && html.includes('if (state.chart) { state.chart.resize(); if (state.data) renderChart(state.data); }'),
   'Web 字体就绪后重绘一次 + resize 后重算日期标签间隔');

// ---- 24. v1.2.0 今日盈亏全个股 + 走势标题行右侧盈亏 + 卡头右侧字号统一 ----
console.log('\n[24] v1.2.0 组合页 · 今日盈亏全个股 · 走势盈亏 · 字号与合计一致');
ok(html.includes('<!-- build v1.6.2 -->'), '页面版本戳 v1.6.2');
const daySrc = (() => { const i = html.indexOf('const dayItems = hs'); return html.slice(i, html.indexOf("renderWaterfall('wfDay'", i)); })();
ok(daySrc.includes("const dayItems = hs\n    .map(h => ({ name: h.name || h.code, v: (+h.prev > 0) ? ((+h.price || 0) - (+h.prev || 0)) * (+h.qty || 0) : 0 }));")
   && !daySrc.includes('.filter('),
   '今日盈亏 dayItems：去掉 |v|≥0.005 过滤，列出全部持仓个股（无昨收按 0 计）');
const dayMap = hs => hs.map(h => ({ name: h.name || h.code, v: (+h.prev > 0) ? ((+h.price || 0) - (+h.prev || 0)) * (+h.qty || 0) : 0 }));
const dm = dayMap([
  { name: '甲', price: 10, prev: 10, qty: 100 },
  { name: '乙', price: 5, prev: 0, qty: 100 },
  { name: '丙', price: 8, prev: 10, qty: 100 },
]);
ok(dm.length === 3 && dm[0].v === 0 && dm[1].v === 0 && dm[2].v === -200,
   '今日盈亏公式：持平=0 保留、无昨收=0（不误算成 价×量）、亏损=价差×量', dm);
ok(html.includes('<div class="head-ops">\n          <button class="nav-upd" id="navAdd" style="display:none" title="手动添加买卖记录">添加明细</button>\n          <span class="k-headpnl" id="kHeadPnl" style="display:none" aria-label="走势盈亏"></span>\n        </div>'),
   '走势卡头右侧：盈亏节点 #kHeadPnl 位于 .head-ops 内（添加明细之后、标题行对面靠边）');
ok(html.includes('.k-headpnl, .rb-meta{') && html.includes('font-size:var(--ink-fs-caption); font-weight: 600; color: var(--ink-text-secondary);')
   && html.includes('.k-headpnl b { font-weight: inherit; }')
   && !html.includes('.k-headpnl .kl { font-size: 10px') && !html.includes('.k-headpnl b { font-size: 13px'),
   '卡头右侧字号统一：盈亏 / TOP6 / 近 6 笔 与「合计」一致（caption 11px / 600 / ink2），无独立 10/13px 字号');
ok(html.includes('legend: { show: false },')
   && html.includes('grid: [{ left: 0, right: 0, top: showExt ? 24 : 8, bottom: 18, containLabel: true }]')
   && !html.includes("legend: { data: names, textStyle: { fontSize: CH_FS.legend, color: P.axis }, top: 0, itemWidth: 12, itemHeight: 8 },"),
   '走势图例移出画布：画布 legend 关闭、grid 顶随标注显隐（24 / 8）');
ok(html.includes("const kHead = $('kHeadPnl');")
   && html.includes("const lastV = pnl.length ? (+pnl[pnl.length - 1][1] || 0) : 0;")
   && html.includes("kHead.innerHTML = '<span class=\"kl\">盈亏</span><b class=\"' + clsOf(lastV) + '\">' + signed(lastV) + '</b>';")
   && html.includes("kHead.title = '走势图最新收盘累计盈亏（总资产 − 总入金 / 市值 − 成本）';")
   && html.includes('kHead.dataset.v = lastV;'),
   '走势盈亏：取 pnlSeries 最新收盘累计盈亏（走势图对应金额），带口径 title 与 data-v');
ok(!html.includes('最大累计盈利') && !html.includes('kTopStats') && !html.includes('kchart-wrap') && !html.includes('.k-topstats'),
   '已移除「最大累计盈利」与旧右上浮层（kTopStats / kchart-wrap / .k-topstats）');
ok(html.includes("(function () { const kh0 = $('kHeadPnl'); if (kh0) { kh0.style.display = 'none'; kh0.innerHTML = ''; delete kh0.dataset.v; } })();"),
   '空态：隐藏并清空盈亏（含 data-v）');

// ---- 25. v1.2.1 分析侧滑删除 + 求值初始成本手动填写高亮 ----
console.log('\n[25] v1.2.1 分析页卡片左滑删除 · 求值页初始成本未填 -- · 手动填写高亮');
ok(html.includes('<!-- build v1.6.2 -->'), '页面版本戳 v1.6.2');
ok(html.includes('.ana-item > .ana-del {') && html.includes('width: 60px; padding: 0; border: 0; border-radius: var(--ink-r-md);')
   && html.includes('position: absolute; top: 4px; right: 2px; bottom: 4px; z-index: 0;')
   && html.includes('opacity: 0; transform: scale(.88);')
   && html.includes('transition: transform .2s var(--ink-ease-out), opacity .16s linear;')
   && html.includes('.ana-item.open > .ana-del { opacity: 1; transform: none; }')
   && html.includes('.ana-item.open > .ana-row { transform: translateX(-72px); }'),
   '删除键：独立圆角矩形（宽 60 / 右内缩 2 / 上下 4 / 圆角 12px）、与卡片留 10px 间隙、淡入缩放过渡');
ok(html.includes("li.className = 'ana-item';") && html.includes("btn.className = 'ana-row';")
   && html.includes("del.className = 'ana-del';") && html.includes("del.textContent = '删除';")
   && html.includes('var DELETE_W = 72;') && html.includes('function bindSwipe() {') && html.includes('bindSwipe();')
   && html.includes('function removeWatch(code) {') && html.includes('saveWatch();')
   && html.includes("if (typeof renderValList === 'function') renderValList();")
   && html.includes("toast('已删除：' + name);"),
   '分析页侧滑：卡片包装 .ana-item + 删除键 .ana-del，指针左滑吸附（过半 36px），删除移除自选并同步求值列表');
ok(html.includes("del.tabIndex = -1;") && html.includes("del.setAttribute('aria-hidden', 'true');")
   && html.includes("del.tabIndex = open ? 0 : -1;") && html.includes("if (open) del.removeAttribute('aria-hidden'); else del.setAttribute('aria-hidden', 'true');"),
   '删除键默认不可聚焦且对辅助技术隐藏，展开后可聚焦');
ok(html.includes("var hasInit = !!(startOn && cfg.over[cfg.s] != null);")
   && html.includes("var init = hasInit ? cfg.over[cfg.s] : null;")
   && html.includes("yld: hasInit ? (r.dps / init * 100) : null,")
   && html.includes(".val-input::placeholder { color: var(--ink-text-tertiary); font-weight: 400; opacity: 1; }")
   && html.includes(".ana-tile-v.is-manual {")
   && html.includes(".val-kv-init.is-manual{background:var(--ink-cap-bg)}")
   && html.includes(".val-kv-init.is-manual .val-k,.val-kv-init.is-manual .val-row-num{color:var(--ink-cap-pri-ink)}")
   && html.includes("color: var(--ink-primary-ink);") && html.includes("background: var(--ink-primary-soft);"),
   '求值页：初始成本仅取手动填写的起始档买入价（未填 init=null / 股息率 null）；placeholder -- 与 .is-manual 高亮样式');
ok(html.includes("if (bad || !hasInit) {") && html.includes("dInit.textContent = '--';")
   && html.includes("dInit.textContent = fmt2(c.init);")
   && html.includes("dInit.classList.add('is-manual');")
   && html.includes("' · 手动输入'") && html.includes("' · 未填写'")
   && html.includes("A('valDYield').textContent = (bad || !hasInit) ? '--' : c.yld.toFixed(2) + '%';")
   && html.includes("请填写初始成本")
   && html.includes("if (has && c.init != null) kvInit.classList.add('is-manual');"),
   '求值弹窗与列表：未填写初始成本显示 --（副行「未填写」/「请填写初始成本」），手动填写后高亮并标「手动输入」，列表卡片同步');

// ---- 26. v1.3.0 组合页回调/踏空双榜 + 最近调仓序号与列序 ----
console.log('\n[26] v1.3.0 回调榜单 / 踏空榜单 · 最近调仓序号与列序');
ok(html.includes('<!-- build v1.6.2 -->'), '页面版本戳 v1.6.2');
ok(html.includes('<div class="c-title">回调榜单</div>') && html.includes('<div class="c-title">踏空榜单</div>')
   && html.includes('<div class="c-title">最近调仓</div>') && !html.includes('调仓机会'),
   '卡片标题：回调榜单 / 踏空榜单 / 最近调仓，旧名「调仓机会」已移除');
ok(html.includes("const latest = new Map();")
   && html.includes("if (!p || e.date > p.date || (e.date === p.date && e.idx > p.idx)) latest.set(e.code, e);")
   && html.includes("latest.forEach(e => {")
   && html.includes("const cur = heldPrice[e.code] != null ? heldPrice[e.code] : rbQuoteCache[e.code];")
   && html.includes("rows.push(Object.assign({}, e, { cur: cur, chg: (cur - e.price) / e.price * 100, opp: e.qty * (cur - e.price) }));"),
   '双榜共用基准：每只股票按最新一笔卖出（日期最新、同日取流水靠后）的时间与价格计算 chg / opp');
ok(html.includes("const pull = rows.filter(e => e.chg < 0).sort((a, b) => a.chg - b.chg).slice(0, 6);")
   && html.includes("const miss = rows.filter(e => e.chg > 0).sort((a, b) => b.chg - a.chg).slice(0, 6);")
   && html.includes("if (oppCard) oppCard.style.display = '';")
   && html.includes("renderTop(listEl, pull, 'pullback');")
   && html.includes("renderTop(missEl, miss, 'miss');")
   && !html.includes('function topByDir('),
   '回调榜常显（有下跌条目按实际条数显示，最多 6 条），踏空榜仅上涨条目，双榜不互相凑数');
ok(html.includes('rows.filter(e => e.chg < 0)') && html.includes('rows.filter(e => e.chg > 0)')
   && !html.includes('避免损失') && !html.includes('data-avoid'),
   '双榜按方向严格过滤（不再只取下跌的旧版亦不再混入反向条目），「避免损失」文案已移除');
ok(html.includes(`const amtTxt = e.opp < 0 ? '回调' + rbFmtAmt(e.opp) + '元'`)
   && html.includes(`e.opp > 0 ? '踏空' + rbFmtAmt(e.opp) + '元' : '持平'`)
   && html.includes(`' · ' + (e.opp < 0 ? '回调 ' + rbFmtAmt(e.opp) + ' 元' : e.opp > 0 ? '踏空 ' + rbFmtAmt(e.opp) + ' 元' : '持平') + '">'`),
   '金额文案：下跌「回调xx元」、上涨「踏空xx元」、持平「持平」，title 同步');
ok(html.includes('.rb-row--recent { grid-template-columns: 16px 42px minmax(0, 1fr) auto auto; min-height: 34px; padding: 6px 2px; column-gap: 8px; }')
   && html.includes('grid-template-columns: 14px 36px minmax(0, 1fr) auto auto; column-gap: 6px;')
   && html.includes('.rb-seq{ font-size:var(--ink-fs-micro); font-weight: 600; color: var(--ink-warning-ink); text-align: center; font-variant-numeric: tabular-nums;line-height:var(--ink-lh-micro);}')
   && html.includes('.rb-row--recent .rb-tag { justify-self: start; }')
   && html.includes('.rb-row--recent .rb-amt { justify-self: end; }'),
   '最近调仓五列网格（序号 16 / 日期 42 / 名称 1fr / 状态 auto / 金额 auto 防溢出）间距 8px，≤360px 收窄 14/36/1fr/auto/auto 间距 6px');
ok(html.includes("'<div class=\"rb-row rb-row--recent\" title=\"' + wfEsc(e.name) + ' · ' + e.date + ' ' + wfEsc(e.tag) + ' ' + fmt(e.amt) + ' 元\">'")
   && html.includes("'<span class=\"rb-seq\">' + (i + 1) + '</span>'")
   && html.includes("'<span class=\"rb-date\">' + e.date.slice(5) + '</span>'")
   && html.includes("'<span class=\"rb-name\">' + wfEsc(e.name) + '</span>'")
   && html.includes("'<span class=\"rb-tag ' + (e.side === 'buy' ? 'rb-tag--buy' : 'rb-tag--sell') + '\">' + e.tag + '</span>'")
   && html.includes("'<span class=\"rb-amt\">' + rbFmtAmt(e.amt) + '</span>'"),
   '最近调仓列渲染顺序：序号 → 日期 → 股票名称 → 状态 → 金额，序号 i+1，名称经 wfEsc 转义');
ok(html.includes("const listEl = $('rbOppList'), missEl = $('rbMissList'), recentEl = $('rbRecentList');")
   && html.includes("if (!listEl || !missEl || !recentEl) return;")
   && html.includes("missEl.innerHTML = '<div class=\"rb-empty\">暂无调仓记录</div>';"),
   'renderRebalance 同时渲染回调 / 踏空 / 最近调仓；无卖出记录时双榜均显示空态');
ok(html.includes('id="rbMissCard"') && html.includes('id="rbMissList"')
   && html.includes("EXTRA_CARDS = ['wfDayCard', 'wfPnlCard', 'rbOppCard', 'rbMissCard', 'rbRecentCard', 'indCard', 'entCard', 'mcapCard']"),
   '踏空榜单卡片 DOM 存在并纳入 EXTRA_CARDS（空态随其它卡片一并隐藏）');

// ---- 27. v1.3.1 平板横屏适配（侧边 Rail / 卡片合并与双列） ----
console.log('\n[27] v1.3.1 平板横屏适配（左侧 Rail / 四列指标卡 / 双列榜单与列表）');
ok(html.includes('<!-- build v1.6.2 -->'), '页面版本戳 v1.6.2');
ok(html.includes('@media (orientation: landscape) and (min-width: 720px) {')
   && html.includes('body { padding-left: var(--ink-rail-w); }')
   && html.includes('--ink-rail-w: 84px; --ink-rail-item-w: 68px; --ink-rail-item-h: 64px; --ink-rail-gap: 8px; --ink-rail-icon: 24px; --ink-rail-icon-gap: 4px;')
   && html.includes('--ink-rail-selected-bg: var(--ink-accent-soft); --ink-rail-selected-ink: var(--ink-accent-text);'),
   '横屏媒体查询（landscape + 宽 ≥720）+ Inkline v2 Rail token（84 / 68×64 / 图标 24 / 选中 accent-soft 滑块与 accent-text 字，明暗随令牌翻转）');
ok((html.match(/<span class="ink-dock-label">/g) || []).length === 5
   && html.includes('<span class="ink-dock-label">组合</span>') && html.includes('<span class="ink-dock-label">复盘</span>')
   && html.includes('<span class="ink-dock-label">分析</span>') && html.includes('<span class="ink-dock-label">股息</span>') && html.includes('<span class="ink-dock-label">设置</span>')
   && html.includes('flex-direction: column; justify-content: flex-start; align-items: center; gap: var(--ink-rail-gap);')
   && html.includes('width: var(--ink-rail-item-w); height: var(--ink-rail-item-h);')
   && html.includes('.ink-dock-item[aria-selected="true"] .ink-dock-label { color: var(--ink-rail-selected-ink); font-weight: 600; }'),
   'Dock → 左侧 Rail：五格文字标签常显、单滑块改竖排 accent-soft 选中块（68×64）、按钮组靠顶、选中项 600');
ok(html.includes('grid-template-columns: repeat(4, minmax(0, 1fr)) !important;')
   && html.includes('#comboPanel .metric-grid.top .card.wide { grid-column: span 2; padding-top: 5px; padding-bottom: 5px; }')
   && html.includes('grid-auto-rows: auto; gap: 10px !important;'),
   '组合页顶部四张指标卡：横屏一行四列均分、内容靠左，第二行两张宽卡各占两列且压低高度');
ok(html.includes('#comboPanel > #wfDayCard { grid-column: 1; }')
   && html.includes('#comboPanel > #wfPnlCard { grid-column: 2; }')
   && html.includes('grid-auto-flow: row dense;')
   && html.includes('#tabReview > #rbRecentCard { grid-column: 1 / -1; }'),
   '今日盈亏 / 持有盈亏并排均分；复盘页横屏最近调仓通栏、回调 / 踏空并排');
ok(html.includes('.ana-rows, .val-rows { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }'),
   '分析 / 求值股票卡片横屏一行两列均分');
ok(html.includes("dockEl.setAttribute('aria-orientation', landscape ? 'vertical' : 'horizontal');")
   && html.includes("if (e.key === 'ArrowRight' || e.key === 'ArrowDown')")
   && html.includes("else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')"),
   '侧栏无障碍：横屏 tablist aria-orientation=vertical，上下方向键移项');
ok(html.includes('.metric-grid { display: grid; grid-template-columns: 1fr 1fr;')
   && html.includes('width:calc(100% - 32px);max-width:var(--ink-dock-max-w);min-height:var(--ink-dock-h);')
   && html.includes('@media (min-width: 600px) {\n    .content { padding: 14px 18px; }'),
   '竖屏保持原布局：基础 Dock 五格单滑块与两列指标网格未改写，横屏规则全部收在媒体查询内');

// ---- 28. v1.3.2/1.3.3 横屏微调：走势与双榜换位 · 侧栏靠顶 · 四卡靠左 ----
console.log('\n[28] v1.3.2/v1.3.3 横屏微调（走势/双榜互换 · 侧栏靠顶 · 四卡靠左 · 宽卡压矮）');
ok(html.includes('<!-- build v1.6.2 -->'), '页面版本戳 v1.6.2');
ok(html.includes('<div class="chart-card" id="kCard">')
   && html.includes('#comboPanel > * { grid-column: 1 / -1; min-width: 0; margin-bottom: 0 !important; order: 5; }')
   && html.includes('#comboPanel > .metric-grid.top { order: 1; }')
   && html.includes('#comboPanel > #kCard { order: 2; }')
   && html.includes('#comboPanel > #wfDayCard, #comboPanel > #wfPnlCard { order: 3; }'),
   '横屏排序：指标卡 → 持仓走势（kCard）→ 今日/持有盈亏 → 行业分析等其余卡片');
ok(html.includes('padding: calc(12px + var(--sat, 0px)) 8px calc(16px + var(--sab, 0px));')
   && html.includes('flex-direction: column; justify-content: flex-start; align-items: center; gap: var(--ink-rail-gap);'),
   '侧栏按钮组靠顶：justify-content flex-start + 顶部内边距 12px');
ok(!html.includes('#comboPanel .metric-grid.top .card.metric {')
   && !html.includes('justify-content: center;\n    text-align: center;')
   && html.includes('.card.metric { padding: 8px 11px; min-width: 0; }'),
   '顶部一行四张指标卡：改回内容靠左显示（横屏不再覆盖卡内 flex 居中）');
ok(html.includes('grid-auto-rows: auto; gap: 10px !important;')
   && html.includes('#comboPanel .metric-grid.top .card.wide { grid-column: span 2; padding-top: 5px; padding-bottom: 5px; }'),
   '顶部第二行两张宽卡：行高随内容 + 上下内边距 5px，高度压窄');
ok(html.includes('.metric-grid { display: grid; grid-template-columns: 1fr 1fr;')
   && html.includes('#inkDock .ink-dock-item[aria-selected="true"].pressed')
   && !/^\s*#wfDayCard \{ order:/m.test(html),
   '竖屏保持原布局：排序/靠顶规则只在横屏媒体查询内，竖屏无 order 改动');

// ---- 29. v1.3.3 坚果云备份适配组合 / 分析 / 定投三页 ----
console.log('\n[29] v1.3.3 坚果云备份适配组合 / 分析 / 定投三页数据');
ok(html.includes("dividends: window.pnlAna ? pnlAna.getDivs() : {},")
   && html.includes("if (d.dividends && window.pnlAna) pnlAna.setDivs(d.dividends);")
   && html.includes("getDivs: function () { return JSON.parse(JSON.stringify(st.divs || {})); },")
   && html.includes("setDivs: function (obj) {")
   && html.includes('st.divs = out;') && html.includes('saveDivs();'),
   '分析与定投依赖的分红缓存 pnl_dividends_v1 纳入导出 / 恢复（getDivs / setDivs，恢复后重绘价格与求值列表）');
ok(html.includes('// 组合：持仓明细 / 流水 / 入金')
   && html.includes('// 分析：自选股')
   && html.includes('// 分析 / 定投：分红缓存（股息率与档位价依赖）')
   && html.includes('// 定投：档位区间 / 各档买入价 / 初始成本'),
   '导出数据结构覆盖三页：组合 ths、分析 watchlist、分析与定投 dividends、定投 valCfg');
ok(html.includes('function backupCounts(obj)') && html.includes("setNsStatus('已备份 组合 ' + bcnt.combo + ' 只 · 分析 ' + bcnt.ana + ' 只 · 定投 ' + bcnt.val + ' 只")
   && html.includes("setNsStatus('已从云端恢复 组合 ' + rcnt.combo + ' 只 · 分析 ' + rcnt.ana + ' 只 · 定投 ' + rcnt.val + ' 只"),
   '备份 / 恢复状态回报三页计数（组合 / 分析 / 定投）');
ok(html.includes('备份覆盖三页：组合（持仓 / 流水 / 入金 / 货币收益 / 策略）、分析（自选股与分红缓存）、定投（档位区间 / 各档买入价 / 初始成本）')
   && html.includes('导出文件包含组合 / 分析 / 定投三页数据'),
   '设置页说明文案：坚果云备份与导出数据均标明覆盖三页');

// ---- 30. v1.3.4 求值/分析卡片全胶囊 · 全站字号统一 13 role · token 补全 ----
console.log('\n[30] v1.3.4 卡片全胶囊 · 全站字号统一 13 role · Inkline token 补全');
ok(html.includes('<!-- build v1.6.2 -->'), '页面版本戳 v1.6.2');
ok(html.includes('--ink-fs-metric: calc(20px * var(--ink-font-scale));') && html.includes('--ink-fs-num: calc(16px * var(--ink-font-scale));')
   && html.includes('--ink-lh-metric: 1.25;') && html.includes('--ink-lh-num: 1.25;')
   && html.includes('.ink-metric{font-family:var(--ink-font-metric);font-size:var(--ink-fs-metric);line-height:var(--ink-lh-metric);font-weight:var(--ink-fw-semibold);letter-spacing:0;font-variant-numeric:tabular-nums;color:var(--ink-text-primary)}')
   && html.includes('.ink-num{font-family:var(--ink-font-metric);font-size:var(--ink-fs-num);line-height:var(--ink-lh-num);font-weight:var(--ink-fw-semibold);letter-spacing:0;font-variant-numeric:tabular-nums;color:var(--ink-text-primary)}'),
   '字阶数值 role（inkline 2.1.0）：metric 20 / 1.25、num 16 / 1.25 与 .ink-metric / .ink-num（w600 tabular ls 0）');
ok((html.match(/font-size\s*:\s*var\(--ink-fs-[a-z0-9-]+\)/g) || []).length > 180
   && !/(?<![-\w])font-size\s*:\s*(?!var\()[0-9.]+(?:px|rem)(?!\w)/.test(html)
   && !/font-size\s*:\s*calc\(/.test(html),
   '全站字号全部走 --ink-fs-* token，无字面量 / calc 偏移 font-size（仅 --ink-paper-font-size 纸张令牌与 .ink-amount small 的 em 修饰除外）');
ok(html.includes('.val-kv-init.is-manual{background:var(--ink-cap-bg)}')
   && !html.includes('--ink-cap-pri-bg')
   && html.includes('.val-kv-init.is-manual .val-k,.val-kv-init.is-manual .val-row-num{color:var(--ink-cap-pri-ink)}'),
   '求值页初始成本有值胶囊：底色跟随页面底色 --ink-cap-bg、文字主色 --ink-cap-pri-ink（已移除 --ink-cap-pri-bg）');
ok(html.includes('--ink-cap-bg: var(--ink-canvas);'),
   '四类胶囊底色 token 跟随页面底色 --ink-canvas（日 #F5F6F7 / 夜 #000000，黑底白字）');
ok(html.includes('.ana-kv{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:24px;padding:0 10px;border-radius:var(--ink-r-full);background:var(--ink-cap-bg);white-space:nowrap}')
   && html.includes('.ana-row-diff[data-sign="zero"]{color:var(--ink-cap-pri-ink)}')
   && html.includes('.ana-kv[data-na="1"] .ana-row-price,.ana-kv[data-na="1"] .ana-row-buy-num{color:var(--ink-cap-ink)}')
   && html.includes('function markKvNa(el)'),
   '分析页卡片胶囊状态：页面底色底、差值四态语义色、缺数据 data-na=1 弱化');
ok(html.includes('--ink-focus: var(--ink-accent-text);') && html.includes('--ink-z-sticky: 20;')
   && html.includes('--ink-z-toast: 90;') && html.includes('@media (forced-colors: active)')
   && html.includes('@media print') && html.includes('--ink-ease-spring:')
   && html.includes('--ink-shadow-strength: 1;') && html.includes('--ink-link: var(--ink-accent-text);'),
   'Inkline token 补全：焦点环 / 缓动三档 / z-index 五档 / 链接四态 / 阴影参数 / 打印与强制色');
ok(html.includes('.metric-grid.top .m-stats { display: block; }')
   && html.includes('td:first-child, th:first-child { text-align: left; padding-left: 4px; }')
   && html.includes('td:last-child, th:last-child { padding-right: 2px; }')
   && html.includes('td:nth-child(2), td:nth-child(3), td:nth-child(4), td:nth-child(5), td:nth-child(6), td:nth-child(7) { padding-left: 1px; padding-right: 1px; }')
   && html.includes('table{ font-size:var(--ink-fs-micro);line-height:var(--ink-lh-micro);}')
   && !html.includes('--navbtn-w'),
   '字号放大后的排版修正：宽卡三行 · 持仓表列距收紧（极窄屏表格 micro），不再固定键宽');

// ---- 31. 本轮续做：Dock / 盈利红 / 卡片排版 / 排序 / 行底纹 / loading / 区间 / KPI / CSV ----
console.log('\n[31] v1.3.4 续做：卡片文本位置 · P1 交互 · P2 呈现');
ok(html.includes('--ink-dock-solid-bg: var(--ink-surface); --ink-dock-solid-pill: var(--ink-accent-soft);') && !html.includes('#454A66'), '深色 Dock：栏体 --ink-surface（#242424）/ 滑块 --ink-accent-soft（蜜金 16% 软底），随令牌翻转');
ok(html.includes('--ink-cap-pos-ink: #FF6B6B;'), '深色胶囊盈利红统一为 #FF6B6B');
ok(html.includes('--ink-row-pos-bg: rgba(198,40,40,.08); --ink-row-neg-bg: rgba(15,138,95,.08);')
   && html.includes('--ink-row-pos-bg: rgba(255,107,107,.12); --ink-row-neg-bg: rgba(52,211,153,.12);'),
   '盈亏行浅底 token：日间 8% / 夜间 12%，红涨绿跌');
ok(html.includes('tbody tr.row-pos{background:var(--ink-row-pos-bg)}') && html.includes('tbody tr.row-neg{background:var(--ink-row-neg-bg)}')
   && html.includes('tbody tr.row-pos td.pos') && html.includes('tbody tr.row-neg td.neg'),
   '行底纹只染个股行，数值色仍按语义类');
ok(html.includes('data-key="mv"') && html.includes('data-key="pnl"') && html.includes('data-key="rate"') && html.includes('data-key="ratio"')
   && html.includes('let holdSort = { key: \'mv\', dir: \'asc\' };'),
   '持仓明细 4 个数值列表头可排序，默认市值升序');
ok(html.includes('function holdSortValue') && html.includes('function sortHoldingsForTable') && html.includes('const rowCls = pnl > 0'),
   '排序按市值/盈亏/收益率/占比四套同源公式，行状态与排序共用');
ok(html.includes('function setQuoteBusy') && html.includes('if (state.quoting) return false;') && html.includes('state.quoting = false;'),
   '行情刷新 loading + 同一时刻只发一轮请求');
ok(html.includes('id="kRange"') && html.includes('data-win="30"') && html.includes('data-win="90"') && html.includes('data-win="0"')
   && html.includes('start: (kWin > 0 && dates.length > kWin) ? (1 - kWin / dates.length) * 100 : 0'),
   '走势区间 30/90/全部 → dataZoom start，不框选');
ok(html.includes('function fmtKpi') && html.includes('const signedKpi')
   && html.includes("$('assetValue').innerHTML = fmtKpi(ta)") && html.includes("$('dayPnl').innerHTML = `<span class=\"${clsOf(day)}\">${signedKpi(day)}</span>`"),
   'KPI 金额千分位只在显示层，计算与 title 仍走 fmt');
ok(html.includes("'总资产': '总资产 = 入金合计 + 持仓盈亏 + 货币收益 + 清仓盈亏") && html.includes("'今日盈亏': '今日盈亏 = Σ(现价 − 昨收) × 股数")
   && html.includes("function openKpi(el)") && html.includes("$('kpiTip').textContent = tip;") && html.includes('id="kpiMask"') && html.includes("el.addEventListener('click', fire)"),
   'KPI 口径点按：四张卡标题打开口径弹窗（名称 / 当前值 / 副值 / 说明）与键盘可达');
ok(!html.includes('exportHoldingsCsv') && !html.includes('function csvCell') && !html.includes('id="holdCsv"') && !html.includes('导出 CSV') && !html.includes("'持仓明细_'"),
   '已删除持仓明细导出 CSV（按钮 / csvCell / exportHoldingsCsv / 事件绑定全部移除）');
ok(html.includes('<tr><th>名称</th><th>成本</th><th>现价</th>\n              <th aria-sort="none"><button type="button" class="th-sort" data-key="mv">')
   && (html.match(/<th>股数<\/th>/g) || []).length === 1
   && !html.includes('<td>${fmt0(h.qty)}</td>\n      <td>${fmt0(mv)}</td>')
   && !html.includes('sumQty') && !html.includes('colspan="8"'),
   '持仓明细移除股数列（表头 / 行 / 汇总 / 空态 colspan=7），股息明细弹窗保留股数');
ok(html.includes('.top-right .ghost-btn,.topbar .nav-refresh{min-height:34px;min-width:36px;padding:6px 10px;border-radius:var(--ink-r-sm);font-size:var(--ink-fs-btn-sm)!important;line-height:var(--ink-lh-btn-sm);font-weight:var(--ink-fw-medium);letter-spacing:0;overflow:visible}')
   && html.includes('.top-right .ghost-btn::before,.topbar .nav-refresh::before{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--ink-hit));height:max(100%,var(--ink-hit));transform:translate(-50%,-50%);background:transparent;pointer-events:auto;z-index:0}'),
   '组合顶栏三按键（更新明细 / 策略 / 刷新）改为紧凑档 34 高 / 6px 10px / 12 500 / r10，44×44 热区外扩');
ok(html.includes('.ana-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}')
   && html.includes('.val-row-nm{flex:none;min-width:0;overflow:hidden;text-overflow:ellipsis}')
   && html.includes('font-size:var(--ink-fs-title-page);line-height:var(--ink-lh-title-page);font-weight:600;letter-spacing:0;color:var(--ink-text-primary)}'),
   '卡片文本位置：分析页两列等宽、长名截断；求值页名称升 title-page 18px 档');
const kpiFn = html.match(/function fmtKpi[\s\S]*?\n\}/);
ok(!!kpiFn, '找到 KPI 千分位函数');
if (kpiFn) {
  const c3 = {};
  vm.createContext(c3);
  vm.runInContext(kpiFn[0] + '\nglobalThis._k = fmtKpi;', c3);
  const k = c3._k;
  ok(k(442240) === '442,240.00', '7 位以内千分位 (' + k(442240) + ')');
  ok(k(12345678.9) === '1234.6万', '8 位以上走万单位 (' + k(12345678.9) + ')');
  ok(k(1234567890) === '12.35亿', '10 位以上走亿单位 (' + k(1234567890) + ')');
}

// ---- 32. 顶栏四张指标卡：数值升 metric-lg、卡内留白重排 ----
console.log('\n[32] 顶栏四卡字号与间距（metric-lg 20/26 · 卡内撑满 · ≤330 降档）');
ok(html.includes('--ink-fs-metric-lg: calc(24px * var(--ink-font-scale));') && html.includes('--ink-lh-metric-lg: 1.25;'),
   '字阶 role metric-lg（inkline 2.1.0）：24 / 1.25，全部随 --ink-font-scale');
ok(html.includes('.metric-grid.top .card.metric{padding:10px 12px}')
   && html.includes('.metric-grid.top .card.metric .m-val{font-size:var(--ink-fs-metric)!important;line-height:var(--ink-lh-metric)!important;margin-top:3px}')
   && html.includes('.metric-grid.top .card.metric .m-sub{margin-top:2px}')
   && html.includes('.metric-grid.top .card.wide .ms-item{padding:1px 0}'),
   '顶栏四卡：内距 10/12、手机数值 metric 20 / 1.25（≥600px 升 metric-lg 24）、宽卡三行 1px 收紧与四卡等高');
ok(html.includes('  .metric-grid.top .card.metric .m-val{font-size:var(--ink-fs-num)!important;line-height:var(--ink-lh-num)!important}\n'),
   '≤330 极窄屏降档走 num 16 令牌（无 calc 偏移），带 !important 能压住 metric 的 !important');
ok(html.includes('--ink-fs-metric: calc(20px * var(--ink-font-scale));') && html.includes('--ink-lh-metric: 1.25;'),
   'metric 20 / 1.25，分析页等其它引用同步到 20');
ok(html.includes('--ink-accent: #3F49AD; --ink-accent-rgb: 63,73,173; --ink-accent-hover: #374097; --ink-accent-pressed: #303884;')
   && html.includes('--ink-accent-text-light: #3F49AD; --ink-accent-text-dark: #878ED3;')
   && html.includes('--ink-on-accent: #FFFFFF; --ink-accent-text: var(--ink-accent-text-light);'),
   'v1.5.1 主题色改回墨线靛蓝 #3F49AD（accent / hover / pressed / on-accent 白 / accent-text 日靛蓝夜 #878ED3）');
ok(html.includes('.c-title-btn{display:inline-flex;align-items:center;gap:6px;padding:0;border:0;background:transparent;font-family:inherit;')
   && !html.includes('background:transparent;font:inherit;color:inherit'),
   'v1.5.1 持仓走势等按钮式表头不再 font:inherit 重置字重（与普通表头同为 600 / 22 行高）');
ok(html.includes('.c-title{font-size:var(--ink-fs-title-section)!important;line-height:var(--ink-lh-title-section);font-weight:var(--ink-fw-semibold);letter-spacing:0}')
   && html.includes('.rb-name{ font-size:var(--ink-fs-title-section); font-weight: 600;')
   && html.includes('.rb-amt{ font-size:var(--ink-fs-num); font-weight: 600; text-align: right;')
   && html.includes('.rb-row--recent .rb-name{ font-size:var(--ink-fs-title-section); font-weight: 600;line-height:var(--ink-lh-title-section);}')
   && html.includes('.rb-row--recent .rb-amt{ font-size:var(--ink-fs-num); color: var(--ink-text-primary);line-height:var(--ink-lh-num);}'),
   'v2.1.0 严格字阶：表头 title-section 16 / 600，榜单股票名 list-title 14 / 500，金额 num 16 / 600');
ok(html.includes('.ms-val{font-size:var(--ink-fs-num)!important;line-height:var(--ink-lh-num);font-weight:var(--ink-fw-semibold);letter-spacing:0;font-variant-numeric:tabular-nums}'),
   'v2.1.0 严格字阶：顶栏宽卡三项金额走 num 16 / 600 / 1.25（取消 -2px 偏移）');
ok(html.includes('--dock-cell:calc((100% - 16px) / 5);')
   && html.includes('display:block;left:calc(8px + var(--dock-idx) * var(--dock-cell) + (var(--dock-cell) - 18px) / 2);'),
   'v1.5.1 实体导航滑块扣除左右 8px 内距后按内容区 5 等分定位，短下划线居中于各格');

// ---- 33. 移除 mono 角色 · micro 10.5 -> 11 ----
console.log('\n[33] 移除 mono 角色 · micro 10.5 -> 11（手机 11/15 · 图表轴 11 · 按钮下限 11）');
ok(!html.includes('--ink-fs-mono') && !html.includes('--ink-lh-mono') && !html.includes('.ink-mono{')
   && html.includes('--ink-font-mono: ui-monospace'),
   '已移除 mono 字阶 role（--ink-fs-mono / --ink-lh-mono / .ink-mono），仅保留 --ink-font-mono 字族令牌（inkline v2 同构）');
ok(html.includes('--ink-fs-micro: calc(11px * var(--ink-font-scale));') && html.includes('--ink-lh-micro: 1.25;')
   && html.includes('--ink-fs-caption: calc(12px * var(--ink-font-scale));') && html.includes('--ink-lh-caption: 1.25;'),
   'micro 11 / 1.25、caption 12 / 1.25（inkline 2.1.0 字阶，全部随 --ink-font-scale）');
ok(!html.includes('10.5px') && !html.includes('10.5,') && !html.includes('fsMin=10.5'),
   '全站不再有 10.5 字号（token / 图表轴 / 按钮下限均已清）');
ok(html.includes('const CH_FS = { axis: 11, legend: 11, tip: 11 };')
   && html.includes('轴=micro 11，图例/类目标签=caption 11'),
   'ECharts 轴字号 10.5 -> 11，注释同步');
ok(!html.includes('function fitBtnText') && !html.includes('fsMin=11'),
   'fitBtnText 自动降字号脚本已移除（按钮字号只由 --ink-fs-btn-* 令牌决定）');
ok(html.includes('@media (max-width:360px){ .chart-card table{letter-spacing:-.6px} }'),
   '≤360px 持仓表字距 -.4 -> -.6px，micro 11px 后自然宽 328 ≤ 可用 332');

// ---- 34. 删 40 空角色 · 18/26 统一成 20 ----
console.log('\n[34] 删 display-2xl 40px · 18/26 统一成 20（手机 20/26 · 桌面 22/28）');
ok(!html.includes('--ink-fs-display-2xl') && !html.includes('--ink-lh-display-2xl')
   && !html.includes('.ink-display-2xl{') && !html.includes('--ink-font-display:'),
   '已删除 display-2xl 40px 空角色（token 手机/桌面 + .ink-display-2xl + 无用的 --ink-font-display）');
ok(html.includes('--ink-fs-display-l: calc(18px * var(--ink-font-scale));') && html.includes('--ink-fs-title-page: calc(18px * var(--ink-font-scale));')
   && html.includes('--ink-fs-metric: calc(20px * var(--ink-font-scale));') && html.includes('--ink-fs-metric-lg: calc(24px * var(--ink-font-scale));')
   && html.includes('--ink-fs-title-section: calc(16px * var(--ink-font-scale));')
   && html.includes('--ink-lh-title-page: 1.3;') && html.includes('--ink-lh-title-section: 1.25;'),
   'inkline 2.1.0 字阶：display-xl 34 · display-l 18 · title-page 18 / 1.3 · metric 20 · metric-lg 24 · title-section 16 / 1.25');
ok(!html.includes('--ink-fs-title-page:22px') && !html.includes('--ink-fs-metric:22px')
   && (html.match(/--ink-fs-[a-z0-9-]+:\s*calc\(/g) || []).length >= 12,
   '字阶不再随 ≥840px 自动上浮：12+1 档 role 统一 calc(px * --ink-font-scale)');
ok(html.includes('.topbar{padding-left:10px!important;padding-right:10px!important;gap:4px!important}')
   && html.includes('.top-right{gap:4px!important}') && html.includes('.nav-refresh{margin-left:0!important}'),
   '≤380 顶栏留白 10 / 栏距 4 / 按钮组距 4，360 宽标题与三键不挤压');

// ---- 35. 走势卡：图例移卡片底部 · 左 K线/折线切换 · 右 30/90/全部 ----
console.log('\n[35] 走势卡：图例移卡片底部 · 左 K线/折线切换 · 右 30/90/全部');
ok(html.includes('<div class="chart-tools k-tools">')
   && html.indexOf('id="kType"') > 0 && html.indexOf('id="kType"') < html.indexOf('id="kRange"')
   && html.includes('<div class="range-group k-type" id="kType" role="group" aria-label="走势类型">')
   && html.indexOf('data-type="line">折线走势</button>') < html.indexOf('data-type="k">K线走势</button>'),
   '工具条：左组折线走势在前、K线走势在后（#kType 先于 #kRange），30日/90日/全部 在右');
ok(html.includes('.k-tools{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:2px 0 4px}')
   && html.includes('.k-type{justify-content:flex-start}') && html.includes('.k-range{justify-content:flex-end;margin:0}'),
   '工具条两端对齐：类型组靠卡片左边、区间组靠右');
ok(html.indexOf('id="kchart"') > 0 && html.indexOf('id="kchart"') < html.indexOf('id="kLegend"')
   && html.includes('<div class="k-legend" id="kLegend" data-type="line" aria-label="走势图例">')
   && html.includes('<i class="k-lg-k"></i>累计盈亏') && html.includes('<i class="k-lg-l"></i>盈亏线') && html.includes('<i class="k-lg-z"></i>零轴'),
   '图例移到 #kchart 之后（卡片底部）：累计盈亏 / 盈亏线 / 零轴');
ok(html.includes("let kType = 'line';") && html.includes("kType === 'line'")
   && html.includes("? { name: names[0], type: 'line', data: trend, showSymbol: false, smooth: false,")
   && html.includes("kType = b.dataset.type === 'line' ? 'line' : 'k';")
   && html.includes("const lg = $('kLegend'); if (lg) lg.dataset.type = kType;"),
   'K线 / 折线切换：series[0] 在 candlestick 与 line（收盘 trend）间切换，图例图标随类型变');
ok(html.includes("$('kLegend').style.display = 'none';") && html.includes("$('kLegend').style.display = '';"),
   '空态隐藏图例，有数据时恢复');
ok(html.includes('@media (max-width:345px){\n  .k-tools{gap:4px}\n  .k-tools .range-group{gap:3px}\n}'),
   '≤345 极窄屏：工具条仅收紧间距，字号保持角色令牌（不再降 micro）');

// ---- 36. 坚果云备份折叠 · 设置页去返回 · 双榜修正与行情刷新 ----
console.log('\n[36] 坚果云备份折叠 · 设置页去返回 · 双榜修正与行情刷新');
ok(html.includes('<button class="set-fold" id="nsFold" type="button" aria-expanded="false" aria-controls="nsFoldBody">展开 ▾</button>')
   && html.includes('<div class="set-fold-body" id="nsFoldBody" hidden>')
   && html.includes('.set-fold-body[hidden]{ display:none; }'),
   '坚果云备份可折叠：默认收起，标题右侧「展开 ▾」切换');
ok(html.includes('id="nsRestore">云端恢复</button>') && html.includes('id="nsBackup">立即备份</button>')
   && !html.includes('>从云端恢复</button>'),
   '折叠外只露「云端恢复 / 立即备份」两键，文案「从云端恢复」改为「云端恢复」');
ok(html.includes("localStorage.getItem('pnl_ns_fold_v1') === '1'")
   && html.includes("localStorage.setItem('pnl_ns_fold_v1', open ? '1' : '0')"),
   '折叠状态记忆在 pnl_ns_fold_v1');
ok(!html.includes('id="setClose"') && !html.includes("$('setClose')"), '设置页最底部「返回」按键与事件监听已移除');
ok(html.includes('const rbQuoteFailAt = {};') && html.includes('const RB_FAIL_COOLDOWN = 60000;')
   && !html.includes('rbQuoteTried'),
   '已卖出个股行情失败改为冷却重试（rbQuoteFailAt），不再永久加入 tried 集合');
ok(html.includes('function rbRefreshSold() {')
   && html.includes('const [quotes] = await Promise.all([')
   && html.includes('rbRefreshSold()   // 已卖出个股现价同步刷新，回调/踏空榜不再用旧缓存'),
   '手动刷新 / 更新明细时并行重取已卖出个股现价，覆盖旧缓存');

// ---- 37. 改名价值投资 · 极值标注仅全部+K线 · 回调榜常显 ----
console.log('\n[37] 改名 · 极值标注显隐 · 回调榜常显');
ok(html.includes('<title>价值投资</title>')
   && html.includes('<div class="brand" id="brand" title="长按打开设置页">价值投资</div>')
   && html.includes("brandCombo: '价值投资'")
   && html.includes("a.download = '价值投资_' + stampName() + '.json';"),
   '页面标题去「中枢」（价值投资 / 数据分析 / 股息定投 / 买卖复盘），导出文件名仍为「价值投资」');
ok(html.includes("const showExt = pnl.length && kType === 'k' && kWin === 0;")
   && html.includes('if (showExt) {')
   && html.includes('top: showExt ? 24 : 8'),
   '最高/最低标注仅「全部」+ K线走势显示；折线或 30/90 日不生成标注，grid 顶 24→8');
ok(html.includes("if (oppCard) oppCard.style.display = '';")
   && html.includes("(kind === 'pullback' ? '暂无回调个股' : '暂无踏空个股')")
   && !html.includes("pull.length >= 6 ? '' : 'none'"),
   '回调榜整卡常显（不足 6 条按实际条数），空态分别显示「暂无回调个股 / 暂无踏空个股」');

// ---- 38. 求值卡片新布局（名称 20px 左居中 · 2×2 胶囊均分 · 胶囊同字号）----
console.log('\n[38] 求值卡片：名称上一档 · 2×2 胶囊均分 · 标签数值同字号');
ok(html.includes('.val-row-name{min-width:0;display:flex;align-items:center;justify-content:flex-start;font-family:var(--ink-font-interface);font-size:var(--ink-fs-title-page);line-height:var(--ink-lh-title-page);'),
   '求值卡片股票名称字号 title-section 15 → title-page 20（上一档），单开一行靠左');
ok(html.includes('.val-kv,.val-row-dist{display:flex;align-items:center;justify-content:space-between;') && html.includes('.val-row{display:flex;flex-direction:column;align-items:stretch;row-gap:7px;'),
   '名称单开一行，下方 2×2 胶囊均分整宽（标签靠左、数值靠右）');
ok(html.includes('.val-k,.val-dist-k{') && html.includes('font-size:var(--ink-fs-control);line-height:1;font-weight:400;letter-spacing:0}')
   && html.includes('.val-dist-v{flex:none;font-family:var(--ink-font-metric);font-size:var(--ink-fs-control);')
   && html.includes('.val-count-num,.val-row-num{flex:none;font-family:var(--ink-font-metric);font-size:var(--ink-fs-control);'),
   '胶囊内标签文本与数值统一 control 13px（数值 600 等宽数字，标签 400）');
ok(html.includes("var dst = document.createElement('span'); dst.className = 'val-row-dist';") && html.includes("dk.textContent = distTxt || '距解锁价';") && html.includes("dv.textContent = distVal || '—';"),
   '距解锁价与定投次数作为独立胶囊渲染，无数据时占位「—」保持 2×2 对齐');

// ---- 39. 分析卡片改版（名称独行 · 2×2 胶囊 · 实时股息率 · 距回本价）----
console.log('\n[39] 分析卡片：名称独行 + 2×2 胶囊 · 实时股息率 · 距回本价');
ok(html.includes('function yieldText(code)') && html.includes("(q && d && q.price > 0) ? (d.d / q.price * 100).toFixed(2) + '%' : '—'"), '实时股息率 = 每股分红 ÷ 现价，缺行情或无分红显示「—」');
ok(html.includes("var yl = btn.querySelector('.ana-row-yield');") && html.includes('if (yl) yl.textContent = yieldText(btn.dataset.code);') && html.includes('markKvNa(el); markKvNa(yl); markKvNa(bn);'), '刷新行情时同步重算股息率并联动胶囊缺数据弱化');
ok(html.includes('.ana-row{display:flex;flex-direction:column;align-items:stretch;column-gap:0;row-gap:7px;padding:11px 12px;border-radius:var(--ink-r-lg)}') && html.includes('.ana-row-name{font-size:var(--ink-fs-title-page);line-height:var(--ink-lh-title-page)}') && html.includes('.ana-row-kvs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:0}'), '卡片纵向：名称 title-page 20px 独一行，下方 2×2 均分栅格');
ok(html.includes('.ana-row .ana-kv{grid-area:auto;justify-self:stretch;display:flex;align-items:center;justify-content:space-between;gap:3px;width:auto;height:26px;padding:0 7px;border-radius:var(--ink-r-full);background:var(--ink-cap-bg);white-space:nowrap;overflow:hidden;color:var(--ink-cap-ink)}') && html.includes('.ana-row .ana-k{min-width:0;overflow:hidden;text-overflow:ellipsis;font-family:var(--ink-font-interface);font-size:var(--ink-fs-control);line-height:1;font-weight:400;letter-spacing:0}'), '胶囊结构同求值页：高 26px、内距 0 7px、标签 control 13px 靠左');
ok(html.includes('.ana-row-price,.ana-row-yield,.ana-row-buy-num,.ana-row-diff{flex:none;margin:0;font-family:var(--ink-font-metric);font-size:var(--ink-fs-control);line-height:1;font-weight:600;') && html.includes('.ana-row-price,.ana-row-buy-num{color:var(--ink-cap-val)}') && html.includes('.ana-row-yield{color:var(--ink-cap-pri-ink)}') && html.includes('.ana-row-diff[data-sign="pos"]{color:var(--ink-cap-pos-ink)}'), '数值统一 control 13px 等宽粗体，颜色与求值页一致（市值 cap-val / 股息率主色 / 距离正红负绿）');
ok(html.includes('@media (max-width:330px){\n  .ana-row{padding-left:8px;padding-right:8px;row-gap:5px}') && html.includes('.ana-row .ana-k,.ana-row-price,.ana-row-yield,.ana-row-buy-num,.ana-row-diff{font-size:var(--ink-fs-micro)}'), '≤330 极窄屏降 micro 11px、内距 8px、行距 5px');
ok(html.includes('加入后可查看现价、股息率、0%增速回本价格与价值千金表') && html.includes('分析：数据分析（inkline 版式；自选卡片：名称独行 + 2×2 胶囊'), '空态提示与注释同步新字段');

// ---- 40. 深色 Dock 对比度 ----
console.log('\n[40] 深色 Dock：栏体 / 选中滑块 / 图标对比度');
ok(html.includes('--ink-dock-solid-bg: var(--ink-surface); --ink-dock-solid-pill: var(--ink-accent-soft);')
   && html.includes('--ink-dock-icon-on: var(--ink-accent-text); --ink-dock-label-on: var(--ink-accent-text);')
   && !html.includes('#32343C') && !html.includes('#D2D7FF'),
   '深色 Dock token：栏体 --ink-surface（#242424）/ 滑块 --ink-accent-soft / 选中 --ink-accent-text（inkline v2 双套令牌，旧深灰实底已删）');
ok(!html.includes('body.dark .ink-dock{') && !html.includes('body.dark .ink-dock-pill{') && !html.includes('rgba(160,170,255,.45)'), '深色 Dock 不加高亮边线（无额外描边覆盖，保持纯色层次差异');

// ---- 41. v1.3.48 买卖复盘页独立 · 卡片互换 · 标题去中枢 · Dock 五格 ----
console.log('\n[41] 买卖复盘页独立 · 持仓走势与今日盈亏互换 · 标题去中枢 · Dock 五格');
ok(/<section id="tabReview" role="tabpanel" aria-labelledby="dkReview" hidden>/.test(html), '复盘页 section#tabReview 存在且默认隐藏');
ok(/<button class="ink-dock-item" id="dkReview"[^>]*aria-controls="tabReview"/.test(html), '复盘 Dock 格与复盘页无障碍关联');
ok(html.indexOf('id="tabReview"') < html.indexOf('id="rbOppCard"') && html.indexOf('id="rbOppCard"') < html.indexOf('id="tabReview"') + 4000, '回调榜 / 踏空榜 / 最近调仓三卡已移入复盘页');
ok(html.indexOf('id="comboPanel"') < html.indexOf('id="kCard"') && html.indexOf('id="kCard"') < html.indexOf('id="wfDayCard"') && html.indexOf('id="wfDayCard"') < html.indexOf('id="wfPnlCard"') && html.indexOf('id="wfPnlCard"') < html.indexOf('id="comboPanel"') + 60000, '组合页：持仓走势在今日盈亏上方');
ok(html.includes("A('brand').textContent = page === 'review' ? '买卖复盘'") && html.includes("dockMap() { return { combo: 'dkCombo', review: 'dkReview', analysis: 'dkAnalysis', valuation: 'dkVal', settings: 'dkSettings' }; }") && html.includes("A('tabReview').hidden = (page !== 'review');"), '视图切换支持 review：标题「买卖复盘」、Dock 映射与显隐');
ok(!html.includes('中枢') && html.includes('<title>价值投资</title>'), '页面标题均不含「中枢」');
ok(html.includes('#tabReview{padding:10px 10px 78px}') && html.includes('#tabReview[hidden]{display:none}') && html.includes('body.page-review .brand') && html.includes('body.page-review .time{display:none}'), '复盘页基础样式与顶栏规则（隐藏按键与时间）');
ok(html.includes('<span class="ink-dock-label">复盘</span>') && html.includes('<span class="ink-dock-label">股息</span>') && !html.includes('<span class="ink-dock-label">求值</span>') && html.includes('aria-label="股息" title="股息"'), 'Dock 标签：组合 / 复盘 / 分析 / 股息 / 设置');

// ---- 42. v1.3.48 导航栏选项：悬浮 / 实体 ----
console.log('\n[42] 导航栏选项（悬浮 / 实体）');
ok(html.includes('id="navSeg"') && html.includes('data-nav="float"') && html.includes('data-nav="solid"') && html.includes('悬浮导航栏') && html.includes('实体导航栏'), '设置页新增导航栏选项：悬浮导航栏 / 实体导航栏');
ok(html.includes("nav: 'pnl_navbar_v1'") && html.includes("function normNavMode(m) { return m === 'float' ? 'float' : 'solid'; }") && html.includes('function applyNavbar(m, silent)'), '导航栏模式持久化 pnl_navbar_v1，默认实体');
ok(html.includes("document.body.classList.toggle('nav-solid', mode === 'solid');") && html.includes("[...$('navSeg').querySelectorAll('button')].forEach(b =>\n  b.addEventListener('click', () => applyNavbar(b.dataset.nav)));") && html.includes('applyNavbar(readNavMode(), true);'), '切换写入 body.nav-solid 并绑定按钮，启动即应用');
ok(html.includes('navbar: readNavMode()') && html.includes('if (d.navbar) applyNavbar(d.navbar, true);'), '导出 / 导入包含导航栏模式');
ok(html.includes('body.nav-solid #inkDock{') && html.includes('border-radius:0;') && html.includes('background:var(--ink-nav-bg);box-shadow:none;') && html.includes('body.nav-solid #inkDock .ink-dock-pill{') && html.includes('width:18px;height:3px;border-radius:2px;'), '实体导航栏：贴底通栏、圆角 0、单滑块改为 18×3 短下划线');
ok(html.includes('body.nav-solid #inkDock .ink-dock-item{') && html.includes('flex-direction:column;align-items:center;justify-content:center;gap:2px;') && html.includes('body.nav-solid #inkDock .ink-dock-item::after{') && html.includes('background:var(--ink-nav-on)'), '实体导航栏：图标上 / 文字下，选中项主色粗体 + 短下划线');
ok(html.includes('--ink-nav-bg: #FFFFFF; --ink-nav-line: rgba(26,34,49,.10); --ink-nav-off: #5A677C; --ink-nav-on: var(--ink-accent-text);') && html.includes('--ink-nav-bg: #1C1D21; --ink-nav-line: rgba(237,237,237,.08); --ink-nav-off: #A6A6A6;'), '导航栏明暗 token：栏底 / 顶线 / 未选 / 选中（--ink-accent-text 随主题翻转）');
ok(html.includes('body.nav-solid .app{padding-bottom:calc(65px + 16px + var(--sab,0px))}') && html.includes('body.nav-solid #tabAnalysis .ana-add{bottom:calc(88px + var(--sab,0px))}') && html.includes('@media (max-width: 719.98px), (orientation: portrait){'), '实体导航栏只作用于竖屏 / 窄屏，预留页面底部与 FAB 间距');

// ---- 43. v1.4.1 统计条折叠 · 默认折线 · 最近调仓置顶 · 首卡与组合页同距 ----
console.log('\n[43] 持仓统计折叠 · 折线默认 · 最近调仓置顶 · 各页首卡间距统一');
ok(html.includes('id="kTrendOpen"') && html.includes('id="kTrendMask"') && html.includes('id="kTrendSheet"') && !html.includes('id="statFold"') && !html.includes('id="statStrip"'), '持仓统计条改为「持仓走势」弹窗：走势卡标题点开，移除内联折叠统计');
ok(html.includes('function openTrendSheet()') && html.includes('trendBodyHtml =') && html.includes("tile('持有市值', fmt(s.mv), '', true)") && html.includes("tile('总资产', fmt(a.ta), '', true, true)") && html.includes('暂无买卖记录：到设置页「账本流水导入」批量导入，或点走势卡头「添加明细」逐笔手动添加'), '弹窗内容：持有市值 / 持有成本 / 持有盈亏 / 入金合计 / 总资产 + 区间，空态提示保留');
ok(html.includes('<button class="mini-btn active" type="button" data-type="line">折线走势</button>') && html.includes("let kType = 'line';") && html.includes('<div class="k-legend" id="kLegend" data-type="line" aria-label="走势图例">'), '折线走势 / K线走势互换位置，默认折线走势（图例图标同步折线）');
ok(html.indexOf('id="rbRecentCard"') > 0 && html.indexOf('id="rbRecentCard"') < html.indexOf('id="rbOppCard"') && html.indexOf('id="rbOppCard"') < html.indexOf('id="rbMissCard"'), '复盘页内最近调仓移到最上（最近调仓 → 回调榜单 → 踏空榜单）');
ok(!html.includes('class="ana-head"') && !html.includes('revSub') && !html.includes('valSub') && !html.includes('id="anaTitle"'), '分析 / 股息 / 复盘三页说明行与页内标题移除，首卡直接跟在顶栏下');
ok(html.includes('.time-line{display:flex;align-items:center;gap:6px;min-width:0}') && html.includes('body.page-analysis .time-line #anaState,\nbody.page-valuation .time-line #valState{display:inline-flex}'), '状态胶囊内嵌顶栏时间行，仅分析 / 股息页显示');
ok(html.includes("function valTimeLabel() { return st.lastAt ? '股息 · 更新 ' + hmText(st.lastAt) : '股息 · 待刷新'; }"), '股息时间标签保留');
ok(html.includes('#tabReview{padding:10px 10px 78px}') && html.includes('#tabAnalysis{padding:10px 10px 78px}') && html.includes('#tabValuation{padding:10px}') && html.includes('#setMask{display:none;padding:10px}') && html.includes('.content { padding: 10px; }'), '各页容器顶部内距 10px 与组合页一致（标题到首卡同距）');


// ---- 33. inkline 2.1.0 严格对齐：字阶 / 行高倍数 / 字距 0 / 按钮三档 ----
console.log('\n[33] inkline 2.1.0 字阶与按钮三档');
ok(html.includes('html{ font-size:100%; -webkit-text-size-adjust:100%; }'), '根字号解耦：html 恒 100%（16px），不再锁 14px');
ok(html.includes('--ink-fs-display-xl: calc(34px * var(--ink-font-scale));') && html.includes('--ink-lh-display-xl: 1.25;'), 'display-xl 34 / 1.25');
ok(html.includes('--ink-fs-title-root: calc(23px * var(--ink-font-scale));') && html.includes('--ink-lh-title-root: 1.3;'), '2.1.0 新增 title-root 23 / 1.3');
ok(html.includes('--ink-fs-title-md: var(--ink-fs-body-lg);') && html.includes('--ink-lh-title-md: 1.25;'), '2.1.0 新增 title-md 15 / 1.25');
ok(html.includes('--ink-fs-dialog-body: var(--ink-fs-body);') && html.includes('--ink-lh-dialog-body: 1.6;'), '2.1.0 新增 dialog-body 14 / 1.6');
ok(html.includes('--ink-fs-tag: calc(10px * var(--ink-font-scale));') && html.includes('--ink-lh-tag: 1.2;'), '2.1.0 新增 tag 10 / 1.2');
ok(html.includes('--ink-fs-btn-lg: calc(13px * var(--ink-font-scale));') && html.includes('--ink-fs-btn-md: calc(13px * var(--ink-font-scale));') && html.includes('--ink-fs-btn-sm: calc(12px * var(--ink-font-scale));'), '按钮三档文字令牌 btn-lg / md 13、btn-sm 12');
ok(html.includes('.ink-title-root{') && html.includes('.ink-title-lg{') && html.includes('.ink-title-card{') && html.includes('.ink-title-md{')
   && html.includes('.ink-list-title{') && html.includes('.ink-input-text{') && html.includes('.ink-amount{') && html.includes('.ink-dialog-body{') && html.includes('.ink-tag{'),
   '2.1.0 新增 9 个语义角色类全部存在');
ok(html.includes('.ink-list-title{font-family:var(--ink-font-interface);font-size:var(--ink-fs-body);line-height:1.3;font-weight:var(--ink-fw-medium);letter-spacing:0;color:var(--ink-text-primary)}'), '列表主标题 14 / 500 / 1.3');
ok(html.includes('.ink-micro{font-family:var(--ink-font-interface);font-size:var(--ink-fs-micro);line-height:var(--ink-lh-micro);font-weight:var(--ink-fw-regular);letter-spacing:0;color:var(--ink-text-tertiary)}'), 'micro 降为 w400 + tertiary 默认色');
ok(html.includes('.ink-display-xl{font-family:var(--ink-font-metric);font-size:var(--ink-fs-display-xl);line-height:var(--ink-lh-display-xl);font-weight:var(--ink-fw-semibold);letter-spacing:0;'), 'display-xl 改 w600 + 字距 0');
ok(html.includes('.ink-caption{font-family:var(--ink-font-interface);font-size:var(--ink-fs-caption);line-height:var(--ink-lh-caption);font-weight:var(--ink-fw-regular);letter-spacing:0;color:var(--ink-text-secondary)}'), 'caption 自带 secondary 默认色');
ok(!/font-weight\s*:\s*700/.test(html), '全站不再出现 font-weight:700（常规标题与金额一律 w600 及以下）');
ok(!/font-size\s*:\s*calc\(/.test(html) && !/calc\(var\(--ink-fs-[a-z0-9-]+\)\s*[-+]/.test(html), '字阶不再有 calc(… - Npx) 偏移（严格令牌值）');
const lsHits = html.match(/letter-spacing\s*:\s*(?!0[;}])[^;}]+/g) || [];
ok(lsHits.length === 1 && lsHits[0].includes('-.6px'), '字距统一 0（仅保留 ≤360px 持仓表 -.6px 的列宽兜底）');
// 中档按键（默认 .ink-btn）：44 / 8px 16px / 13 500 / 1.25 / r14
ok(html.includes('.ink-btn{\n  position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;\n  height:auto;min-width:0;max-width:100%;min-height:max(var(--ink-hit),var(--ink-h-lg));margin:0;padding:8px 16px;'), '.ink-btn 中档几何：min-height max(44, h-lg) / padding 8px 16px / r-md');
ok(html.includes('font-family:var(--ink-font-interface);font-size:var(--ink-fs-btn-md);line-height:var(--ink-lh-btn-md);font-weight:var(--ink-fw-medium);letter-spacing:0;'), '.ink-btn 中档文字：13 / 1.25 / 500 / ls 0');
ok(html.includes('.ink-btn--solid{background:var(--ink-accent);border-color:transparent;color:var(--ink-on-accent)}'), '--solid 只改颜色（不再自带字号字重）');
ok(html.includes('.ink-btn--lg{min-height:max(48px,var(--ink-h-xl));min-width:120px;padding:10px 20px;gap:8px;'), '大档 .ink-btn--lg：≥48 / min-width 120 / 10px 20px');
ok(html.includes('.ink-btn--sm{min-height:34px;min-width:36px;padding:6px 10px;gap:4px;border-radius:var(--ink-r-sm);font-size:var(--ink-fs-btn-sm);'), '小档 .ink-btn--sm：34 视觉壳 / 6px 10px / r-sm / 12');
ok(html.includes('.ink-btn.ink-btn--sm::before{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--ink-hit));height:max(100%,var(--ink-hit));'), '小按钮 ::before 把有效热区扩到 44×44');
// 业务按键统一中档
ok(html.includes('.tab,.mini-btn,.btn,.ghost-btn,.ok-btn,.nav-upd{\n  position:relative;height:auto;min-width:0;max-width:100%;min-height:max(var(--ink-hit),var(--ink-h-lg));padding:8px 16px;border-radius:var(--ink-r-md);\n  font-size:var(--ink-fs-btn-md);line-height:var(--ink-lh-btn-md);font-weight:var(--ink-fw-medium);letter-spacing:0;'), '业务按键统一中档：44 / 8px 16px / r14 / 13 500 1.25');
ok(html.includes('.k-tools .mini-btn{min-height:34px;min-width:36px;padding:6px 10px;border-radius:var(--ink-r-sm);font-size:var(--ink-fs-btn-sm)!important;'), '图表工具条 5 键走小档（34 视觉壳 / 12 500 / r10 / 44 热区），单行不折行');
ok(html.includes('.k-tools .range-group .mini-btn.active{font-weight:var(--ink-fw-medium)}'), '工具条选中键同为 500（与未选一致）');
// 业务字阶严格对齐
ok(html.includes('.c-title{font-size:var(--ink-fs-title-section)!important;line-height:var(--ink-lh-title-section);font-weight:var(--ink-fw-semibold);letter-spacing:0}'), '卡片标题 16 / 600 / 1.25（title-card）');
ok(html.includes('.m-val{font-size:var(--ink-fs-metric)!important;line-height:var(--ink-lh-metric);font-weight:var(--ink-fw-semibold);letter-spacing:0;font-variant-numeric:tabular-nums}'), '指标卡数值 metric 20 / 600 / 1.25（≥600px 升 metric-lg 24）');
ok(html.includes('.rb-name,.rb-row--recent .rb-name,.wf-list .wf-name{font-size:var(--ink-fs-body)!important;line-height:1.3;font-weight:var(--ink-fw-medium);letter-spacing:0}'), '榜单 / 盈亏条列表主标题 14 / 500 / 1.3');
ok(html.includes('.rb-amt,.rb-row--recent .rb-amt,.wf-list .wf-amt{font-size:var(--ink-fs-num)!important;line-height:var(--ink-lh-num);font-weight:var(--ink-fw-semibold);letter-spacing:0;font-variant-numeric:tabular-nums}'), '榜单 / 盈亏条金额 16 / 600 / 1.25');
ok(html.includes('.ink-sheet .ink-title-page,.sheet h3{font-size:var(--ink-fs-title-card);line-height:var(--ink-lh-title-card);font-weight:var(--ink-fw-semibold);letter-spacing:0}'), '弹层标题 title-card 16 / 600 / 1.25');

// 夜间模式：分析 / 股息卡片胶囊黑底白字（派生令牌在 body.dark 重解析，避免继承 :root 日间值）
ok(/body\.dark\{[\s\S]*?--ink-cap-bg: var\(--ink-canvas\);/.test(html),
   '夜间模式 body.dark 重声明 --ink-cap-bg: var(--ink-canvas)，胶囊随页面底色变黑底（不再继承 :root 日间白底）');
ok(/body\.dark\{[\s\S]*?--ink-cap-pri-ink: var\(--ink-accent-text\);/.test(html),
   '夜间模式 body.dark 重声明 --ink-cap-pri-ink，股息率 / 主色数值走暗色主色文字（#878ED3）');
ok(/body\.dark\{[\s\S]*?--ink-primary-ink: var\(--ink-accent-text\);/.test(html),
   '夜间模式 body.dark 重声明 --ink-primary-ink，详情分级 / 档位选中主色文字同步暗色主色');
ok(/body\.dark\{[\s\S]*?--ink-cap-ink: #B9C6E0; --ink-cap-val: #F2F6FF;/.test(html)
   && html.includes('.ana-row .ana-kv{grid-area:auto;justify-self:stretch;display:flex;align-items:center;justify-content:space-between;gap:3px;width:auto;height:26px;padding:0 7px;border-radius:var(--ink-r-full);background:var(--ink-cap-bg)')
   && html.includes('.val-kv,.val-row-dist{display:flex;align-items:center;justify-content:space-between;gap:3px;min-width:0;height:26px;padding:0 7px;border-radius:var(--ink-r-full);background:var(--ink-cap-bg)'),
   '分析 / 股息两页胶囊同走 --ink-cap-bg（夜 #000000 底 + #F2F6FF 白字），卡片底色同其他页 --ink-surface（夜 #242424）');

console.log('\n结果：%d 通过，%d 失败', pass, fail);
process.exit(fail ? 1 : 0);

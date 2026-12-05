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
ok(html.includes("'#1e2733'") && html.includes("'#0a0f15'"), '浅/深状态栏配色与顶栏一致');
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
ok(/bar\.style\.display = list\.length > 1 \? '' : 'none'/.test(html), '单页面时隐藏页面切换条');
ok(html.includes("key: 'schloss', name: '施洛斯A股指数', builtin: false, visible: false"), '默认页面只显示同花顺账本');
const ledgerJava = fs.readFileSync(path.join(V, '..', 'src', 'android', 'app', 'src', 'com', 'pnlboard', 'pnlhub', 'LedgerWebActivity.java'), 'utf8');
ok(ledgerJava.includes('setUserAgentString') && ledgerJava.includes('Windows NT 10.0'),
   '内置账本浏览器固定桌面 UA（移动端禁用导出）');
ok(ledgerJava.includes('PnlLedgerHook.deliver') && ledgerJava.includes('fetchBlob'),
   'blob 导出文件在 WebView 内读回并自动导入');
ok(!ledgerJava.includes('该文件由页面临时生成'), '不再拒绝页面临时生成的导出文件');
ok(/function renderTabs\(/.test(html), '动态页签渲染函数存在');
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

console.log('\n结果：%d 通过，%d 失败', pass, fail);
process.exit(fail ? 1 : 0);

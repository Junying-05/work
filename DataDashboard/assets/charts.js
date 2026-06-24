(function () {
  'use strict';

  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();
  var bg2 = style.getPropertyValue('--bg2').trim();
  var palette = [accent, accent2, accent + '99', accent2 + '99', muted];

  var rawRows = [];
  var filteredRows = [];
  var charts = {};

  var sampleRows = [
    { date: '2026-02-03', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Kismile Indoor Grill', commissionRate: 10, creator: 'Kaban Family', asin: 'B0FWJCPHRV', spend: 160, clicks: 410, orders: 28, sales: 1880, store: 'AL-US', sku: 'CM8045', category: '咖啡机', remark: '2月主推', influencer: 'Kaban Family' },
    { date: '2026-02-12', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Kismile Indoor Grill', commissionRate: 10, creator: 'Home Bites', asin: 'B0FWJCPHRV', spend: 210, clicks: 520, orders: 35, sales: 2360, store: 'AL-US', sku: 'CM8045', category: '咖啡机', remark: '短视频转化好', influencer: 'Home Bites' },
    { date: '2026-02-18', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Air Fryer Push', commissionRate: 12, creator: 'Kitchen Mom', asin: 'B0AIR2026', spend: 330, clicks: 720, orders: 44, sales: 3100, store: 'BK-US', sku: 'AF2201', category: '空气炸锅', remark: '高客单', influencer: 'Kitchen Mom' },
    { date: '2026-03-02', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Kismile Indoor Grill', commissionRate: 10, creator: 'Kaban Family', asin: 'B0FWJCPHRV', spend: 260, clicks: 820, orders: 62, sales: 4410, store: 'AL-US', sku: 'CM8045', category: '咖啡机', remark: '3月放量', influencer: 'Kaban Family' },
    { date: '2026-03-05', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Kismile Indoor Grill', commissionRate: 10, creator: 'Home Bites', asin: 'B0FWJCPHRV', spend: 220, clicks: 610, orders: 55, sales: 3890, store: 'AL-US', sku: 'CM8045', category: '咖啡机', remark: '转化提升', influencer: 'Home Bites' },
    { date: '2026-03-08', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Cookware Bundle', commissionRate: 8, creator: 'Ava Cooks', asin: 'B0PAN333', spend: 90, clicks: 300, orders: 40, sales: 1680, store: 'AL-US', sku: 'PAN333', category: '厨具', remark: '低花费高转化', influencer: 'Ava Cooks' },
    { date: '2026-03-12', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Air Fryer Push', commissionRate: 12, creator: 'Kitchen Mom', asin: 'B0AIR2026', spend: 520, clicks: 980, orders: 58, sales: 4040, store: 'BK-US', sku: 'AF2201', category: '空气炸锅', remark: '佣金偏高', influencer: 'Kitchen Mom' },
    { date: '2026-03-17', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Mini Blender', commissionRate: 9, creator: 'Fit Daily', asin: 'B0BLEND66', spend: 140, clicks: 470, orders: 38, sales: 2050, store: 'CN-US', sku: 'BL660', category: '搅拌机', remark: '新品测试', influencer: 'Fit Daily' },
    { date: '2026-03-21', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Mini Blender', commissionRate: 9, creator: 'Fit Daily', asin: 'B0BLEND66', spend: 260, clicks: 380, orders: 18, sales: 980, store: 'CN-US', sku: 'BL660', category: '搅拌机', remark: '转化异常下降', influencer: 'Fit Daily' },
    { date: '2026-03-25', country: 'United States', status: 'DELIVERING', currency: 'USD', campaign: 'Kismile Indoor Grill', commissionRate: 10, creator: 'Kaban Family', asin: 'B0FWJCPHRV', spend: 0, clicks: 1, orders: 2, sales: 0, store: 'AL-US', sku: 'CM8045', category: '咖啡机', remark: '样例零销售', influencer: 'Kaban Family' }
  ].map(normalizeRecord);

  var els = {};
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    [
      'fileInput', 'useSampleBtn', 'exportHtmlBtn', 'loadStatus', 'startDate', 'endDate', 'periodSelect',
      'storeSearch', 'asinSearch', 'skuSearch', 'categorySearch', 'creatorSearch', 'influencerSearch',
      'storeSelect', 'asinSelect', 'categorySelect', 'applyFiltersBtn', 'resetFiltersBtn', 'filterStatus',
      'overviewKpis', 'productKpis', 'influencerKpis', 'summaryInsights', 'decisionItems', 'dataRangePill',
      'baseStart', 'baseEnd', 'compareStart', 'compareEnd', 'compareDimension', 'applyCompareBtn', 'febMarBtn',
      'skuProfitTable', 'compareTable', 'detailTable'
    ].forEach(function (id) { els[id] = document.getElementById(id); });

    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { switchTab(btn.dataset.tab); });
    });
    els.fileInput.addEventListener('change', handleFile);
    els.useSampleBtn.addEventListener('click', function () { loadRows(sampleRows, '已载入示例数据，可直接体验筛选、图表和结论。'); });
    els.applyFiltersBtn.addEventListener('click', applyFiltersAndRender);
    els.resetFiltersBtn.addEventListener('click', resetFilters);
    els.periodSelect.addEventListener('change', applyFiltersAndRender);
    els.applyCompareBtn.addEventListener('click', renderCompare);
    els.febMarBtn.addEventListener('click', setFebMarCompare);
    els.exportHtmlBtn.addEventListener('click', exportSnapshot);
    ['storeSearch', 'asinSearch', 'skuSearch', 'categorySearch', 'creatorSearch', 'influencerSearch'].forEach(function (id) {
      els[id].addEventListener('keydown', function (e) { if (e.key === 'Enter') applyFiltersAndRender(); });
    });
    loadRows(sampleRows, '已自动载入示例数据。导入你的 Excel 后会替换为真实数据。');
  }

  function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === tab); });
    document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + tab); });
    setTimeout(resizeAll, 60);
  }

  function handleFile(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    setStatus('正在读取文件：' + file.name + '，大文件可能需要几十秒。');
    var reader = new FileReader();
    reader.onload = function (evt) {
      setTimeout(function () {
        try {
          var data = new Uint8Array(evt.target.result);
          var wb = XLSX.read(data, { type: 'array', cellDates: true, dense: false });
          var sheet = wb.Sheets[wb.SheetNames[0]];
          var json = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });
          var rows = json.map(normalizeRecord).filter(function (r) { return r.date || r.asin || r.sku || r.store; });
          loadRows(rows, '已导入 ' + file.name + '，有效行数 ' + rows.length.toLocaleString('zh-CN') + '。');
        } catch (err) {
          setStatus('解析失败：' + err.message + '。请确认文件为 xlsx/xls/csv/tsv，且第一行是字段名。');
        }
      }, 50);
    };
    reader.readAsArrayBuffer(file);
  }

  function normalizeRecord(row) {
    var get = getter(row);
    var date = parseDate(get(['Date', '日期', 'date']));
    var spend = toNum(get(['Spend', '花费', 'Cost', 'cost']));
    var clicks = toNum(get(['Clicks', '点击', 'Click', 'click']));
    var orders = toNum(get(['Orders', '订单量', '订单', 'Order', 'order']));
    var sales = toNum(get(['Sales', '销售额', 'Revenue', 'GMV', 'sales']));
    var creator = clean(get(['Creator Name', 'creator name', 'Creator', '达人', '红人']));
    var influencer = clean(get(['亚马逊关联视频合作红人', 'Amazon Influencer', 'Influencer', '合作红人', '关联视频合作红人'])) || creator;
    return {
      date: date,
      dateText: date ? fmtDate(date) : '',
      country: clean(get(['Country', '国家'])),
      status: clean(get(['Status', '状态'])),
      currency: clean(get(['Currency', '币种'])) || 'USD',
      campaign: clean(get(['Campaign Name', 'Campaign', '活动名称'])),
      subtitle: clean(get(['Campaign Subtitle', 'Campaign Subtitle ', '活动副标题'])),
      commissionRate: toNum(get(['Commission Rate', 'Commission', '佣金率'])),
      budget: toNum(get(['Campaign Budget', 'Budget', '预算'])),
      creator: creator || '未填写',
      asin: clean(get(['ASIN', 'asin'])) || '未填写',
      spend: spend,
      clicks: clicks,
      orders: orders,
      sales: sales,
      store: clean(get(['店铺', 'Store', 'Shop', '店铺名称'])) || '未填写',
      sku: clean(get(['SKU', 'sku'])) || '未填写',
      category: clean(get(['品类', 'Category', '类目'])) || '未填写',
      remark: clean(get(['备注', 'Remark', 'Notes'])),
      influencer: influencer || '未填写'
    };
  }

  function getter(row) {
    var map = {};
    Object.keys(row || {}).forEach(function (k) { map[String(k).trim().toLowerCase()] = row[k]; });
    return function (names) {
      for (var i = 0; i < names.length; i++) {
        var key = String(names[i]).trim().toLowerCase();
        if (Object.prototype.hasOwnProperty.call(map, key)) return map[key];
      }
      return '';
    };
  }

  function parseDate(v) {
    if (!v && v !== 0) return null;
    if (v instanceof Date && !isNaN(v)) return stripTime(v);
    if (typeof v === 'number') return stripTime(new Date(Math.round((v - 25569) * 86400 * 1000)));
    var s = String(v).trim();
    if (!s) return null;
    var m = s.match(/^(\d{1,2})[-\s/]([A-Za-z]{3,})[-\s/](\d{2,4})$/);
    if (m) {
      var months = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, sept:8, oct:9, nov:10, dec:11 };
      var y = Number(m[3].length === 2 ? '20' + m[3] : m[3]);
      return stripTime(new Date(y, months[m[2].slice(0,3).toLowerCase()], Number(m[1])));
    }
    var d = new Date(s.replace(/\./g, '/'));
    return isNaN(d) ? null : stripTime(d);
  }

  function stripTime(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function toNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var s = String(v == null ? '' : v).replace(/,/g, '').replace(/%/g, '').replace(/[^\d.\-]/g, '');
    var n = Number(s);
    return isFinite(n) ? n : 0;
  }
  function fmtDate(d) { return d ? d.toISOString().slice(0, 10) : ''; }
  function money(n) { return '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
  function num(n) { return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 0 }); }
  function pct(n) { return isFinite(n) ? (n * 100).toFixed(1) + '%' : '0.0%'; }
  function ratio(n) { return isFinite(n) ? n.toFixed(2) : '0.00'; }

  function loadRows(rows, message) {
    rawRows = rows.slice();
    populateFilters(rawRows);
    setDateDefaults(rawRows);
    setCompareDefaults(rawRows);
    setStatus(message);
    applyFiltersAndRender();
  }

  function setStatus(message) { els.loadStatus.textContent = message; }

  function setDateDefaults(rows) {
    var dates = rows.map(function (r) { return r.date; }).filter(Boolean).sort(function (a, b) { return a - b; });
    if (!dates.length) return;
    els.startDate.value = fmtDate(dates[0]);
    els.endDate.value = fmtDate(dates[dates.length - 1]);
  }

  function setCompareDefaults(rows) {
    var dates = rows.map(function (r) { return r.date; }).filter(Boolean).sort(function (a, b) { return a - b; });
    if (!dates.length) return;
    var minY = dates[0].getFullYear();
    els.baseStart.value = fmtDate(new Date(minY, 2, 1));
    els.baseEnd.value = fmtDate(new Date(minY, 2, 31));
    els.compareStart.value = fmtDate(new Date(minY, 1, 1));
    els.compareEnd.value = fmtDate(new Date(minY, 1, 28));
  }

  function populateFilters(rows) {
    fillSelect(els.storeSelect, unique(rows, 'store'));
    fillSelect(els.asinSelect, unique(rows, 'asin').slice(0, 600));
    fillSelect(els.categorySelect, unique(rows, 'category'));
  }

  function fillSelect(select, values) {
    select.innerHTML = values.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join('');
  }

  function unique(rows, key) {
    return Array.from(new Set(rows.map(function (r) { return r[key]; }).filter(Boolean))).sort(function (a, b) { return String(a).localeCompare(String(b), 'zh-CN'); });
  }

  function selected(select) {
    return Array.from(select.selectedOptions).map(function (o) { return o.value; });
  }

  function makeKeywords(s) {
    return String(s || '').split(/[,，\n]/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
  }

  function matchKeyword(value, keywords) {
    if (!keywords.length) return true;
    var text = String(value || '').toLowerCase();
    return keywords.some(function (k) { return text.indexOf(k) >= 0; });
  }

  function applyFiltersAndRender() {
    var sDate = els.startDate.value ? new Date(els.startDate.value) : null;
    var eDate = els.endDate.value ? new Date(els.endDate.value) : null;
    var stores = selected(els.storeSelect);
    var asins = selected(els.asinSelect);
    var categories = selected(els.categorySelect);
    var kw = {
      store: makeKeywords(els.storeSearch.value),
      asin: makeKeywords(els.asinSearch.value),
      sku: makeKeywords(els.skuSearch.value),
      category: makeKeywords(els.categorySearch.value),
      creator: makeKeywords(els.creatorSearch.value),
      influencer: makeKeywords(els.influencerSearch.value)
    };
    filteredRows = rawRows.filter(function (r) {
      if (sDate && (!r.date || r.date < sDate)) return false;
      if (eDate && (!r.date || r.date > eDate)) return false;
      if (stores.length && stores.indexOf(r.store) < 0) return false;
      if (asins.length && asins.indexOf(r.asin) < 0) return false;
      if (categories.length && categories.indexOf(r.category) < 0) return false;
      return matchKeyword(r.store, kw.store) && matchKeyword(r.asin, kw.asin) && matchKeyword(r.sku, kw.sku) &&
        matchKeyword(r.category, kw.category) && matchKeyword(r.creator, kw.creator) && matchKeyword(r.influencer, kw.influencer);
    });
    renderAll();
  }

  function resetFilters() {
    ['storeSearch', 'asinSearch', 'skuSearch', 'categorySearch', 'creatorSearch', 'influencerSearch'].forEach(function (id) { els[id].value = ''; });
    [els.storeSelect, els.asinSelect, els.categorySelect].forEach(function (sel) { Array.from(sel.options).forEach(function (o) { o.selected = false; }); });
    setDateDefaults(rawRows);
    applyFiltersAndRender();
  }

  function renderAll() {
    var total = summarize(filteredRows);
    renderKpis('overviewKpis', total);
    renderKpis('productKpis', total);
    renderKpis('influencerKpis', total);
    els.filterStatus.textContent = '筛选后 ' + filteredRows.length.toLocaleString('zh-CN') + ' 行，销售额 ' + money(total.sales) + '，订单 ' + num(total.orders) + '。';
    els.dataRangePill.textContent = dateRangeText(filteredRows);
    renderInsights(filteredRows);
    renderOverviewCharts(filteredRows);
    renderProductCharts(filteredRows);
    renderInfluencerCharts(filteredRows);
    renderSkuProfit(filteredRows);
    renderDetailTable(filteredRows.slice(0, 1000));
    renderCompare();
  }

  function summarize(rows) {
    var t = rows.reduce(function (a, r) {
      a.sales += r.sales; a.orders += r.orders; a.clicks += r.clicks; a.spend += r.spend;
      return a;
    }, { sales: 0, orders: 0, clicks: 0, spend: 0 });
    t.commission = t.sales ? t.spend / t.sales : 0;
    t.roi = t.spend ? t.sales / t.spend : 0;
    t.cvr = t.clicks ? t.orders / t.clicks : 0;
    t.profit = t.sales - t.spend;
    return t;
  }

  function renderKpis(id, t) {
    document.getElementById(id).innerHTML = [
      kpi('销售额', money(t.sales), '筛选范围 Sales 合计'),
      kpi('订单量', num(t.orders), '筛选范围 Orders 合计'),
      kpi('点击', num(t.clicks), '筛选范围 Clicks 合计'),
      kpi('花费', money(t.spend), '筛选范围 Spend 合计'),
      kpi('佣金比例', pct(t.commission), 'Spend / Sales')
    ].join('');
  }

  function kpi(label, value, delta) {
    return '<div class="kpi"><div class="label">' + label + '</div><div class="value">' + value + '</div><div class="delta">' + delta + '</div></div>';
  }

  function renderOverviewCharts(rows) {
    var period = els.periodSelect.value;
    var trend = groupPeriod(rows, period);
    lineBar('chartSalesTrend', trend.keys, trend.sales, trend.orders, '销售额', '订单量');
    singleLine('chartCommissionTrend', trend.keys, trend.commission.map(function (x) { return +(x * 100).toFixed(2); }), '佣金比例 %');
    var stores = groupRows(rows, 'store');
    comboBarLine('chartStorePerformance', stores.slice(0, 30), '店铺', true);
    var cats = groupRows(rows, 'category');
    comboBarLine('chartCategoryPerformance', cats.slice(0, 30), '品类', true);
    horizontalBar('chartAsinTop', groupRows(rows, 'asin').slice(0, 10), 'sales', '销售额');
    var weekly = groupPeriod(rows, 'week');
    singleLine('chartWeeklyTrend', weekly.keys, weekly.sales, '周度销售额');
  }

  function renderProductCharts(rows) {
    var cats = groupRows(rows, 'category');
    comboBarLine('chartCategoryRank', cats.slice(0, 20), '品类', false);
    horizontalBar('chartCategoryCommissionRank', cats.filter(hasSales).sort(byCommission).slice(0, 20), 'commissionPct', '佣金比例 %');
    var asins = groupRows(rows, 'asin');
    shareBar('chartAsinSalesRank', asins.slice(0, 10), 'ASIN');
    horizontalBar('chartAsinCommissionRank', asins.filter(hasSales).sort(byCommission).slice(0, 10), 'commissionPct', '佣金比例 %');
    var skus = groupRows(rows, 'sku');
    shareBar('chartSkuSalesRank', skus.slice(0, 10), 'SKU');
    horizontalBar('chartSkuCommissionRank', skus.filter(hasSales).sort(byCommission).slice(0, 10), 'commissionPct', '佣金比例 %');
  }

  function renderInfluencerCharts(rows) {
    var inf = groupRows(rows, 'influencer');
    horizontalBar('chartInfluencerTop', inf.slice(0, 20), 'sales', '销售额');
    scatterEfficiency('chartInfluencerEfficiency', inf.filter(function (d) { return d.spend > 0 || d.clicks > 0; }).slice(0, 40));
    horizontalBar('chartInfluencerAsin', groupRows(rows, 'asin').slice(0, 15), 'sales', '销售额');
    stackedSimple('chartInfluencerSkuCategory', groupRows(rows, 'sku').slice(0, 12), groupRows(rows, 'category').slice(0, 12));
  }

  function groupPeriod(rows, period) {
    var m = new Map();
    rows.forEach(function (r) {
      if (!r.date) return;
      var key = periodKey(r.date, period);
      if (!m.has(key)) m.set(key, []);
      m.get(key).push(r);
    });
    var keys = Array.from(m.keys()).sort();
    var sales = [], orders = [], commission = [];
    keys.forEach(function (k) {
      var t = summarize(m.get(k));
      sales.push(+t.sales.toFixed(2));
      orders.push(+t.orders.toFixed(0));
      commission.push(t.commission);
    });
    return { keys: keys, sales: sales, orders: orders, commission: commission };
  }

  function periodKey(d, period) {
    var y = d.getFullYear();
    if (period === 'year') return String(y);
    if (period === 'month') return y + '-' + pad(d.getMonth() + 1);
    if (period === 'week') return y + '-W' + pad(weekNo(d));
    return fmtDate(d);
  }

  function weekNo(d) {
    var date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  }
  function pad(n) { return String(n).padStart(2, '0'); }

  function groupRows(rows, key) {
    var m = new Map();
    rows.forEach(function (r) {
      var k = r[key] || '未填写';
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    });
    return Array.from(m.entries()).map(function (kv) {
      var t = summarize(kv[1]);
      return { name: kv[0], rows: kv[1].length, sales: t.sales, orders: t.orders, clicks: t.clicks, spend: t.spend, commission: t.commission, commissionPct: +(t.commission * 100).toFixed(2), roi: t.roi, cvr: t.cvr, profit: t.profit };
    }).sort(function (a, b) { return b.sales - a.sales; });
  }

  function hasSales(d) { return d.sales > 0; }
  function byCommission(a, b) { return b.commission - a.commission; }

  function baseOption() {
    return {
      color: palette,
      animation: false,
      tooltip: { trigger: 'axis', appendToBody: true },
      legend: { textStyle: { color: muted } },
      grid: { left: 70, right: 40, top: 48, bottom: 60, containLabel: true },
      xAxis: { axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } }, splitLine: { lineStyle: { color: rule } } },
      yAxis: { axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } }, splitLine: { lineStyle: { color: rule } } }
    };
  }

  function chart(id, option) {
    var el = document.getElementById(id);
    if (!el) return;
    if (charts[id]) charts[id].dispose();
    charts[id] = echarts.init(el, null, { renderer: 'svg' });
    charts[id].setOption(option);
  }

  function lineBar(id, keys, sales, orders, n1, n2) {
    var opt = baseOption();
    opt.xAxis = Object.assign(opt.xAxis, { type: 'category', data: keys });
    opt.yAxis = [
      Object.assign({}, opt.yAxis, { type: 'value', name: n1 }),
      { type: 'value', name: n2, axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } }, splitLine: { show: false } }
    ];
    opt.series = [
      { name: n1, type: 'line', smooth: true, data: sales, areaStyle: { opacity: .12 }, symbolSize: 6 },
      { name: n2, type: 'bar', yAxisIndex: 1, data: orders, barMaxWidth: 28 }
    ];
    chart(id, opt);
  }

  function singleLine(id, keys, data, name) {
    var opt = baseOption();
    opt.xAxis = Object.assign(opt.xAxis, { type: 'category', data: keys });
    opt.yAxis = Object.assign(opt.yAxis, { type: 'value' });
    opt.series = [{ name: name, type: 'line', smooth: true, data: data, areaStyle: { opacity: .12 }, symbolSize: 6 }];
    chart(id, opt);
  }

  function comboBarLine(id, data, label, rotate) {
    var opt = baseOption();
    opt.tooltip = { trigger: 'axis', appendToBody: true };
    opt.xAxis = Object.assign(opt.xAxis, { type: 'category', data: data.map(function (d) { return d.name; }), axisLabel: { color: muted, rotate: rotate ? 35 : 0, interval: 0 } });
    opt.yAxis = [
      Object.assign({}, opt.yAxis, { type: 'value', name: '销售额/订单' }),
      { type: 'value', name: '佣金比例%', axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } }, splitLine: { show: false } }
    ];
    opt.series = [
      { name: label + '销售额', type: 'bar', data: data.map(function (d) { return +d.sales.toFixed(2); }), barMaxWidth: 26 },
      { name: label + '订单', type: 'bar', data: data.map(function (d) { return d.orders; }), barMaxWidth: 26 },
      { name: label + '佣金比例%', type: 'line', yAxisIndex: 1, data: data.map(function (d) { return d.commissionPct; }), symbolSize: 6 }
    ];
    chart(id, opt);
  }

  function horizontalBar(id, data, metric, name) {
    data = data.slice().reverse();
    var opt = baseOption();
    opt.grid.left = 120;
    opt.xAxis = Object.assign(opt.xAxis, { type: 'value' });
    opt.yAxis = Object.assign(opt.yAxis, { type: 'category', data: data.map(function (d) { return d.name; }), axisLabel: { color: muted, width: 110, overflow: 'truncate' } });
    opt.series = [{ name: name, type: 'bar', data: data.map(function (d) { return +Number(d[metric] || 0).toFixed(2); }), barMaxWidth: 22, label: { show: true, position: 'right', color: ink } }];
    chart(id, opt);
  }

  function shareBar(id, data, name) {
    var total = data.reduce(function (a, d) { return a + d.sales; }, 0) || 1;
    data = data.slice().reverse();
    var opt = baseOption();
    opt.grid.left = 120;
    opt.xAxis = Object.assign(opt.xAxis, { type: 'value' });
    opt.yAxis = Object.assign(opt.yAxis, { type: 'category', data: data.map(function (d) { return d.name; }), axisLabel: { color: muted, width: 110, overflow: 'truncate' } });
    opt.series = [
      { name: name + '销售额', type: 'bar', data: data.map(function (d) { return +d.sales.toFixed(2); }), barMaxWidth: 22, label: { show: true, position: 'right', color: ink, formatter: function (p) { var d = data[p.dataIndex]; return money(d.sales) + ' / ' + pct(d.sales / total); } } },
      { name: name + '订单', type: 'line', data: data.map(function (d) { return d.orders; }), symbolSize: 6 }
    ];
    chart(id, opt);
  }

  function scatterEfficiency(id, data) {
    var opt = baseOption();
    opt.tooltip = { trigger: 'item', appendToBody: true, formatter: function (p) { var d = data[p.dataIndex]; return d.name + '<br>ROI: ' + ratio(d.roi) + '<br>转化率: ' + pct(d.cvr) + '<br>销售额: ' + money(d.sales); } };
    opt.xAxis = Object.assign(opt.xAxis, { type: 'value', name: 'ROI Sales/Spend' });
    opt.yAxis = Object.assign(opt.yAxis, { type: 'value', name: '转化率 Orders/Clicks', axisLabel: { formatter: function (v) { return (v * 100).toFixed(0) + '%'; }, color: muted } });
    opt.series = [{ name: '红人效率', type: 'scatter', symbolSize: function (v) { return Math.max(8, Math.min(42, Math.sqrt(v[2] || 0) / 3)); }, data: data.map(function (d) { return [+(d.roi || 0).toFixed(2), +(d.cvr || 0).toFixed(3), d.sales]; }) }];
    chart(id, opt);
  }

  function stackedSimple(id, skuData, catData) {
    var names = skuData.map(function (d) { return 'SKU: ' + d.name; }).concat(catData.map(function (d) { return '品类: ' + d.name; })).slice(0, 24);
    var values = skuData.map(function (d) { return d.sales; }).concat(catData.map(function (d) { return d.sales; })).slice(0, 24);
    horizontalBar(id, names.map(function (n, i) { return { name: n, sales: values[i] }; }), 'sales', '销售额');
  }

  function renderSkuProfit(rows) {
    var data = groupRows(rows, 'sku').map(function (d) {
      return {
        SKU: d.name,
        销售额: money(d.sales),
        订单量: num(d.orders),
        花费: money(d.spend),
        估算利润: money(d.profit),
        佣金比例: pct(d.commission),
        ROI: ratio(d.roi),
        判断: d.profit < 0 ? '亏损' : (d.commission > .2 ? '佣金偏高' : '健康')
      };
    }).sort(function (a, b) { return toNum(b.估算利润) - toNum(a.估算利润); });
    renderTable(els.skuProfitTable, data);
  }

  function renderDetailTable(rows) {
    renderTable(els.detailTable, rows.map(function (r) {
      return { 日期: r.dateText, 店铺: r.store, ASIN: r.asin, SKU: r.sku, 品类: r.category, CreatorName: r.creator, 亚马逊关联视频合作红人: r.influencer, 销售额: money(r.sales), 订单量: num(r.orders), 点击: num(r.clicks), 花费: money(r.spend), 佣金比例: pct(r.sales ? r.spend / r.sales : 0), 备注: r.remark };
    }));
  }

  function renderTable(table, rows) {
    if (!rows.length) { table.innerHTML = '<tbody><tr><td class="empty">暂无数据</td></tr></tbody>'; return; }
    var cols = Object.keys(rows[0]);
    table.innerHTML = '<thead><tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + cols.map(function (c) { return '<td>' + esc(r[c]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }

  function renderInsights(rows) {
    var t = summarize(rows);
    var stores = groupRows(rows, 'store');
    var cats = groupRows(rows, 'category');
    var asins = groupRows(rows, 'asin');
    var skus = groupRows(rows, 'sku');
    var inf = groupRows(rows, 'influencer');
    var feb = summarize(rows.filter(monthIs(1)));
    var mar = summarize(rows.filter(monthIs(2)));
    var growth = feb.sales ? (mar.sales - feb.sales) / feb.sales : 0;
    var topStore = stores[0], topCat = cats[0], topAsin = asins[0], topSku = skus[0], topInf = inf[0];
    var highCommission = asins.filter(function (d) { return d.sales > 0 && d.commission > Math.max(.15, t.commission * 1.4); })[0];
    var lowCvr = inf.filter(function (d) { return d.clicks >= 100; }).sort(function (a, b) { return a.cvr - b.cvr; })[0];
    var insights = [];
    if (!rows.length) insights.push('当前筛选条件下没有数据，请调整日期或筛选项。');
    else {
      insights.push('筛选范围内销售额为 <mark class="key">' + money(t.sales) + '</mark>，订单量 <mark class="key">' + num(t.orders) + '</mark>，整体佣金比例 <mark class="key">' + pct(t.commission) + '</mark>，ROI 为 <mark class="key">' + ratio(t.roi) + '</mark>。');
      if (feb.sales || mar.sales) insights.push('2月 vs 3月对比：3月销售额 ' + money(mar.sales) + '，较2月 ' + money(feb.sales) + ' 变化 <mark class="key">' + pct(growth) + '</mark>。');
      if (topStore) insights.push('店铺结构中，<mark class="key">' + esc(topStore.name) + '</mark> 贡献最高，销售额 ' + money(topStore.sales) + '，订单 ' + num(topStore.orders) + '。');
      if (topCat && topAsin && topSku) insights.push('产品结构中，头部品类为 <mark class="key">' + esc(topCat.name) + '</mark>，头部 ASIN 为 <mark class="key">' + esc(topAsin.name) + '</mark>，头部 SKU 为 <mark class="key">' + esc(topSku.name) + '</mark>。');
      if (topInf) insights.push('红人贡献中，<mark class="key">' + esc(topInf.name) + '</mark> 销售额最高，ROI ' + ratio(topInf.roi) + '，转化率 ' + pct(topInf.cvr) + '。');
      if (highCommission) insights.push('异常点：ASIN <mark class="key">' + esc(highCommission.name) + '</mark> 佣金比例达到 ' + pct(highCommission.commission) + '，建议复核投放效率与内容转化。');
      if (lowCvr) insights.push('效率风险：红人 <mark class="key">' + esc(lowCvr.name) + '</mark> 点击量较高但转化率仅 ' + pct(lowCvr.cvr) + '，建议检查受众匹配与落地页承接。');
    }
    els.summaryInsights.innerHTML = insights.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    var decisions = [];
    if (topInf) decisions.push('优先续投/加码：' + esc(topInf.name) + '，以 ROI 与销售贡献作为预算倾斜依据。');
    if (highCommission) decisions.push('需要决策：是否下调或暂停 ' + esc(highCommission.name) + ' 的高佣金投放，避免 Spend/Sales 继续抬升。');
    if (topCat) decisions.push('发力方向：围绕 ' + esc(topCat.name) + ' 扩展相似 ASIN / SKU 与红人内容矩阵。');
    if (skus.length) {
      var weak = skus.slice().sort(function (a, b) { return a.profit - b.profit; })[0];
      decisions.push('SKU 盈亏复核：' + esc(weak.name) + ' 估算利润 ' + money(weak.profit) + '，建议检查售价、佣金、库存与素材。');
    }
    els.decisionItems.innerHTML = decisions.length ? decisions.map(function (x) { return '<div class="decision-item">' + x + '</div>'; }).join('') : '<div class="decision-item">暂无可生成的待决策事项。</div>';
  }

  function monthIs(m) {
    return function (r) { return r.date && r.date.getMonth() === m; };
  }

  function dateRangeText(rows) {
    var dates = rows.map(function (r) { return r.date; }).filter(Boolean).sort(function (a, b) { return a - b; });
    if (!dates.length) return '无日期数据';
    return fmtDate(dates[0]) + ' 至 ' + fmtDate(dates[dates.length - 1]);
  }

  function setFebMarCompare() {
    var dates = rawRows.map(function (r) { return r.date; }).filter(Boolean).sort(function (a, b) { return a - b; });
    var y = dates[0] ? dates[0].getFullYear() : new Date().getFullYear();
    els.baseStart.value = fmtDate(new Date(y, 2, 1));
    els.baseEnd.value = fmtDate(new Date(y, 2, 31));
    els.compareStart.value = fmtDate(new Date(y, 1, 1));
    els.compareEnd.value = fmtDate(new Date(y, 1, 28));
    renderCompare();
  }

  function renderCompare() {
    if (!rawRows.length) return;
    var b1 = els.baseStart.value ? new Date(els.baseStart.value) : null;
    var b2 = els.baseEnd.value ? new Date(els.baseEnd.value) : null;
    var c1 = els.compareStart.value ? new Date(els.compareStart.value) : null;
    var c2 = els.compareEnd.value ? new Date(els.compareEnd.value) : null;
    var dimMap = { store: 'store', asin: 'asin', sku: 'sku', category: 'category', influencer: 'influencer' };
    var dim = dimMap[els.compareDimension.value] || 'store';
    var base = rawRows.filter(function (r) { return (!b1 || r.date >= b1) && (!b2 || r.date <= b2); });
    var comp = rawRows.filter(function (r) { return (!c1 || r.date >= c1) && (!c2 || r.date <= c2); });
    var bt = summarize(base), ct = summarize(comp);
    lineBar('chartPeriodCompare', ['对比期', '基准期'], [ct.sales, bt.sales], [ct.orders, bt.orders], '销售额', '订单量');
    var bg = groupRows(base, dim), cg = groupRows(comp, dim);
    var names = Array.from(new Set(bg.concat(cg).map(function (d) { return d.name; })));
    var rows = names.map(function (name) {
      var b = bg.find(function (d) { return d.name === name; }) || { sales: 0, orders: 0, spend: 0 };
      var c = cg.find(function (d) { return d.name === name; }) || { sales: 0, orders: 0, spend: 0 };
      return { name: name, base: b.sales, comp: c.sales, diff: b.sales - c.sales, growth: c.sales ? (b.sales - c.sales) / c.sales : 0, baseOrders: b.orders, compOrders: c.orders };
    }).sort(function (a, b) { return Math.abs(b.diff) - Math.abs(a.diff); }).slice(0, 20);
    dimensionCompareChart(rows);
    renderTable(els.compareTable, rows.map(function (r) {
      return { 维度: r.name, 基准期销售额: money(r.base), 对比期销售额: money(r.comp), 销售额差异: money(r.diff), 变化率: pct(r.growth), 基准期订单: num(r.baseOrders), 对比期订单: num(r.compOrders) };
    }));
  }

  function dimensionCompareChart(rows) {
    var data = rows.slice().reverse();
    var opt = baseOption();
    opt.grid.left = 120;
    opt.xAxis = Object.assign(opt.xAxis, { type: 'value' });
    opt.yAxis = Object.assign(opt.yAxis, { type: 'category', data: data.map(function (d) { return d.name; }), axisLabel: { color: muted, width: 110, overflow: 'truncate' } });
    opt.series = [{ name: '销售额差异', type: 'bar', data: data.map(function (d) { return +d.diff.toFixed(2); }), itemStyle: { color: function (p) { return p.value >= 0 ? accent2 : accent; } }, label: { show: true, position: 'right', color: ink, formatter: function (p) { return money(p.value); } } }];
    chart('chartDimensionCompare', opt);
  }

  function exportSnapshot() {
    var clone = document.documentElement.cloneNode(true);
    var body = clone.querySelector('body');
    var note = clone.ownerDocument.createElement('div');
    note.style.cssText = 'position:fixed;right:16px;bottom:16px;background:white;border:1px solid #dde4ef;border-radius:12px;padding:10px 12px;font:12px sans-serif;color:#68738a;z-index:9999';
    note.textContent = '这是已保存的看板快照。如需刷新数据，请打开原始看板重新导入 Excel。';
    body.appendChild(note);
    clone.querySelectorAll('input[type=file]').forEach(function (n) { n.remove(); });
    var blob = new Blob(['<!-- Generated by Trae Work -->\n<!DOCTYPE html>\n' + clone.outerHTML], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'amazon-sales-dashboard-snapshot.html';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function resizeAll() { Object.keys(charts).forEach(function (id) { if (charts[id]) charts[id].resize(); }); }
  window.addEventListener('resize', resizeAll);

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
})();

(() => {
  "use strict";
  const data = window.MOCK_DATA;
  const state = { brandId:"senjing", productId:"P001", companyPeriod:"today", brandPeriod:"today", productPeriod:"today", companyChart:"revenue", brandChart:"revenue", productChart:"revenue", dailyAdChart:"spend", mockUserId:"U001" };
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const money = (value) => value == null ? "N/A" : `$${Math.round(value).toLocaleString("en-US")}`;
  const moneyFixed = (value, digits = 2) => value == null ? "N/A" : `$${Number(value).toLocaleString("en-US",{minimumFractionDigits:digits,maximumFractionDigits:digits})}`;
  const num = (value) => value == null ? "N/A" : Math.round(value).toLocaleString("en-US");
  const ratio = (numerator, denominator, digits = 2) => denominator ? (numerator / denominator).toFixed(digits) : "N/A";
  const percent = (numerator, denominator) => denominator ? `${((numerator / denominator) * 100).toFixed(1)}%` : "N/A";
  const product = () => data.products.find((item) => item.id === state.productId);
  const brand = () => data.brands.find((item) => item.id === state.brandId);
  const productIds = (brandId) => data.products.filter((item) => item.brandId === brandId).map((item) => item.id);
  const owner = (userId) => data.users.find((item) => item.id === userId);
  const owners = (productId, type) => data.responsibilities.filter((item) => item.productId === productId && (!type || item.responsibilityType === type)).map((item) => owner(item.userId));
  const ownerNames = (productId, type) => owners(productId,type).map((item) => item.name).join("、") || "尚無資料";
  const offsetDate = (days) => { const value = new Date(`${data.asOf}T00:00:00Z`); value.setUTCDate(value.getUTCDate() + days); return value.toISOString().slice(0,10); };
  const periodInfo = (period) => {
    const starts = {today:0,"4d":-3,"7d":-6,"30d":-29,"90d":-89}; const monthStart = `${data.asOf.slice(0,7)}-01`;
    const start = period === "month" ? monthStart : offsetDate(starts[period]);
    const labels = {today:"1 天", "4d":"rolling 4 days", "7d":"7 天", "30d":"rolling 30 days", "90d":"rolling 90 days", month:"本月 / calendar month"};
    return {start,end:data.asOf,label:`${labels[period]}（${start.replaceAll("-","/")}–${data.asOf.replaceAll("-","/")}；Mock）`};
  };
  const rowsFor = (ids, period) => {
    const range = periodInfo(period);
    return data.daily.filter((row) => ids.includes(row.productId) && row.date >= range.start && row.date <= range.end);
  };
  const total = (rows) => rows.reduce((sum, row) => ({ revenue:sum.revenue + row.revenue, spend:sum.spend + row.spend, purchases:sum.purchases + row.purchases, landingPageViews:sum.landingPageViews + row.landingPageViews }), {revenue:0,spend:0,purchases:0,landingPageViews:0});
  const grouped = (ids, period) => {
    const map = new Map();
    rowsFor(ids, period).forEach((row) => {
      const current = map.get(row.date) || {date:row.date,revenue:0,spend:0,purchases:0,landingPageViews:0};
      current.revenue += row.revenue; current.spend += row.spend; current.purchases += row.purchases; current.landingPageViews += row.landingPageViews;
      map.set(row.date, current);
    });
    return [...map.values()].sort((a,b) => a.date.localeCompare(b.date));
  };
  const labelDate = (date) => date.replace("2026-", "").replace("-", "/");
  const metricCards = (target, items) => {
    $(target).innerHTML = items.map(({label,value,sub="Mock／TBD"}) => `<article class="metric-card"><p>${label}</p><strong>${value}</strong><small>${sub}</small></article>`).join("");
  };
  const chartValues = (rows, kind) => rows.map((row) => kind === "revenue" ? row.revenue : kind === "spend" ? row.spend : kind === "roas" ? (row.spend ? row.revenue / row.spend : null) : row.landingPageViews ? row.purchases / row.landingPageViews : null);
  const chart = (target, rows, kind) => {
    const values = chartValues(rows, kind);
    const valid = values.filter((value) => value != null);
    if (!valid.length) { $(target).innerHTML = `<div class="empty-chart">N/A<br /><small>Mock 分母為 0/null</small></div>`; return; }
    const min = Math.min(...valid); const max = Math.max(...valid); const span = max - min || 1;
    const points = values.map((value, index) => `${values.length === 1 ? 50 : index * (100 / (values.length - 1))},${value == null ? 100 : 92 - ((value - min) / span) * 78}`).join(" ");
    const x = rows.length > 4 ? [rows[0], rows[Math.floor(rows.length/3)], rows[Math.floor(rows.length*2/3)], rows.at(-1)] : rows;
    $(target).innerHTML = `<div class="chart-y"><span>${kind === "purchaseRate" ? "高" : "較高"}</span><span>${kind === "purchaseRate" ? "低" : "較低"}</span></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Mock 趨勢圖"><defs><linearGradient id="fixture-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4d7c71" stop-opacity=".24"/><stop offset="1" stop-color="#4d7c71" stop-opacity="0"/></linearGradient></defs><polygon points="0,100 ${points} 100,100" fill="url(#fixture-fill)"/><polyline points="${points}" fill="none" stroke="#38665b" stroke-width="2.7" vector-effect="non-scaling-stroke"/></svg><div class="chart-x">${x.map((row) => `<span>${labelDate(row.date)}</span>`).join("")}</div>`;
  };
  const summaryRows = (target, summary) => {
    $(target).innerHTML = [[ "總業績", money(summary.revenue) ], [ "總花費", money(summary.spend) ], [ "整體 ROAS", ratio(summary.revenue, summary.spend) ], [ "FB 購買率", percent(summary.purchases, summary.landingPageViews) ]].map(([label,value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
  };
  const titleForChart = (kind) => ({revenue:"業績",spend:"花費",roas:"ROAS",purchaseRate:"FB 購買率"})[kind];

  function renderOverview() {
    const activePeriod = state.companyPeriod; const overview = total(rowsFor(data.products.map((item) => item.id), activePeriod));
    const inventory = data.products.reduce((sum, item) => sum + item.inventory, 0);
    const transit = data.products.reduce((sum, item) => sum + item.inTransit, 0);
    metricCards("#company-metrics", [
      {label:"公司總業績",value:money(overview.revenue),sub:"Mock／期間實際切換"},
      {label:"公司總花費",value:money(overview.spend),sub:"Mock／期間實際切換"},
      {label:"整體 ROAS",value:ratio(overview.revenue,overview.spend),sub:"Mock／候選邏輯，非正式公式"},
      {label:"FB 購買率",value:percent(overview.purchases,overview.landingPageViews),sub:"Mock／候選口徑待 OPS-002"}
    ]);
    $("#brand-performance").innerHTML = data.brands.map((item) => {
      const summary = total(rowsFor(productIds(item.id), activePeriod));
      return `<button class="brand-row" data-open-brand="${item.id}"><span class="brand-avatar">${item.name.slice(0,1)}</span><span class="brand-row-name"><strong>${item.name}</strong><small>${productIds(item.id).length} 個商品 ・ Mock</small></span><span><strong>${money(summary.revenue)}</strong><small>ROAS ${ratio(summary.revenue,summary.spend)}</small></span><span class="arrow">→</span></button>`;
    }).join("");
    $("#company-brand-ranking").innerHTML = data.brands.map((item) => ({item,summary:total(rowsFor(productIds(item.id),activePeriod))})).sort((a,b) => b.summary.spend-a.summary.spend).map(({item,summary},index) => `<tr><td><strong>#${index + 1} ${item.name}</strong><small>Mock</small></td><td>${money(summary.revenue)}</td><td>${money(summary.spend)}</td><td>${ratio(summary.revenue,summary.spend)}</td><td>${percent(summary.purchases,summary.landingPageViews)}</td></tr>`).join("");
    $("#inventory-snapshot").innerHTML = `<div><strong>${num(data.products.length)}</strong><span>商品數</span></div><div><strong>${num(inventory)}</strong><span>總庫存</span></div><div><strong>${num(transit)}</strong><span>路上貨量</span></div>`;
    $("#company-period-note").textContent = `期間口徑：${periodInfo(activePeriod).label}。30 天與 90 天皆為 rolling days，不混入本月。`;
    $("#company-chart-title").textContent = `${periodInfo(activePeriod).label.split("（")[0]}公司${titleForChart(state.companyChart)}趨勢`;
    chart("#company-chart", grouped(data.products.map((item) => item.id), activePeriod), state.companyChart);
  }

  function renderBrand() {
    const activeBrand = brand(); const ids = productIds(activeBrand.id); const summary = total(rowsFor(ids, state.brandPeriod)); const fourDay = total(rowsFor(ids, "4d")); const month = total(rowsFor(ids, "month"));
    $("#brand-heading").textContent = activeBrand.name; $("#brand-select").value = activeBrand.id; $("#brand-period-note").textContent = `期間口徑：${periodInfo(state.brandPeriod).label}。30 天與本月分開計算，不混用。`;
    metricCards("#brand-metrics", [
      {label:"業績",value:money(summary.revenue),sub:"Mock／期間實際切換"},
      {label:"花費",value:money(summary.spend),sub:"Mock／期間實際切換"},
      {label:"ROAS",value:ratio(summary.revenue,summary.spend),sub:"Mock／候選邏輯待確認"},
      {label:"FB 購買率",value:percent(summary.purchases,summary.landingPageViews),sub:"Mock／候選口徑待 OPS-002"}
    ]);
    $("#brand-chart-title").textContent = `${titleForChart(state.brandChart)}趨勢`;
    chart("#brand-chart", grouped(ids, state.brandPeriod), state.brandChart);
    summaryRows("#brand-four-day", fourDay);
    $("#brand-month-summary").innerHTML = `<strong>本月彙總（calendar month / Mock）</strong>${money(month.revenue)} 業績 · ${money(month.spend)} 花費 · ROAS ${ratio(month.revenue,month.spend)}`;
    const dailyRows = grouped(ids, state.brandPeriod).reverse();
    $("#brand-daily-table").innerHTML = dailyRows.map((row) => `<tr><td>${labelDate(row.date)}</td><td>${money(row.revenue)}</td><td>${money(row.spend)}</td><td>${ratio(row.revenue,row.spend)}</td><td>${percent(row.purchases,row.landingPageViews)}</td></tr>`).join("");
    const topTen = data.materials.filter((item) => ids.includes(item.productId)).sort((a,b) => b.spend-a.spend).slice(0,10);
    $("#brand-top-ten").innerHTML = topTen.map((item) => `<tr><td><strong>${item.displayName}</strong><small>Display name only · Mock</small></td><td>${money(item.spend)}</td><td>${money(item.revenue)}</td><td>${ratio(item.revenue,item.spend)}</td><td><span class="chip mock">${item.originalStatus}</span></td></tr>`).join("");
  }

  function renderProduct() {
    const item = product(); const itemBrand = data.brands.find((entry) => entry.id === item.brandId); const ids = [item.id]; const summary = total(rowsFor(ids,state.productPeriod)); const fourDay = total(rowsFor(ids,"4d"));
    $("#product-heading").textContent = item.name; $("#product-brand-breadcrumb").textContent = itemBrand.name; $("#product-subtitle").textContent = `品牌：${itemBrand.name} ｜ Product ID：Mock-${item.id} ｜ 廣告：${ownerNames(item.id,"AD")}（多人 Mock）｜行銷：${ownerNames(item.id,"MARKETING")}（多人 Mock）`;
    metricCards("#product-metrics", [
      {label:"業績",value:money(summary.revenue),sub:"Mock／期間實際切換"},
      {label:"花費",value:money(summary.spend),sub:"Mock／期間實際切換"},
      {label:"ROAS",value:ratio(summary.revenue,summary.spend),sub:"Mock／候選邏輯待確認"},
      {label:"FB 購買率",value:percent(summary.purchases,summary.landingPageViews),sub:"Mock／分母 0/null = N/A"},
      {label:"購物車率",value:item.cartRate,sub:"Mock／TBD"},
      {label:"原表狀態",value:item.decision,sub:"Mock／不產生新規則"}
    ]);
    summaryRows("#product-four-day", fourDay);
    $("#product-chart-title").textContent = `${titleForChart(state.productChart)}趨勢`;
    chart("#product-chart", grouped(ids,state.productPeriod),state.productChart);
    $("#product-daily-table").innerHTML = rowsFor(ids,state.productPeriod).slice().reverse().map((row) => `<tr><td>${labelDate(row.date)}</td><td>${money(row.revenue)}</td><td>${money(row.spend)}</td><td>${ratio(row.revenue,row.spend)}</td><td>${percent(row.purchases,row.landingPageViews)}</td><td>${displayValue(row.cartRate)}</td></tr>`).join("");
    renderDailyAd(item);
    const ops = data.operations[item.id];
    chart("#operations-chart", ops.map((entry) => ({...entry,revenue:entry.value,spend:entry.value,purchases:0,landingPageViews:1})), "revenue");
    $("#operations-table").innerHTML = ops.slice(-5).reverse().map((entry) => `<tr><td>${labelDate(entry.date)}</td><td>${num(entry.value)}</td><td>${entry.note}</td></tr>`).join("");
    $("#snapshot-comparison").innerHTML = data.snapshots[item.id].map((snap) => `<article class="snapshot-card"><h4>${snap.label}</h4><span class="chip mock">${snap.time}</span><p><span>業績</span><strong>${money(snap.revenue)}</strong></p><p><span>花費</span><strong>${money(snap.spend)}</strong></p><p><span>ROAS</span><strong>${ratio(snap.revenue,snap.spend)}</strong></p></article>`).join("");
    const materials = data.materials.filter((entry) => entry.productId === item.id); const materialTotal = materials.reduce((sum, entry) => ({spend:sum.spend+entry.spend,purchases:sum.purchases+entry.purchases,carts:sum.carts+entry.carts,revenue:sum.revenue+entry.revenue}),{spend:0,purchases:0,carts:0,revenue:0});
    metricCards("#material-summary", [
      {label:"素材數",value:num(materials.length),sub:"Mock／key 待確認"},
      {label:"總素材花費",value:money(materialTotal.spend),sub:"Mock"},
      {label:"總購買數",value:num(materialTotal.purchases),sub:"Mock"},
      {label:"整體 ROAS",value:ratio(materialTotal.revenue,materialTotal.spend),sub:"Mock／UNCONFIRMED"},
      {label:"整體 CPA",value:money(materialTotal.purchases ? materialTotal.spend/materialTotal.purchases : null),sub:"Mock／UNCONFIRMED"},
      {label:"總購物車數",value:num(materialTotal.carts),sub:"Mock"},
      {label:"整體購物車成本",value:money(materialTotal.carts ? materialTotal.spend/materialTotal.carts : null),sub:"Mock／UNCONFIRMED"}
    ]);
    $("#material-table").innerHTML = materials.map((entry) => `<tr><td><strong>${entry.displayName}</strong><small>Mock display name; not creative_id</small></td><td>${money(entry.spend)}</td><td>${percent(entry.spend,materialTotal.spend)}</td><td>${ratio(entry.revenue,entry.spend)}</td><td>${money(entry.cpa)}</td><td>${moneyFixed(entry.cpcAll)}</td><td>${moneyFixed(entry.cpm)}</td><td>${entry.ctr.toFixed(2)}%</td><td>${num(entry.purchases)}</td><td>${money(entry.revenue)}</td><td>${num(entry.carts)}</td><td>${money(entry.cartCost)}</td></tr>`).join("");
    const inventory = [[ "總庫存",item.inventory ],[ "欠客數量",item.backorder ],[ "路上貨量",item.inTransit ],[ "3 日平均日銷量",item.avgSales ],[ "庫存可賣天數",`${item.sellableDays} 天` ],[ "製作天數",`${item.productionDays} 天` ],[ "是否叫貨",item.reorder ],[ "商品評級",item.grade ],[ "叫貨量",item.reorderQty ]];
    $("#product-inventory").innerHTML = inventory.map(([label,value]) => `<div><span>${label}</span><strong>${typeof value === "number" ? num(value) : value}</strong><small>Mock／來源待確認</small></div>`).join("");
    $("#product-sources").innerHTML = [[ "廣告／業績", "Mock Fixture", "正式來源待 OPS-002" ],[ "歷史營運", "目前：人工輸入 Mock", "未來：NAS Automation" ],[ "庫存", "Mock 2026/08", "正式欄位待確認" ],[ "原表既有狀態", "Mock", "ORIGINAL STATUS 待確認" ]].map(([label,value,note]) => `<div><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join("");
  }

  function displayValue(value, decimals = 2) {
    if (value === "#REF!" || value === "#DIV/0!") return "資料錯誤";
    if (value === "" || value == null) return "尚無資料";
    return typeof value === "number" ? value.toFixed(decimals) : value;
  }
  function renderDailyAd(item) {
    const rows = rowsFor([item.id],state.productPeriod);
    $("#daily-ad-chart").innerHTML = ""; chart("#daily-ad-chart", rows, state.dailyAdChart);
    const weekday = ["日","一","二","三","四","五","六"];
    $("#daily-ad-table").innerHTML = rows.slice().reverse().map((row,index) => {
      const refError = row.quality === "#REF!"; const divError = row.quality === "#DIV/0!"; const purchaseCost = refError ? "#REF!" : (row.purchases ? money(row.spend / row.purchases) : null); const cartCost = divError ? "#DIV/0!" : (row.landingPageViews ? money(row.spend / (row.landingPageViews / 4)) : null);
      const qualityBadge = refError || divError ? `<span class="quality-badge" title="Mock source data anomaly; value was not converted to 0">資料異常</span>` : "";
      return `<tr><td>${labelDate(row.date)}${qualityBadge}</td><td>${weekday[new Date(`${row.date}T00:00:00Z`).getUTCDay()]}</td><td>${money(row.spend)}</td><td>${displayValue(purchaseCost)}</td><td>${num(row.purchases)}</td><td>${displayValue(cartCost)}</td><td>${num(Math.round(row.landingPageViews / 4))}</td><td>${ratio(row.revenue,row.spend)}</td><td>${money(row.purchases ? row.revenue / row.purchases : null)}</td><td>${money(row.revenue)}</td><td>${displayValue(row.cartRate)}</td><td>${percent(row.purchases,row.landingPageViews)}</td><td>${money(row.spend * 7)}</td><td>${ratio(row.revenue,row.spend)}</td><td>${money(row.revenue * 7)}</td><td>${displayValue(index === 2 ? "" : "Mock / TBD")}</td></tr>`;
    }).join("");
  }
  function renderMyProducts() {
    const personCard = (person,type) => { const ids = data.responsibilities.filter((item) => item.userId === person.id && item.responsibilityType === type).map((item) => item.productId); const summary = total(rowsFor(ids,state.companyPeriod)); return `<button class="person-card ${state.mockUserId === person.id ? "active" : ""}" data-select-owner="${person.id}" data-owner-type="${type}"><strong>${person.name}</strong><small>${ids.length} 個商品 · ${money(summary.revenue)} · ROAS ${ratio(summary.revenue,summary.spend)}</small></button>`; };
    $("#ad-owner-people").innerHTML = data.users.filter((person) => data.responsibilities.some((item) => item.userId === person.id && item.responsibilityType === "AD")).map((person) => personCard(person,"AD")).join("");
    $("#marketing-owner-people").innerHTML = data.users.filter((person) => data.responsibilities.some((item) => item.userId === person.id && item.responsibilityType === "MARKETING")).map((person) => personCard(person,"MARKETING")).join("");
    const selected = data.products.filter((item) => owners(item.id).some((entry) => entry.id === state.mockUserId));
    const viewer = owner(state.mockUserId);
    $("#my-products-title").textContent = `${viewer.name}（Mock）負責的商品`;
    $("#my-products-list").innerHTML = selected.map((item) => `<article class="responsibility-card"><span class="chip mock">多人 Mock Responsibility</span><h4>${item.name}</h4><p>廣告負責人：${ownerNames(item.id,"AD")}<br />行銷負責人：${ownerNames(item.id,"MARKETING")}</p><button class="text-action" data-open-product="${item.id}">查看商品詳細頁 →</button></article>`).join("") || `<p class="source-note">這位 Mock 使用者尚無負責商品。</p>`;
  }

  function renderInventory() {
    const inventory = data.products.reduce((sum,item) => sum+item.inventory,0); const transit = data.products.reduce((sum,item) => sum+item.inTransit,0);
    metricCards("#inventory-metrics", [{label:"商品數",value:num(data.products.length),sub:"Mock"},{label:"總庫存",value:num(inventory),sub:"Mock／待確認"},{label:"路上貨量",value:num(transit),sub:"Mock／待確認"},{label:"SKU drill-down",value:"可用",sub:"Mock UI"}]);
    const query = $("#inventory-search").value.trim().toLowerCase(); const reorder = $("#inventory-reorder").value; const grade = $("#inventory-grade").value; const sort = $("#inventory-sort").value;
    let items = data.products.filter((item) => (!query || `${item.name} ${item.id} ${item.variants.map((variant) => variant.name).join(" ")}`.toLowerCase().includes(query)) && (reorder === "all" || item.reorder === (reorder === "yes" ? "是" : "否")) && (grade === "all" || item.grade === grade));
    items = [...items].sort((a,b) => sort === "inventory" ? b.inventory-a.inventory : sort === "sales" ? b.avgSales-a.avgSales : a.sellableDays-b.sellableDays);
    $("#inventory-products").innerHTML = items.map((item) => `<tr><td><strong>${item.name}</strong><small>${item.id} ・ Mock</small></td><td>${num(item.inventory)}</td><td>${num(item.backorder)}</td><td>${num(item.avgSales)}</td><td>${num(item.inTransit)}</td><td>${item.sellableDays} 天</td><td><span class="chip ${item.reorder === "是" ? "yes" : "muted"}">${item.reorder}（Mock）</span></td><td>${item.grade}</td><td>${num(item.reorderQty)}</td><td><button class="text-action" data-variants="${item.id}">規格 →</button></td></tr>`).join("") || `<tr><td colspan="10" class="empty">沒有符合的 Mock 商品。</td></tr>`;
  }

  function renderAll() { renderOverview(); renderBrand(); renderProduct(); renderMyProducts(); renderInventory(); }
  function showVariants(id) { const item = data.products.find((entry) => entry.id === id); $("#variant-title").textContent = `${item.name}｜SKU／規格`; $("#variant-list").innerHTML = item.variants.map((variant) => `<tr><td><strong>${variant.name}</strong><small>Mock</small></td><td>${num(variant.inventory)}</td><td>${num(variant.backorder)}</td><td>${num(variant.inTransit)}</td></tr>`).join(""); $("#variant-dialog").showModal(); }
  function closeSearches() { ["#global-search","#product-search"].forEach((selector) => { const input = $(selector); if (input) input.value = ""; }); ["#global-search-results","#product-search-results"].forEach((selector) => { const box = $(selector); if (box) { box.hidden = true; box.innerHTML = ""; } }); }
  function openProduct(id) { state.productId = id; state.brandId = product().brandId; $("#brand-select").value = state.brandId; closeSearches(); renderBrand(); renderProduct(); openPage("product"); }
  function openPage(id) { $$(".page").forEach((page) => page.classList.toggle("active-page",page.id===id)); $$("[data-nav]").forEach((button) => button.classList.toggle("active",button.dataset.nav===id)); $("#page-title").textContent = ({overview:"公司總覽",brand:"品牌頁",product:"商品詳細頁","my-products":"我的負責商品",inventory:"庫存中心"})[id]; document.body.classList.remove("menu-open"); window.scrollTo({top:0,behavior:"smooth"}); }
  function matches(query) { const needle = query.trim().toLowerCase(); return needle ? data.products.filter((item) => `${item.name} ${ownerNames(item.id,"AD")} ${ownerNames(item.id,"MARKETING")} ${item.id}`.toLowerCase().includes(needle)) : []; }
  function renderResults(target, query) { const results = matches(query); const container = $(target); container.hidden = !results.length; container.innerHTML = results.map((item) => `<button class="search-result" data-open-product="${item.id}"><strong>${item.name}</strong><small>廣告：${ownerNames(item.id,"AD")}（多人 Mock） · 行銷：${ownerNames(item.id,"MARKETING")}（多人 Mock）</small></button>`).join(""); }
  function setActive(container, selector, value, dataKey) { $$(selector,container).forEach((button) => button.classList.toggle("active",button.dataset[dataKey]===value)); }

  function listen() {
    document.addEventListener("click", (event) => {
      const nav = event.target.closest("[data-nav]"); const open = event.target.closest("[data-open-product]"); const openBrand = event.target.closest("[data-open-brand]"); const variants = event.target.closest("[data-variants]"); const period = event.target.closest("[data-period]"); const chartButton = event.target.closest("[data-chart-kind]"); const person = event.target.closest("[data-select-owner]");
      if (nav) openPage(nav.dataset.nav);
      if (open) openProduct(open.dataset.openProduct);
      if (openBrand) { state.brandId = openBrand.dataset.openBrand; renderBrand(); openPage("brand"); }
      if (variants) showVariants(variants.dataset.variants);
      if (period) { const scope = period.closest("[data-period-scope]").dataset.periodScope; state[`${scope}Period`] = period.dataset.period; setActive(period.parentElement,"[data-period]",period.dataset.period,"period"); scope === "company" ? renderOverview() : scope === "brand" ? renderBrand() : renderProduct(); }
      if (chartButton) { const scope = chartButton.closest("[data-chart-scope]").dataset.chartScope; state[scope === "daily-ad" ? "dailyAdChart" : `${scope}Chart`] = chartButton.dataset.chartKind; setActive(chartButton.parentElement,"[data-chart-kind]",chartButton.dataset.chartKind,"chartKind"); scope === "company" ? renderOverview() : scope === "brand" ? renderBrand() : renderProduct(); }
      if (person) { state.mockUserId = person.dataset.selectOwner; renderMyProducts(); }
    });
    document.addEventListener("click",(event) => { if (!event.target.closest(".global-search-wrap") && !event.target.closest(".product-search") && !event.target.closest(".inline-results")) { $("#global-search-results").hidden = true; $("#product-search-results").hidden = true; } });
    $("#brand-select").addEventListener("change",(event) => { state.brandId = event.target.value; renderBrand(); });
    ["#inventory-search","#inventory-sort","#inventory-reorder","#inventory-grade"].forEach((selector) => $(selector).addEventListener(selector === "#inventory-search" ? "input" : "change",renderInventory));
    $("#global-search").addEventListener("input",(event) => renderResults("#global-search-results",event.target.value));
    $("#product-search").addEventListener("input",(event) => renderResults("#product-search-results",event.target.value));
    $("#show-variants").addEventListener("click",() => showVariants(state.productId));
    $("#close-variants").addEventListener("click",() => $("#variant-dialog").close());
    $(".menu-toggle").addEventListener("click",() => document.body.classList.toggle("menu-open"));
  }
  function init() { $("#brand-select").innerHTML = data.brands.map((item) => `<option value="${item.id}">${item.name}</option>`).join(""); renderAll(); listen(); }
  init();
})();

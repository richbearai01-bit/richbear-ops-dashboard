(() => {
  const data = window.MOCK_DATA;
  const state = { productId: "P001", brandId: "senjing" };
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const currency = (value) => value == null ? "—" : `$${value.toLocaleString("en-US")}`;
  const number = (value) => value.toLocaleString("en-US");
  const roas = (value) => value == null ? "—" : value.toFixed(2);
  const product = () => data.products.find((item) => item.id === state.productId);
  const brand = (id) => data.brands.find((item) => item.id === id);

  function metrics(target, items) {
    $(target).innerHTML = items.map(({ label, value, sub = "Mock／TBD" }) => `<article class="metric-card"><p>${label}</p><strong>${value}</strong><small>${sub}</small></article>`).join("");
  }
  function chart(target, values = data.trend) {
    const points = values.map((value, index) => `${index * (100 / (values.length - 1))},${100 - value}`).join(" ");
    $(target).innerHTML = `<div class="chart-y"><span>較高</span><span>較低</span></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Mock 趨勢"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4d7c71" stop-opacity=".24"/><stop offset="1" stop-color="#4d7c71" stop-opacity="0"/></linearGradient></defs><polygon points="0,100 ${points} 100,100" fill="url(#fill)"/><polyline points="${points}" fill="none" stroke="#38665b" stroke-width="2.7" vector-effect="non-scaling-stroke"/></svg><div class="chart-x"><span>08/08</span><span>08/12</span><span>08/16</span><span>今日</span></div>`;
  }
  function renderOverview() {
    metrics("#company-metrics", [
      { label: "今日業績", value: currency(data.company.revenue), sub: "Mock／來源待確認" },
      { label: "廣告花費", value: currency(data.company.spend), sub: "Mock／來源待確認" },
      { label: "整體 ROAS", value: roas(data.company.roas), sub: "Mock／公式待確認" },
      { label: "訂單量", value: number(data.company.orders), sub: "Mock／TBD" }
    ]);
    $("#brand-performance").innerHTML = data.brands.map((item) => `<button class="brand-row" data-open-brand="${item.id}"><span class="brand-avatar">${item.name.slice(0, 1)}</span><span class="brand-row-name"><strong>${item.name}</strong><small>${item.products} 個商品 ・ Mock</small></span><span><strong>${currency(item.revenue)}</strong><small>ROAS ${roas(item.roas)}</small></span><span class="arrow">→</span></button>`).join("");
    $("#company-decisions").innerHTML = data.decisions.map((item) => `<div class="decision"><div><span class="chip mock">原表既有判斷（Mock）</span><strong>${item.product}｜${item.label}</strong></div><span class="decision-status">${item.status}</span><small>${item.reason}</small></div>`).join("");
    $("#inventory-snapshot").innerHTML = `<div><strong>${number(data.company.products)}</strong><span>商品數</span></div><div><strong>${number(data.company.inventory)}</strong><span>總庫存</span></div><div><strong>${number(data.company.inTransit)}</strong><span>路上貨</span></div>`;
    chart("#company-chart");
  }
  function renderBrand() {
    const activeBrand = brand(state.brandId);
    $("#brand-heading").textContent = activeBrand.name;
    $("#brand-select").value = activeBrand.id;
    metrics("#brand-metrics", [
      { label: "今日業績", value: currency(activeBrand.revenue), sub: "Mock" },
      { label: "廣告花費", value: currency(activeBrand.spend), sub: "Mock" },
      { label: "今日 ROAS", value: roas(activeBrand.roas), sub: "Mock／公式待確認" },
      { label: "商品數", value: activeBrand.products, sub: "Mock" }
    ]);
    const items = data.products.filter((item) => item.brandId === state.brandId);
    $("#brand-products").innerHTML = items.map((item) => `<tr><td><strong>${item.name}</strong><small>${item.id} ・ Mock</small></td><td>${currency(item.revenue)}</td><td>${currency(item.spend)}</td><td>${roas(item.roasToday)}</td><td>${roas(item.roas1d)}</td><td>${roas(item.roas4d)}</td><td>${item.cartRate}</td><td><span class="chip mock">${item.decision}</span></td><td><button class="text-action" data-open-product="${item.id}">查看 →</button></td></tr>`).join("");
  }
  function renderProduct() {
    const item = product(); const itemBrand = brand(item.brandId);
    $("#product-heading").textContent = item.name;
    $("#product-brand-breadcrumb").textContent = itemBrand.name;
    $("#product-subtitle").textContent = `品牌：${itemBrand.name} ｜ Product ID：Mock-${item.id} ｜ 資料匹配：Mock`;
    metrics("#product-metrics", [
      { label: "今日業績", value: currency(item.revenue), sub: "Mock／來源待確認" },
      { label: "廣告花費", value: currency(item.spend), sub: "Mock／來源待確認" },
      { label: "今日業績÷花費", value: roas(item.roasToday), sub: "Mock／公式待確認" },
      { label: "1 日 ROAS", value: roas(item.roas1d), sub: "Mock／公式待確認" },
      { label: "4 日 ROAS", value: roas(item.roas4d), sub: "Mock／公式待確認" },
      { label: "購物車率", value: item.cartRate, sub: "Mock／公式待確認" }
    ]);
    $("#product-decisions").innerHTML = `<div class="decision"><div><span class="chip mock">原表既有判斷（Mock）</span><strong>看廣告的秘密配方</strong></div><span class="decision-status">${item.decision}</span><small>僅顯示既有判斷的 mock 示意，不產生任何新建議。</small></div><div class="decision"><div><span class="chip mock">原表既有判斷（Mock）</span><strong>調爆</strong></div><span class="decision-status">${item.decision}</span><small>Mock 狀態；不連線、不調整廣告。</small></div>`;
    chart("#product-chart", data.trend.map((value, index) => Math.max(32, value - (index % 3) * 7)));
    const details = [["總庫存", item.inventory], ["欠客數量", item.backorder], ["路上貨量", item.inTransit], ["3 日平均日銷量", item.avgSales], ["庫存可賣天數", `${item.sellableDays} 天`], ["製作天數", `${item.productionDays} 天`], ["是否叫貨", item.reorder], ["商品評級", item.grade], ["叫貨量", item.reorderQty]];
    $("#product-inventory").innerHTML = details.map(([label, value]) => `<div><span>${label}</span><strong>${typeof value === "number" ? number(value) : value}</strong><small>Mock</small></div>`).join("");
    $("#product-sources").innerHTML = [["廣告資料", data.updatedAt], ["業績資料", data.updatedAt], ["庫存資料", "Mock 2026/08"], ["原表既有判斷", data.updatedAt]].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong><small>正式來源待確認</small></div>`).join("");
  }
  function renderInventory() {
    metrics("#inventory-metrics", [{ label: "商品數", value: number(data.company.products), sub: "Mock" }, { label: "總庫存", value: number(data.company.inventory), sub: "Mock／待確認" }, { label: "路上貨", value: number(data.company.inTransit), sub: "Mock／待確認" }, { label: "資料月份", value: "2026 / 08", sub: "Mock" }]);
    const query = $("#inventory-search").value.trim().toLowerCase();
    const reorder = $("#inventory-reorder").value; const grade = $("#inventory-grade").value; const sort = $("#inventory-sort").value;
    let items = data.products.filter((item) => (!query || `${item.name} ${item.id} ${item.variants.map((v) => v.name).join(" ")}`.toLowerCase().includes(query)) && (reorder === "all" || (reorder === "yes" ? item.reorder === "是" : item.reorder === "否")) && (grade === "all" || item.grade === grade));
    items = [...items].sort((a, b) => sort === "inventory" ? b.inventory - a.inventory : sort === "sales" ? b.avgSales - a.avgSales : a.sellableDays - b.sellableDays);
    $("#inventory-products").innerHTML = items.map((item) => `<tr><td><strong>${item.name}</strong><small>${item.id} ・ Mock</small></td><td>${number(item.inventory)}</td><td>${number(item.backorder)}</td><td>${number(item.avgSales)}</td><td>${number(item.inTransit)}</td><td>${item.sellableDays} 天</td><td><span class="chip ${item.reorder === "是" ? "yes" : "muted"}">${item.reorder}（Mock）</span></td><td>${item.grade}</td><td>${number(item.reorderQty)}</td><td><button class="text-action" data-variants="${item.id}">規格 →</button></td></tr>`).join("") || `<tr><td colspan="10" class="empty">沒有符合的 Mock 商品。</td></tr>`;
  }
  function openPage(id) { $$(".page").forEach((page) => page.classList.toggle("active-page", page.id === id)); $$("[data-nav]").forEach((button) => button.classList.toggle("active", button.dataset.nav === id)); const titles = { overview: "公司總覽", brand: "品牌頁", product: "商品詳細頁", inventory: "庫存中心" }; $("#page-title").textContent = titles[id]; document.body.classList.remove("menu-open"); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function showVariants(id) { const item = data.products.find((entry) => entry.id === id); $("#variant-title").textContent = `${item.name}｜SKU／規格`; $("#variant-list").innerHTML = item.variants.map((variant) => `<tr><td><strong>${variant.name}</strong><small>Mock</small></td><td>${number(variant.inventory)}</td><td>${number(variant.backorder)}</td><td>${number(variant.inTransit)}</td></tr>`).join(""); $("#variant-dialog").showModal(); }
  function listen() {
    document.addEventListener("click", (event) => { const nav = event.target.closest("[data-nav]"); const productButton = event.target.closest("[data-open-product]"); const brandButton = event.target.closest("[data-open-brand]"); const variants = event.target.closest("[data-variants]"); if (nav) openPage(nav.dataset.nav); if (productButton) { state.productId = productButton.dataset.openProduct; state.brandId = product().brandId; renderBrand(); renderProduct(); openPage("product"); } if (brandButton) { state.brandId = brandButton.dataset.openBrand; renderBrand(); openPage("brand"); } if (variants) showVariants(variants.dataset.variants); });
    $("#brand-select").addEventListener("change", (event) => { state.brandId = event.target.value; renderBrand(); });
    ["#inventory-search", "#inventory-sort", "#inventory-reorder", "#inventory-grade"].forEach((selector) => $(selector).addEventListener(selector === "#inventory-search" ? "input" : "change", renderInventory));
    $("#show-variants").addEventListener("click", () => showVariants(state.productId)); $("#close-variants").addEventListener("click", () => $("#variant-dialog").close()); $(".menu-toggle").addEventListener("click", () => document.body.classList.toggle("menu-open"));
    $$("[data-periods] button, .segmented button").forEach((button) => button.addEventListener("click", () => { $$("button", button.parentElement).forEach((item) => item.classList.toggle("active", item === button)); }));
  }
  function init() { $("#brand-select").innerHTML = data.brands.map((item) => `<option value="${item.id}">${item.name}</option>`).join(""); renderOverview(); renderBrand(); renderProduct(); renderInventory(); listen(); }
  init();
})();

/* OPS-006 isolated fixture. No production source, API, credential, or external request. */
(() => {
  const asOf = "2026-08-20";
  const products = [
    { id:"P001", brandId:"senjing", name:"潔廁慕斯", cartRate:"8.4%（Mock/TBD）", decision:"維持觀察", inventory:1420, backorder:18, avgSales:76, inTransit:600, sellableDays:18, productionDays:12, reorder:"否", grade:"A", reorderQty:0, variants:[{name:"清新款 500ml",inventory:820,backorder:10,inTransit:300},{name:"去垢款 500ml",inventory:600,backorder:8,inTransit:300}] },
    { id:"P002", brandId:"senjing", name:"洗衣膠囊", cartRate:"7.9%（Mock/TBD）", decision:"維持觀察", inventory:980, backorder:0, avgSales:32, inTransit:0, sellableDays:31, productionDays:14, reorder:"否", grade:"A", reorderQty:0, variants:[{name:"30 顆入",inventory:560,backorder:0,inTransit:0},{name:"60 顆入",inventory:420,backorder:0,inTransit:0}] },
    { id:"P003", brandId:"senjing", name:"廚房去油慕斯", cartRate:"6.8%（Mock/TBD）", decision:"暫無資料", inventory:520, backorder:3, avgSales:19, inTransit:240, sellableDays:27, productionDays:12, reorder:"否", grade:"B", reorderQty:0, variants:[{name:"標準款",inventory:520,backorder:3,inTransit:240}] },
    { id:"P004", brandId:"cloud", name:"雲朵枕", cartRate:"5.1%（Mock/TBD）", decision:"加強曝光", inventory:760, backorder:46, avgSales:20, inTransit:420, sellableDays:38, productionDays:21, reorder:"是", grade:"A", reorderQty:600, variants:[{name:"標準枕",inventory:460,backorder:28,inTransit:240},{name:"加高枕",inventory:300,backorder:18,inTransit:180}] },
    { id:"P005", brandId:"cloud", name:"雲感床包", cartRate:"4.7%（Mock/TBD）", decision:"維持觀察", inventory:1260, backorder:12, avgSales:28, inTransit:0, sellableDays:45, productionDays:18, reorder:"否", grade:"B", reorderQty:0, variants:[{name:"單人款",inventory:450,backorder:4,inTransit:0},{name:"雙人款",inventory:520,backorder:5,inTransit:0},{name:"加大款",inventory:290,backorder:3,inTransit:0}] },
    { id:"P006", brandId:"cloud", name:"居家抱枕", cartRate:"3.6%（Mock/TBD）", decision:"維持觀察", inventory:1880, backorder:0, avgSales:17, inTransit:0, sellableDays:111, productionDays:16, reorder:"否", grade:"C", reorderQty:0, variants:[{name:"米白款",inventory:920,backorder:0,inTransit:0},{name:"霧灰款",inventory:960,backorder:0,inTransit:0}] },
    { id:"P007", brandId:"yujin", name:"御肌枕", cartRate:"6.2%（Mock/TBD）", decision:"維持觀察", inventory:84, backorder:35, avgSales:21, inTransit:800, sellableDays:4, productionDays:28, reorder:"是", grade:"A", reorderQty:1200, variants:[{name:"標準款",inventory:42,backorder:15,inTransit:400},{name:"護頸款",inventory:42,backorder:20,inTransit:400}] },
    { id:"P008", brandId:"yujin", name:"天絲被", cartRate:"4.9%（Mock/TBD）", decision:"加強曝光", inventory:2140, backorder:0, avgSales:26, inTransit:1220, sellableDays:82, productionDays:24, reorder:"否", grade:"B", reorderQty:0, variants:[{name:"雙人款",inventory:1080,backorder:0,inTransit:620},{name:"加大款",inventory:1060,backorder:0,inTransit:600}] },
    { id:"P009", brandId:"yujin", name:"純棉保潔墊", cartRate:"3.8%（Mock/TBD）", decision:"暫無資料", inventory:3536, backorder:6, avgSales:13, inTransit:0, sellableDays:272, productionDays:10, reorder:"否", grade:"C", reorderQty:0, variants:[{name:"單人款",inventory:1780,backorder:3,inTransit:0},{name:"雙人款",inventory:1756,backorder:3,inTransit:0}] }
  ];
  const brands = [{id:"senjing",name:"森淨居所"},{id:"cloud",name:"雲朵生活"},{id:"yujin",name:"御肌寢具"}];
  const users = [{id:"U001",name:"林廣告"},{id:"U002",name:"周廣告"},{id:"U003",name:"鄭廣告"},{id:"U004",name:"王行銷"},{id:"U005",name:"李行銷"},{id:"U006",name:"許行銷"}];
  const responsibilities = [
    ["P001","U001","AD"],["P001","U002","AD"],["P001","U004","MARKETING"],["P001","U005","MARKETING"],["P002","U001","AD"],["P002","U005","MARKETING"],["P003","U002","AD"],["P003","U004","MARKETING"],["P004","U001","AD"],["P004","U003","AD"],["P004","U006","MARKETING"],["P005","U002","AD"],["P005","U006","MARKETING"],["P006","U003","AD"],["P006","U005","MARKETING"],["P007","U001","AD"],["P007","U004","MARKETING"],["P008","U003","AD"],["P008","U006","MARKETING"],["P009","U002","AD"],["P009","U005","MARKETING"]
  ].map(([productId,userId,responsibilityType]) => ({productId,userId,responsibilityType}));
  const dateAt = (offset) => { const value = new Date("2026-05-22T00:00:00Z"); value.setUTCDate(value.getUTCDate() + offset); return value.toISOString().slice(0,10); };
  const daily = products.flatMap((product, productIndex) => Array.from({length:91}, (_, dayIndex) => {
    const revenue = 6800 + productIndex * 1270 + ((dayIndex * 823 + productIndex * 311) % 5700);
    const spend = dayIndex === 50 && product.id === "P003" ? 0 : 1900 + productIndex * 210 + ((dayIndex * 149 + productIndex * 83) % 1350);
    const purchases = 5 + ((dayIndex + productIndex * 2) % 13);
    const landingPageViews = dayIndex === 50 && product.id === "P003" ? 0 : 78 + ((dayIndex * 11 + productIndex * 17) % 115);
    const quality = product.id === "P001" && dayIndex === 90 ? "#REF!" : product.id === "P001" && dayIndex === 89 ? "#DIV/0!" : product.id === "P001" && dayIndex === 88 ? "" : null;
    return { productId:product.id, date:dateAt(dayIndex), revenue, spend, purchases, landingPageViews, cartRate:`${(3.2 + ((dayIndex + productIndex) % 42) / 10).toFixed(1)}%`, quality };
  }));
  const materialLabels = ["使用情境短片","問題解法圖卡","使用者回饋版","對比情境素材"];
  const materials = products.flatMap((product, productIndex) => materialLabels.map((name, index) => {
    const spend = 2350 + productIndex * 270 + index * 640;
    const purchases = index === 3 && productIndex === 2 ? 0 : 4 + ((productIndex + index * 2) % 10);
    const carts = index === 2 && productIndex === 1 ? 0 : 12 + ((productIndex * 3 + index * 5) % 25);
    const revenue = spend * (1.75 + ((productIndex + index) % 5) * .42);
    return { productId:product.id, displayName:`${product.name}｜${name}`, spend, purchases, carts, revenue, cpa:purchases ? spend / purchases : null, cpcAll:13 + index * 2.4, cpm:132 + productIndex * 8 + index * 11, ctr:1.2 + index * .46, cartCost:carts ? spend / carts : null, originalStatus:index === 1 ? "Mock / 待正式來源" : "Mock" };
  }));
  const operations = products.reduce((all, product, productIndex) => {
    all[product.id] = Array.from({length:10}, (_, index) => ({ date:dateAt(81 + index), value:22 + productIndex * 5 + ((index * 7 + productIndex) % 20), note:index === 9 ? "Mock 人工輸入" : "Mock 歷史紀錄" }));
    return all;
  }, {});
  const snapshots = products.reduce((all, product, index) => {
    const baseRevenue = 9500 + index * 1540; const baseSpend = 2700 + index * 260;
    all[product.id] = [
      { label:"昨日最終", time:"Mock final", revenue:baseRevenue, spend:baseSpend },
      { label:"今日上午", time:"Mock 10:00", revenue:Math.round(baseRevenue * .52), spend:Math.round(baseSpend * .64) },
      { label:"今日下午", time:"Mock 15:00", revenue:Math.round(baseRevenue * .86), spend:Math.round(baseSpend * .91) }
    ];
    return all;
  }, {});
  window.MOCK_DATA = {
    fixtureNotice:"隔離 Mock Fixture；未連線任何正式資料。",
    asOf, brands, users, responsibilities, products, daily, materials, operations, snapshots,
    decisions:[
      {product:"潔廁慕斯",label:"看廣告的秘密配方",status:"維持觀察",reason:"原表既有狀態示意（Mock）"},
      {product:"雲朵枕",label:"調爆",status:"加強曝光",reason:"僅顯示既有狀態（Mock）；本版不加入備註"},
      {product:"御肌枕",label:"看廣告的秘密配方",status:"維持觀察",reason:"原表既有狀態示意（Mock）"}
    ]
  };
})();

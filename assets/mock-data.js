/* Isolated fixture data only. It must never be replaced by production-source calls. */
window.MOCK_DATA = {
  updatedAt: "今日 10:32（Mock）",
  company: { revenue: 386420, spend: 112640, roas: 3.43, orders: 241, inventory: 12580, inTransit: 3280, products: 9 },
  brands: [
    { id: "senjing", name: "森淨居所", revenue: 154620, spend: 48120, roas: 3.21, products: 3 },
    { id: "cloud", name: "雲朵生活", revenue: 126380, spend: 36210, roas: 3.49, products: 3 },
    { id: "yujin", name: "御肌寢具", revenue: 105420, spend: 28310, roas: 3.72, products: 3 }
  ],
  decisions: [
    { product: "潔廁慕斯", label: "看廣告的秘密配方", status: "維持觀察", reason: "Mock 既有判斷示意" },
    { product: "雲朵枕", label: "調爆", status: "加強曝光", reason: "Mock 既有判斷示意" },
    { product: "御肌枕", label: "看廣告的秘密配方", status: "維持觀察", reason: "Mock 既有判斷示意" }
  ],
  products: [
    { id: "P001", brandId: "senjing", name: "潔廁慕斯", revenue: 103658, spend: 39178, roasToday: 2.65, roas1d: 2.61, roas4d: 2.87, cartRate: "8.4%", decision: "維持觀察", inventory: 1420, backorder: 18, avgSales: 76, inTransit: 600, sellableDays: 18, productionDays: 12, reorder: "否", grade: "A", reorderQty: 0, variants: [{ name: "清新款 500ml", inventory: 820, backorder: 10, inTransit: 300 }, { name: "去垢款 500ml", inventory: 600, backorder: 8, inTransit: 300 }] },
    { id: "P002", brandId: "senjing", name: "洗衣膠囊", revenue: 34720, spend: 8942, roasToday: 3.88, roas1d: 3.76, roas4d: 3.62, cartRate: "7.9%", decision: "維持觀察", inventory: 980, backorder: 0, avgSales: 32, inTransit: 0, sellableDays: 31, productionDays: 14, reorder: "否", grade: "A", reorderQty: 0, variants: [{ name: "30 顆入", inventory: 560, backorder: 0, inTransit: 0 }, { name: "60 顆入", inventory: 420, backorder: 0, inTransit: 0 }] },
    { id: "P003", brandId: "senjing", name: "廚房去油慕斯", revenue: 16242, spend: 0, roasToday: null, roas1d: 2.94, roas4d: 3.12, cartRate: "6.8%", decision: "暫無資料", inventory: 520, backorder: 3, avgSales: 19, inTransit: 240, sellableDays: 27, productionDays: 12, reorder: "否", grade: "B", reorderQty: 0, variants: [{ name: "標準款", inventory: 520, backorder: 3, inTransit: 240 }] },
    { id: "P004", brandId: "cloud", name: "雲朵枕", revenue: 82400, spend: 21100, roasToday: 3.91, roas1d: 4.02, roas4d: 3.78, cartRate: "5.1%", decision: "加強曝光", inventory: 760, backorder: 46, avgSales: 20, inTransit: 420, sellableDays: 38, productionDays: 21, reorder: "是", grade: "A", reorderQty: 600, variants: [{ name: "標準枕", inventory: 460, backorder: 28, inTransit: 240 }, { name: "加高枕", inventory: 300, backorder: 18, inTransit: 180 }] },
    { id: "P005", brandId: "cloud", name: "雲感床包", revenue: 30120, spend: 9440, roasToday: 3.19, roas1d: 3.22, roas4d: 3.35, cartRate: "4.7%", decision: "維持觀察", inventory: 1260, backorder: 12, avgSales: 28, inTransit: 0, sellableDays: 45, productionDays: 18, reorder: "否", grade: "B", reorderQty: 0, variants: [{ name: "單人款", inventory: 450, backorder: 4, inTransit: 0 }, { name: "雙人款", inventory: 520, backorder: 5, inTransit: 0 }, { name: "加大款", inventory: 290, backorder: 3, inTransit: 0 }] },
    { id: "P006", brandId: "cloud", name: "居家抱枕", revenue: 13860, spend: 5670, roasToday: 2.44, roas1d: 2.38, roas4d: 2.63, cartRate: "3.6%", decision: "維持觀察", inventory: 1880, backorder: 0, avgSales: 17, inTransit: 0, sellableDays: 111, productionDays: 16, reorder: "否", grade: "C", reorderQty: 0, variants: [{ name: "米白款", inventory: 920, backorder: 0, inTransit: 0 }, { name: "霧灰款", inventory: 960, backorder: 0, inTransit: 0 }] },
    { id: "P007", brandId: "yujin", name: "御肌枕", revenue: 57800, spend: 15400, roasToday: 3.75, roas1d: 3.69, roas4d: 3.88, cartRate: "6.2%", decision: "維持觀察", inventory: 84, backorder: 35, avgSales: 21, inTransit: 800, sellableDays: 4, productionDays: 28, reorder: "是", grade: "A", reorderQty: 1200, variants: [{ name: "標準款", inventory: 42, backorder: 15, inTransit: 400 }, { name: "護頸款", inventory: 42, backorder: 20, inTransit: 400 }] },
    { id: "P008", brandId: "yujin", name: "天絲被", revenue: 32820, spend: 8080, roasToday: 4.06, roas1d: 3.92, roas4d: 4.11, cartRate: "4.9%", decision: "加強曝光", inventory: 2140, backorder: 0, avgSales: 26, inTransit: 1220, sellableDays: 82, productionDays: 24, reorder: "否", grade: "B", reorderQty: 0, variants: [{ name: "雙人款", inventory: 1080, backorder: 0, inTransit: 620 }, { name: "加大款", inventory: 1060, backorder: 0, inTransit: 600 }] },
    { id: "P009", brandId: "yujin", name: "純棉保潔墊", revenue: 14800, spend: 4830, roasToday: 3.06, roas1d: 3.11, roas4d: 2.97, cartRate: "3.8%", decision: "暫無資料", inventory: 3536, backorder: 6, avgSales: 13, inTransit: 0, sellableDays: 272, productionDays: 10, reorder: "否", grade: "C", reorderQty: 0, variants: [{ name: "單人款", inventory: 1780, backorder: 3, inTransit: 0 }, { name: "雙人款", inventory: 1756, backorder: 3, inTransit: 0 }] }
  ],
  trend: [52, 58, 49, 64, 67, 61, 78, 73, 84, 80, 91, 88]
};

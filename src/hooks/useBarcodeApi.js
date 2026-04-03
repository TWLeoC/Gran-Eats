// Barcode lookup: tries Open Food Facts first, falls back to local mock DB
const MOCK_DB = {
  '4714421001234': { name: '林鳳營全脂鮮奶', brand: '林鳳營', category: '乳製品', unit: '瓶', emoji: '🥛' },
  '4714421005678': { name: '光泉保久乳', brand: '光泉', category: '乳製品', unit: '盒', emoji: '🥛' },
  '4902430328951': { name: '明治巧克力牛奶', brand: '明治', category: '飲料', unit: '瓶', emoji: '🍫' },
  '4714567890123': { name: '統一鮮乳', brand: '統一', category: '乳製品', unit: '瓶', emoji: '🥛' },
  '4710088001234': { name: '統一麵海鮮口味', brand: '統一', category: '麵食', unit: '包', emoji: '🍜' },
  '4711309001234': { name: '味全低脂優格', brand: '味全', category: '乳製品', unit: '杯', emoji: '🫙' },
  '4710088009012': { name: '御飯糰鮭魚', brand: '7-ELEVEN', category: '熟食', unit: '個', emoji: '🍙' },
  '8901030821013': { name: '可口可樂', brand: 'Coca-Cola', category: '飲料', unit: '瓶', emoji: '🥤' },
  '4901201234567': { name: '日本進口草莓果汁', brand: 'Tropicana', category: '飲料', unit: '瓶', emoji: '🍓' },
  '4008400201795': { name: '德國進口黑麥麵包', brand: 'Mestemacher', category: '烘焙', unit: '條', emoji: '🍞' },
}

// Random demo barcodes for "simulate scan" feature
export const DEMO_BARCODES = Object.keys(MOCK_DB)

export async function lookupBarcode(barcode) {
  // 1. Check local mock DB first
  if (MOCK_DB[barcode]) {
    return { found: true, ...MOCK_DB[barcode], barcode }
  }

  // 2. Try Open Food Facts API
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
      { signal: AbortSignal.timeout(5000) }
    )
    const data = await res.json()
    if (data.status === 1 && data.product) {
      const p = data.product
      return {
        found: true,
        barcode,
        name: p.product_name_zh || p.product_name || '未知商品',
        brand: p.brands || '',
        category: p.categories_tags?.[0]?.replace('en:', '') || '其他',
        unit: '個',
        emoji: '📦',
      }
    }
  } catch { /* ignore */ }

  // 3. Not found
  return { found: false, barcode }
}

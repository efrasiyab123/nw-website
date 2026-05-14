/** Listeler ve detayda tutarlı: Türkiye sitesi için gösterim her zaman TRY (₺). */
export function formatListingPrice(price: number | null | undefined): string {
  if (price == null || !Number.isFinite(price)) return 'İletişime geçin'
  try {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(price)
  } catch {
    return `${price.toLocaleString('tr-TR')} ₺`
  }
}

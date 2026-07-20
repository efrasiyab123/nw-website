/** CRM `type` alanı → Türkçe ilan türü etiketi */
export function formatListingKindLabel(type: string | null | undefined): string {
  if (!type?.trim()) return 'İlan'
  const t = type.trim()
  const lower = t.toLowerCase()

  if (lower === 'sale' || lower === 'satilik' || lower === 'satılık') return 'Satılık'
  if (lower === 'rent' || lower === 'kiralik' || lower === 'kiralık') return 'Kiralık'
  if (lower.includes('gunluk') || lower.includes('günlük')) return 'Günlük kiralık'
  if (lower === 'devren') return 'Devren'

  return t
}

export function isRentListingType(type: string | null | undefined): boolean {
  if (!type) return false
  const lower = type.trim().toLowerCase()
  return (
    lower === 'rent' ||
    lower === 'kiralik' ||
    lower === 'kiralık' ||
    lower.includes('gunluk') ||
    lower.includes('günlük')
  )
}

export function isSaleListingType(type: string | null | undefined): boolean {
  if (!type) return false
  const lower = type.trim().toLowerCase()
  return lower === 'sale' || lower === 'satilik' || lower === 'satılık'
}

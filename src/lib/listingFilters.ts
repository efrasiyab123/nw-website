import type { Prisma } from '@prisma/client'

const HIDDEN = ['Deleted', 'Archived', 'Sold'] as const

/** CRM'de yayınlanan ve web'de gösterilebilir ilanlar (agentComment dahil edilmez). */
export const publicListingBaseWhere = {
  deletedAt: null,
  status: { notIn: [...HIDDEN] },
  publishOnWebsite: true,
} satisfies Prisma.PropertyWhereInput

export type ParsedListingFilters = {
  kind: '' | 'sale' | 'rent'
  propertyType: string
  minPrice?: number
  maxPrice?: number
  minBedrooms?: number
  minAreaM2?: number
  maxAreaM2?: number
  q: string
  /** Fiyat aralığının para birimi; ilan hangi para birimiyle girildiyse onunla eşleşir. */
  cur: ListingCurrency
  district: string
}

export const LISTING_CURRENCIES = [
  { value: 'TRY', label: 'TL', symbol: '₺' },
  { value: 'EUR', label: 'Euro', symbol: '€' },
  { value: 'USD', label: 'Dolar', symbol: '$' },
  { value: 'GBP', label: 'Sterlin', symbol: '£' },
] as const
export type ListingCurrency = (typeof LISTING_CURRENCIES)[number]['value']

/** CRM'de aynı para birimi farklı yazılmış olabilir (TL / TRY / ₺). */
const CURRENCY_ALIASES: Record<ListingCurrency, string[]> = {
  TRY: ['TRY', 'TL', '₺'],
  EUR: ['EUR', 'EURO', '€'],
  USD: ['USD', 'DOLAR', '$'],
  GBP: ['GBP', 'STERLIN', '£'],
}

export function currencySymbol(cur: ListingCurrency): string {
  return LISTING_CURRENCIES.find((c) => c.value === cur)?.symbol ?? '₺'
}

export type PricePreset = {
  id: string
  label: string
  min?: number
  max?: number
}

export const salePricePresets: PricePreset[] = [
  { id: 'u5m', label: '5 M ₺ altı', max: 5_000_000 },
  { id: '5-10m', label: '5–10 M ₺', min: 5_000_000, max: 10_000_000 },
  { id: '10-20m', label: '10–20 M ₺', min: 10_000_000, max: 20_000_000 },
  { id: '20m+', label: '20 M ₺ üstü', min: 20_000_000 },
]

export const rentPricePresets: PricePreset[] = [
  { id: 'u15k', label: '15 bin altı', max: 15_000 },
  { id: '15-30k', label: '15–30 bin', min: 15_000, max: 30_000 },
  { id: '30-50k', label: '30–50 bin', min: 30_000, max: 50_000 },
  { id: '50k+', label: '50 bin üstü', min: 50_000 },
]

export const bedroomOptions = [
  { value: 1, label: '1+' },
  { value: 2, label: '2+' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
] as const

export const areaPresets = [
  { value: 50, label: '50+ m²' },
  { value: 100, label: '100+ m²' },
  { value: 150, label: '150+ m²' },
  { value: 200, label: '200+ m²' },
] as const

function parsePositiveInt(raw: string | undefined): number | undefined {
  if (raw == null || raw === '') return undefined
  const n = Number.parseInt(raw, 10)
  if (!Number.isFinite(n) || n < 0) return undefined
  return n
}

export function parseListingFilters(sp: Record<string, string | string[] | undefined>): ParsedListingFilters {
  const g = (k: string) => {
    const v = sp[k]
    return Array.isArray(v) ? v[0] : v
  }

  const kindRaw = (g('kind') ?? '').toLowerCase()
  const kind = kindRaw === 'sale' || kindRaw === 'rent' ? (kindRaw as 'sale' | 'rent') : ''

  let minPrice = parsePositiveInt(g('min'))
  let maxPrice = parsePositiveInt(g('max'))
  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    const t = minPrice
    minPrice = maxPrice
    maxPrice = t
  }

  const minBedrooms = parsePositiveInt(g('beds'))
  const minAreaM2 = parsePositiveInt(g('area'))
  const maxAreaM2 = parsePositiveInt(g('areaMax'))

  return {
    kind,
    propertyType: (g('propertyType') ?? '').trim(),
    minPrice,
    maxPrice,
    minBedrooms: minBedrooms != null && minBedrooms > 0 ? minBedrooms : undefined,
    minAreaM2: minAreaM2 != null && minAreaM2 > 0 ? minAreaM2 : undefined,
    maxAreaM2: maxAreaM2 != null && maxAreaM2 > 0 ? maxAreaM2 : undefined,
    q: (g('q') ?? '').trim().slice(0, 120),
    cur: (LISTING_CURRENCIES.some((c) => c.value === (g('cur') ?? '').toUpperCase()) ? (g('cur') as string).toUpperCase() : 'TRY') as ListingCurrency,
    district: (g('district') ?? '').trim().slice(0, 60),
  }
}

export function filtersToSearchParams(f: ParsedListingFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.kind) p.set('kind', f.kind)
  if (f.propertyType) p.set('propertyType', f.propertyType)
  if (f.minPrice != null) p.set('min', String(f.minPrice))
  if (f.maxPrice != null) p.set('max', String(f.maxPrice))
  if (f.minBedrooms != null) p.set('beds', String(f.minBedrooms))
  if (f.minAreaM2 != null) p.set('area', String(f.minAreaM2))
  if (f.maxAreaM2 != null) p.set('areaMax', String(f.maxAreaM2))
  if (f.q) p.set('q', f.q)
  if (f.cur !== 'TRY' && (f.minPrice != null || f.maxPrice != null)) p.set('cur', f.cur)
  if (f.district) p.set('district', f.district)
  return p
}

/** Ana sayfa (/) üzerindeki ilan listesi için sayfa + filtre URL'si. */
export function buildListingsHref(page: number, f: ParsedListingFilters): string {
  const p = filtersToSearchParams(f)
  if (page > 1) p.set('page', String(page))
  const s = p.toString()
  return s ? `/ilan?${s}` : '/ilan'
}

export function emptyListingFilters(): ParsedListingFilters {
  return {
    kind: '',
    propertyType: '',
    minPrice: undefined,
    maxPrice: undefined,
    minBedrooms: undefined,
    minAreaM2: undefined,
    q: '',
    cur: 'TRY',
    district: '',
  }
}

export function countActiveFilters(f: ParsedListingFilters): number {
  let n = 0
  if (f.kind) n += 1
  if (f.propertyType) n += 1
  if (f.minPrice != null) n += 1
  if (f.maxPrice != null) n += 1
  if (f.minBedrooms != null) n += 1
  if (f.minAreaM2 != null) n += 1
  if (f.q) n += 1
  if (f.district) n += 1
  return n
}

export function formatFilterAmount(amount: number, cur: ListingCurrency = 'TRY'): string {
  const sym = currencySymbol(cur)
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000
    return Number.isInteger(m) ? `${m} M ${sym}` : `${m.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} M ${sym}`
  }
  if (amount >= 1_000) {
    const k = amount / 1_000
    return Number.isInteger(k) ? `${k} bin ${sym}` : `${k.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} bin ${sym}`
  }
  return `${amount.toLocaleString('tr-TR')} ${sym}`
}

export function describeActiveFilters(f: ParsedListingFilters): { key: keyof ParsedListingFilters; label: string }[] {
  const chips: { key: keyof ParsedListingFilters; label: string }[] = []
  if (f.kind === 'sale') chips.push({ key: 'kind', label: 'Satılık' })
  if (f.kind === 'rent') chips.push({ key: 'kind', label: 'Kiralık' })
  if (f.propertyType) chips.push({ key: 'propertyType', label: f.propertyType })
  if (f.minPrice != null && f.maxPrice != null) {
    chips.push({ key: 'minPrice', label: `${formatFilterAmount(f.minPrice, f.cur)} – ${formatFilterAmount(f.maxPrice, f.cur)}` })
  } else if (f.minPrice != null) {
    chips.push({ key: 'minPrice', label: `${formatFilterAmount(f.minPrice, f.cur)} ve üzeri` })
  } else if (f.maxPrice != null) {
    chips.push({ key: 'maxPrice', label: `${formatFilterAmount(f.maxPrice, f.cur)} altı` })
  }
  if (f.minBedrooms != null) chips.push({ key: 'minBedrooms', label: `${f.minBedrooms}+ oda` })
  if (f.minAreaM2 != null) chips.push({ key: 'minAreaM2', label: `${f.minAreaM2}+ m²` })
  if (f.maxAreaM2 != null) chips.push({ key: 'maxAreaM2', label: `en çok ${f.maxAreaM2} m²` })
  if (f.q) chips.push({ key: 'q', label: `“${f.q}”` })
  if (f.district) chips.push({ key: 'district', label: f.district })
  return chips
}

export function clearFilterKey(f: ParsedListingFilters, key: keyof ParsedListingFilters): ParsedListingFilters {
  const next = { ...f }
  if (key === 'kind' || key === 'propertyType' || key === 'q' || key === 'district') {
    next[key] = '' as never
  } else {
    next[key] = undefined as never
  }
  if (key === 'minPrice' || key === 'maxPrice') {
    next.minPrice = undefined
    next.maxPrice = undefined
  }
  return next
}

export function buildPublicListingWhere(f: ParsedListingFilters): Prisma.PropertyWhereInput {
  const parts: Prisma.PropertyWhereInput[] = [{ ...publicListingBaseWhere }]

  if (f.kind === 'sale') {
    parts.push({
      OR: [
        { type: { equals: 'Sale', mode: 'insensitive' } },
        { type: { equals: 'Satilik', mode: 'insensitive' } },
        { type: { contains: 'Satılık', mode: 'insensitive' } },
        { type: { contains: 'Satilik', mode: 'insensitive' } },
      ],
    })
  }
  if (f.kind === 'rent') {
    parts.push({
      OR: [
        { type: { equals: 'Rent', mode: 'insensitive' } },
        { type: { equals: 'Kiralik', mode: 'insensitive' } },
        { type: { contains: 'Kiralık', mode: 'insensitive' } },
        { type: { contains: 'Kiralik', mode: 'insensitive' } },
        { type: { equals: 'Gunluk Kiralik', mode: 'insensitive' } },
        { type: { contains: 'Gunluk', mode: 'insensitive' } },
        { type: { contains: 'Günlük', mode: 'insensitive' } },
      ],
    })
  }

  if (f.propertyType) {
    parts.push({ propertyType: { equals: f.propertyType, mode: 'insensitive' } })
  }
  if (f.minPrice != null || f.maxPrice != null) {
    // Fiyat yalnızca filtrelemede kullanılır, sitede gösterilmez. Para birimi ilanınkiyle eşleşmeli.
    parts.push({ OR: CURRENCY_ALIASES[f.cur].map((c) => ({ currency: { equals: c, mode: 'insensitive' as const } })) })
  }
  if (f.minPrice != null) {
    parts.push({ price: { not: null, gte: f.minPrice } })
  }
  if (f.maxPrice != null) {
    parts.push({ price: { not: null, lte: f.maxPrice } })
  }
  if (f.district) {
    parts.push({ district: { equals: f.district, mode: 'insensitive' } })
  }
  if (f.minBedrooms != null) {
    parts.push({ bedrooms: { gte: f.minBedrooms } })
  }
  if (f.minAreaM2 != null) {
    parts.push({
      OR: [{ sqftNet: { gte: f.minAreaM2 } }, { sqftGross: { gte: f.minAreaM2 } }],
    })
  }
  if (f.maxAreaM2 != null) {
    parts.push({
      OR: [{ sqftNet: { lte: f.maxAreaM2 } }, { AND: [{ sqftNet: null }, { sqftGross: { lte: f.maxAreaM2 } }] }],
    })
  }
  if (f.q) {
    parts.push({
      OR: [
        { title: { contains: f.q, mode: 'insensitive' } },
        { neighborhood: { contains: f.q, mode: 'insensitive' } },
        { district: { contains: f.q, mode: 'insensitive' } },
      ],
    })
  }

  return { AND: parts }
}

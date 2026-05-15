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
  city: string
  district: string
  propertyType: string
  minPrice?: number
  maxPrice?: number
  q: string
}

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

  return {
    kind,
    city: (g('city') ?? '').trim(),
    district: (g('district') ?? '').trim(),
    propertyType: (g('propertyType') ?? '').trim(),
    minPrice,
    maxPrice,
    q: (g('q') ?? '').trim().slice(0, 120),
  }
}

export function filtersToSearchParams(f: ParsedListingFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.kind) p.set('kind', f.kind)
  if (f.city) p.set('city', f.city)
  if (f.district) p.set('district', f.district)
  if (f.propertyType) p.set('propertyType', f.propertyType)
  if (f.minPrice != null) p.set('min', String(f.minPrice))
  if (f.maxPrice != null) p.set('max', String(f.maxPrice))
  if (f.q) p.set('q', f.q)
  return p
}

/** Ana sayfa (/) üzerindeki ilan listesi için sayfa + filtre URL’si. */
export function buildListingsHref(page: number, f: ParsedListingFilters): string {
  const p = filtersToSearchParams(f)
  if (page > 1) p.set('page', String(page))
  const s = p.toString()
  return s ? `/?${s}` : '/'
}

export function countActiveFilters(f: ParsedListingFilters): number {
  let n = 0
  if (f.kind) n += 1
  if (f.city) n += 1
  if (f.district) n += 1
  if (f.propertyType) n += 1
  if (f.minPrice != null) n += 1
  if (f.maxPrice != null) n += 1
  if (f.q) n += 1
  return n
}

export function buildPublicListingWhere(f: ParsedListingFilters): Prisma.PropertyWhereInput {
  const parts: Prisma.PropertyWhereInput[] = [{ ...publicListingBaseWhere }]

  if (f.kind === 'sale') {
    parts.push({
      OR: [
        { type: { contains: 'Satılık', mode: 'insensitive' } },
        { type: { equals: 'Sale', mode: 'insensitive' } },
      ],
    })
  }
  if (f.kind === 'rent') {
    parts.push({
      OR: [
        { type: { contains: 'Kiralık', mode: 'insensitive' } },
        { type: { equals: 'Rent', mode: 'insensitive' } },
      ],
    })
  }

  if (f.city) {
    parts.push({ city: { equals: f.city, mode: 'insensitive' } })
  }
  if (f.district) {
    parts.push({ district: { equals: f.district, mode: 'insensitive' } })
  }
  if (f.propertyType) {
    parts.push({ propertyType: { equals: f.propertyType, mode: 'insensitive' } })
  }
  if (f.minPrice != null) {
    parts.push({ price: { not: null, gte: f.minPrice } })
  }
  if (f.maxPrice != null) {
    parts.push({ price: { not: null, lte: f.maxPrice } })
  }
  if (f.q) {
    parts.push({ title: { contains: f.q, mode: 'insensitive' } })
  }

  return { AND: parts }
}

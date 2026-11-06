import { getPrisma } from '@/lib/db'
import type { Prisma } from '@prisma/client'
import type { ParsedListingFilters } from '@/lib/listingFilters'
import { buildPublicListingWhere, publicListingBaseWhere } from '@/lib/listingFilters'

export const publicPropertyDetailSelect = {
  id: true,
  title: true,
  description: true,
  type: true,
  propertyType: true,
  status: true,
  bedrooms: true,
  bathrooms: true,
  sqftGross: true,
  sqftNet: true,
  rooms: true,
  buildingAge: true,
  floor: true,
  totalFloors: true,
  heating: true,
  facade: true,
  country: true,
  city: true,
  district: true,
  neighborhood: true,
  latitude: true,
  longitude: true,
  mainimage: true,
  promoVideo: true,
  deedStatus: true,
  createdAt: true,
  updatedAt: true,
  images: {
    orderBy: { id: 'asc' as const },
    select: { id: true, url: true },
  },
  features: {
    where: { isInternal: false },
    orderBy: { name: 'asc' as const },
    select: { id: true, name: true },
  },
} satisfies Prisma.PropertySelect

export type PublicPropertyDetail = Prisma.PropertyGetPayload<{ select: typeof publicPropertyDetailSelect }> & {
  /** CRM `extra` içinden yalnızca web'e uygun alanlar (malik, not vb. asla gelmez). */
  floorPlan: string | null
  featureGroups: { label: string; values: string[] }[]
  /** 360° / 3D sanal tur (yalnızca https) */
  virtualTourUrl: string | null
  /** Yakın yerlere uzaklıklar: [{ label: 'Okul', distance: '700 m' }] */
  nearby: { label: string; distance: string }[]
  /** CRM'deki fotoğraf sırası (extra.imageUrls); yalnızca bu ilanın kendi fotoğrafları */
  imageOrder: string[]
}

/** `extra` JSON'undan yalnızca kat planı ve özellik listeleri alınır; geri kalanı (iç notlar) dışarı çıkmaz. */
const EXTRA_FEATURE_GROUPS: [string, string][] = [
  ['featuresInterior', 'İç özellikler'],
  ['featuresExterior', 'Dış özellikler'],
  ['featuresView', 'Manzara'],
  ['featuresFacade', 'Cephe'],
  ['featuresNeighborhood', 'Muhit'],
  ['featuresAccessibility', 'Engelli uygunluk'],
]

function publicExtra(extra: unknown): Pick<PublicPropertyDetail, 'floorPlan' | 'featureGroups' | 'virtualTourUrl' | 'nearby' | 'imageOrder'> {
  const e = extra && typeof extra === 'object' && !Array.isArray(extra) ? (extra as Record<string, unknown>) : {}
  const floorPlan = typeof e.floorPlan === 'string' && e.floorPlan.trim() ? e.floorPlan.trim() : null
  const featureGroups = EXTRA_FEATURE_GROUPS.map(([key, label]) => ({
    label,
    values: Array.isArray(e[key]) ? (e[key] as unknown[]).filter((v): v is string => typeof v === 'string' && !!v.trim()) : [],
  })).filter((g) => g.values.length)
  let virtualTourUrl: string | null = null
  if (typeof e.virtualTourUrl === 'string') {
    try {
      const u = new URL(e.virtualTourUrl.trim())
      if (u.protocol === 'https:') virtualTourUrl = u.toString()
    } catch {
      /* geçersiz bağlantı gösterilmez */
    }
  }
  const rawNearby = e.nearbyDistances && typeof e.nearbyDistances === 'object' && !Array.isArray(e.nearbyDistances) ? (e.nearbyDistances as Record<string, unknown>) : {}
  const nearby = Object.entries(rawNearby)
    .filter(([label, d]) => label.trim() && typeof d === 'string' && d.trim())
    .map(([label, d]) => ({ label: label.trim().slice(0, 40), distance: String(d).trim().slice(0, 20) }))
  const imageOrder = Array.isArray(e.imageUrls) ? e.imageUrls.filter((u): u is string => typeof u === 'string' && !!u.trim()) : []
  return { floorPlan, featureGroups, virtualTourUrl, nearby, imageOrder }
}

const mediaTail = (ref: string | null | undefined) => (ref ? (ref.split('?')[0].split('/').pop() ?? '').trim() : '')

/**
 * İlan galerisi: kapak önce, ardından CRM'de dizilen sıra. Yalnızca ilanın kendi fotoğrafları
 * (mainimage + images tablosu) kullanılır; başka ilana ait bir referans galeriye giremez.
 */
export function orderedGalleryRefs(p: Pick<PublicPropertyDetail, 'mainimage' | 'images' | 'imageOrder'>): string[] {
  const own = new Map<string, string>()
  for (const ref of [p.mainimage, ...p.images.map((i) => i.url)]) {
    const key = mediaTail(ref)
    if (key && ref && !own.has(key)) own.set(key, ref)
  }
  const ordered: string[] = []
  const seen = new Set<string>()
  const push = (ref: string | null | undefined) => {
    const key = mediaTail(ref)
    if (!key || seen.has(key) || !own.has(key)) return
    seen.add(key)
    ordered.push(own.get(key) as string)
  }
  push(p.mainimage)
  p.imageOrder.forEach(push)
  p.images.forEach((i) => push(i.url))
  return ordered
}

export async function getPublicPropertyById(id: string): Promise<PublicPropertyDetail | null> {
  if (!id || id.length > 64) return null

  const row = await getPrisma().property.findFirst({
    where: {
      id,
      ...publicListingBaseWhere,
    },
    select: { ...publicPropertyDetailSelect, extra: true },
  })
  if (!row) return null
  const { extra, ...rest } = row
  return { ...rest, ...publicExtra(extra) }
}

const LIST_PAGE_SIZE = 12
const MAX_LIST_OFFSET = 10_000

// Fiyat bilinçli olarak seçilmez: web sitesinde fiyat gösterilmez.
const listSelect = {
  id: true,
  title: true,
  type: true,
  propertyType: true,
  city: true,
  district: true,
  neighborhood: true,
  rooms: true,
  bedrooms: true,
  bathrooms: true,
  sqftGross: true,
  sqftNet: true,
  mainimage: true,
  images: { orderBy: { id: 'asc' as const }, take: 1, select: { url: true } },
} satisfies Prisma.PropertySelect

export type PublicListingCard = Prisma.PropertyGetPayload<{ select: typeof listSelect }>

const baseListWhere: Prisma.PropertyWhereInput = publicListingBaseWhere

export type ListingFilterOptions = {
  propertyTypes: string[]
}

/** Filtre formu için benzersiz yapı tipi listesi */
export async function getListingFilterOptions(): Promise<ListingFilterOptions> {
  const ptRows = await getPrisma().property.findMany({
    where: { ...baseListWhere },
    select: { propertyType: true },
    distinct: ['propertyType'],
    orderBy: { propertyType: 'asc' },
  })

  const propertyTypes = ptRows.map((r) => r.propertyType).filter((t): t is string => Boolean(t?.trim()))

  return { propertyTypes }
}

export type ListingSort = '' | 'old' | 'area_desc' | 'area_asc'

const SORT_ORDER: Record<ListingSort, Prisma.PropertyOrderByWithRelationInput[]> = {
  '': [{ createdAt: 'desc' }],
  old: [{ createdAt: 'asc' }],
  area_desc: [{ sqftGross: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
  area_asc: [{ sqftGross: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }],
}

export async function listPublicPropertiesPage(
  page: number,
  filters: ParsedListingFilters,
  opts: { pageSize?: number; sort?: ListingSort } = {},
): Promise<{
  items: PublicListingCard[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}> {
  const pageSize = opts.pageSize && [8, 12, 24].includes(opts.pageSize) ? opts.pageSize : LIST_PAGE_SIZE
  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1
  const where = buildPublicListingWhere(filters)

  const total = await getPrisma().property.count({ where })
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const clampedPage = Math.min(Math.max(1, safePage), totalPages)
  const skip = (clampedPage - 1) * pageSize

  if (skip > MAX_LIST_OFFSET) {
    return { items: [], total, page: clampedPage, pageSize, totalPages }
  }

  const items = await getPrisma().property.findMany({
    where,
    orderBy: SORT_ORDER[opts.sort ?? ''] ?? SORT_ORDER[''],
    skip,
    take: pageSize,
    select: listSelect,
  })

  return { items, total, page: clampedPage, pageSize, totalPages }
}

export async function listPublicPropertySitemapEntries(): Promise<{ id: string; updatedAt: Date }[]> {
  return getPrisma().property.findMany({
    where: publicListingBaseWhere,
    select: { id: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  })
}

/** Detay sayfası — aynı bölge / tip benzer ilanlar */
export async function listSimilarProperties(
  excludeId: string,
  property: Pick<PublicPropertyDetail, 'type' | 'propertyType' | 'city' | 'district'>,
  limit = 3,
): Promise<PublicListingCard[]> {
  const tiers: Prisma.PropertyWhereInput[] = []
  if (property.district?.trim()) {
    tiers.push({ district: { equals: property.district.trim(), mode: 'insensitive' } })
  }
  if (property.city?.trim()) {
    tiers.push({ city: { equals: property.city.trim(), mode: 'insensitive' } })
  }
  if (property.propertyType?.trim()) {
    tiers.push({ propertyType: { equals: property.propertyType.trim(), mode: 'insensitive' } })
  }
  tiers.push({ type: { equals: property.type, mode: 'insensitive' } })
  tiers.push({})

  const picked: PublicListingCard[] = []
  const seen = new Set<string>([excludeId])

  for (const tier of tiers) {
    if (picked.length >= limit) break
    const rows = await getPrisma().property.findMany({
      where: {
        ...publicListingBaseWhere,
        id: { notIn: [...seen] },
        ...tier,
      },
      orderBy: { createdAt: 'desc' },
      take: limit - picked.length,
      select: listSelect,
    })
    for (const row of rows) {
      if (seen.has(row.id)) continue
      seen.add(row.id)
      picked.push(row)
      if (picked.length >= limit) break
    }
  }

  return picked
}

/** Ana sayfa: son ilanlar, semt bazında ilan sayıları ve toplam. */
export async function getHomePageData(limit = 6): Promise<{
  latest: PublicListingCard[]
  districts: { name: string; count: number; image: string | null }[]
  total: number
  saleCount: number
  rentCount: number
}> {
  const prisma = getPrisma()
  const [latest, groups, total, saleCount, rentCount] = await Promise.all([
    prisma.property.findMany({ where: baseListWhere, orderBy: { createdAt: 'desc' }, take: limit, select: listSelect }),
    prisma.property.groupBy({
      by: ['district'],
      where: { ...baseListWhere, district: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { district: 'desc' } },
      take: 8,
    }),
    prisma.property.count({ where: baseListWhere }),
    prisma.property.count({ where: buildPublicListingWhere({ ...emptyFilters(), kind: 'sale' }) }),
    prisma.property.count({ where: buildPublicListingWhere({ ...emptyFilters(), kind: 'rent' }) }),
  ])
  const districts = await Promise.all(
    groups
      .filter((g) => g.district?.trim())
      .map(async (g) => {
        // Kapak için konut fotoğrafı tercih edilir; arsa görsellerinde çoğu zaman afiş/yazı oluyor.
        const covers = await prisma.property.findMany({
          where: { ...baseListWhere, district: g.district, mainimage: { not: null } },
          orderBy: { createdAt: 'desc' },
          take: 6,
          select: { mainimage: true, propertyType: true },
        })
        const cover = covers.find((c) => /villa|daire|konut|müstakil/i.test(c.propertyType)) ?? covers[0]
        return { name: g.district as string, count: g._count._all, image: cover?.mainimage ?? null }
      }),
  )
  return { latest, districts, total, saleCount, rentCount }
}

function emptyFilters(): ParsedListingFilters {
  return { kind: '', propertyType: '', q: '', cur: 'TRY', district: '' }
}

/** Filtre için yayındaki ilanların ilçe listesi (alfabetik). */
export async function listPublicDistricts(): Promise<string[]> {
  const rows = await getPrisma().property.findMany({
    where: { ...baseListWhere, district: { not: null } },
    select: { district: true },
    distinct: ['district'],
    orderBy: { district: 'asc' },
  })
  return rows.map((r) => r.district).filter((d): d is string => !!d?.trim())
}

/** Yan paneldeki "Son eklenen ilanlar" listesi. */
export async function listLatestPublicProperties(limit = 5): Promise<PublicListingCard[]> {
  return getPrisma().property.findMany({ where: baseListWhere, orderBy: { createdAt: 'desc' }, take: limit, select: listSelect })
}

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
  price: true,
  currency: true,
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

export type PublicPropertyDetail = Prisma.PropertyGetPayload<{ select: typeof publicPropertyDetailSelect }>

export async function getPublicPropertyById(id: string): Promise<PublicPropertyDetail | null> {
  if (!id || id.length > 64) return null

  return getPrisma().property.findFirst({
    where: {
      id,
      ...publicListingBaseWhere,
    },
    select: publicPropertyDetailSelect,
  })
}

const LIST_PAGE_SIZE = 24
const MAX_LIST_OFFSET = 10_000

const listSelect = {
  id: true,
  title: true,
  type: true,
  propertyType: true,
  city: true,
  district: true,
  price: true,
  currency: true,
  mainimage: true,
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

export async function listPublicPropertiesPage(
  page: number,
  filters: ParsedListingFilters,
): Promise<{
  items: PublicListingCard[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}> {
  const pageSize = LIST_PAGE_SIZE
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
    orderBy: { createdAt: 'desc' },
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

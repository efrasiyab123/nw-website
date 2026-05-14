import { getPrisma } from '@/lib/db'
import type { Prisma } from '@prisma/client'
import type { ParsedListingFilters } from '@/lib/listingFilters'
import { buildPublicListingWhere } from '@/lib/listingFilters'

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

const HIDDEN_STATUSES = ['Deleted', 'Archived', 'Sold'] as const

export async function getPublicPropertyById(id: string): Promise<PublicPropertyDetail | null> {
  if (!id || id.length > 64) return null

  return getPrisma().property.findFirst({
    where: {
      id,
      deletedAt: null,
      status: { notIn: [...HIDDEN_STATUSES] },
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

const baseListWhere: Prisma.PropertyWhereInput = {
  deletedAt: null,
  status: { notIn: [...HIDDEN_STATUSES] },
}

export type ListingFilterOptions = {
  cities: string[]
  districts: string[]
  propertyTypes: string[]
}

/** Filtre formu için benzersiz şehir / ilçe / yapı tipi listeleri */
export async function getListingFilterOptions(cityForDistricts?: string): Promise<ListingFilterOptions> {
  const [cityRows, districtRows, ptRows] = await Promise.all([
    getPrisma().property.findMany({
      where: { ...baseListWhere },
      select: { city: true },
      distinct: ['city'],
      orderBy: { city: 'asc' },
    }),
    getPrisma().property.findMany({
      where: {
        ...baseListWhere,
        ...(cityForDistricts
          ? { city: { equals: cityForDistricts, mode: 'insensitive' } }
          : {}),
      },
      select: { district: true },
      distinct: ['district'],
      orderBy: { district: 'asc' },
    }),
    getPrisma().property.findMany({
      where: { ...baseListWhere },
      select: { propertyType: true },
      distinct: ['propertyType'],
      orderBy: { propertyType: 'asc' },
    }),
  ])

  const cities = cityRows.map((r) => r.city).filter((c): c is string => Boolean(c?.trim()))
  const districts = districtRows.map((r) => r.district).filter((d): d is string => Boolean(d?.trim()))
  const propertyTypes = ptRows.map((r) => r.propertyType).filter((t): t is string => Boolean(t?.trim()))

  return { cities, districts, propertyTypes }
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

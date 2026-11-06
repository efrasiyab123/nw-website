import Link from 'next/link'
import HlPropertyCard from '@/components/hl/HlPropertyCard'
import LeatestProperties from '@/components/homelengo/property-details/LeatestProperties'
import FilterSidebar from '@/components/homelengo/listing/FilterSidebar'
import ListToolbarSelects from '@/components/homelengo/listing/ListToolbarSelects'
import ViewToggle from '@/components/homelengo/listing/ViewToggle'
import { getCrmPublicOriginOrNull, toCrmAbsoluteMediaUrl } from '@/lib/crmMedia'
import { dbErrorHint } from '@/lib/dbErrorHint'
import { buildListingsHref, clearFilterKey, describeActiveFilters, filtersToSearchParams, parseListingFilters } from '@/lib/listingFilters'
import {
  getListingFilterOptions,
  listLatestPublicProperties,
  listPublicDistricts,
  listPublicPropertiesPage,
  type ListingSort,
} from '@/lib/publicProperty'
import { createPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata = createPageMetadata({
  title: 'Satılık ve kiralık ilanlar',
  description: "Konya'da satılık ve kiralık daire, arsa, villa ve işyeri ilanları. Tür, ilçe, oda sayısı ve m²'ye göre filtreleyin.",
  path: '/ilan',
  keywords: ['Konya ilanlar', 'satılık daire Konya', 'kiralık daire Konya', 'Konya arsa'],
})

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

/** Homelengo "Property Listing" (sidebar grid) sayfası, CRM verisiyle. */
export default async function ListingsPage({ searchParams }: Props) {
  const sp = await searchParams
  const filters = parseListingFilters(sp)
  const view = one(sp.view) === 'list' ? 'list' : 'grid'
  const sort = (['old', 'area_desc', 'area_asc'].includes(one(sp.sort)) ? one(sp.sort) : '') as ListingSort
  const per = [8, 12, 24].includes(Number(one(sp.per))) ? Number(one(sp.per)) : 12
  const rawPage = Number.parseInt(one(sp.page) || '1', 10)
  const crmOrigin = getCrmPublicOriginOrNull() ?? 'https://crm.newworldemlak.com.tr'

  let data: Awaited<ReturnType<typeof listPublicPropertiesPage>>
  let propertyTypes: string[] = []
  let districts: string[] = []
  let latest: Awaited<ReturnType<typeof listLatestPublicProperties>> = []
  try {
    const [page, options, districtList, latestList] = await Promise.all([
      listPublicPropertiesPage(Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1, filters, { pageSize: per, sort }),
      getListingFilterOptions(),
      listPublicDistricts(),
      listLatestPublicProperties(5),
    ])
    data = page
    propertyTypes = options.propertyTypes
    districts = districtList
    latest = latestList
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Veritabanına bağlanılamadı.'
    return (
      <section className="flat-section">
        <div className="container">
          <div className="alert alert-warning">
            <strong>İlanlar şu an yüklenemiyor.</strong> {dbErrorHint(message)}
          </div>
        </div>
      </section>
    )
  }

  // Görünüm / sıralama / sayfa boyutu filtrelerle birlikte URL'de taşınır.
  const baseQuery = filtersToSearchParams(filters)
  if (sort) baseQuery.set('sort', sort)
  if (per !== 12) baseQuery.set('per', String(per))
  const withParams = (extra: Record<string, string | null>) => {
    const p = new URLSearchParams(baseQuery)
    if (view === 'list') p.set('view', 'list')
    for (const [k, v] of Object.entries(extra)) {
      if (v == null) p.delete(k)
      else p.set(k, v)
    }
    const s = p.toString()
    return s ? `/ilan?${s}` : '/ilan'
  }
  const pageHref = (n: number) => withParams({ page: n > 1 ? String(n) : null })
  const toolbarQuery = new URLSearchParams(baseQuery)
  if (view === 'list') toolbarQuery.set('view', 'list')

  const chips = describeActiveFilters(filters)
  const heading = filters.kind === 'sale' ? 'Satılık İlanlar' : filters.kind === 'rent' ? 'Kiralık İlanlar' : 'İlan Listesi'
  const latestItems = latest.map((s) => ({
    id: s.id,
    title: s.title,
    image: toCrmAbsoluteMediaUrl(crmOrigin, s.mainimage || s.images[0]?.url),
    rooms: s.rooms || (s.bedrooms != null ? String(s.bedrooms) : null),
    size: s.sqftNet || s.sqftGross ? `${Math.round((s.sqftNet || s.sqftGross) as number).toLocaleString('tr-TR')} m²` : null,
    location: [s.district, s.city].filter(Boolean).join(', '),
  }))
  const pages = Array.from({ length: data.totalPages }, (_, i) => i + 1)

  return (
    <section className="flat-section flat-recommended flat-sidebar">
      <div className="container">
        <div className="box-title-listing">
          <div className="box-left">
            <h1 className="fw-8 h3">{heading}</h1>
            <p className="text">Şu anda {data.total} ilan listeleniyor.</p>
          </div>
          <div className="box-filter-tab">
            <ViewToggle gridHref={withParams({ view: null, page: null })} listHref={withParams({ view: 'list', page: null })} view={view} />
            <ListToolbarSelects query={toolbarQuery.toString()} per={per} sort={sort} />
          </div>
        </div>
        <div className="row">
          <div className="col-xl-4 col-lg-5">
            <div className="widget-sidebar fixed-sidebar">
              <FilterSidebar
                initial={{
                  kind: filters.kind,
                  q: filters.q,
                  propertyType: filters.propertyType,
                  district: filters.district,
                  beds: filters.minBedrooms != null ? String(filters.minBedrooms) : '',
                  min: filters.minPrice,
                  max: filters.maxPrice,
                  cur: filters.cur,
                  area: filters.minAreaM2,
                  areaMax: filters.maxAreaM2,
                  view,
                  sort,
                }}
                propertyTypes={propertyTypes}
                districts={districts}
              />
              {latestItems.length ? (
                <div className="widget-box box-latest-property">
                  <LeatestProperties items={latestItems} title="Son Eklenen İlanlar" />
                </div>
              ) : null}
            </div>
          </div>
          <div className="col-xl-8 col-lg-7 flat-animate-tab">
            {chips.length ? (
              <div className="d-flex flex-wrap gap-2 mb-20">
                {chips.map((c) => (
                  <Link key={c.key} href={buildListingsHref(1, clearFilterKey(filters, c.key))} className="nw-hl-chip" title="Filtreyi kaldır">
                    {c.label} ×
                  </Link>
                ))}
              </div>
            ) : null}
            <div className="tab-content">
              <div className="tab-pane active show" role="tabpanel">
                {data.items.length ? (
                  <div className="row">
                    {data.items.map((p) => (
                      <div key={p.id} className={view === 'list' ? 'col-md-12' : 'col-md-6'}>
                        <HlPropertyCard property={p} crmOrigin={crmOrigin} variant={view} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="nw-hl-empty">
                    <h5>Bu kriterlere uygun ilan bulunamadı</h5>
                    <p className="text-variant-1">Filtreleri genişletin ya da bize ulaşın; aradığınız evi sizin için bulalım.</p>
                    <Link href="/ilan" className="tf-btn primary">
                      Tüm ilanlar
                    </Link>
                  </div>
                )}
                {data.totalPages > 1 ? (
                  <ul className="wd-navigation mt-20">
                    <li>
                      <Link href={pageHref(Math.max(1, data.page - 1))} className="nav-item" aria-label="Önceki sayfa">
                        <i className="icon icon-arr-l" />
                      </Link>
                    </li>
                    {pages.map((n) => (
                      <li key={n}>
                        <Link href={pageHref(n)} className={`nav-item ${n === data.page ? 'active' : ''}`}>
                          {n}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link href={pageHref(Math.min(data.totalPages, data.page + 1))} className="nav-item" aria-label="Sonraki sayfa">
                        <i className="icon icon-arr-r" />
                      </Link>
                    </li>
                  </ul>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

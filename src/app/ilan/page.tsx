import Link from 'next/link'
import HlPropertyCard from '@/components/hl/HlPropertyCard'
import { getCrmPublicOriginOrNull } from '@/lib/crmMedia'
import { dbErrorHint } from '@/lib/dbErrorHint'
import {
  LISTING_CURRENCIES,
  areaPresets,
  bedroomOptions,
  buildListingsHref,
  clearFilterKey,
  describeActiveFilters,
  parseListingFilters,
} from '@/lib/listingFilters'
import { getListingFilterOptions, listPublicDistricts, listPublicPropertiesPage } from '@/lib/publicProperty'
import { createPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata = createPageMetadata({
  title: 'Satılık ve kiralık ilanlar',
  description: 'Konya\'da satılık ve kiralık daire, arsa, villa ve işyeri ilanları. Tür, ilçe, oda sayısı ve m²\'ye göre filtreleyin.',
  path: '/ilan',
  keywords: ['Konya ilanlar', 'satılık daire Konya', 'kiralık daire Konya', 'Konya arsa'],
})

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ListingsPage({ searchParams }: Props) {
  const sp = await searchParams
  const filters = parseListingFilters(sp)
  const rawPage = Number.parseInt(typeof sp.page === 'string' ? sp.page : '1', 10)
  const crmOrigin = getCrmPublicOriginOrNull() ?? 'https://crm.newworldemlak.com.tr'

  let data: Awaited<ReturnType<typeof listPublicPropertiesPage>>
  let propertyTypes: string[] = []
  let districts: string[] = []
  try {
    const [page, options, districtList] = await Promise.all([
      listPublicPropertiesPage(Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1, filters),
      getListingFilterOptions(),
      listPublicDistricts(),
    ])
    data = page
    propertyTypes = options.propertyTypes
    districts = districtList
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

  const chips = describeActiveFilters(filters)
  const heading = filters.kind === 'sale' ? 'Satılık İlanlar' : filters.kind === 'rent' ? 'Kiralık İlanlar' : 'Tüm İlanlar'

  return (
    <>
      <section className="nw-hl-pagetitle">
        <div className="container">
          <ul className="breadcrumb">
            <li>
              <Link href="/">Ana Sayfa</Link>
            </li>
            <li>/ {heading}</li>
          </ul>
          <h1 className="text-center h2">{heading}</h1>
        </div>
      </section>

      <section className="flat-section flat-recommended flat-sidebar nw-hl-listing">
        <div className="container">
          <div className="row">
            <div className="col-xl-4 col-lg-5">
              <div className="widget-sidebar fixed-sidebar">
                <div className="flat-tab flat-tab-form widget-filter-search widget-box">
                  <div className="h7 title fw-7 mb-3">İlan Ara</div>
                  <form action="/ilan" method="get" className="nw-hl-filter">
                    <div className="form-style mb-3">
                      <label className="form-label small fw-6">İlan türü</label>
                      <select name="kind" className="form-select nw-hl-select" defaultValue={filters.kind}>
                        <option value="">Tümü</option>
                        <option value="sale">Satılık</option>
                        <option value="rent">Kiralık</option>
                      </select>
                    </div>
                    <div className="form-style mb-3">
                      <label className="form-label small fw-6">Anahtar kelime</label>
                      <input type="text" name="q" className="form-control" placeholder="Başlık, mahalle, ilçe…" defaultValue={filters.q} maxLength={120} />
                    </div>
                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <label className="form-label small fw-6">Tip</label>
                        <select name="propertyType" className="form-select nw-hl-select" defaultValue={filters.propertyType}>
                          <option value="">Tümü</option>
                          {propertyTypes.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-6">İlçe</label>
                        <select name="district" className="form-select nw-hl-select" defaultValue={filters.district}>
                          <option value="">Tümü</option>
                          {districts.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <label className="form-label small fw-6">Oda</label>
                        <select name="beds" className="form-select nw-hl-select" defaultValue={filters.minBedrooms ?? ''}>
                          <option value="">Farketmez</option>
                          {bedroomOptions.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-6">Alan</label>
                        <select name="area" className="form-select nw-hl-select" defaultValue={filters.minAreaM2 ?? ''}>
                          <option value="">Farketmez</option>
                          {areaPresets.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <label className="form-label small fw-6">Fiyat aralığı (yalnızca arama için)</label>
                    <div className="row g-2 mb-3">
                      <div className="col-4">
                        <select name="cur" className="form-select nw-hl-select" defaultValue={filters.cur} aria-label="Para birimi">
                          {LISTING_CURRENCIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.symbol} {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-4">
                        <input type="number" name="min" min={0} className="form-control" placeholder="En az" defaultValue={filters.minPrice ?? ''} />
                      </div>
                      <div className="col-4">
                        <input type="number" name="max" min={0} className="form-control" placeholder="En çok" defaultValue={filters.maxPrice ?? ''} />
                      </div>
                    </div>
                    <button type="submit" className="tf-btn primary w-100">
                      Ara <i className="icon icon-search ms-1" />
                    </button>
                    {chips.length ? (
                      <Link href="/ilan" className="d-block text-center mt-3 small">
                        Filtreleri temizle
                      </Link>
                    ) : null}
                  </form>
                </div>
              </div>
            </div>

            <div className="col-xl-8 col-lg-7 flat-animate-tab">
              <div className="box-title-listing">
                <div className="box-left">
                  <p className="text-variant-1 mb-0">
                    <strong className="text-dark">{data.total}</strong> ilan bulundu
                  </p>
                </div>
                {chips.length ? (
                  <div className="d-flex flex-wrap gap-2">
                    {chips.map((c) => (
                      <Link key={c.key} href={buildListingsHref(1, clearFilterKey(filters, c.key))} className="nw-hl-chip" title="Filtreyi kaldır">
                        {c.label} ×
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              {data.items.length ? (
                <div className="row">
                  {data.items.map((p) => (
                    <div key={p.id} className="col-md-6">
                      <HlPropertyCard property={p} crmOrigin={crmOrigin} />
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
                <ul className="wd-navigation">
                  {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => (
                    <li key={n}>
                      <Link href={buildListingsHref(n, filters)} className={`nav-item ${n === data.page ? 'active' : ''}`}>
                        {n}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

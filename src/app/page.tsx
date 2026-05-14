import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge, Card, CardBody, CardText, CardTitle, Col, Row } from 'react-bootstrap'
import { formatListingPrice } from '@/lib/formatMoney'
import { toCrmAbsoluteMediaUrl, getCrmPublicOriginOrNull } from '@/lib/crmMedia'
import { countActiveFilters, parseListingFilters } from '@/lib/listingFilters'
import { getListingFilterOptions, listPublicPropertiesPage } from '@/lib/publicProperty'
import ListingsPagination from '@/components/ListingsPagination'
import ListingsFiltersToolbar from '@/components/listings/ListingsFiltersToolbar'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tüm ilanlar',
  description: 'Satılık ve kiralık güncel ilan listesi — New World Emlak',
}

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function HomePage({ searchParams }: Props) {
  const crmOrigin = getCrmPublicOriginOrNull()
  if (!crmOrigin) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
        <Card className="shadow-sm" style={{ maxWidth: 520 }}>
          <CardBody>
            <CardTitle>Yapılandırma eksik</CardTitle>
            <CardText as="div" className="small">
              <p className="mb-2">
                <code>CRM_PUBLIC_ORIGIN</code> tanımlı değil (CRM’nin dışarıdan erişilen kök adresi, sonunda{' '}
                <code>/</code> olmadan).
              </p>
              <p className="mb-0">
                <strong>Nerede:</strong> proje kökünde <code>.env</code> veya <code>.env.local</code>, Docker / Jenkins
                ortam değişkeni, ya da tarayıcıda da kullanılacaksa <code>NEXT_PUBLIC_CRM_PUBLIC_ORIGIN</code>. Örnek:{' '}
                <code>http://localhost:3001</code> veya üretim CRM adresiniz. Yerelde hızlı kurulum:{' '}
                <code>npm run sync:env</code>.
              </p>
            </CardText>
          </CardBody>
        </Card>
      </div>
    )
  }

  const sp = await searchParams
  const filters = parseListingFilters(sp)
  const rawPage = Number.parseInt(
    typeof sp.page === 'string' ? sp.page : Array.isArray(sp.page) ? sp.page[0] ?? '1' : '1',
    10,
  )
  const requestedPage = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1

  let data: Awaited<ReturnType<typeof listPublicPropertiesPage>>
  try {
    data = await listPublicPropertiesPage(requestedPage, filters)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Veritabanına bağlanılamadı.'
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
        <Card className="shadow-sm" style={{ maxWidth: 560 }}>
          <CardBody>
            <CardTitle>Veritabanı</CardTitle>
            <CardText as="div" className="text-muted small">
              <p>{message}</p>
              <p className="mb-0">
                <strong>Hızlı düzeltme:</strong> <code>nw-website</code> klasöründe{' '}
                <code>npm run sync:env</code> çalıştırın (nwcrm <code>.env</code> içindeki{' '}
                <code>DATABASE_URL</code> ve <code>NEXTAUTH_URL</code> ile <code>.env.local</code> yazar). Ardından{' '}
                <code>npm run dev</code> ile sunucuyu yeniden başlatın.
              </p>
            </CardText>
          </CardBody>
        </Card>
      </div>
    )
  }

  const filterOptions = await getListingFilterOptions()
  const districtsForUi = filters.city
    ? (await getListingFilterOptions(filters.city)).districts
    : filterOptions.districts
  const activeCount = countActiveFilters(filters)

  const { items: properties, total, page, totalPages } = data

  return (
    <div className="nw-page min-vh-100 py-3 py-md-5">
      <div className="container nw-container px-3 px-sm-4">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3 mb-md-4">
          <div>
            <h1 className="h3 fw-bold nw-title mb-2">Tüm ilanlar</h1>
            <p className="text-secondary mb-0 small nw-lead-muted">
              Güncel portföy · <strong>{total.toLocaleString('tr-TR')}</strong> ilan
              {activeCount > 0 ? (
                <>
                  {' '}
                  · <span className="text-primary">{activeCount} filtre aktif</span>
                </>
              ) : null}
            </p>
          </div>
          <div className="d-none d-md-flex flex-column align-items-end gap-1">
            <span className="small text-secondary">Sayfa başına {data.pageSize}</span>
            <Link href="/" className="small fw-medium nw-link-muted">
              Tümünü göster
            </Link>
          </div>
        </div>

        <Row className="g-4">
          <Col lg={4} xl={3}>
            <ListingsFiltersToolbar
              options={filterOptions}
              filters={filters}
              districtOptions={districtsForUi}
              activeFilterCount={activeCount}
            />
          </Col>
          <Col lg={8} xl={9}>
            <Row className="g-3 g-md-4">
              {properties.map((p) => {
                const img = toCrmAbsoluteMediaUrl(crmOrigin, p.mainimage)
                return (
                  <Col key={p.id} xs={12} sm={6} xl={4}>
                    <Link href={`/ilan/${p.id}`} className="text-decoration-none text-reset d-block h-100">
                      <Card className="h-100 border-0 shadow-sm nw-listing-card overflow-hidden">
                        <div className="ratio ratio-4x3 bg-light">
                          {img ? (
                            <img src={img} alt="" className="object-fit-cover" loading="lazy" />
                          ) : (
                            <div className="d-flex align-items-center justify-content-center text-secondary small">
                              Görsel yok
                            </div>
                          )}
                        </div>
                        <CardBody className="d-flex flex-column p-3 p-md-3">
                          <div className="d-flex flex-wrap gap-1 mb-2">
                            <Badge bg="primary" className="fw-normal rounded-pill">
                              {p.type}
                            </Badge>
                            <Badge bg="secondary" className="fw-normal rounded-pill">
                              {p.propertyType}
                            </Badge>
                          </div>
                          <CardTitle className="h6 text-dark text-truncate mb-2">{p.title}</CardTitle>
                          <CardText className="small text-secondary mb-2 mt-auto">
                            {[p.district, p.city].filter(Boolean).join(', ') || 'Konum'}
                          </CardText>
                          <div className="fw-bold text-primary fs-6">{formatListingPrice(p.price)}</div>
                        </CardBody>
                      </Card>
                    </Link>
                  </Col>
                )
              })}
            </Row>

            {properties.length === 0 ? (
              <div className="text-center py-5 px-3 rounded-3 bg-white shadow-sm mt-2">
                <p className="text-secondary mb-2 fw-medium">Sonuç bulunamadı</p>
                <p className="small text-muted mb-3">Filtreleri gevşetmeyi veya sıfırlamayı deneyin.</p>
                <Link href="/" className="btn btn-primary rounded-pill px-4">
                  Tüm ilanlar
                </Link>
              </div>
            ) : null}

            <ListingsPagination page={page} totalPages={totalPages} filters={filters} />
          </Col>
        </Row>
      </div>
    </div>
  )
}

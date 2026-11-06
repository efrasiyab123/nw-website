import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardBody, CardText, CardTitle, Col, Row } from 'react-bootstrap'
import ActiveFilterChips from '@/components/listings/ActiveFilterChips'
import ListingCard from '@/components/listings/ListingCard'
import ListingsFiltersToolbar from '@/components/listings/ListingsFiltersToolbar'
import { toCrmAbsoluteMediaUrl, getCrmPublicOriginOrNull } from '@/lib/crmMedia'
import { countActiveFilters, parseListingFilters } from '@/lib/listingFilters'
import { getListingFilterOptions, listPublicPropertiesPage } from '@/lib/publicProperty'
import ListingsPagination from '@/components/ListingsPagination'
import { contactPhoneDisplay, contactPhoneTel } from '@/lib/site'
import { dbErrorHint } from '@/lib/dbErrorHint'

import { createPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata = createPageMetadata({
  title: 'Satılık & kiralık ilanlar',
  description:
    'Konya ve Karatay bölgesinde güncel satılık ve kiralık gayrimenkul ilanları. New World Emlak portföyünü inceleyin, fiyat için hemen arayın.',
  path: '/',
  keywords: ['Konya ilanlar', 'satılık daire Konya', 'kiralık daire Konya', 'New World Emlak ilanlar'],
})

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
              <p className="text-dark">{dbErrorHint(message)}</p>
              <p className="mb-0">
                <strong>Yerelde:</strong> <code>nw-website</code> klasöründe <code>npm run sync:env</code> çalıştırın
                (nwcrm <code>.env.local</code> / <code>.env</code> içindeki <code>DATABASE_URL</code> ile{' '}
                <code>.env.local</code> yazar), ardından <code>npm run dev</code> ile yeniden başlatın.{' '}
                <strong>Sunucuda:</strong>{' '}
                <code>sh scripts/setup-server-env.sh /opt/nw-website/.env /etc/nwcrm/production.env</code> ve yeniden
                deploy.
              </p>
            </CardText>
          </CardBody>
        </Card>
      </div>
    )
  }

  const filterOptions = await getListingFilterOptions()
  const activeCount = countActiveFilters(filters)
  const { items: properties, total, page, totalPages } = data

  return (
    <>
      <section className="nw-hero">
        <div className="container nw-container px-3 px-sm-4 py-4 py-md-5">
          <div className="row align-items-end g-3">
            <div className="col-lg-8">
              <p className="nw-hero-kicker mb-2">Güncel portföy</p>
              <h1 className="nw-hero-title mb-2">Hayalinizdeki gayrimenkulü keşfedin</h1>
              <p className="nw-hero-lead mb-0">
                <strong>{total.toLocaleString('tr-TR')}</strong> aktif ilan · Fiyat bilgisi için{' '}
                <a href={`tel:${contactPhoneTel}`} className="nw-hero-phone">
                  {contactPhoneDisplay}
                </a>
              </p>
            </div>
            <div className="col-lg-4 d-grid d-lg-none">
              <a href={`tel:${contactPhoneTel}`} className="btn btn-light rounded-pill fw-semibold shadow-sm">
                Fiyat sorun — {contactPhoneDisplay}
              </a>
            </div>
            <div className="col-lg-4 d-none d-lg-block text-lg-end">
              <a href={`tel:${contactPhoneTel}`} className="btn btn-light rounded-pill px-4 fw-semibold shadow-sm">
                Fiyat sorun — hemen ara
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="nw-page nw-page--listings pb-4 pb-md-5">
        <div className="container nw-container px-3 px-sm-4">
          <div className="nw-listings-layout">
            <Row className="g-3 g-lg-4">
            <Col lg={4} xl={3}>
              <ListingsFiltersToolbar options={filterOptions} filters={filters} activeFilterCount={activeCount} />
            </Col>
            <Col lg={8} xl={9}>
              <div className="d-lg-none mb-2">
                <p className="small text-secondary mb-0">
                  <strong className="text-dark">{total.toLocaleString('tr-TR')}</strong> ilan
                  {activeCount > 0 ? (
                    <>
                      {' '}
                      · <span className="text-primary">{activeCount} filtre</span>
                    </>
                  ) : null}
                </p>
              </div>
              <div className="d-none d-lg-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <p className="small text-secondary mb-0">
                  <strong className="text-dark">{total.toLocaleString('tr-TR')}</strong> ilan listeleniyor
                  {activeCount > 0 ? (
                    <>
                      {' '}
                      · <span className="text-primary">{activeCount} filtre aktif</span>
                    </>
                  ) : null}
                </p>
                {activeCount > 0 ? (
                  <Link href="/" className="small fw-medium nw-link-muted">
                    Filtreleri temizle
                  </Link>
                ) : null}
              </div>

              <ActiveFilterChips filters={filters} />

              <Row className="g-3 g-md-4">
                {properties.map((p) => (
                  <Col key={p.id} xs={12} sm={6} xl={6} xxl={4}>
                    <ListingCard property={p} imageUrl={toCrmAbsoluteMediaUrl(crmOrigin, p.mainimage)} />
                  </Col>
                ))}
              </Row>

              {properties.length === 0 ? (
                <div className="text-center py-5 px-3 nw-empty-state mt-2">
                  <p className="text-secondary mb-2 fw-semibold fs-5">Sonuç bulunamadı</p>
                  <p className="small text-muted mb-4">Filtreleri gevşetmeyi veya sıfırlamayı deneyin.</p>
                  <Link href="/" className="btn btn-primary rounded-pill px-4">
                    Tüm ilanları göster
                  </Link>
                </div>
              ) : null}

              <ListingsPagination page={page} totalPages={totalPages} filters={filters} />
            </Col>
          </Row>
          </div>
        </div>
      </div>
    </>
  )
}

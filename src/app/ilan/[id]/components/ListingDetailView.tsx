import Link from 'next/link'
import { Col, Row } from 'react-bootstrap'
import AskPriceCallLink from '@/components/AskPriceCallLink'
import SimilarListingsSection from '@/components/listings/SimilarListingsSection'
import { formatListingKindLabel } from '@/lib/listingLabels'
import type { PublicListingCard, PublicPropertyDetail } from '@/lib/publicProperty'
import ListingContactPanel from './ListingContactPanel'
import ListingGallery from './ListingGallery'
import ListingMapSection from './ListingMapSection'

function formatArea(m2: number | null | undefined): string | null {
  if (m2 == null || !Number.isFinite(m2)) return null
  return `${m2.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} m²`
}

type Props = {
  property: PublicPropertyDetail
  imageUrls: string[]
  promoVideoUrl?: string | null
  similarListings: PublicListingCard[]
  imageUrlFor: (mainimage: string | null) => string | null
}

type SpecItem = { label: string; value: string; highlight?: boolean }

export default function ListingDetailView({
  property,
  imageUrls,
  promoVideoUrl,
  similarListings,
  imageUrlFor,
}: Props) {
  const locationParts = [property.neighborhood, property.district, property.city].filter(Boolean)
  const locationLabel = locationParts.length ? locationParts.join(', ') : 'Konya bölgesi'

  const specs: SpecItem[] = [
    { label: 'Oda / salon', value: property.rooms || '', highlight: true },
    { label: 'Yatak odası', value: property.bedrooms != null ? String(property.bedrooms) : '' },
    { label: 'Banyo', value: property.bathrooms != null ? String(property.bathrooms) : '' },
    { label: 'Net alan', value: formatArea(property.sqftNet) || '', highlight: true },
    { label: 'Brüt alan', value: formatArea(property.sqftGross) || '' },
    { label: 'Bina yaşı', value: property.buildingAge != null ? `${property.buildingAge} yıl` : '' },
    { label: 'Bulunduğu kat', value: property.floor != null ? String(property.floor) : '' },
    { label: 'Kat sayısı', value: property.totalFloors != null ? String(property.totalFloors) : '' },
    { label: 'Isıtma', value: property.heating || '' },
    { label: 'Cephe', value: property.facade || '' },
    { label: 'Tapu durumu', value: property.deedStatus || '' },
  ].filter((x) => x.value)

  const quickStats = specs.filter((s) => s.highlight && s.value)

  const showMap =
    property.latitude != null &&
    property.longitude != null &&
    Number.isFinite(property.latitude) &&
    Number.isFinite(property.longitude)

  const kindLabel = formatListingKindLabel(property.type)

  return (
    <div className="nw-detail-page pb-4 pb-md-5">
      <div className="container nw-container px-3 px-sm-4 pt-3 pt-md-4">
        <Link
          href="/"
          className="text-decoration-none small text-secondary nw-nav-link d-inline-flex align-items-center gap-1 mb-3"
        >
          <span aria-hidden>←</span> Tüm ilanlar
        </Link>

        <div className="nw-detail-gallery-shell mb-3 mb-md-4">
          <ListingGallery imageUrls={imageUrls} promoVideoUrl={promoVideoUrl} title={property.title} />
          <div className="nw-detail-gallery-badges">
            <span className="nw-detail-badge">{kindLabel}</span>
            <span className="nw-detail-badge nw-detail-badge--muted">{property.propertyType}</span>
          </div>
        </div>

        <header className="nw-detail-head mb-3">
          <h1 className="nw-detail-title mb-2">{property.title}</h1>
          <p className="text-secondary mb-0 d-flex align-items-start gap-1 small">
            <span className="nw-icon-pin mt-1" aria-hidden />
            <span>{locationLabel}</span>
          </p>
        </header>

        <div className="nw-detail-price-banner mb-3 mb-md-4">
          <div>
            <p className="small text-secondary mb-1">Fiyat bilgisi</p>
            <p className="mb-0 fw-semibold text-dark">Yasal düzenleme gereği fiyat web sitesinde yayınlanmaz.</p>
          </div>
          <AskPriceCallLink className="nw-ask-price-btn flex-shrink-0" variant="button" />
        </div>

        {quickStats.length > 0 ? (
          <div className="nw-detail-quickstats mb-4">
            {quickStats.map((stat) => (
              <div key={stat.label} className="nw-detail-stat-pill">
                <span className="nw-detail-stat-value">{stat.value}</span>
                <span className="nw-detail-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        ) : null}

        <Row className="g-4">
          <Col lg={7}>
            {property.description ? (
              <section className="nw-detail-panel mb-4">
                <h2 className="nw-detail-section-title">Açıklama</h2>
                <div className="nw-detail-description text-secondary">{property.description}</div>
              </section>
            ) : null}

            {showMap ? (
              <section className="nw-detail-panel mb-4">
                <h2 className="nw-detail-section-title">Konum</h2>
                <ListingMapSection lat={property.latitude!} lng={property.longitude!} title={property.title} />
                <p className="small text-secondary mt-2 mb-0">
                  Harita yaklaşık konumu gösterir; güvenlik nedeniyle tam adres paylaşılmaz.
                </p>
              </section>
            ) : null}
          </Col>

          <Col lg={5}>
            <div className="nw-detail-sidebar">
              {specs.length > 0 ? (
                <section className="nw-detail-panel mb-4">
                  <h2 className="nw-detail-section-title">Özellikler</h2>
                  <div className="nw-detail-spec-grid">
                    {specs.map((s) => (
                      <div key={s.label} className="nw-detail-spec-item">
                        <span className="nw-detail-spec-label">{s.label}</span>
                        <span className="nw-detail-spec-value">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {property.features.length > 0 ? (
                <section className="nw-detail-panel mb-4">
                  <h2 className="nw-detail-section-title">Donanım</h2>
                  <div className="d-flex flex-wrap gap-2">
                    {property.features.map((f) => (
                      <span key={f.id} className="nw-detail-feature-chip">
                        {f.name}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="d-none d-lg-block nw-detail-panel nw-detail-panel--cta p-0 overflow-hidden">
                <ListingContactPanel propertyTitle={property.title} className="h-100" />
              </div>
            </div>
          </Col>
        </Row>

        <SimilarListingsSection items={similarListings} imageUrlFor={imageUrlFor} />
      </div>
    </div>
  )
}

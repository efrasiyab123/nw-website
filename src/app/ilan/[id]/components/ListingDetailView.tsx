import Link from 'next/link'
import { Badge, Button, Card, CardBody, Col, Row } from 'react-bootstrap'
import { formatListingPrice } from '@/lib/formatMoney'
import { contactAgentName, contactEmail, contactPhoneDisplay, contactPhoneTel, siteName } from '@/lib/site'
import type { PublicPropertyDetail } from '@/lib/publicProperty'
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
}

export default function ListingDetailView({ property, imageUrls, promoVideoUrl }: Props) {
  const locationParts = [property.neighborhood, property.district, property.city, property.country].filter(Boolean)
  const locationLabel = locationParts.length ? locationParts.join(', ') : 'Konum bilgisi yakında'

  const specs: { label: string; value: string | null }[] = [
    { label: 'Oda / salon', value: property.rooms || null },
    { label: 'Yatak odası', value: property.bedrooms != null ? String(property.bedrooms) : null },
    { label: 'Banyo', value: property.bathrooms != null ? String(property.bathrooms) : null },
    { label: 'Brüt alan', value: formatArea(property.sqftGross) },
    { label: 'Net alan', value: formatArea(property.sqftNet) },
    { label: 'Bina yaşı', value: property.buildingAge != null ? `${property.buildingAge} yıl` : null },
    { label: 'Bulunduğu kat', value: property.floor != null ? String(property.floor) : null },
    { label: 'Kat sayısı', value: property.totalFloors != null ? String(property.totalFloors) : null },
    { label: 'Isıtma', value: property.heating || null },
    { label: 'Cephe', value: property.facade || null },
    { label: 'Tapu durumu', value: property.deedStatus || null },
  ].filter((x) => x.value)

  const showMap =
    property.latitude != null &&
    property.longitude != null &&
    Number.isFinite(property.latitude) &&
    Number.isFinite(property.longitude)

  return (
    <div className="nw-page min-vh-100 py-3 py-md-5">
      <div className="container nw-container px-3 px-sm-4">
        <div className="nw-detail-hero p-3 p-md-4 mb-4">
          <Row className="align-items-start g-3 g-lg-4">
            <Col xs={12} lg>
              <Link
                href="/"
                className="text-decoration-none small text-secondary nw-nav-link d-inline-flex align-items-center gap-1"
              >
                <span aria-hidden>←</span> İlanlara dön
              </Link>
              <h1 className="fw-bold nw-title mt-2 mb-0 nw-detail-title">{property.title}</h1>
              <p className="text-secondary mb-0 mt-2 small nw-lead-muted">{locationLabel}</p>
            </Col>
            <Col xs={12} lg="auto" className="text-start text-lg-end">
              <div className="fs-4 fw-bold text-primary">{formatListingPrice(property.price)}</div>
              <div className="d-flex flex-wrap gap-1 justify-content-start justify-content-lg-end mt-2">
                <Badge bg="primary" className="fw-normal rounded-pill">
                  {property.type}
                </Badge>
                <Badge bg="secondary" className="fw-normal rounded-pill">
                  {property.propertyType}
                </Badge>
                {property.status ? (
                  <Badge bg="light" text="dark" className="fw-normal border rounded-pill">
                    {property.status}
                  </Badge>
                ) : null}
              </div>
            </Col>
          </Row>
        </div>

        <Row className="g-4">
          <Col lg={7}>
            <ListingGallery imageUrls={imageUrls} promoVideoUrl={promoVideoUrl} title={property.title} />
            {property.description ? (
              <Card className="mt-4 border-0 shadow-sm rounded-4">
                <CardBody className="p-3 p-md-4">
                  <h2 className="h6 text-uppercase text-secondary fw-semibold mb-3 small">Açıklama</h2>
                  <div className="text-secondary" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                    {property.description}
                  </div>
                </CardBody>
              </Card>
            ) : null}
          </Col>

          <Col lg={5}>
            <Card className="border-0 shadow-sm mb-4 rounded-4">
              <CardBody className="p-3 p-md-4">
                <h2 className="h6 text-uppercase text-secondary fw-semibold mb-3 small">Özellikler</h2>
                {specs.length ? (
                  <ul className="list-unstyled mb-0">
                    {specs.map((s) => (
                      <li
                        key={s.label}
                        className="d-flex justify-content-between py-2 border-bottom border-light gap-2"
                      >
                        <span className="text-secondary small">{s.label}</span>
                        <span className="fw-medium text-end text-break">{s.value}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-secondary small mb-0">Teknik detaylar yakında güncellenecek.</p>
                )}
              </CardBody>
            </Card>

            {property.features.length ? (
              <Card className="border-0 shadow-sm mb-4 rounded-4">
                <CardBody className="p-3 p-md-4">
                  <h2 className="h6 text-uppercase text-secondary fw-semibold mb-3 small">Donanım</h2>
                  <div className="d-flex flex-wrap gap-2">
                    {property.features.map((f) => (
                      <Badge key={f.id} bg="light" text="dark" className="fw-normal border rounded-pill">
                        {f.name}
                      </Badge>
                    ))}
                  </div>
                </CardBody>
              </Card>
            ) : null}

            {showMap ? (
              <div className="mb-4">
                <h2 className="h6 text-uppercase text-secondary fw-semibold mb-3 small">Konum</h2>
                <ListingMapSection lat={property.latitude!} lng={property.longitude!} title={property.title} />
                <p className="small text-secondary mt-2 mb-0">Harita yaklaşık konumu gösterir; tam adres paylaşılmaz.</p>
              </div>
            ) : null}

            <Card className="border-0 shadow-sm text-white rounded-4 nw-cta-card">
              <CardBody className="p-3 p-md-4">
                <h2 className="h6 text-uppercase opacity-75 mb-2 small">İletişim</h2>
                <p className="mb-1 fw-semibold">{contactAgentName}</p>
                <p className="mb-3 small opacity-90">
                  <a href={`tel:${contactPhoneTel}`} className="text-white text-decoration-none">
                    {contactPhoneDisplay}
                  </a>
                </p>
                <p className="mb-3 small opacity-90">
                  Bu ilan için bilgi veya randevu: {siteName}
                </p>
                <div className="d-grid gap-2">
                  <Button variant="light" className="rounded-pill fw-semibold" href={`tel:${contactPhoneTel}`}>
                    Telefonla ara
                  </Button>
                  <Button
                    variant="outline-light"
                    className="rounded-pill"
                    href={`https://wa.me/${contactPhoneTel.replace(/\D/g, '')}?text=${encodeURIComponent(`Merhaba, "${property.title}" ilanı hakkında bilgi almak istiyorum.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </Button>
                  <Button
                    variant="outline-light"
                    className="rounded-pill"
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(`İlan: ${property.title}`)}`}
                  >
                    E-posta
                  </Button>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  )
}

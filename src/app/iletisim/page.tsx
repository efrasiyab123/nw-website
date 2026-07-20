import Image from 'next/image'
import Link from 'next/link'
import { Button, Col, Row } from 'react-bootstrap'
import OfficeMap from '@/components/contact/OfficeMap'
import {
  contactAgentName,
  contactEmail,
  contactPhoneDisplay,
  contactPhoneTel,
  officeHours,
  officeLocation,
  siteName,
} from '@/lib/site'
import { kvkkAydinlatmaMetni } from '@/lib/kvkk'
import { createPageMetadata } from '@/lib/seo'
import { siteImages } from '@/lib/siteImages'

export const metadata = createPageMetadata({
  title: 'İletişim',
  description: `${siteName} iletişim — ${contactAgentName}, ${contactPhoneDisplay}, Hektar Plaza Karatay Konya.`,
  path: '/iletisim',
  image: siteImages.officeStorefront,
})

export default function IletisimPage() {
  const whatsappHref = `https://wa.me/${contactPhoneTel.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Merhaba, gayrimenkul hakkında bilgi almak istiyorum.',
  )}`
  const mapsDirectionsHref = `https://www.google.com/maps/dir/?api=1&destination=${officeLocation.lat},${officeLocation.lng}&destination_place_id=${officeLocation.placeId}`

  return (
    <div className="nw-contact-page">
      <section className="nw-contact-hero">
        <div className="container nw-container px-3 px-sm-4 py-4 py-md-5">
          <Row className="align-items-center g-4">
            <Col lg={6}>
              <p className="nw-contact-kicker mb-2">Bize ulaşın</p>
              <h1 className="nw-contact-title mb-3">İletişim</h1>
              <p className="nw-contact-lead mb-0">
                Fiyat, randevu ve portföy hakkında bilgi almak için danışmanımızla doğrudan iletişime geçin.
              </p>
            </Col>
            <Col lg={6}>
              <div className="nw-contact-hero-img-wrap">
                <Image
                  src={siteImages.officeStorefront}
                  alt={`${siteName} ofis cephesi — Hektar Plaza, Karatay`}
                  width={1200}
                  height={800}
                  className="nw-contact-hero-img"
                  priority
                />
              </div>
            </Col>
          </Row>
        </div>
      </section>

      <div className="container nw-container px-3 px-sm-4 pb-4 pb-md-5">
        <Row className="g-4">
          <Col lg={5}>
            <div className="nw-contact-card h-100">
              <p className="small text-uppercase fw-semibold text-secondary mb-2">Danışmanınız</p>
              <h2 className="h4 fw-bold mb-1">{contactAgentName}</h2>
              <p className="text-secondary mb-3">Gayrimenkul danışmanı · {siteName}</p>

              <a
                href={`tel:${contactPhoneTel}`}
                className="d-flex align-items-center gap-3 text-decoration-none nw-contact-phone-block mb-3"
              >
                <span className="nw-contact-phone-icon" aria-hidden>
                  <span className="nw-icon-phone" />
                </span>
                <span>
                  <span className="d-block small text-secondary">Telefon</span>
                  <span className="fs-5 fw-bold text-dark">{contactPhoneDisplay}</span>
                </span>
              </a>

              <div className="d-grid gap-2">
                <Button href={`tel:${contactPhoneTel}`} variant="primary" className="rounded-pill fw-semibold">
                  Hemen ara
                </Button>
                <Button
                  href={whatsappHref}
                  variant="outline-primary"
                  className="rounded-pill"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </Button>
                <Button
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(`${siteName} — Bilgi talebi`)}`}
                  variant="outline-secondary"
                  className="rounded-pill"
                >
                  {contactEmail}
                </Button>
              </div>
            </div>
          </Col>

          <Col lg={7}>
            <div className="nw-contact-card mb-4">
              <h2 className="h5 fw-bold mb-3">Ofis & çalışma saatleri</h2>
              <p className="fw-semibold mb-1">{officeLocation.title}</p>
              <p className="text-secondary mb-3 small" style={{ lineHeight: 1.7 }}>
                {officeLocation.addressLine1}
                <br />
                {officeLocation.addressLine2}
              </p>
              <ul className="list-unstyled mb-3">
                {officeHours.map((row) => (
                  <li key={row.label} className="d-flex justify-content-between py-2 border-bottom border-light-subtle small">
                    <span className="text-secondary">{row.label}</span>
                    <span className="fw-medium">{row.value}</span>
                  </li>
                ))}
              </ul>
              <Button href={mapsDirectionsHref} variant="outline-dark" className="rounded-pill" target="_blank" rel="noopener noreferrer">
                Yol tarifi al
              </Button>
            </div>

            <div className="nw-contact-card mb-4">
              <h2 className="h5 fw-bold mb-3">Konum</h2>
              <OfficeMap />
            </div>

            <div className="nw-contact-card">
              <h2 className="h5 fw-bold mb-2">{kvkkAydinlatmaMetni.title}</h2>
              <p className="small text-secondary mb-3">
                Son güncelleme: {kvkkAydinlatmaMetni.updatedAt}. Kişisel verilerinizin işlenmesine ilişkin ayrıntılı
                bilgi için{' '}
                <Link href="/kvkk" className="nw-footer-link">
                  KVKK aydınlatma metni
                </Link>
                sayfasını inceleyebilirsiniz.
              </p>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  )
}

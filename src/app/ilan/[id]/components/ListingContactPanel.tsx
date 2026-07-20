import { Button } from 'react-bootstrap'
import { contactAgentName, contactEmail, contactPhoneDisplay, contactPhoneTel, siteName } from '@/lib/site'

type Props = {
  propertyTitle: string
  className?: string
}

export default function ListingContactPanel({ propertyTitle, className = '' }: Props) {
  const whatsappHref = `https://wa.me/${contactPhoneTel.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Merhaba, "${propertyTitle}" ilanı hakkında bilgi almak istiyorum.`,
  )}`

  return (
    <div className={`nw-detail-contact ${className}`.trim()}>
      <p className="nw-detail-contact-kicker mb-2">Bu ilan için</p>
      <p className="fw-bold fs-5 mb-1">{contactAgentName}</p>
      <p className="small mb-3 opacity-90">Gayrimenkul danışmanı · {siteName}</p>
      <a href={`tel:${contactPhoneTel}`} className="nw-detail-contact-phone text-white text-decoration-none d-block mb-3">
        {contactPhoneDisplay}
      </a>
      <div className="d-grid gap-2">
        <Button variant="light" className="rounded-pill fw-semibold" href={`tel:${contactPhoneTel}`}>
          Fiyat sor — hemen ara
        </Button>
        <Button
          variant="outline-light"
          className="rounded-pill"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </Button>
        <Button
          variant="outline-light"
          className="rounded-pill"
          href={`mailto:${contactEmail}?subject=${encodeURIComponent(`İlan: ${propertyTitle}`)}`}
        >
          E-posta gönder
        </Button>
      </div>
    </div>
  )
}

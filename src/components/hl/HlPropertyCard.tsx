import Link from 'next/link'
import { toCrmAbsoluteMediaUrl } from '@/lib/crmMedia'
import { formatListingKindLabel } from '@/lib/listingLabels'
import type { PublicListingCard } from '@/lib/publicProperty'
import { whatsappHref } from '@/lib/site'
import { absoluteUrl } from '@/lib/seo'

type Props = { property: PublicListingCard; crmOrigin: string }

const area = (n: number | null) => (n != null && Number.isFinite(n) ? `${Math.round(n).toLocaleString('tr-TR')} m²` : null)

/** Homelengo ilan kartı. Fiyat gösterilmez; yerine WhatsApp ile "Fiyat sorun". */
export default function HlPropertyCard({ property: p, crmOrigin }: Props) {
  const href = `/ilan/${p.id}`
  const image = toCrmAbsoluteMediaUrl(crmOrigin, p.mainimage || p.images[0]?.url)
  const location = [p.neighborhood, p.district, p.city].filter(Boolean).slice(0, 2).join(', ') || 'Konya'
  const rooms = p.rooms || (p.bedrooms != null ? `${p.bedrooms}` : null)
  const size = area(p.sqftNet) || area(p.sqftGross)
  const ask = whatsappHref(`Merhaba, "${p.title}" ilanının fiyatını öğrenmek istiyorum. ${absoluteUrl(href)}`)

  return (
    <div className="homelengo-box">
      <div className="archive-top">
        <Link href={href} className="images-group">
          <div className="images-style">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={p.title} width={615} height={405} loading="lazy" />
            ) : (
              <div className="nw-hl-noimage">Fotoğraf yakında</div>
            )}
          </div>
          <div className="top">
            <ul className="d-flex gap-6">
              <li className="flag-tag primary">{formatListingKindLabel(p.type)}</li>
              {p.propertyType ? <li className="flag-tag style-1">{p.propertyType}</li> : null}
            </ul>
          </div>
          <div className="bottom">
            <span className="icon icon-mapPin me-1" aria-hidden />
            {location}
          </div>
        </Link>
      </div>
      <div className="archive-bottom">
        <div className="content-top">
          <h6>
            <Link href={href} className="link text-line-clamp-2">
              {p.title}
            </Link>
          </h6>
          <ul className="meta-list">
            {rooms ? (
              <li className="item">
                <i className="icon icon-bed" />
                <span className="text-variant-1">Oda:</span>
                <span className="fw-6">{rooms}</span>
              </li>
            ) : null}
            {p.bathrooms != null ? (
              <li className="item">
                <i className="icon icon-bath" />
                <span className="text-variant-1">Banyo:</span>
                <span className="fw-6">{p.bathrooms}</span>
              </li>
            ) : null}
            {size ? (
              <li className="item">
                <i className="icon icon-sqft" />
                <span className="fw-6">{size}</span>
              </li>
            ) : null}
          </ul>
        </div>
        <div className="content-bottom">
          <span className="text-variant-1 caption-1">İlan No: {p.id.slice(-6).toUpperCase()}</span>
          <a href={ask} target="_blank" rel="noopener noreferrer" className="tf-btn btn-line nw-hl-ask">
            Fiyat sorun
          </a>
        </div>
      </div>
    </div>
  )
}

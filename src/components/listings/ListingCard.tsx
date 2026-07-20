import Link from 'next/link'
import { Card, CardBody } from 'react-bootstrap'
import AskPriceCallLink from '@/components/AskPriceCallLink'
import type { PublicListingCard } from '@/lib/publicProperty'
import { formatListingKindLabel } from '@/lib/listingLabels'

type Props = {
  property: PublicListingCard
  imageUrl: string | null
}

export default function ListingCard({ property, imageUrl }: Props) {
  const location = [property.district, property.city].filter(Boolean).join(', ') || 'Konum'

  return (
    <Card className="h-100 border-0 nw-listing-card overflow-hidden">
      <Link href={`/ilan/${property.id}`} className="text-decoration-none text-reset d-block nw-listing-card-media position-relative">
        <div className="ratio ratio-4x3 bg-light nw-listing-card-ratio">
          {imageUrl ? (
            <img src={imageUrl} alt="" className="object-fit-cover" loading="lazy" />
          ) : (
            <div className="d-flex align-items-center justify-content-center text-secondary small">Görsel yok</div>
          )}
        </div>
        <div className="nw-listing-card-badges">
          <span className="nw-listing-badge">{formatListingKindLabel(property.type)}</span>
          <span className="nw-listing-badge nw-listing-badge--muted">{property.propertyType}</span>
        </div>
      </Link>
      <CardBody className="d-flex flex-column gap-2 p-3">
        <Link href={`/ilan/${property.id}`} className="text-decoration-none text-reset">
          <h2 className="h6 fw-semibold text-dark mb-1 nw-listing-card-title">{property.title}</h2>
          <p className="small text-secondary mb-0 d-flex align-items-center gap-1">
            <span className="nw-icon-pin" aria-hidden />
            {location}
          </p>
        </Link>
        <AskPriceCallLink className="nw-ask-price-btn mt-auto" variant="button" />
      </CardBody>
    </Card>
  )
}

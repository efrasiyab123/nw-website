import { Col, Row } from 'react-bootstrap'
import ListingCard from '@/components/listings/ListingCard'
import type { PublicListingCard } from '@/lib/publicProperty'

type Props = {
  items: PublicListingCard[]
  imageUrlFor: (mainimage: string | null) => string | null
}

export default function SimilarListingsSection({ items, imageUrlFor }: Props) {
  if (!items.length) return null

  return (
    <section className="nw-detail-panel mt-4">
      <h2 className="nw-detail-section-title">Benzer ilanlar</h2>
      <Row className="g-3">
        {items.map((p) => (
          <Col key={p.id} xs={12} sm={6} lg={4}>
            <ListingCard property={p} imageUrl={imageUrlFor(p.mainimage)} />
          </Col>
        ))}
      </Row>
    </section>
  )
}

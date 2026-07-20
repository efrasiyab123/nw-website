import Image from 'next/image'
import type { ReactNode } from 'react'
import { Col, Row } from 'react-bootstrap'

type Props = {
  title: string
  imageSrc: string
  imageAlt: string
  imageLeft?: boolean
  children: ReactNode
}

export default function MarketingSplitSection({
  title,
  imageSrc,
  imageAlt,
  imageLeft = false,
  children,
}: Props) {
  return (
    <section className="nw-marketing-split">
      <Row className="align-items-center g-4">
        <Col md={6} className={imageLeft ? 'order-md-2' : ''}>
          <h2 className="h4 fw-bold mb-3">{title}</h2>
          <div className="text-secondary" style={{ lineHeight: 1.8 }}>
            {children}
          </div>
        </Col>
        <Col md={6} className={imageLeft ? 'order-md-1' : ''}>
          <div className="nw-marketing-split-frame">
            <Image src={imageSrc} alt={imageAlt} width={900} height={650} className="nw-marketing-split-img" />
          </div>
        </Col>
      </Row>
    </section>
  )
}

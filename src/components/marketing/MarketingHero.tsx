import Image from 'next/image'
import type { ReactNode } from 'react'
import { Col, Row } from 'react-bootstrap'

type Props = {
  kicker?: string
  title: string
  lead: string
  imageSrc: string
  imageAlt: string
  priority?: boolean
  children?: ReactNode
}

export default function MarketingHero({
  kicker,
  title,
  lead,
  imageSrc,
  imageAlt,
  priority = false,
  children,
}: Props) {
  return (
    <section className="nw-marketing-hero">
      <div className="container nw-container px-3 px-sm-4 py-4 py-md-5">
        <Row className="align-items-center g-4">
          <Col lg={6} className="order-2 order-lg-1">
            {kicker ? <p className="nw-marketing-kicker mb-2">{kicker}</p> : null}
            <h1 className="nw-marketing-title mb-3">{title}</h1>
            <p className="nw-marketing-lead mb-4">{lead}</p>
            {children}
          </Col>
          <Col lg={6} className="order-1 order-lg-2">
            <div className="nw-marketing-hero-frame">
              <Image
                src={imageSrc}
                alt={imageAlt}
                width={1200}
                height={900}
                className="nw-marketing-hero-img"
                priority={priority}
                sizes="(max-width: 992px) 100vw, 50vw"
              />
            </div>
          </Col>
        </Row>
      </div>
    </section>
  )
}

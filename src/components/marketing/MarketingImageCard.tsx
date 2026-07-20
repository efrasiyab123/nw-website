import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  imageSrc: string
  imageAlt: string
  title: string
  children: ReactNode
  href?: string
  ctaLabel?: string
}

export default function MarketingImageCard({
  imageSrc,
  imageAlt,
  title,
  children,
  href,
  ctaLabel,
}: Props) {
  return (
    <article className="nw-marketing-card h-100">
      <div className="nw-marketing-card-media">
        <Image src={imageSrc} alt={imageAlt} width={800} height={520} className="nw-marketing-card-img" />
      </div>
      <div className="nw-marketing-card-body">
        <h2 className="h5 fw-bold mb-2">{title}</h2>
        <div className="text-secondary small mb-0" style={{ lineHeight: 1.75 }}>
          {children}
        </div>
        {href && ctaLabel ? (
          <Link href={href} className="nw-marketing-card-link small fw-semibold mt-3 d-inline-block">
            {ctaLabel} →
          </Link>
        ) : null}
      </div>
    </article>
  )
}

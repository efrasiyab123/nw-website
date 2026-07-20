import type { ReactNode } from 'react'
import Link from 'next/link'
import { Badge, Col, Row } from 'react-bootstrap'
import { aiToolCtaLabel, aiTools, aiToolsSection, type AiTool, type AiToolIcon } from '@/lib/aiTools'

function ToolIcon({ name }: { name: AiToolIcon }) {
  const paths: Record<AiToolIcon, ReactNode> = {
    trophy: (
      <>
        <path d="M8 4h8v3a4 4 0 0 1-8 0V4z" />
        <path d="M12 11v3M9 20h6M10 14h4" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    earthquake: (
      <>
        <path d="M4 14l4-6 4 4 4-8 4 10" />
        <path d="M3 20h18" />
      </>
    ),
    villa: (
      <>
        <path d="M4 11l8-7 8 7" />
        <path d="M6 11v9h12v-9" />
        <path d="M10 20v-5h4v5" />
      </>
    ),
    building: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="1" />
        <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
      </>
    ),
    coins: (
      <>
        <ellipse cx="9" cy="9" rx="5" ry="3" />
        <path d="M4 9v6c0 1.7 2.2 3 5 3s5-1.3 5-3V9" />
        <path d="M14 11c2.2 0 4 1.3 4 3s-1.8 3-4 3" />
      </>
    ),
    construction: (
      <>
        <path d="M4 20h16" />
        <path d="M7 20V8l5-4 5 4v12" />
        <path d="M10 12h4" />
      </>
    ),
  }

  return (
    <span className="nw-tool-icon" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </svg>
    </span>
  )
}

function AiToolCard({ tool, featured }: { tool: AiTool; featured?: boolean }) {
  const isAvailable = tool.status === 'available' && tool.href !== '#'
  const ctaLabel = aiToolCtaLabel[tool.cta]

  const statusBadge =
    tool.status === 'planned' ? (
      <Badge bg="light" text="secondary" className="nw-tool-status rounded-pill fw-normal">
        Planlanan
      </Badge>
    ) : (
      <Badge bg="primary" className="nw-tool-status rounded-pill fw-normal">
        Aktif
      </Badge>
    )

  const inner = (
    <div className={`nw-tool-card h-100 d-flex flex-column${featured ? ' nw-tool-card--featured' : ''}`}>
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <ToolIcon name={tool.icon} />
        <div className="d-flex flex-column align-items-end gap-1">
          {tool.tag ? (
            <Badge bg="primary" className="nw-tool-tag rounded-pill fw-normal">
              {tool.tag}
            </Badge>
          ) : null}
          {statusBadge}
        </div>
      </div>
      <h3 className={`fw-semibold nw-title mb-2${featured ? ' h5' : ' h6'}`}>{tool.title}</h3>
      <p className="small text-secondary mb-0 flex-grow-1">{tool.description}</p>
      <p className={`small fw-medium mb-0 mt-3 nw-tool-cta-label${isAvailable ? '' : ' nw-tool-cta-label--planned'}`}>
        {ctaLabel}
        <span aria-hidden> →</span>
      </p>
    </div>
  )

  const colProps = featured ? { xs: 12 as const, lg: 6 as const } : { xs: 12 as const, sm: 6 as const, lg: 4 as const }

  if (!isAvailable) {
    return (
      <Col {...colProps}>
        <article className={`nw-tool-card-wrap nw-tool-card-wrap--static h-100${featured ? ' nw-tool-card-wrap--featured' : ''}`}>
          {inner}
        </article>
      </Col>
    )
  }

  return (
    <Col {...colProps}>
      <article className={`nw-tool-card-wrap h-100${featured ? ' nw-tool-card-wrap--featured' : ''}`}>
        <Link
          href={tool.href}
          className="text-decoration-none text-reset d-block h-100"
          {...(tool.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inner}
        </Link>
      </article>
    </Col>
  )
}

type Props = {
  showBackLink?: boolean
}

export default function AiToolsSection({ showBackLink = true }: Props) {
  const featured = aiTools.filter((t) => t.featured)
  const regular = aiTools.filter((t) => !t.featured)

  return (
    <div className="nw-tools-page">
      {showBackLink ? (
        <Link href="/" className="small fw-medium nw-link-muted d-inline-block mb-3">
          ← Tüm ilanlar
        </Link>
      ) : null}

      <header className="mb-4 mb-md-5">
        <h1 className="h3 fw-bold nw-title mb-2">{aiToolsSection.title}</h1>
        <p className="text-secondary mb-0 small nw-lead-muted" style={{ maxWidth: '42rem' }}>
          {aiToolsSection.subtitle}
        </p>
      </header>

      {featured.length > 0 ? (
        <Row className="g-3 g-md-4 mb-3 mb-md-4">
          {featured.map((tool) => (
            <AiToolCard key={tool.id} tool={tool} featured />
          ))}
        </Row>
      ) : null}

      <Row className="g-3 g-md-4">
        {regular.map((tool) => (
          <AiToolCard key={tool.id} tool={tool} />
        ))}
      </Row>
    </div>
  )
}

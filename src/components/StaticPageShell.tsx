import type { ReactNode } from 'react'

type Props = {
  title: string
  lead: string
  children: ReactNode
}

export default function StaticPageShell({ title, lead, children }: Props) {
  return (
    <div className="nw-page py-3 py-md-5">
      <div className="container nw-container px-3 px-sm-4">
        <article className="nw-static-page">
          <header className="nw-static-page-header mb-4">
            <h1 className="nw-static-page-title mb-2">{title}</h1>
            <p className="text-secondary mb-0 nw-static-page-lead">{lead}</p>
          </header>
          {children}
        </article>
      </div>
    </div>
  )
}

type SectionProps = {
  title: string
  children: ReactNode
}

export function StaticPageSection({ title, children }: SectionProps) {
  return (
    <section className="nw-static-section">
      <h2 className="nw-static-section-title">{title}</h2>
      <div className="nw-static-section-body">{children}</div>
    </section>
  )
}

export function StaticPagePlaceholder({ children }: { children: ReactNode }) {
  return <div className="nw-static-placeholder">{children}</div>
}

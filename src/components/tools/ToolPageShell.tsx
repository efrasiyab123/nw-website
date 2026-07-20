import Link from 'next/link'
import type { ReactNode } from 'react'
import ToolsSubnav from '@/components/tools/ToolsSubnav'

type Props = {
  title: string
  description: string
  children: ReactNode
}

export default function ToolPageShell({ title, description, children }: Props) {
  return (
    <div className="nw-tool-page">
      <Link href="/yapay-zeka" className="small fw-medium nw-link-muted d-inline-block mb-3">
        ← Yapay zeka araçları
      </Link>

      <ToolsSubnav />

      <header className="mb-4">
        <h1 className="h3 fw-bold nw-title mb-2">{title}</h1>
        <p className="text-secondary mb-0 small nw-lead-muted" style={{ maxWidth: '48rem' }}>
          {description}
        </p>
      </header>

      {children}
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { toolNavItems } from '@/lib/toolRoutes'

export default function ToolsSubnav() {
  const pathname = usePathname()

  return (
    <nav className="nw-tools-subnav mb-4" aria-label="Analiz araçları">
      <div className="nw-tools-subnav-scroll d-flex gap-2 pb-1">
        {toolNavItems.map((item) => {
          const active = item.href != null && pathname === item.href
          const className = `nw-tools-subnav-item${active ? ' nw-tools-subnav-item--active' : ''}${
            !item.available ? ' nw-tools-subnav-item--disabled' : ''
          }`

          if (!item.href || !item.available) {
            return (
              <span key={item.id} className={className} title="Yakında">
                {item.title}
              </span>
            )
          }

          return (
            <Link key={item.id} href={item.href} className={className}>
              {item.title}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

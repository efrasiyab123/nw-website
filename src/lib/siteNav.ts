export type SiteNavItem = {
  href: string
  label: string
  /** Mobil menüde vurgulu göster */
  highlight?: boolean
}

export const mainNavItems: SiteNavItem[] = [
  { href: '/', label: 'İlanlar' },
  { href: '/?kind=sale', label: 'Satılık' },
  { href: '/?kind=rent', label: 'Kiralık' },
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/hizmetlerimiz', label: 'Hizmetlerimiz' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/kvkk', label: 'KVKK' },
  { href: '/yapay-zeka', label: 'Yapay zeka' },
]

export const footerNavItems: SiteNavItem[] = [
  { href: '/', label: 'Tüm ilanlar' },
  { href: '/?kind=sale', label: 'Satılık ilanlar' },
  { href: '/?kind=rent', label: 'Kiralık ilanlar' },
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/hizmetlerimiz', label: 'Hizmetlerimiz' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/kvkk', label: 'KVKK aydınlatma metni' },
  { href: '/yapay-zeka', label: 'Yapay zeka araçları' },
]

export function isNavItemActive(href: string, pathname: string, search: string): boolean {
  if (href.startsWith('/?')) {
    const target = new URLSearchParams(href.slice(2))
    const current = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
    if (pathname !== '/') return false
    for (const [key, value] of target.entries()) {
      if (current.get(key) !== value) return false
    }
    return true
  }

  if (href === '/') {
    return pathname === '/' && !new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('kind')
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

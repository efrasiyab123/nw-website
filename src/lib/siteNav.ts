export type SiteNavItem = {
  href: string
  label: string
  /** Mobil menüde vurgulu göster */
  highlight?: boolean
}

export const mainNavItems: SiteNavItem[] = [
  { href: '/ilan?kind=sale', label: 'Satılık' },
  { href: '/ilan?kind=rent', label: 'Kiralık' },
  { href: '/ilan', label: 'Tüm İlanlar' },
  { href: '/hizmetlerimiz', label: 'Hizmetlerimiz' },
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/iletisim', label: 'İletişim' },
]

export const footerNavItems: SiteNavItem[] = [
  { href: '/ilan', label: 'Tüm ilanlar' },
  { href: '/ilan?kind=sale', label: 'Satılık ilanlar' },
  { href: '/ilan?kind=rent', label: 'Kiralık ilanlar' },
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/hizmetlerimiz', label: 'Hizmetlerimiz' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/kvkk', label: 'KVKK aydınlatma metni' },
  { href: '/yapay-zeka', label: 'Yapay zeka araçları' },
]

export function isNavItemActive(href: string, pathname: string, search: string): boolean {
  if (href.includes('?')) {
    const [base, query] = href.split('?')
    const target = new URLSearchParams(query)
    const current = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
    if (pathname !== base) return false
    for (const [key, value] of target.entries()) {
      if (current.get(key) !== value) return false
    }
    return true
  }

  if (href === '/') return pathname === '/'
  if (href === '/ilan') {
    return pathname === '/ilan' && !new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('kind')
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

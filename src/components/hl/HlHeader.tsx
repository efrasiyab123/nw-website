'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { contactEmail, contactPhoneDisplay, contactPhoneTel, siteName, whatsappHref } from '@/lib/site'

/** Şablon menüsü (Header1 + Nav): açılır alt menülü üst öğeler. */
const MENU: { title: string; href?: string; links?: { href: string; label: string }[] }[] = [
  { title: 'Ana Sayfa', href: '/' },
  {
    title: 'İlanlar',
    links: [
      { href: '/ilan', label: 'Tüm İlanlar' },
      { href: '/ilan?kind=sale', label: 'Satılık İlanlar' },
      { href: '/ilan?kind=rent', label: 'Kiralık İlanlar' },
      { href: '/ilan?propertyType=Daire', label: 'Daireler' },
      { href: '/ilan?propertyType=Villa', label: 'Villalar' },
      { href: '/ilan?propertyType=Arsa', label: 'Arsalar' },
    ],
  },
  {
    title: 'Kurumsal',
    links: [
      { href: '/hakkimizda', label: 'Hakkımızda' },
      { href: '/hizmetlerimiz', label: 'Hizmetlerimiz' },
      { href: '/yapay-zeka', label: 'Hesaplama Araçları' },
      { href: '/kvkk', label: 'KVKK' },
    ],
  },
  { title: 'İletişim', href: '/iletisim' },
]

function isActive(href: string, pathname: string, search: string) {
  const [base, query] = href.split('?')
  if (base !== pathname) return false
  if (!query) return base !== '/ilan' || !new URLSearchParams(search).toString()
  const want = new URLSearchParams(query)
  const have = new URLSearchParams(search)
  return [...want.entries()].every(([k, v]) => have.get(k) === v)
}

function NavItems({ pathname, search, mobile, onNavigate }: { pathname: string; search: string; mobile?: boolean; onNavigate: () => void }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <>
      {MENU.map((item) =>
        item.links ? (
          <li
            key={item.title}
            className={`dropdown2 ${item.links.some((l) => isActive(l.href, pathname, search)) ? 'current' : ''} ${mobile && open === item.title ? 'open' : ''}`}
            onClick={mobile ? () => setOpen(open === item.title ? null : item.title) : undefined}>
            <a role="button">{item.title}</a>
            <ul style={mobile ? { height: open === item.title ? 'auto' : 0, padding: open === item.title ? '15px 20px' : '0 20px', overflow: 'hidden' } : undefined}>
              {item.links.map((l) => (
                <li key={l.href} className={isActive(l.href, pathname, search) ? 'current' : ''}>
                  <Link href={l.href} onClick={onNavigate}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="dropdown2-btn" />
          </li>
        ) : (
          <li key={item.title} className={isActive(item.href as string, pathname, search) ? 'current' : ''}>
            <Link href={item.href as string} onClick={onNavigate}>
              {item.title}
            </Link>
          </li>
        ),
      )}
    </>
  )
}

/** Homelengo Header1: kaydırınca sabitlenir, mobilde yan menü açılır. */
export default function HlHeader() {
  const pathname = usePathname()
  const search = useSearchParams()?.toString() ?? ''
  const [fixed, setFixed] = useState(false)

  useEffect(() => {
    const onScroll = () => setFixed(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.classList.remove('mobile-menu-visible')
  }, [pathname, search])

  const closeMenu = () => document.body.classList.remove('mobile-menu-visible')
  const waHref = whatsappHref('Merhaba, ilanlarınız hakkında bilgi almak istiyorum.')

  return (
    <header id="header" className={`main-header header-fixed fixed-header ${fixed ? 'is-fixed' : ''}`}>
      <div className="header-lower">
        <div className="row">
          <div className="col-lg-12">
            <div className="inner-header">
              <div className="inner-header-left">
                <div className="logo-box flex">
                  <div className="logo">
                    <Link href="/" aria-label={siteName}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt={siteName} src="/images/logo.png" width={130} height={56} className="nw-hl-logo" />
                    </Link>
                  </div>
                </div>
                <div className="nav-outer flex align-center">
                  <nav className="main-menu show navbar-expand-md">
                    <div className="navbar-collapse collapse clearfix" id="navbarSupportedContent">
                      <ul className="navigation clearfix">
                        <NavItems pathname={pathname} search={search} onNavigate={closeMenu} />
                      </ul>
                    </div>
                  </nav>
                </div>
              </div>
              <div className="inner-header-right header-account">
                <a href={waHref} className="tf-btn btn-line btn-login" target="_blank" rel="noopener noreferrer">
                  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M3 21l1.65-3.8A9 9 0 1 1 7.8 20.3L3 21zM9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"
                      stroke="black"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  WhatsApp
                </a>
                <div className="flat-bt-top">
                  <a className="tf-btn primary" href={`tel:${contactPhoneTel}`}>
                    <svg width={21} height={20} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M2.25 6.75c0 8.28 6.72 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.37c0-.52-.35-.97-.85-1.09l-4.42-1.1a1.13 1.13 0 0 0-1.17.42l-.97 1.29a1.13 1.13 0 0 1-1.21.38 12.04 12.04 0 0 1-7.14-7.14 1.13 1.13 0 0 1 .38-1.21l1.29-.97c.36-.27.53-.73.42-1.17l-1.1-4.42a1.13 1.13 0 0 0-1.09-.85H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25z"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {contactPhoneDisplay}
                  </a>
                </div>
              </div>
              <div className="mobile-nav-toggler mobile-button" onClick={() => document.body.classList.add('mobile-menu-visible')} role="button" aria-label="Menüyü aç">
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="close-btn" onClick={closeMenu} role="button" aria-label="Menüyü kapat">
        <span className="icon flaticon-cancel-1" />
      </div>
      <div className="mobile-menu">
        <div className="menu-backdrop" onClick={closeMenu} />
        <nav className="menu-box">
          <div className="nav-logo">
            <Link href="/" onClick={closeMenu}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={siteName} src="/images/logo.png" width={130} height={56} />
            </Link>
          </div>
          <div className="bottom-canvas">
            <div className="login-box flex align-center">
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              <span>/</span>
              <a href={`tel:${contactPhoneTel}`}>Ara</a>
            </div>
            <div className="menu-outer">
              <div className="navbar-collapse collapse clearfix">
                <ul className="navigation clearfix mobile-nav">
                  <NavItems pathname={pathname} search={search} mobile onNavigate={closeMenu} />
                </ul>
              </div>
            </div>
            <div className="button-mobi-sell">
              <a className="tf-btn primary" href={`tel:${contactPhoneTel}`}>
                Hemen Ara
              </a>
            </div>
            <div className="mobi-icon-box">
              <div className="box d-flex align-items-center">
                <span className="icon icon-phone2" />
                <div>{contactPhoneDisplay}</div>
              </div>
              <div className="box d-flex align-items-center">
                <span className="icon icon-mail" />
                <div>{contactEmail}</div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  )
}

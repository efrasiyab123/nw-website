'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { contactEmail, contactPhoneDisplay, contactPhoneTel, siteName, whatsappHref } from '@/lib/site'
import { isNavItemActive, mainNavItems } from '@/lib/siteNav'

/** Homelengo üst menü: kaydırınca sabitlenir, mobilde yan menü açılır. */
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

  // Sayfa değişince mobil menüyü kapat.
  useEffect(() => {
    document.body.classList.remove('mobile-menu-visible')
  }, [pathname, search])

  const closeMenu = () => document.body.classList.remove('mobile-menu-visible')
  const navLinks = mainNavItems.map((item) => (
    <li key={item.href} className={isNavItemActive(item.href, pathname, search) ? 'current' : ''}>
      <Link href={item.href} onClick={closeMenu}>
        {item.label}
      </Link>
    </li>
  ))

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
                      <ul className="navigation clearfix">{navLinks}</ul>
                    </div>
                  </nav>
                </div>
              </div>
              <div className="inner-header-right header-account">
                <a href={whatsappHref('Merhaba, ilanlarınız hakkında bilgi almak istiyorum.')} className="tf-btn btn-line" target="_blank" rel="noopener noreferrer">
                  <span className="icon icon-messages me-1" aria-hidden />
                  WhatsApp
                </a>
                <div className="flat-bt-top">
                  <a className="tf-btn primary" href={`tel:${contactPhoneTel}`}>
                    <span className="icon icon-phone2 me-1" aria-hidden />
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
            <div className="menu-outer">
              <ul className="navigation clearfix">{navLinks}</ul>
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

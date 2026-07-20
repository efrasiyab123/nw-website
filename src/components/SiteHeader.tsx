'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Collapse } from 'react-bootstrap'
import SiteLogo from '@/components/SiteLogo'
import { contactPhoneDisplay, contactPhoneTel } from '@/lib/site'
import { isNavItemActive, mainNavItems } from '@/lib/siteNav'

function navClass(active: boolean) {
  return `nw-site-nav-link text-decoration-none fw-medium nw-nav-link ${active ? 'text-primary' : 'text-secondary'}`
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  const searchSuffix = search ? `?${search}` : ''

  const closeMenu = () => setOpen(false)

  return (
    <header className="nw-site-header border-bottom sticky-top">
      <div className="container nw-container px-3 px-sm-4">
        <div className="d-flex align-items-center justify-content-between gap-2 gap-md-3 py-2 py-md-3">
          <Link href="/" className="nw-site-logo-link flex-shrink-0" onClick={closeMenu} aria-label="Ana sayfa">
            <SiteLogo variant="header" priority />
          </Link>

          <nav className="d-none d-lg-flex align-items-center nw-site-nav nw-site-nav--desktop flex-grow-1 justify-content-center" aria-label="Ana menü">
            {mainNavItems.map((item) => {
              const active = isNavItemActive(item.href, pathname, searchSuffix)
              return (
                <Link key={item.href} href={item.href} className={navClass(active)}>
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <a
              href={`tel:${contactPhoneTel}`}
              className="btn btn-primary btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 nw-header-call-btn"
              aria-label={`Fiyat sor: ${contactPhoneDisplay}`}
            >
              <span className="nw-icon-phone nw-icon-phone--light" aria-hidden />
              <span className="d-none d-md-inline">Fiyat sor</span>
            </a>
            <button
              type="button"
              className="nw-hamburger d-lg-none"
              aria-expanded={open}
              aria-controls="nw-mobile-nav"
              aria-label="Menüyü aç"
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <Collapse in={open}>
          <div id="nw-mobile-nav" className="d-lg-none border-top pb-3">
            <nav className="d-flex flex-column gap-2 pt-3" aria-label="Mobil menü">
              {mainNavItems.map((item) => {
                const active = isNavItemActive(item.href, pathname, searchSuffix)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`btn rounded-pill text-start ${active ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                )
              })}
              <a
                href={`tel:${contactPhoneTel}`}
                className="btn btn-outline-dark rounded-pill d-flex align-items-center justify-content-center gap-2 mt-1"
                onClick={closeMenu}
              >
                <span className="nw-icon-phone" aria-hidden />
                Fiyat sor — {contactPhoneDisplay}
              </a>
            </nav>
          </div>
        </Collapse>
      </div>
    </header>
  )
}

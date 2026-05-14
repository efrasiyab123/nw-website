'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Collapse } from 'react-bootstrap'
import { siteName } from '@/lib/site'

export default function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="nw-site-header border-bottom shadow-sm sticky-top" style={{ zIndex: 1030 }}>
      <div className="container nw-container px-3 px-sm-4">
        <div className="d-flex align-items-center justify-content-between py-3">
          <Link href="/" className="text-decoration-none fw-bold text-dark fs-5 nw-title">
            {siteName}
          </Link>

          <nav className="d-none d-md-flex align-items-center gap-4">
            <Link href="/" className="text-decoration-none fw-medium text-secondary nw-nav-link">
              Tüm ilanlar
            </Link>
          </nav>

          <button
            type="button"
            className="nw-hamburger d-md-none"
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

        <Collapse in={open}>
          <div id="nw-mobile-nav" className="d-md-none border-top pb-3">
            <div className="d-flex flex-column gap-2 pt-3">
              <Link
                href="/"
                className="btn btn-outline-primary rounded-pill"
                onClick={() => setOpen(false)}
              >
                Tüm ilanlar
              </Link>
            </div>
          </div>
        </Collapse>
      </div>
    </header>
  )
}

import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { Figtree } from 'next/font/google'
import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import MobileCallBar from '@/components/MobileCallBar'
import JsonLd from '@/components/seo/JsonLd'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import { organizationJsonLd, websiteJsonLd } from '@/lib/jsonLd'
import { rootMetadata } from '@/lib/seo'

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0c4a6e',
}

export const metadata: Metadata = rootMetadata

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" data-scroll-behavior="smooth">
      <body className={`${figtree.className} d-flex flex-column min-vh-100 nw-body`}>
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        <Suspense fallback={<div className="nw-site-header border-bottom" style={{ minHeight: '3.5rem' }} />}>
          <SiteHeader />
        </Suspense>
        <main className="flex-grow-1">{children}</main>
        <SiteFooter />
        <MobileCallBar />
      </body>
    </html>
  )
}

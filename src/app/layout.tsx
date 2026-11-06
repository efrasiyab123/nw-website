import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { Manrope } from 'next/font/google'
import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import '../styles/homelengo/fonts/font-icons.css'
import '../styles/homelengo/animate.css'
import '../styles/homelengo/styles.css'
import './homelengo-overrides.css'
import MobileCallBar from '@/components/MobileCallBar'
import JsonLd from '@/components/seo/JsonLd'
import HlFooter from '@/components/hl/HlFooter'
import HlHeader from '@/components/hl/HlHeader'
import WowInit from '@/components/homelengo/common/WowInit'
import { organizationJsonLd, websiteJsonLd } from '@/lib/jsonLd'
import { rootMetadata } from '@/lib/seo'

// Homelengo şablonunun yazı tipi; Türkçe karakterler için latin-ext.
const manrope = Manrope({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-manrope',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1563df',
}

export const metadata: Metadata = rootMetadata

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" data-scroll-behavior="smooth">
      <body className={`${manrope.className} ${manrope.variable} body nw-body`}>
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        <div id="wrapper">
          <div id="pagee" className="clearfix">
            <Suspense fallback={<div style={{ minHeight: 80 }} />}>
              <HlHeader />
            </Suspense>
            <main>{children}</main>
            <HlFooter />
          </div>
        </div>
        <MobileCallBar />
        <WowInit />
      </body>
    </html>
  )
}

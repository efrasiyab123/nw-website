import type { Metadata, Viewport } from 'next'
import { Figtree } from 'next/font/google'
import 'bootstrap/dist/css/bootstrap.min.css'
import './globals.css'
import SiteHeader from '@/components/SiteHeader'

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0c4a6e',
}

export const metadata: Metadata = {
  title: {
    template: '%s | New World Emlak',
    default: 'Tüm ilanlar',
  },
  description: 'Satılık ve kiralık güncel ilanlar — New World Emlak',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={figtree.className}>
        <SiteHeader />
        {children}
      </body>
    </html>
  )
}

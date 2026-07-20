import type { Metadata } from 'next'
import { siteName } from '@/lib/site'
import { siteImages } from '@/lib/siteImages'

/** Kanonik site kökü — üretimde NEXT_PUBLIC_SITE_URL ile ayarlayın */
export const siteUrl = (
  typeof process.env.NEXT_PUBLIC_SITE_URL === 'string' && process.env.NEXT_PUBLIC_SITE_URL.trim()
    ? process.env.NEXT_PUBLIC_SITE_URL.trim()
    : 'https://newworldemlak.com.tr'
).replace(/\/$/, '')

export const googleSiteVerification = '_nhyKI04DgV9FsMrm_0G1BMVVZd_DU7cTh9_T59Cu4M'

export const defaultKeywords = [
  'Konya emlak',
  'Konya satılık daire',
  'Konya kiralık daire',
  'Karatay emlak',
  'New World Emlak',
  'gayrimenkul',
  'satılık konut',
  'kiralık konut',
]

const defaultDescription =
  'Konya Karatay merkezli New World Emlak — satılık ve kiralık konut, ticari gayrimenkul ve arsa ilanları. Fiyat bilgisi için hemen arayın.'

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: `%s | ${siteName}`,
    default: `${siteName} — Konya satılık & kiralık ilanlar`,
  },
  description: defaultDescription,
  keywords: defaultKeywords,
  applicationName: siteName,
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName,
    title: `${siteName} — Konya satılık & kiralık ilanlar`,
    description: defaultDescription,
    url: siteUrl,
    images: [
      {
        url: siteImages.logo,
        width: 220,
        height: 96,
        alt: siteName,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} — Konya emlak ilanları`,
    description: defaultDescription,
    images: [siteImages.logo],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: googleSiteVerification,
  },
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
}

type PageMetaInput = {
  title: string
  description: string
  path?: string
  keywords?: string[]
  noIndex?: boolean
  image?: string
}

export function createPageMetadata({
  title,
  description,
  path = '',
  keywords,
  noIndex = false,
  image,
}: PageMetaInput): Metadata {
  const url = path ? `${siteUrl}${path.startsWith('/') ? path : `/${path}`}` : siteUrl
  const ogImage = image ?? siteImages.logo

  return {
    title,
    description,
    keywords: keywords ?? defaultKeywords,
    alternates: { canonical: path || '/' },
    openGraph: {
      title: `${title} | ${siteName}`,
      description,
      url,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      title: `${title} | ${siteName}`,
      description,
      images: [ogImage],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  }
}

export function absoluteUrl(path: string): string {
  if (path.startsWith('http')) return path
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`
}

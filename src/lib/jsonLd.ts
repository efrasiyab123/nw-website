import { contactEmail, contactPhoneDisplay, contactPhoneTel, officeLocation, siteName } from '@/lib/site'
import { absoluteUrl } from '@/lib/seo'
import { siteImages } from '@/lib/siteImages'

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: siteName,
    url: absoluteUrl('/'),
    logo: absoluteUrl(siteImages.logo),
    image: absoluteUrl(siteImages.officeStorefront),
    telephone: contactPhoneTel,
    email: contactEmail,
    address: {
      '@type': 'PostalAddress',
      streetAddress: officeLocation.addressLine1,
      addressLocality: 'Karatay',
      addressRegion: 'Konya',
      addressCountry: 'TR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: officeLocation.lat,
      longitude: officeLocation.lng,
    },
    areaServed: {
      '@type': 'City',
      name: 'Konya',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: contactPhoneDisplay,
      contactType: 'customer service',
      areaServed: 'TR',
      availableLanguage: 'Turkish',
    },
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: absoluteUrl('/'),
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absoluteUrl('/')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

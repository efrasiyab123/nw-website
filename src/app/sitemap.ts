import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'
import { listPublicPropertySitemapEntries } from '@/lib/publicProperty'

const staticRoutes: { path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }[] =
  [
    { path: '/', changeFrequency: 'daily', priority: 1 },
    { path: '/ilan', changeFrequency: 'daily', priority: 0.95 },
    { path: '/ilan?kind=sale', changeFrequency: 'daily', priority: 0.9 },
    { path: '/ilan?kind=rent', changeFrequency: 'daily', priority: 0.9 },
    { path: '/hakkimizda', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/hizmetlerimiz', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/iletisim', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/kvkk', changeFrequency: 'yearly', priority: 0.4 },
    { path: '/yapay-zeka', changeFrequency: 'monthly', priority: 0.5 },
    { path: '/yapay-zeka/kira-yatirimi', changeFrequency: 'monthly', priority: 0.4 },
    { path: '/yapay-zeka/kac-daire-cikar', changeFrequency: 'monthly', priority: 0.4 },
  ]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  let listingEntries: MetadataRoute.Sitemap = []
  try {
    const listings = await listPublicPropertySitemapEntries()
    listingEntries = listings.map((item) => ({
      url: `${siteUrl}/ilan/${item.id}`,
      lastModified: item.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))
  } catch {
    listingEntries = []
  }

  return [...staticEntries, ...listingEntries]
}

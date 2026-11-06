import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Card, CardBody, CardText, CardTitle } from 'react-bootstrap'
import JsonLd from '@/components/seo/JsonLd'
import { getCrmPublicOriginOrNull, resolveGalleryAbsoluteUrls, toCrmAbsoluteMediaUrl } from '@/lib/crmMedia'
import { breadcrumbJsonLd } from '@/lib/jsonLd'
import { formatListingKindLabel } from '@/lib/listingLabels'
import { getListingFilterOptions, getPublicPropertyById, listPublicDistricts, listSimilarProperties, orderedGalleryRefs } from '@/lib/publicProperty'
import { absoluteUrl, createPageMetadata } from '@/lib/seo'
import ListingDetailView from './components/ListingDetailView'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params
    const property = await getPublicPropertyById(id)
    if (!property) {
      return createPageMetadata({
        title: 'İlan bulunamadı',
        description: 'Aradığınız ilan bulunamadı veya yayından kaldırılmış olabilir.',
        path: `/ilan/${id}`,
        noIndex: true,
      })
    }
    const loc = [property.district, property.city].filter(Boolean).join(', ')
    const kind = formatListingKindLabel(property.type)
    const crmOrigin = getCrmPublicOriginOrNull()
    const image = crmOrigin ? toCrmAbsoluteMediaUrl(crmOrigin, property.mainimage) : undefined
    const description =
      property.description?.slice(0, 155) ||
      `${kind} — ${property.title}${loc ? `, ${loc}` : ''}. Fiyat bilgisi için New World Emlak ile iletişime geçin.`

    return createPageMetadata({
      title: property.title,
      description,
      path: `/ilan/${id}`,
      keywords: [kind, property.propertyType, loc, 'Konya emlak', property.title].filter(Boolean),
      image: image ?? undefined,
    })
  } catch {
    return createPageMetadata({ title: 'İlan', description: 'Gayrimenkul ilan detayı', path: '/ilan' })
  }
}

export default async function ListingDetailPage({ params }: Props) {
  const { id } = await params
  let property: Awaited<ReturnType<typeof getPublicPropertyById>>
  try {
    property = await getPublicPropertyById(id)
  } catch {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
        <Card className="shadow-sm" style={{ maxWidth: 560 }}>
          <CardBody>
            <CardTitle>Veritabanı</CardTitle>
            <CardText className="small text-muted">
              <code>DATABASE_URL</code> eksik veya bağlantı kurulamadı. <code>nw-website/.env.local</code> dosyasını
              kontrol edip <code>npm run dev</code> ile yeniden deneyin.
            </CardText>
          </CardBody>
        </Card>
      </div>
    )
  }
  if (!property) notFound()

  const crmOrigin = getCrmPublicOriginOrNull()
  if (!crmOrigin) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
        <p className="text-muted small mb-0">
          <code>CRM_PUBLIC_ORIGIN</code> (veya <code>NEXT_PUBLIC_CRM_PUBLIC_ORIGIN</code>) tanımlı değil; görseller
          yüklenemez. <code>.env</code> / <code>.env.local</code> veya sunucu ortamında kök CRM adresini ayarlayın.
        </p>
      </div>
    )
  }

  const imageRefs = orderedGalleryRefs(property)
  const imageUrls = resolveGalleryAbsoluteUrls(crmOrigin, imageRefs)
  const promoVideoUrl = toCrmAbsoluteMediaUrl(crmOrigin, property.promoVideo)
  const loc = [property.district, property.city].filter(Boolean).join(', ')

  const [similarListings, filterOptions, districts] = await Promise.all([
    listSimilarProperties(property.id, {
      type: property.type,
      propertyType: property.propertyType,
      city: property.city,
      district: property.district,
    }),
    getListingFilterOptions(),
    listPublicDistricts(),
  ])

  const floorPlanUrl = toCrmAbsoluteMediaUrl(crmOrigin, property.floorPlan)

  const listingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description || property.title,
    url: absoluteUrl(`/ilan/${property.id}`),
    datePosted: property.createdAt.toISOString(),
    image: imageUrls[0] ? [imageUrls[0]] : undefined,
    address: loc
      ? {
          '@type': 'PostalAddress',
          addressLocality: property.district || property.city || 'Konya',
          addressRegion: property.city || 'Konya',
          addressCountry: 'TR',
        }
      : undefined,
  }

  return (
    <>
      <JsonLd
        data={[
          listingJsonLd,
          breadcrumbJsonLd([
            { name: 'İlanlar', path: '/ilan' },
            { name: property.title, path: `/ilan/${property.id}` },
          ]),
        ]}
      />
      <ListingDetailView
        property={property}
        imageUrls={imageUrls}
        promoVideoUrl={promoVideoUrl}
        floorPlanUrl={floorPlanUrl}
        similarListings={similarListings}
        crmOrigin={crmOrigin}
        searchOptions={{ propertyTypes: filterOptions.propertyTypes, districts }}
      />
    </>
  )
}

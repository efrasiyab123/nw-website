import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Card, CardBody, CardText, CardTitle } from 'react-bootstrap'
import { getCrmPublicOriginOrNull, resolveGalleryAbsoluteUrls, toCrmAbsoluteMediaUrl } from '@/lib/crmMedia'
import { getPublicPropertyById } from '@/lib/publicProperty'
import ListingDetailView from './components/ListingDetailView'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params
    const property = await getPublicPropertyById(id)
    if (!property) return { title: 'İlan bulunamadı' }
    const loc = [property.district, property.city].filter(Boolean).join(', ')
    return {
      title: property.title,
      description: property.description?.slice(0, 160) || `${property.title} — ${loc}`,
    }
  } catch {
    return { title: 'İlan' }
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

  const imageRefs = [property.mainimage, ...property.images.map((img) => img.url)]
  const imageUrls = resolveGalleryAbsoluteUrls(crmOrigin, imageRefs)
  const promoVideoUrl = toCrmAbsoluteMediaUrl(crmOrigin, property.promoVideo)

  return <ListingDetailView property={property} imageUrls={imageUrls} promoVideoUrl={promoVideoUrl} />
}

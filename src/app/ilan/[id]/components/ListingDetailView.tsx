import ContactSeller from '@/components/homelengo/property-details/ContactSeller'
import Description from '@/components/homelengo/property-details/Description'
import Explore from '@/components/homelengo/property-details/Explore'
import FilterSidebar from '@/components/homelengo/listing/FilterSidebar'
import Nearby from '@/components/homelengo/property-details/Nearby'
import Details from '@/components/homelengo/property-details/Details'
import DetailsTitle1 from '@/components/homelengo/property-details/DetailsTitle1'
import Features from '@/components/homelengo/property-details/Features'
import FloorPlan from '@/components/homelengo/property-details/FloorPlan'
import LeatestProperties from '@/components/homelengo/property-details/LeatestProperties'
import MapLocation from '@/components/homelengo/property-details/MapLocation'
import Overview from '@/components/homelengo/property-details/Overview'
import Slider1 from '@/components/homelengo/property-details/Slider1'
import Video from '@/components/homelengo/property-details/Video'
import WhyChoose from '@/components/homelengo/property-details/WhyChoose'
import { toCrmAbsoluteMediaUrl } from '@/lib/crmMedia'
import { formatListingKindLabel } from '@/lib/listingLabels'
import type { PublicListingCard, PublicPropertyDetail } from '@/lib/publicProperty'
import { contactAgentName, contactEmail, contactPhoneDisplay, contactPhoneTel, whatsappHref } from '@/lib/site'
import { absoluteUrl } from '@/lib/seo'

type Props = {
  property: PublicPropertyDetail
  imageUrls: string[]
  promoVideoUrl?: string | null
  floorPlanUrl?: string | null
  similarListings: PublicListingCard[]
  crmOrigin: string
  searchOptions: { propertyTypes: string[]; districts: string[] }
}

const area = (m2: number | null | undefined) =>
  m2 != null && Number.isFinite(m2) ? `${m2.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} m²` : null

/** YouTube → gömülü oynatıcı, dosya → video etiketi, Instagram → bağlantı. */
function videoSource(url: string): { kind: 'youtube' | 'file' | 'link'; src: string } {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'youtu.be' || host.endsWith('youtube.com')) {
      const parts = u.pathname.split('/').filter(Boolean)
      const id = host === 'youtu.be' ? parts[0] : ['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : u.searchParams.get('v')
      if (id) return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}` }
    }
    if (host.endsWith('instagram.com')) return { kind: 'link', src: url }
  } catch {
    /* göreli medya adresi */
  }
  return { kind: 'file', src: url }
}

/** Homelengo "Property Details 01" sayfası, CRM verisiyle. */
export default function ListingDetailView({ property: p, imageUrls, promoVideoUrl, floorPlanUrl, similarListings, crmOrigin, searchOptions }: Props) {
  const location = [p.neighborhood, p.district, p.city].filter(Boolean).join(', ') || 'Konya'
  const kind = formatListingKindLabel(p.type)
  const listingNo = p.id.slice(-6).toUpperCase()
  const listingUrl = absoluteUrl(`/ilan/${p.id}`)
  const askHref = whatsappHref(`Merhaba, "${p.title}" (İlan No: ${listingNo}) ilanının fiyatını öğrenmek istiyorum. ${listingUrl}`)
  const rooms = p.rooms || (p.bedrooms != null ? String(p.bedrooms) : null)
  const size = area(p.sqftNet) || area(p.sqftGross)
  const cover = imageUrls[0] ?? null
  const showMap = p.latitude != null && p.longitude != null && Number.isFinite(p.latitude) && Number.isFinite(p.longitude)

  const metas = [
    rooms && { icon: 'icon-bed', label: 'Oda', value: rooms },
    p.bathrooms != null && { icon: 'icon-bath', label: 'Banyo', value: String(p.bathrooms) },
    size && { icon: 'icon-sqft', label: 'Alan', value: size },
  ].filter(Boolean) as { icon: string; label: string; value: string }[]

  const overview = [
    { icon: 'icon-house-line', label: 'İlan No', value: listingNo },
    { icon: 'icon-sliders-horizontal', label: 'Tip', value: p.propertyType },
    { icon: 'icon-garage', label: 'Kat', value: p.floor != null ? `${p.floor}${p.totalFloors != null ? ` / ${p.totalFloors}` : ''}` : null },
    { icon: 'icon-bed1', label: 'Oda', value: rooms },
    { icon: 'icon-bathtub', label: 'Banyo', value: p.bathrooms != null ? String(p.bathrooms) : null },
    { icon: 'icon-crop', label: 'Brüt alan', value: area(p.sqftGross) },
    { icon: 'icon-hammer', label: 'Bina yaşı', value: p.buildingAge != null ? `${p.buildingAge} yıl` : null },
    { icon: 'icon-crop', label: 'Net alan', value: area(p.sqftNet) },
  ].filter((o) => o.value) as { icon: string; label: string; value: string }[]

  const details = (
    [
      ['İlan No:', listingNo],
      ['İlan türü:', kind],
      ['Tip:', p.propertyType],
      ['Oda:', rooms],
      ['Banyo:', p.bathrooms != null ? String(p.bathrooms) : null],
      ['Net alan:', area(p.sqftNet)],
      ['Brüt alan:', area(p.sqftGross)],
      ['Bina yaşı:', p.buildingAge != null ? `${p.buildingAge}` : null],
      ['Isıtma:', p.heating],
      ['Cephe:', p.facade],
      ['Tapu durumu:', p.deedStatus],
      ['Mahalle:', p.neighborhood],
    ] as [string, string | null][]
  )
    .filter(([, v]) => v)
    .map(([label, content]) => ({ label, content }))

  const featureGroups = [...p.featureGroups, ...(p.features.length ? [{ label: 'Donanım', values: p.features.map((f) => f.name) }] : [])]

  const similar = similarListings.map((s) => ({
    id: s.id,
    title: s.title,
    image: toCrmAbsoluteMediaUrl(crmOrigin, s.mainimage || s.images[0]?.url),
    rooms: s.rooms || (s.bedrooms != null ? String(s.bedrooms) : null),
    size: area(s.sqftNet) || area(s.sqftGross),
    location: [s.district, s.city].filter(Boolean).join(', '),
  }))

  return (
    <>
      <DetailsTitle1 property={{ title: p.title, metas, location, askHref }} />
      {imageUrls.length ? <Slider1 images={imageUrls} title={p.title} /> : null}
      <section className="flat-section-v3 flat-property-detail">
        <div className="container">
          <div className="row">
            <div className="col-xl-8 col-lg-7">
              {p.description ? (
                <div className="single-property-element single-property-desc">
                  <Description text={p.description} />
                </div>
              ) : null}
              {overview.length ? (
                <div className="single-property-element single-property-overview">
                  <Overview items={overview} />
                </div>
              ) : null}
              {/* Şablon sırası: Video → Detaylar → Özellikler → Harita → Kat planı → 360° tur → Yakın yerler.
                  Veri yoksa bölüm gizlenmez; kapak fotoğrafıyla "hazırlanıyor" gösterilir. */}
              <div className="single-property-element single-property-video">
                <Video video={promoVideoUrl ? videoSource(promoVideoUrl) : null} cover={cover} title={p.title} />
              </div>
              <div className="single-property-element single-property-info">
                <Details items={details} />
              </div>
              {featureGroups.length ? (
                <div className="single-property-element single-property-feature">
                  <Features groups={featureGroups} />
                </div>
              ) : null}
              <div className="single-property-element single-property-map">
                <MapLocation lat={showMap ? p.latitude : null} lng={showMap ? p.longitude : null} location={location} />
              </div>
              <div className="single-property-element single-property-floor">
                <FloorPlan image={floorPlanUrl} cover={cover} rooms={rooms} bathrooms={p.bathrooms} />
              </div>
              <div className="single-property-element single-property-explore">
                <Explore tourUrl={p.virtualTourUrl} cover={imageUrls[1] || cover} title={p.title} />
              </div>
              <div className="single-property-element single-property-nearby">
                <Nearby items={p.nearby} />
              </div>
            </div>
            <div className="col-xl-4 col-lg-5">
              <div className="single-sidebar fixed-sidebar">
                <div className="widget-box single-property-contact">
                  <ContactSeller
                    agentName={contactAgentName}
                    phoneDisplay={contactPhoneDisplay}
                    phoneTel={contactPhoneTel}
                    email={contactEmail}
                    whatsappNumber={contactPhoneTel.replace(/\D/g, '')}
                    listingTitle={p.title}
                    listingNo={listingNo}
                    listingUrl={listingUrl}
                  />
                </div>
                {/* Şablondaki gibi iletişim kutusunun altında ilan arama kutusu */}
                <FilterSidebar initial={{}} propertyTypes={searchOptions.propertyTypes} districts={searchOptions.districts} />
                <div className="widget-box single-property-whychoose">
                  <WhyChoose />
                </div>
                {similar.length ? (
                  <div className="box-latest-property">
                    <LeatestProperties items={similar} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

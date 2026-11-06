import Link from 'next/link'
import HlPropertyCard from '@/components/hl/HlPropertyCard'
import { formatListingKindLabel } from '@/lib/listingLabels'
import type { PublicListingCard, PublicPropertyDetail } from '@/lib/publicProperty'
import { contactAgentName, contactEmail, contactPhoneDisplay, contactPhoneTel, whatsappHref } from '@/lib/site'
import { absoluteUrl } from '@/lib/seo'
import ListingGallery from './ListingGallery'
import ListingMapSection from './ListingMapSection'

type Props = {
  property: PublicPropertyDetail
  imageUrls: string[]
  promoVideoUrl?: string | null
  floorPlanUrl?: string | null
  similarListings: PublicListingCard[]
  crmOrigin: string
}

const area = (m2: number | null | undefined) => (m2 != null && Number.isFinite(m2) ? `${m2.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} m²` : null)

/** YouTube → gömülü oynatıcı, dosya → video etiketi, Instagram → bağlantı. */
function videoEmbed(url: string): { kind: 'youtube'; src: string } | { kind: 'file'; src: string } | { kind: 'link'; src: string } {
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

export default function ListingDetailView({ property: p, imageUrls, promoVideoUrl, floorPlanUrl, similarListings, crmOrigin }: Props) {
  const location = [p.neighborhood, p.district, p.city].filter(Boolean).join(', ') || 'Konya'
  const kind = formatListingKindLabel(p.type)
  const listingNo = p.id.slice(-6).toUpperCase()
  const ask = whatsappHref(`Merhaba, "${p.title}" (İlan No: ${listingNo}) ilanı hakkında bilgi ve fiyat almak istiyorum. ${absoluteUrl(`/ilan/${p.id}`)}`)
  const showMap = p.latitude != null && p.longitude != null && Number.isFinite(p.latitude) && Number.isFinite(p.longitude)
  const video = promoVideoUrl ? videoEmbed(promoVideoUrl) : null

  const overview: { icon: string; label: string; value: string | null }[] = [
    { icon: 'icon-house-line', label: 'İlan No', value: listingNo },
    { icon: 'icon-sliders-horizontal', label: 'Tip', value: p.propertyType },
    { icon: 'icon-bed1', label: 'Oda', value: p.rooms || (p.bedrooms != null ? String(p.bedrooms) : null) },
    { icon: 'icon-bathtub', label: 'Banyo', value: p.bathrooms != null ? String(p.bathrooms) : null },
    { icon: 'icon-crop', label: 'Net alan', value: area(p.sqftNet) },
    { icon: 'icon-crop', label: 'Brüt alan', value: area(p.sqftGross) },
    { icon: 'icon-hammer', label: 'Bina yaşı', value: p.buildingAge != null ? `${p.buildingAge} yıl` : null },
    { icon: 'icon-garage', label: 'Kat', value: p.floor != null ? `${p.floor}${p.totalFloors != null ? ` / ${p.totalFloors}` : ''}` : null },
  ].filter((o) => o.value)

  const details: [string, string | null][] = [
    ['İlan türü', kind],
    ['Isıtma', p.heating],
    ['Cephe', p.facade],
    ['Tapu durumu', p.deedStatus],
    ['İlçe', p.district],
    ['Mahalle', p.neighborhood],
  ]

  return (
    <>
      {/* Başlık */}
      <section className="flat-section-v4 nw-hl-detail-head">
        <div className="container">
          <ul className="breadcrumb mb-3">
            <li>
              <Link href="/">Ana Sayfa</Link>
            </li>
            <li>
              / <Link href="/ilan">İlanlar</Link>
            </li>
            <li className="text-line-clamp-1">/ {p.title}</li>
          </ul>
          <div className="header-property-detail">
            <div className="content-top d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <ul className="d-flex gap-6 mb-2 p-0">
                  <li className="flag-tag primary">{kind}</li>
                  {p.propertyType ? <li className="flag-tag style-1 nw-hl-flag-light">{p.propertyType}</li> : null}
                </ul>
                <h1 className="title link fw-8 h3 mb-0">{p.title}</h1>
              </div>
              <a href={ask} target="_blank" rel="noopener noreferrer" className="tf-btn primary">
                Fiyat bilgisi alın
              </a>
            </div>
            <div className="content-bottom">
              <div className="box-left">
                <div className="info-box">
                  <div className="label">Konum</div>
                  <p className="meta-item">
                    <span className="icon icon-mapPin" />
                    <span className="text-variant-1">{location}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Galeri */}
      <section className="nw-hl-gallery">
        <div className="container">
          <ListingGallery imageUrls={imageUrls} promoVideoUrl={null} title={p.title} />
        </div>
      </section>

      <section className="flat-section-v3 flat-property-detail">
        <div className="container">
          <div className="row">
            <div className="col-xl-8 col-lg-7">
              {p.description ? (
                <div className="single-property-element single-property-desc">
                  <h2 className="fw-6 title h5">Açıklama</h2>
                  <p className="text-variant-1 nw-hl-description">{p.description}</p>
                </div>
              ) : null}

              {overview.length ? (
                <div className="single-property-element single-property-overview">
                  <h2 className="title fw-6 h6">Genel bakış</h2>
                  <ul className="info-box">
                    {overview.map((o) => (
                      <li className="item" key={o.label}>
                        <span className="box-icon w-52">
                          <i className={`icon ${o.icon}`} />
                        </span>
                        <div className="content">
                          <span className="label">{o.label}:</span>
                          <span>{o.value}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {video ? (
                <div className="single-property-element single-property-video">
                  <h2 className="title fw-6 h5">Tanıtım videosu</h2>
                  {video.kind === 'youtube' ? (
                    <div className="ratio ratio-16x9 rounded-4 overflow-hidden">
                      <iframe src={video.src} title={`${p.title} tanıtım videosu`} allowFullScreen loading="lazy" allow="encrypted-media; picture-in-picture" />
                    </div>
                  ) : video.kind === 'file' ? (
                    <video src={video.src} controls preload="metadata" className="w-100 rounded-4" />
                  ) : (
                    <a href={video.src} target="_blank" rel="noopener noreferrer" className="tf-btn btn-line">
                      Videoyu Instagram&apos;da izleyin
                    </a>
                  )}
                </div>
              ) : null}

              <div className="single-property-element single-property-info">
                <h2 className="title fw-6 h5">İlan detayları</h2>
                <div className="row">
                  {details
                    .filter(([, v]) => v)
                    .map(([label, value]) => (
                      <div className="col-md-6" key={label}>
                        <div className="inner-box nw-hl-detail-row">
                          <span className="label">{label}:</span>
                          <div className="content fw-6">{value}</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {p.featureGroups.length || p.features.length ? (
                <div className="single-property-element single-property-feature">
                  <h2 className="title fw-6 h5">Özellikler</h2>
                  <div className="wrap-feature">
                    {p.featureGroups.map((g) => (
                      <div className="box-feature" key={g.label}>
                        <div className="fw-6 mb-2">{g.label}</div>
                        <ul>
                          {g.values.map((v) => (
                            <li className="feature-item" key={v}>
                              {v}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {p.features.length ? (
                      <div className="box-feature">
                        <div className="fw-6 mb-2">Donanım</div>
                        <ul>
                          {p.features.map((f) => (
                            <li className="feature-item" key={f.id}>
                              {f.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {showMap ? (
                <div className="single-property-element single-property-map">
                  <h2 className="title fw-6 h5">Konum</h2>
                  <ListingMapSection lat={p.latitude!} lng={p.longitude!} title={p.title} />
                  <p className="small text-variant-1 mt-2 mb-0">Harita yaklaşık konumu gösterir; tam adres gösterim sırasında paylaşılır.</p>
                </div>
              ) : null}

              {floorPlanUrl ? (
                <div className="single-property-element single-property-floor">
                  <h2 className="title fw-6 h5">Kat planı</h2>
                  <a href={floorPlanUrl} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={floorPlanUrl} alt={`${p.title} kat planı`} className="w-100 rounded-4 border" loading="lazy" />
                  </a>
                </div>
              ) : null}
            </div>

            <div className="col-xl-4 col-lg-5">
              <div className="single-sidebar fixed-sidebar">
                <div className="widget-box single-property-contact">
                  <h2 className="title fw-6 h5">Emlak danışmanı</h2>
                  <div className="box-avatar">
                    <div className="avatar avt-100 round nw-hl-avatar">{contactAgentName.slice(0, 1)}</div>
                    <div className="info">
                      <h6 className="name">{contactAgentName}</h6>
                      <ul className="list p-0">
                        <li className="d-flex align-items-center gap-4 text-variant-1">
                          <i className="icon icon-phone" />
                          <a href={`tel:${contactPhoneTel}`}>{contactPhoneDisplay}</a>
                        </li>
                        <li className="d-flex align-items-center gap-4 text-variant-1">
                          <i className="icon icon-mail" />
                          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <p className="text-variant-1 small">
                    Fiyat bilgisi web sitesinde paylaşılmaz. Fiyat, gösterim randevusu ve ödeme seçenekleri için bize ulaşın.
                  </p>
                  <div className="d-grid gap-2">
                    <a href={`tel:${contactPhoneTel}`} className="tf-btn primary w-100">
                      <span className="icon icon-phone2 me-1" /> Hemen arayın
                    </a>
                    <a href={ask} target="_blank" rel="noopener noreferrer" className="tf-btn btn-line w-100">
                      WhatsApp&apos;tan fiyat sorun
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {similarListings.length ? (
            <div className="nw-hl-similar">
              <div className="box-title">
                <div className="text-subtitle text-primary">Bunlara da göz atın</div>
                <h2 className="mt-4 title h4">Benzer İlanlar</h2>
              </div>
              <div className="row">
                {similarListings.map((s) => (
                  <div key={s.id} className="col-xl-4 col-md-6">
                    <HlPropertyCard property={s} crmOrigin={crmOrigin} />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}

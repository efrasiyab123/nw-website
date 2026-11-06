import Link from 'next/link'
import { permanentRedirect } from 'next/navigation'
import HlHeroSearch from '@/components/hl/HlHeroSearch'
import HlPropertyCard from '@/components/hl/HlPropertyCard'
import { getCrmPublicOriginOrNull, toCrmAbsoluteMediaUrl } from '@/lib/crmMedia'
import { dbErrorHint } from '@/lib/dbErrorHint'
import { getHomePageData, getListingFilterOptions } from '@/lib/publicProperty'
import { createPageMetadata } from '@/lib/seo'
import { contactPhoneDisplay, contactPhoneTel, whatsappHref } from '@/lib/site'
import { siteImages } from '@/lib/siteImages'

export const dynamic = 'force-dynamic'

export const metadata = createPageMetadata({
  title: 'Konya satılık ve kiralık gayrimenkul',
  description:
    'Konya Meram, Selçuklu ve Karatay\'da satılık ve kiralık daire, arsa ve işyeri ilanları. New World Emlak ile güvenilir gayrimenkul danışmanlığı.',
  path: '/',
  keywords: ['Konya emlak', 'satılık daire Konya', 'kiralık daire Konya', 'Konya arsa', 'New World Emlak'],
})

const BENEFITS = [
  {
    icon: 'icon-proven',
    title: 'Bölgeyi iyi tanıyoruz',
    text: 'Konya\'nın mahallelerini, imar durumlarını ve gerçek piyasa değerlerini biliyoruz; doğru evi doğru fiyata bulmanıza yardım ediyoruz.',
  },
  {
    icon: 'icon-customize',
    title: 'Size özel portföy',
    text: 'Bütçenize, ödeme planınıza ve takas isteğinize göre seçilmiş ilanlar sunuyor, gösterimleri sizin için planlıyoruz.',
  },
  {
    icon: 'icon-partnership',
    title: 'Şeffaf ve güvenli süreç',
    text: 'Tapu, borç ve imar kontrollerinden sözleşmeye kadar her adımı açıkça paylaşıyor, işlemi güvenle tamamlıyoruz.',
  },
]

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function HomePage({ searchParams }: Props) {
  // Eski site ilanları ana sayfada filtreliyordu (/?kind=sale): bu bağlantılar /ilan'a taşınır.
  const sp = await searchParams
  const legacy = new URLSearchParams()
  for (const key of ['kind', 'propertyType', 'min', 'max', 'beds', 'area', 'q', 'page', 'cur', 'district']) {
    const v = sp[key]
    const val = Array.isArray(v) ? v[0] : v
    if (val) legacy.set(key, val)
  }
  if (legacy.size) permanentRedirect(`/ilan?${legacy}`)

  const crmOrigin = getCrmPublicOriginOrNull() ?? 'https://crm.newworldemlak.com.tr'
  let data: Awaited<ReturnType<typeof getHomePageData>>
  let propertyTypes: string[] = []
  try {
    ;[data, { propertyTypes }] = await Promise.all([getHomePageData(6), getListingFilterOptions()])
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Veritabanına bağlanılamadı.'
    return (
      <section className="flat-section">
        <div className="container">
          <div className="alert alert-warning">
            <strong>İlanlar şu an yüklenemiyor.</strong> {dbErrorHint(message)}
          </div>
        </div>
      </section>
    )
  }

  // Hero için konut fotoğrafı tercih edilir (arsa afişleri üzerinde yazı olabiliyor).
  const heroSource =
    data.latest.find((p) => p.mainimage && /villa|daire|konut|müstakil|residence/i.test(p.propertyType)) ?? data.latest.find((p) => p.mainimage)
  const heroImage = toCrmAbsoluteMediaUrl(crmOrigin, heroSource?.mainimage)

  return (
    <>
      {/* Hero */}
      <section
        className="flat-slider home-1 nw-hl-hero"
        style={heroImage ? { backgroundImage: `url("${heroImage}")` } : undefined}>
        <div className="container relative">
          <div className="row">
            <div className="col-lg-12">
              <div className="slider-content">
                <div className="heading text-center">
                  <h1 className="title-large text-white">Konya&apos;da Hayalinizdeki Ev</h1>
                  <p className="subtitle text-white body-2">
                    {data.total} güncel ilan · Satılık ve kiralık daire, arsa, villa ve işyeri. Size uygun olanı birlikte bulalım.
                  </p>
                </div>
                <HlHeroSearch propertyTypes={propertyTypes} districts={data.districts.map((d) => d.name)} />
              </div>
            </div>
          </div>
        </div>
        <div className="overlay" />
      </section>

      {/* Öne çıkan ilanlar */}
      <section className="flat-section flat-recommended">
        <div className="container">
          <div className="box-title text-center">
            <div className="text-subtitle text-primary">Güncel portföy</div>
            <h2 className="mt-4 title h3">Yeni Eklenen İlanlar</h2>
          </div>
          <div className="flat-tab-recommended">
            <ul className="nav-tab-recommended justify-content-md-center">
              {[
                ['/ilan', `Tümü (${data.total})`],
                ['/ilan?kind=sale', `Satılık (${data.saleCount})`],
                ['/ilan?kind=rent', `Kiralık (${data.rentCount})`],
              ].map(([href, label]) => (
                <li className="nav-tab-item" key={href}>
                  <Link href={href} className="nav-link-item">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="row">
              {data.latest.map((p) => (
                <div key={p.id} className="col-xl-4 col-lg-6 col-md-6">
                  <HlPropertyCard property={p} crmOrigin={crmOrigin} />
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link href="/ilan" className="tf-btn btn-view primary size-1 hover-btn-view">
                Tüm İlanları Gör <span className="icon icon-arrow-right2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* İlçeler */}
      {data.districts.length ? (
        <section className="flat-location px-10 nw-hl-locations">
          <div className="box-title text-center">
            <div className="text-subtitle text-primary">Bölgeler</div>
            <h2 className="mt-4 title h3">İlçelere Göre İlanlar</h2>
          </div>
          <div className="container">
            <div className="row g-3 justify-content-center">
              {data.districts.map((d) => {
                const img = toCrmAbsoluteMediaUrl(crmOrigin, d.image)
                return (
                  <div className="col-xl-3 col-md-4 col-sm-6" key={d.name}>
                    <Link href={`/ilan?district=${encodeURIComponent(d.name)}`} className="box-location">
                      <div className="image img-style">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={img} alt={`${d.name} ilanları`} loading="lazy" width={400} height={420} />
                        ) : (
                          <div className="nw-hl-noimage">{d.name}</div>
                        )}
                      </div>
                      <div className="content">
                        <div className="inner-left">
                          <span className="sub-title fw-6">{d.count} ilan</span>
                          <h6 className="title text-line-clamp-1 link">{d.name}</h6>
                        </div>
                        <span className="box-icon line w-44 round">
                          <i className="icon icon-arrow-right2" />
                        </span>
                      </div>
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Neden biz */}
      <section className="mx-5 bg-primary-new radius-30 nw-hl-benefit">
        <div className="flat-img-with-text">
          <div className="content-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={siteImages.officeStorefront} alt="New World Emlak ofisi" loading="lazy" />
          </div>
          <div className="content-right">
            <div className="box-title">
              <div className="text-subtitle text-primary">Neden biz?</div>
              <h2 className="title mt-4 h3">Neden New World Emlak</h2>
              <p className="desc text-variant-1">
                Ev almak, satmak ya da kiralamak hayatınızın en önemli kararlarından biri. Bu süreci deneyimli bir ekiple, şeffaf ve güvenli
                şekilde yürütüyoruz.
              </p>
            </div>
            <div className="flat-service">
              {BENEFITS.map((b) => (
                <div key={b.title} className="box-benefit hover-btn-view">
                  <div className="icon-box">
                    <span className={`icon ${b.icon}`} />
                  </div>
                  <div className="content">
                    <h5 className="title">{b.title}</h5>
                    <p className="description">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* İletişim çağrısı */}
      <section className="flat-section nw-hl-cta">
        <div className="container">
          <div className="nw-hl-cta-box">
            <div>
              <h2 className="h3 text-white mb-2">Aradığınız evi bulamadınız mı?</h2>
              <p className="text-white mb-0 opacity-75">
                Bütçenizi ve beklentinizi söyleyin, portföyümüzde ve bölgede size uygun ilanları biz bulalım.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <a href={`tel:${contactPhoneTel}`} className="tf-btn primary">
                <span className="icon icon-phone2 me-1" /> {contactPhoneDisplay}
              </a>
              <a
                href={whatsappHref('Merhaba, aradığım kriterlerde bir ev arıyorum.')}
                className="tf-btn btn-line nw-hl-cta-wa"
                target="_blank"
                rel="noopener noreferrer">
                WhatsApp&apos;tan yazın
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

import Link from 'next/link'
import { permanentRedirect } from 'next/navigation'
import HlHeroSearch from '@/components/hl/HlHeroSearch'
import HlPropertyCard from '@/components/hl/HlPropertyCard'
import LocationsSwiper from '@/components/homelengo/home/LocationsSwiper'
import RecommendedTabs from '@/components/homelengo/home/RecommendedTabs'
import WordEffect1 from '@/components/homelengo/home/WordEffect1'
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
    "Konya Meram, Selçuklu ve Karatay'da satılık ve kiralık daire, arsa ve işyeri ilanları. New World Emlak ile güvenilir gayrimenkul danışmanlığı.",
  path: '/',
  keywords: ['Konya emlak', 'satılık daire Konya', 'kiralık daire Konya', 'Konya arsa', 'New World Emlak'],
})

const SERVICES = [
  {
    image: siteImages.serviceSale,
    title: 'Ev Satın Alın',
    text: 'Bütçenize ve beklentinize uygun evi birlikte bulalım. Gösterimden tapuya kadar her adımda yanınızdayız.',
    href: '/ilan?kind=sale',
    cta: 'Satılık ilanlar',
  },
  {
    image: siteImages.serviceValuation,
    title: 'Evinizi Satalım',
    text: 'Mülkünüzün gerçek piyasa değerini belirleyip doğru alıcıyla hızlı ve güvenli şekilde buluşturuyoruz.',
    href: '/iletisim',
    cta: 'Bize ulaşın',
  },
  {
    image: siteImages.serviceRent,
    title: 'Kiralık Ev Bulun',
    text: 'Yaşam tarzınıza uygun kiralık daire ve işyerlerini sizin için seçiyor, sözleşme sürecini kolaylaştırıyoruz.',
    href: '/ilan?kind=rent',
    cta: 'Kiralık ilanlar',
  },
]

const BENEFITS = [
  {
    icon: 'icon-proven',
    title: 'Bölgeyi iyi tanıyoruz',
    text: "Konya'nın mahallelerini, imar durumlarını ve gerçek piyasa değerlerini biliyoruz; doğru evi doğru fiyata bulmanıza yardım ediyoruz.",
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

const HOUSING = /villa|daire|konut|müstakil|residence/i

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** Homelengo "Home 01" sayfası, CRM verisiyle. */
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
    ;[data, { propertyTypes }] = await Promise.all([getHomePageData(24), getListingFilterOptions()])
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
  const heroSource = data.latest.find((p) => p.mainimage && HOUSING.test(p.propertyType)) ?? data.latest.find((p) => p.mainimage)
  const heroImage = toCrmAbsoluteMediaUrl(crmOrigin, heroSource?.mainimage)
  const recommended = data.latest.slice(0, 9)
  const recommendedTypes = [...new Set(recommended.map((p) => p.propertyType).filter(Boolean))]
  const featured = data.latest.filter((p) => HOUSING.test(p.propertyType)).slice(0, 6)
  const locations = data.districts.map((d) => ({ name: d.name, count: d.count, image: toCrmAbsoluteMediaUrl(crmOrigin, d.image) }))

  return (
    <>
      {/* Hero (flat-slider home-1) */}
      <section className="flat-slider home-1 nw-hl-hero" style={heroImage ? { backgroundImage: `url("${heroImage}")` } : undefined}>
        <div className="container relative">
          <div className="row">
            <div className="col-lg-12">
              <div className="slider-content">
                <div className="heading text-center">
                  <h1 className="title-large text-white animationtext slide">
                    Konya&apos;da <WordEffect1 strings={['Hayalinizdeki Ev', 'Yatırımlık Arsa', 'Kiralık Daire']} />
                  </h1>
                  <p className="subtitle text-white body-2">
                    {data.total} güncel ilan ile satılık ve kiralık daire, arsa, villa ve işyeri. Size uygun olanı birlikte bulalım.
                  </p>
                </div>
                <HlHeroSearch propertyTypes={propertyTypes} districts={data.districts.map((d) => d.name)} />
              </div>
            </div>
          </div>
        </div>
        <div className="overlay" />
      </section>

      {/* Recommended For You */}
      <RecommendedTabs
        types={recommendedTypes}
        items={recommended.map((p) => ({ id: p.id, type: p.propertyType, node: <HlPropertyCard property={p} crmOrigin={crmOrigin} /> }))}
      />

      {/* Our Location For You */}
      {locations.length ? <LocationsSwiper locations={locations} /> : null}

      {/* What We Do? */}
      <section className="flat-section">
        <div className="container">
          <div className="box-title text-center">
            <div className="text-subtitle text-primary">Hizmetlerimiz</div>
            <h3 className="mt-4 title">Size Nasıl Yardımcı Oluyoruz?</h3>
          </div>
          <div className="tf-grid-layout md-col-3">
            {SERVICES.map((s) => (
              <div key={s.title} className="box-service">
                <div className="image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={s.title} src={s.image} width={204} height={182} loading="lazy" className="nw-hl-service-img" />
                </div>
                <div className="content">
                  <h5 className="title">{s.title}</h5>
                  <p className="description">{s.text}</p>
                  <Link href={s.href} className="tf-btn btn-line">
                    {s.cta} <span className="icon icon-arrow-right2" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="mx-5 bg-primary-new radius-30 nw-hl-benefit">
        <div className="flat-img-with-text">
          <div className="content-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={siteImages.officeStorefront} alt="New World Emlak ofisi" loading="lazy" />
          </div>
          <div className="content-right">
            <div className="box-title">
              <div className="text-subtitle text-primary">Neden Biz?</div>
              <h3 className="title mt-4">Neden New World Emlak</h3>
              <p className="desc text-variant-1">
                Ev almak, satmak ya da kiralamak hayatınızın en önemli kararlarından biri. Bu süreci deneyimli bir ekiple, şeffaf ve güvenli şekilde
                yürütüyoruz.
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

      {/* Best Property Value */}
      {featured.length ? (
        <section className="flat-section">
          <div className="container">
            <div className="box-title">
              <div className="text-center">
                <div className="text-subtitle text-primary">Öne Çıkanlar</div>
                <h3 className="title mt-4">Öne Çıkan Konut İlanları</h3>
              </div>
            </div>
            <div className="tf-layout-mobile-md xl-col-3 md-col-2">
              {featured.map((p) => (
                <div key={p.id}>
                  <HlPropertyCard property={p} crmOrigin={crmOrigin} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* İletişim çağrısı */}
      <section className="flat-section pt-0 nw-hl-cta">
        <div className="container">
          <div className="nw-hl-cta-box">
            <div>
              <h3 className="text-white mb-2">Aradığınız evi bulamadınız mı?</h3>
              <p className="text-white mb-0 opacity-75">Bütçenizi ve beklentinizi söyleyin, portföyümüzde ve bölgede size uygun ilanları biz bulalım.</p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <a href={`tel:${contactPhoneTel}`} className="tf-btn primary">
                <span className="icon icon-phone2 me-1" /> {contactPhoneDisplay}
              </a>
              <a href={whatsappHref('Merhaba, aradığım kriterlerde bir ev arıyorum.')} className="tf-btn btn-line nw-hl-cta-wa" target="_blank" rel="noopener noreferrer">
                WhatsApp&apos;tan yazın
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

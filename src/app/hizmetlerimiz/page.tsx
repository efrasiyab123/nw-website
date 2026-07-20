import Link from 'next/link'
import { Button } from 'react-bootstrap'
import MarketingHero from '@/components/marketing/MarketingHero'
import MarketingImageCard from '@/components/marketing/MarketingImageCard'
import { contactPhoneTel, siteName } from '@/lib/site'
import { siteImages } from '@/lib/siteImages'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Hizmetlerimiz',
  description: `${siteName} — satılık, kiralık, yatırım danışmanlığı ve gayrimenkul değerleme hizmetleri.`,
  path: '/hizmetlerimiz',
  image: siteImages.officeStorefront,
})

const services = [
  {
    title: 'Satılık gayrimenkul',
    text: 'Konut, ticari ve arsa satışlarında ilan hazırlığı, hedef kitleye uygun pazarlama ve alıcı–satıcı eşleştirmesi.',
    image: siteImages.serviceSale,
    href: '/?kind=sale',
    ctaLabel: 'Satılık ilanlar',
  },
  {
    title: 'Kiralık gayrimenkul',
    text: 'Kiralık portföy yönetimi, kiracı adayı değerlendirmesi ve kira sözleşmesi süreçlerinde uçtan uca destek.',
    image: siteImages.serviceRent,
    href: '/?kind=rent',
    ctaLabel: 'Kiralık ilanlar',
  },
  {
    title: 'Yatırım danışmanlığı',
    text: 'Bölgesel analiz, getiri senaryoları ve portföy çeşitlendirme önerileri ile bilinçli yatırım kararları.',
    image: siteImages.serviceInvestment,
    href: '/yapay-zeka/kira-yatirimi',
    ctaLabel: 'Kira analizi aracı',
  },
  {
    title: 'Değerleme & ekspertiz',
    text: 'Piyasa karşılaştırması, talep verileri ve saha bilgisiyle gerçekçi fiyatlandırma desteği.',
    image: siteImages.serviceValuation,
    href: '/iletisim',
    ctaLabel: 'Bilgi alın',
  },
]

export default function HizmetlerimizPage() {
  return (
    <div className="nw-marketing-page">
      <MarketingHero
        kicker="Hizmetler"
        title="İhtiyacınıza uygun gayrimenkul çözümleri"
        lead="Satıştan kiralamaya, yatırım analizinden değerlemeye kadar tüm süreçlerde yanınızdayız. Her hizmet, Konya piyasasına özel deneyimimizle sunulur."
        imageSrc={siteImages.officeStorefront}
        imageAlt={`${siteName} ofis — hizmetlerimiz`}
        priority
      >
        <Button href={`tel:${contactPhoneTel}`} variant="light" className="rounded-pill fw-semibold px-4">
          Ücretsiz ön görüşme
        </Button>
      </MarketingHero>

      <div className="container nw-container px-3 px-sm-4 pb-4 pb-md-5">
        <div className="row g-3 g-md-4 mb-4 mb-md-5">
          {services.map((service) => (
            <div key={service.title} className="col-md-6">
              <MarketingImageCard
                imageSrc={service.image}
                imageAlt={service.title}
                title={service.title}
                href={service.href}
                ctaLabel={service.ctaLabel}
              >
                <p className="mb-0">{service.text}</p>
              </MarketingImageCard>
            </div>
          ))}
        </div>

        <div className="nw-marketing-banner">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <h2 className="h4 fw-bold mb-2">Özel talepler & kurumsal çözümler</h2>
              <p className="text-secondary mb-0" style={{ lineHeight: 1.75 }}>
                Proje satışı, toplu portföy, sanayi ve ticari alan kiralama gibi özel ihtiyaçlarınız için
                ofisimizde veya telefonda detaylı görüşme planlayabilirsiniz.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <Link href="/iletisim" className="btn btn-primary rounded-pill px-4">
                İletişime geçin
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { Button } from 'react-bootstrap'
import MarketingHero from '@/components/marketing/MarketingHero'
import MarketingImageCard from '@/components/marketing/MarketingImageCard'
import MarketingSplitSection from '@/components/marketing/MarketingSplitSection'
import { contactPhoneDisplay, contactPhoneTel, siteName } from '@/lib/site'
import { siteImages } from '@/lib/siteImages'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Hakkımızda',
  description: `${siteName} — Konya merkezli gayrimenkul danışmanlığı, güvenilir portföy ve yerel uzmanlık.`,
  path: '/hakkimizda',
  image: siteImages.officeStorefront,
})

const highlights = [
  { value: '10+', label: 'Aktif ilan' },
  { value: 'Konya', label: 'Yerel uzmanlık' },
  { value: '7/24', label: 'İletişim talebi' },
]

export default function HakkimizdaPage() {
  return (
    <div className="nw-marketing-page">
      <MarketingHero
        kicker="Kurumsal"
        title="Konya’da güvenilir gayrimenkul ortağınız"
        lead={`${siteName}, satılık ve kiralık portföyde şeffaf süreç, yerel piyasa bilgisi ve bire bir danışmanlık sunar. Ofisimizde yüz yüze görüşerek ihtiyacınıza en uygun seçenekleri birlikte değerlendiriyoruz.`}
        imageSrc={siteImages.officeStorefront}
        imageAlt={`${siteName} ofis cephesi — Karatay, Konya`}
        priority
      >
        <div className="d-flex flex-wrap gap-2">
          <Button href={`tel:${contactPhoneTel}`} variant="light" className="rounded-pill fw-semibold px-4">
            {contactPhoneDisplay}
          </Button>
          <Link href="/iletisim" className="btn btn-outline-light rounded-pill px-4">
            Ofisi ziyaret edin
          </Link>
        </div>
      </MarketingHero>

      <div className="container nw-container px-3 px-sm-4 pb-4 pb-md-5">
        <div className="nw-marketing-stats row g-3 mb-4 mb-md-5">
          {highlights.map((item) => (
            <div key={item.label} className="col-md-4">
              <div className="nw-marketing-stat text-center h-100">
                <p className="nw-marketing-stat-value mb-1">{item.value}</p>
                <p className="small text-secondary mb-0">{item.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="nw-marketing-panel mb-4 mb-md-5">
          <MarketingSplitSection
            title="Biz kimiz?"
            imageSrc={siteImages.officeStorefront}
            imageAlt={`${siteName} mağaza önü`}
          >
            <p>
              Karatay’daki ofisimizden konut, ticari gayrimenkul ve arsa alanında hizmet veriyoruz. Her ilanı
              titizlikle hazırlıyor, alıcı ve kiracı adaylarına doğru eşleştirmeyi hedefliyoruz.
            </p>
            <p className="mb-0">
              Amacımız yalnızca ilan listelemek değil; sürecin başından sonuna kadar yanınızda olmak — keşif,
              görüşme, sözleşme ve teslim aşamalarında net bilgi sunmak.
            </p>
          </MarketingSplitSection>
        </div>

        <div className="nw-marketing-panel mb-4 mb-md-5">
          <MarketingSplitSection
            title="Misyonumuz"
            imageSrc={siteImages.aboutTeam}
            imageAlt="Profesyonel danışmanlık"
            imageLeft
          >
            <p>
              Müşterilerimize güncel piyasa verileri, şeffaf iletişim ve kişiye özel danışmanlık ile en doğru
              kararı vermelerinde yardımcı olmak.
            </p>
            <p className="mb-0">
              Teknoloji destekli araçlarımız ve saha deneyimimizi bir araya getirerek hem yatırımcıya hem
              ev arayanlara hızlı ve güvenilir çözümler üretiyoruz.
            </p>
          </MarketingSplitSection>
        </div>

        <div className="row g-3 g-md-4">
          {[
            {
              title: 'Yerel uzmanlık',
              text: 'Konya ve çevresindeki mahalle dinamiklerini, ulaşım ve gelişim projelerini yakından takip ediyoruz.',
              image: siteImages.serviceInvestment,
            },
            {
              title: 'Şeffaf süreç',
              text: 'Fiyat ve detay bilgisi için doğrudan iletişim; sürpriz maliyet veya belirsizlik olmadan ilerleyen süreç.',
              image: siteImages.serviceValuation,
            },
            {
              title: 'Güncel portföy',
              text: 'Satılık ve kiralık ilanlarımız düzenli güncellenir; web sitemiz CRM ile anlık senkronize çalışır.',
              image: siteImages.serviceRent,
            },
          ].map((item) => (
            <div key={item.title} className="col-md-4">
              <MarketingImageCard imageSrc={item.image} imageAlt={item.title} title={item.title}>
                <p className="mb-0">{item.text}</p>
              </MarketingImageCard>
            </div>
          ))}
        </div>

        <div className="nw-marketing-cta mt-4 mt-md-5 text-center">
          <h2 className="h4 fw-bold mb-2">Birlikte doğru mülkü bulalım</h2>
          <p className="text-secondary mb-3">Portföyümüze göz atın veya doğrudan danışmanımızı arayın.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link href="/" className="btn btn-primary rounded-pill px-4">
              İlanları incele
            </Link>
            <Link href="/iletisim" className="btn btn-outline-primary rounded-pill px-4">
              İletişime geç
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { contactEmail, contactPhoneDisplay, contactPhoneTel, officeHours, officeLocation, siteName } from '@/lib/site'

const listingLinks = [
  { href: '/ilan', label: 'Tüm ilanlar' },
  { href: '/ilan?kind=sale', label: 'Satılık ilanlar' },
  { href: '/ilan?kind=rent', label: 'Kiralık ilanlar' },
  { href: '/ilan?propertyType=Daire', label: 'Daireler' },
  { href: '/ilan?propertyType=Arsa', label: 'Arsalar' },
]

const companyLinks = [
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/hizmetlerimiz', label: 'Hizmetlerimiz' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/yapay-zeka', label: 'Hesaplama araçları' },
  { href: '/kvkk', label: 'KVKK aydınlatma metni' },
]

/** Homelengo alt bilgi: logo, iletişim, bağlantılar, çalışma saatleri. */
export default function HlFooter() {
  return (
    <footer className="footer">
      <div className="top-footer">
        <div className="container">
          <div className="content-footer-top">
            <div className="footer-logo">
              <Link href="/" aria-label={siteName}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={siteName} src="/images/logo.png" width={130} height={56} className="nw-hl-logo" />
              </Link>
            </div>
            <div className="wd-social">
              <span className="text-white">Konya&apos;da güvenilir gayrimenkul danışmanlığı</span>
            </div>
          </div>
        </div>
      </div>
      <div className="inner-footer">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-6">
              <div className="footer-cl-1">
                <p className="text-variant-2">
                  Satılık ve kiralık konut, arsa ve işyeri ilanları. Gösterimden tapuya kadar her adımda yanınızdayız.
                </p>
                <ul className="mt-12">
                  <li className="mt-12 d-flex align-items-center gap-8">
                    <i className="icon icon-mapPinLine fs-20 text-variant-2" />
                    <span className="text-white">
                      {officeLocation.addressLine1}, {officeLocation.addressLine2}
                    </span>
                  </li>
                  <li className="mt-12 d-flex align-items-center gap-8">
                    <i className="icon icon-phone2 fs-20 text-variant-2" />
                    <a href={`tel:${contactPhoneTel}`} className="text-white caption-1">
                      {contactPhoneDisplay}
                    </a>
                  </li>
                  <li className="mt-12 d-flex align-items-center gap-8">
                    <i className="icon icon-mail fs-20 text-variant-2" />
                    <a href={`mailto:${contactEmail}`} className="text-white">
                      {contactEmail}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            {[
              ['İlanlar', listingLinks],
              ['Kurumsal', companyLinks],
            ].map(([title, links]) => (
              <div className="col-lg-2 col-md-6" key={title as string}>
                <div className="footer-cl-2 footer-col-block">
                  <div className="fw-7 text-white footer-heading-mobile">{title as string}</div>
                  <div className="tf-collapse-content">
                    <ul className="mt-10 navigation-menu-footer">
                      {(links as typeof listingLinks).map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="caption-1 text-variant-2">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
            <div className="col-lg-4 col-md-6">
              <div className="footer-cl-4 footer-col-block">
                <div className="fw-7 text-white footer-heading-mobile">Çalışma saatleri</div>
                <div className="tf-collapse-content">
                  <ul className="mt-12">
                    {officeHours.map((h) => (
                      <li key={h.label} className="mt-12 d-flex justify-content-between text-variant-2">
                        <span>{h.label}</span>
                        <span className="text-white">{h.value}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bottom-footer">
        <div className="container">
          <div className="content-footer-bottom">
            <div className="copyright">
              ©{new Date().getFullYear()} {siteName}. Tüm hakları saklıdır.
            </div>
            <ul className="menu-bottom">
              <li>
                <Link href="/kvkk">KVKK</Link>
              </li>
              <li>
                <Link href="/iletisim">İletişim</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}

import Link from 'next/link'
import SiteLogo from '@/components/SiteLogo'
import { contactEmail, contactPhoneDisplay, contactPhoneTel, siteName } from '@/lib/site'
import { footerNavItems } from '@/lib/siteNav'

export default function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="nw-site-footer mt-auto">
      <div className="container nw-container px-3 px-sm-4 py-4 py-md-5">
        <div className="row g-4 align-items-start">
          <div className="col-lg-4">
            <Link href="/" className="d-inline-block mb-3" aria-label="Ana sayfa">
              <SiteLogo variant="footer" />
            </Link>
            <p className="small text-secondary mb-0" style={{ maxWidth: '28rem', lineHeight: 1.7 }}>
              Satılık ve kiralık gayrimenkul portföyü. Fiyat bilgisi için bizi arayın — size en güncel teklifi
              paylaşalım.
            </p>
          </div>
          <div className="col-6 col-lg-4">
            <p className="small text-uppercase fw-semibold text-secondary mb-2">Kurumsal</p>
            <div className="d-flex flex-column gap-2 small">
              {footerNavItems.map((item) => (
                <Link key={item.href} href={item.href} className="text-decoration-none nw-footer-link">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="col-6 col-lg-4">
            <p className="small text-uppercase fw-semibold text-secondary mb-2">İletişim</p>
            <a
              href={`tel:${contactPhoneTel}`}
              className="d-inline-flex align-items-center gap-2 fw-semibold text-decoration-none nw-footer-phone"
            >
              <span className="nw-icon-phone" aria-hidden />
              {contactPhoneDisplay}
            </a>
            <p className="small mb-0 mt-2">
              <a href={`mailto:${contactEmail}`} className="text-decoration-none nw-footer-link">
                {contactEmail}
              </a>
            </p>
            <p className="small text-secondary mt-2 mb-0">
              <Link href="/iletisim" className="nw-footer-link">
                İletişim sayfası →
              </Link>
            </p>
          </div>
        </div>
        <div className="border-top border-light-subtle mt-4 pt-3 d-flex flex-wrap gap-2 justify-content-between small text-secondary">
          <span>
            © {year} {siteName}. Tüm hakları saklıdır.
          </span>
          <span>
            <Link href="/hakkimizda" className="text-decoration-none nw-footer-link me-3">
              Hakkımızda
            </Link>
            <Link href="/iletisim" className="text-decoration-none nw-footer-link">
              İletişim
            </Link>
            <Link href="/kvkk" className="text-decoration-none nw-footer-link ms-3">
              KVKK
            </Link>
          </span>
        </div>
      </div>
    </footer>
  )
}

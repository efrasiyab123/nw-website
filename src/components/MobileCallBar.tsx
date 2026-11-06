'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { contactPhoneDisplay, contactPhoneTel } from '@/lib/site'

export default function MobileCallBar() {
  const pathname = usePathname()
  const whatsappHref = `https://wa.me/${contactPhoneTel.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Merhaba, gayrimenkul hakkında bilgi almak istiyorum.',
  )}`

  return (
    <div className="nw-mobile-callbar d-lg-none" role="region" aria-label="Hızlı iletişim">
      <div className="nw-mobile-callbar-inner">
        <a href={`tel:${contactPhoneTel}`} className="nw-mobile-callbar-btn nw-mobile-callbar-btn--primary">
          <span className="nw-icon-phone nw-icon-phone--light" aria-hidden />
          <span>Ara</span>
        </a>
        <a
          href={whatsappHref}
          className="nw-mobile-callbar-btn nw-mobile-callbar-btn--secondary"
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        {pathname !== '/ilan' ? (
          <Link href="/ilan" className="nw-mobile-callbar-btn nw-mobile-callbar-btn--ghost">
            İlanlar
          </Link>
        ) : (
          <Link href="/iletisim" className="nw-mobile-callbar-btn nw-mobile-callbar-btn--ghost">
            İletişim
          </Link>
        )}
      </div>
    </div>
  )
}

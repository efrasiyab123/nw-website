import { contactPhoneDisplay, contactPhoneTel, siteName } from '@/lib/site'

type Props = {
  className?: string
  /** Kartlarda kısa; detayda numara da gösterilir */
  showPhone?: boolean
  variant?: 'text' | 'button'
}

export default function AskPriceCallLink({
  className = '',
  showPhone = false,
  variant = 'text',
}: Props) {
  const isButton = variant === 'button'

  return (
    <a
      href={`tel:${contactPhoneTel}`}
      className={`text-decoration-none nw-ask-price ${isButton ? 'nw-ask-price--button' : 'd-inline-flex flex-column'} ${className}`.trim()}
      aria-label={`Fiyat sorunuz, ${contactPhoneDisplay} numarasını ara`}
    >
      {isButton ? <span className="nw-icon-phone" aria-hidden /> : null}
      <span className={isButton ? 'fw-semibold' : 'fw-bold text-primary'}>Fiyat sorunuz</span>
      {showPhone ? <span className="small text-secondary fw-normal mt-1">{contactPhoneDisplay}</span> : null}
    </a>
  )
}

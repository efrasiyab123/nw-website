import Image from 'next/image'
import { siteName } from '@/lib/site'
import { siteImages } from '@/lib/siteImages'

type Props = {
  variant?: 'header' | 'footer'
  className?: string
  priority?: boolean
}

export default function SiteLogo({ variant = 'header', className = '', priority = false }: Props) {
  return (
    <Image
      src={siteImages.logo}
      alt={siteName}
      width={220}
      height={96}
      className={`nw-site-logo nw-site-logo--${variant} ${className}`.trim()}
      priority={priority}
    />
  )
}

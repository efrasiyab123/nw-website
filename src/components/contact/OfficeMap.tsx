'use client'

import dynamic from 'next/dynamic'

const OfficeLeafletMap = dynamic(() => import('./OfficeLeafletMap'), { ssr: false })

type Props = {
  className?: string
}

/** Google API anahtarı yoksa OpenStreetMap; varsa Google gömülü harita */
export default function OfficeMap({ className = '' }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()

  if (apiKey) {
    const q = encodeURIComponent('New World Emlak Karatay Konya Taberdar Sokak')
    return (
      <div className={`nw-office-map ${className}`.trim()}>
        <iframe
          title="New World Emlak ofis konumu"
          className="nw-office-map-iframe"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=place_id:ChIJAZ9f8heF0BQRmFsFV7cKgBo&zoom=16&language=tr`}
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <div className={`nw-office-map ${className}`.trim()}>
      <OfficeLeafletMap />
      <p className="small text-secondary mt-2 mb-0">
        Google Haritalar için <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> tanımlayabilirsiniz.
      </p>
    </div>
  )
}

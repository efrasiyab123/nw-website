'use client'

import dynamic from 'next/dynamic'

const ListingMap = dynamic(() => import('./ListingMap'), { ssr: false })

type Props = {
  lat: number
  lng: number
  title?: string
}

export default function ListingMapSection({ lat, lng, title }: Props) {
  return <ListingMap lat={lat} lng={lng} title={title} />
}

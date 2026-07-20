'use client'

import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { officeLocation } from '@/lib/site'

const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

export default function OfficeLeafletMap() {
  const { lat, lng, title, addressLine1, addressLine2 } = officeLocation

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={16}
      className="nw-office-map-leaflet"
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]} icon={defaultIcon}>
        <Popup>
          <strong>{title}</strong>
          <br />
          {addressLine1}
          <br />
          {addressLine2}
        </Popup>
      </Marker>
    </MapContainer>
  )
}

export const siteName = 'New World Emlak'

export const contactEmail =
  typeof process.env.NEXT_PUBLIC_CONTACT_EMAIL === 'string' && process.env.NEXT_PUBLIC_CONTACT_EMAIL.trim()
    ? process.env.NEXT_PUBLIC_CONTACT_EMAIL.trim()
    : 'info@newworldemlak.com.tr'

export const contactAgentName =
  typeof process.env.NEXT_PUBLIC_CONTACT_NAME === 'string' && process.env.NEXT_PUBLIC_CONTACT_NAME.trim()
    ? process.env.NEXT_PUBLIC_CONTACT_NAME.trim()
    : 'Halil Aytemir'

/** Görüntü metni */
export const contactPhoneDisplay =
  typeof process.env.NEXT_PUBLIC_CONTACT_PHONE_DISPLAY === 'string' &&
  process.env.NEXT_PUBLIC_CONTACT_PHONE_DISPLAY.trim()
    ? process.env.NEXT_PUBLIC_CONTACT_PHONE_DISPLAY.trim()
    : '+90 501 240 90 40'

/** tel: / WhatsApp için sadece rakam ve + */
export const contactPhoneTel =
  typeof process.env.NEXT_PUBLIC_CONTACT_PHONE_TEL === 'string' && process.env.NEXT_PUBLIC_CONTACT_PHONE_TEL.trim()
    ? process.env.NEXT_PUBLIC_CONTACT_PHONE_TEL.trim()
    : '+905012409040'

/** Google Maps / ofis konumu */
export const officeLocation = {
  title: 'New World Emlak',
  addressLine1: 'Sarıyakup, Taberdar Sk. No:3/2 Hektar Plaza C blok',
  addressLine2: 'Karatay, Konya, Türkiye',
  lat: 37.863308,
  lng: 32.5026478,
  placeId: 'ChIJAZ9f8heF0BQRmFsFV7cKgBo',
} as const

export const officeHours = [
  { label: 'Pazartesi – Cuma', value: '09:00 – 18:00' },
  { label: 'Cumartesi', value: '10:00 – 15:00' },
  { label: 'Pazar', value: 'Kapalı' },
] as const

export const googleMapsApiKey =
  typeof process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY === 'string' &&
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.trim()
    ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.trim()
    : ''

/** WhatsApp sohbet bağlantısı (hazır mesajla). */
export function whatsappHref(message: string): string {
  return `https://wa.me/${contactPhoneTel.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

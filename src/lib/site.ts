export const siteName = 'New World Emlak'

export const contactEmail =
  typeof process.env.NEXT_PUBLIC_CONTACT_EMAIL === 'string' && process.env.NEXT_PUBLIC_CONTACT_EMAIL.trim()
    ? process.env.NEXT_PUBLIC_CONTACT_EMAIL.trim()
    : 'techzaastudio@gmail.com'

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

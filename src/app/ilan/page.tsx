import { permanentRedirect } from 'next/navigation'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function serializeSearchParams(sp: Record<string, string | string[] | undefined>): string {
  const p = new URLSearchParams()
  for (const [key, raw] of Object.entries(sp)) {
    if (raw === undefined) continue
    const vals = Array.isArray(raw) ? raw : [raw]
    for (const val of vals) {
      if (val != null && val !== '') p.append(key, val)
    }
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** Eski /ilan adresleri ana sayfaya (/) taşınır. */
export default async function IlanIndexRedirect({ searchParams }: Props) {
  const sp = await searchParams
  permanentRedirect(`/${serializeSearchParams(sp)}`)
}

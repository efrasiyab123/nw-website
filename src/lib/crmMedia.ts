import { resolveMediaUrl } from '@/lib/mediaRef'

/** CRM kökünde barındırılan medya için tam URL (nw-website ayrı host’ta çalışır). */
export function toCrmAbsoluteMediaUrl(crmOrigin: string, ref: string | null | undefined): string | null {
  const resolved = resolveMediaUrl(ref)
  if (!resolved) return null
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) return resolved
  const base = crmOrigin.replace(/\/$/, '')
  return `${base}${resolved.startsWith('/') ? resolved : `/${resolved}`}`
}

export function resolveGalleryAbsoluteUrls(
  crmOrigin: string,
  refs: Array<string | null | undefined>,
): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const ref of refs) {
    const abs = toCrmAbsoluteMediaUrl(crmOrigin, ref)
    if (!abs || seen.has(abs)) continue
    seen.add(abs)
    out.push(abs)
  }
  return out
}

function rawCrmOriginEnv(): string | undefined {
  // Köşeli parantez: bazı Next sürümlerinde istemci paketine gömülü sabitlemeyi azaltır; sunucuda runtime .env okunur.
  const a = process.env['CRM_PUBLIC_ORIGIN']
  const b = process.env['NEXT_PUBLIC_CRM_PUBLIC_ORIGIN']
  return (a ?? b)?.trim() || undefined
}

export function getCrmPublicOriginOrNull(): string | null {
  const raw = rawCrmOriginEnv()
  if (!raw) return null
  return raw.replace(/\/$/, '')
}

/** Sunucu tarafında kök adres zorunluysa kullanın; yoksa anlamlı hata fırlatır. */
export function getCrmPublicOrigin(): string {
  const o = getCrmPublicOriginOrNull()
  if (!o) throw new Error('CRM_PUBLIC_ORIGIN is not set')
  return o
}

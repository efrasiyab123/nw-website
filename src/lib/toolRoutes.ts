import { aiTools } from '@/lib/aiTools'

/** Araç sayfası yolları — aiTools href ile senkron tutun. */
export const toolRouteById: Record<string, string> = {
  'apartment-count': '/yapay-zeka/kac-daire-cikar',
  'rent-amortization': '/yapay-zeka/kira-yatirimi',
}

export const toolNavItems = aiTools
  .filter((t) => t.cta === 'tool')
  .map((t) => ({
    id: t.id,
    title: t.title,
    href: t.status === 'available' && t.href !== '#' ? t.href : toolRouteById[t.id] ?? null,
    available: t.status === 'available' || Boolean(toolRouteById[t.id]),
  }))

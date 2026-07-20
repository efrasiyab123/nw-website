import ApartmentCountCalculator from '@/components/tools/ApartmentCountCalculator'
import ToolPageShell from '@/components/tools/ToolPageShell'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Kaç Daire Çıkar?',
  description:
    'Arsa fizibilite analizi — KAKS, ortak alan payı ve daire adedi hesabı. New World Emlak yapay zeka aracı.',
  path: '/yapay-zeka/kac-daire-cikar',
})

const PAGE_COPY = {
  title: 'Kaç Daire Çıkar? – Arsa fizibilite analizi',
  description:
    'Arsa parsel büyüklüğü, emsal (KAKS), ortak alan payı kaybı ve ortalama daire m² değerlerine göre yaklaşık daire üretim sayısını hesaplayın.',
}

export default function KacDaireCikarPage() {
  return (
    <div className="nw-page min-vh-100 py-3 py-md-5">
      <div className="container nw-container px-3 px-sm-4">
        <ToolPageShell title={PAGE_COPY.title} description={PAGE_COPY.description}>
          <ApartmentCountCalculator />
        </ToolPageShell>
      </div>
    </div>
  )
}

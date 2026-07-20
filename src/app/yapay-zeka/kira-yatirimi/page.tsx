import RentInvestmentCalculator from '@/components/tools/RentInvestmentCalculator'
import ToolPageShell from '@/components/tools/ToolPageShell'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Kira Yatırımı',
  description:
    'Kira çarpanı, amortisman süresi ve satın alma fiyatı analizi — New World Emlak yapay zeka aracı.',
  path: '/yapay-zeka/kira-yatirimi',
})

const PAGE_COPY = {
  title: 'Kira Yatırımı',
  description:
    'Satış fiyatı veya aylık kiradan geri dönüş süresini hesaplayın; brüt ve net kira çarpanı ile yatırım skalasını görün.',
}

export default function KiraYatirimiPage() {
  return (
    <div className="nw-page min-vh-100 py-3 py-md-5">
      <div className="container nw-container px-3 px-sm-4">
        <ToolPageShell title={PAGE_COPY.title} description={PAGE_COPY.description}>
          <RentInvestmentCalculator />
        </ToolPageShell>
      </div>
    </div>
  )
}

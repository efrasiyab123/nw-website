import AiToolsSection from '@/components/AiToolsSection'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Yapay zeka araçları',
  description: 'Gayrimenkul yatırım analizi, kira çarpanı ve fizibilite hesapları — New World Emlak dijital araçları.',
  path: '/yapay-zeka',
})

export default function YapayZekaPage() {
  return (
    <div className="nw-page min-vh-100 py-3 py-md-5">
      <div className="container nw-container px-3 px-sm-4">
        <AiToolsSection />
      </div>
    </div>
  )
}

import StaticPageShell, { StaticPageSection } from '@/components/StaticPageShell'
import { kvkkAydinlatmaMetni } from '@/lib/kvkk'
import { createPageMetadata } from '@/lib/seo'
import { siteName } from '@/lib/site'

export const metadata = createPageMetadata({
  title: 'KVKK Aydınlatma Metni',
  description: `${siteName} kişisel verilerin korunması ve aydınlatma metni.`,
  path: '/kvkk',
})

export default function KvkkPage() {
  return (
    <StaticPageShell
      title={kvkkAydinlatmaMetni.title}
      lead={`${siteName} olarak kişisel verilerinizi 6698 sayılı KVKK kapsamında işliyoruz. Son güncelleme: ${kvkkAydinlatmaMetni.updatedAt}.`}
    >
      {kvkkAydinlatmaMetni.sections.map((section) => (
        <StaticPageSection key={section.heading} title={section.heading}>
          <p className="text-secondary mb-0" style={{ lineHeight: 1.8 }}>
            {section.body}
          </p>
        </StaticPageSection>
      ))}
    </StaticPageShell>
  )
}

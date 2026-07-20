export type AiToolIcon =
  | 'trophy'
  | 'target'
  | 'search'
  | 'sun'
  | 'earthquake'
  | 'villa'
  | 'building'
  | 'coins'
  | 'construction'

export type AiToolStatus = 'planned' | 'available'

export type AiToolCta = 'game' | 'tool'

export type AiTool = {
  id: string
  title: string
  description: string
  icon: AiToolIcon
  href: string
  status: AiToolStatus
  cta: AiToolCta
  featured?: boolean
  tag?: string
  external?: boolean
}

export const aiToolCtaLabel: Record<AiToolCta, string> = {
  game: 'Oyunu başlat',
  tool: 'Aracı başlat',
}

export const aiToolsSection = {
  title: 'Yapay Zeka Araçları',
  subtitle: 'Bilinçli gayrimenkul kararları için analiz, oyun ve asistan modülleri',
} as const

/**
 * Planlanan modüller — başlık ve açıklamalar güncellenebilir.
 * Yayına alırken: href, status: 'available'
 */
export const aiTools: AiTool[] = [
  {
    id: 'prediction-league',
    title: 'Gayrimenkul Tahmin Ligi',
    description:
      'Gerçek fotoğraflar ve mülk nitelikleri ile gizli fiyatları tahmin etmeye çalışın; haftalık sıralamada üst basamaklara çıkın.',
    icon: 'trophy',
    href: '#',
    status: 'planned',
    cta: 'game',
    featured: true,
    tag: 'Yeni modül',
  },
  {
    id: 'neighborhood-quiz',
    title: 'Mahalleni Ne Kadar Tanıyorsun?',
    description:
      'İnteraktif oyun kartları ile mahalle bilginizi sınayın; mahalle karnesi ve lig sıralamasını keşfedin.',
    icon: 'target',
    href: '#',
    status: 'planned',
    cta: 'game',
    featured: true,
    tag: 'Yeni modül',
  },
  {
    id: 'listing-assistant',
    title: 'Ev Bulma Asistanı',
    description:
      'Portföy ilanlarına göre dilediğiniz bölgede hayalinizdeki evi bulmaya yardımcı olan yapay zeka asistanı.',
    icon: 'search',
    href: '#',
    status: 'planned',
    cta: 'tool',
  },
  {
    id: 'sun-analysis',
    title: 'Güneş Analizi',
    description: 'Arsanın güneşe doygunluğunu inceleyin; etrafındaki gölge boylarını takvim bazlı simüle edin.',
    icon: 'sun',
    href: '#',
    status: 'planned',
    cta: 'tool',
  },
  {
    id: 'earthquake-fault',
    title: 'Deprem & Fay Analizi',
    description:
      'Seçili konumunuza göre aktif fay hatlarına uzaklığı, sarsıntı verilerini ve risk skorunu analiz eder.',
    icon: 'earthquake',
    href: '#',
    status: 'planned',
    cta: 'tool',
  },
  {
    id: 'villa-cost',
    title: 'Villa Maliyeti',
    description:
      'Arsa payı, havuz ve bahçe kalitenize göre villanızın yaklaşık maliyetini ve konum değerlemesini analiz eder.',
    icon: 'villa',
    href: '#',
    status: 'planned',
    cta: 'tool',
  },
  {
    id: 'apartment-count',
    title: 'Kaç Daire Çıkar?',
    description:
      'Arsa imar alanı, emsal kaybı ve tercih ettiğiniz m² ölçülerine göre daire adedi fizibilitesini çıkarır.',
    icon: 'building',
    href: '/yapay-zeka/kac-daire-cikar',
    status: 'available',
    cta: 'tool',
  },
  {
    id: 'rent-amortization',
    title: 'Kira Yatırımı',
    description: 'Gayrimenkul amortisman analizi ile net kârlılık ve gerçekçi satın alma fiyatlarını raporlar.',
    icon: 'coins',
    href: '/yapay-zeka/kira-yatirimi',
    status: 'available',
    cta: 'tool',
  },
  {
    id: 'construction-area',
    title: 'İnşaat Alanı',
    description:
      'İmar kuralları, resmi TAKS ve KAKS verilerine göre taban oturumu ve maksimum kapalı imar alanını hesaplar.',
    icon: 'construction',
    href: '#',
    status: 'planned',
    cta: 'tool',
  },
]

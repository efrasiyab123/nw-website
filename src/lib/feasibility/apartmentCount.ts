export type ApartmentPreset = {
  id: string
  label: string
  netM2: number
}

export const apartmentPresets: ApartmentPreset[] = [
  { id: '1+0', label: '1+0', netM2: 45 },
  { id: '1+1', label: '1+1 (60 m²)', netM2: 60 },
  { id: '2+1', label: '2+1 (100 m²)', netM2: 100 },
  { id: '3+1', label: '3+1 (120 m²)', netM2: 120 },
  { id: '4+1', label: '4+1 (150 m²)', netM2: 150 },
]

export type FeasibilityInput = {
  landAreaM2: number
  kaks: number
  taks?: number
  avgUnitM2: number
  commonAreaPercent: number
}

export type DistributionRow = {
  label: string
  netM2: number
  count: number
  sharePercent: number
  usedAreaM2: number
}

export type FeasibilityResult = {
  totalConstructionM2: number
  netSalableM2: number
  apartmentCount: number
  taksFootprintM2: number | null
  distribution: DistributionRow[]
  distributionTotalCount: number
}

const karmaMix: { label: string; netM2: number; weight: number }[] = [
  { label: '1+1 Daire', netM2: 60, weight: 0.12 },
  { label: '2+1 Daire', netM2: 100, weight: 0.38 },
  { label: '3+1 Daire', netM2: 120, weight: 0.35 },
  { label: '4+1 Daire', netM2: 150, weight: 0.15 },
]

export function formatAreaM2(value: number): string {
  return `${value.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m²`
}

export function parsePositiveNumber(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (!normalized) return null
  const n = Number.parseFloat(normalized)
  if (!Number.isFinite(n) || n <= 0) return null
  return n
}

export function parseOptionalNonNegative(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (!normalized) return null
  const n = Number.parseFloat(normalized)
  if (!Number.isFinite(n) || n < 0) return null
  return n
}

export function computeKarmaDistribution(netSalableM2: number): DistributionRow[] {
  const rows = karmaMix.map((item) => {
    const budget = netSalableM2 * item.weight
    const count = Math.floor(budget / item.netM2)
    const usedAreaM2 = count * item.netM2
    return { label: item.label, netM2: item.netM2, count, usedAreaM2, sharePercent: 0 }
  })

  const totalCount = rows.reduce((s, r) => s + r.count, 0)
  const withShare = rows.map((r) => ({
    ...r,
    sharePercent: totalCount > 0 ? (r.count / totalCount) * 100 : 0,
  }))

  return withShare.filter((r) => r.count > 0)
}

export function computeFeasibility(input: FeasibilityInput): FeasibilityResult {
  const totalConstructionM2 = input.landAreaM2 * input.kaks
  const netSalableM2 = totalConstructionM2 * (1 - input.commonAreaPercent / 100)
  const apartmentCount = Math.floor(netSalableM2 / input.avgUnitM2)
  const taksFootprintM2 =
    input.taks != null && input.taks > 0 ? input.landAreaM2 * input.taks : null

  const distribution = computeKarmaDistribution(netSalableM2)
  const distributionTotalCount = distribution.reduce((s, r) => s + r.count, 0)

  return {
    totalConstructionM2,
    netSalableM2,
    apartmentCount,
    taksFootprintM2,
    distribution,
    distributionTotalCount,
  }
}

export type FeasibilityValidationError = {
  field: keyof FeasibilityInput | 'commonAreaPercent'
  message: string
}

export function validateFeasibilityInput(input: Partial<FeasibilityInput>): FeasibilityValidationError | null {
  if (!input.landAreaM2 || input.landAreaM2 <= 0) {
    return { field: 'landAreaM2', message: 'Arsa alanı 0’dan büyük olmalıdır.' }
  }
  if (!input.kaks || input.kaks <= 0) {
    return { field: 'kaks', message: 'KAKS (emsal) 0’dan büyük olmalıdır.' }
  }
  if (!input.avgUnitM2 || input.avgUnitM2 <= 0) {
    return { field: 'avgUnitM2', message: 'Ortalama daire büyüklüğü 0’dan büyük olmalıdır.' }
  }
  if (input.commonAreaPercent == null || input.commonAreaPercent < 0 || input.commonAreaPercent >= 100) {
    return { field: 'commonAreaPercent', message: 'Ortak alan payı %0–99 arasında olmalıdır.' }
  }
  if (input.taks != null && (input.taks <= 0 || input.taks > 1)) {
    return { field: 'taks', message: 'TAKS 0 ile 1 arasında olmalıdır.' }
  }
  return null
}

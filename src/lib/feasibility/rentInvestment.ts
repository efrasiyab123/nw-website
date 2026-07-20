export type RentCalcMode = 'rent-from-price' | 'price-from-rent' | 'payback-period'

export type InvestmentRating = 'good' | 'balanced' | 'expensive'

export type RentInvestmentInput = {
  mode: RentCalcMode
  targetYears: number
  salePrice: number
  monthlyRent: number
  monthlyAidat: number
  annualTaxPercent: number
  annualRenovation: number
  vacancyMonths: number
}

export type RentInvestmentResult = {
  mode: RentCalcMode
  primaryLabel: string
  primaryValue: number
  primaryFormatted: string
  salePrice: number
  monthlyRent: number
  grossMultiplierMonths: number
  grossMultiplierYears: number
  netMultiplierMonths: number
  netMultiplierYears: number
  netAnnualIncome: number
  rating: InvestmentRating
  ratingTitle: string
  ratingMessage: string
  scalePositionPercent: number
  scaleFastMonths: number
  scaleBalancedMonths: number
  scaleExpensiveMonths: number
  targetYears: number
}

export const cities = ['Konya', 'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Gaziantep']

export const propertyTypes = ['Konut (Daire)', 'Konut (Villa)', 'Ticari', 'Arsa']

export const pricePresets = [1_000_000, 5_000_000, 10_000_000, 15_000_000, 20_000_000, 25_000_000, 50_000_000]

export const rentPresets = [5_000, 10_000, 15_000, 20_000, 25_000, 50_000, 100_000, 119_048]

export const TARGET_YEAR_MIN = 8
export const TARGET_YEAR_MAX = 25

export function formatTry(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Görünüm: 20.000.000 (tr-TR binlik nokta) */
export function formatMoneyDots(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return ''
  if (amount === 0) return '0'
  return Math.round(amount).toLocaleString('tr-TR')
}

/** Yazarken yalnızca rakamları alıp noktalı formata çevirir */
export function formatMoneyInputRaw(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  const n = Number.parseInt(digits, 10)
  if (!Number.isFinite(n)) return ''
  return formatMoneyDots(n)
}

export function parseMoneyInput(raw: string): number | null {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return null
  const n = Number.parseInt(digits, 10)
  if (!Number.isFinite(n) || n <= 0) return null
  return n
}

export function parseNonNegative(raw: string): number {
  const normalized = raw.trim().replace(/\./g, '').replace(',', '.')
  if (!normalized) return 0
  const n = Number.parseFloat(normalized)
  if (!Number.isFinite(n) || n < 0) return 0
  return n
}

export function computeGrossAnnualRent(monthlyRent: number, vacancyMonths: number): number {
  const occupied = Math.max(0, Math.min(12, 12 - vacancyMonths))
  return monthlyRent * occupied
}

export function computeAnnualExpenses(
  salePrice: number,
  monthlyAidat: number,
  annualTaxPercent: number,
  annualRenovation: number,
): number {
  return monthlyAidat * 12 + salePrice * (annualTaxPercent / 100) + annualRenovation
}

export function computeNetAnnualIncome(input: RentInvestmentInput): number {
  const gross = computeGrossAnnualRent(input.monthlyRent, input.vacancyMonths)
  const expenses = computeAnnualExpenses(
    input.salePrice,
    input.monthlyAidat,
    input.annualTaxPercent,
    input.annualRenovation,
  )
  return gross - expenses
}

export function computeGrossMultiplierMonths(salePrice: number, monthlyRent: number): number {
  if (monthlyRent <= 0) return 0
  return salePrice / monthlyRent
}

function ratingFromMonths(months: number): Pick<RentInvestmentResult, 'rating' | 'ratingTitle' | 'ratingMessage' | 'scalePositionPercent'> {
  const fast = 144
  const balanced = 168
  const expensive = 216
  const maxScale = 280

  let rating: InvestmentRating
  let ratingTitle: string
  let ratingMessage: string

  if (months <= fast) {
    rating = 'good'
    ratingTitle = 'İyi / Hızlı geri dönüş'
    ratingMessage =
      'Brüt kira çarpanı kısa vadede geri dönüşe işaret ediyor. Net giderleri düşük tutmak getiriyi daha da iyileştirir.'
  } else if (months <= balanced) {
    rating = 'good'
    ratingTitle = 'İyi / Mantıklı yatırım'
    ratingMessage =
      'Kira çarpanı piyasa ortalamasına yakın; makul bir yatırım aralığında görünüyor. Net nakit akışını da kontrol edin.'
  } else if (months <= expensive) {
    rating = 'balanced'
    ratingTitle = 'Dengeli / Orta risk'
    ratingMessage =
      'Geri dönüş süresi uzuyor; kira artışı veya fiyat pazarlığı ile çarpanı iyileştirmek gerekebilir.'
  } else {
    rating = 'expensive'
    ratingTitle = 'Pahalı / Uzun amortisman'
    ratingMessage =
      'Brüt kira çarpanı yüksek; satın alma fiyatı veya kira beklentisi yeniden değerlendirilmeli.'
  }

  const scalePositionPercent = Math.min(100, Math.max(0, (months / maxScale) * 100))

  return { rating, ratingTitle, ratingMessage, scalePositionPercent }
}

export function computeRentInvestment(input: RentInvestmentInput): RentInvestmentResult | null {
  const { mode, targetYears, salePrice } = input
  let monthlyRent = input.monthlyRent
  let resolvedPrice = salePrice

  if (targetYears <= 0) return null

  if (mode === 'rent-from-price') {
    if (salePrice <= 0) return null
    monthlyRent = salePrice / (targetYears * 12)
    resolvedPrice = salePrice
  } else if (mode === 'price-from-rent') {
    if (monthlyRent <= 0) return null
    resolvedPrice = monthlyRent * 12 * targetYears
    monthlyRent = input.monthlyRent
  } else {
    if (salePrice <= 0 || monthlyRent <= 0) return null
    resolvedPrice = salePrice
    monthlyRent = input.monthlyRent
  }

  const working: RentInvestmentInput = { ...input, salePrice: resolvedPrice, monthlyRent }

  const grossMonths = computeGrossMultiplierMonths(resolvedPrice, monthlyRent)
  const grossYears = grossMonths / 12
  const netAnnual = computeNetAnnualIncome(working)
  const netMonths = netAnnual > 0 ? (resolvedPrice / netAnnual) * 12 : grossMonths
  const netYears = netMonths / 12

  const ratingBits = ratingFromMonths(grossMonths)

  let primaryLabel: string
  let primaryValue: number

  if (mode === 'rent-from-price') {
    primaryLabel = 'Önerilen aylık brüt kira'
    primaryValue = monthlyRent
  } else if (mode === 'price-from-rent') {
    primaryLabel = 'En mantıklı maksimum satın alma fiyatı'
    primaryValue = resolvedPrice
  } else {
    primaryLabel = 'Amortisman süresi'
    primaryValue = grossYears
  }

  const primaryFormatted =
    mode === 'payback-period'
      ? `${grossYears.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yıl`
      : formatTry(primaryValue)

  return {
    mode,
    primaryLabel,
    primaryValue,
    primaryFormatted,
    salePrice: resolvedPrice,
    monthlyRent,
    grossMultiplierMonths: grossMonths,
    grossMultiplierYears: grossYears,
    netMultiplierMonths: netMonths,
    netMultiplierYears: netYears,
    netAnnualIncome: netAnnual,
    targetYears,
    scaleFastMonths: 144,
    scaleBalancedMonths: 168,
    scaleExpensiveMonths: 216,
    ...ratingBits,
  }
}

export function recomputeWithRent(
  input: RentInvestmentInput,
  monthlyRent: number,
): RentInvestmentResult | null {
  return computeRentInvestment({ ...input, monthlyRent })
}

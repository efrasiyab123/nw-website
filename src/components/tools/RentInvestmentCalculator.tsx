'use client'

import { useMemo, useState } from 'react'
import { Button, Col, Collapse, Form, Row } from 'react-bootstrap'
import {
  cities,
  computeGrossAnnualRent,
  computeRentInvestment,
  formatMoneyDots,
  formatMoneyInputRaw,
  formatTry,
  parseMoneyInput,
  parseNonNegative,
  pricePresets,
  propertyTypes,
  rentPresets,
  TARGET_YEAR_MAX,
  TARGET_YEAR_MIN,
  type RentCalcMode,
  type RentInvestmentInput,
} from '@/lib/feasibility/rentInvestment'

const MODES: { id: RentCalcMode; label: string }[] = [
  { id: 'rent-from-price', label: 'Satış fiyatından kira belirle' },
  { id: 'price-from-rent', label: 'Kiradan satış fiyatı' },
  { id: 'payback-period', label: 'Amortisman süresi bul' },
]

const DEFAULTS = {
  mode: 'price-from-rent' as RentCalcMode,
  targetYears: 14,
  city: 'Konya',
  propertyType: 'Konut (Daire)',
  salePrice: '20.000.000',
  monthlyRent: '119.048',
  monthlyAidat: '0',
  annualTaxPercent: '0',
  annualRenovation: '0',
  vacancyMonths: '0',
}

export default function RentInvestmentCalculator() {
  const [mode, setMode] = useState<RentCalcMode>(DEFAULTS.mode)
  const [targetYears, setTargetYears] = useState(DEFAULTS.targetYears)
  const [city, setCity] = useState(DEFAULTS.city)
  const [propertyType, setPropertyType] = useState(DEFAULTS.propertyType)
  const [salePrice, setSalePrice] = useState(DEFAULTS.salePrice)
  const [monthlyRent, setMonthlyRent] = useState(DEFAULTS.monthlyRent)
  const [monthlyAidat, setMonthlyAidat] = useState(DEFAULTS.monthlyAidat)
  const [annualTaxPercent, setAnnualTaxPercent] = useState(DEFAULTS.annualTaxPercent)
  const [annualRenovation, setAnnualRenovation] = useState(DEFAULTS.annualRenovation)
  const [vacancyMonths, setVacancyMonths] = useState(DEFAULTS.vacancyMonths)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [simPercent, setSimPercent] = useState(100)

  const input = useMemo((): RentInvestmentInput | null => {
    const price = parseMoneyInput(salePrice)
    const rent = parseMoneyInput(monthlyRent)
    if (mode !== 'price-from-rent' && !price) return null
    if (mode !== 'rent-from-price' && !rent) return null
    if (mode === 'rent-from-price' && !price) return null

    return {
      mode,
      targetYears,
      salePrice: price ?? 0,
      monthlyRent: rent ?? 0,
      monthlyAidat: parseNonNegative(monthlyAidat),
      annualTaxPercent: parseNonNegative(annualTaxPercent),
      annualRenovation: parseNonNegative(annualRenovation),
      vacancyMonths: Math.min(11, Math.max(0, Math.round(parseNonNegative(vacancyMonths)))),
    }
  }, [
    mode,
    targetYears,
    salePrice,
    monthlyRent,
    monthlyAidat,
    annualTaxPercent,
    annualRenovation,
    vacancyMonths,
  ])

  const result = useMemo(() => (input ? computeRentInvestment(input) : null), [input])

  const simRentValue = result ? Math.round(result.monthlyRent * (simPercent / 100)) : 0

  const simPayback = useMemo(() => {
    if (!input || !result) return null
    return computeRentInvestment({
      ...input,
      mode: 'payback-period',
      salePrice: result.salePrice,
      monthlyRent: simRentValue,
    })
  }, [input, result, simRentValue])

  function handleClear() {
    setMode(DEFAULTS.mode)
    setTargetYears(DEFAULTS.targetYears)
    setCity(DEFAULTS.city)
    setPropertyType(DEFAULTS.propertyType)
    setSalePrice(DEFAULTS.salePrice)
    setMonthlyRent(DEFAULTS.monthlyRent)
    setMonthlyAidat(DEFAULTS.monthlyAidat)
    setAnnualTaxPercent(DEFAULTS.annualTaxPercent)
    setAnnualRenovation(DEFAULTS.annualRenovation)
    setVacancyMonths(DEFAULTS.vacancyMonths)
    setSimPercent(100)
  }

  return (
    <Row className="g-4">
      <Col lg={5}>
        <div className="nw-feasibility-form nw-filter-card bg-white shadow-sm p-3 p-md-4">
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="nw-rent-form-icon" aria-hidden />
            <h2 className="h6 fw-semibold nw-title mb-0">Yatırım detayları</h2>
          </div>
          <p className="small text-secondary mb-3">Mülke dair mevcut değerleri girin.</p>

          <div className="nw-rent-mode-tabs d-flex flex-column gap-2 mb-4">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`btn btn-sm text-start rounded-pill ${mode === m.id ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <Form.Group className="mb-4">
            <div className="d-flex justify-content-between align-items-baseline mb-2">
              <Form.Label className="small fw-medium mb-0">Geri dönüş hedefi</Form.Label>
              <span className="small fw-semibold text-primary">
                {targetYears} yıl ({targetYears * 12} ay)
              </span>
            </div>
            <Form.Range
              min={TARGET_YEAR_MIN}
              max={TARGET_YEAR_MAX}
              value={targetYears}
              onChange={(e) => setTargetYears(Number(e.target.value))}
              disabled={mode === 'payback-period'}
            />
            <div className="d-flex justify-content-between small text-muted mt-1">
              <span>Hızlı ({TARGET_YEAR_MIN} yıl)</span>
              <span>Ortalama</span>
              <span>Yavaş ({TARGET_YEAR_MAX} yıl)</span>
            </div>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-medium">Şehir / lokasyon</Form.Label>
            <Form.Select className="nw-input" value={city} onChange={(e) => setCity(e.target.value)}>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-medium">Mülk türü</Form.Label>
            <Form.Select
              className="nw-input"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              {propertyTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          {mode !== 'price-from-rent' ? (
            <Form.Group className="mb-2">
              <Form.Label className="small fw-medium">Satış fiyatı (TL)</Form.Label>
              <Form.Control
                type="text"
                inputMode="numeric"
                className="nw-input"
                value={salePrice}
                onChange={(e) => setSalePrice(formatMoneyInputRaw(e.target.value))}
                placeholder="20.000.000"
              />
              <div className="d-flex flex-wrap gap-2 mt-2">
                {pricePresets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill"
                    onClick={() => setSalePrice(formatMoneyDots(p))}
                  >
                    {(p / 1_000_000).toLocaleString('tr-TR')}M
                  </button>
                ))}
              </div>
            </Form.Group>
          ) : null}

          {mode !== 'rent-from-price' ? (
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Aylık brüt kira (TL)</Form.Label>
              <Form.Control
                type="text"
                inputMode="numeric"
                className="nw-input"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(formatMoneyInputRaw(e.target.value))}
                placeholder="119.048"
              />
              <div className="d-flex flex-wrap gap-2 mt-2">
                {rentPresets.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill"
                    onClick={() => setMonthlyRent(formatMoneyDots(r))}
                  >
                    {r.toLocaleString('tr-TR')}
                  </button>
                ))}
              </div>
            </Form.Group>
          ) : null}

          <button
            type="button"
            className="btn btn-link btn-sm text-decoration-none px-0 mb-2"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
          >
            {showAdvanced ? '▾' : '▸'} Net gider hesaplamaları (gelişmiş)
          </button>

          <Collapse in={showAdvanced}>
            <div className="mb-3">
              <Form.Group className="mb-2">
                <Form.Label className="small">Aylık aidat (TL)</Form.Label>
                <Form.Control
                  type="text"
                  className="nw-input"
                  value={monthlyAidat}
                  onChange={(e) => setMonthlyAidat(e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small">Yıllık vergi (%)</Form.Label>
                <Form.Control
                  type="text"
                  className="nw-input"
                  value={annualTaxPercent}
                  onChange={(e) => setAnnualTaxPercent(e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small">Yıllık tadilat (TL)</Form.Label>
                <Form.Control
                  type="text"
                  className="nw-input"
                  value={annualRenovation}
                  onChange={(e) => setAnnualRenovation(e.target.value)}
                />
              </Form.Group>
              <Form.Group>
                <Form.Label className="small">Boş kalma (ay / yıl)</Form.Label>
                <Form.Control
                  type="text"
                  className="nw-input"
                  value={vacancyMonths}
                  onChange={(e) => setVacancyMonths(e.target.value)}
                />
              </Form.Group>
            </div>
          </Collapse>

          <Button type="button" variant="outline-secondary" className="rounded-pill" onClick={handleClear}>
            Temizle
          </Button>
        </div>
      </Col>

      <Col lg={7}>
        {!result ? (
          <div className="nw-feasibility-panel bg-white shadow-sm p-4 nw-feasibility-empty text-center">
            <p className="text-secondary mb-0">Sonuçlar için geçerli fiyat ve kira değerleri girin.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            <div className={`nw-rent-status nw-rent-status--${result.rating}`}>
              <strong className="d-block mb-1">{result.ratingTitle}</strong>
              <p className="small mb-0">{result.ratingMessage}</p>
            </div>

            <div className="nw-rent-primary-card bg-white shadow-sm p-4">
              <p className="small text-uppercase fw-semibold text-secondary mb-2">{result.primaryLabel}</p>
              <p className="nw-rent-primary-value mb-2">{result.primaryFormatted}</p>
              {mode === 'price-from-rent' ? (
                <p className="small text-secondary mb-0">
                  {result.targetYears} yıllık brüt geri dönüş hedefine göre hesaplanmıştır (
                  {formatMoneyDots(result.monthlyRent)} TL × 12 × {result.targetYears}).
                </p>
              ) : null}
            </div>

            <Row className="g-3">
              <Col sm={6}>
                <div className="nw-feasibility-stat">
                  <span className="nw-feasibility-stat-label">Geri dönüş hedefi</span>
                  <strong className="nw-feasibility-stat-value">
                    {result.targetYears.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yıl
                  </strong>
                </div>
              </Col>
              <Col sm={6}>
                <div className="nw-feasibility-stat">
                  <span className="nw-feasibility-stat-label">Gayrimenkul fiyatı</span>
                  <strong className="nw-feasibility-stat-value">{formatTry(result.salePrice)}</strong>
                </div>
              </Col>
              <Col sm={6}>
                <div className="nw-feasibility-stat">
                  <span className="nw-feasibility-stat-label">Aylık brüt kira</span>
                  <strong className="nw-feasibility-stat-value">{formatTry(result.monthlyRent)}</strong>
                </div>
              </Col>
              <Col sm={6}>
                <div className="nw-feasibility-stat">
                  <span className="nw-feasibility-stat-label">Brüt kira çarpanı</span>
                  <strong className="nw-feasibility-stat-value">
                    {result.grossMultiplierMonths.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ay
                  </strong>
                  <span className="small text-secondary d-block">
                    ({result.grossMultiplierYears.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yıl)
                  </span>
                </div>
              </Col>
            </Row>

            <div className="nw-feasibility-panel bg-white shadow-sm p-3 p-md-4">
              <p className="small text-uppercase fw-semibold text-secondary mb-2">Simülatör: aylık kira değişimi</p>
              <p className="nw-rent-sim-value mb-1">{formatTry(simRentValue)}</p>
              {simPayback ? (
                <p className="small text-secondary mb-3">
                  Bu kira ile brüt amortisman:{' '}
                  <strong>
                    {simPayback.grossMultiplierYears.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yıl
                  </strong>{' '}
                  ({simPayback.grossMultiplierMonths.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ay)
                </p>
              ) : null}
              <Form.Range
                min={50}
                max={150}
                value={simPercent}
                onChange={(e) => setSimPercent(Number(e.target.value))}
              />
              <div className="d-flex justify-content-between small text-muted">
                <span>Min (%50)</span>
                <span>Max (%150)</span>
              </div>
            </div>

            <div className="nw-feasibility-panel bg-white shadow-sm p-3 p-md-4">
              <p className="small text-uppercase fw-semibold text-secondary mb-3">Analiz skalası</p>
              <div className="nw-rent-scale-track">
                <div className="nw-rent-scale-gradient" aria-hidden />
                <div
                  className="nw-rent-scale-thumb"
                  style={{ left: `${(simPayback ?? result).scalePositionPercent}%` }}
                  aria-hidden
                />
              </div>
              <div className="d-flex justify-content-between small text-muted mt-2">
                <span>Hızlı ({result.scaleFastMonths} ay)</span>
                <span>Mantıklı ({result.scaleBalancedMonths} ay)</span>
                <span>Pahalı ({result.scaleExpensiveMonths} ay)</span>
              </div>
            </div>

            <div className="nw-feasibility-panel bg-white shadow-sm p-3 p-md-4">
              <p className="small text-uppercase fw-semibold text-secondary mb-3">Net finansal akış detayları</p>
              <ul className="list-unstyled small mb-0">
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-secondary">Brüt yıllık kira geliri</span>
                  <span className="fw-medium">
                    {formatTry(computeGrossAnnualRent(result.monthlyRent, input?.vacancyMonths ?? 0))}
                  </span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-secondary">Yıllık giderler (aidat, vergi, tadilat)</span>
                  <span className="fw-medium">
                    {input
                      ? formatTry(
                          input.monthlyAidat * 12 +
                            result.salePrice * (input.annualTaxPercent / 100) +
                            input.annualRenovation,
                        )
                      : '—'}
                  </span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-secondary">Net yıllık gelir</span>
                  <span className="fw-medium">{formatTry(result.netAnnualIncome)}</span>
                </li>
                <li className="d-flex justify-content-between py-2">
                  <span className="text-secondary">Net kira çarpanı</span>
                  <span className="fw-medium">
                    {result.netMultiplierMonths.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ay (
                    {result.netMultiplierYears.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yıl)
                  </span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </Col>
    </Row>
  )
}

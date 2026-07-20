'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { Button, Col, Form, Row } from 'react-bootstrap'
import {
  apartmentPresets,
  computeFeasibility,
  formatAreaM2,
  parseOptionalNonNegative,
  parsePositiveNumber,
  validateFeasibilityInput,
  type FeasibilityResult,
} from '@/lib/feasibility/apartmentCount'

const DEFAULTS = {
  landArea: '1200',
  kaks: '1.5',
  taks: '0.3',
  avgUnit: '100',
  commonPercent: '20',
  presetId: '2+1',
}

export default function ApartmentCountCalculator() {
  const [landArea, setLandArea] = useState(DEFAULTS.landArea)
  const [kaks, setKaks] = useState(DEFAULTS.kaks)
  const [taks, setTaks] = useState(DEFAULTS.taks)
  const [avgUnit, setAvgUnit] = useState(DEFAULTS.avgUnit)
  const [commonPercent, setCommonPercent] = useState(DEFAULTS.commonPercent)
  const [presetId, setPresetId] = useState(DEFAULTS.presetId)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<FeasibilityResult | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const selectedPreset = apartmentPresets.find((p) => p.id === presetId)

  function selectPreset(id: string, netM2: number) {
    setPresetId(id)
    setAvgUnit(String(netM2))
  }

  function handleClear() {
    setLandArea(DEFAULTS.landArea)
    setKaks(DEFAULTS.kaks)
    setTaks(DEFAULTS.taks)
    setAvgUnit(DEFAULTS.avgUnit)
    setCommonPercent(DEFAULTS.commonPercent)
    setPresetId(DEFAULTS.presetId)
    setError(null)
    setResult(null)
    setSubmitted(false)
  }

  function handleCalculate(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)

    const landAreaM2 = parsePositiveNumber(landArea)
    const kaksVal = parsePositiveNumber(kaks)
    const taksRaw = taks.trim()
    const taksVal = taksRaw ? parsePositiveNumber(taksRaw) : undefined
    const avgUnitM2 = parsePositiveNumber(avgUnit)
    const commonRaw = parseOptionalNonNegative(commonPercent)
    const commonAreaPercent = commonRaw ?? NaN

    const validation = validateFeasibilityInput({
      landAreaM2: landAreaM2 ?? 0,
      kaks: kaksVal ?? 0,
      taks: taksVal ?? undefined,
      avgUnitM2: avgUnitM2 ?? 0,
      commonAreaPercent,
    })

    if (validation) {
      setError(validation.message)
      setResult(null)
      return
    }

    setError(null)
    setResult(
      computeFeasibility({
        landAreaM2: landAreaM2!,
        kaks: kaksVal!,
        taks: taksVal ?? undefined,
        avgUnitM2: avgUnitM2!,
        commonAreaPercent,
      }),
    )
  }

  const distributionMax = useMemo(() => {
    if (!result?.distribution.length) return 1
    return Math.max(...result.distribution.map((d) => d.count), 1)
  }, [result])

  return (
    <Row className="g-4">
      <Col lg={5}>
        <div className="nw-feasibility-form nw-filter-card bg-white shadow-sm p-3 p-md-4">
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="nw-feasibility-form-icon" aria-hidden />
            <h2 className="h6 fw-semibold nw-title mb-0">Konut fizibilite verileri</h2>
          </div>
          <p className="small text-secondary mb-4">Maksimum daire sayısını hesaplamak için formu doldurun.</p>

          <Form onSubmit={handleCalculate}>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Arsa alanı (m²) *</Form.Label>
              <Form.Control
                type="text"
                inputMode="decimal"
                className="nw-input"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">TAKS (isteğe bağlı)</Form.Label>
              <Form.Control
                type="text"
                inputMode="decimal"
                className="nw-input"
                value={taks}
                onChange={(e) => setTaks(e.target.value)}
                placeholder="Örn. 0,30"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">KAKS (emsal) *</Form.Label>
              <Form.Control
                type="text"
                inputMode="decimal"
                className="nw-input"
                value={kaks}
                onChange={(e) => setKaks(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label className="small fw-medium">Ortalama daire büyüklüğü (m²) *</Form.Label>
              <Form.Control
                type="text"
                inputMode="decimal"
                className="nw-input"
                value={avgUnit}
                onChange={(e) => {
                  setAvgUnit(e.target.value)
                  setPresetId('')
                }}
                required
              />
            </Form.Group>

            <div className="d-flex flex-wrap gap-2 mb-3">
              {apartmentPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`btn btn-sm rounded-pill ${
                    presetId === p.id ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => selectPreset(p.id, p.netM2)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <Form.Group className="mb-4">
              <Form.Label className="small fw-medium">Ortak alan payı (%) *</Form.Label>
              <Form.Control
                type="text"
                inputMode="decimal"
                className="nw-input"
                value={commonPercent}
                onChange={(e) => setCommonPercent(e.target.value)}
                required
              />
            </Form.Group>

            {error ? (
              <p className="small text-danger mb-3" role="alert">
                {error}
              </p>
            ) : null}

            <div className="d-flex flex-wrap gap-2">
              <Button type="button" variant="outline-secondary" className="rounded-pill" onClick={handleClear}>
                Temizle
              </Button>
              <Button type="submit" variant="primary" className="rounded-pill px-4">
                Hesapla →
              </Button>
            </div>
          </Form>
        </div>
      </Col>

      <Col lg={7}>
        <div className="nw-feasibility-panel bg-white shadow-sm p-3 p-md-4 h-100">
          <p className="small text-uppercase fw-semibold text-secondary mb-3 nw-feasibility-panel-label">
            Fizibilite analiz paneli
          </p>

          {!result ? (
            <div className="nw-feasibility-empty text-center py-5 px-3">
              <p className="text-secondary mb-1 fw-medium">
                {submitted && error ? 'Lütfen formu kontrol edin' : 'Sonuçları görmek için hesaplayın'}
              </p>
              <p className="small text-muted mb-0">
                Arsa alanı, KAKS ve ortak alan payına göre inşaat alanı ile yaklaşık daire adedi hesaplanır.
              </p>
            </div>
          ) : (
            <>
              <Row className="g-3 mb-3">
                <Col sm={6}>
                  <div className="nw-feasibility-stat">
                    <span className="nw-feasibility-stat-label">Toplam inşaat alanı</span>
                    <span className="nw-feasibility-stat-meta">KAKS: {kaks}</span>
                    <strong className="nw-feasibility-stat-value">{formatAreaM2(result.totalConstructionM2)}</strong>
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="nw-feasibility-stat">
                    <span className="nw-feasibility-stat-label">Net satılabilir alan</span>
                    <span className="nw-feasibility-stat-meta">Ortak payı: %{commonPercent}</span>
                    <strong className="nw-feasibility-stat-value">{formatAreaM2(result.netSalableM2)}</strong>
                  </div>
                </Col>
              </Row>

              <div className="nw-feasibility-highlight mb-3">
                <span className="nw-feasibility-highlight-label">Yaklaşık daire sayısı</span>
                <strong className="nw-feasibility-highlight-value">{result.apartmentCount} adet daire</strong>
                <span className="small text-secondary">
                  Referans tip: {selectedPreset?.label ?? `${avgUnit} m²`}
                </span>
              </div>

              <div className="nw-feasibility-criteria mb-4">
                <h3 className="small fw-semibold text-uppercase text-secondary mb-2">Hesaplama kriterleri</h3>
                <ul className="list-unstyled small mb-0">
                  <li className="d-flex justify-content-between gap-2 py-1 border-bottom">
                    <span className="text-secondary">Arsa yüzölçümü</span>
                    <span className="fw-medium">{formatAreaM2(parsePositiveNumber(landArea) ?? 0)}</span>
                  </li>
                  {result.taksFootprintM2 != null ? (
                    <li className="d-flex justify-content-between gap-2 py-1 border-bottom">
                      <span className="text-secondary">Hesaplanan TAKS sınırı</span>
                      <span className="fw-medium">{formatAreaM2(result.taksFootprintM2)}</span>
                    </li>
                  ) : null}
                  <li className="d-flex justify-content-between gap-2 py-1">
                    <span className="text-secondary">Net alan / ortalama m²</span>
                    <span className="fw-medium">
                      {formatAreaM2(result.netSalableM2)} ÷ {avgUnit} m²
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="h6 fw-semibold nw-title mb-1">Daire dağılım oranları (karma model)</h3>
                <p className="small text-secondary mb-3">
                  Örnek karma dağılım; net satılabilir alan üzerinden tipik oranlarla hesaplanır (
                  {result.distributionTotalCount} adet).
                </p>
                <ul className="list-unstyled mb-0 nw-feasibility-dist">
                  {result.distribution.map((row) => (
                    <li key={row.label} className="mb-3">
                      <div className="d-flex justify-content-between align-items-baseline gap-2 mb-1">
                        <span className="small fw-medium">{row.label}</span>
                        <span className="small text-secondary">
                          {row.count} adet ({row.sharePercent.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}%)
                        </span>
                      </div>
                      <div className="nw-feasibility-bar-track">
                        <div
                          className="nw-feasibility-bar-fill"
                          style={{ width: `${(row.count / distributionMax) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="nw-feasibility-ai-note mt-4 p-3 rounded-3">
                <h3 className="small fw-semibold nw-title mb-2">Yapay zeka proje önerileri</h3>
                <p className="small text-secondary mb-0">
                  Karma proje alternatifleri ve metin tabanlı fizibilite değerlendirmesi bir sonraki adımda
                  eklenecek. Şimdilik sayısal hesaplama paneli aktiftir.
                </p>
              </div>
            </>
          )}
        </div>
      </Col>
    </Row>
  )
}

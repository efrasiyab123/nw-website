'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Badge, Button, Card, CardBody, Col, Form, Offcanvas, Row, Stack } from 'react-bootstrap'
import {
  areaPresets,
  bedroomOptions,
  emptyListingFilters,
  filtersToSearchParams,
  rentPricePresets,
  salePricePresets,
  type ParsedListingFilters,
  type PricePreset,
} from '@/lib/listingFilters'
import type { ListingFilterOptions } from '@/lib/publicProperty'

type Props = {
  options: ListingFilterOptions
  filters: ParsedListingFilters
  activeFilterCount: number
}

function hrefForFilters(f: ParsedListingFilters) {
  const p = filtersToSearchParams(f)
  p.delete('page')
  const s = p.toString()
  return s ? `/?${s}` : '/'
}

function pricePresetsForKind(kind: ParsedListingFilters['kind']): PricePreset[] {
  if (kind === 'rent') return rentPricePresets
  return salePricePresets
}

function matchesPreset(f: ParsedListingFilters, preset: PricePreset): boolean {
  return f.minPrice === preset.min && f.maxPrice === preset.max
}

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean
  children: ReactNode
  onClick: () => void
}) {
  return (
    <button type="button" className={`nw-filter-chip${active ? ' nw-filter-chip--active' : ''}`} onClick={onClick}>
      {children}
    </button>
  )
}

export default function ListingsFiltersToolbar({ options, filters, activeFilterCount }: Props) {
  const router = useRouter()
  const [showMobile, setShowMobile] = useState(false)
  const [draft, setDraft] = useState<ParsedListingFilters>(filters)

  useEffect(() => {
    setDraft(filters)
  }, [filters])

  const submit = () => {
    router.push(hrefForFilters(draft))
    setShowMobile(false)
  }

  const reset = () => {
    const empty = emptyListingFilters()
    setDraft(empty)
    router.push('/')
    setShowMobile(false)
  }

  const applyKindQuick = (kind: ParsedListingFilters['kind']) => {
    const next = { ...filters, kind: filters.kind === kind ? '' : kind }
    router.push(hrefForFilters(next))
  }

  const pricePresets = pricePresetsForKind(draft.kind)

  const formFields = (
    <Stack gap={4}>
      <Form.Group controlId="filter-q">
        <Form.Label className="nw-filter-label">Anahtar kelime</Form.Label>
        <Form.Control
          type="search"
          placeholder="Başlıkta ara…"
          value={draft.q}
          onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))}
          className="nw-input"
        />
      </Form.Group>

      <Form.Group controlId="filter-kind">
        <Form.Label className="nw-filter-label">İlan türü</Form.Label>
        <div className="d-flex flex-wrap gap-2">
          {(['', 'sale', 'rent'] as const).map((k) => {
            const label = k === '' ? 'Tümü' : k === 'sale' ? 'Satılık' : 'Kiralık'
            return (
              <Chip
                key={k || 'all'}
                active={draft.kind === k}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    kind: k,
                    minPrice: undefined,
                    maxPrice: undefined,
                  }))
                }
              >
                {label}
              </Chip>
            )
          })}
        </div>
      </Form.Group>

      <Form.Group controlId="filter-propertyType">
        <Form.Label className="nw-filter-label">Gayrimenkul tipi</Form.Label>
        <div className="d-flex flex-wrap gap-2">
          <Chip active={!draft.propertyType} onClick={() => setDraft((d) => ({ ...d, propertyType: '' }))}>
            Tümü
          </Chip>
          {options.propertyTypes.map((t) => (
            <Chip
              key={t}
              active={draft.propertyType === t}
              onClick={() => setDraft((d) => ({ ...d, propertyType: d.propertyType === t ? '' : t }))}
            >
              {t}
            </Chip>
          ))}
        </div>
      </Form.Group>

      <Form.Group controlId="filter-price">
        <Form.Label className="nw-filter-label">Fiyat aralığı</Form.Label>
        <p className="small text-secondary mb-2">
          Fiyatlar ilanlarda gösterilmez; aralık yalnızca filtreleme içindir.
        </p>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {pricePresets.map((preset) => (
            <Chip
              key={preset.id}
              active={matchesPreset(draft, preset)}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  minPrice: matchesPreset(d, preset) ? undefined : preset.min,
                  maxPrice: matchesPreset(d, preset) ? undefined : preset.max,
                }))
              }
            >
              {preset.label}
            </Chip>
          ))}
        </div>
        <Row className="g-2">
          <Col xs={6}>
            <Form.Control
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min ₺"
              value={draft.minPrice ?? ''}
              onChange={(e) => {
                const v = e.target.value
                setDraft((d) => ({
                  ...d,
                  minPrice: v === '' ? undefined : Number.parseInt(v, 10) || undefined,
                }))
              }}
              className="nw-input"
              aria-label="Minimum fiyat"
            />
          </Col>
          <Col xs={6}>
            <Form.Control
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max ₺"
              value={draft.maxPrice ?? ''}
              onChange={(e) => {
                const v = e.target.value
                setDraft((d) => ({
                  ...d,
                  maxPrice: v === '' ? undefined : Number.parseInt(v, 10) || undefined,
                }))
              }}
              className="nw-input"
              aria-label="Maksimum fiyat"
            />
          </Col>
        </Row>
      </Form.Group>

      <Form.Group controlId="filter-beds">
        <Form.Label className="nw-filter-label">Oda sayısı</Form.Label>
        <div className="d-flex flex-wrap gap-2">
          <Chip active={!draft.minBedrooms} onClick={() => setDraft((d) => ({ ...d, minBedrooms: undefined }))}>
            Tümü
          </Chip>
          {bedroomOptions.map((opt) => (
            <Chip
              key={opt.value}
              active={draft.minBedrooms === opt.value}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  minBedrooms: d.minBedrooms === opt.value ? undefined : opt.value,
                }))
              }
            >
              {opt.label}
            </Chip>
          ))}
        </div>
      </Form.Group>

      <Form.Group controlId="filter-area">
        <Form.Label className="nw-filter-label">Minimum alan</Form.Label>
        <div className="d-flex flex-wrap gap-2">
          <Chip active={!draft.minAreaM2} onClick={() => setDraft((d) => ({ ...d, minAreaM2: undefined }))}>
            Tümü
          </Chip>
          {areaPresets.map((opt) => (
            <Chip
              key={opt.value}
              active={draft.minAreaM2 === opt.value}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  minAreaM2: d.minAreaM2 === opt.value ? undefined : opt.value,
                }))
              }
            >
              {opt.label}
            </Chip>
          ))}
        </div>
      </Form.Group>

      <Stack direction="horizontal" gap={2} className="flex-wrap pt-1">
        <Button variant="primary" className="rounded-pill px-4 flex-grow-1" onClick={submit}>
          Sonuçları göster
        </Button>
        <Button variant="outline-secondary" className="rounded-pill" onClick={reset}>
          Sıfırla
        </Button>
      </Stack>
    </Stack>
  )

  return (
    <>
      <div className="nw-quick-filters d-lg-none mb-3">
        <div className="d-flex gap-2 overflow-auto pb-1">
          <Chip active={!filters.kind} onClick={() => applyKindQuick('')}>
            Tümü
          </Chip>
          <Chip active={filters.kind === 'sale'} onClick={() => applyKindQuick('sale')}>
            Satılık
          </Chip>
          <Chip active={filters.kind === 'rent'} onClick={() => applyKindQuick('rent')}>
            Kiralık
          </Chip>
          <Button
            variant="outline-dark"
            size="sm"
            className="rounded-pill d-inline-flex align-items-center gap-2 flex-shrink-0 ms-auto"
            onClick={() => setShowMobile(true)}
          >
            <span className="nw-icon-filter" aria-hidden />
            Filtreler
            {activeFilterCount > 0 ? (
              <Badge bg="primary" pill>
                {activeFilterCount}
              </Badge>
            ) : null}
          </Button>
        </div>
      </div>

      <Offcanvas
        show={showMobile}
        onHide={() => setShowMobile(false)}
        placement="bottom"
        className="nw-offcanvas-filters nw-offcanvas-filters--sheet"
      >
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title className="fw-semibold">Filtreler</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="pb-4">{formFields}</Offcanvas.Body>
      </Offcanvas>

      <Card className="border-0 nw-filter-card d-none d-lg-block sticky-top" style={{ top: '5.5rem' }}>
        <CardBody className="p-4">
          <h2 className="h6 fw-semibold mb-1">Filtrele</h2>
          <p className="small text-secondary mb-4">Tür, fiyat aralığı ve özelliklere göre arayın.</p>
          {formFields}
        </CardBody>
      </Card>
    </>
  )
}

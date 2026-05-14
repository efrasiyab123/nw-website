'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Badge,
  Button,
  Card,
  CardBody,
  Col,
  Form,
  Offcanvas,
  Row,
  Stack,
} from 'react-bootstrap'
import type { ParsedListingFilters } from '@/lib/listingFilters'
import { filtersToSearchParams } from '@/lib/listingFilters'
import type { ListingFilterOptions } from '@/lib/publicProperty'

type Props = {
  options: ListingFilterOptions
  filters: ParsedListingFilters
  /** Seçili şehre göre ilçe listesi sunucudan gelir */
  districtOptions: string[]
  activeFilterCount: number
}

function hrefForFilters(f: ParsedListingFilters) {
  const p = filtersToSearchParams(f)
  p.delete('page')
  const s = p.toString()
  return s ? `/?${s}` : '/'
}

export default function ListingsFiltersToolbar({
  options,
  filters,
  districtOptions,
  activeFilterCount,
}: Props) {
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
    const empty: ParsedListingFilters = {
      kind: '',
      city: '',
      district: '',
      propertyType: '',
      minPrice: undefined,
      maxPrice: undefined,
      q: '',
    }
    setDraft(empty)
    router.push('/')
    setShowMobile(false)
  }

  const formFields = (
    <Stack gap={3}>
      <Form.Group controlId="filter-q">
        <Form.Label className="small fw-semibold text-secondary">Anahtar kelime</Form.Label>
        <Form.Control
          type="search"
          placeholder="Başlıkta ara…"
          value={draft.q}
          onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))}
          className="nw-input"
        />
      </Form.Group>

      <Form.Group controlId="filter-kind">
        <Form.Label className="small fw-semibold text-secondary">İlan türü</Form.Label>
        <div className="d-flex flex-wrap gap-2">
          {(['', 'sale', 'rent'] as const).map((k) => {
            const label = k === '' ? 'Tümü' : k === 'sale' ? 'Satılık' : 'Kiralık'
            const active = draft.kind === k
            return (
              <Button
                key={k || 'all'}
                type="button"
                variant={active ? 'primary' : 'outline-secondary'}
                size="sm"
                className="rounded-pill px-3"
                onClick={() => setDraft((d) => ({ ...d, kind: k }))}
              >
                {label}
              </Button>
            )
          })}
        </div>
      </Form.Group>

      <Row className="g-2">
        <Col xs={12} md={6}>
          <Form.Group controlId="filter-city">
            <Form.Label className="small fw-semibold text-secondary">İl</Form.Label>
            <Form.Select
              value={draft.city}
              onChange={(e) => {
                const city = e.target.value
                setDraft((d) => ({ ...d, city, district: '' }))
              }}
              className="nw-input"
            >
              <option value="">Tüm iller</option>
              {options.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col xs={12} md={6}>
          <Form.Group controlId="filter-district">
            <Form.Label className="small fw-semibold text-secondary">İlçe</Form.Label>
            <Form.Select
              value={draft.district}
              onChange={(e) => setDraft((d) => ({ ...d, district: e.target.value }))}
              className="nw-input"
            >
              <option value="">Tüm ilçeler</option>
              {districtOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group controlId="filter-propertyType">
        <Form.Label className="small fw-semibold text-secondary">Yapı tipi</Form.Label>
        <Form.Select
          value={draft.propertyType}
          onChange={(e) => setDraft((d) => ({ ...d, propertyType: e.target.value }))}
          className="nw-input"
        >
          <option value="">Tümü</option>
          {options.propertyTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      <Row className="g-2">
        <Col xs={6}>
          <Form.Group controlId="filter-min">
            <Form.Label className="small fw-semibold text-secondary">Min. fiyat (₺)</Form.Label>
            <Form.Control
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              value={draft.minPrice ?? ''}
              onChange={(e) => {
                const v = e.target.value
                setDraft((d) => ({
                  ...d,
                  minPrice: v === '' ? undefined : Number.parseInt(v, 10) || undefined,
                }))
              }}
              className="nw-input"
            />
          </Form.Group>
        </Col>
        <Col xs={6}>
          <Form.Group controlId="filter-max">
            <Form.Label className="small fw-semibold text-secondary">Max. fiyat (₺)</Form.Label>
            <Form.Control
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Sınır yok"
              value={draft.maxPrice ?? ''}
              onChange={(e) => {
                const v = e.target.value
                setDraft((d) => ({
                  ...d,
                  maxPrice: v === '' ? undefined : Number.parseInt(v, 10) || undefined,
                }))
              }}
              className="nw-input"
            />
          </Form.Group>
        </Col>
      </Row>

      <Stack direction="horizontal" gap={2} className="flex-wrap pt-1">
        <Button variant="primary" className="rounded-pill px-4" onClick={submit}>
          Filtrele
        </Button>
        <Button variant="outline-secondary" className="rounded-pill" onClick={reset}>
          Sıfırla
        </Button>
      </Stack>
    </Stack>
  )

  return (
    <>
      <div className="d-flex d-lg-none align-items-center justify-content-between gap-2 mb-3">
        <Button
          variant="outline-dark"
          className="rounded-pill d-inline-flex align-items-center gap-2"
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

      <Offcanvas show={showMobile} onHide={() => setShowMobile(false)} placement="start" className="nw-offcanvas-filters">
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title className="fw-semibold">Filtreler</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>{formFields}</Offcanvas.Body>
      </Offcanvas>

      <Card className="border-0 shadow-sm mb-4 d-none d-lg-block nw-filter-card">
        <CardBody className="p-4">{formFields}</CardBody>
      </Card>
    </>
  )
}

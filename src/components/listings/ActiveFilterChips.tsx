'use client'

import { useRouter } from 'next/navigation'
import { Button } from 'react-bootstrap'
import {
  clearFilterKey,
  describeActiveFilters,
  filtersToSearchParams,
  type ParsedListingFilters,
} from '@/lib/listingFilters'

type Props = {
  filters: ParsedListingFilters
}

function hrefForFilters(f: ParsedListingFilters) {
  const p = filtersToSearchParams(f)
  p.delete('page')
  const s = p.toString()
  return s ? `/?${s}` : '/'
}

export default function ActiveFilterChips({ filters }: Props) {
  const router = useRouter()
  const chips = describeActiveFilters(filters)
  if (!chips.length) return null

  return (
    <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
      {chips.map((chip) => (
        <button
          key={`${chip.key}-${chip.label}`}
          type="button"
          className="nw-filter-chip nw-filter-chip--active"
          onClick={() => router.push(hrefForFilters(clearFilterKey(filters, chip.key)))}
          aria-label={`${chip.label} filtresini kaldır`}
        >
          <span>{chip.label}</span>
          <span className="nw-filter-chip-x" aria-hidden>
            ×
          </span>
        </button>
      ))}
      <Button
        variant="link"
        size="sm"
        className="text-secondary text-decoration-none px-2"
        onClick={() => router.push('/')}
      >
        Tümünü temizle
      </Button>
    </div>
  )
}

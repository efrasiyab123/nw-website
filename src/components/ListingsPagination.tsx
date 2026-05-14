import Link from 'next/link'
import type { ParsedListingFilters } from '@/lib/listingFilters'
import { buildListingsHref } from '@/lib/listingFilters'

type Props = {
  page: number
  totalPages: number
  filters: ParsedListingFilters
}

function pageItem(n: number, active: boolean, filters: ParsedListingFilters) {
  return (
    <li key={n} className={`page-item${active ? ' active' : ''}`}>
      <Link className="page-link" href={buildListingsHref(n, filters)}>
        {n}
      </Link>
    </li>
  )
}

export default function ListingsPagination({ page, totalPages, filters }: Props) {
  if (totalPages <= 1) return null

  const windowRadius = 2
  let start = Math.max(1, page - windowRadius)
  let end = Math.min(totalPages, page + windowRadius)
  if (end - start < 4) {
    if (start === 1) end = Math.min(totalPages, start + 4)
    else if (end === totalPages) start = Math.max(1, end - 4)
  }

  const middle: number[] = []
  for (let n = start; n <= end; n += 1) middle.push(n)

  return (
    <nav className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mt-4 pt-3 border-top">
      <p className="small text-muted mb-0">
        Sayfa <strong>{page}</strong> / <strong>{totalPages}</strong>
      </p>
      <ul className="pagination mb-0 flex-wrap">
        <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
          {page <= 1 ? (
            <span className="page-link">Önceki</span>
          ) : (
            <Link className="page-link" href={buildListingsHref(page - 1, filters)}>
              Önceki
            </Link>
          )}
        </li>
        {start > 1 ? (
          <>
            {pageItem(1, page === 1, filters)}
            {start > 2 ? (
              <li className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            ) : null}
          </>
        ) : null}
        {middle.map((n) => pageItem(n, n === page, filters))}
        {end < totalPages ? (
          <>
            {end < totalPages - 1 ? (
              <li className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            ) : null}
            {pageItem(totalPages, page === totalPages, filters)}
          </>
        ) : null}
        <li className={`page-item${page >= totalPages ? ' disabled' : ''}`}>
          {page >= totalPages ? (
            <span className="page-link">Sonraki</span>
          ) : (
            <Link className="page-link" href={buildListingsHref(page + 1, filters)}>
              Sonraki
            </Link>
          )}
        </li>
      </ul>
    </nav>
  )
}

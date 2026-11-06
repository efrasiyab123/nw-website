'use client'

import { useState } from 'react'

type Props = { propertyTypes: string[]; districts: string[] }

const TABS = [
  ['', 'Tümü'],
  ['sale', 'Satılık'],
  ['rent', 'Kiralık'],
] as const

/** Ana sayfa arama kutusu: /ilan sayfasına GET ile filtre gönderir. */
export default function HlHeroSearch({ propertyTypes, districts }: Props) {
  const [kind, setKind] = useState<string>('')
  return (
    <div className="flat-tab flat-tab-form">
      <ul className="nav-tab-form style-1 justify-content-center" role="tablist">
        {TABS.map(([value, label]) => (
          <li className="nav-tab-item" role="presentation" key={value}>
            <button type="button" className={`nav-link-item ${kind === value ? 'active' : ''}`} onClick={() => setKind(value)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
      <div className="tab-content">
        <div className="tab-pane fade active show" role="tabpanel">
          <div className="form-sl">
            <form action="/ilan" method="get">
              {kind ? <input type="hidden" name="kind" value={kind} /> : null}
              <div className="wd-find-select">
                <div className="inner-group">
                  <div className="form-group-1 search-form form-style">
                    <label htmlFor="hero-type">Gayrimenkul tipi</label>
                    <select id="hero-type" name="propertyType" className="form-select nw-hl-select" defaultValue="">
                      <option value="">Tümü</option>
                      {propertyTypes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group-2 form-style">
                    <label htmlFor="hero-district">İlçe</label>
                    <select id="hero-district" name="district" className="form-select nw-hl-select" defaultValue="">
                      <option value="">Tüm ilçeler</option>
                      {districts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group-3 form-style">
                    <label htmlFor="hero-q">Anahtar kelime</label>
                    <input id="hero-q" type="text" className="form-control" placeholder="Mahalle, site adı, özellik…" name="q" maxLength={120} />
                  </div>
                </div>
                <div className="box-btn-advanced">
                  <button type="submit" className="tf-btn btn-search primary">
                    Ara <i className="icon icon-search" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

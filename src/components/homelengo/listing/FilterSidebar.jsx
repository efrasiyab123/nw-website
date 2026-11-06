"use client";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { useRouter } from "next/navigation";
import { useState } from "react";
import DropdownSelect from "./DropdownSelect";

const CURRENCIES = [
  { value: "TRY", label: "₺ TL", symbol: "₺" },
  { value: "EUR", label: "€ Euro", symbol: "€" },
  { value: "USD", label: "$ Dolar", symbol: "$" },
  { value: "GBP", label: "£ Sterlin", symbol: "£" },
];
// Fiyat yalnızca arama için kullanılır, ilanda gösterilmez. Kaydırıcı sınırları para birimine göre.
const PRICE_RANGE = { TRY: [0, 50_000_000, 250_000], EUR: [0, 2_000_000, 10_000], USD: [0, 2_000_000, 10_000], GBP: [0, 2_000_000, 10_000] };
const SIZE_RANGE = [0, 2000];

const fmt = (n) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} M` : n >= 1000 ? `${Math.round(n / 1000)} bin` : String(n));

/**
 * Şablon ilan listesi sol paneli (Properties4 widget-filter-search) — birebir görünüm.
 * Filtreleme sunucuda yapılır: "İlan Ara" URL parametreleriyle /ilan sayfasını açar.
 */
export default function FilterSidebar({ initial, propertyTypes, districts }) {
  const router = useRouter();
  const cur = initial.cur || "TRY";
  const [kind, setKind] = useState(initial.kind || "");
  const [q, setQ] = useState(initial.q || "");
  const [propertyType, setPropertyType] = useState(initial.propertyType || "");
  const [district, setDistrict] = useState(initial.district || "");
  const [beds, setBeds] = useState(initial.beds || "");
  const [currency, setCurrency] = useState(cur);
  const [maxP, stepP] = [PRICE_RANGE[currency][1], PRICE_RANGE[currency][2]];
  const [price, setPrice] = useState([initial.min ?? 0, initial.max ?? PRICE_RANGE[cur][1]]);
  const [size, setSize] = useState([initial.area ?? SIZE_RANGE[0], initial.areaMax ?? SIZE_RANGE[1]]);
  const symbol = CURRENCIES.find((c) => c.value === currency)?.symbol;

  const submit = (e) => {
    e?.preventDefault();
    const p = new URLSearchParams();
    if (kind) p.set("kind", kind);
    if (q.trim()) p.set("q", q.trim());
    if (propertyType) p.set("propertyType", propertyType);
    if (district) p.set("district", district);
    if (beds) p.set("beds", beds);
    if (price[0] > 0) p.set("min", String(price[0]));
    if (price[1] < maxP) p.set("max", String(price[1]));
    if ((price[0] > 0 || price[1] < maxP) && currency !== "TRY") p.set("cur", currency);
    if (size[0] > SIZE_RANGE[0]) p.set("area", String(size[0]));
    if (size[1] < SIZE_RANGE[1]) p.set("areaMax", String(size[1]));
    if (initial.view === "list") p.set("view", "list");
    if (initial.sort) p.set("sort", initial.sort);
    router.push(p.toString() ? `/ilan?${p}` : "/ilan");
  };

  const clear = () => router.push("/ilan");

  return (
    <div className="flat-tab flat-tab-form widget-filter-search widget-box">
      <ul className="nav-tab-form" role="tablist">
        {[
          ["", "TÜMÜ"],
          ["sale", "SATILIK"],
          ["rent", "KİRALIK"],
        ].map(([v, l]) => (
          <li className="nav-tab-item" role="presentation" key={v}>
            <a href="#" className={`nav-link-item ${kind === v ? "active" : ""}`} onClick={(e) => { e.preventDefault(); setKind(v); }}>
              {l}
            </a>
          </li>
        ))}
      </ul>
      <div className="tab-content">
        <div className="tab-pane fade active show" role="tabpanel">
          <div className="form-sl">
            <form onSubmit={submit}>
              <div className="wd-filter-select">
                <div className="inner-group">
                  <div className="box">
                    <div className="form-style">
                      <input type="text" className="form-control" placeholder="Anahtar kelime (mahalle, site, özellik)…" value={q} onChange={(e) => setQ(e.target.value)} maxLength={120} />
                    </div>
                    <div className="form-style">
                      <div className="group-select">
                        <DropdownSelect placeholder="İlçe" value={district} onChange={setDistrict} options={[{ value: "", label: "Tüm ilçeler" }, ...districts.map((d) => ({ value: d, label: d }))]} />
                      </div>
                    </div>
                    <div className="form-style">
                      <div className="group-select">
                        <DropdownSelect placeholder="Gayrimenkul tipi" value={propertyType} onChange={setPropertyType} options={[{ value: "", label: "Tüm tipler" }, ...propertyTypes.map((t) => ({ value: t, label: t }))]} />
                      </div>
                    </div>
                    <div className="form-style box-select">
                      <DropdownSelect placeholder="Oda sayısı" value={beds} onChange={setBeds} options={[{ value: "", label: "Farketmez" }, { value: "1", label: "1+" }, { value: "2", label: "2+" }, { value: "3", label: "3+" }, { value: "4", label: "4+" }, { value: "5", label: "5+" }]} />
                    </div>
                  </div>
                  <div className="box">
                    <div className="form-style box-select">
                      <DropdownSelect
                        value={currency}
                        onChange={(v) => {
                          setCurrency(v);
                          setPrice([0, PRICE_RANGE[v][1]]);
                        }}
                        options={CURRENCIES.map((c) => ({ value: c.value, label: `Para birimi: ${c.label}` }))}
                      />
                    </div>
                    <div className="form-style widget-price">
                      <div className="box-title-price">
                        <span className="title-price fw-6">Fiyat:</span>
                        <div className="caption-price">
                          <span className="fw-6">{fmt(price[0])} {symbol}</span>
                          <span>-</span>
                          <span className="fw-6">{price[1] >= maxP ? `${fmt(maxP)}+` : fmt(price[1])} {symbol}</span>
                        </div>
                      </div>
                      <Slider range max={maxP} min={0} step={stepP} value={price} onChange={setPrice} />
                    </div>
                    <div className="form-style widget-price wd-price-2">
                      <div className="box-title-price">
                        <span className="title-price fw-6">Alan:</span>
                        <div className="caption-price">
                          <span className="fw-6">{size[0]} m²</span>
                          <span>-</span>
                          <span className="fw-6">{size[1] >= SIZE_RANGE[1] ? `${SIZE_RANGE[1]}+` : size[1]} m²</span>
                        </div>
                      </div>
                      <Slider range max={SIZE_RANGE[1]} min={SIZE_RANGE[0]} step={10} value={size} onChange={setSize} />
                    </div>
                  </div>
                  <a className="tf-btn btn-line mt-5 clear-filter" href="#" onClick={(e) => { e.preventDefault(); clear(); }}>
                    Filtreleri Temizle
                  </a>
                  <div className="form-style">
                    <button type="submit" className="tf-btn btn-view primary hover-btn-view">
                      İlan Ara
                      <span className="icon icon-arrow-right2" />
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

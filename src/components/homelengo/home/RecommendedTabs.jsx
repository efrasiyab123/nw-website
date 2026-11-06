"use client";
import Link from "next/link";
import { useState } from "react";

/**
 * Şablon "Recommended For You" bölümü: tip sekmeleriyle anlık filtre.
 * items: [{ id, type, node }] — kartlar sunucuda hazırlanır, burada yalnızca gösterilir/gizlenir.
 */
export default function RecommendedTabs({ items, types }) {
  const [selected, setSelected] = useState("");
  const filtered = selected ? items.filter((i) => i.type === selected) : items;
  return (
    <section className="flat-section flat-recommended">
      <div className="container">
        <div className="box-title text-center wow fadeInUp">
          <div className="text-subtitle text-primary">Güncel Portföy</div>
          <h3 className="mt-4 title">Sizin İçin Seçtiklerimiz</h3>
        </div>
        <div className="flat-tab-recommended flat-animate-tab wow fadeInUp" data-wow-delay=".2s">
          <ul className="nav-tab-recommended justify-content-md-center">
            {[["", "Tümü"], ...types.map((t) => [t, t])].map(([value, label]) => (
              <li key={value} onClick={() => setSelected(value)} className="nav-tab-item">
                <a className={`nav-link-item ${selected === value ? "active" : ""}`} role="button">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="tab-content">
            <div className="tab-pane active show">
              <div className="row">
                {filtered.map((item) => (
                  <div key={item.id} className="col-xl-4 col-lg-6 col-md-6">
                    {item.node}
                  </div>
                ))}
              </div>
              <div className="text-center">
                <Link href={selected ? `/ilan?propertyType=${encodeURIComponent(selected)}` : "/ilan"} className="tf-btn btn-view primary size-1 hover-btn-view">
                  Tüm İlanları Gör
                  <span className="icon icon-arrow-right2" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import React from "react";

/** Şablon "Latest Properties" yan liste. Fiyat yerine ilçe gösterilir. */
export default function LeatestProperties({ items, title = "Benzer İlanlar" }) {
  if (!items || !items.length) return null;
  return (
    <>
      {" "}
      <h5 className="fw-6 title">{title}</h5>
      <ul>
        {items.map((elm) => (
          <li key={elm.id} className="latest-property-item">
            <Link href={`/ilan/${elm.id}`} className="images-style">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={elm.title} src={elm.image || "/images/logo.png"} width={615} height={405} loading="lazy" />
            </Link>
            <div className="content">
              <div className="text-btn">
                <Link href={`/ilan/${elm.id}`} className="link">
                  {elm.title}
                </Link>
              </div>
              <ul className="meta-list mt-6">
                {elm.rooms ? (
                  <li className="item">
                    <i className="icon icon-bed" />
                    <span className="text-variant-1">Oda:</span>
                    <span className="fw-6">{elm.rooms}</span>
                  </li>
                ) : null}
                {elm.size ? (
                  <li className="item">
                    <i className="icon icon-sqft" />
                    <span className="fw-6">{elm.size}</span>
                  </li>
                ) : null}
              </ul>
              <div className="mt-10 text-btn text-variant-1">{elm.location}</div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

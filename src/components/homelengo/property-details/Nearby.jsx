import React from "react";

/** Şablon "What’s nearby?" bölümü: yakın yerlere uzaklıklar iki sütunda. */
export default function Nearby({ items }) {
  const list = items || [];
  const half = Math.ceil(list.length / 2);
  const columns = [list.slice(0, half), list.slice(half)];
  return (
    <>
      <h5 className="title fw-6">Yakında Neler Var?</h5>
      <p>Okul, hastane, market ve ulaşım gibi yakın çevredeki olanakların ilana uzaklığı.</p>
      {list.length ? (
        <div className="row box-nearby">
          {columns.map((col, i) => (
            <div className="col-md-5" key={i}>
              <ul className={i ? "box-right" : "box-left"}>
                {col.map((item) => (
                  <li key={item.label} className="item-nearby">
                    <span className="label">{item.label}:</span>
                    <span className="fw-7">{item.distance}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="nw-hl-preparing-note">Yakın çevre bilgileri hazırlanıyor.</p>
      )}
    </>
  );
}

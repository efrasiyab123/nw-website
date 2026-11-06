import React from "react";

/** Şablon "Overview" kutuları: ikon + etiket + değer. */
export default function Overview({ items }) {
  return (
    <>
      <h6 className="title fw-6">Genel Bakış</h6>
      <ul className="info-box">
        {(items || []).map((item) => (
          <li className="item" key={item.label}>
            <span className="box-icon w-52">
              <i className={`icon ${item.icon}`} />
            </span>
            <div className="content">
              <span className="label">{item.label}:</span>
              <span>{item.value}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

import React from "react";

/** Şablon "Property Details" tablosu. */
export default function Details({ items }) {
  return (
    <>
      {" "}
      <h5 className="title fw-6">İlan Detayları</h5>
      <div className="row">
        {(items || []).map((item, index) => (
          <div className="col-md-6" key={index}>
            <div className="inner-box">
              <span className="label text-black-3">{item.label}</span>
              <div className="content text-black-3">{item.content}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

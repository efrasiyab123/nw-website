import React from "react";

/** Şablon harita bölümü: Google Maps gömülü harita (API anahtarı gerektirmez). */
export default function MapLocation({ lat, lng, location }) {
  const q = lat != null && lng != null ? `${lat},${lng}` : encodeURIComponent(`${location}, Türkiye`);
  const src = `https://maps.google.com/maps?q=${q}&z=${lat != null ? 15 : 13}&hl=tr&output=embed`;
  return (
    <>
      <h5 className="title fw-6">Konum</h5>
      <iframe
        className="map"
        src={src}
        height={478}
        style={{ border: 0 }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Harita"
      />
      <div className="info-map">
        <ul className="box-left">
          <li>
            <span className="label fw-6">Konum</span>
            <div className="text text-variant-1">{location}</div>
          </li>
        </ul>
        <ul className="box-right">
          <li>
            <span className="label fw-6">Not</span>
            <div className="text text-variant-1">Harita yaklaşık konumu gösterir; tam adres gösterim sırasında paylaşılır.</div>
          </li>
        </ul>
      </div>
    </>
  );
}

"use client";
import React from "react";

/** Şablon açıklama bölümü. Uzun metin "Devamını gör" ile açılır. */
export default function Description({ text }) {
  const paragraphs = (text || "").split(/\n+/).map((t) => t.trim()).filter(Boolean);
  const [open, setOpen] = React.useState(false);
  const long = paragraphs.length > 2 || (text || "").length > 500;
  const shown = open || !long ? paragraphs : paragraphs.slice(0, 2);
  return (
    <>
      {" "}
      <h5 className="fw-6 title">Açıklama</h5>
      {shown.map((p, i) => (
        <p key={i} className={`text-variant-1 ${i ? "mt-8" : ""}`}>
          {!open && long && i === shown.length - 1 && p.length > 400 ? `${p.slice(0, 400)}…` : p}
        </p>
      ))}
      {long ? (
        <a href="#" className="btn-view" onClick={(e) => { e.preventDefault(); setOpen(!open); }}>
          <span className="text">{open ? "Daha az göster" : "Devamını gör"}</span>
        </a>
      ) : null}
    </>
  );
}

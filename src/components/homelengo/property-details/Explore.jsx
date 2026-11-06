"use client";
import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import Preparing from "./Preparing";

/** Şablon "Explore Property" (360° sanal tur). Tur yoksa kapak + "hazırlanıyor". */
export default function Explore({ tourUrl, cover, title }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <h5 className="title fw-6">360° Sanal Tur</h5>
      {tourUrl ? (
        <>
          <div className="box-img" role="button" onClick={() => setOpen(true)} aria-label="360° sanal turu aç">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={title} src={cover || "/images/office-storefront.png"} width={812} height={457} loading="lazy" style={{ objectFit: "cover" }} />
            <div className="box-icon">
              <span className="icon icon-360" />
            </div>
          </div>
          <Modal show={open} onHide={() => setOpen(false)} fullscreen>
            <Modal.Header closeButton>
              <Modal.Title as="h6">{title} · 360° Sanal Tur</Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-0">
              {open ? <iframe src={tourUrl} title="360° sanal tur" className="w-100 h-100 border-0" allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer" allowFullScreen /> : null}
            </Modal.Body>
          </Modal>
        </>
      ) : (
        <Preparing cover={cover} label="360° sanal tur hazırlanıyor" icon="icon-360" />
      )}
    </>
  );
}

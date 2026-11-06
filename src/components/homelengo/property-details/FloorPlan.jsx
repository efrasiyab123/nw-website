"use client";
import React from "react";
import Preparing from "./Preparing";

/** Şablon "Floor plans" akordeonu. CRM'deki kat planı görseli tek kat olarak gösterilir. */
export default function FloorPlan({ image, cover, rooms, bathrooms }) {
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <h5 className="title fw-6">Kat Planı</h5>
      <ul className="box-floor" id="parent-floor">
        <li className="floor-item">
          <div
            className={`floor-header ${open ? "" : "collapsed"}`}
            role="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <div className="inner-left">
              <i className="icon icon-arr-r" />
              <span className="text-btn">Kat Planı</span>
            </div>
            <ul className="inner-right">
              {rooms ? (
                <li className="d-flex align-items-center gap-8">
                  <i className="icon icon-bed" />
                  {rooms}
                </li>
              ) : null}
              {bathrooms != null ? (
                <li className="d-flex align-items-center gap-8">
                  <i className="icon icon-bath" />
                  {bathrooms} Banyo
                </li>
              ) : null}
            </ul>
          </div>
          <div className={`collapse ${open ? "show" : ""}`}>
            <div className="faq-body">
              {image ? (
                <div className="box-img">
                  <a href={image} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="Kat planı" src={image} width={1158} height={815} loading="lazy" />
                  </a>
                </div>
              ) : (
                <Preparing cover={cover} label="Kat planı hazırlanıyor" />
              )}
            </div>
          </div>
        </li>
      </ul>
    </>
  );
}

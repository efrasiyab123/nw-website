"use client";
import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import Preparing from "./Preparing";

/**
 * Şablon video bölümü: kapak fotoğrafı + oynat butonu, tıklayınca açılır pencere.
 * YouTube gömülü, yüklenen dosya <video> ile, Instagram yeni sekmede açılır.
 */
export default function Video({ video, cover, title }) {
  const [isOpen, setOpen] = useState(false);
  if (!video)
    return (
      <>
        <h5 className="title fw-6">Tanıtım Videosu</h5>
        <Preparing cover={cover} label="Tanıtım videosu hazırlanıyor" icon="icon-play" />
      </>
    );
  const play = (e) => {
    e.preventDefault();
    if (video.kind === "link") window.open(video.src, "_blank", "noopener");
    else setOpen(true);
  };
  return (
    <>
      <h5 className="title fw-6">Tanıtım Videosu</h5>
      <div className="img-video">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={title} src={cover || "/images/office-storefront.png"} width={812} height={457} loading="lazy" style={{ objectFit: "cover" }} />
        <a href="#" onClick={play} className="btn-video" aria-label="Videoyu oynat">
          <span className="icon icon-play" />
        </a>
      </div>
      <Modal show={isOpen} onHide={() => setOpen(false)} size="xl" centered contentClassName="bg-black border-0">
        <div className="ratio ratio-16x9">
          {isOpen && video.kind === "youtube" ? (
            <iframe src={`${video.src}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ) : isOpen ? (
            <video src={video.src} controls autoPlay />
          ) : null}
        </div>
      </Modal>
    </>
  );
}

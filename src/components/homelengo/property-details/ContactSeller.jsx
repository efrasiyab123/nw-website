"use client";
import React, { useState } from "react";

/**
 * Şablon "Contact Sellers" kutusu. Form gönderilince bilgiler ilan adıyla birlikte
 * WhatsApp mesajı olarak hazırlanır (sunucuya kişisel veri gönderilmez).
 */
export default function ContactSeller({ agentName, phoneDisplay, phoneTel, email, whatsappNumber, listingTitle, listingNo, listingUrl }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const text = [
      `Merhaba, "${listingTitle}" (İlan No: ${listingNo}) ilanı hakkında bilgi almak istiyorum.`,
      name && `Ad Soyad: ${name}`,
      phone && `Telefon: ${phone}`,
      message && `Mesaj: ${message}`,
      listingUrl,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <>
      {" "}
      <h5 className="title fw-6">Danışmana Ulaşın</h5>
      <div className="box-avatar">
        <div className="avatar avt-100 round nw-hl-agent-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={agentName} src="/images/logo.png" width={100} height={100} />
        </div>
        <div className="info">
          <h6 className="name">{agentName}</h6>
          <ul className="list">
            <li className="d-flex align-items-center gap-4 text-variant-1">
              <i className="icon icon-phone" />
              <a href={`tel:${phoneTel}`}>{phoneDisplay}</a>
            </li>
            <li className="d-flex align-items-center gap-4 text-variant-1">
              <i className="icon icon-mail" />
              <a href={`mailto:${email}`}>{email}</a>
            </li>
          </ul>
        </div>
      </div>
      <form className="contact-form" onSubmit={submit}>
        <div className="ip-group">
          <input type="text" placeholder="Adınız soyadınız" className="form-control" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
        </div>
        <div className="ip-group">
          <input type="tel" placeholder="Telefon numaranız" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
        </div>
        <div className="ip-group">
          <textarea
            name="message"
            rows={4}
            placeholder="Mesajınız (fiyat, gösterim randevusu, ödeme seçenekleri…)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={600}
          />
        </div>
        <button type="submit" className="tf-btn btn-view primary hover-btn-view w-100">
          WhatsApp ile Gönder
          <span className="icon icon-arrow-right2" />
        </button>
        <a href={`tel:${phoneTel}`} className="tf-btn btn-line w-100 mt-12">
          <span className="icon icon-phone2 me-1" /> Hemen Arayın
        </a>
      </form>
    </>
  );
}

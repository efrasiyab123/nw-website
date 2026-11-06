import React from "react";

/** Şablon "Why Choose Us?" kutusu (Türkçe). */
export default function WhyChoose() {
  return (
    <>
      {" "}
      <h5 className="title fw-6">Neden New World Emlak?</h5>
      <ul className="box-whychoose">
        <li className="item-why">
          <i className="icon icon-secure" />
          Tapu ve borç kontrolü yapılmış ilanlar
        </li>
        <li className="item-why">
          <i className="icon icon-guarantee" />
          Bölgeyi bilen deneyimli danışmanlar
        </li>
        <li className="item-why">
          <i className="icon icon-booking" />
          Kolay gösterim randevusu
        </li>
        <li className="item-why">
          <i className="icon icon-support" />
          Satış sonrası destek
        </li>
      </ul>
    </>
  );
}

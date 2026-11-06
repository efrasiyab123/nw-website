"use client";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

/** Şablon "Our Location For You" kaydırıcısı: ilçeler ve ilan sayıları. */
export default function LocationsSwiper({ locations }) {
  return (
    <section className="flat-location px-10">
      <div className="box-title text-center wow fadeInUp">
        <div className="text-subtitle text-primary">Bölgeler</div>
        <h3 className="mt-4 title">İlçelere Göre İlanlar</h3>
      </div>
      <div className="wow fadeInUp" data-wow-delay=".2s">
        <Swiper
          className="swiper tf-sw-location"
          spaceBetween={8}
          slidesPerView={6}
          breakpoints={{
            1600: { slidesPerView: 6, spaceBetween: 8 },
            1224: { slidesPerView: 4, spaceBetween: 8 },
            1100: { slidesPerView: 3, spaceBetween: 8 },
            768: { slidesPerView: 3, spaceBetween: 8 },
            500: { slidesPerView: 2, spaceBetween: 8 },
            320: { slidesPerView: 1, spaceBetween: 8 },
          }}
          modules={[Pagination]}
          pagination={{ clickable: true, el: ".spd4" }}>
          {locations.map((location) => (
            <SwiperSlide className="swiper-slide" key={location.name}>
              <Link href={`/ilan?district=${encodeURIComponent(location.name)}`} className="box-location">
                <div className="image img-style">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={`${location.name} ilanları`} src={location.image || "/images/office-storefront.png"} width={400} height={420} loading="lazy" />
                </div>
                <div className="content">
                  <div className="inner-left">
                    <span className="sub-title fw-6">{location.count} İlan</span>
                    <h6 className="title text-line-clamp-1 link">{location.name}</h6>
                  </div>
                  <span className="box-icon line w-44 round">
                    <i className="icon icon-arrow-right2" />
                  </span>
                </div>
              </Link>
            </SwiperSlide>
          ))}
          <div className="sw-pagination spd4 spd1 sw-pagination-location text-center" />
        </Swiper>
      </div>
    </section>
  );
}

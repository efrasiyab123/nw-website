'use client'

import { useCallback, useEffect, useState } from 'react'
import { Carousel, CarouselItem, CloseButton, Modal, ModalBody } from 'react-bootstrap'

type Props = {
  imageUrls: string[]
  title: string
}

export default function ListingGallery({ imageUrls, title }: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const openAt = (index: number) => {
    setActiveIndex(index)
    setLightboxOpen(true)
  }

  const go = useCallback(
    (delta: number) => {
      if (!imageUrls.length) return
      setActiveIndex((i) => (i + delta + imageUrls.length) % imageUrls.length)
    },
    [imageUrls.length],
  )

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen, go])

  if (!imageUrls.length) {
    return (
      <div
        className="d-flex align-items-center justify-content-center bg-white border rounded-3 text-secondary nw-gallery-empty"
        style={{ minHeight: 220 }}
      >
        Görsel bulunmuyor
      </div>
    )
  }

  const current = imageUrls[activeIndex]

  const lightbox = (
    <Modal
      show={lightboxOpen}
      onHide={() => setLightboxOpen(false)}
      fullscreen="sm-down"
      centered
      size="lg"
      contentClassName="nw-lightbox-modal border-0 bg-dark"
      dialogClassName="nw-lightbox-dialog"
    >
      <ModalBody className="p-0 position-relative d-flex flex-column bg-dark" style={{ minHeight: '50vh' }}>
        <div className="position-absolute top-0 end-0 p-2 p-md-3" style={{ zIndex: 5 }}>
          <CloseButton variant="white" onClick={() => setLightboxOpen(false)} aria-label="Kapat" />
        </div>
        {imageUrls.length > 1 ? (
          <>
            <button
              type="button"
              className="btn btn-dark btn-lg opacity-75 rounded-circle position-absolute top-50 start-0 translate-middle-y ms-1 ms-md-2 nw-lightbox-nav"
              style={{ zIndex: 4 }}
              aria-label="Önceki fotoğraf"
              onClick={() => go(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="btn btn-dark btn-lg opacity-75 rounded-circle position-absolute top-50 end-0 translate-middle-y me-1 me-md-2 nw-lightbox-nav"
              style={{ zIndex: 4 }}
              aria-label="Sonraki fotoğraf"
              onClick={() => go(1)}
            >
              ›
            </button>
          </>
        ) : null}
        <div className="flex-grow-1 d-flex align-items-center justify-content-center p-2 pt-5">
          <img
            src={current}
            alt={`${title} — ${activeIndex + 1}`}
            className="nw-lightbox-img"
            style={{ maxHeight: 'min(85dvh, 720px)', maxWidth: '100%', objectFit: 'contain' }}
          />
        </div>
        <div className="text-center text-white-50 small py-2 border-top border-secondary">
          {activeIndex + 1} / {imageUrls.length} · Dokunarak veya ok tuşlarıyla gezin
        </div>
      </ModalBody>
    </Modal>
  )

  if (imageUrls.length === 1) {
    return (
      <>
        <button
          type="button"
          className="border-0 p-0 w-100 text-start bg-transparent rounded-3 overflow-hidden shadow nw-gallery-tap"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            openAt(0)
          }}
          aria-label="Fotoğrafı büyüt"
        >
          <img src={imageUrls[0]} alt={title} className="w-100 object-fit-cover nw-gallery-main" />
        </button>
        <p className="small text-secondary mt-2 mb-0 text-center d-md-none">Büyütmek için dokunun</p>
        {lightbox}
      </>
    )
  }

  return (
    <>
      <Carousel
        className="rounded-3 overflow-hidden shadow nw-gallery-carousel"
        indicators
        interval={6000}
        activeIndex={activeIndex}
        onSelect={(idx) => setActiveIndex(idx)}
      >
        {imageUrls.map((src, i) => (
          <CarouselItem key={`${src}-${i}`}>
            <button
              type="button"
              className="border-0 p-0 w-100 text-start bg-transparent nw-gallery-tap"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                openAt(i)
              }}
              aria-label={`Fotoğraf ${i + 1} — büyüt`}
            >
              <img
                src={src}
                alt={`${title} — ${i + 1}`}
                className="d-block w-100 object-fit-cover nw-gallery-main"
              />
            </button>
          </CarouselItem>
        ))}
      </Carousel>
      <p className="small text-secondary mt-2 mb-0 text-center d-md-none">Büyütmek için görsele dokunun</p>
      {lightbox}
    </>
  )
}

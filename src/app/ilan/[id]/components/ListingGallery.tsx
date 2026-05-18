'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Carousel, CarouselItem, CloseButton, Modal, ModalBody } from 'react-bootstrap'

type Slide =
  | { kind: 'image'; url: string }
  | { kind: 'video'; url: string }

type Props = {
  imageUrls: string[]
  promoVideoUrl?: string | null
  title: string
}

function buildSlides(imageUrls: string[], promoVideoUrl?: string | null): Slide[] {
  const video = promoVideoUrl?.trim()
  if (!video) return imageUrls.map((url) => ({ kind: 'image' as const, url }))
  if (!imageUrls.length) return [{ kind: 'video', url: video }]
  const slides: Slide[] = [{ kind: 'image', url: imageUrls[0] }]
  slides.push({ kind: 'video', url: video })
  for (let i = 1; i < imageUrls.length; i++) slides.push({ kind: 'image', url: imageUrls[i] })
  return slides
}

export default function ListingGallery({ imageUrls, promoVideoUrl, title }: Props) {
  const slides = useMemo(() => buildSlides(imageUrls, promoVideoUrl), [imageUrls, promoVideoUrl])
  const imageOnlyUrls = useMemo(() => slides.filter((s) => s.kind === 'image').map((s) => s.url), [slides])

  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxImageIndex, setLightboxImageIndex] = useState(0)

  const openImageLightbox = (imageUrl: string) => {
    const idx = imageOnlyUrls.indexOf(imageUrl)
    if (idx < 0) return
    setLightboxImageIndex(idx)
    setLightboxOpen(true)
  }

  const go = useCallback(
    (delta: number) => {
      if (!imageOnlyUrls.length) return
      setLightboxImageIndex((i) => (i + delta + imageOnlyUrls.length) % imageOnlyUrls.length)
    },
    [imageOnlyUrls.length],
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

  if (!slides.length) {
    return (
      <div
        className="d-flex align-items-center justify-content-center bg-white border rounded-3 text-secondary nw-gallery-empty"
        style={{ minHeight: 220 }}
      >
        Görsel bulunmuyor
      </div>
    )
  }

  const currentLightbox = imageOnlyUrls[lightboxImageIndex]

  const lightbox =
    imageOnlyUrls.length > 0 ? (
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
          {imageOnlyUrls.length > 1 ? (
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
              src={currentLightbox}
              alt={`${title} — ${lightboxImageIndex + 1}`}
              className="nw-lightbox-img"
              style={{ maxHeight: 'min(85dvh, 720px)', maxWidth: '100%', objectFit: 'contain' }}
            />
          </div>
          <div className="text-center text-white-50 small py-2 border-top border-secondary">
            {lightboxImageIndex + 1} / {imageOnlyUrls.length} · Dokunarak veya ok tuşlarıyla gezin
          </div>
        </ModalBody>
      </Modal>
    ) : null

  const renderSlide = (slide: Slide, i: number) => {
    if (slide.kind === 'video') {
      return (
        <div key={`video-${i}`} className="nw-gallery-video-wrap bg-dark position-relative">
          <video
            src={slide.url}
            controls
            playsInline
            className="w-100 nw-gallery-main nw-gallery-video"
            aria-label={`${title} tanıtım videosu`}
          />
          <span className="badge bg-dark bg-opacity-75 position-absolute bottom-0 start-0 m-2">Tanıtım videosu</span>
        </div>
      )
    }
    return (
      <button
        type="button"
        className="border-0 p-0 w-100 text-start bg-transparent nw-gallery-tap"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          openImageLightbox(slide.url)
        }}
        aria-label={`Fotoğraf — büyüt`}
      >
        <img src={slide.url} alt={`${title} — ${i + 1}`} className="d-block w-100 object-fit-cover nw-gallery-main" />
      </button>
    )
  }

  if (slides.length === 1 && slides[0].kind === 'image') {
    const only = slides[0]
    return (
      <>
        <button
          type="button"
          className="border-0 p-0 w-100 text-start bg-transparent rounded-3 overflow-hidden shadow nw-gallery-tap"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            openImageLightbox(only.url)
          }}
          aria-label="Fotoğrafı büyüt"
        >
          <img src={only.url} alt={title} className="w-100 object-fit-cover nw-gallery-main" />
        </button>
        <p className="small text-secondary mt-2 mb-0 text-center d-md-none">Büyütmek için dokunun</p>
        {lightbox}
      </>
    )
  }

  if (slides.length === 1 && slides[0].kind === 'video') {
    return (
      <div className="rounded-3 overflow-hidden shadow nw-gallery-video-wrap bg-dark position-relative">
        <video
          src={slides[0].url}
          controls
          playsInline
          className="w-100 nw-gallery-main nw-gallery-video"
          aria-label={`${title} tanıtım videosu`}
        />
      </div>
    )
  }

  return (
    <>
      <Carousel
        className="rounded-3 overflow-hidden shadow nw-gallery-carousel"
        indicators
        interval={slides[activeIndex]?.kind === 'video' ? null : 6000}
        activeIndex={activeIndex}
        onSelect={(idx) => setActiveIndex(idx)}
      >
        {slides.map((slide, i) => (
          <CarouselItem key={`${slide.kind}-${slide.url}-${i}`}>{renderSlide(slide, i)}</CarouselItem>
        ))}
      </Carousel>
      <p className="small text-secondary mt-2 mb-0 text-center d-md-none">
        Fotoğrafları büyütmek için dokunun; tanıtım videosu kaydırıcıda yer alır.
      </p>
      {lightbox}
    </>
  )
}

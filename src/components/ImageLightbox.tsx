import { useEffect, useRef, useCallback } from 'react'
import './ImageLightbox.css'

interface ImageLightboxProps {
  images: string[]
  currentIndex: number
  onClose: () => void
  onIndexChange: (index: number) => void
  alt?: string
}

const SWIPE_THRESHOLD = 50

export default function ImageLightbox({
  images,
  currentIndex,
  onClose,
  onIndexChange,
  alt = 'Image',
}: ImageLightboxProps) {
  const touchStartX = useRef(0)
  const touchCurrentX = useRef(0)

  const goPrev = useCallback(() => {
    onIndexChange(currentIndex > 0 ? currentIndex - 1 : images.length - 1)
  }, [currentIndex, images.length, onIndexChange])

  const goNext = useCallback(() => {
    onIndexChange(currentIndex < images.length - 1 ? currentIndex + 1 : 0)
  }, [currentIndex, images.length, onIndexChange])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, goPrev, goNext])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchCurrentX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchCurrentX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchCurrentX.current
    if (Math.abs(diff) > SWIPE_THRESHOLD) {
      if (diff > 0) goNext()
      else goPrev()
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX
    touchCurrentX.current = e.clientX
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1) touchCurrentX.current = e.clientX
  }

  const handleMouseUp = () => {
    const diff = touchStartX.current - touchCurrentX.current
    if (Math.abs(diff) > SWIPE_THRESHOLD) {
      if (diff > 0) goNext()
      else goPrev()
    }
  }

  if (images.length === 0) return null

  const src = images[currentIndex]
  const hasPrev = images.length > 1
  const hasNext = images.length > 1

  return (
    <div
      className="image-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        type="button"
        className="image-lightbox-close"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      {hasPrev && (
        <button
          type="button"
          className="image-lightbox-prev"
          onClick={goPrev}
          aria-label="Previous image"
        >
          ‹
        </button>
      )}

      <div
        className="image-lightbox-content"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img src={src} alt={`${alt} ${currentIndex + 1} of ${images.length}`} />
      </div>

      {hasNext && (
        <button
          type="button"
          className="image-lightbox-next"
          onClick={goNext}
          aria-label="Next image"
        >
          ›
        </button>
      )}

      <div className="image-lightbox-counter">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  )
}

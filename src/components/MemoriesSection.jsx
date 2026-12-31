import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReveal } from './useReveal'

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'image', label: 'صور' },
  { key: 'video', label: 'فيديوهات' },
]

export default function MemoriesSection({
  title,
  subtitle,
  items = [],
  onVideoPlayStateChange,
}) {
  const [ref, isVisible] = useReveal(0.12)
  const [filter, setFilter] = useState('all')
  const [activeIndex, setActiveIndex] = useState(0)
  const [playingId, setPlayingId] = useState(null)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const trackRef = useRef(null)
  const videoRefs = useRef({})

  const counts = useMemo(() => {
    let images = 0
    let videos = 0
    for (const item of items) {
      if (item.type === 'video') videos += 1
      else images += 1
    }
    return { all: items.length, image: images, video: videos }
  }, [items])

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items
    return items.filter((item) => item.type === filter)
  }, [items, filter])

  const pauseAllInlineVideos = useCallback((exceptId = null) => {
    for (const [id, el] of Object.entries(videoRefs.current)) {
      if (id !== String(exceptId) && el && !el.paused) {
        el.pause()
      }
    }
  }, [])

  // Notify parent when any memory video is playing (inline or inside lightbox)
  useEffect(() => {
    const lightboxVideoOpen =
      lightboxIndex !== null && filteredItems[lightboxIndex]?.type === 'video'
    onVideoPlayStateChange?.(playingId !== null || lightboxVideoOpen)
  }, [playingId, lightboxIndex, filteredItems, onVideoPlayStateChange])

  // Reset carousel position when filter changes
  const handleFilterChange = (nextFilter) => {
    pauseAllInlineVideos()
    setPlayingId(null)
    setLightboxIndex(null)
    setFilter(nextFilter)
    setActiveIndex(0)
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'instant' })
    }
  }

  // Track which card is centered inside the scroll-snap carousel
  const handleScroll = () => {
    const track = trackRef.current
    if (!track) return
    const cards = Array.from(track.children)
    if (cards.length === 0) return

    const trackCenter = track.scrollLeft + track.clientWidth / 2
    let bestIdx = 0
    let bestDist = Number.POSITIVE_INFINITY

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2
      const dist = Math.abs(cardCenter - trackCenter)
      if (dist < bestDist) {
        bestDist = dist
        bestIdx = idx
      }
    })

    setActiveIndex(bestIdx)
  }

  const scrollToCard = useCallback((targetIdx) => {
    const track = trackRef.current
    if (!track) return
    const clamped = Math.max(0, Math.min(filteredItems.length - 1, targetIdx))
    const card = track.children[clamped]
    if (!card) return
    const targetLeft = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
    setActiveIndex(clamped)
  }, [filteredItems.length])

  const openLightbox = (index) => {
    pauseAllInlineVideos()
    setPlayingId(null)
    setLightboxIndex(index)
  }

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
  }, [])

  const stepLightbox = useCallback(
    (delta) => {
      setLightboxIndex((prev) => {
        if (prev === null || filteredItems.length === 0) return prev
        return (prev + delta + filteredItems.length) % filteredItems.length
      })
    },
    [filteredItems.length],
  )

  // Keyboard shortcuts + body scroll lock when lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox()
      else if (event.key === 'ArrowRight') stepLightbox(1)
      else if (event.key === 'ArrowLeft') stepLightbox(-1)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [lightboxIndex, closeLightbox, stepLightbox])

  const handlePlayVideoCard = (item) => {
    const el = videoRefs.current[item.id]
    if (!el) return
    pauseAllInlineVideos(item.id)
    if (el.paused) {
      el.play().catch(() => {})
      setPlayingId(item.id)
    } else {
      el.pause()
      setPlayingId(null)
    }
  }

  const progressPct =
    filteredItems.length > 0 ? ((activeIndex + 1) / filteredItems.length) * 100 : 0
  const lightboxItem = lightboxIndex !== null ? filteredItems[lightboxIndex] : null

  return (
    <section
      id="memories"
      ref={ref}
      className={`story-section memories-section memories-section--christmas reveal ${isVisible ? 'is-visible' : ''}`}
    >
      <h2 className="section-title memories-title">
        <span className="memories-title-ornament" aria-hidden="true">✦</span>
        <span>{title}</span>
        <span className="memories-title-ornament" aria-hidden="true">✦</span>
      </h2>
      <p className="section-subtitle memories-subtitle">{subtitle} 🎄</p>

      <div className="memories-filters" role="tablist" aria-label="تصفية الذكريات">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={filter === f.key}
            className={`memory-filter-btn ${filter === f.key ? 'is-active' : ''}`}
            onClick={() => handleFilterChange(f.key)}
          >
            <span>{f.label}</span>
            <span className="memory-filter-count">{counts[f.key]}</span>
          </button>
        ))}
      </div>

      <div className="memories-carousel-shell">
        <button
          type="button"
          className="carousel-nav-btn carousel-nav-btn--prev"
          onClick={() => scrollToCard(activeIndex - 1)}
          disabled={activeIndex <= 0}
          aria-label="الذكرى السابقة"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div
          ref={trackRef}
          className="memories-track"
          dir="ltr"
          onScroll={handleScroll}
          aria-label="بطاقات الذكريات"
        >
          {filteredItems.map((item, idx) => {
            const isActive = idx === activeIndex
            const isPlaying = playingId === item.id

            return (
              <article
                key={item.id}
                dir="rtl"
                className={`memory-card ${isActive ? 'is-active' : ''}`}
              >
                <span className="memory-card-ornament" aria-hidden="true">
                  <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
                    <path d="M14 10 C10 4, 2 3, 2 9 C2 14, 10 13, 14 10 Z" fill="#b82436" stroke="#f3d69c" strokeWidth="1" />
                    <path d="M14 10 C18 4, 26 3, 26 9 C26 14, 18 13, 14 10 Z" fill="#9c1c2c" stroke="#f3d69c" strokeWidth="1" />
                    <path d="M12 11 L8 19 L12 17 L14 12 Z" fill="#8d1726" />
                    <path d="M16 11 L20 19 L16 17 L14 12 Z" fill="#a82032" />
                    <circle cx="14" cy="10" r="3" fill="#f3d69c" stroke="#7d1422" strokeWidth="0.9" />
                  </svg>
                </span>
                <div className="memory-media-wrap">
                  {item.type === 'video' ? (
                    <>
                      <video
                        ref={(el) => {
                          if (el) videoRefs.current[item.id] = el
                          else delete videoRefs.current[item.id]
                        }}
                        src={item.src}
                        className="memory-media"
                        preload="metadata"
                        playsInline
                        controls={isPlaying}
                        onPlay={() => {
                          pauseAllInlineVideos(item.id)
                          setPlayingId(item.id)
                        }}
                        onPause={() => {
                          setPlayingId((prev) => (prev === item.id ? null : prev))
                        }}
                        onEnded={() => {
                          setPlayingId((prev) => (prev === item.id ? null : prev))
                        }}
                      />

                      {!isPlaying && (
                        <button
                          type="button"
                          className="memory-play-overlay"
                          onClick={() => handlePlayVideoCard(item)}
                          aria-label="تشغيل الفيديو"
                        >
                          <span className="memory-play-circle">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateX(1px)' }}>
                              <path d="M8 5.5v13l11-6.5-11-6.5z" />
                            </svg>
                          </span>
                        </button>
                      )}

                      <span className="memory-type-badge">فيديو</span>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="memory-image-btn"
                      onClick={() => openLightbox(idx)}
                      aria-label={`عرض ${item.caption || `صورة ${idx + 1}`}`}
                    >
                      <img
                        src={item.src}
                        alt={item.caption || `ذكرى رقم ${idx + 1}`}
                        className="memory-media"
                        loading="lazy"
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    className="memory-expand-btn"
                    onClick={() => openLightbox(idx)}
                    aria-label="تكبير"
                    title="تكبير"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" y1="3" x2="14" y2="10" />
                      <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  </button>
                </div>

                {item.caption && <p className="memory-caption">{item.caption}</p>}
              </article>
            )
          })}
        </div>

        <button
          type="button"
          className="carousel-nav-btn carousel-nav-btn--next"
          onClick={() => scrollToCard(activeIndex + 1)}
          disabled={activeIndex >= filteredItems.length - 1}
          aria-label="الذكرى التالية"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="memories-footer">
        <span className="memories-counter" dir="ltr">
          {filteredItems.length > 0 ? `${activeIndex + 1} / ${filteredItems.length}` : '0 / 0'}
        </span>
        <div className="memories-progress-track" dir="ltr">
          <div className="memories-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <span className="memories-hint">اسحبي الكروت يمين وشمال 🎄❄</span>
      </div>

      {lightboxItem && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="عرض الذكرى"
          onClick={closeLightbox}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={closeLightbox}
            aria-label="إغلاق"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <button
            type="button"
            className="lightbox-nav lightbox-nav--prev"
            onClick={(e) => {
              e.stopPropagation()
              stepLightbox(-1)
            }}
            aria-label="السابق"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            {lightboxItem.type === 'video' ? (
              <video
                key={lightboxItem.id}
                src={lightboxItem.src}
                className="lightbox-media"
                controls
                autoPlay
                playsInline
              />
            ) : (
              <img
                src={lightboxItem.src}
                alt={lightboxItem.caption || 'ذكرى'}
                className="lightbox-media"
              />
            )}
            <div className="lightbox-meta">
              {lightboxItem.caption && <p className="lightbox-caption">{lightboxItem.caption}</p>}
              <span className="lightbox-counter" dir="ltr">
                {lightboxIndex + 1} / {filteredItems.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="lightbox-nav lightbox-nav--next"
            onClick={(e) => {
              e.stopPropagation()
              stepLightbox(1)
            }}
            aria-label="التالي"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      )}
    </section>
  )
}

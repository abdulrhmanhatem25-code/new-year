import { useEffect, useRef, useState } from 'react'
import { useReveal } from './useReveal'

// 10 symmetrical star coordinates tracing a romantic heart (360 x 320 viewBox)
const HEART_STARS = [
  { x: 180, y: 78 },  // 0: top center cleft
  { x: 230, y: 40 },  // 1: upper right inner
  { x: 292, y: 66 },  // 2: upper right outer
  { x: 312, y: 128 }, // 3: mid right
  { x: 268, y: 196 }, // 4: lower right
  { x: 180, y: 266 }, // 5: bottom tip
  { x: 92, y: 196 },  // 6: lower left
  { x: 48, y: 128 },  // 7: mid left
  { x: 68, y: 66 },   // 8: upper left outer
  { x: 130, y: 40 },  // 9: upper left inner
]

const HEART_POLYGON_POINTS = HEART_STARS.map((s) => `${s.x},${s.y}`).join(' ')

// Four-point sparkling diamond star SVG path centered at (0,0)
function sparkPath(size = 8) {
  const inner = size * 0.28
  return `M 0 ${-size} L ${inner} ${-inner} L ${size} 0 L ${inner} ${inner} L 0 ${size} L ${-inner} ${inner} L ${-size} 0 L ${-inner} ${-inner} Z`
}

export default function ConstellationSection({
  title,
  subtitle,
  completedSubtitle,
  messages,
}) {
  const [ref, isVisible] = useReveal(0.18)
  const [step, setStep] = useState(0) // number of stars unlocked so far
  const [activeIndex, setActiveIndex] = useState(null)
  const burstCanvasRef = useRef(null)

  const total = HEART_STARS.length
  const isComplete = step >= total

  // Fire celebratory golden burst inside the heart when the constellation completes
  useEffect(() => {
    if (!isComplete) return
    const canvas = burstCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = 360
    const height = 320
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = 180
    const cy = 148
    const particles = Array.from({ length: 82 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 82 + (Math.random() - 0.5) * 0.2
      const speed = 0.8 + Math.random() * 2.8
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.01 + Math.random() * 0.008,
        size: Math.random() * 1.9 + 0.8,
        warm: Math.random() > 0.3,
      }
    })

    let frameId
    const animate = () => {
      ctx.clearRect(0, 0, width, height)
      let alive = false

      for (const p of particles) {
        if (p.life <= 0) continue
        alive = true
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.965
        p.vy *= 0.965
        p.life -= p.decay

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.warm
          ? `rgba(246, 224, 174, ${Math.max(0, p.life).toFixed(3)})`
          : `rgba(255, 220, 214, ${Math.max(0, p.life).toFixed(3)})`
        ctx.fill()
      }

      if (alive) {
        frameId = requestAnimationFrame(animate)
      }
    }

    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [isComplete])

  const handleStarClick = (index) => {
    if (!isComplete) {
      if (index === step) {
        setStep((prev) => prev + 1)
        setActiveIndex(index)
      } else if (index < step) {
        setActiveIndex(index)
      }
    } else {
      setActiveIndex(index)
    }
  }

  // Lines drawn between consecutive unlocked stars (+ closing segment when complete)
  const segments = []
  for (let i = 0; i < Math.max(0, step - 1); i++) {
    segments.push([HEART_STARS[i], HEART_STARS[i + 1]])
  }
  if (isComplete) {
    segments.push([HEART_STARS[total - 1], HEART_STARS[0]])
  }

  const displayedMessage = activeIndex !== null ? messages[activeIndex % messages.length] : ''

  return (
    <section id="constellation" ref={ref} className={`story-section constellation-section reveal ${isVisible ? 'is-visible' : ''}`}>
      <h2 className="section-title">{title}</h2>
      <p className="section-subtitle">{isComplete ? completedSubtitle : subtitle}</p>

      <div className="constellation-stage">
        <canvas ref={burstCanvasRef} className="heart-burst-canvas" aria-hidden="true" />

        <svg className="constellation-svg" viewBox="0 0 360 320" role="group" aria-label="نجوم على شكل قلب">
          <defs>
            <radialGradient id="heartGlowFill" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stopColor="rgba(243, 180, 168, 0.2)" />
              <stop offset="65%" stopColor="rgba(216, 150, 120, 0.08)" />
              <stop offset="100%" stopColor="rgba(216, 150, 120, 0)" />
            </radialGradient>
          </defs>

          <polygon
            points={HEART_POLYGON_POINTS}
            fill="url(#heartGlowFill)"
            className={`constellation-heart-fill ${isComplete ? 'is-complete' : ''}`}
          />

          {segments.map(([from, to], idx) => (
            <line
              key={idx}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              pathLength="1"
              className={`constellation-line ${isComplete ? 'is-complete' : ''}`}
            />
          ))}

          {HEART_STARS.map((star, index) => {
            const isNext = !isComplete && index === step
            const isVisited = index < step
            const isFocused = activeIndex === index
            const stateClass = isNext
              ? 'is-next'
              : isVisited
                ? 'is-visited'
                : 'is-idle'

            return (
              <g
                key={index}
                transform={`translate(${star.x}, ${star.y})`}
                className={`star-node ${stateClass} ${isFocused ? 'is-focused' : ''}`}
                onClick={() => handleStarClick(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleStarClick(index)
                  }
                }}
                role="button"
                tabIndex={isNext || isVisited || isComplete ? 0 : -1}
                aria-label={`نجمة رقم ${index + 1}`}
              >
                <circle className="star-hit" r="26" />
                {isNext && <circle className="star-halo" r="20" />}
                {isFocused && isComplete && <circle className="star-halo" r="16" />}
                <path
                  className="star-spark"
                  d={sparkPath(isNext ? 11 : isVisited ? 8.5 : 6.5)}
                />
              </g>
            )
          })}
        </svg>
      </div>

      <div className="star-message-box" aria-live="polite">
        {displayedMessage ? (
          <p key={activeIndex} className="star-message">
            {displayedMessage}
          </p>
        ) : (
          <p className="star-progress">{`${step} / ${total}`}</p>
        )}
        {displayedMessage && !isComplete && (
          <span className="star-progress">{`${step} / ${total}`}</span>
        )}
      </div>
    </section>
  )
}

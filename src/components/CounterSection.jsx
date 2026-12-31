import { useEffect, useId, useState } from 'react'
import { useReveal } from './useReveal'

function computeElapsed(startISO) {
  const start = new Date(startISO)
  const now = new Date()
  const diffMs = Math.max(0, now.getTime() - start.getTime())

  const totalSeconds = Math.floor(diffMs / 1000)
  const totalDays = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  // Exact calendar breakdown (years, months, days)
  let years = now.getFullYear() - start.getFullYear()
  let months = now.getMonth() - start.getMonth()
  let days = now.getDate() - start.getDate()

  if (days < 0) {
    months -= 1
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate()
    days += prevMonthLastDay
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  if (years < 0) {
    years = 0
    months = 0
    days = 0
  }

  return { totalDays, hours, minutes, seconds, years, months, days }
}

function formatArabicUnit(value, singular, dual, plural, singularAccusative) {
  if (value === 1) return singular
  if (value === 2) return dual
  if (value >= 3 && value <= 10) return `${value} ${plural}`
  return `${value} ${singularAccusative}`
}

export default function CounterSection({
  id = 'counter',
  title,
  subtitlePrefix,
  startDateISO,
  startDateDisplay,
  variant = 'default',
}) {
  const [elapsed, setElapsed] = useState(() => computeElapsed(startDateISO))
  const [ref, isVisible] = useReveal()
  const gradientId = useId()

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(computeElapsed(startDateISO))
    }, 1000)
    return () => window.clearInterval(id)
  }, [startDateISO])

  const summaryParts = [
    elapsed.years > 0 ? formatArabicUnit(elapsed.years, 'سنة', 'سنتين', 'سنوات', 'سنة') : null,
    elapsed.months > 0 ? formatArabicUnit(elapsed.months, 'شهر', 'شهرين', 'شهور', 'شهر') : null,
    formatArabicUnit(elapsed.days, 'يوم', 'يومين', 'أيام', 'يوم'),
  ].filter(Boolean)

  const pad = (n) => String(n).padStart(2, '0')

  const variantClass =
    variant === 'engagement'
      ? 'counter-section--engagement'
      : variant === 'timeless'
        ? 'counter-section--timeless'
        : ''

  const gradColors =
    variant === 'engagement'
      ? ['rgba(248,214,202,0.55)', 'rgba(224,168,154,0.14)', 'rgba(246,225,196,0.46)']
      : variant === 'timeless'
        ? ['rgba(255,248,230,0.62)', 'rgba(218,196,154,0.15)', 'rgba(255,244,218,0.5)']
        : ['rgba(246,231,203,0.48)', 'rgba(216,181,120,0.12)', 'rgba(246,231,203,0.42)']

  return (
    <section
      id={id}
      ref={ref}
      className={`story-section counter-section ${variantClass} reveal ${isVisible ? 'is-visible' : ''}`}
    >
      <h2 className="section-title">{title}</h2>
      <p className="section-subtitle counter-subtitle">
        {startDateDisplay} <span dir="rtl">{subtitlePrefix}</span>
      </p>

      <div className="orbital-stage">
        <svg className="orbital-svg" viewBox="0 0 320 320" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gradColors[0]} />
              <stop offset="50%" stopColor={gradColors[1]} />
              <stop offset="100%" stopColor={gradColors[2]} />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r="126" fill="none" stroke={`url(#${gradientId})`} strokeWidth="1.2" />
          <circle
            cx="160"
            cy="160"
            r="96"
            fill="none"
            stroke="rgba(216,181,120,0.14)"
            strokeWidth="1"
            strokeDasharray="3 7"
          />
          <g className="orbit-dot-group">
            <circle cx="160" cy="34" r="4.5" fill="#fff6e3" />
            <circle cx="160" cy="34" r="10" fill="rgba(246,231,203,0.22)" />
          </g>
        </svg>

        <div className="counter-core">
          <span className="counter-core-value">{elapsed.totalDays}</span>
          <span className="counter-core-label">يوم</span>
        </div>

        <div className="counter-node counter-node--hours">
          <span className="counter-node-value">{pad(elapsed.hours)}</span>
          <span className="counter-node-label">ساعة</span>
        </div>

        <div className="counter-node counter-node--seconds">
          <span className="counter-node-value">{pad(elapsed.seconds)}</span>
          <span className="counter-node-label">ثانية</span>
        </div>

        <div className="counter-node counter-node--minutes">
          <span className="counter-node-value">{pad(elapsed.minutes)}</span>
          <span className="counter-node-label">دقيقة</span>
        </div>
      </div>

      <p className="counter-summary">{summaryParts.join(' و ')}</p>
    </section>
  )
}

import { useEffect, useState } from 'react'

function getRemaining(targetMs) {
  const diff = Math.max(0, targetMs - Date.now())
  const totalSeconds = Math.ceil(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { diff, totalSeconds, days, hours, minutes, seconds }
}

const pad = (n) => String(n).padStart(2, '0')

export default function CountdownGate({
  targetISO,
  title,
  subtitle,
  partnerName,
  onComplete,
}) {
  const targetMs = new Date(targetISO).getTime()
  const [remaining, setRemaining] = useState(() => getRemaining(targetMs))
  const [celebrating, setCelebrating] = useState(false)

  useEffect(() => {
    if (Number.isNaN(targetMs)) {
      onComplete()
      return
    }

    let fired = false
    const update = () => {
      const next = getRemaining(targetMs)
      setRemaining(next)

      if (next.diff <= 0 && !fired) {
        fired = true
        setCelebrating(true)
        window.setTimeout(() => {
          onComplete()
        }, 900)
      }
    }

    update()
    const id = window.setInterval(update, 250)
    return () => window.clearInterval(id)
  }, [targetMs, onComplete])

  const isFinalMinute = remaining.totalSeconds > 0 && remaining.totalSeconds <= 60
  const isFinalTen = remaining.totalSeconds > 0 && remaining.totalSeconds <= 10

  return (
    <div className={`countdown-gate ${celebrating ? 'is-opening' : ''}`}>
      <div className="countdown-card">
        <div className="countdown-bow" aria-hidden="true">
          <svg width="46" height="32" viewBox="0 0 44 32" fill="none">
            <path d="M22 14 C15 6, 4 6, 4 14 C4 22, 16 20, 22 14 Z" fill="#b82436" stroke="#f3d69c" strokeWidth="1.2" />
            <path d="M22 14 C29 6, 40 6, 40 14 C40 22, 28 20, 22 14 Z" fill="#9c1c2c" stroke="#f3d69c" strokeWidth="1.2" />
            <path d="M19 16 L13 29 L19 26 L22 18 Z" fill="#8d1726" />
            <path d="M25 16 L31 29 L25 26 L22 18 Z" fill="#a82032" />
            <circle cx="22" cy="14" r="4" fill="#f6dc9c" stroke="#7d1422" strokeWidth="1.1" />
          </svg>
        </div>

        <div className="countdown-badge" dir="ltr">
          <span>✦</span>
          <span>Countdown to 2027</span>
          <span>✦</span>
        </div>

        <h1 className="section-title countdown-title">{title}</h1>
        <p className="section-subtitle countdown-subtitle">{subtitle}</p>

        <div
          className={`countdown-grid ${isFinalMinute ? 'is-final-minute' : ''} ${isFinalTen ? 'is-final-ten' : ''}`}
          dir="ltr"
          aria-live="polite"
          aria-label="العد التنازلي لبداية السنة الجديدة"
        >
          {remaining.days > 0 && (
            <>
              <div className="countdown-tile countdown-tile--gold">
                <span className="countdown-value">{pad(remaining.days)}</span>
                <span className="countdown-label">يوم</span>
              </div>
              <span className="countdown-sep" aria-hidden="true">:</span>
            </>
          )}

          <div className="countdown-tile countdown-tile--red">
            <span className="countdown-value">{pad(remaining.hours)}</span>
            <span className="countdown-label">ساعة</span>
          </div>

          <span className="countdown-sep" aria-hidden="true">:</span>

          <div className="countdown-tile countdown-tile--green">
            <span className="countdown-value">{pad(remaining.minutes)}</span>
            <span className="countdown-label">دقيقة</span>
          </div>

          <span className="countdown-sep" aria-hidden="true">:</span>

          <div className="countdown-tile countdown-tile--gold countdown-tile--seconds">
            <span key={remaining.seconds} className="countdown-value countdown-value--tick">
              {pad(remaining.seconds)}
            </span>
            <span className="countdown-label">ثانية</span>
          </div>
        </div>

        <p className="countdown-footer-msg">
          {celebrating
            ? 'كل سنة وأنتِ طيبة يا أحلى صدفة في حياتي 🎉'
            : `استنّي معايا اللحظة الحلوة دي يا ${partnerName} ✨`}
        </p>

        <span className="countdown-target-label" dir="ltr">
          01 Jan 2027 • 12:00 AM
        </span>
      </div>
    </div>
  )
}

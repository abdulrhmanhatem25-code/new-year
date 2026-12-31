import { useCallback, useEffect, useState } from 'react'

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export default function LockScreen({ pin, title, subtitle, wrongHint, onUnlock }) {
  const [entered, setEntered] = useState('')
  const [error, setError] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [unlocking, setUnlocking] = useState(false)

  const checkPin = useCallback(
    (candidate) => {
      if (candidate === pin) {
        setUnlocking(true)
        window.setTimeout(() => {
          onUnlock()
        }, 720)
      } else {
        setError(true)
        setShowHint(true)
        window.setTimeout(() => {
          setEntered('')
          setError(false)
        }, 620)
      }
    },
    [pin, onUnlock],
  )

  const pushDigit = useCallback(
    (digit) => {
      if (unlocking || error) return
      setEntered((prev) => {
        if (prev.length >= pin.length) return prev
        const next = prev + digit
        if (next.length === pin.length) {
          window.setTimeout(() => checkPin(next), 120)
        }
        return next
      })
    },
    [pin.length, unlocking, error, checkPin],
  )

  const popDigit = useCallback(() => {
    if (unlocking || error) return
    setEntered((prev) => prev.slice(0, -1))
  }, [unlocking, error])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (/^[0-9]$/.test(event.key)) {
        pushDigit(event.key)
      } else if (event.key === 'Backspace') {
        popDigit()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pushDigit, popDigit])

  const slots = Array.from({ length: pin.length }, (_, i) => i)

  return (
    <div className={`lock-screen ${unlocking ? 'is-unlocking' : ''}`}>
      <div className="lock-header">
        <h1 className="section-title">{title}</h1>
        <p className="section-subtitle">{subtitle}</p>
      </div>

      <div className={`pin-slots ${error ? 'shake' : ''}`} aria-live="polite" aria-label="رمز الدخول">
        {slots.map((index) => {
          const char = entered[index]
          const isGroupEnd = index === 1 || index === 3
          return (
            <span
              key={index}
              className={`pin-slot ${char ? 'has-value' : ''} ${error ? 'is-error' : ''} ${isGroupEnd ? 'is-group-end' : ''}`}
            >
              {char || ''}
            </span>
          )
        })}
      </div>

      <p className={`pin-hint ${showHint ? 'is-visible' : ''}`}>{wrongHint}</p>

      <div className="keypad" role="group" aria-label="لوحة الأرقام">
        {KEYPAD_DIGITS.map((digit) => (
          <button
            key={digit}
            type="button"
            className="keypad-btn"
            onClick={() => pushDigit(digit)}
          >
            {digit}
          </button>
        ))}

        <div className="keypad-spacer" aria-hidden="true" />

        <button type="button" className="keypad-btn" onClick={() => pushDigit('0')}>
          0
        </button>

        <button
          type="button"
          className="keypad-btn keypad-btn--action"
          onClick={popDigit}
          aria-label="مسح رقم"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
            <line x1="18" y1="9" x2="12" y2="15" />
            <line x1="12" y1="9" x2="18" y2="15" />
          </svg>
        </button>
      </div>
    </div>
  )
}

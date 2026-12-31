import { useEffect, useRef, useState } from 'react'
import { useReveal } from './useReveal'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function MusicPlayerSection({
  sectionTitle,
  song,
  globalMuted,
  onSongPlayStateChange,
}) {
  const [ref, isVisible] = useReveal(0.18)
  const audioRef = useRef(null)
  const synthTimerRef = useRef(null)
  const audioCtxRef = useRef(null)
  const [hasRealAudio, setHasRealAudio] = useState(true)
  const [moonImageOk, setMoonImageOk] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(song.fallbackDuration || 26)

  // Notify parent so ambient background audio can pause politely during the song
  useEffect(() => {
    onSongPlayStateChange?.(isPlaying)
  }, [isPlaying, onSongPlayStateChange])

  // Sync mute state to real audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = globalMuted
    }
  }, [globalMuted])

  // Clean up music-box fallback synthesis on unmount
  useEffect(() => {
    return () => {
      if (synthTimerRef.current) {
        window.clearInterval(synthTimerRef.current)
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {})
      }
    }
  }, [])

  // Gentle soft music-box fallback loop when no /song.mp3 file is placed yet
  useEffect(() => {
    if (hasRealAudio || !isPlaying) return

    const tickId = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25
        if (next >= duration) {
          setIsPlaying(false)
          return 0
        }
        return next
      })
    }, 250)

    if (!globalMuted) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (AudioCtx && !audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx()
        }
        const ctx = audioCtxRef.current
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {})
        }

        // Romantic slow pentatonic/major chord progression notes (Hz)
        const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 493.88, 659.25, 783.99, 987.77]
        let noteIdx = 0
        const playNote = () => {
          if (!ctx || ctx.state !== 'running') return
          const now = ctx.currentTime
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(melody[noteIdx % melody.length], now)
          noteIdx += 1

          gain.gain.setValueAtTime(0.0001, now)
          gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)

          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(now)
          osc.stop(now + 1.85)
        }

        playNote()
        synthTimerRef.current = window.setInterval(playNote, 900)
      } catch {
        // Ignore browsers blocking Web Audio
      }
    }

    return () => {
      window.clearInterval(tickId)
      if (synthTimerRef.current) {
        window.clearInterval(synthTimerRef.current)
        synthTimerRef.current = null
      }
    }
  }, [hasRealAudio, isPlaying, duration, globalMuted])

  const togglePlay = async () => {
    if (hasRealAudio && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        try {
          await audioRef.current.play()
          setIsPlaying(true)
        } catch {
          setHasRealAudio(false)
          setIsPlaying(true)
        }
      }
    } else {
      setIsPlaying((prev) => !prev)
    }
  }

  const handleSeek = (event) => {
    const value = Number(event.target.value)
    setCurrentTime(value)
    if (hasRealAudio && audioRef.current) {
      audioRef.current.currentTime = value
    }
  }

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0
  const ringRadius = 158
  const circumference = 2 * Math.PI * ringRadius
  const dashOffset = circumference * (1 - progress)

  // Bead position along the outer progress ring (starts at top, clockwise)
  const angle = -Math.PI / 2 + progress * Math.PI * 2
  const beadX = 166 + ringRadius * Math.cos(angle)
  const beadY = 166 + ringRadius * Math.sin(angle)

  return (
    <section id="music" ref={ref} className={`story-section music-section reveal ${isVisible ? 'is-visible' : ''}`}>
      <h2 className="section-title">{sectionTitle}</h2>

      <audio
        ref={audioRef}
        src={song.src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration
          if (Number.isFinite(d) && d > 0) setDuration(d)
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false)
          setCurrentTime(0)
        }}
        onError={() => setHasRealAudio(false)}
      />

      <div className="vinyl-stage">
        <svg className="vinyl-progress-svg" viewBox="0 0 332 332" aria-hidden="true">
          <circle
            cx="166"
            cy="166"
            r={ringRadius}
            fill="none"
            stroke="rgba(216, 181, 120, 0.2)"
            strokeWidth="1.4"
          />
          <circle
            cx="166"
            cy="166"
            r={ringRadius}
            fill="none"
            stroke="rgba(246, 231, 203, 0.8)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 166 166)"
          />
          <circle cx={beadX} cy={beadY} r="4.5" fill="#fff7e6" />
          <circle cx={beadX} cy={beadY} r="10" fill="rgba(246, 231, 203, 0.24)" />
        </svg>

        <div className={`vinyl-disc ${isPlaying ? 'is-playing' : ''}`}>
          <div className="vinyl-moon-frame">
            {moonImageOk && (
              <img
                src="/images/moon-disc.jpg"
                alt="القمر"
                className="vinyl-moon-img"
                onError={() => setMoonImageOk(false)}
              />
            )}
          </div>
        </div>
      </div>

      <h3 className="song-title">{song.title}</h3>

      <div className="player-progress-row">
        <span className="player-time">{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={duration}
          step="0.1"
          value={Math.min(currentTime, duration)}
          onChange={handleSeek}
          className="player-slider"
          aria-label="شريط تشغيل الأغنية"
        />
        <span className="player-time">{formatTime(duration)}</span>
      </div>

      <button
        type="button"
        className="play-btn"
        onClick={togglePlay}
        aria-label={isPlaying ? 'إيقاف الأغنية' : 'تشغيل الأغنية'}
      >
        {isPlaying ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="5" width="4" height="14" rx="1.2" />
            <rect x="14" y="5" width="4" height="14" rx="1.2" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateX(1px)' }}>
            <path d="M8 5.5v13l11-6.5-11-6.5z" />
          </svg>
        )}
      </button>

      <p className="song-caption">{song.caption}</p>
      <p className="footer-sparkle">صُنعت بحب لكِ وحدكِ 🎄✨</p>
    </section>
  )
}

export default function HeroSection({ dateLabel, greetingPrefix, partnerName }) {
  const scrollToCounter = () => {
    document.getElementById('counter')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="hero" className="story-section hero-section">
      <div className="hero-content">
        <div className="hero-christmas-badge" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L14.3 8.2L20.8 8.6L15.8 12.7L17.4 19.2L12 15.6L6.6 19.2L8.2 12.7L3.2 8.6L9.7 8.2L12 2Z"
              fill="#f6dc9c"
              stroke="#c99742"
              strokeWidth="0.9"
            />
          </svg>
          <span>Merry Christmas &amp; Happy New Year</span>
          <span className="hero-badge-dot">🎄</span>
        </div>
        <h1 className="hero-date">{dateLabel}</h1>
        <p className="hero-greeting">
          {greetingPrefix} {partnerName}
        </p>
      </div>

      <button
        type="button"
        className="scroll-indicator"
        onClick={scrollToCounter}
        aria-label="النزول للقسم التالي"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <polyline points="19 12 12 19 5 12" />
        </svg>
      </button>
    </section>
  )
}

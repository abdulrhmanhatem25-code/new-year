export default function HeroSection({ dateLabel, greetingPrefix, partnerName }) {
  const scrollToCounter = () => {
    document.getElementById('counter')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="hero" className="story-section hero-section">
      <div className="hero-content">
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

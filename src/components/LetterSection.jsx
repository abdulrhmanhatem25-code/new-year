import { useReveal } from './useReveal'

export default function LetterSection({ title, paragraphs, signature }) {
  const [ref, isVisible] = useReveal(0.12)

  return (
    <section id="letter" ref={ref} className={`story-section letter-section reveal ${isVisible ? 'is-visible' : ''}`}>
      <h2 className="section-title">{title}</h2>

      <article className="letter-card letter-card--christmas">
        <span className="letter-bow" aria-hidden="true">
          <svg width="42" height="28" viewBox="0 0 44 30" fill="none">
            <path d="M22 13 C15 5, 4 5, 4 13 C4 20, 16 18, 22 13 Z" fill="#b82436" stroke="#f3d69c" strokeWidth="1.2" />
            <path d="M22 13 C29 5, 40 5, 40 13 C40 20, 28 18, 22 13 Z" fill="#9c1c2c" stroke="#f3d69c" strokeWidth="1.2" />
            <path d="M19 15 L14 28 L19 25 L22 17 Z" fill="#8d1726" />
            <path d="M25 15 L30 28 L25 25 L22 17 Z" fill="#a82032" />
            <circle cx="22" cy="13" r="3.8" fill="#f6dc9c" stroke="#7d1422" strokeWidth="1.1" />
          </svg>
        </span>
        {paragraphs.map((text, index) => (
          <p key={index} className="letter-paragraph">
            {text}
          </p>
        ))}
        {signature && <p className="letter-signature">{signature}</p>}
      </article>
    </section>
  )
}

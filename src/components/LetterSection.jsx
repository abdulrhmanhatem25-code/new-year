import { useReveal } from './useReveal'

export default function LetterSection({ title, paragraphs, signature }) {
  const [ref, isVisible] = useReveal(0.12)

  return (
    <section id="letter" ref={ref} className={`story-section letter-section reveal ${isVisible ? 'is-visible' : ''}`}>
      <h2 className="section-title">{title}</h2>

      <article className="letter-card">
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

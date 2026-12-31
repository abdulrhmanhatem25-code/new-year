const BULBS = [
  { left: '4%', color: 'gold', delay: '0s', drop: 4 },
  { left: '12%', color: 'red', delay: '0.5s', drop: 12 },
  { left: '20%', color: 'green', delay: '1.1s', drop: 16 },
  { left: '28%', color: 'gold', delay: '0.3s', drop: 11 },
  { left: '36%', color: 'red', delay: '0.9s', drop: 5 },
  { left: '44%', color: 'green', delay: '1.4s', drop: 11 },
  { left: '52%', color: 'gold', delay: '0.2s', drop: 16 },
  { left: '60%', color: 'red', delay: '0.7s', drop: 12 },
  { left: '68%', color: 'green', delay: '1.3s', drop: 5 },
  { left: '76%', color: 'gold', delay: '0.4s', drop: 12 },
  { left: '84%', color: 'red', delay: '1.0s', drop: 16 },
  { left: '92%', color: 'green', delay: '0.6s', drop: 9 },
]

export default function ChristmasLights() {
  return (
    <div className="top-christmas-lights" aria-hidden="true">
      <svg className="top-lights-wire" viewBox="0 0 1000 34" preserveAspectRatio="none">
        <path
          d="M0 4 Q165 30 330 6 T660 6 T1000 4"
          fill="none"
          stroke="rgba(44, 78, 52, 0.85)"
          strokeWidth="2.4"
        />
        <path
          d="M0 5 Q165 31 330 7 T660 7 T1000 5"
          fill="none"
          stroke="rgba(246, 222, 168, 0.25)"
          strokeWidth="1"
        />
      </svg>

      {BULBS.map((bulb, i) => (
        <span
          key={i}
          className={`top-bulb top-bulb--${bulb.color}`}
          style={{
            left: bulb.left,
            top: `${bulb.drop}px`,
            animationDelay: bulb.delay,
          }}
        />
      ))}
    </div>
  )
}

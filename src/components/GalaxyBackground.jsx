import { useEffect, useRef, useState } from 'react'

export default function GalaxyBackground() {
  const canvasRef = useRef(null)
  const [imageOk, setImageOk] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight
    let frameId

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const starCount = Math.min(130, Math.floor((width * height) / 9000))
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.45 + 0.35,
      baseAlpha: Math.random() * 0.55 + 0.2,
      speed: Math.random() * 1.8 + 0.6,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.35,
    }))

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)
      const t = time * 0.001

      for (const s of stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase)
        const alpha = s.baseAlpha * (0.35 + twinkle * 0.9)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = s.warm
          ? `rgba(246, 224, 178, ${alpha.toFixed(3)})`
          : `rgba(255, 250, 240, ${alpha.toFixed(3)})`
        ctx.fill()
      }

      frameId = requestAnimationFrame(draw)
    }

    frameId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="galaxy-backdrop" aria-hidden="true">
      {imageOk && (
        <img
          src="/images/galaxy-bg.jpg"
          alt=""
          className="galaxy-image"
          onError={() => setImageOk(false)}
        />
      )}
      <canvas ref={canvasRef} className="starfield-canvas" />
      <div className="galaxy-vignette" />
    </div>
  )
}

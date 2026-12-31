import { useEffect, useRef } from 'react'

export default function SnowCanvas() {
  const canvasRef = useRef(null)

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

    const flakeCount = Math.min(90, Math.max(42, Math.floor((width * height) / 14000)))
    const flakes = Array.from({ length: flakeCount }, () => {
      const depth = Math.random()
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + depth * 2.4,
        speedY: 0.35 + depth * 0.85,
        swayAmp: 0.3 + depth * 0.65,
        swaySpeed: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + depth * 0.58,
      }
    })

    let tick = 0
    const draw = () => {
      tick += 1
      ctx.clearRect(0, 0, width, height)

      for (const f of flakes) {
        f.y += f.speedY
        f.x += Math.sin(tick * f.swaySpeed + f.phase) * f.swayAmp

        if (f.y > height + 8) {
          f.y = -8
          f.x = Math.random() * width
        }
        if (f.x > width + 8) f.x = -8
        else if (f.x < -8) f.x = width + 8

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 250, 240, ${f.alpha.toFixed(3)})`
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

  return <canvas ref={canvasRef} className="snow-canvas" aria-hidden="true" />
}

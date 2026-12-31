import { useEffect, useRef } from 'react'

export default function FireworksCanvas({ active = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight
    let frameId
    let spawnTimer = 0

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

    const rockets = []
    const particles = []

    const launchRocket = (customX) => {
      const startX = customX ?? width * (0.2 + Math.random() * 0.6)
      const targetY = height * (0.16 + Math.random() * 0.24)
      rockets.push({
        x: startX,
        y: height * 0.68,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(5.8 + Math.random() * 2.2),
        targetY,
        trail: [],
      })
    }

    const burst = (x, y, scale = 1) => {
      const palette = [
        [246, 224, 174], // champagne gold
        [255, 250, 238], // snow white
        [238, 86, 102],  // festive ruby red
        [114, 212, 148], // emerald glint
      ]
      const count = Math.floor((72 + Math.random() * 26) * scale)
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14
        const speed = (1.6 + Math.random() * 3.6) * scale
        const roll = Math.random()
        const color =
          roll < 0.48
            ? palette[0]
            : roll < 0.72
              ? palette[1]
              : roll < 0.9
                ? palette[2]
                : palette[3]
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.0085 + Math.random() * 0.0075,
          size: Math.random() * 1.9 + 0.7,
          color,
          trail: [],
        })
      }
    }

    // Immediate opening celebratory burst matching the video reveal
    launchRocket(width * 0.5)
    window.setTimeout(() => {
      if (active) launchRocket(width * 0.28)
    }, 650)
    window.setTimeout(() => {
      if (active) launchRocket(width * 0.74)
    }, 1150)

    let lastTime = performance.now()
    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.2)
      lastTime = now

      // Fade only our transparent fireworks canvas cleanly
      ctx.clearRect(0, 0, width, height)

      // Launch fireworks subtly while near top hero area
      spawnTimer += dt
      const nearTop = window.scrollY < height * 0.9
      if (nearTop && spawnTimer > 115) {
        spawnTimer = 0
        launchRocket()
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 10) r.trail.shift()

        r.x += r.vx * dt
        r.y += r.vy * dt
        r.vy *= 0.992

        // Draw rocket tail
        if (r.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(r.trail[0].x, r.trail[0].y)
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y)
          }
          ctx.strokeStyle = 'rgba(255, 240, 204, 0.55)'
          ctx.lineWidth = 1.6
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2)
        ctx.fillStyle = '#fff8e8'
        ctx.fill()

        if (r.y <= r.targetY || r.vy > -1.2) {
          burst(r.x, r.y, width < 520 ? 0.85 : 1.05)
          rockets.splice(i, 1)
        }
      }

      // Update spark particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 7) p.trail.shift()

        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vx *= 0.978
        p.vy = p.vy * 0.978 + 0.038 * dt
        p.life -= p.decay * dt

        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }

        const [cr, cg, cb] = p.color
        if (p.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(p.trail[0].x, p.trail[0].y)
          for (let j = 1; j < p.trail.length; j++) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y)
          }
          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(p.life * 0.42).toFixed(3)})`
          ctx.lineWidth = p.size * 0.72
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${p.life.toFixed(3)})`
        ctx.fill()
      }

      frameId = requestAnimationFrame(loop)
    }

    frameId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [active])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}

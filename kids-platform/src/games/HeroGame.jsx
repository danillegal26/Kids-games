import { useEffect, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './HeroGame.module.css'

const HERO_W   = 120
const HERO_H   = 150
const GRAVITY  = 0.5
const JUMP_VY  = -15
const BASE_SPD = 2.0

// Each building gets one of 4 color facades (sliced from tex_facades_color.png)
// The image is 4 panels wide: blue=0, yellow=1, teal=2, purple=3
// Also red facade = tex_facade_red.png
const FACADE_TYPES = ['red','blue','yellow','teal','purple']

function loadImg(src) {
  return new Promise(res => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => res(null)
    img.src = src
  })
}

function makeBld(x, canvasH, index) {
  const w    = 230 + Math.random() * 160
  const h    = 140 + Math.random() * 120
  const type = FACADE_TYPES[index % FACADE_TYPES.length]
  // beige roof for even, green for odd
  const roofType = index % 3 === 1 ? 'green' : 'beige'
  const hasTower = Math.random() > 0.55
  return { x, w, h, type, roofType, hasTower, topY: canvasH - h }
}

export default function HeroGame({ onBack }) {
  const canvasRef = useRef(null)
  const stateRef  = useRef(null)
  const rafRef    = useRef(null)
  const texRef    = useRef({})

  const [uiScore,    setUiScore]    = useState(0)
  const [showRetry,  setShowRetry]  = useState(false)
  const [retryScore, setRetryScore] = useState(0)
  const [loaded,     setLoaded]     = useState(false)

  function init(canvas) {
    const buildings = []
    let x = 0
    for (let i = 0; i < 10; i++) {
      const b = makeBld(x, canvas.height, i)
      buildings.push(b)
      x += b.w + (i === 0 ? 0 : 14 + Math.random() * 16)
    }
    const first = buildings[0]
    stateRef.current = {
      hero: { x: first.x + 40, y: first.topY - HERO_H, vy: 0, onGround: true },
      buildings,
      score: 0, fc: 0, speed: BASE_SPD, running: true,
      nextX: x, nextIdx: 10,
    }
    setUiScore(0)
    setShowRetry(false)
  }

  const jump = () => {
    const s = stateRef.current
    if (s?.hero.onGround && s.running) s.hero.vy = JUMP_VY
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      if (stateRef.current) {
        stateRef.current.buildings.forEach(b => { b.topY = canvas.height - b.h })
      }
    }

    // Load all textures
    Promise.all([
      loadImg('/tex_sky.png'),
      loadImg('/tex_facade_red.png'),
      loadImg('/tex_facades_color.png'),
      loadImg('/tex_rooftops.png'),
      loadImg('/tex_water_tower.png'),
      loadImg('/tex_hero_back.png'),
    ]).then(([sky, facadeRed, facadesColor, rooftops, waterTower, heroBack]) => {
      texRef.current = { sky, facadeRed, facadesColor, rooftops, waterTower, heroBack }
      resize()
      window.addEventListener('resize', resize)
      init(canvas)
      setLoaded(true)
    })

    const onKey = e => {
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump() }
    }
    window.addEventListener('keydown', onKey)

    let lastScoreFC = 0

    function drawFacade(ctx, b, tex) {
      const { x, w, h, type, topY } = b
      // pick source region
      if (type === 'red' && tex.facadeRed) {
        ctx.drawImage(tex.facadeRed, 0, 0, tex.facadeRed.width, tex.facadeRed.height,
          x, topY, w, h)
      } else if (tex.facadesColor) {
        // 4 panels: blue=0, yellow=1, teal=2, purple=3
        const panelIdx = { blue:0, yellow:1, teal:2, purple:3 }[type] ?? 0
        const pw = tex.facadesColor.width / 4
        ctx.drawImage(tex.facadesColor,
          panelIdx * pw, 0, pw, tex.facadesColor.height,
          x, topY, w, h)
      }
    }

    function drawRoof(ctx, b, tex) {
      const { x, w, topY, roofType } = b
      const rh = 32
      if (tex.rooftops) {
        // left half = beige, right half = green
        const srcX = roofType === 'green' ? tex.rooftops.width / 2 : 0
        const srcW = tex.rooftops.width / 2
        ctx.drawImage(tex.rooftops,
          srcX, 0, srcW, tex.rooftops.height,
          x, topY - rh, w, rh)
      } else {
        ctx.fillStyle = roofType === 'green' ? '#7cb342' : '#d4b896'
        ctx.fillRect(x, topY - rh, w, rh)
      }
      // subtle shadow under roof edge
      ctx.fillStyle = 'rgba(0,0,0,0.15)'
      ctx.fillRect(x, topY - rh, w, 5)
    }

    function drawWaterTower(ctx, b, tex) {
      if (!tex.waterTower || !b.hasTower) return
      const tw = 70, th = 90
      const tx = b.x + b.w - tw - 15
      const ty = b.topY - 32 - th
      ctx.drawImage(tex.waterTower, tx, ty, tw, th)
    }

    function tick() {
      const s   = stateRef.current
      const tex = texRef.current
      if (!s) { rafRef.current = requestAnimationFrame(tick); return }

      const W = canvas.width
      const H = canvas.height
      ctx.clearRect(0, 0, W, H)

      // Sky background
      if (tex.sky) {
        ctx.drawImage(tex.sky, 0, 0, W, H)
      } else {
        ctx.fillStyle = '#87CEEB'
        ctx.fillRect(0, 0, W, H)
      }

      if (!s.running) { rafRef.current = requestAnimationFrame(tick); return }

      s.fc++
      const spd = Math.min(s.speed + s.score * 0.04, 5.5)

      // Scroll
      s.buildings.forEach(b => {
        b.x -= spd
        b.topY = H - b.h
      })

      // Generate new buildings infinitely
      while (s.nextX - spd < W + 500) {
        const b = makeBld(s.nextX, H, s.nextIdx++)
        s.buildings.push(b)
        s.nextX += b.w + 14 + Math.random() * 16
      }
      s.nextX -= spd

      // Remove off-screen
      s.buildings = s.buildings.filter(b => b.x + b.w > -80)

      // Draw buildings back→front
      s.buildings.forEach(b => {
        drawFacade(ctx, b, tex)
        drawRoof(ctx, b, tex)
        drawWaterTower(ctx, b, tex)
      })

      // Hero physics
      const h = s.hero
      h.vy += GRAVITY
      h.y  += h.vy
      h.onGround = false

      s.buildings.forEach(b => {
        const heroR = h.x + HERO_W - 12
        const heroL = h.x + 12
        const heroB = h.y + HERO_H
        const bTop  = b.topY - 30   // top of roof

        if (heroR > b.x + 10 && heroL < b.x + b.w - 10) {
          if (heroB >= bTop && heroB <= bTop + h.vy + 10 && h.vy >= 0) {
            h.y = bTop - HERO_H
            h.vy = 0
            h.onGround = true
          }
        }
      })

      // Score
      if (h.onGround && s.fc - lastScoreFC > 38) {
        s.score++
        lastScoreFC = s.fc
        setUiScore(s.score)
      }

      // Fell off
      if (h.y > H + 80) {
        s.running = false
        setRetryScore(s.score)
        setShowRetry(true)
      }

      // Draw hero PNG
      const bobY = h.onGround ? Math.sin(s.fc * 0.2) * 3 : 0
      if (tex.heroBack) {
        ctx.drawImage(tex.heroBack, h.x, h.y + bobY, HERO_W, HERO_H)
      } else {
        ctx.font = '80px serif'
        ctx.fillText('🦸', h.x, h.y + bobY)
      }

      // Hint
      if (s.fc < 160) {
        ctx.save()
        ctx.font = `bold ${Math.min(20, W * 0.038)}px sans-serif`
        ctx.fillStyle = 'rgba(230,81,0,0.9)'
        ctx.textAlign = 'center'
        ctx.fillText('👆 Торкнись, щоб стрибнути!', W / 2, H - 28)
        ctx.restore()
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const restart = () => init(canvasRef.current)

  return (
    <div className={styles.screen}>
      <BackButton onClick={onBack} />
      <ScoreBar score={uiScore} />
      {!loaded && (
        <div className={styles.loading}>
          <div className={styles.loadingIcon}>🦸</div>
          <div className={styles.loadingText}>Завантаження...</div>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onPointerDown={jump}
      />
      {showRetry && (
        <div className={styles.overlay}>
          <div className={styles.overlayCloud}>☁️</div>
          <div className={styles.overlayStars}>{'⭐'.repeat(Math.min(retryScore, 10))}</div>
          <div className={styles.overlayMsg}>Молодець!</div>
          <button className={styles.retryBtn} onClick={restart}>🔄 Ще раз!</button>
        </div>
      )}
    </div>
  )
}

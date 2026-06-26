import { useEffect, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './HeroGame.module.css'

const HERO_SIZE  = 60
const GRAVITY    = 0.55
const JUMP_VY    = -14
const BASE_SPEED = 1.6
const BLD_COLORS = ['#7E57C2','#42A5F5','#66BB6A','#FF7043','#EC407A','#26C6DA','#FFA726']

function makeBuilding(x) {
  return {
    x,
    w: 120 + Math.random() * 100,
    h: 80  + Math.random() * 70,
    color: BLD_COLORS[Math.floor(Math.random() * BLD_COLORS.length)],
  }
}

export default function HeroGame({ onBack }) {
  const canvasRef = useRef(null)
  const stateRef  = useRef(null)
  const rafRef    = useRef(null)
  const [uiScore,    setUiScore]    = useState(0)
  const [showRetry,  setShowRetry]  = useState(false)
  const [retryScore, setRetryScore] = useState(0)

  /* ── init / restart ── */
  function init(canvas) {
    const buildings = []
    let x = 0
    while (x < canvas.width + 400) {
      const b = makeBuilding(x)
      buildings.push(b)
      x += b.w + (buildings.length === 1 ? 0 : 40 + Math.random() * 30)
    }
    const first = buildings[0]
    stateRef.current = {
      hero: {
        x:        first.x + first.w / 2 - HERO_SIZE / 2,
        y:        canvas.height - first.h - HERO_SIZE,
        vy:       0,
        onGround: true,
        frame:    0,
      },
      buildings,
      score:      0,
      frameCount: 0,
      running:    true,
    }
    setUiScore(0)
    setShowRetry(false)
  }

  /* ── jump ── */
  const jump = () => {
    const s = stateRef.current
    if (s && s.hero.onGround && s.running) {
      s.hero.vy = JUMP_VY
      s.hero.onGround = false
    }
  }

  /* ── draw helpers ── */
  function drawCloud(ctx, cx, cy, r) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ;[[0,0,0.65],[0.55,0,0.45],[-0.55,0,0.45],[0,-0.4,0.4]].forEach(([dx, dy, scale]) => {
      ctx.beginPath()
      ctx.arc(cx + dx * r, cy + dy * r, r * scale, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  /* ── game loop ── */
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      if (!stateRef.current) init(canvas)
    }
    resize()
    window.addEventListener('resize', resize)

    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump() }
    }
    window.addEventListener('keydown', onKey)

    const cloudPositions = [
      [80,  50, 55], [240, 35, 45], [420, 60, 60],
      [580, 40, 50], [720, 55, 40],
    ]

    let lastScoreFrame = 0

    function tick() {
      const s = stateRef.current
      if (!s) { rafRef.current = requestAnimationFrame(tick); return }

      const { hero, buildings } = s
      const W = canvas.width
      const H = canvas.height

      ctx.clearRect(0, 0, W, H)

      /* sky */
      const sky = ctx.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, '#90caf9')
      sky.addColorStop(1, '#e3f2fd')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, W, H)

      /* clouds */
      cloudPositions.forEach(([cx, cy, r]) => drawCloud(ctx, cx, cy, r))

      if (!s.running) { rafRef.current = requestAnimationFrame(tick); return }

      s.frameCount++
      const spd = Math.min(BASE_SPEED + s.score * 0.04, 6)

      /* scroll + spawn buildings */
      buildings.forEach(b => { b.x -= spd })
      const last = buildings[buildings.length - 1]
      if (last.x + last.w < W + 400) {
        buildings.push(makeBuilding(last.x + last.w + 40 + Math.random() * 35))
      }
      while (buildings.length > 0 && buildings[0].x + buildings[0].w < -60) {
        buildings.shift()
      }

      /* draw buildings */
      buildings.forEach(b => {
        const top = H - b.h
        ctx.fillStyle = b.color
        ctx.beginPath()
        ctx.roundRect(b.x, top, b.w, b.h, [10, 10, 0, 0])
        ctx.fill()

        /* windows */
        ctx.fillStyle = 'rgba(255,255,180,0.75)'
        const cols = Math.max(1, Math.floor((b.w - 20) / 32))
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < cols; c++) {
            ctx.fillRect(b.x + 10 + c * 30, top + 12 + r * 24, 16, 13)
          }
        }

        /* roof edge */
        ctx.fillStyle = 'rgba(0,0,0,0.12)'
        ctx.fillRect(b.x, top, b.w, 6)
      })

      /* hero physics */
      hero.vy += GRAVITY
      hero.y  += hero.vy
      hero.frame = Math.floor(s.frameCount / 8) % 2
      hero.onGround = false

      buildings.forEach(b => {
        const bTop = H - b.h
        const heroRight  = hero.x + HERO_SIZE - 8
        const heroLeft   = hero.x + 8
        const heroBottom = hero.y + HERO_SIZE

        if (heroRight > b.x + 5 && heroLeft < b.x + b.w - 5) {
          if (heroBottom >= bTop && heroBottom <= bTop + hero.vy + 5 && hero.vy >= 0) {
            hero.y       = bTop - HERO_SIZE
            hero.vy      = 0
            hero.onGround = true
          }
        }
      })

      /* score every ~40 frames while on ground */
      if (hero.onGround && s.frameCount - lastScoreFrame > 40) {
        s.score++
        lastScoreFrame = s.frameCount
        setUiScore(s.score)
      }

      /* fell off */
      if (hero.y > H + 60) {
        s.running = false
        setRetryScore(s.score)
        setShowRetry(true)
        rafRef.current = requestAnimationFrame(tick)
        return
      }

      /* draw hero */
      ctx.font = `${HERO_SIZE}px serif`
      ctx.textBaseline = 'top'
      ctx.fillText('🦸', hero.x, hero.y)

      /* hint for first ~3 s */
      if (s.frameCount < 150) {
        ctx.save()
        ctx.font = 'bold clamp(16px,4vw,22px) sans-serif'
        ctx.fillStyle = '#e65100'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText('👇 Натисни, щоб стрибнути!', W / 2, H - 150)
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

      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onPointerDown={jump}
      />

      <button
        className={styles.jumpBtn}
        onPointerDown={(e) => { e.stopPropagation(); jump() }}
        aria-label="Стрибок"
      >
        🦸 СТРИБОК!
      </button>

      {showRetry && (
        <div className={styles.overlay}>
          <div className={styles.overlayCloud}>☁️</div>
          <div className={styles.overlayStars}>
            {'⭐'.repeat(Math.min(retryScore, 10))}
          </div>
          <div className={styles.overlayMsg}>Ще раз!</div>
          <button className={styles.retryBtn} onClick={restart}>
            🔄 Знову!
          </button>
        </div>
      )}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './HeroGame.module.css'

function loadImg(src) {
  return new Promise(res => {
    const img = new Image()
    img.onload  = () => res(img)
    img.onerror = () => res(null)
    img.src = src
  })
}

// ── Perspective helpers ──────────────────────────────────────────────────────
// World: hero runs along Z axis. Buildings are platforms at various Z depths.
// Camera is fixed slightly above+behind hero.
// We project world coords → screen coords using simple perspective.

const CAM_Y   = 8      // camera height above rooftop level
const CAM_Z   = -6     // camera behind hero (hero is at z=0)
const FOV     = 420    // focal length in pixels (tune for feel)
const HORIZON = 0.38   // horizon as fraction of screen height

function project(wx, wy, wz, W, H) {
  // translate relative to camera
  const rz = wz - CAM_Z
  if (rz <= 0.01) return null
  const scale = FOV / rz
  const sx = W / 2 + wx * scale
  const sy = H * HORIZON + (wy - CAM_Y) * scale * -1   // y flipped
  return { sx, sy, scale }
}

// Building: worldX=center, worldZ=center, width, depth, height
// Roof surface: y=0 (ground level), hero lands on top (y=height)
// We draw only the FRONT FACE and TOP of each building

export default function HeroGame({ onBack }) {
  const canvasRef = useRef(null)
  const stateRef  = useRef(null)
  const rafRef    = useRef(null)
  const texRef    = useRef({})
  const [uiScore,    setUiScore]    = useState(0)
  const [showRetry,  setShowRetry]  = useState(false)
  const [retryScore, setRetryScore] = useState(0)
  const [loaded,     setLoaded]     = useState(false)

  // World units: 1 unit ≈ 1 meter
  // Buildings are ~14 units wide, depth ~10, height ~4-10
  // Hero runs at x=0, jumps between buildings separated by small gaps

  const FACADE_COLORS = ['#c0392b','#2980b9','#e67e22','#16a085','#8e44ad','#d35400']
  const ROOF_COLORS   = ['#d4b896','#7cb342','#b0bec5','#f9a825']

  function makeBuilding(z, idx) {
    const w   = 14 + Math.random() * 6
    const d   = 10 + Math.random() * 4
    const h   = 4  + Math.random() * 6
    const col = FACADE_COLORS[idx % FACADE_COLORS.length]
    const rof = ROOF_COLORS[idx % ROOF_COLORS.length]
    const hasTower = Math.random() > 0.5
    return { x: 0, z, w, d, h, col, rof, hasTower }
  }

  function initState() {
    // Place initial buildings along Z axis ahead of camera
    // Hero starts on first building
    const buildings = []
    let z = 8   // first building starts here
    for (let i = 0; i < 10; i++) {
      const b = makeBuilding(z, i)
      buildings.push(b)
      const gap = i === 0 ? 0 : 1.2 + Math.random() * 1.0
      z += b.d + gap
    }
    return {
      // Hero world position
      hero: {
        x: 0,
        y: buildings[0].h,   // standing on first roof
        z: buildings[0].z - buildings[0].d / 2 + 1,
        vy: 0,
        onGround: true,
      },
      buildings,
      score: 0,
      fc: 0,
      speed: 0.09,
      running: true,
      nextZ: z,
      nextIdx: 10,
    }
  }

  const jump = () => {
    const s = stateRef.current
    if (s?.hero.onGround && s.running) {
      s.hero.vy = 0.28
      s.hero.onGround = false
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }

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
      stateRef.current = initState()
      setLoaded(true)
    })

    const onKey = e => {
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump() }
    }
    window.addEventListener('keydown', onKey)

    function drawBuilding(ctx, b, W, H, tex) {
      const halfW = b.w / 2
      const halfD = b.d / 2

      // 4 corners of the front face (z = b.z - halfD = front face)
      const zFront = b.z - halfD
      const zBack  = b.z + halfD

      // Project front-face corners
      const tl = project(-halfW, b.h, zFront, W, H)   // top-left
      const tr = project( halfW, b.h, zFront, W, H)   // top-right
      const bl = project(-halfW, 0,   zFront, W, H)   // bot-left
      const br = project( halfW, 0,   zFront, W, H)   // bot-right

      if (!tl || !tr || !bl || !br) return
      if (br.sy < 0 && bl.sy < 0) return // behind horizon, skip

      // ── Front face ──────────────────────────────────────────────────────────
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(tl.sx, tl.sy)
      ctx.lineTo(tr.sx, tr.sy)
      ctx.lineTo(br.sx, br.sy)
      ctx.lineTo(bl.sx, bl.sy)
      ctx.closePath()

      // Draw facade texture clipped to this quad (approximated as rect then skewed)
      if (tex) {
        try {
          ctx.clip()
          const fw = tr.sx - tl.sx
          const fh = bl.sy - tl.sy
          ctx.drawImage(tex, tl.sx, tl.sy, fw, fh)
        } catch(e) {
          ctx.fillStyle = b.col
          ctx.fill()
        }
      } else {
        ctx.fillStyle = b.col
        ctx.fill()
      }
      ctx.restore()

      // Edge outline
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'
      ctx.lineWidth   = 1.5
      ctx.beginPath()
      ctx.moveTo(tl.sx, tl.sy)
      ctx.lineTo(tr.sx, tr.sy)
      ctx.lineTo(br.sx, br.sy)
      ctx.lineTo(bl.sx, bl.sy)
      ctx.closePath()
      ctx.stroke()

      // ── Roof top face ───────────────────────────────────────────────────────
      const rfTL = project(-halfW, b.h, zFront, W, H)
      const rfTR = project( halfW, b.h, zFront, W, H)
      const rfBL = project(-halfW, b.h, zBack,  W, H)
      const rfBR = project( halfW, b.h, zBack,  W, H)

      if (rfTL && rfTR && rfBL && rfBR) {
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(rfTL.sx, rfTL.sy)
        ctx.lineTo(rfTR.sx, rfTR.sy)
        ctx.lineTo(rfBR.sx, rfBR.sy)
        ctx.lineTo(rfBL.sx, rfBL.sy)
        ctx.closePath()

        if (tex) {
          // shade roof slightly darker
          ctx.fillStyle = b.rof + 'cc'
          ctx.fill()
          try {
            ctx.globalAlpha = 0.7
            ctx.clip()
            const rw = rfTR.sx - rfTL.sx
            const rh = rfBL.sy - rfTL.sy
            if (rw > 0 && rh > 0) {
              ctx.drawImage(tex, rfTL.sx, rfTL.sy, rw, rh)
            }
          } catch(e) {}
          ctx.globalAlpha = 1
        } else {
          ctx.fillStyle = b.rof
          ctx.fill()
        }
        ctx.restore()

        // Roof edge
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'
        ctx.lineWidth   = 1
        ctx.beginPath()
        ctx.moveTo(rfTL.sx, rfTL.sy)
        ctx.lineTo(rfTR.sx, rfTR.sy)
        ctx.lineTo(rfBR.sx, rfBR.sy)
        ctx.lineTo(rfBL.sx, rfBL.sy)
        ctx.closePath()
        ctx.stroke()
      }

      // ── Water tower on some buildings ───────────────────────────────────────
      if (b.hasTower && tex && rfTR) {
        const twSize = rfTR.scale * 3
        ctx.drawImage(texRef.current.waterTower,
          rfTR.sx - twSize * 0.8, rfTR.sy - twSize * 1.1, twSize * 0.9, twSize * 1.1)
      }
    }

    let lastScoreFC = 0

    function tick() {
      const s   = stateRef.current
      const tex = texRef.current
      if (!s) { rafRef.current = requestAnimationFrame(tick); return }

      const W = canvas.width
      const H = canvas.height

      ctx.clearRect(0, 0, W, H)

      // ── Sky ──────────────────────────────────────────────────────────────────
      if (tex.sky) {
        ctx.drawImage(tex.sky, 0, 0, W, H * HORIZON * 1.3)
      } else {
        const g = ctx.createLinearGradient(0,0,0,H*HORIZON)
        g.addColorStop(0,'#1565C0'); g.addColorStop(1,'#42A5F5')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H * HORIZON * 1.3)
      }

      // ── Ground (below horizon) ───────────────────────────────────────────────
      ctx.fillStyle = '#8B6914'
      ctx.fillRect(0, H * HORIZON, W, H)

      if (!s.running) { rafRef.current = requestAnimationFrame(tick); return }

      s.fc++
      const spd = Math.min(s.speed + s.score * 0.0008, 0.22)

      // Move hero forward
      const h = s.hero
      h.z += spd

      // Physics
      const GRAV = 0.012
      h.vy -= GRAV
      h.y  += h.vy
      h.onGround = false

      // Collision with buildings
      s.buildings.forEach(b => {
        const halfW = b.w / 2 - 0.3
        const halfD = b.d / 2
        // Hero footprint check
        if (Math.abs(h.x - b.x) < halfW && h.z > b.z - halfD - 0.3 && h.z < b.z + halfD) {
          if (h.y <= b.h + 0.05 && h.y >= b.h - 0.5 && h.vy <= 0) {
            h.y = b.h
            h.vy = 0
            h.onGround = true
          }
        }
      })

      // Fell below world
      if (h.y < -3) {
        s.running = false
        setRetryScore(s.score)
        setShowRetry(true)
      }

      // Score
      if (h.onGround && s.fc - lastScoreFC > 40) {
        s.score++
        lastScoreFC = s.fc
        setUiScore(s.score)
      }

      // Generate new buildings infinitely
      while (s.nextZ < h.z + 80) {
        const b = makeBuilding(s.nextZ, s.nextIdx++)
        s.buildings.push(b)
        const gap = 1.2 + Math.random() * 1.0
        s.nextZ += b.d + gap
      }

      // Remove far-behind buildings
      s.buildings = s.buildings.filter(b => b.z + b.d / 2 > h.z - 5)

      // ── Sort buildings back→front for correct painter's order ─────────────────
      const sorted = [...s.buildings].sort((a, b2) => b2.z - a.z)

      // Pick facade texture per building
      function getFacadeTex(b2) {
        if (b2.col === '#c0392b') return tex.facadeRed
        const map = { '#2980b9':0, '#e67e22':1, '#16a085':2, '#8e44ad':3 }
        const idx2 = map[b2.col] ?? 0
        return null  // use solid color for color variants (tex is sprite sheet)
      }

      // Draw buildings
      sorted.forEach(b2 => drawBuilding(ctx, b2, W, H, getFacadeTex(b2)))

      // ── Hero sprite ───────────────────────────────────────────────────────────
      const heroProj = project(h.x, h.y, h.z, W, H)
      if (heroProj && tex.heroBack) {
        const hSize  = heroProj.scale * 2.2
        const hW     = hSize * 0.9
        const hH     = hSize * 1.15
        const bobY   = h.onGround ? Math.sin(s.fc * 0.22) * (hSize * 0.04) : 0
        ctx.drawImage(tex.heroBack,
          heroProj.sx - hW / 2, heroProj.sy - hH + bobY, hW, hH)
      }

      // ── Hint ─────────────────────────────────────────────────────────────────
      if (s.fc < 160) {
        ctx.save()
        ctx.font      = `bold ${Math.min(20, W * 0.038)}px sans-serif`
        ctx.fillStyle = 'rgba(230,81,0,0.92)'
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

  const restart = () => { stateRef.current = initState(); setUiScore(0); setShowRetry(false) }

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
      <canvas ref={canvasRef} className={styles.canvas} onPointerDown={jump} />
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

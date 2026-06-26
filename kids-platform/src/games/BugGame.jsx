import { useState, useEffect, useRef, useCallback } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './BugGame.module.css'

const BUG_EMOJIS   = ['🐛','🐞','🐜','🦋','🐝','🪲','🐌']
const BUG_COUNT    = 5
const BUG_SPEED    = 0.022   /* % per ms */

let nextBugId = 0
function makeBug() {
  const angle = Math.random() * Math.PI * 2
  return {
    id:       nextBugId++,
    emoji:    BUG_EMOJIS[Math.floor(Math.random() * BUG_EMOJIS.length)],
    x:        8 + Math.random() * 80,
    y:        12 + Math.random() * 72,
    dx:       Math.cos(angle) * BUG_SPEED,
    dy:       Math.sin(angle) * BUG_SPEED,
    squishing: false,
  }
}

function StarFX({ x, y }) {
  return <div className={styles.starFx} style={{ left: x, top: y }}>✨</div>
}

export default function BugGame({ onBack }) {
  const [bugs,  setBugs]  = useState(() => Array.from({ length: BUG_COUNT }, makeBug))
  const [score, setScore] = useState(0)
  const [fx,    setFx]    = useState([])
  const bugsRef  = useRef([])
  const rafRef   = useRef(null)
  const lastRef  = useRef(performance.now())

  /* keep ref in sync */
  useEffect(() => { bugsRef.current = bugs }, [bugs])

  /* movement loop */
  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now - lastRef.current, 50)
      lastRef.current = now

      bugsRef.current = bugsRef.current.map(b => {
        if (b.squishing) return b
        let { x, y, dx, dy } = b
        x += dx * dt
        y += dy * dt
        if (x < 4  || x > 88) { dx = -dx; x = Math.max(4, Math.min(88, x)) }
        if (y < 8  || y > 80) { dy = -dy; y = Math.max(8, Math.min(80, y)) }
        return { ...b, x, y, dx, dy }
      })

      setBugs([...bugsRef.current])
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const squish = useCallback((id, bx, by) => {
    bugsRef.current = bugsRef.current.map(b => b.id === id ? { ...b, squishing: true } : b)
    setBugs([...bugsRef.current])
    setScore(s => s + 1)

    const fxId = Date.now() + Math.random()
    setFx(prev => [...prev, { id: fxId, x: `${bx}%`, y: `${by}vh` }])

    setTimeout(() => {
      setFx(prev => prev.filter(f => f.id !== fxId))
      const newBug = makeBug()
      bugsRef.current = bugsRef.current.map(b => b.id === id ? newBug : b)
      setBugs([...bugsRef.current])
    }, 480)
  }, [])

  return (
    <div className={styles.screen}>
      <BackButton onClick={onBack} />
      <ScoreBar score={score} />

      {bugs.map(b => (
        <button
          key={b.id}
          className={`${styles.bug} ${b.squishing ? styles.squishing : ''}`}
          style={{ left: `${b.x}%`, top: `${b.y}vh` }}
          onPointerDown={() => !b.squishing && squish(b.id, b.x, b.y)}
          aria-label="Давити комаху"
        >
          {b.emoji}
        </button>
      ))}

      {fx.map(f => <StarFX key={f.id} x={f.x} y={f.y} />)}
    </div>
  )
}

import { useState, useEffect, useRef, useCallback } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './BalloonGame.module.css'

const BALLOON_EMOJIS = ['🔴','🟡','🟢','🔵','🟣','🟠','🩷']
const BALLOON_COUNT  = 5

let nextId = 0
function makeBalloon() {
  return {
    id:      nextId++,
    emoji:   BALLOON_EMOJIS[Math.floor(Math.random() * BALLOON_EMOJIS.length)],
    x:       5 + Math.random() * 82,          /* % */
    y:       110 + Math.random() * 20,         /* vh – start below screen */
    speed:   0.035 + Math.random() * 0.055,   /* vh per ms */
    popping: false,
  }
}

function StarFX({ x, y }) {
  return <div className={styles.starFx} style={{ left: x, top: y }}>🎉</div>
}

export default function BalloonGame({ onBack }) {
  const [balloons, setBalloons] = useState(() => Array.from({ length: BALLOON_COUNT }, makeBalloon))
  const [score,    setScore]    = useState(0)
  const [fx,       setFx]       = useState([])
  const rafRef     = useRef(null)
  const lastRef    = useRef(performance.now())

  /* animation loop – float balloons upward */
  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now - lastRef.current, 50)
      lastRef.current = now

      setBalloons(prev => prev.map(b => {
        if (b.popping) return b
        const ny = b.y - b.speed * dt
        if (ny < -15) return { ...makeBalloon(), id: b.id }   /* recycle */
        return { ...b, y: ny }
      }))

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const pop = useCallback((id, bx, by) => {
    setBalloons(prev => prev.map(b => b.id === id ? { ...b, popping: true } : b))
    setScore(s => s + 1)

    const fxId = Date.now() + Math.random()
    setFx(prev => [...prev, { id: fxId, x: `${bx}%`, y: `${by}vh` }])

    setTimeout(() => {
      setFx(prev => prev.filter(f => f.id !== fxId))
      setBalloons(prev => prev.map(b => b.id === id ? { ...makeBalloon(), id: b.id } : b))
    }, 380)
  }, [])

  return (
    <div className={styles.screen}>
      <BackButton onClick={onBack} />
      <ScoreBar score={score} />

      {balloons.map(b => (
        <button
          key={b.id}
          className={`${styles.balloon} ${b.popping ? styles.popping : ''}`}
          style={{ left: `${b.x}%`, top: `${b.y}vh` }}
          onPointerDown={() => !b.popping && pop(b.id, b.x, b.y)}
          aria-label="Лопнути кульку"
        >
          {b.emoji}🎈
        </button>
      ))}

      {fx.map(f => <StarFX key={f.id} x={f.x} y={f.y} />)}
    </div>
  )
}

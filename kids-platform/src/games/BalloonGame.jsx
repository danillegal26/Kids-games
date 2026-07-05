import { useState, useEffect, useRef, useCallback } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './BalloonGame.module.css'

const COLORS = ['🔴','🟡','🟢','🔵','🟣','🟠','🩷','🟤']
const COUNT = 5

function playPop() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const buf = ac.createBuffer(1, ac.sampleRate * 0.15, ac.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random()*2-1) * Math.exp(-i / (ac.sampleRate*0.04))
    }
    const src = ac.createBufferSource()
    src.buffer = buf
    const g = ac.createGain()
    g.gain.setValueAtTime(0.6, 0)
    g.gain.exponentialRampToValueAtTime(0.001, 0.15)
    src.connect(g); g.connect(ac.destination)
    src.start()
  } catch(e) {}
}

let nid = 0
function makeBalloon() {
  return {
    id: nid++,
    emoji: COLORS[Math.floor(Math.random()*COLORS.length)],
    x: 5 + Math.random()*82,
    y: 115 + Math.random()*20,
    speed: 0.018 + Math.random()*0.025,
    scale: 1.4 + Math.random()*0.6,
    popping: false,
  }
}

function StarFX({ x, y }) {
  return <div className={styles.starFx} style={{left:x,top:y}}>🎉</div>
}

export default function BalloonGame({ onBack }) {
  const [balloons, setBalloons] = useState(() => Array.from({length:COUNT}, makeBalloon))
  const [score, setScore] = useState(0)
  const [fx, setFx] = useState([])
  const rafRef = useRef(null)
  const lastRef = useRef(performance.now())

  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now - lastRef.current, 50)
      lastRef.current = now
      setBalloons(prev => prev.map(b => {
        if (b.popping) return b
        const ny = b.y - b.speed * dt
        if (ny < -18) return { ...makeBalloon(), id: b.id }
        return { ...b, y: ny }
      }))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const pop = useCallback((id, bx, by) => {
    setBalloons(prev => prev.map(b => b.id===id ? {...b, popping:true} : b))
    setScore(s => s+1)
    playPop()
    const fid = Date.now()+Math.random()
    setFx(prev => [...prev, {id:fid, x:`${bx}%`, y:`${by}vh`}])
    setTimeout(() => {
      setFx(prev => prev.filter(f => f.id!==fid))
      setBalloons(prev => prev.map(b => b.id===id ? {...makeBalloon(), id:b.id} : b))
    }, 380)
  }, [])

  return (
    <div className={styles.screen}>
      <BackButton onClick={onBack} />
      <ScoreBar score={score} />
      {balloons.map(b => (
        <button key={b.id}
          className={`${styles.balloon} ${b.popping?styles.popping:''}`}
          style={{left:`${b.x}%`, top:`${b.y}vh`, fontSize:`clamp(3.5rem,${b.scale*9}vw,6rem)`}}
          onPointerDown={() => !b.popping && pop(b.id, b.x, b.y)}>
          {b.emoji}🎈
        </button>
      ))}
      {fx.map(f => <StarFX key={f.id} x={f.x} y={f.y}/>)}
    </div>
  )
}

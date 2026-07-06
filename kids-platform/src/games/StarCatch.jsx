import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

let sid = 0
function makeStar() {
  return {
    id: sid++,
    x: 5 + Math.random() * 88,
    y: -10,
    speed: 0.04 + Math.random() * 0.06,
    emoji: ['⭐','🌟','💫','✨'][Math.floor(Math.random()*4)],
  }
}

export default function StarCatch({ onBack }) {
  const [stars, setStars] = useState(() => Array.from({length:4}, makeStar))
  const [score, setScore] = useState(0)
  const [fx, setFx] = useState([])
  const rafRef = useRef(null)
  const lastRef = useRef(performance.now())

  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now-lastRef.current, 50); lastRef.current = now
      setStars(prev => prev.map(s => {
        const ny = s.y + s.speed * dt
        return ny > 110 ? {...makeStar(), id:s.id} : {...s, y:ny}
      }))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const catchStar = (id, sx, sy) => {
    try {
      const ac = new (window.AudioContext||window.webkitAudioContext)()
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = 880; g.gain.setValueAtTime(0.4,0)
      g.gain.exponentialRampToValueAtTime(0.001,0.3)
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.3)
    } catch(e) {}
    setScore(s => s+1)
    setStars(prev => prev.map(s => s.id===id ? {...makeStar(),id:s.id} : s))
    const fxId = Date.now()+Math.random()
    setFx(prev => [...prev, {id:fxId, x:`${sx}%`, y:`${sy}vh`}])
    setTimeout(() => setFx(prev => prev.filter(f => f.id!==fxId)), 700)
  }

  return (
    <div style={{
      position:'fixed', inset:0, overflow:'hidden',
      background:'linear-gradient(180deg,#0d1b4b 0%,#1a237e 60%,#283593 100%)',
      userSelect:'none',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed', top:14, right:14, background:'#f9a825',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.4rem', color:'#fff', fontFamily:'cursive', zIndex:200,
      }}>⭐ {score}</div>

      {/* Twinkling bg stars */}
      {Array.from({length:30}).map((_,i) => (
        <div key={i} style={{
          position:'absolute',
          left:`${Math.random()*100}%`, top:`${Math.random()*100}%`,
          fontSize:`${0.3+Math.random()*0.5}rem`,
          color:'rgba(255,255,255,0.3)', pointerEvents:'none',
        }}>✦</div>
      ))}

      {stars.map(s => (
        <button key={s.id} style={{
          position:'absolute', background:'none', border:'none',
          left:`${s.x}%`, top:`${s.y}vh`,
          fontSize:'clamp(3rem,10vw,5rem)', cursor:'pointer',
          filter:'drop-shadow(0 0 12px #FFD600)',
          transform:'translateX(-50%)',
          touchAction:'manipulation',
        }}
        onPointerDown={() => catchStar(s.id, s.x, s.y)}>
          {s.emoji}
        </button>
      ))}

      {fx.map(f => (
        <div key={f.id} style={{
          position:'absolute', left:f.x, top:f.y,
          fontSize:'2rem', pointerEvents:'none',
          animation:'starFloat 0.7s ease-out forwards',
        }}>🎉</div>
      ))}

      <div style={{
        position:'fixed', bottom:20, left:'50%', transform:'translateX(-50%)',
        fontSize:'1rem', color:'rgba(255,255,255,0.7)', fontFamily:'cursive',
        pointerEvents:'none',
      }}>👆 Натискай на зірки!</div>
    </div>
  )
}

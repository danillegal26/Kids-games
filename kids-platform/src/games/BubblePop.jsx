import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

let bid = 0
function makeBubble() {
  return {
    id: bid++,
    x: 5 + Math.random() * 85,
    y: 110,
    speed: 0.012 + Math.random() * 0.018,
    size: 70 + Math.random() * 60,
    popping: false,
  }
}

function playBubble() {
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(1200,0); o.frequency.exponentialRampToValueAtTime(400,0.12)
    o.type='sine'; g.gain.setValueAtTime(0.3,0); g.gain.exponentialRampToValueAtTime(0.001,0.12)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.12)
  } catch(e) {}
}

export default function BubblePop({ onBack }) {
  const [bubbles, setBubbles] = useState(() => Array.from({length:6}, makeBubble))
  const [score, setScore] = useState(0)
  const rafRef = useRef(null)
  const lastRef = useRef(performance.now())

  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now-lastRef.current,50); lastRef.current=now
      setBubbles(prev => prev.map(b => {
        if (b.popping) return b
        const ny = b.y - b.speed*dt
        return ny < -15 ? {...makeBubble(),id:b.id} : {...b,y:ny}
      }))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const pop = (id) => {
    playBubble(); setScore(s=>s+1)
    setBubbles(prev => prev.map(b => b.id===id ? {...b,popping:true} : b))
    setTimeout(() => setBubbles(prev => prev.map(b => b.id===id ? {...makeBubble(),id:b.id} : b)), 300)
  }

  return (
    <div style={{
      position:'fixed', inset:0, overflow:'hidden',
      background:'linear-gradient(180deg,#e3f2fd,#bbdefb)',
      userSelect:'none',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed', top:14, right:14, background:'#0288d1',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.4rem', color:'#fff', fontFamily:'cursive', zIndex:200,
      }}>💧 {score}</div>

      {bubbles.map(b => (
        <button key={b.id} onPointerDown={() => !b.popping && pop(b.id)}
          style={{
            position:'absolute',
            left:`${b.x}%`, top:`${b.y}vh`,
            width:b.size, height:b.size,
            marginLeft:-b.size/2,
            borderRadius:'50%', border:'none', cursor:'pointer',
            background:'radial-gradient(circle at 35% 35%,rgba(255,255,255,0.9),rgba(150,220,255,0.4))',
            boxShadow:`0 0 0 3px rgba(100,180,255,0.6), inset 0 0 ${b.size*0.3}px rgba(255,255,255,0.5)`,
            transform: b.popping ? 'scale(0)' : 'scale(1)',
            transition: b.popping ? 'transform 0.25s' : 'none',
            touchAction:'manipulation',
          }}/>
      ))}

      <div style={{
        position:'fixed', bottom:20, left:'50%', transform:'translateX(-50%)',
        fontSize:'1rem', color:'#1565c0', fontFamily:'cursive',
        pointerEvents:'none',
      }}>👆 Натискай на бульбашки!</div>
    </div>
  )
}

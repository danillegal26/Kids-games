import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const SCOOPS = ['🍓','🫐','🍋','🍈','🍒','🥭','🍑','🍇']
const TOPPINGS = ['🍫','🍰','🍪','🌈','⭐','🎀']

function playPlop() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(300, 0)
    o.frequency.exponentialRampToValueAtTime(150, 0.2)
    o.type = 'sine'
    g.gain.setValueAtTime(0.4, 0)
    g.gain.exponentialRampToValueAtTime(0.001, 0.25)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.25)
  } catch(e) {}
}

function playFanfare() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523,659,784,1047,1319].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = f; o.type = 'triangle'
      g.gain.setValueAtTime(0, i * 0.08)
      g.gain.linearRampToValueAtTime(0.35, i * 0.08 + 0.04)
      g.gain.exponentialRampToValueAtTime(0.001, i * 0.08 + 0.35)
      o.connect(g); g.connect(ac.destination)
      o.start(i * 0.08); o.stop(i * 0.08 + 0.35)
    })
  } catch(e) {}
}

function makeFalling() {
  return {
    id: Date.now() + Math.random(),
    emoji: SCOOPS[Math.floor(Math.random() * SCOOPS.length)],
    x: 20 + Math.random() * 60,
    y: -10,
    speed: 0.04 + Math.random() * 0.03,
  }
}

export default function IceCream({ onBack }) {
  const [stack, setStack] = useState([])
  const [falling, setFalling] = useState(() => [makeFalling()])
  const [done, setDone] = useState(false)
  const [stars, setStars] = useState([])
  const rafRef = useRef(null)
  const lastRef = useRef(performance.now())

  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now - lastRef.current, 50); lastRef.current = now
      setFalling(prev => prev.map(f => ({ ...f, y: f.y + f.speed * dt })))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const catchScoop = (id) => {
    if (done) return
    playPlop()
    const scoop = falling.find(f => f.id === id)
    if (!scoop) return

    const newStack = [...stack, scoop.emoji]
    setStack(newStack)
    setFalling(prev => prev.filter(f => f.id !== id).concat(makeFalling()))

    // Star burst
    const newStars = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i, x: 50, y: 70 - newStack.length * 8,
      angle: i / 6 * Math.PI * 2,
    }))
    setStars(newStars)
    setTimeout(() => setStars([]), 600)

    if (newStack.length >= 5) {
      playFanfare()
      setDone(true)
      setTimeout(() => { setStack([]); setDone(false); setFalling([makeFalling()]) }, 3000)
    }
  }

  const scoopY = (i) => 78 - i * 9

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      background:'linear-gradient(180deg,#fce4ec 0%,#fff9c4 60%,#e8f5e9 100%)',
      fontFamily:'cursive', userSelect:'none',
    }}>
      <BackButton onClick={onBack} />
      <div style={{
        position:'absolute', top:14, right:14, background:'#e91e63',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.3rem', color:'#fff',
      }}>🍦 {stack.length}/5</div>

      {/* Title */}
      <div style={{
        position:'absolute', top:20, left:'50%', transform:'translateX(-50%)',
        fontSize:'clamp(1.2rem,4vw,1.8rem)', color:'#ad1457', fontWeight:'bold',
      }}>🍦 Збери морозиво!</div>

      {/* Cup */}
      <div style={{
        position:'absolute', bottom:'5%', left:'50%', transform:'translateX(-50%)',
        fontSize:'clamp(4rem,12vw,7rem)', lineHeight:1, zIndex:1,
      }}>🥤</div>

      {/* Stack of scoops */}
      {stack.map((s, i) => (
        <div key={i} style={{
          position:'absolute', left:'50%', top:`${scoopY(i)}%`,
          transform:'translateX(-50%)',
          fontSize:'clamp(2.5rem,8vw,4rem)',
          filter:`drop-shadow(0 4px 6px rgba(0,0,0,0.2))`,
          animation: i === stack.length - 1 ? 'popIn 0.3s ease' : 'none',
          zIndex: 2,
        }}>{s}</div>
      ))}

      {/* Done decoration */}
      {done && (
        <>
          <div style={{position:'absolute',top:'15%',left:'50%',transform:'translateX(-50%)',
            fontSize:'clamp(2rem,6vw,3rem)',fontWeight:'bold',color:'#ad1457',
            animation:'bounce 0.5s ease-in-out infinite',}}>🎉 Готово! 🎉</div>
          {TOPPINGS.map((t,i)=>(
            <div key={i} style={{position:'absolute',
              left:`${15+i*14}%`,top:`${30+Math.sin(i)*10}%`,
              fontSize:'2rem',animation:`bounce ${0.5+i*0.1}s ease-in-out infinite`}}>{t}</div>
          ))}
        </>
      )}

      {/* Falling scoops */}
      {!done && falling.map(f => (
        <button key={f.id}
          onClick={() => catchScoop(f.id)}
          style={{
            position:'absolute', left:`${f.x}%`, top:`${f.y}vh`,
            background:'none', border:'none', cursor:'pointer',
            fontSize:'clamp(3rem,10vw,5rem)',
            transform:'translateX(-50%)',
            filter:'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
            animation:'bounce 1s ease-in-out infinite',
          }}>{f.emoji}</button>
      ))}

      {/* Stars */}
      {stars.map(s => (
        <div key={s.id} style={{
          position:'absolute',
          left:`calc(${s.x}% + ${Math.cos(s.angle)*60}px)`,
          top:`calc(${s.y}% + ${Math.sin(s.angle)*60}px)`,
          fontSize:'1.5rem', pointerEvents:'none',
          animation:'starFloat 0.6s ease-out forwards',
        }}>⭐</div>
      ))}
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const FLOWERS = [
  { bud: '🌱', bloom: '🌸', color: '#ff80ab' },
  { bud: '🌱', bloom: '🌻', color: '#ffd600' },
  { bud: '🌱', bloom: '🌺', color: '#ff1744' },
  { bud: '🌱', bloom: '🌷', color: '#e040fb' },
  { bud: '🌱', bloom: '🌼', color: '#ffff00' },
  { bud: '🌱', bloom: '💐', color: '#69f0ae' },
]

function playWater() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const buf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.15 * Math.sin(i / ac.sampleRate * 1200) * Math.exp(-i / (ac.sampleRate * 0.3))
    }
    const s = ac.createBufferSource(), g = ac.createGain()
    s.buffer = buf; s.connect(g); g.connect(ac.destination); s.start()
  } catch(e) {}
}

function playChime() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523,659,784,1047].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = f; o.type = 'sine'
      g.gain.setValueAtTime(0, i * 0.1)
      g.gain.linearRampToValueAtTime(0.3, i * 0.1 + 0.05)
      g.gain.exponentialRampToValueAtTime(0.001, i * 0.1 + 0.4)
      o.connect(g); g.connect(ac.destination)
      o.start(i * 0.1); o.stop(i * 0.1 + 0.4)
    })
  } catch(e) {}
}

function makeGarden() {
  return Array.from({ length: 6 }, (_, i) => ({
    id: i, ...FLOWERS[i],
    stage: 0, watering: false, bloomed: false,
    x: 10 + (i % 3) * 30, y: i < 3 ? 28 : 58,
    particles: [],
  }))
}

export default function MagicGarden({ onBack }) {
  const [flowers, setFlowers] = useState(makeGarden)
  const [butterflies, setButterflies] = useState([])
  const [rainbow, setRainbow] = useState(false)
  const [birds, setBirds] = useState(false)
  const [confetti, setConfetti] = useState([])
  const fc = useRef(0)
  const rafRef = useRef(null)

  const allBloomed = flowers.every(f => f.bloomed)

  useEffect(() => {
    if (allBloomed) {
      playChime()
      setRainbow(true)
      setBirds(true)
      const c = Array.from({ length: 30 }, (_, i) => ({
        id: i, x: Math.random() * 100, y: -5,
        color: ['#ff80ab','#ffd600','#69f0ae','#40c4ff','#ea80fc'][i % 5],
        speed: 0.5 + Math.random() * 1,
      }))
      setConfetti(c)
      setTimeout(() => {
        setFlowers(makeGarden())
        setRainbow(false); setBirds(false); setConfetti([])
        setButterflies([])
      }, 3500)
    }
  }, [allBloomed])

  useEffect(() => {
    const tick = () => {
      fc.current++
      setButterflies(prev => prev.map(b => ({
        ...b,
        x: b.x + Math.sin(fc.current * 0.05 + b.id) * 0.3,
        y: b.y + Math.cos(fc.current * 0.04 + b.id) * 0.2,
      })).filter(b => b.x > -5 && b.x < 105 && b.y > 0 && b.y < 90))
      setConfetti(prev => prev.map(c => ({ ...c, y: c.y + c.speed })).filter(c => c.y < 110))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const water = (id) => {
    playWater()
    setFlowers(prev => prev.map(f => {
      if (f.id !== id || f.bloomed) return f
      const newStage = f.stage + 1
      const bloomed = newStage >= 3
      if (bloomed) {
        setButterflies(bfs => [...bfs, {
          id: Date.now(), x: f.x + Math.random() * 10 - 5,
          y: f.y - 10, emoji: ['🦋','🐝','🌟'][Math.floor(Math.random()*3)]
        }])
      }
      return { ...f, stage: newStage, bloomed, watering: true }
    }))
    setTimeout(() => {
      setFlowers(prev => prev.map(f => f.id === id ? { ...f, watering: false } : f))
    }, 600)
  }

  const getEmoji = (f) => {
    if (f.bloomed) return f.bloom
    if (f.stage === 2) return '🌿'
    if (f.stage === 1) return '🌱'
    return '🟫'
  }

  const getSize = (f) => {
    const base = 3.5
    return base + f.stage * 1.2
  }

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      background: rainbow
        ? 'linear-gradient(180deg,#ffe0f0 0%,#fff9c4 30%,#e0f7fa 60%,#e8f5e9 100%)'
        : 'linear-gradient(180deg,#87CEEB 0%,#e0f7fa 50%,#a5d6a7 80%,#4caf50 100%)',
      transition: 'background 1s',
      fontFamily: 'cursive', userSelect: 'none',
    }}>
      <BackButton onClick={onBack} />
      <div style={{
        position:'absolute', top:14, right:14, background:'#43a047',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.3rem', color:'#fff', boxShadow:'0 4px 12px rgba(0,0,0,0.2)'
      }}>🌸 {flowers.filter(f=>f.bloomed).length}/{flowers.length}</div>

      {/* Rainbow */}
      {rainbow && (
        <div style={{
          position:'absolute', top:'5%', left:'5%', width:'90%', height:'45%',
          borderRadius:'50% 50% 0 0', border:'none',
          background:'linear-gradient(180deg,#ff000033,#ff800033,#ffff0033,#00ff0033,#0000ff33,#8000ff33)',
          animation:'fadeIn 1s ease',
        }}/>
      )}

      {/* Birds */}
      {birds && ['🐦','🐧','🦜'].map((b, i) => (
        <div key={i} style={{
          position:'absolute', fontSize:'2.5rem',
          top: `${10 + i*8}%`, left: `${20 + i*25}%`,
          animation:'bounce 1s ease-in-out infinite',
          animationDelay: `${i*0.3}s`,
        }}>{b}</div>
      ))}

      {/* Watering can hint */}
      <div style={{
        position:'absolute', bottom:'5%', left:'50%', transform:'translateX(-50%)',
        fontSize:'clamp(2.5rem,8vw,4rem)', pointerEvents:'none',
        animation:'bounce 2s ease-in-out infinite',
      }}>🪣</div>

      {/* Flowers */}
      {flowers.map(f => (
        <button key={f.id} onClick={() => water(f.id)}
          style={{
            position:'absolute',
            left:`${f.x}%`, top:`${f.y}%`,
            transform: `translateX(-50%) scale(${f.watering ? 1.3 : 1})`,
            transition:'transform 0.3s',
            background:'none', border:'none', cursor:'pointer',
            fontSize:`clamp(2rem,${getSize(f)}vw,${getSize(f)+1}rem)`,
            filter: f.bloomed ? `drop-shadow(0 0 12px ${f.color})` : 'none',
            animation: f.bloomed ? 'bounce 2s ease-in-out infinite' : 'none',
          }}>
          {getEmoji(f)}
          {f.watering && (
            <div style={{
              position:'absolute', top:'-30px', left:'50%', transform:'translateX(-50%)',
              fontSize:'1.5rem', pointerEvents:'none',
            }}>💧</div>
          )}
        </button>
      ))}

      {/* Butterflies */}
      {butterflies.map(b => (
        <div key={b.id} style={{
          position:'absolute', left:`${b.x}%`, top:`${b.y}%`,
          fontSize:'2rem', pointerEvents:'none',
          animation:'bounce 1s ease-in-out infinite',
        }}>{b.emoji}</div>
      ))}

      {/* Confetti */}
      {confetti.map(c => (
        <div key={c.id} style={{
          position:'absolute', left:`${c.x}%`, top:`${c.y}vh`,
          width:10, height:10, borderRadius:2,
          background:c.color, pointerEvents:'none',
        }}/>
      ))}
    </div>
  )
}

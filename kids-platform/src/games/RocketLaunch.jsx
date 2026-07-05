import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

function playBeep(freq) {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.value = freq; o.type = 'sine'
    g.gain.setValueAtTime(0.4, 0); g.gain.exponentialRampToValueAtTime(0.001, 0.4)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.4)
  } catch(e) {}
}

function playLaunch() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const buf = ac.createBuffer(1, ac.sampleRate*0.8, ac.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random()*2-1) * 0.4 * Math.exp(-i/(ac.sampleRate*0.5))
    }
    const s = ac.createBufferSource(), g = ac.createGain()
    s.buffer = buf; g.gain.setValueAtTime(0.6, 0)
    s.connect(g); g.connect(ac.destination); s.start()
  } catch(e) {}
}

const STAGES = [
  { label:'⛽ Заправити!', color:'#ff8f00', done:'Заправлено!' },
  { label:'🔋 Зарядити!',  color:'#1e88e5', done:'Заряджено!' },
  { label:'🚀 ПУСК!',     color:'#e53935', done:'Поїхали!' },
]

export default function RocketLaunch({ onBack }) {
  const [stage, setStage]     = useState(0)
  const [launched, setLaunched] = useState(false)
  const [rocketY, setRocketY]   = useState(0)
  const [stars, setStars]       = useState([])
  const [confetti, setConfetti] = useState([])
  const [countdown, setCountdown] = useState(null)

  const tap = () => {
    if (launched) return
    if (stage < 2) {
      playBeep(440 + stage*220)
      const ns = Array.from({length:5},(_,i)=>({
        id:Date.now()+i,
        x: 40+Math.random()*20, y: 30+Math.random()*20,
      }))
      setStars(ns); setTimeout(()=>setStars([]), 600)
      setStage(s => s+1)
    } else {
      // countdown
      playBeep(880)
      setCountdown(3)
    }
  }

  useEffect(() => {
    if (countdown === null) return
    if (countdown > 0) {
      playBeep(440+countdown*110)
      const t = setTimeout(() => setCountdown(c => c-1), 700)
      return () => clearTimeout(t)
    } else {
      // LAUNCH!
      playLaunch()
      setLaunched(true)
      setCountdown(null)
      // confetti
      const cf = Array.from({length:40},(_,i)=>({
        id:i, x:Math.random()*100, y:-5,
        color:['#ff80ab','#ffd600','#69f0ae','#40c4ff','#ea80fc'][i%5],
        speed:0.6+Math.random()*1.5,
      }))
      setConfetti(cf)

      // animate rocket going up
      let y = 0
      const interval = setInterval(() => {
        y -= 1.5
        setRocketY(y)
        if (y < -120) clearInterval(interval)
      }, 16)

      setTimeout(() => {
        setLaunched(false); setStage(0); setRocketY(0); setConfetti([])
      }, 4000)
    }
  }, [countdown])

  const cur = STAGES[Math.min(stage, 2)]

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      userSelect:'none', fontFamily:'cursive', cursor:'pointer',
    }} onClick={tap}>
      {/* Space bg */}
      <img src="/tex_space_bg.png" style={{
        position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover'
      }}/>

      <BackButton onClick={onBack}/>
      <div style={{
        position:'absolute', top:14, right:14,
        background:'#1565c0', border:'3px solid #fff', borderRadius:50,
        padding:'8px 20px', fontSize:'1.3rem', color:'#fff',
        boxShadow:'0 4px 12px rgba(0,0,0,0.3)'
      }}>🚀 {stage}/3</div>

      {/* Rocket */}
      <div style={{
        position:'absolute', left:'50%', bottom:'10%',
        transform:`translateX(-50%) translateY(${rocketY}%)`,
        transition: launched ? 'transform 0.1s linear' : 'none',
        width:'clamp(140px,35vw,220px)',
        filter:'drop-shadow(0 8px 20px rgba(255,150,0,0.5))',
      }}>
        <img src="/tex_rocket.png" style={{width:'100%', objectFit:'contain'}}/>
        {/* Flame */}
        {(launched || countdown !== null) && (
          <div style={{
            position:'absolute', bottom:'-20%', left:'50%',
            transform:'translateX(-50%)',
            fontSize:'clamp(2rem,8vw,4rem)',
            animation:'bounce 0.2s ease-in-out infinite',
          }}>🔥</div>
        )}
      </div>

      {/* Stage indicators */}
      <div style={{
        position:'absolute', bottom:'3%', left:'50%', transform:'translateX(-50%)',
        display:'flex', gap:12,
      }}>
        {STAGES.map((s,i) => (
          <div key={i} style={{
            width:16, height:16, borderRadius:'50%',
            background: i < stage ? '#69f0ae' : i === stage ? '#fff' : 'rgba(255,255,255,0.3)',
            border:'2px solid rgba(255,255,255,0.6)',
            boxShadow: i < stage ? '0 0 8px #69f0ae' : 'none',
          }}/>
        ))}
      </div>

      {/* Countdown */}
      {countdown !== null && countdown > 0 && (
        <div style={{
          position:'absolute', top:'20%', left:'50%', transform:'translateX(-50%)',
          fontSize:'clamp(4rem,15vw,8rem)', color:'#FFD600', fontWeight:'bold',
          textShadow:'0 0 30px #FFD600',
          animation:'popIn 0.3s ease',
        }}>{countdown}</div>
      )}

      {/* Button */}
      {!launched && countdown === null && (
        <div style={{
          position:'absolute', top:'8%', left:'50%', transform:'translateX(-50%)',
          background: cur.color, border:'4px solid #fff', borderRadius:50,
          padding:'14px 32px', fontSize:'clamp(1.2rem,4vw,1.8rem)',
          color:'#fff', fontWeight:'bold', textAlign:'center',
          boxShadow:`0 6px 20px ${cur.color}88`,
          animation:'bounce 1s ease-in-out infinite',
        }}>{cur.label}</div>
      )}

      {/* Stars fx */}
      {stars.map(s => (
        <div key={s.id} style={{
          position:'absolute', left:`${s.x}%`, top:`${s.y}%`,
          fontSize:'2rem', pointerEvents:'none',
          animation:'starFloat 0.6s ease-out forwards',
        }}>⭐</div>
      ))}

      {/* Confetti */}
      {confetti.map(c => (
        <div key={c.id} style={{
          position:'absolute', left:`${c.x}%`, top:`${c.y}vh`,
          width:10, height:10, borderRadius:2, background:c.color, pointerEvents:'none',
        }}/>
      ))}
    </div>
  )
}

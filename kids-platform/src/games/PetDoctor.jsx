import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const PETS = [
  { img:'/tex_puppy.png', name:'Гав-Гав', color:'#ff8f00' },
  { img:'/tex_bunny.png', name:'Пухнастик', color:'#e91e63' },
]

const STEPS = [
  { id:'bandage', action:'Зніми пластир', emoji:'🩹', done:'Прибрано!' },
  { id:'medicine','action':'Дай ліки',   emoji:'💊', done:'Дано!' },
  { id:'hug',     'action':'Обійми!',    emoji:'🤗', done:'Обнято!' },
]

function playHeal() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523,659,784].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = f; o.type = 'sine'
      g.gain.setValueAtTime(0, i*0.1); g.gain.linearRampToValueAtTime(0.3, i*0.1+0.05)
      g.gain.exponentialRampToValueAtTime(0.001, i*0.1+0.3)
      o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.3)
    })
  } catch(e) {}
}

function playHappy() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523,659,784,1047,1319].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = f; o.type = 'triangle'
      g.gain.setValueAtTime(0,i*0.08); g.gain.linearRampToValueAtTime(0.35,i*0.08+0.04)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.08+0.4)
      o.connect(g); g.connect(ac.destination); o.start(i*0.08); o.stop(i*0.08+0.4)
    })
  } catch(e) {}
}

export default function PetDoctor({ onBack }) {
  const [petIdx, setPetIdx] = useState(0)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [happy, setHappy] = useState(false)
  const [stars, setStars] = useState([])
  const [confetti, setConfetti] = useState([])
  const [score, setScore] = useState(0)

  const pet = PETS[petIdx]
  const cur = STEPS[step]

  const doStep = () => {
    if (done) return
    playHeal()
    const newStep = step + 1
    setScore(s => s+1)
    const ns = Array.from({length:6},(_,i)=>({
      id:Date.now()+i,
      x:40+Math.random()*20, y:30+Math.random()*20,
    }))
    setStars(ns); setTimeout(()=>setStars([]),700)

    if (newStep >= STEPS.length) {
      playHappy()
      setDone(true)
      setHappy(true)
      const cf = Array.from({length:30},(_,i)=>({
        id:i, x:Math.random()*100, y:-5,
        color:['#ff80ab','#ffd600','#69f0ae','#40c4ff','#ea80fc'][i%5],
        speed:0.5+Math.random()*1.2,
      }))
      setConfetti(cf)
      setTimeout(() => {
        setStep(0); setDone(false); setHappy(false); setConfetti([])
        setPetIdx(p => (p+1) % PETS.length)
      }, 3500)
    } else {
      setStep(newStep)
    }
  }

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      background:'linear-gradient(180deg,#e3f2fd 0%,#f3e5f5 100%)',
      userSelect:'none', fontFamily:'cursive', display:'flex',
      flexDirection:'column', alignItems:'center', justifyContent:'center',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'absolute', top:14, right:14,
        background:pet.color, border:'3px solid #fff', borderRadius:50,
        padding:'8px 20px', fontSize:'1.3rem', color:'#fff',
      }}>❤️ {score}</div>

      {/* Pet */}
      <div style={{
        marginTop:60,
        width:'clamp(180px,45vw,280px)', height:'clamp(180px,45vw,280px)',
        position:'relative',
        animation: happy ? 'bounce 0.5s ease-in-out infinite' : 'none',
        filter: happy ? `drop-shadow(0 0 20px ${pet.color})` : 'none',
        transition:'filter 0.5s',
      }}>
        <img src={pet.img} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
        {/* Sad indicator if not done */}
        {!done && step === 0 && (
          <div style={{
            position:'absolute', top:-10, right:-10,
            fontSize:'2rem', animation:'bounce 1s ease-in-out infinite',
          }}>😢</div>
        )}
        {done && (
          <div style={{
            position:'absolute', top:-10, right:-10, fontSize:'2.5rem',
            animation:'bounce 0.5s ease-in-out infinite',
          }}>😄</div>
        )}
      </div>

      {/* Pet name */}
      <div style={{
        fontSize:'clamp(1.2rem,4vw,1.8rem)', color:'#6a1b9a',
        fontWeight:'bold', marginTop:8,
      }}>{pet.name}</div>

      {/* Step progress */}
      <div style={{display:'flex', gap:10, marginTop:12}}>
        {STEPS.map((s,i) => (
          <div key={i} style={{
            width:14, height:14, borderRadius:'50%',
            background: i < step ? '#69f0ae' : i===step ? pet.color : '#e0e0e0',
            border: '2px solid rgba(0,0,0,0.15)',
            boxShadow: i < step ? '0 0 8px #69f0ae' : 'none',
          }}/>
        ))}
      </div>

      {/* Action button */}
      {!done && (
        <button onClick={doStep} style={{
          marginTop:24,
          background: `linear-gradient(145deg,${pet.color},${pet.color}cc)`,
          color:'#fff', border:'4px solid #fff', borderRadius:50,
          padding:'clamp(14px,3vw,20px) clamp(28px,6vw,50px)',
          fontSize:'clamp(1.3rem,4.5vw,2rem)',
          cursor:'pointer', fontFamily:'cursive', fontWeight:'bold',
          boxShadow:`0 8px 22px ${pet.color}66`,
          animation:'bounce 1.2s ease-in-out infinite',
        }}>{cur.emoji} {cur.action}</button>
      )}

      {done && (
        <div style={{
          marginTop:20, fontSize:'clamp(1.4rem,5vw,2.2rem)',
          fontWeight:'bold', color:pet.color,
          animation:'bounce 0.5s ease-in-out infinite',
        }}>🎉 Одужав! Дякую, лікарю!</div>
      )}

      {/* Stars */}
      {stars.map(s => (
        <div key={s.id} style={{
          position:'absolute', left:`${s.x}%`, top:`${s.y}%`,
          fontSize:'1.8rem', pointerEvents:'none',
          animation:'starFloat 0.7s ease-out forwards',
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

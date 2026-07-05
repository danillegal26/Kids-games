import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const STAGES = ['🌱','🌿','🌸','🌺']

export default function FlowerGrow({ onBack }) {
  const [pots, setPots] = useState(() => Array.from({length:6}, ()=>({stage:0})))
  const [score, setScore] = useState(0)

  const water = (i) => {
    setPots(prev => {
      const next = [...prev]
      if (next[i].stage < 3) {
        next[i] = {...next[i], stage: next[i].stage+1}
        setScore(s=>s+1)
        try {
          const ac = new (window.AudioContext||window.webkitAudioContext)()
          const o = ac.createOscillator(), g = ac.createGain()
          o.frequency.value = 440 + next[i].stage*110; o.type='sine'
          g.gain.setValueAtTime(0.3,0); g.gain.exponentialRampToValueAtTime(0.001,0.3)
          o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.3)
        } catch(e) {}
      }
      return next
    })
  }

  return (
    <div style={{
      position:'fixed', inset:0, overflow:'hidden',
      background:'linear-gradient(180deg,#e8f5e9,#c8e6c9)',
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', gap:20, padding:'70px 16px 20px',
      fontFamily:'cursive',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed', top:14, right:14, background:'#d81b60',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.4rem', color:'#fff', zIndex:200,
      }}>🌸 {score}</div>

      <div style={{fontSize:'1.2rem', color:'#2e7d32', fontWeight:'bold'}}>
        💧 Натискай щоб поливати!
      </div>

      <div style={{
        display:'grid', gridTemplateColumns:'repeat(3,1fr)',
        gap:14, width:'100%', maxWidth:420,
      }}>
        {pots.map((p,i) => (
          <button key={i} onClick={()=>water(i)} style={{
            background:'rgba(255,255,255,0.85)',
            border:'3px solid #a5d6a7', borderRadius:20,
            padding:'14px 8px', display:'flex', flexDirection:'column',
            alignItems:'center', gap:4, cursor: p.stage<3 ? 'pointer' : 'default',
            boxShadow:'0 6px 18px rgba(0,0,0,0.1)',
            transform: `scale(${1+p.stage*0.04})`,
            transition:'transform 0.3s', fontFamily:'inherit',
          }}>
            <span style={{fontSize:'clamp(2.5rem,9vw,4rem)', lineHeight:1}}>
              {STAGES[p.stage]}
            </span>
            <span style={{fontSize:'0.75rem', color:'#558b2f'}}>
              {'💧'.repeat(p.stage)}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

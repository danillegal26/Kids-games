import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const TOPPINGS = [
  { id:'sauce',  emoji:'🍅', label:'Соус',   color:'#e53935' },
  { id:'cheese', emoji:'🧀', label:'Сир',    color:'#f9a825' },
  { id:'mush',   emoji:'🍄', label:'Гриби',  color:'#795548' },
  { id:'pepper', emoji:'🌶️', label:'Перець', color:'#43a047' },
  { id:'olive',  emoji:'🫒', label:'Оливки', color:'#37474f' },
  { id:'meat',   emoji:'🥩', label:'М\'ясо', color:'#d32f2f' },
]

function playPlop() {
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(400,0); o.frequency.exponentialRampToValueAtTime(200,0.2)
    o.type='sine'; g.gain.setValueAtTime(0.4,0); g.gain.exponentialRampToValueAtTime(0.001,0.25)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.25)
  } catch(e){}
}
function playFanfare() {
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)()
    ;[523,659,784,1047].forEach((f,i)=>{
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=f; o.type='triangle'
      g.gain.setValueAtTime(0,i*0.1); g.gain.linearRampToValueAtTime(0.35,i*0.1+0.05)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.1+0.4)
      o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.4)
    })
  } catch(e){}
}

let tid=0
export default function PizzaMaker({ onBack }) {
  const [placed, setPlaced] = useState([])
  const [done, setDone]     = useState(false)

  const add = (t) => {
    if (done) return
    playPlop()
    const angle = Math.random()*Math.PI*2
    const r = 18+Math.random()*28
    const item = { ...t, key:tid++, px:50+Math.cos(angle)*r, py:50+Math.sin(angle)*r }
    const next = [...placed, item]
    setPlaced(next)
    if (next.length >= 5) {
      playFanfare(); setDone(true)
      setTimeout(()=>{ setPlaced([]); setDone(false) }, 3500)
    }
  }

  return (
    <div style={{ position:'fixed', inset:0, overflow:'hidden', userSelect:'none',
      background:'linear-gradient(135deg,#fff3e0,#ffcc80,#ffe0b2)', fontFamily:'cursive' }}>
      <BackButton onClick={onBack}/>
      <div style={{ position:'fixed',top:14,right:14,zIndex:200,
        background:'#e53935',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff' }}>🍕 {placed.length}/5</div>

      {!done && <div style={{ position:'fixed',top:16,left:'50%',transform:'translateX(-50%)',
        background:'rgba(255,255,255,0.95)',borderRadius:30,padding:'8px 22px',
        fontSize:'1rem',color:'#e53935',fontWeight:'bold',zIndex:200,whiteSpace:'nowrap' }}>
        👆 Додавай начинки!</div>}

      {/* Kitchen counter */}
      <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%' }} viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
        {/* Wooden table */}
        <rect x="0" y="0" width="800" height="600" fill="#e6a855"/>
        <rect x="0" y="0" width="800" height="600" fill="url(#wood)"/>
        <defs>
          <pattern id="wood" x="0" y="0" width="60" height="600" patternUnits="userSpaceOnUse">
            <rect width="60" height="600" fill="none"/>
            <line x1="10" y1="0" x2="10" y2="600" stroke="rgba(0,0,0,0.07)" strokeWidth="8"/>
            <line x1="35" y1="0" x2="35" y2="600" stroke="rgba(0,0,0,0.05)" strokeWidth="5"/>
          </pattern>
        </defs>
        {/* Cutting board */}
        <ellipse cx="400" cy="300" rx="220" ry="220" fill="#c8862a"/>
        <ellipse cx="400" cy="300" rx="210" ry="210" fill="#dea84a"/>
        {/* Pizza base */}
        <circle cx="400" cy="300" r="170" fill="#f5d26a"/>
        <circle cx="400" cy="300" r="155" fill={done?'#e53935':'#fff3cd'}/>
        {/* Crust */}
        <circle cx="400" cy="300" r="170" fill="none" stroke="#e8a745" strokeWidth="20"/>
      </svg>

      {/* Pizza toppings */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
        {placed.map(p=>(
          <div key={p.key} style={{
            position:'absolute', left:`${p.px}%`, top:`${p.py}%`,
            transform:'translate(-50%,-50%)',
            fontSize:'clamp(1.5rem,5vw,2.5rem)',
            animation:'popIn 0.3s ease',
          }}>{p.emoji}</div>
        ))}
        {done && (
          <div style={{ position:'absolute',left:'50%',top:'46%',
            transform:'translate(-50%,-50%)',fontSize:'3rem',
            animation:'bounce 0.5s ease-in-out infinite', filter:'drop-shadow(0 0 12px #FFD600)' }}>
            😄
          </div>
        )}
      </div>

      {done && <div style={{ position:'fixed',top:'8%',left:'50%',transform:'translateX(-50%)',
        zIndex:200,fontSize:'clamp(1.4rem,5vw,2rem)',fontWeight:'bold',color:'#fff',
        background:'rgba(229,57,53,0.95)',padding:'12px 28px',borderRadius:20,
        animation:'bounce 0.6s ease-in-out infinite',textAlign:'center' }}>
        🍕 Смачна піца! 🎉</div>}

      {/* Topping buttons */}
      {!done && <div style={{ position:'fixed',bottom:'2%',left:'50%',
        transform:'translateX(-50%)',zIndex:200,
        display:'flex',gap:8,flexWrap:'wrap',justifyContent:'center',maxWidth:'96%' }}>
        {TOPPINGS.map(t=>(
          <button key={t.id} onClick={()=>add(t)} style={{
            background:'rgba(255,255,255,0.96)',border:`3px solid ${t.color}`,
            borderRadius:18,padding:'8px 12px',cursor:'pointer',fontFamily:'cursive',
            fontSize:'clamp(1rem,3.5vw,1.4rem)',
            boxShadow:'0 4px 12px rgba(0,0,0,0.2)',display:'flex',
            flexDirection:'column',alignItems:'center',gap:2,
          }}>
            <span>{t.emoji}</span>
            <span style={{fontSize:'0.65rem',color:'#555'}}>{t.label}</span>
          </button>
        ))}
      </div>}
    </div>
  )
}

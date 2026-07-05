import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const DECORATIONS = [
  { id:'star_y',  emoji:'⭐', label:'Зірка',   color:'#FFD600' },
  { id:'heart_p', emoji:'💗', label:'Серце',   color:'#e91e63' },
  { id:'star_b',  emoji:'🔵', label:'Зірка',   color:'#1e88e5' },
  { id:'candy',   emoji:'🍬', label:'Цукерка', color:'#e53935' },
  { id:'flower',  emoji:'🌸', label:'Квітка',  color:'#f06292' },
  { id:'rainbow', emoji:'🌈', label:'Веселка', color:'#ff7043' },
]

function playDecorate() {
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.value = 600 + Math.random()*400; o.type='sine'
    g.gain.setValueAtTime(0.3,0); g.gain.exponentialRampToValueAtTime(0.001,0.2)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.2)
  } catch(e) {}
}

function playDone() {
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)()
    ;[523,659,784,1047].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value=f; o.type='triangle'
      g.gain.setValueAtTime(0,i*0.1); g.gain.linearRampToValueAtTime(0.35,i*0.1+0.05)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.1+0.4)
      o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.4)
    })
  } catch(e) {}
}

let decId = 0
export default function CookieDecorate({ onBack }) {
  const [placed, setPlaced] = useState([])
  const [selected, setSelected] = useState(DECORATIONS[0])
  const [done, setDone] = useState(false)
  const [cookieImg, setCookieImg] = useState(1) // 1 or 2

  const tapCookie = (e) => {
    if (done) return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX-rect.left)/rect.width)*100
    const y = ((e.clientY-rect.top)/rect.height)*100

    // Only within cookie circle (rough check)
    const dx = x-50, dy = y-50
    if (Math.sqrt(dx*dx+dy*dy) > 48) return

    playDecorate()
    const newDec = { id:decId++, ...selected, x, y, anim:true }
    const newPlaced = [...placed, newDec]
    setPlaced(newPlaced)

    if (newPlaced.length >= 6) {
      playDone()
      setDone(true)
      setTimeout(() => {
        setPlaced([]); setDone(false)
        setCookieImg(c => c===1 ? 2 : 1)
      }, 3000)
    }
  }

  return (
    <div style={{
      position:'fixed', inset:0, overflow:'hidden',
      background:'linear-gradient(135deg,#fce4ec 0%,#fff9c4 60%,#e8f5e9 100%)',
      userSelect:'none', fontFamily:'cursive',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed', top:14, right:14, background:'#e91e63',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.3rem', color:'#fff', zIndex:200,
      }}>🍪 {placed.length}/6</div>

      <div style={{fontSize:'1.2rem',color:'#ad1457',fontWeight:'bold',marginTop:50,marginBottom:8}}>
        Прикрась печиво!
      </div>

      {/* Cookie with decorations */}
      <div style={{
        position:'relative',
        width:'clamp(220px,55vw,320px)', height:'clamp(220px,55vw,320px)',
        cursor:'crosshair',
        animation: done ? 'bounce 0.5s ease-in-out infinite' : 'none',
        filter: done ? 'drop-shadow(0 0 20px #FFD600)' : 'drop-shadow(0 8px 20px rgba(0,0,0,0.2))',
      }} onClick={tapCookie}>
        <img
          src={`/tex_cookie${cookieImg}.png`}
          style={{width:'100%', height:'100%', objectFit:'contain', display:'block'}}
        />
        {/* Placed decorations */}
        {placed.map(d => (
          <div key={d.id} style={{
            position:'absolute',
            left:`${d.x}%`, top:`${d.y}%`,
            transform:'translate(-50%,-50%)',
            fontSize:'clamp(1.4rem,5vw,2.2rem)',
            pointerEvents:'none',
            animation:'popIn 0.3s ease',
            filter:`drop-shadow(0 2px 4px rgba(0,0,0,0.3))`,
          }}>{d.emoji}</div>
        ))}
      </div>

      {/* Done message */}
      {done && (
        <div style={{
          marginTop:16, fontSize:'clamp(1.3rem,5vw,2rem)',
          fontWeight:'bold', color:'#ad1457',
          animation:'bounce 0.5s ease-in-out infinite',
        }}>🎉 Смачне печиво! 🍪</div>
      )}

      {/* Decoration selector */}
      {!done && (
        <div style={{
          display:'flex', gap:10, marginTop:16, flexWrap:'wrap',
          justifyContent:'center', padding:'0 16px',
        }}>
          {DECORATIONS.map(d => (
            <button key={d.id} onClick={()=>setSelected(d)} style={{
              background: selected.id===d.id ? d.color : '#fff',
              border:`4px solid ${d.color}`,
              borderRadius:16, padding:'10px 12px',
              cursor:'pointer', fontFamily:'cursive',
              transform: selected.id===d.id ? 'scale(1.2)' : 'scale(1)',
              transition:'transform 0.1s, background 0.1s',
              boxShadow:'0 4px 12px rgba(0,0,0,0.15)',
              display:'flex', flexDirection:'column', alignItems:'center', gap:2,
            }}>
              <span style={{fontSize:'clamp(1.5rem,5vw,2rem)'}}>{d.emoji}</span>
              <span style={{
                fontSize:'0.65rem',
                color: selected.id===d.id ? '#fff' : '#555',
              }}>{d.label}</span>
            </button>
          ))}
        </div>
      )}

      {!done && (
        <div style={{
          marginTop:10, fontSize:'0.9rem', color:'#888',
          fontFamily:'cursive',
        }}>👆 Натискай на печиво щоб прикрасити!</div>
      )}
    </div>
  )
}

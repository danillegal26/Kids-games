import { useState, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const TRANSFORMS = [
  { from:'🐸', to:'🤴', fromLabel:'Жаба',    toLabel:'Принц' },
  { from:'🎃', to:'🪄', fromLabel:'Гарбуз',  toLabel:'Карета' },
  { from:'🌱', to:'🌸', fromLabel:'Зернятко',toLabel:'Квітка' },
  { from:'🥚', to:'🐣', fromLabel:'Яйце',    toLabel:'Пташеня' },
  { from:'⭐', to:'🌟', fromLabel:'Зірка',   toLabel:'Магія' },
  { from:'🐛', to:'🦋', fromLabel:'Гусінь',  toLabel:'Метелик' },
]

function playMagic() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523,784,1047,1568].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = f; o.type = 'sine'
      g.gain.setValueAtTime(0, i*0.08)
      g.gain.linearRampToValueAtTime(0.3, i*0.08+0.04)
      g.gain.exponentialRampToValueAtTime(0.001, i*0.08+0.35)
      o.connect(g); g.connect(ac.destination); o.start(i*0.08); o.stop(i*0.08+0.35)
    })
  } catch(e) {}
}

let objId = 0
function makeObj() {
  const t = TRANSFORMS[Math.floor(Math.random()*TRANSFORMS.length)]
  return {
    id: objId++, ...t,
    x: 10+Math.random()*75, y: 15+Math.random()*65,
    transformed: false, animating: false,
  }
}

export default function MagicWand({ onBack }) {
  const [objects, setObjects] = useState(() => Array.from({length:5}, makeObj))
  const [score, setScore] = useState(0)
  const [sparkles, setSparkles] = useState([])
  const wandRef = useRef({x:50, y:50})
  const [wandPos, setWandPos] = useState({x:50, y:50})

  const handleMove = (e) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const src = e.touches ? e.touches[0] : e
    const x = ((src.clientX-rect.left)/rect.width)*100
    const y = ((src.clientY-rect.top)/rect.height)*100
    wandRef.current = {x,y}
    setWandPos({x,y})
  }

  const transform = (id) => {
    playMagic()
    setScore(s => s+1)
    setObjects(prev => prev.map(o => o.id===id ? {...o, animating:true} : o))
    setTimeout(() => {
      setObjects(prev => prev.map(o => o.id===id ? {...o, transformed:true, animating:false} : o))
    }, 400)
    setTimeout(() => {
      setObjects(prev => prev.map(o => o.id===id ? {...makeObj(), id:o.id} : o))
    }, 1800)
    const sp = Array.from({length:8},(_,i)=>({
      id:Date.now()+i, x:wandRef.current.x, y:wandRef.current.y,
      angle:i/8*Math.PI*2,
    }))
    setSparkles(sp)
    setTimeout(()=>setSparkles([]), 700)
  }

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      userSelect:'none', fontFamily:'cursive',
      background:'linear-gradient(135deg,#1a0533 0%,#2d0b5e 50%,#0d1b4b 100%)',
    }}
    onPointerMove={handleMove}
    onTouchMove={handleMove}
    >
      <BackButton onClick={onBack}/>
      <div style={{
        position:'absolute', top:14, right:14,
        background:'#7c4dff', border:'3px solid #fff', borderRadius:50,
        padding:'8px 20px', fontSize:'1.3rem', color:'#fff',
      }}>🪄 {score}</div>

      {/* Stars bg */}
      {Array.from({length:25}).map((_,i)=>(
        <div key={i} style={{
          position:'absolute',
          left:`${Math.random()*100}%`, top:`${Math.random()*100}%`,
          fontSize:`${0.3+Math.random()*0.5}rem`, color:'rgba(255,255,255,0.5)',
          pointerEvents:'none',
        }}>✦</div>
      ))}

      {/* Objects to transform */}
      {objects.map(o => (
        <button key={o.id} onClick={() => !o.animating && transform(o.id)}
          style={{
            position:'absolute', left:`${o.x}%`, top:`${o.y}%`,
            background:'rgba(255,255,255,0.1)',
            border:'3px solid rgba(255,255,255,0.4)', borderRadius:20,
            padding:'10px 14px', cursor:'pointer', fontFamily:'cursive',
            transform: o.animating ? 'scale(0) rotate(360deg)' : 'scale(1)',
            transition: o.animating ? 'transform 0.4s ease' : 'none',
            backdropFilter:'blur(4px)',
          }}>
          <div style={{fontSize:'clamp(2rem,8vw,3.5rem)', lineHeight:1}}>
            {o.transformed ? o.to : o.from}
          </div>
          <div style={{fontSize:'0.65rem', color:'rgba(255,255,255,0.8)', marginTop:4}}>
            {o.transformed ? o.toLabel : o.fromLabel}
          </div>
        </button>
      ))}

      {/* Sparkles */}
      {sparkles.map(s => (
        <div key={s.id} style={{
          position:'absolute',
          left:`calc(${s.x}% + ${Math.cos(s.angle)*40}px)`,
          top:`calc(${s.y}% + ${Math.sin(s.angle)*40}px)`,
          fontSize:'1.5rem', pointerEvents:'none',
          animation:'starFloat 0.7s ease-out forwards',
        }}>✨</div>
      ))}

      {/* Wand cursor */}
      <div style={{
        position:'absolute',
        left:`${wandPos.x}%`, top:`${wandPos.y}%`,
        transform:'translate(-10px,-40px) rotate(-30deg)',
        fontSize:'clamp(2rem,7vw,3rem)', pointerEvents:'none',
        filter:'drop-shadow(0 0 12px #FFD600)',
        zIndex:100,
      }}>
        <img src="/tex_wand.png" style={{width:'clamp(50px,12vw,80px)', objectFit:'contain'}}/>
      </div>

      <div style={{
        position:'absolute', bottom:20, left:'50%', transform:'translateX(-50%)',
        fontSize:'1rem', color:'rgba(255,255,255,0.7)', fontFamily:'cursive',
        pointerEvents:'none', textAlign:'center',
      }}>🪄 Натискай на предмети щоб перетворити!</div>
    </div>
  )
}

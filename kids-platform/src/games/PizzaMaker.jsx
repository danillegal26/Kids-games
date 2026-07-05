import { useState, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const TOPPINGS = [
  { id:'sauce',    emoji:'🍅', label:'Соус',    x:8,  y:15 },
  { id:'cheese',   emoji:'🧀', label:'Сир',     x:72, y:15 },
  { id:'mushroom', emoji:'🍄', label:'Гриби',   x:8,  y:55 },
  { id:'pepper',   emoji:'🌶️', label:'Перець',  x:72, y:55 },
  { id:'olive',    emoji:'🫒', label:'Оливки',  x:8,  y:78 },
  { id:'sausage',  emoji:'🥩', label:'Ковбаса', x:72, y:78 },
]

function playPlop() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(400, 0)
    o.frequency.exponentialRampToValueAtTime(200, 0.2)
    o.type = 'sine'
    g.gain.setValueAtTime(0.4, 0); g.gain.exponentialRampToValueAtTime(0.001, 0.25)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.25)
  } catch(e) {}
}

function playFanfare() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523,659,784,1047].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = f; o.type = 'triangle'
      g.gain.setValueAtTime(0, i*0.1); g.gain.linearRampToValueAtTime(0.35, i*0.1+0.05)
      g.gain.exponentialRampToValueAtTime(0.001, i*0.1+0.4)
      o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.4)
    })
  } catch(e) {}
}

export default function PizzaMaker({ onBack }) {
  const [added, setAdded] = useState([])
  const [done, setDone] = useState(false)
  const [fx, setFx] = useState([])
  const pizzaRef = useRef(null)

  const addTopping = (t) => {
    if (done) return
    playPlop()
    const newAdded = [...added, t.id]
    setAdded(newAdded)

    // fx burst on pizza
    const fxId = Date.now() + Math.random()
    setFx(prev => [...prev, { id: fxId, emoji: t.emoji }])
    setTimeout(() => setFx(prev => prev.filter(f => f.id !== fxId)), 700)

    if (newAdded.length >= 4) {
      playFanfare()
      setDone(true)
      setTimeout(() => { setAdded([]); setDone(false) }, 3500)
    }
  }

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      userSelect:'none', fontFamily:'cursive',
    }}>
      {/* Background */}
      <img src="/tex_pizza_bg.png" style={{
        position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover'
      }}/>
      <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.15)'}}/>

      <BackButton onClick={onBack}/>
      <div style={{
        position:'absolute', top:14, right:14,
        background:'#e53935', border:'3px solid #fff', borderRadius:50,
        padding:'8px 20px', fontSize:'1.3rem', color:'#fff',
        boxShadow:'0 4px 12px rgba(0,0,0,0.3)'
      }}>🍕 {added.length}/4</div>

      {/* Pizza in center */}
      <div ref={pizzaRef} style={{
        position:'absolute', left:'50%', top:'42%',
        transform:'translate(-50%,-50%)',
        width:'clamp(180px,42vw,280px)', height:'clamp(180px,42vw,280px)',
        animation: done ? 'bounce 0.5s ease-in-out infinite' : 'none',
      }}>
        <img src={done ? '/tex_pizza.png' : '/tex_pizza_bg.png'}
          style={{
            width:'100%', height:'100%', objectFit:'contain',
            filter: done ? 'drop-shadow(0 0 20px #FFD600)' : 'none',
          }}/>
        {/* Added toppings overlay */}
        {added.map((tid, i) => {
          const t = TOPPINGS.find(t => t.id === tid)
          return (
            <div key={i} style={{
              position:'absolute',
              left:`${20+Math.random()*60}%`, top:`${20+Math.random()*60}%`,
              fontSize:'clamp(1.2rem,4vw,2rem)',
              animation:'popIn 0.3s ease',
              pointerEvents:'none',
            }}>{t?.emoji}</div>
          )
        })}
      </div>

      {/* Fx */}
      {fx.map(f => (
        <div key={f.id} style={{
          position:'absolute', left:'50%', top:'42%',
          transform:'translate(-50%,-50%)',
          fontSize:'3rem', pointerEvents:'none',
          animation:'starFloat 0.7s ease-out forwards',
        }}>{f.emoji}</div>
      ))}

      {/* Done message */}
      {done && (
        <div style={{
          position:'absolute', top:'10%', left:'50%', transform:'translateX(-50%)',
          fontSize:'clamp(1.4rem,5vw,2.2rem)', fontWeight:'bold', color:'#fff',
          background:'rgba(229,57,53,0.95)', padding:'12px 28px', borderRadius:20,
          boxShadow:'0 8px 24px rgba(0,0,0,0.3)',
          animation:'bounce 0.6s ease-in-out infinite', textAlign:'center',
        }}>🍕 Смачна піца! 🎉</div>
      )}

      {/* Topping buttons */}
      {!done && (
        <div style={{
          position:'absolute', bottom:'4%', left:'50%', transform:'translateX(-50%)',
          display:'flex', gap:10, flexWrap:'wrap', justifyContent:'center',
          maxWidth:'90%',
        }}>
          {TOPPINGS.map(t => (
            <button key={t.id} onClick={() => addTopping(t)}
              style={{
                background:'rgba(255,255,255,0.95)',
                border:'3px solid #ff8f00', borderRadius:20,
                padding:'10px 16px', cursor:'pointer', fontFamily:'cursive',
                fontSize:'clamp(1rem,3.5vw,1.4rem)',
                boxShadow:'0 4px 12px rgba(0,0,0,0.2)',
                display:'flex', flexDirection:'column', alignItems:'center', gap:2,
                transform: added.includes(t.id) ? 'scale(0.88)' : 'scale(1)',
                opacity: added.includes(t.id) ? 0.5 : 1,
                transition:'transform 0.2s, opacity 0.2s',
              }}>
              <span>{t.emoji}</span>
              <span style={{fontSize:'0.7rem', color:'#555'}}>{t.label}</span>
            </button>
          ))}
        </div>
      )}

      {!done && (
        <div style={{
          position:'absolute', top:'6%', left:'50%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,0.9)', borderRadius:30, padding:'8px 20px',
          fontSize:'1rem', color:'#e53935', fontWeight:'bold', pointerEvents:'none',
        }}>👆 Додавай начинки на піцу!</div>
      )}
    </div>
  )
}

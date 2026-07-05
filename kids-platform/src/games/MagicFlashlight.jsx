import { useState, useRef, useEffect } from 'react'
import BackButton from '../components/BackButton.jsx'

// Hidden animals in the dark forest
const HIDDEN = [
  { emoji:'🦊', x:18, y:55 },
  { emoji:'🦉', x:72, y:22 },
  { emoji:'🐰', x:45, y:68 },
  { emoji:'🦋', x:82, y:48 },
  { emoji:'🐸', x:28, y:38 },
  { emoji:'🐿️', x:60, y:72 },
  { emoji:'🦔', x:12, y:76 },
  { emoji:'🐦', x:88, y:30 },
]

function playReveal() {
  try {
    const ac = new (window.AudioContext||window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(400,0); o.frequency.exponentialRampToValueAtTime(800,0.2)
    o.type='sine'; g.gain.setValueAtTime(0.3,0); g.gain.exponentialRampToValueAtTime(0.001,0.3)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.3)
  } catch(e) {}
}

export default function MagicFlashlight({ onBack }) {
  const [pos, setPos] = useState({ x:50, y:50 })
  const [found, setFound] = useState(new Set())
  const [score, setScore] = useState(0)
  const [animals, setAnimals] = useState(HIDDEN)
  const RADIUS = 12 // % of screen

  const handleMove = (e) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const src = e.touches ? e.touches[0] : e
    const x = ((src.clientX-rect.left)/rect.width)*100
    const y = ((src.clientY-rect.top)/rect.height)*100
    setPos({x,y})

    // Check if flashlight reveals any animal
    animals.forEach(a => {
      if (found.has(a.emoji+a.x)) return
      const dx = a.x - x, dy = a.y - y
      const dist = Math.sqrt(dx*dx + dy*dy)
      if (dist < RADIUS) {
        playReveal()
        setFound(prev => new Set([...prev, a.emoji+a.x]))
        setScore(s => s+1)
      }
    })
  }

  const handleTap = (e) => {
    handleMove(e)
  }

  // Reset when all found
  useEffect(() => {
    if (found.size >= animals.length) {
      setTimeout(() => {
        setFound(new Set())
        setScore(0)
        // Shuffle positions slightly
        setAnimals(HIDDEN.map(a => ({
          ...a,
          x: Math.max(8, Math.min(88, a.x + (Math.random()-0.5)*20)),
          y: Math.max(15, Math.min(82, a.y + (Math.random()-0.5)*20)),
        })))
      }, 2000)
    }
  }, [found.size])

  return (
    <div style={{
      position:'fixed', inset:0, overflow:'hidden',
      userSelect:'none', cursor:'none',
    }}
    onPointerMove={handleMove}
    onPointerDown={handleTap}
    onTouchMove={e => { e.preventDefault(); handleMove(e) }}
    >
      {/* Night forest background */}
      <img src="/tex_night_bg.png" style={{
        position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
      }}/>

      {/* Dark overlay with flashlight cutout */}
      <div style={{
        position:'absolute', inset:0, zIndex:2, pointerEvents:'none',
        background:`radial-gradient(circle ${RADIUS*4}px at ${pos.x}% ${pos.y}%,
          transparent 0%,
          rgba(0,0,0,0.3) 35%,
          rgba(0,0,0,0.75) 55%,
          rgba(0,0,0,0.92) 70%
        )`,
      }}/>

      {/* Flashlight glow effect */}
      <div style={{
        position:'absolute', zIndex:3, pointerEvents:'none',
        left:`${pos.x}%`, top:`${pos.y}%`,
        transform:'translate(-50%,-50%)',
        width:180, height:180,
        borderRadius:'50%',
        background:'radial-gradient(circle, rgba(255,248,180,0.25) 0%, transparent 70%)',
      }}/>

      {/* Hidden animals - show only when flashlight is near */}
      {animals.map(a => {
        const dx = a.x - pos.x, dy = a.y - pos.y
        const dist = Math.sqrt(dx*dx + dy*dy)
        const visible = dist < RADIUS
        const isFound = found.has(a.emoji+a.x)

        return (
          <div key={a.emoji+a.x} style={{
            position:'absolute',
            left:`${a.x}%`, top:`${a.y}%`,
            transform:'translate(-50%,-50%)',
            fontSize:'clamp(2.5rem,8vw,4rem)',
            zIndex:4,
            opacity: isFound ? 1 : (visible ? 1 : 0.05),
            transition: 'opacity 0.2s',
            filter: isFound
              ? 'drop-shadow(0 0 16px #FFD600)'
              : visible ? 'drop-shadow(0 0 8px rgba(255,248,180,0.8))' : 'none',
            animation: isFound ? 'bounce 0.5s ease-in-out 3' : 'none',
            pointerEvents:'none',
          }}>
            {a.emoji}
            {isFound && (
              <div style={{
                position:'absolute', top:-30, left:'50%', transform:'translateX(-50%)',
                fontSize:'1.2rem', animation:'starFloat 0.8s ease-out forwards',
                pointerEvents:'none',
              }}>⭐</div>
            )}
          </div>
        )
      })}

      {/* Flashlight image as cursor */}
      <img src="/tex_flashlight.png" style={{
        position:'absolute', zIndex:5,
        left:`${pos.x}%`, top:`${pos.y}%`,
        transform:'translate(0px,-80%) rotate(-30deg)',
        width:'clamp(60px,15vw,100px)', objectFit:'contain',
        pointerEvents:'none',
        filter:'drop-shadow(0 4px 8px rgba(0,0,0,0.5))',
      }}/>

      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed', top:14, right:14, zIndex:10,
        background:'rgba(0,0,0,0.7)', border:'3px solid #FFD600',
        borderRadius:50, padding:'8px 20px', fontSize:'1.3rem',
        color:'#FFD600', fontFamily:'cursive',
      }}>🔦 {found.size}/{animals.length}</div>

      {found.size >= animals.length && (
        <div style={{
          position:'fixed', inset:0, zIndex:20,
          display:'flex', alignItems:'center', justifyContent:'center',
          background:'rgba(0,0,0,0.6)',
        }}>
          <div style={{
            background:'rgba(255,249,196,0.95)', borderRadius:24,
            padding:'24px 40px', textAlign:'center', fontFamily:'cursive',
            animation:'popIn 0.4s ease',
          }}>
            <div style={{fontSize:'3rem'}}>🎉</div>
            <div style={{fontSize:'1.5rem', color:'#6a1b9a', fontWeight:'bold'}}>
              Знайшов всіх!
            </div>
          </div>
        </div>
      )}

      <div style={{
        position:'fixed', bottom:20, left:'50%', transform:'translateX(-50%)',
        fontSize:'1rem', color:'rgba(255,255,255,0.8)', fontFamily:'cursive',
        pointerEvents:'none', textAlign:'center',
        textShadow:'1px 1px 3px rgba(0,0,0,0.8)',
      }}>🔦 Води ліхтариком і знаходь звірят!</div>
    </div>
  )
}

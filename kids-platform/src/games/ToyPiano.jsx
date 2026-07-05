import { useState, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const KEYS = [
  { note:'C4',  freq:262, color:'#e53935', label:'До'  },
  { note:'D4',  freq:294, color:'#ff7043', label:'Ре'  },
  { note:'E4',  freq:330, color:'#f9a825', label:'Мі'  },
  { note:'F4',  freq:349, color:'#43a047', label:'Фа'  },
  { note:'G4',  freq:392, color:'#1e88e5', label:'Соль'},
  { note:'A4',  freq:440, color:'#5e35b1', label:'Ля'  },
  { note:'B4',  freq:494, color:'#d81b60', label:'Сі'  },
]

export default function ToyPiano({ onBack }) {
  const [active, setActive] = useState(null)
  const [notes, setNotes]   = useState([])
  const [score, setScore]   = useState(0)
  const noteId = useRef(0)

  const playKey = (key) => {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)()
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value = key.freq; o.type = 'sine'
      g.gain.setValueAtTime(0.5, 0)
      g.gain.exponentialRampToValueAtTime(0.001, 0.8)
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.8)
    } catch(e) {}

    setActive(key.note)
    setTimeout(() => setActive(null), 200)
    setScore(s => s+1)

    const id = noteId.current++
    const n = { id, emoji:'🎵', color:key.color, x:20+Math.random()*60, y:20 }
    setNotes(prev => [...prev, n])
    setTimeout(() => setNotes(prev => prev.filter(n2 => n2.id !== id)), 900)
  }

  return (
    <div style={{
      width:'100%', height:'100dvh', position:'relative', overflow:'hidden',
      background:'linear-gradient(180deg,#fff9c4 0%,#fce4ec 60%,#e3f2fd 100%)',
      userSelect:'none', fontFamily:'cursive',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'absolute', top:14, right:14,
        background:'#e91e63', border:'3px solid #fff', borderRadius:50,
        padding:'8px 20px', fontSize:'1.3rem', color:'#fff',
      }}>🎵 {score}</div>

      {/* Piano image */}
      <div style={{
        width:'clamp(260px,75vw,520px)', marginBottom:20, marginTop:40,
        position:'relative',
      }}>
        <img src="/tex_piano.png" style={{width:'100%', objectFit:'contain',
          filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.2))'}}/>
      </div>

      {/* Keys */}
      <div style={{
        display:'flex', gap:'clamp(4px,1.5vw,10px)',
        padding:'0 16px', width:'100%', maxWidth:560,
        justifyContent:'center',
      }}>
        {KEYS.map(k => (
          <button key={k.note}
            onPointerDown={() => playKey(k)}
            style={{
              flex:1, height:'clamp(90px,22vw,150px)',
              background: active===k.note
                ? `radial-gradient(circle at 50% 30%, #fff, ${k.color})`
                : `linear-gradient(180deg,${k.color}dd,${k.color})`,
              border:'3px solid rgba(255,255,255,0.6)',
              borderRadius:'0 0 16px 16px', cursor:'pointer',
              boxShadow: active===k.note
                ? `0 2px 8px rgba(0,0,0,0.2), inset 0 2px 4px rgba(0,0,0,0.2)`
                : `0 6px 0 rgba(0,0,0,0.2), 0 8px 12px rgba(0,0,0,0.15)`,
              transform: active===k.note ? 'translateY(4px)' : 'translateY(0)',
              transition:'transform 0.08s, box-shadow 0.08s',
              display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'flex-end',
              paddingBottom:8, color:'rgba(255,255,255,0.9)',
              fontSize:'clamp(0.55rem,2vw,0.85rem)', fontWeight:'bold',
              touchAction:'manipulation',
            }}>{k.label}</button>
        ))}
      </div>

      {/* Floating notes */}
      {notes.map(n => (
        <div key={n.id} style={{
          position:'absolute', left:`${n.x}%`, top:`${n.y}%`,
          fontSize:'clamp(1.5rem,5vw,2.5rem)',
          color:n.color, pointerEvents:'none',
          animation:'starFloat 0.9s ease-out forwards',
          textShadow:'0 0 8px currentColor',
        }}>🎵</div>
      ))}

      <div style={{
        position:'absolute', bottom:16, left:'50%', transform:'translateX(-50%)',
        fontSize:'1rem', color:'#555', fontFamily:'cursive',
        pointerEvents:'none',
      }}>🎹 Натискай клавіші!</div>
    </div>
  )
}

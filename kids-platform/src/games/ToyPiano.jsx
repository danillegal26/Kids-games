import { useState, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const KEYS = [
  {note:'До', freq:262, color:'#e53935'},
  {note:'Ре', freq:294, color:'#ff7043'},
  {note:'Мі', freq:330, color:'#f9a825'},
  {note:'Фа', freq:349, color:'#43a047'},
  {note:'Соль',freq:392, color:'#1e88e5'},
  {note:'Ля', freq:440, color:'#5e35b1'},
  {note:'Сі', freq:494, color:'#d81b60'},
]

export default function ToyPiano({ onBack }) {
  const [active, setActive] = useState(null)
  const [notes, setNotes]   = useState([])
  const [score, setScore]   = useState(0)
  const noteId = useRef(0)

  const play = (k) => {
    try {
      const ac=new(window.AudioContext||window.webkitAudioContext)()
      const o=ac.createOscillator(), g=ac.createGain()
      o.frequency.value=k.freq; o.type='sine'
      g.gain.setValueAtTime(0.5,0); g.gain.exponentialRampToValueAtTime(0.001,0.8)
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.8)
    } catch(e){}
    setActive(k.note); setTimeout(()=>setActive(null),200)
    setScore(s=>s+1)
    const id=noteId.current++
    setNotes(prev=>[...prev,{id,color:k.color,x:20+Math.random()*60,idx:id}])
    setTimeout(()=>setNotes(prev=>prev.filter(n=>n.id!==id)),900)
  }

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',
      background:'linear-gradient(180deg,#fff9c4 0%,#fce4ec 60%,#e3f2fd 100%)',
      userSelect:'none',fontFamily:'cursive',
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:'#e91e63',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>🎵 {score}</div>

      {/* Piano body SVG */}
      <svg viewBox="0 0 500 160" style={{width:'clamp(280px,85vw,520px)',
        filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.2))'}}>
        {/* Body */}
        <rect x="10" y="20" width="480" height="130" rx="20" fill="#fff"/>
        <rect x="10" y="20" width="480" height="130" rx="20" fill="none" stroke="#e0e0e0" strokeWidth="3"/>
        {/* Face on body */}
        <circle cx="250" cy="50" r="8" fill="#333"/>
        <circle cx="280" cy="50" r="8" fill="#333"/>
        <circle cx="253" cy="47" r="2.5" fill="#fff"/>
        <circle cx="283" cy="47" r="2.5" fill="#fff"/>
        <path d="M238,62 Q265,74 292,62" fill="none" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="240" cy="62" r="5" fill="#FFCCBC"/>
        <circle cx="290" cy="62" r="5" fill="#FFCCBC"/>
        {/* Keys row labels */}
        {KEYS.map((k,i)=>(
          <text key={i} x={45+i*60} y="16" textAnchor="middle"
            fontSize="11" fill={k.color} fontWeight="bold">{k.note}</text>
        ))}
        {/* Purple base */}
        <rect x="10" y="140" width="480" height="10" rx="5" fill="#7B1FA2"/>
      </svg>

      {/* Playable keys */}
      <div style={{display:'flex',gap:'clamp(4px,1.5vw,8px)',
        padding:'0 12px',width:'100%',maxWidth:540,justifyContent:'center',marginTop:8}}>
        {KEYS.map((k,i)=>(
          <button key={k.note} onPointerDown={()=>play(k)} style={{
            flex:1, height:'clamp(100px,25vw,160px)',
            background:active===k.note
              ? `radial-gradient(circle at 50% 30%,#fff,${k.color})`
              : `linear-gradient(180deg,${k.color}ee,${k.color})`,
            border:'3px solid rgba(255,255,255,0.6)',
            borderRadius:'0 0 18px 18px',cursor:'pointer',
            boxShadow:active===k.note
              ? `0 2px 6px rgba(0,0,0,0.2),inset 0 3px 6px rgba(0,0,0,0.2)`
              : `0 7px 0 rgba(0,0,0,0.2),0 10px 14px rgba(0,0,0,0.15)`,
            transform:active===k.note?'translateY(5px)':'translateY(0)',
            transition:'transform 0.07s,box-shadow 0.07s',
            display:'flex',flexDirection:'column',
            alignItems:'center',justifyContent:'flex-end',paddingBottom:10,
            color:'rgba(255,255,255,0.9)',
            fontSize:'clamp(0.5rem,1.8vw,0.8rem)',fontWeight:'bold',
            touchAction:'manipulation',
          }}>
            {/* White key note symbol */}
            <svg viewBox="0 0 30 30" style={{width:'clamp(16px,4vw,26px)',marginBottom:4}}>
              <path d="M15,3 Q22,3 22,10 Q22,18 18,22 L12,22 Q8,18 8,10 Q8,3 15,3Z" fill="rgba(255,255,255,0.3)"/>
              <line x1="15" y1="5" x2="15" y2="20" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
              <ellipse cx="15" cy="23" rx="5" ry="3" fill="rgba(255,255,255,0.4)"/>
            </svg>
            {k.note}
          </button>
        ))}
      </div>

      {/* Floating notes */}
      {notes.map(n=>(
        <div key={n.id} style={{
          position:'fixed',left:`${n.x}%`,top:'30%',
          fontSize:'clamp(1.5rem,5vw,2.5rem)',
          color:n.color,pointerEvents:'none',
          animation:'starFloat 0.9s ease-out forwards',
          textShadow:`0 0 8px ${n.color}`,zIndex:100,
        }}>🎵</div>
      ))}

      <div style={{position:'fixed',bottom:16,left:'50%',transform:'translateX(-50%)',
        fontSize:'1rem',color:'#555',fontFamily:'cursive',pointerEvents:'none'}}>
        🎹 Натискай клавіші!
      </div>
    </div>
  )
}

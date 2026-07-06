import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const FRUITS = ['🍎','🍊','🍋','🍇','🍓','🍑','🍍','🥭','🍒']
let fid = 0
function makeFruit() {
  return {
    id: fid++, x: 10+Math.random()*80, y: 110,
    vy: -(0.22+Math.random()*0.18), vx: (Math.random()-0.5)*0.06,
    emoji: FRUITS[Math.floor(Math.random()*FRUITS.length)], sliced: false,
  }
}

export default function FruitSlice({ onBack }) {
  const [fruits, setFruits] = useState(() => Array.from({length:3}, makeFruit))
  const [score, setScore] = useState(0)
  const [fx, setFx] = useState([])
  const rafRef = useRef(null); const lastRef = useRef(performance.now())

  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now-lastRef.current,50); lastRef.current=now
      setFruits(prev => prev.map(f => {
        if (f.sliced) return f
        const ny=f.y+f.vy*dt, nx=f.x+f.vx*dt, nvy=f.vy+0.008*dt
        if (ny>115) return {...makeFruit(),id:f.id}
        return {...f,y:ny,x:Math.max(2,Math.min(95,nx)),vy:nvy}
      }))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  },[])

  const slice = (id,fx2,fy) => {
    try {
      const ac=new(window.AudioContext||window.webkitAudioContext)()
      const b=ac.createBuffer(1,ac.sampleRate*0.1,ac.sampleRate)
      const d=b.getChannelData(0)
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*0.03))
      const s=ac.createBufferSource(),g=ac.createGain()
      s.buffer=b;g.gain.setValueAtTime(0.5,0);g.gain.exponentialRampToValueAtTime(0.001,0.1)
      s.connect(g);g.connect(ac.destination);s.start()
    } catch(e) {}
    setScore(s=>s+1)
    setFruits(prev=>prev.map(f=>f.id===id?{...f,sliced:true}:f))
    const fxId=Date.now()+Math.random()
    setFx(prev=>[...prev,{id:fxId,x:`${fx2}%`,y:`${fy}vh`}])
    setTimeout(()=>{
      setFx(prev=>prev.filter(f=>f.id!==fxId))
      setFruits(prev=>prev.map(f=>f.id===id?{...makeFruit(),id:f.id}:f))
    },400)
  }

  return (
    <div style={{
      position:'fixed',inset:0,overflow:'hidden',
      background:'linear-gradient(180deg,#1a237e,#283593)',
      userSelect:'none',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed',top:14,right:14,background:'#e53935',
        border:'3px solid #fff',borderRadius:50,padding:'8px 20px',
        fontSize:'1.4rem',color:'#fff',fontFamily:'cursive',zIndex:200,
      }}>🍎 {score}</div>

      {fruits.map(f => (
        <button key={f.id} style={{
          position:'absolute',background:'none',border:'none',
          left:`${f.x}%`,top:`${f.y}vh`,
          fontSize:'clamp(3rem,11vw,5.5rem)',cursor:'pointer',
          transform:`translateX(-50%) scale(${f.sliced?0:1})`,
          transition:f.sliced?'transform 0.2s':'none',
          touchAction:'manipulation',
        }}
        onPointerDown={()=>!f.sliced&&slice(f.id,f.x,f.y)}>
          {f.emoji}
        </button>
      ))}
      {fx.map(f=>(
        <div key={f.id} style={{
          position:'absolute',left:f.x,top:f.y,
          fontSize:'2rem',pointerEvents:'none',
          animation:'starFloat 0.7s ease-out forwards',
        }}>💥</div>
      ))}
      <div style={{
        position:'fixed',bottom:20,left:'50%',transform:'translateX(-50%)',
        fontSize:'1rem',color:'rgba(255,255,255,0.8)',fontFamily:'cursive',pointerEvents:'none',
      }}>👆 Натискай на фрукти!</div>
    </div>
  )
}

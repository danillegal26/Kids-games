import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const FLOWERS = [
  {bud:'🌱',bloom:'🌸',color:'#ff80ab'},
  {bud:'🌱',bloom:'🌻',color:'#ffd600'},
  {bud:'🌱',bloom:'🌺',color:'#ff1744'},
  {bud:'🌱',bloom:'🌷',color:'#e040fb'},
  {bud:'🌱',bloom:'🌼',color:'#ffff00'},
  {bud:'🌱',bloom:'💐',color:'#69f0ae'},
]

function playWater() {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    const buf=ac.createBuffer(1,ac.sampleRate*0.4,ac.sampleRate)
    const d=buf.getChannelData(0)
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*0.15*Math.sin(i/ac.sampleRate*1200)*Math.exp(-i/(ac.sampleRate*0.3))
    const s=ac.createBufferSource(),g=ac.createGain()
    s.buffer=buf; s.connect(g); g.connect(ac.destination); s.start()
  } catch(e){}
}

function makeGarden() {
  return Array.from({length:6},(_,i)=>({id:i,...FLOWERS[i],stage:0}))
}

export default function MagicGarden({ onBack }) {
  const [flowers, setFlowers] = useState(makeGarden)
  const [confetti, setConfetti] = useState([])
  const allBloomed = flowers.every(f=>f.stage>=3)

  useEffect(()=>{
    if(!allBloomed) return
    try {
      const ac=new(window.AudioContext||window.webkitAudioContext)()
      ;[523,659,784,1047].forEach((f,i)=>{
        const o=ac.createOscillator(),g=ac.createGain()
        o.frequency.value=f; o.type='triangle'
        g.gain.setValueAtTime(0,i*0.1); g.gain.linearRampToValueAtTime(0.35,i*0.1+0.05)
        g.gain.exponentialRampToValueAtTime(0.001,i*0.1+0.4)
        o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.4)
      })
    } catch(e){}
    const cf=Array.from({length:30},(_,i)=>({id:i,x:Math.random()*100,y:-5,
      color:['#ff80ab','#ffd600','#69f0ae','#40c4ff','#ea80fc'][i%5],speed:0.6+Math.random()*1.4}))
    setConfetti(cf)
    setTimeout(()=>{ setFlowers(makeGarden()); setConfetti([]) },3500)
  },[allBloomed])

  const water=(i)=>{
    playWater()
    setFlowers(prev=>prev.map(f=>f.id===i&&f.stage<3?{...f,stage:f.stage+1}:f))
  }

  const STAGE_EMOJI=['🟫','🌱','🌿','bloom']

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',
      background:'linear-gradient(180deg,#e8f5e9 0%,#c8e6c9 60%,#a5d6a7 100%)',
      fontFamily:'cursive',userSelect:'none',display:'flex',flexDirection:'column',
      alignItems:'center',justifyContent:'center',gap:16,padding:'60px 12px 20px'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:'#43a047',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>
        🌸 {flowers.filter(f=>f.stage>=3).length}/{flowers.length}
      </div>
      <div style={{fontSize:'1.2rem',color:'#2e7d32',fontWeight:'bold'}}>
        💧 Натискай щоб поливати!
      </div>
      {/* Flower bed */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,width:'100%',maxWidth:420}}>
        {flowers.map(f=>(
          <button key={f.id} onClick={()=>water(f.id)} style={{
            background:'rgba(255,255,255,0.85)',border:'3px solid #a5d6a7',
            borderRadius:20,padding:'14px 8px',display:'flex',flexDirection:'column',
            alignItems:'center',gap:4,cursor:f.stage<3?'pointer':'default',
            boxShadow:'0 6px 18px rgba(0,0,0,0.1)',fontFamily:'inherit',
            transform:`scale(${1+f.stage*0.04})`,transition:'transform 0.3s',
            filter:f.stage>=3?`drop-shadow(0 0 10px ${f.color})`:'none',
          }}>
            <span style={{fontSize:'clamp(2.5rem,9vw,4rem)',lineHeight:1,
              animation:f.stage>=3?'bounce 2s ease-in-out infinite':'none'}}>
              {f.stage>=3?f.bloom:f.stage===2?'🌿':f.stage===1?'🌱':'🟫'}
            </span>
            <span style={{fontSize:'0.75rem',color:'#558b2f'}}>{'💧'.repeat(f.stage)}</span>
          </button>
        ))}
      </div>
      {/* Confetti */}
      {confetti.map(c=>(
        <div key={c.id} style={{position:'fixed',left:`${c.x}%`,top:`${c.y}vh`,
          width:10,height:10,borderRadius:2,background:c.color,pointerEvents:'none',zIndex:100}}/>
      ))}
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const FRUITS=['🍎','🍌','🍓','🍉','🍇','🍑','🥝','🍍']
const DINOS=[
  {name:'Бронто',color:'#69f0ae',bg:'#e8f5e9',type:'long'},
  {name:'Рекс',  color:'#ff8a65',bg:'#fbe9e7',type:'t-rex'},
]

let fitId=0
function makeFruit(){
  return{id:fitId++,emoji:FRUITS[Math.floor(Math.random()*FRUITS.length)],
    x:5+Math.random()*85,y:-10,speed:0.028+Math.random()*0.028,wobble:Math.random()*Math.PI*2}
}

function DinoSVG({type,color,happy,fed}){
  if(type==='long') return (
    <svg viewBox="0 0 200 180" style={{width:'100%',height:'100%'}}>
      <ellipse cx="100" cy="130" rx="80" ry="40" fill={color}/>
      <ellipse cx="60" cy="110" rx="30" ry="20" fill={color}/>
      <circle cx="35" cy="90" r="28" fill={color}/>
      <ellipse cx="35" cy="68" rx="8" ry="20" fill={color}/>
      <ellipse cx="35" cy="68" rx="5" ry="14" fill="#b9f6ca"/>
      <circle cx="27" cy="83" r="5" fill="#fff"/>
      <circle cx="28" cy="82" r="3" fill="#1b5e20"/>
      <circle cx="29" cy="81" r="1" fill="#fff"/>
      {happy?<path d="M25,95 Q35,103 45,95" fill="none" stroke="#1b5e20" strokeWidth="2.5" strokeLinecap="round"/>
            :<path d="M25,99 Q35,95 45,99" fill="none" stroke="#1b5e20" strokeWidth="2.5" strokeLinecap="round"/>}
      <circle cx="24" cy="94" r="5" fill="rgba(100,200,100,0.3)"/>
      <rect x="75" y="150" width="20" height="25" rx="5" fill={color}/>
      <rect x="110" y="155" width="20" height="20" rx="5" fill={color}/>
      <rect x="135" y="148" width="20" height="27" rx="5" fill={color}/>
      {happy&&<text x="140" y="80" fontSize="20">😄</text>}
      {fed>0&&<text x="150" y="60" fontSize="14">+{fed}</text>}
    </svg>
  )
  return (
    <svg viewBox="0 0 200 180" style={{width:'100%',height:'100%'}}>
      <ellipse cx="110" cy="130" rx="60" ry="40" fill={color}/>
      <ellipse cx="60" cy="110" rx="25" ry="18" fill={color}/>
      <circle cx="50" cy="85" r="35" fill={color}/>
      <ellipse cx="50" cy="62" rx="12" ry="18" fill={color}/>
      <ellipse cx="50" cy="62" rx="7" ry="11" fill="#ffccbc"/>
      <circle cx="40" cy="79" r="6" fill="#fff"/>
      <circle cx="41" cy="78" r="4" fill="#bf360c"/>
      <circle cx="42" cy="77" r="1.5" fill="#fff"/>
      {happy?<path d="M36,92 Q50,102 64,92" fill="none" stroke="#bf360c" strokeWidth="2.5" strokeLinecap="round"/>
            :<path d="M36,96 Q50,92 64,96" fill="none" stroke="#bf360c" strokeWidth="2.5" strokeLinecap="round"/>}
      <rect x="145" y="100" width="15" height="40" rx="5" fill={color}/>
      <rect x="155" y="85" width="12" height="35" rx="5" fill={color}/>
      <rect x="80" y="158" width="22" height="20" rx="5" fill={color}/>
      <rect x="115" y="155" width="22" height="22" rx="5" fill={color}/>
      <ellipse cx="100" cy="140" rx="50" ry="12" fill={`${color}88`}/>
      {happy&&<text x="145" y="70" fontSize="20">😄</text>}
    </svg>
  )
}

export default function DinoFeed({ onBack }) {
  const [dino, setDino] = useState(0)
  const [fruits, setFruits] = useState(()=>[makeFruit(),makeFruit(),makeFruit()])
  const [fed, setFed] = useState(0)
  const [happy, setHappy] = useState(false)
  const [stars, setStars] = useState([])
  const rafRef=useRef(null); const lastRef=useRef(performance.now())
  const d=DINOS[dino]

  useEffect(()=>{
    const tick=(now)=>{
      const dt=Math.min(now-lastRef.current,50); lastRef.current=now
      setFruits(prev=>prev.map(f=>{
        const ny=f.y+f.speed*dt
        return ny>115?{...makeFruit(),id:f.id}:{...f,y:ny,wobble:f.wobble+0.03}
      }))
      rafRef.current=requestAnimationFrame(tick)
    }
    rafRef.current=requestAnimationFrame(tick)
    return()=>cancelAnimationFrame(rafRef.current)
  },[])

  const feed=(id)=>{
    try{const ac=new(window.AudioContext||window.webkitAudioContext)()
      ;[400,300,200].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain()
        o.frequency.value=f; o.type='sine'
        g.gain.setValueAtTime(0,i*0.06); g.gain.linearRampToValueAtTime(0.4,i*0.06+0.03)
        g.gain.exponentialRampToValueAtTime(0.001,i*0.06+0.15)
        o.connect(g); g.connect(ac.destination); o.start(i*0.06); o.stop(i*0.06+0.15)
      })}catch(e){}
    const nf=fed+1; setFed(nf); setHappy(true); setTimeout(()=>setHappy(false),600)
    setFruits(prev=>prev.map(f=>f.id===id?{...makeFruit(),id:f.id}:f))
    const ns=Array.from({length:5},(_,i)=>({id:Date.now()+i,x:45+Math.random()*10,y:35+Math.random()*10}))
    setStars(ns); setTimeout(()=>setStars([]),700)
    if(nf>=8){ setTimeout(()=>{setDino(d=>(d+1)%DINOS.length); setFed(0)},1200) }
  }

  return(
    <div style={{position:'fixed',inset:0,overflow:'hidden',background:d.bg,userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:d.color,border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff',fontFamily:'cursive'}}>
        🍎 {fed}/8
      </div>
      <div style={{position:'absolute',left:'50%',top:'40%',
        transform:'translate(-50%,-50%)',width:'clamp(180px,46vw,280px)',
        height:'clamp(180px,46vw,280px)',
        animation:happy?'bounce 0.3s ease-in-out':'bounce 3s ease-in-out infinite',
        filter:`drop-shadow(0 8px 16px ${d.color}66)`}}>
        <DinoSVG type={d.type} color={d.color} happy={happy} fed={fed}/>
      </div>
      <div style={{position:'fixed',bottom:16,left:'50%',transform:'translateX(-50%)',
        fontSize:'0.95rem',color:'#2e7d32',fontFamily:'cursive',fontWeight:'bold',
        background:'rgba(255,255,255,0.8)',padding:'6px 18px',borderRadius:30,
        pointerEvents:'none'}}>👆 Натискай на фрукти!</div>
      {fruits.map(f=>(
        <button key={f.id} onClick={()=>feed(f.id)} style={{
          position:'absolute',left:`${f.x}%`,top:`${f.y}vh`,background:'none',border:'none',
          cursor:'pointer',fontSize:'clamp(2.8rem,9vw,4.5rem)',
          transform:`translateX(-50%) rotate(${Math.sin(f.wobble)*12}deg)`,
          filter:'drop-shadow(0 4px 8px rgba(0,0,0,0.25))',touchAction:'manipulation'}}>{f.emoji}</button>
      ))}
      {stars.map(s=>(
        <div key={s.id} style={{position:'fixed',left:`${s.x}%`,top:`${s.y}%`,
          fontSize:'1.8rem',pointerEvents:'none',animation:'starFloat 0.7s ease-out forwards',zIndex:50}}>⭐</div>
      ))}
    </div>
  )
}

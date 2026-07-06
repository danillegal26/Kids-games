import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const SCOOPS=[
  {emoji:'🍓',color:'#e91e63'},{emoji:'🫐',color:'#5e35b1'},
  {emoji:'🍋',color:'#f9a825'},{emoji:'🍈',color:'#43a047'},
  {emoji:'🍒',color:'#c62828'},{emoji:'🥭',color:'#ff6f00'},
]

function playPlop(){try{const ac=new(window.AudioContext||window.webkitAudioContext)()
  const o=ac.createOscillator(),g=ac.createGain()
  o.frequency.setValueAtTime(300,0);o.frequency.exponentialRampToValueAtTime(150,0.2);o.type='sine'
  g.gain.setValueAtTime(0.4,0);g.gain.exponentialRampToValueAtTime(0.001,0.25)
  o.connect(g);g.connect(ac.destination);o.start();o.stop(0.25)}catch(e){}}

function playFanfare(){try{const ac=new(window.AudioContext||window.webkitAudioContext)()
  ;[523,659,784,1047,1319].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.value=f;o.type='triangle'
    g.gain.setValueAtTime(0,i*0.08);g.gain.linearRampToValueAtTime(0.35,i*0.08+0.04)
    g.gain.exponentialRampToValueAtTime(0.001,i*0.08+0.4)
    o.connect(g);g.connect(ac.destination);o.start(i*0.08);o.stop(i*0.08+0.4)
  })}catch(e){}}

let fid2=0
function makeFalling(){
  return{id:fid2++,...SCOOPS[Math.floor(Math.random()*SCOOPS.length)],
    x:20+Math.random()*60,y:-10,speed:0.04+Math.random()*0.03}
}

export default function IceCream({onBack}){
  const [stack,setStack]=useState([])
  const [falling,setFalling]=useState(()=>[makeFalling()])
  const [done,setDone]=useState(false)
  const [stars,setStars]=useState([])
  const rafRef=useRef(null);const lastRef=useRef(performance.now())
  const MAX=5

  useEffect(()=>{
    const tick=(now)=>{const dt=Math.min(now-lastRef.current,50);lastRef.current=now
      setFalling(prev=>prev.map(f=>({...f,y:f.y+f.speed*dt})))
      rafRef.current=requestAnimationFrame(tick)
    }
    rafRef.current=requestAnimationFrame(tick)
    return()=>cancelAnimationFrame(rafRef.current)
  },[])

  const catchScoop=(id)=>{
    if(done)return
    playPlop()
    const sc=falling.find(f=>f.id===id);if(!sc)return
    const ns=[...stack,sc]
    setStack(ns);setFalling(prev=>prev.filter(f=>f.id!==id).concat(makeFalling()))
    const stars2=Array.from({length:5},(_,i)=>({id:Date.now()+i,x:45+Math.random()*10,y:40+ns.length*5}))
    setStars(stars2);setTimeout(()=>setStars([]),600)
    if(ns.length>=MAX){playFanfare();setDone(true)
      setTimeout(()=>{setStack([]);setDone(false);setFalling([makeFalling()])},3000)}
  }

  const scoopY=(i)=>76-i*9

  return(
    <div style={{position:'fixed',inset:0,overflow:'hidden',
      background:'linear-gradient(180deg,#fce4ec 0%,#fff9c4 60%,#e8f5e9 100%)',
      fontFamily:'cursive',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:'#e91e63',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>🍦 {stack.length}/{MAX}</div>

      <div style={{position:'fixed',top:'8%',left:'50%',transform:'translateX(-50%)',
        fontSize:'clamp(1.2rem,4vw,1.6rem)',color:'#ad1457',fontWeight:'bold',zIndex:100}}>
        🍦 Збери морозиво!
      </div>

      {/* Cup SVG */}
      <div style={{position:'fixed',bottom:'4%',left:'50%',transform:'translateX(-50%)',zIndex:5}}>
        <svg viewBox="0 0 100 120" style={{width:'clamp(70px,18vw,110px)'}}>
          <path d="M20,10 L80,10 L65,110 L35,110 Z" fill="#fff9c4"/>
          <path d="M20,10 L80,10 L65,110 L35,110 Z" fill="none" stroke="#f9a825" strokeWidth="3"/>
          <line x1="35" y1="40" x2="30" y2="108" stroke="#f9a825" strokeWidth="2"/>
          <line x1="50" y1="10" x2="50" y2="110" stroke="#f9a825" strokeWidth="2"/>
          <line x1="65" y1="40" x2="70" y2="108" stroke="#f9a825" strokeWidth="2"/>
        </svg>
      </div>

      {/* Stacked scoops */}
      {stack.map((s,i)=>(
        <div key={i} style={{position:'fixed',left:'50%',top:`${scoopY(i)}%`,
          transform:'translateX(-50%)',zIndex:i+6,
          animation:i===stack.length-1?'popIn 0.3s ease':'none'}}>
          <svg viewBox="0 0 80 80" style={{width:'clamp(55px,14vw,85px)',
            filter:`drop-shadow(0 4px 6px rgba(0,0,0,0.2))`}}>
            <circle cx="40" cy="40" r="36" fill={s.color}/>
            <ellipse cx="28" cy="28" rx="12" ry="8" fill="rgba(255,255,255,0.3)" transform="rotate(-30,28,28)"/>
            <text x="40" y="48" textAnchor="middle" fontSize="28">{s.emoji}</text>
          </svg>
        </div>
      ))}

      {done&&<div style={{position:'fixed',top:'15%',left:'50%',transform:'translateX(-50%)',
        fontSize:'clamp(1.4rem,5vw,2rem)',fontWeight:'bold',color:'#ad1457',
        background:'rgba(255,255,255,0.95)',padding:'12px 28px',borderRadius:20,
        boxShadow:'0 8px 24px rgba(0,0,0,0.15)',animation:'bounce 0.6s ease-in-out infinite',
        textAlign:'center',zIndex:200}}>🎉 Готово!</div>}

      {/* Falling scoops */}
      {!done&&falling.map(f=>(
        <button key={f.id} onClick={()=>catchScoop(f.id)} style={{
          position:'fixed',left:`${f.x}%`,top:`${f.y}vh`,background:'none',border:'none',
          cursor:'pointer',transform:'translateX(-50%)',zIndex:4,touchAction:'manipulation'}}>
          <svg viewBox="0 0 80 80" style={{width:'clamp(55px,14vw,85px)',
            filter:`drop-shadow(0 4px 8px rgba(0,0,0,0.3))`,animation:'bounce 1s ease-in-out infinite'}}>
            <circle cx="40" cy="40" r="36" fill={f.color}/>
            <ellipse cx="28" cy="28" rx="12" ry="8" fill="rgba(255,255,255,0.3)" transform="rotate(-30,28,28)"/>
            <text x="40" y="48" textAnchor="middle" fontSize="28">{f.emoji}</text>
          </svg>
        </button>
      ))}
      {stars.map(s=>(
        <div key={s.id} style={{position:'fixed',left:`${s.x}%`,top:`${s.y}%`,
          fontSize:'1.6rem',pointerEvents:'none',animation:'starFloat 0.6s ease-out forwards',zIndex:50}}>⭐</div>
      ))}
    </div>
  )
}

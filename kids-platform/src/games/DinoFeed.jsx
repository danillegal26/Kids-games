import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const FRUITS = ['🍎','🍌','🍓','🍉','🍇','🍑','🥝','🍍']
const DINOS  = [
  {body:'🦕',color:'#69f0ae',name:'Бронто'},
  {body:'🦖',color:'#ff8a65',name:'Рекс'},
  {body:'🐊',color:'#a5d6a7',name:'Крок'},
]

function playNom() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[400,300,200].forEach((f,i)=>{
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=f; o.type='sine'
      g.gain.setValueAtTime(0,i*0.06); g.gain.linearRampToValueAtTime(0.4,i*0.06+0.03)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.06+0.15)
      o.connect(g); g.connect(ac.destination); o.start(i*0.06); o.stop(i*0.06+0.15)
    })
  } catch(e) {}
}

function playHappy() {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    ;[523,659,784,1047].forEach((f,i)=>{
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=f; o.type='triangle'
      g.gain.setValueAtTime(0,i*0.1); g.gain.linearRampToValueAtTime(0.3,i*0.1+0.05)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.1+0.35)
      o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.35)
    })
  } catch(e) {}
}

let fitId=0
function makeFruit() {
  return {
    id: fitId++,
    emoji: FRUITS[Math.floor(Math.random()*FRUITS.length)],
    x: 5+Math.random()*85, y: -10,
    speed: 0.025+Math.random()*0.025,
    wobble: Math.random()*Math.PI*2,
  }
}

export default function DinoFeed({ onBack }) {
  const [dino, setDino] = useState(0)
  const [fruits, setFruits] = useState(()=>[makeFruit(),makeFruit(),makeFruit()])
  const [fed, setFed] = useState(0)
  const [happy, setHappy] = useState(false)
  const [grow, setGrow] = useState(1)
  const [stars, setStars] = useState([])
  const [mouthOpen, setMouthOpen] = useState(false)
  const rafRef = useRef(null); const lastRef = useRef(performance.now())
  const fc = useRef(0)

  useEffect(() => {
    const tick=(now)=>{
      const dt=Math.min(now-lastRef.current,50); lastRef.current=now; fc.current++
      setFruits(prev=>prev.map(f=>{
        const ny=f.y+f.speed*dt
        if(ny>115)return{...makeFruit(),id:f.id}
        return{...f,y:ny,wobble:f.wobble+0.03}
      }))
      rafRef.current=requestAnimationFrame(tick)
    }
    rafRef.current=requestAnimationFrame(tick)
    return()=>cancelAnimationFrame(rafRef.current)
  },[])

  const feed=(id)=>{
    playNom(); setMouthOpen(true)
    setTimeout(()=>setMouthOpen(false),400)
    const newFed=fed+1
    setFed(newFed)
    setFruits(prev=>prev.map(f=>f.id===id?{...makeFruit(),id:f.id}:f))
    // stars burst
    const ns=Array.from({length:6},(_,i)=>({
      id:Date.now()+i,
      x:50+Math.cos(i/6*Math.PI*2)*15,
      y:40+Math.sin(i/6*Math.PI*2)*15,
    }))
    setStars(ns); setTimeout(()=>setStars([]),700)
    setHappy(true); setTimeout(()=>setHappy(false),600)
    if(newFed%5===0){
      playHappy()
      setGrow(g=>Math.min(g+0.12,1.5))
    }
    if(newFed>=8){
      setTimeout(()=>{
        setDino(d=>(d+1)%DINOS.length)
        setFed(0); setGrow(1)
      },1200)
    }
  }

  const d=DINOS[dino]

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:`linear-gradient(180deg,#e8f5e9 0%,#c8e6c9 60%,#a5d6a7 100%)`,
      fontFamily:'cursive',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:d.color,border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.3rem',color:'#fff',
        boxShadow:`0 4px 12px ${d.color}88`}}>🍎 {fed}/8</div>

      {/* Dino */}
      <div style={{
        position:'absolute',left:'50%',top:'38%',
        transform:`translate(-50%,-50%) scale(${grow}) ${happy?'rotate(-5deg)':'rotate(0deg)'}`,
        fontSize:`clamp(5rem,18vw,10rem)`,lineHeight:1,
        transition:'transform 0.2s',
        filter:`drop-shadow(0 8px 16px ${d.color}66)`,
        animation: happy?'bounce 0.3s ease-in-out':mouthOpen?'none':'bounce 3s ease-in-out infinite',
      }}>
        {d.body}
      </div>

      {/* Happy expression */}
      {happy && (
        <div style={{position:'absolute',left:'58%',top:'22%',fontSize:'2.5rem',
          animation:'popIn 0.3s ease',pointerEvents:'none'}}>😄</div>
      )}

      {/* Stars */}
      {stars.map(s=>(
        <div key={s.id} style={{position:'absolute',left:`${s.x}%`,top:`${s.y}%`,
          fontSize:'1.8rem',pointerEvents:'none',animation:'starFloat 0.7s ease-out forwards'}}>⭐</div>
      ))}

      {/* Fruits */}
      {fruits.map(f=>(
        <button key={f.id} onClick={()=>feed(f.id)}
          style={{position:'absolute',left:`${f.x}%`,top:`${f.y}vh`,
            background:'none',border:'none',cursor:'pointer',
            fontSize:'clamp(2.8rem,9vw,4.5rem)',
            transform:`translateX(-50%) rotate(${Math.sin(f.wobble)*15}deg)`,
            filter:'drop-shadow(0 4px 8px rgba(0,0,0,0.25))',
          }}>{f.emoji}</button>
      ))}

      {/* Hint */}
      <div style={{position:'absolute',bottom:16,left:'50%',transform:'translateX(-50%)',
        fontSize:'1rem',color:'#2e7d32',fontFamily:'cursive',fontWeight:'bold',
        background:'rgba(255,255,255,0.8)',padding:'6px 18px',borderRadius:30,pointerEvents:'none'}}>
        👆 Натискай на фрукти!
      </div>
    </div>
  )
}

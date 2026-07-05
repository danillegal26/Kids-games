import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'
import styles from './BugGame.module.css'

let sid=0
function makeStar() {
  return { id:sid++, x:5+Math.random()*88, y:-10,
    speed:0.04+Math.random()*0.06, emoji:['⭐','🌟','💫','✨'][Math.floor(Math.random()*4)] }
}

export default function StarCatch({ onBack }) {
  const [stars, setStars] = useState(() => Array.from({length:4}, makeStar))
  const [score, setScore] = useState(0)
  const rafRef = useRef(null)
  const lastRef = useRef(performance.now())

  useEffect(() => {
    const tick=(now)=>{
      const dt=Math.min(now-lastRef.current,50); lastRef.current=now
      setStars(prev=>prev.map(s=>{
        const ny=s.y+s.speed*dt
        if(ny>110) return {...makeStar(),id:s.id}
        return {...s,y:ny}
      }))
      rafRef.current=requestAnimationFrame(tick)
    }
    rafRef.current=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(rafRef.current)
  },[])

  const catch_ = (id) => {
    try{const ac=new(window.AudioContext||window.webkitAudioContext)()
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=880;g.gain.setValueAtTime(0.4,0)
      g.gain.exponentialRampToValueAtTime(0.001,0.3)
      o.connect(g);g.connect(ac.destination);o.start();o.stop(0.3)}catch(e){}
    setScore(s=>s+1)
    setStars(prev=>prev.map(s=>s.id===id?{...makeStar(),id:s.id}:s))
  }

  return (
    <div className={styles.screen} style={{background:'linear-gradient(180deg,#0d1b4b 0%,#1a237e 60%,#283593 100%)'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#f9a825',border:'3px solid #fff',borderRadius:50,padding:'8px 20px',fontSize:'1.4rem',color:'#fff',fontFamily:'cursive'}}>⭐ {score}</div>
      {stars.map(s=>(
        <button key={s.id} style={{position:'absolute',background:'none',border:'none',
          left:`${s.x}%`,top:`${s.y}vh`,fontSize:'clamp(3rem,10vw,5rem)',cursor:'pointer',
          filter:'drop-shadow(0 0 12px #FFD600)'}}
          onPointerDown={()=>catch_(s.id)}>{s.emoji}</button>
      ))}
    </div>
  )
}

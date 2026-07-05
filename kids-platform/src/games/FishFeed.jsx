import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const FISH_EMOJIS=['🐠','🐟','🐡','🦈','🐙']
let ffid=0
function makeFish(){
  const dir=Math.random()>0.5?1:-1
  return{id:ffid++,x:dir>0?-10:110,y:20+Math.random()*65,
    speed:(0.015+Math.random()*0.02)*dir,
    emoji:FISH_EMOJIS[Math.floor(Math.random()*FISH_EMOJIS.length)],
    fed:false,hungry:true}
}

let fid2=0
function makeFood(x,y){return{id:fid2++,x,y,vy:0.04}}

export default function FishFeed({onBack}){
  const [fish,setFish]=useState(()=>Array.from({length:4},makeFish))
  const [food,setFood]=useState([])
  const [score,setScore]=useState(0)
  const rafRef=useRef(null); const lastRef=useRef(performance.now())

  useEffect(()=>{
    const tick=(now)=>{
      const dt=Math.min(now-lastRef.current,50); lastRef.current=now
      setFish(prev=>prev.map(f=>{
        const nx=f.x+f.speed*dt
        if(nx<-15||nx>115)return{...makeFish(),id:f.id}
        return{...f,x:nx}
      }))
      setFood(prev=>{
        const next=prev.map(fd=>{const ny=fd.y+fd.vy*dt; return{...fd,y:ny}}).filter(fd=>fd.y<110)
        // check collision with fish
        let sc=0
        const result=next.filter(fd=>{
          const hit=fish.some(f=>Math.abs(f.x-fd.x)<8&&Math.abs(f.y-fd.y)<8)
          if(hit){sc++;return false}
          return true
        })
        if(sc>0)setScore(s=>s+sc)
        return result
      })
      rafRef.current=requestAnimationFrame(tick)
    }
    rafRef.current=requestAnimationFrame(tick)
    return()=>cancelAnimationFrame(rafRef.current)
  },[fish])

  const drop=(e)=>{
    const rect=e.currentTarget.getBoundingClientRect()
    const x=((e.clientX-rect.left)/rect.width)*100
    const y=((e.clientY-rect.top)/rect.height)*100
    setFood(prev=>[...prev,makeFood(x,y)])
    try{const ac=new(window.AudioContext||window.webkitAudioContext)()
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=600;o.type='sine';g.gain.setValueAtTime(0.2,0)
      g.gain.exponentialRampToValueAtTime(0.001,0.1)
      o.connect(g);g.connect(ac.destination);o.start();o.stop(0.1)}catch(e2){}
  }

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:'linear-gradient(180deg,#e3f2fd 0%,#29b6f6 40%,#0277bd 100%)',
      userSelect:'none',cursor:'pointer'}} onClick={drop}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#00838f',border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.4rem',color:'#fff',fontFamily:'cursive'}}>🐠 {score}</div>
      <div style={{position:'absolute',top:'42%',left:'50%',transform:'translate(-50%,-50%)',
        fontSize:'1.1rem',color:'rgba(255,255,255,0.7)',fontFamily:'cursive',textAlign:'center',
        pointerEvents:'none'}}>👆 Натискай щоб кидати їжу!</div>
      {fish.map(f=>(
        <div key={f.id} style={{position:'absolute',left:`${f.x}%`,top:`${f.y}vh`,
          fontSize:'clamp(2.5rem,8vw,4rem)',
          transform:f.speed<0?'scaleX(-1)':'scaleX(1)',transition:'none',pointerEvents:'none'}}>
          {f.emoji}
        </div>
      ))}
      {food.map(fd=>(
        <div key={fd.id} style={{position:'absolute',left:`${fd.x}%`,top:`${fd.y}vh`,
          fontSize:'1.5rem',pointerEvents:'none',transform:'translateX(-50%)'}}>🟡</div>
      ))}
    </div>
  )
}

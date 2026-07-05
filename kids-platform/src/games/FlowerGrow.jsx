import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const FLOWERS=['🌸','🌺','🌻','🌹','🌷','🌼','💐']
const POTS=[0,1,2,3,4,5]

export default function FlowerGrow({onBack}){
  const [pots,setPots]=useState(()=>POTS.map(()=>({stage:0,emoji:'🪴',watered:false})))
  const [score,setScore]=useState(0)
  const [watering,setWatering]=useState(true)

  const tap=(i)=>{
    setPots(prev=>{
      const next=[...prev]
      const p={...next[i]}
      if(p.stage<3){
        p.stage++
        p.emoji=['🌱','🌿','🌸','🌺'][p.stage] || FLOWERS[i%FLOWERS.length]
        setScore(s=>s+1)
        try{const ac=new(window.AudioContext||window.webkitAudioContext)()
          const o=ac.createOscillator(),g=ac.createGain()
          o.frequency.value=440+p.stage*110;o.type='sine'
          g.gain.setValueAtTime(0.3,0);g.gain.exponentialRampToValueAtTime(0.001,0.3)
          o.connect(g);g.connect(ac.destination);o.start();o.stop(0.3)}catch(e){}
      }
      next[i]=p
      return next
    })
  }

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:'linear-gradient(180deg,#e8f5e9,#c8e6c9)',display:'flex',
      flexDirection:'column',alignItems:'center',justifyContent:'center',
      gap:20,padding:'60px 16px 20px',fontFamily:'cursive'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#d81b60',border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.4rem',color:'#fff'}}>🌸 {score}</div>
      <div style={{fontSize:'1.3rem',color:'#2e7d32',fontWeight:'bold'}}>
        {watering?'💧 Натискай щоб поливати!':'🌸 Чудово!'}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,width:'100%',maxWidth:400}}>
        {pots.map((p,i)=>(
          <button key={i} onClick={()=>tap(i)}
            style={{background:'rgba(255,255,255,0.8)',border:'3px solid #a5d6a7',
              borderRadius:20,padding:'16px 8px',display:'flex',flexDirection:'column',
              alignItems:'center',gap:4,cursor:p.stage<3?'pointer':'default',
              boxShadow:'0 6px 18px rgba(0,0,0,0.1)',
              transform:p.stage>0?`scale(${1+p.stage*0.05})`:'scale(1)',transition:'transform 0.3s'}}>
            <span style={{fontSize:'clamp(2.5rem,9vw,4rem)',lineHeight:1}}>{p.emoji}</span>
            <span style={{fontSize:'0.75rem',color:'#558b2f'}}>{'💧'.repeat(p.stage)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

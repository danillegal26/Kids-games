import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const ANIMALS=[
  {emoji:'🐮',name:'Корова',sound:'МУ-У-У!',freq:180,dur:0.8},
  {emoji:'🐷',name:'Свинка',sound:'ХРЮ!',freq:400,dur:0.4},
  {emoji:'🐔',name:'Курка',sound:'КО-КО!',freq:600,dur:0.5},
  {emoji:'🐶',name:'Собачка',sound:'ГАВ!',freq:520,dur:0.35},
  {emoji:'🐱',name:'Котик',sound:'МЯУ!',freq:700,dur:0.6},
  {emoji:'🐸',name:'Жабка',sound:'КВА!',freq:300,dur:0.3},
  {emoji:'🦆',name:'Качка',sound:'КРЯ!',freq:450,dur:0.4},
  {emoji:'🐑',name:'Овечка',sound:'БЕ-Е!',freq:260,dur:0.7},
]

function playAnimal(a){
  try{
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.setValueAtTime(a.freq,0)
    o.frequency.exponentialRampToValueAtTime(a.freq*0.7,a.dur)
    o.type='sine'
    g.gain.setValueAtTime(0.5,0)
    g.gain.exponentialRampToValueAtTime(0.001,a.dur)
    o.connect(g);g.connect(ac.destination)
    o.start();o.stop(a.dur)
  }catch(e){}
}

export default function AnimalSounds({onBack}){
  const [active,setActive]=useState(null)
  const [score,setScore]=useState(0)

  const tap=(a,idx)=>{
    setActive(idx); setScore(s=>s+1)
    playAnimal(a)
    setTimeout(()=>setActive(null),600)
  }

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:'linear-gradient(135deg,#e8f5e9,#f1f8e9)',display:'flex',flexDirection:'column',
      alignItems:'center',justifyContent:'center',gap:16,padding:'60px 12px 20px',fontFamily:'cursive'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#43a047',border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.4rem',color:'#fff'}}>🎵 {score}</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,width:'100%',maxWidth:500}}>
        {ANIMALS.map((a,i)=>(
          <button key={i} onClick={()=>tap(a,i)}
            style={{background:active===i?'#fff9c4':'#fff',border:'4px solid #43a047',
              borderRadius:24,padding:'12px 4px',display:'flex',flexDirection:'column',
              alignItems:'center',gap:6,cursor:'pointer',
              transform:active===i?'scale(1.15)':'scale(1)',transition:'transform 0.1s',
              boxShadow:'0 6px 18px rgba(0,0,0,0.12)'}}>
            <span style={{fontSize:'clamp(2rem,8vw,3rem)'}}>{a.emoji}</span>
            <span style={{fontSize:'clamp(0.7rem,2.5vw,0.9rem)',color:'#2e7d32',fontWeight:'bold'}}>{a.sound}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

import { useState, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const COLORS=['#e53935','#f9a825','#43a047','#1e88e5','#8e24aa','#ff7043','#00acc1','#ec407a']
const SHAPES=['⭐','❤️','🌟','🎀','🔵','🟡','🟢','🔴']
const GUESTS=['🐦','🐱','🌸','🦋','⭐']

function playPlop(){try{const ac=new(window.AudioContext||window.webkitAudioContext)()
  const o=ac.createOscillator(),g=ac.createGain()
  o.frequency.setValueAtTime(200+Math.random()*200,0);o.frequency.exponentialRampToValueAtTime(100,0.25)
  o.type='sine';g.gain.setValueAtTime(0.5,0);g.gain.exponentialRampToValueAtTime(0.001,0.3)
  o.connect(g);g.connect(ac.destination);o.start();o.stop(0.3)}catch(e){}}
function playFanfare(){try{const ac=new(window.AudioContext||window.webkitAudioContext)()
  ;[262,330,392,523,659,784,1047].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.value=f;o.type='triangle'
    g.gain.setValueAtTime(0,i*0.08);g.gain.linearRampToValueAtTime(0.35,i*0.08+0.04)
    g.gain.exponentialRampToValueAtTime(0.001,i*0.08+0.4)
    o.connect(g);g.connect(ac.destination);o.start(i*0.08);o.stop(i*0.08+0.4)
  })}catch(e){}}

const MAX=8
export default function TowerBuild({onBack}){
  const [blocks,setBlocks]=useState([])
  const [done,setDone]=useState(false)
  const [confetti,setConfetti]=useState([])
  const idx=useRef(0)

  const place=()=>{
    if(done)return;playPlop()
    const i=idx.current++;const guest=Math.random()>0.6?GUESTS[Math.floor(Math.random()*GUESTS.length)]:null
    const nb={id:Date.now(),color:COLORS[i%COLORS.length],shape:SHAPES[i%SHAPES.length],guest}
    const next=[...blocks,nb]
    setBlocks(next)
    if(next.length>=MAX){
      playFanfare();setDone(true)
      const cf=Array.from({length:35},(_,j)=>({id:j,x:Math.random()*100,y:-5,
        color:COLORS[j%COLORS.length],speed:0.6+Math.random()*1.4}))
      setConfetti(cf)
      setTimeout(()=>{setBlocks([]);setDone(false);setConfetti([]);idx.current=0},4000)
    }
  }

  const BLOCK_H=Math.min(56,(window.innerHeight*0.48)/MAX)

  return(
    <div style={{position:'fixed',inset:0,overflow:'hidden',
      background:'linear-gradient(180deg,#87CEEB 0%,#e3f2fd 50%,#fff9c4 80%,#a5d6a7 100%)',
      fontFamily:'cursive',userSelect:'none',cursor:'pointer',
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',
      paddingBottom:'3%'}} onClick={place}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,background:'#6d4c41',
        border:'3px solid #fff',borderRadius:50,padding:'8px 20px',
        fontSize:'1.3rem',color:'#fff'}}>🏗️ {blocks.length}/{MAX}</div>

      {/* Sky decorations */}
      <div style={{position:'fixed',top:'5%',left:'50%',transform:'translateX(-50%)',
        fontSize:'clamp(2rem,6vw,3.5rem)',animation:!done?'bounce 3s ease-in-out infinite':'none'}}>
        🏗️
      </div>
      {done&&<div style={{position:'fixed',top:'10%',left:'50%',transform:'translateX(-50%)',
        fontSize:'clamp(1.4rem,5vw,2.2rem)',fontWeight:'bold',color:'#e53935',
        background:'rgba(255,255,255,0.95)',padding:'12px 28px',borderRadius:20,
        boxShadow:'0 8px 24px rgba(0,0,0,0.15)',animation:'bounce 0.6s ease-in-out infinite',
        textAlign:'center',zIndex:200}}>🎉 Будинок готовий!</div>}

      {/* Clouds */}
      {[15,45,75].map((x,i)=>(
        <div key={i} style={{position:'fixed',top:`${8+i*5}%`,left:`${x}%`,
          fontSize:i===1?'3.5rem':'2.5rem',opacity:0.8,pointerEvents:'none',
          animation:`bounce ${3+i}s ease-in-out infinite`}}>☁️</div>
      ))}

      {/* Tower */}
      <div style={{display:'flex',flexDirection:'column-reverse',alignItems:'center',gap:3,zIndex:5}}>
        {blocks.map((b,i)=>{
          const isTop=i===blocks.length-1
          return(
            <div key={b.id} style={{
              width:`clamp(${60-i*0}px,${22-i*0.3}vw,180px)`,
              height:BLOCK_H,background:b.color,borderRadius:10,
              display:'flex',alignItems:'center',justifyContent:'space-between',
              padding:'0 10px',boxShadow:'0 4px 12px rgba(0,0,0,0.18)',
              border:'3px solid rgba(255,255,255,0.5)',
              animation:isTop?'popIn 0.3s ease':'none',position:'relative',
            }}>
              <span style={{fontSize:`${BLOCK_H*0.45}px`}}>{b.shape}</span>
              {/* Windows */}
              <div style={{display:'flex',gap:4}}>
                {[0,1].map(w=>(
                  <div key={w} style={{width:BLOCK_H*0.28,height:BLOCK_H*0.4,
                    background:'#fff9c4',borderRadius:3,border:'2px solid rgba(0,0,0,0.1)',
                    display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:`${BLOCK_H*0.22}px`}}>💡</div>
                ))}
              </div>
              {b.guest&&isTop&&(
                <div style={{position:'absolute',top:-30,right:8,fontSize:'1.5rem',
                  animation:'bounce 1s ease-in-out infinite'}}>{b.guest}</div>
              )}
            </div>
          )
        })}
        {/* Base */}
        <div style={{width:'clamp(80px,28vw,220px)',height:16,background:'#795548',
          borderRadius:'0 0 8px 8px',boxShadow:'0 4px 8px rgba(0,0,0,0.2)'}}/>
      </div>

      {!done&&<div style={{position:'fixed',bottom:'1%',left:'50%',
        transform:'translateX(-50%)',fontSize:'0.95rem',color:'#5d4037',fontFamily:'cursive',
        fontWeight:'bold',background:'rgba(255,255,255,0.85)',padding:'6px 18px',
        borderRadius:30,pointerEvents:'none',zIndex:10}}>
        👆 Натискай щоб ставити кубики!</div>}
      {confetti.map(c=>(
        <div key={c.id} style={{position:'fixed',left:`${c.x}%`,top:`${c.y}vh`,
          width:10,height:10,borderRadius:2,background:c.color,pointerEvents:'none',zIndex:200}}/>
      ))}
    </div>
  )
}

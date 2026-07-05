import { useState, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const BLOCK_COLORS = [
  '#e53935','#f9a825','#43a047','#1e88e5','#8e24aa',
  '#ff7043','#00acc1','#ec407a','#558b2f','#6d4c41',
]
const BLOCK_EMOJIS = ['⭐','❤️','🌟','🎀','🔵','🟡','🟢','🔴','🟣','🟠']
const GUESTS = ['🐦','🐱','🌸','🦋','⭐']

function playPlop() {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.setValueAtTime(200+Math.random()*200,0)
    o.frequency.exponentialRampToValueAtTime(100,0.25)
    o.type='sine'
    g.gain.setValueAtTime(0.5,0); g.gain.exponentialRampToValueAtTime(0.001,0.3)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.3)
  } catch(e) {}
}

function playFanfare() {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    ;[262,330,392,523,659,784,1047].forEach((f,i)=>{
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=f; o.type='triangle'
      g.gain.setValueAtTime(0,i*0.08)
      g.gain.linearRampToValueAtTime(0.35,i*0.08+0.04)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.08+0.4)
      o.connect(g); g.connect(ac.destination); o.start(i*0.08); o.stop(i*0.08+0.4)
    })
  } catch(e) {}
}

export default function TowerBuild({ onBack }) {
  const [blocks, setBlocks] = useState([])
  const [placing, setPlacing] = useState(false)
  const [done, setDone] = useState(false)
  const [confetti, setConfetti] = useState([])
  const [windows, setWindows] = useState(false)
  const [balloons, setBalloons] = useState(false)
  const blockIdx = useRef(0)

  const MAX = 8

  const place = () => {
    if (placing || done) return
    setPlacing(true)
    playPlop()

    const idx = blockIdx.current % BLOCK_COLORS.length
    blockIdx.current++
    const newBlock = {
      id: Date.now(),
      color: BLOCK_COLORS[idx],
      emoji: BLOCK_EMOJIS[idx % BLOCK_EMOJIS.length],
      guest: Math.random() > 0.6 ? GUESTS[Math.floor(Math.random()*GUESTS.length)] : null,
    }
    const newBlocks = [...blocks, newBlock]
    setBlocks(newBlocks)

    setTimeout(() => setPlacing(false), 400)

    if (newBlocks.length >= MAX) {
      playFanfare()
      setDone(true)
      setWindows(true)
      setBalloons(true)
      const cf = Array.from({length:35},(_,i)=>({
        id:i, x:Math.random()*100, y:-5,
        color:BLOCK_COLORS[i%BLOCK_COLORS.length],
        speed:0.6+Math.random()*1.4,
      }))
      setConfetti(cf)
      setTimeout(() => {
        setBlocks([]); setDone(false); setConfetti([])
        setWindows(false); setBalloons(false)
        blockIdx.current=0
      }, 4000)
    }
  }

  const BLOCK_H = Math.min(60, (window.innerHeight * 0.5) / MAX)

  return (
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:'linear-gradient(180deg,#87CEEB 0%,#e3f2fd 50%,#fff9c4 80%,#a5d6a7 100%)',
      fontFamily:'cursive',userSelect:'none',cursor:'pointer'}}
      onClick={place}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#6d4c41',border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>
        🏗️ {blocks.length}/{MAX}
      </div>

      {/* Crane */}
      <div style={{position:'absolute',top:'5%',left:'50%',transform:'translateX(-50%)',
        fontSize:'clamp(2.5rem,8vw,4rem)',
        animation:placing?'none':'bounce 3s ease-in-out infinite'}}>🏗️</div>

      {/* Balloons on completion */}
      {balloons && ['🎈','🎈','🎈','🎈','🎈'].map((b,i)=>(
        <div key={i} style={{position:'absolute',bottom:'20%',
          left:`${10+i*18}%`,fontSize:'2.5rem',
          animation:`float ${2+i*0.3}s ease-in-out infinite`}}>{b}</div>
      ))}

      {/* Tower */}
      <div style={{position:'absolute',bottom:'8%',left:'50%',transform:'translateX(-50%)',
        display:'flex',flexDirection:'column-reverse',alignItems:'center',gap:2}}>
        {blocks.map((b,i)=>(
          <div key={b.id} style={{
            width:`clamp(${60+i*0}px,${22-i*0.5}vw,180px)`,
            height:BLOCK_H,
            background:b.color,
            borderRadius:10,
            display:'flex',alignItems:'center',justifyContent:'space-between',
            padding:'0 10px',
            boxShadow:'0 4px 12px rgba(0,0,0,0.18)',
            border:'3px solid rgba(255,255,255,0.5)',
            animation: i===blocks.length-1?'popIn 0.3s ease':'none',
            position:'relative',
          }}>
            <span style={{fontSize:`${BLOCK_H*0.45}px`}}>{b.emoji}</span>
            {/* Windows on done */}
            {windows && (
              <div style={{display:'flex',gap:4}}>
                {[0,1].map(w=>(
                  <div key={w} style={{width:BLOCK_H*0.28,height:BLOCK_H*0.4,
                    background:'#fff9c4',borderRadius:3,border:'2px solid rgba(0,0,0,0.1)',
                    display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:`${BLOCK_H*0.22}px`}}>👋</div>
                ))}
              </div>
            )}
            {/* Guest on roof */}
            {b.guest && i===blocks.length-1 && (
              <div style={{position:'absolute',top:-30,right:8,fontSize:'1.5rem',
                animation:'bounce 1s ease-in-out infinite'}}>{b.guest}</div>
            )}
          </div>
        ))}
        {/* Base */}
        <div style={{width:'clamp(80px,28vw,220px)',height:16,background:'#795548',
          borderRadius:'0 0 8px 8px',boxShadow:'0 4px 8px rgba(0,0,0,0.2)'}}/>
      </div>

      {/* Done celebration */}
      {done && (
        <div style={{position:'absolute',top:'12%',left:'50%',transform:'translateX(-50%)',
          fontSize:'clamp(1.4rem,5vw,2.2rem)',fontWeight:'bold',color:'#e53935',
          background:'rgba(255,255,255,0.95)',padding:'12px 28px',borderRadius:20,
          boxShadow:'0 8px 24px rgba(0,0,0,0.15)',animation:'bounce 0.6s ease-in-out infinite',
          textAlign:'center'}}>🎉 Будинок готовий! 🎉</div>
      )}

      {/* Hint */}
      {!done && (
        <div style={{position:'absolute',bottom:'2%',left:'50%',transform:'translateX(-50%)',
          fontSize:'1rem',color:'#5d4037',fontFamily:'cursive',fontWeight:'bold',
          background:'rgba(255,255,255,0.85)',padding:'6px 18px',borderRadius:30,
          pointerEvents:'none'}}>👆 Натискай щоб ставити кубики!</div>
      )}

      {/* Confetti */}
      {confetti.map(c=>(
        <div key={c.id} style={{position:'absolute',left:`${c.x}%`,top:`${c.y}vh`,
          width:10,height:10,borderRadius:2,background:c.color,pointerEvents:'none'}}/>
      ))}
    </div>
  )
}

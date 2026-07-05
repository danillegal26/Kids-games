import { useState, useEffect, useRef, useCallback } from 'react'
import BackButton from '../components/BackButton.jsx'

let snowId=0
function makeSnow(W,H){
  return{id:snowId++,
    x:Math.random()*W,y:Math.random()*H*0.6,
    vx:(Math.random()-0.5)*3,vy:1+Math.random()*3,
    size:4+Math.random()*8,alpha:0.6+Math.random()*0.4}
}

export default function SnowGlobe({onBack}){
  const canvasRef=useRef(null)
  const snowRef=useRef([])
  const rafRef=useRef(null)
  const [score,setScore]=useState(0)

  const shake=useCallback(()=>{
    const canvas=canvasRef.current
    if(!canvas)return
    const W=canvas.width,H=canvas.height
    for(let i=0;i<40;i++)snowRef.current.push(makeSnow(W,H))
    snowRef.current=snowRef.current.slice(-200)
    setScore(s=>s+1)
    try{const ac=new(window.AudioContext||window.webkitAudioContext)()
      const b=ac.createBuffer(1,ac.sampleRate*0.3,ac.sampleRate)
      const d=b.getChannelData(0)
      for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*0.15*Math.exp(-i/(ac.sampleRate*0.15))
      const s=ac.createBufferSource(),g=ac.createGain()
      s.buffer=b;g.gain.setValueAtTime(0.5,0)
      s.connect(g);g.connect(ac.destination);s.start()}catch(e){}
  },[])

  useEffect(()=>{
    const canvas=canvasRef.current
    const ctx=canvas.getContext('2d')
    const resize=()=>{canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight}
    resize(); window.addEventListener('resize',resize)

    const tick=()=>{
      const W=canvas.width,H=canvas.height
      ctx.clearRect(0,0,W,H)
      // globe bg
      ctx.fillStyle='#e3f2fd'; ctx.fillRect(0,0,W,H)
      // snowman
      const cx=W/2,cy=H*0.72
      ctx.fillStyle='#fff'
      ctx.beginPath();ctx.arc(cx,cy,50,0,Math.PI*2);ctx.fill()
      ctx.beginPath();ctx.arc(cx,cy-85,38,0,Math.PI*2);ctx.fill()
      ctx.beginPath();ctx.arc(cx,cy-140,28,0,Math.PI*2);ctx.fill()
      // face
      ctx.fillStyle='#333'
      ctx.beginPath();ctx.arc(cx-10,cy-148,5,0,Math.PI*2);ctx.fill()
      ctx.beginPath();ctx.arc(cx+10,cy-148,5,0,Math.PI*2);ctx.fill()
      ctx.fillStyle='#e53935'
      ctx.fillRect(cx-8,cy-135,16,5)
      // hat
      ctx.fillStyle='#212121'
      ctx.fillRect(cx-30,cy-170,60,8)
      ctx.fillRect(cx-20,cy-210,40,42)
      // tree
      ctx.fillStyle='#2e7d32'
      ctx.beginPath();ctx.moveTo(W*0.2,cy);ctx.lineTo(W*0.2-35,cy);ctx.lineTo(W*0.2,cy-80);ctx.closePath();ctx.fill()
      ctx.beginPath();ctx.moveTo(W*0.8,cy);ctx.lineTo(W*0.8+35,cy);ctx.lineTo(W*0.8,cy-80);ctx.closePath();ctx.fill()
      // ground
      ctx.fillStyle='#bbdefb'
      ctx.fillRect(0,cy,W,H-cy)

      // snow
      snowRef.current=snowRef.current.filter(s=>{
        s.x+=s.vx; s.y+=s.vy; s.vy*=0.99; s.vx*=0.98
        if(s.y>cy)return false
        ctx.fillStyle=`rgba(255,255,255,${s.alpha})`
        ctx.beginPath();ctx.arc(s.x,s.y,s.size,0,Math.PI*2);ctx.fill()
        return true
      })
      rafRef.current=requestAnimationFrame(tick)
    }
    rafRef.current=requestAnimationFrame(tick)
    return()=>{cancelAnimationFrame(rafRef.current);window.removeEventListener('resize',resize)}
  },[])

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:'#1565c0',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#1565c0',border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.4rem',color:'#fff',fontFamily:'cursive'}}>❄️ {score}</div>
      <canvas ref={canvasRef} style={{width:'100%',height:'100%',display:'block',cursor:'pointer'}}
        onPointerDown={shake}/>
      <div style={{position:'absolute',bottom:20,left:'50%',transform:'translateX(-50%)',
        fontSize:'1.1rem',color:'rgba(255,255,255,0.8)',fontFamily:'cursive',textAlign:'center',
        pointerEvents:'none'}}>👆 Натискай щоб трясти шар!</div>
    </div>
  )
}

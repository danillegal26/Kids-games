import { useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const RAINBOW=['#e53935','#f57c00','#f9a825','#43a047','#1e88e5','#5e35b1','#d81b60']

export default function RainbowDraw({onBack}){
  const canvasRef=useRef(null)
  const drawing=useRef(false)
  const colorIdx=useRef(0)
  const [score,setScore]=useState(0)

  const getPos=(e,rect)=>{
    const src=e.touches?e.touches[0]:e
    return[src.clientX-rect.left,src.clientY-rect.top]
  }

  const start=(e)=>{
    drawing.current=true
    const canvas=canvasRef.current
    const ctx=canvas.getContext('2d')
    const rect=canvas.getBoundingClientRect()
    const[x,y]=getPos(e,rect)
    ctx.beginPath(); ctx.moveTo(x,y)
    colorIdx.current=(colorIdx.current+1)%RAINBOW.length
  }

  const draw=(e)=>{
    if(!drawing.current)return
    e.preventDefault()
    const canvas=canvasRef.current
    const ctx=canvas.getContext('2d')
    const rect=canvas.getBoundingClientRect()
    const[x,y]=getPos(e,rect)
    ctx.lineTo(x,y)
    ctx.strokeStyle=RAINBOW[colorIdx.current]
    ctx.lineWidth=20; ctx.lineCap='round'; ctx.lineJoin='round'
    ctx.stroke()
    setScore(s=>Math.min(s+1,9999))
  }

  const clear=()=>{
    const canvas=canvasRef.current
    const ctx=canvas.getContext('2d')
    ctx.clearRect(0,0,canvas.width,canvas.height)
    setScore(0)
  }

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',display:'flex',flexDirection:'column',
      background:'#fff',overflow:'hidden'}}>
      <BackButton onClick={onBack}/>
      <button onClick={clear} style={{position:'absolute',top:14,left:70,background:'#fff',
        border:'3px solid #f57c00',borderRadius:50,padding:'8px 16px',fontSize:'1rem',
        cursor:'pointer',fontFamily:'cursive',fontWeight:'bold',color:'#f57c00',zIndex:10}}>🗑️ Стерти</button>
      <div style={{position:'absolute',top:14,right:14,background:'linear-gradient(90deg,#e53935,#f9a825,#43a047,#1e88e5)',
        border:'3px solid #fff',borderRadius:50,padding:'8px 20px',fontSize:'1.2rem',color:'#fff',
        fontFamily:'cursive',fontWeight:'bold',zIndex:10}}>🌈 Малюй!</div>
      <canvas ref={canvasRef} style={{flex:1,touchAction:'none',cursor:'crosshair'}}
        width={window.innerWidth} height={window.innerHeight}
        onPointerDown={start} onPointerMove={draw} onPointerUp={()=>drawing.current=false}
        onPointerLeave={()=>drawing.current=false}/>
    </div>
  )
}

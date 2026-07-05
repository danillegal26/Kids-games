import { useState, useRef, useEffect } from 'react'
import BackButton from '../components/BackButton.jsx'

const COLORS=['#e53935','#f9a825','#43a047','#1e88e5','#8e24aa','#ff7043','#00acc1','#ec407a','#ffffff']

export default function ColorPaint({onBack}){
  const canvasRef=useRef(null)
  const [color,setColor]=useState('#e53935')
  const [score,setScore]=useState(0)
  const drawing=useRef(false)

  useEffect(()=>{
    const canvas=canvasRef.current
    const ctx=canvas.getContext('2d')
    canvas.width=canvas.offsetWidth
    canvas.height=canvas.offsetHeight
    // draw big simple shapes to color
    ctx.fillStyle='#fff9c4'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    // big sun
    ctx.strokeStyle='#333'; ctx.lineWidth=4
    ctx.beginPath(); ctx.arc(canvas.width*0.5,canvas.height*0.35,80,0,Math.PI*2); ctx.stroke()
    // cloud
    ctx.beginPath(); ctx.arc(canvas.width*0.25,canvas.height*0.2,50,0,Math.PI*2); ctx.stroke()
    ctx.beginPath(); ctx.arc(canvas.width*0.38,canvas.height*0.17,40,0,Math.PI*2); ctx.stroke()
    // house
    ctx.strokeRect(canvas.width*0.3,canvas.height*0.6,canvas.width*0.4,canvas.height*0.28)
    ctx.beginPath()
    ctx.moveTo(canvas.width*0.28,canvas.height*0.6)
    ctx.lineTo(canvas.width*0.5,canvas.height*0.42)
    ctx.lineTo(canvas.width*0.72,canvas.height*0.6)
    ctx.stroke()
    // tree
    ctx.beginPath(); ctx.arc(canvas.width*0.15,canvas.height*0.65,45,0,Math.PI*2); ctx.stroke()
    ctx.strokeRect(canvas.width*0.13,canvas.height*0.71,16,canvas.height*0.18)
  },[])

  const paint=(e)=>{
    if(!drawing.current)return
    const canvas=canvasRef.current
    const ctx=canvas.getContext('2d')
    const rect=canvas.getBoundingClientRect()
    const cx=(e.touches?e.touches[0].clientX:e.clientX)-rect.left
    const cy=(e.touches?e.touches[0].clientY:e.clientY)-rect.top
    ctx.fillStyle=color
    ctx.beginPath(); ctx.arc(cx,cy,22,0,Math.PI*2); ctx.fill()
    setScore(s=>Math.min(s+1,999))
  }

  return(
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',
      background:'#fff9c4',display:'flex',flexDirection:'column'}}>
      <BackButton onClick={onBack}/>
      <canvas ref={canvasRef} style={{flex:1,touchAction:'none',cursor:'crosshair'}}
        onPointerDown={e=>{drawing.current=true;paint(e)}}
        onPointerMove={paint}
        onPointerUp={()=>drawing.current=false}
        onPointerLeave={()=>drawing.current=false}/>
      <div style={{display:'flex',justifyContent:'center',gap:8,padding:'12px 8px',
        background:'rgba(255,255,255,0.9)',flexWrap:'wrap'}}>
        {COLORS.map(c=>(
          <button key={c} style={{width:48,height:48,borderRadius:'50%',background:c,
            border:c===color?'4px solid #333':'3px solid rgba(0,0,0,0.15)',cursor:'pointer',
            transform:c===color?'scale(1.2)':'scale(1)',transition:'transform 0.1s'}}
            onClick={()=>setColor(c)}/>
        ))}
      </div>
    </div>
  )
}

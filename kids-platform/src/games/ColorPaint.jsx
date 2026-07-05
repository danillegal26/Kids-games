import { useState, useRef, useEffect } from 'react'
import BackButton from '../components/BackButton.jsx'

const COLORS=['#e53935','#f9a825','#43a047','#1e88e5','#8e24aa','#ff7043','#00acc1','#ec407a','#ffffff']

export default function ColorPaint({ onBack }) {
  const canvasRef = useRef(null)
  const [color, setColor] = useState('#e53935')
  const drawing = useRef(false)
  const lastPos = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const resize = () => {
      const W = canvas.offsetWidth, H = canvas.offsetHeight
      const imgData = ctx.getImageData(0,0,canvas.width,canvas.height)
      canvas.width = W; canvas.height = H
      ctx.putImageData(imgData,0,0)
      drawTemplate(ctx,W,H)
    }
    const W = canvas.offsetWidth, H = canvas.offsetHeight
    canvas.width = W; canvas.height = H
    drawTemplate(ctx,W,H)
    window.addEventListener('resize',resize)
    return () => window.removeEventListener('resize',resize)
  },[])

  function drawTemplate(ctx,W,H) {
    ctx.fillStyle='#fffde7'; ctx.fillRect(0,0,W,H)
    ctx.strokeStyle='#333'; ctx.lineWidth=3
    // sun
    ctx.beginPath(); ctx.arc(W*0.5,H*0.28,H*0.12,0,Math.PI*2); ctx.stroke()
    // cloud
    ctx.beginPath(); ctx.arc(W*0.22,H*0.16,H*0.07,0,Math.PI*2); ctx.stroke()
    ctx.beginPath(); ctx.arc(W*0.33,H*0.13,H*0.055,0,Math.PI*2); ctx.stroke()
    // house
    ctx.strokeRect(W*0.28,H*0.58,W*0.44,H*0.28)
    ctx.beginPath(); ctx.moveTo(W*0.26,H*0.58); ctx.lineTo(W*0.5,H*0.4); ctx.lineTo(W*0.74,H*0.58); ctx.stroke()
    // tree
    ctx.beginPath(); ctx.arc(W*0.14,H*0.62,H*0.065,0,Math.PI*2); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W*0.14,H*0.685); ctx.lineTo(W*0.14,H*0.86); ctx.stroke()
    // door
    ctx.strokeRect(W*0.455,H*0.69,W*0.09,H*0.17)
  }

  const getPos = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const src = e.touches ? e.touches[0] : e
    return { x: src.clientX - rect.left, y: src.clientY - rect.top }
  }

  const paint = (e) => {
    if (!drawing.current) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e)
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(pos.x, pos.y, 18, 0, Math.PI*2); ctx.fill()
    if (lastPos.current) {
      ctx.strokeStyle = color; ctx.lineWidth = 36; ctx.lineCap='round'
      ctx.beginPath(); ctx.moveTo(lastPos.current.x,lastPos.current.y)
      ctx.lineTo(pos.x,pos.y); ctx.stroke()
    }
    lastPos.current = pos
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    drawTemplate(ctx,canvas.width,canvas.height)
  }

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',background:'#fff9c4',
      display:'flex',flexDirection:'column',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <button onClick={clear} style={{
        position:'fixed',top:14,left:70,background:'#fff',
        border:'3px solid #f57c00',borderRadius:50,padding:'8px 14px',
        fontSize:'1rem',cursor:'pointer',fontFamily:'cursive',
        fontWeight:'bold',color:'#f57c00',zIndex:201,
      }}>🗑️</button>
      <canvas ref={canvasRef}
        style={{flex:1,touchAction:'none',cursor:'crosshair',display:'block'}}
        onPointerDown={e=>{drawing.current=true;lastPos.current=null;paint(e)}}
        onPointerMove={paint}
        onPointerUp={()=>{drawing.current=false;lastPos.current=null}}
        onPointerLeave={()=>{drawing.current=false;lastPos.current=null}}/>
      <div style={{
        display:'flex',justifyContent:'center',gap:8,padding:'10px 8px',
        background:'rgba(255,255,255,0.95)',flexWrap:'wrap',
        borderTop:'2px solid rgba(0,0,0,0.1)',
      }}>
        {COLORS.map(c=>(
          <button key={c} onClick={()=>setColor(c)} style={{
            width:44,height:44,borderRadius:'50%',background:c,
            border:c===color?'4px solid #333':'3px solid rgba(0,0,0,0.15)',
            cursor:'pointer',
            transform:c===color?'scale(1.2)':'scale(1)',transition:'transform 0.1s',
          }}/>
        ))}
      </div>
    </div>
  )
}

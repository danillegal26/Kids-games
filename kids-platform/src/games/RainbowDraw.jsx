import { useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

const RAINBOW = ['#e53935','#f57c00','#f9a825','#43a047','#1e88e5','#5e35b1','#d81b60']

export default function RainbowDraw({ onBack }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const colorIdx = useRef(0)

  const getPos = (e, rect) => {
    const src = e.touches ? e.touches[0] : e
    return [src.clientX-rect.left, src.clientY-rect.top]
  }

  const start = (e) => {
    drawing.current = true
    colorIdx.current = (colorIdx.current+1) % RAINBOW.length
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const [x,y] = getPos(e,rect)
    ctx.beginPath(); ctx.moveTo(x,y)
  }

  const draw = (e) => {
    if (!drawing.current) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    const [x,y] = getPos(e,rect)
    ctx.lineTo(x,y)
    ctx.strokeStyle = RAINBOW[colorIdx.current]
    ctx.lineWidth=22; ctx.lineCap='round'; ctx.lineJoin='round'
    ctx.stroke()
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0,0,canvas.width,canvas.height)
  }

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',background:'#fff',
      display:'flex',flexDirection:'column',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <button onClick={clear} style={{
        position:'fixed',top:14,left:70,background:'#fff',
        border:'3px solid #f57c00',borderRadius:50,padding:'8px 14px',
        fontSize:'1rem',cursor:'pointer',fontFamily:'cursive',
        fontWeight:'bold',color:'#f57c00',zIndex:201,
      }}>🗑️ Стерти</button>
      <div style={{
        position:'fixed',top:14,right:14,
        background:'linear-gradient(90deg,#e53935,#f9a825,#43a047,#1e88e5)',
        border:'3px solid #fff',borderRadius:50,padding:'8px 20px',
        fontSize:'1.2rem',color:'#fff',fontFamily:'cursive',fontWeight:'bold',zIndex:200,
      }}>🌈 Малюй!</div>
      <canvas ref={canvasRef}
        style={{flex:1,touchAction:'none',cursor:'crosshair',display:'block'}}
        width={typeof window!=='undefined'?window.innerWidth:800}
        height={typeof window!=='undefined'?window.innerHeight:600}
        onPointerDown={start} onPointerMove={draw}
        onPointerUp={()=>drawing.current=false}
        onPointerLeave={()=>drawing.current=false}/>
    </div>
  )
}

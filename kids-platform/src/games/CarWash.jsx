import { useRef, useState, useEffect } from 'react'
import BackButton from '../components/BackButton.jsx'

const CAR_COLORS = ['#e53935','#1e88e5','#43a047','#f9a825','#8e24aa','#ff7043']

function playHonk() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.value = 440; o.type = 'sawtooth'
    g.gain.setValueAtTime(0.4, 0); g.gain.exponentialRampToValueAtTime(0.001, 0.4)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.4)
  } catch(e) {}
}

function playCheer() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[261,330,392,523,659,784].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.frequency.value=f; o.type='triangle'
      g.gain.setValueAtTime(0,i*0.07); g.gain.linearRampToValueAtTime(0.3,i*0.07+0.04)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.07+0.3)
      o.connect(g); g.connect(ac.destination); o.start(i*0.07); o.stop(i*0.07+0.3)
    })
  } catch(e) {}
}

export default function CarWash({ onBack }) {
  const canvasRef = useRef(null)
  const dirtyRef  = useRef(null)
  const drawing   = useRef(false)
  const cleaned   = useRef(0)
  const total     = useRef(1)
  const [pct, setPct]       = useState(0)
  const [carColor, setCarColor] = useState(CAR_COLORS[0])
  const [celebrating, setCelebrating] = useState(false)
  const [confetti, setConfetti] = useState([])
  const colorIdx = useRef(0)

  function drawCar(ctx, W, H, color, dirty) {
    const cx = W/2, cy = H/2 + 20
    const bw = W*0.7, bh = H*0.22

    // Shadow
    ctx.fillStyle='rgba(0,0,0,0.12)'
    ctx.beginPath(); ctx.ellipse(cx,cy+bh*0.55,bw*0.45,12,0,0,Math.PI*2); ctx.fill()

    // Body
    ctx.fillStyle = color
    ctx.beginPath(); ctx.roundRect(cx-bw/2,cy-bh/2,bw,bh,18); ctx.fill()

    // Roof
    ctx.fillStyle = color
    ctx.beginPath(); ctx.roundRect(cx-bw*0.32,cy-bh/2-bh*0.6,bw*0.64,bh*0.62,14); ctx.fill()

    // Windows
    ctx.fillStyle='rgba(180,230,255,0.85)'
    ctx.beginPath(); ctx.roundRect(cx-bw*0.28,cy-bh/2-bh*0.52,bw*0.24,bh*0.44,8); ctx.fill()
    ctx.beginPath(); ctx.roundRect(cx+bw*0.04,cy-bh/2-bh*0.52,bw*0.24,bh*0.44,8); ctx.fill()

    // Wheels
    ;[cx-bw*0.3, cx+bw*0.3].forEach(wx => {
      ctx.fillStyle='#212121'
      ctx.beginPath(); ctx.arc(wx,cy+bh*0.38,bh*0.34,0,Math.PI*2); ctx.fill()
      ctx.fillStyle='#757575'
      ctx.beginPath(); ctx.arc(wx,cy+bh*0.38,bh*0.2,0,Math.PI*2); ctx.fill()
      ctx.fillStyle='#bdbdbd'
      ctx.beginPath(); ctx.arc(wx,cy+bh*0.38,bh*0.08,0,Math.PI*2); ctx.fill()
    })

    // Headlights
    ;[cx-bw*0.46, cx+bw*0.46].forEach(lx => {
      ctx.fillStyle='#fff9c4'
      ctx.beginPath(); ctx.ellipse(lx,cy,10,7,0,0,Math.PI*2); ctx.fill()
    })

    // Dirt layer
    if (dirty) {
      ctx.globalAlpha = Math.max(0, 1 - cleaned.current/total.current)
      ctx.drawImage(dirty, 0, 0, W, H)
      ctx.globalAlpha = 1
    }
  }

  function buildDirtyCanvas(W, H) {
    const dc = document.createElement('canvas')
    dc.width=W; dc.height=H
    const dx = dc.getContext('2d')
    dx.fillStyle='rgba(101,67,33,0.55)'
    for(let i=0;i<120;i++){
      const x=Math.random()*W, y=Math.random()*H
      const r=8+Math.random()*22
      dx.beginPath(); dx.arc(x,y,r,0,Math.PI*2); dx.fill()
    }
    dx.fillStyle='rgba(0,0,0,0.18)'
    for(let i=0;i<60;i++){
      const x=Math.random()*W, y=Math.random()*H
      dx.beginPath(); dx.arc(x,y,5+Math.random()*14,0,Math.PI*2); dx.fill()
    }
    dirtyRef.current = dc
    cleaned.current  = 0
    total.current    = 180
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      buildDirtyCanvas(canvas.width, canvas.height)
      redraw()
    }
    function redraw() {
      const W=canvas.width, H=canvas.height
      ctx.clearRect(0,0,W,H)
      const g=ctx.createLinearGradient(0,0,0,H)
      g.addColorStop(0,'#e3f2fd'); g.addColorStop(1,'#bbdefb')
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H)
      drawCar(ctx,W,H,carColor,dirtyRef.current)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [carColor])

  const wash = (e) => {
    if (!drawing.current || celebrating) return
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    const rect   = canvas.getBoundingClientRect()
    const src    = e.touches ? e.touches[0] : e
    const x = src.clientX - rect.left, y = src.clientY - rect.top

    // Erase dirt
    const dc = dirtyRef.current
    if (dc) {
      const dx = dc.getContext('2d')
      dx.globalCompositeOperation = 'destination-out'
      dx.beginPath(); dx.arc(x, y, 28, 0, Math.PI*2); dx.fill()
      dx.globalCompositeOperation = 'source-over'
      cleaned.current = Math.min(cleaned.current + 1, total.current)
    }

    // Redraw
    const W=canvas.width, H=canvas.height
    ctx.clearRect(0,0,W,H)
    const g=ctx.createLinearGradient(0,0,0,H)
    g.addColorStop(0,'#e3f2fd'); g.addColorStop(1,'#bbdefb')
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H)
    drawCar(ctx,W,H,carColor,dirtyRef.current)

    const p = Math.round((cleaned.current / total.current) * 100)
    setPct(p)

    if (p >= 95 && !celebrating) {
      setCelebrating(true)
      playHonk(); setTimeout(playCheer, 400)
      const cf = Array.from({length:30},(_,i)=>({
        id:i, x:Math.random()*100, y:-5,
        color:['#ff80ab','#ffd600','#69f0ae','#40c4ff','#ea80fc'][i%5],
        speed: 0.8+Math.random()*1.2,
      }))
      setConfetti(cf)
      setTimeout(() => {
        colorIdx.current = (colorIdx.current+1) % CAR_COLORS.length
        const newColor = CAR_COLORS[colorIdx.current]
        setCarColor(newColor)
        setCelebrating(false); setConfetti([]); setPct(0)
        cleaned.current=0
        const canvas2=canvasRef.current
        buildDirtyCanvas(canvas2.width, canvas2.height)
        const ctx2=canvas2.getContext('2d')
        const W=canvas2.width,H=canvas2.height
        ctx2.clearRect(0,0,W,H)
        const g2=ctx2.createLinearGradient(0,0,0,H)
        g2.addColorStop(0,'#e3f2fd');g2.addColorStop(1,'#bbdefb')
        ctx2.fillStyle=g2; ctx2.fillRect(0,0,W,H)
        drawCar(ctx2,W,H,newColor,dirtyRef.current)
      }, 3000)
    }
  }

  return (
    <div style={{width:'100%',height:'100dvh',position:'relative',overflow:'hidden',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'absolute',top:14,right:14,background:'#1e88e5',border:'3px solid #fff',
        borderRadius:50,padding:'8px 20px',fontSize:'1.3rem',color:'#fff',fontFamily:'cursive'}}>
        🚿 {pct}%
      </div>
      {!celebrating && (
        <div style={{position:'absolute',bottom:20,left:'50%',transform:'translateX(-50%)',
          fontSize:'1.1rem',color:'#1565c0',fontFamily:'cursive',fontWeight:'bold',
          background:'rgba(255,255,255,0.85)',padding:'8px 20px',borderRadius:30,
          pointerEvents:'none'}}>
          🧽 Проведи пальцем по машині!
        </div>
      )}
      {celebrating && (
        <div style={{position:'absolute',top:'20%',left:'50%',transform:'translateX(-50%)',
          fontSize:'clamp(1.5rem,5vw,2.5rem)',fontWeight:'bold',color:'#e53935',
          fontFamily:'cursive',textAlign:'center',animation:'bounce 0.5s ease-in-out infinite',
          background:'rgba(255,255,255,0.9)',padding:'12px 28px',borderRadius:20,
          boxShadow:'0 8px 24px rgba(0,0,0,0.15)'}}>
          🎉 Блискуча! 🎉
        </div>
      )}
      {confetti.map(c=>(
        <div key={c.id} style={{position:'absolute',left:`${c.x}%`,top:`${c.y}vh`,
          width:10,height:10,borderRadius:2,background:c.color,pointerEvents:'none'}}/>
      ))}
      <canvas ref={canvasRef} style={{width:'100%',height:'100%',touchAction:'none',cursor:'crosshair'}}
        onPointerDown={e=>{drawing.current=true; wash(e)}}
        onPointerMove={wash}
        onPointerUp={()=>drawing.current=false}
        onPointerLeave={()=>drawing.current=false}/>
    </div>
  )
}

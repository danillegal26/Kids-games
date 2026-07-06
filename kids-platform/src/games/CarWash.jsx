import { useRef, useState, useEffect } from 'react'
import BackButton from '../components/BackButton.jsx'

const CAR_COLORS=['#e53935','#1e88e5','#43a047','#f9a825','#8e24aa','#ff7043']

function drawCar(ctx,W,H,color,dirty,cleaned,total){
  const cx=W/2,cy=H/2+10,bw=W*0.68,bh=H*0.22
  // Shadow
  ctx.fillStyle='rgba(0,0,0,0.1)';ctx.beginPath()
  ctx.ellipse(cx,cy+bh*0.55,bw*0.44,10,0,0,Math.PI*2);ctx.fill()
  // Body
  ctx.fillStyle=color;ctx.beginPath()
  ctx.roundRect(cx-bw/2,cy-bh/2,bw,bh,16);ctx.fill()
  // Roof
  ctx.fillStyle=color;ctx.beginPath()
  ctx.roundRect(cx-bw*0.3,cy-bh/2-bh*0.58,bw*0.6,bh*0.6,12);ctx.fill()
  // Windows
  ctx.fillStyle='rgba(180,230,255,0.85)'
  ctx.beginPath();ctx.roundRect(cx-bw*0.26,cy-bh/2-bh*0.5,bw*0.22,bh*0.42,8);ctx.fill()
  ctx.beginPath();ctx.roundRect(cx+bw*0.04,cy-bh/2-bh*0.5,bw*0.22,bh*0.42,8);ctx.fill()
  // Wheels
  ;[cx-bw*0.28,cx+bw*0.28].forEach(wx=>{
    ctx.fillStyle='#212121';ctx.beginPath();ctx.arc(wx,cy+bh*0.38,bh*0.34,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#616161';ctx.beginPath();ctx.arc(wx,cy+bh*0.38,bh*0.2,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#bdbdbd';ctx.beginPath();ctx.arc(wx,cy+bh*0.38,bh*0.08,0,Math.PI*2);ctx.fill()
  })
  // Headlights
  ;[cx-bw*0.45,cx+bw*0.45].forEach(lx=>{
    ctx.fillStyle='#fff9c4';ctx.beginPath();ctx.ellipse(lx,cy,10,7,0,0,Math.PI*2);ctx.fill()
  })
  // Dirt overlay
  if(dirty&&total>0){
    const pct=Math.max(0,1-cleaned/total)
    ctx.globalAlpha=pct
    ctx.drawImage(dirty,0,0,W,H)
    ctx.globalAlpha=1
  }
}

function buildDirty(W,H){
  const dc=document.createElement('canvas');dc.width=W;dc.height=H
  const dx=dc.getContext('2d')
  dx.fillStyle='rgba(101,67,33,0.6)'
  for(let i=0;i<120;i++){
    const x=Math.random()*W,y=Math.random()*H,r=8+Math.random()*22
    dx.beginPath();dx.arc(x,y,r,0,Math.PI*2);dx.fill()
  }
  return dc
}

export default function CarWash({onBack}){
  const canvasRef=useRef(null)
  const dirtyRef=useRef(null)
  const drawing=useRef(false)
  const cleaned=useRef(0)
  const total=useRef(180)
  const [pct,setPct]=useState(0)
  const [celebrating,setCelebrating]=useState(false)
  const [colorIdx,setColorIdx]=useState(0)
  const [confetti,setConfetti]=useState([])

  function redraw(){
    const canvas=canvasRef.current;if(!canvas)return
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
    const g=ctx.createLinearGradient(0,0,0,H)
    g.addColorStop(0,'#e3f2fd');g.addColorStop(1,'#bbdefb')
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
    drawCar(ctx,W,H,CAR_COLORS[colorIdx],dirtyRef.current,cleaned.current,total.current)
  }

  useEffect(()=>{
    const canvas=canvasRef.current
    const resize=()=>{canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight
      dirtyRef.current=buildDirty(canvas.width,canvas.height);cleaned.current=0;setPct(0);redraw()}
    resize();window.addEventListener('resize',resize)
    return()=>window.removeEventListener('resize',resize)
  },[colorIdx])

  const wash=(e)=>{
    if(!drawing.current||celebrating)return
    const canvas=canvasRef.current,rect=canvas.getBoundingClientRect()
    const src=e.touches?e.touches[0]:e
    const x=src.clientX-rect.left,y=src.clientY-rect.top
    if(dirtyRef.current){
      const dx=dirtyRef.current.getContext('2d')
      dx.globalCompositeOperation='destination-out'
      dx.beginPath();dx.arc(x,y,30,0,Math.PI*2);dx.fill()
      dx.globalCompositeOperation='source-over'
      cleaned.current=Math.min(cleaned.current+1,total.current)
    }
    redraw()
    const p=Math.round((cleaned.current/total.current)*100);setPct(p)
    if(p>=95&&!celebrating){
      setCelebrating(true)
      try{const ac=new(window.AudioContext||window.webkitAudioContext)()
        const o=ac.createOscillator(),g=ac.createGain()
        o.frequency.value=440;o.type='sawtooth'
        g.gain.setValueAtTime(0.4,0);g.gain.exponentialRampToValueAtTime(0.001,0.4)
        o.connect(g);g.connect(ac.destination);o.start();o.stop(0.4)}catch(e){}
      const cf=Array.from({length:30},(_,i)=>({id:i,x:Math.random()*100,y:-5,
        color:['#ff80ab','#ffd600','#69f0ae','#40c4ff','#ea80fc'][i%5],speed:0.8+Math.random()*1.2}))
      setConfetti(cf)
      setTimeout(()=>{
        setColorIdx(c=>(c+1)%CAR_COLORS.length)
        setCelebrating(false);setConfetti([]);setPct(0);cleaned.current=0
      },3000)
    }
  }

  return(
    <div style={{position:'fixed',inset:0,overflow:'hidden',userSelect:'none'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,background:'#1e88e5',
        border:'3px solid #fff',borderRadius:50,padding:'8px 20px',fontSize:'1.3rem',
        color:'#fff',fontFamily:'cursive'}}>🚿 {pct}%</div>
      {!celebrating&&<div style={{position:'fixed',bottom:20,left:'50%',
        transform:'translateX(-50%)',fontSize:'1rem',color:'#1565c0',fontFamily:'cursive',
        fontWeight:'bold',background:'rgba(255,255,255,0.9)',padding:'8px 20px',
        borderRadius:30,pointerEvents:'none',zIndex:100}}>🧽 Проведи пальцем по машині!</div>}
      {celebrating&&<div style={{position:'fixed',top:'18%',left:'50%',
        transform:'translateX(-50%)',fontSize:'clamp(1.5rem,5vw,2.2rem)',fontWeight:'bold',
        color:'#e53935',fontFamily:'cursive',textAlign:'center',zIndex:200,
        background:'rgba(255,255,255,0.95)',padding:'12px 28px',borderRadius:20,
        boxShadow:'0 8px 24px rgba(0,0,0,0.15)',animation:'bounce 0.5s ease-in-out infinite'}}>
        🎉 Блискуча! 🚗</div>}
      {confetti.map(c=>(
        <div key={c.id} style={{position:'fixed',left:`${c.x}%`,top:`${c.y}vh`,
          width:10,height:10,borderRadius:2,background:c.color,pointerEvents:'none',zIndex:150}}/>
      ))}
      <canvas ref={canvasRef} style={{width:'100%',height:'100%',touchAction:'none',cursor:'crosshair'}}
        onPointerDown={e=>{drawing.current=true;wash(e)}}
        onPointerMove={wash} onPointerUp={()=>drawing.current=false}
        onPointerLeave={()=>drawing.current=false}/>
    </div>
  )
}

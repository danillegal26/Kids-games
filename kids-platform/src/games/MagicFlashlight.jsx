import { useState, useEffect } from 'react'
import BackButton from '../components/BackButton.jsx'

const ANIMALS = [
  {emoji:'🦊',x:15,y:52},{emoji:'🦉',x:75,y:20},{emoji:'🐰',x:48,y:70},
  {emoji:'🦋',x:83,y:45},{emoji:'🐸',x:25,y:35},{emoji:'🐿️',x:62,y:75},
  {emoji:'🦔',x:10,y:78},{emoji:'🐦',x:88,y:28},
]

function playReveal() {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.setValueAtTime(400,0); o.frequency.exponentialRampToValueAtTime(800,0.2)
    o.type='sine'; g.gain.setValueAtTime(0.3,0); g.gain.exponentialRampToValueAtTime(0.001,0.3)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.3)
  } catch(e){}
}

export default function MagicFlashlight({ onBack }) {
  const [pos, setPos]       = useState({x:50,y:50})
  const [found, setFound]   = useState(new Set())
  const [animals, setAnimals] = useState(ANIMALS)
  const RADIUS = 12

  const move = (e) => {
    const el=e.currentTarget, rect=el.getBoundingClientRect()
    const src=e.touches?e.touches[0]:e
    const x=((src.clientX-rect.left)/rect.width)*100
    const y=((src.clientY-rect.top)/rect.height)*100
    setPos({x,y})
    animals.forEach(a=>{
      if(found.has(a.emoji+a.x)) return
      if(Math.sqrt((a.x-x)**2+(a.y-y)**2)<RADIUS) {
        playReveal()
        setFound(prev=>new Set([...prev,a.emoji+a.x]))
      }
    })
  }

  useEffect(()=>{
    if(found.size>=animals.length) {
      const t=setTimeout(()=>{
        setFound(new Set())
        setAnimals(ANIMALS.map(a=>({...a,
          x:Math.max(8,Math.min(88,a.x+(Math.random()-0.5)*15)),
          y:Math.max(12,Math.min(82,a.y+(Math.random()-0.5)*15)),
        })))
      },2000)
      return ()=>clearTimeout(t)
    }
  },[found.size])

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',userSelect:'none',cursor:'none'}}
      onPointerMove={move} onPointerDown={move}
      onTouchMove={e=>{e.preventDefault();move(e)}}>

      {/* Night forest — pure SVG */}
      <svg style={{position:'absolute',inset:0,width:'100%',height:'100%'}}
        viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="sky" cx="50%" cy="30%">
            <stop offset="0%" stopColor="#1a237e"/>
            <stop offset="100%" stopColor="#000022"/>
          </radialGradient>
        </defs>
        <rect width="800" height="600" fill="url(#sky)"/>
        {/* Stars */}
        {Array.from({length:50}).map((_,i)=>(
          <circle key={i} cx={Math.random()*800} cy={Math.random()*350}
            r={0.5+Math.random()*1.5} fill={`rgba(255,255,255,${0.4+Math.random()*0.6})`}/>
        ))}
        {/* Moon */}
        <circle cx="680" cy="70" r="45" fill="#FFF9C4"/>
        <circle cx="700" cy="58" r="40" fill="#1a237e"/>
        {/* Ground */}
        <rect x="0" y="480" width="800" height="120" fill="#1a2e1a"/>
        {/* Trees */}
        {[80,200,350,500,650,720].map((x,i)=>(
          <g key={i}>
            <rect x={x-10} y="350" width="20" height="140" fill="#2d1b00"/>
            <polygon points={`${x},${200+i*15} ${x-55},${370+i*5} ${x+55},${370+i*5}`} fill={`hsl(${125+i*5},40%,${15+i*3}%)`}/>
            <polygon points={`${x},${160+i*10} ${x-42},${290} ${x+42},${290}`} fill={`hsl(${125+i*5},45%,${18+i*3}%)`}/>
          </g>
        ))}
        {/* Bushes */}
        {[50,180,300,450,580,700].map((x,i)=>(
          <ellipse key={i} cx={x} cy="490" rx={35+i*3} ry="20" fill={`hsl(120,35%,${12+i*2}%)`}/>
        ))}
        {/* Fireflies */}
        {[150,280,420,560,680].map((x,i)=>(
          <circle key={i} cx={x} cy={400+i*12} r="3" fill="#FFEB3B" opacity="0.8"/>
        ))}
      </svg>

      {/* Darkness overlay with flashlight hole */}
      <div style={{ position:'absolute',inset:0,zIndex:2,pointerEvents:'none',
        background:`radial-gradient(circle ${RADIUS*3.8}px at ${pos.x}% ${pos.y}%,
          transparent 0%, rgba(0,0,0,0.2) 35%,
          rgba(0,0,0,0.8) 55%, rgba(0,0,0,0.94) 70%)` }}/>

      {/* Warm glow */}
      <div style={{ position:'absolute',zIndex:3,pointerEvents:'none',
        left:`${pos.x}%`,top:`${pos.y}%`,transform:'translate(-50%,-50%)',
        width:160,height:160,borderRadius:'50%',
        background:'radial-gradient(circle,rgba(255,248,180,0.25) 0%,transparent 70%)' }}/>

      {/* Animals */}
      {animals.map(a=>{
        const lit=Math.sqrt((a.x-pos.x)**2+(a.y-pos.y)**2)<RADIUS
        const ok=found.has(a.emoji+a.x)
        return (
          <div key={a.emoji+a.x} style={{ position:'absolute',
            left:`${a.x}%`,top:`${a.y}%`,transform:'translate(-50%,-50%)',
            fontSize:'clamp(2rem,7vw,3.5rem)',zIndex:4,pointerEvents:'none',
            opacity:ok?1:lit?1:0.04,transition:'opacity 0.15s',
            filter:ok?'drop-shadow(0 0 14px #FFD600)':lit?'drop-shadow(0 0 8px rgba(255,248,180,0.8))':'none',
            animation:ok?'bounce 0.5s ease-in-out 3':'none' }}>
            {a.emoji}
            {ok && <div style={{position:'absolute',top:-24,left:'50%',
              transform:'translateX(-50%)',fontSize:'1rem',
              animation:'starFloat 0.8s ease-out forwards',pointerEvents:'none'}}>⭐</div>}
          </div>
        )
      })}

      {/* Flashlight SVG */}
      <div style={{ position:'absolute',zIndex:5,pointerEvents:'none',
        left:`${pos.x}%`,top:`${pos.y}%`,
        transform:'translate(4px,-70%) rotate(-35deg)',
        width:'clamp(50px,12vw,80px)' }}>
        <svg viewBox="0 0 60 120" style={{width:'100%',filter:'drop-shadow(0 4px 8px rgba(0,0,0,0.6))'}}>
          {/* Beam */}
          <polygon points="20,45 40,45 55,0 5,0" fill="rgba(255,248,180,0.35)"/>
          {/* Body */}
          <rect x="15" y="45" width="30" height="55" rx="6" fill="#B8860B"/>
          <rect x="17" y="47" width="26" height="51" rx="5" fill="#DAA520"/>
          {/* Head */}
          <rect x="12" y="35" width="36" height="18" rx="8" fill="#8B6914"/>
          {/* Lens */}
          <circle cx="30" cy="44" r="10" fill="#FFF9C4"/>
          <circle cx="30" cy="44" r="7" fill="#FFD700"/>
          {/* Button */}
          <circle cx="30" cy="78" r="6" fill="#8B0000"/>
          <circle cx="30" cy="78" r="4" fill="#FF4444"/>
          {/* Stars decoration */}
          <text x="20" y="68" fontSize="8" fill="#FFD700">★</text>
          <text x="32" y="68" fontSize="8" fill="#FFD700">★</text>
        </svg>
      </div>

      <BackButton onClick={onBack}/>
      <div style={{ position:'fixed',top:14,right:14,zIndex:200,
        background:'rgba(0,0,0,0.75)',border:'3px solid #FFD600',
        borderRadius:50,padding:'8px 20px',fontSize:'1.3rem',
        color:'#FFD600',fontFamily:'cursive' }}>
        🔦 {found.size}/{animals.length}
      </div>
      <div style={{ position:'fixed',bottom:18,left:'50%',transform:'translateX(-50%)',
        zIndex:200,fontSize:'1rem',color:'rgba(255,255,255,0.8)',fontFamily:'cursive',
        textAlign:'center',textShadow:'1px 1px 3px rgba(0,0,0,0.9)',pointerEvents:'none' }}>
        🔦 Води ліхтариком і знаходь звірят!
      </div>
      {found.size>=animals.length && (
        <div style={{ position:'fixed',inset:0,zIndex:300,display:'flex',
          alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,0.6)' }}>
          <div style={{ background:'rgba(255,249,196,0.97)',borderRadius:24,
            padding:'28px 48px',textAlign:'center',fontFamily:'cursive',
            animation:'popIn 0.4s ease',boxShadow:'0 8px 32px rgba(0,0,0,0.4)' }}>
            <div style={{fontSize:'3rem'}}>🎉</div>
            <div style={{fontSize:'1.6rem',color:'#6a1b9a',fontWeight:'bold',marginTop:8}}>
              Знайшов всіх!
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

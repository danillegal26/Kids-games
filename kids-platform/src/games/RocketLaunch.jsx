import { useState, useEffect, useRef } from 'react'
import BackButton from '../components/BackButton.jsx'

function playBeep(freq) {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.value=freq; o.type='sine'
    g.gain.setValueAtTime(0.4,0); g.gain.exponentialRampToValueAtTime(0.001,0.4)
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.4)
  } catch(e){}
}

export default function RocketLaunch({ onBack }) {
  const [stage, setStage]         = useState(0)   // 0=fuel 1=power 2=launch
  const [countdown, setCountdown] = useState(null)
  const [launched, setLaunched]   = useState(false)
  const [rocketY, setRocketY]     = useState(0)
  const [stars, setStars]         = useState([])
  const fcRef = useRef(0)

  // animate stars background
  useEffect(()=>{
    setStars(Array.from({length:40},(_,i)=>({
      id:i, x:Math.random()*100, y:Math.random()*100,
      r:0.5+Math.random()*2, twinkle:Math.random()
    })))
  },[])

  const tap = () => {
    if (launched || countdown!==null) return
    if (stage < 2) {
      playBeep(440+stage*220); setStage(s=>s+1)
    } else {
      playBeep(880); setCountdown(3)
    }
  }

  useEffect(()=>{
    if (countdown===null) return
    if (countdown>0) {
      playBeep(440+countdown*110)
      const t=setTimeout(()=>setCountdown(c=>c-1),700)
      return ()=>clearTimeout(t)
    } else {
      setLaunched(true); setCountdown(null)
      let y=0
      const iv=setInterval(()=>{
        y-=2; setRocketY(y)
        if(y<-130) clearInterval(iv)
      },16)
      setTimeout(()=>{ setLaunched(false); setStage(0); setRocketY(0) },4000)
    }
  },[countdown])

  const STEPS = ['⛽ Заправити!','🔋 Зарядити!','🚀 ПУСК!']
  const COLORS = ['#ff8f00','#1e88e5','#e53935']

  return (
    <div style={{ position:'fixed',inset:0,overflow:'hidden',userSelect:'none',
      cursor:'pointer' }} onClick={tap}>

      {/* Space background — pure CSS */}
      <div style={{ position:'absolute',inset:0,
        background:'radial-gradient(ellipse at 30% 20%, #1a237e 0%, #0d1b4b 50%, #000022 100%)' }}/>

      {/* Stars */}
      <svg style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
        {stars.map(s=>(
          <circle key={s.id} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r}
            fill={`rgba(255,255,255,${0.4+s.twinkle*0.6})`}/>
        ))}
        {/* Planets */}
        <circle cx="15%" cy="20%" r="28" fill="#7E57C2" opacity="0.8"/>
        <ellipse cx="15%" cy="20%" rx="44" ry="8" fill="none" stroke="#CE93D8" strokeWidth="3" opacity="0.7"/>
        <circle cx="85%" cy="70%" r="18" fill="#FF7043" opacity="0.7"/>
        <circle cx="60%" cy="10%" r="12" fill="#26C6DA" opacity="0.6"/>
      </svg>

      {/* Rocket — pure SVG */}
      <div style={{ position:'absolute',left:'50%',bottom:'8%',
        transform:`translateX(-50%) translateY(${rocketY}%)`,
        transition:launched?'transform 0.08s linear':'none',
        width:'clamp(90px,22vw,150px)',
      }}>
        <svg viewBox="0 0 120 200" style={{width:'100%',filter:'drop-shadow(0 0 16px rgba(255,150,0,0.5))'}}>
          {/* Body */}
          <rect x="35" y="70" width="50" height="90" rx="8" fill="#fff"/>
          {/* Nose cone */}
          <path d="M60,10 L85,75 L35,75 Z" fill="#e53935"/>
          {/* Window */}
          <circle cx="60" cy="100" r="18" fill="#90CAF9"/>
          <circle cx="60" cy="100" r="14" fill="#42A5F5"/>
          {/* Happy face */}
          <circle cx="54" cy="97" r="3" fill="#1565C0"/>
          <circle cx="66" cy="97" r="3" fill="#1565C0"/>
          <path d="M52,106 Q60,112 68,106" fill="none" stroke="#1565C0" strokeWidth="2.5" strokeLinecap="round"/>
          {/* Fins */}
          <path d="M35,130 L15,165 L35,155 Z" fill="#e53935"/>
          <path d="M85,130 L105,165 L85,155 Z" fill="#e53935"/>
          {/* Exhaust */}
          {(launched||countdown!==null) && <>
            <ellipse cx="60" cy="165" rx="18" ry="10" fill="#FF6F00"/>
            <ellipse cx="60" cy="175" rx="12" ry="16" fill="#FFA000"/>
            <ellipse cx="60" cy="185" rx="7" ry="10" fill="#FFD54F"/>
          </>}
          {/* Fuel bar */}
          {stage>=1 && <rect x="38" y="130" width={stage>=1?44:0} height="8" rx="4" fill="#69F0AE"/>}
          {/* Power bar */}
          {stage>=2 && <rect x="38" y="142" width="44" height="8" rx="4" fill="#40C4FF"/>}
        </svg>
      </div>

      <BackButton onClick={onBack}/>
      <div style={{ position:'fixed',top:14,right:14,zIndex:200,
        background:'#1565c0',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff',fontFamily:'cursive' }}>
        🚀 {stage}/3
      </div>

      {/* Progress dots */}
      <div style={{ position:'fixed',bottom:'2%',left:'50%',transform:'translateX(-50%)',
        display:'flex',gap:12,zIndex:200 }}>
        {[0,1,2].map(i=>(
          <div key={i} style={{ width:16,height:16,borderRadius:'50%',
            background:i<stage?'#69F0AE':i===stage?'#fff':'rgba(255,255,255,0.3)',
            border:'2px solid rgba(255,255,255,0.5)',
            boxShadow:i<stage?'0 0 8px #69F0AE':'none' }}/>
        ))}
      </div>

      {/* Countdown */}
      {countdown!==null && countdown>0 && (
        <div style={{ position:'fixed',top:'20%',left:'50%',transform:'translateX(-50%)',
          fontSize:'clamp(5rem,18vw,10rem)',color:'#FFD600',fontWeight:'bold',
          textShadow:'0 0 40px #FFD600',animation:'popIn 0.3s ease',zIndex:200 }}>
          {countdown}
        </div>
      )}

      {/* Action button */}
      {!launched && countdown===null && (
        <div style={{ position:'fixed',top:'8%',left:'50%',transform:'translateX(-50%)',
          background:COLORS[stage],border:'4px solid #fff',borderRadius:50,
          padding:'14px 32px',fontSize:'clamp(1.2rem,4vw,1.8rem)',
          color:'#fff',fontWeight:'bold',textAlign:'center',zIndex:200,
          boxShadow:`0 6px 20px ${COLORS[stage]}88`,
          animation:'bounce 1s ease-in-out infinite',fontFamily:'cursive' }}>
          {STEPS[stage]}
        </div>
      )}
    </div>
  )
}

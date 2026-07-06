import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const TRANSFORMS = [
  {from:'🐸',to:'🤴',fL:'Жаба',tL:'Принц'},{from:'🎃',to:'🪄',fL:'Гарбуз',tL:'Карета'},
  {from:'🌱',to:'🌸',fL:'Зернятко',tL:'Квітка'},{from:'🥚',to:'🐣',fL:'Яйце',tL:'Пташеня'},
  {from:'⭐',to:'🌟',fL:'Зірка',tL:'Магія'},{from:'🐛',to:'🦋',fL:'Гусінь',tL:'Метелик'},
]

function playMagic() {
  try {
    const ac=new(window.AudioContext||window.webkitAudioContext)()
    ;[523,784,1047,1568].forEach((f,i)=>{
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=f; o.type='sine'
      g.gain.setValueAtTime(0,i*0.08); g.gain.linearRampToValueAtTime(0.3,i*0.08+0.04)
      g.gain.exponentialRampToValueAtTime(0.001,i*0.08+0.35)
      o.connect(g); g.connect(ac.destination); o.start(i*0.08); o.stop(i*0.08+0.35)
    })
  } catch(e){}
}

let oid=0
function makeObj() {
  const t=TRANSFORMS[Math.floor(Math.random()*TRANSFORMS.length)]
  return {id:oid++,...t,x:10+Math.random()*78,y:18+Math.random()*62,done:false}
}

export default function MagicWand({ onBack }) {
  const [objs, setObjs] = useState(()=>Array.from({length:5},makeObj))
  const [score, setScore] = useState(0)
  const [sparks, setSparks] = useState([])
  const [wandPos, setWandPos] = useState({x:50,y:50})

  const handleMove = (e) => {
    const el=e.currentTarget, rect=el.getBoundingClientRect()
    const src=e.touches?e.touches[0]:e
    setWandPos({x:((src.clientX-rect.left)/rect.width)*100,
                y:((src.clientY-rect.top)/rect.height)*100})
  }

  const cast = (id) => {
    playMagic(); setScore(s=>s+1)
    const sp=Array.from({length:8},(_,i)=>({id:Date.now()+i,angle:i/8*Math.PI*2}))
    setSparks(sp); setTimeout(()=>setSparks([]),700)
    setObjs(prev=>prev.map(o=>o.id===id?{...o,done:true}:o))
    setTimeout(()=>setObjs(prev=>prev.map(o=>o.id===id?{...makeObj(),id:o.id}:o)),1600)
  }

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',userSelect:'none',fontFamily:'cursive'}}
      onPointerMove={handleMove} onTouchMove={e=>{e.preventDefault();handleMove(e)}}>

      {/* Magic purple night bg */}
      <div style={{position:'absolute',inset:0,
        background:'radial-gradient(ellipse at 40% 30%,#2d0b5e 0%,#1a0533 50%,#0d1b4b 100%)'}}/>
      {/* Floating sparkles bg */}
      <svg style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
        {Array.from({length:30}).map((_,i)=>(
          <text key={i} x={`${Math.random()*100}%`} y={`${Math.random()*100}%`}
            fontSize={`${6+Math.random()*10}`} fill={`rgba(255,215,0,${0.2+Math.random()*0.5})`}>✦</text>
        ))}
      </svg>

      {/* Objects */}
      {objs.map(o=>(
        <button key={o.id} onClick={()=>!o.done&&cast(o.id)} style={{
          position:'absolute',left:`${o.x}%`,top:`${o.y}%`,
          background:'rgba(255,255,255,0.12)',border:'3px solid rgba(255,255,255,0.4)',
          borderRadius:20,padding:'10px 14px',cursor:'pointer',
          transform:o.done?'scale(0) rotate(360deg)':'scale(1)',
          transition:o.done?'transform 0.4s ease':'none',
          backdropFilter:'blur(4px)',fontFamily:'inherit',
        }}>
          <div style={{fontSize:'clamp(2rem,7vw,3.2rem)',lineHeight:1}}>
            {o.done?o.to:o.from}
          </div>
          <div style={{fontSize:'0.65rem',color:'rgba(255,255,255,0.8)',marginTop:4}}>
            {o.done?o.tL:o.fL}
          </div>
        </button>
      ))}

      {/* Sparks */}
      {sparks.map(s=>(
        <div key={s.id} style={{
          position:'absolute',pointerEvents:'none',
          left:`calc(${wandPos.x}% + ${Math.cos(s.angle)*40}px)`,
          top:`calc(${wandPos.y}% + ${Math.sin(s.angle)*40}px)`,
          fontSize:'1.5rem',animation:'starFloat 0.7s ease-out forwards',
        }}>✨</div>
      ))}

      {/* Wand SVG cursor */}
      <div style={{position:'absolute',zIndex:10,pointerEvents:'none',
        left:`${wandPos.x}%`,top:`${wandPos.y}%`,
        transform:'translate(-5px,-85%) rotate(-25deg)',
        width:'clamp(40px,10vw,65px)'}}>
        <svg viewBox="0 0 40 110" style={{width:'100%',filter:'drop-shadow(0 0 10px #FFD700)'}}>
          {/* Star top */}
          <polygon points="20,2 23,11 32,11 25,17 28,26 20,21 12,26 15,17 8,11 17,11"
            fill="#FFD700" stroke="#FF8F00" strokeWidth="1"/>
          <circle cx="20" cy="14" r="6" fill="#FFF176"/>
          {/* Handle */}
          <rect x="17" y="26" width="6" height="70" rx="3" fill="#7B1FA2"/>
          {/* Stars on handle */}
          <text x="12" y="55" fontSize="8" fill="#FFD700">★</text>
          <text x="12" y="75" fontSize="7" fill="#FFD700">★</text>
          {/* Bottom gem */}
          <circle cx="20" cy="100" r="7" fill="#9C27B0"/>
          <circle cx="20" cy="100" r="4" fill="#E040FB"/>
        </svg>
      </div>

      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:'#7c4dff',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>🪄 {score}</div>
      <div style={{position:'fixed',bottom:16,left:'50%',transform:'translateX(-50%)',
        zIndex:200,fontSize:'1rem',color:'rgba(255,255,255,0.7)',
        pointerEvents:'none',textAlign:'center'}}>
        🪄 Натискай на предмети щоб перетворити!
      </div>
    </div>
  )
}

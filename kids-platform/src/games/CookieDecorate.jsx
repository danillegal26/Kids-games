import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const DECS = [
  {id:'star_y', emoji:'⭐', label:'Зірка',   color:'#FFD600'},
  {id:'heart',  emoji:'💗', label:'Серце',   color:'#e91e63'},
  {id:'flower', emoji:'🌸', label:'Квітка',  color:'#f06292'},
  {id:'candy',  emoji:'🍬', label:'Цукерка', color:'#e53935'},
  {id:'star_b', emoji:'💙', label:'Серце',   color:'#1e88e5'},
  {id:'rain',   emoji:'🌈', label:'Веселка', color:'#ff7043'},
]

let did=0
export default function CookieDecorate({ onBack }) {
  const [placed, setPlaced] = useState([])
  const [sel, setSel]       = useState(DECS[0])
  const [done, setDone]     = useState(false)

  const tap = (e) => {
    if (done) return
    const el=e.currentTarget, rect=el.getBoundingClientRect()
    const x=((e.clientX-rect.left)/rect.width)*100
    const y=((e.clientY-rect.top)/rect.height)*100
    const dx=x-50, dy=y-50
    if(Math.sqrt(dx*dx+dy*dy)>46) return
    try {
      const ac=new(window.AudioContext||window.webkitAudioContext)()
      const o=ac.createOscillator(),g=ac.createGain()
      o.frequency.value=600+Math.random()*400; o.type='sine'
      g.gain.setValueAtTime(0.3,0); g.gain.exponentialRampToValueAtTime(0.001,0.2)
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.2)
    } catch(e2){}
    const next=[...placed,{...sel,key:did++,x,y}]
    setPlaced(next)
    if(next.length>=6){
      try {
        const ac=new(window.AudioContext||window.webkitAudioContext)()
        ;[523,659,784,1047].forEach((f,i)=>{
          const o=ac.createOscillator(),g=ac.createGain()
          o.frequency.value=f; o.type='triangle'
          g.gain.setValueAtTime(0,i*0.1); g.gain.linearRampToValueAtTime(0.35,i*0.1+0.05)
          g.gain.exponentialRampToValueAtTime(0.001,i*0.1+0.4)
          o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.4)
        })
      } catch(e2){}
      setDone(true)
      setTimeout(()=>{ setPlaced([]); setDone(false) },3000)
    }
  }

  // Cookie variants colors
  const cookieColors = ['#D4A056','#C8922A','#E8B86D']

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',
      background:'linear-gradient(135deg,#fce4ec 0%,#fff9c4 60%,#e8f5e9 100%)',
      userSelect:'none',fontFamily:'cursive',
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:'#e91e63',border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>🍪 {placed.length}/6</div>

      <div style={{fontSize:'1.2rem',color:'#ad1457',fontWeight:'bold',
        marginTop:50,marginBottom:8}}>Прикрась печиво!</div>

      {/* Cookie clickable area */}
      <div style={{position:'relative',
        width:'clamp(200px,52vw,300px)',height:'clamp(200px,52vw,300px)',
        cursor:'crosshair',
        animation:done?'bounce 0.5s ease-in-out infinite':'none',
        filter:done?'drop-shadow(0 0 20px #FFD600)':'drop-shadow(0 6px 18px rgba(0,0,0,0.2))'}}
        onClick={tap}>
        {/* Cookie SVG */}
        <svg viewBox="0 0 200 200" style={{width:'100%',height:'100%',display:'block'}}>
          {/* Cookie base */}
          <circle cx="100" cy="100" r="90" fill="#C8922A"/>
          <circle cx="100" cy="100" r="84" fill="#D4A056"/>
          <circle cx="100" cy="100" r="78" fill="#E8B86D"/>
          {/* Frosting */}
          <circle cx="100" cy="100" r="68" fill="#fff"/>
          {/* Frosting drips */}
          {[0,45,90,135,180,225,270,315].map((angle,i)=>(
            <ellipse key={i}
              cx={100+72*Math.cos(angle*Math.PI/180)}
              cy={100+72*Math.sin(angle*Math.PI/180)}
              rx="9" ry="7"
              transform={`rotate(${angle},${100+72*Math.cos(angle*Math.PI/180)},${100+72*Math.sin(angle*Math.PI/180)})`}
              fill="#fff"/>
          ))}
          {/* Cookie face */}
          <circle cx="82" cy="88" r="6" fill="#E8B86D"/>
          <circle cx="84" cy="86" r="4" fill="#4E342E"/>
          <circle cx="118" cy="88" r="6" fill="#E8B86D"/>
          <circle cx="120" cy="86" r="4" fill="#4E342E"/>
          <circle cx="85" cy="84" r="1.5" fill="#fff"/>
          <circle cx="121" cy="84" r="1.5" fill="#fff"/>
          {done
            ? <path d="M82,104 Q100,118 118,104" fill="none" stroke="#E91E63" strokeWidth="3.5" strokeLinecap="round"/>
            : <path d="M82,108 Q100,104 118,108" fill="none" stroke="#795548" strokeWidth="3" strokeLinecap="round"/>
          }
          <circle cx="80" cy="102" r="7" fill="rgba(255,80,80,0.25)"/>
          <circle cx="120" cy="102" r="7" fill="rgba(255,80,80,0.25)"/>
          {/* Sprinkles */}
          {[[60,65,30],[140,55,120],[55,120,75],[145,130,160],
            [90,135,200],[115,58,300]].map(([x,y,r],i)=>(
            <rect key={i} x={x-5} y={y-2} width="10" height="4" rx="2"
              fill={['#e53935','#1e88e5','#43a047','#f9a825','#9c27b0','#ff7043'][i]}
              transform={`rotate(${r},${x},${y})`}/>
          ))}
        </svg>
        {/* Placed decorations */}
        {placed.map(d=>(
          <div key={d.key} style={{
            position:'absolute',left:`${d.x}%`,top:`${d.y}%`,
            transform:'translate(-50%,-50%)',
            fontSize:'clamp(1.3rem,4.5vw,2rem)',pointerEvents:'none',
            animation:'popIn 0.3s ease',filter:'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
          }}>{d.emoji}</div>
        ))}
      </div>

      {done && <div style={{marginTop:14,fontSize:'clamp(1.3rem,5vw,2rem)',
        fontWeight:'bold',color:'#ad1457',animation:'bounce 0.5s ease-in-out infinite'}}>
        🎉 Смачне печиво! 🍪</div>}

      {!done && <div style={{display:'flex',gap:8,marginTop:14,
        flexWrap:'wrap',justifyContent:'center',padding:'0 14px'}}>
        {DECS.map(d=>(
          <button key={d.id} onClick={()=>setSel(d)} style={{
            background:sel.id===d.id?d.color:'#fff',
            border:`4px solid ${d.color}`,borderRadius:16,
            padding:'8px 10px',cursor:'pointer',fontFamily:'cursive',
            transform:sel.id===d.id?'scale(1.18)':'scale(1)',
            transition:'transform 0.1s,background 0.1s',
            boxShadow:'0 4px 12px rgba(0,0,0,0.15)',
            display:'flex',flexDirection:'column',alignItems:'center',gap:2,
          }}>
            <span style={{fontSize:'clamp(1.3rem,4.5vw,2rem)'}}>{d.emoji}</span>
            <span style={{fontSize:'0.62rem',color:sel.id===d.id?'#fff':'#555'}}>{d.label}</span>
          </button>
        ))}
      </div>}
      {!done && <div style={{marginTop:8,fontSize:'0.9rem',color:'#888',fontFamily:'cursive'}}>
        👆 Натискай на печиво!</div>}
    </div>
  )
}

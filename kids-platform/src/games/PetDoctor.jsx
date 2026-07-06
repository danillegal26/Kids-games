import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const PETS = [
  { name:'Гав-Гав', color:'#ff8f00', bg:'#fff8e1',
    draw: (happy) => (
      <svg viewBox="0 0 200 200" style={{width:'100%',height:'100%'}}>
        {/* Body */}
        <ellipse cx="100" cy="130" rx="55" ry="50" fill="#F9A825"/>
        {/* Head */}
        <circle cx="100" cy="80" r="52" fill="#FFCA28"/>
        {/* Ears */}
        <ellipse cx="60" cy="45" rx="18" ry="28" fill="#F9A825" transform="rotate(-15,60,45)"/>
        <ellipse cx="140" cy="45" rx="18" ry="28" fill="#F9A825" transform="rotate(15,140,45)"/>
        <ellipse cx="60" cy="46" rx="10" ry="18" fill="#FFCCBC" transform="rotate(-15,60,46)"/>
        <ellipse cx="140" cy="46" rx="10" ry="18" fill="#FFCCBC" transform="rotate(15,140,46)"/>
        {/* Eyes */}
        <circle cx="82" cy="72" r="10" fill="#fff"/>
        <circle cx="118" cy="72" r="10" fill="#fff"/>
        <circle cx="84" cy="72" r="6" fill="#4E342E"/>
        <circle cx="120" cy="72" r="6" fill="#4E342E"/>
        <circle cx="86" cy="70" r="2" fill="#fff"/>
        <circle cx="122" cy="70" r="2" fill="#fff"/>
        {/* Nose */}
        <ellipse cx="100" cy="88" rx="8" ry="5" fill="#BF360C"/>
        {/* Mouth */}
        {happy
          ? <path d="M88,96 Q100,108 112,96" fill="none" stroke="#4E342E" strokeWidth="3" strokeLinecap="round"/>
          : <path d="M88,100 Q100,96 112,100" fill="none" stroke="#4E342E" strokeWidth="3" strokeLinecap="round"/>
        }
        {/* Cheeks */}
        <circle cx="72" cy="88" r="10" fill="rgba(255,100,100,0.3)"/>
        <circle cx="128" cy="88" r="10" fill="rgba(255,100,100,0.3)"/>
        {/* Tail */}
        <path d="M145,150 Q180,130 170,110" fill="none" stroke="#F9A825" strokeWidth="14" strokeLinecap="round"/>
        {/* Bandage on paw */}
        {!happy && (
          <g>
            <ellipse cx="68" cy="168" rx="18" ry="10" fill="#fff"/>
            <rect x="56" y="162" width="24" height="12" rx="4" fill="#42A5F5"/>
            <line x1="60" y1="168" x2="80" y2="168" stroke="#fff" strokeWidth="2"/>
            <line x1="68" y1="162" x2="68" y2="174" stroke="#fff" strokeWidth="2"/>
          </g>
        )}
        {happy && <text x="72" y="178" fontSize="20">🐾</text>}
      </svg>
    )
  },
  { name:'Пухнастик', color:'#e91e63', bg:'#fce4ec',
    draw: (happy) => (
      <svg viewBox="0 0 200 200" style={{width:'100%',height:'100%'}}>
        {/* Body */}
        <ellipse cx="100" cy="135" rx="48" ry="45" fill="#fff"/>
        {/* Head */}
        <circle cx="100" cy="80" r="50" fill="#fff"/>
        {/* Ears */}
        <ellipse cx="65" cy="36" rx="14" ry="28" fill="#fff"/>
        <ellipse cx="135" cy="36" rx="14" ry="28" fill="#fff"/>
        <ellipse cx="65" cy="37" rx="7" ry="19" fill="#FCE4EC"/>
        <ellipse cx="135" cy="37" rx="7" ry="19" fill="#FCE4EC"/>
        {/* Eyes */}
        <circle cx="83" cy="74" r="11" fill="#3E2723"/>
        <circle cx="117" cy="74" r="11" fill="#3E2723"/>
        <circle cx="86" cy="71" r="3" fill="#fff"/>
        <circle cx="120" cy="71" r="3" fill="#fff"/>
        {/* Nose */}
        <circle cx="100" cy="87" r="5" fill="#F48FB1"/>
        {/* Mouth */}
        {happy
          ? <path d="M88,94 Q100,104 112,94" fill="none" stroke="#E91E63" strokeWidth="2.5" strokeLinecap="round"/>
          : <path d="M88,98 Q100,94 112,98" fill="none" stroke="#E91E63" strokeWidth="2.5" strokeLinecap="round"/>
        }
        {/* Cheeks */}
        <circle cx="72" cy="86" r="9" fill="rgba(244,143,177,0.4)"/>
        <circle cx="128" cy="86" r="9" fill="rgba(244,143,177,0.4)"/>
        {/* Paws */}
        {!happy && (
          <g>
            <ellipse cx="68" cy="170" rx="16" ry="9" fill="#fff"/>
            <rect x="57" y="164" width="22" height="12" rx="4" fill="#EF9A9A"/>
            <line x1="61" y1="170" x2="79" y2="170" stroke="#fff" strokeWidth="2"/>
            <line x1="68" y1="164" x2="68" y2="176" stroke="#fff" strokeWidth="2"/>
          </g>
        )}
        {happy && <text x="82" y="182" fontSize="16">💕</text>}
      </svg>
    )
  }
]

const STEPS = [
  {action:'Зніми пластир',emoji:'🩹',sound:440},
  {action:'Дай ліки',     emoji:'💊',sound:560},
  {action:'Обійми!',      emoji:'🤗',sound:660},
]

export default function PetDoctor({ onBack }) {
  const [petIdx, setPetIdx] = useState(0)
  const [step, setStep]     = useState(0)
  const [done, setDone]     = useState(false)
  const [score, setScore]   = useState(0)

  const pet = PETS[petIdx]

  const doStep = () => {
    if (done) return
    try {
      const ac=new(window.AudioContext||window.webkitAudioContext)()
      ;[STEPS[step].sound,STEPS[step].sound*1.25,STEPS[step].sound*1.5].forEach((f,i)=>{
        const o=ac.createOscillator(),g=ac.createGain()
        o.frequency.value=f; o.type='sine'
        g.gain.setValueAtTime(0,i*0.1); g.gain.linearRampToValueAtTime(0.3,i*0.1+0.05)
        g.gain.exponentialRampToValueAtTime(0.001,i*0.1+0.35)
        o.connect(g); g.connect(ac.destination); o.start(i*0.1); o.stop(i*0.1+0.4)
      })
    } catch(e){}
    setScore(s=>s+1)
    if (step+1 >= STEPS.length) {
      setDone(true)
      setTimeout(()=>{
        setStep(0); setDone(false)
        setPetIdx(p=>(p+1)%PETS.length)
      },3000)
    } else { setStep(s=>s+1) }
  }

  return (
    <div style={{position:'fixed',inset:0,overflow:'hidden',
      background:pet.bg,userSelect:'none',fontFamily:'cursive',
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
      <BackButton onClick={onBack}/>
      <div style={{position:'fixed',top:14,right:14,zIndex:200,
        background:pet.color,border:'3px solid #fff',borderRadius:50,
        padding:'8px 20px',fontSize:'1.3rem',color:'#fff'}}>❤️ {score}</div>

      {/* Pet drawing */}
      <div style={{width:'clamp(180px,45vw,260px)',height:'clamp(180px,45vw,260px)',
        marginTop:50,animation:done?'bounce 0.5s ease-in-out infinite':'none',
        filter:done?`drop-shadow(0 0 20px ${pet.color})`:'drop-shadow(0 4px 12px rgba(0,0,0,0.15))'}}>
        {pet.draw(done)}
      </div>

      <div style={{fontSize:'clamp(1.2rem,4vw,1.6rem)',color:pet.color,
        fontWeight:'bold',marginTop:8}}>
        {pet.name} {done?'😄':'😢'}
      </div>

      {/* Progress */}
      <div style={{display:'flex',gap:10,marginTop:12}}>
        {STEPS.map((_,i)=>(
          <div key={i} style={{width:14,height:14,borderRadius:'50%',
            background:i<step?'#69f0ae':i===step?pet.color:'#e0e0e0',
            border:'2px solid rgba(0,0,0,0.1)',
            boxShadow:i<step?'0 0 8px #69f0ae':'none'}}/>
        ))}
      </div>

      {!done && (
        <button onClick={doStep} style={{
          marginTop:20,background:`linear-gradient(145deg,${pet.color},${pet.color}cc)`,
          color:'#fff',border:'4px solid #fff',borderRadius:50,
          padding:'clamp(12px,3vw,18px) clamp(24px,6vw,44px)',
          fontSize:'clamp(1.2rem,4vw,1.8rem)',cursor:'pointer',
          fontFamily:'cursive',fontWeight:'bold',
          boxShadow:`0 8px 22px ${pet.color}66`,
          animation:'bounce 1.2s ease-in-out infinite'}}>
          {STEPS[step].emoji} {STEPS[step].action}
        </button>
      )}
      {done && (
        <div style={{marginTop:16,fontSize:'clamp(1.2rem,4vw,1.8rem)',
          fontWeight:'bold',color:pet.color,animation:'bounce 0.5s ease-in-out infinite'}}>
          🎉 Одужав! Дякую, лікарю!
        </div>
      )}
    </div>
  )
}

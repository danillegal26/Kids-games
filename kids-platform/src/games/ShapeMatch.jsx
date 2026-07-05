import { useState } from 'react'
import BackButton from '../components/BackButton.jsx'

const SHAPES = [
  {id:'circle',   render:(c)=><div style={{width:80,height:80,borderRadius:'50%',background:c,border:'4px solid rgba(0,0,0,0.1)'}}/>},
  {id:'square',   render:(c)=><div style={{width:80,height:80,background:c,border:'4px solid rgba(0,0,0,0.1)',borderRadius:8}}/>},
  {id:'triangle', render:(c)=><div style={{width:0,height:0,borderLeft:'44px solid transparent',borderRight:'44px solid transparent',borderBottom:`80px solid ${c}`}}/>},
  {id:'star',     render:(_)=><div style={{fontSize:80,lineHeight:1}}>⭐</div>},
  {id:'heart',    render:(_)=><div style={{fontSize:80,lineHeight:1}}>❤️</div>},
]
const COLORS = ['#e53935','#1e88e5','#43a047','#f9a825','#8e24aa']

function makeRound() {
  const shape = SHAPES[Math.floor(Math.random()*SHAPES.length)]
  const correct = COLORS[Math.floor(Math.random()*COLORS.length)]
  const opts = [correct,...COLORS.filter(c=>c!==correct).slice(0,3)].sort(()=>Math.random()-0.5)
  return {shape, correct, opts, answered:false, ok:null}
}

export default function ShapeMatch({ onBack }) {
  const [round, setRound] = useState(makeRound)
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)

  const pick = (c) => {
    if (round.answered) return
    const ok = c===round.correct
    if (ok) {
      try {
        const ac = new (window.AudioContext||window.webkitAudioContext)()
        const o = ac.createOscillator(), g = ac.createGain()
        o.frequency.value=880; g.gain.setValueAtTime(0.4,0)
        g.gain.exponentialRampToValueAtTime(0.001,0.3)
        o.connect(g); g.connect(ac.destination); o.start(); o.stop(0.3)
      } catch(e) {}
    }
    setScore(s=>ok?s+1:s); setTotal(t=>t+1)
    setRound(r=>({...r,answered:true,ok}))
    setTimeout(()=>setRound(makeRound()),900)
  }

  return (
    <div style={{
      position:'fixed', inset:0, overflow:'hidden',
      background:'linear-gradient(135deg,#ede7f6,#e8eaf6)',
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', gap:24, padding:'70px 16px 20px',
      fontFamily:'cursive',
    }}>
      <BackButton onClick={onBack}/>
      <div style={{
        position:'fixed', top:14, right:14, background:'#5c6bc0',
        border:'3px solid #fff', borderRadius:50, padding:'8px 20px',
        fontSize:'1.3rem', color:'#fff', zIndex:200,
      }}>{score}/{total}</div>

      <div style={{fontSize:'1.4rem',color:'#4a148c',fontWeight:'bold'}}>
        Якого кольору фігура?
      </div>

      <div style={{
        display:'flex', alignItems:'center', justifyContent:'center',
        background:'#fff', borderRadius:24, padding:24,
        boxShadow:`0 8px 24px rgba(0,0,0,0.12)`,
        border:`6px solid ${round.answered?(round.ok?'#43a047':'#e53935'):'transparent'}`,
        transition:'border 0.2s',
        minWidth:140, minHeight:140,
      }}>
        {round.shape.render(round.correct)}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:14,width:'100%',maxWidth:360}}>
        {round.opts.map(c=>(
          <button key={c} onClick={()=>pick(c)} style={{
            height:64, borderRadius:18, background:c,
            border:'4px solid rgba(255,255,255,0.8)', cursor:'pointer',
            boxShadow:'0 6px 18px rgba(0,0,0,0.15)',
            transform: round.answered&&c===round.correct ? 'scale(1.1)' : 'scale(1)',
            transition:'transform 0.2s', touchAction:'manipulation',
          }}/>
        ))}
      </div>
    </div>
  )
}

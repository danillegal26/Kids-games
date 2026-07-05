import { useState, useEffect, useRef, useCallback } from 'react'
import BackButton from '../components/BackButton.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import styles from './BugGame.module.css'

const BUGS = ['🐛','🐞','🐜','🦋','🐝','🪲','🐌','🦗','🪳']

function playCrunch() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)()
    const dur = 0.18
    const buf = ac.createBuffer(1, ac.sampleRate*dur, ac.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      const t = i/ac.sampleRate
      d[i] = (Math.random()*2-1) * Math.exp(-t*20) * Math.sin(2*Math.PI*80*t)
    }
    const src = ac.createBufferSource()
    src.buffer = buf
    const g = ac.createGain()
    g.gain.setValueAtTime(0.8, 0)
    g.gain.exponentialRampToValueAtTime(0.001, dur)
    src.connect(g); g.connect(ac.destination)
    src.start()
  } catch(e) {}
}

let nbid = 0
function makeBug() {
  const ang = Math.random()*Math.PI*2
  return {
    id: nbid++,
    emoji: BUGS[Math.floor(Math.random()*BUGS.length)],
    x: 8 + Math.random()*80,
    y: 12 + Math.random()*72,
    dx: Math.cos(ang)*0.018,
    dy: Math.sin(ang)*0.018,
    squishing: false,
  }
}

function StarFX({ x, y }) {
  return <div className={styles.starFx} style={{left:x,top:y}}>✨</div>
}

export default function BugGame({ onBack }) {
  const [bugs, setBugs] = useState(() => Array.from({length:5}, makeBug))
  const [score, setScore] = useState(0)
  const [fx, setFx] = useState([])
  const bugsRef = useRef([])
  const rafRef = useRef(null)
  const lastRef = useRef(performance.now())

  useEffect(() => { bugsRef.current = bugs }, [bugs])

  useEffect(() => {
    const tick = (now) => {
      const dt = Math.min(now-lastRef.current, 50)
      lastRef.current = now
      bugsRef.current = bugsRef.current.map(b => {
        if (b.squishing) return b
        let {x,y,dx,dy} = b
        x+=dx*dt; y+=dy*dt
        if(x<4||x>90){dx=-dx;x=Math.max(4,Math.min(90,x))}
        if(y<8||y>80){dy=-dy;y=Math.max(8,Math.min(80,y))}
        return {...b,x,y,dx,dy}
      })
      setBugs([...bugsRef.current])
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const squish = useCallback((id, bx, by) => {
    bugsRef.current = bugsRef.current.map(b => b.id===id ? {...b,squishing:true} : b)
    setBugs([...bugsRef.current])
    setScore(s => s+1)
    playCrunch()
    const fid = Date.now()+Math.random()
    setFx(prev => [...prev, {id:fid, x:`${bx}%`, y:`${by}vh`}])
    setTimeout(() => {
      setFx(prev => prev.filter(f => f.id!==fid))
      const nb = makeBug()
      bugsRef.current = bugsRef.current.map(b => b.id===id ? nb : b)
      setBugs([...bugsRef.current])
    }, 480)
  }, [])

  return (
    <div className={styles.screen}>
      <BackButton onClick={onBack} />
      <ScoreBar score={score} />
      {bugs.map(b => (
        <button key={b.id}
          className={`${styles.bug} ${b.squishing?styles.squishing:''}`}
          style={{left:`${b.x}%`, top:`${b.y}vh`, fontSize:'clamp(3rem,10vw,5rem)'}}
          onPointerDown={() => !b.squishing && squish(b.id, b.x, b.y)}>
          {b.emoji}
        </button>
      ))}
      {fx.map(f => <StarFX key={f.id} x={f.x} y={f.y}/>)}
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'

export default function BreathingExercise(){
  const [isActive, setIsActive] = useState(false)
  const [phase, setPhase] = useState('inhale') // inhale, hold, exhale
  const [count, setCount] = useState(0)
  const [duration, setDuration] = useState(4) // seconds
  const intervalRef = useRef(null)
  const progressRef = useRef(0)

  useEffect(() => {
    if(!isActive) return
    
    const cycle = () => {
      setPhase(prev => {
        if(prev === 'inhale') {
          setTimeout(() => setPhase('hold'), duration * 1000)
          return 'inhale'
        } else if(prev === 'hold') {
          setTimeout(() => setPhase('exhale'), duration * 1000)
          return 'hold'
        } else {
          setTimeout(() => {
            setPhase('inhale')
            setCount(c => c + 1)
          }, duration * 1000)
          return 'exhale'
        }
      })
    }
    
    cycle()
    intervalRef.current = setInterval(cycle, duration * 3000)
    
    return () => {
      if(intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isActive, duration])

  function start(){
    setIsActive(true)
    setCount(0)
    setPhase('inhale')
    progressRef.current = 0
  }

  function stop(){
    setIsActive(false)
    if(intervalRef.current) clearInterval(intervalRef.current)
  }

  const instructions = {
    inhale: { text: 'Breathe In', color: '#10b981' },
    hold: { text: 'Hold', color: '#3b82f6' },
    exhale: { text: 'Breathe Out', color: '#f59e0b' }
  }

  const current = instructions[phase]

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Breathing Exercise</h2>
      <div style={{display:'grid', gap:24}}>
        <div className="feature-card" style={{padding:32, textAlign:'center'}}>
          <div style={{
            width:300,
            height:300,
            margin:'0 auto',
            borderRadius:'50%',
            background: `radial-gradient(circle, ${current.color}40, ${current.color}20)`,
            display:'flex',
            alignItems:'center',
            justifyContent:'center',
            transition:'all 0.5s ease',
            transform: phase === 'inhale' ? 'scale(1.2)' : phase === 'exhale' ? 'scale(0.8)' : 'scale(1)',
            border: `4px solid ${current.color}`
          }}>
            <div style={{fontSize:32, fontWeight:'bold', color:current.color}}>
              {current.text}
            </div>
          </div>
          
          <div style={{marginTop:24}}>
            <div style={{fontSize:48, fontWeight:'bold', color:'var(--brand)'}}>
              {count}
            </div>
            <div style={{color:'#000000', marginTop:8, fontWeight:500}}>Cycles completed</div>
          </div>

          <div style={{marginTop:24, display:'flex', gap:12, justifyContent:'center'}}>
            {!isActive ? (
              <button className="btn btn-primary" onClick={start}>Start</button>
            ) : (
              <button className="btn" onClick={stop}>Stop</button>
            )}
          </div>
        </div>

        <div className="feature-card" style={{padding:16}}>
          <h3 style={{marginTop:0, color:'#000000'}}>Settings</h3>
          <label style={{display:'flex', alignItems:'center', gap:12, marginBottom:12, color:'#000000'}}>
            <span>Duration (seconds):</span>
            <input 
              type="number" 
              min="2" 
              max="8" 
              value={duration} 
              onChange={e => setDuration(parseInt(e.target.value))}
              disabled={isActive}
              style={{padding:8, borderRadius:6, border:'1px solid var(--border)', width:80, background:'var(--bg-main)', color:'#000000'}}
            />
          </label>
          <p style={{color:'#000000', fontSize:14, margin:0}}>
            Adjust the breathing duration. Recommended: 4-6 seconds for each phase.
          </p>
        </div>

        <div className="feature-card" style={{padding:16}}>
          <h3 style={{marginTop:0, color:'#000000'}}>Benefits</h3>
          <ul style={{color:'#000000', lineHeight:1.8, margin:0, paddingLeft:20}}>
            <li>Reduces stress and anxiety</li>
            <li>Improves focus and concentration</li>
            <li>Promotes better sleep</li>
            <li>Enhances emotional regulation</li>
            <li>Increases oxygen flow to the brain</li>
          </ul>
        </div>
      </div>
    </div>
  )
}


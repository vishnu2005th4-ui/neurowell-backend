import { useState, useEffect } from 'react'

const meditations = [
  { id: 1, title: '5-Minute Morning Meditation', duration: 5, description: 'Start your day with clarity and intention' },
  { id: 2, title: '10-Minute Stress Relief', duration: 10, description: 'Release tension and find calm' },
  { id: 3, title: '15-Minute Deep Relaxation', duration: 15, description: 'Deep dive into tranquility' },
  { id: 4, title: '20-Minute Mindfulness', duration: 20, description: 'Extended practice for deeper awareness' },
  { id: 5, title: 'Sleep Meditation', duration: 10, description: 'Drift into peaceful sleep' },
]

export default function Meditation(){
  const [selected, setSelected] = useState(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [completed, setCompleted] = useState([])

  useEffect(() => {
    if(!isPlaying || timeLeft <= 0) return
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if(prev <= 1) {
          setIsPlaying(false)
          if(selected) setCompleted(prev => [...prev, selected.id])
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    return () => clearInterval(timer)
  }, [isPlaying, timeLeft, selected])

  function start(id){
    const meditation = meditations.find(m => m.id === id)
    setSelected(meditation)
    setTimeLeft(meditation.duration * 60)
    setIsPlaying(true)
  }

  function pause(){
    setIsPlaying(false)
  }

  function resume(){
    setIsPlaying(true)
  }

  function reset(){
    setIsPlaying(false)
    setTimeLeft(0)
    setSelected(null)
  }

  function formatTime(seconds){
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Guided Meditation</h2>
      
      {!selected ? (
        <div style={{display:'grid', gap:16}}>
          {meditations.map(m => (
            <div key={m.id} className="feature-card" style={{padding:20, cursor:'pointer'}} onClick={() => start(m.id)}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
                <div>
                  <h3 style={{marginTop:0, marginBottom:8, color:'#000000'}}>{m.title}</h3>
                  <p style={{color:'var(--muted)', margin:0}}>{m.description}</p>
                  <div style={{marginTop:12, color:'var(--brand)', fontWeight:600}}>
                    {m.duration} minutes
                  </div>
                </div>
                {completed.includes(m.id) && (
                  <span style={{color:'green', fontSize:24}}>✓</span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{display:'grid', gap:24}}>
          <div className="feature-card" style={{padding:32, textAlign:'center'}}>
            <h3 style={{marginTop:0, color:'#000000'}}>{selected.title}</h3>
            <div style={{
              fontSize:72,
              fontWeight:'bold',
              color:'var(--brand)',
              margin:'24px 0',
              fontFamily:'monospace'
            }}>
              {formatTime(timeLeft)}
            </div>
            
            <div style={{marginTop:24, display:'flex', gap:12, justifyContent:'center'}}>
              {!isPlaying ? (
                <>
                  <button className="btn btn-primary" onClick={resume}>Resume</button>
                  <button className="btn" onClick={reset}>Reset</button>
                </>
              ) : (
                <button className="btn" onClick={pause}>Pause</button>
              )}
            </div>
          </div>

          <div className="feature-card" style={{padding:16}}>
            <h3 style={{marginTop:0, color:'#000000'}}>Meditation Tips</h3>
            <ul style={{color:'var(--muted)', lineHeight:1.8}}>
              <li>Find a quiet, comfortable space</li>
              <li>Sit or lie down in a relaxed position</li>
              <li>Close your eyes and focus on your breath</li>
              <li>Let thoughts come and go without judgment</li>
              <li>Be patient with yourself</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}


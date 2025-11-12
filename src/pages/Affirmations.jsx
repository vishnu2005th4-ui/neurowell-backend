import { useState, useEffect } from 'react'

const affirmations = [
  "I am worthy of love and happiness",
  "I am capable of handling whatever comes my way",
  "I choose to focus on the positive",
  "I am grateful for all the good in my life",
  "I am strong and resilient",
  "I deserve peace and tranquility",
  "I am enough just as I am",
  "I trust in my ability to grow and learn",
  "I am surrounded by love and support",
  "I am creating a life I love",
  "I am patient with myself",
  "I am proud of my progress",
  "I am open to new possibilities",
  "I am kind to myself and others",
  "I am worthy of self-care",
]

export default function Affirmations(){
  const [current, setCurrent] = useState('')
  const [favorites, setFavorites] = useState([])
  const [autoRotate, setAutoRotate] = useState(false)

  useEffect(() => {
    getRandomAffirmation()
  }, [])

  useEffect(() => {
    if(!autoRotate) return
    
    const interval = setInterval(() => {
      getRandomAffirmation()
    }, 10000) // Change every 10 seconds
    
    return () => clearInterval(interval)
  }, [autoRotate])

  function getRandomAffirmation(){
    const random = affirmations[Math.floor(Math.random() * affirmations.length)]
    setCurrent(random)
  }

  function toggleFavorite(affirmation){
    setFavorites(prev => 
      prev.includes(affirmation)
        ? prev.filter(a => a !== affirmation)
        : [...prev, affirmation]
    )
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Daily Affirmations</h2>
      
      <div style={{display:'grid', gap:24}}>
        <div className="feature-card" style={{padding:32, textAlign:'center', minHeight:300, display:'flex', flexDirection:'column', justifyContent:'center'}}>
          <div style={{
            fontSize:24,
            fontWeight:500,
            color:'#000000',
            lineHeight:1.6,
            marginBottom:24,
            fontStyle:'italic'
          }}>
            "{current}"
          </div>
          
          <div style={{display:'flex', gap:12, justifyContent:'center', marginTop:24}}>
            <button className="btn btn-primary" onClick={getRandomAffirmation}>
              New Affirmation
            </button>
            <button 
              className={`btn ${favorites.includes(current) ? 'btn-primary' : ''}`}
              onClick={() => toggleFavorite(current)}
            >
              {favorites.includes(current) ? '❤️ Favorited' : '🤍 Favorite'}
            </button>
          </div>

          <div style={{marginTop:16}}>
            <label style={{display:'flex', alignItems:'center', gap:8, justifyContent:'center'}}>
              <input 
                type="checkbox" 
                checked={autoRotate}
                onChange={e => setAutoRotate(e.target.checked)}
              />
              <span style={{color:'var(--muted)', fontSize:14}}>Auto-rotate every 10 seconds</span>
            </label>
          </div>
        </div>

        {favorites.length > 0 && (
          <div className="feature-card" style={{padding:20}}>
            <h3 style={{marginTop:0, color:'#000000'}}>Your Favorite Affirmations</h3>
            <div style={{display:'grid', gap:12}}>
              {favorites.map((affirmation, i) => (
                <div 
                  key={i} 
                  style={{
                    padding:16,
                    background:'#f0f0f0',
                    borderRadius:8,
                    display:'flex',
                    justifyContent:'space-between',
                    alignItems:'center'
                  }}
                >
                  <span style={{fontStyle:'italic', color:'#000000'}}>"{affirmation}"</span>
                  <button 
                    className="btn"
                    onClick={() => toggleFavorite(affirmation)}
                    style={{padding:'4px 8px', fontSize:12}}
                  >
                    ❌
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="feature-card" style={{padding:16}}>
          <h3 style={{marginTop:0, color:'#000000'}}>About Affirmations</h3>
          <p style={{color:'var(--muted)', lineHeight:1.8}}>
            Daily affirmations are positive statements that can help you challenge and overcome 
            self-sabotaging and negative thoughts. When you repeat them often, and believe in them, 
            you can start to make positive changes in your life.
          </p>
        </div>
      </div>
    </div>
  )
}


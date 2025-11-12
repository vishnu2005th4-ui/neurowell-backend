import { useState } from 'react'

const activities = [
  { id: 1, title: 'Take a Walk', icon: '🚶', category: 'Physical', time: '15 min', description: 'A short walk can boost your mood and energy' },
  { id: 2, title: 'Read a Book', icon: '📚', category: 'Mental', time: '30 min', description: 'Escape into a good story' },
  { id: 3, title: 'Listen to Music', icon: '🎵', category: 'Emotional', time: '20 min', description: 'Let music soothe your soul' },
  { id: 4, title: 'Write in Journal', icon: '✍️', category: 'Mental', time: '15 min', description: 'Express your thoughts and feelings' },
  { id: 5, title: 'Take a Bath', icon: '🛁', category: 'Physical', time: '30 min', description: 'Relax and unwind' },
  { id: 6, title: 'Practice Gratitude', icon: '🙏', category: 'Emotional', time: '10 min', description: 'Reflect on what you\'re thankful for' },
  { id: 7, title: 'Do Yoga', icon: '🧘', category: 'Physical', time: '20 min', description: 'Stretch and strengthen your body' },
  { id: 8, title: 'Call a Friend', icon: '📞', category: 'Social', time: '30 min', description: 'Connect with someone you care about' },
  { id: 9, title: 'Cook a Meal', icon: '🍳', category: 'Physical', time: '45 min', description: 'Nourish your body with homemade food' },
  { id: 10, title: 'Watch Sunset', icon: '🌅', category: 'Emotional', time: '15 min', description: 'Appreciate nature\'s beauty' },
]

export default function SelfCare(){
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [completed, setCompleted] = useState([])
  const categories = ['All', 'Physical', 'Mental', 'Emotional', 'Social']

  function toggleComplete(id){
    setCompleted(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    )
  }

  const filtered = selectedCategory === 'All' 
    ? activities 
    : activities.filter(a => a.category === selectedCategory)

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Self-Care Activities</h2>
      
      <div style={{marginBottom:24, display:'flex', gap:8, flexWrap:'wrap'}}>
        {categories.map(cat => (
          <button
            key={cat}
            className={`btn ${selectedCategory === cat ? 'btn-primary' : ''}`}
            onClick={() => setSelectedCategory(cat)}
            style={{marginBottom:8}}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={{display:'grid', gap:16, gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))'}}>
        {filtered.map(activity => (
          <div 
            key={activity.id} 
            className="feature-card" 
            style={{
              padding:20,
              cursor:'pointer',
              opacity: completed.includes(activity.id) ? 0.7 : 1,
              border: completed.includes(activity.id) ? '2px solid green' : 'none'
            }}
            onClick={() => toggleComplete(activity.id)}
          >
            <div style={{display:'flex', alignItems:'start', gap:12}}>
              <div style={{fontSize:48}}>{activity.icon}</div>
              <div style={{flex:1}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
                  <h3 style={{marginTop:0, marginBottom:8, color:'#000000'}}>{activity.title}</h3>
                  {completed.includes(activity.id) && (
                    <span style={{color:'green', fontSize:20}}>✓</span>
                  )}
                </div>
                <div style={{display:'flex', gap:8, marginBottom:8}}>
                  <span style={{
                    padding:'4px 8px',
                    background:'var(--brand)',
                    color:'white',
                    borderRadius:4,
                    fontSize:12
                  }}>
                    {activity.category}
                  </span>
                  <span style={{color:'var(--muted)', fontSize:14}}>
                    {activity.time}
                  </span>
                </div>
                <p style={{color:'var(--muted)', margin:0, fontSize:14}}>
                  {activity.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {completed.length > 0 && (
        <div className="feature-card" style={{padding:16, marginTop:24, background:'#f0fdf4'}}>
          <h3 style={{marginTop:0, color:'green'}}>
            Great job! You've completed {completed.length} self-care activity{completed.length !== 1 ? 'ies' : ''} today.
          </h3>
        </div>
      )}
    </div>
  )
}


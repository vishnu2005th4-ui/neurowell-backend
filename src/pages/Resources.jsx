import { useState } from 'react'

const resources = [
  {
    id: 1,
    title: 'Understanding Anxiety',
    category: 'Anxiety',
    type: 'Article',
    description: 'Learn about anxiety symptoms, causes, and coping strategies',
    link: '#'
  },
  {
    id: 2,
    title: 'Managing Stress',
    category: 'Stress',
    type: 'Article',
    description: 'Practical techniques for managing daily stress',
    link: '#'
  },
  {
    id: 3,
    title: 'Sleep Hygiene Guide',
    category: 'Sleep',
    type: 'Guide',
    description: 'Tips for better sleep and restful nights',
    link: '#'
  },
  {
    id: 4,
    title: 'Mindfulness Basics',
    category: 'Mindfulness',
    type: 'Article',
    description: 'Introduction to mindfulness and meditation practices',
    link: '#'
  },
  {
    id: 5,
    title: 'Building Resilience',
    category: 'Resilience',
    type: 'Article',
    description: 'Develop mental strength and bounce back from challenges',
    link: '#'
  },
  {
    id: 6,
    title: 'Crisis Support',
    category: 'Support',
    type: 'Resource',
    description: 'Emergency mental health resources and hotlines',
    link: '#'
  },
]

export default function Resources(){
  const [selectedCategory, setSelectedCategory] = useState('All')
  const categories = ['All', 'Anxiety', 'Stress', 'Sleep', 'Mindfulness', 'Resilience', 'Support']

  const filtered = selectedCategory === 'All' 
    ? resources 
    : resources.filter(r => r.category === selectedCategory)

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0}}>Mental Health Resources</h2>
      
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

      <div style={{display:'grid', gap:16}}>
        {filtered.map(resource => (
          <div key={resource.id} className="feature-card" style={{padding:20}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'start', gap:16}}>
              <div style={{flex:1}}>
                <div style={{display:'flex', gap:12, alignItems:'center', marginBottom:8}}>
                  <h3 style={{marginTop:0, marginBottom:0}}>{resource.title}</h3>
                  <span style={{
                    padding:'4px 8px',
                    background:'var(--brand)',
                    color:'white',
                    borderRadius:4,
                    fontSize:12
                  }}>
                    {resource.type}
                  </span>
                </div>
                <p style={{color:'var(--muted)', margin:'8px 0'}}>
                  {resource.description}
                </p>
                <div style={{marginTop:12}}>
                  <span style={{
                    padding:'4px 8px',
                    background:'#f0f0f0',
                    borderRadius:4,
                    fontSize:12,
                    color:'var(--text)'
                  }}>
                    {resource.category}
                  </span>
                </div>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => window.open(resource.link, '_blank')}
              >
                Read More
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="feature-card" style={{padding:20, marginTop:24, background:'#fef3c7'}}>
        <h3 style={{marginTop:0}}>Need Immediate Help?</h3>
        <p style={{color:'var(--text)', marginBottom:12}}>
          If you're experiencing a mental health crisis, please reach out to:
        </p>
        <ul style={{color:'var(--text)', lineHeight:1.8}}>
          <li><strong>National Suicide Prevention Lifeline:</strong> 988</li>
          <li><strong>Crisis Text Line:</strong> Text HOME to 741741</li>
          <li><strong>Emergency Services:</strong> 911</li>
        </ul>
      </div>
    </div>
  )
}


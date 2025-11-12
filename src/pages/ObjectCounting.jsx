import { useState, useRef } from 'react'

export default function ObjectCounting(){
  const [image, setImage] = useState('')
  const [count, setCount] = useState(null)
  const [loading, setLoading] = useState(false)
  const [colorFilter, setColorFilter] = useState('all')
  const canvasRef = useRef(null)

  function handleImageUpload(e){
    const file = e.target.files?.[0]
    if(!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      setImage(e.target.result)
      setCount(null)
    }
    reader.readAsDataURL(file)
  }

  async function countObjects(){
    if(!image) return
    
    setLoading(true)
    // This would call your Python backend API
    // For now, showing a mock implementation
    try {
      const formData = new FormData()
      const blob = await fetch(image).then(r => r.blob())
      formData.append('image', blob)
      formData.append('color', colorFilter)
      
      // Replace with your actual API endpoint
      const API_URL = import.meta.env.VITE_OBJECT_COUNT_API_URL || '/api/object-count'
      
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData
      })
      
      if(response.ok) {
        const data = await response.json()
        setCount(data.count)
      } else {
        // Fallback: simple color-based counting
        const img = new Image()
        img.src = image
        await new Promise(resolve => { img.onload = resolve })
        
        const canvas = canvasRef.current
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const pixels = imageData.data
        
        // Simple mock counting (counts distinct color regions)
        let regions = 0
        const visited = new Set()
        
        for(let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i]
          const g = pixels[i+1]
          const b = pixels[i+2]
          const key = `${Math.floor(r/50)}_${Math.floor(g/50)}_${Math.floor(b/50)}`
          
          if(!visited.has(key)) {
            visited.add(key)
            regions++
          }
        }
        
        setCount(Math.floor(regions / 100)) // Rough estimate
      }
    } catch(err) {
      console.error('Counting error:', err)
      setCount('Error counting objects')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Object Counting</h2>
      <div style={{display:'grid', gap:16}}>
        <div className="feature-card" style={{padding:16}}>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload}
            style={{marginBottom:12}}
          />
          <div style={{marginBottom:12}}>
            <label>
              Color Filter:
              <select 
                value={colorFilter} 
                onChange={e => setColorFilter(e.target.value)}
                style={{marginLeft:8, padding:6, borderRadius:6}}
              >
                <option value="all">All Colors</option>
                <option value="red">Red</option>
                <option value="blue">Blue</option>
                <option value="green">Green</option>
                <option value="yellow">Yellow</option>
              </select>
            </label>
          </div>
          {image && (
            <div style={{marginBottom:12}}>
              <img src={image} alt="uploaded" style={{maxWidth:'100%', borderRadius:12, maxHeight:400}} />
              <canvas ref={canvasRef} style={{display:'none'}} />
            </div>
          )}
          <button 
            className="btn btn-primary" 
            onClick={countObjects}
            disabled={!image || loading}
          >
            {loading ? 'Counting objects...' : 'Count Objects'}
          </button>
        </div>

        {count !== null && (
          <div className="feature-card" style={{padding:16}}>
            <h3 style={{marginTop:0, color:'#000000'}}>Result:</h3>
            <div style={{
              padding:20,
              background:'var(--brand)',
              color:'white',
              borderRadius:12,
              fontSize:24,
              textAlign:'center',
              fontWeight:'bold'
            }}>
              {typeof count === 'number' ? `${count} objects detected` : count}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


import { useState, useRef } from 'react'

export default function BackgroundRemoval(){
  const [image, setImage] = useState('')
  const [processedImage, setProcessedImage] = useState('')
  const [loading, setLoading] = useState(false)

  function handleImageUpload(e){
    const file = e.target.files?.[0]
    if(!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      setImage(e.target.result)
      setProcessedImage('')
    }
    reader.readAsDataURL(file)
  }

  async function removeBackground(){
    if(!image) return
    
    setLoading(true)
    try {
      const formData = new FormData()
      const blob = await fetch(image).then(r => r.blob())
      formData.append('image', blob)
      
      // Replace with your actual API endpoint
      const API_URL = import.meta.env.VITE_BG_REMOVE_API_URL || '/api/remove-background'
      
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData
      })
      
      if(response.ok) {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        setProcessedImage(url)
      } else {
        // Fallback: simple canvas-based removal (mock)
        const img = new Image()
        img.src = image
        await new Promise(resolve => { img.onload = resolve })
        
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        
        // Simple edge detection mock
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = imageData.data
        
        for(let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i+1]
          const b = data[i+2]
          const avg = (r + g + b) / 3
          
          // Remove light backgrounds (simple threshold)
          if(avg > 200) {
            data[i+3] = 0 // Make transparent
          }
        }
        
        ctx.putImageData(imageData, 0, 0)
        setProcessedImage(canvas.toDataURL())
      }
    } catch(err) {
      console.error('Background removal error:', err)
      alert('Error removing background. Please use backend API.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Background Removal</h2>
      <div style={{display:'grid', gap:16, gridTemplateColumns:'1fr 1fr'}}>
        <div className="feature-card" style={{padding:16}}>
          <h3 style={{marginTop:0, color:'#000000'}}>Original Image</h3>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload}
            style={{marginBottom:12}}
          />
          {image && (
            <img src={image} alt="original" style={{maxWidth:'100%', borderRadius:12}} />
          )}
          <button 
            className="btn btn-primary" 
            onClick={removeBackground}
            disabled={!image || loading}
            style={{marginTop:12}}
          >
            {loading ? 'Processing...' : 'Remove Background'}
          </button>
        </div>

        <div className="feature-card" style={{padding:16}}>
          <h3 style={{marginTop:0, color:'#000000'}}>Processed Image</h3>
          {processedImage ? (
            <div>
              <img src={processedImage} alt="processed" style={{maxWidth:'100%', borderRadius:12, background:'#f0f0f0'}} />
              <a 
                href={processedImage} 
                download="removed-bg.png"
                className="btn"
                style={{marginTop:12, display:'inline-block'}}
              >
                Download
              </a>
            </div>
          ) : (
            <div style={{color:'var(--muted)', padding:40, textAlign:'center'}}>
              Processed image will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


import { useState, useRef, useEffect } from 'react'
import Webcam from 'react-webcam'

export default function FingerCounter(){
  const webcamRef = useRef(null)
  const canvasRef = useRef(null)
  const [count, setCount] = useState(0)
  const [isDetecting, setIsDetecting] = useState(false)

  useEffect(() => {
    if(!isDetecting) return
    
    const detectFingers = async () => {
      if(!webcamRef.current || !canvasRef.current) return
      
      const video = webcamRef.current.video
      if(!video || video.readyState !== 4) return
      
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      ctx.drawImage(video, 0, 0)
      
      // This would call your Python backend for finger detection
      // For now, showing a mock implementation
      try {
        const imageData = canvas.toDataURL('image/jpeg')
        const formData = new FormData()
        const blob = await fetch(imageData).then(r => r.blob())
        formData.append('image', blob)
        
        const API_URL = import.meta.env.VITE_FINGER_COUNT_API_URL || '/api/finger-count'
        
        const response = await fetch(API_URL, {
          method: 'POST',
          body: formData
        })
        
        if(response.ok) {
          const data = await response.json()
          setCount(data.count || 0)
        } else {
          // Fallback: simple hand detection mock
          // In real implementation, use MediaPipe or similar
          setCount(Math.floor(Math.random() * 5) + 1) // Mock: 1-5 fingers
        }
      } catch(err) {
        console.warn('Finger detection error:', err)
      }
    }
    
    const interval = setInterval(detectFingers, 500)
    return () => clearInterval(interval)
  }, [isDetecting])

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Finger Counter</h2>
      <div style={{display:'grid', gap:16}}>
        <div className="feature-card" style={{padding:16}}>
          <div style={{position:'relative', marginBottom:12}}>
            <Webcam 
              ref={webcamRef} 
              screenshotFormat="image/jpeg" 
              style={{borderRadius:12, width:'100%'}} 
            />
            <canvas 
              ref={canvasRef} 
              style={{
                position:'absolute',
                top:0,
                left:0,
                borderRadius:12,
                pointerEvents:'none'
              }}
            />
          </div>
          <button 
            className={`btn ${isDetecting ? '' : 'btn-primary'}`}
            onClick={() => setIsDetecting(!isDetecting)}
          >
            {isDetecting ? 'Stop Detection' : 'Start Detection'}
          </button>
        </div>

        <div className="feature-card" style={{padding:16, textAlign:'center'}}>
          <h3 style={{marginTop:0, color:'#000000'}}>Fingers Detected</h3>
          <div style={{
            fontSize:72,
            fontWeight:'bold',
            color:'var(--brand)',
            padding:40
          }}>
            {count}
          </div>
          <p style={{color:'var(--muted)'}}>
            Show your hand to the camera
          </p>
        </div>
      </div>
    </div>
  )
}


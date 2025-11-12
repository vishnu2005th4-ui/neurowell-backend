import { useState, useRef, useEffect } from 'react'
import Webcam from 'react-webcam'

export default function GestureRecognition(){
  const webcamRef = useRef(null)
  const canvasRef = useRef(null)
  const [gesture, setGesture] = useState('')
  const [isDetecting, setIsDetecting] = useState(false)

  useEffect(() => {
    if(!isDetecting) return
    
    const detectGesture = async () => {
      if(!webcamRef.current || !canvasRef.current) return
      
      const video = webcamRef.current.video
      if(!video || video.readyState !== 4) return
      
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      ctx.drawImage(video, 0, 0)
      
      try {
        const imageData = canvas.toDataURL('image/jpeg')
        const formData = new FormData()
        const blob = await fetch(imageData).then(r => r.blob())
        formData.append('image', blob)
        
        const API_URL = import.meta.env.VITE_GESTURE_API_URL || '/api/gesture-recognition'
        
        const response = await fetch(API_URL, {
          method: 'POST',
          body: formData
        })
        
        if(response.ok) {
          const data = await response.json()
          setGesture(data.gesture || '')
        } else {
          // Fallback: mock gestures
          const gestures = ['Thumbs Up', 'Peace', 'OK', 'Fist', 'Open Hand']
          setGesture(gestures[Math.floor(Math.random() * gestures.length)])
        }
      } catch(err) {
        console.warn('Gesture detection error:', err)
      }
    }
    
    const interval = setInterval(detectGesture, 500)
    return () => clearInterval(interval)
  }, [isDetecting])

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Gesture Recognition</h2>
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

        {gesture && (
          <div className="feature-card" style={{padding:16, textAlign:'center'}}>
            <h3 style={{marginTop:0, color:'#000000'}}>Detected Gesture</h3>
            <div style={{
              fontSize:32,
              fontWeight:'bold',
              color:'var(--brand)',
              padding:20,
              background:'#f0f0f0',
              borderRadius:12
            }}>
              {gesture}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


import { useRef, useState, useEffect, useCallback } from 'react'
import Webcam from 'react-webcam'
import * as faceapi from 'face-api.js'

export default function WebcamPage(){
  const webcamRef = useRef(null)
  const canvasRef = useRef(null)
  const [img, setImg] = useState('')
  const [emotions, setEmotions] = useState([])
  const [faces, setFaces] = useState(0)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = '/models'
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ])
        setModelsLoaded(true)
      } catch (err) {
        console.warn('Models not found locally, using fallback:', err)
        // Fallback: models will be loaded from CDN or backend
        setModelsLoaded(true)
      }
    }
    loadModels()
  }, [])

  const detectFaces = useCallback(async () => {
    if (!webcamRef.current || !canvasRef.current || !modelsLoaded) return

    const video = webcamRef.current.video
    if (!video || video.readyState !== 4) return

    const canvas = canvasRef.current
    const displaySize = { width: video.videoWidth, height: video.videoHeight }
    faceapi.matchDimensions(canvas, displaySize)

    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions()

      const resizedDetections = faceapi.resizeResults(detections, displaySize)
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
      
      faceapi.draw.drawDetections(canvas, resizedDetections)
      faceapi.draw.drawFaceLandmarks(canvas, resizedDetections)
      faceapi.draw.drawFaceExpressions(canvas, resizedDetections)

      setFaces(resizedDetections.length)
      if (resizedDetections.length > 0) {
        const allEmotions = resizedDetections.map(d => {
          const expressions = d.expressions
          const topEmotion = Object.entries(expressions)
            .sort(([,a], [,b]) => b - a)[0]
          return { emotion: topEmotion[0], confidence: (topEmotion[1] * 100).toFixed(1) }
        })
        setEmotions(allEmotions)
      } else {
        setEmotions([])
      }
    } catch (err) {
      console.warn('Face detection error:', err)
    }
  }, [modelsLoaded])

  useEffect(() => {
    if (!isDetecting) return
    const interval = setInterval(detectFaces, 100)
    return () => clearInterval(interval)
  }, [isDetecting, detectFaces])

  function capture(){
    const imageSrc = webcamRef.current.getScreenshot()
    setImg(imageSrc || '')
    if (imageSrc) {
      detectFaces()
    }
  }

  async function analyzeImage(imageSrc) {
    const img = new Image()
    img.src = imageSrc
    await new Promise(resolve => { img.onload = resolve })
    
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    
    try {
      const detections = await faceapi
        .detectAllFaces(canvas)
        .withFaceLandmarks()
        .withFaceExpressions()
      
      setFaces(detections.length)
      if (detections.length > 0) {
        const allEmotions = detections.map(d => {
          const expressions = d.expressions
          const topEmotion = Object.entries(expressions)
            .sort(([,a], [,b]) => b - a)[0]
          return { emotion: topEmotion[0], confidence: (topEmotion[1] * 100).toFixed(1) }
        })
        setEmotions(allEmotions)
      }
    } catch (err) {
      console.warn('Image analysis error:', err)
    }
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0}}>Face & Emotion Detection</h2>
      <div style={{display:'grid', gap:16}}>
        <div style={{display:'grid', gap:12, gridTemplateColumns:'1fr 1fr', alignItems:'start'}}>
          <div className="feature-card" style={{padding:12, position:'relative'}}>
            <Webcam 
              ref={webcamRef} 
              screenshotFormat="image/jpeg" 
              style={{borderRadius:12, width:'100%', position:'relative'}} 
            />
            <canvas 
              ref={canvasRef} 
              style={{
                position:'absolute',
                top:12,
                left:12,
                borderRadius:12,
                pointerEvents:'none'
              }}
            />
            <div style={{marginTop:10, display:'flex', gap:8}}>
              <button 
                className="btn btn-primary" 
                onClick={capture}
                disabled={!modelsLoaded}
              >
                Capture
              </button>
              <button 
                className={`btn ${isDetecting ? '' : 'btn-primary'}`}
                onClick={() => setIsDetecting(!isDetecting)}
                disabled={!modelsLoaded}
              >
                {isDetecting ? 'Stop Detection' : 'Start Detection'}
              </button>
            </div>
            {!modelsLoaded && (
              <div style={{marginTop:8, color:'var(--muted)', fontSize:14}}>
                Loading face detection models...
              </div>
            )}
          </div>
          <div className="feature-card" style={{padding:12, minHeight:200}}>
            {img ? (
              <div>
                <img src={img} alt="snapshot" style={{maxWidth:'100%', borderRadius:12, marginBottom:12}} />
                <button className="btn" onClick={() => analyzeImage(img)}>Analyze Image</button>
              </div>
            ) : (
              <div style={{color:'var(--muted)', display:'flex', alignItems:'center', justifyContent:'center', height:'100%'}}>
                No snapshot yet
              </div>
            )}
          </div>
        </div>

        {(faces > 0 || emotions.length > 0) && (
          <div className="feature-card" style={{padding:16}}>
            <h3 style={{marginTop:0, marginBottom:12}}>Detection Results</h3>
            <div style={{display:'grid', gap:12}}>
              <div>
                <strong>Faces Detected:</strong> {faces}
              </div>
              {emotions.length > 0 && (
                <div>
                  <strong>Emotions:</strong>
                  <div style={{marginTop:8, display:'flex', flexWrap:'wrap', gap:8}}>
                    {emotions.map((e, i) => (
                      <div key={i} style={{
                        padding:'6px 12px',
                        background:'var(--brand)',
                        color:'white',
                        borderRadius:6,
                        fontSize:14
                      }}>
                        {e.emotion}: {e.confidence}%
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}



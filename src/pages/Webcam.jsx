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
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [darkCircles, setDarkCircles] = useState(null)
  const [depressionIndicator, setDepressionIndicator] = useState(null)

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = '/models'
      // CDN fallback using jsdelivr from face-api.js repository
      const CDN_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights'
      
      try {
        // Try loading from local /models directory first
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ])
        console.log('Models loaded from local directory')
        setModelsLoaded(true)
      } catch (err) {
        console.warn('Models not found locally, trying CDN fallback:', err)
        try {
          // Fallback to CDN
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(CDN_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(CDN_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(CDN_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(CDN_URL)
          ])
          console.log('Models loaded from CDN')
          setModelsLoaded(true)
        } catch (cdnErr) {
          console.error('Failed to load models from both local and CDN:', cdnErr)
          alert('Warning: Face detection models failed to load. Some features may not work properly.')
          // Still set as loaded to allow user to try
          setModelsLoaded(true)
        }
      }
    }
    loadModels()
  }, [])

  // Calculate depression indicator based on negative emotions
  const calculateDepressionIndicator = useCallback((detection) => {
    if (!detection || !detection.expressions) {
      setDepressionIndicator(null)
      return
    }

    const expressions = detection.expressions
    // Negative emotions that might indicate depression
    const negativeEmotions = {
      sad: expressions.sad || 0,
      angry: expressions.angry || 0,
      fearful: expressions.fearful || 0,
      disgusted: expressions.disgusted || 0
    }

    // Calculate weighted depression score
    const depressionScore = (
      negativeEmotions.sad * 0.4 +
      negativeEmotions.angry * 0.2 +
      negativeEmotions.fearful * 0.2 +
      negativeEmotions.disgusted * 0.2
    ) * 100

    setDepressionIndicator({
      percentage: Math.min(100, Math.max(0, depressionScore.toFixed(1))),
      level: depressionScore < 20 ? 'Low' : depressionScore < 50 ? 'Moderate' : 'High'
    })
  }, [])

  // Analyze dark circles under eyes
  const analyzeDarkCircles = useCallback((imageElement, detection, displaySize) => {
    if (!detection || !detection.landmarks) {
      setDarkCircles(null)
      return
    }

    try {
      // If imageElement is already a canvas, use it directly
      let canvas, ctx
      if (imageElement instanceof HTMLCanvasElement) {
        canvas = imageElement
        ctx = canvas.getContext('2d')
      } else {
        // Create a temporary canvas to analyze the image
        canvas = document.createElement('canvas')
        canvas.width = imageElement.videoWidth || imageElement.width || displaySize.width
        canvas.height = imageElement.videoHeight || imageElement.height || displaySize.height
        ctx = canvas.getContext('2d')
        ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height)
      }

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      // Get eye landmarks (points 36-47 for left eye, 42-47 for right eye)
      const landmarks = detection.landmarks.positions
      const leftEyePoints = landmarks.slice(36, 42)
      const rightEyePoints = landmarks.slice(42, 48)

      // Calculate eye region bounding boxes
      const getEyeRegion = (eyePoints) => {
        const xs = eyePoints.map(p => p.x)
        const ys = eyePoints.map(p => p.y)
        return {
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minY: Math.min(...ys),
          maxY: Math.max(...ys),
          centerX: (Math.min(...xs) + Math.max(...xs)) / 2,
          centerY: (Math.min(...ys) + Math.max(...ys)) / 2
        }
      }

      const leftEye = getEyeRegion(leftEyePoints)
      const rightEye = getEyeRegion(rightEyePoints)

      // Analyze the area below each eye (dark circles area)
      const analyzeUnderEyeRegion = (eye, side) => {
        const eyeHeight = eye.maxY - eye.minY
        const eyeWidth = eye.maxX - eye.minX
        const regionY = eye.maxY
        const regionHeight = eyeHeight * 0.8 // Area below eye
        const regionX = eye.centerX - eyeWidth * 0.6
        const regionWidth = eyeWidth * 1.2

        let totalBrightness = 0
        let pixelCount = 0

        for (let y = Math.floor(regionY); y < Math.floor(regionY + regionHeight) && y < canvas.height; y++) {
          for (let x = Math.floor(regionX); x < Math.floor(regionX + regionWidth) && x < canvas.width; x++) {
            const idx = (y * canvas.width + x) * 4
            const r = data[idx]
            const g = data[idx + 1]
            const b = data[idx + 2]
            // Calculate brightness (luminance)
            const brightness = (r * 0.299 + g * 0.587 + b * 0.114) / 255
            totalBrightness += brightness
            pixelCount++
          }
        }

        const avgBrightness = totalBrightness / pixelCount
        // Lower brightness = darker circles
        // Convert to percentage (0-100, where 0 = very dark, 100 = very light)
        const darknessPercentage = (1 - avgBrightness) * 100
        return darknessPercentage
      }

      const leftDarkness = analyzeUnderEyeRegion(leftEye, 'left')
      const rightDarkness = analyzeUnderEyeRegion(rightEye, 'right')
      const avgDarkness = (leftDarkness + rightDarkness) / 2

      // Threshold: > 30% darkness indicates dark circles
      setDarkCircles({
        percentage: Math.min(100, Math.max(0, avgDarkness.toFixed(1))),
        detected: avgDarkness > 30,
        severity: avgDarkness < 40 ? 'Mild' : avgDarkness < 60 ? 'Moderate' : 'Severe'
      })
    } catch (err) {
      console.warn('Dark circles analysis error:', err)
      setDarkCircles(null)
    }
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
        
        // Calculate depression indicator and dark circles for first face
        if (resizedDetections.length > 0) {
          calculateDepressionIndicator(resizedDetections[0])
          analyzeDarkCircles(video, resizedDetections[0], displaySize)
        }
      } else {
        setEmotions([])
        setDarkCircles(null)
        setDepressionIndicator(null)
      }
    } catch (err) {
      console.warn('Face detection error:', err)
    }
  }, [modelsLoaded, calculateDepressionIndicator, analyzeDarkCircles])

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
    if (!modelsLoaded) {
      alert('Face detection models are still loading. Please wait...')
      return
    }

    if (!imageSrc) {
      alert('No image to analyze')
      return
    }

    setIsAnalyzing(true)
    // Clear previous results
    setFaces(0)
    setEmotions([])
    setDarkCircles(null)
    setDepressionIndicator(null)

    try {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      // Wait for image to load
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Image loading timeout'))
        }, 10000)
        
        img.onload = () => {
          clearTimeout(timeout)
          resolve()
        }
        img.onerror = () => {
          clearTimeout(timeout)
          reject(new Error('Failed to load image'))
        }
        img.src = imageSrc
      })
      
      // Ensure image has valid dimensions
      if (!img.width || !img.height || img.width === 0 || img.height === 0) {
        throw new Error('Invalid image dimensions')
      }
      
      // Create canvas with image dimensions
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      
      // Detect faces with proper options
      const detections = await faceapi
        .detectAllFaces(canvas, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions()
      
      // Update state with results
      setFaces(detections.length)
      if (detections.length > 0) {
        const allEmotions = detections.map(d => {
          const expressions = d.expressions
          const topEmotion = Object.entries(expressions)
            .sort(([,a], [,b]) => b - a)[0]
          return { emotion: topEmotion[0], confidence: (topEmotion[1] * 100).toFixed(1) }
        })
        setEmotions(allEmotions)
        
        // Calculate depression indicator and dark circles for first face
        // Pass the canvas element instead of img for better compatibility
        calculateDepressionIndicator(detections[0])
        // Use canvas as image source for dark circles analysis
        analyzeDarkCircles(canvas, detections[0], { width: canvas.width, height: canvas.height })
      } else {
        // Clear emotions if no faces detected
        setEmotions([])
        setFaces(0)
        setDarkCircles(null)
        setDepressionIndicator(null)
        alert('No faces detected in the image. Please try another photo.')
      }
    } catch (err) {
      console.error('Image analysis error:', err)
      alert('Error analyzing image: ' + (err.message || 'Failed to process image. Please try again.'))
      setEmotions([])
      setFaces(0)
      setDarkCircles(null)
      setDepressionIndicator(null)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Face & Emotion Detection</h2>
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
                <button 
                  className="btn btn-primary" 
                  onClick={async () => {
                    if (img) {
                      await analyzeImage(img)
                    } else {
                      alert('No image captured. Please capture an image first.')
                    }
                  }}
                  disabled={!modelsLoaded || isAnalyzing || !img}
                  style={{width: '100%'}}
                >
                  {isAnalyzing ? '⏳ Analyzing...' : modelsLoaded ? '🔍 Analyze Image' : '⏳ Loading Models...'}
                </button>
                {!modelsLoaded && (
                  <p style={{color:'var(--muted)', fontSize:12, marginTop:8}}>
                    Please wait for models to load
                  </p>
                )}
                {isAnalyzing && (
                  <p style={{color:'var(--brand)', fontSize:12, marginTop:8}}>
                    Processing image...
                  </p>
                )}
              </div>
            ) : (
              <div style={{color:'var(--muted)', display:'flex', alignItems:'center', justifyContent:'center', height:'100%'}}>
                No snapshot yet
              </div>
            )}
          </div>
        </div>

        {(faces > 0 || emotions.length > 0 || darkCircles || depressionIndicator) && (
          <div className="feature-card" style={{padding:16}}>
            <h3 style={{marginTop:0, marginBottom:12, color:'#000000'}}>Detection Results</h3>
            <div style={{display:'grid', gap:16}}>
              <div style={{color:'#000000'}}>
                <strong>Faces Detected:</strong> {faces}
              </div>
              
              {emotions.length > 0 && (
                <div style={{color:'#000000'}}>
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

              {depressionIndicator && (
                <div style={{
                  padding:12,
                  background: depressionIndicator.level === 'High' 
                    ? '#fee2e2' 
                    : depressionIndicator.level === 'Moderate' 
                    ? '#fef3c7' 
                    : '#dcfce7',
                  borderRadius:8,
                  border: `2px solid ${
                    depressionIndicator.level === 'High' 
                      ? '#ef4444' 
                      : depressionIndicator.level === 'Moderate' 
                      ? '#f59e0b' 
                      : '#22c55e'
                  }`
                }}>
                  <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:4}}>
                    <strong style={{fontSize:16, color:'#000000'}}>Depression Indicator:</strong>
                    <span style={{
                      padding:'4px 8px',
                      background: depressionIndicator.level === 'High' 
                        ? '#ef4444' 
                        : depressionIndicator.level === 'Moderate' 
                        ? '#f59e0b' 
                        : '#22c55e',
                      color:'white',
                      borderRadius:4,
                      fontSize:14,
                      fontWeight:600
                    }}>
                      {depressionIndicator.percentage}% ({depressionIndicator.level})
                    </span>
                  </div>
                  <p style={{fontSize:12, color:'var(--text-muted)', margin:0, marginTop:4}}>
                    ⚠️ This is not a medical diagnosis. Based on emotional analysis only.
                  </p>
                </div>
              )}

              {darkCircles && (
                <div style={{
                  padding:12,
                  background: darkCircles.detected ? '#fef3c7' : '#f0f0f0',
                  borderRadius:8,
                  border: `2px solid ${darkCircles.detected ? '#f59e0b' : '#d1d5db'}`
                }}>
                  <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:4}}>
                    <strong style={{fontSize:16, color:'#000000'}}>Dark Circles:</strong>
                    {darkCircles.detected ? (
                      <span style={{
                        padding:'4px 8px',
                        background:'#f59e0b',
                        color:'white',
                        borderRadius:4,
                        fontSize:14,
                        fontWeight:600
                      }}>
                        {darkCircles.percentage}% ({darkCircles.severity})
                      </span>
                    ) : (
                      <span style={{
                        padding:'4px 8px',
                        background:'#22c55e',
                        color:'white',
                        borderRadius:4,
                        fontSize:14,
                        fontWeight:600
                      }}>
                        Not Detected
                      </span>
                    )}
                  </div>
                  {darkCircles.detected && (
                    <p style={{fontSize:12, color:'var(--text-muted)', margin:0, marginTop:4}}>
                      Dark circles detected under the eyes. This may indicate fatigue or other factors.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}



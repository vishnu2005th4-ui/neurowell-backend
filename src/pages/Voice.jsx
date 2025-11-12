import { useEffect, useRef, useState } from 'react'
import Page from '../components/Page'

export default function Voice(){
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [emotionResult, setEmotionResult] = useState(null)
  const [sorenessResult, setSorenessResult] = useState(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const streamRef = useRef(null)

  async function start(){
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      
      // Set up audio analysis
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const analyser = audioContext.createAnalyser()
      const source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)
      
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = 0.8
      
      audioContextRef.current = audioContext
      analyserRef.current = analyser
      
      const mr = new MediaRecorder(stream)
      mediaRecorderRef.current = mr
      chunksRef.current = []
      mr.ondataavailable = (e)=>{ if(e.data.size>0) chunksRef.current.push(e.data) }
      mr.onstop = ()=>{
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        setAudioBlob(blob) // Store blob for analysis
        // Don't auto-analyze - let user click the button
      }
      mr.start()
      setRecording(true)
    } catch (err) {
      console.error('Error starting recording:', err)
      alert('Error accessing microphone: ' + err.message)
    }
  }

  function stop(){
    mediaRecorderRef.current?.stop()
    streamRef.current?.getTracks().forEach(track => track.stop())
    setRecording(false)
  }

  async function analyzeAudio(blob) {
    setIsAnalyzing(true)
    setEmotionResult(null)
    setSorenessResult(null)

    try {
      // Convert blob to ArrayBuffer
      const arrayBuffer = await blob.arrayBuffer()
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
      
      // Extract audio features
      const features = extractAudioFeatures(audioBuffer)
      
      // Analyze emotions
      const emotion = analyzeEmotion(features)
      setEmotionResult(emotion)
      
      // Analyze soreness/hoarseness
      const soreness = analyzeSoreness(features)
      setSorenessResult(soreness)
      
    } catch (err) {
      console.error('Error analyzing audio:', err)
      alert('Error analyzing audio: ' + err.message)
    } finally {
      setIsAnalyzing(false)
    }
  }

  function extractAudioFeatures(audioBuffer) {
    const channelData = audioBuffer.getChannelData(0)
    const sampleRate = audioBuffer.sampleRate
    const length = channelData.length
    const duration = audioBuffer.duration

    // Calculate RMS (Root Mean Square) - energy/volume
    let sumSquares = 0
    for (let i = 0; i < length; i++) {
      sumSquares += channelData[i] * channelData[i]
    }
    const rms = Math.sqrt(sumSquares / length)
    const energy = rms * 100

    // Calculate pitch (fundamental frequency) using autocorrelation
    const pitch = calculatePitch(channelData, sampleRate)
    
    // Calculate spectral centroid (brightness)
    const spectralCentroid = calculateSpectralCentroid(channelData, sampleRate)
    
    // Calculate zero crossing rate (speech rate indicator)
    const zcr = calculateZeroCrossingRate(channelData)
    
    // Calculate jitter (pitch variability - voice quality)
    const jitter = calculateJitter(channelData, sampleRate)
    
    // Calculate shimmer (amplitude variability - voice quality)
    const shimmer = calculateShimmer(channelData)
    
    // Calculate harmonics-to-noise ratio
    const hnr = calculateHNR(channelData, sampleRate)

    return {
      energy,
      pitch,
      spectralCentroid,
      zcr,
      jitter,
      shimmer,
      hnr,
      duration
    }
  }

  function calculatePitch(samples, sampleRate) {
    // Simple autocorrelation-based pitch detection
    const minPeriod = Math.floor(sampleRate / 800) // 800 Hz max
    const maxPeriod = Math.floor(sampleRate / 80)  // 80 Hz min
    
    let maxCorrelation = 0
    let bestPeriod = 0
    
    for (let period = minPeriod; period < maxPeriod && period < samples.length / 2; period++) {
      let correlation = 0
      for (let i = 0; i < samples.length - period; i++) {
        correlation += samples[i] * samples[i + period]
      }
      if (correlation > maxCorrelation) {
        maxCorrelation = correlation
        bestPeriod = period
      }
    }
    
    return bestPeriod > 0 ? sampleRate / bestPeriod : 0
  }

  function calculateSpectralCentroid(samples, sampleRate) {
    // FFT for spectral analysis
    const fftSize = Math.min(2048, samples.length)
    const fft = new FFT(fftSize)
    const spectrum = fft.forward(samples.slice(0, fftSize))
    
    let weightedSum = 0
    let magnitudeSum = 0
    
    for (let i = 0; i < spectrum.length / 2; i++) {
      const magnitude = spectrum[i] // Already magnitude from FFT
      const frequency = (i * sampleRate) / fftSize
      weightedSum += frequency * magnitude
      magnitudeSum += magnitude
    }
    
    return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0
  }

  function calculateZeroCrossingRate(samples) {
    let crossings = 0
    for (let i = 1; i < samples.length; i++) {
      if ((samples[i] >= 0 && samples[i - 1] < 0) || (samples[i] < 0 && samples[i - 1] >= 0)) {
        crossings++
      }
    }
    return crossings / samples.length
  }

  function calculateJitter(samples, sampleRate) {
    // Calculate pitch periods and their variability
    const periods = []
    let lastZeroCrossing = 0
    
    for (let i = 1; i < samples.length; i++) {
      if (samples[i] >= 0 && samples[i - 1] < 0) {
        if (lastZeroCrossing > 0) {
          periods.push(i - lastZeroCrossing)
        }
        lastZeroCrossing = i
      }
    }
    
    if (periods.length < 2) return 0
    
    const avgPeriod = periods.reduce((a, b) => a + b, 0) / periods.length
    let sumDiff = 0
    
    for (let i = 1; i < periods.length; i++) {
      sumDiff += Math.abs(periods[i] - periods[i - 1])
    }
    
    return avgPeriod > 0 ? (sumDiff / (periods.length - 1)) / avgPeriod : 0
  }

  function calculateShimmer(samples) {
    // Calculate amplitude variability
    const amplitudes = samples.map(Math.abs)
    const avgAmplitude = amplitudes.reduce((a, b) => a + b, 0) / amplitudes.length
    
    let sumDiff = 0
    for (let i = 1; i < amplitudes.length; i++) {
      sumDiff += Math.abs(amplitudes[i] - amplitudes[i - 1])
    }
    
    return avgAmplitude > 0 ? (sumDiff / (amplitudes.length - 1)) / avgAmplitude : 0
  }

  function calculateHNR(samples, sampleRate) {
    // Simplified harmonics-to-noise ratio
    // Higher HNR = cleaner voice, lower = more noise/hoarseness
    const pitch = calculatePitch(samples, sampleRate)
    if (pitch === 0) return 0
    
    // Simple approximation: compare energy at pitch frequency vs total energy
    const totalEnergy = samples.reduce((sum, s) => sum + s * s, 0)
    // This is a simplified calculation
    return Math.min(30, Math.max(0, 20 * Math.log10(totalEnergy + 1)))
  }

  function analyzeEmotion(features) {
    const { pitch, energy, spectralCentroid, zcr } = features
    
    // Emotion scoring based on audio features
    let emotionScores = {
      happy: 0,
      sad: 0,
      angry: 0,
      calm: 0,
      excited: 0,
      neutral: 0
    }
    
    // Pitch analysis
    if (pitch > 200) {
      emotionScores.happy += 0.3
      emotionScores.excited += 0.3
    } else if (pitch < 120) {
      emotionScores.sad += 0.3
      emotionScores.calm += 0.2
    }
    
    // Energy analysis
    if (energy > 0.1) {
      emotionScores.excited += 0.2
      emotionScores.angry += 0.2
    } else if (energy < 0.03) {
      emotionScores.sad += 0.2
      emotionScores.calm += 0.3
    }
    
    // Spectral centroid (brightness)
    if (spectralCentroid > 2000) {
      emotionScores.happy += 0.2
      emotionScores.excited += 0.1
    } else if (spectralCentroid < 1000) {
      emotionScores.sad += 0.2
    }
    
    // Zero crossing rate (speech rate)
    if (zcr > 0.1) {
      emotionScores.excited += 0.1
      emotionScores.angry += 0.1
    } else {
      emotionScores.calm += 0.2
    }
    
    // Normalize and find dominant emotion
    const total = Object.values(emotionScores).reduce((a, b) => a + b, 0)
    if (total > 0) {
      Object.keys(emotionScores).forEach(key => {
        emotionScores[key] = (emotionScores[key] / total) * 100
      })
    } else {
      emotionScores.neutral = 100
    }
    
    const topEmotion = Object.entries(emotionScores)
      .sort(([,a], [,b]) => b - a)[0]
    
    return {
      emotion: topEmotion[0],
      confidence: topEmotion[1].toFixed(1),
      scores: emotionScores
    }
  }

  function analyzeSoreness(features) {
    const { jitter, shimmer, hnr, pitch } = features
    
    // Soreness indicators
    // Higher jitter and shimmer = more voice strain
    // Lower HNR = more noise/hoarseness
    
    const jitterScore = Math.min(100, (jitter * 10000)) // Convert to percentage
    const shimmerScore = Math.min(100, (shimmer * 1000)) // Convert to percentage
    const hnrScore = Math.max(0, 100 - (hnr * 3)) // Lower HNR = higher soreness
    
    // Combined soreness score
    const sorenessScore = (jitterScore * 0.3 + shimmerScore * 0.3 + hnrScore * 0.4)
    
    let severity = 'None'
    if (sorenessScore > 60) severity = 'Severe'
    else if (sorenessScore > 40) severity = 'Moderate'
    else if (sorenessScore > 20) severity = 'Mild'
    
    return {
      percentage: sorenessScore.toFixed(1),
      severity,
      jitter: jitterScore.toFixed(1),
      shimmer: shimmerScore.toFixed(1),
      hnr: hnr.toFixed(1)
    }
  }

  // Simple FFT implementation
  class FFT {
    constructor(size) {
      this.size = size
    }
    
    forward(input) {
      // Simplified FFT - for production, use a proper FFT library
      const output = []
      
      for (let k = 0; k < this.size; k++) {
        let real = 0
        let imag = 0
        for (let n = 0; n < this.size && n < input.length; n++) {
          const angle = -2 * Math.PI * k * n / this.size
          real += input[n] * Math.cos(angle)
          imag += input[n] * Math.sin(angle)
        }
        // Return magnitude (absolute value)
        output.push(Math.sqrt(real * real + imag * imag))
      }
      
      return output
    }
  }

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
      streamRef.current?.getTracks().forEach(track => track.stop())
      audioContextRef.current?.close()
    }
  }, [])

  return (
    <Page title="Voice Recording & Analysis">
      <div style={{display:'grid', gap:16}}>
        <div className="feature-card" style={{padding:20}}>
          <h3 style={{marginTop:0, color:'#000000'}}>Record Your Voice</h3>
          <div style={{display:'flex', gap:10, alignItems:'center'}}>
            {!recording ? (
              <button className="btn btn-primary" onClick={start}>
                🎤 Start Recording
              </button>
            ) : (
              <>
                <button className="btn" onClick={stop}>
                  ⏹️ Stop Recording
                </button>
                <div style={{display:'flex', alignItems:'center', gap:8}}>
                  <div style={{
                    width:12,
                    height:12,
                    borderRadius:'50%',
                    background:'#ef4444',
                    animation:'pulse 1.5s infinite'
                  }} />
                  <span style={{color:'var(--muted)', fontSize:14}}>Recording...</span>
                </div>
              </>
            )}
          </div>
          
          {audioUrl && (
            <div style={{marginTop:16}}>
              <audio controls src={audioUrl} style={{width:'100%'}} />
              <button 
                className="btn btn-primary" 
                onClick={async () => {
                  if (audioBlob) {
                    await analyzeAudio(audioBlob)
                  } else {
                    alert('No audio recorded yet. Please record first.')
                  }
                }}
                disabled={isAnalyzing || !audioBlob}
                style={{marginTop:12}}
              >
                {isAnalyzing ? 'Analyzing...' : '🔍 Analyze Voice'}
              </button>
            </div>
          )}
        </div>

        {isAnalyzing && (
          <div className="feature-card" style={{padding:20, textAlign:'center'}}>
            <div className="loading-spinner" />
            <p style={{color:'var(--muted)', marginTop:12}}>Analyzing voice features...</p>
          </div>
        )}

        {(emotionResult || sorenessResult) && (
          <div className="feature-card" style={{padding:20}}>
            <h3 style={{marginTop:0, marginBottom:16, color:'#000000'}}>Analysis Results</h3>
            <div style={{display:'grid', gap:16}}>
              
              {emotionResult && (
                <div style={{
                  padding:16,
                  background:'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                  borderRadius:8,
                  border:'2px solid #0ea5e9'
                }}>
                  <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:8}}>
                    <strong style={{fontSize:16}}>Emotion Detected:</strong>
                    <span style={{
                      padding:'6px 12px',
                      background:'#0ea5e9',
                      color:'white',
                      borderRadius:6,
                      fontSize:14,
                      fontWeight:600,
                      textTransform:'capitalize'
                    }}>
                      {emotionResult.emotion} ({emotionResult.confidence}%)
                    </span>
                  </div>
                  <div style={{marginTop:12}}>
                    <p style={{fontSize:12, color:'#666', margin:0, marginBottom:8}}>Emotion Breakdown:</p>
                    <div style={{display:'flex', flexWrap:'wrap', gap:6}}>
                      {Object.entries(emotionResult.scores).map(([emotion, score]) => (
                        <span key={emotion} style={{
                          padding:'4px 8px',
                          background: emotion === emotionResult.emotion ? '#0ea5e9' : '#e0f2fe',
                          color: emotion === emotionResult.emotion ? 'white' : '#666',
                          borderRadius:4,
                          fontSize:12,
                          textTransform:'capitalize'
                        }}>
                          {emotion}: {parseFloat(score).toFixed(1)}%
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {sorenessResult && (
                <div style={{
                  padding:16,
                  background: sorenessResult.severity === 'Severe' 
                    ? '#fee2e2' 
                    : sorenessResult.severity === 'Moderate' 
                    ? '#fef3c7' 
                    : sorenessResult.severity === 'Mild'
                    ? '#fef3c7'
                    : '#dcfce7',
                  borderRadius:8,
                  border: `2px solid ${
                    sorenessResult.severity === 'Severe' 
                      ? '#ef4444' 
                      : sorenessResult.severity === 'Moderate' 
                      ? '#f59e0b' 
                      : sorenessResult.severity === 'Mild'
                      ? '#f59e0b'
                      : '#22c55e'
                  }`
                }}>
                  <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:8}}>
                    <strong style={{fontSize:16}}>Voice Soreness/Hoarseness:</strong>
                    <span style={{
                      padding:'6px 12px',
                      background: sorenessResult.severity === 'Severe' 
                        ? '#ef4444' 
                        : sorenessResult.severity === 'Moderate' 
                        ? '#f59e0b' 
                        : sorenessResult.severity === 'Mild'
                        ? '#f59e0b'
                        : '#22c55e',
                      color:'white',
                      borderRadius:6,
                      fontSize:14,
                      fontWeight:600
                    }}>
                      {sorenessResult.percentage}% ({sorenessResult.severity})
                    </span>
                  </div>
                  <div style={{marginTop:12, fontSize:13, color:'#666'}}>
                    <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:8}}>
                      <div>
                        <strong>Jitter:</strong> {sorenessResult.jitter}%
                        <p style={{fontSize:11, margin:0}}>Pitch variability</p>
                      </div>
                      <div>
                        <strong>Shimmer:</strong> {sorenessResult.shimmer}%
                        <p style={{fontSize:11, margin:0}}>Amplitude variability</p>
                      </div>
                      <div>
                        <strong>HNR:</strong> {sorenessResult.hnr} dB
                        <p style={{fontSize:11, margin:0}}>Voice quality</p>
                      </div>
                    </div>
                  </div>
                  {sorenessResult.severity !== 'None' && (
                    <p style={{fontSize:12, color:'#666', margin:0, marginTop:12}}>
                      ⚠️ Voice strain detected. Consider rest and hydration.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </Page>
  )
}



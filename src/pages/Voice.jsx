import { useEffect, useRef, useState } from 'react'

export default function Voice(){
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])

  async function start(){
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mr = new MediaRecorder(stream)
    mediaRecorderRef.current = mr
    chunksRef.current = []
    mr.ondataavailable = (e)=>{ if(e.data.size>0) chunksRef.current.push(e.data) }
    mr.onstop = ()=>{
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)
    }
    mr.start()
    setRecording(true)
  }
  function stop(){
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  useEffect(()=>()=>{ if(mediaRecorderRef.current && mediaRecorderRef.current.state!=='inactive') mediaRecorderRef.current.stop() },[])

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0}}>Voice Recording</h2>
      <div style={{display:'flex', gap:10}}>
        {!recording ? <button className="btn btn-primary" onClick={start}>Start recording</button> : <button className="btn" onClick={stop}>Stop</button>}
      </div>
      {audioUrl && (
        <div style={{marginTop:16}}>
          <audio controls src={audioUrl} />
        </div>
      )}
    </div>
  )
}



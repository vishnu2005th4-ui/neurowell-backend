import { useState, useRef } from 'react'
import { createWorker } from 'tesseract.js'

export default function OCR(){
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState('')
  const fileInputRef = useRef(null)

  async function handleImageUpload(e){
    const file = e.target.files?.[0]
    if(!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      setImage(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  async function extractText(){
    if(!image) return
    
    setLoading(true)
    setText('')
    
    try {
      const worker = await createWorker('eng')
      const { data: { text } } = await worker.recognize(image)
      setText(text)
      await worker.terminate()
    } catch(err) {
      setText('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>OCR - Text Detection</h2>
      <div style={{display:'grid', gap:16}}>
        <div className="feature-card" style={{padding:16}}>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload}
            ref={fileInputRef}
            style={{marginBottom:12}}
          />
          {image && (
            <div style={{marginBottom:12}}>
              <img src={image} alt="uploaded" style={{maxWidth:'100%', borderRadius:12, maxHeight:400}} />
            </div>
          )}
          <button 
            className="btn btn-primary" 
            onClick={extractText}
            disabled={!image || loading}
          >
            {loading ? 'Extracting text...' : 'Extract Text'}
          </button>
        </div>

        {text && (
          <div className="feature-card" style={{padding:16}}>
            <h3 style={{marginTop:0, color:'#000000'}}>Detected Text:</h3>
            <div style={{
              padding:12,
              background:'#f5f5f5',
              borderRadius:8,
              minHeight:200,
              whiteSpace:'pre-wrap',
              fontFamily:'monospace',
              fontSize:14
            }}>
              {text || 'No text detected'}
            </div>
            <button 
              className="btn" 
              onClick={() => navigator.clipboard.writeText(text)}
              style={{marginTop:12}}
            >
              Copy Text
            </button>
          </div>
        )}
      </div>
    </div>
  )
}


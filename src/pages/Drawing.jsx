import { useRef, useState } from 'react'
import { Stage, Layer, Line } from 'react-konva'

export default function Drawing(){
  const [lines, setLines] = useState([])
  const isDrawing = useRef(false)

  function handleMouseDown(e){
    isDrawing.current = true
    const pos = e.target.getStage().getPointerPosition()
    setLines([...lines, { points: [pos.x, pos.y], color: '#0f7be6', size: 3 }])
  }
  function handleMouseMove(e){
    if (!isDrawing.current) return
    const stage = e.target.getStage()
    const point = stage.getPointerPosition()
    const lastLine = lines[lines.length - 1]
    lastLine.points = lastLine.points.concat([point.x, point.y])
    setLines(lines.slice(0, lines.length - 1).concat(lastLine))
  }
  function handleMouseUp(){
    isDrawing.current = false
  }

  return (
    <div className="container" style={{padding:20}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Drawing</h2>
      <div className="feature-card" style={{padding:12}}>
        <Stage
          width={800}
          height={400}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          style={{background:'#fff', borderRadius:12}}
        >
          <Layer>
            {lines.map((line, i) => (
              <Line key={i} points={line.points} stroke={line.color} strokeWidth={line.size} tension={0.5} lineCap="round" lineJoin="round" />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  )
}



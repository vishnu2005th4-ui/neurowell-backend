import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container" style={{padding:40, textAlign:'center'}}>
      <h1 style={{fontSize:72, margin:0, color:'var(--brand)'}}>404</h1>
      <h2 style={{marginTop:16, color:'#000000'}}>Page Not Found</h2>
      <p style={{color:'var(--muted)', marginBottom:24}}>
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </div>
  )
}


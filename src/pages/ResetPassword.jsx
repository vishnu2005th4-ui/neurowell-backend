import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function ResetPassword(){
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(()=>{
    // When user comes from reset link, Supabase sets a session.
    supabase.auth.getSession().then(({ data }) => {
      if(!data?.session) setMsg('Open this page from your reset link email.')
    })
  }, [])

  async function submit(e){
    e.preventDefault()
    setError(''); setMsg('')
    if(!password || password.length < 6){ setError('Password must be at least 6 chars'); return }
    const { error } = await supabase.auth.updateUser({ password })
    if(error){ setError(error.message); return }
    setMsg('Password updated. Redirecting to login...')
    setTimeout(()=>navigate('/login'), 1200)
  }

  return (
    <div className="container" style={{padding:20, maxWidth:520}}>
      <h2 style={{marginTop:0, color:'#000000'}}>Set a new password</h2>
      <form onSubmit={submit} style={{display:'grid', gap:12}}>
        <label>
          <div style={{marginBottom:6}}>New password</div>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%', padding:12, borderRadius:10, border:'1px solid var(--glass)'}} />
        </label>
        {error && <div style={{color:'crimson'}}>{error}</div>}
        {msg && <div style={{color:'green'}}>{msg}</div>}
        <button className="btn btn-primary" type="submit">Update password</button>
      </form>
    </div>
  )
}



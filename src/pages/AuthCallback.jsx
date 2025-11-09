import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback(){
  const [msg, setMsg] = useState('Completing sign-in...')
  const navigate = useNavigate()
  useEffect(() => {
    (async () => {
      try{
        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        if (data?.session) {
          setMsg('Signed in. Redirecting...')
          setTimeout(()=>navigate('/'), 800)
          return
        }
        // Try exchanging code if present (PKCE/OAuth)
        const { error: exErr } = await supabase.auth.exchangeCodeForSession(window.location.href)
        if (exErr) throw exErr
        setMsg('Signed in. Redirecting...')
        setTimeout(()=>navigate('/'), 800)
      }catch(err){
        setMsg(err.message || 'Auth callback error')
      }
    })()
  }, [navigate])
  return <div className="container" style={{padding:20}}>{msg}</div>
}



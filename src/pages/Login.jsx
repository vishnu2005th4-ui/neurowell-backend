import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './Login.css'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const navigate = useNavigate()

  async function submit(e){
    e.preventDefault()
    setError('')
    if(!email || !password){ setError('Enter email and password'); return }
    if(isSignUp && !name){ setError('Enter your name'); return }
    setLoading(true)
    try{
      if(isSignUp){
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })
        if(error) throw error
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if(error) throw error
      }
      navigate('/')
    }catch(err){
      setError(err.message || 'Auth error')
    }finally{
      setLoading(false)
    }
  }

  async function sendReset(){
    setError('')
    if(!email){ setError('Enter your email first'); return }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    if(error){ setError(error.message); return }
    alert('Password reset email sent')
  }

  async function oauth(provider){
    setError('')
    try {
      const { error } = await supabase.auth.signInWithOAuth({ 
        provider, 
        options: { redirectTo: `${window.location.origin}/auth/callback` } 
      })
      if(error) {
        if(error.message.includes('provider is not enabled')) {
          setError(`${provider} OAuth is not enabled in Supabase. Please enable it in your Supabase dashboard under Authentication → Providers, or use email/password to sign in.`)
        } else {
          setError(error.message)
        }
      }
    } catch(err) {
      setError(`OAuth error: ${err.message || 'Please enable ${provider} in Supabase dashboard'}`)
    }
  }

  return (
    <div className={`login-container ${isSignUp ? 'sign-up-active' : ''}`} id="loginContainer">
      <div className={`form-container ${isSignUp ? 'sign-up' : 'sign-in'}`}>
        <form onSubmit={submit}>
          <h1>{isSignUp ? 'Create Account' : 'Sign In'}</h1>
          <div className="social-icons">
            <button type="button" className="icon" onClick={()=>oauth('google')} title="Google">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            </button>
            <button type="button" className="icon" onClick={()=>oauth('github')} title="GitHub">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </button>
          </div>
          <span>or use your {isSignUp ? 'email for registration' : 'email password'}</span>
          {isSignUp && (
            <input type="text" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
          )}
          <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          {!isSignUp && (
            <a href="#" onClick={(e)=>{e.preventDefault(); sendReset()}} className="forgot-link">Forget Your Password?</a>
          )}
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Please wait...' : (isSignUp ? 'Sign Up' : 'Sign In')}</button>
        </form>
      </div>
      <div className="toggle-container">
        <div className="toggle">
          <div className={`toggle-panel toggle-left ${!isSignUp ? 'active' : ''}`}>
            <h1>Welcome Back!</h1>
            <p>Enter your personal details to use all of site features</p>
            <button className="hidden" id="login" onClick={()=>setIsSignUp(false)}>Sign In</button>
          </div>
          <div className={`toggle-panel toggle-right ${isSignUp ? 'active' : ''}`}>
            <h1>Hello, Friend!</h1>
            <p>Register with your personal details to use all of site features</p>
            <button className="hidden" id="register" onClick={()=>setIsSignUp(true)}>Sign Up</button>
          </div>
        </div>
      </div>
    </div>
  )
}



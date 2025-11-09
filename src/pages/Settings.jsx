import { useState, useEffect } from 'react'

export default function Settings(){
  const [dark, setDark] = useState(false)
  const [notifications, setNotifications] = useState(true)

  useEffect(()=>{
    const saved = JSON.parse(localStorage.getItem('settings') || '{}')
    if(saved.dark != null) setDark(!!saved.dark)
    if(saved.notifications != null) setNotifications(!!saved.notifications)
  },[])

  function save(){
    localStorage.setItem('settings', JSON.stringify({ dark, notifications }))
    alert('Saved')
  }

  return (
    <div className="container" style={{padding:20, maxWidth:640}}>
      <h2 style={{marginTop:0}}>Settings</h2>
      <div className="feature-card" style={{display:'grid', gap:12, padding:16}}>
        <label style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
          <span>Dark mode</span>
          <input type="checkbox" checked={dark} onChange={e=>setDark(e.target.checked)} />
        </label>
        <label style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
          <span>Notifications</span>
          <input type="checkbox" checked={notifications} onChange={e=>setNotifications(e.target.checked)} />
        </label>
        <div>
          <button className="btn btn-primary" onClick={save}>Save</button>
        </div>
      </div>
    </div>
  )
}



import { useState, useEffect } from 'react'
import Page from '../components/Page'

export default function Settings(){
  const [dark, setDark] = useState(false)
  const [notifications, setNotifications] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState('default')

  useEffect(()=>{
    // Load saved settings
    const saved = JSON.parse(localStorage.getItem('settings') || '{}')
    if(saved.dark != null) {
      setDark(!!saved.dark)
      applyDarkMode(!!saved.dark)
    }
    if(saved.notifications != null) {
      setNotifications(!!saved.notifications)
    }

    // Check notification permission
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission)
    }
  },[])

  function applyDarkMode(isDark) {
    const html = document.documentElement
    if (isDark) {
      html.classList.add('dark-mode')
      html.setAttribute('data-theme', 'dark')
    } else {
      html.classList.remove('dark-mode')
      html.setAttribute('data-theme', 'light')
    }
  }

  function handleDarkModeChange(isDark) {
    setDark(isDark)
    applyDarkMode(isDark)
    localStorage.setItem('settings', JSON.stringify({ 
      dark: isDark, 
      notifications 
    }))
  }

  async function handleNotificationChange(enabled) {
    if (enabled) {
      // Request notification permission
      if ('Notification' in window) {
        const permission = await Notification.requestPermission()
        setNotificationPermission(permission)
        
        if (permission === 'granted') {
          setNotifications(true)
          localStorage.setItem('settings', JSON.stringify({ 
            dark, 
            notifications: true 
          }))
          
          // Show a test notification
          new Notification('NeuroWell Notifications Enabled', {
            body: 'You will now receive notifications from NeuroWell.',
            icon: '/vite.svg',
            tag: 'notification-enabled'
          })
        } else {
          setNotifications(false)
          alert('Notification permission denied. Please enable it in your browser settings.')
        }
      } else {
        alert('Your browser does not support notifications.')
        setNotifications(false)
      }
    } else {
      setNotifications(false)
      localStorage.setItem('settings', JSON.stringify({ 
        dark, 
        notifications: false 
      }))
    }
  }

  function testNotification() {
    if (Notification.permission === 'granted') {
      new Notification('NeuroWell Test Notification', {
        body: 'This is a test notification from NeuroWell.',
        icon: '/vite.svg',
        tag: 'test-notification'
      })
    } else {
      alert('Please enable notifications first.')
    }
  }

  return (
    <Page title="Settings">
      <div style={{maxWidth:640}}>
        <div className="feature-card" style={{display:'grid', gap:20, padding:24}}>
          {/* Dark Mode Setting */}
          <div>
            <label style={{
              display:'flex', 
              alignItems:'center', 
              justifyContent:'space-between',
              cursor: 'pointer',
              padding: '12px',
              borderRadius: 8,
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <div>
                <div style={{fontWeight:600, marginBottom:4}}>Dark Mode</div>
                <div style={{fontSize:14, color:'var(--muted)'}}>
                  Switch to dark theme for better viewing in low light
                </div>
              </div>
              <label style={{
                position: 'relative',
                display: 'inline-block',
                width: 48,
                height: 24,
                cursor: 'pointer'
              }}>
                <input 
                  type="checkbox" 
                  checked={dark} 
                  onChange={e => handleDarkModeChange(e.target.checked)}
                  style={{
                    opacity: 0,
                    width: 0,
                    height: 0
                  }}
                />
                <span style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: dark ? 'var(--brand)' : '#ccc',
                  borderRadius: 24,
                  transition: 'background 0.3s'
                }}>
                  <span style={{
                    position: 'absolute',
                    height: 18,
                    width: 18,
                    left: dark ? 26 : 3,
                    bottom: 3,
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    transition: 'left 0.3s',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </span>
              </label>
            </label>
          </div>

          <div style={{height:1, background:'var(--border)'}} />

          {/* Notifications Setting */}
          <div>
            <label style={{
              display:'flex', 
              alignItems:'center', 
              justifyContent:'space-between',
              cursor: 'pointer',
              padding: '12px',
              borderRadius: 8,
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{flex:1}}>
                <div style={{fontWeight:600, marginBottom:4}}>Notifications</div>
                <div style={{fontSize:14, color:'var(--muted)'}}>
                  Receive reminders and updates from NeuroWell
                </div>
                {notificationPermission === 'denied' && (
                  <div style={{
                    fontSize:12, 
                    color:'#ef4444', 
                    marginTop:8,
                    padding:8,
                    background:'#fee2e2',
                    borderRadius:6
                  }}>
                    ⚠️ Notifications are blocked. Please enable them in your browser settings.
                  </div>
                )}
                {notificationPermission === 'granted' && notifications && (
                  <button
                    className="btn"
                    onClick={testNotification}
                    style={{
                      marginTop:8,
                      fontSize:12,
                      padding:'6px 12px'
                    }}
                  >
                    Test Notification
                  </button>
                )}
              </div>
              <label style={{
                position: 'relative',
                display: 'inline-block',
                width: 48,
                height: 24,
                cursor: notificationPermission === 'denied' ? 'not-allowed' : 'pointer',
                opacity: notificationPermission === 'denied' ? 0.5 : 1
              }}>
                <input 
                  type="checkbox" 
                  checked={notifications && notificationPermission === 'granted'} 
                  onChange={e => handleNotificationChange(e.target.checked)}
                  disabled={notificationPermission === 'denied'}
                  style={{
                    opacity: 0,
                    width: 0,
                    height: 0
                  }}
                />
                <span style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: (notifications && notificationPermission === 'granted') ? 'var(--brand)' : '#ccc',
                  borderRadius: 24,
                  transition: 'background 0.3s'
                }}>
                  <span style={{
                    position: 'absolute',
                    height: 18,
                    width: 18,
                    left: (notifications && notificationPermission === 'granted') ? 26 : 3,
                    bottom: 3,
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    transition: 'left 0.3s',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }} />
                </span>
              </label>
            </label>
          </div>
        </div>

        <div className="feature-card" style={{marginTop:20, padding:20}}>
          <h3 style={{marginTop:0, marginBottom:12, color:'#000000'}}>About Settings</h3>
          <div style={{display:'grid', gap:12, fontSize:14, color:'var(--muted)'}}>
            <div>
              <strong style={{color:'#000000'}}>Dark Mode:</strong> Automatically saves and applies when toggled.
            </div>
            <div>
              <strong style={{color:'#000000'}}>Notifications:</strong> Requires browser permission. You'll be prompted when enabling.
            </div>
          </div>
        </div>
      </div>
    </Page>
  )
}



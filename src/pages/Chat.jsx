import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../store/AuthContext'
import { sendMessageApi } from '../api/chat'
import { saveMessage, loadChatHistory } from '../api/chatHistory'
import { analyzeText } from '../api/textAnalysis'

export default function Chat() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    { id: 'm1', role: 'assistant', content: 'Hi! I\'m your NeuroWell bot. How are you feeling today?' }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [error, setError] = useState(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  // Load chat history on mount
  useEffect(() => {
    async function loadHistory() {
      if (!user) return
      
      const currentSessionId = sessionId || localStorage.getItem('chat_session_id') || crypto.randomUUID()
      if (!sessionId) {
        setSessionId(currentSessionId)
        localStorage.setItem('chat_session_id', currentSessionId)
      }

      const history = await loadChatHistory(currentSessionId, user.id)
      if (history.length > 0) {
        const formattedMessages = history.map(msg => ({
          id: msg.id || crypto.randomUUID(),
          role: msg.role,
          content: msg.content
        }))
        setMessages(formattedMessages)
      }
    }
    loadHistory()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages])

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  async function send() {
    const text = input.trim()
    if (!text || isLoading) return

    const currentSessionId = sessionId || localStorage.getItem('chat_session_id') || crypto.randomUUID()
    if (!sessionId) {
      setSessionId(currentSessionId)
      localStorage.setItem('chat_session_id', currentSessionId)
    }

    // Analyze text for emotion and wellness
    const analysis = analyzeText(text)
    
    const userMsg = { 
      id: crypto.randomUUID(), 
      role: 'user', 
      content: text,
      timestamp: new Date().toISOString(),
      analysis: analysis // Store analysis with message
    }
    
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setError(null)
    setIsLoading(true)

    // Save user message to Supabase
    if (user) {
      await saveMessage(currentSessionId, 'user', text, user.id)
    }

    // Create placeholder for assistant response
    const assistantMsgId = crypto.randomUUID()
    const assistantMsg = { 
      id: assistantMsgId, 
      role: 'assistant', 
      content: '',
      isStreaming: true
    }
    setMessages(prev => [...prev, assistantMsg])

    try {
      const resp = await sendMessageApi(
        [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
        currentSessionId,
        (chunk) => {
          // Update streaming message
          setMessages(prev => prev.map(msg => 
            msg.id === assistantMsgId 
              ? { ...msg, content: chunk, isStreaming: true }
              : msg
          ))
        }
      )

      // Finalize the assistant message
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMsgId 
          ? { ...msg, content: resp.fullResponse, isStreaming: false }
          : msg
      ))

      // Save assistant message to Supabase
      if (user) {
        await saveMessage(currentSessionId, 'assistant', resp.fullResponse, user.id)
      }

      // Update session ID if changed
      if (resp.sessionId && resp.sessionId !== currentSessionId) {
        setSessionId(resp.sessionId)
        localStorage.setItem('chat_session_id', resp.sessionId)
      }
    } catch (err) {
      console.error('Chat error:', err)
      setError(err.message || 'Error contacting chat API.')
      
      // Update error message
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMsgId 
          ? { ...msg, content: `Sorry, I encountered an error: ${err.message || 'Please try again later.'}`, isStreaming: false }
          : msg
      ))
    } finally {
      setIsLoading(false)
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  function startNewChat() {
    const newSessionId = crypto.randomUUID()
    setSessionId(newSessionId)
    localStorage.setItem('chat_session_id', newSessionId)
    setMessages([
      { id: 'm1', role: 'assistant', content: 'Hi! I\'m your NeuroWell bot. How are you feeling today?' }
    ])
    setError(null)
  }

  return (
    <div className="container" style={{ height: 'calc(100vh - 120px)', padding: 20, display: 'grid', gridTemplateRows: 'auto 1fr auto', gap: 12 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--glass)' }}>
        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, color:'#000000' }}>AI Chat</h2>
        <button 
          onClick={startNewChat}
          className="btn btn-ghost"
          style={{ fontSize: '0.875rem' }}
        >
          New Chat
        </button>
      </div>

      {/* Messages */}
      <div ref={listRef} style={{ overflow: 'auto', paddingRight: 6, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            color: 'var(--text-secondary)', 
            padding: '40px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12
          }}>
            <div style={{ fontSize: '3rem' }}>💬</div>
            <div>Start a conversation with your AI assistant</div>
          </div>
        )}
        
        {messages.map(m => (
          <div 
            key={m.id} 
            style={{
              display: 'flex', 
              justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
              alignItems: 'flex-start',
              gap: 8
            }}
          >
            {m.role === 'assistant' && (
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: '1.2rem'
              }}>🤖</div>
            )}
            <div style={{
              maxWidth: '70%',
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}>
              <div style={{
                background: m.role === 'user' ? 'var(--brand)' : 'var(--surface)',
                color: m.role === 'user' ? '#fff' : '#000000',
                padding: '12px 16px',
                borderRadius: 12,
                boxShadow: '0 2px 8px rgba(16,24,40,0.08)',
                wordWrap: 'break-word',
                whiteSpace: 'pre-wrap',
                position: 'relative'
              }}>
                {m.content || (m.isStreaming && <span style={{ opacity: 0.5 }}>...</span>)}
                {m.isStreaming && (
                  <span style={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'currentColor',
                    marginLeft: 8,
                    animation: 'pulse 1.5s ease-in-out infinite'
                  }} />
                )}
              </div>
              
              {/* Show analysis for user messages */}
              {m.role === 'user' && m.analysis && (
                <div style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                  fontSize: '0.75rem',
                  marginTop: -4
                }}>
                  <span style={{
                    padding: '4px 8px',
                    background: 'rgba(255,255,255,0.2)',
                    borderRadius: 6,
                    textTransform: 'capitalize'
                  }}>
                    😊 {m.analysis.emotion.emotion} ({m.analysis.emotion.confidence}%)
                  </span>
                  <span style={{
                    padding: '4px 8px',
                    background: m.analysis.wellness.wellness === 'well' || m.analysis.wellness.wellness === 'mostly_well'
                      ? 'rgba(34,197,94,0.3)'
                      : m.analysis.wellness.wellness === 'not_well' || m.analysis.wellness.wellness === 'poor'
                      ? 'rgba(239,68,68,0.3)'
                      : 'rgba(255,255,255,0.2)',
                    borderRadius: 6,
                    textTransform: 'capitalize'
                  }}>
                    {m.analysis.wellness.wellness === 'well' || m.analysis.wellness.wellness === 'mostly_well' ? '✅' : 
                     m.analysis.wellness.wellness === 'not_well' || m.analysis.wellness.wellness === 'poor' ? '⚠️' : '➖'}
                    {' '}
                    {m.analysis.wellness.wellness.replace('_', ' ')} ({m.analysis.wellness.score}%)
                  </span>
                </div>
              )}
            </div>
            {m.role === 'user' && (
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: '1.2rem'
              }}>👤</div>
            )}
          </div>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <div style={{
          padding: '8px 12px',
          background: 'rgba(239, 68, 68, 0.1)',
          color: '#ef4444',
          borderRadius: 8,
          fontSize: '0.875rem'
        }}>
          {error}
        </div>
      )}

      {/* Input area */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            rows={2}
            disabled={isLoading}
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--glass)',
              background: 'var(--surface)',
              color: '#000000',
              fontFamily: 'inherit',
              fontSize: '0.9375rem',
              resize: 'none',
              outline: 'none',
              transition: 'border-color 0.2s',
              opacity: isLoading ? 0.6 : 1
            }}
            placeholder={isLoading ? 'AI is thinking...' : 'Type a message... (Enter to send, Shift+Enter for new line)'}
          />
        </div>
        <button 
          className="btn btn-primary" 
          onClick={send}
          disabled={isLoading || !input.trim()}
          style={{
            minWidth: 80,
            opacity: (isLoading || !input.trim()) ? 0.6 : 1,
            cursor: (isLoading || !input.trim()) ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )
}



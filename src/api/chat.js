const CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL

/**
 * Send a message to the chat API with streaming support
 * @param {Array} messages - Array of message objects with role and content
 * @param {string} sessionId - Optional session ID for conversation continuity
 * @param {Function} onChunk - Callback function called with each streamed chunk
 * @returns {Promise<{sessionId: string, fullResponse: string}>}
 */
export async function sendMessageApi(messages, sessionId, onChunk) {
  if (!CHAT_API_URL) {
    // Mock response for development
    await new Promise(r => setTimeout(r, 600))
    const mockReply = 'Mock reply (set VITE_CHAT_API_URL to use your backend). This is a placeholder response.'
    if (onChunk) {
      // Simulate streaming
      for (let i = 0; i < mockReply.length; i += 5) {
        await new Promise(r => setTimeout(r, 20))
        onChunk(mockReply.slice(0, i + 5))
      }
    }
    return { 
      sessionId: sessionId || crypto.randomUUID(), 
      fullResponse: mockReply 
    }
  }

  // Handle URL format - if it already ends with /chat, use as-is, otherwise append /chat
  const apiUrl = CHAT_API_URL.endsWith('/chat') 
    ? CHAT_API_URL 
    : `${CHAT_API_URL.replace(/\/$/, '')}/chat`
  
  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, sessionId })
  })

  if (!res.ok) {
    throw new Error(`Chat API error: ${res.status} ${res.statusText}`)
  }

  // Check if response is streaming
  const contentType = res.headers.get('content-type')
  if (contentType && (contentType.includes('text/stream') || contentType.includes('text/event-stream'))) {
    // Handle streaming response
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let fullResponse = ''
    let newSessionId = sessionId

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.sessionId) newSessionId = data.sessionId
              if (data.content) {
                fullResponse += data.content
                if (onChunk) onChunk(fullResponse)
              }
            } catch (e) {
              // If not JSON, treat as plain text
              fullResponse += line.replace('data: ', '')
              if (onChunk) onChunk(fullResponse)
            }
          } else if (line.trim() && !line.startsWith(':')) {
            // Plain text streaming
            fullResponse += line
            if (onChunk) onChunk(fullResponse)
          }
        }
      }
    } finally {
      reader.releaseLock()
    }

    return { sessionId: newSessionId, fullResponse }
  } else {
    // Non-streaming JSON response
    const data = await res.json()
    return {
      sessionId: data.sessionId || sessionId || crypto.randomUUID(),
      fullResponse: data.reply || data.content || data.message || ''
    }
  }
}



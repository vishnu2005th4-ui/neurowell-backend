import { supabase } from '../lib/supabase'

/**
 * Save a message to Supabase chat history
 * @param {string} sessionId - Session ID for the conversation
 * @param {string} role - 'user' or 'assistant'
 * @param {string} content - Message content
 * @param {string} userId - User ID (optional, will use current user if not provided)
 */
export async function saveMessage(sessionId, role, content, userId = null) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user && !userId) {
      console.warn('No user authenticated, skipping message save')
      return null
    }

    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        session_id: sessionId,
        user_id: userId || user.id,
        role,
        content,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error saving message:', error)
    return null
  }
}

/**
 * Load chat history for a session
 * @param {string} sessionId - Session ID
 * @param {string} userId - User ID (optional)
 * @returns {Promise<Array>} Array of messages
 */
export async function loadChatHistory(sessionId, userId = null) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user && !userId) {
      return []
    }

    const query = supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (userId || user) {
      query.eq('user_id', userId || user.id)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error loading chat history:', error)
    return []
  }
}

/**
 * Get all chat sessions for the current user
 * @param {string} userId - User ID (optional)
 * @returns {Promise<Array>} Array of session summaries
 */
export async function getChatSessions(userId = null) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user && !userId) {
      return []
    }

    const { data, error } = await supabase
      .from('chat_messages')
      .select('session_id, created_at, content')
      .eq('user_id', userId || user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Group by session_id and get the latest message for each
    const sessionsMap = new Map()
    data.forEach(msg => {
      if (!sessionsMap.has(msg.session_id)) {
        sessionsMap.set(msg.session_id, {
          sessionId: msg.session_id,
          lastMessage: msg.content,
          lastActivity: msg.created_at
        })
      }
    })

    return Array.from(sessionsMap.values())
  } catch (error) {
    console.error('Error loading chat sessions:', error)
    return []
  }
}

/**
 * Delete a chat session
 * @param {string} sessionId - Session ID to delete
 * @param {string} userId - User ID (optional)
 */
export async function deleteChatSession(sessionId, userId = null) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user && !userId) {
      throw new Error('No user authenticated')
    }

    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('session_id', sessionId)
      .eq('user_id', userId || user.id)

    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting chat session:', error)
    throw error
  }
}


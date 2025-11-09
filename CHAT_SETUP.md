# Chatbot Setup Guide

This guide explains the updated chatbot implementation based on the [Supabase AI Chatbot](https://github.com/supabase-community/vercel-ai-chatbot) reference.

## Features Added

✅ **Streaming Responses** - Real-time streaming of AI responses for better UX
✅ **Chat History Persistence** - Messages are saved to Supabase and persist across sessions
✅ **Session Management** - Each conversation has a unique session ID
✅ **Loading States** - Visual feedback during message sending
✅ **Error Handling** - Better error messages and recovery
✅ **Improved UI/UX** - Better message bubbles, avatars, and layout
✅ **New Chat Button** - Start fresh conversations easily

## Setup Instructions

### 1. Create Supabase Table

Run the SQL migration in your Supabase SQL Editor:

```sql
-- See supabase_chat_migration.sql for the complete migration
```

Or run the SQL file directly in Supabase Dashboard:
1. Go to your Supabase project
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase_chat_migration.sql`
4. Run the query

This creates:
- `chat_messages` table for storing chat history
- Row Level Security (RLS) policies
- Indexes for performance
- Automatic timestamp updates

### 2. Environment Variables

Make sure you have these environment variables set:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_CHAT_API_URL=your_chat_api_url  # Optional - for backend integration
```

### 3. Backend API (Optional)

If you have a backend API, it should support:

**Endpoint:** `POST /chat`

**Request Body:**
```json
{
  "messages": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi there!" }
  ],
  "sessionId": "optional-session-id"
}
```

**Response Options:**

1. **Streaming Response** (Recommended):
   - Content-Type: `text/event-stream` or `text/stream`
   - Format: Server-Sent Events (SSE)
   ```text
   data: {"content": "Hello", "sessionId": "abc123"}
   data: {"content": " there"}
   ```

2. **JSON Response**:
   ```json
   {
     "reply": "Hello there!",
     "sessionId": "abc123"
   }
   ```

## How It Works

### Message Flow

1. User sends a message
2. Message is saved to Supabase (if user is authenticated)
3. Request is sent to chat API with streaming support
4. Response streams in real-time and updates the UI
5. Final message is saved to Supabase

### Session Management

- Each conversation has a unique `sessionId`
- Session ID is stored in localStorage
- Chat history is loaded when the component mounts
- "New Chat" button creates a fresh session

### Chat History

- Messages are automatically saved to Supabase
- History is loaded when you return to a session
- Only authenticated users can save/load history
- Messages are scoped to the user (RLS policies)

## File Structure

```
src/
├── api/
│   ├── chat.js              # Chat API with streaming support
│   └── chatHistory.js       # Supabase chat history functions
└── pages/
    └── Chat.jsx             # Updated chat component
```

## API Functions

### `sendMessageApi(messages, sessionId, onChunk)`
- Sends messages to the chat API
- Supports streaming responses
- Returns session ID and full response

### `saveMessage(sessionId, role, content, userId)`
- Saves a message to Supabase
- Automatically uses current user if userId not provided

### `loadChatHistory(sessionId, userId)`
- Loads all messages for a session
- Returns formatted message array

### `getChatSessions(userId)`
- Gets all chat sessions for a user
- Returns session summaries

### `deleteChatSession(sessionId, userId)`
- Deletes a chat session and all its messages

## Testing

1. **Without Backend**: The chatbot will use mock responses if `VITE_CHAT_API_URL` is not set
2. **With Backend**: Set `VITE_CHAT_API_URL` to your API endpoint
3. **With Supabase**: Run the migration SQL to enable chat history

## Troubleshooting

### Messages not saving?
- Check that Supabase table exists
- Verify RLS policies are set correctly
- Ensure user is authenticated

### Streaming not working?
- Check backend supports streaming (SSE format)
- Verify Content-Type header is set correctly
- Check browser console for errors

### Session not persisting?
- Check localStorage is enabled
- Verify sessionId is being saved
- Check Supabase connection

## Next Steps

- Add message editing/deletion
- Add conversation search
- Add export chat history
- Add typing indicators
- Add message reactions


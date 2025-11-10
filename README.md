# NeuroWell Chat Backend

Simple Node.js/Express backend for the NeuroWell chatbot.

**Main entry point:** `index.js`

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env and add your OPENAI_API_KEY
   ```

3. **Get OpenAI API Key:**
   - Go to https://platform.openai.com/api-keys
   - Create a new API key
   - Copy it to your `.env` file

4. **Start the server:**
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

5. **Update frontend `.env.local`:**
   ```env
   VITE_CHAT_API_URL=http://localhost:8000
   ```

## Endpoints

- `GET /health` - Health check
- `POST /chat` - Streaming chat endpoint (recommended)
- `POST /chat/json` - Non-streaming JSON endpoint (for testing)

## Request Format

```json
POST /chat
Content-Type: application/json

{
  "messages": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi there!" }
  ],
  "sessionId": "optional-session-id"
}
```

## Response Format

**Streaming (SSE):**
```
data: {"content": "Hello", "sessionId": "abc123"}
data: {"content": " there"}
```

**JSON:**
```json
{
  "reply": "Hello there!",
  "sessionId": "abc123"
}
```

## Testing

Test with curl:

```bash
# Streaming
curl -N -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Hello"}]}'

# JSON
curl -X POST http://localhost:8000/chat/json \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Hello"}]}'
```

## Deployment

### Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Set environment variables in Vercel dashboard

### Deploy to Railway

1. Connect your GitHub repo
2. Set environment variables
3. Deploy automatically

### Deploy to Render

1. Create new Web Service
2. Connect your repo
3. Set environment variables
4. Deploy

## Alternative: Use Supabase Edge Functions

See `CHAT_BACKEND_OPTIONS.md` for Supabase Edge Function example.

## Troubleshooting

- **CORS errors**: Make sure CORS is enabled (already included)
- **API key errors**: Check your `.env` file has the correct key
- **Streaming not working**: Check browser console for errors
- **Connection refused**: Make sure the server is running on the correct port


# Chatbot Backend Options

This guide provides options for setting up a chatbot backend for your NeuroWell app.

## URL Format

The `VITE_CHAT_API_URL` should point to your backend API. The frontend will automatically append `/chat` if not already present.

**Correct formats:**
- `VITE_CHAT_API_URL=http://localhost:8000/api` → Calls `http://localhost:8000/api/chat`
- `VITE_CHAT_API_URL=http://localhost:8000/api/chat` → Calls `http://localhost:8000/api/chat`
- `VITE_CHAT_API_URL=https://your-api.com` → Calls `https://your-api.com/chat`

## Option 1: Use OpenAI Directly (Simple)

You can create a simple backend that proxies to OpenAI. Here's a quick Node.js/Express example:

### Backend Example (Node.js + Express)

```javascript
// server.js
const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post('/chat', async (req, res) => {
  try {
    const { messages, sessionId } = req.body;
    
    // Set up streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ content, sessionId })}\n\n`);
      }
    }
    
    res.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(8000, () => {
  console.log('Chat API running on http://localhost:8000');
});
```

**Setup:**
```bash
npm init -y
npm install express cors openai
node server.js
```

**Environment:**
```env
VITE_CHAT_API_URL=http://localhost:8000
OPENAI_API_KEY=your_openai_api_key
```

## Option 2: Use Vercel AI SDK (Recommended)

Deploy a serverless function using Vercel AI SDK:

### Vercel API Route (`api/chat/route.js`)

```javascript
import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req) {
  const { messages, sessionId } = await req.json();
  
  const result = await streamText({
    model: openai('gpt-3.5-turbo'),
    messages,
  });

  return result.toDataStreamResponse();
}
```

**Deploy to Vercel:**
```bash
npm install ai @ai-sdk/openai
vercel deploy
```

**Environment:**
```env
VITE_CHAT_API_URL=https://your-vercel-app.vercel.app/api
```

## Option 3: Use Supabase Edge Functions

Create a Supabase Edge Function for your chatbot:

### Supabase Edge Function (`supabase/functions/chat/index.ts`)

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')

serve(async (req) => {
  const { messages, sessionId } = await req.json()
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages,
      stream: true,
    }),
  })

  return new Response(response.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
})
```

**Deploy:**
```bash
supabase functions deploy chat
```

**Environment:**
```env
VITE_CHAT_API_URL=https://your-project.supabase.co/functions/v1
```

## Option 4: Use Anthropic Claude

Similar to OpenAI, but using Anthropic's API:

```javascript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

app.post('/chat', async (req, res) => {
  const { messages } = req.body;
  
  res.setHeader('Content-Type', 'text/event-stream');
  
  const stream = await anthropic.messages.stream({
    model: 'claude-3-sonnet-20240229',
    max_tokens: 1024,
    messages: messages,
  });

  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta') {
      res.write(`data: ${JSON.stringify({ content: chunk.delta.text })}\n\n`);
    }
  }
  
  res.end();
});
```

## Option 5: Use Hugging Face

```javascript
app.post('/chat', async (req, res) => {
  const { messages } = req.body;
  const userMessage = messages[messages.length - 1].content;
  
  const response = await fetch(
    'https://api-inference.huggingface.co/models/microsoft/DialoGPT-large',
    {
      headers: {
        'Authorization': `Bearer ${process.env.HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      method: 'POST',
      body: JSON.stringify({ inputs: userMessage }),
    }
  );
  
  const data = await response.json();
  res.json({ reply: data.generated_text, sessionId: req.body.sessionId });
});
```

## Option 6: Mock/Development Mode

If you don't have a backend yet, the chatbot will work in mock mode:

```env
# Don't set VITE_CHAT_API_URL, or leave it empty
# The chatbot will use mock responses
```

## Quick Start Recommendations

1. **For Development**: Use Option 1 (Node.js + Express) locally
2. **For Production**: Use Option 2 (Vercel) or Option 3 (Supabase Edge Functions)
3. **For Testing**: Use Option 6 (Mock mode)

## API Requirements

Your backend must accept:

**Request:**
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

**Response (Streaming - Recommended):**
```
Content-Type: text/event-stream

data: {"content": "Hello", "sessionId": "abc123"}
data: {"content": " there"}
```

**Response (JSON - Alternative):**
```json
{
  "reply": "Hello there!",
  "sessionId": "abc123"
}
```

## Environment Variables

Create `.env.local` in your project root:

```env
# Frontend (.env.local)
VITE_CHAT_API_URL=http://localhost:8000
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key

# Backend (separate .env file)
OPENAI_API_KEY=your_openai_key
# or
ANTHROPIC_API_KEY=your_anthropic_key
```

## Testing Your Backend

Test your backend with curl:

```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Hello"}],
    "sessionId": "test-123"
  }'
```

For streaming:
```bash
curl -N -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Hello"}]}'
```

## Need Help?

- Check the browser console for errors
- Verify CORS is enabled on your backend
- Ensure your backend URL is accessible
- Test the endpoint directly with curl/Postman


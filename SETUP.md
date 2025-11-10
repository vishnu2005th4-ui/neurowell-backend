# Quick Setup Guide

## 1. Install Dependencies

```bash
cd backend-example
npm install
```

## 2. Create .env File

Create a `.env` file in the `backend-example` folder:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-3.5-turbo
PORT=8000
```

**Get your OpenAI API key:**
- Visit: https://platform.openai.com/api-keys
- Sign up or log in
- Create a new API key
- Copy it to your `.env` file

## 3. Start the Server

```bash
npm start
```

You should see:
```
🚀 NeuroWell Chat API Server
═══════════════════════════════════════
📍 Server running on http://localhost:8000
📝 Health check: http://localhost:8000/health
💬 Chat endpoint: http://localhost:8000/chat
📄 JSON endpoint: http://localhost:8000/chat/json
═══════════════════════════════════════
✅ OpenAI configured (Model: gpt-3.5-turbo)
```

## 4. Update Frontend .env.local

In your frontend project root, create or update `.env.local`:

```env
VITE_CHAT_API_URL=http://localhost:8000
```

## 5. Test It!

1. Start your frontend: `npm run dev`
2. Navigate to the Chat page
3. Send a message!

## Troubleshooting

- **Port already in use?** Change `PORT=8000` to another port in `.env`
- **API key error?** Check your `.env` file has the correct key
- **CORS errors?** The server already has CORS enabled
- **Connection refused?** Make sure the backend is running


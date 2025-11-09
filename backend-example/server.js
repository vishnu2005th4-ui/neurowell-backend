/**
 * Simple Chatbot Backend Example
 * 
 * This is a basic Node.js/Express backend that connects to OpenAI
 * You can use this as a starting point for your chatbot backend
 * 
 * Setup:
 * 1. npm init -y
 * 2. npm install express cors openai dotenv
 * 3. Create .env file with OPENAI_API_KEY=your_key
 * 4. node server.js
 * 
 * Then set in your frontend .env.local:
 * VITE_CHAT_API_URL=http://localhost:8000
 */

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Chat API is running' });
});

// Chat endpoint
app.post('/chat', async (req, res) => {
  try {
    const { messages, sessionId } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Check if OpenAI API key is set
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ 
        error: 'OpenAI API key not configured',
        message: 'Set OPENAI_API_KEY in your .env file'
      });
    }

    // Set up streaming response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Create OpenAI stream
    const stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 1000,
    });

    let fullResponse = '';

    // Stream the response
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullResponse += content;
        // Send each chunk as SSE
        res.write(`data: ${JSON.stringify({ content: fullResponse, sessionId })}\n\n`);
      }
    }

    // Send final message
    res.write(`data: ${JSON.stringify({ content: fullResponse, sessionId, done: true })}\n\n`);
    res.end();

  } catch (error) {
    console.error('Chat error:', error);
    
    // If streaming already started, send error as SSE
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    } else {
      res.status(500).json({ 
        error: error.message || 'Internal server error',
        details: error.response?.data || null
      });
    }
  }
});

// Non-streaming fallback endpoint (for testing)
app.post('/chat/json', async (req, res) => {
  try {
    const { messages, sessionId } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const reply = completion.choices[0]?.message?.content || 'No response';

    res.json({
      reply,
      sessionId: sessionId || crypto.randomUUID(),
      fullResponse: reply
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: error.response?.data || null
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Chat API server running on http://localhost:${PORT}`);
  console.log(`📝 Health check: http://localhost:${PORT}/health`);
  console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
  
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  WARNING: OPENAI_API_KEY not set in .env file');
    console.warn('   The chat endpoint will not work without an API key');
  }
});


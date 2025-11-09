/**
 * NeuroWell Chatbot Backend
 * 
 * Main entry point for the chatbot API server
 * 
 * Setup:
 * 1. npm install
 * 2. Create .env file with OPENAI_API_KEY=your_key
 * 3. npm start
 * 
 * Frontend .env.local:
 * VITE_CHAT_API_URL=http://localhost:8000
 */

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Initialize OpenAI
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
} else {
  console.warn('⚠️  WARNING: OPENAI_API_KEY not set in .env file');
  console.warn('   The chat endpoint will not work without an API key');
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Chat API is running',
    timestamp: new Date().toISOString(),
    openaiConfigured: !!process.env.OPENAI_API_KEY
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'NeuroWell Chat API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      chat: '/chat',
      chatJson: '/chat/json'
    },
    status: 'running'
  });
});

// Main chat endpoint with streaming support
app.post('/chat', async (req, res) => {
  try {
    const { messages, sessionId } = req.body;

    // Validate request
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ 
        error: 'Messages array is required',
        received: typeof messages
      });
    }

    if (messages.length === 0) {
      return res.status(400).json({ 
        error: 'Messages array cannot be empty' 
      });
    }

    // Check if OpenAI is configured
    if (!openai) {
      return res.status(500).json({ 
        error: 'OpenAI API key not configured',
        message: 'Set OPENAI_API_KEY in your .env file'
      });
    }

    // Set up streaming response headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for nginx

    // Create OpenAI stream
    const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    const stream = await openai.chat.completions.create({
      model: model,
      messages: messages,
      stream: true,
      temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
      max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1000'),
    });

    let fullResponse = '';
    const currentSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Stream the response
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullResponse += content;
        // Send each chunk as Server-Sent Event (SSE)
        const data = JSON.stringify({ 
          content: fullResponse, 
          sessionId: currentSessionId 
        });
        res.write(`data: ${data}\n\n`);
      }
    }

    // Send final message with done flag
    const finalData = JSON.stringify({ 
      content: fullResponse, 
      sessionId: currentSessionId, 
      done: true 
    });
    res.write(`data: ${finalData}\n\n`);
    res.end();

  } catch (error) {
    console.error('Chat error:', error);
    
    // If streaming already started, send error as SSE
    if (res.headersSent) {
      const errorData = JSON.stringify({ 
        error: error.message || 'Internal server error',
        details: error.response?.data || null
      });
      res.write(`data: ${errorData}\n\n`);
      res.end();
    } else {
      res.status(500).json({ 
        error: error.message || 'Internal server error',
        details: error.response?.data || null,
        type: error.constructor.name
      });
    }
  }
});

// Non-streaming JSON endpoint (for testing and compatibility)
app.post('/chat/json', async (req, res) => {
  try {
    const { messages, sessionId } = req.body;

    // Validate request
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ 
        error: 'Messages array is required' 
      });
    }

    if (messages.length === 0) {
      return res.status(400).json({ 
        error: 'Messages array cannot be empty' 
      });
    }

    if (!openai) {
      return res.status(500).json({ 
        error: 'OpenAI API key not configured',
        message: 'Set OPENAI_API_KEY in your .env file'
      });
    }

    // Create non-streaming completion
    const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    const completion = await openai.chat.completions.create({
      model: model,
      messages: messages,
      temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
      max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1000'),
    });

    const reply = completion.choices[0]?.message?.content || 'No response';
    const currentSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    res.json({
      reply,
      content: reply,
      fullResponse: reply,
      sessionId: currentSessionId
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: error.response?.data || null,
      type: error.constructor.name
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
    method: req.method
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 NeuroWell Chat API Server');
  console.log('═══════════════════════════════════════');
  console.log(`📍 Server running on http://localhost:${PORT}`);
  console.log(`📝 Health check: http://localhost:${PORT}/health`);
  console.log(`💬 Chat endpoint: http://localhost:${PORT}/chat`);
  console.log(`📄 JSON endpoint: http://localhost:${PORT}/chat/json`);
  console.log('═══════════════════════════════════════');
  
  if (!process.env.OPENAI_API_KEY) {
    console.warn('\n⚠️  WARNING: OPENAI_API_KEY not set in .env file');
    console.warn('   The chat endpoints will not work without an API key');
    console.warn('   Get your API key from: https://platform.openai.com/api-keys\n');
  } else {
    console.log(`✅ OpenAI configured (Model: ${process.env.OPENAI_MODEL || 'gpt-3.5-turbo'})\n`);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  process.exit(0);
});


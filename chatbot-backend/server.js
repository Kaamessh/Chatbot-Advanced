// Simple, secure Express backend for OpenRouter Chat
// - Loads API key from .env via dotenv
// - Provides POST /chat endpoint (no key exposed to frontend)
// - Uses OpenAI-compatible SDK with OpenRouter base URL
// - Handles CORS and errors gracefully

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');

// Load environment variables from .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Basic security & JSON parsing
app.use(cors()); // Allow cross-origin requests (customize origin in production)
app.use(express.json({ limit: '1mb' }));

// Validate presence of API key on startup
if (!process.env.OPENROUTER_API_KEY) {
  console.error('Missing OPENROUTER_API_KEY in .env');
}

// Initialize OpenAI SDK with OpenRouter base URL
const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
});

// POST /chat — accepts { message } and returns { reply }
app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Invalid request: "message" must be a non-empty string.' });
    }

    // Compose chat messages: system + user
    const messages = [
      {
        role: 'system',
        content:
          'You are a helpful, concise assistant. Follow Microsoft content policies. Avoid harmful, hateful, racist, sexist, lewd, or violent content.',
      },
      { role: 'user', content: message.trim() },
    ];

    // Call OpenRouter via OpenAI-compatible chat completions API
    let completion;
    try {
      completion = await client.chat.completions.create({
        model: 'mistralai/mistral-7b-instruct:free',
        messages,
        temperature: 0.7,
      });
    } catch (apiErr) {
      const msg = apiErr?.message || '';
      const status = apiErr?.status || apiErr?.statusCode;
      // Fallback if the requested model slug isn't available
      if (status === 404 || /No endpoints found/i.test(msg)) {
        console.warn('Model mistralai/mistral-7b-instruct:free unavailable; falling back to mistralai/mistral-7b-instruct');
        completion = await client.chat.completions.create({
          model: 'mistralai/mistral-7b-instruct',
          messages,
          temperature: 0.7,
        });
      } else {
        throw apiErr;
      }
    }

    const reply = completion?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return res.status(502).json({ error: 'No response from model.' });
    }

    return res.json({ reply });
  } catch (err) {
    console.error('Error in /chat:', err?.message || err);

    // Avoid leaking details to clients
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Chatbot backend running on http://localhost:${PORT}`);
});

// Optional AI layer. Works with any OpenAI-compatible API (OpenAI, Gemini's
// OpenAI endpoint, Groq, OpenRouter, etc.). If no key is set, every caller
// falls back to the built-in rule-based logic, so the app always starts.

const API_KEY = process.env.LLM_API_KEY || '';
const BASE_URL = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const MODEL = process.env.LLM_MODEL || 'gpt-4o-mini';
const TIMEOUT_MS = 20000;

function isConfigured() {
  return API_KEY.trim().length > 0 && !API_KEY.startsWith('your-');
}

async function chat(messages, { json = false } = {}) {
  if (!isConfigured()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const body = { model: MODEL, messages, temperature: 0.2 };
    if (json) body.response_format = { type: 'json_object' };
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!res.ok) {
      console.warn('[llm] request failed with status', res.status);
      return null;
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.warn('[llm] error:', err.message);
    return null; // caller falls back to rules
  } finally {
    clearTimeout(timer);
  }
}

// Read text from a photo (data URL) using a vision-capable model.
async function readImage(dataUrl) {
  return chat([
    { role: 'system', content: 'Extract all readable text from this document photo. If it is unreadable or blurry, reply exactly: UNREADABLE' },
    { role: 'user', content: [{ type: 'image_url', image_url: { url: dataUrl } }] }
  ]);
}

module.exports = { isConfigured, chat, readImage, MODEL };

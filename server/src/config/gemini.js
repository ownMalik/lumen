import './env.js';
import { GoogleGenAI } from '@google/genai';

const MODEL = process.env.GEMINI_MODEL || 'gemini-helium';
const apiKey = process.env.GEMINI_API_KEY?.trim();

export const aiEnabled = Boolean(apiKey && apiKey !== 'your_google_ai_studio_api_key_here');
export const aiModel = MODEL;

const client = aiEnabled ? new GoogleGenAI({ apiKey }) : null;

export class AiUnavailableError extends Error {
  constructor(message = 'Gemini is not configured yet. Add GEMINI_API_KEY from Google AI Studio to .env.') {
    super(message);
    this.status = 503;
    this.code = 'AI_NOT_CONFIGURED';
  }
}

export class AiProviderError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
    this.code = 'AI_PROVIDER_ERROR';
  }
}

function ensureClient() {
  if (!client) throw new AiUnavailableError();
  return client;
}

function translateError(err) {
  const text = String(err?.message || err);
  if (/API_KEY_INVALID|API key not valid|401|unauthenticated/i.test(text)) {
    return new AiProviderError('Google AI Studio rejected the API key. Check GEMINI_API_KEY in .env.', 502);
  }
  if (/429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(text)) {
    return new AiProviderError('Gemini rate limit reached. Wait a moment or switch GEMINI_MODEL to gemini-3.5-flash-lite.', 429);
  }
  if (/404|NOT_FOUND|model/i.test(text)) {
    return new AiProviderError(`Model "${MODEL}" is unavailable. Try GEMINI_MODEL=gemini-helium or gemini-3.5-flash-lite.`, 502);
  }
  return new AiProviderError(`Gemini request failed: ${text.slice(0, 260)}`, 502);
}

/**
 * Generate a response conforming to a JSON schema using the Gemini Interactions API.
 */
export async function generateJSON({ systemInstruction, input, schema, maxOutputTokens = 3000, thinkingLevel = 'low' }) {
  const ai = ensureClient();
  try {
    const interaction = await ai.interactions.create({
      model: MODEL,
      system_instruction: systemInstruction,
      input,
      generation_config: { thinking_level: thinkingLevel, max_output_tokens: maxOutputTokens },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const raw = interaction?.output_text;
    if (!raw) throw new Error('Empty response from Gemini');
    return JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, ''));
  } catch (err) {
    if (err instanceof AiUnavailableError || err instanceof AiProviderError) throw err;
    throw translateError(err);
  }
}

/**
 * Stream plain-text deltas from Gemini for the AI co-pilot chat.
 * Yields string chunks; caller writes them to an SSE response.
 */
export async function* streamText({ systemInstruction, input, maxOutputTokens = 1200, thinkingLevel = 'low' }) {
  const ai = ensureClient();
  try {
    const stream = await ai.interactions.create({
      model: MODEL,
      system_instruction: systemInstruction,
      input,
      generation_config: { thinking_level: thinkingLevel, max_output_tokens: maxOutputTokens },
      stream: true,
    });

    for await (const event of stream) {
      if (event?.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        yield event.delta.text;
      }
    }
  } catch (err) {
    if (err instanceof AiUnavailableError || err instanceof AiProviderError) throw err;
    throw translateError(err);
  }
}

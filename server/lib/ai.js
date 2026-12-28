/**
 * AI provider layer.
 *
 * Supported, in priority order:
 *   1. Google AI Studio (Gemini API) — env GOOGLE_AI_STUDIO_API_KEY or GEMINI_API_KEY
 *   2. Any local OpenAI-compatible server (Ollama / llama.cpp / LM Studio) — env LOCAL_AI_BASE_URL
 *   3. Built-in local strategy engine — always available, no key required, honestly labeled
 *
 * FORCE_LOCAL_ENGINE=1 disables all remote calls for users who want everything on-device.
 */

export function getEngineConfig() {
  const forcedLocal = String(process.env.FORCE_LOCAL_ENGINE || '') === '1';
  const geminiKey = process.env.GOOGLE_AI_STUDIO_API_KEY || process.env.GEMINI_API_KEY || '';

  if (!forcedLocal && geminiKey) {
    return {
      mode: 'google-ai-studio',
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      apiKey: geminiKey
    };
  }

  let baseUrl = (process.env.LOCAL_AI_BASE_URL || '').trim();
  if (!baseUrl && process.env.OLLAMA_BASE_URL) {
    baseUrl = `${process.env.OLLAMA_BASE_URL.replace(/\/+$/, '')}/v1`;
  }

  if (!forcedLocal && baseUrl) {
    return {
      mode: 'local-openai-compatible',
      model: process.env.LOCAL_AI_MODEL || 'llava',
      baseUrl: baseUrl.replace(/\/+$/, ''),
      apiKey: process.env.LOCAL_AI_API_KEY || ''
    };
  }

  return { mode: 'local-heuristic', model: null };
}

export function describeEngine(config = getEngineConfig()) {
  if (config.mode === 'google-ai-studio') {
    return {
      mode: config.mode,
      aiEnabled: true,
      model: config.model,
      label: `Google AI Studio · ${config.model}`,
      detail: 'Product analysis and keyword ideation are sent to the Google AI Studio model you configured. The prompt architecture, identity lock and JSON structure are always built locally.'
    };
  }
  if (config.mode === 'local-openai-compatible') {
    return {
      mode: config.mode,
      aiEnabled: true,
      model: config.model,
      label: `Local AI endpoint · ${config.model}`,
      detail: `Vision/chat requests go to your local endpoint (${config.baseUrl}). The prompt architecture, identity lock and JSON structure are always built locally.`
    };
  }
  return {
    mode: 'local-heuristic',
    aiEnabled: false,
    model: null,
    label: 'Built-in local strategy engine · no AI model connected',
    detail: 'No vision model is configured, so product details are not read by an AI. Analysis uses your uploaded image pixels (dominant colours, size, orientation), your own notes, and the built-in category playbooks. You can edit every field before generating prompts. Add GOOGLE_AI_STUDIO_API_KEY (or GOOGLE_AI_STUDIO_API_KEY / LOCAL_AI_BASE_URL) for AI vision analysis.'
  };
}

export class ProviderError extends Error {
  constructor(message, { status = 502, code = 'provider_error' } = {}) {
    super(message);
    this.name = 'ProviderError';
    this.status = status;
    this.code = code;
  }
}

function dataUrlToInlinePart(image) {
  const match = /^data:([^;]+);base64,(.+)$/.exec(image.dataUrl || '');
  if (!match) return null;
  return { inline_data: { mime_type: match[1], data: match[2] } };
}

async function fetchWithTimeout(url, options, timeoutMs = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new ProviderError(`The AI provider did not respond within ${Math.round(timeoutMs / 1000)}s.`, { status: 504, code: 'provider_timeout' });
    }
    throw new ProviderError(`Could not reach the AI provider: ${err?.message || 'network error'}`, { status: 502, code: 'provider_unreachable' });
  } finally {
    clearTimeout(timer);
  }
}

function parseJsonLoose(text) {
  if (!text) throw new ProviderError('The AI provider returned an empty response.');
  let cleaned = String(text).trim();
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
  if (fence) cleaned = fence[1].trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const startArr = cleaned.indexOf('[');
    const startIdx = start === -1 ? startArr : startArr === -1 ? start : Math.min(start, startArr);
    const end = Math.max(cleaned.lastIndexOf('}'), cleaned.lastIndexOf(']'));
    if (startIdx !== -1 && end > startIdx) {
      try {
        return JSON.parse(cleaned.slice(startIdx, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw new ProviderError('The AI provider returned a response that was not valid JSON.');
  }
}

/**
 * Send a chat request that may include images.
 * @returns {Promise<any>} parsed JSON value
 */
export async function callProviderJson({ config, systemPrompt, userText, images = [], timeoutMs = 60000 }) {
  if (config.mode === 'google-ai-studio') {
    const parts = [{ text: userText }];
    for (const image of images) {
      const part = dataUrlToInlinePart(image);
      if (part) parts.push(part);
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`;
    const response = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-goog-api-key': config.apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts }],
          generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
        })
      },
      timeoutMs
    );

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      const hint = response.status === 400 && /API key/i.test(body) ? ' — the configured API key was rejected.' : '';
      throw new ProviderError(
        `Google AI Studio responded with HTTP ${response.status}${hint}${body ? `: ${body.slice(0, 300)}` : ''}`,
        { status: response.status === 429 ? 429 : 502, code: 'provider_http_error' }
      );
    }

    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) {
      const blockReason = payload?.promptFeedback?.blockReason;
      throw new ProviderError(blockReason ? `The model refused the request (${blockReason}).` : 'The AI provider returned no text.');
    }
    return parseJsonLoose(text);
  }

  if (config.mode === 'local-openai-compatible') {
    const content = [{ type: 'text', text: userText }];
    for (const image of images) {
      if (image?.dataUrl) content.push({ type: 'image_url', image_url: { url: image.dataUrl } });
    }
    const headers = { 'content-type': 'application/json' };
    if (config.apiKey) headers.authorization = `Bearer ${config.apiKey}`;

    const response = await fetchWithTimeout(
      `${config.baseUrl}/chat/completions`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: config.model,
          temperature: 0.7,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content }
          ],
          response_format: { type: 'json_object' }
        })
      },
      timeoutMs
    );

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new ProviderError(`Local AI endpoint responded with HTTP ${response.status}${body ? `: ${body.slice(0, 300)}` : ''}`, {
        status: 502,
        code: 'provider_http_error'
      });
    }

    const payload = await response.json();
    const text = payload?.choices?.[0]?.message?.content;
    const contentText = Array.isArray(text) ? text.map((p) => p.text || '').join('') : text;
    return parseJsonLoose(contentText);
  }

  throw new ProviderError('No AI provider is configured.', { status: 400, code: 'no_provider' });
}

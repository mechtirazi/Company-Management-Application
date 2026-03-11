// Replace previous axios/OpenAI code with OpenRouter fetch implementation

// Use global fetch when available, otherwise dynamically import node-fetch
const fetch = globalThis.fetch || ((...args) => import('node-fetch').then(m => (m.default || m)(...args)));

const sleep = ms => new Promise(r => setTimeout(r, ms));

const DEBUG = process.env.NODE_ENV !== 'production';

exports.handleMessage = async (req, res) => {
  if (DEBUG) console.info('ChatController: received request', { path: req.path, method: req.method });

  const { message } = req.body;
  if (!message) {
    if (DEBUG) console.warn('ChatController: missing message in request body');
    return res.status(400).json({ error: "Message required", stage: "validate_message" });
  }

  if (DEBUG) console.debug('ChatController: message validated');

  // Feature toggle: control whether to call the external OpenRouter API.
  // Set USE_OPENROUTER=true to enable. If disabled or the API key is missing,
  // the controller will return a free local/mock reply so the API is usable
  // without a paid key (useful for local/dev or demo environments).
  const useOpenRouter = String(process.env.USE_OPENROUTER || 'false').toLowerCase() === 'true';
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!useOpenRouter || !apiKey) {
    if (DEBUG) console.warn('ChatController: OpenRouter disabled or API key missing — using local mock reply');

    // Simple deterministic mock reply. Keep it small and safe — do not attempt
    // to emulate advanced model behavior. If desired, swap this for a more
    // advanced local model or rule-based responder.
    const mockReply = (() => {
      // If the user asks to 'help' or 'demo', return a helpful message.
      const lowered = message.trim().toLowerCase();
      if (!lowered) return "I didn't receive a message — please type something!";
      if (lowered.includes('help') || lowered.includes('demo')) {
        return "This is a local demo reply. To enable real AI responses set USE_OPENROUTER=true and provide OPENROUTER_API_KEY in your environment.";
      }
      // Echo with a small transformation so it feels like a reply.
      if (lowered.length < 60) return `You said: "${message.trim()}" — (local mock reply)`;
      return `Thanks for the message. Here's a short summary: ${message.trim().slice(0, 120)}...`;
    })();

    return res.json({ reply: mockReply, meta: { mock: true } });
  }

  if (DEBUG) console.debug('ChatController: API key present (value hidden) and OpenRouter enabled');

  // Configurable retries/backoff via env
  const maxRetries = Number(process.env.OPENROUTER_MAX_RETRIES || 3);
  const baseDelayMs = Number(process.env.OPENROUTER_BASE_DELAY_MS || 1000);

  const payload = {
    model: "deepseek/deepseek-chat-v3.1:free",
    messages: [{ role: "user", content: message }]
  };

  if (DEBUG) console.debug('ChatController: payload prepared', { model: payload.model });

  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    if (DEBUG) console.info(`ChatController: attempt ${attempt}/${maxRetries} to call OpenRouter`);
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const status = response.status;
      const data = await response.json().catch(() => null);
      // diagnostic: check Retry-After header and provider metadata/raw message
      const retryAfterHeader = response.headers && typeof response.headers.get === 'function'
        ? response.headers.get('retry-after')
        : null;
      const providerRaw = data?.error?.metadata?.raw || data?.error?.message || null;

      if (DEBUG) console.debug('ChatController: response headers', { retryAfterHeader });
      if (DEBUG && providerRaw) console.debug('ChatController: provider raw message', providerRaw);

      if (DEBUG) console.debug('ChatController: got response from OpenRouter', { status, hasData: !!data });

      // Retryable on 429 or 5xx
      if (status === 429 || (status >= 500 && status < 600)) {
        lastError = { status, data };
        if (attempt < maxRetries) {
          // prefer Retry-After header when present (seconds)
          const raSeconds = retryAfterHeader ? parseInt(retryAfterHeader, 10) : NaN;
          const wait = !Number.isNaN(raSeconds) ? raSeconds * 1000 : Math.min(baseDelayMs * 2 ** (attempt - 1), 30000);
          console.warn(`OpenRouter rate/server error (status ${status}), retrying in ${wait}ms (attempt ${attempt}/${maxRetries})`);
          await sleep(wait);
          continue;
        } else {
          if (DEBUG) console.error('ChatController: exhausted retries for rate/server error', lastError);
          return res.status(503).json({
            error: "OpenRouter rate-limited or server error",
            stage: "api_request",
            status,
            provider_message: providerRaw,
            retry_after: retryAfterHeader,
            details: data || { status }
          });
        }
      }

      if (!response.ok) {
        // non-retryable client error
        if (DEBUG) console.error('ChatController: non-retryable error from OpenRouter', { status, data });
        return res.status(500).json({
          error: "OpenRouter API error",
          stage: "api_request",
          status,
          provider_message: providerRaw,
          retry_after: retryAfterHeader,
          details: data
        });
      }

      // Try common locations for the assistant reply
      const aiReply =
        data?.choices?.[0]?.message?.content ||
        data?.choices?.[0]?.text ||
        data?.output?.[0]?.content ||
        data?.result?.content ||
        null;

      if (!aiReply) {
        // If no reply, surface debug info
        if (DEBUG) console.error('ChatController: no reply found in OpenRouter response', { data });
        return res.status(500).json({ error: "No reply from OpenRouter", stage: "parse_reply", details: data });
      }

      if (DEBUG) console.info('ChatController: successfully extracted reply');
      return res.json({ reply: aiReply });
    } catch (err) {
      // Network / unexpected error
      lastError = err;
      if (attempt < maxRetries) {
        const wait = Math.min(baseDelayMs * 2 ** (attempt - 1), 30000);
        console.warn(`OpenRouter fetch error, retrying in ${wait}ms (attempt ${attempt}/${maxRetries})`, err?.message || err);
        await sleep(wait);
        continue;
      } else {
        console.error("ChatController final error:", err);
        return res.status(500).json({ error: "Chat processing failed", stage: "fetch_error", details: err.message || err });
      }
    }
  }

  // fallback if loop exits unexpectedly
  if (DEBUG) console.error('ChatController: unexpected fallback exit', lastError);
  res.status(500).json({ error: "Chat processing failed", stage: "unknown", details: lastError || "unknown" });
};

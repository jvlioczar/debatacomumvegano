/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
// Full-stack server for Debata com um vegano!: serves the Vite dev app or built dist/,
// signals WebRTC sessions to the Gemini Live Duplex Interactions API with knowledge from
// pelosanimais, eticaparainiciantes, and questaodeetica, and runs Gemini 4 Hydrogen
// live semantic momentum tracking + post-round debate judging.

import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { GoogleGenAI, Type } from '@google/genai';

import { buildRelevantKnowledgeContext } from './src/data/veganKnowledge.js';
import { isApiKeyError } from './src/lib/apiKeyError.js';
import {
  buildLocalVerdict,
  buildOpeningReply,
  computeLocalMomentum,
  isUserDefendingVegan,
  retrieveForTurn,
} from './src/lib/localDebater.js';
import { isBrazilianLaugh } from './src/lib/megabrain.js';
import {
  LIVE_API_DEFAULT_HOST,
  LIVE_API_VERSION,
  LIVE_THINKING_LEVEL,
} from './src/lib/mixtapeLive.js';
import {
  ALLOWED_VOICES,
  buildClipAlignPrompt,
  buildClipAlignSystemInstruction,
  buildDebateSystemInstruction,
  buildHybridTurnPrompt,
  buildHybridTurnSystemInstruction,
  buildJudgePrompt,
  buildMomentumPrompt,
  createClipAlignResponseSchema,
  createJudgeResponseSchema,
  createMomentumResponseSchema,
  DEFAULT_VOICE,
  JUDGE_MODEL,
  JUDGE_SYSTEM_INSTRUCTION,
  LIVE_MODEL,
  MOMENTUM_SYSTEM_INSTRUCTION,
} from './src/lib/prompts.js';
import {
  buildEmptyTranscriptVerdict,
  clampString,
  normalizeVerdict,
  safeNumber,
  sanitizeNoEmDash,
} from './src/lib/verdict.js';

function isProductionRuntime() {
  if (process.env.VITE_DEV === 'true' && process.env.NODE_ENV === 'development') {
    return false;
  }
  return Boolean(
    process.env.K_SERVICE ||
      process.env.APP_URL ||
      process.env.NODE_ENV === 'production' ||
      process.argv.includes('--prod'),
  );
}

const PROD = isProductionRuntime();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const DIST = resolve(fileURLToPath(new URL('.', import.meta.url)), 'dist');

const MAX_JUDGE_BODY_BYTES = 128 * 1024;
const MAX_ALIGN_BODY_BYTES = 2 * 1024 * 1024;
const MAX_SDP_BYTES = 64 * 1024;
const UPSTREAM_TIMEOUT_MS = 30_000;
const INTERACTION_ID_RE = /^[a-zA-Z0-9._-]{1,256}$/;
const SHOWCASE_RUN_APP_HOST_RE = /^[a-z0-9-]+-853813963450\.[a-z0-9-]+\.run\.app$/;
const APPROVED_AI_STUDIO_HOST_RE = /^(?:[a-z0-9-]+\.)*ai\.studio$/;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

const JUDGE_RESPONSE_SCHEMA = createJudgeResponseSchema(Type);
const MOMENTUM_RESPONSE_SCHEMA = createMomentumResponseSchema(Type);
const CLIP_ALIGN_RESPONSE_SCHEMA = createClipAlignResponseSchema(Type);

/** Returns the server-side Gemini API key, or empty string if unset. */
function cleanEnvKey(value) {
  const key = String(value || '').trim();
  return key && !key.startsWith('MY_') && key !== 'PLACEHOLDER_API_KEY' ? key : '';
}

function serverKey() {
  return cleanEnvKey(
    process.env.GOOGLE_GENAI_API_KEY ||
      process.env.GEMINI_API_KEY ||
      process.env.API_KEY ||
      '',
  );
}

function groqKey() {
  return cleanEnvKey(process.env.GROQ_API_KEY);
}

function openRouterKey() {
  return cleanEnvKey(process.env.OPENROUTER_API_KEY);
}

function geminiTextModel() {
  const raw = String(process.env.GEMINI_TEXT_MODEL || '').trim();
  return raw || JUDGE_MODEL;
}

function configuredProviders() {
  const list = [];
  if (serverKey()) list.push('gemini');
  if (groqKey()) list.push('groq');
  if (openRouterKey()) list.push('openrouter');
  return list;
}

async function callOpenAiCompatible({ url, apiKey, model, systemInstruction, userPrompt, jsonMode = false, timeoutMs = 15_000 }) {
  const body = {
    model,
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: userPrompt },
    ],
    temperature: jsonMode ? 0.2 : 0.45,
    max_tokens: jsonMode ? 1200 : 260,
  };
  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }
  const resp = await fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    const err = new Error(errText.slice(0, 180) || `HTTP ${resp.status}`);
    err.status = resp.status;
    throw err;
  }
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  return typeof content === 'string' ? content.trim() : '';
}

async function callGeminiInteraction({ systemInstruction, userPrompt, jsonSchema = null, timeoutMs = 18_000 }) {
  const apiKey = serverKey();
  if (!apiKey) throw new Error('Missing Gemini key');
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  const params = {
    model: geminiTextModel(),
    input: userPrompt,
    system_instruction: systemInstruction,
    store: false,
    generation_config: {
      thinking_level: 'minimal',
    },
  };
  if (jsonSchema) {
    params.response_format = {
      type: 'text',
      mime_type: 'application/json',
      schema: jsonSchema,
    };
  }
  const interaction = await Promise.race([
    ai.interactions.create(params),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini timeout')), timeoutMs).unref?.(),
    ),
  ]);
  return typeof interaction?.output_text === 'string' ? interaction.output_text.trim() : '';
}

/**
 * Executa a cadeia de provedores gratuitos:
 * Gemini Flash-Lite (camada gratuita) -> Groq -> OpenRouter.
 * Retorna null se nenhum provedor estiver disponível ou se todos falharem/estiverem sem cota,
 * permitindo resposta automática pela base local do site em português.
 */
async function generateWithFreeChain({ systemInstruction, userPrompt, jsonMode = false, geminiJsonSchema = null, timeoutMs = 15_000 }) {
  const providers = configuredProviders();
  for (const provider of providers) {
    try {
      let text = '';
      if (provider === 'groq') {
        text = await callOpenAiCompatible({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          apiKey: groqKey(),
          model: String(process.env.GROQ_MODEL || 'llama-3.3-70b-versatile').trim(),
          systemInstruction,
          userPrompt,
          jsonMode,
          timeoutMs,
        });
      } else if (provider === 'openrouter') {
        text = await callOpenAiCompatible({
          url: 'https://openrouter.ai/api/v1/chat/completions',
          apiKey: openRouterKey(),
          model: String(process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free').trim(),
          systemInstruction,
          userPrompt,
          jsonMode,
          timeoutMs,
        });
      } else if (provider === 'gemini') {
        text = await callGeminiInteraction({
          systemInstruction,
          userPrompt,
          jsonSchema: jsonMode ? geminiJsonSchema : null,
          timeoutMs,
        });
      }
      if (text && text.length > 0) {
        return { text, provider };
      }
    } catch (err) {
      const msg = String(err?.message || '').split('\n')[0].slice(0, 120);
      console.warn(`Hybrid LLM provider "${provider}" unavailable, falling back:`, msg);
    }
  }
  return null;
}

class HttpError extends Error {
  /** @param {number} status @param {string} message @param {string} [code] @param {number} [retryAfterSec] */
  constructor(status, message, code, retryAfterSec) {
    super(message);
    this.status = status;
    this.code = code || '';
    this.retryAfterSec = retryAfterSec;
  }
}

// ---------------------------------------------------------------------------
// Client IP extraction, bounded rate limiting, and per-IP concurrency caps.
// ---------------------------------------------------------------------------

function isPrivateOrLoopbackIp(ip) {
  const clean = String(ip || '').trim().toLowerCase().replace(/^::ffff:/, '');
  if (!clean) return true;
  if (clean === '::1' || clean.startsWith('127.') || clean.startsWith('10.')) return true;
  if (clean.startsWith('192.168.') || clean.startsWith('169.254.')) return true;
  if (clean.startsWith('fc') || clean.startsWith('fd') || clean.startsWith('fe80:')) return true;
  const m172 = /^172\.(\d+)\./.exec(clean);
  if (m172) {
    const oct = Number(m172[1]);
    if (oct >= 16 && oct <= 31) return true;
  }
  return false;
}

function clientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '');
  if (xff) {
    const hops = xff
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);
    while (hops.length > 1 && isPrivateOrLoopbackIp(hops[hops.length - 1])) {
      hops.pop();
    }
    if (hops.length > 0) {
      return hops[hops.length - 1];
    }
  }
  return String(req.socket?.remoteAddress || 'unknown');
}

const MAX_RATE_KEYS = 4096;
const rateWindows = new Map();
const activeRequestsByIp = new Map();

function enforceLimit(key, max, windowMs = 60_000) {
  const now = Date.now();
  let bucket = rateWindows.get(key);
  if (bucket) {
    rateWindows.delete(key);
  }
  if (!bucket || now - bucket.start >= windowMs) {
    bucket = { start: now, count: 0 };
  }
  if (rateWindows.size >= MAX_RATE_KEYS) {
    const oldestKey = rateWindows.keys().next().value;
    if (oldestKey !== undefined) rateWindows.delete(oldestKey);
  }
  rateWindows.set(key, bucket);
  if (++bucket.count > max) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.start + windowMs - now) / 1000));
    throw new HttpError(429, 'Muitas requisições seguidas. Aguarde um instante e tente novamente.', 'RATE_LIMITED', retryAfterSec);
  }
}

function acquireConcurrency(ip, maxConcurrent = 4) {
  const current = activeRequestsByIp.get(ip) || 0;
  if (current >= maxConcurrent) {
    throw new HttpError(429, 'Muitas solicitações ao mesmo tempo. Tente novamente em instantes.', 'RATE_LIMITED', 5);
  }
  if (activeRequestsByIp.size >= MAX_RATE_KEYS && !activeRequestsByIp.has(ip)) {
    const oldestKey = activeRequestsByIp.keys().next().value;
    if (oldestKey !== undefined) activeRequestsByIp.delete(oldestKey);
  }
  activeRequestsByIp.set(ip, current + 1);
  return () => {
    const next = (activeRequestsByIp.get(ip) || 1) - 1;
    if (next <= 0) {
      activeRequestsByIp.delete(ip);
    } else {
      activeRequestsByIp.set(ip, next);
    }
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateWindows) {
    if (now - bucket.start > 120_000) rateWindows.delete(key);
  }
}, 30_000).unref();

function normalizeSafeStatus(status) {
  const code = Number(status) || 500;
  if (code === 403) return 401;
  if (code === 502 || code === 503 || code === 504) return 500;
  if (code >= 400 && code < 600) return code;
  return 500;
}

function stripMarkdownFences(rawText) {
  const trimmed = (typeof rawText === 'string' ? rawText : '').trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function isValidWavBase64(b64) {
  if (typeof b64 !== 'string' || b64.length < 60 || b64.length % 4 !== 0) return false;
  if (!BASE64_RE.test(b64)) return false;
  try {
    const header = Buffer.from(b64.slice(0, 16), 'base64');
    if (header.length < 12) return false;
    return header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WAVE';
  } catch {
    return false;
  }
}

function isAllowedOrigin(origin) {
  let originUrl;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }
  const appUrlRaw = String(process.env.APP_URL || '').trim();
  if (appUrlRaw) {
    try {
      const appUrl = new URL(appUrlRaw);
      if (originUrl.origin === appUrl.origin) return true;
    } catch {
      // Ignore malformed APP_URL.
    }
  }
  const host = originUrl.hostname.toLowerCase();
  if (originUrl.protocol === 'https:') {
    if (host === 'aistudio.google.com') return true;
    if (APPROVED_AI_STUDIO_HOST_RE.test(host)) return true;
    if (SHOWCASE_RUN_APP_HOST_RE.test(host)) return true;
  }
  if (!isProductionRuntime() && (host === 'localhost' || host === '127.0.0.1')) {
    return true;
  }
  return false;
}

function isSameOriginRequest(req) {
  const site = String(req.headers['sec-fetch-site'] || '').trim().toLowerCase();
  if (site && site !== 'same-origin' && site !== 'none') return false;
  const origin = String(req.headers.origin || '').trim();
  if (origin) {
    return isAllowedOrigin(origin);
  }
  return site === 'same-origin';
}

// ---------------------------------------------------------------------------
// Live semantic momentum + post-round Judge runners (Gemini 4 Hydrogen)
// ---------------------------------------------------------------------------

function normalizeMomentum(raw) {
  const userShare = Math.max(15, Math.min(85, Math.round(safeNumber(raw?.userShare, 50))));
  const leader =
    raw?.leader === 'USER' || raw?.leader === 'GEMINI' || raw?.leader === 'EVEN'
      ? raw.leader
      : userShare >= 54
        ? 'USER'
        : userShare <= 46
          ? 'GEMINI'
          : 'EVEN';
  const reason = sanitizeNoEmDash(clampString(raw?.reason || 'Disputa equilibrada nos argumentos.', 90));
  return { userShare, leader, reason };
}

function createGeminiJsonSchema(baseType) {
  // Converte schema compatível com JSON Schema minúsculo para ai.interactions.create
  const mapType = (val) => {
    if (val === Type.OBJECT) return 'object';
    if (val === Type.ARRAY) return 'array';
    if (val === Type.STRING) return 'string';
    if (val === Type.INTEGER) return 'integer';
    if (val === Type.NUMBER) return 'number';
    if (val === Type.BOOLEAN) return 'boolean';
    return val;
  };
  const convert = (node) => {
    if (!node || typeof node !== 'object') return node;
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === 'type') out[k] = mapType(v);
      else if (k === 'properties' && v && typeof v === 'object') {
        out.properties = Object.fromEntries(
          Object.entries(v).map(([pk, pv]) => [pk, convert(pv)]),
        );
      } else if (k === 'items') {
        out.items = convert(v);
      } else {
        out[k] = v;
      }
    }
    return out;
  };
  return convert(baseType);
}

const MOMENTUM_JSON_SCHEMA = createGeminiJsonSchema(MOMENTUM_RESPONSE_SCHEMA);
const JUDGE_JSON_SCHEMA = createGeminiJsonSchema(JUDGE_RESPONSE_SCHEMA);

async function runMomentum({ topic, userStance, geminiStance, transcript }) {
  const prompt = buildMomentumPrompt({ topic, userStance, geminiStance, transcript });
  const result = await generateWithFreeChain({
    systemInstruction: MOMENTUM_SYSTEM_INSTRUCTION,
    userPrompt: prompt,
    jsonMode: true,
    geminiJsonSchema: MOMENTUM_JSON_SCHEMA,
    timeoutMs: 10_000,
  });

  if (result?.text) {
    try {
      const parsed = JSON.parse(stripMarkdownFences(result.text) || '{}');
      return {
        momentum: normalizeMomentum(parsed),
        source: 'ai',
      };
    } catch {
      // Fall through to local momentum heuristic
    }
  }
  return {
    momentum: computeLocalMomentum({ topic, userStance, geminiStance, transcript }),
    source: 'local',
  };
}

async function runJudge({ topic, userStance, geminiStance, transcript, durationSec }) {
  const knowledgeContext = buildRelevantKnowledgeContext({
    topic,
    userStance,
    geminiStance,
  });
  const prompt = buildJudgePrompt({
    topic,
    userStance,
    geminiStance,
    transcript,
    durationSec,
    knowledgeContext,
  });

  const result = await generateWithFreeChain({
    systemInstruction: JUDGE_SYSTEM_INSTRUCTION,
    userPrompt: prompt,
    jsonMode: true,
    geminiJsonSchema: JUDGE_JSON_SCHEMA,
    timeoutMs: UPSTREAM_TIMEOUT_MS,
  });

  if (result?.text) {
    try {
      const parsed = JSON.parse(stripMarkdownFences(result.text));
      return {
        verdict: normalizeVerdict(parsed, durationSec),
        source: 'ai',
      };
    } catch {
      // Fall through to local verdict
    }
  }

  return {
    verdict: buildLocalVerdict({
      topic,
      userStance,
      geminiStance,
      transcript,
      durationSec,
    }),
    source: 'local',
  };
}

function normalizeAlignedSegments(rawSegments, durationSec) {
  const maxDur = Math.max(0.5, safeNumber(durationSec, 8));
  if (!Array.isArray(rawSegments)) return [];
  const cleaned = rawSegments
    .slice(0, 40)
    .map((seg) => {
      const speaker = seg?.speaker === 'GEMINI' ? 'GEMINI' : 'ME';
      const startSec = Math.max(0, Math.min(maxDur - 0.18, safeNumber(seg?.startSec, 0)));
      const endSec = Math.max(
        startSec + 0.18,
        Math.min(maxDur, safeNumber(seg?.endSec, startSec + 1.2)),
      );
      const text = sanitizeNoEmDash(clampString(seg?.text || '', 220));
      return { speaker, startSec, endSec, text };
    })
    .filter((seg) => seg.text.length > 0)
    .sort((a, b) => a.startSec - b.startSec);

  // Enforce non-overlapping order and prevent impossible edge stubs (>6.5 words/sec).
  const out = [];
  for (const seg of cleaned) {
    const prev = out[out.length - 1];
    const startSec = prev ? Math.max(seg.startSec, prev.endSec) : seg.startSec;
    const endSec = Math.min(maxDur, seg.endSec);
    const dur = endSec - startSec;
    if (dur < 0.18) continue;
    const words = seg.text.split(/\s+/).filter(Boolean);
    const maxWords = Math.max(1, Math.ceil(dur * 6.5));
    let finalWords = words;
    if (words.length > maxWords) {
      finalWords = startSec < 0.25 ? words.slice(-maxWords) : words.slice(0, maxWords);
    }
    out.push({ speaker: seg.speaker, startSec, endSec, text: finalWords.join(' ') });
  }
  return out;
}

async function runAlignClip({
  audioBase64,
  durationSec,
  topic,
  userStance,
  geminiStance,
  transcriptHints,
  userSpans,
  geminiSpans,
}) {
  const apiKey = serverKey();
  if (!apiKey) {
    throw new HttpError(500, 'Serviço não configurado.', 'MISSING_KEY');
  }

  const prompt = buildClipAlignPrompt({
    durationSec,
    topic,
    userStance,
    geminiStance,
    transcriptHints,
    userSpans,
    geminiSpans,
  });

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: JUDGE_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'audio/wav',
              data: audioBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      systemInstruction: buildClipAlignSystemInstruction(durationSec),
      responseMimeType: 'application/json',
      responseSchema: CLIP_ALIGN_RESPONSE_SCHEMA,
      temperature: 0.0,
      maxOutputTokens: 8192,
      thinkingConfig: { thinkingLevel: 'LOW' },
      abortSignal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    },
  });

  const text = stripMarkdownFences(response?.text) || '{}';
  try {
    const parsed = JSON.parse(text);
    return normalizeAlignedSegments(parsed?.segments, durationSec);
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// HTTP & Security Headers
// ---------------------------------------------------------------------------

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()',
};

// Note: no frame-ancestors / X-Frame-Options here on purpose. AI
// Studio shows the app inside its own iframe and sets the framing policy at its
// proxy; denying framing here would blank the app.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "connect-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function sendJson(res, status, body, extraHeaders = {}) {
  const safeStatus = status >= 400 ? normalizeSafeStatus(status) : status;
  const payload = JSON.stringify(body);
  res.writeHead(safeStatus, {
    ...BASE_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(payload),
    ...extraHeaders,
  });
  res.end(payload);
}

async function readJson(req, res, maxBytes) {
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    throw new HttpError(415, 'Envie os dados em formato JSON.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) {
      req.pause();
      if (!res.headersSent) {
        sendJson(res, 413, { error: 'Requisição grande demais.' }, { Connection: 'close' });
        res.once('finish', () => req.destroy());
      } else {
        req.destroy();
      }
      return null;
    }
    chunks.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {
    // Fall through to 400.
  }
  throw new HttpError(400, 'JSON inválido.');
}

function sanitizeTranscript(rawTranscript) {
  if (!Array.isArray(rawTranscript)) return [];
  return rawTranscript
    .slice(0, 300)
    .map((item) => ({
      speaker: item?.speaker === 'YOU' ? 'YOU' : 'GEMINI',
      text: clampString(item?.text, 900),
      timestampSec: Math.max(0, Math.min(300, Number(item?.timestampSec) || 0)),
    }))
    .filter((item) => item.text.length > 0);
}

async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'GET /api/health') {
    return sendJson(res, 200, { status: 'ok' });
  }

  if (route === 'GET /api/config') {
    const providers = configuredProviders();
    return sendJson(res, 200, {
      mode: 'hybrid',
      hasAi: providers.length > 0,
      roundDurationSeconds: 105,
    });
  }

  if (!isSameOriginRequest(req)) {
    throw new HttpError(401, 'Origem não autorizada.');
  }

  if (route === 'POST /api/debate/start') {
    const ip = clientIp(req);
    enforceLimit(`debate-start:${ip}`, 30);
    const release = acquireConcurrency(ip, 4);
    try {
      const body = await readJson(req, res, MAX_JUDGE_BODY_BYTES);
      if (!body) return;
      const topic = clampString(body.topic, 240);
      const userStance = clampString(body.userStance, 120) || 'Defendo';
      const geminiStance = clampString(body.geminiStance, 120) || 'Contesto';
      if (!topic) {
        throw new HttpError(400, 'Escolha um tema para iniciar a rodada.');
      }

      const openingPrefix = clampString(body.openingPrefix, 240);
      const opening = buildOpeningReply({ topic, userStance, geminiStance, openingPrefix });
      const aiResult = await generateWithFreeChain({
        systemInstruction: buildHybridTurnSystemInstruction({
          isDevilAdvocate: isUserDefendingVegan({ topic, userStance, geminiStance }),
        }),
        userPrompt: buildHybridTurnPrompt({
          topic,
          userStance,
          geminiStance,
          userMessage: 'Abra o debate em 1 ou 2 frases curtas assumindo sua posição e desafiando o usuário.',
          transcript: [],
          compactContext: opening.compactContext,
          remainingSec: 105,
        }),
        jsonMode: false,
        timeoutMs: 10_000,
      });

      const finalText = aiResult?.text
        ? sanitizeNoEmDash(clampString(aiResult.text.replace(/^["“]|["”]$/g, ''), 460))
        : opening.reply;

      return sendJson(res, 200, {
        ok: true,
        reply: finalText || opening.reply,
        source: aiResult?.text ? 'ai' : 'local',
        matchedRef: opening.matchedRef,
        usedKeys: opening.usedKeys,
      });
    } finally {
      release();
    }
  }

  if (route === 'POST /api/debate/turn') {
    const ip = clientIp(req);
    enforceLimit(`debate-turn:${ip}`, 60);
    const release = acquireConcurrency(ip, 4);
    try {
      const body = await readJson(req, res, MAX_JUDGE_BODY_BYTES);
      if (!body) return;
      const topic = clampString(body.topic, 240) || 'Debate de ética animal';
      const userStance = clampString(body.userStance, 120) || 'Defendo';
      const geminiStance = clampString(body.geminiStance, 120) || 'Contesto';
      const userMessage = clampString(body.userMessage, 1000);
      const crossRoundSummary = clampString(body.crossRoundSummary, 900);
      const remainingSec = Math.max(0, Math.min(180, Number(body.remainingSec) || 105));
      const usedKeys = Array.isArray(body.usedKeys)
        ? body.usedKeys.slice(0, 120).map((k) => clampString(k, 32)).filter(Boolean)
        : [];
      const transcript = sanitizeTranscript(body.transcript);

      if (!userMessage) {
        throw new HttpError(400, 'Escreva ou dite um argumento antes de enviar.');
      }

      // Etapa 1 (Opção 4): busca local instantânea nos 301 argumentos, falácias e vieses
      const retrieval = retrieveForTurn({
        topic,
        userStance,
        geminiStance,
        userMessage,
        transcript,
        usedKeys,
        remainingSec,
        crossRoundSummary,
      });

      const DIRECT_GUARD_IDS = new Set([
        'guard-prejudice_slur',
        'guard-profanity_aggression',
        'guard-insult_competence',
        'guard-hostility_frustration',
      ]);
      const MICRO_INTENT_BYPASS_RE = /^(?:oi+|ola+|e ai|eae|opa|salve|bom dia|boa tarde|boa noite|tudo bem|td bem|tudo bom|como vai|tudo certo|tudo joia|beleza|blz|suave|tranquilo|tranquila|de boa|fechou|firmeza|tamo junto|tmj|pdp|pode cre|ta bom|tabom|ta|ok+|okay|okei|certo|entendi|tendi|saquei|aham|uhum|show|top|massa|legal|dahora|daora|maneiro|boa|perfeito|maravilha|combinado|vamos|vamo|vm|vambora|simbora|partiu|bora|bora la|manda|manda ver|pode mandar|vai|vai la|segue|continua|prossiga|to pronto|pronto|pronta|sim+|claro|com certeza|logico|obvio|exato|exatamente|nao+|jamais|nunca|nem a pau|tchau+|xau+|flw+|falou+|ate mais|ate logo|ate amanha|adeus|fui|vazei|vou sair|preciso ir|to indo|encerrar|obrigado|obrigada|obg|valeu+|vlw+|agradeco|brigadao|espera+|pera+|perai|calma+|pausa|para|ja volto|que|o que|oq|como assim|hein|ue+|oxi|oxe|uai|nao entendi|explica|buguei|boiei|serio+|jura|mentira|caramba|eita+|xi+|x+i+|ih+|cruzes|vish+|vixi+|vixe+|aff+|mds|meu deus|nossa+|caraca|putz|estranho|estranha|esquisito|esquisita|bizarro|cringe|paia|mico|tedio|sono|to cansado|to cansada|preguica|to com fome|fome|teste+|testando+|alo+|ta ai|funcionando|parabens|mandou bem|e agora|e dai|proximo|sei la|nem sei|tanto faz|depende|talvez|coco|xixi|mijo|peido|pum|arroto|fedido|fedida|fedorento|nojo|nojento|eca|argh|bunda|popo|mano+|cara|vei|veio|bro|irmao|socorro)[!.?\s]*$/i;
      const normUserMsg = userMessage
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
      const SENSITIVE_LABEL_BYPASS_RE = /^(?:aborto|abortista|abortistas|aborteiro|aborteira|aborteiros|pro vida|pro escolha|feto)[!.?\s]*$|\b(?:abortista|abortistas|aborteiro|aborteira|aborteiros)\b/i;
      const bypassLlmForGuard = Boolean(
        retrieval.sensitiveSupport ||
          (retrieval.detectedFallacy?.id && DIRECT_GUARD_IDS.has(retrieval.detectedFallacy.id)) ||
          isBrazilianLaugh(userMessage) ||
          SENSITIVE_LABEL_BYPASS_RE.test(normUserMsg) ||
          MICRO_INTENT_BYPASS_RE.test(normUserMsg),
      );

      // Etapa 2 (Opção 2): envia só os trechos filtrados para a IA gratuita formular a réplica
      // (mas responde direto com o limite calmo ou reação natural em xingamentos, preconceito, irritação ou falas curtas).
      const aiResult = bypassLlmForGuard
        ? null
        : await generateWithFreeChain({
            systemInstruction: buildHybridTurnSystemInstruction({
              isDevilAdvocate: retrieval.isDevilAdvocate,
            }),
            userPrompt: buildHybridTurnPrompt({
              topic,
              userStance,
              geminiStance,
              userMessage,
              transcript,
              compactContext: retrieval.compactContext,
              memorySummary: retrieval.memorySummary || '',
              crossRoundSummary,
              remainingSec,
            }),
            jsonMode: false,
            timeoutMs: 14_000,
          });

      const replyText = aiResult?.text
        ? sanitizeNoEmDash(clampString(aiResult.text.replace(/^["“]|["”]$/g, ''), 520))
        : retrieval.fallbackReply;

      const updatedTranscript = [
        ...transcript,
        { speaker: 'YOU', text: userMessage, timestampSec: Math.max(0, 105 - remainingSec) },
        { speaker: 'GEMINI', text: replyText, timestampSec: Math.max(0, 105 - remainingSec) },
      ];

      const momentum = computeLocalMomentum({
        topic,
        userStance,
        geminiStance,
        transcript: updatedTranscript,
        detectedFallacy: retrieval.detectedFallacy,
        matchedCount: retrieval.matchedArgs.length,
      });

      return sendJson(res, 200, {
        ok: true,
        reply: replyText || retrieval.fallbackReply,
        source: aiResult?.text ? 'ai' : 'local',
        matchedRef: retrieval.bestEntry ? `Guia · Bloco ${retrieval.bestEntry.family}` : null,
        detectedFallacy: retrieval.detectedFallacy ? retrieval.detectedFallacy.label : null,
        usedKeys: retrieval.usedKeys,
        momentum,
      });
    } finally {
      release();
    }
  }

  if (route === 'POST /api/live/webrtc/start') {
    const ip = clientIp(req);
    enforceLimit(`webrtc:${ip}`, 20);
    const release = acquireConcurrency(ip, 4);
    try {
      const apiKey = serverKey();
      if (!apiKey) {
        throw new HttpError(500, 'Serviço não configurado.', 'MISSING_KEY');
      }

      const body = await readJson(req, res, MAX_JUDGE_BODY_BYTES);
      if (!body) return;
      const topic = clampString(body.topic, 240);
      const userStance = clampString(body.userStance, 120) || 'Defendo';
      const geminiStance = clampString(body.geminiStance, 120) || 'Contesto';
      const rawVoice = typeof body.voiceName === 'string' ? body.voiceName.trim() : '';
      const voiceName = ALLOWED_VOICES.has(rawVoice) ? rawVoice : DEFAULT_VOICE;
      const isReconnect = Boolean(body.isReconnect);
      const offerSdp = typeof body.offerSdp === 'string' ? body.offerSdp : '';

      if (!topic) {
        throw new HttpError(400, 'Escolha um tema para iniciar a rodada.');
      }
      if (!offerSdp || offerSdp.length > MAX_SDP_BYTES || !offerSdp.startsWith('v=0')) {
        throw new HttpError(400, 'Oferta WebRTC SDP inválida.');
      }

      const knowledgeContext = buildRelevantKnowledgeContext({
        topic,
        userStance,
        geminiStance,
      });
      const baseInstruction = buildDebateSystemInstruction({
        topic,
        userStance,
        geminiStance,
        knowledgeContext,
      });
      const initialInstruction = isReconnect
        ? `${baseInstruction}\n\nNota: esta sessão ao vivo está sendo reconectada no meio da rodada. Continue naturalmente quando o usuário falar em vez de reiniciar o debate.`
        : baseInstruction;

      const upstreamBase = `https://${LIVE_API_DEFAULT_HOST}/${LIVE_API_VERSION}`;
      const generationConfig = { speech_config: [{ voice: voiceName }] };
      if (typeof LIVE_THINKING_LEVEL === 'string' && LIVE_THINKING_LEVEL.trim()) {
        generationConfig.thinking_level = LIVE_THINKING_LEVEL.trim();
      }
      const createBody = {
        model: LIVE_MODEL,
        store: false,
        system_instruction: initialInstruction,
        generation_config: generationConfig,
      };

      const callUpstream = async (path, payload) => {
        const resp = await fetch(`${upstreamBase}${path}`, {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(payload),
        });
        const text = await resp.text();
        let json = null;
        try {
          json = text ? JSON.parse(text) : null;
        } catch {
          json = null;
        }
        if (!resp.ok) {
          const msg =
            (json && json.error && (json.error.message || JSON.stringify(json.error))) ||
            text.slice(0, 240) ||
            `HTTP ${resp.status}`;
          const err = new Error(msg);
          err.status = resp.status;
          err.retryAfter = resp.headers.get('retry-after') || '';
          throw err;
        }
        return json || {};
      };

      try {
        const negotiate = async () => {
          const created = await callUpstream('/interactions', createBody);
          const interactionId = String(created.id || '').trim();
          if (!INTERACTION_ID_RE.test(interactionId)) {
            throw new Error('Invalid interaction id from upstream.');
          }
          const webrtcResp = await callUpstream(
            `/interactions/${encodeURIComponent(interactionId)}:webrtc`,
            { offer_sdp: offerSdp },
          );
          const answerSdp = String(webrtcResp.answer_sdp || webrtcResp.answerSdp || '');
          if (!answerSdp) {
            throw new Error('Missing answer_sdp from upstream WebRTC gateway.');
          }
          return { answerSdp };
        };

        let result;
        try {
          result = await negotiate();
        } catch (firstErr) {
          const st = Number(firstErr?.status) || 0;
          const msg = String(firstErr?.message || '');
          if (st === 502 || st === 503 || st === 504 || /Another client is already connected/i.test(msg)) {
            result = await negotiate();
          } else {
            throw firstErr;
          }
        }

        return sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        if (err instanceof HttpError) throw err;
        const rawStatus = Number(err?.status) || 500;
        const detail = clampString(String(err?.message || 'WebRTC signaling failed.').split('\n')[0], 240);
        console.warn('Live WebRTC signaling failed:', rawStatus, detail);
        if (rawStatus === 429 || /RESOURCE_EXHAUSTED/i.test(detail)) {
          throw new HttpError(
            429,
            'A cota da sessão ao vivo está ocupada no momento. Tente novamente em instantes.',
            'RATE_LIMITED',
            Number(err?.retryAfter) || 15,
          );
        }
        if (isApiKeyError({ status: rawStatus, message: detail }, rawStatus)) {
          throw new HttpError(
            401,
            'Não foi possível autenticar a sessão ao vivo agora. Tente novamente em instantes.',
            'API_KEY_ERROR',
          );
        }
        throw new HttpError(
          normalizeSafeStatus(rawStatus),
          'Não foi possível iniciar a sessão ao vivo. Tente novamente.',
        );
      }
    } finally {
      release();
    }
  }

  if (route === 'POST /api/momentum') {
    const ip = clientIp(req);
    enforceLimit(`momentum:${ip}`, 40);
    const release = acquireConcurrency(ip, 4);
    try {
      const body = await readJson(req, res, MAX_JUDGE_BODY_BYTES);
      if (!body) return;
      const topic = clampString(body.topic, 240) || 'Rodada sem título';
      const userStance = clampString(body.userStance, 120) || 'Defendo';
      const geminiStance = clampString(body.geminiStance, 120) || 'Contesto';
      const transcript = sanitizeTranscript(body.transcript);

      if (transcript.length === 0) {
        return sendJson(res, 200, {
          ok: true,
          momentum: { userShare: 50, leader: 'EVEN', reason: 'Aguardando a primeira troca.' },
        });
      }

      try {
        const result = await runMomentum({ topic, userStance, geminiStance, transcript });
        return sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        if (err instanceof HttpError) throw err;
        return sendJson(res, 200, {
          ok: true,
          momentum: computeLocalMomentum({ topic, userStance, geminiStance, transcript }),
          source: 'local',
        });
      }
    } finally {
      release();
    }
  }

  if (route === 'POST /api/judge') {
    const ip = clientIp(req);
    enforceLimit(`judge:${ip}`, 20);
    const release = acquireConcurrency(ip, 4);
    try {
      const body = await readJson(req, res, MAX_JUDGE_BODY_BYTES);
      if (!body) return;
      const topic = clampString(body.topic, 240) || 'Rodada sem título';
      const userStance = clampString(body.userStance, 120) || 'Defendo';
      const geminiStance = clampString(body.geminiStance, 120) || 'Contesto';
      const durationSec = Math.max(1, Math.min(240, Number(body.durationSec) || 105));
      const transcript = sanitizeTranscript(body.transcript);

      if (transcript.length === 0) {
        return sendJson(res, 200, { ok: true, verdict: buildEmptyTranscriptVerdict(), source: 'local' });
      }

      try {
        const result = await runJudge({
          topic,
          userStance,
          geminiStance,
          transcript,
          durationSec,
        });
        return sendJson(res, 200, { ok: true, ...result });
      } catch {
        return sendJson(res, 200, {
          ok: true,
          verdict: buildLocalVerdict({
            topic,
            userStance,
            geminiStance,
            transcript,
            durationSec,
          }),
          source: 'local',
        });
      }
    } finally {
      release();
    }
  }

  if (route === 'POST /api/align-clip') {
    const ip = clientIp(req);
    enforceLimit(`align:${ip}`, 20);
    const release = acquireConcurrency(ip, 4);
    try {
      const body = await readJson(req, res, MAX_ALIGN_BODY_BYTES);
      if (!body) return;
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const durationSec = Math.max(0.5, Math.min(30, Number(body.durationSec) || 8));
      const topic = clampString(body.topic, 240) || 'Untitled round';
      const userStance = clampString(body.userStance, 120) || 'For';
      const geminiStance = clampString(body.geminiStance, 120) || 'Against';
      const transcriptHints = Array.isArray(body.transcriptHints)
        ? body.transcriptHints.slice(0, 20).map((h) => ({
            speaker: h?.speaker === 'GEMINI' ? 'GEMINI' : 'ME',
            text: clampString(h?.text, 300),
            startSec: Math.max(0, Math.min(30, Number(h?.startSec) || 0)),
            endSec: Math.max(0, Math.min(30, Number(h?.endSec) || 0)),
          }))
        : [];
      const sanitizeSpans = (raw) =>
        Array.isArray(raw)
          ? raw.slice(0, 20).map((s) => ({
              startSec: Math.max(0, Math.min(30, Number(s?.startSec) || 0)),
              endSec: Math.max(0, Math.min(30, Number(s?.endSec) || 0)),
            }))
          : [];

      if (!audioBase64 || audioBase64.length < 100) {
        return sendJson(res, 200, { ok: true, segments: [] });
      }
      if (!isValidWavBase64(audioBase64)) {
        throw new HttpError(400, 'Áudio WAV inválido.');
      }

      try {
        const segments = await runAlignClip({
          audioBase64,
          durationSec,
          topic,
          userStance,
          geminiStance,
          transcriptHints,
          userSpans: sanitizeSpans(body.userSpans),
          geminiSpans: sanitizeSpans(body.geminiSpans),
        });
        return sendJson(res, 200, { ok: true, segments, synced: segments.length > 0 });
      } catch (err) {
        if (err instanceof HttpError) throw err;
        const rawStatus = Number(err?.status ?? err?.statusCode) || 500;
        const detail = clampString(String(err?.message || 'align_failed').split('\n')[0], 120);
        console.warn('Align-clip failed:', rawStatus, detail);
        if (rawStatus === 429 || /RESOURCE_EXHAUSTED/i.test(detail)) {
          throw new HttpError(429, 'Limite de uso atingido. Tente novamente em instantes.', 'RATE_LIMITED', 15);
        }
        throw new HttpError(normalizeSafeStatus(rawStatus), 'Não foi possível sincronizar as legendas.');
      }
    } finally {
      release();
    }
  }

  throw new HttpError(404, 'Rota não encontrada.');
}

function serveBuiltFile(req, res, url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    throw new HttpError(400, 'Bad request.');
  }
  const segments = pathname.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.') || seg === '..')) {
    throw new HttpError(404, 'Not found.');
  }
  const candidate = resolve(DIST, pathname.replace(/^\/+/, ''));
  if (candidate !== DIST && !candidate.startsWith(DIST + sep)) {
    throw new HttpError(400, 'Bad request.');
  }

  let isRegularFile = false;
  if (existsSync(candidate)) {
    const stat = lstatSync(candidate);
    if (stat.isSymbolicLink()) {
      throw new HttpError(404, 'Not found.');
    }
    isRegularFile = stat.isFile();
  }
  const target = isRegularFile ? candidate : extname(candidate) ? '' : resolve(DIST, 'index.html');
  if (!target || !existsSync(target)) {
    throw new HttpError(404, 'Not found.');
  }
  const targetStat = lstatSync(target);
  if (targetStat.isSymbolicLink() || !targetStat.isFile()) {
    throw new HttpError(404, 'Not found.');
  }

  const type = MIME[extname(target).toLowerCase()] || 'application/octet-stream';
  const headers = { ...BASE_HEADERS, 'Content-Type': type };
  let body = readFileSync(target);
  if (type.startsWith('text/html')) {
    headers['Content-Security-Policy'] = CSP;
    headers['Cache-Control'] = 'no-cache';
  } else if (url.pathname.startsWith('/assets/')) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  }
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

// ---------------------------------------------------------------------------
// Server Setup + Vite Middleware (WebRTC signaling via POST /api/live/webrtc/start)
// ---------------------------------------------------------------------------

let vite = null;
if (!PROD) {
  try {
    const viteMod = await import('vite');
    vite = await viteMod.createServer({
      appType: 'spa',
      server: { middlewareMode: true, hmr: false, allowedHosts: true },
    });
  } catch {
    vite = null;
  }
}

const server = createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD', 'POST'].includes(req.method || '')) {
      throw new HttpError(405, 'Método não permitido.');
    }
    const rawPath = String(req.url || '/').split('?')[0];
    if (rawPath.split('/').includes('..')) {
      throw new HttpError(400, 'Requisição inválida.');
    }
    const url = new URL(req.url || '/', 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      return await handleApi(req, res, url);
    }
    if (req.method === 'POST') {
      throw new HttpError(405, 'Método não permitido.');
    }
    if (vite) {
      return vite.middlewares(req, res, () => sendJson(res, 404, { error: 'Não encontrado.' }));
    }
    return serveBuiltFile(req, res, url);
  } catch (err) {
    if (res.headersSent) return void res.end();
    if (err instanceof HttpError) {
      const extraHeaders = err.retryAfterSec ? { 'Retry-After': String(err.retryAfterSec) } : {};
      return sendJson(
        res,
        err.status,
        { error: err.message, ...(err.code ? { code: err.code } : {}) },
        extraHeaders,
      );
    }
    console.warn('Request failed:', req.method, String(err?.message || err).split('\n')[0]);
    return sendJson(res, 500, { error: 'Algo deu errado. Tente novamente.' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Debata com um vegano! listening on http://${HOST}:${PORT} (${PROD ? 'prod' : 'dev'})`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await vite?.close?.();
    server.close();
    process.exit(0);
  });
}

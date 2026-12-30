/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Cliente híbrido: usa o backend (/api/*) quando disponível (AI Studio ou servidor Node)
// e roda o motor local em português direto no navegador quando hospedado de forma estática
// no GitHub Pages ou se o servidor não estiver acessível.

import type { DebateSource, JudgeVerdict, MomentumState } from '../types';

export interface TranscriptLine {
  speaker: 'YOU' | 'GEMINI';
  text: string;
  timestampSec: number;
}

export interface StartRoundResult {
  reply: string;
  source: DebateSource;
  matchedRef: string | null;
  usedKeys: string[];
}

export interface DebateTurnResult {
  reply: string;
  source: DebateSource;
  matchedRef: string | null;
  detectedFallacy: string | null;
  usedKeys: string[];
  momentum: MomentumState;
}

export interface JudgeRoundResult {
  verdict: JudgeVerdict;
  source: DebateSource;
}

const API_BASE = String(import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

function isStaticGithubPagesHost(): boolean {
  if (typeof window === 'undefined' || API_BASE) return false;
  const host = window.location.hostname.toLowerCase();
  return host.endsWith('.github.io') || host === 'debatecomvegano.biblioverse.org';
}

// Memoriza apenas quando claramente não há backend (GitHub Pages ou 404/405),
// evitando erros repetidos no console durante a mesma visita.
let apiUnavailable = isStaticGithubPagesHost();

function apiUrl(path: string): string {
  return API_BASE ? `${API_BASE}${path}` : path;
}

async function postJson(path: string, body: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  if (apiUnavailable) return null;
  try {
    const resp = await fetch(apiUrl(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (resp.status === 404 || resp.status === 405) {
      apiUnavailable = true;
      return null;
    }
    if (!resp.ok) {
      return null;
    }
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      apiUnavailable = true;
      return null;
    }
    const data = await resp.json();
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function loadLocalEngine() {
  return import('./localDebater.js');
}

export async function startDebateRound(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  openingPrefix?: string;
}): Promise<StartRoundResult> {
  const remote = await postJson('/api/debate/start', params);
  if (remote && typeof remote.reply === 'string' && remote.reply.trim()) {
    return {
      reply: remote.reply.trim(),
      source: remote.source === 'ai' ? 'ai' : 'local',
      matchedRef: typeof remote.matchedRef === 'string' ? remote.matchedRef : null,
      usedKeys: Array.isArray(remote.usedKeys) ? (remote.usedKeys as string[]) : [],
    };
  }

  const local = await loadLocalEngine();
  const opening = local.buildOpeningReply(params);
  return {
    reply: opening.reply,
    source: 'local',
    matchedRef: opening.matchedRef,
    usedKeys: opening.usedKeys,
  };
}

export async function sendDebateTurn(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  userMessage: string;
  transcript: TranscriptLine[];
  usedKeys: string[];
  remainingSec: number;
  crossRoundSummary?: string;
}): Promise<DebateTurnResult> {
  const remote = await postJson('/api/debate/turn', params);
  if (remote && typeof remote.reply === 'string' && remote.reply.trim() && remote.momentum) {
    return {
      reply: remote.reply.trim(),
      source: remote.source === 'ai' ? 'ai' : 'local',
      matchedRef: typeof remote.matchedRef === 'string' ? remote.matchedRef : null,
      detectedFallacy: typeof remote.detectedFallacy === 'string' ? remote.detectedFallacy : null,
      usedKeys: Array.isArray(remote.usedKeys) ? (remote.usedKeys as string[]) : params.usedKeys,
      momentum: remote.momentum as MomentumState,
    };
  }

  const local = await loadLocalEngine();
  const retrieval = local.retrieveForTurn({
    topic: params.topic,
    userStance: params.userStance,
    geminiStance: params.geminiStance,
    userMessage: params.userMessage,
    transcript: params.transcript,
    usedKeys: params.usedKeys,
    remainingSec: params.remainingSec,
    crossRoundSummary: params.crossRoundSummary,
  });

  const elapsedSec = Math.max(0, 105 - params.remainingSec);
  const updatedTranscript: TranscriptLine[] = [
    ...params.transcript,
    { speaker: 'GEMINI', text: retrieval.fallbackReply, timestampSec: elapsedSec },
  ];

  const momentum = local.computeLocalMomentum({
    topic: params.topic,
    userStance: params.userStance,
    geminiStance: params.geminiStance,
    transcript: updatedTranscript,
    detectedFallacy: retrieval.detectedFallacy,
    matchedCount: retrieval.matchedArgs.length,
  });

  return {
    reply: retrieval.fallbackReply,
    source: 'local',
    matchedRef: retrieval.bestEntry ? `Guia · Bloco ${retrieval.bestEntry.family}` : null,
    detectedFallacy: retrieval.detectedFallacy ? retrieval.detectedFallacy.label : null,
    usedKeys: retrieval.usedKeys,
    momentum,
  };
}

export async function judgeDebateRound(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  durationSec: number;
  transcript: TranscriptLine[];
}): Promise<JudgeRoundResult> {
  const remote = await postJson('/api/judge', params);
  if (remote && remote.verdict && typeof remote.verdict === 'object') {
    return {
      verdict: remote.verdict as JudgeVerdict,
      source: remote.source === 'ai' ? 'ai' : 'local',
    };
  }

  const local = await loadLocalEngine();
  return {
    verdict: local.buildLocalVerdict(params),
    source: 'local',
  };
}

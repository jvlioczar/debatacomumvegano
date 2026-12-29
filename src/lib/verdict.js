/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Normalização determinística do veredito e fallback sem fala compartilhados
// por server.js e testes.

export const EXPECTED_DIMENSIONS = ['Lógica', 'Evidência', 'Persuasão', 'Firmeza'];

/** @param {unknown} text */
export function sanitizeNoEmDash(text) {
  return String(text ?? '')
    .replace(/\s*\u2014\s*/g, ', ')
    .replace(/\s+\u2013\s+/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** @param {unknown} value @param {number} maxLen */
export function clampString(value, maxLen) {
  return String(value ?? '').replace(/\0/g, '').trim().slice(0, maxLen);
}

/** @param {unknown} value @param {number} fallback */
export function safeNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Fallback determinístico quando nenhuma fala foi capturada na rodada.
 */
export function buildEmptyTranscriptVerdict() {
  return {
    winner: 'DRAW',
    headline: 'Nenhuma fala registrada',
    ruling:
      'Nenhuma mensagem foi enviada nesta rodada. Inicie uma revanche e escreva ou dite seu primeiro argumento antes do tempo acabar.',
    scorecard: [
      {
        dimension: 'Lógica',
        userScore: 0,
        geminiScore: 0,
        note: 'Nenhum argumento foi enviado para avaliar.',
      },
      {
        dimension: 'Evidência',
        userScore: 0,
        geminiScore: 0,
        note: 'Nenhum exemplo ou dado foi registrado.',
      },
      {
        dimension: 'Persuasão',
        userScore: 0,
        geminiScore: 0,
        note: 'Envie argumentos durante a rodada para pontuar clareza e força.',
      },
      {
        dimension: 'Firmeza',
        userScore: 0,
        geminiScore: 0,
        note: 'Não houve trocas ao vivo sob pressão do relógio.',
      },
    ],
    cracks: [],
    spiciestExchange: {
      startSec: 0,
      endSec: 0,
      userQuote: 'Nenhuma fala registrada.',
      geminiQuote: 'Nenhuma resposta registrada.',
      caption: 'Nenhuma troca registrada nesta rodada.',
    },
    talkingPoints: [],
    turnReviews: [],
    stats: {
      acertos: 0,
      falacias: 0,
      acordos: 0,
      turnos: 0,
    },
  };
}

function normalizeDimKey(name) {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');
}

const DIM_ALIASES = new Map([
  ['logic', 'logica'],
  ['logica', 'logica'],
  ['evidence', 'evidencia'],
  ['evidencia', 'evidencia'],
  ['persuasion', 'persuasao'],
  ['persuasao', 'persuasao'],
  ['composure', 'firmeza'],
  ['firmeza', 'firmeza'],
]);

/**
 * Valida, limita e sanitiza a saída bruta do juiz.
 * @param {any} raw
 * @param {number} durationSec
 */
export function normalizeVerdict(raw, durationSec) {
  const winner =
    raw?.winner === 'USER' || raw?.winner === 'GEMINI' || raw?.winner === 'DRAW'
      ? raw.winner
      : 'DRAW';

  const byDim = new Map();
  if (Array.isArray(raw?.scorecard)) {
    for (const row of raw.scorecard) {
      const key = normalizeDimKey(row?.dimension);
      const canonical = DIM_ALIASES.get(key) || key;
      if (canonical) byDim.set(canonical, row);
    }
  }

  const scorecard = EXPECTED_DIMENSIONS.map((dimension) => {
    const match = byDim.get(normalizeDimKey(dimension));
    const userScore = Math.max(0, Math.min(100, Math.round(safeNumber(match?.userScore, 50))));
    const geminiScore = Math.max(0, Math.min(100, Math.round(safeNumber(match?.geminiScore, 50))));
    const note = sanitizeNoEmDash(clampString(match?.note || 'Disputa equilibrada neste eixo.', 160));
    return { dimension, userScore, geminiScore, note };
  });

  const maxSec = Math.max(1, Math.round(safeNumber(durationSec, 90)));

  const cracks = Array.isArray(raw?.cracks)
    ? raw.cracks.slice(0, 3).map((item) => ({
        timestampSec: Math.max(0, Math.min(maxSec, Math.round(safeNumber(item?.timestampSec, 0)))),
        moment: sanitizeNoEmDash(clampString(item?.moment || 'A afirmação ficou sem sustentação na réplica.', 240)),
        counter: sanitizeNoEmDash(clampString(item?.counter || 'Sustente a tese com um exemplo concreto ou teste lógico.', 240)),
      }))
    : [];

  const rawStart = Math.max(
    0,
    Math.min(maxSec, Math.round(safeNumber(raw?.spiciestExchange?.startSec, 0))),
  );
  const defaultEnd = Math.min(maxSec, rawStart + 8);
  const rawEnd = Math.max(
    rawStart,
    Math.min(maxSec, Math.round(safeNumber(raw?.spiciestExchange?.endSec, defaultEnd))),
  );

  const spiciestExchange = {
    startSec: rawStart,
    endSec: rawEnd,
    userQuote: sanitizeNoEmDash(clampString(raw?.spiciestExchange?.userQuote || 'Nenhuma citação clara registrada.', 240)),
    geminiQuote: sanitizeNoEmDash(clampString(raw?.spiciestExchange?.geminiQuote || 'Nenhuma resposta clara registrada.', 240)),
    caption: sanitizeNoEmDash(clampString(raw?.spiciestExchange?.caption || 'Troca mais acirrada da rodada.', 160)),
  };

  const talkingPoints = Array.isArray(raw?.talkingPoints)
    ? raw.talkingPoints
        .map((pt) => sanitizeNoEmDash(clampString(pt, 240)))
        .filter(Boolean)
        .slice(0, 5)
    : [];

  const VALID_TURN_CATEGORIES = new Set([
    'acerto',
    'acordo',
    'falacia',
    'desvio',
    'curta',
    'confusa',
    'repeticao',
    'neutra',
  ]);

  const turnReviews = Array.isArray(raw?.turnReviews)
    ? raw.turnReviews
        .slice(0, 30)
        .map((item) => {
          const category = VALID_TURN_CATEGORIES.has(item?.category) ? item.category : 'neutra';
          const tags = Array.isArray(item?.tags)
            ? item.tags
                .map((t) => sanitizeNoEmDash(clampString(t, 40)))
                .filter(Boolean)
                .slice(0, 5)
            : [];
          const sourceRef = item?.sourceRef
            ? sanitizeNoEmDash(clampString(item.sourceRef, 80))
            : null;
          return {
            timestampSec: Math.max(0, Math.min(maxSec, Math.round(safeNumber(item?.timestampSec, 0)))),
            userText: sanitizeNoEmDash(clampString(item?.userText || '', 320)),
            aiReply: sanitizeNoEmDash(clampString(item?.aiReply || '', 360)),
            category,
            tags,
            note: sanitizeNoEmDash(clampString(item?.note || '', 240)),
            sourceRef,
          };
        })
        .filter((tr) => tr.userText.length > 0)
    : [];

  const computedAcertos = turnReviews.filter((r) => r.category === 'acerto').length;
  const computedFalacias = turnReviews.filter((r) => r.category === 'falacia' || r.category === 'desvio').length;
  const computedAcordos = turnReviews.filter((r) => r.category === 'acordo').length;
  const stats = {
    acertos: Math.max(0, Math.round(safeNumber(raw?.stats?.acertos, computedAcertos))),
    falacias: Math.max(0, Math.round(safeNumber(raw?.stats?.falacias, computedFalacias))),
    acordos: Math.max(0, Math.round(safeNumber(raw?.stats?.acordos, computedAcordos))),
    turnos: Math.max(0, Math.round(safeNumber(raw?.stats?.turnos, turnReviews.length))),
  };

  return {
    winner,
    headline: sanitizeNoEmDash(clampString(raw?.headline || 'Rodada encerrada', 90)),
    ruling: sanitizeNoEmDash(clampString(raw?.ruling || 'Os dois lados trocaram argumentos firmes ao longo da rodada.', 360)),
    scorecard,
    cracks,
    spiciestExchange,
    talkingPoints,
    turnReviews,
    stats,
  };
}

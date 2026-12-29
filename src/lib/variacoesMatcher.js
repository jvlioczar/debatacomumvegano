/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Busca rápida nas 1.402 variações reais ("Como pode aparecer") extraídas das
// páginas de argumentos do Guia Pelos Animais e dos 18 paralelos selecionados
// de contexto humano/epistemológico.

import { VARIACOES_ENTRIES } from '../data/variacoesBank.js';

const MATCH_STOPWORDS = new Set([
  'para', 'como', 'mais', 'menos', 'muito', 'muita', 'muitos', 'muitas',
  'isso', 'esse', 'essa', 'este', 'esta', 'eles', 'elas', 'voce', 'voces',
  'nosso', 'nossa', 'nossos', 'nossas', 'com', 'sem', 'por', 'uma', 'uns',
  'umas', 'dos', 'das', 'nos', 'nas', 'pelo', 'pela', 'pelos', 'pelas',
  'seu', 'sua', 'seus', 'suas', 'sao', 'tem', 'ter', 'ser', 'foi', 'vai',
  'mas', 'tambem', 'tudo', 'toda', 'todo', 'todos', 'pode', 'podem',
  'deve', 'devem', 'sobre', 'porque', 'quando', 'onde', 'qual', 'quais',
  'que', 'aqui', 'agora', 'acho', 'achar', 'coisa', 'coisas', 'gente',
  'pessoa', 'pessoas', 'fazer', 'feita', 'feito', 'falar', 'disse', 'dizer',
  'entao', 'ainda', 'mesmo', 'mesma', 'apenas', 'somente', 'entre', 'depois',
  'antes', 'sim', 'nada', 'faz', 'parte', 'ver', 'fala', 'falou', 'falando',
  'tema', 'ponto', 'lado', 'dessa', 'desse', 'disso', 'nesse', 'nessa',
  'nisso', 'algo', 'algum', 'alguma', 'nenhum', 'nenhuma', 'outra', 'outro',
  'outras', 'outros', 'assim', 'tinha', 'tipo', 'ali', 'fora', 'dentro',
  'cada', 'hora', 'vez', 'dia', 'ideia', 'pouco', 'seu', 'sua', 'meu', 'minha',
  'meus', 'minhas', 'dele', 'dela', 'deles', 'delas', 'esta', 'estao', 'estava',
  'estou', 'nao', 'nem', 'pra', 'pro', 'que', 'uma', 'uns', 'uma', 'ate',
]);

const GENERIC_TOKENS = new Set([
  'animal', 'animais', 'vegano', 'vegana', 'veganos', 'veganismo',
  'carne', 'comer', 'come', 'comem', 'comida', 'vida', 'mundo',
  'humano', 'humanos', 'bicho', 'bichos', 'verdade', 'errado', 'certo',
  'melhor', 'pior', 'igual', 'diferente', 'forma', 'jeito', 'caso',
  'problema', 'questao', 'direito', 'direitos', 'moral', 'etica',
]);

function normPhrase(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanVariationPhrase(value) {
  return normPhrase(value)
    .replace(/\s+que leva a [a-n]\d+$/i, '')
    .trim();
}

function stemPt(tok) {
  if (!tok || tok.length < 4) return tok;
  return tok
    .replace(/(?:oes|aes)$/, 'ao')
    .replace(/(?:ais|eis|ois)$/, 'al')
    .replace(/zes$/, 'z')
    .replace(/es$/, '')
    .replace(/s$/, '')
    .replace(/mento$/, 'm')
    .replace(/(?:ando|endo|indo)$/, '');
}

function tokenizeContent(norm) {
  if (!norm) return [];
  const seen = new Set();
  const out = [];
  for (const raw of norm.split(' ')) {
    if (raw.length < 3 || MATCH_STOPWORDS.has(raw)) continue;
    const tok = stemPt(raw);
    if (tok.length < 3 || MATCH_STOPWORDS.has(tok) || seen.has(tok)) continue;
    seen.add(tok);
    out.push(tok);
  }
  return out;
}

function hasWordBoundedSub(haystack, needle) {
  if (!haystack || !needle) return false;
  return ` ${haystack} `.includes(` ${needle} `);
}

function hasNegation(norm) {
  return /\b(nao|nem|nunca|ninguem|jamais|sem)\b/.test(norm);
}

const PREV_FAMILY_TAIL_MAP = {
  B1: 'A30',
  C1: 'B19',
  D1: 'C14',
  E1: 'D16',
  F1: 'E18',
  G1: 'F14',
  H1: 'G20',
  I1: 'H21',
  J1: 'I38',
  K1: 'J24',
  L1: 'K13',
  M1: 'L37',
  N1: 'M10',
};

function resolveAppCode(rawCode) {
  const clean = String(rawCode || '').trim();
  if (!clean || clean.startsWith('HUM_')) return clean;
  const up = clean.toUpperCase();
  if (PREV_FAMILY_TAIL_MAP[up]) return PREV_FAMILY_TAIL_MAP[up];
  const m = up.match(/^([A-N])(\d+)$/);
  if (m) {
    const num = Number(m[2]);
    if (num >= 2) return `${m[1]}${num - 1}`;
  }
  return up;
}

// Pré-processa o índice e pesos IDF uma única vez na inicialização.
const STEMMED_GENERIC = new Set(Array.from(GENERIC_TOKENS, stemPt));
const { INDEX, EXACT_MAP, IDF } = (() => {
  const exactMap = new Map();
  const docFreq = new Map();
  const rawList = [];

  for (const pair of VARIACOES_ENTRIES) {
    if (!Array.isArray(pair) || pair.length < 2) continue;
    const cleaned = cleanVariationPhrase(pair[0]);
    const code = resolveAppCode(pair[1]);
    if (!cleaned || cleaned.length < 6 || !code) continue;
    const tokens = tokenizeContent(cleaned);
    const entry = {
      phrase: cleaned,
      code,
      family: code.startsWith('HUM_') ? null : code[0].toUpperCase(),
      isHumanos: code.startsWith('HUM_'),
      tokens,
      neg: hasNegation(cleaned),
    };
    rawList.push(entry);
    if (!exactMap.has(cleaned)) {
      exactMap.set(cleaned, entry);
    }
    for (const tok of tokens) {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    }
  }

  const totalDocs = Math.max(1, rawList.length);
  const idf = new Map();
  for (const [tok, df] of docFreq.entries()) {
    const base = Math.log((totalDocs + 1) / (df + 1)) + 1;
    idf.set(tok, STEMMED_GENERIC.has(tok) ? base * 0.45 : base);
  }

  for (const entry of rawList) {
    entry.totalWeight = entry.tokens.reduce((sum, tok) => sum + (idf.get(tok) || 1), 0);
  }

  return { INDEX: rawList, EXACT_MAP: exactMap, IDF: idf };
})();

/**
 * Busca até `limit` variações reais que correspondam à fala do usuário.
 */
export function matchVariacoes(userMessage, limit = 2) {
  const norm = normPhrase(userMessage);
  if (!norm || norm.length < 6) return [];

  const results = [];
  const exact = EXACT_MAP.get(norm);
  if (exact) {
    results.push({ ...exact, score: 100, kind: 'exact' });
    if (limit <= 1) return results;
  }

  const msgTokens = tokenizeContent(norm);
  const msgTokSet = new Set(msgTokens);
  const msgNeg = hasNegation(norm);
  const seenCodes = new Set(results.map((r) => r.code));

  for (const entry of INDEX) {
    if (exact && entry.phrase === exact.phrase && entry.code === exact.code) continue;

    let score = 0;
    let kind = '';

    // 1. Substring exata da variação dentro da fala do usuário (>= 14 chars).
    if (entry.phrase.length >= 14 && hasWordBoundedSub(norm, entry.phrase)) {
      score = 86 + Math.min(10, entry.phrase.length / 8);
      kind = 'substring';
    } else if (
      // 2. Fala do usuário contida inteira dentro da variação (>= 16 chars e >= 3 tokens).
      norm.length >= 16 &&
      msgTokens.length >= 3 &&
      hasWordBoundedSub(entry.phrase, norm) &&
      entry.neg === msgNeg
    ) {
      score = 78 + Math.min(8, norm.length / 10);
      kind = 'contained';
    } else if (entry.tokens.length >= 2 && msgTokens.length >= 2 && entry.totalWeight > 0) {
      // 3. Sobreposição ponderada por IDF (com stemming leve) para paráfrases próximas.
      let overlapCount = 0;
      let nonGenericOverlap = 0;
      let overlapWeight = 0;
      for (const tok of entry.tokens) {
        if (msgTokSet.has(tok)) {
          overlapCount++;
          if (!STEMMED_GENERIC.has(tok)) nonGenericOverlap++;
          overlapWeight += IDF.get(tok) || 1;
        }
      }
      const coverage = overlapWeight / entry.totalWeight;
      const ratio = overlapCount / entry.tokens.length;
      const isTwoTokenExactPair =
        entry.tokens.length === 2 &&
        overlapCount === 2 &&
        nonGenericOverlap === 2 &&
        entry.neg === msgNeg;
      const isStrongMulti =
        entry.tokens.length >= 3 &&
        overlapCount >= 2 &&
        nonGenericOverlap >= 1 &&
        coverage >= 0.72 &&
        ratio >= 0.66 &&
        (entry.neg === msgNeg || overlapCount >= 3);

      if (isTwoTokenExactPair) {
        score = 76 + Math.min(8, entry.totalWeight * 0.4);
        kind = 'pair';
      } else if (isStrongMulti) {
        score = 50 + coverage * 24 + Math.min(6, nonGenericOverlap * 2);
        kind = 'overlap';
      }
    }

    if (score > 0) {
      results.push({ ...entry, score, kind });
    }
  }

  results.sort((a, b) => b.score - a.score);

  const picked = [];
  for (const r of results) {
    if (picked.length >= limit) break;
    if (picked.length > 0 && seenCodes.has(r.code) && r.code !== exact?.code) continue;
    if (picked.some((p) => p.code === r.code)) continue;
    picked.push(r);
  }
  return picked;
}

export function matchVariacao(userMessage) {
  return matchVariacoes(userMessage, 1)[0] || null;
}

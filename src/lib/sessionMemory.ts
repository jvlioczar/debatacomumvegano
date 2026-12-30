/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Memória local entre rodadas (persistida apenas no navegador via localStorage).
// Permite que o debatedor reconheça revanches, trocas de lado, pontos anteriores,
// temas já visitados e evolução do usuário ao longo do tempo.

import type { JudgeVerdict, RoundConfig, Winner } from '../types';

const STORAGE_KEY = 'debata_vegano_session_memory_v1';
const MAX_SAVED_ROUNDS = 12;

export interface SavedRoundSummary {
  topic: string;
  userStance: string;
  winner: Winner;
  avgScore: number;
  scores: {
    logic: number;
    evidence: number;
    persuasion: number;
    composure: number;
  };
  acertos: number;
  falacias: number;
  acordos: number;
  topUserQuote: string;
  fallacyLabels: string[];
  themes: string[];
  playedAt: number;
}

export interface SessionMemory {
  rounds: SavedRoundSummary[];
}

export interface CrossRoundContext {
  totalRounds: number;
  wins: number;
  losses: number;
  draws: number;
  avgAll: number;
  bestAvg: number;
  zeroFallacyStreak: number;
  isRematch: boolean;
  isSideSwap: boolean;
  lastRound: SavedRoundSummary | null;
  sameTopicLast: SavedRoundSummary | null;
  openingPrefix: string | null;
  promptSummary: string;
  evolutionNote: string | null;
}

function normKey(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeAvg(verdict: JudgeVerdict): number {
  if (!verdict.scorecard?.length) return 0;
  const sum = verdict.scorecard.reduce((acc, row) => acc + (Number(row.userScore) || 0), 0);
  return Math.round(sum / verdict.scorecard.length);
}

function getDimScore(verdict: JudgeVerdict, name: string): number {
  const row = verdict.scorecard.find((s) => normKey(s.dimension) === normKey(name));
  return Math.round(Number(row?.userScore) || 0);
}

export function loadSessionMemory(): SessionMemory {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { rounds: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { rounds: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rounds)) return { rounds: [] };
    const rounds: SavedRoundSummary[] = parsed.rounds
      .filter((r: unknown): r is SavedRoundSummary => Boolean(r && typeof r === 'object' && typeof (r as SavedRoundSummary).topic === 'string'))
      .slice(-MAX_SAVED_ROUNDS);
    return { rounds };
  } catch {
    return { rounds: [] };
  }
}

export function clearSessionMemory(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora bloqueio de armazenamento.
  }
}

export function recordRoundMemory(config: RoundConfig, verdict: JudgeVerdict): SessionMemory {
  const current = loadSessionMemory();
  const reviews = verdict.turnReviews ?? [];
  // Ignora rodadas vazias para não poluir o histórico com 0/0.
  if (reviews.length === 0 && computeAvg(verdict) === 0) {
    return current;
  }

  const fallacyLabels: string[] = [];
  const themeSet = new Set<string>();
  for (const r of reviews) {
    if (r.category === 'falacia' || r.category === 'desvio') {
      const label = r.tags.find((t) => t !== 'Falácia' && t !== 'Desvio') || r.tags[0];
      if (label && !fallacyLabels.includes(label) && fallacyLabels.length < 4) {
        fallacyLabels.push(label);
      }
    }
    if (r.sourceRef) {
      const cleanTheme = r.sourceRef.replace(/^Guia\s*·\s*/i, '').trim();
      if (cleanTheme) themeSet.add(cleanTheme);
    }
  }

  const summary: SavedRoundSummary = {
    topic: config.topic.slice(0, 120),
    userStance: config.userStance.slice(0, 80),
    winner: verdict.winner,
    avgScore: computeAvg(verdict),
    scores: {
      logic: getDimScore(verdict, 'Lógica'),
      evidence: getDimScore(verdict, 'Evidência'),
      persuasion: getDimScore(verdict, 'Persuasão'),
      composure: getDimScore(verdict, 'Firmeza'),
    },
    acertos: verdict.stats?.acertos ?? reviews.filter((r) => r.category === 'acerto').length,
    falacias: verdict.stats?.falacias ?? reviews.filter((r) => r.category === 'falacia' || r.category === 'desvio').length,
    acordos: verdict.stats?.acordos ?? reviews.filter((r) => r.category === 'acordo').length,
    topUserQuote: String(verdict.spiciestExchange?.userQuote || '').slice(0, 110),
    fallacyLabels,
    themes: Array.from(themeSet).slice(0, 5),
    playedAt: Date.now(),
  };

  const next: SessionMemory = {
    rounds: [...current.rounds, summary].slice(-MAX_SAVED_ROUNDS),
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignora erro de cota.
    }
  }
  return next;
}

function outcomeTextPt(winner: Winner): string {
  if (winner === 'USER') return 'você levou a melhor';
  if (winner === 'GEMINI') return 'eu levei vantagem';
  return 'terminou empatado';
}

export function buildCrossRoundContext(
  memory: SessionMemory,
  target?: { topic?: string; userStance?: string },
): CrossRoundContext {
  const rounds = memory.rounds || [];
  const totalRounds = rounds.length;
  const wins = rounds.filter((r) => r.winner === 'USER').length;
  const losses = rounds.filter((r) => r.winner === 'GEMINI').length;
  const draws = rounds.filter((r) => r.winner === 'DRAW').length;
  const avgAll = totalRounds > 0
    ? Math.round(rounds.reduce((acc, r) => acc + r.avgScore, 0) / totalRounds)
    : 0;
  const bestAvg = totalRounds > 0 ? Math.max(...rounds.map((r) => r.avgScore)) : 0;

  let zeroFallacyStreak = 0;
  for (let i = rounds.length - 1; i >= 0; i -= 1) {
    if (rounds[i].falacias === 0) zeroFallacyStreak += 1;
    else break;
  }

  const lastRound = totalRounds > 0 ? rounds[rounds.length - 1] : null;
  const targetTopicNorm = normKey(target?.topic || '');
  const targetStanceNorm = normKey(target?.userStance || '');

  const sameTopicLast = targetTopicNorm
    ? [...rounds].reverse().find((r) => normKey(r.topic) === targetTopicNorm) || null
    : null;
  const isRematch = Boolean(sameTopicLast && normKey(sameTopicLast.userStance) === targetStanceNorm);
  const isSideSwap = Boolean(sameTopicLast && normKey(sameTopicLast.userStance) !== targetStanceNorm);

  let openingPrefix: string | null = null;
  if (isSideSwap && sameTopicLast) {
    openingPrefix = `Boa, agora você trocou de lado em "${target?.topic}"! Na rodada passada você defendeu o contrário e ${outcomeTextPt(sameTopicLast.winner)}.`;
  } else if (isRematch && sameTopicLast) {
    openingPrefix = `Revanche em "${target?.topic}"! Da última vez ${outcomeTextPt(sameTopicLast.winner)} (${sameTopicLast.avgScore} pts de média).`;
  } else if (totalRounds >= 1 && lastRound) {
    openingPrefix = `Bom te ver de volta (rodada ${totalRounds + 1})! Na última a gente debateu "${lastRound.topic}".`;
  }

  const summaryParts: string[] = [];
  if (totalRounds > 0) {
    summaryParts.push(
      `Histórico entre rodadas: ${totalRounds} ${totalRounds === 1 ? 'rodada' : 'rodadas'} (${wins}V/${draws}E/${losses}D, média ${avgAll}, recorde ${bestAvg}).`,
    );
    const visitedThemes = Array.from(new Set(rounds.flatMap((r) => r.themes))).slice(0, 6);
    if (visitedThemes.length > 0) {
      summaryParts.push(`Temas que este usuário já debateu em rodadas anteriores: ${visitedThemes.join(', ')}.`);
    }
    const fallacyFreq = new Map<string, number>();
    for (const r of rounds) {
      for (const fl of r.fallacyLabels) {
        fallacyFreq.set(fl, (fallacyFreq.get(fl) || 0) + 1);
      }
    }
    const recurring = [...fallacyFreq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([name]) => name);
    if (recurring.length > 0) {
      summaryParts.push(`Pontos de atenção recorrentes do usuário: ${recurring.join(', ')}.`);
    }
    if (isSideSwap) {
      summaryParts.push('Atenção: o usuário trocou de lado em relação à última vez neste mesmo tema.');
    } else if (isRematch && sameTopicLast?.topUserQuote) {
      summaryParts.push(`Na última rodada neste tema, o argumento mais forte do usuário foi: "${sameTopicLast.topUserQuote}".`);
    }
  }

  return {
    totalRounds,
    wins,
    losses,
    draws,
    avgAll,
    bestAvg,
    zeroFallacyStreak,
    isRematch,
    isSideSwap,
    lastRound,
    sameTopicLast,
    openingPrefix,
    promptSummary: summaryParts.join('\n'),
    evolutionNote: null,
  };
}

export function buildEvolutionNote(
  previousMemory: SessionMemory,
  currentVerdict: JudgeVerdict,
): string | null {
  const prevRounds = previousMemory.rounds || [];
  if (prevRounds.length === 0) return null;
  const prev = prevRounds[prevRounds.length - 1];
  const curAvg = computeAvg(currentVerdict);
  if (curAvg === 0) return null;

  const delta = curAvg - prev.avgScore;
  const notes: string[] = [];
  if (delta > 0) {
    notes.push(`+${delta} pts de média em relação à rodada anterior`);
  } else if (delta < 0) {
    notes.push(`${delta} pts de média em relação à rodada anterior`);
  } else {
    notes.push(`Média estável (${curAvg} pts)`);
  }

  const prevBest = Math.max(...prevRounds.map((r) => r.avgScore));
  if (curAvg > prevBest) {
    notes.push('novo recorde pessoal');
  }

  const curFalacias = currentVerdict.stats?.falacias ?? currentVerdict.turnReviews?.filter((r) => r.category === 'falacia' || r.category === 'desvio').length ?? 0;
  let prevCleanStreak = 0;
  for (let i = prevRounds.length - 1; i >= 0; i -= 1) {
    if (prevRounds[i].falacias === 0) prevCleanStreak += 1;
    else break;
  }
  if (curFalacias === 0 && prevCleanStreak >= 1) {
    notes.push(`${prevCleanStreak + 1} rodadas seguidas sem falácias`);
  } else if (curFalacias === 0 && prev.falacias > 0) {
    notes.push('zerou as falácias nesta rodada');
  }

  return notes.join(' · ');
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Formatação de relógio, slugs de arquivo e exportação em Markdown em português.

/**
 * Formats non-negative seconds as M:SS (tabular display).
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatClock(totalSeconds) {
  const num = Number(totalSeconds);
  if (!Number.isFinite(num) || num <= 0) return '0:00';
  const clamped = num < 1 ? 1 : Math.floor(num);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Produces a clean lowercase ASCII filename slug from a debate topic.
 * @param {string} topic
 * @returns {string}
 */
export function slugifyTopic(topic) {
  const slug = String(topic ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  return slug || 'rodada';
}

/** @param {string} topic */
export function verdictCardFilename(topic) {
  return `debata-com-um-vegano-veredito-${slugifyTopic(topic)}.png`;
}

/**
 * @param {string} topic
 * @param {'mp4' | 'webm'} [ext]
 */
export function verdictVideoFilename(topic, ext = 'mp4') {
  return `debata-com-um-vegano-clipe-${slugifyTopic(topic)}.${ext}`;
}

/** @param {string} topic */
export function audioClipFilename(topic) {
  return `debata-com-um-vegano-audio-${slugifyTopic(topic)}.wav`;
}

/** @param {string} topic */
export function notesFilename(topic) {
  return `debata-com-um-vegano-notas-${slugifyTopic(topic)}.md`;
}

/**
 * Computes the final scorecard seam ratio (0.15 to 0.85) representing the
 * user's share of total points across the 4 dimensions.
 * @param {Array<{ userScore: number; geminiScore: number }>} scorecard
 * @returns {number}
 */
export function computeScorecardSeam(scorecard) {
  if (!Array.isArray(scorecard) || scorecard.length === 0) return 0.5;
  let userTotal = 0;
  let geminiTotal = 0;
  for (const row of scorecard) {
    userTotal += Math.max(0, Number(row.userScore) || 0);
    geminiTotal += Math.max(0, Number(row.geminiScore) || 0);
  }
  const sum = userTotal + geminiTotal;
  if (sum <= 0) return 0.5;
  return Math.max(0.15, Math.min(0.85, userTotal / sum));
}

/**
 * Formats the verdict and coaching notes as clean Markdown in Portuguese.
 */
export function formatVerdictMarkdown(verdict, meta) {
  const winnerLabel =
    verdict.winner === 'USER'
      ? 'Você venceu'
      : verdict.winner === 'GEMINI'
        ? 'A IA vegana venceu'
        : 'Empate técnico';

  const lines = [
    `# Debata com um vegano!: ${meta.topic}`,
    '',
    `**Resultado:** ${winnerLabel} (${verdict.headline})`,
    `**Lados:** Você (${meta.userStance}) vs. IA Vegana (${meta.geminiStance})`,
    '',
    verdict.ruling,
    '',
    '## Placar por critério',
    '',
    '| Critério | Você | IA Vegana | Observação |',
    '| --- | ---: | ---: | --- |',
    ...verdict.scorecard.map(
      (row) => `| ${row.dimension} | ${row.userScore} | ${row.geminiScore} | ${row.note} |`,
    ),
    '',
    '## Trecho mais quente',
    '',
    `> "${verdict.spiciestExchange.userQuote}" (Você, ${formatClock(verdict.spiciestExchange.startSec)})`,
    '',
    `> "${verdict.spiciestExchange.geminiQuote}" (IA Vegana, ${formatClock(verdict.spiciestExchange.endSec)})`,
    '',
    '## Onde seu argumento abriu brecha',
    '',
    ...(verdict.cracks.length > 0
      ? verdict.cracks.map(
          (crack) => `- **${formatClock(crack.timestampSec)}** ${crack.moment} Réplica: ${crack.counter}`,
        )
      : ['- Nenhuma brecha grave registrada nesta rodada.']),
    '',
    '## Pontos para levar para o debate real',
    '',
    ...(verdict.talkingPoints.length > 0
      ? verdict.talkingPoints.map((pt) => `- ${pt}`)
      : ['- Faça mais trocas faladas para gerar pontos de argumentação.']),
    ...(Array.isArray(verdict.turnReviews) && verdict.turnReviews.length > 0
      ? [
          '',
          '## Revisão fala por fala',
          '',
          ...verdict.turnReviews.map((item) => {
            const tags = item.tags?.length ? item.tags.join(', ') : item.category;
            return `- **${formatClock(item.timestampSec)}** [${tags}] "${item.userText}": ${item.note}`;
          }),
        ]
      : []),
    '',
    '---',
    'Base de referência aberta: Guia Pelos Animais (https://pelosanimais.biblioverse.org).',
    '',
  ];

  return lines.join('\n');
}

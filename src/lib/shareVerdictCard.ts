/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { JudgeVerdict, RoundConfig } from '../types';
import { verdictCardFilename } from './export';

export type ShareCardFormat = 'stories' | 'feed';

export const SHARE_CARD_SIZES: Record<ShareCardFormat, { width: number; height: number; label: string; hint: string }> = {
  stories: {
    width: 1080,
    height: 1920,
    label: 'Stories 9:16',
    hint: 'Imagem vertical 9:16 (1080×1920) para Instagram Stories e Status do WhatsApp',
  },
  feed: {
    width: 1080,
    height: 1080,
    label: 'WhatsApp 1:1',
    hint: 'Imagem quadrada 1:1 (1080×1080) para grupos do WhatsApp e feed',
  },
};

const PALETTE = {
  paper: '#fcfaf5',
  sand: '#f4f1e3',
  card: '#ffffff',
  forest: '#0a3703',
  ink: '#173300',
  muted: '#4f6346',
  line: '#dcdac6',
  yellow: '#ffeb5b',
  winUser: '#1f7a5c',
  sage: '#d8eebd',
  terracotta: '#c04f1c',
  terraSoft: '#fde2d3',
  terraInk: '#8a2f05',
  goldSoft: '#fffad4',
};

const DISPLAY_FONT = "'Mozilla Headline', Georgia, system-ui, sans-serif";
const BODY_FONT = "'Inter', system-ui, -apple-system, sans-serif";
const MONO_FONT = "'JetBrains Mono', ui-monospace, Consolas, monospace";

export async function ensureShareCardFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`700 48px ${DISPLAY_FONT}`),
        document.fonts.load(`800 32px ${BODY_FONT}`),
        document.fonts.load(`600 24px ${BODY_FONT}`),
        document.fonts.load(`700 24px ${MONO_FONT}`),
      ]),
      new Promise<void>((resolve) => window.setTimeout(resolve, 1800)),
    ]);
  } catch {
    // Segue com fallback de sistema se fontes ainda não estiverem prontas.
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] = ellipsize(ctx, last, maxWidth);
        return lines;
      }
      current = word;
    }
  }

  if (current) {
    if (lines.length >= maxLines) {
      lines[maxLines - 1] = ellipsize(ctx, `${lines[maxLines - 1]} ${current}`, maxWidth);
    } else {
      lines.push(current);
    }
  }
  return lines;
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  let out = text.replace(/[\s.,;:!?-]+$/, '');
  while (out.length > 0 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1).trimEnd();
  }
  return out ? `${out}…` : '…';
}

function drawTextLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
): number {
  let cursor = y;
  for (const line of lines) {
    ctx.fillText(line, x, cursor);
    cursor += lineHeight;
  }
  return cursor;
}

function getWinnerTheme(winner: JudgeVerdict['winner']) {
  if (winner === 'USER') {
    return {
      label: 'VOCÊ VENCEU',
      accentBg: PALETTE.sage,
      accentText: PALETTE.winUser,
      bannerBg: PALETTE.winUser,
      bannerText: '#ffffff',
      shadow: PALETTE.winUser,
    };
  }
  if (winner === 'GEMINI') {
    return {
      label: 'A IA VENCEU',
      accentBg: PALETTE.terraSoft,
      accentText: PALETTE.terraInk,
      bannerBg: PALETTE.terracotta,
      bannerText: '#ffffff',
      shadow: PALETTE.terracotta,
    };
  }
  return {
    label: 'EMPATE TÉCNICO',
    accentBg: PALETTE.goldSoft,
    accentText: PALETTE.ink,
    bannerBg: PALETTE.yellow,
    bannerText: PALETTE.ink,
    shadow: PALETTE.forest,
  };
}

function drawScorecardBlock(
  ctx: CanvasRenderingContext2D,
  verdict: JudgeVerdict,
  x: number,
  y: number,
  width: number,
  compact: boolean,
): number {
  const rowGap = compact ? 18 : 28;
  const barH = compact ? 18 : 22;
  const padX = compact ? 28 : 36;
  const padY = compact ? 24 : 34;
  const headerH = compact ? 38 : 44;
  const rowH = (compact ? 28 : 34) + barH;
  const cardH = padY * 2 + headerH + verdict.scorecard.length * rowH + (verdict.scorecard.length - 1) * rowGap;

  // Sombra editorial chapada
  drawRoundedRect(ctx, x + 8, y + 8, width, cardH, 26);
  ctx.fillStyle = PALETTE.yellow;
  ctx.fill();

  drawRoundedRect(ctx, x, y, width, cardH, 26);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();

  const innerX = x + padX;
  const innerW = width - padX * 2;
  const labelW = compact ? 185 : 210;
  const numW = compact ? 58 : 66;
  const barGap = 14;
  const barW = innerW - labelW - numW * 2 - barGap * 2;
  const barX = innerX + labelW + numW + barGap;

  // Cabeçalho
  ctx.textBaseline = 'middle';
  const headY = y + padY + headerH / 2 - 4;
  ctx.font = `700 ${compact ? 18 : 20}px ${MONO_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.fillText('PLACAR DA RODADA', innerX, headY);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.winUser;
  ctx.fillText('VOCÊ', barX - barGap - numW / 2, headY);
  ctx.fillStyle = PALETTE.terraInk;
  ctx.fillText('IA', barX + barW + barGap + numW / 2, headY);

  // Linha divisória
  ctx.beginPath();
  ctx.moveTo(innerX, y + padY + headerH - 4);
  ctx.lineTo(innerX + innerW, y + padY + headerH - 4);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.line;
  ctx.stroke();

  let rowY = y + padY + headerH + 16;
  for (const row of verdict.scorecard) {
    const labelCenterY = rowY + (compact ? 12 : 14);
    ctx.textAlign = 'left';
    ctx.font = `700 ${compact ? 25 : 29}px ${BODY_FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(row.dimension, innerX, labelCenterY);

    ctx.font = `800 ${compact ? 26 : 30}px ${MONO_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.winUser;
    ctx.fillText(String(row.userScore), innerX + labelW + numW, labelCenterY);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.terraInk;
    ctx.fillText(String(row.geminiScore), barX + barW + barGap, labelCenterY);

    // Barra dupla centralizada
    const halfW = (barW - 4) / 2;
    const midX = barX + halfW + 2;
    const barTop = labelCenterY - barH / 2;

    drawRoundedRect(ctx, barX, barTop, halfW, barH, 9);
    ctx.fillStyle = PALETTE.sand;
    ctx.fill();
    const uFill = Math.max(0, Math.min(1, row.userScore / 100)) * halfW;
    if (uFill > 2) {
      drawRoundedRect(ctx, barX + halfW - uFill, barTop, uFill, barH, 9);
      ctx.fillStyle = PALETTE.winUser;
      ctx.fill();
    }

    drawRoundedRect(ctx, midX + 2, barTop, halfW, barH, 9);
    ctx.fillStyle = PALETTE.sand;
    ctx.fill();
    const gFill = Math.max(0, Math.min(1, row.geminiScore / 100)) * halfW;
    if (gFill > 2) {
      drawRoundedRect(ctx, midX + 2, barTop, gFill, barH, 9);
      ctx.fillStyle = PALETTE.terracotta;
      ctx.fill();
    }

    // Marcador central
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(midX - 1.5, barTop - 4, 3, barH + 8);

    rowY += rowH + rowGap;
  }

  return y + cardH;
}

export function renderShareVerdictCard(
  canvas: HTMLCanvasElement,
  params: {
    format: ShareCardFormat;
    verdict: JudgeVerdict;
    config: RoundConfig;
  },
): void {
  const { format, verdict, config } = params;
  const { width, height } = SHARE_CARD_SIZES[format];
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const isStories = format === 'stories';
  const theme = getWinnerTheme(verdict.winner);
  const padX = isStories ? 76 : 64;
  const contentW = width - padX * 2;

  // Fundo creme editorial
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, width, height);

  // Moldura externa sutil no estilo impresso
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.line;
  drawRoundedRect(ctx, 24, 24, width - 48, height - 48, 34);
  ctx.stroke();

  // Faixa superior de identidade
  const topBarH = isStories ? 124 : 96;
  ctx.fillStyle = PALETTE.forest;
  drawRoundedRect(ctx, 24, 24, width - 48, topBarH, 32);
  ctx.fill();
  ctx.fillRect(24, 24 + topBarH - 32, width - 48, 32);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `800 ${isStories ? 34 : 28}px ${DISPLAY_FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('DEBATA COM UM VEGANO!', padX, 24 + topBarH / 2);

  ctx.textAlign = 'right';
  ctx.font = `700 ${isStories ? 22 : 19}px ${MONO_FONT}`;
  ctx.fillStyle = PALETTE.yellow;
  ctx.fillText('1:45', width - padX, 24 + topBarH / 2);

  // Banner do vencedor
  let cursorY = 24 + topBarH + (isStories ? 64 : 38);
  const bannerH = isStories ? 68 : 54;
  ctx.font = `800 ${isStories ? 30 : 24}px ${MONO_FONT}`;
  const bannerTextW = ctx.measureText(theme.label).width;
  const bannerW = Math.min(contentW, bannerTextW + (isStories ? 64 : 52));
  drawRoundedRect(ctx, padX + 5, cursorY + 5, bannerW, bannerH, 14);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();
  drawRoundedRect(ctx, padX, cursorY, bannerW, bannerH, 14);
  ctx.fillStyle = theme.bannerBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.bannerText;
  ctx.fillText(theme.label, padX + (isStories ? 32 : 26), cursorY + bannerH / 2 + 1);

  cursorY += bannerH + (isStories ? 42 : 26);

  // Manchete principal
  ctx.textBaseline = 'top';
  ctx.font = `800 ${isStories ? 68 : 48}px ${DISPLAY_FONT}`;
  ctx.fillStyle = PALETTE.forest;
  const headlineLines = wrapText(ctx, verdict.headline, contentW, 2);
  cursorY = drawTextLines(ctx, headlineLines, padX, cursorY, isStories ? 76 : 55);

  cursorY += isStories ? 22 : 12;

  // Tema da rodada
  ctx.font = `600 ${isStories ? 30 : 23}px ${BODY_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  const topicLines = wrapText(ctx, `Tema: ${config.topic}`, contentW, isStories ? 2 : 1);
  cursorY = drawTextLines(ctx, topicLines, padX, cursorY, isStories ? 40 : 30);

  cursorY += isStories ? 42 : 24;

  // Resumo rápido de acertos / falácias / acordos
  const acertos = verdict.stats?.acertos ?? verdict.turnReviews?.filter((r) => r.category === 'acerto').length ?? 0;
  const falacias =
    verdict.stats?.falacias ??
    verdict.turnReviews?.filter((r) => r.category === 'falacia' || r.category === 'desvio').length ??
    verdict.cracks.length;
  const acordos = verdict.stats?.acordos ?? verdict.turnReviews?.filter((r) => r.category === 'acordo').length ?? 0;

  ctx.textBaseline = 'middle';
  ctx.font = `700 ${isStories ? 24 : 20}px ${MONO_FONT}`;
  const statStripY = cursorY + (isStories ? 18 : 12);
  const statItems = [
    { label: `${acertos} ${acertos === 1 ? 'ACERTO' : 'ACERTOS'}`, color: PALETTE.winUser },
    { label: `${falacias} ${falacias === 1 ? 'FALÁCIA/DESVIO' : 'FALÁCIAS/DESVIOS'}`, color: PALETTE.terraInk },
    { label: `${acordos} ${acordos === 1 ? 'ACORDO' : 'ACORDOS'}`, color: PALETTE.ink },
  ];
  let statX = padX;
  statItems.forEach((item, idx) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = item.color;
    ctx.fillText(item.label, statX, statStripY);
    statX += ctx.measureText(item.label).width;
    if (idx < statItems.length - 1) {
      ctx.fillStyle = PALETTE.muted;
      const sep = '  ·  ';
      ctx.fillText(sep, statX, statStripY);
      statX += ctx.measureText(sep).width;
    }
  });

  cursorY += isStories ? 64 : 44;

  // Cartão de placar dos 4 eixos
  cursorY = drawScorecardBlock(ctx, verdict, padX, cursorY, contentW, !isStories);

  // Melhor troca (destaque completo em 9:16, compacto em 1:1)
  const footerTop = height - (isStories ? 132 : 98);
  const quoteSpace = footerTop - cursorY - (isStories ? 56 : 26);

  if (quoteSpace >= (isStories ? 260 : 120)) {
    const boxY = cursorY + (isStories ? 42 : 24);
    const boxH = Math.min(isStories ? 420 : quoteSpace - 10, quoteSpace - 12);

    drawRoundedRect(ctx, padX, boxY, contentW, boxH, 24);
    ctx.fillStyle = PALETTE.sand;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();

    const qPad = isStories ? 34 : 24;
    let qY = boxY + qPad;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.font = `700 ${isStories ? 20 : 17}px ${MONO_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('MELHOR TROCA DA RODADA', padX + qPad, qY);
    qY += isStories ? 42 : 30;

    const innerQW = contentW - qPad * 2;
    ctx.font = `700 ${isStories ? 28 : 21}px ${BODY_FONT}`;
    ctx.fillStyle = PALETTE.winUser;
    const userLabel = `Você: `;
    const userLabelW = ctx.measureText(userLabel).width;
    ctx.fillText(userLabel, padX + qPad, qY);
    ctx.fillStyle = PALETTE.ink;
    const userQuoteLines = wrapText(
      ctx,
      `"${verdict.spiciestExchange.userQuote}"`,
      innerQW - userLabelW,
      isStories ? 3 : 2,
    );
    qY = drawTextLines(ctx, userQuoteLines, padX + qPad + userLabelW, qY, isStories ? 38 : 28);

    if (isStories || boxH > 155) {
      qY += isStories ? 24 : 12;
      ctx.font = `700 ${isStories ? 26 : 19}px ${BODY_FONT}`;
      ctx.fillStyle = PALETTE.terraInk;
      const aiLabel = `IA: `;
      const aiLabelW = ctx.measureText(aiLabel).width;
      ctx.fillText(aiLabel, padX + qPad, qY);
      ctx.fillStyle = PALETTE.ink;
      const maxAiLines = isStories ? Math.max(2, Math.floor((boxY + boxH - qPad - qY) / 36)) : 2;
      const aiLines = wrapText(
        ctx,
        `"${verdict.spiciestExchange.geminiQuote}"`,
        innerQW - aiLabelW,
        Math.min(isStories ? 4 : 2, maxAiLines),
      );
      drawTextLines(ctx, aiLines, padX + qPad + aiLabelW, qY, isStories ? 36 : 26);
    }
  }

  // Rodapé limpo com única fonte oficial
  ctx.beginPath();
  ctx.moveTo(padX, footerTop);
  ctx.lineTo(width - padX, footerTop);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.line;
  ctx.stroke();

  const footMidY = footerTop + (height - 24 - footerTop) / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `700 ${isStories ? 24 : 20}px ${MONO_FONT}`;
  ctx.fillStyle = PALETTE.forest;
  ctx.fillText('debatecomvegano.biblioverse.org', padX, footMidY);

  ctx.textAlign = 'right';
  ctx.font = `600 ${isStories ? 22 : 18}px ${BODY_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Guia Pelos Animais', width - padX, footMidY);
}

async function renderShareCardBlob(
  format: ShareCardFormat,
  verdict: JudgeVerdict,
  config: RoundConfig,
): Promise<Blob> {
  await ensureShareCardFontsLoaded();
  const canvas = document.createElement('canvas');
  renderShareVerdictCard(canvas, { format, verdict, config });
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );
  if (!blob) throw new Error('Não foi possível gerar a imagem PNG.');
  return blob;
}

function buildShareFilename(topic: string, format: ShareCardFormat): string {
  const base = verdictCardFilename(topic).replace(/\.png$/i, '');
  return `${base}-${format === 'stories' ? '9x16' : '1x1'}.png`;
}

export async function downloadShareVerdictPng(
  format: ShareCardFormat,
  verdict: JudgeVerdict,
  config: RoundConfig,
): Promise<void> {
  const blob = await renderShareCardBlob(format, verdict, config);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildShareFilename(config.topic, format);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareShareVerdictPng(
  format: ShareCardFormat,
  verdict: JudgeVerdict,
  config: RoundConfig,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderShareCardBlob(format, verdict, config);
  const filename = buildShareFilename(config.topic, format);
  const file = new File([blob], filename, { type: 'image/png' });
  const shareText = `${verdict.headline}: "${config.topic}". Teste seus argumentos em debatecomvegano.biblioverse.org`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const canShareFiles =
      typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;
    if (canShareFiles) {
      try {
        await navigator.share({
          files: [file],
          title: 'Debata com um vegano!',
          text: shareText.replace(/\s*\u2014\s*/g, ': '),
        });
        return 'shared';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return 'cancelled';
        }
        // Se falhar o share nativo, baixa o PNG como fallback seguro.
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

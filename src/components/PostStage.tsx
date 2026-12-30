/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatClock,
  formatVerdictMarkdown,
  notesFilename,
} from '../lib/export';
import {
  downloadShareVerdictPng,
  ensureShareCardFontsLoaded,
  renderShareVerdictCard,
  SHARE_CARD_SIZES,
  shareShareVerdictPng,
  type ShareCardFormat,
} from '../lib/shareVerdictCard';
import type {
  HighlightAudioClip,
  JudgeVerdict,
  RoundConfig,
  TurnReviewCategory,
} from '../types';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ShareIcon,
  SwapIcon,
} from './Icons';

interface PostStageProps {
  config: RoundConfig;
  verdict: JudgeVerdict | null;
  verdictSource?: 'ai' | 'local' | null;
  evolutionNote?: string | null;
  loading: boolean;
  error: string | null;
  keyError?: boolean;
  highlightClip?: HighlightAudioClip | null;
  onRetryJudge: () => void;
  onChangeApiKey?: () => void;
  onRematch: () => void;
  onSwapAndRematch: () => void;
  onNewTopic: () => void;
}

type ReviewFilter = 'todas' | 'acertos' | 'falacias' | 'acordos';

const VERDICT_LOADING_STEPS: Array<{
  headline: string;
  detail: string;
  cardNote: string;
}> = [
  {
    headline: 'Revisando a rodada…',
    detail: 'Relendo cada fala, argumento e resposta registrada.',
    cardNote: 'Separando acertos, falácias e acordos…',
  },
  {
    headline: 'Avaliando os dois lados…',
    detail: 'Comparando lógica, evidência, persuasão e firmeza lado a lado.',
    cardNote: 'Preparando o placar final…',
  },
  {
    headline: 'Apontando brechas e acertos…',
    detail: 'Montando a revisão fala por fala para o seu relatório.',
    cardNote: 'Desenhando seu cartão para compartilhar…',
  },
  {
    headline: 'Finalizando o veredito…',
    detail: 'Concluindo o resumo, os pontos práticos e a imagem PNG.',
    cardNote: 'Quase pronto para baixar ou mandar no WhatsApp…',
  },
];

const LOADING_STEP_INTERVAL_MS = 2400;

function categoryLabel(category: TurnReviewCategory): string {
  switch (category) {
    case 'acerto':
      return 'Acerto';
    case 'acordo':
      return 'Acordo';
    case 'falacia':
      return 'Falácia';
    case 'desvio':
      return 'Desvio';
    case 'curta':
      return 'Curta';
    case 'confusa':
      return 'Esclarecimento';
    case 'repeticao':
      return 'Repetição';
    default:
      return 'Observação';
  }
}

export function PostStage({
  config,
  verdict,
  verdictSource,
  evolutionNote,
  loading,
  error,
  keyError,
  onRetryJudge,
  onChangeApiKey,
  onRematch,
  onSwapAndRematch,
  onNewTopic,
}: PostStageProps) {
  const [revealed, setRevealed] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [cardFormat, setCardFormat] = useState<ShareCardFormat>('stories');
  const [shareBusy, setShareBusy] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('todas');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setReviewFilter('todas');
    setShareNote(null);
    setExportError(null);
  }, [verdict]);

  // Renderiza prévia nítida do cartão de resultado em 9:16 ou 1:1.
  useEffect(() => {
    if (loading || error || !verdict) return;
    let cancelled = false;

    const paint = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      renderShareVerdictCard(canvas, {
        format: cardFormat,
        verdict,
        config,
      });
    };

    paint();
    void ensureShareCardFontsLoaded().then(() => {
      if (!cancelled) paint();
    });

    return () => {
      cancelled = true;
    };
  }, [loading, error, verdict, config, cardFormat]);

  useEffect(() => {
    if (!verdict) {
      setRevealed(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setRevealed(true));
    return () => window.cancelAnimationFrame(raf);
  }, [verdict]);

  useEffect(() => {
    if (!loading) {
      setLoadingStepIdx(0);
      return;
    }
    setLoadingStepIdx(0);
    const id = window.setInterval(() => {
      setLoadingStepIdx((prev) => (prev + 1) % VERDICT_LOADING_STEPS.length);
    }, LOADING_STEP_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [loading]);

  const turnReviews = verdict?.turnReviews ?? [];

  const filterCounts = useMemo(() => {
    const acertos = turnReviews.filter((r) => r.category === 'acerto').length;
    const falacias = turnReviews.filter(
      (r) => r.category === 'falacia' || r.category === 'desvio',
    ).length;
    const acordos = turnReviews.filter((r) => r.category === 'acordo').length;
    return { todas: turnReviews.length, acertos, falacias, acordos };
  }, [turnReviews]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === 'acertos') {
      return turnReviews.filter((r) => r.category === 'acerto');
    }
    if (reviewFilter === 'falacias') {
      return turnReviews.filter(
        (r) => r.category === 'falacia' || r.category === 'desvio',
      );
    }
    if (reviewFilter === 'acordos') {
      return turnReviews.filter((r) => r.category === 'acordo');
    }
    return turnReviews;
  }, [turnReviews, reviewFilter]);

  const handleCopyNotes = async () => {
    if (!verdict) return;
    const md = formatVerdictMarkdown(verdict, {
      topic: config.topic,
      userStance: config.userStance,
      geminiStance: config.geminiStance,
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard indisponível neste contexto.
    }
  };

  const handleDownloadMarkdown = () => {
    if (!verdict) return;
    const md = formatVerdictMarkdown(verdict, {
      topic: config.topic,
      userStance: config.userStance,
      geminiStance: config.geminiStance,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = notesFilename(config.topic);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleShareCard = async () => {
    if (!verdict || shareBusy) return;
    setShareBusy(true);
    setExportError(null);
    setShareNote(null);
    try {
      const outcome = await shareShareVerdictPng(cardFormat, verdict, config);
      if (outcome === 'shared') {
        setShareNote('Imagem compartilhada!');
      } else if (outcome === 'downloaded') {
        setShareNote('PNG salvo no dispositivo para enviar no WhatsApp ou Instagram.');
      }
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Não foi possível compartilhar a imagem.',
      );
    } finally {
      setShareBusy(false);
    }
  };

  const handleDownloadCardPng = async () => {
    if (!verdict || shareBusy) return;
    setShareBusy(true);
    setExportError(null);
    setShareNote(null);
    try {
      await downloadShareVerdictPng(cardFormat, verdict, config);
      setShareNote(`PNG ${cardFormat === 'stories' ? '9:16' : '1:1'} baixado.`);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Não foi possível baixar o cartão em PNG.',
      );
    } finally {
      setShareBusy(false);
    }
  };

  if (loading) {
    const activeStep = VERDICT_LOADING_STEPS[loadingStepIdx];
    return (
      <div className="stage-enter post-stage" aria-busy="true">
        <div className="verdict-model-row">
          <span>Avaliando a rodada</span>
          <span className="meta-sep" aria-hidden="true">·</span>
          <span className="loading-step-counter" aria-hidden="true">
            {loadingStepIdx + 1} / {VERDICT_LOADING_STEPS.length}
          </span>
        </div>
        <h1
          key={`headline-${loadingStepIdx}`}
          className="display-h1 verdict-h1 is-draw loading-status-swap"
          aria-live="polite"
        >
          {activeStep.headline}
        </h1>
        <p key={`detail-${loadingStepIdx}`} className="loading-status-detail loading-status-swap">
          {activeStep.detail}
        </p>
        <div className="loading-ruling">
          <div className="loading-line" style={{ width: '92%' }} />
          <div className="loading-line" style={{ width: '68%' }} />
        </div>

        <div className="post-top-grid is-loading">
          <section className="scorecard-col" aria-label="Carregando placar">
            <div className="scorecard-header">
              <span />
              <span className="score-col-label is-you">Você</span>
              <span />
              <span className="score-col-label is-gemini">IA Vegana</span>
            </div>
            {['Lógica', 'Evidência', 'Persuasão', 'Firmeza'].map((dim) => (
              <div key={dim} className="scorecard-row">
                <div className="scorecard-main">
                  <span className="score-dim">{dim}</span>
                  <span className="loading-line score-loading-bar" />
                </div>
              </div>
            ))}
          </section>

          <section className="highlight-panel" aria-label="Preparando cartão de resultado">
            <h2 className="section-h2">Cartão para compartilhar</h2>
            <p key={`card-${loadingStepIdx}`} className="loading-clip-note loading-status-swap">
              {activeStep.cardNote}
            </p>
            <div className="loading-stack">
              <div className="loading-line" style={{ width: '90%' }} />
              <div className="loading-line" style={{ width: '74%' }} />
              <div className="loading-line" style={{ width: '82%' }} />
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (error || !verdict) {
    return (
      <div className="stage-enter post-stage">
        <h1 className="display-h1 verdict-h1 is-draw">Rodada encerrada</h1>
        {keyError && onChangeApiKey ? (
          <div className="system-banner has-action post-error-banner" role="alert">
            <span>{error || 'Erro ao avaliar esta rodada.'}</span>
            <button
              type="button"
              className="secondary-btn banner-action-btn"
              onClick={onChangeApiKey}
            >
              Trocar chave API
            </button>
          </div>
        ) : (
          <p className="verdict-ruling">{error || 'Não foi possível avaliar esta rodada.'}</p>
        )}
        <div className="post-actions">
          <button type="button" className="primary-btn" onClick={onRetryJudge}>
            Avaliar novamente
          </button>
          <button type="button" className="secondary-btn" onClick={onRematch}>
            Revanche
          </button>
          <button type="button" className="text-btn post-new-topic" onClick={onNewTopic}>
            Novo tema
          </button>
        </div>
      </div>
    );
  }

  const winnerClass =
    verdict.winner === 'USER'
      ? 'is-user'
      : verdict.winner === 'GEMINI'
        ? 'is-gemini'
        : 'is-draw';

  const viralResultLabel =
    verdict.winner === 'USER'
      ? 'VOCÊ VENCEU'
      : verdict.winner === 'GEMINI'
        ? 'A IA VENCEU'
        : 'EMPATE TÉCNICO';

  const acertosCount = verdict.stats?.acertos ?? filterCounts.acertos;
  const falaciasCount = verdict.stats?.falacias ?? filterCounts.falacias;
  const acordosCount = verdict.stats?.acordos ?? filterCounts.acordos;

  const formatMeta = SHARE_CARD_SIZES[cardFormat];

  return (
    <div className="stage-enter post-stage">
      <div className="verdict-model-row">
        <span className={`viral-result-label ${winnerClass}`}>{viralResultLabel}</span>
        <span className="meta-sep" aria-hidden="true">·</span>
        <span>
          {verdictSource === 'local'
            ? 'Veredito pela base local'
            : verdictSource === 'ai'
              ? 'Veredito do juiz (IA + base)'
              : 'Veredito do juiz'}
        </span>
      </div>
      <h1 className={`display-h1 verdict-h1 ${winnerClass}`}>{verdict.headline}</h1>
      <p className="verdict-ruling">{verdict.ruling}</p>

      {turnReviews.length > 0 ? (
        <div className="verdict-stats-strip" aria-label="Resumo da rodada">
          <span className="verdict-stat-item is-acerto">
            {acertosCount} {acertosCount === 1 ? 'acerto' : 'acertos'}
          </span>
          <span className="meta-sep" aria-hidden="true">·</span>
          <span className="verdict-stat-item is-falacia">
            {falaciasCount} {falaciasCount === 1 ? 'falácia ou desvio' : 'falácias ou desvios'}
          </span>
          <span className="meta-sep" aria-hidden="true">·</span>
          <span className="verdict-stat-item is-acordo">
            {acordosCount} {acordosCount === 1 ? 'acordo' : 'acordos'}
          </span>
        </div>
      ) : null}

      {evolutionNote ? (
        <p className="verdict-evolution-note tabular">{evolutionNote}</p>
      ) : null}

      <div className="post-top-grid">
        <div className="post-main-col">
          <section className="scorecard-col" aria-label="Placar por critério">
            <div className="scorecard-header" role="row">
              <span aria-hidden="true" />
              <span className="score-col-label is-you">Você</span>
              <span aria-hidden="true" />
              <span className="score-col-label is-gemini">IA Vegana</span>
            </div>

            <div className="scorecard-rows">
              {verdict.scorecard.map((row, idx) => {
                const userWidth = revealed ? `${Math.max(0, Math.min(100, row.userScore))}%` : '0%';
                const geminiWidth = revealed ? `${Math.max(0, Math.min(100, row.geminiScore))}%` : '0%';
                const delay = `${idx * 60}ms`;

                return (
                  <div key={row.dimension} className="scorecard-row">
                    <div className="scorecard-main">
                      <span className="score-dim">{row.dimension}</span>
                      <span className="score-num is-you">{row.userScore}</span>
                      <div className="dual-bar" aria-hidden="true">
                        <div className="dual-bar-half is-left">
                          <div
                            className="dual-bar-fill is-you"
                            style={{ width: userWidth, transitionDelay: delay }}
                          />
                        </div>
                        <span className="dual-bar-mid" />
                        <div className="dual-bar-half is-right">
                          <div
                            className="dual-bar-fill is-gemini"
                            style={{ width: geminiWidth, transitionDelay: delay }}
                          />
                        </div>
                      </div>
                      <span className="score-num is-gemini">{row.geminiScore}</span>
                    </div>
                    <p className="score-note">{row.note}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            className="post-section is-cracks"
            aria-label={verdict.winner === 'USER' ? 'Pontos para aprofundar ainda mais' : 'Onde seu argumento abriu brecha'}
          >
            <h2 className="section-h2">
              {verdict.winner === 'USER'
                ? 'Pontos para aprofundar ainda mais'
                : 'Onde seu argumento abriu brecha'}
            </h2>
            {verdict.cracks.length > 0 ? (
              <div className="cracks-list">
                {verdict.cracks.map((crack, index) => (
                  <div key={`${crack.timestampSec}-${index}`} className="crack-row">
                    <span className="crack-time tabular">{formatClock(crack.timestampSec)}</span>
                    <div className="crack-body">
                      <p className="crack-moment">{crack.moment}</p>
                      <p className="crack-counter">
                        {verdict.winner === 'USER' ? 'Próximo nível: ' : 'Resposta sugerida: '}
                        {crack.counter}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-section-line">Nenhuma brecha relevante marcada nesta rodada.</p>
            )}
          </section>

          <section className="post-section is-points" aria-label="Pontos para levar para o debate real">
            <div className="section-heading-row">
              <h2 className="section-h2">Pontos para levar para o debate real</h2>
              <div className="section-inline-actions">
                <button type="button" className="text-btn" onClick={handleCopyNotes}>
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  <span>{copied ? 'Copiado' : 'Copiar notas'}</span>
                </button>
                <span className="inline-dot" aria-hidden="true">·</span>
                <button type="button" className="text-btn" onClick={handleDownloadMarkdown}>
                  <DownloadIcon />
                  <span>Baixar .md</span>
                </button>
              </div>
            </div>

            {verdict.talkingPoints.length > 0 ? (
              <ul className="talking-points-list">
                {verdict.talkingPoints.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            ) : (
              <p className="empty-section-line">Nenhum ponto registrado nesta rodada.</p>
            )}
          </section>

          {turnReviews.length > 0 ? (
            <section className="post-section is-review" aria-label="Revisão fala por fala">
              <div className="section-heading-row">
                <h2 className="section-h2">Revisão fala por fala</h2>
                <div className="review-filter-row" role="tablist" aria-label="Filtrar falas">
                  {(
                    [
                      ['todas', `Todas (${filterCounts.todas})`],
                      ['acertos', `Acertos (${filterCounts.acertos})`],
                      ['falacias', `Falácias e desvios (${filterCounts.falacias})`],
                      ['acordos', `Acordos (${filterCounts.acordos})`],
                    ] as Array<[ReviewFilter, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={reviewFilter === key}
                      className={`review-filter-btn ${reviewFilter === key ? 'is-active' : ''}`}
                      onClick={() => setReviewFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReviews.length > 0 ? (
                <div className="turn-review-list">
                  {filteredReviews.map((item, idx) => {
                    const metaTags = item.tags.length > 0 ? item.tags.join(', ') : '';
                    return (
                      <article
                        key={`${item.timestampSec}-${idx}`}
                        className={`turn-review-item is-${item.category}`}
                      >
                        <div className="turn-review-meta">
                          <span className="tabular">{formatClock(item.timestampSec)}</span>
                          <span className="meta-sep" aria-hidden="true">·</span>
                          <span className={`turn-review-cat is-${item.category}`}>
                            {categoryLabel(item.category)}
                          </span>
                          {metaTags ? (
                            <>
                              <span className="meta-sep" aria-hidden="true">·</span>
                              <span>{metaTags}</span>
                            </>
                          ) : null}
                          {item.sourceRef ? (
                            <>
                              <span className="meta-sep" aria-hidden="true">·</span>
                              <span>{item.sourceRef}</span>
                            </>
                          ) : null}
                        </div>
                        <p className="turn-review-user">“{item.userText}”</p>
                        {item.note ? <p className="turn-review-note">{item.note}</p> : null}
                        {item.aiReply ? (
                          <p className="turn-review-ai">
                            <strong>Resposta da IA:</strong> {item.aiReply}
                          </p>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="empty-section-line">
                  Nenhuma fala nesta categoria durante a rodada.
                </p>
              )}
            </section>
          ) : null}
        </div>

        <aside className="post-rail-col" aria-label="Cartão para compartilhar">
          <section className="highlight-panel" aria-label="Cartão de resultado em imagem">
            <div className="highlight-panel-head">
              <h2 className="section-h2">Cartão para compartilhar</h2>
            </div>

            <div className="share-format-switch" role="group" aria-label="Formato da imagem">
              {(['stories', 'feed'] as ShareCardFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  aria-pressed={cardFormat === fmt}
                  className={`share-format-btn ${cardFormat === fmt ? 'is-active' : ''}`}
                  onClick={() => {
                    setCardFormat(fmt);
                    setShareNote(null);
                  }}
                >
                  {SHARE_CARD_SIZES[fmt].label}
                </button>
              ))}
            </div>

            <div
              className={`share-preview-frame is-${cardFormat}`}
              aria-label={`Prévia do cartão em formato ${formatMeta.label}`}
            >
              <canvas
                ref={previewCanvasRef}
                width={formatMeta.width}
                height={formatMeta.height}
                className="share-preview-canvas"
              />
            </div>

            <div className="share-btn-row">
              <button
                type="button"
                className="primary-btn clip-download-btn"
                disabled={shareBusy}
                onClick={handleShareCard}
              >
                <ShareIcon />
                <span>{shareBusy ? 'Gerando imagem…' : 'Compartilhar imagem'}</span>
              </button>
              <button
                type="button"
                className="secondary-btn share-secondary-btn"
                disabled={shareBusy}
                onClick={handleDownloadCardPng}
              >
                <DownloadIcon />
                <span>Baixar PNG ({cardFormat === 'stories' ? '9:16' : '1:1'})</span>
              </button>
            </div>

            {shareNote ? (
              <p className="share-feedback-note" role="status">
                {shareNote}
              </p>
            ) : (
              <span className="clip-share-hint">{formatMeta.hint}</span>
            )}
          </section>
        </aside>
      </div>

      {exportError ? (
        <p className="inline-error export-error-note" role="alert">
          {exportError}
        </p>
      ) : null}

      <div className="post-actions">
        <button type="button" className="primary-btn" onClick={onRematch}>
          Revanche
        </button>
        <button type="button" className="secondary-btn" onClick={onSwapAndRematch}>
          <SwapIcon />
          <span>Trocar lados</span>
        </button>
        <button
          type="button"
          className="secondary-btn"
          disabled={shareBusy}
          onClick={handleDownloadCardPng}
        >
          <DownloadIcon />
          <span>Baixar PNG</span>
        </button>
        <button type="button" className="text-btn post-new-topic" onClick={onNewTopic}>
          Novo tema
        </button>
      </div>
    </div>
  );
}

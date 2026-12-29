/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useEffect, useRef, useState } from 'react';
import {
  formatClock,
  formatVerdictMarkdown,
  notesFilename,
  verdictCardFilename,
} from '../lib/export';
import {
  createVerdictVideoRenderer,
  downloadVerdictVideoMp4,
  ensureVerdictFontsLoaded,
  MAX_VIDEO_DURATION_SEC,
  prefetchVerdictCaptionAlignment,
  PREVIEW_HEIGHT,
  PREVIEW_WIDTH,
  type VerdictVideoRenderer,
} from '../lib/verdictCard';
import type {
  AlignedCaptionSegment,
  HighlightAudioClip,
  JudgeVerdict,
  RoundConfig,
} from '../types';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  PauseIcon,
  PlayIcon,
  SwapIcon,
} from './Icons';

interface PostStageProps {
  config: RoundConfig;
  verdict: JudgeVerdict | null;
  verdictSource?: 'ai' | 'local' | null;
  loading: boolean;
  error: string | null;
  keyError?: boolean;
  highlightClip: HighlightAudioClip | null;
  onRetryJudge: () => void;
  onChangeApiKey?: () => void;
  onRematch: () => void;
  onSwapAndRematch: () => void;
  onNewTopic: () => void;
}

const VERDICT_LOADING_STEPS: Array<{
  headline: string;
  detail: string;
  clipNote: string;
}> = [
  {
    headline: 'Revisando a rodada…',
    detail: 'Relendo cada afirmação, desvio e réplica da transcrição.',
    clipNote: 'Buscando os momentos mais fortes da troca…',
  },
  {
    headline: 'Separando o trecho mais quente…',
    detail: 'Isolando o confronto mais direto e interessante da rodada.',
    clipNote: 'Preparando o corte do destaque vertical…',
  },
  {
    headline: 'Avaliando os dois lados…',
    detail: 'Comparando lógica, evidência, persuasão e firmeza lado a lado.',
    clipNote: 'Ajustando os tempos do trecho principal…',
  },
  {
    headline: 'Montando seu vídeo vertical…',
    detail: 'Preparando o clipe 9:16 com legendas sincronizadas.',
    clipNote: 'Gerando a prévia pronta para compartilhar…',
  },
  {
    headline: 'Apontando brechas nos argumentos…',
    detail: 'Identificando onde cada posição abriu espaço para réplica.',
    clipNote: 'Carregando áudio do trecho selecionado…',
  },
  {
    headline: 'Finalizando o veredito…',
    detail: 'Concluindo o placar, os pontos práticos e o vídeo final.',
    clipNote: 'Quase pronto — seu resumo aparece a seguir…',
  },
];

const LOADING_STEP_INTERVAL_MS = 2700;

export function PostStage({
  config,
  verdict,
  verdictSource,
  loading,
  error,
  keyError,
  highlightClip,
  onRetryJudge,
  onChangeApiKey,
  onRematch,
  onSwapAndRematch,
  onNewTopic,
}: PostStageProps) {
  const [revealed, setRevealed] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [exportingVideo, setExportingVideo] = useState(false);
  const [exportPhase, setExportPhase] = useState<'syncing' | 'rendering'>('syncing');
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<VerdictVideoRenderer | null>(null);
  const alignedSegmentsRef = useRef<AlignedCaptionSegment[]>([]);
  const [playing, setPlaying] = useState(false);
  const [hasInteractedPreview, setHasInteractedPreview] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(
    highlightClip ? Math.min(MAX_VIDEO_DURATION_SEC, highlightClip.durationSec) : 6,
  );
  const [captionSyncState, setCaptionSyncState] = useState<'idle' | 'syncing' | 'synced' | 'approx'>('idle');

  // Instantiate the shared 9:16 canvas renderer synchronously (~0ms load impact)
  // and kick off non-blocking Gemini 4 Hydrogen caption alignment in the background.
  useEffect(() => {
    setAudioDuration(
      highlightClip ? Math.min(MAX_VIDEO_DURATION_SEC, highlightClip.durationSec) : 6,
    );
    setAudioTime(0);
    setPlaying(false);
    setHasInteractedPreview(false);
    alignedSegmentsRef.current = [];

    if (loading || error || !verdict) {
      rendererRef.current = null;
      setCaptionSyncState('idle');
      return;
    }

    let cancelled = false;
    const renderer = createVerdictVideoRenderer({
      verdict,
      config,
      highlightClip,
      width: PREVIEW_WIDTH,
      height: PREVIEW_HEIGHT,
    });
    rendererRef.current = renderer;

    const paintNow = () => {
      const canvas = previewCanvasRef.current;
      const ctx = canvas?.getContext('2d', { alpha: false });
      if (!ctx) return;
      const audio = audioRef.current;
      const t = audio ? audio.currentTime : 0;
      const isIdle = !audio || (audio.paused && t < 0.02);
      renderer.drawFrame(ctx, t, { idlePreview: isIdle });
    };

    paintNow();

    void ensureVerdictFontsLoaded().then(() => {
      if (cancelled) return;
      renderer.rebakeStaticLayer();
      paintNow();
    });

    const canAlign = Boolean(
      highlightClip &&
        highlightClip.bytes.byteLength > 44 &&
        (highlightClip.userRms.length > 0 ||
          highlightClip.geminiRms.length > 0 ||
          highlightClip.transcriptHints.length > 0),
    );
    if (canAlign && highlightClip) {
      setCaptionSyncState('syncing');
      void prefetchVerdictCaptionAlignment(config, highlightClip).then((segments) => {
        if (cancelled) return;
        if (segments.length > 0) {
          alignedSegmentsRef.current = segments;
          renderer.setAlignedSegments(segments);
          paintNow();
          setCaptionSyncState('synced');
        } else {
          setCaptionSyncState('approx');
        }
      });
    } else {
      setCaptionSyncState('idle');
    }

    return () => {
      cancelled = true;
    };
  }, [loading, error, verdict, config, highlightClip]);

  // Smooth 60fps canvas animation synced directly to <audio>.currentTime while playing
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const step = () => {
      const audio = audioRef.current;
      const renderer = rendererRef.current;
      const canvas = previewCanvasRef.current;
      const ctx = canvas?.getContext('2d', { alpha: false });
      if (audio && renderer && ctx) {
        const t = audio.currentTime;
        if (t >= renderer.durationSec) {
          audio.pause();
          audio.currentTime = 0;
          setAudioTime(0);
          setPlaying(false);
          renderer.drawFrame(ctx, 0, { idlePreview: true });
          return;
        }
        setAudioTime(t);
        renderer.drawFrame(ctx, t, { idlePreview: false });
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing]);

  useEffect(() => {
    if (!verdict) {
      setRevealed(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setRevealed(true));
    return () => window.cancelAnimationFrame(raf);
  }, [verdict]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !highlightClip) return;
    if (audio.paused) {
      const maxDur = rendererRef.current?.durationSec ?? audioDuration;
      if (audio.currentTime >= maxDur - 0.05) {
        audio.currentTime = 0;
      }
      setHasInteractedPreview(true);
      void audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  const handleScrub = (nextRatio: number) => {
    const audio = audioRef.current;
    const total = audioDuration || highlightClip?.durationSec || rendererRef.current?.durationSec || 0;
    if (!audio || total <= 0) return;
    const target = Math.max(0, Math.min(total, nextRatio * total));
    audio.currentTime = target;
    setAudioTime(target);
    setHasInteractedPreview(true);
    const ctx = previewCanvasRef.current?.getContext('2d', { alpha: false });
    if (ctx && rendererRef.current) {
      rendererRef.current.drawFrame(ctx, target, { idlePreview: false });
    }
  };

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
      // Clipboard blocked in restricted contexts.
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
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      exportAbortRef.current?.abort();
    };
  }, []);

  const handleDownloadCardPng = async () => {
    if (!verdict) return;
    setExportError(null);
    try {
      await ensureVerdictFontsLoaded();
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 1280;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Não foi possível gerar a imagem.');
      const renderer = createVerdictVideoRenderer({
        verdict,
        config,
        highlightClip: null,
        width: 720,
        height: 1280,
      });
      renderer.drawFrame(ctx, 0, { idlePreview: true });
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png'),
      );
      if (!blob) throw new Error('Falha ao exportar PNG.');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = verdictCardFilename(config.topic);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Não foi possível baixar o cartão em PNG.',
      );
    }
  };

  const handleDownloadVideo = async () => {
    if (!verdict || exportingVideo) return;
    if (!highlightClip) {
      await handleDownloadCardPng();
      return;
    }
    // Pause live preview audio cleanly during export so it doesn't play simultaneously.
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    const controller = new AbortController();
    exportAbortRef.current = controller;
    setExportingVideo(true);
    setExportPhase(alignedSegmentsRef.current.length > 0 ? 'rendering' : 'syncing');
    setExportProgress(0);
    setExportError(null);
    try {
      await downloadVerdictVideoMp4(
        verdict,
        config,
        highlightClip,
        (ratio, phase) => {
          if (controller.signal.aborted) return;
          if (phase) setExportPhase(phase);
          setExportProgress(Math.round(ratio * 100));
        },
        alignedSegmentsRef.current.length > 0 ? alignedSegmentsRef.current : undefined,
        controller.signal,
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setExportError(
        err instanceof Error ? err.message : 'Não foi possível exportar o vídeo vertical.',
      );
    } finally {
      if (exportAbortRef.current === controller) {
        exportAbortRef.current = null;
      }
      if (!controller.signal.aborted) {
        setExportingVideo(false);
      }
    }
  };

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

          <section className="highlight-panel" aria-label="Carregando trecho mais quente">
            <h2 className="section-h2">Trecho mais quente</h2>
            <p key={`clip-${loadingStepIdx}`} className="loading-clip-note loading-status-swap">
              {activeStep.clipNote}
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
            <span>{error || 'Erro na chave API ao avaliar esta rodada.'}</span>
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

  const progressRatio = audioDuration > 0 ? Math.min(1, audioTime / audioDuration) : 0;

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
        </div>

        <aside className="post-rail-col" aria-label="Corte em vídeo">
          <section className="highlight-panel" aria-label="Trecho mais quente">
            <div className="highlight-panel-head">
              <h2 className="section-h2">Trecho mais quente</h2>
              {captionSyncState === 'syncing' ? (
                <span className="reel-sync-label">Sincronizando legendas…</span>
              ) : captionSyncState === 'synced' ? (
                <span className="reel-sync-label is-synced">Legendas sincronizadas</span>
              ) : captionSyncState === 'approx' ? (
                <span className="reel-sync-label">Legendas aproximadas</span>
              ) : null}
            </div>

            <div
              className={`reel-preview-frame ${playing ? 'is-playing' : ''} ${highlightClip ? 'is-playable' : ''}`}
              role={highlightClip ? 'button' : undefined}
              tabIndex={highlightClip ? 0 : undefined}
              aria-label={
                highlightClip
                  ? playing
                    ? 'Pausar prévia do vídeo'
                    : 'Reproduzir prévia do vídeo'
                  : 'Prévia do cartão vertical de compartilhamento'
              }
              onClick={highlightClip ? togglePlay : undefined}
              onKeyDown={
                highlightClip
                  ? (e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        togglePlay();
                      }
                    }
                  : undefined
              }
            >
              <canvas
                ref={previewCanvasRef}
                width={PREVIEW_WIDTH}
                height={PREVIEW_HEIGHT}
                className="reel-preview-canvas"
              />
              {highlightClip && !playing ? (
                <div className="reel-play-overlay" aria-hidden="true">
                  <span className="reel-play-fab">
                    <PlayIcon />
                  </span>
                  <span className="reel-play-label">
                    {hasInteractedPreview && audioTime > 0.05 ? 'Retomar trecho' : 'Reproduzir trecho'}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="clip-player-wrap">
              {highlightClip ? (
                <>
                  <audio
                    ref={audioRef}
                    src={highlightClip.url}
                    preload="metadata"
                    onLoadedMetadata={(e) => {
                      const dur = e.currentTarget.duration;
                      if (Number.isFinite(dur) && dur > 0) {
                        setAudioDuration(Math.min(MAX_VIDEO_DURATION_SEC, dur));
                      }
                    }}
                    onTimeUpdate={(e) => {
                      if (!playing) setAudioTime(e.currentTarget.currentTime);
                    }}
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onEnded={(e) => {
                      e.currentTarget.currentTime = 0;
                      setPlaying(false);
                      setAudioTime(0);
                      const ctx = previewCanvasRef.current?.getContext('2d', { alpha: false });
                      if (ctx && rendererRef.current) {
                        rendererRef.current.drawFrame(ctx, 0, { idlePreview: true });
                      }
                    }}
                  />

                  <div className="audio-player">
                    <button
                      type="button"
                      className="play-ring-btn"
                      aria-label={playing ? 'Pausar trecho' : 'Reproduzir trecho'}
                      onClick={togglePlay}
                    >
                      {playing ? <PauseIcon /> : <PlayIcon />}
                    </button>

                    <div
                      className="scrub-track"
                      role="slider"
                      tabIndex={0}
                      aria-label="Posição do áudio"
                      aria-valuemin={0}
                      aria-valuemax={Math.round(audioDuration)}
                      aria-valuenow={Math.round(audioTime)}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        if (rect.width > 0) {
                          handleScrub((e.clientX - rect.left) / rect.width);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          handleScrub(Math.min(1, progressRatio + 0.1));
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          handleScrub(Math.max(0, progressRatio - 0.1));
                        }
                      }}
                    >
                      <div className="scrub-fill" style={{ width: `${(progressRatio * 100).toFixed(2)}%` }} />
                      <div className="scrub-thumb" style={{ left: `${(progressRatio * 100).toFixed(2)}%` }} />
                    </div>

                    <span className="audio-time tabular">
                      {(() => {
                        const sec = Math.max(0, Math.floor(playing || audioTime > 0 ? audioTime : audioDuration));
                        const mins = Math.floor(sec / 60);
                        const rem = sec % 60;
                        return `${mins}:${String(rem).padStart(2, '0')}`;
                      })()}
                    </span>
                  </div>
                </>
              ) : (
                <p className="clip-unavailable">Cartão pronto para salvar e compartilhar.</p>
              )}

              <button
                type="button"
                className="primary-btn clip-download-btn"
                disabled={exportingVideo}
                title={
                  highlightClip
                    ? 'Baixar o vídeo vertical 9:16 mostrado acima'
                    : 'Baixar o cartão vertical 9:16 em imagem PNG'
                }
                onClick={handleDownloadVideo}
              >
                <DownloadIcon />
                <span>
                  {highlightClip
                    ? exportingVideo
                      ? exportPhase === 'syncing'
                        ? 'Sincronizando legendas…'
                        : `Renderizando MP4… ${exportProgress}%`
                      : 'Baixar vídeo MP4'
                    : 'Baixar cartão PNG'}
                </span>
              </button>
              <span className="clip-share-hint">
                {highlightClip
                  ? 'Vídeo vertical 9:16 pronto para Reels, TikTok e X'
                  : 'Imagem vertical 9:16 pronta para Stories, Reels e X'}
              </span>
            </div>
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
          disabled={exportingVideo}
          onClick={handleDownloadVideo}
        >
          <DownloadIcon />
          <span>
            {highlightClip
              ? exportingVideo
                ? exportPhase === 'syncing'
                  ? 'Sincronizando…'
                  : `Renderizando… ${exportProgress}%`
                : 'Baixar vídeo MP4'
              : 'Baixar cartão PNG'}
          </span>
        </button>
        <button type="button" className="text-btn post-new-topic" onClick={onNewTopic}>
          Novo tema
        </button>
      </div>
    </div>
  );
}

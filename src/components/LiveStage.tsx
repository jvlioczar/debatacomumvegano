/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useRef, useState } from 'react';
import { formatClock } from '../lib/export';
import type { DebateMessage, MomentumState, RoundConfig } from '../types';
import {
  MicIcon,
  MicOffIcon,
  SendIcon,
  StopJudgeIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './Icons';

interface LiveStageProps {
  config: RoundConfig;
  remainingSec: number;
  messages: DebateMessage[];
  momentum: MomentumState;
  thinking: boolean;
  momentumTick: number;
  draft: string;
  onDraftChange: (value: string) => void;
  onSendMessage: () => void;
  dictationSupported: boolean;
  listening: boolean;
  dictationError: string | null;
  onToggleDictation: () => void;
  aiSpeaking: boolean;
  onEndAndJudge: () => void;
}

function ClockCells({ remainingSec }: { remainingSec: number }) {
  const formatted = formatClock(remainingSec);
  const finalFifteen = remainingSec <= 15 && remainingSec > 0;
  const prevCharsRef = useRef<string[]>([]);
  const [pulseMask, setPulseMask] = useState<boolean[]>([]);

  useEffect(() => {
    const chars = formatted.split('');
    if (finalFifteen) {
      const changed = chars.map((ch, idx) => ch !== ':' && prevCharsRef.current[idx] !== ch);
      setPulseMask(changed);
      const timer = window.setTimeout(() => setPulseMask([]), 240);
      prevCharsRef.current = chars;
      return () => window.clearTimeout(timer);
    }
    prevCharsRef.current = chars;
    setPulseMask([]);
  }, [formatted, finalFifteen]);

  return (
    <div
      className={finalFifteen ? 'round-clock is-urgent is-final-fifteen-clock' : 'round-clock'}
      aria-label={`Tempo restante ${formatted}`}
    >
      {formatted.split('').map((ch, idx) =>
        ch === ':' ? (
          <span key={`sep-${idx}`} className="clock-colon" aria-hidden="true">
            :
          </span>
        ) : (
          <span
            key={`digit-${idx}`}
            className={pulseMask[idx] ? 'clock-digit is-pulsing' : 'clock-digit'}
          >
            {ch}
          </span>
        ),
      )}
    </div>
  );
}

export function LiveStage({
  config,
  remainingSec,
  messages,
  momentum,
  thinking,
  momentumTick,
  draft,
  onDraftChange,
  onSendMessage,
  dictationSupported,
  listening,
  dictationError,
  onToggleDictation,
  aiSpeaking,
  onEndAndJudge,
}: LiveStageProps) {
  const [scoreFlash, setScoreFlash] = useState(false);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (momentumTick <= 0) return;
    setScoreFlash(true);
    const timer = window.setTimeout(() => setScoreFlash(false), 620);
    return () => window.clearTimeout(timer);
  }, [momentumTick]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, thinking]);

  // Esc encerra a rodada fora do campo de texto.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onEndAndJudge();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEndAndJudge]);

  const userPct = Math.round(momentum.userShare);
  const geminiPct = 100 - userPct;
  const seamPercent = `${Math.max(15, Math.min(85, userPct))}%`;
  const isFinalFifteen = remainingSec <= 15 && remainingSec > 0;
  const userTurnCount = messages.filter((m) => m.speaker === 'YOU').length;
  const geminiTurnCount = messages.filter((m) => m.speaker === 'GEMINI').length;

  const leaderLabel =
    momentum.leader === 'USER'
      ? `Você lidera (${userPct}%)`
      : momentum.leader === 'GEMINI'
        ? `IA lidera (${geminiPct}%)`
        : 'Empate técnico';

  const canSend = draft.trim().length > 0 && !thinking;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canSend) return;
    onSendMessage();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <div className={isFinalFifteen ? 'stage-enter live-stage is-final-fifteen-stage' : 'stage-enter live-stage'}>
      <div className="live-centerpiece">
        <section className="scoreboard" aria-label="Placar da rodada">
          <div className="scoreboard-top">
            <div className="live-corner is-left">
              <div className="live-corner-name is-you">VOCÊ</div>
              <div className="live-corner-stance">{config.userStance}</div>
              <div className="live-corner-status tabular">
                {listening ? 'Ouvindo ditado…' : `${userTurnCount} ${userTurnCount === 1 ? 'fala' : 'falas'}`}
              </div>
            </div>

            <div className="clock-wrap">
              {isFinalFifteen ? (
                <div className="final-fifteen-badge" role="status">
                  ÚLTIMOS 15 SEGUNDOS
                </div>
              ) : null}
              <ClockCells remainingSec={remainingSec} />
            </div>

            <div className="live-corner is-right">
              <div className="live-corner-name is-gemini">IA VEGANA</div>
              <div className="live-corner-stance">{config.geminiStance}</div>
              <div className="live-corner-status tabular">
                {thinking
                  ? 'Formulando réplica…'
                  : aiSpeaking
                    ? 'Lendo resposta…'
                    : `${geminiTurnCount} ${geminiTurnCount === 1 ? 'réplica' : 'réplicas'}`}
              </div>
            </div>
          </div>

          <div
            className={[
              'floor-line',
              thinking ? 'is-thinking' : '',
              scoreFlash ? 'is-score-flash' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="img"
            aria-label={`Equilíbrio do debate: ${userPct}% você, ${geminiPct}% IA Vegana. ${momentum.reason}`}
          >
            <div className="floor-pct-row" aria-hidden="true">
              <span className="floor-pct is-you-text tabular">VOCÊ {userPct}%</span>
              <span className="floor-pct is-gemini-text tabular">{geminiPct}% IA</span>
            </div>
            <div className="floor-track-wrap">
              <div className="floor-track">
                <div
                  className={
                    momentum.leader === 'USER'
                      ? 'floor-half is-you is-active'
                      : 'floor-half is-you'
                  }
                  style={{ width: seamPercent }}
                />
                <div
                  className={
                    momentum.leader === 'GEMINI'
                      ? 'floor-half is-gemini is-active'
                      : 'floor-half is-gemini'
                  }
                  style={{ width: `calc(100% - ${seamPercent})` }}
                />
                <div className="floor-shimmer" aria-hidden="true" />
              </div>
              <div className="floor-seam" style={{ left: seamPercent }} />
            </div>
          </div>

          <div className="momentum-meta">
            <span className="momentum-call">
              <strong
                className={
                  momentum.leader === 'USER'
                    ? 'is-you-text'
                    : momentum.leader === 'GEMINI'
                      ? 'is-gemini-text'
                      : 'momentum-even'
                }
              >
                {leaderLabel}
              </strong>
              {momentum.reason ? ` · ${momentum.reason}` : null}
            </span>
            <span className={thinking ? 'model-tag is-weighing' : 'model-tag'}>
              <span className="judge-thinking-dot" aria-hidden="true" />
              {thinking ? 'Buscando argumento…' : 'Juiz ao vivo'}
            </span>
          </div>
        </section>
      </div>

      <section className="debate-arena" aria-label="Conversa do debate">
        <div className="debate-feed" role="log" aria-live="polite">
          {messages.length === 0 && !thinking ? (
            <div className="debate-empty">
              Preparando a abertura do debate…
            </div>
          ) : (
            messages.map((msg) => {
              const isYou = msg.speaker === 'YOU';
              return (
                <article
                  key={msg.id}
                  className={isYou ? 'debate-msg is-you' : 'debate-msg is-gemini'}
                >
                  <header className="debate-msg-meta">
                    <span className="debate-msg-speaker">
                      {isYou ? 'VOCÊ' : 'IA VEGANA'}
                    </span>
                    <span className="debate-msg-time tabular">
                      {formatClock(msg.timestampSec)}
                    </span>
                    {!isYou && msg.source ? (
                      <span className="debate-msg-origin">
                        {msg.source === 'ai' ? 'IA + base' : 'Base local'}
                      </span>
                    ) : null}
                    {!isYou && msg.matchedRef ? (
                      <span className="debate-msg-ref">{msg.matchedRef}</span>
                    ) : null}
                  </header>
                  <p className="debate-msg-text">{msg.text}</p>
                  {msg.detectedFallacy ? (
                    <div className="debate-msg-flag">
                      Ponto de atenção: {msg.detectedFallacy}
                    </div>
                  ) : null}
                </article>
              );
            })
          )}

          {thinking ? (
            <div className="debate-msg is-gemini is-typing" aria-label="IA elaborando resposta">
              <span className="debate-msg-speaker">IA VEGANA</span>
              <div className="typing-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}
          <div ref={feedEndRef} />
        </div>

        <form className="debate-composer" onSubmit={handleSubmit}>
          <label htmlFor="debate-input" className="sr-only">
            Escreva ou dite seu argumento
          </label>
          <textarea
            ref={inputRef}
            id="debate-input"
            className="debate-input"
            rows={2}
            maxLength={700}
            value={draft}
            placeholder={
              listening
                ? 'Ouvindo sua voz… quando terminar, aperte Enviar ao lado →'
                : 'Digite ou grave sua voz. Depois aperte Enviar ao lado →'
            }
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />
          <div className="debate-composer-actions">
            {dictationSupported ? (
              <button
                type="button"
                className={listening ? 'composer-mic-btn is-listening' : 'composer-mic-btn'}
                aria-pressed={listening}
                aria-label={listening ? 'Parar gravação de voz' : 'Gravar argumento por voz'}
                title={listening ? 'Parar gravação' : 'Gravar voz (depois clique em Enviar)'}
                onClick={onToggleDictation}
              >
                {listening ? <MicOffIcon /> : <MicIcon />}
                <span>{listening ? 'Ouvindo' : 'Gravar voz'}</span>
              </button>
            ) : null}
            <button
              type="submit"
              className="primary-btn composer-send-btn"
              disabled={!canSend}
            >
              <SendIcon />
              <span>Enviar</span>
            </button>
          </div>
        </form>

        {dictationError ? (
          <p className="composer-hint is-error" role="status">
            {dictationError}
          </p>
        ) : (
          <p className="composer-hint">
            {dictationSupported
              ? 'Use voz ou texto. Depois, clique em Enviar (ao lado de Gravar voz) ou aperte Enter.'
              : 'Escreva seu argumento e clique em Enviar (ou aperte Enter).'}
          </p>
        )}
      </section>
    </div>
  );
}

interface LiveDockProps {
  ttsSupported: boolean;
  ttsEnabled: boolean;
  onToggleTts: () => void;
  onEndAndJudge: () => void;
}

export function LiveDock({
  ttsSupported,
  ttsEnabled,
  onToggleTts,
  onEndAndJudge,
}: LiveDockProps) {
  return (
    <footer className="live-dock" aria-label="Controles da rodada">
      {ttsSupported ? (
        <>
          <button
            type="button"
            className={ttsEnabled ? 'dock-btn is-pressed' : 'dock-btn'}
            aria-pressed={ttsEnabled}
            aria-label={ttsEnabled ? 'Silenciar voz da IA' : 'Ativar leitura em voz da IA'}
            onClick={onToggleTts}
          >
            {ttsEnabled ? <VolumeOnIcon /> : <VolumeOffIcon />}
            <span className="dock-label">{ttsEnabled ? 'Voz ativa' : 'Ativar voz'}</span>
          </button>
          <span className="dock-divider" aria-hidden="true" />
        </>
      ) : null}

      <button
        type="button"
        className="dock-btn dock-end-btn"
        onClick={onEndAndJudge}
      >
        <StopJudgeIcon />
        <span>Encerrar e julgar</span>
      </button>
    </footer>
  );
}

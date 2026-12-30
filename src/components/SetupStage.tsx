/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useEffect, useRef, useState } from 'react';
import { TOPIC_PRESETS } from '../data/presets';
import { CheckIcon, ChevronDownIcon, SwapIcon } from './Icons';

import type { CrossRoundContext } from '../lib/sessionMemory';

interface SetupStageProps {
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  customTopic: string;
  onCustomTopicChange: (value: string) => void;
  userSide: 'A' | 'B';
  onUserSideChange: (side: 'A' | 'B') => void;
  onSwapSides: () => void;
  canStart: boolean;
  startDisabledReason: string | null;
  systemBanner: string | null;
  bannerActionLabel?: string | null;
  onBannerAction?: () => void;
  sessionStats?: CrossRoundContext | null;
  onClearMemory?: () => void;
  onStartRound: () => void;
}

export function SetupStage({
  selectedTopicId,
  onSelectTopic,
  customTopic,
  onCustomTopicChange,
  userSide,
  onSwapSides,
  canStart,
  startDisabledReason,
  systemBanner,
  bannerActionLabel,
  onBannerAction,
  sessionStats,
  onClearMemory,
  onStartRound,
}: SetupStageProps) {
  const [swapAnimKey, setSwapAnimKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);

  const activePreset = TOPIC_PRESETS.find((t) => t.id === selectedTopicId);
  const sideALabel = activePreset ? activePreset.sideA : 'Defendo';
  const sideBLabel = activePreset ? activePreset.sideB : 'Contesto';
  const userStance = userSide === 'A' ? sideALabel : sideBLabel;
  const geminiStance = userSide === 'A' ? sideBLabel : sideALabel;
  const isCustom = selectedTopicId === 'custom';
  const displayTopicTitle = activePreset ? activePreset.title : customTopic.trim();

  const handleSwap = () => {
    setSwapAnimKey((k) => k + 1);
    onSwapSides();
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handlePickTopic = (topicId: string) => {
    onSelectTopic(topicId);
    setMenuOpen(false);
    if (topicId === 'custom') {
      window.requestAnimationFrame(() => customInputRef.current?.focus());
    }
  };

  return (
    <div className="stage-enter setup-stage">
      <div className="setup-grid">
        <div className="setup-hero">
          <p className="setup-kicker">Debate por texto ou voz livre · 1:45</p>
          <h1 className="display-h1 setup-title">
            Consegue vencer
            <br />
            uma <span className="setup-title-accent">IA vegana?</span>
          </h1>
          <p className="setup-sub">
            Escolha uma objeção clássica ou escreva a sua. Você tem 1 minuto e 45 para testar seus
            argumentos digitando ou ditando de graça pelo navegador, contra uma base completa de
            ética animal com resposta inteligente e automática pela própria base do site.
          </p>
          <div className="setup-sources-line" aria-label="Fonte utilizada">
            <span>
              Veja mais em:{' '}
              <a
                href="https://pelosanimais.biblioverse.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>Guia Pelos Animais</strong>
              </a>
            </span>
          </div>
          <div className="setup-sources-meta tabular">
            301 argumentos · 29 objeções políticas · 756 verbetes
          </div>
          {sessionStats && sessionStats.totalRounds > 0 ? (
            <div className="setup-memory-strip tabular" aria-label="Seu histórico nesta sessão">
              <span>
                Memória ativa: {sessionStats.totalRounds}{' '}
                {sessionStats.totalRounds === 1 ? 'rodada' : 'rodadas'}
              </span>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span>
                {sessionStats.wins} {sessionStats.wins === 1 ? 'vitória' : 'vitórias'}
              </span>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span>Média {sessionStats.avgAll}</span>
              {onClearMemory ? (
                <>
                  <span className="meta-sep" aria-hidden="true">·</span>
                  <button
                    type="button"
                    className="setup-memory-clear"
                    onClick={onClearMemory}
                  >
                    Limpar memória
                  </button>
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        <aside className="setup-card-column" aria-label="Configuração do debate">
          <div className="stone-card setup-card">
            <div className="setup-card-inner">
              <p className="setup-card-label">Escolha o tema da rodada</p>
              <div className="topic-picker" ref={pickerRef}>
                {isCustom ? (
                  <div className="topic-inline-edit">
                    <label htmlFor="custom-topic-input" className="sr-only">
                      Digite uma objeção ou tese
                    </label>
                    <input
                      ref={customInputRef}
                      id="custom-topic-input"
                      type="text"
                      className="topic-inline-input"
                      value={customTopic}
                      maxLength={140}
                      placeholder="Digite uma objeção ou tese"
                      onFocus={() => setMenuOpen(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && canStart) {
                          e.preventDefault();
                          onStartRound();
                        }
                      }}
                      onChange={(e) => onCustomTopicChange(e.target.value)}
                    />
                    <button
                      type="button"
                      className={menuOpen ? 'topic-chevron-btn is-open' : 'topic-chevron-btn'}
                      aria-haspopup="listbox"
                      aria-expanded={menuOpen}
                      aria-label="Escolher um tema da lista"
                      onClick={() => setMenuOpen((open) => !open)}
                    >
                      <ChevronDownIcon className="topic-trigger-chevron" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={menuOpen ? 'topic-trigger is-open' : 'topic-trigger'}
                    aria-haspopup="listbox"
                    aria-expanded={menuOpen}
                    aria-label="Escolher tema do debate"
                    onClick={() => setMenuOpen((open) => !open)}
                  >
                    <span className="topic-trigger-label">{displayTopicTitle}</span>
                    <ChevronDownIcon className="topic-trigger-chevron" />
                  </button>
                )}

                {menuOpen ? (
                  <div className="topic-menu" role="listbox" aria-label="Temas de debate">
                    {TOPIC_PRESETS.map((topic) => {
                      const selected = selectedTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          className={selected ? 'topic-option is-selected' : 'topic-option'}
                          onClick={() => handlePickTopic(topic.id)}
                        >
                          <span className="topic-option-main">
                            <span className="topic-option-title">{topic.title}</span>
                            <span className="topic-option-sides">
                              {topic.sideA} vs. {topic.sideB}
                            </span>
                          </span>
                          {selected ? <CheckIcon className="topic-option-check" /> : null}
                        </button>
                      );
                    })}
                    <div className="topic-menu-divider" aria-hidden="true" />
                    <button
                      type="button"
                      role="option"
                      aria-selected={isCustom}
                      className={isCustom ? 'topic-option is-selected' : 'topic-option'}
                      onClick={() => handlePickTopic('custom')}
                    >
                      <span className="topic-option-main">
                        <span className="topic-option-title">Escrever meu próprio tema…</span>
                        <span className="topic-option-sides">Digite qualquer objeção ou tese</span>
                      </span>
                      {isCustom ? <CheckIcon className="topic-option-check" /> : null}
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="matchup-row" role="group" aria-label="Lados do debate">
                <button
                  type="button"
                  className="corner-tile"
                  onClick={handleSwap}
                  aria-label={`Você: ${userStance}. Clique para trocar de lado.`}
                >
                  <span className="corner-tile-role">Você</span>
                  <span
                    key={`you-${swapAnimKey}`}
                    className={
                      swapAnimKey > 0
                        ? 'corner-tile-stance swap-from-right'
                        : 'corner-tile-stance'
                    }
                  >
                    {userStance}
                  </span>
                </button>

                <button
                  type="button"
                  className="swap-icon-btn"
                  onClick={handleSwap}
                  aria-label="Trocar lados"
                  title="Trocar lados"
                >
                  <SwapIcon
                    key={`swap-${swapAnimKey}`}
                    className={swapAnimKey > 0 ? 'swap-icon-spin' : undefined}
                  />
                </button>

                <button
                  type="button"
                  className="corner-tile is-ai"
                  onClick={handleSwap}
                  aria-label={`IA Vegana: ${geminiStance}. Clique para trocar de lado.`}
                >
                  <span className="corner-tile-role">IA Vegana</span>
                  <span
                    key={`gemini-${swapAnimKey}`}
                    className={
                      swapAnimKey > 0
                        ? 'corner-tile-stance swap-from-left'
                        : 'corner-tile-stance'
                    }
                  >
                    {geminiStance}
                  </span>
                </button>
              </div>

              {systemBanner ? (
                <div
                  className={
                    bannerActionLabel
                      ? 'system-banner on-stone has-action'
                      : 'system-banner on-stone'
                  }
                  role="alert"
                >
                  <span>{systemBanner}</span>
                  {bannerActionLabel && onBannerAction ? (
                    <button
                      type="button"
                      className="card-secondary-btn banner-action-btn"
                      onClick={onBannerAction}
                    >
                      {bannerActionLabel}
                    </button>
                  ) : null}
                </div>
              ) : null}

              <button
                type="button"
                className="primary-btn start-round-btn"
                disabled={!canStart}
                title={startDisabledReason || undefined}
                onClick={onStartRound}
              >
                <span>Iniciar rodada de 1:45</span>
              </button>

              <p className="setup-disclaimer">Não compartilhe informações pessoais ou sensíveis.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

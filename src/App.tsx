/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HotSeatIcon } from './components/Icons';
import { LiveDock, LiveStage } from './components/LiveStage';
import { PostStage } from './components/PostStage';
import { SetupStage } from './components/SetupStage';
import {
  DEFAULT_TOPIC_ID,
  DEFAULT_VOICE,
  ROUND_DURATION_SECONDS,
  TOPIC_PRESETS,
} from './data/presets';
import {
  createQaMessages,
  QA_MOMENTUM,
  QA_ROUND_CONFIG,
  QA_VERDICT,
  readQaMode,
} from './data/qaFixtures';
import {
  createDictationController,
  isDictationSupported,
  isTtsSupported,
  speakPortuguese,
  stopSpeaking,
  type DictationController,
} from './lib/browserSpeech';
import {
  judgeDebateRound,
  sendDebateTurn,
  startDebateRound,
} from './lib/debateClient';
import {
  buildCrossRoundContext,
  buildEvolutionNote,
  clearSessionMemory,
  loadSessionMemory,
  recordRoundMemory,
  type SessionMemory,
} from './lib/sessionMemory';
import type {
  DebateMessage,
  DebateSource,
  JudgeVerdict,
  MomentumState,
  RoundConfig,
  Stage,
} from './types';

const INITIAL_MOMENTUM: MomentumState = {
  userShare: 50,
  leader: 'EVEN',
  reason: 'Aguardando a primeira troca',
};

export function App() {
  const qaMode = useMemo(() => readQaMode(), []);
  const dictationSupported = useMemo(() => isDictationSupported(), []);
  const ttsSupported = useMemo(() => isTtsSupported(), []);

  // Scroll state for header shadow.
  const [scrolled, setScrolled] = useState(false);

  // Setup state
  const [selectedTopicId, setSelectedTopicId] = useState<string>(DEFAULT_TOPIC_ID);
  const [customTopic, setCustomTopic] = useState<string>('');
  const [userSide, setUserSide] = useState<'A' | 'B'>('A');
  const [setupError, setSetupError] = useState<string | null>(null);

  // Stage & active round state
  const [stage, setStage] = useState<Stage>(() => {
    if (qaMode === 'live' || qaMode === 'live-urgent') return 'live';
    if (qaMode === 'post' || qaMode === 'loading') return 'post';
    return 'setup';
  });
  const [activeConfig, setActiveConfig] = useState<RoundConfig>(() => QA_ROUND_CONFIG);
  const [remainingSec, setRemainingSec] = useState<number>(() => {
    if (qaMode === 'live') return 84;
    if (qaMode === 'live-urgent') return 14;
    return ROUND_DURATION_SECONDS;
  });
  const [messages, setMessages] = useState<DebateMessage[]>(() =>
    qaMode === 'live' || qaMode === 'live-urgent' ? createQaMessages() : [],
  );
  const [draft, setDraft] = useState<string>('');
  const [thinking, setThinking] = useState<boolean>(false);
  const [momentum, setMomentum] = useState<MomentumState>(() =>
    qaMode === 'live' || qaMode === 'live-urgent' ? QA_MOMENTUM : INITIAL_MOMENTUM,
  );
  const [momentumTick, setMomentumTick] = useState<number>(0);

  // Free browser speech controls
  const [listening, setListening] = useState<boolean>(false);
  const [dictationError, setDictationError] = useState<string | null>(null);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(false);
  const [aiSpeaking, setAiSpeaking] = useState<boolean>(false);

  // Post-session state
  const [judgeLoading, setJudgeLoading] = useState<boolean>(() => qaMode === 'loading');
  const [judgeError, setJudgeError] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<JudgeVerdict | null>(() =>
    qaMode === 'post' ? QA_VERDICT : null,
  );
  const [verdictSource, setVerdictSource] = useState<DebateSource | null>(() =>
    qaMode === 'post' ? 'local' : null,
  );
  const [sessionMemory, setSessionMemory] = useState<SessionMemory>(() => loadSessionMemory());
  const [evolutionNote, setEvolutionNote] = useState<string | null>(null);

  // Refs for latest values and async lifecycle
  const mountedRef = useRef<boolean>(true);
  const roundStartMsRef = useRef<number>(0);
  const nextMsgIdRef = useRef<number>(10);
  const usedKeysRef = useRef<string[]>([]);
  const crossRoundSummaryRef = useRef<string>('');
  const messagesRef = useRef<DebateMessage[]>(messages);
  messagesRef.current = messages;
  const activeConfigRef = useRef<RoundConfig>(activeConfig);
  activeConfigRef.current = activeConfig;
  const remainingSecRef = useRef<number>(remainingSec);
  remainingSecRef.current = remainingSec;
  const ttsEnabledRef = useRef<boolean>(ttsEnabled);
  ttsEnabledRef.current = ttsEnabled;
  const endingRoundRef = useRef<boolean>(false);
  const judgeReqIdRef = useRef<number>(0);
  const dictationRef = useRef<DictationController | null>(null);
  const draftBaseRef = useRef<string>('');
  const endTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      dictationRef.current?.stop();
      stopSpeaking();
      if (endTimerRef.current !== null) {
        window.clearTimeout(endTimerRef.current);
      }
    };
  }, []);

  const speakIfEnabled = useCallback((text: string) => {
    if (!ttsEnabledRef.current || !ttsSupported) return;
    setAiSpeaking(true);
    speakPortuguese(text, () => {
      if (mountedRef.current) setAiSpeaking(false);
    });
  }, [ttsSupported]);

  const toTranscriptPayload = useCallback((list: DebateMessage[]) => {
    return list
      .filter((m) => m.text.trim().length > 0)
      .map((m) => ({
        speaker: m.speaker,
        text: m.text.trim(),
        timestampSec: m.timestampSec,
      }));
  }, []);

  const requestJudgeVerdict = useCallback(
    async (config: RoundConfig, list: DebateMessage[], durationSec: number) => {
      const reqId = ++judgeReqIdRef.current;
      setStage('post');
      setJudgeLoading(true);
      setJudgeError(null);
      setVerdict(null);
      setVerdictSource(null);

      try {
        const result = await judgeDebateRound({
          topic: config.topic,
          userStance: config.userStance,
          geminiStance: config.geminiStance,
          durationSec,
          transcript: toTranscriptPayload(list),
        });
        if (!mountedRef.current || reqId !== judgeReqIdRef.current) return;
        const prevMemory = loadSessionMemory();
        setEvolutionNote(buildEvolutionNote(prevMemory, result.verdict));
        setSessionMemory(recordRoundMemory(config, result.verdict));
        setVerdict(result.verdict);
        setVerdictSource(result.source);
        setJudgeLoading(false);
      } catch {
        if (!mountedRef.current || reqId !== judgeReqIdRef.current) return;
        setJudgeError('Não foi possível avaliar esta rodada. Tente novamente.');
        setJudgeLoading(false);
      }
    },
    [toTranscriptPayload],
  );

  const endAndJudge = useCallback(() => {
    if (endingRoundRef.current) return;
    endingRoundRef.current = true;
    dictationRef.current?.stop();
    stopSpeaking();
    setAiSpeaking(false);
    setListening(false);
    setThinking(false);

    const elapsedSec = roundStartMsRef.current
      ? Math.max(
          1,
          Math.min(
            ROUND_DURATION_SECONDS,
            Math.round((Date.now() - roundStartMsRef.current) / 1000),
          ),
        )
      : ROUND_DURATION_SECONDS - remainingSecRef.current;

    void requestJudgeVerdict(activeConfigRef.current, messagesRef.current, elapsedSec);
  }, [requestJudgeVerdict]);

  const buildCurrentConfig = useCallback((): RoundConfig => {
    const preset = TOPIC_PRESETS.find((t) => t.id === selectedTopicId);
    const topic = preset ? preset.title : customTopic.trim();
    const sideA = preset ? preset.sideA : 'Defendo';
    const sideB = preset ? preset.sideB : 'Contesto';
    return {
      topic,
      userStance: userSide === 'A' ? sideA : sideB,
      geminiStance: userSide === 'A' ? sideB : sideA,
      voiceName: DEFAULT_VOICE,
    };
  }, [customTopic, selectedTopicId, userSide]);

  const startRoundWithConfig = useCallback(
    async (config: RoundConfig, options?: { flipUserSide?: boolean }) => {
      dictationRef.current?.stop();
      stopSpeaking();
      setAiSpeaking(false);
      setListening(false);
      setDictationError(null);
      setSetupError(null);
      judgeReqIdRef.current += 1;
      endingRoundRef.current = false;
      usedKeysRef.current = [];
      nextMsgIdRef.current = 1;

      if (endTimerRef.current !== null) {
        window.clearTimeout(endTimerRef.current);
        endTimerRef.current = null;
      }

      if (options?.flipUserSide) {
        setUserSide((s) => (s === 'A' ? 'B' : 'A'));
      }

      roundStartMsRef.current = Date.now();
      setActiveConfig(config);
      setMessages([]);
      setDraft('');
      setMomentum(INITIAL_MOMENTUM);
      setMomentumTick(0);
      setVerdict(null);
      setVerdictSource(null);
      setEvolutionNote(null);
      setJudgeError(null);
      setRemainingSec(ROUND_DURATION_SECONDS);
      setStage('live');
      setThinking(true);

      const crossCtx = buildCrossRoundContext(loadSessionMemory(), {
        topic: config.topic,
        userStance: config.userStance,
      });
      crossRoundSummaryRef.current = crossCtx.promptSummary;

      try {
        const data = await startDebateRound({
          topic: config.topic,
          userStance: config.userStance,
          geminiStance: config.geminiStance,
          openingPrefix: crossCtx.openingPrefix || undefined,
        });
        if (!mountedRef.current || endingRoundRef.current) return;
        usedKeysRef.current = data.usedKeys;
        const openingMsg: DebateMessage = {
          id: nextMsgIdRef.current++,
          speaker: 'GEMINI',
          text: data.reply,
          timestampSec: 0,
          source: data.source,
          matchedRef: data.matchedRef,
        };
        setMessages([openingMsg]);
        speakIfEnabled(data.reply);
      } catch {
        if (!mountedRef.current || endingRoundRef.current) return;
        const fallback = `A rodada de 1:45 começou. Qual é o seu principal argumento para sustentar "${config.userStance}"?`;
        setMessages([
          {
            id: nextMsgIdRef.current++,
            speaker: 'GEMINI',
            text: fallback,
            timestampSec: 0,
            source: 'local',
            matchedRef: null,
          },
        ]);
      } finally {
        if (mountedRef.current) setThinking(false);
      }
    },
    [speakIfEnabled],
  );

  const handleSendMessage = useCallback(async () => {
    const text = draft.trim();
    if (!text || thinking || endingRoundRef.current) return;

    dictationRef.current?.stop();
    stopSpeaking();
    setAiSpeaking(false);
    setListening(false);
    setDictationError(null);
    draftBaseRef.current = '';
    setDraft('');

    const elapsedSec = roundStartMsRef.current
      ? Math.max(0, Math.min(ROUND_DURATION_SECONDS, Math.round((Date.now() - roundStartMsRef.current) / 1000)))
      : ROUND_DURATION_SECONDS - remainingSecRef.current;

    const userMsg: DebateMessage = {
      id: nextMsgIdRef.current++,
      speaker: 'YOU',
      text,
      timestampSec: elapsedSec,
    };

    const nextHistory = [...messagesRef.current, userMsg];
    setMessages(nextHistory);
    setThinking(true);

    try {
      const cfg = activeConfigRef.current;
      const data = await sendDebateTurn({
        topic: cfg.topic,
        userStance: cfg.userStance,
        geminiStance: cfg.geminiStance,
        userMessage: text,
        transcript: toTranscriptPayload(messagesRef.current),
        usedKeys: usedKeysRef.current,
        remainingSec: remainingSecRef.current,
        crossRoundSummary: crossRoundSummaryRef.current || undefined,
      });
      if (!mountedRef.current || endingRoundRef.current) return;

      usedKeysRef.current = data.usedKeys;

      const replyElapsed = roundStartMsRef.current
        ? Math.max(elapsedSec, Math.min(ROUND_DURATION_SECONDS, Math.round((Date.now() - roundStartMsRef.current) / 1000)))
        : elapsedSec;

      const geminiMsg: DebateMessage = {
        id: nextMsgIdRef.current++,
        speaker: 'GEMINI',
        text: data.reply,
        timestampSec: replyElapsed,
        source: data.source,
        matchedRef: data.matchedRef,
        detectedFallacy: data.detectedFallacy,
      };

      setMessages((prev) => [...prev, geminiMsg]);
      setMomentum(data.momentum);
      setMomentumTick((t) => t + 1);

      speakIfEnabled(data.reply);
    } catch {
      if (!mountedRef.current || endingRoundRef.current) return;
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgIdRef.current++,
          speaker: 'GEMINI',
          text: 'Não consegui processar essa mensagem agora. Pode tentar de novo ou seguir com seu argumento?',
          timestampSec: elapsedSec,
          source: 'local',
        },
      ]);
    } finally {
      if (mountedRef.current) setThinking(false);
    }
  }, [draft, speakIfEnabled, thinking, toTranscriptPayload]);

  const handleToggleDictation = useCallback(() => {
    setDictationError(null);
    if (!dictationRef.current) {
      dictationRef.current = createDictationController({
        onTranscript: (finalText, interimText) => {
          const base = draftBaseRef.current;
          if (finalText) {
            const combined = base ? `${base} ${finalText}` : finalText;
            draftBaseRef.current = combined;
            setDraft(interimText ? `${combined} ${interimText}` : combined);
          } else {
            setDraft(base ? `${base} ${interimText}` : interimText);
          }
        },
        onStateChange: (isOn) => {
          if (mountedRef.current) setListening(isOn);
        },
        onError: (reason) => {
          if (mountedRef.current) setDictationError(reason);
        },
      });
    }

    if (listening) {
      dictationRef.current.stop();
    } else {
      draftBaseRef.current = draft.trim();
      dictationRef.current.start();
    }
  }, [draft, listening]);

  const handleToggleTts = useCallback(() => {
    setTtsEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
        setAiSpeaking(false);
      }
      return next;
    });
  }, []);

  // Countdown clock during Live stage (1:45).
  useEffect(() => {
    if (stage !== 'live' || qaMode === 'live' || qaMode === 'live-urgent') return;

    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - roundStartMsRef.current) / 1000);
      const next = Math.max(0, ROUND_DURATION_SECONDS - elapsed);
      setRemainingSec(next);

      if (next === 0 && !endingRoundRef.current) {
        window.clearInterval(interval);
        endTimerRef.current = window.setTimeout(() => {
          endAndJudge();
        }, 400);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [endAndJudge, qaMode, stage]);

  const handleRematch = useCallback(() => {
    void startRoundWithConfig(activeConfigRef.current);
  }, [startRoundWithConfig]);

  const handleSwapAndRematch = useCallback(() => {
    const prev = activeConfigRef.current;
    const swapped: RoundConfig = {
      ...prev,
      userStance: prev.geminiStance,
      geminiStance: prev.userStance,
    };
    void startRoundWithConfig(swapped, { flipUserSide: true });
  }, [startRoundWithConfig]);

  const handleNewTopic = useCallback(() => {
    dictationRef.current?.stop();
    stopSpeaking();
    setAiSpeaking(false);
    setListening(false);
    endingRoundRef.current = false;
    setStage('setup');
  }, []);

  const handleRetryJudge = useCallback(() => {
    const elapsed = Math.max(1, ROUND_DURATION_SECONDS - remainingSecRef.current);
    void requestJudgeVerdict(activeConfigRef.current, messagesRef.current, elapsed);
  }, [requestJudgeVerdict]);

  const hasValidInput = selectedTopicId !== 'custom' || customTopic.trim().length > 0;
  const startDisabledReason = !hasValidInput
    ? 'Digite seu tema ou escolha uma opção da lista.'
    : null;
  const isFinalFifteen = stage === 'live' && remainingSec <= 15 && remainingSec > 0;

  return (
    <div className={isFinalFifteen ? 'app-shell is-final-fifteen' : 'app-shell'}>
      {isFinalFifteen ? <div className="final-fifteen-vignette" aria-hidden="true" /> : null}
      <header className={scrolled ? 'app-header is-scrolled' : 'app-header'}>
        <div className="app-header-inner">
          <button
            type="button"
            className="wordmark"
            onClick={handleNewTopic}
            aria-label="Debata com um vegano! Voltar para a página inicial"
            title="Voltar para a página inicial"
          >
            <HotSeatIcon className="wordmark-icon" />
            <span>Debata com um vegano!</span>
          </button>
          <div className="header-status">
            {stage === 'setup' ? (
              <span className="header-topic">Aprenda debatendo sobre veganismo</span>
            ) : (
              <>
                <span className="header-topic" title={activeConfig.topic}>
                  {activeConfig.topic}
                </span>
                <button
                  type="button"
                  className="header-home-btn"
                  onClick={handleNewTopic}
                  aria-label="Voltar para a página inicial"
                >
                  ← Início
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="app-stage">
        {stage === 'setup' ? (
          <SetupStage
            selectedTopicId={selectedTopicId}
            onSelectTopic={(id) => {
              if (id !== selectedTopicId) {
                setSelectedTopicId(id);
                setUserSide('A');
              }
            }}
            customTopic={customTopic}
            onCustomTopicChange={setCustomTopic}
            userSide={userSide}
            onUserSideChange={setUserSide}
            onSwapSides={() => setUserSide((s) => (s === 'A' ? 'B' : 'A'))}
            canStart={hasValidInput}
            startDisabledReason={startDisabledReason}
            systemBanner={setupError}
            sessionStats={buildCrossRoundContext(sessionMemory)}
            onClearMemory={() => {
              clearSessionMemory();
              setSessionMemory({ rounds: [] });
              crossRoundSummaryRef.current = '';
            }}
            onStartRound={() => void startRoundWithConfig(buildCurrentConfig())}
          />
        ) : null}

        {stage === 'live' ? (
          <LiveStage
            config={activeConfig}
            remainingSec={remainingSec}
            messages={messages}
            momentum={momentum}
            thinking={thinking}
            momentumTick={momentumTick}
            draft={draft}
            onDraftChange={setDraft}
            onSendMessage={() => void handleSendMessage()}
            dictationSupported={dictationSupported}
            listening={listening}
            dictationError={dictationError}
            onToggleDictation={handleToggleDictation}
            aiSpeaking={aiSpeaking}
            onEndAndJudge={endAndJudge}
          />
        ) : null}

        {stage === 'post' ? (
          <PostStage
            config={activeConfig}
            verdict={verdict}
            verdictSource={verdictSource}
            evolutionNote={evolutionNote}
            loading={judgeLoading}
            error={judgeError}
            highlightClip={null}
            onRetryJudge={handleRetryJudge}
            onRematch={handleRematch}
            onSwapAndRematch={handleSwapAndRematch}
            onNewTopic={handleNewTopic}
          />
        ) : null}
      </main>

      {stage === 'live' ? (
        <LiveDock
          ttsSupported={ttsSupported}
          ttsEnabled={ttsEnabled}
          onToggleTts={handleToggleTts}
          onEndAndJudge={endAndJudge}
        />
      ) : (
        <footer className="app-footer">
          <div className="app-footer-inner">
            <span>A primeira IA (simbólica) vegana do Brasil</span>
            <nav className="app-footer-links" aria-label="Fonte">
              <span>Veja mais em: </span>
              <a
                href="https://pelosanimais.biblioverse.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Guia Pelos Animais
              </a>
            </nav>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;

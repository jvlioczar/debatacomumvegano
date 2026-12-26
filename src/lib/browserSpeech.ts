/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Voz 100% gratuita via APIs nativas do navegador:
// - SpeechRecognition / webkitSpeechRecognition (ditado em pt-BR)
// - speechSynthesis (leitura em voz alta das respostas da IA em pt-BR)

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isDictationSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface DictationController {
  start: () => boolean;
  stop: () => void;
}

export function createDictationController(callbacks: {
  onTranscript: (finalText: string, interimText: string) => void;
  onStateChange: (listening: boolean) => void;
  onError?: (reason: string) => void;
}): DictationController {
  let recognition: SpeechRecognitionLike | null = null;
  let active = false;

  const stop = () => {
    active = false;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Already stopped
      }
      recognition = null;
    }
    callbacks.onStateChange(false);
  };

  const start = (): boolean => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      callbacks.onError?.('Seu navegador não oferece ditado gratuito por voz. Use o teclado.');
      return false;
    }
    if (active) {
      stop();
      return false;
    }

    const rec = new Ctor();
    rec.lang = 'pt-BR';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const txt = res?.[0]?.transcript || '';
        if (res.isFinal) {
          finalChunk += txt;
        } else {
          interimChunk += txt;
        }
      }
      callbacks.onTranscript(finalChunk.trim(), interimChunk.trim());
    };

    rec.onerror = (event) => {
      const code = String(event?.error || '');
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        callbacks.onError?.('Permissão do microfone bloqueada. Você pode digitar normalmente.');
      } else if (code !== 'aborted' && code !== 'no-speech') {
        callbacks.onError?.('Não foi possível captar áudio agora. Continue digitando.');
      }
      stop();
    };

    rec.onend = () => {
      if (active) {
        active = false;
        recognition = null;
        callbacks.onStateChange(false);
      }
    };

    try {
      rec.start();
      recognition = rec;
      active = true;
      callbacks.onStateChange(true);
      return true;
    } catch {
      callbacks.onError?.('Não foi possível iniciar o ditado agora.');
      callbacks.onStateChange(false);
      return false;
    }
  };

  return { start, stop };
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synth errors in restricted iframes
  }
}

export function speakPortuguese(text: string, onEnd?: () => void): void {
  if (!isTtsSupported() || !text.trim()) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.06;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const ptVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('pt-br')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
    if (ptVoice) {
      utterance.voice = ptVoice;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

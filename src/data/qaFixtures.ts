/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { createCaptionState, pushCaptionChunk, type CaptionEngineState } from '../lib/captions';
import type { DebateMessage, JudgeVerdict, MomentumState, RoundConfig } from '../types';

export type QaMode =
  | null
  | 'live'
  | 'live-urgent'
  | 'post'
  | 'loading'
  | 'missing-key'
  | 'missing-key-modal'
  | 'mic-blocked';

export function readQaMode(): QaMode {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('qa');
  switch (param) {
    case 'live':
    case 'live-urgent':
    case 'post':
    case 'loading':
    case 'missing-key':
    case 'missing-key-modal':
    case 'mic-blocked':
      return param;
    default:
      return null;
  }
}

export const QA_ROUND_CONFIG: RoundConfig = {
  topic: 'Comer carne é natural e necessário',
  userStance: 'Defendo',
  geminiStance: 'Contesto',
  voiceName: 'Fenrir',
};

export const QA_MOMENTUM: MomentumState = {
  userShare: 41,
  leader: 'GEMINI',
  reason: 'A IA apontou o apelo à natureza com precisão',
};

export function createQaMessages(): DebateMessage[] {
  return [
    {
      id: 1,
      speaker: 'GEMINI',
      text: 'Só porque comer carne acontece há muito tempo não quer dizer que esteja certo hoje. Na natureza também tem doença e violência, mas a gente evita isso. O que faz você achar justo?',
      timestampSec: 1,
      source: 'local',
      matchedRef: 'Base A',
    },
    {
      id: 2,
      speaker: 'YOU',
      text: 'Mas nós temos dentes caninos e sempre evoluímos comendo carne para sobreviver.',
      timestampSec: 14,
    },
    {
      id: 3,
      speaker: 'GEMINI',
      text: 'Conseguir comer carne não significa que a gente precise dela. No passado a gente precisava de muitas coisas que hoje já dá pra substituir. Se dá pra ficar bem sem causar dor, por que continuar?',
      timestampSec: 16,
      source: 'ai',
      matchedRef: 'Base A',
      detectedFallacy: 'Achar que natural = certo',
    },
  ];
}

export function createQaCaptionState(): CaptionEngineState {
  const start = 1_000_000;
  let state = createCaptionState();
  state = pushCaptionChunk(state, {
    speaker: 'GEMINI',
    text: 'Dizer que comer carne é natural não responde se é certo. A natureza também tem doença e violência, e não usamos isso como regra moral.',
    nowMs: start + 12_000,
    roundStartMs: start,
  });
  state = pushCaptionChunk(state, {
    speaker: 'YOU',
    text: 'Mas nós temos dentes caninos e sempre evoluímos comendo carne para sobreviver.',
    nowMs: start + 16_000,
    roundStartMs: start,
  });
  state = pushCaptionChunk(state, {
    speaker: 'GEMINI',
    text: 'Espera aí. Poder digerir algo não significa precisar dele. O passado evolutivo explica como chegamos aqui, não o que devemos fazer hoje.',
    nowMs: start + 17_200,
    roundStartMs: start,
  });
  return state;
}

export const QA_VERDICT: JudgeVerdict = {
  winner: 'GEMINI',
  headline: 'A IA venceu pela coerência lógica',
  ruling:
    'Você trouxe um argumento comum e intuitivo sobre anatomia e evolução, mas confundiu o que acontece na natureza com o que é moralmente correto. A IA separou fato de valor com clareza e desmontou a premissa de necessidade com o critério da senciência.',
  scorecard: [
    {
      dimension: 'Lógica',
      userScore: 68,
      geminiScore: 88,
      note: 'A tese escorregou na Lei de Hume ao tirar um dever moral de um fato biológico.',
    },
    {
      dimension: 'Evidência',
      userScore: 60,
      geminiScore: 84,
      note: 'Faltou distinguir capacidade digestiva de necessidade nutricional real.',
    },
    {
      dimension: 'Persuasão',
      userScore: 74,
      geminiScore: 81,
      note: 'Boa fluência na abertura, mas recuou ao ouvir o contraexemplo da tradição.',
    },
    {
      dimension: 'Firmeza',
      userScore: 82,
      geminiScore: 79,
      note: 'Manteve o tom respeitoso e respondeu rápido às perguntas de retorno.',
    },
  ],
  spiciestExchange: {
    startSec: 42,
    endSec: 48,
    userQuote: 'Nós temos caninos e evoluímos comendo carne, então é natural.',
    geminiQuote: 'Poder digerir não é precisar. O passado explica de onde viemos, não o que é justo hoje.',
    caption: 'A distinção entre fato e valor virou o eixo de Lógica.',
  },
  cracks: [
    {
      timestampSec: 28,
      moment: 'Você usou a ideia de "natural" como justificativa moral sem responder ao problema da Lei de Hume.',
      counter: 'Separe o que é natural do que é justo: medicina, óculos e vacinas não são naturais, mas são moralmente bons.',
    },
    {
      timestampSec: 48,
      moment: 'Você tratou dentes caninos como prova de necessidade obrigatória de carne.',
      counter: 'Ser onívoro significa poder obter nutrientes de várias fontes, não precisar matar animais quando há alternativas.',
    },
    {
      timestampSec: 71,
      moment: 'Na reta final, você recorreu à força do hábito sem encarar a capacidade dos animais de sofrer.',
      counter: 'Aplique o teste da imparcialidade: se uma prática causa dano evitável a um ser senciente, o hábito não basta para legitimá-la.',
    },
  ],
  talkingPoints: [
    'Separe fato de valor logo no início: descrever o que ocorre na natureza ou na história não prova que a prática seja ética.',
    'Diferencie capacidade biológica de necessidade moral: podemos escolher causar menos dano a seres capazes de sentir dor.',
    'Teste o critério com imparcialidade: o traço relevante para merecer consideração é a senciência, não a espécie ou o hábito.',
    'Evite o apelo ao nirvana: não poder zerar todo impacto não torna indiferente quanto dano evitável causamos.',
  ],
};

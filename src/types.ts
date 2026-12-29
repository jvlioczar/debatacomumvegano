/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
export type Stage = 'setup' | 'live' | 'post';
export type Speaker = 'YOU' | 'GEMINI';
export type Winner = 'USER' | 'GEMINI' | 'DRAW';
export type MomentumLeader = 'USER' | 'GEMINI' | 'EVEN';

export interface TopicPreset {
  id: string;
  title: string;
  sideA: string;
  sideB: string;
}

export interface MomentumState {
  userShare: number; // 15..85 semantic argument edge for the user
  leader: MomentumLeader;
  reason: string;
}

export interface ScorecardRow {
  dimension: string;
  userScore: number;
  geminiScore: number;
  note: string;
}

export interface ArgumentCrack {
  timestampSec: number;
  moment: string;
  counter: string;
}

export interface SpiciestExchange {
  startSec: number;
  endSec: number;
  userQuote: string;
  geminiQuote: string;
  caption: string;
}

export type TurnReviewCategory =
  | 'acerto'
  | 'acordo'
  | 'falacia'
  | 'desvio'
  | 'curta'
  | 'confusa'
  | 'repeticao'
  | 'neutra';

export interface TurnReview {
  timestampSec: number;
  userText: string;
  aiReply: string;
  category: TurnReviewCategory;
  tags: string[];
  note: string;
  sourceRef?: string | null;
}

export interface VerdictStats {
  acertos: number;
  falacias: number;
  acordos: number;
  turnos: number;
}

export interface JudgeVerdict {
  winner: Winner;
  headline: string;
  ruling: string;
  scorecard: ScorecardRow[];
  cracks: ArgumentCrack[];
  spiciestExchange: SpiciestExchange;
  talkingPoints: string[];
  turnReviews?: TurnReview[];
  stats?: VerdictStats;
}

export interface RoundConfig {
  topic: string;
  userStance: string;
  geminiStance: string;
  voiceName: string;
}

export interface ClipTranscriptHint {
  speaker: 'ME' | 'GEMINI';
  text: string;
  startSec: number; // relative to clip start (0..durationSec)
  endSec: number;
}

export interface AlignedCaptionSegment {
  speaker: 'ME' | 'GEMINI';
  startSec: number;
  endSec: number;
  text: string;
}

export interface HighlightAudioClip {
  url: string;
  bytes: Uint8Array;
  durationSec: number;
  clipStartSec: number;
  clipEndSec: number;
  rmsStepSec: number;
  userRms: number[];
  geminiRms: number[];
  transcriptHints: ClipTranscriptHint[];
}

export type DebateSource = 'ai' | 'local';

export interface DebateMessage {
  id: number;
  speaker: Speaker;
  text: string;
  timestampSec: number;
  source?: DebateSource;
  matchedRef?: string | null;
  detectedFallacy?: string | null;
}


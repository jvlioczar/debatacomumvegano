/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { JudgeVerdict, MomentumState } from '../types';

export interface LocalEntryMatch {
  key: string;
  family: string;
  q: string;
  a: string;
  score: number;
}

export interface DetectedFallacy {
  id: string;
  label: string;
  explanation: string;
  counter: string;
  matchedClause?: string;
}

export interface TurnRetrievalResult {
  matchedArgs: LocalEntryMatch[];
  bestEntry: LocalEntryMatch | null;
  matchedFallacies: string[];
  matchedBiases: string[];
  matchedEpi: string[];
  detectedFallacy: DetectedFallacy | null;
  sensitiveSupport?: { kind: string; label: string; reply: string } | null;
  compactContext: string;
  memorySummary?: string;
  fallbackReply: string;
  usedKeys: string[];
  isDevilAdvocate: boolean;
}

export function isUserDefendingVegan(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
}): boolean;

export function buildOpeningReply(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  openingPrefix?: string;
}): {
  reply: string;
  usedKeys: string[];
  matchedRef: string;
  compactContext: string;
};

export function retrieveForTurn(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  userMessage: string;
  transcript?: Array<{ speaker: 'YOU' | 'GEMINI'; text: string; timestampSec: number }>;
  usedKeys?: string[];
  remainingSec?: number;
  crossRoundSummary?: string;
}): TurnRetrievalResult;

export function computeLocalMomentum(params: {
  topic?: string;
  userStance?: string;
  geminiStance?: string;
  transcript: Array<{ speaker: 'YOU' | 'GEMINI'; text: string; timestampSec: number }>;
  detectedFallacy?: DetectedFallacy | null;
  matchedCount?: number;
}): MomentumState;

export function buildLocalVerdict(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  transcript: Array<{ speaker: 'YOU' | 'GEMINI'; text: string; timestampSec: number }>;
  durationSec: number;
}): JudgeVerdict;

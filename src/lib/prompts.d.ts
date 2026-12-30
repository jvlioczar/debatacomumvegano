/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
export const LIVE_MODEL: string;
export const JUDGE_MODEL: string;
export const JUDGE_MODEL_LABEL: string;
export const DEFAULT_VOICE: string;
export const ALLOWED_VOICES: Set<string>;
export const MOMENTUM_SYSTEM_INSTRUCTION: string;
export const JUDGE_SYSTEM_INSTRUCTION: string;

export function escapeXmlData(value: unknown): string;
export function buildClipAlignSystemInstruction(durationSec: number): string;

export function buildDebateSystemInstruction(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  knowledgeContext?: string;
}): string;

export function buildMomentumPrompt(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  transcript: Array<{ speaker: 'YOU' | 'GEMINI'; text: string; timestampSec: number }>;
}): string;

export function createMomentumResponseSchema(
  TypeEnum: Record<string, unknown>,
): Record<string, unknown>;

export function buildJudgePrompt(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  transcript: Array<{ speaker: 'YOU' | 'GEMINI'; text: string; timestampSec: number }>;
  durationSec: number;
  knowledgeContext?: string;
}): string;

export function createJudgeResponseSchema(TypeEnum: Record<string, unknown>): Record<string, unknown>;

export function buildClipAlignPrompt(params: {
  durationSec: number;
  topic: string;
  userStance: string;
  geminiStance: string;
  transcriptHints?: Array<{ speaker: 'ME' | 'GEMINI'; text: string; startSec: number; endSec: number }>;
  userSpans: Array<{ startSec: number; endSec: number }>;
  geminiSpans: Array<{ startSec: number; endSec: number }>;
}): string;

export function createClipAlignResponseSchema(
  TypeEnum: Record<string, unknown>,
): Record<string, unknown>;

export function buildHybridTurnSystemInstruction(params?: {
  isDevilAdvocate?: boolean;
}): string;

export function buildHybridTurnPrompt(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
  userMessage: string;
  transcript?: Array<{ speaker: 'YOU' | 'GEMINI'; text: string; timestampSec: number }>;
  compactContext?: string;
  memorySummary?: string;
  crossRoundSummary?: string;
  remainingSec?: number;
}): string;


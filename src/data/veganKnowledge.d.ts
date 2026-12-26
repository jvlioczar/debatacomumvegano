/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
export interface VeganKnowledgeEntry {
  q: string;
  a: string;
}

export interface VeganKnowledgeFamily {
  code: string;
  title: string;
  items: VeganKnowledgeEntry[];
}

export const VEGAN_KNOWLEDGE: {
  argumentsByFamily: VeganKnowledgeFamily[];
  fallacies: string[];
  biases: string[];
  avoidList: string[];
  political: string[];
  beyond: string[];
  epiItems: string[];
  qeVolumes: Array<{ title: string; topics: string[] }>;
};

export function buildRelevantKnowledgeContext(params: {
  topic: string;
  userStance: string;
  geminiStance: string;
}): string;

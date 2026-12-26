/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { TopicPreset } from '../types';

export const ROUND_DURATION_SECONDS = 120;

export const TOPIC_PRESETS: TopicPreset[] = [
  {
    id: 'abate-humanitario',
    title: 'Existe abate humanitário?',
    sideA: 'Existe',
    sideB: 'Não existe',
  },
  {
    id: 'comer-carne-natural',
    title: 'Comer carne é natural e necessário',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'leite-ovos',
    title: 'Leite e ovos não causam morte',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'leoes-cadeia-alimentar',
    title: 'Leões comem animais, então nós também podemos',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'plantas-sentem',
    title: 'Plantas também sentem dor',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'tradicao-cultura',
    title: 'Churrasco e tradição justificam comer carne',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'proteina-saude',
    title: 'Dieta vegana não sustenta saúde e proteína',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'consumo-individual',
    title: 'Virar vegano não muda nada na prática',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'elitismo-veganismo',
    title: 'Veganismo é elitista e caro',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'senciencia-especismo',
    title: 'Humanos valem mais do que outros animais',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'testes-animais',
    title: 'Testes em animais são inevitáveis para a ciência',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'animais-selvagens',
    title: 'Devemos nos importar com animais selvagens?',
    sideA: 'Sim',
    sideB: 'Não',
  },
];

export const DEFAULT_TOPIC_ID = 'comer-carne-natural';
export const DEFAULT_VOICE = 'Fenrir';

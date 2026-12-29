/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { TopicPreset } from '../types';

export const ROUND_DURATION_SECONDS = 105;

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
  {
    id: 'moral-relativa',
    title: 'Moral é relativa e cada um decide o que é certo',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'soja-desmatamento',
    title: 'Soja vegana desmata tanto quanto a pecuária',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'colheita-mata-animais',
    title: 'Plantar verduras também mata animais na colheita',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'rodeio-cultura',
    title: 'Rodeios, vaquejada e zoológicos têm valor cultural',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'ex-vegano-desistencia',
    title: 'Tanta gente desistindo prova que é inviável',
    sideA: 'Defendo',
    sideB: 'Contesto',
  },
  {
    id: 'carne-cultivada',
    title: 'Carne cultivada em laboratório resolve tudo?',
    sideA: 'Sim',
    sideB: 'Não',
  },
  {
    id: 'politica-propriedade',
    title: 'O Estado deve regular ou deixar o mercado livre?',
    sideA: 'Mercado livre',
    sideB: 'Regular',
  },
  {
    id: 'esquerda-direita-causa',
    title: 'Veganismo é pauta de esquerda ou de todo mundo?',
    sideA: 'De esquerda',
    sideB: 'De todo mundo',
  },
  {
    id: 'reducao-vs-veganismo',
    title: 'Reduzir a carne já basta ou precisa parar tudo?',
    sideA: 'Reduzir basta',
    sideB: 'Parar tudo',
  },
  {
    id: 'peixes-invertebrados',
    title: 'Peixes, camarões e ostras merecem a mesma proteção?',
    sideA: 'Sim',
    sideB: 'Não',
  },
  {
    id: 'religiao-etica-animal',
    title: 'Fé e tradição religiosa apoiam comer carne?',
    sideA: 'Apoiam',
    sideB: 'Não justificam',
  },
  {
    id: 'ia-futuro-direitos',
    title: 'No futuro, mentes digitais poderiam ter direitos?',
    sideA: 'Sim',
    sideB: 'Não',
  },
];

export const DEFAULT_TOPIC_ID = 'comer-carne-natural';
export const DEFAULT_VOICE = 'Fenrir';

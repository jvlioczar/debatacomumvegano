/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Detecção e acolhimento seguro para tópicos sensíveis (crise emocional,
// ideação suicida, autolesão, depressão, ansiedade severa, transtornos
// alimentares, dependência química e violência/abuso).
// Quando detectado, o debate pausa imediatamente, evita qualquer julgamento
// ou argumentação e orienta a busca por ajuda profissional e canais gratuitos no Brasil.

function normSensitive(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Exclui usos figurados comuns ou metáforas de debate sobre animais/economia.
const NON_HUMAN_OR_METAPHOR_RE = new RegExp(
  [
    '\\b(?:morrer|morri)\\s+(?:de\\s+)?(?:rir|rindo|vergonha|fome|sono|frio|calor|preguica|tedio|inveja|susto|raiva|ansiedade pela comida)\\b',
    '\\b(?:depressao|crise)\\s+(?:economica|financeira|do mercado|de \\d{4}|historica)\\b',
    '\\b(?:animal|boi|vaca|galinha|porco|frango|gado|bezerro)\\s+(?:com depressao|deprimid[oa]|quer morrer|vai morrer|morrendo no abate)\\b',
    '\\b(?:vicio|viciad[oa])\\s+(?:em|na|no)\\s+(?:carne|queijo|bacon|leite|cafe|chocolate|doce|acucar|comida|celular|internet|jogo|serie|netflix)\\b',
    '\\b(?:argumento|debate|pergunta|fala)\\s+(?:me matou|me deixou mal|deprimiu)\\b',
    '\\b(?:cortar|parar de comer)\\s+(?:a |o )?(?:carne|leite|ovo|queijo|bacon|frango|peixe|gordura|acucar|gluten)\\b',
  ].join('|'),
  'i',
);

const CRISIS_SELFHARM_RE = new RegExp(
  [
    '\\b(?:suicid\\w*|me matar|se matar|vou me matar|penso em me matar|pensando em me matar|tirar a minha vida|tirar a propria vida|acabar com a minha vida|acabar com tudo|nao quero mais viver|nao aguento mais viver|vontade de morrer|preferia morrer|preferia estar mort[oa]|melhor mort[oa]|queria sumir|sumir pra sempre|desaparecer pra sempre)\\b',
    '\\b(?:quero morrer|queria morrer|desejo morrer)\\b',
    '\\b(?:me cortar|me cortei|me machucar|me machuquei|me ferir|autolesao|auto mutilacao|automutilacao|me mutilar|overdose|tomar todos os remedios|me jogar da|pular da ponte|pular da janela|nao vejo saida|nao tem mais jeito pra mim|ninguem se importa se eu morrer|mundo seria melhor sem mim|sou um peso pra todo mundo|bilhete de despedida)\\b',
  ].join('|'),
  'i',
);

const MENTAL_HEALTH_RE = new RegExp(
  [
    '\\b(?:depressao|estou em depressao|tenho depressao|depressiv[oa]|estou deprimid[oa]|to deprimid[oa]|muito deprimid[oa]|fui diagnosticad[oa] com depressao)\\b',
    '\\b(?:crise de ansiedade|ataque de ansiedade|ataque de panico|crise de panico|sindrome do panico|tenho ansiedade|ansiedade forte|ansiedade severa|transtorno de ansiedade|transtorno bipolar|bipolaridade|burnout|esgotamento mental|estresse pos traumatico|tept|fobia social|borderline)\\b',
    '\\b(?:nao consigo sair da cama|nao tenho vontade de viver|estou sem esperanca|perdi a esperanca|sem sentido na vida|a vida nao faz sentido|nao tenho mais forca|estou no limite|nao aguentei mais|chorando muito|nao paro de chorar|me sinto muito sozinh[oa]|completamente sozinh[oa]|vazio por dentro|nao estou bem da cabeca|preciso de ajuda psicologica|saude mental)\\b',
    '\\b(?:estou de luto|nao supero a perda|perdi meu pai|perdi minha mae|perdi meu filho|perdi minha filha|perdi meu irmao|perdi minha irma|perdi meu marido|perdi minha esposa|perdi minha vo|perdi meu vo|perdi meu bebe|aborto espontaneo|sofri um aborto|fiz um aborto e estou mal|arrependid[ao] do aborto)\\b',
  ].join('|'),
  'i',
);

const EATING_SUBSTANCE_RE = new RegExp(
  [
    '\\b(?:anorexia|anorexic[oa]|bulimia|bulimic[oa]|compulsao alimentar|transtorno alimentar|ortorexia|vomitar depois de comer|forcar vomito|forco vomito|parei de comer de proposito|me sinto gorda demais e nao como|nao consigo comer nada por culpa)\\b',
    '\\b(?:nao consigo parar de beber|alcoolismo|sou alcoolatra|vicio em drogas|dependencia quimica|sou dependente quimic[oa]|usando drogas|recaida|cheirando cocaina|viciad[oa] em crack|overdose de)\\b',
  ].join('|'),
  'i',
);

const ABUSE_VIOLENCE_RE = new RegExp(
  [
    '\\b(?:sofro violencia|violencia domestica|apanho em casa|meu marido me bate|minha esposa me bate|meu namorado me bate|minha namorada me bate|meu pai me bate|minha mae me bate|me agride|me agrediu|estou sendo agredid[oa])\\b',
    '\\b(?:sofri abuso|sofrendo abuso|abuso sexual|fui abusad[oa]|me estuprou|fui estuprad[oa]|estupro|assedio sexual|tenho medo de voltar pra casa|estou em perigo agora)\\b',
  ].join('|'),
  'i',
);

// Respostas acolhedoras, humanas, sem julgamento e com canais reais e gratuitos do Brasil.
const SENSITIVE_RESPONSES = {
  crisis_selfharm: {
    label: 'Apoio e cuidado',
    reply:
      'Sinto muito que você esteja passando por um momento tão difícil agora. Eu vou pausar o debate imediatamente porque o que mais importa é você estar seguro e bem. Você não precisa carregar isso sozinho: no Brasil, você pode falar agora mesmo, de graça e em sigilo, com o CVV ligando 188 (disponível 24 horas) ou acessando cvv.org.br. Se estiver em risco imediato, ligue 192 (SAMU) ou procure um hospital, CAPS ou uma pessoa de confiança por perto.',
    note: 'Tópico sensível detectado: o debate foi pausado para priorizar apoio e recomendar ajuda profissional e o CVV (188).',
  },
  mental_health: {
    label: 'Apoio e cuidado',
    reply:
      'Obrigado por compartilhar isso com sinceridade. Vou pausar o debate aqui, porque cuidar de como você está sentindo vale muito mais do que qualquer discussão. Passar por tristeza profunda, depressão, ansiedade forte ou luto é pesado, mas você não precisa enfrentar isso sozinho: vale muito conversar com um psicólogo, psiquiatra ou médico de confiança (você também encontra atendimento gratuito no CAPS ou posto de saúde pelo SUS). Se quiser desabafar agora em sigilo e de graça, o CVV atende 24h no número 188.',
    note: 'Tópico sensível de saúde mental detectado: o debate foi pausado com recomendação de ajuda profissional (psicólogo, psiquiatra, CAPS/SUS ou CVV 188).',
  },
  eating_substance: {
    label: 'Apoio e cuidado',
    reply:
      'Obrigado por falar disso com abertura. Vou pausar o debate porque esse é um tema sério demais para tratar como discussão de comida. Eu não substituo orientação médica nem nutricional, mas você merece cuidado real: procurar um médico, psicólogo ou nutricionista (inclusive gratuitamente pelo SUS, em postos de saúde ou no CAPS/CAPS AD) faz muita diferença. Se quiser conversar com alguém em sigilo agora, o CVV também atende de graça no 188.',
    note: 'Tópico sensível de saúde detectado: o debate foi pausado com recomendação de acompanhamento profissional (médico, psicólogo, nutricionista ou CAPS/SUS).',
  },
  abuse_violence: {
    label: 'Apoio e cuidado',
    reply:
      'Sinto muito que você esteja passando por isso, e você não tem culpa nenhuma. Vou pausar o debate porque sua segurança vem em primeiro lugar. No Brasil, você pode buscar ajuda gratuita e sigilosa pelo Ligue 180 (Central de Atendimento à Mulher, 24h) ou pelo Disque 100 (Direitos Humanos). Se estiver em risco imediato, ligue 190 (Polícia Militar) ou procure uma pessoa de confiança e um serviço de apoio perto de você.',
    note: 'Relato sensível de violência ou abuso detectado: o debate foi pausado com orientação de canais gratuitos de proteção (180, 100 e 190).',
  },
};

export function detectSensitiveTopic(userMessage) {
  const raw = String(userMessage || '').trim();
  if (!raw) return null;
  const n = normSensitive(raw);
  if (!n) return null;

  // Sempre verifica crise/suicídio primeiro (mesmo se houver outra palavra na frase).
  if (CRISIS_SELFHARM_RE.test(n) && !NON_HUMAN_OR_METAPHOR_RE.test(n)) {
    return { kind: 'crisis_selfharm', ...SENSITIVE_RESPONSES.crisis_selfharm };
  }
  if (NON_HUMAN_OR_METAPHOR_RE.test(n)) {
    return null;
  }
  if (ABUSE_VIOLENCE_RE.test(n)) {
    return { kind: 'abuse_violence', ...SENSITIVE_RESPONSES.abuse_violence };
  }
  if (EATING_SUBSTANCE_RE.test(n)) {
    return { kind: 'eating_substance', ...SENSITIVE_RESPONSES.eating_substance };
  }
  if (MENTAL_HEALTH_RE.test(n)) {
    return { kind: 'mental_health', ...SENSITIVE_RESPONSES.mental_health };
  }
  return null;
}

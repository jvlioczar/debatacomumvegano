/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Motor socrático + consulta ao glossário completo de pelosanimais.biblioverse.org
// e detecção de argumentos frágeis listados em argumentos-ruins.html.

import { GLOSSARIO_ENTRIES } from '../data/glossarioBank.js';

function normSimple(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const DEF_QUERY_RE = /\b(?:o que (?:e|eh|sao|significa|quer dizer)|significado de|definicao de|defina|como se define|explica(?:r)? (?:o que e|o conceito de|o termo)?|me explica|qual (?:e )?a definicao de)\s+([a-z0-9à-ÿ\s-]{2,52})/i;

export function lookupGlossarioTerm(userMessage) {
  const raw = normSimple(userMessage);
  if (!raw) return null;
  const m = raw.match(DEF_QUERY_RE);
  if (!m) return null;

  const query = normSimple(
    m[1]
      .replace(/^(?:um|uma|o|a|os|as|esse|essa|isso de|termo|conceito de|palavra)\s+/i, '')
      .replace(/[?!.,;:]+$/g, '')
      .trim(),
  );
  if (!query || query.length < 2) return null;

  // 1º: correspondência exata
  let best = GLOSSARIO_ENTRIES.find(([, key]) => key === query) || null;
  // 2º: termo contido na pergunta ou vice-versa (prioriza o match mais longo)
  if (!best) {
    const candidates = GLOSSARIO_ENTRIES.filter(([, key]) => {
      if (key.length < 4) return false;
      return query === key || query.startsWith(`${key} `) || query.endsWith(` ${key}`) || query.includes(` ${key} `) || (query.length >= 5 && key.includes(query));
    }).sort((a, b) => b[1].length - a[1].length);
    best = candidates[0] || null;
  }

  if (!best) return null;
  const [term, key, def] = best;
  return { term, key, def };
}

export function buildGlossarioSocraticReply(hit, { isDevilAdvocate = false } = {}) {
  const cleanDef = String(hit.def || '')
    .replace(/\s+/g, ' ')
    .replace(/\.+$/, '')
    .trim();
  if (isDevilAdvocate) {
    return `No glossário do Guia Pelos Animais, "${hit.term}" significa: ${cleanDef}. Como você usaria essa ideia para responder quem discorda de você na prática?`;
  }
  return `Pelo glossário do Guia Pelos Animais, "${hit.term}" quer dizer: ${cleanDef}. Pensando com calma sobre esse conceito, como ele muda ou confirma o que você pensa sobre o nosso tema?`;
}

// Exemplos clássicos de argumentos frágeis catalogados em argumentos-ruins.html.
// Quando o usuário defende os animais usando um desses atalhos imprecisos,
// o debatedor aponta com respeito e usa uma pergunta socrática para fortalecer a defesa.
export const WEAK_VEGAN_ARGUMENTS = [
  {
    id: 'adulto-bebe-leite',
    match: /\b(nenhum animal adulto bebe leite|so humano bebe leite|leite de outra especie|bebe leite depois de adulto)\b/i,
    reply: 'Esse argumento do "nenhum outro adulto bebe leite" é fácil de desmontar: nenhum outro animal cozinha, usa avião ou lê livros, e nem por isso isso é errado. Não seria mais forte focar direto no que acontece com a vaca e o bezerro?',
  },
  {
    id: 'ovo-menstruacao',
    match: /\b(ovo e menstruacao|menstruacao de galinha|galinha menstrua)\b/i,
    reply: 'Chamar ovo de menstruação soa forte, mas biologicamente não está certo e faz muita gente fechar o ouvido pro seu ponto. Como você explicaria o problema dos ovos falando só do que acontece com as galinhas e os pintinhos machos?',
  },
  {
    id: 'humano-herbivoro',
    match: /\b(humano e herbivoro|ser humano e herbivoro|somos herbivoros|somos frugivoros)\b/i,
    reply: 'A biologia classifica humanos como onívoros, não como herbívoros estritos, então dizer o contrário abre espaço pra alguém te corrigir fácil. Se nós conseguimos viver bem com plantas mesmo sendo onívoros, por que precisamos depender dessa frase?',
  },
  {
    id: 'gorila-forte',
    match: /\b(gorila|touro|elefante|cavalo).*(forte|musculo|proteina).*(planta|grama|so planta)|so planta.*(gorila|touro|elefante)\b/i,
    reply: 'Comparar nosso intestino com o de um gorila ou boi não fecha bem a conta, porque o sistema digestivo deles é muito diferente do nosso. Não convence bem mais citar atletas humanos reais e comida acessível como feijão e soja?',
  },
  {
    id: 'brocolis-proteina',
    match: /\b(brocolis tem mais proteina|espinafre tem mais proteina)\b/i,
    reply: 'Na prática, por caloria até parece alto, mas ninguém come três quilos de brócolis no almoço! Comparar com feijão, lentilha, amendoim e soja não deixa o seu argumento bem mais pé no chão?',
  },
  {
    id: 'nao-precisa-b12',
    match: /\b(nao precisa (?:de |suplementar )?b12|vegano nao precisa de vitamina|b12 vem de planta|b12 na terra)\b/i,
    reply: 'Cuidado com esse ponto: hoje a ciência mostra que quem evita origem animal precisa sim garantir vitamina B12 por suplemento ou alimentos fortificados. Admitir isso com honestidade e lembrar que a cápsula é simples e barata não passa bem mais confiança?',
  },
  {
    id: 'carne-cultivada-nao-vegana',
    match: /\b(carne cultivada nao e vegana|carne de laboratorio nao e vegana)\b/i,
    reply: 'Muita gente discute esse rótulo, mas a pergunta prática mais forte é: se uma tecnologia conseguir produzir carne sem matar nem fazer animais sofrerem, por que não apoiar algo que salva tantas vidas?',
  },
];

export function detectWeakVeganArgument(userMessage) {
  const norm = normSimple(userMessage);
  if (!norm) return null;
  return WEAK_VEGAN_ARGUMENTS.find((w) => w.match.test(norm)) || null;
}

// Perguntas socráticas universais (teste de coerência, distinção, consequência e inversão de papel)
export const SOCRATIC_TESTS = {
  vegan: [
    'Se colocarmos esse mesmo critério em outra situação parecida, por exemplo com um cachorro, ele ainda se sustenta?',
    'Qual é, na sua visão, a diferença exata que faz uma dor importar e a outra não?',
    'Se levarmos esse raciocínio até o fim, que outras coisas ele acabaria justificando?',
    'Se alguém usasse esse mesmo motivo numa decisão que te afetasse diretamente, ainda pareceria justo?',
    'Fazendo uma pausa rápida: essa ideia realmente te convence, ou ela só parece normal porque crescemos com ela?',
  ],
  devil: [
    'Se levarmos essa regra até as últimas consequências, ela continua viável na vida real?',
    'Qual é a diferença concreta entre os casos em que você aceita uma exceção e os que não aceita?',
    'Como você convenceria alguém que vive uma rotina apertada usando só esse argumento?',
    'Você consegue pensar no ponto mais forte contra a sua própria ideia?',
  ],
};

// Pontos rápidos de "argumentos ruins / além do veganismo / exploração" para dar
// contexto completo ao Gemini quando o servidor de IA estiver ativo.
export function getSiteKnowledgeSummary() {
  return [
    'Fontes conectadas do Guia Pelos Animais (pelosanimais.biblioverse.org):',
    '- 301 objeções das famílias A a N e mapa de raciocínio conectado (debate.html).',
    '- 29 objeções políticas e éticas (objecoes-politicas.html): liberalismo, libertarianismo, conservadorismo, marxismo, anarquismo, utilitarismo, contratualismo, capacidades, deontologia, comunitarismo, igualitarismo, ética do cuidado, virtudes, feminismo, antidiscriminação, interseccionalidade, multiculturalismo, pacifismo, altruísmo eficaz, longoprazismo, ambientalismo, pragmatismo, estoicismo, lei natural, religião, ética do discurso, egoísmo, relativismo e humanismo, além das visões pela esquerda e pela direita.',
    '- 756 verbetes do glossário oficial (glossario.html), 34 falácias, 71 vieses cognitivos, argumentos frágeis a evitar (argumentos-ruins.html), exploração por área (exploracao.html) e temas além do veganismo (alem-do-veganismo.html).',
    '- Método socrático: reconheça o que há de honesto na fala da pessoa, responda em linguagem simples e termine com UMA pergunta calma que teste o critério, a coerência ou a consequência da própria ideia dela.',
  ].join('\n');
}

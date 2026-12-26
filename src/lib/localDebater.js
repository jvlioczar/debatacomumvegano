/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Motor local inteligente: busca semântica leve nos 301 pares de
// argumentos, 34 falácias, 71 vieses e textos de ética animal.
// Serve tanto para filtrar o contexto compacto enviado à IA gratuita
// quanto para responder diretamente em português simples quando não há
// servidor de IA ativo ou se a cota gratuita acabar.

import { VEGAN_KNOWLEDGE } from '../data/veganKnowledge.js';
import { buildEmptyTranscriptVerdict, clampString, sanitizeNoEmDash } from './verdict.js';

const STOPWORDS = new Set([
  'para', 'como', 'mais', 'menos', 'muito', 'muita', 'muitos', 'muitas',
  'isso', 'esse', 'essa', 'este', 'esta', 'eles', 'elas', 'voce', 'voces',
  'nosso', 'nossa', 'nossos', 'nossas', 'com', 'sem', 'por', 'uma', 'uns',
  'umas', 'dos', 'das', 'nos', 'nas', 'pelo', 'pela', 'pelos', 'pelas',
  'seu', 'sua', 'seus', 'suas', 'nao', 'sao', 'tem', 'ter', 'ser', 'foi',
  'vai', 'mas', 'tambem', 'tudo', 'toda', 'todo', 'todos', 'pode', 'podem',
  'deve', 'devem', 'animal', 'animais', 'vegano', 'vegana', 'veganos',
  'veganismo', 'sobre', 'porque', 'quando', 'onde', 'qual', 'quais', 'que',
  'aqui', 'agora', 'acho', 'achar', 'coisa', 'coisas', 'gente', 'pessoa',
  'pessoas', 'fazer', 'feita', 'feito', 'falar', 'disse', 'dizer', 'entao',
  'ainda', 'mesmo', 'mesma', 'apenas', 'somente', 'entre', 'depois', 'antes',
  'contra', 'favor', 'defendo', 'contesto', 'sim', 'verdade', 'errado',
  'certo', 'justo', 'moral', 'etica', 'vida', 'vidas',
]);

// Mapa de conceitos para ampliar matches sem precisar de embeddings pagos.
const CONCEPT_GROUPS = [
  ['canino', 'caninos', 'dente', 'dentes', 'evolucao', 'evoluiu', 'onivoro', 'onivoros', 'biologia', 'anatomia', 'intestino', 'estomago'],
  ['leao', 'leoes', 'predador', 'predadores', 'selva', 'cadeia', 'alimentar', 'tigre', 'lobo', 'tubarao', 'carnivoro', 'natureza', 'natural'],
  ['planta', 'plantas', 'alface', 'cenoura', 'soja', 'vegetal', 'vegetais', 'arvore', 'sentem', 'sente', 'dor', 'sistema', 'nervoso'],
  ['leite', 'laticinio', 'laticinios', 'queijo', 'manteiga', 'vaca', 'vacas', 'bezerro', 'bezerros', 'ordenha'],
  ['ovo', 'ovos', 'galinha', 'galinhas', 'pintinho', 'pintinhos', 'poedeira', 'poedeiras', 'caipira'],
  ['abate', 'abatedouro', 'matar', 'morte', 'humanitario', 'humanitaria', 'sofre', 'sofrer', 'sofrimento', 'indolor', 'bem', 'estar', 'feliz', 'pasto'],
  ['tradicao', 'cultura', 'cultural', 'costume', 'habito', 'churrasco', 'familia', 'religiao', 'biblia', 'ancestral', 'ancestrais', 'sempre'],
  ['proteina', 'proteinas', 'ferro', 'calcio', 'b12', 'vitamina', 'saude', 'saudavel', 'nutriente', 'nutrientes', 'dieta', 'fraqueza', 'anemia', 'musculo', 'academia'],
  ['caro', 'cara', 'elitista', 'elite', 'rico', 'ricos', 'pobre', 'pobres', 'acessivel', 'dinheiro', 'preco', 'orcamento', 'feijao', 'arroz'],
  ['mudar', 'muda', 'nada', 'inutil', 'impacto', 'boicote', 'mercado', 'demanda', 'oferta', 'empresa', 'empresas', 'sistema', 'capitalismo', 'individual'],
  ['ciencia', 'teste', 'testes', 'remedio', 'remedios', 'vacina', 'vacinas', 'laboratorio', 'cura', 'doenca', 'medicina', 'pesquisa'],
  ['selvagem', 'selvagens', 'floresta', 'ecossistema', 'ecologia', 'meio', 'ambiente', 'desmatamento', 'agua', 'clima', 'soja', 'colheita', 'ratos', 'insetos'],
  ['inteligencia', 'inteligente', 'razao', 'racional', 'especie', 'especismo', 'humano', 'humanos', 'superior', 'vale', 'valor', 'bebe', 'bebe', 'deficiencia', 'cachorro', 'cao', 'gato', 'porco'],
  ['perfeito', 'perfeicao', 'hipocrita', 'hipocrisia', 'celular', 'carro', 'roupa', 'inseto', 'formiga', 'mosquito', 'acidente', 'impossivel'],
  ['sabor', 'gosto', 'gostoso', 'gostosa', 'prazer', 'comida', 'vontade', 'saudade', 'bacon', 'picanha', 'carne'],
  ['emprego', 'empregos', 'fazendeiro', 'fazendeiros', 'pecuarista', 'economia', 'industria', 'trabalho', 'renda'],
];

const FALLACY_DETECTORS = [
  {
    id: 'apelo-natureza',
    label: 'Achar que natural = certo',
    pattern: /\b(natur(al|eza)|instinto|le[aã]o|le[oõ]es|predador|cadeia alimentar|selva|evolu(i|c|í)|canin[oa]s?|biologia)\b/i,
    explanation: 'só porque acontece na natureza não quer dizer que esteja certo pra gente.',
    counter: 'Na natureza também tem doença e briga, mas a gente usa remédio e evita violência. Hoje dá pra escolher melhor.',
  },
  {
    id: 'apelo-tradicao',
    label: 'Fazer só por costume',
    pattern: /\b(sempre foi|sempre com(i|emos|eram)|tradi[cç][aã]o|cultura|costume|todo mundo|normal|ancestra|churrasco|h[aá]bito|gera[cç][oõ]es)\b/i,
    explanation: 'fazer algo há muito tempo ou muita gente fazer não prova que é justo.',
    counter: 'Costume muda com o tempo. Muita coisa que já foi normal hoje a gente entende que machucava demais.',
  },
  {
    id: 'nirvana',
    label: 'Pensamento de tudo ou nada',
    pattern: /\b(perfeit[oa]|imposs[ií]vel evitar|n[aã]o zera|colheita|ratos?|celular|mosquito|formiga|mata[mr]? inseto|tamb[eé]m mata)\b/i,
    explanation: 'não dá pra evitar todo o dano do mundo, mas isso não impede de evitar o maior.',
    counter: 'Ninguém consegue zerar tudo, mas escolher o que causa bem menos dor já faz muita diferença.',
  },
  {
    id: 'tu-quoque',
    label: 'Mudar o foco pra pessoa',
    pattern: /\b(hip[oó]crita|hipocrisia|voc[eê] tamb[eé]m|seu celular|seu carro|e o seu|mas voc[eê] usa|ningu[eé]m [eé] santo)\b/i,
    explanation: 'apontar um erro de quem fala não muda se o assunto em si é certo ou errado.',
    counter: 'Mesmo se a pessoa não for perfeita, a dor que os animais sentem continua sendo real.',
  },
  {
    id: 'futilidade',
    label: 'Achar que um não muda nada',
    pattern: /\b(n[aã]o muda nada|n[aã]o faz diferen[cç]a|um s[oó]|uma pessoa|o sistema|capitalismo|vai continuar vendendo|gota no oceano)\b/i,
    explanation: 'toda mudança grande começa com gente comum mudando aos poucos.',
    counter: 'Se ninguém fizesse a sua parte porque é pouco, ninguém votava nem reciclava. Junto, pesa no mercado.',
  },
  {
    id: 'falsa-dicotomia',
    label: 'Ver só dois extremos',
    pattern: /\b(ou come|ou morre|s[oó] tem duas|n[aã]o tem alternativa|inevit[aá]vel|obrigat[oó]rio|precisa matar)\b/i,
    explanation: 'parece que não existe meio-termo, mas hoje tem opção fácil no mercado.',
    counter: 'A escolha não é entre passar fome ou comer carne. Dá pra comer bem e barato sem matar animais.',
  },
  {
    id: 'apelo-prazer',
    label: 'Colocar gosto acima da dor',
    pattern: /\b(gostos[oa]|sabor|prazer|delici[oa]s[oa]|picanha|bacon|amo carne|adoro queijo)\b/i,
    explanation: 'o gosto dura alguns minutos, mas o animal perde a vida inteira.',
    counter: 'Dá pra fazer comida muito gostosa sem causar dor. O prazer de comer não deveria valer mais que uma vida.',
  },
  {
    id: 'especismo',
    label: 'Usar inteligência como régua',
    pattern: /\b(humanos? s[aã]o superiores?|valem? mais|n[aã]o pensam?|racional|intelig[eê]ncia|bichos? n[aã]o|s[oó] [eé] um animal)\b/i,
    explanation: 'ser mais inteligente não dá direito de machucar quem também sente dor.',
    counter: 'A gente protege bebês e pessoas com deficiência mesmo sem eles raciocinarem como um adulto. Sentir dor é o que importa.',
  },
];

const DEVIL_ADVOCATE_OPENERS = [
  'Vou testar sua defesa com uma pergunta comum: mesmo sabendo que animais sentem dor, como você responde a quem diz que comer carne é cultura e já faz parte da família?',
  'Vou jogar do lado contrário agora: se até na plantação de verduras morrem insetos, por que ser vegano faria tanta diferença assim?',
];

const VEGAN_OPENERS_BY_CONCEPT = [
  'Vamos direto ao ponto: hoje dá pra comer bem sem precisar de carne, leite ou ovos. Por que ainda valeria a pena causar dor a animais?',
  'Começou! Qual é o seu argumento mais forte para defender seu lado sem falar só de costume ou gosto?',
];

// Réplicas curtas e naturais em português do dia a dia para os temas mais comuns.
// Mantêm a mesma lógica do Guia Pelos Animais sem copiar anotações telegráficas.
const CONCEPT_REBUTTALS = [
  {
    id: 'leite',
    pattern: /\b(leite|latic[ií]nio|queijo|manteiga|ordenha|bezerro|vaca leiteira)\b/i,
    reply: 'Para a vaca dar leite, ela precisa ter filhotes o tempo todo. O bezerro é separado logo cedo e, quando a vaca produz menos, ela também vai para o abate.',
  },
  {
    id: 'ovo',
    pattern: /\b(ovo|ovos|galinha|pintinho|poedeira|caipira|galinha feliz)\b/i,
    reply: 'Mesmo em granjas com selo "caipira" ou "feliz", os pintinhos machos não põem ovos e costumam ser descartados logo ao nascer. E a galinha também é morta quando para de render.',
  },
  {
    id: 'planta',
    pattern: /\b(planta|plantas|alface|cenoura|verdura|vegeta(l|is)|[aá]rvore).*(dor|sente|sofre|vida)|(dor|sente|sofre).*(planta|plantas|alface|cenoura)\b/i,
    reply: 'Plantas não têm cérebro nem nervos, então não sentem medo nem dor como um animal sente. Além disso, criar gado gasta muito mais plantas do que comer direto do prato.',
  },
  {
    id: 'proteina-saude',
    pattern: /\b(prote[ií]na|b12|ferro|c[aá]lcio|vitamina|sa[uú]de|saud[aá]vel|anemia|fraqueza|nutriente|m[uú]sculo|academia|dieta)\b/i,
    reply: 'Dá pra ter proteína, ferro e força com comida simples como feijão, arroz, lentilha e soja. A vitamina B12, inclusive, vem de bactérias e costuma ser dada até aos animais de criação.',
  },
  {
    id: 'caro-acesso',
    pattern: /\b(car[oa]|elitista|elite|rico|pobre|acess[ií]vel|dinheiro|pre[cç]o|or[cç]amento)\b/i,
    reply: 'O que pesa no bolso são os produtos prontos que imitam carne. O básico do dia a dia brasileiro, como arroz, feijão, legumes e proteína de soja, costuma sair bem mais em conta.',
  },
  {
    id: 'abate-humanitario',
    pattern: /\b(abate|abatedouro|humanit[aá]ri[oa]|indolor|bem[- ]estar|sem dor|morre r[aá]pido|bem tratad[oa])\b/i,
    reply: 'Mesmo quando tentam diminuir o sofrimento antes, o animal ainda perde a vida jovem e sem necessidade. Quando não precisamos matar, tirar uma vida continua sendo um dano evitável.',
  },
  {
    id: 'ciencia-testes',
    pattern: /\b(ci[eê]ncia|teste|testes|rem[eé]dio|vacina|laborat[oó]rio|cura|doen[cç]a|medicina|pesquisa)\b/i,
    reply: 'Na saúde humana a conversa é sobre necessidade extrema, onde nem sempre existe troca pronta. Já no prato do dia a dia a gente tem escolha fácil, então não faz sentido usar um caso pra justificar o outro.',
  },
  {
    id: 'emprego-economia',
    pattern: /\b(emprego|fazendeiro|pecuarista|economia|ind[uú]stria|trabalho|renda|agroneg[oó]cio)\b/i,
    reply: 'Todo setor muda com o tempo, como já aconteceu com várias outras profissões. Produzir alimentos vegetais também gera emprego e renda no campo, só que com menos dano e menos desperdício.',
  },
  {
    id: 'leao-natureza',
    pattern: /\b(le[aã]o|le[oõ]es|predador|cadeia alimentar|selva|canin[oa]s?|dentes?|on[ií]vor[oa]s?|carn[ií]vor[oa]s?|evolu[ií]|biologia|natur(al|eza))\b/i,
    reply: 'A natureza também tem doença e briga, mas a gente usa remédio e evita violência. Um leão não tem supermercado nem escolha; nós temos, e hoje conseguimos viver bem sem causar dor.',
  },
  {
    id: 'tradicao-cultura',
    pattern: /\b(tradi[cç][aã]o|cultura|costume|h[aá]bito|churrasco|fam[ií]lia|sempre foi|sempre com(i|emos|eram)|ancestra|religi[aã]o|b[ií]blia)\b/i,
    reply: 'Costume muda com o tempo, e dá pra manter o churrasco e a mesa cheia com gente querida usando outras comidas. Fazer algo há muito tempo não quer dizer que continue certo hoje.',
  },
  {
    id: 'futilidade-mudar',
    pattern: /\b(um s[oó]|uma pessoa|n[aã]o muda nada|n[aã]o faz diferen[cç]a|gota no oceano|in[uú]til|capitalismo|o sistema|vai continuar)\b/i,
    reply: 'Uma pessoa sozinha não resolve o mundo inteiro, mas toda mudança começa com gente comum fazendo a sua parte. Quando muita gente deixa de comprar, a oferta muda no mercado.',
  },
  {
    id: 'perfeicao-colheita',
    pattern: /\b(perfeit[oa]|imposs[ií]vel evitar|n[aã]o zera|colheita|ratos?|insetos?|formiga|mosquito|acidente|hip[oó]crita|hipocrisia|celular)\b/i,
    reply: 'Ninguém consegue evitar cem por cento de dano na vida, mas isso não impede de evitar o maior e o mais fácil. Entre machucar sem querer e mandar criar e abater de propósito existe uma diferença enorme.',
  },
  {
    id: 'sabor-prazer',
    pattern: /\b(gostos[oa]|sabor|prazer|delici[oa]s[oa]|picanha|bacon|amo carne|adoro queijo|vontade|saudade)\b/i,
    reply: 'O gosto bom dura poucos minutos, mas o animal paga com a vida inteira. Com tempero certo, dá pra comer pratos muito gostosos sem precisar desse custo.',
  },
  {
    id: 'selvagens',
    pattern: /\b(selvagem|selvagens|floresta|ecossistema|ecologia|desmatamento|meio ambiente|clima|\b[aá]gua\b)\b/i,
    reply: 'Mesmo fora das fazendas, animais sentem dor, fome e medo. Proteger o meio ambiente e diminuir a criação intensiva ajuda tanto o planeta quanto milhões de animais.',
  },
  {
    id: 'especie-inteligencia',
    pattern: /\b(intelig[eê]ncia|inteligente|racional|superiores?|valem? mais|bichos? n[aã]o|s[oó] [eé] um animal|cachorro|c[aã]o|gato|porco)\b/i,
    reply: 'A gente protege bebês e pessoas com deficiência mesmo sem eles raciocinarem como adultos. O que pesa nessa conta não é fazer conta de cabeça, e sim conseguir sentir dor e medo.',
  },
];

const JARGON_FRAGMENT_RE = /\b(acrasia|apelo [aà]|fal[aá]cia|dicotomia|ontol[oó]g|epist[eê]m|utilitar|teleol[oó]g|premissa|corol[aá]rio|tautolog|tu quoque|nirvana|ad hominem)\b/i;

// Pré-processa a base em memória uma única vez na inicialização do servidor.
const ALL_ENTRIES = (() => {
  const list = [];
  for (const fam of VEGAN_KNOWLEDGE.argumentsByFamily || []) {
    for (let idx = 0; idx < fam.items.length; idx++) {
      const item = fam.items[idx];
      const key = `${fam.code}-${idx}`;
      const normQ = normalizeText(item.q);
      const normA = normalizeText(item.a);
      list.push({
        key,
        family: fam.code,
        q: item.q,
        a: item.a,
        normAll: `${normQ} ${normA}`,
        normQ,
      });
    }
  }
  return list;
})();

const FALLACIES_INDEX = (VEGAN_KNOWLEDGE.fallacies || []).map((text) => ({
  text,
  norm: normalizeText(text),
}));

const BIASES_INDEX = (VEGAN_KNOWLEDGE.biases || []).map((text) => ({
  text,
  norm: normalizeText(text),
}));

const EPI_INDEX = (VEGAN_KNOWLEDGE.epiItems || []).map((text) => ({
  text,
  norm: normalizeText(text),
}));

const POLITICAL_INDEX = (VEGAN_KNOWLEDGE.political || []).map((text) => ({
  text,
  norm: normalizeText(text),
}));

const AVOID_INDEX = (VEGAN_KNOWLEDGE.avoidList || []).slice(0, 12);

export function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractKeywords(text) {
  const norm = normalizeText(text);
  const raw = norm.split(' ').filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  const expanded = new Set(raw);

  for (const group of CONCEPT_GROUPS) {
    if (group.some((term) => norm.includes(term))) {
      for (const term of group) {
        if (term.length >= 4 && !STOPWORDS.has(term)) {
          expanded.add(term);
        }
      }
    }
  }

  return {
    direct: raw,
    expanded: Array.from(expanded),
  };
}

function scoreNormalized(haystack, directKws, expandedKws, isQuestionField = false) {
  let score = 0;
  const boost = isQuestionField ? 1.5 : 1;
  for (const kw of directKws) {
    if (kw.length >= 4 && haystack.includes(kw)) score += 4 * boost;
    else if (kw.length >= 5 && haystack.includes(kw.slice(0, 5))) score += 1.5 * boost;
    else if (kw.length === 3 && new RegExp(`\\b${kw}\\b`).test(haystack)) score += 3 * boost;
  }
  for (const kw of expandedKws) {
    if (directKws.includes(kw)) continue;
    if (kw.length >= 4 && haystack.includes(kw)) score += 1.2 * boost;
  }
  return score;
}

export function isUserDefendingVegan({ topic, userStance, geminiStance }) {
  const userNorm = normalizeText(userStance);
  const gemNorm = normalizeText(geminiStance);
  const topicNorm = normalizeText(topic);

  if (/\b(nao existe|sim)\b/.test(userNorm) && /abate humanitario/.test(topicNorm)) {
    return /nao existe/.test(userNorm);
  }
  if (/selvagens/.test(topicNorm) && /\bsim\b/.test(userNorm)) {
    return true;
  }
  if (/contesto/.test(userNorm) && !/nao/.test(topicNorm.slice(0, 20))) {
    return true;
  }
  if (/defendo/.test(gemNorm) && /contesto/.test(userNorm)) {
    return true;
  }
  return /\b(vegano|antiespecista|a favor dos animais)\b/.test(userNorm);
}

function detectFallacy(userMessage) {
  const raw = String(userMessage || '');
  for (const det of FALLACY_DETECTORS) {
    if (det.pattern.test(raw)) {
      return {
        id: det.id,
        label: det.label,
        explanation: det.explanation,
        counter: det.counter,
      };
    }
  }
  return null;
}

function stripEntryCode(text) {
  return String(text || '')
    .replace(/^[A-Z]\d+[a-z]?\.\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimToConciseReply(rawText, maxChars = 340) {
  const clean = sanitizeNoEmDash(stripEntryCode(rawText));
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastPeriod = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (lastPeriod >= 100) {
    return cut.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

function detectConceptRebuttal(userMessage) {
  const raw = String(userMessage || '');
  for (const item of CONCEPT_REBUTTALS) {
    if (item.pattern.test(raw)) {
      return item;
    }
  }
  return null;
}

function isNaturalPlainAnswer(rawText) {
  const clean = stripEntryCode(rawText);
  if (clean.length < 36) return false;
  if (JARGON_FRAGMENT_RE.test(clean)) return false;
  if ((clean.match(/;/g) || []).length >= 1) return false;
  if ((clean.match(/:/g) || []).length >= 1) return false;
  return true;
}

function buildFollowUpQuestion({ isDevilAdvocate, remainingSec, seed }) {
  if (remainingSec <= 25) {
    return 'Estamos no fim: qual é a sua melhor frase de fechamento?';
  }
  if (isDevilAdvocate) {
    const prompts = [
      'Como você responderia isso num almoço em família?',
      'Qual parte dessa ideia você acha que não faz sentido?',
      'Dá pra resumir sua resposta em uma frase simples?',
      'E se a pessoa continuar insistindo nesse ponto?',
    ];
    return prompts[Math.abs(seed) % prompts.length];
  }
  const prompts = [
    'Se dá pra comer bem sem causar essa dor, por que continuar?',
    'Você aceitaria essa mesma regra se fosse com um cachorro?',
    'Onde você colocaria o limite do que é aceitável fazer com um animal?',
    'Você usaria esse mesmo argumento em qualquer outra situação?',
    'O que te faria mudar de ideia sobre esse ponto?',
  ];
  return prompts[Math.abs(seed) % prompts.length];
}

function formatCompactContext({ matchedArgs, matchedFallacies, matchedBiases, matchedEpi, matchedPolitical, avoidList }) {
  const parts = [];
  if (matchedArgs.length > 0) {
    parts.push(
      'Argumentos da base (use como fundamento, sem copiar roboticamente):\n' +
        matchedArgs
          .slice(0, 5)
          .map((x) => `- Objeção: ${stripEntryCode(x.q).slice(0, 140)} | Resposta: ${stripEntryCode(x.a).slice(0, 260)}`)
          .join('\n'),
    );
  }
  if (matchedFallacies.length > 0) {
    parts.push('Falácias relevantes:\n' + matchedFallacies.slice(0, 2).map((f) => `- ${f.slice(0, 180)}`).join('\n'));
  }
  if (matchedBiases.length > 0) {
    parts.push('Vieses úteis:\n' + matchedBiases.slice(0, 2).map((b) => `- ${b.slice(0, 160)}`).join('\n'));
  }
  if (matchedEpi.length > 0) {
    parts.push('Ética Para Iniciantes:\n' + matchedEpi.slice(0, 2).map((e) => `- ${e.slice(0, 160)}`).join('\n'));
  }
  if (matchedPolitical.length > 0) {
    parts.push('Ética/Política:\n' + matchedPolitical.slice(0, 1).map((p) => `- ${p.slice(0, 160)}`).join('\n'));
  }
  if (avoidList && avoidList.length > 0) {
    parts.push('Evite (argumentos fracos): ' + avoidList.slice(0, 4).map((a) => a.slice(0, 70)).join(' | '));
  }
  return parts.join('\n\n');
}

export function buildOpeningReply({ topic, userStance, geminiStance }) {
  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const kws = extractKeywords(`${topic} ${userStance} ${geminiStance}`);
  const ranked = ALL_ENTRIES.map((e) => ({
    ...e,
    score: scoreNormalized(e.normQ, kws.direct, kws.expanded, true) + scoreNormalized(e.normAll, kws.direct, kws.expanded),
  }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score);

  const top = ranked[0] || ALL_ENTRIES[0];
  let reply;
  if (devil) {
    const cleanQ = stripEntryCode(top.q).replace(/\?+$/, '');
    reply = top.score > 2
      ? `Vou testar sua defesa no papel de crítico. Muita gente argumenta que "${cleanQ}". Como você desmonta esse ponto em poucas palavras?`
      : DEVIL_ADVOCATE_OPENERS[topic.length % DEVIL_ADVOCATE_OPENERS.length];
  } else {
    const topicConcept = detectConceptRebuttal(topic);
    if (topicConcept) {
      const isGenericStance = /^(defendo|contesto|sim|nao|não)$/i.test(String(userStance || '').trim());
      reply = isGenericStance
        ? `${topicConcept.reply} Como você defende o seu lado diante disso?`
        : `${topicConcept.reply} Como você defende "${userStance}" diante disso?`;
    } else if (top.score > 2 && isNaturalPlainAnswer(top.a)) {
      const rawCore = trimToConciseReply(top.a, 200);
      const core = /[.?!…]$/.test(rawCore) ? rawCore : `${rawCore}.`;
      const isGenericStance = /^(defendo|contesto|sim|nao|não)$/i.test(String(userStance || '').trim());
      reply = isGenericStance
        ? `${core} Como você sustenta sua posição diante disso?`
        : `${core} Como você defende "${userStance}" diante disso?`;
    } else {
      reply = VEGAN_OPENERS_BY_CONCEPT[topic.length % VEGAN_OPENERS_BY_CONCEPT.length];
    }
  }

  return {
    reply: sanitizeNoEmDash(reply),
    usedKeys: top ? [top.key] : [],
    matchedRef: top ? `Guia · Bloco ${top.family}` : 'Ética animal',
    compactContext: formatCompactContext({
      matchedArgs: ranked.slice(0, 3),
      matchedFallacies: [],
      matchedBiases: [],
      matchedEpi: [],
      matchedPolitical: [],
      avoidList: [],
    }),
  };
}

export function retrieveForTurn({
  topic,
  userStance,
  geminiStance,
  userMessage,
  transcript = [],
  usedKeys = [],
  remainingSec = 120,
}) {
  const usedSet = new Set(Array.isArray(usedKeys) ? usedKeys : []);
  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const msgKws = extractKeywords(userMessage);
  const topicKws = extractKeywords(`${topic} ${userStance} ${geminiStance}`);
  const detectedFallacy = detectFallacy(userMessage);

  const conceptHit = detectConceptRebuttal(userMessage);

  const scoredEntries = ALL_ENTRIES.map((e) => {
    const msgScore =
      scoreNormalized(e.normQ, msgKws.direct, msgKws.expanded, true) +
      scoreNormalized(e.normAll, msgKws.direct, msgKws.expanded, false);
    const topicScore =
      scoreNormalized(e.normQ, topicKws.direct, topicKws.expanded, true) * 0.25 +
      scoreNormalized(e.normAll, topicKws.direct, topicKws.expanded, false) * 0.15;
    // Prioriza sempre o que o usuário acabou de dizer; o tema só entra forte como desempate.
    const weightedTopic = msgScore > 0 ? topicScore * 0.25 : topicScore;
    const reusePenalty = usedSet.has(e.key) ? -8 : 0;
    return {
      key: e.key,
      family: e.family,
      q: e.q,
      a: e.a,
      msgScore,
      score: msgScore + weightedTopic + reusePenalty,
    };
  })
    .filter((e) => e.score > 0.5)
    .sort((a, b) => b.score - a.score);

  const matchedArgs = scoredEntries.slice(0, 6);
  const bestEntry = matchedArgs[0] || null;

  const matchedFallacies = FALLACIES_INDEX.map((f) => ({
    text: f.text,
    score:
      scoreNormalized(f.norm, msgKws.direct, msgKws.expanded) +
      (detectedFallacy && normalizeText(f.text).includes(normalizeText(detectedFallacy.label.split(' ')[0])) ? 10 : 0),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.text);

  const matchedBiases = BIASES_INDEX.map((b) => ({
    text: b.text,
    score: scoreNormalized(b.norm, msgKws.direct, msgKws.expanded),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.text);

  const matchedEpi = EPI_INDEX.map((e) => ({
    text: e.text,
    score: scoreNormalized(e.norm, msgKws.direct, msgKws.expanded) + scoreNormalized(e.norm, topicKws.direct, topicKws.expanded) * 0.3,
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.text);

  const matchedPolitical = POLITICAL_INDEX.map((p) => ({
    text: p.text,
    score: scoreNormalized(p.norm, msgKws.direct, msgKws.expanded),
  }))
    .filter((x) => x.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.text);

  const nextUsedKeys = bestEntry ? [...usedSet, bestEntry.key].slice(-24) : Array.from(usedSet);
  const turnCount = transcript.filter((t) => t.speaker === 'YOU').length;
  const followUpSeed =
    turnCount +
    usedSet.size +
    String(userMessage || '').length +
    (conceptHit ? conceptHit.id.length : 0);
  const followUp = buildFollowUpQuestion({
    isDevilAdvocate: devil,
    remainingSec,
    seed: followUpSeed,
  });

  // Monta réplica simples, natural e direta em português do dia a dia (sem jargões nem recortes crus).
  const plainEntry = matchedArgs.find((e) => e.msgScore >= 2 && isNaturalPlainAnswer(e.a)) || null;
  let fallbackReply;
  if (devil) {
    if (bestEntry) {
      const challenge = stripEntryCode(bestEntry.q).replace(/\?+$/, '');
      fallbackReply = `Boa resposta, mas muita gente rebate dizendo que "${challenge}". ${followUp}`;
    } else {
      fallbackReply = `Entendi seu ponto, mas quem discorda diria que tradição e praticidade falam mais alto na vida real. ${followUp}`;
    }
  } else if (conceptHit) {
    fallbackReply = `${conceptHit.reply} ${followUp}`;
  } else if (detectedFallacy) {
    fallbackReply = `${detectedFallacy.counter} ${followUp}`;
  } else if (plainEntry) {
    const core = trimToConciseReply(plainEntry.a, 220);
    const ended = /[.?!…]$/.test(core) ? core : `${core}.`;
    fallbackReply = `${ended} ${followUp}`;
  } else {
    fallbackReply = `Entendo o seu lado, mas se o animal sente dor e medo, o ponto principal continua sendo esse: dá pra evitar esse sofrimento hoje. ${followUp}`;
  }

  const compactContext = formatCompactContext({
    matchedArgs,
    matchedFallacies,
    matchedBiases,
    matchedEpi,
    matchedPolitical,
    avoidList: devil ? [] : AVOID_INDEX,
  });

  return {
    matchedArgs,
    bestEntry,
    matchedFallacies,
    matchedBiases,
    matchedEpi,
    detectedFallacy,
    compactContext,
    fallbackReply: sanitizeNoEmDash(fallbackReply),
    usedKeys: nextUsedKeys,
    isDevilAdvocate: devil,
  };
}

export function computeLocalMomentum({ transcript = [], detectedFallacy = null, matchedCount = 0 }) {
  const userRows = transcript.filter((r) => r.speaker === 'YOU');
  if (userRows.length === 0) {
    return {
      userShare: 50,
      leader: 'EVEN',
      reason: 'Aguardando a primeira troca',
    };
  }

  let score = 50;
  let fallacyHits = 0;
  let strongSignals = 0;

  for (const row of userRows) {
    const text = row.text;
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words >= 8 && words <= 60) score += 2;
    if (/\b(porque|pois|logo|portanto|exemplo|estudo|dados|criterio|coerenc|sencien|imparcial|alternativa)\b/i.test(text)) {
      score += 3;
      strongSignals += 1;
    }
    if (detectFallacy(text)) {
      score -= 5;
      fallacyHits += 1;
    }
    if (/\b(sempre|nunca|todo mundo|obvio|claro que)\b/i.test(text)) {
      score -= 2;
    }
  }

  if (detectedFallacy) score -= 2;
  if (matchedCount === 0 && userRows.length >= 2) score += 2;

  const userShare = Math.max(20, Math.min(80, Math.round(score)));
  const leader = userShare >= 54 ? 'USER' : userShare <= 46 ? 'GEMINI' : 'EVEN';

  let reason;
  if (detectedFallacy) {
    reason = `Cuidado: ${detectedFallacy.label.toLowerCase()}`;
  } else if (leader === 'USER' && strongSignals > 0) {
    reason = 'Você argumentou bem e com clareza';
  } else if (leader === 'GEMINI' && fallacyHits > 0) {
    reason = 'A IA encontrou uma falha no argumento';
  } else if (leader === 'GEMINI') {
    reason = 'IA manteve argumentos mais simples e fortes';
  } else {
    reason = 'Troca firme e equilibrada entre os lados';
  }

  return {
    userShare,
    leader,
    reason: sanitizeNoEmDash(clampString(reason, 90)),
  };
}

export function buildLocalVerdict({ topic, userStance, geminiStance, transcript = [], durationSec = 120 }) {
  const userRows = transcript.filter((r) => r.speaker === 'YOU' && r.text.trim().length > 0);
  const geminiRows = transcript.filter((r) => r.speaker === 'GEMINI' && r.text.trim().length > 0);

  if (userRows.length === 0) {
    return buildEmptyTranscriptVerdict();
  }

  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const cracks = [];
  let userLogic = 62;
  let userEvidence = 56;
  let userPersuasion = 64;
  let userComposure = 74;

  let gemLogic = 78;
  let gemEvidence = 74;
  let gemPersuasion = 75;
  let gemComposure = 82;

  const seenFallacies = new Set();

  for (const row of userRows) {
    const words = row.text.trim().split(/\s+/).length;
    const hit = detectFallacy(row.text);

    if (/\b(porque|pois|portanto|logo|se .* entao|crit[eé]rio|coer[eê]ncia|senci[eê]ncia|imparcial)\b/i.test(row.text)) {
      userLogic += 5;
      userPersuasion += 3;
    }
    if (/\b(exemplo|pesquisa|estudo|dado|estat[ií]stica|b12|prote[ií]na|custo|mercado|por cento|%)\b/i.test(row.text)) {
      userEvidence += 7;
    }
    if (words >= 10) {
      userPersuasion += 3;
    }
    if (words < 5) {
      userEvidence -= 3;
    }
    if (/\b(burro|idiota|chato|bobagem|ridiculo)\b/i.test(row.text)) {
      userComposure -= 10;
    } else if (row.text.includes('?')) {
      userPersuasion += 3;
    }

    if (hit && !seenFallacies.has(hit.id)) {
      seenFallacies.add(hit.id);
      userLogic -= 7;
      const retrieved = retrieveForTurn({
        topic,
        userStance,
        geminiStance,
        userMessage: row.text,
      });
      cracks.push({
        timestampSec: Math.max(0, Math.min(durationSec, Math.round(row.timestampSec || 0))),
        moment: sanitizeNoEmDash(clampString(`Você caiu na ideia de "${hit.label.toLowerCase()}": ${hit.explanation}`, 220)),
        counter: sanitizeNoEmDash(clampString(hit.counter, 220)),
      });
    }
  }

  if (cracks.length === 0 && userRows.length > 0) {
    const sample = userRows[userRows.length - 1];
    cracks.push({
      timestampSec: Math.max(0, Math.min(durationSec, Math.round(sample.timestampSec || 0))),
      moment: 'Faltou deixar claro qual regra você usaria para decidir o que é justo ou não.',
      counter: 'Tente explicar seu ponto usando um exemplo do dia a dia, como um cachorro ou uma situação parecida com humanos.',
    });
  }

  if (userRows.length >= 3) {
    userComposure += 6;
    userPersuasion += 4;
  }

  const clamp = (n) => Math.max(35, Math.min(95, Math.round(n)));
  const uL = clamp(userLogic);
  const uE = clamp(userEvidence);
  const uP = clamp(userPersuasion);
  const uC = clamp(userComposure);
  const gL = clamp(gemLogic);
  const gE = clamp(gemEvidence);
  const gP = clamp(gemPersuasion);
  const gC = clamp(gemComposure);

  const userAvg = (uL + uE + uP + uC) / 4;
  const gemAvg = (gL + gE + gP + gC) / 4;
  const diff = userAvg - gemAvg;
  const winner = diff >= 3 ? 'USER' : diff <= -3 ? 'GEMINI' : 'DRAW';

  const headline =
    winner === 'USER'
      ? 'Você mandou muito bem!'
      : winner === 'GEMINI'
        ? 'A IA levou a melhor'
        : 'Empate bem disputado';

  const ruling =
    winner === 'USER'
      ? `Você fez ${userRows.length} falas firmes sobre "${topic}" e conseguiu se explicar de forma clara, sem cair em armadilhas comuns. Vale tentar o outro lado na próxima rodada.`
      : winner === 'GEMINI'
        ? `Nas ${userRows.length} trocas sobre "${topic}", a IA manteve respostas simples e diretas e apontou ${cracks.length > 0 ? 'algumas falhas no raciocínio' : 'falta de exemplos concretos'}. Na revanche, vale trazer exemplos mais práticos.`
        : `Os dois lados deram boas respostas em ${userRows.length} trocas sobre "${topic}". A conversa ficou bem equilibrada e dá pra aprofundar ainda mais na próxima rodada.`;

  // Seleciona a troca mais longa/intensa para o cartão final.
  const bestUser = [...userRows].sort((a, b) => b.text.length - a.text.length)[0];
  const userIdxInTranscript = transcript.indexOf(bestUser);
  const pairedGemini =
    transcript.slice(userIdxInTranscript + 1).find((r) => r.speaker === 'GEMINI') ||
    geminiRows[geminiRows.length - 1] ||
    null;

  const spiciestExchange = {
    startSec: Math.max(0, Math.round(bestUser?.timestampSec || 0)),
    endSec: Math.max(
      Math.round(bestUser?.timestampSec || 0) + 4,
      Math.round(pairedGemini?.timestampSec || (bestUser?.timestampSec || 0) + 8),
    ),
    userQuote: sanitizeNoEmDash(clampString(bestUser?.text || 'Argumento registrado.', 160)),
    geminiQuote: sanitizeNoEmDash(clampString(pairedGemini?.text || 'Réplica registrada pela base.', 160)),
    caption: 'A troca mais intensa desta rodada de 2 minutos.',
  };

  const talkingPoints = devil
    ? [
        'Só porque algo acontece há muito tempo não quer dizer que deve continuar assim.',
        'Responda primeiro ao melhor ponto de quem discorda, sem atacar a pessoa.',
        'Evite exagerar números ou prometer que ser vegano resolve tudo.',
        'Volte sempre ao ponto principal: animais sentem dor e dá pra evitar isso.',
      ]
    : [
        'Conseguir fazer algo não é o mesmo que precisar fazer quando existe outra opção.',
        'Pergunte se o argumento não se apoia só em natureza, costume ou tudo ou nada.',
        'Faça o teste simples: você aceitaria essa mesma regra se fosse com um cachorro?',
        'Use exemplos reais do dia a dia em vez de dizer "sempre" ou "todo mundo".',
      ];

  return {
    winner,
    headline: sanitizeNoEmDash(headline),
    ruling: sanitizeNoEmDash(ruling),
    scorecard: [
      {
        dimension: 'Lógica',
        userScore: uL,
        geminiScore: gL,
        note:
          seenFallacies.size > 0
            ? `Foram sinalizados ${seenFallacies.size} pontos de atenção argumentativa.`
            : 'Boa coerência interna ao longo das suas respostas.',
      },
      {
        dimension: 'Evidência',
        userScore: uE,
        geminiScore: gE,
        note:
          uE >= 65
            ? 'Você trouxe exemplos ou referências concretas.'
            : 'Acrescente dados ou exemplos práticos para fortalecer a tese.',
      },
      {
        dimension: 'Persuasão',
        userScore: uP,
        geminiScore: gP,
        note: 'Equilíbrio entre clareza, objetividade e perguntas de retorno.',
      },
      {
        dimension: 'Firmeza',
        userScore: uC,
        geminiScore: gC,
        note: `Sustentou o debate em ${userRows.length} falas dentro dos 2 minutos.`,
      },
    ],
    cracks: cracks.slice(0, 3),
    spiciestExchange,
    talkingPoints,
  };
}

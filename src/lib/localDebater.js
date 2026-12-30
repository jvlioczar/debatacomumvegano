/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Motor local inteligente: busca semântica leve nos 301 pares de
// argumentos, 34 falácias, 71 vieses e textos de ética animal.
// Serve tanto para filtrar o contexto compacto enviado à IA gratuita
// quanto para responder diretamente em português simples quando não há
// servidor de IA ativo ou se a cota gratuita acabar.

import {
  ADVANCED_REASONING_RE,
  ADVANCED_SOCRATIC_PROBES,
  CONVERSATION_INTENT_NODES,
  DIALOGUE_NODES,
  FAMILY_FOLLOW_UPS,
  FAMILY_LABELS,
  GENTLE_SHORT_REPLIES,
  MULTI_POINT_BRIDGES,
  NATURAL_BRIDGES,
  NATURAL_OPENERS_VEGAN,
  VEGAN_TOPIC_OPENERS,
} from '../data/dialogueBank.js';
import { VEGAN_KNOWLEDGE } from '../data/veganKnowledge.js';
import {
  applyTonePrefix,
  buildClosingSummary,
  buildConversationMemory,
  buildMemoryRecallReply,
  detectAgreementOrEcho,
  detectConversationCallback,
  detectFollowUpAnchor,
  detectMemoryRecallRequest,
  detectStanceShift,
  detectUserTone,
  ensureSingleEndingQuestion,
  findTranscriptCallbacks,
  isBrazilianLaugh,
  stripTrailingCurrentUser,
} from './megabrain.js';
import {
  buildGlossarioSocraticReply,
  detectWeakVeganArgument,
  getSiteKnowledgeSummary,
  lookupGlossarioTerm,
  SOCRATIC_TESTS,
} from './socratic.js';
import { detectRhetoricalGuard } from './rhetoricGuards.js';
import { detectSensitiveTopic } from './sensitiveSupport.js';
import { matchVariacoes } from './variacoesMatcher.js';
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
  'nada', 'entendi', 'entendo', 'compreendi', 'faz', 'parte', 'ver',
  'fala', 'falou', 'falando', 'tema', 'ponto', 'lado', 'dessa', 'desse',
  'disso', 'nesse', 'nessa', 'nisso', 'algo', 'algum', 'alguma', 'nenhum',
  'nenhuma', 'outra', 'outro', 'outras', 'outros', 'assim', 'tudo', 'tinha',
  'tipo', 'ali', 'fora', 'dentro', 'cada', 'hora', 'vez', 'dia', 'ideia',
  'resposta', 'pergunta', 'explica', 'melhor', 'pouco', 'poucas', 'palavras',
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
  ['mudar', 'muda', 'inutil', 'impacto', 'boicote', 'mercado', 'demanda', 'oferta', 'empresa', 'empresas', 'sistema', 'capitalismo', 'individual'],
  ['ciencia', 'teste', 'testes', 'remedio', 'remedios', 'vacina', 'vacinas', 'laboratorio', 'cura', 'doenca', 'medicina', 'pesquisa'],
  ['selvagem', 'selvagens', 'floresta', 'ecossistema', 'ecologia', 'meio', 'ambiente', 'desmatamento', 'agua', 'clima', 'soja', 'colheita', 'ratos', 'insetos', 'natureza', 'interferir', 'predador', 'predadores'],
  ['inteligencia', 'inteligente', 'razao', 'racional', 'especie', 'especismo', 'antiespecismo', 'humano', 'humanos', 'superior', 'vale', 'valor', 'bebe', 'deficiencia', 'cachorro', 'cao', 'gato', 'porco'],
  ['perfeito', 'perfeicao', 'hipocrita', 'hipocrisia', 'celular', 'carro', 'roupa', 'inseto', 'formiga', 'mosquito', 'acidente', 'impossivel'],
  ['sabor', 'gosto', 'gostoso', 'gostosa', 'prazer', 'comida', 'vontade', 'saudade', 'bacon', 'picanha', 'carne'],
  ['emprego', 'empregos', 'fazendeiro', 'fazendeiros', 'pecuarista', 'economia', 'industria', 'trabalho', 'renda'],
];

const FALLACY_DETECTORS = [
  {
    id: 'apelo-natureza',
    label: 'Achar que natural = certo',
    skipWhenDefendingVegan: true,
    pattern: /\b((?:e|é|sao|são|faz parte da|esta na|está na|vem da|tudo)\s+(?:a\s+)?natur(?:al|eza)|(?:natureza|biologia|evolu[cç][aã]o|instinto)\s+(?:permite|manda|justifica|exige|fez|ensina)|(?:le[aã]o|le[oõ]es|predador(?:es)?|tigre|lobo)\s+(?:come|comem|mata|matam|ca[cç]a|ca[cç]am)|(?:temos|nossos?)\s+canin[oa]s?|(?:somos|humanos?\s+s[aã]o)\s+(?:on[ií]vor[oa]s?|predador(?:es)?|carn[ií]vor[oa]s?)|cadeia alimentar\s+(?:permite|justifica|manda)|sempre comemos por instinto)\b/i,
    explanation: 'só porque algo acontece na natureza não quer dizer que esteja certo pra gente.',
    counter: 'Na natureza também tem doença e briga, mas a gente usa remédio e evita violência. Hoje dá pra escolher melhor.',
  },
  {
    id: 'apelo-tradicao',
    label: 'Fazer só por costume',
    skipWhenDefendingVegan: true,
    pattern: /\b(sempre foi assim|sempre com(?:i|emos|eram)|[eé]\s+tradi[cç][aã]o|faz parte da (?:nossa )?cultura|todo mundo come|todo mundo faz|[eé]\s+normal comer|ancestrais comiam|costume de gera[cç][oõ]es)\b/i,
    explanation: 'fazer algo há muito tempo ou muita gente fazer não prova que é justo.',
    counter: 'Costume muda com o tempo. Muita coisa que já foi normal hoje a gente entende que machucava demais.',
  },
  {
    id: 'nirvana',
    label: 'Pensamento de tudo ou nada',
    skipWhenDefendingVegan: true,
    pattern: /\b(n[aã]o d[aá] pra ser perfeit[oa]|imposs[ií]vel evitar tudo|n[aã]o zera o sofrimento|na colheita tamb[eé]m morre|voc[eê] tamb[eé]m mata inseto|seu celular tamb[eé]m|n[aã]o resolve cem por cento)\b/i,
    explanation: 'não dá pra evitar todo o dano do mundo, mas isso não impede de evitar o maior.',
    counter: 'Ninguém consegue zerar tudo, mas escolher o que causa bem menos dor já faz muita diferença.',
  },
  {
    id: 'tu-quoque',
    label: 'Mudar o foco pra pessoa',
    skipWhenDefendingVegan: false,
    pattern: /\b(voc[eê] [eé] hip[oó]crita|hipocrisia sua|voc[eê] tamb[eé]m usa|mas e o seu celular|mas e o seu carro|ningu[eé]m [eé] santo)\b/i,
    explanation: 'apontar um erro de quem fala não muda se o assunto em si é certo ou errado.',
    counter: 'Mesmo se a pessoa não for perfeita, a dor que os animais sentem continua sendo real.',
  },
  {
    id: 'futilidade',
    label: 'Achar que um não muda nada',
    skipWhenDefendingVegan: true,
    pattern: /\b(n[aã]o muda nada|n[aã]o faz diferen[cç]a|um s[oó] n[aã]o|uma pessoa s[oó] n[aã]o|vai continuar vendendo|gota no oceano|n[aã]o adianta parar)\b/i,
    explanation: 'toda mudança grande começa com gente comum mudando aos poucos.',
    counter: 'Se ninguém fizesse a sua parte porque é pouco, ninguém votava nem reciclava. Junto, pesa no mercado.',
  },
  {
    id: 'falsa-dicotomia',
    label: 'Ver só dois extremos',
    skipWhenDefendingVegan: true,
    pattern: /\b(ou come carne ou|ou morre de fome|s[oó] tem duas op[cç][oõ]es|n[aã]o tem alternativa|precisa matar para comer|tem que matar pra viver)\b/i,
    explanation: 'parece que não existe meio-termo, mas hoje tem opção fácil no mercado.',
    counter: 'A escolha não é entre passar fome ou comer carne. Dá pra comer bem e barato sem matar animais.',
  },
  {
    id: 'apelo-prazer',
    label: 'Colocar gosto acima da dor',
    skipWhenDefendingVegan: true,
    pattern: /\b(mas [eé] gostos[oa]|amo carne|adoro carne|adoro queijo|amo bacon|n[aã]o abro m[aã]o do sabor|picanha [eé] bom|sabor vale mais)\b/i,
    explanation: 'o gosto dura alguns minutos, mas o animal perde a vida inteira.',
    counter: 'Dá pra fazer comida muito gostosa sem causar dor. O prazer de comer não deveria valer mais que uma vida.',
  },
  {
    id: 'especismo',
    label: 'Usar inteligência como régua',
    skipWhenDefendingVegan: true,
    pattern: /\b(humanos? s[aã]o superiores?|valemos? mais que|animais? n[aã]o pensam?|s[oó] [eé] um animal|[eé] s[oó] um bicho|bicho n[aã]o tem valor)\b/i,
    explanation: 'ser mais inteligente não dá direito de machucar quem também sente dor.',
    counter: 'A gente protege bebês e pessoas com deficiência mesmo sem eles raciocinarem como um adulto. Sentir dor é o que importa.',
  },
  {
    id: 'apelo-lei',
    label: 'Confundir lei com o que é justo',
    skipWhenDefendingVegan: false,
    pattern: /\b(limite [eé] a lei|se est[aá] na lei|n[aã]o [eé] crime ent[aã]o|se [eé] legal ent[aã]o|a lei permite|a lei deixa|t[aá] dentro da lei|obede[cç]o s[oó] a lei)\b/i,
    explanation: 'a lei só diz o que é permitido hoje; se ela fosse a única base, nenhuma regra injusta do passado teria mudado.',
    counter: 'A lei não inventa o que é certo, ela só acompanha o que a sociedade já aceitou. Se todo mundo usasse só a lei do momento como régua, nenhuma injustiça antiga teria acabado.',
  },
  {
    id: 'relativismo',
    label: 'Relativismo (dizer que tudo depende de cada um)',
    skipWhenDefendingVegan: false,
    pattern: /\b(moral [eé] relativa|tudo [eé] relativo|n[aã]o me importo|n[aã]o ligo|t[oô] nem a[ií]|n[aã]o vou mudar|tanto faz|quem disse o que [eé] certo|cada um tem sua verdade|n[aã]o existe certo ou errado|eu n[aã]o tenho culpa|n[aã]o quero saber|problema deles)\b/i,
    explanation: 'se certo e errado dependessem só de cada pessoa ou de "não ligar", a sociedade perderia qualquer base para proibir violência.',
    counter: 'Se cada um criasse a própria regra, a sociedade não teria base nenhuma contra roubo ou violência. Dizer "não me importo" ou "não existe certo e errado" desmorona quando a vítima é você.',
  },
];

const FALLACY_NEGATION_RE = /\b(nao e porque|nao quer dizer|nao significa|nao justifica|nao prova|nao basta|nao e so porque|nao depende|nao escolhe|nao tem escolha|nao e sobre|discordo de|contra essa ideia|mesmo que seja|nao precisa ser perfeit|nao digo que)\b/;

const DEVIL_ADVOCATE_OPENERS = [
  'Olha, eu discordo de você: comer carne faz parte da nossa cultura e da nossa rotina há gerações, e a maioria das pessoas não vai abrir mão disso. Por que você acha que deveríamos mudar algo tão enraizado?',
  'Sinceramente, até na plantação de verduras morrem insetos e roedores na colheita. Se não dá pra evitar matar animais de qualquer jeito, por que faz tanta diferença virar vegano?',
];

const DEVIL_TOPIC_THREADS = [
  {
    id: 'moral-relativa',
    family: 'E',
    match: /moral e relativa|relativa e cada um/,
    opener: 'Cada cultura e cada pessoa tem valores diferentes sobre comida. Quando a gente olha pro mundo todo, não parece meio pretensioso dizer que só uma régua moral vale para todo mundo?',
    reactions: [
      {
        match: /\b(roub|assassin|violencia|cachorro|tortur|escrav|contra exemplo|contradicao|auto)\b/,
        reply: 'Concordo que para violência grave entre humanos quase todos convergem rápido. O ponto difícil é explicar se esse acordo vem de uma verdade moral objetiva ou só de empatia compartilhada que ainda não se estendeu a todos os animais.',
      },
      {
        match: /\b(coeren|consisten|mesma regra|criterio|sencien)\b/,
        reply: 'Apelar à coerência interna é uma saída bem mais sólida do que alegar verdade absoluta. Mesmo assim, e se alguém admitir que valoriza consistência apenas dentro da própria comunidade moral?',
      },
    ],
    turns: [
      'Sem uma autoridade única ou consenso global, como a gente prova que uma regra alimentar é objetivamente errada em vez de só ser um juízo de valor?',
      'Na prática, a maioria das pessoas aceita exceções morais o tempo todo. O que diferencia uma regra moral firme de uma preferência bem argumentada?',
    ],
  },
  {
    id: 'soja-desmatamento',
    family: 'H',
    match: /soja vegana|desmata tanto/,
    opener: 'Todo mundo fala da pecuária, mas a monocultura de soja, milho e monocultura vegetal também derruba mata, usa veneno e empurra fauna para fora. Como defender que o prato vegano é livre desse impacto?',
    reactions: [
      {
        match: /\b(racao|gado|porco|frango|maior parte|80|70|energia|caloria|trofico|pasto)\b/,
        reply: 'Aceito que a maior parte da soja mundial vira ração, esse dado é bem documentado. Só que em alguns biomas o pasto extensivo degrada diferente da lavoura intensiva com agrotóxico; você acha que trocar tudo por lavoura resolve sozinho sem mudar o modelo agrícola?',
      },
    ],
    turns: [
      'Mesmo consumindo menos área total, agricultura em larga escala ainda depende de fertilizante, transporte e água. Não seria melhor focar em reforma agrícola do que só culpar o bife?',
      'E como ficam as famílias e regiões brasileiras que hoje dependem da economia da pecuária para viver?',
    ],
  },
  {
    id: 'colheita-mata-animais',
    family: 'H',
    match: /colheita|plantar verduras tambem mata/,
    opener: 'Tratores e colheitadeiras matam roedores, aves e insetos todos os dias para encher a prateleira de grãos e verduras. Se toda comida mata animais, qual é a diferença ética real?',
    reactions: [
      {
        match: /\b(menos|racao|direto|intencao|acidente|cinto|reduz|escala)\b/,
        reply: 'É verdade que comer plantas direto usa menos lavouras e tende a reduzir mortes indiretas. Mas em termos morais, você vê diferença real entre matar sem querer numa colheita e criar um animal de propósito, ou só a quantidade total importa?',
      },
    ],
    turns: [
      'Alguns estudos até discutem se pastagem bem manejada poderia matar menos animais pequenos do que certas lavouras intensivas. Como lidar com essa incerteza empírica?',
      'Se não existe dieta cem por cento livre de dano, você admite que o veganismo é redução de danos, não pureza absoluta?',
    ],
  },
  {
    id: 'rodeio-cultura',
    family: 'I',
    match: /rodeio|vaquejada|zoologico/,
    opener: 'Rodeios, vaquejada e zoológicos fazem parte da história de muitas cidades, geram emprego e aproximam crianças da natureza. Proibir tudo não apaga cultura e educação ambiental?',
    reactions: [
      {
        match: /\b(educa|santuario|conserva|medo|dor|entretenimento|musica|festa|alternativa)\b/,
        reply: 'Dá para manter festas regionais sem usar animais, eu concordo nisso. Mas no caso de zoológicos sérios voltados à conservação de espécies ameaçadas, você colocaria tudo no mesmo balaio que um show de entretenimento?',
      },
    ],
    turns: [
      'Muita cidade do interior vive dessas festas o ano inteiro. Qual alternativa econômica realista substituiria isso sem prejudicar o trabalhador local?',
      'Se um zoológico salva espécies que seriam extintas na mata, isso não justifica manter alguns animais sob cuidado humano?',
    ],
  },
  {
    id: 'ex-vegano-desistencia',
    family: 'M',
    match: /desistindo|ex vegano|inviavel/,
    opener: 'Muita gente sincera vira vegana por ética, mas desiste depois de alguns anos por cansaço, viagem, exame baixo ou vida social difícil. Essa taxa alta de saída não mostra que a proposta cobra demais?',
    reactions: [
      {
        match: /\b(falta de apoio|nutricionista|planejamento|habito|academia|recaida|ambiente|social)\b/,
        reply: 'Concordo que o ambiente social dificulta muito. Só que, se tanta gente desiste mesmo querendo acertar, não faz mais sentido incentivar metas flexíveis de longo prazo do que exigir corte total?',
      },
    ],
    turns: [
      'Um ex-vegano que passou mal com ferro ou energia baixa precisa priorizar a própria saúde. Como falar disso sem soar como quem invalida a experiência pessoal dele?',
      'Se fosse escolher entre ter 1% de veganos estritos ou 40% das pessoas reduzindo pela metade, qual cenário ajudaria mais animais?',
    ],
  },
  {
    id: 'carne-cultivada',
    family: 'K',
    match: /carne cultivada|laboratorio resolve/,
    opener: 'A carne cultivada em laboratório entrega sabor e textura reais sem abater o animal. Se ela ficar barata, não resolve o problema muito mais rápido do que convencer bilhões de pessoas a mudar o hábito?',
    reactions: [
      {
        match: /\b(preco|escala|esperar|hoje|agora|soro|celula|bioreator|etica)\b/,
        reply: 'Bom ponto: hoje ela ainda é cara, enfrenta desafios de escala e pode demorar anos para virar rotina. Ainda assim, investir em tecnologia alimentar não tende a ter impacto maior por real gasto do que campanhas individuais?',
      },
    ],
    turns: [
      'Muitos consumidores desconfiam de comida feita em biorreator por achar artificial. Você acha que o público geral aceitaria comer isso no churrasco?',
      'Se a carne cultivada ficar idêntica e acessível, ainda haveria razão ética para recusá-la?',
    ],
  },
  {
    id: 'politica-propriedade',
    family: 'K',
    match: /estado deve regular|mercado livre|politica e propriedade/,
    opener: 'Para quem defende liberdade individual e mercado livre, proibir ou taxar carne soa como abuso do Estado controlando o prato do cidadão. Não é melhor deixar a mudança acontecer só pela livre escolha?',
    reactions: [
      {
        match: /\b(terceir|dano|externalidade|subsidi|imposto|governo|lei|propriedade|direito)\b/,
        reply: 'Se existem subsídios pesados e danos não precificados na cadeia da carne, você tem razão que o mercado atual nem é tão livre assim. Mas tirar subsídios é bem diferente de proibir o consumo, concorda?',
      },
    ],
    turns: [
      'Onde termina a função legítima da lei e começa a invasão na vida privada de cada família?',
      'Se o Estado passar a proibir algo que a maioria ainda consome, não corre o risco de gerar rejeição e mercado ilegal?',
    ],
  },
  {
    id: 'esquerda-direita-causa',
    family: 'K',
    match: /esquerda ou de todo mundo|pauta de esquerda/,
    opener: 'No debate público brasileiro, o veganismo quase sempre aparece ligado à esquerda e à pauta progressista, o que afasta conservadores e liberais. Você acha mesmo que dá para tirar o tema dessa polarização?',
    reactions: [
      {
        match: /\b(compaixao|familia|eficiencia|recurso|conserva|crist|mercado|universal|valor)\b/,
        reply: 'Faz sentido mostrar que evitar desperdício e cuidar de seres indefesos conversa com vários espectros políticos. O desafio é: dentro dos próprios grupos ativistas, como abrir espaço para quem vota diferente sem cancelar?',
      },
    ],
    turns: [
      'Qual argumento de proteção animal você acha que mais fala com alguém de direita ou liberal?',
      'E quando pautas de justiça social e custo de vida colidem com propostas radicais sobre comida, como priorizar?',
    ],
  },
  {
    id: 'reducao-vs-veganismo',
    family: 'E',
    match: /reduzir a carne ja basta|parar tudo/,
    opener: 'Se o objetivo é salvar mais animais no mundo real, convencer dez pessoas a reduzir metade do consumo gera muito mais resultado do que convencer uma a virar vegana estrita. Por que exigir tudo ou nada?',
    reactions: [
      {
        match: /\b(coeren|passo|gradual|direito|violencia|injust|nao basta|meio termo)\b/,
        reply: 'Entendo a diferença entre estratégia e princípio ético. Mas no ativismo concreto, cobrar pureza máxima não acaba travando avanços que poupariam milhões de vidas já neste ano?',
      },
    ],
    turns: [
      'Na sua visão, quem reduziu 90% da carne ainda merece a mesma crítica moral que quem come todo dia?',
      'Como equilibrar honestidade ética sem perder eficácia prática ao conversar com gente comum?',
    ],
  },
  {
    id: 'peixes-invertebrados',
    family: 'A',
    match: /peixes, camaroes|ostras merecem|invertebrad/,
    opener: 'Com mamíferos e aves o sofrimento parece evidente. Mas colocar ostras, camarões e insetos com o mesmo peso moral de um boi ou de uma pessoa não força demais o argumento?',
    reactions: [
      {
        match: /\b(precaucao|incerteza|polvo|peixe|nerv|nocicepc|cerebro|sencien|peso)\b/,
        reply: 'Aplicar precaução em peixes e polvos faz bastante sentido diante das evidências atuais. Mas em bivalves sem cérebro central, como ostras, qual seria o dano concreto que exige a mesma regra?',
      },
    ],
    turns: [
      'Se a evidência de dor varia muito entre espécies, não é mais honesto trabalhar com pesos graduais em vez de proibir tudo igual?',
      'Como aplicar essa precaução sem tornar a vida cotidiana impossível diante de insetos e pragas agrícolas?',
    ],
  },
  {
    id: 'religiao-etica-animal',
    family: 'D',
    match: /fe e tradicao religiosa|religiao/,
    opener: 'Textos religiosos antigos falam de domínio humano sobre a criação e incluem refeições com carne e sacrifícios tradicionais. Como conciliar fé e tradição com a ideia de abolir o consumo animal?',
    reactions: [
      {
        match: /\b(misericordia|compaixao|cuidar|mordomia|eden|crueldade|tempo|contexto|epoca)\b/,
        reply: 'Boa leitura: várias tradições realmente valorizam compaixão e cuidado com a criação. Ainda assim, muitos fiéis argumentam que textos sagrados autorizam expressamente o consumo moderado; por que a sua interpretação deveria prevalecer?',
      },
    ],
    turns: [
      'Para quem leva ritos religiosos muito a sério, abrir mão de certas refeições festivas pode parecer romper com a própria comunidade. Como dialogar com respeito aí?',
      'Se uma tradição religiosa condena crueldade mas permite abate ritual, como você diferencia os dois?',
    ],
  },
  {
    id: 'ia-futuro-direitos',
    family: 'N',
    match: /mentes digitais|direitos\?|ia-futuro/,
    opener: 'Programas de computador rodam código, não têm dor física nem instinto biológico de sobrevivência. Falar em direitos para mentes digitais não desvia atenção de animais reais que já sofrem agora?',
    reactions: [
      {
        match: /\b(substrat|funcional|incerteza|futuro|consciencia|escala|precaucao|senciencia)\b/,
        reply: 'A hipótese do substratismo é filosoficamente coerente, reconheço. Mas como não temos nem critério infalível para medir consciência fora de cérebros biológicos, o que impediria gente de confundir um chatbot convincente com uma mente que sofre?',
      },
    ],
    turns: [
      'Você daria prioridade a evitar um risco futuro incerto de sofrimento digital ou a reduzir o sofrimento animal atual já comprovado?',
      'Qual teste científico você exigiria antes de conceder status moral a uma inteligência artificial?',
    ],
  },
  {
    id: 'animais-selvagens',
    family: 'N',
    match: /selvagem|selvagens|natureza|floresta|ecossistema|predador/,
    opener: 'Eu defendo não explorar animais, mas cuidar de animais selvagens já é outra pauta: não fomos nós que causamos o sofrimento na natureza. Por que você acha que temos obrigação de intervir lá?',
    reactions: [
      {
        match: /\b(antiespecis|especis|defesa animal)\b/,
        reply: 'Mesmo olhando pelo antiespecismo, uma coisa é parar de machucar quem está sob nosso controle; outra bem diferente é assumir a responsabilidade por tudo que acontece na selva. Como a gente decidiria onde intervir sem piorar tudo?',
      },
      {
        match: /\b(ciencia|vacina|remedio|estudo|pesquisa|tecnologia|aos poucos|devagar|gradual|ecologia)\b/,
        reply: 'Estudar antes de agir ajuda, mas ecossistemas são imprevisíveis: quando a gente mexe numa espécie, outras cinco podem sair prejudicadas. Você confiaria que a ciência já sabe evitar esses efeitos colaterais?',
      },
      {
        match: /\b(superpopulacao|equilibrio|desequilibrio|ecossistema|cadeia)\b/,
        reply: 'Justamente por isso eu sou cético: mesmo bem-intencionada, uma intervenção humana pode quebrar o equilíbrio e multiplicar o sofrimento em vez de reduzir. Qual exemplo prático te dá segurança nisso?',
      },
      {
        match: /\b(sofre|sofrimento|dor|doenca|fome|frio|morre|salvar|ajudar|ajuda)\b/,
        reply: 'Eu também não gosto de ver nenhum bicho sofrendo, mas ajudar um animal selvagem pode exigir tirar recurso de quem já depende direto de nós. Entre o que a gente causou e o que é da natureza, você colocaria tudo no mesmo peso?',
      },
      {
        match: /\b(predador|leao|lobo|tigre|presa|caca|cacar|come outro)\b/,
        reply: 'Se o nosso critério é evitar dor, o leão caçando a zebra também vira um problema moral. E aí: você defenderia impedir predadores de caçar na natureza?',
      },
      {
        match: /\b(cachorro|gato|humano|bebe|crianca|pessoa|incendio|emergencia)\b/,
        reply: 'Comparar com um cachorro perdido ou uma pessoa ajuda, só que ali a gente consegue resolver fácil sem afetar uma floresta inteira. O que funciona num quintal funciona igual na selva?',
      },
    ],
    turns: [
      'A natureza tem um equilíbrio próprio. Se a gente começa a interferir para salvar um bicho de um predador ou de uma doença, pode gerar superpopulação e acabar causando mais morte depois. Você não vê esse risco?',
      'Além disso, a escala é gigante: existem trilhões de animais selvagens no mundo. Como a gente conseguiria ajudar na prática sem desviar recursos que já faltam pra ajudar humanos e animais domésticos?',
      'E tem outro ponto difícil: se você salva um cervo hoje, o leão ou o lobo pode passar fome. Entre dois animais que sentem dor, qual critério você usa pra escolher quem salvar?',
      'Eu acho que deixar a natureza seguir o curso dela é mais humilde. Brincar de Deus num ecossistema complexo que a gente mal entende não pode sair pela culatra?',
    ],
  },
  {
    id: 'abate-humanitario',
    family: 'B',
    match: /abate|humanitario|indolor|bem estar|pasto|sem dor/,
    opener: 'Se o animal tem uma vida boa no pasto e morre rápido, sem sofrimento, eu não vejo o mesmo problema que existe em criação industrial. Por que você acha que isso ainda é errado?',
    reactions: [
      {
        match: /\b(matar|vida|jovem|idade|nao quer morrer|direito|rouba|perde a vida|futuro)\b/,
        reply: 'Eu entendo que tirar a vida cedo importa, mas o boi não tem planos pro futuro como uma pessoa tem. Se ele viveu bem e não sentiu dor na hora, qual seria o prejuízo real pra ele?',
      },
      {
        match: /\b(industria|engano|marketing|mentira|propaganda|selo|fiscaliza)\b/,
        reply: 'Concordo que muita empresa abusa do selo "humanitário". Mas se um sítio pequeno fiscalizar direito e garantir pasto aberto e fim rápido, ainda assim não dá pra diferenciar da criação cruel?',
      },
      {
        match: /\b(cachorro|gato|humano|bebe|pessoa|faria com)\b/,
        reply: 'A gente não cria cachorro pra comer por laço afetivo, mas eu aceito que não dá pra igualar tudo com humano. Pra você, então, criar com conforto e matar sem dor é tão grave quanto torturar?',
      },
    ],
    turns: [
      'Mas o animal não fica planejando a aposentadoria nem sabe que vai morrer no dia seguinte. Se a vida dele foi boa e o fim foi sem dor, qual seria o dano real pra ele?',
      'Na minha visão, exigir o fim total da criação é irreal. Melhorar as condições e fiscalizar o abate não traria muito mais resultado prático do que tentar convencer todo mundo a virar vegano?',
      'Se a gente não criar esses animais no pasto, muitos nem chegariam a nascer. Não é melhor ter uma vida boa e curta do que nunca existir?',
    ],
  },
  {
    id: 'comer-carne-natural',
    family: 'C',
    match: /natural|necessario|onivoro|dente|canino|biologia|evolu/,
    opener: 'O ser humano evoluiu comendo carne, nosso corpo digere bem e isso fez parte da nossa sobrevivência. Se faz parte da nossa natureza, por que eu deveria parar agora?',
    reactions: [
      {
        match: /\b(remedio|vacina|doenca|violencia|natureza tambem|aviao|celular|roupa|internet|mercado)\b/,
        reply: 'Concordo que a gente já superou várias coisas da natureza com tecnologia, mas remédio resolve doença que mata. Comer carne continua sendo algo gostoso e prático que o corpo aproveita bem, por que cortar?',
      },
      {
        match: /\b(feijao|arroz|lentilha|soja|proteina|b12|ferro|saudavel|suplemento|barato)\b/,
        reply: 'Dá pra sobreviver com grãos e suplemento, mas precisa de tempo e planejamento que muita gente não tem. A carne entrega tudo pronto num prato só, não é uma vantagem prática real?',
      },
      {
        match: /\b(leao|predador|animal|escolha|escolher|racional|consciencia)\b/,
        reply: 'Sim, nós temos mais escolha que um predador. Mesmo assim, entre reduzir a carne industrial e cortar 100% de tudo, por que exigir a mudança mais radical?',
      },
    ],
    turns: [
      'Tudo bem que hoje existe mercado, mas nem todo mundo tem tempo, grana ou acesso pra montar um cardápio equilibrado sem carne. A carne resolve tudo em um alimento só, não é mais prático?',
      'A gente continua fazendo várias coisas que vieram da nossa biologia e ninguém trata isso como errado. Qual critério separa o que é natural e bom do que é natural e ruim?',
      'Mesmo que não seja estritamente obrigatório pra todo mundo, comer carne de forma moderada parece mais realista do que cortar de vez. Por que exigir uma mudança tão radical?',
    ],
  },
  {
    id: 'leite-ovos',
    family: 'B',
    match: /leite|laticinio|queijo|ovo|ovos|galinha|vaca/,
    opener: 'Eu até entendo criticar a carne, mas leite e ovos não exigem matar o animal pra produzir. Se fosse de um produtor pequeno que cuida bem dos bichos, qual seria o problema?',
    reactions: [
      {
        match: /\b(bezerro|filhote|separa|pintinho|macho|tritur|abate|descarta|morre)\b/,
        reply: 'Na grande indústria isso acontece mesmo, e eu sou contra. Mas se for um vizinho com uma vaca ou galinha no quintal que não mata o animal nem tira o filhote, você ainda seria contra?',
      },
      {
        match: /\b(excesso|producao|lucro|genetica|selecao|doenca|gasto)\b/,
        reply: 'É verdade que essas raças foram mudadas pra produzir muito. Só que hoje essas galinhas já existem; não dá pra cuidar bem delas e aproveitar os ovos que elas botam todo dia?',
      },
    ],
    turns: [
      'Nem todo sítio funciona igual à grande indústria. Se a vaca vive solta e a galinha cisca no quintal, continuar chamando isso de exploração não parece exagero?',
      'Queijo e ovo estão na base da alimentação e da cultura de muita família simples. Cortar tudo isso de uma vez não dificulta ainda mais a vida de quem já ganha pouco?',
      'Se eu comprar direto de um vizinho que só pega o excedente e não mata a galinha, você ainda diria que eu estou errado?',
    ],
  },
  {
    id: 'leoes-cadeia-alimentar',
    family: 'C',
    match: /leao|leoes|cadeia alimentar|predador|tigre|lobo/,
    opener: 'Um leão mata a zebra todo dia e ninguém chama o leão de cruel porque faz parte da cadeia alimentar. Se a gente faz parte da mesma natureza, por que só nós estaríamos errados?',
    reactions: [
      {
        match: /\b(escolha|mercado|supermercado|precisa|nao precisa|sobrevivencia|opcao|alternativa|racional)\b/,
        reply: 'Entendi a diferença da escolha, só que ela cria um paradoxo: se o ato de matar é sempre errado, então a própria natureza vive fazendo algo ruim. Por que só a gente deveria carregar essa culpa?',
      },
      {
        match: /\b(doenca|briga|violencia|canibalismo|filhote|estupro|selva)\b/,
        reply: 'Certo, a natureza não é modelo de ética pra gente. Mas entre um leão caçando e uma pessoa comendo bife, o que te faz achar que a maioria das pessoas vai aceitar deixar de comer carne?',
      },
    ],
    turns: [
      'Mesmo que a gente tenha mais escolha, a cadeia alimentar existe em todo lugar. Por que o ser humano teria que sair de uma regra que vale para o resto dos animais?',
      'Se a questão é evitar dor a todo custo, então o comportamento do leão também seria ruim, só que inevitável. Você diria que seria melhor não existir predadores?',
      'Eu ainda acho que vocês exigem do ser humano um nível de pureza que a própria natureza não tem. Onde fica o limite disso?',
    ],
  },
  {
    id: 'plantas-sentem',
    family: 'A',
    match: /planta|plantas|alface|cenoura|verdura|vegetal/,
    opener: 'Plantas também são seres vivos, reagem a cortes e liberam sinais quando são danificadas. Se tudo que é vivo busca sobreviver, por que matar alface e soja seria diferente de matar um boi?',
    reactions: [
      {
        match: /\b(cerebro|nervo|sistema nervoso|sencien|dor|medo|consciencia|reacao)\b/,
        reply: 'Tudo bem que plantas não têm cérebro igual ao nosso, mas elas reagem a dano e buscam luz e água. Como descartar de vez que exista outro tipo de sensibilidade que a gente ainda não mede direito?',
      },
      {
        match: /\b(gado|boi|racao|soja|mais plantas|colheita|gasta mais|menos planta)\b/,
        reply: 'Esse ponto sobre gastar mais ração com o gado faz sentido na conta da soja. Ainda assim, na colheita de verduras também morrem insetos e roedores; isso não quebra a ideia de evitar morte?',
      },
    ],
    turns: [
      'Mesmo sem ter cérebro igual ao nosso, como a gente tem certeza absoluta de que plantas não sentem nada do jeito delas? A ciência já descobriu coisas que antes ninguém achava possível.',
      'E tem mais: pra plantar soja, arroz e verdura em grande escala também morrem muitos insetos e animais na colheita. No fim, comer plantas também envolve morte, não?',
      'Se o problema é tirar uma vida, a diferença entre planta e animal não é só uma preferência nossa pelo que parece mais parecido com a gente?',
    ],
  },
  {
    id: 'tradicao-cultura',
    family: 'D',
    match: /tradicao|cultura|churrasco|costume|familia|religiao/,
    opener: 'Comer carne não é só comida: é o churrasco de domingo, a receita da avó e a cultura de povos inteiros. Dizer que tudo isso é errado não desrespeita a história e as pessoas?',
    reactions: [
      {
        match: /\b(mudou|muda|antigo|passado|escrav|injust|machuc|violencia|evolu)\b/,
        reply: 'Sim, costumes injustos já mudaram no passado, mas ali havia consenso claro contra violência entre humanos. Com o churrasco de família a maioria não vê como crime; como mudar sem afastar as pessoas?',
      },
      {
        match: /\b(espetinho|abacaxi|queijo|alternativa|reuniao|mesa|mesma coisa|junto|continuar)\b/,
        reply: 'Dá pra fazer espetinho vegetal, claro, só que o sabor e a memória afetiva não são a mesma coisa pra quem cresceu com aquela receita. Não é pedir demais que todo mundo abra mão disso?',
      },
    ],
    turns: [
      'A gente não precisa jogar fora uma tradição inteira só porque tem quem critique. Dá muito bem pra manter o churrasco e respeitar quem quer fazer diferente, cada um no seu prato.',
      'Em várias regiões do Brasil a pecuária e os costumes ligados a ela sustentam cidades inteiras. Mudar isso não apagaria o jeito de viver de muita gente comum?',
      'Quando o movimento vegano condena um hábito tão ligado à família, não corre o risco de afastar justamente quem poderia diminuir o consumo aos poucos?',
    ],
  },
  {
    id: 'proteina-saude',
    family: 'G',
    match: /proteina|saude|saudavel|b12|ferro|anemia|nutriente|dieta/,
    opener: 'Se a alimentação vegana fosse tão natural e completa pra gente, ninguém precisaria tomar suplemento de vitamina B12. Isso não mostra que o nosso corpo precisa mesmo de carne?',
    reactions: [
      {
        match: /\b(bacteria|boi|gado|suplement|solo|animais recebem|recebe b12|racao)\b/,
        reply: 'Interessante lembrar que a B12 vem de bactérias e que o gado confinado também suplementa. Mas na prática do dia a dia, não é muito mais fácil já vir no alimento pronto sem precisar lembrar de cápsula?',
      },
      {
        match: /\b(feijao|arroz|lentilha|soja|grao|tofu|exame|medico|nutricionista)\b/,
        reply: 'Feijão e soja ajudam, mas quem trabalha o dia inteiro raramente tem acompanhamento de nutricionista. Você não acha que o risco de comer mal é maior quando se tira um grupo inteiro de alimentos?',
      },
    ],
    turns: [
      'No dia a dia corrido, quase ninguém tem tempo de pesar grãos, combinar aminoácidos e fazer exame todo ano. Não é mais seguro comer um pouco de tudo pra não faltar nada?',
      'A gente vê bastante gente que tentou ficar vegana e acabou desistindo por fraqueza ou cansaço. Como você explica esses casos sem culpar só quem desistiu?',
      'E pra crianças, idosos ou atletas de alto rendimento, não existe um risco bem maior de errar a mão sem proteína animal?',
    ],
  },
  {
    id: 'consumo-individual',
    family: 'K',
    match: /nao muda nada|consumo individual|um so|boicote|mercado|sistema/,
    opener: 'Se eu parar de comer carne hoje, o mesmo número de bois continua sendo abatido e exportado pro exterior. Por que eu deveria me sacrificar se o meu prato não muda o sistema?',
    reactions: [
      {
        match: /\b(voto|votar|reciclar|mercado|demanda|oferta|soma|somado|junto|todo mundo|milhoes)\b/,
        reply: 'Quando milhões param ao mesmo tempo faz efeito mesmo, eu concordo. Mas enquanto só uma minoria para, o impacto individual não continua pequeno demais comparado a cobrar leis e imposto sobre indústria?',
      },
      {
        match: /\b(exporta|empresa|governo|lei|politica|sistema|capitalismo)\b/,
        reply: 'Justamente por depender tanto de política e exportação, eu sinto que a pressão individual no prato vira só culpa pessoal sem resolver o grosso do problema.',
      },
    ],
    turns: [
      'O problema real não está no consumidor comum, mas nas grandes empresas e nas políticas de governo. Não faz muito mais sentido cobrar leis em vez de ficar julgando o prato do vizinho?',
      'Mesmo que muita gente vire vegana aqui, sobra carne mais barata pra outro país comprar. No fim das contas, a demanda global não continua subindo?',
      'Comparado ao tempo que você gasta tentando convencer amigos, não seria mais útil focar só em reduzir um pouco ou cobrar imposto sobre carne?',
    ],
  },
  {
    id: 'elitismo-veganismo',
    family: 'J',
    match: /elitista|caro|cara|rico|pobre|preco|acesso/,
    opener: 'Fácil falar em ser vegano quando você tem mercado natural e dinheiro sobrando. Pra quem trabalha o dia inteiro e vive com o salário apertado, isso não é coisa de gente privilegiada?',
    reactions: [
      {
        match: /\b(arroz|feijao|soja|legume|basico|mais barato|feira|grao|barato|pobre)\b/,
        reply: 'Arroz e feijão são baratos, é verdade, mas quase ninguém quer comer só isso todo dia sem tempo pra preparar proteína de soja bem temperada. O que pesa não é só preço, é praticidade e rotina.',
      },
      {
        match: /\b(produto pronto|processado|hamburguer|queijo vegano|imita|opcao|dentro da realidade)\b/,
        reply: 'Se a ideia é fazer "o que dá dentro da realidade", então concordamos que não dá pra cobrar veganismo estrito de quem vive com pouco acesso ou grana curta?',
      },
    ],
    turns: [
      'Comer só arroz e feijão todo dia cansa e falta praticidade pra quem não tem tempo de cozinhar. Produtos prontos veganos custam o dobro ou o triplo da carne comum.',
      'Em bairros mais afastados ou cidades pequenas, quase não tem variedade de alimento vegetal acessível nem restaurante vegano. Como cobrar isso de todo mundo por igual?',
      'Não seria mais justo focar em garantir comida barata no prato de quem passa fome antes de cobrar que as pessoas cortem ovo, leite e frango?',
    ],
  },
  {
    id: 'senciencia-especismo',
    family: 'A',
    match: /humanos valem mais|especismo|senciencia|inteligencia|superior/,
    opener: 'Eu não trato humanos e animais como iguais: a gente cria arte, ciência, leis e tem consciência do futuro. Se fosse pra salvar só um de um incêndio, qualquer pessoa salvaria o humano.',
    reactions: [
      {
        match: /\b(bebe|deficiencia|idoso|inteligencia|nao raciocina|nao pensa|mesma regra|criterio)\b/,
        reply: 'A diferença é que bebês e pessoas com deficiência fazem parte da nossa espécie e das nossas famílias. Não faz sentido proteger primeiro quem é da nossa comunidade humana?',
      },
      {
        match: /\b(incendio|emergencia|extremo|salvar|nao precisa|nao e igual|dor|sofrimento|nao comer)\b/,
        reply: 'Eu concordo que salvar num incêndio é caso extremo e comer no almoço é diferente. Mesmo assim, você acha que a vida de um boi tem o mesmo peso moral que a de uma pessoa?',
      },
    ],
    turns: [
      'Todo mundo prioriza a própria família e a própria espécie na prática. Não é normal a gente se importar primeiro com os humanos e só depois com os outros bichos?',
      'Onde você traçaria a linha então? Se todo ser que sente merece proteção igual, a gente não deveria parar até de matar mosquito ou formiga?',
      'Dizer que um boi vale o mesmo que uma pessoa soa fora da realidade pra maioria das pessoas. Você defende mesmo direitos iguais nesse nível?',
    ],
  },
  {
    id: 'testes-animais',
    family: 'I',
    match: /teste|testes|ciencia|remedio|vacina|medicina|laboratorio/,
    opener: 'Quase toda vacina e remédio que salva vidas hoje passou por testes em animais. Se um dia alguém da sua família precisar de uma cura, você abriria mão dela por causa disso?',
    reactions: [
      {
        match: /\b(metodo|alternativ|computador|in vitro|sem animal|tecnologia|prato|comida|necessidade)\b/,
        reply: 'Eu também torço pelos métodos sem animais, mas eles ainda não dão conta de tudo no corpo inteiro. E se eu aceitar a diferença entre remédio e comida, onde fica o limite pra uma doença grave?',
      },
      {
        match: /\b(nao e igual|emergencia|extremo|salvar|humano|familia|tomaria)\b/,
        reply: 'Se você mesmo admite que usaria o remédio numa emergência, então a gente concorda que em casos de vida ou morte existe exceção real?',
      },
    ],
    turns: [
      'Ainda não existem métodos de computador que substituam um organismo vivo inteiro em todas as doenças. Parar os testes agora não significaria atrasar curas importantes?',
      'Entre arriscar a vida de um humano e testar um tratamento novo antes em um camundongo, a maioria das pessoas escolhe salvar o humano. Por que isso seria injusto?',
      'Os laboratórios já seguem comitês de ética pra reduzir o número de animais. Isso já não é um equilíbrio melhor do que proibir tudo?',
    ],
  },
];

const DEVIL_FAMILY_REBUTTALS = {
  A: [
    'Mesmo que animais sintam dor, a gente não pode fingir que a vida de um peixe ou de um inseto tem o mesmo peso que a vida de uma pessoa. Onde você coloca a linha?',
    'A gente protege humanos de um jeito especial porque somos da mesma espécie e dividimos responsabilidades. Por que eu teria que estender o mesmo direito a qualquer animal?',
  ],
  B: [
    'Se o animal teve cuidado, espaço e um fim rápido, eu não vejo isso como crueldade. Você acha mesmo que não existe diferença entre criar bem e maltratar?',
    'Entre melhorar muito o bem-estar agora ou tentar acabar com toda a criação do dia pra noite, o primeiro caminho não salva bem mais animais na prática?',
  ],
  C: [
    'Nosso corpo e nossa história sempre incluíram carne. Dá pra viver diferente hoje, mas por que transformar uma escolha opcional em obrigação moral?',
    'A natureza sempre funcionou assim: uma espécie se alimenta da outra. A gente não pode exigir que o ser humano seja uma exceção total.',
  ],
  D: [
    'Costume e cultura dão sentido pra vida das pessoas. Não faz sentido tachar o almoço de domingo de milhões de famílias como algo horrível.',
    'Tradições mudam com o tempo, mas sempre por escolha lenta da sociedade, nunca porque um grupo tentou proibir o prato dos outros.',
  ],
  E: [
    'Eu acho que alimentação é uma decisão individual. Se cada um começar a ditar o que o outro pode ou não comprar, isso não vira autoritarismo?',
    'No fim das contas, nem todo mundo concorda com a mesma régua moral. Como justificar impor a sua visão pra quem pensa diferente?',
  ],
  F: [
    'Em situações difíceis da vida real, as pessoas fazem o que precisam pra sobreviver e cuidar da família. Não dá pra julgar tudo com uma regra rígida.',
    'Se eu tiver que escolher entre proteger um ser humano e um animal, eu escolho o humano sem pensar. Você realmente faria diferente?',
  ],
  G: [
    'Comer carne continua sendo o jeito mais simples de bater proteína, ferro e B12 sem ficar dependendo de suplemento ou planejamento chato.',
    'Nem todo organismo responde igual a uma dieta restritiva. Se tem gente que passa mal sem produto animal, como dizer que serve pra todo mundo?',
  ],
  H: [
    'Cortar carne sozinho não resolve o clima nem o desmatamento; energia, transporte e indústria pesam muito. E o agronegócio também alimenta muita gente.',
    'A agricultura vegetal também usa veneno, água e terra. Em vez de acabar com a pecuária, não seria melhor melhorar a forma de produzir?',
  ],
  I: [
    'Em áreas como medicina, pesquisa e até roupas duráveis, a gente ainda depende de produtos ou testes com origem animal. Como trocar tudo de uma vez sem piorar a vida das pessoas?',
    'Muitos subprodutos animais viram couro ou outros itens que evitariam desperdício. Parar de usar tudo parece pouco prático hoje.',
  ],
  J: [
    'Pra quem tem pouco tempo e dinheiro contado, cobrar mudança total no cardápio não é realista. É fácil falar quando se tem escolha e grana.',
    'A gente devia priorizar facilitar a vida de quem trabalha duro, não acrescentar mais culpa e custo na hora de fazer compra.',
  ],
  K: [
    'Eu sozinho não fecho nenhuma fazenda. Cobrar que o cidadão comum mude o prato enquanto as grandes empresas continuam lucrando parece inverter a culpa.',
    'A mudança real só acontece com lei e preço acessível de alternativa. Até lá, cobrar boicote individual parece enxugar gelo.',
  ],
  L: [
    'Muita gente rejeita o veganismo justamente porque o jeito de alguns ativistas falarem soa agressivo ou moralista. Isso não atrapalha a própria causa?',
    'Se a ideia fosse tão óbvia assim, por que a maioria das pessoas continua resistindo mesmo sabendo como funciona?',
  ],
  M: [
    'Tanta gente tenta e volta atrás por cansaço, viagem, saúde ou falta de opção. Isso não mostra que manter essa rotina a longo prazo é difícil demais?',
    'A vida real muda o tempo inteiro. Exigir que alguém mantenha essa escolha em qualquer fase não é cobrar perfeição demais?',
  ],
  N: [
    'Na natureza o sofrimento sempre existiu e não fomos nós que criamos isso. Tentar consertar a selva parece bem além da nossa capacidade.',
    'Se a gente interferir nos ecossistemas para evitar que animais sofram, o risco de criar um desastre ambiental maior é muito alto.',
  ],
};

const VEGAN_OPENERS_BY_CONCEPT = [
  'Vamos direto ao ponto: hoje dá pra comer bem sem precisar de carne, leite ou ovos. Por que ainda valeria a pena causar dor a animais?',
  'Começou! Qual é o seu argumento mais forte para defender seu lado sem falar só de costume ou gosto?',
];

// Réplicas curtas e naturais em português do dia a dia para os temas mais comuns.
// Mantêm a mesma lógica do Guia Pelos Animais sem copiar anotações telegráficas.
const CONCEPT_REBUTTALS = [
  {
    id: 'relativismo-moral',
    pattern: /\b(moral [eé] relativa|relativ[oa]|quem disse o que [eé] certo|cada um tem sua verdade|n[aã]o existe certo ou errado|subjetiv[oa])\b/i,
    reply: 'Quase ninguém acredita que a moral é relativa na prática: você não acharia que um assalto é errado só na opinião de quem foi assaltado. Preferir sorvete de chocolate é gosto; fazer alguém sofrer não é.',
    alts: [
      'Se cada um inventasse o que é certo ou errado, a sociedade não teria base nenhuma para condenar violência ou roubo. Esse argumento se derruba sozinho assim que a vítima vira alguém de perto.',
      'Essa ideia cai em contradição: quando alguém afirma que "cada um tem sua verdade", está querendo que todo mundo aceite essa regra. Na prática, ninguém aplica isso quando sofre um dano.',
      'Repara numa coisa: quase todo mundo diz que é relativo quando fala de animais, mas defende regras firmes quando fala de humanos ou cachorros. Por que mudar a régua justo aí?',
    ],
  },
  {
    id: 'indiferenca-nao-mudar',
    pattern: /\b(n[aã]o me importo|n[aã]o ligo|t[oô] nem a[ií]|n[aã]o vou mudar|tanto faz|n[aã]o quero saber|problema deles|n[aã]o [eé] problema meu|sei que [eé] errado)\b/i,
    reply: 'Dizer "não me importo" ou "não vou mudar" não resolve a lógica, só recusa olhar pro problema. Se isso fosse desculpa válida, qualquer violência estaria liberada pra quem simplesmente não liga.',
    alts: [
      'A distância entre saber que algo é errado e mudar o hábito é humana, mas não precisa ser permanente. Dá pra começar pequeno; o que mais dificulta pra você hoje?',
      'Essa é uma forma de relativismo pela indiferença: se valesse dizer "não me importo" para tudo, a sociedade não teria nenhuma base para defender direitos de ninguém.',
      'Se alguém usasse "não vou mudar e pronto" para justificar algo ruim contra você, você aceitaria isso como argumento justo?',
    ],
  },
  {
    id: 'lei-legalidade',
    pattern: /\b(lei|leis|legal|ilegal|crime|legisla[cç][aã]o|governo|constitui[cç][aã]o|direito|proibid[oa]|permitid[oa]|justi[cç]a)\b/i,
    reply: 'Usar só a lei como limite é cair num relativismo que muda de acordo com quem escreve a regra. Se outras pessoas seguissem isso, a sociedade não teria base nenhuma para corrigir leis injustas do passado.',
    alts: [
      'A lei só acompanha o que a maioria já aceitou; ela não cria o que é certo ou errado. Quando alguém diz "o limite é a lei", a própria ideia desmorona ao lembrar de injustiças que já foram totalmente legais.',
      'A lei hoje protege cachorro e gato de maus-tratos, mas deixa passar quase tudo com boi, porco e galinha. Se a lei é a única régua, como explicar duas regras tão opostas para a mesma dor?',
    ],
  },
  {
    id: 'escolha-opiniao',
    pattern: /\b(opini[aã]o|cada um|escolha pessoal|minha escolha|ningu[eé]m manda|liberdade|deixa eu|respeita|minha vida)\b/i,
    reply: 'Sua escolha vira problema quando envolve alguém que sai machucado. A liberdade de cada um acaba onde começa a dor de outro ser.',
    alts: [
      'Parece uma decisão só individual, mas existe um animal pagando o preço real dessa compra. Por que isso não deveria entrar na conta?',
      'Você diria que é só "escolha pessoal" se alguém usasse o mesmo argumento para maltratar um cachorro dentro de casa?',
    ],
  },
  {
    id: 'discordancia-curta',
    pattern: /^\s*(n[aã]o concordo|discordo|n[aã]o acho|n[aã]o vejo assim|nada a ver|depende|sei l[aá]|talvez|n[aã]o sei|n[aã]o faz sentido|n[aã]o mesmo|de jeito nenhum|negativo|imposs[ií]vel|n[aã]o|sim)[.!?\s]*$/i,
    reply: 'Justo você discordar! Me ajuda a entender: qual parte do que eu falei você acha mais fraca?',
    alts: [
      'Tudo bem não concordar agora. Se você tivesse que escolher um único motivo forte pro seu lado, qual seria?',
      'Sem problema discordar, a ideia aqui é testar ideias. Na sua visão, o que faz ser aceitável tirar a vida de um animal sem precisar?',
      'Vamos mudar o ângulo então: se hoje existisse uma comida com o mesmo sabor e preço, sem matar ninguém, você ainda defenderia os abates?',
    ],
  },
  {
    id: 'leite',
    pattern: /\b(leite|latic[ií]nio|queijo|manteiga|ordenha|bezerro|vaca leiteira)\b/i,
    reply: 'Para a vaca dar leite, ela precisa ter filhotes o tempo todo. O bezerro é separado logo cedo e, quando a vaca produz menos, ela também vai para o abate.',
    alts: [
      'No fim das contas, a indústria do leite e da carne são a mesma: quando a vaca deixa de dar lucro no leite, o destino dela é o matadouro.',
    ],
  },
  {
    id: 'ovo',
    pattern: /\b(ovo|ovos|galinha|pintinho|poedeira|caipira|galinha feliz)\b/i,
    reply: 'Mesmo em granjas com selo "caipira" ou "feliz", os pintinhos machos não põem ovos e costumam ser descartados logo ao nascer. E a galinha também é morta quando para de render.',
    alts: [
      'Trocar o tamanho da gaiola diminui parte do aperto, mas não muda o fato de que os animais ainda são abatidos jovens quando a produção cai.',
    ],
  },
  {
    id: 'planta',
    pattern: /\b(planta|plantas|alface|cenoura|verdura|vegeta(l|is)|[aá]rvore).*(dor|sente|sofre|vida)|(dor|sente|sofre).*(planta|plantas|alface|cenoura)\b/i,
    reply: 'Plantas não têm cérebro nem nervos, então não sentem medo nem dor como um animal sente. Além disso, criar gado gasta muito mais plantas do que comer direto do prato.',
    alts: [
      'Mesmo se alguém se preocupasse com plantas, comer direto vegetais economiza bem mais plantações do que alimentar animais para depois comê-los.',
    ],
  },
  {
    id: 'proteina-saude',
    pattern: /\b(prote[ií]na|b12|ferro|c[aá]lcio|vitamina|sa[uú]de|saud[aá]vel|anemia|fraqueza|nutriente|m[uú]sculo|academia|dieta)\b/i,
    reply: 'Dá pra ter proteína, ferro e força com comida simples como feijão, arroz, lentilha e soja. A vitamina B12, inclusive, vem de bactérias e costuma ser dada até aos animais de criação.',
    alts: [
      'Não existe nutriente exclusivo da carne que não dê pra repor hoje com comida acessível e um suplemento barato de B12, se precisar.',
    ],
  },
  {
    id: 'caro-acesso',
    pattern: /\b(car[oa]|elitista|elite|rico|pobre|acess[ií]vel|dinheiro|pre[cç]o|or[cç]amento)\b/i,
    reply: 'O que pesa no bolso são os produtos prontos que imitam carne. O básico do dia a dia brasileiro, como arroz, feijão, legumes e proteína de soja, costuma sair bem mais em conta.',
    alts: [
      'Quem mora em lugar sem opção pode fazer o que dá dentro da realidade. Mas a maioria de quem tem supermercado perto já consegue gastar menos com grãos e legumes.',
    ],
  },
  {
    id: 'abate-humanitario',
    pattern: /\b(abate|abatedouro|humanit[aá]ri[oa]|indolor|bem[- ]estar|sem dor|morre r[aá]pido|bem tratad[oa])\b/i,
    reply: 'Mesmo quando tentam diminuir o sofrimento antes, o animal ainda perde a vida jovem e sem necessidade. Quando não precisamos matar, tirar uma vida continua sendo um dano evitável.',
    alts: [
      'A palavra "humanitário" costuma ser usada pra quem não tem saída. Com comida fácil no mercado, encerrar a vida de um animal saudável não parece gentil.',
    ],
  },
  {
    id: 'ciencia-testes',
    pattern: /\b(ci[eê]ncia|teste|testes|rem[eé]dio|vacina|laborat[oó]rio|cura|doen[cç]a|medicina|pesquisa)\b/i,
    reply: 'Na saúde humana a conversa é sobre necessidade extrema, onde nem sempre existe troca pronta. Já no prato do dia a dia a gente tem escolha fácil, então não faz sentido usar um caso pra justificar o outro.',
    alts: [
      'Mesmo dentro da ciência, já existem métodos sem animais em várias áreas. E o debate do prato é muito mais simples porque a alternativa já está pronta.',
    ],
  },
  {
    id: 'emprego-economia',
    pattern: /\b(emprego|fazendeiro|pecuarista|economia|ind[uú]stria|trabalho|renda|agroneg[oó]cio)\b/i,
    reply: 'Todo setor muda com o tempo, como já aconteceu com várias outras profissões. Produzir alimentos vegetais também gera emprego e renda no campo, só que com menos dano e menos desperdício.',
    alts: [
      'Manter algo só porque gera emprego impediria qualquer avanço. Dá pra apoiar quem trabalha no campo na transição para outros cultivos.',
    ],
  },
  {
    id: 'leao-natureza',
    pattern: /\b(le[aã]o|le[oõ]es|predador|cadeia alimentar|selva|canin[oa]s?|dentes?|on[ií]vor[oa]s?|carn[ií]vor[oa]s?|evolu[ií]|biologia|natur(al|eza))\b/i,
    reply: 'A natureza também tem doença e briga, mas a gente usa remédio e evita violência. Um leão não tem supermercado nem escolha; nós temos, e hoje conseguimos viver bem sem causar dor.',
    alts: [
      'Ter capacidade de digerir carne não obriga ninguém a comer. O nosso corpo também digere vegetais muito bem, e a gente não se baseia em leões pra decidir o resto da vida.',
    ],
  },
  {
    id: 'tradicao-cultura',
    pattern: /\b(tradi[cç][aã]o|cultura|costume|h[aá]bito|churrasco|fam[ií]lia|sempre foi|sempre com(i|emos|eram)|ancestra|religi[aã]o|b[ií]blia)\b/i,
    reply: 'Costume muda com o tempo, e dá pra manter o churrasco e a mesa cheia com gente querida usando outras comidas. Fazer algo há muito tempo não quer dizer que continue certo hoje.',
    alts: [
      'Cultura é viva e já mudou várias vezes quando percebemos que algo machucava demais. A reunião em família continua igual, só muda o que vai pro prato.',
    ],
  },
  {
    id: 'futilidade-mudar',
    pattern: /\b(um s[oó]|uma pessoa|n[aã]o muda nada|n[aã]o faz diferen[cç]a|gota no oceano|in[uú]til|capitalismo|o sistema|vai continuar)\b/i,
    reply: 'Uma pessoa sozinha não resolve o mundo inteiro, mas toda mudança começa com gente comum fazendo a sua parte. Quando muita gente deixa de comprar, a oferta muda no mercado.',
    alts: [
      'Você não votaria, não doaria e não reciclaria se só valesse o que resolve tudo sozinho. Ao longo de um ano, uma única pessoa já evita muitos animais abatidos.',
    ],
  },
  {
    id: 'perfeicao-colheita',
    pattern: /\b(perfeit[oa]|imposs[ií]vel evitar|n[aã]o zera|colheita|ratos?|insetos?|formiga|mosquito|acidente|hip[oó]crita|hipocrisia|celular)\b/i,
    reply: 'Ninguém consegue evitar cem por cento de dano na vida, mas isso não impede de evitar o maior e o mais fácil. Entre machucar sem querer e mandar criar e abater de propósito existe uma diferença enorme.',
    alts: [
      'A gente não deixa de usar cinto de segurança só porque ainda existe acidente. Fazer bem menos dano já é um passo gigante em relação a não fazer nada.',
    ],
  },
  {
    id: 'sabor-prazer',
    pattern: /\b(gostos[oa]|sabor|prazer|delici[oa]s[oa]|picanha|bacon|amo carne|adoro queijo|vontade|saudade)\b/i,
    reply: 'O gosto bom dura poucos minutos, mas o animal paga com a vida inteira. Com tempero certo, dá pra comer pratos muito gostosos sem precisar desse custo.',
    alts: [
      'Quase todo mundo que parou também gostava do sabor. A pergunta é: o prazer de uma refeição pesa mais do que a vida de quem não queria morrer?',
    ],
  },
  {
    id: 'selvagens',
    pattern: /\b(selvagem|selvagens|floresta|ecossistema|ecologia|desmatamento|meio ambiente|clima|\b[aá]gua\b)\b/i,
    reply: 'Mesmo fora das fazendas, animais sentem dor, fome e medo. Proteger o meio ambiente e diminuir a criação intensiva ajuda tanto o planeta quanto milhões de animais.',
    alts: [
      'Reduzir a criação de animais também libera terra e água para recuperação de florestas, beneficiando até quem vive livre na natureza.',
    ],
  },
  {
    id: 'senciencia-peixes-alma',
    pattern: /\b(peixe|peixes|camar[aã]o|lagosta|polvo|lula|crust[aá]ceo|invertebrad[oa]|n[aã]o tem alma|n[aã]o sente dor|sem consci[eê]ncia|s[oó] bicho)\b/i,
    reply: 'A ciência já mostra sinais claros de dor e medo em peixes, polvos e crustáceos. Não sentir dor igualzinho a um humano não quer dizer que não sofram.',
    alts: [
      'A gente não precisa saber tudo o que passa na cabeça de um animal para evitar machucá-lo. Quando há dúvida séria se ele sente dor, o mais justo é poupar.',
    ],
  },
  {
    id: 'amo-animais-mas',
    pattern: /\b(amo (os )?animais|gosto de (bicho|animais)|adoro cachorro.*mas|amo cachorro.*mas)\b/i,
    reply: 'É ótimo gostar de animais, mas na prática o nosso carinho acaba parando na espécie. Se a gente protege o cachorro em casa, vale pensar por que o porco e a vaca ficam de fora.',
    alts: [
      'Gostar de bichos no papel é fácil, o difícil é olhar pro prato. Quando existe opção boa sem causar dor, o cuidado pode ir além dos pets.',
    ],
  },
  {
    id: 'ilha-deserta',
    pattern: /\b(ilha deserta|apocalipse|naufr[aá]gio|morrendo de fome|sobreviv[eê]ncia extrema|se afogando|crian[cç]a e (um )?(c[aã]o|cachorro)|caso extremo)\b/i,
    reply: 'Em situação de vida ou morte quase qualquer escolha vira desespero. Mas o nosso dia a dia não é uma ilha deserta: a gente tem mercado cheio e comida fácil.',
    alts: [
      'Salvar quem a gente ama numa emergência não autoriza machucar animais fora da emergência. Um caso extremo não serve de regra pro almoço de terça.',
    ],
  },
  {
    id: 'soja-desmatamento',
    pattern: /\b(soja|amaz[oô]nia|desmatamento|desmata|pasto|pastagem|monocultura|abacate|am[eê]ndoa|metano|agropecu[aá]ria)\b/i,
    reply: 'A maior parte da soja plantada nem vai pro prato das pessoas, ela vira ração pro gado, frango e porco. E o pasto continua sendo o maior motivo de desmatamento na Amazônia.',
    alts: [
      'Comparar um alimento isolado como abacate com carne não fecha a conta. Por nutriente no prato, criar animais costuma gastar bem mais terra e água.',
    ],
  },
  {
    id: 'outros-usos',
    pattern: /\b(couro|l[aã]|seda|pele|circo|rodeio|vaquejada|zool[oó]gico|aqu[aá]rio|ca[cç]a|pesca|cosm[eé]tico|maquiagem|caval[oa]|carro[cç]a)\b/i,
    reply: 'Roupa, festa ou passeio não precisam usar quem não pode consentir. Hoje existe tecido resistente sem couro, diversão sem rodeio e cosmético sem teste em bicho.',
    alts: [
      'Mesmo fora da comida, o raciocínio é igual: diversão e estética duram pouco, mas o animal perde a liberdade ou a vida por inteiro.',
    ],
  },
  {
    id: 'ja-esta-morto',
    pattern: /\b(j[aá] est[aá] morto|j[aá] morreu|n[aã]o fui eu que matei|eu n[aã]o mato|s[oó] compro|s[oó] como)\b/i,
    reply: 'Aquele pedaço já estava lá, mas pagar por ele manda repor a prateleira com o próximo animal. Comprar também faz parte do processo, mesmo sem segurar a faca.',
    alts: [
      'Se alguém pagasse para outra pessoa fazer algo ruim, a responsabilidade ainda existiria. Na comida, a demanda do caixa é o que mantém a criação rodando.',
    ],
  },
  {
    id: 'ataque-veganos',
    pattern: /\b(chato|chatos|arrogante|superior|hippie|maluco|radical|extremista|seita|mimimi|militante|insuport[aá]vel|caga regra)\b/i,
    reply: 'Tem gente irritante em qualquer grupo, e eu concordo que dar sermão só afasta. Mas o jeito de uma pessoa falar não muda o que acontece com os animais.',
    alts: [
      'Julgar uma ideia pelo membro mais chato não responde se ela faz sentido ou não. Vamos separar o tom de alguns ativistas da pergunta sobre a dor dos bichos.',
    ],
  },
  {
    id: 'ex-vegano',
    pattern: /\b(ex[- ]vegano|desisti|parei de ser|fui vegano|passei mal|me senti mal|fiquei frac[oa]|m[eé]dico mandou|viajar|outro momento da vida)\b/i,
    reply: 'Passar mal é sério e precisa investigar direito, como calorias baixas, ferro ou B12. Quando alguém se sente bem depois, muitas vezes foi porque voltou a comer mais ou melhor planejado.',
    alts: [
      'Dificuldade em viagens ou em casa com a família é real, mas isso fala de rotina difícil, não do que o animal sente. Dá pra buscar soluções práticas sem desistir de tudo.',
    ],
  },
  {
    id: 'especie-inteligencia',
    pattern: /\b(intelig[eê]ncia|inteligente|racional|superiores?|valem? mais|bichos? n[aã]o|s[oó] [eé] um animal|cachorro|c[aã]o|gato|porco)\b/i,
    reply: 'A gente protege bebês e pessoas com deficiência mesmo sem eles raciocinarem como adultos. O que pesa nessa conta não é fazer conta de cabeça, e sim conseguir sentir dor e medo.',
    alts: [
      'Um porco, por exemplo, aprende truques e reconhece o próprio nome tanto quanto um cachorro. Se a diferença não é inteligência nem dor, sobra só o hábito.',
    ],
  },
];

// Respostas variadas por família oficial do Guia Pelos Animais (A–N).
// Garantem que qualquer uma das 301 objeções do mapa receba réplica fiel e simples,
// puxando argumentos indiretos de volta para a questão principal (como no mapa.html).
const FAMILY_FALLBACKS = {
  A: [
    'A pergunta central aqui é simples: se o animal sente dor, medo e tem vontade de viver, por que ele ficaria fora do nosso cuidado?',
    'A gente protege quem não sabe falar nem fazer contas, como bebês. Por que usar uma régua diferente só porque é outra espécie?',
  ],
  B: [
    'Mesmo evitando parte da dor antes, encerrar uma vida saudável sem precisar continua sendo um dano real.',
    'O ponto não é só como o animal morre, mas se a gente precisava tirar a vida dele pra começo de conversa.',
  ],
  C: [
    'Dá pra olhar para a natureza e ver um monte de coisas que a gente mesmo evita hoje, como doenças e brigas. Ter capacidade não é obrigação.',
    'Nosso corpo consegue viver bem com vegetais, e diferente de um predador na selva, nós temos escolha real no mercado.',
  ],
  D: [
    'Costume e família são muito importantes, mas o jeito de comemorar muda o tempo todo sem perder o carinho entre as pessoas.',
    'Fazer algo há gerações mostra que é antigo, não que continue justo quando aparece uma opção melhor.',
  ],
  E: [
    'Quando uma escolha só afeta quem escolhe, tudo bem. O problema é quando existe outro ser vivo sentindo o impacto.',
    'Se vale só dizer "cada um faz o que quer", essa mesma frase serviria para justificar maus-tratos contra um cachorro?',
  ],
  F: [
    'Situações extremas de sobrevivência servem para testar exceções, não para definir o que a gente compra em uma terça-feira normal.',
    'Num conflito trágico dá pra escolher salvar quem está mais perto, mas no mercado não tem ninguém em risco de vida.',
  ],
  G: [
    'Com planejamento simples (arroz, feijão, legumes e B12 se precisar), dá pra manter saúde e força sem depender de carne.',
    'Quando alguém sente falta de energia, geralmente é falta de planejar o prato ou checar exames básicos, não algo impossível de resolver.',
  ],
  H: [
    'Quando a gente olha o impacto inteiro por prato, produzir plantas direto usa menos terra, água e ração do que criar animais.',
    'O desmatamento e o uso de lavouras têm grande peso na alimentação do gado, então reduzir animais ajuda direto o meio ambiente.',
  ],
  I: [
    'Fora da comida também vale perguntar: a gente precisa mesmo de couro, show ou produto testado em bicho quando já existem alternativas prontas?',
    'A conveniência ou o entretenimento duram pouco, mas o animal não escolheu participar e paga o preço inteiro.',
  ],
  J: [
    'A rotina às vezes atrapalha e produtos prontos são caros mesmo, mas o básico do prato brasileiro sem carne costuma caber bem no bolso.',
    'Dá pra começar pelo que é fácil na sua cidade e no seu orçamento, sem exigir perfeição no primeiro dia.',
  ],
  K: [
    'Uma compra sozinha não fecha um abatedouro, mas somada a outras define quanto vai ser produzido no mês seguinte.',
    'Sistema e consumidor se alimentam juntos: mudar o que vai pro carrinho também empurra as empresas a oferecer mais opções.',
  ],
  L: [
    'Mesmo que alguém do movimento exagere no tom, isso não muda se os animais sofrem ou não. Vale olhar para a ideia, não só para quem fala.',
    'Focar em como alguns ativistas se comportam acaba tirando o foco da pergunta principal sobre o que fazemos com os bichos.',
  ],
  M: [
    'Desistir por dificuldade ou mal-estar acontece, mas cada caso precisa olhar o motivo real em vez de concluir que não dá para ninguém.',
    'Uma fase difícil da vida pode mudar o que é fácil naquele momento, mas não muda o impacto sobre os animais.',
  ],
  N: [
    'A vida selvagem é bem mais dura do que parece nos documentários: doenças, fome e predadores atingem quase todos os filhotes.',
    'Mesmo reconhecendo que a natureza não é gentil, isso não justifica a gente criar mais sofrimento de propósito nas fazendas.',
  ],
};

// Ângulos novos para avançar o debate sempre que o usuário discordar de forma genérica
// ou insistir num ponto já respondido.
const PIVOT_REPLIES = [
  'Vamos olhar por outro ângulo: se hoje existisse uma opção com o mesmo gosto e preço, sem matar ninguém, qual seria o motivo para continuar?',
  'Quero te ouvir de verdade: qual regra simples você usa para decidir quando é aceitável ou não causar dor a um ser vivo?',
  'Pensa em um teste rápido: se a lei mudasse amanhã proibindo abatedouros, o que exatamente você acharia injusto nisso?',
  'Dá pra concordar que o animal sente medo e dor. A partir daí, o que faz essa dor importar menos que a conveniência do prato?',
  'A gente já deu uma volta nesse ponto. Em uma frase curta, qual é o argumento mais forte que sustenta a sua opinião?',
  'Se você estivesse explicando esse ponto para uma criança curiosa, que resposta daria sem usar "sempre foi assim" nem "porque pode"?',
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

const ENTRY_BY_CODE = (() => {
  const map = new Map();
  for (const entry of ALL_ENTRIES) {
    const m = String(entry.q || '').match(/^([A-N]\d+)\b/i);
    if (m) map.set(m[1].toUpperCase(), entry);
  }
  return map;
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

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchDevilThread(topic) {
  const norm = normalizeText(topic);
  return DEVIL_TOPIC_THREADS.find((t) => t.match.test(norm)) || null;
}

function detectMetaConfusion(userMessage) {
  const norm = normalizeText(userMessage);
  if (!norm) return false;
  if (/\bnazare\b/.test(norm)) return false;
  return /\b(nao entendi|nao compreendi|o que isso tem a ver|que isso tem a ver|nada a ver com|mudou de assunto|fugiu do tema|ta falando do que|esta falando do que|nao faz sentido o que|explica melhor|como assim|perdido|perdida|confuso|confusa)\b/.test(norm);
}

const KNOWN_SHORT_TOKENS = new Set([
  'sim', 'nao', 'ok', 'okk', 'vc', 'pq', 'tb', 'ta', 'eh', 'ou', 'em', 'de',
  'da', 'do', 'no', 'na', 'se', 'ja', 'eu', 'tu', 'ele', 'ela', 'nos', 'vos',
  'boi', 'cao', 'sol', 'sal', 'ovo', 'dor', 'lei', 'mal', 'bem', 'ser', 'ver',
  'ter', 'dar', 'ir', 'vir', 'paz', 'uso', 'fim', 'dia', 'vez', 'sol', 'mar',
  'ar', 'fe', 'so', 'b12', 'ong', 'onu', 'cpf', 'tcc', 'kg', 'mg', 'ml', 'ph',
]);

const KEYBOARD_SMASH_SUBSTR_RE = /(asdf|sdfg|dfgh|fghj|ghjk|hjkl|jklc|lkjh|kjhg|jhgf|hgfd|gfds|fdsa|qwer|wert|erty|rtyu|tyui|yuio|uiop|zxcv|xcvb|cvbn|vbnm|dhas|hasu|suah|huas|ashu|udha|hsau|ahsu|hsua|ushd|sdha|dhsu|uash|kask|sjak|jsak|skaj|dask|ksda|blabla)/;
const RARE_PT_BIGRAMS_RE = /(hd|dh|hs|fj|jf|kj|jk|gk|fg|gf|hj|jh|dk|kd|fk|kf|sj|js|zk|kz|xv|vx|cf|fc|hx|xh|qh|hq|wx|xw|qz|zq|kz)/g;

function isGibberishToken(tok) {
  if (!tok) return true;
  if (KNOWN_SHORT_TOKENS.has(tok)) return false;
  if (/^\d+$/.test(tok)) return true;
  // Mesmo caractere repetido 4+ vezes (ex: "aaaa", "hhhhh", "kkkk")
  if (/(.)\1{3,}/.test(tok)) return true;
  // Risada / smash repetitivo puro (ex: "ksksks", "hahaha", "rsrsrs", "asdasd")
  if (/^([a-z]{2,3})\1{1,}$/.test(tok) && tok.length >= 6) return true;
  if (/^(k|s|h|r|j|a|u|e){4,}$/.test(tok) && !/(casa|assa|ssas)/.test(tok)) return true;
  // Sequências de teclado ou embaraço aleatório tipo "hdasudhasu"
  if (tok.length >= 5 && KEYBOARD_SMASH_SUBSTR_RE.test(tok)) return true;
  // Sem vogais em palavra de 4+ letras (ex: "sdfg", "xkcd", "ptbr")
  if (tok.length >= 4 && !/[aeiou]/.test(tok)) return true;
  // Consoantes demais seguidas sem vogal (4+ seguidas que não são grupo comum)
  if (tok.length >= 5 && /[bcdfghjklmnpqrstvwxyz]{4,}/.test(tok.replace(/(nstr|rstr|nscr|rscr|xtr|str|spr|ntr|ndr|mbr|mpr|ngr|nch|lch|rch|sch)/g, 'a'))) {
    return true;
  }
  // Muitos bigramas improváveis em português na mesma palavra
  if (tok.length >= 6) {
    const rareMatches = tok.match(RARE_PT_BIGRAMS_RE) || [];
    if (rareMatches.length >= 2) return true;
    const vowels = (tok.match(/[aeiou]/g) || []).length;
    if (vowels / tok.length < 0.22) return true;
  }
  return false;
}

export function detectGibberish(userMessage) {
  const raw = String(userMessage ?? '').trim();
  if (!raw) return true;
  const norm = normalizeText(raw);
  // Só pontuação / símbolos / emojis
  if (!norm) return true;
  // Qualquer repetição absurda no meio da mensagem ("aaaaaa", "dddddd")
  if (/(.)\1{4,}/.test(norm.replace(/\s+/g, ''))) return true;
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length === 0) return true;
  // Mensagem de 1 caractere que não seja número útil
  if (tokens.length === 1 && tokens[0].length <= 1) return true;

  let gibberishCount = 0;
  let validCount = 0;
  for (const tok of tokens) {
    if (isGibberishToken(tok)) {
      gibberishCount += 1;
    } else if (tok.length >= 2 || tok === 'e' || tok === 'a' || tok === 'o') {
      validCount += 1;
    }
  }

  // Se não sobrou nenhuma palavra válida em português, é sem sentido.
  if (validCount === 0 && gibberishCount > 0) return true;
  // Se a grande maioria dos tokens for teclado batido.
  if (tokens.length >= 2 && gibberishCount / tokens.length >= 0.65) return true;
  return false;
}

const UNINTELLIGIBLE_REPLIES = [
  'Não compreendi o seu argumento. Pode explicar com outras palavras o que você quis dizer?',
  'Não entendi essa mensagem. Escreve ou fala de novo o seu ponto para a gente continuar o debate.',
  'Ficou confuso aqui, não consegui compreender o argumento. Qual é a sua ideia sobre o tema?',
  'Acho que houve algum erro de digitação ou de áudio, não compreendi. Tenta mandar de novo de forma simples.',
];

function scoreNormalized(haystack, directKws, expandedKws, isQuestionField = false) {
  let score = 0;
  const boost = isQuestionField ? 1.5 : 1;
  for (const kw of directKws) {
    const safe = escapeRegex(kw);
    if (kw.length >= 4 && new RegExp(`(?:^|\\s)${safe}`).test(haystack)) {
      score += 4 * boost;
    } else if (kw.length >= 6 && new RegExp(`(?:^|\\s)${escapeRegex(kw.slice(0, 5))}`).test(haystack)) {
      score += 1.5 * boost;
    } else if (kw.length === 3 && new RegExp(`\\b${safe}\\b`).test(haystack)) {
      score += 3 * boost;
    }
  }
  for (const kw of expandedKws) {
    if (directKws.includes(kw)) continue;
    const safe = escapeRegex(kw);
    if (kw.length >= 4 && new RegExp(`(?:^|\\s)${safe}`).test(haystack)) {
      score += 1.2 * boost;
    }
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
  if (/selvagens|peixes|mentes digitais/.test(topicNorm) && /\bsim\b/.test(userNorm)) {
    return true;
  }
  if (/carne cultivada/.test(topicNorm) && /\bsim\b/.test(userNorm)) {
    return true;
  }
  if (/estado deve regular|mercado livre/.test(topicNorm)) {
    return /\bregular\b/.test(userNorm);
  }
  if (/esquerda ou de todo mundo/.test(topicNorm)) {
    return /de todo mundo/.test(userNorm);
  }
  if (/reduzir a carne/.test(topicNorm)) {
    return /parar tudo/.test(userNorm);
  }
  if (/fe e tradicao religiosa/.test(topicNorm)) {
    return /nao justificam/.test(userNorm);
  }
  if (/contesto/.test(userNorm) && !/nao/.test(topicNorm.slice(0, 20))) {
    return true;
  }
  if (/defendo/.test(gemNorm) && /contesto/.test(userNorm)) {
    return true;
  }
  return /\b(vegano|antiespecista|a favor dos animais)\b/.test(userNorm);
}

function detectFallacy(userMessage, { isUserDefendingVegan: defendingVegan = false } = {}) {
  const raw = String(userMessage || '').trim();
  if (!raw) return null;
  const clauses = raw
    .split(/[.!?;]+|,\s+(?=(?:mas|porem|porém|entretanto|contudo|so|só|e)\b)/i)
    .map((c) => c.trim())
    .filter((c) => c.length >= 6);
  const targets = clauses.length > 0 ? clauses : [raw];

  for (const clause of targets) {
    const normClause = normalizeText(clause);
    if (!normClause || FALLACY_NEGATION_RE.test(normClause)) continue;
    // Ignora perguntas puramente hipotéticas ou críticas que apenas repetem a fala da IA.
    if (/\?\s*$/.test(clause) && /^(?:se |por que |mas como |o que |como assim |voce |vc )/.test(normClause)) {
      continue;
    }

    for (const det of FALLACY_DETECTORS) {
      if (defendingVegan && det.skipWhenDefendingVegan) continue;
      if (det.pattern.test(clause)) {
        return {
          id: det.id,
          label: det.label,
          explanation: det.explanation,
          counter: det.counter,
          matchedClause: clampString(clause, 100),
        };
      }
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

function detectMatchingConceptRebuttals(userMessage) {
  const raw = String(userMessage || '');
  const matches = [];
  for (const item of CONCEPT_REBUTTALS) {
    const m = raw.match(item.pattern);
    if (m) {
      matches.push({ item, matchLen: (m[0] || '').length });
    }
  }
  return matches
    .sort((a, b) => b.matchLen - a.matchLen)
    .map((x) => x.item);
}

function detectConceptRebuttal(userMessage) {
  return detectMatchingConceptRebuttals(userMessage)[0] || null;
}

function humanizeTechnicalText(text) {
  return String(text || '')
    .replace(/\bsenci[eê]ncia\b/gi, 'capacidade de sentir dor e medo')
    .replace(/\bseres? sencientes?\b/gi, 'animais que sentem dor')
    .replace(/\bsencientes?\b/gi, 'que sentem dor')
    .replace(/\bespecismo\b/gi, 'diferença por espécie')
    .replace(/\bantiespecista\b/gi, 'contra tratar diferente só pela espécie')
    .replace(/\bantiespecismo\b/gi, 'ideia de não discriminar pela espécie')
    .replace(/\bantropomorfism\w*\b/gi, 'achar que o bicho pensa igual a gente')
    .replace(/\butilitarism\w*\b/gi, 'olhar pro que reduz mais sofrimento')
    .replace(/\bbem[- ]estarism\w*\b/gi, 'focar só em diminuir o aperto')
    .replace(/\bdeontol[oó]gic\w*\b/gi, 'de regra de respeito')
    .replace(/\bpremissas?\b/gi, 'ideia')
    .replace(/\bdicotomi\w*\b/gi, 'ideia de tudo ou nada')
    .replace(/\bapelo [aà] natureza\b/gi, 'achar que natural é sempre certo')
    .replace(/\bapelo [aà] tradi[cç][aã]o\b/gi, 'achar que só porque é antigo é certo')
    .replace(/\bapelo [aà] autoridade\b/gi, 'usar só a opinião de alguém')
    .replace(/\bapelo [aà] lei\b/gi, 'confundir lei com o que é justo')
    .replace(/\bapelo [aà] futilidade\b/gi, 'achar que um só não muda nada')
    .replace(/\bfal[aá]cia\b/gi, 'falha de lógica')
    .replace(/\bDeclara[cç][aã]o de Cambridge\b/gi, 'ciência moderna')
    .replace(/\bDeclara[cç][aã]o de Nova York\b/gi, 'estudos atuais')
    .replace(/\bontol[oó]gic\w*\b/gi, 'básico')
    .replace(/\bepist[eê]mic\w*\b/gi, 'sobre o que sabemos')
    .replace(/\s+/g, ' ')
    .trim();
}

const PROPER_NOUN_PREFIX_RE = /^(?:Brasil|Deus|Jesus|Hitler|Amaz[oô]nia|OMS|IA|IAs|B12|Alzheimer|Cambridge|Nova York)\b/;

function lowercaseFirstSafe(text) {
  const s = String(text || '').trim();
  if (!s) return '';
  if (PROPER_NOUN_PREFIX_RE.test(s)) return s;
  if (/^[A-ZÀ-Ý](?![A-ZÀ-Ý])/.test(s)) {
    return s.charAt(0).toLowerCase() + s.slice(1);
  }
  return s;
}

function findMatchingIntentNode(userMessage) {
  const norm = normalizeText(userMessage);
  if (!norm) return null;
  for (const node of CONVERSATION_INTENT_NODES) {
    if (node.id === 'INT_CONCEDE' && /\b(nao concordo|nao faz sentido|nao acho|nao tem razao|nao me convenceu|discordo|nada a ver)\b/.test(norm)) {
      continue;
    }
    if (node.match.test(norm)) {
      return node;
    }
  }
  return null;
}

function findMatchingDialogueNodes(userMessage) {
  const norm = normalizeText(userMessage);
  if (!norm) return [];
  const hits = [];
  for (const node of DIALOGUE_NODES) {
    const m = norm.match(node.match);
    if (m) {
      const specificityBonus =
        node.id.startsWith('MBX_') ||
        node.id.startsWith('ADV_') ||
        node.id.startsWith('HIS_') ||
        node.id.startsWith('HUM_')
          ? 8
          : 0;
      hits.push({ node, score: (m[0] || '').length + specificityBonus });
    }
  }
  return hits
    .sort((a, b) => b.score - a.score)
    .map((x) => x.node);
}

function findLastDialogueNode(transcript) {
  const aiTexts = transcript
    .filter((t) => t.speaker === 'GEMINI' && t.text)
    .slice()
    .reverse();
  const allNodes = [...DIALOGUE_NODES, ...CONVERSATION_INTENT_NODES];
  for (const row of aiTexts) {
    const norm = normalizeText(row.text);
    for (const node of allNodes) {
      const pool = [...(node.vegan || []), ...(node.critic || [])];
      if (pool.some((txt) => norm.includes(normalizeText(txt).slice(0, 44)))) {
        return node;
      }
    }
  }
  return null;
}

function getDialogueNodeById(id) {
  return (
    DIALOGUE_NODES.find((n) => n.id === id) ||
    CONVERSATION_INTENT_NODES.find((n) => n.id === id) ||
    null
  );
}

function isNaturalPlainAnswer(rawText) {
  const clean = stripEntryCode(rawText);
  if (clean.length < 36) return false;
  if (JARGON_FRAGMENT_RE.test(clean)) return false;
  if ((clean.match(/;/g) || []).length >= 1) return false;
  if ((clean.match(/:/g) || []).length >= 1) return false;
  return true;
}

function wasTextAlreadySaid(candidate, priorAiTextsNorm) {
  const norm = normalizeText(candidate);
  if (!norm) return false;
  const snippet = norm.slice(0, 48);
  return priorAiTextsNorm.some((prev) => prev.includes(snippet));
}

function pickUnusedVariant(candidates, priorAiTextsNorm, seed = 0) {
  const list = candidates.filter(Boolean);
  for (let i = 0; i < list.length; i++) {
    const idx = (Math.abs(seed) + i) % list.length;
    if (!wasTextAlreadySaid(list[idx], priorAiTextsNorm)) {
      return list[idx];
    }
  }
  return null;
}

function buildFollowUpQuestion({
  isDevilAdvocate,
  remainingSec,
  seed,
  priorAiTextsNorm = [],
  activeFamily = null,
  isAdvancedUser = false,
}) {
  if (remainingSec <= 25) {
    const closing = isDevilAdvocate
      ? 'Nosso tempo tá acabando: qual é o seu melhor argumento final pra me convencer?'
      : 'Estamos no fim: qual é a sua melhor frase de fechamento?';
    return wasTextAlreadySaid(closing, priorAiTextsNorm)
      ? 'Últimos segundos: qual é sua frase final?'
      : closing;
  }

  const advPool = isAdvancedUser
    ? ADVANCED_SOCRATIC_PROBES[isDevilAdvocate ? 'devil' : 'vegan']
    : [];
  const familyPool =
    activeFamily && FAMILY_FOLLOW_UPS[activeFamily]
      ? FAMILY_FOLLOW_UPS[activeFamily][isDevilAdvocate ? 'devil' : 'vegan']
      : null;
  const socraticPool = isDevilAdvocate ? SOCRATIC_TESTS.devil : SOCRATIC_TESTS.vegan;
  const prompts = [...advPool, ...(familyPool || []), ...socraticPool];

  const unused = pickUnusedVariant(prompts, priorAiTextsNorm, seed);
  return unused || prompts[Math.abs(seed) % prompts.length];
}

function firstCompleteSentence(text, maxLen = 175) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const first = sentences.find((s) => !/\?$/.test(s)) || sentences[0] || clean;
  if (first.length <= maxLen) return first;
  const cut = first.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 60 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

function extractLastAiQuestion(transcript) {
  const aiRows = transcript.filter((t) => t.speaker === 'GEMINI' && t.text).slice().reverse();
  for (const row of aiRows) {
    const parts = String(row.text).split(/(?<=[.!?])\s+/).map((s) => s.trim());
    const q = [...parts].reverse().find((s) => s.endsWith('?'));
    if (q) return q;
  }
  return null;
}

function formatCompactContext({
  matchedArgs,
  matchedFallacies,
  matchedBiases,
  matchedEpi,
  matchedPolitical,
  avoidList,
  glossarioHit = null,
  matchedPoliticaNodes = [],
  matchedHumanosNodes = [],
  matchedHistoriaNodes = [],
  isAdvancedUser = false,
  varHit = null,
  memorySummary = '',
  crossRoundSummary = '',
}) {
  const parts = [];
  if (crossRoundSummary) {
    parts.push(`Memória entre rodadas:\n${crossRoundSummary}`);
  }
  if (memorySummary) {
    parts.push(`Memória completa da rodada:\n${memorySummary}`);
  }
  if (varHit) {
    parts.push(`Variação reconhecida do Guia (${varHit.code}): "${varHit.phrase}"`);
  }
  if (isAdvancedUser) {
    parts.push(
      'Nível avançado detectado: o debatedor está usando distinções conceituais sofisticadas. Responda com rigor lógico, honestidade intelectual (reconheça pontos fortes reais quando houver), sem simplificar demais nem soar arrogante, e faça uma única pergunta socrática profunda no final.',
    );
  }
  if (matchedHistoriaNodes.length > 0) {
    parts.push(
      'Contexto histórico verificado (use apenas quando ajudar a responder sobre origens, modinha, definições como Watson vs. Cross ou história no Brasil):\n' +
        matchedHistoriaNodes
          .slice(0, 2)
          .map((n) => `- ${n.id}: ${n.vegan[0].slice(0, 240)}`)
          .join('\n'),
    );
  }
  if (matchedHumanosNodes.length > 0) {
    parts.push(
      'Contexto humano e epistemológico de apoio (NÃO transforme a conversa em debate de política humana geral; use o paralelo apenas para responder com rigor sobre igualdade, beleza/aparência, hierarquia, ciência, opinião ou acesso, mantendo o foco no tema animal):\n' +
        matchedHumanosNodes
          .slice(0, 2)
          .map((n) => `- ${n.id}: ${n.vegan[0].slice(0, 220)}`)
          .join('\n'),
    );
  }
  if (glossarioHit) {
    parts.push(`Verbete do glossário oficial (${glossarioHit.term}): ${glossarioHit.def}`);
  }
  if (matchedPoliticaNodes.length > 0) {
    parts.push(
      'Objeções políticas/éticas (objecoes-politicas.html):\n' +
        matchedPoliticaNodes
          .slice(0, 2)
          .map((n) => `- ${n.id}: ${n.vegan[0].slice(0, 220)}`)
          .join('\n'),
    );
  }
  if (matchedArgs.length > 0) {
    parts.push(
      'Argumentos da base (use como fundamento, sem copiar roboticamente):\n' +
        matchedArgs
          .slice(0, 7)
          .map((x) => `- Objeção: ${stripEntryCode(x.q).slice(0, 150)} | Resposta: ${stripEntryCode(x.a).slice(0, 280)}`)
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
    parts.push('Ética/Política:\n' + matchedPolitical.slice(0, 2).map((p) => `- ${p.slice(0, 180)}`).join('\n'));
  }
  if (avoidList && avoidList.length > 0) {
    parts.push('Evite (argumentos fracos): ' + avoidList.slice(0, 4).map((a) => a.slice(0, 70)).join(' | '));
  }
  parts.push(getSiteKnowledgeSummary());
  return parts.join('\n\n');
}

export function buildOpeningReply({ topic, userStance, geminiStance, openingPrefix = '' }) {
  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const kws = extractKeywords(`${topic} ${userStance} ${geminiStance}`);
  const ranked = ALL_ENTRIES.map((e) => ({
    ...e,
    score: scoreNormalized(e.normQ, kws.direct, kws.expanded, true) + scoreNormalized(e.normAll, kws.direct, kws.expanded),
  }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score);

  const top = ranked[0] || ALL_ENTRIES[0];
  const devilThread = devil ? matchDevilThread(topic) : null;
  const veganThread = !devil ? matchDevilThread(topic) : null;
  let reply;
  if (devil) {
    if (devilThread) {
      reply = devilThread.opener;
    } else if (top && top.score > 4) {
      const cleanQ = stripEntryCode(top.q).replace(/\?+$/, '');
      reply = `Eu discordo do seu lado nisso: pra mim, ${lowercaseFirstSafe(cleanQ)}. Por que você acha que isso não pesa?`;
    } else {
      reply = DEVIL_ADVOCATE_OPENERS[topic.length % DEVIL_ADVOCATE_OPENERS.length];
    }
  } else if (veganThread && VEGAN_TOPIC_OPENERS[veganThread.id]) {
    reply = VEGAN_TOPIC_OPENERS[veganThread.id];
  } else {
    const topicConcept = detectConceptRebuttal(topic);
    if (topicConcept) {
      const isGenericStance = /^(defendo|contesto|sim|nao|não)$/i.test(String(userStance || '').trim());
      reply = isGenericStance
        ? `${topicConcept.reply} Como você defende o seu lado diante disso?`
        : `${topicConcept.reply} Como você defende "${userStance}" diante disso?`;
    } else if (top.score > 2 && isNaturalPlainAnswer(top.a)) {
      const rawCore = humanizeTechnicalText(trimToConciseReply(top.a, 200));
      const core = /[.?!…]$/.test(rawCore) ? rawCore : `${rawCore}.`;
      const isGenericStance = /^(defendo|contesto|sim|nao|não)$/i.test(String(userStance || '').trim());
      reply = isGenericStance
        ? `${core} Como você sustenta sua posição diante disso?`
        : `${core} Como você defende "${userStance}" diante disso?`;
    } else {
      reply = NATURAL_OPENERS_VEGAN[topic.length % NATURAL_OPENERS_VEGAN.length] || VEGAN_OPENERS_BY_CONCEPT[0];
    }
  }

  const finalOpening = openingPrefix ? `${openingPrefix} ${reply}` : reply;

  return {
    reply: ensureSingleEndingQuestion(sanitizeNoEmDash(finalOpening)),
    usedKeys: top ? [top.key] : [],
    matchedRef: devilThread
      ? `Guia · Bloco ${devilThread.family}`
      : top
        ? `Guia · Bloco ${top.family}`
        : 'Ética animal',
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
  remainingSec = 105,
  crossRoundSummary = '',
}) {
  const priorTranscript = stripTrailingCurrentUser(transcript, userMessage);
  const usedSet = new Set(Array.isArray(usedKeys) ? usedKeys : []);
  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const memory = buildConversationMemory(priorTranscript, {
    currentUserMessage: userMessage,
    topic,
    familyLabels: FAMILY_LABELS,
    matchFamiliesFn: (txt) => findMatchingDialogueNodes(txt).map((n) => n.family).filter(Boolean),
  });
  const sensitiveHit = detectSensitiveTopic(userMessage);
  if (sensitiveHit) {
    return {
      matchedArgs: [],
      bestEntry: null,
      matchedFallacies: [],
      matchedBiases: [],
      matchedEpi: [],
      detectedFallacy: null,
      sensitiveSupport: {
        kind: sensitiveHit.kind,
        label: sensitiveHit.label,
        reply: sanitizeNoEmDash(sensitiveHit.reply),
      },
      compactContext: `${sensitiveHit.note}\nResponda apenas com acolhimento humano, sem debater nem julgar, recomendando ajuda profissional e os canais gratuitos no Brasil.`,
      memorySummary: memory.promptSummary,
      fallbackReply: sanitizeNoEmDash(sensitiveHit.reply),
      usedKeys: Array.from(usedSet),
      isDevilAdvocate: devil,
    };
  }
  const earlyLaugh = isBrazilianLaugh(userMessage);
  const earlyGuard = earlyLaugh ? null : detectRhetoricalGuard(userMessage, { isDevilAdvocate: devil });
  const earlyIntent = earlyLaugh || earlyGuard ? null : findMatchingIntentNode(userMessage);
  const isGibberish = !earlyLaugh && !earlyGuard && !earlyIntent && detectGibberish(userMessage);
  if (isGibberish) {
    const priorAiTextsNorm = priorTranscript
      .filter((t) => t.speaker === 'GEMINI')
      .map((t) => normalizeText(t.text))
      .filter(Boolean);
    const seed = priorTranscript.length + String(userMessage || '').length;
    const reply =
      pickUnusedVariant(UNINTELLIGIBLE_REPLIES, priorAiTextsNorm, seed) ||
      UNINTELLIGIBLE_REPLIES[0];
    return {
      matchedArgs: [],
      bestEntry: null,
      matchedFallacies: [],
      matchedBiases: [],
      matchedEpi: [],
      detectedFallacy: null,
      compactContext: 'O usuário enviou uma mensagem sem sentido aparente (ex.: letras aleatórias ou falha de transcrição). Diga educadamente que não compreendeu o argumento e peça para reformular.',
      memorySummary: memory.promptSummary,
      fallbackReply: sanitizeNoEmDash(reply),
      usedKeys: Array.from(usedSet),
      isDevilAdvocate: devil,
    };
  }

  const followUpAnchor = detectFollowUpAnchor(userMessage, priorTranscript);
  const isMemoryRecall = detectMemoryRecallRequest(userMessage);
  const effectiveQuery = followUpAnchor ? `${userMessage} ${followUpAnchor.anchorText}` : userMessage;
  const msgKws = extractKeywords(effectiveQuery);
  const topicKws = extractKeywords(`${topic} ${userStance} ${geminiStance}`);
  const detectedFallacy = detectFallacy(userMessage, { isUserDefendingVegan: devil });
  const conceptMatches = detectMatchingConceptRebuttals(userMessage);
  const conceptHit = conceptMatches[0] || null;

  const isMetaConfusion = detectMetaConfusion(userMessage);
  const devilThread = devil ? matchDevilThread(topic) : null;
  const topicBestEntry = ALL_ENTRIES.map((e) => ({
    key: e.key,
    family: e.family,
    score:
      scoreNormalized(e.normQ, topicKws.direct, topicKws.expanded, true) +
      scoreNormalized(e.normAll, topicKws.direct, topicKws.expanded, false) * 0.5,
  }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score)[0] || null;
  const activeFamily = devilThread?.family || topicBestEntry?.family || null;

  const varHits = matchVariacoes(userMessage, 2);
  const varHit = varHits[0] || null;
  const varEntryCode = varHit && !varHit.isHumanos ? varHit.code.toUpperCase() : null;
  const varEntry = varEntryCode ? ENTRY_BY_CODE.get(varEntryCode) || null : null;

  const scoredEntries = ALL_ENTRIES.map((e) => {
    const msgScore =
      scoreNormalized(e.normQ, msgKws.direct, msgKws.expanded, true) +
      scoreNormalized(e.normAll, msgKws.direct, msgKws.expanded, false);
    const topicScore =
      scoreNormalized(e.normQ, topicKws.direct, topicKws.expanded, true) * 0.25 +
      scoreNormalized(e.normAll, topicKws.direct, topicKws.expanded, false) * 0.15;
    const varBonus = varEntry && e.key === varEntry.key ? 14 : 0;
    // Em modo crítico, mantém o debate preso à mesma família do tema escolhido.
    const familyBonus = devil && activeFamily && e.family === activeFamily ? 6 : 0;
    const weightedTopic = devil ? topicScore * 1.4 : msgScore > 0 ? topicScore * 0.25 : topicScore;
    const reusePenalty = usedSet.has(e.key) ? -8 : 0;
    return {
      key: e.key,
      family: e.family,
      q: e.q,
      a: e.a,
      msgScore: msgScore + (varBonus > 0 ? 4 : 0),
      score: msgScore + weightedTopic + familyBonus + varBonus + reusePenalty,
    };
  })
    .filter((e) => e.score > 0.5)
    .sort((a, b) => b.score - a.score);

  const matchedArgs = scoredEntries.slice(0, 8);
  const bestEntry =
    (devil && activeFamily ? matchedArgs.find((e) => e.family === activeFamily) : null) ||
    matchedArgs[0] ||
    null;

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

  const nextUsedKeys = bestEntry ? [...usedSet, bestEntry.key].slice(-100) : Array.from(usedSet);
  const priorAiTextsNorm = priorTranscript
    .filter((t) => t.speaker === 'GEMINI')
    .map((t) => normalizeText(t.text))
    .filter(Boolean);

  const turnCount = priorTranscript.filter((t) => t.speaker === 'YOU').length;
  const followUpSeed =
    turnCount +
    usedSet.size +
    String(userMessage || '').length +
    (conceptHit ? conceptHit.id.length : 0);

  // Monta réplica simples, natural, coerente com o tema e antirrepetição.
  const plainEntry =
    matchedArgs.find(
      (e) => e.msgScore >= 2 && isNaturalPlainAnswer(e.a) && !wasTextAlreadySaid(e.a, priorAiTextsNorm),
    ) || null;
  const fallbackPool = PIVOT_REPLIES;

  const matchedIntent = findMatchingIntentNode(userMessage);
  const rawDialogueNodes = findMatchingDialogueNodes(userMessage);
  const matchedDialogueNodes = [...rawDialogueNodes];
  for (let i = varHits.length - 1; i >= 0; i--) {
    const vh = varHits[i];
    const vNode = getDialogueNodeById(vh.code);
    if (vNode) {
      const idx = matchedDialogueNodes.findIndex((n) => n.id === vNode.id);
      if (idx >= 0) matchedDialogueNodes.splice(idx, 1);
      matchedDialogueNodes.unshift(vNode);
    }
  }
  const matchedPoliticaNodes = matchedDialogueNodes.filter((n) => n.id.startsWith('POL_'));
  const matchedHumanosNodes = matchedDialogueNodes.filter((n) => n.id.startsWith('HUM_'));
  const matchedHistoriaNodes = matchedDialogueNodes.filter((n) => n.id.startsWith('HIS_'));
  const hasAdvancedNode = matchedDialogueNodes.some((n) => n.id.startsWith('ADV_'));
  const isAdvancedUser =
    hasAdvancedNode ||
    ADVANCED_REASONING_RE.test(userMessage) ||
    priorTranscript.some((t) => t.speaker === 'YOU' && ADVANCED_REASONING_RE.test(t.text || ''));
  const guardHit = detectRhetoricalGuard(userMessage, { isDevilAdvocate: devil });
  const glossarioHit = lookupGlossarioTerm(userMessage);
  const weakVeganHit = devil ? detectWeakVeganArgument(userMessage) : null;
  const stanceShiftHit = !guardHit && !isMetaConfusion ? detectStanceShift(priorTranscript, userMessage, { isDevilAdvocate: devil }) : null;
  const callbackHit = detectConversationCallback(priorTranscript, userMessage, { isDevilAdvocate: devil });
  const agreementHit =
    !guardHit && !glossarioHit && !isMetaConfusion && !isMemoryRecall && !stanceShiftHit
      ? detectAgreementOrEcho(priorTranscript, userMessage, { isDevilAdvocate: devil })
      : null;
  const userTone = detectUserTone(userMessage);
  const lastNode = findLastDialogueNode(priorTranscript);

  const followUpFamily =
    matchedDialogueNodes[0]?.family ||
    activeFamily ||
    lastNode?.family ||
    null;
  const followUp = buildFollowUpQuestion({
    isDevilAdvocate: devil,
    remainingSec,
    seed: followUpSeed,
    priorAiTextsNorm,
    activeFamily: followUpFamily,
    isAdvancedUser,
  });

  let fallbackReply;
  if (guardHit) {
    fallbackReply =
      pickUnusedVariant(guardHit.replies, priorAiTextsNorm, followUpSeed) ||
      guardHit.replies[0];
  } else if (earlyLaugh) {
    const laughNode = CONVERSATION_INTENT_NODES.find((n) => n.id === 'INT_SHORT_LAUGH');
    const laughPool = (devil ? laughNode?.critic : laughNode?.vegan) || [
      'Haha, bom humor deixa qualquer debate mais leve! Saindo um pouquinho da risada: qual é o ponto mais sério que você vê sobre esse tema?',
    ];
    fallbackReply = pickUnusedVariant(laughPool, priorAiTextsNorm, followUpSeed) || laughPool[0];
  } else if (isMemoryRecall) {
    fallbackReply = buildMemoryRecallReply(memory, { topic, isDevilAdvocate: devil });
  } else if (stanceShiftHit && !wasTextAlreadySaid(stanceShiftHit.reply, priorAiTextsNorm) && remainingSec > 18) {
    fallbackReply = stanceShiftHit.reply;
  } else if (glossarioHit) {
    fallbackReply = buildGlossarioSocraticReply(glossarioHit, { isDevilAdvocate: devil });
  } else if (
    agreementHit &&
    (agreementHit.kind === 'echo_ai' || agreementHit.kind === 'pure_agreement' || agreementHit.kind === 'repeat_user') &&
    remainingSec > 18 &&
    (!matchedIntent ||
      !['INT_GREET', 'INT_ABOUT_AI', 'INT_WRAP_UP', 'INT_WHO_WON', 'INT_REPEAT_QUESTION', 'INT_SWITCH_TOPIC', 'INT_HOW_TO_START', 'INT_SOURCES'].includes(matchedIntent.id))
  ) {
    fallbackReply =
      pickUnusedVariant(agreementHit.replies, priorAiTextsNorm, followUpSeed) ||
      agreementHit.replies[0];
  } else if (
    callbackHit &&
    remainingSec > 20 &&
    !wasTextAlreadySaid(callbackHit.reply, priorAiTextsNorm) &&
    !isMetaConfusion
  ) {
    fallbackReply = callbackHit.reply;
  } else if (
    remainingSec <= 18 &&
    !isMetaConfusion &&
    (!matchedIntent || !['INT_WRAP_UP', 'INT_BYE', 'INT_WAIT_PAUSE', 'INT_THANKS'].includes(matchedIntent.id))
  ) {
    fallbackReply = buildClosingSummary({
      transcript: [...priorTranscript, { speaker: 'YOU', text: userMessage, timestampSec: 105 - remainingSec }],
      isDevilAdvocate: devil,
      topic,
      memory,
    });
  } else if (isMetaConfusion) {
    if (devil) {
      const anchorLine = devilThread
        ? devilThread.turns[0]
        : `Sobre "${topic}", eu ainda acho difícil abrir mão desse costume na prática.`;
      if (remainingSec <= 25) {
        const shortAnchor = anchorLine.split('?')[0];
        const summary = devilThread
          ? `Deixa eu resumir simples sobre "${topic}": eu ainda duvido que dê pra resolver isso na prática sem causar outros problemas.`
          : shortAnchor.endsWith('.') ? shortAnchor : `${shortAnchor}.`;
        fallbackReply = `${summary} ${followUp}`;
      } else {
        fallbackReply = `Deixa eu explicar de um jeito mais simples. ${anchorLine}`;
      }
    } else {
      const anchorNode = lastNode || (activeFamily ? DIALOGUE_NODES.find((n) => n.family === activeFamily) : null);
      const anchor = anchorNode?.vegan?.[0] || (activeFamily && FAMILY_FALLBACKS[activeFamily]?.[0]) || 'Meu ponto é bem simples: se um animal sente dor e hoje dá pra comer bem sem causar isso, vale pensar em mudar.';
      fallbackReply = `Desculpa se ficou confuso! Falando de um jeito mais simples: ${lowercaseFirstSafe(anchor)}`;
    }
  } else if (
    matchedIntent &&
    (matchedIntent.id === 'INT_GREET' ||
      (matchedIntent.id === 'INT_ABOUT_AI' && !matchedDialogueNodes.some((n) => n.id === 'MBX_PERGUNTA_DIRETA_AI')) ||
      matchedIntent.id === 'INT_FEEL_JUDGED' ||
      matchedIntent.id === 'INT_WRAP_UP' ||
      matchedIntent.id === 'INT_SHORT_SHRUG' ||
      (matchedIntent.id === 'INT_PROVOKE_JOKE' && !matchedDialogueNodes.some((n) => n.id.startsWith('MBX_'))) ||
      matchedIntent.id === 'INT_WHO_WON' ||
      matchedIntent.id === 'INT_REPEAT_QUESTION' ||
      matchedIntent.id === 'INT_SWITCH_TOPIC' ||
      matchedIntent.id === 'INT_CHALLENGE_BOT' ||
      (matchedDialogueNodes.length === 0 && matchedIntent.id.startsWith('INT_')))
  ) {
    if (matchedIntent.id === 'INT_REPEAT_QUESTION') {
      const lastQ = extractLastAiQuestion(transcript);
      fallbackReply = lastQ
        ? `Claro! A última pergunta que eu fiz foi: ${lastQ}`
        : (devil ? matchedIntent.critic[0] : matchedIntent.vegan[0]);
    } else if (matchedIntent.id === 'INT_WHO_WON') {
      const mom = computeLocalMomentum({
        topic,
        userStance,
        geminiStance,
        transcript,
        detectedFallacy,
        matchedCount: matchedArgs.length,
      });
      const lean =
        mom.leader === 'USER'
          ? 'até aqui você está segurando super bem os seus pontos!'
          : mom.leader === 'GEMINI'
            ? 'até aqui eu estou com uma pequena vantagem, mas dá tempo de virar fácil!'
            : 'até aqui está bem equilibrado entre nós dois!';
      fallbackReply = `O placar oficial sai no final quando o tempo acabar, mas ${lean} ${followUp}`;
    } else {
      const intentPool = devil ? matchedIntent.critic : matchedIntent.vegan;
      const pickedIntent = pickUnusedVariant(intentPool, priorAiTextsNorm, followUpSeed) || intentPool[0];
      if (remainingSec <= 25 && /\?\s*$/.test(pickedIntent) && matchedIntent.id !== 'INT_WRAP_UP') {
        const statementOnly = pickedIntent.replace(/[^.?!]*\?\s*$/, '').trim();
        fallbackReply = statementOnly ? `${statementOnly} ${followUp}` : pickedIntent;
      } else {
        fallbackReply = pickedIntent;
      }
    }
  } else if (devil) {
    const userNorm = normalizeText(userMessage);
    const devilCandidates = [];
    // 0º: se o usuário usou um argumento frágil de argumentos-ruins.html, contesta de forma socrática!
    if (weakVeganHit) {
      devilCandidates.push(weakVeganHit.reply);
    }
    // 1º: reage DIRETAMENTE ao ponto específico levantado dentro do tema ativo.
    if (devilThread && Array.isArray(devilThread.reactions)) {
      for (const reaction of devilThread.reactions) {
        if (reaction.match.test(userNorm)) {
          devilCandidates.push(reaction.reply);
        }
      }
    }
    // 2º: nós avançados, políticos, paralelos humanos, históricos ou de diálogo da mesma família do tema atual.
    for (const node of matchedDialogueNodes) {
      if (
        node.id.startsWith('ADV_') ||
        node.id.startsWith('POL_') ||
        node.id.startsWith('HUM_') ||
        node.id.startsWith('HIS_') ||
        !activeFamily ||
        node.family === activeFamily
      ) {
        devilCandidates.push(...(node.critic || []));
      }
    }
    // 3º: sequência natural do tema ou pontes conectadas ao nó anterior.
    if (devilThread) {
      devilCandidates.push(...devilThread.turns);
    }
    if (lastNode && Array.isArray(lastNode.next)) {
      for (const nextId of lastNode.next) {
        const nxt = getDialogueNodeById(nextId);
        if (nxt && (!activeFamily || nxt.family === activeFamily)) {
          devilCandidates.push(...(nxt.critic || []));
        }
      }
    }
    if (activeFamily && DEVIL_FAMILY_REBUTTALS[activeFamily]) {
      devilCandidates.push(...DEVIL_FAMILY_REBUTTALS[activeFamily]);
    }

    const pickedDevil = pickUnusedVariant(devilCandidates, priorAiTextsNorm, 0);
    if (pickedDevil) {
      if (remainingSec <= 25 && /\?\s*$/.test(pickedDevil)) {
        const statementOnly = pickedDevil.replace(/[^.?!]*\?\s*$/, '').trim();
        fallbackReply = statementOnly ? `${statementOnly} ${followUp}` : pickedDevil;
      } else if (/\?\s*$/.test(pickedDevil)) {
        fallbackReply = pickedDevil;
      } else {
        fallbackReply = `${pickedDevil} ${followUp}`;
      }
    } else {
      const devilFallback = pickUnusedVariant(
        [
          `Entendo o que você trouxe sobre "${topic}", mas no dia a dia isso ainda me parece bem mais difícil de colocar em prática.`,
          'Mesmo com esse ponto, fico com a impressão de que a gente cobra demais de quem só tenta tocar a rotina normal.',
          'Ainda não me convenceu de todo: na vida real, qual seria o primeiro passo simples que realmente funciona?',
        ],
        priorAiTextsNorm,
        followUpSeed,
      );
      fallbackReply = `${devilFallback || 'Vamos ao ponto principal antes do tempo acabar.'} ${followUp}`;
    }
  } else {
    // Modo IA defendendo os animais: prioriza diálogos naturais, socráticos e conectados!
    const primaryNode = matchedDialogueNodes[0] || null;
    const secondaryNode =
      matchedDialogueNodes.find((n) => primaryNode && n.id !== primaryNode.id && n.family !== primaryNode.family) ||
      matchedDialogueNodes.find((n) => primaryNode && n.id !== primaryNode.id) ||
      null;

    const coreCandidates = [];
    for (const node of matchedDialogueNodes) {
      coreCandidates.push(...(node.vegan || []));
    }
    for (const hit of conceptMatches) {
      coreCandidates.push(hit.reply, ...(hit.alts || []));
    }
    if (detectedFallacy) {
      coreCandidates.push(detectedFallacy.counter);
    }

    const pickedDirect = pickUnusedVariant(coreCandidates, priorAiTextsNorm, 0);
    if (pickedDirect) {
      const keepTechnical =
        isAdvancedUser ||
        hasAdvancedNode ||
        matchedHumanosNodes.length > 0 ||
        matchedHistoriaNodes.length > 0;
      let cleanDirect = keepTechnical ? pickedDirect : humanizeTechnicalText(pickedDirect);
      // Se o usuário trouxe DOIS argumentos distintos na mesma fala, responde ambos!
      if (
        secondaryNode &&
        secondaryNode.vegan?.[0] &&
        remainingSec > 25 &&
        cleanDirect.length <= 320 &&
        !wasTextAlreadySaid(secondaryNode.vegan[0], priorAiTextsNorm)
      ) {
        const mainBody = /\?\s*$/.test(cleanDirect)
          ? cleanDirect.replace(/[^.?!]*\?\s*$/, '').trim()
          : cleanDirect;
        const secRaw = keepTechnical ? secondaryNode.vegan[0] : humanizeTechnicalText(secondaryNode.vegan[0]);
        const secSentence = firstCompleteSentence(secRaw, 165);
        const bridge = MULTI_POINT_BRIDGES[Math.abs(followUpSeed) % MULTI_POINT_BRIDGES.length];
        if (mainBody && secSentence) {
          cleanDirect = `${mainBody} ${bridge} ${lowercaseFirstSafe(secSentence)}`;
        }
      }

      if (remainingSec <= 25 && /\?\s*$/.test(cleanDirect)) {
        const statementOnly = cleanDirect.replace(/[^.?!]*\?\s*$/, '').trim();
        fallbackReply = statementOnly ? `${statementOnly} ${followUp}` : cleanDirect;
      } else if (/\?\s*$/.test(cleanDirect)) {
        fallbackReply = cleanDirect;
      } else {
        fallbackReply = `${cleanDirect} ${followUp}`;
      }
    } else {
      // Sem match novo direto: caminha pela ponte lógica do nó anterior!
      const bridgeCandidates = [];
      if (lastNode && Array.isArray(lastNode.next)) {
        for (const nextId of lastNode.next) {
          const nxt = getDialogueNodeById(nextId);
          if (nxt && Array.isArray(nxt.vegan)) {
            const bridge = NATURAL_BRIDGES[Math.abs(followUpSeed + nextId.charCodeAt(0)) % NATURAL_BRIDGES.length];
            for (const v of nxt.vegan) {
              bridgeCandidates.push(`${bridge} ${lowercaseFirstSafe(v)}`);
            }
          }
        }
      }
      if (plainEntry) {
        const humanized = humanizeTechnicalText(trimToConciseReply(plainEntry.a, 220));
        bridgeCandidates.push(/[.?!…]$/.test(humanized) ? humanized : `${humanized}.`);
      }
      if (bestEntry && FAMILY_FALLBACKS[bestEntry.family]) {
        bridgeCandidates.push(...FAMILY_FALLBACKS[bestEntry.family]);
      }

      const pickedBridge = pickUnusedVariant(bridgeCandidates, priorAiTextsNorm, followUpSeed);
      if (pickedBridge) {
        fallbackReply = /\?\s*$/.test(pickedBridge) ? pickedBridge : `${pickedBridge} ${followUp}`;
      } else {
        const gentle = pickUnusedVariant(GENTLE_SHORT_REPLIES, priorAiTextsNorm, followUpSeed)
          || pickUnusedVariant(fallbackPool, priorAiTextsNorm, followUpSeed)
          || NATURAL_OPENERS_VEGAN[0];
        fallbackReply = gentle;
      }
    }
  }

  const withPartialAgree =
    agreementHit &&
    agreementHit.kind === 'partial_agreement' &&
    !/^(que bom|nisso|concordo|exato|perfeito|fico feliz|boa,|estamos)/i.test(fallbackReply)
      ? `${agreementHit.prefix} ${fallbackReply}`
      : fallbackReply;

  const polishedFallback = ensureSingleEndingQuestion(
    guardHit
      ? sanitizeNoEmDash(withPartialAgree)
      : applyTonePrefix(sanitizeNoEmDash(withPartialAgree), userTone),
  );

  const compactContext = formatCompactContext({
    matchedArgs,
    matchedFallacies,
    matchedBiases,
    matchedEpi,
    matchedPolitical,
    avoidList: devil ? [] : AVOID_INDEX,
    glossarioHit,
    matchedPoliticaNodes,
    matchedHumanosNodes,
    matchedHistoriaNodes,
    isAdvancedUser,
    varHit: guardHit ? null : varHit,
    memorySummary: memory.promptSummary,
    crossRoundSummary,
  });

  const guardInstruction = guardHit
    ? `ALERTA DE RETÓRICA (${guardHit.label}): ${guardHit.explanation} Responda com calma, dignidade e sem sermão, nunca use identidade ou orientação sexual como ofensa, desmonte o desvio (ad hominem, espantalho ou fuga do assunto) e traga a conversa de volta ao tema "${topic}".\n\n`
    : '';
  const stanceShiftInstruction = !guardHit && stanceShiftHit
    ? `${stanceShiftHit.contextNote}\n\n`
    : '';
  const recallInstruction = !guardHit && isMemoryRecall
    ? `O usuário pediu para relembrar ou resumir a conversa até aqui. Use a memória completa da rodada com fidelidade.\n\n`
    : '';
  const followUpInstruction = !guardHit && !isMemoryRecall && followUpAnchor
    ? `A fala atual é uma continuação direta do ponto anterior ("${followUpAnchor.lastAiText.slice(0, 140)}"). Mantenha o fio da meada em vez de reiniciar o assunto.\n\n`
    : '';
  const agreementInstruction = !guardHit && !isMemoryRecall && agreementHit
    ? `${agreementHit.contextNote}\n\n`
    : '';
  const callbackInstruction = !guardHit && !isMemoryRecall && !agreementHit && callbackHit
    ? `Callback de coerência detectado (priorize citar com respeito): ${callbackHit.reply}\n\n`
    : '';

  return {
    matchedArgs,
    bestEntry,
    matchedFallacies,
    matchedBiases,
    matchedEpi,
    detectedFallacy: guardHit
      ? {
          id: guardHit.id,
          label: guardHit.label,
          explanation: guardHit.explanation,
          counter: guardHit.counter,
          momentumReason: guardHit.momentumReason,
        }
      : detectedFallacy,
    compactContext: `${guardInstruction}${stanceShiftInstruction}${recallInstruction}${followUpInstruction}${agreementInstruction}${callbackInstruction}${compactContext}`,
    memorySummary: memory.promptSummary,
    fallbackReply: polishedFallback,
    usedKeys: nextUsedKeys,
    isDevilAdvocate: devil,
  };
}

const EVIDENCE_SIGNAL_RE = /\b(exemplo|pesquisa|estudo|dado|estat[ií]stica|ci[eê]ncia|b12|prote[ií]na|ferro|custo|mercado|por cento|%|vacina|feij[aã]o|arroz|soja|ra[cç][aã]o|senci[eê]ncia|sofrimento|ecossistema|alternativa|cachorro|beb[eê]|crian[cç]a|antiespecis)\b/i;
const LOGIC_SIGNAL_RE = /\b(porque|pois|portanto|logo|se .* ent[aã]o|crit[eé]rio|coer[eê]ncia|senci[eê]ncia|imparcial|diferente de|n[aã]o quer dizer|mesma regra|por isso|por outro lado)\b/i;
const OVERCLAIM_RE = /\b(todo mundo que come|todos que comem|cura tudo|100% f[aá]cil|cem por cento f[aá]cil|sempre|nunca|[oó]bvio|claro que|ningu[eé]m precisa de nada|assassino)\b/i;

export function computeLocalMomentum({
  topic = '',
  userStance = '',
  geminiStance = '',
  transcript = [],
  detectedFallacy = null,
  matchedCount = 0,
}) {
  const userRows = transcript.filter((r) => r.speaker === 'YOU');
  if (userRows.length === 0) {
    return {
      userShare: 50,
      leader: 'EVEN',
      reason: 'Aguardando a primeira troca',
    };
  }

  const defendingVegan = Boolean(topic || userStance || geminiStance)
    ? isUserDefendingVegan({ topic, userStance, geminiStance })
    : false;

  let score = 50;
  let fallacyHits = 0;
  let strongSignals = 0;
  let advancedSignals = 0;

  for (const row of userRows) {
    const text = row.text;
    const words = text.split(/\s+/).filter(Boolean).length;
    if (detectMetaConfusion(text) || detectGibberish(text)) continue;
    const guardHit = detectRhetoricalGuard(text, { isDevilAdvocate: defendingVegan });
    if (guardHit) {
      score -= guardHit.kind === 'strawman' || guardHit.kind === 'red_herring' ? 7 : 10;
      fallacyHits += 1;
      continue;
    }
    if (words >= 8 && words <= 85) score += 3;
    if (ADVANCED_REASONING_RE.test(text)) {
      score += 6;
      advancedSignals += 1;
    }
    if (LOGIC_SIGNAL_RE.test(text) || EVIDENCE_SIGNAL_RE.test(text)) {
      score += 4;
      strongSignals += 1;
    }
    if (detectFallacy(text, { isUserDefendingVegan: defendingVegan })) {
      score -= 6;
      fallacyHits += 1;
    }
    if (OVERCLAIM_RE.test(text)) {
      score -= 2;
    }
  }

  if (detectedFallacy) score -= 2;
  if (matchedCount === 0 && userRows.length >= 2) score += 2;

  const userShare = Math.max(20, Math.min(82, Math.round(score)));
  const leader = userShare >= 54 ? 'USER' : userShare <= 46 ? 'GEMINI' : 'EVEN';

  let reason;
  if (detectedFallacy?.momentumReason) {
    reason = detectedFallacy.momentumReason;
  } else if (detectedFallacy) {
    reason = `Vale refletir: ${detectedFallacy.label.toLowerCase()}`;
  } else if (leader === 'USER' && advancedSignals > 0) {
    reason = 'Ótimo nível: você trouxe distinções e raciocínio sofisticado';
  } else if (leader === 'USER' && strongSignals > 0) {
    reason = 'Você respondeu com clareza e bons pontos';
  } else if (leader === 'GEMINI' && fallacyHits > 0) {
    reason = 'Vale dar uma olhada na lógica desse ponto';
  } else if (leader === 'GEMINI') {
    reason = 'Tente responder direto ao ponto levantado';
  } else {
    reason = 'Conversa firme e equilibrada entre os lados';
  }

  return {
    userShare,
    leader,
    reason: sanitizeNoEmDash(clampString(reason, 90)),
  };
}

export function buildLocalVerdict({ topic, userStance, geminiStance, transcript = [], durationSec = 105 }) {
  const userRows = transcript.filter((r) => r.speaker === 'YOU' && r.text.trim().length > 0);
  const geminiRows = transcript.filter((r) => r.speaker === 'GEMINI' && r.text.trim().length > 0);

  if (userRows.length === 0) {
    return buildEmptyTranscriptVerdict();
  }

  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const devilThread = devil ? matchDevilThread(topic) : null;
  const cracks = [];
  // Placar inicial nivelado e justo: ambos os lados começam praticamente empatados
  // para que uma argumentação realmente boa vença de forma honesta e visível.
  let userLogic = 65;
  let userEvidence = 62;
  let userPersuasion = 65;
  let userComposure = 76;

  let gemLogic = 65;
  let gemEvidence = 63;
  let gemPersuasion = 65;
  let gemComposure = 76;

  const seenFallacies = new Set();
  const debatedFamilies = new Set();
  const turnReviews = [];
  let substantiveTurns = 0;
  let confusionTurns = 0;
  let evidenceHits = 0;
  let logicHits = 0;
  let advancedHits = 0;
  let nuanceHits = 0;
  const NUANCE_RE = /\b(concordo que|entendo que|por outro lado|ao mesmo tempo|embora|ainda que|depende de|admito que|reconheco que|reconheço que|faz sentido mas|em partes|por um lado)\b/i;

  const findNextAiReply = (userRow) => {
    const idx = transcript.indexOf(userRow);
    if (idx < 0) return '';
    const nextAi = transcript.slice(idx + 1).find((r) => r.speaker === 'GEMINI' && r.text && r.text.trim().length > 0);
    return nextAi ? sanitizeNoEmDash(clampString(nextAi.text.trim(), 320)) : '';
  };

  let gibberishTurns = 0;
  for (const row of userRows) {
    const cleanText = row.text.trim();
    const words = cleanText.split(/\s+/).filter(Boolean).length;
    const isConfusion = detectMetaConfusion(cleanText);
    const isGibberish = detectGibberish(cleanText);
    const ts = Math.max(0, Math.min(durationSec, Math.round(row.timestampSec || 0)));
    const rowIdx = transcript.indexOf(row);
    const priorTranscript = rowIdx > 0 ? transcript.slice(0, rowIdx) : [];
    const aiReply = findNextAiReply(row);

    if (isGibberish) {
      gibberishTurns += 1;
      turnReviews.push({
        timestampSec: ts,
        userText: sanitizeNoEmDash(clampString(cleanText, 300)),
        aiReply,
        category: 'confusa',
        tags: ['Sem sentido'],
        note: 'Não deu para entender um argumento claro nessa fala. Vale escrever uma frase completa.',
        sourceRef: null,
      });
      if (cracks.length < 3) {
        cracks.push({
          timestampSec: ts,
          moment: sanitizeNoEmDash(clampString(`A mensagem "${cleanText}" ficou incompreensível e não trouxe um argumento claro.`, 220)),
          counter: 'Escreva ou dite uma frase completa explicando sua ideia sobre o tema.',
        });
      }
      continue;
    }

    if (isConfusion) {
      confusionTurns += 1;
      gemPersuasion -= 6;
      gemLogic -= 4;
      turnReviews.push({
        timestampSec: ts,
        userText: sanitizeNoEmDash(clampString(cleanText, 300)),
        aiReply,
        category: 'confusa',
        tags: ['Dúvida / confusão'],
        note: 'Você pediu para esclarecer ou apontou confusão na conversa; isso não desconta pontos de você.',
        sourceRef: null,
      });
      continue;
    }

    const intentHit = findMatchingIntentNode(cleanText);
    const isSocialOnlyIntent =
      intentHit &&
      words <= 5 &&
      (intentHit.id === 'INT_GREET' ||
        intentHit.id === 'INT_ABOUT_AI' ||
        intentHit.id === 'INT_WHO_WON' ||
        intentHit.id === 'INT_REPEAT_QUESTION' ||
        intentHit.id === 'INT_SWITCH_TOPIC' ||
        intentHit.id === 'INT_LETS_GO' ||
        intentHit.id === 'INT_SHORT_ACK' ||
        intentHit.id === 'INT_SHORT_LAUGH' ||
        intentHit.id === 'INT_BYE' ||
        intentHit.id === 'INT_THANKS' ||
        intentHit.id === 'INT_WAIT_PAUSE' ||
        intentHit.id === 'INT_TEST_BOT' ||
        intentHit.id === 'INT_HOW_ARE_YOU');
    if (isSocialOnlyIntent) {
      turnReviews.push({
        timestampSec: ts,
        userText: sanitizeNoEmDash(clampString(cleanText, 300)),
        aiReply,
        category: 'neutra',
        tags: ['Conversa'],
        note: 'Fala social ou de organização da rodada, sem contar como ponto ou falha.',
        sourceRef: null,
      });
      continue;
    }

    const glossHit = lookupGlossarioTerm(cleanText);
    const nodeHitsForTurn = findMatchingDialogueNodes(cleanText);
    if (nodeHitsForTurn.length > 0) {
      for (const nh of nodeHitsForTurn) {
        if (nh.family && FAMILY_LABELS[nh.family]) {
          debatedFamilies.add(nh.family);
        }
      }
    }
    const isValidConciseTurn =
      Boolean(glossHit) ||
      nodeHitsForTurn.length > 0 ||
      Boolean(
        intentHit &&
          (intentHit.id === 'INT_CONCEDE' ||
            intentHit.id === 'INT_HOW_TO_START' ||
            intentHit.id === 'INT_SOURCES' ||
            intentHit.id === 'INT_WRAP_UP' ||
            intentHit.id === 'INT_EXAMPLE_REQUEST' ||
            intentHit.id === 'INT_COMPROMISE'),
      );

    const sensitiveHit = detectSensitiveTopic(cleanText);
    if (sensitiveHit) {
      turnReviews.push({
        timestampSec: ts,
        userText: sanitizeNoEmDash(clampString(cleanText, 300)),
        aiReply,
        category: 'neutra',
        tags: [sensitiveHit.label],
        note: sensitiveHit.note,
        sourceRef: null,
      });
      continue;
    }

    const guardHit = detectRhetoricalGuard(cleanText, { isDevilAdvocate: devil });
    const hit = detectFallacy(cleanText, { isUserDefendingVegan: devil });
    const agreeHit = !guardHit ? detectAgreementOrEcho(priorTranscript, cleanText, { isDevilAdvocate: devil }) : null;
    const hasProblem = Boolean(hit || guardHit);
    substantiveTurns += 1;
    const hasLogic = LOGIC_SIGNAL_RE.test(cleanText);
    const hasEvidence = EVIDENCE_SIGNAL_RE.test(cleanText);
    const hasAdvanced = ADVANCED_REASONING_RE.test(cleanText) || nodeHitsForTurn.some((n) => n.id.startsWith('ADV_'));
    const hasNuance = NUANCE_RE.test(cleanText);
    const topFamily = nodeHitsForTurn.find((n) => n.family && FAMILY_LABELS[n.family])?.family || null;
    const sourceRef = topFamily ? `Guia · ${FAMILY_LABELS[topFamily]}` : null;
    let overclaimHit = false;
    let shortTurnHit = false;

    if (hasAdvanced && !hasProblem) {
      userLogic += 7;
      userPersuasion += 5;
      userEvidence += 4;
      gemPersuasion -= 2;
      advancedHits += 1;
    }
    if (hasNuance && !hasProblem) {
      userComposure += 3;
      userPersuasion += 3;
      nuanceHits += 1;
    }
    if (hasLogic && !hasProblem) {
      userLogic += 5;
      userPersuasion += 4;
      logicHits += 1;
    }
    if (hasEvidence && !hasProblem) {
      userEvidence += 7;
      evidenceHits += 1;
    }
    if (words >= 10 && !hasProblem) {
      userPersuasion += 4;
      userLogic += 2;
    } else if (words < 5 && !isValidConciseTurn && !guardHit && !agreeHit) {
      shortTurnHit = true;
      userEvidence -= 4;
      userPersuasion -= 3;
      if (cracks.length < 3) {
        cracks.push({
          timestampSec: ts,
          moment: sanitizeNoEmDash(clampString(`A fala "${cleanText}" ficou curta demais para sustentar sua posição.`, 220)),
          counter: devil
            ? 'Explique em uma frase o motivo prático ou ético do seu ponto para não deixar espaço para o crítico desviar.'
            : 'Desenvolva seu argumento com um exemplo concreto do dia a dia em vez de responder só em poucas palavras.',
        });
      }
    }

    if (guardHit) {
      userLogic -= guardHit.penalties.logic;
      userPersuasion -= guardHit.penalties.persuasion;
      userComposure -= guardHit.penalties.composure;
      if (!seenFallacies.has(guardHit.id)) {
        seenFallacies.add(guardHit.id);
        if (cracks.length < 3) {
          cracks.push({
            timestampSec: ts,
            moment: sanitizeNoEmDash(clampString(`No trecho "${cleanText}", houve "${guardHit.label.toLowerCase()}": ${guardHit.explanation}`, 230)),
            counter: sanitizeNoEmDash(clampString(guardHit.counter, 220)),
          });
        }
      }
    } else if (OVERCLAIM_RE.test(cleanText) && cracks.length < 3) {
      overclaimHit = true;
      userLogic -= 3;
      cracks.push({
        timestampSec: ts,
        moment: sanitizeNoEmDash(clampString(`No trecho "${cleanText}", a afirmação ficou absoluta demais.`, 220)),
        counter: 'Evite exageros como "sempre", "nunca" ou "todo mundo"; argumentos mais moderados são bem mais difíceis de rebater.',
      });
    } else if (cleanText.includes('?')) {
      userPersuasion += 3;
    }

    if (hit && !guardHit && !seenFallacies.has(hit.id)) {
      seenFallacies.add(hit.id);
      userLogic -= 8;
      userPersuasion -= 6;
      const quoted = hit.matchedClause || cleanText;
      cracks.push({
        timestampSec: ts,
        moment: sanitizeNoEmDash(clampString(`No trecho "${quoted}", vale refletir sobre "${hit.label.toLowerCase()}": ${hit.explanation}`, 230)),
        counter: sanitizeNoEmDash(clampString(hit.counter, 220)),
      });
    }

    // Classifica a fala para a revisão detalhada no relatório final.
    let reviewCategory = 'neutra';
    const reviewTags = [];
    let reviewNote = 'Fala registrada na conversa, com espaço para trazer um exemplo prático ou critério mais claro.';

    if (guardHit) {
      reviewCategory = 'desvio';
      reviewTags.push('Desvio', guardHit.label);
      reviewNote = `${guardHit.explanation} ${guardHit.counter}`;
    } else if (hit) {
      reviewCategory = 'falacia';
      reviewTags.push('Falácia', hit.label);
      reviewNote = `${hit.explanation} ${hit.counter}`;
    } else if (agreeHit?.kind === 'repeat_user') {
      reviewCategory = 'repeticao';
      reviewTags.push('Repetição');
      reviewNote = 'Você voltou a um ponto que já tinha usado antes. Trazer um novo ângulo ajuda a avançar o debate.';
    } else if (agreeHit?.kind === 'echo_ai') {
      reviewCategory = 'acordo';
      reviewTags.push('Acordo', 'Eco');
      reviewNote = 'Você trouxe o mesmo argumento que a IA já havia apresentado: ponto em comum entre os dois lados.';
    } else if (agreeHit?.kind === 'pure_agreement' || agreeHit?.kind === 'partial_agreement') {
      reviewCategory = 'acordo';
      reviewTags.push(agreeHit.kind === 'partial_agreement' ? 'Acordo parcial' : 'Acordo');
      if (hasLogic) reviewTags.push('Lógica');
      if (hasEvidence) reviewTags.push('Evidência');
      reviewNote =
        agreeHit.kind === 'partial_agreement'
          ? 'Bom sinal de escuta: você reconheceu um ponto em comum antes de apresentar sua ressalva.'
          : 'Concordância explícita registrada. A partir daqui o debate avança para o próximo critério.';
    } else if (hasAdvanced || hasLogic || hasEvidence || hasNuance) {
      reviewCategory = 'acerto';
      if (hasAdvanced) reviewTags.push('Nível avançado');
      if (hasLogic) reviewTags.push('Lógica');
      if (hasEvidence) reviewTags.push('Evidência');
      if (hasNuance) reviewTags.push('Nuance');
      reviewNote = hasAdvanced
        ? 'Fala forte com distinção conceitual precisa e boa construção de argumento.'
        : hasEvidence && hasLogic
          ? 'Combinou raciocínio claro com exemplo concreto, um dos jeitos mais difíceis de rebater.'
          : hasEvidence
            ? 'Trouxe exemplo ou referência concreta para sustentar a posição.'
            : hasNuance
              ? 'Demonstrou equilíbrio e nuance sem cair em exageros.'
              : 'Explicou bem o porquê da posição com raciocínio coerente.';
    } else if (overclaimHit) {
      reviewCategory = 'desvio';
      reviewTags.push('Exagero');
      reviewNote = 'Afirmações absolutas ("sempre", "nunca", "todo mundo") são mais fáceis de contestar com um único contraexemplo.';
    } else if (shortTurnHit) {
      reviewCategory = 'curta';
      reviewTags.push('Curta demais');
      reviewNote = 'Fala muito curta para sustentar um ponto. Uma frase completa com motivo ou exemplo ajuda bastante.';
    } else if (cleanText.includes('?')) {
      reviewCategory = 'acerto';
      reviewTags.push('Boa pergunta');
      reviewNote = 'Pergunta direta que empurra o outro lado a responder com clareza.';
    } else if (words >= 8) {
      reviewCategory = 'acerto';
      reviewTags.push('Boa construção');
      reviewNote = 'Posição clara e bem colocada dentro do tema da rodada.';
    }

    turnReviews.push({
      timestampSec: ts,
      userText: sanitizeNoEmDash(clampString(cleanText, 300)),
      aiReply,
      category: reviewCategory,
      tags: reviewTags.slice(0, 4),
      note: sanitizeNoEmDash(clampString(reviewNote, 240)),
      sourceRef,
    });
  }

  if (substantiveTurns >= 2) {
    userComposure += 4;
    if (seenFallacies.size === 0) userPersuasion += 3;
  }
  if (substantiveTurns >= 2 && seenFallacies.size === 0) {
    userLogic += 3;
  }
  if (debatedFamilies.size >= 2 && seenFallacies.size === 0) {
    userEvidence += 3;
    userPersuasion += 2;
  }
  if (substantiveTurns === 0) {
    userLogic -= 12;
    userEvidence -= 14;
    userPersuasion -= 12;
  }

  // Detecta tensões / contradições reais entre falas diferentes do próprio usuário.
  const transcriptCallbacks = findTranscriptCallbacks(transcript, { isDevilAdvocate: devil });
  for (const cb of transcriptCallbacks) {
    if (cracks.length >= 3) break;
    userLogic -= 5;
    cracks.push({
      timestampSec: Math.max(0, Math.min(durationSec, Math.round(cb.laterTs || 0))),
      moment: sanitizeNoEmDash(
        clampString(
          `Entre "${cb.earlierQuote}" e "${cb.laterQuote}": ${cb.verdictNote}`,
          230,
        ),
      ),
      counter: 'Tente manter um único critério claro do início ao fim para deixar sua defesa muito mais firme.',
    });
  }

  // Em modo crítico (usuário defendendo os animais), sinaliza argumentos frágeis de argumentos-ruins.html.
  if (devil) {
    for (const row of userRows) {
      if (cracks.length >= 3) break;
      const weak = detectWeakVeganArgument(row.text);
      if (weak) {
        userEvidence -= 4;
        cracks.push({
          timestampSec: Math.max(0, Math.min(durationSec, Math.round(row.timestampSec || 0))),
          moment: sanitizeNoEmDash(clampString(`No trecho "${row.text.trim()}", esse atalho argumentativo é fácil de rebater.`, 220)),
          counter: sanitizeNoEmDash(clampString(weak.reply, 220)),
        });
      }
    }
  }

  // Se não houve falhas concretas, registra uma provocação construtiva de aprofundamento.
  const noRealFlaws = cracks.length === 0;
  if (noRealFlaws) {
    const sample = userRows.find((r) => !detectMetaConfusion(r.text)) || userRows[userRows.length - 1];
    const ts = Math.max(0, Math.min(durationSec, Math.round(sample.timestampSec || 0)));
    if (advancedHits > 0) {
      cracks.push({
        timestampSec: ts,
        moment: sanitizeNoEmDash(clampString(`Excelente rigor em "${sample.text.trim()}". Não houve falha lógica clara; o próximo desafio é testar sua tese contra o contra-exemplo mais forte do outro lado.`, 230)),
        counter: 'Na próxima rodada, experimente formular explicitamente qual evidência ou argumento faria você revisar sua própria conclusão.',
      });
    } else if (devil) {
      cracks.push({
        timestampSec: ts,
        moment: sanitizeNoEmDash(clampString(`No trecho "${sample.text.trim()}", você segurou bem o ponto sem abrir brecha clara.`, 220)),
        counter: devilThread
          ? `Para fechar ainda mais forte sobre "${topic}", conecte a capacidade de sentir dor com uma saída prática e realista no dia a dia.`
          : 'Tente antecipar a próxima objeção do crítico com um exemplo curto de comparação que todo mundo entende.',
      });
    } else {
      cracks.push({
        timestampSec: ts,
        moment: sanitizeNoEmDash(clampString(`No trecho "${sample.text.trim()}", você manteve boa firmeza; o próximo passo é deixar ainda mais claro qual critério separa o que é justo ou não.`, 220)),
        counter: 'Teste sua regra com uma pergunta simples: você aceitaria esse mesmo motivo se o afetado fosse um cachorro?',
      });
    }
  }

  const clamp = (n) => Math.max(30, Math.min(95, Math.round(n)));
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
  const winner =
    confusionTurns > 0 && substantiveTurns <= 1
      ? 'DRAW'
      : diff >= 3
        ? 'USER'
        : diff <= -3
          ? 'GEMINI'
          : 'DRAW';

  const headline =
    substantiveTurns === 0 && gibberishTurns > 0
      ? 'Nenhum argumento compreendido'
      : confusionTurns >= 2
        ? 'Rodada confusa, vale tentar de novo'
        : winner === 'USER'
          ? advancedHits > 0
            ? 'Vitória sua com alto nível lógico!'
            : 'Vitória sua! Você argumentou melhor'
          : winner === 'GEMINI'
            ? 'A IA teve vantagem desta vez'
            : 'Empate equilibrado';

  const fallacySummary =
    seenFallacies.size === 1
      ? 'foi apontado 1 ponto de atenção na lógica'
      : seenFallacies.size > 1
        ? `foram apontados ${seenFallacies.size} pontos de atenção na lógica`
        : 'não houve falácias claras nas suas falas';

  const themeLabels = [...debatedFamilies]
    .slice(0, 3)
    .map((f) => FAMILY_LABELS[f])
    .filter(Boolean);
  const themesClause =
    themeLabels.length > 0
      ? ` Passamos por ${themeLabels.join(', ')}.`
      : '';

  const strengthsList = [];
  if (advancedHits > 0) strengthsList.push('distinções conceituais avançadas');
  if (evidenceHits > 0) strengthsList.push('exemplos concretos');
  if (nuanceHits > 0) strengthsList.push('nuance e honestidade intelectual');
  if (seenFallacies.size === 0 && substantiveTurns >= 2) strengthsList.push('raciocínio sem falácias');
  const strengthsClause =
    strengthsList.length > 0
      ? `Destaques: ${strengthsList.join(', ')}.`
      : '';

  const ruling =
    substantiveTurns === 0 && gibberishTurns > 0
      ? `Não foi possível avaliar um argumento claro sobre "${topic}" porque as mensagens enviadas ficaram sem sentido. Tente escrever ou ditar frases completas na próxima rodada.`
      : confusionTurns >= 2
        ? `Houve ${confusionTurns} momentos em que a conversa ficou confusa sobre "${topic}". Na próxima rodada, vale focar direto nas perguntas centrais do tema.`
        : winner === 'USER'
          ? `Você venceu a rodada sobre "${topic}" com ${substantiveTurns} falas diretas e ${fallacySummary}. ${strengthsClause}${themesClause} ${devil ? 'Defendeu os animais com firmeza diante do crítico.' : 'Sustentou seu lado com muita clareza e obrigou o outro lado a subir o nível.'}`
          : winner === 'GEMINI'
            ? `Nas ${substantiveTurns} falas sobre "${topic}", ${fallacySummary}, e faltou mais exemplo concreto para virar a rodada.${themesClause} Veja abaixo os trechos exatos para fortalecer na revanche.`
            : `Os dois lados fizeram uma troca equilibrada em "${topic}": ${fallacySummary} e houve ${evidenceHits} ${evidenceHits === 1 ? 'fala com exemplo ou referência prática' : 'falas com exemplos ou referências práticas'}. ${strengthsClause}${themesClause} Uma resposta mais direta no trecho final pode desempatar na próxima.`;

  // Escolhe a fala mais substantiva (ignorando "não entendi nada" e texto sem sentido).
  const candidateUsers = userRows.filter((r) => !detectMetaConfusion(r.text) && !detectGibberish(r.text));
  const poolForSpicy = candidateUsers.length > 0 ? candidateUsers : userRows;
  const bestUser = [...poolForSpicy].sort((a, b) => b.text.length - a.text.length)[0];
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
    caption: 'A troca mais forte desta rodada de 1:45.',
  };

  const talkingPoints = devil
    ? [
        `Ao falar de "${topic}", reconheça primeiro a dúvida real de quem discorda antes de rebater.`,
        'Volte sempre ao ponto central: animais sentem dor e merece cuidado quem pode ser poupado.',
        'Evite exageros ou respostas absolutas; exemplos pequenos e realistas convencem bem mais.',
        logicHits > 0
          ? 'Continue usando comparações claras e explicando o porquê de cada ponto.'
          : 'Tente explicar sempre com um "porque" simples e um exemplo do cotidiano.',
      ]
    : [
        `Em "${topic}", separe o que sempre foi feito do que realmente faz sentido continuar fazendo hoje.`,
        'Compare se a mesma justificativa serviria em uma situação com humanos ou cachorros.',
        'Evite frases absolutas como "sempre" ou "todo mundo"; argumentos específicos são mais fortes.',
        'Responda diretamente à última pergunta antes de abrir um novo assunto.',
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
            ? `Foram encontrados ${seenFallacies.size} pontos de atenção citados abaixo.`
            : advancedHits > 0
              ? `Excelente rigor: ${advancedHits} fala(s) com distinções conceituais avançadas e zero falácias.`
              : logicHits > 0
                ? 'Suas falas mantiveram boa coerência sem falácias detectadas.'
                : 'Sem falácias claras, mas dá pra deixar o raciocínio mais explícito.',
      },
      {
        dimension: 'Evidência',
        userScore: uE,
        geminiScore: gE,
        note:
          evidenceHits > 0 || debatedFamilies.size >= 2
            ? `Trouxe ${evidenceHits} ponto(s) concreto(s) e explorou ${debatedFamilies.size} frente(s) do debate.`
            : 'Acrescente um exemplo prático ou dado simples para ganhar força.',
      },
      {
        dimension: 'Persuasão',
        userScore: uP,
        geminiScore: gP,
        note:
          confusionTurns > 0
            ? 'Parte da conversa se perdeu; manter o foco no tema ajuda a convencer.'
            : nuanceHits > 0
              ? 'Equilíbrio, clareza e nuance convenceram sem recorrer a exageros.'
              : 'Clareza e objetividade nas respostas durante a rodada.',
      },
      {
        dimension: 'Firmeza',
        userScore: uC,
        geminiScore: gC,
        note: `Participou com ${substantiveTurns} fala(s) argumentativa(s) em 1:45.`,
      },
    ],
    cracks: cracks.slice(0, 3),
    spiciestExchange,
    talkingPoints,
    turnReviews,
    stats: {
      acertos: turnReviews.filter((r) => r.category === 'acerto').length,
      falacias: turnReviews.filter((r) => r.category === 'falacia' || r.category === 'desvio').length,
      acordos: turnReviews.filter((r) => r.category === 'acordo').length,
      turnos: turnReviews.length,
    },
  };
}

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
  {
    id: 'apelo-lei',
    label: 'Confundir lei com o que é justo',
    pattern: /\b(limite [eé] a lei|est[aá] na lei|n[aã]o [eé] crime|se [eé] legal|lei permite|lei deixa|dentro da lei|obede[cç]o a lei)\b/i,
    explanation: 'a lei só diz o que é permitido hoje; se ela fosse a única base, nenhuma regra injusta do passado teria mudado.',
    counter: 'A lei não inventa o que é certo, ela só acompanha o que a sociedade já aceitou. Se todo mundo usasse só a lei do momento como régua, nenhuma injustiça antiga teria acabado.',
  },
  {
    id: 'relativismo',
    label: 'Relativismo (dizer que tudo depende de cada um)',
    pattern: /\b(moral [eé] relativa|relativ[oa]|n[aã]o me importo|n[aã]o ligo|t[oô] nem a[ií]|n[aã]o vou mudar|tanto faz|quem disse o que [eé] certo|cada um tem sua verdade|n[aã]o existe certo ou errado|subjetiv[oa]|eu n[aã]o tenho culpa|n[aã]o quero saber)\b/i,
    explanation: 'se certo e errado dependessem só de cada pessoa ou de "não ligar", a sociedade perderia qualquer base para proibir violência.',
    counter: 'Se cada um criasse a própria regra, a sociedade não teria base nenhuma contra roubo ou violência. Dizer "não me importo" ou "não existe certo e errado" desmorona quando a vítima é você.',
  },
];

const DEVIL_ADVOCATE_OPENERS = [
  'Olha, eu discordo de você: comer carne faz parte da nossa cultura e da nossa rotina há gerações, e a maioria das pessoas não vai abrir mão disso. Por que você acha que deveríamos mudar algo tão enraizado?',
  'Sinceramente, até na plantação de verduras morrem insetos e roedores na colheita. Se não dá pra evitar matar animais de qualquer jeito, por que faz tanta diferença virar vegano?',
];

const DEVIL_TOPIC_THREADS = [
  {
    id: 'animais-selvagens',
    family: 'N',
    match: /selvagem|selvagens|natureza|floresta|ecossistema|predador/,
    opener: 'Eu defendo não explorar animais, mas cuidar de animais selvagens já é outra pauta: não fomos nós que causamos o sofrimento na natureza. Por que você acha que temos obrigação de intervir lá?',
    antiespecismoReply: 'Mesmo olhando pelo antiespecismo, uma coisa é parar de machucar quem está sob nosso controle; outra bem diferente é assumir a responsabilidade por tudo que acontece na selva. Como a gente decidiria onde intervir sem piorar tudo?',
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
    reply: 'Se cada um inventasse o que é certo ou errado, a sociedade não teria base nenhuma para condenar violência ou roubo. Esse argumento se derruba sozinho assim que a vítima vira alguém de perto.',
    alts: [
      'Essa ideia cai em contradição: quando alguém afirma que "cada um tem sua verdade", está querendo que todo mundo aceite essa regra. Na prática, ninguém aplica isso quando sofre um dano.',
      'Repara numa coisa: quase todo mundo diz que é relativo quando fala de animais, mas defende regras firmes quando fala de humanos ou cachorros. Por que mudar a régua justo aí?',
    ],
  },
  {
    id: 'indiferenca-nao-mudar',
    pattern: /\b(n[aã]o me importo|n[aã]o ligo|t[oô] nem a[ií]|n[aã]o vou mudar|tanto faz|n[aã]o quero saber|problema deles|n[aã]o [eé] problema meu)\b/i,
    reply: 'Dizer "não me importo" ou "não vou mudar" não resolve a lógica, só recusa olhar pro problema. Se isso fosse desculpa válida, qualquer violência estaria liberada pra quem simplesmente não liga.',
    alts: [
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
  return /\b(nao entendi|nao compreendi|o que isso tem a ver|que isso tem a ver|nada a ver com|mudou de assunto|fugiu do tema|ta falando do que|esta falando do que|nao faz sentido o que|explica melhor|como assim|perdido|perdida|confuso|confusa)\b/.test(norm);
}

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

function buildFollowUpQuestion({ isDevilAdvocate, remainingSec, seed, priorAiTextsNorm = [] }) {
  if (remainingSec <= 25) {
    const closing = isDevilAdvocate
      ? 'Nosso tempo tá acabando: qual é o seu melhor argumento final pra me convencer?'
      : 'Estamos no fim: qual é a sua melhor frase de fechamento?';
    return wasTextAlreadySaid(closing, priorAiTextsNorm)
      ? 'Últimos segundos: qual é sua frase final?'
      : closing;
  }
  const prompts = isDevilAdvocate
    ? [
        'Como você resolve isso na prática?',
        'Onde você colocaria o limite?',
        'Você levaria essa regra até o fim?',
        'E se fosse uma escolha sua no dia a dia?',
      ]
    : [
        'Se dá pra comer bem sem causar essa dor, por que continuar?',
        'Você aceitaria essa mesma regra se fosse com um cachorro?',
        'Onde você colocaria o limite do que é aceitável fazer com um animal?',
        'Você usaria esse mesmo argumento em qualquer outra situação?',
        'O que te faria mudar de ideia sobre esse ponto?',
        'Qual critério você usaria para decidir quem merece proteção?',
      ];

  const unused = pickUnusedVariant(prompts, priorAiTextsNorm, seed);
  return unused || prompts[Math.abs(seed) % prompts.length];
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
  const devilThread = devil ? matchDevilThread(topic) : null;
  let reply;
  if (devil) {
    if (devilThread) {
      reply = devilThread.opener;
    } else if (top && top.score > 4) {
      const cleanQ = stripEntryCode(top.q).replace(/\?+$/, '');
      reply = `Eu discordo do seu lado nisso: pra mim, ${cleanQ.charAt(0).toLowerCase()}${cleanQ.slice(1)}. Por que você acha que isso não pesa?`;
    } else {
      reply = DEVIL_ADVOCATE_OPENERS[topic.length % DEVIL_ADVOCATE_OPENERS.length];
    }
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
}) {
  const usedSet = new Set(Array.isArray(usedKeys) ? usedKeys : []);
  const devil = isUserDefendingVegan({ topic, userStance, geminiStance });
  const msgKws = extractKeywords(userMessage);
  const topicKws = extractKeywords(`${topic} ${userStance} ${geminiStance}`);
  const detectedFallacy = detectFallacy(userMessage);

  const conceptHit = detectConceptRebuttal(userMessage);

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

  const scoredEntries = ALL_ENTRIES.map((e) => {
    const msgScore =
      scoreNormalized(e.normQ, msgKws.direct, msgKws.expanded, true) +
      scoreNormalized(e.normAll, msgKws.direct, msgKws.expanded, false);
    const topicScore =
      scoreNormalized(e.normQ, topicKws.direct, topicKws.expanded, true) * 0.25 +
      scoreNormalized(e.normAll, topicKws.direct, topicKws.expanded, false) * 0.15;
    // Em modo crítico, mantém o debate preso à mesma família do tema escolhido.
    const familyBonus = devil && activeFamily && e.family === activeFamily ? 6 : 0;
    const weightedTopic = devil ? topicScore * 1.4 : msgScore > 0 ? topicScore * 0.25 : topicScore;
    const reusePenalty = usedSet.has(e.key) ? -8 : 0;
    return {
      key: e.key,
      family: e.family,
      q: e.q,
      a: e.a,
      msgScore,
      score: msgScore + weightedTopic + familyBonus + reusePenalty,
    };
  })
    .filter((e) => e.score > 0.5)
    .sort((a, b) => b.score - a.score);

  const matchedArgs = scoredEntries.slice(0, 6);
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

  const nextUsedKeys = bestEntry ? [...usedSet, bestEntry.key].slice(-24) : Array.from(usedSet);
  const priorAiTextsNorm = transcript
    .filter((t) => t.speaker === 'GEMINI')
    .map((t) => normalizeText(t.text))
    .filter(Boolean);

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
    priorAiTextsNorm,
  });

  // Monta réplica simples, natural, coerente com o tema e antirrepetição.
  const plainEntry =
    matchedArgs.find(
      (e) => e.msgScore >= 2 && isNaturalPlainAnswer(e.a) && !wasTextAlreadySaid(e.a, priorAiTextsNorm),
    ) || null;
  const fallbackPool = PIVOT_REPLIES;

  let fallbackReply;
  if (isMetaConfusion) {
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
      const anchor = activeFamily && FAMILY_FALLBACKS[activeFamily] ? FAMILY_FALLBACKS[activeFamily][0] : 'O meu ponto principal é simples: se o animal sente dor e hoje dá pra evitar isso, não faz sentido continuar.';
      fallbackReply = `Deixa eu falar de um jeito mais simples. ${anchor} ${followUp}`;
    }
  } else if (devil) {
    const userNorm = normalizeText(userMessage);
    const devilCandidates = [];
    if (devilThread) {
      if (devilThread.antiespecismoReply && /\b(antiespecis|especis|defesa animal)\b/.test(userNorm)) {
        devilCandidates.push(devilThread.antiespecismoReply);
      }
      devilCandidates.push(...devilThread.turns);
    }
    if (activeFamily && DEVIL_FAMILY_REBUTTALS[activeFamily]) {
      devilCandidates.push(...DEVIL_FAMILY_REBUTTALS[activeFamily]);
    }
    // Só puxa perguntas diretas da base se pertencerem à mesma família do tema, reformulando em 1ª pessoa.
    const sameFamilyEntries = activeFamily
      ? matchedArgs.filter((e) => e.family === activeFamily && !wasTextAlreadySaid(stripEntryCode(e.q), priorAiTextsNorm))
      : [];
    for (const entry of sameFamilyEntries.slice(0, 2)) {
      const qClean = stripEntryCode(entry.q).replace(/\?+$/, '');
      if (qClean.length >= 16) {
        const lowerFirst = qClean.charAt(0).toLowerCase() + qClean.slice(1);
        devilCandidates.push(`Pensa comigo num ponto que ainda me trava: ${lowerFirst}.`);
      }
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
          `Entendo o que você disse sobre "${topic}", mas na vida real isso ainda me parece bem mais difícil de aplicar do que no papel.`,
          'Mesmo com esse argumento, eu continuo achando que a gente cobra perfeição demais de quem só tenta tocar a vida normal.',
          'Ainda não me convenceu: se eu não mudar nada hoje, sinceramente, qual é a diferença real que isso vai fazer amanhã?',
        ],
        priorAiTextsNorm,
        followUpSeed,
      );
      fallbackReply = `${devilFallback || 'Vamos pro ponto principal antes do tempo acabar.'} ${followUp}`;
    }
  } else {
    const coreCandidates = [];
    if (conceptHit) {
      coreCandidates.push(conceptHit.reply, ...(conceptHit.alts || []));
    }
    if (detectedFallacy) {
      coreCandidates.push(detectedFallacy.counter);
    }
    if (plainEntry) {
      const core = trimToConciseReply(plainEntry.a, 220);
      coreCandidates.push(/[.?!…]$/.test(core) ? core : `${core}.`);
    }
    if (bestEntry && FAMILY_FALLBACKS[bestEntry.family]) {
      coreCandidates.push(...FAMILY_FALLBACKS[bestEntry.family]);
    }

    const pickedCore = pickUnusedVariant(coreCandidates, priorAiTextsNorm, 0);
    if (pickedCore) {
      // As respostas do bloco "discordancia-curta" e os pivots já terminam com pergunta.
      fallbackReply = /\?\s*$/.test(pickedCore) ? pickedCore : `${pickedCore} ${followUp}`;
    } else {
      const pivot = pickUnusedVariant(fallbackPool, priorAiTextsNorm, followUpSeed);
      fallbackReply = pivot || fallbackPool[Math.abs(followUpSeed) % fallbackPool.length];
    }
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

export function buildLocalVerdict({ topic, userStance, geminiStance, transcript = [], durationSec = 105 }) {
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
    caption: 'A troca mais intensa desta rodada de 1:45.',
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
        note: `Sustentou o debate em ${userRows.length} falas dentro de 1:45.`,
      },
    ],
    cracks: cracks.slice(0, 3),
    spiciestExchange,
    talkingPoints,
  };
}

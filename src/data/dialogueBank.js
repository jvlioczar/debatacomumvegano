/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Banco de diálogos naturais e conectados entre si (inspirado no mapa de raciocínio
// do Guia Pelos Animais). Todas as falas evitam jargão técnico e tom acusatório:
// soam como duas pessoas conversando com respeito e clareza no dia a dia.

import { CONVERSATION_INTENT_NODES as BASE_INTENT_NODES, EXTRA_DIALOGUE_NODES } from './dialogueScenarios.js';
import {
  DEEP_DIALOGUE_NODES,
  EXTRA_CONVERSATION_INTENTS,
  FAMILY_FOLLOW_UPS,
  FAMILY_LABELS,
  MULTI_POINT_BRIDGES,
  VEGAN_TOPIC_OPENERS,
} from './dialogueScenariosMore.js';
import {
  ADVANCED_DEBATE_NODES,
  ADVANCED_REASONING_RE,
  ADVANCED_SOCRATIC_PROBES,
} from './advancedDebateBank.js';
import { HISTORIA_NODES } from './historiaBank.js';
import { HUMANOS_CONTEXT_NODES } from './humanosContextBank.js';
import { MEGABRAIN_EXTRA_CONTEXTS } from './megabrainContexts.js';
import { MEGABRAIN_SCENARIOS } from './megabrainScenarios.js';
import { POLITICAS_NODES } from './politicasBank.js';

export const CONVERSATION_INTENT_NODES = [...BASE_INTENT_NODES, ...EXTRA_CONVERSATION_INTENTS];
export {
  ADVANCED_DEBATE_NODES,
  ADVANCED_REASONING_RE,
  ADVANCED_SOCRATIC_PROBES,
  FAMILY_FOLLOW_UPS,
  FAMILY_LABELS,
  HISTORIA_NODES,
  HUMANOS_CONTEXT_NODES,
  MULTI_POINT_BRIDGES,
  POLITICAS_NODES,
  VEGAN_TOPIC_OPENERS,
};

export const NATURAL_OPENERS_VEGAN = [
  'Bora conversar com calma sobre isso. Hoje em dia a gente consegue comer bem sem depender de carne, leite ou ovos. O que ainda te faz achar que vale a pena manter esse hábito?',
  'Boa, vamos trocar uma ideia franca. Sem julgar ninguém: qual é o motivo mais forte que você vê para continuar usando animais no prato?',
];

export const NATURAL_BRIDGES = [
  'Entendo o seu ponto, e aí me surge outra dúvida:',
  'Faz sentido pensar por esse lado. Só que olhando um passo além,',
  'Boa observação. Isso geralmente leva para uma outra pergunta:',
  'Justo. Mas pensando com calma sobre o que você disse,',
  'Eu já pensei bem parecido. O que me fez repensar foi outra questão:',
];

export const GENTLE_SHORT_REPLIES = [
  'Sem problema discordar, a ideia aqui é só conversar com calma. Qual parte do que eu falei te pareceu menos convincente?',
  'Tudo bem, não precisa concordar agora. Se você tivesse que escolher um único motivo pro seu lado, qual seria?',
  'Justo você pensar diferente. Me conta um pouco mais: o que pesa mais pra você nessa escolha?',
  'Tranquilo. Olhando de outro jeito: se hoje existisse uma comida com o mesmo gosto e o mesmo preço, sem machucar nenhum animal, você toparia trocar?',
];

/**
 * Cada nó representa um argumento comum e traz:
 * - vegan: respostas completas, naturais e respeitosas (IA defendendo os animais)
 * - critic: respostas em 1ª pessoa e respeitosas (IA fazendo papel contrário)
 * - next: IDs conectados pelo raciocínio real (para manter a conversa coesa e fluida)
 */
const BASE_DIALOGUE_NODES = [
  // ---- FAMÍLIA A: sentir dor, consciência, diferença entre espécies ----
  {
    id: 'A1',
    family: 'A',
    match: /\b(nao sente|nao sentem|nao tem consciencia|sem consciencia|nao sofre|nao sofrem|nao sente dor como)\b/i,
    vegan: [
      'A gente sabe hoje, com bastante segurança, que mamíferos e aves sentem dor, medo e até estresse quando são presos ou machucados. Eles não precisam sentir igualzinho a um humano para a dor ser real. Você acha que um cachorro sente dor de verdade?',
      'Não sentir dor do mesmo jeito que a gente não quer dizer sentir menos. Um bebê também não entende o mundo como um adulto, e mesmo assim ninguém duvida que ele sofre. O que te faz pensar diferente sobre bois, porcos e galinhas?',
    ],
    critic: [
      'Eu não acho que animal é igual a uma pedra, claro que sente algo. Só tenho dúvida se a consciência deles é parecida com a nossa a ponto de merecer o mesmo peso nas nossas decisões. Como você mede essa diferença?',
      'Mesmo reconhecendo que sentem dor, será que não existe uma diferença grande entre a vida de quem planeja o futuro e a de um animal que vive só no presente?',
    ],
    next: ['A2', 'B2', 'A8'],
  },
  {
    id: 'A2',
    family: 'A',
    match: /\b(peixe|peixes|camarao|lagosta|polvo|lula|crustaceo|invertebrado|ostra|mexilhao)\b/i,
    vegan: [
      'Com peixes e polvos, já existem muitos sinais claros de dor e fuga do perigo. Mesmo quando existe alguma dúvida, como em animais bem menores, não parece mais cuidadoso evitar machucar quando a gente tem tanta outra opção?',
      'A gente não precisa saber tudo o que passa na cabeça de um peixe ou de uma lagosta para agir com cautela. Na dúvida real se alguém sente dor ao ser cozido ou sufocado, o mais simples é não correr esse risco. Faz sentido pra você?',
    ],
    critic: [
      'Pra mamíferos eu até acompanho o raciocínio, mas com camarão, ostra ou peixe pequeno fica muito difícil saber se existe algum sofrimento de verdade. Não parece exagero colocar tudo no mesmo balaio?',
      'A gente precisa de algum limite prático na vida. Se até ostra e inseto entrarem na mesma conta de um humano, não fica impossível decidir qualquer coisa?',
    ],
    next: ['A3', 'F7', 'A1'],
  },
  {
    id: 'A3',
    family: 'A',
    match: /\b(onde tracar|onde por o limite|inseto|insetos|bacteria|bacterias|formiga|mosquito|tracar a linha)\b/i,
    vegan: [
      'A linha prática é simples: quando existe sinal de sentir dor e a gente tem escolha fácil, vale evitar. Não precisa ter uma fronteira perfeita com bactérias ou mosquitos pra parar de comer boi, porco e frango. Dá pra começar pelo que é mais claro, não acha?',
      'Não saber exatamente onde termina a linha nunca impediu ninguém de cuidar do que está bem claro na frente. Uma bactéria não tem cérebro nem dor; um porco reconhece o próprio nome e sente medo. Faz diferença olhar assim?',
    ],
    critic: [
      'Eu concordo que uma vaca e uma bactéria são bem diferentes. Só acho que, na prática, cada pessoa acaba traçando essa linha num lugar diferente, e a maioria traça entre os pets e os animais de criação. Por que o meu limite seria menos válido?',
    ],
    next: ['A4', 'H2', 'E1'],
  },
  {
    id: 'A4',
    family: 'A',
    match: /\b(planta|plantas|alface|cenoura|verdura|vegetal|arvore).*(dor|sente|sofre|vida|viva)|(dor|sente|sofre|mata).*(planta|plantas|alface|cenoura)\b/i,
    vegan: [
      'É verdade que plantas são seres vivos e reagem à luz ou a cortes, só que elas não têm cérebro nem nervos para sentir dor ou medo. E olha que curioso: mesmo se a gente quisesse poupar plantas, comer direto vegetais gasta bem menos lavouras do que plantar ração pra criar animais. Você já tinha pensado nessa conta?',
      'Reagir ao ambiente é diferente de sentir dor. Um alarme também reage quando a porta abre, mas não sofre. Ainda assim, como boa parte da plantação vai virar ração de gado, deixar de comer carne acaba salvando muito mais plantas também.',
    ],
    critic: [
      'Entendo que plantas não tenham cérebro igual ao nosso. Mas se toda vida tenta continuar viva, eu ainda fico na dúvida se a nossa preferência por animais não vem só de eles parecerem mais com a gente.',
      'Mesmo se a soja for pra ração, nas plantações de verduras também morrem muitos bichos pequenos na colheita. No fim, comer qualquer coisa parece envolver alguma perda.',
    ],
    next: ['A3', 'H2', 'H1'],
  },
  {
    id: 'A8',
    family: 'A',
    match: /\b(sao so animais|so um animal|so um bicho|humanos? (sao )?superiores?|valemos? mais|inteligencia|racional|nao pensam?|nao sao pessoas|nao tem alma)\b/i,
    vegan: [
      'Entendo por que a maioria de nós cresceu ouvindo que humanos são outra categoria. Só que, quando a gente para pra pensar, não é fazer conta ou escrever livros que faz a dor importar. Um bebê ou alguém com deficiência também não tem esse raciocínio, e a gente protege do mesmo jeito. O que você acha que faz uma dor contar?',
      'Você não precisa achar que um porco e uma pessoa são idênticos em tudo pra reconhecer que nenhum dos dois quer sofrer. Um cachorro tem inteligência parecida com a de um porco, e mesmo assim a gente trata os dois de jeitos completamente opostos. Por quê?',
    ],
    critic: [
      'Eu não quero ser cruel com nenhum animal, mas na vida real eu dou prioridade pros humanos porque dividimos laços, leis e responsabilidades. Pra você, então, um boi e uma pessoa têm exatamente o mesmo peso?',
      'Quase todo mundo salvaria um humano antes de um cachorro numa emergência. Se existe essa diferença na prática, por que ela desapareceria completamente fora da emergência?',
    ],
    next: ['A13', 'F1', 'E1'],
  },
  {
    id: 'A13',
    family: 'A',
    match: /\b(humanos vem primeiro|humanos primeiro|amo animais mas|amo os animais|gosto de bichos? mas|priorizar os nossos|respeito os animais mas)\b/i,
    vegan: [
      'Dá pra cuidar de humanos e ainda assim não machucar animais sem precisar. Não é uma disputa de escolher um ou outro: o arroz e o feijão que deixam um porco vivo também alimentam bem a gente. Como você vê essa diferença entre priorizar numa emergência e escolher no almoço?',
      'Faz todo sentido amar a própria família e colocar humanos em primeiro lugar numa crise. No dia a dia do mercado, porém, a escolha não é entre salvar uma pessoa ou um boi, é só escolher o que colocar no prato. Faz sentido separar os dois casos?',
    ],
    critic: [
      'Gosto muito de animais e trato bem meus pets, só que quando falo de comida eu sempre acabo pensando primeiro em quem está perto de mim: praticidade, custo e família. É errado priorizar assim?',
    ],
    next: ['F1', 'B1', 'E10'],
  },

  // ---- FAMÍLIA B: abate humanitário, leite, ovos, vida boa ----
  {
    id: 'B1',
    family: 'B',
    match: /\b(abate humanitario|abatedouro|matar sem dor|indolor|morte rapida|morre rapido|nao sofre na hora|bem estar)\b/i,
    vegan: [
      'Eu entendo que a intenção de reduzir a dor antes importa muito mais do que não ligar pra isso. Só fica uma dúvida: "humanitário" descreve o jeito de matar, mas não explica por que a gente precisa tirar uma vida jovem e saudável quando tem comida fácil no mercado. Se fosse com um cachorro saudável e sem dor, você acharia tranquilo?',
      'Mesmo quando tentam fazer rápido, a prática em escala gigante quase nunca sai sem medo e sem falha. E mesmo no cenário ideal, o animal ainda perde quase toda a vida que teria pela frente. Pra você, isso não conta como um dano?',
    ],
    critic: [
      'Concordo que na criação industrial existe muita coisa errada. Mas se um sítio pequeno cria o animal solto, com cuidado, e evita dor no final, eu ainda acho bem diferente de crueldade. Pra você não existe nenhum meio-termo?',
      'Eu penso que cobrar o fim total de qualquer criação é muito distante da realidade. Melhorar as regras de bem-estar agora não ajuda muito mais animais de verdade?',
    ],
    next: ['B4', 'B2', 'B5'],
  },
  {
    id: 'B2',
    family: 'B',
    match: /\b(matar sem dor|nao e dano|sem sofrimento nao|nao sabe que vai morrer|vida curta)\b/i,
    vegan: [
      'Faz sentido perguntar isso, porque a dor física é o que mais salta aos olhos. Mas se alguém morresse dormindo hoje, jovem e sem dor nenhuma, a gente ainda diria que foi uma perda grande porque tirou tudo o que ela poderia viver. Com um animal saudável, não acontece algo parecido?',
      'O animal pode não planejar a semana que vem, mas ainda gosta de tomar sol, comer e estar com os outros. Encerrar isso antes da hora continua tirando algo bom dele, mesmo sem dor na hora.',
    ],
    critic: [
      'Eu consigo ver a diferença entre uma pessoa que faz planos pro futuro e um animal que vive só o momento. Se ele teve dias bons e não sentiu medo no fim, sinceramente ainda me parece bem aceitável.',
    ],
    next: ['B3', 'B7', 'A13'],
  },
  {
    id: 'B4',
    family: 'B',
    match: /\b(caipira|solto|solta|pasto|sitio pequeno|fazenda pequena|feliz|bem cuidado|produtor local|organico)\b/i,
    vegan: [
      'Quem escolhe um produtor menor já mostra que se importa com o jeito que o animal vive, e isso conta muito. O ponto chato é que mesmo o gado de pasto e a galinha caipira continuam indo pro mesmo abatedouro jovens quando deixam de dar lucro. No fundo, o final da história muda muito pouco.',
      'Um espaço maior melhora bastante o dia a dia do bicho, sem dúvida. Mas a gente continua decidindo quando ele nasce, quem é separado da mãe e quando a vida acaba. E quase toda a carne vendida no mercado nem vem desses sítios menores.',
    ],
    critic: [
      'Eu entendo que a maioria do mercado vem da grande indústria. Só que se eu compro de um produtor pequeno que trata bem os animais, eu sinto que estou fazendo a minha parte melhor do que ignorar tudo.',
    ],
    next: ['B5', 'B1', 'E10'],
  },
  {
    id: 'B5',
    family: 'B',
    match: /\b(leite|laticinio|queijo|manteiga|vaca|bezerro|ovo|ovos|galinha|pintinho|poedeira)\b/i,
    vegan: [
      'Muita gente fica surpresa com isso, porque no papel parece que tirar leite ou ovo não machuca ninguém. Na prática, pra vaca dar leite ela precisa ter filhotes o tempo todo, o bezerro é afastado logo cedo e a vaca também vai pro abate quando produz menos. Com ovos, os pintinhos machos costumam ser descartados logo ao nascer. Dá pra ver como tudo está ligado?',
      'A gente não costuma ligar o queijo ou o ovo ao abate porque a embalagem esconde essa parte. Mas quando a produção cai, a vaca e a galinha acabam tendo o mesmo destino dos animais de corte.',
    ],
    critic: [
      'Na grande indústria eu também não gosto de saber disso. Mas se um vizinho tem umas galinhas no quintal e recolhe os ovos sem matar ninguém, qual seria o dano ali?',
      'Queijo, leite e ovo fazem parte do café da manhã de milhões de famílias simples. Cortar isso também não deixa o dia a dia bem mais complicado?',
    ],
    next: ['B4', 'B1', 'J1'],
  },
  {
    id: 'B7',
    family: 'B',
    match: /\b(nem existiria|nem ia nascer|deixar de nascer|melhor viver pouco|extincao|sumiriam)\b/i,
    vegan: [
      'É uma dúvida bem interessante. Só que a gente não deve uma vida a quem ainda nem existe, do mesmo jeito que não é injusto um casal decidir não ter mais filhos. E quando a criação existe só pra mandar o animal pro abate jovem, o argumento de "dar a chance de viver" perde um pouco o sentido.',
      'As espécies domésticas não precisariam sumir de uma vez; os animais que já estão aqui podem viver em santuários até ficarem velhos. A gente só deixaria de gerar milhões novos toda semana pra esse ciclo.',
    ],
    critic: [
      'Se todo mundo parasse de criar bois e galinhas, essas raças praticamente sumiriam da paisagem. Você não acha estranho dizer que proteger os animais leva ao fim deles?',
    ],
    next: ['B2', 'B1', 'K1'],
  },

  // ---- FAMÍLIA C: natureza, biologia, leões, cadeia alimentar ----
  {
    id: 'C1',
    family: 'C',
    match: /\b(e natural|eh natural|faz parte da natureza|natural comer|ciclo da vida|sempre comemos por instinto)\b/i,
    vegan: [
      'É verdade que o ser humano come carne há muito tempo. Mas olha que curioso: a natureza também tem doença, frio e violência, e a gente usa remédio, roupa e casa sem achar isso errado. Além disso, comprar uma bandeja de frango de granja no mercado não tem quase nada de natural. Faz sentido separar o que é natural do que é justo hoje?',
      'Muita coisa que a gente faz todo dia não é natural, como tomar vacina ou falar pelo celular, e ainda bem! O que importa não é se já acontecia antes, mas se hoje a gente consegue viver bem causando menos dor.',
    ],
    critic: [
      'Eu sei que a gente já mudou muita coisa com tecnologia, mas comer carne resolve a nutrição, o gosto e a rotina há milênios. Por que uma mudança tão antiga teria que ser cortada de uma vez?',
      'Talvez a gente não precise copiar tudo da natureza, mas também dá pra perguntar se não estamos exagerando ao querer sair de algo tão básico da nossa biologia.',
    ],
    next: ['C2', 'C4', 'G1'],
  },
  {
    id: 'C2',
    family: 'C',
    match: /\b(canino|caninos|dente|dentes|onivoro|onivoros|anatomia|intestino|evoluiu|evolucao)\b/i,
    vegan: [
      'Sim, somos onívoros, e na verdade isso é uma ótima notícia: quer dizer que o nosso corpo consegue viver muito bem só com plantas. Conseguir digerir alguma coisa não obriga a gente a comer. Você concorda que poder fazer algo é diferente de precisar fazer?',
      'Nossa biologia dá várias possibilidades pra gente, e hoje com comida variada no mercado dá pra escolher a opção que machuca menos. A gente não precisa decidir a vida inteira só pelo formato dos dentes.',
    ],
    critic: [
      'Ser onívoro mostra que o nosso corpo foi feito pra aproveitar os dois lados. Se comer um pouco de carne já faz parte desse pacote, por que eu teria que restringir minha dieta só pra um lado?',
    ],
    next: ['G1', 'G4', 'C1'],
  },
  {
    id: 'C5',
    family: 'C',
    match: /\b(leao|leoes|predador|predadores|tigre|lobo|tubarao|cadeia alimentar|topo da cadeia|zebra)\b/i,
    vegan: [
      'Faz sentido lembrar da cadeia alimentar, mas um leão não tem supermercado nem consegue escolher o que comer sem morrer de fome. A gente tem escolha fácil, além de entender o que é dor e justiça. E na prática, a gente nunca usa leões como modelo pra decidir como tratar as pessoas, não é?',
      'Ninguém cobra de um tigre que ele mude a dieta, porque ele não tem opção. Nós temos arroz, feijão, legumes e mercado na esquina. Isso muda bastante a conversa.',
    ],
    critic: [
      'Eu entendo que o leão não tem mercado. Ainda assim, parece um pouco estranho cobrar do ser humano que ele abra mão de algo que o resto da natureza inteira faz pra sobreviver.',
    ],
    next: ['C1', 'C2', 'N1'],
  },

  // ---- FAMÍLIA D: tradição, cultura, lei, religião ----
  {
    id: 'D1',
    family: 'D',
    match: /\b(sempre foi|sempre fizemos|todo mundo come|todo mundo faz|tradicao|cultura|churrasco|familia|costume|receita|avo|religiao|biblia)\b/i,
    vegan: [
      'Eu entendo o carinho que existe em volta de um churrasco ou de uma receita de família, e ninguém quer tirar esse momento de vocês. O ponto é que a reunião e o afeto continuam iguais mesmo quando a gente troca o que vai pro prato. Costumes já mudaram muitas vezes quando a gente percebeu que machucavam demais, não acha?',
      'A nossa cultura é muito viva e muda o tempo todo. Dá pra respeitar a história de quem veio antes e, hoje que temos opções gostosas e fáceis, escolher um jeito mais gentil de manter a mesa cheia.',
    ],
    critic: [
      'Não é só a comida: pra muita gente, o churrasco de domingo e a culinária local são parte da identidade e da família. Quando alguém diz que tudo isso é errado, soa como desrespeito às pessoas comuns.',
      'Tradições mudam com o tempo, mas sempre aos poucos e sem pressão. Tentar convencer todo mundo a cortar de vez pode acabar afastando gente que até diminuiria o consumo.',
    ],
    next: ['D7', 'E1', 'J6'],
  },
  {
    id: 'D9',
    family: 'D',
    match: /\b(lei|leis|legal|ilegal|crime|legislacao|governo|constituicao|permitido|proibido|limite e a lei)\b/i,
    vegan: [
      'Entendo por que a lei parece um limite seguro no dia a dia. Só que, pensando juntos, várias regras antigas já foram bem injustas até a sociedade perceber e mudar. Hoje a lei protege cachorro e gato de maus-tratos, mas deixa passar quase tudo com boi e galinha. Será que a lei sozinha dá conta de dizer o que é justo?',
      'A lei costuma acompanhar o que as pessoas já mudaram na cabeça, e não o contrário. Se todo mundo esperasse só pela lei pra agir com cuidado, quase nenhuma injustiça do passado teria acabado.',
    ],
    critic: [
      'Eu entendo que leis mudam, só que a gente vive em sociedade justamente porque precisa de regras comuns aprovadas por todo mundo. Cada pessoa cobrar do vizinho o que ainda é permitido pode virar briga sem fim.',
    ],
    next: ['E2', 'E3', 'E1'],
  },

  // ---- FAMÍLIA E: escolha pessoal, relativismo, indiferença ----
  {
    id: 'E1',
    family: 'E',
    match: /\b(escolha pessoal|minha escolha|minha opiniao|cada um faz|nao imponha|respeita minha|ninguem manda|liberdade|minha vida)\b/i,
    vegan: [
      'Eu concordo que ninguém gosta de levar sermão nem sentir que estão mandando no prato dela. Só fica uma dúvida sincera: quando uma escolha afeta só quem decide, é liberdade total; mas quando existe alguém que sai machucado, como um animal no fim da cadeia, essa parte também não merece entrar na conversa?',
      'É ótimo que cada pessoa possa decidir a própria vida sem pressão agressiva. O único ponto é que, no caso da comida animal, tem um terceiro ser vivo nessa conta que não conseguiu escolher.',
    ],
    critic: [
      'Eu respeito quem escolhe ser vegano, mas prefiro que cada um cuide do próprio prato. Ninguém precisa concordar com a mesma régua moral sobre comida.',
    ],
    next: ['E3', 'E10', 'E15'],
  },
  {
    id: 'E3',
    family: 'E',
    match: /\b(moral e relativa|relativo|relativa|relativismo|cada um tem sua verdade|quem disse o que e certo|nao existe certo ou errado|subjetivo|opiniao nao ciencia)\b/i,
    vegan: [
      'Quase ninguém leva essa ideia até o fim na prática. Preferir sorvete de chocolate ou de creme é gosto pessoal; fazer alguém sofrer sem precisar é bem diferente. Você não acharia estranho se alguém dissesse que roubar ou maltratar um cachorro é só uma questão de opinião?',
      'Se cada um pudesse inventar a própria regra do que é certo, a gente perderia qualquer base pra se proteger de violência ou injustiça. No fundo, todos nós concordamos que evitar dor sem motivo faz sentido.',
    ],
    critic: [
      'Claro que para violência contra humanos todo mundo concorda rápido. O problema é que sobre alimentação animal não existe esse mesmo acordo na sociedade, então parece natural cada um ter sua visão.',
    ],
    next: ['E1', 'E15', 'D9'],
  },
  {
    id: 'E10',
    family: 'E',
    match: /\b(ninguem e perfeito|faco o que posso|como pouca carne|reduzir ja|estou tentando|aos poucos|menos carne)\b/i,
    vegan: [
      'Reduzir já faz uma diferença real e é um passo bem honesto, ninguém precisa virar perfeito da noite pro dia. A única coisa boa de lembrar é que, se a gente já percebe que evitar dor vale a pena, vale continuar caminhando no seu ritmo em vez de estacionar.',
      'Que bom que você já pensa nisso e diminui quando dá. A conversa não é pra cobrar perfeição, só pra olhar se não existe mais uma troca simples que já caberia na sua rotina.',
    ],
    critic: [
      'Eu acho que reduzir já resolve boa parte do problema e é muito mais sustentável do que cobrar uma mudança radical de todo mundo.',
    ],
    next: ['E15', 'J1', 'K1'],
  },
  {
    id: 'E15',
    family: 'E',
    match: /\b(nao me importo|nao ligo|to nem ai|nao vou mudar|tanto faz|nao quero saber|sei que e errado|problema deles|nao e problema meu|te admiro mas)\b/i,
    vegan: [
      'Agradeço a sinceridade. A distância entre saber que algo machuca e mudar um hábito é muito humana, e muita gente já passou exatamente por aí antes de dar um primeiro passo pequeno. O que mais te trava ou faz parecer que não vale o esforço hoje?',
      'Eu entendo quando alguém cansa do assunto ou prefere não pensar nisso agora. Só vale notar com calma: dizer "não ligo" não resolve se algo é justo ou não. Se alguém usasse essa mesma frase pra ignorar um problema que afeta você, soaria certo?',
    ],
    critic: [
      'Sendo bem sincero, no dia a dia corrido eu já tenho tanta coisa pra resolver que acabo não colocando isso como prioridade agora.',
    ],
    next: ['J1', 'K1', 'E10'],
  },

  // ---- FAMÍLIA F: casos extremos, ilha deserta, incêndio ----
  {
    id: 'F1',
    family: 'F',
    match: /\b(ilha deserta|naufragio|apocalipse|morrendo de fome|sobrevivencia extrema|se afogando|incendio|cao e uma crianca|crianca e um cachorro|caso extremo)\b/i,
    vegan: [
      'Em uma emergência de vida ou morte, quase qualquer escolha vira desespero pra sobreviver ou salvar quem a gente ama. Eu provavelmente faria o mesmo numa ilha deserta! Só que a nossa rotina não é uma ilha deserta: a gente tem mercado cheio e comida fácil. Dá pra ver por que um caso extremo não vira regra pro almoço de terça?',
      'Salvar uma criança antes de um cachorro num incêndio é uma escolha triste e compreensível. O alívio é que no dia a dia a gente não precisa escolher entre um ou outro, pode respeitar os dois.',
    ],
    critic: [
      'Eu sei que a vida normal não é uma ilha deserta. Só uso esse exemplo pra testar se essa regra de não comer animais é absoluta ou se admite bom senso quando aperta.',
    ],
    next: ['A13', 'E1', 'G1'],
  },

  // ---- FAMÍLIA G: saúde, proteína, B12, ferro, atletas ----
  {
    id: 'G1',
    family: 'G',
    match: /\b(proteina|b12|ferro|calcio|zinco|vitamina|saude|saudavel|anemia|fraqueza|fraco|palido|atleta|academia|musculo|necessario para sobreviver|meu corpo nao)\b/i,
    vegan: [
      'Essa dúvida é super comum e faz sentido se preocupar com a saúde. Hoje a gente já sabe que dá pra ter proteína e força com comida bem simples do Brasil: arroz, feijão, lentilha, amendoim e soja. E a vitamina B12 vem de bactérias, inclusive muita criação de gado também suplementa. Você já tentou olhar algum exame ou prato simples sem carne?',
      'Dá pra comer mal sendo vegano assim como dá pra comer mal comendo carne todo dia. Com um prato colorido e atenção básica à B12, até atletas de alto nível treinam e rendem muito bem sem produto animal.',
    ],
    critic: [
      'Eu sei que com nutricionista e planejamento funciona. A minha dúvida é mais prática: pra quem trabalha fora o dia inteiro e não tem tempo, não é bem mais fácil garantir tudo comendo um pouco de tudo?',
      'Já vi gente que tentou ficar vegana e acabou ficando cansada ou voltando atrás por orientação médica. Cada corpo responde de um jeito, não acha?',
    ],
    next: ['G4', 'J1', 'M1'],
  },
  {
    id: 'G4',
    family: 'G',
    match: /\b(suplement|suplemento|capsula|b12 nao e natural|precisa de vitamina)\b/i,
    vegan: [
      'É verdade que suplementar B12 não parece muito "natural" à primeira vista. Mas a gente já toma vitamina D quando pega pouco sol, usa sal com iodo e até o gado confinado recebe B12 na ração. Tomar uma cápsula baratinha por semana é bem mais simples do que manter animais em criação, não acha?',
    ],
    critic: [
      'Mesmo que funcione, depender de suplemento ainda dá a sensação de que falta algo natural na dieta. Pra muita gente isso pesa na hora de decidir.',
    ],
    next: ['C1', 'G1', 'J1'],
  },

  // ---- FAMÍLIA H: meio ambiente, soja, desmatamento, colheita ----
  {
    id: 'H1',
    family: 'H',
    match: /\b(soja|amazonia|desmatamento|desmata|pasto|pastagem|sustentavel|metano|clima|agua|colheita|ratos?|monocultura)\b/i,
    vegan: [
      'Esse é um mito bem comum! A maior parte da soja plantada no mundo nem vira tofu ou leite vegetal, ela vira ração pro gado, frango e porco. E na Amazônia, o pasto ainda ocupa a maior parte das áreas desmatadas. Comer plantas direto acaba usando muito menos terra e menos lavouras.',
      'Na colheita de grãos infelizmente ainda morrem bichos pequenos, e é um problema real que precisamos melhorar. Só que como os animais de corte comem quilos de ração pra cada quilo de carne, cortar a carne reduz até as mortes na colheita.',
    ],
    critic: [
      'Mesmo com o peso da pecuária, a agricultura vegetal em larga escala também usa água, veneno e desmata. Será que melhorar a forma de produzir não ajudaria mais do que acabar com a carne?',
    ],
    next: ['H2', 'E10', 'K1'],
  },
  {
    id: 'H2',
    family: 'H',
    match: /\b(colheita mata|tambem matam?|nao e 100%|nao zera|perfeito|impossivel evitar|nenhuma dieta)\b/i,
    vegan: [
      'Ninguém consegue viver sem causar nenhum dano, e tudo bem reconhecer isso. Só que existe uma diferença enorme entre machucar sem querer numa colheita e mandar criar e abater um animal de propósito. A gente continua usando cinto de segurança mesmo sabendo que ainda existem acidentes, né?',
      'O objetivo não é zerar cem por cento do sofrimento do mundo de um dia pro outro, é evitar a parte maior e mais fácil de mudar no nosso dia a dia.',
    ],
    critic: [
      'Justo, eu também não acho que ninguém precisa ser perfeito. Por isso mesmo eu prefiro pensar em equilíbrio e redução do que em regras rígidas demais.',
    ],
    next: ['E10', 'L1', 'K1'],
  },

  // ---- FAMÍLIA I: testes em animais, couro, rodeio, entretenimento ----
  {
    id: 'I1',
    family: 'I',
    match: /\b(teste|testes|remedio|vacina|medicina|laboratorio|cura|doenca|ciencia|pesquisa)\b/i,
    vegan: [
      'Na saúde humana a gente lida com situações difíceis, onde nem sempre existe alternativa pronta hoje. Já no prato do dia a dia ou no cosmético a troca é bem simples e imediata. Não faz sentido a gente diferenciar o que ainda não tem substituto fácil daquilo que já está pronto no mercado?',
      'Mesmo na ciência muita pesquisa já usa culturas de células e modelos de computador que evitam animais. E a gente não precisa esperar resolver toda a medicina pra parar de causar dor à toa na comida.',
    ],
    critic: [
      'Se você mesmo admite que na medicina ainda pode ser necessário hoje, então já concordamos que em casos sérios existe uma exceção real?',
    ],
    next: ['F1', 'A13', 'I20'],
  },
  {
    id: 'I20',
    family: 'I',
    match: /\b(couro|la|seda|pele|circo|rodeio|vaquejada|tourada|zoologico|aquario|caca|pesca|cosmetico|maquiagem)\b/i,
    vegan: [
      'No fundo é o mesmo cuidado fora do prato: diversão, moda ou estética duram pouco, mas o animal não escolheu participar. Hoje já temos tecidos ótimos sem couro, festas incríveis sem rodeio e cosméticos feitos sem testar em bichos. Você sente que faria tanta falta assim?',
    ],
    critic: [
      'Muitos produtos como couro aproveitam algo que já iria sobrar, e festas tradicionais movem cidades inteiras. Não dá pra jogar tudo isso fora sem pensar no impacto pras pessoas.',
    ],
    next: ['D1', 'D9', 'E1'],
  },

  // ---- FAMÍLIA J: preço, tempo, sabor, praticidade ----
  {
    id: 'J1',
    family: 'J',
    match: /\b(caro|cara|elitista|elite|rico|pobre|dinheiro|preco|orcamento|acessivel|tempo|dificil|comer fora|viajar|festa)\b/i,
    vegan: [
      'Os produtos prontos que imitam carne pesam no bolso mesmo, eu concordo. Mas o básico do dia a dia brasileiro (arroz, feijão, legumes, fruta e proteína de soja) costuma sair bem mais barato que carne. E quem tem uma rotina muito corrida pode ir trocando aos poucos, dentro da própria realidade.',
      'Comer fora ou viajar às vezes dá mais trabalho, é verdade. Ainda assim, cada pessoa consegue fazer o possível onde mora sem precisar de loja cara nem receita complicada.',
    ],
    critic: [
      'Arroz e feijão são baratos, mas nem todo mundo tem tempo de cozinhar todo dia ou variedade acessível no bairro. É importante não cobrar igual de quem vive com a rotina apertada.',
    ],
    next: ['J6', 'E10', 'J7'],
  },
  {
    id: 'J6',
    family: 'J',
    match: /\b(gostoso|gostosa|sabor|prazer|delicia|picanha|bacon|amo carne|adoro queijo|vontade|saudade|churrasco gostoso)\b/i,
    vegan: [
      'Quase todo mundo que parou de comer carne também gostava muito do sabor! Ninguém precisa fingir que carne não é gostosa. A pergunta sincera que fica é só esta: um prazer que dura alguns minutos na refeição deveria valer mais do que a vida de um animal?',
      'Dá pra fazer pratos bem temperados e saborosos sem carne, e com o tempo o paladar vai se adaptando fácil. O gosto importa, claro, só não parece maior do que a dor de outro ser.',
    ],
    critic: [
      'Eu gosto demais do sabor e dos momentos à mesa pra abrir mão agora. Acho que comida não é só combustível, é prazer também.',
    ],
    next: ['E15', 'D1', 'B1'],
  },

  // ---- FAMÍLIA K: impacto individual, já está morto, sistema/capitalismo ----
  {
    id: 'K1',
    family: 'K',
    match: /\b(um so|uma pessoa|nao muda nada|nao faz diferenca|gota no oceano|inutil|ja esta morto|ja morreu|nao fui eu que matei|eu nao mato|so compro|so como|sistema|capitalismo|industria|grandes empresas)\b/i,
    vegan: [
      'É verdade que uma compra sozinha não fecha um abatedouro. Mas quando você paga por aquele pedaço que já está na prateleira, a loja repõe com o próximo animal. Toda mudança grande (como reciclar ou votar) começa com gente comum fazendo a sua parte enquanto também cobra leis melhores.',
      'Faz sentido olhar pras grandes empresas e pros governos, e a gente devia cobrar deles mesmo. Só que oferta e procura andam juntas: quando mais gente reduz ou troca no mercado, as opções sem carne crescem rápido.',
    ],
    critic: [
      'Eu continuo achando que cobrar leis e responsabilidade das grandes indústrias muda muito mais do que colocar toda a culpa no prato do consumidor comum.',
    ],
    next: ['E10', 'D9', 'E1'],
  },

  // ---- FAMÍLIA L: tom dos ativistas, hipocrisia, comparações ----
  {
    id: 'L1',
    family: 'L',
    match: /\b(chato|chatos|arrogante|militante|extremista|radical|seita|hipocrita|hipocrisia|seu celular|seu carro|mimimi|caga regra|ofensivo|escravidao|holocausto|comer o dobro)\b/i,
    vegan: [
      'Concordo totalmente que sermão e grosseria só afastam as pessoas, e tem gente sem paciência em qualquer grupo. Mesmo assim, o jeito de alguém falar não muda o que acontece com os animais. Vamos deixar de lado o tom de alguns ativistas e olhar só pra ideia com calma?',
      'Ninguém precisa ser perfeito pra ter uma conversa honesta sobre um problema. Apontar o celular ou o erro de outra pessoa pode render uma piada rápida, mas não responde se vale evitar sofrimento quando a gente pode.',
    ],
    critic: [
      'Mesmo que a ideia tenha pontos bons, a verdade é que o jeito agressivo de muita gente falar faz a maioria fechar a porta antes mesmo de ouvir.',
    ],
    next: ['H2', 'E1', 'E10'],
  },

  // ---- FAMÍLIA M: ex-vegano, desistência ----
  {
    id: 'M1',
    family: 'M',
    match: /\b(ex vegano|ex vegana|fui vegano|fui vegana|desisti|parei de ser|passei mal|me senti mal|medico mandou)\b/i,
    vegan: [
      'Passar mal é coisa séria e você fez bem em cuidar da saúde primeiro. Muitas vezes isso acontece por pouca caloria, falta de ferro ou B12 baixa, e dá pra investigar com calma com um profissional antes de concluir que não funciona pra ninguém. Hoje você conseguiu descobrir o que faltava?',
    ],
    critic: [
      'Histórias assim deixam muita gente receosa mesmo. Nem sempre dá pra dizer que foi só falta de planejamento quando a pessoa seguiu tudo direito e ainda se sentiu mal.',
    ],
    next: ['G1', 'G4', 'E10'],
  },

  // ---- FAMÍLIA N: animais selvagens ----
  {
    id: 'N1',
    family: 'N',
    match: /\b(selvagem|selvagens|floresta|ecossistema|sofrimento selvagem|interferir na natureza|equilibrio|superpopulacao|natureza e justa|selecao natural|vida selvagem)\b/i,
    vegan: [
      'A gente costuma ver só os bichos bonitos nos documentários, mas a vida selvagem é muito dura: a maioria dos filhotes sofre com fome, frio e doença. Ninguém propõe sair mexendo em tudo sem cuidado; a ideia é pesquisar antes e ajudar onde já sabemos que funciona, como vacinas para animais livres. O que você acha dessa abordagem aos poucos?',
      'Mesmo sendo um desafio bem grande e cheio de cuidados ecológicos, reconhecer que a natureza não é sempre gentil já ajuda a gente a olhar com mais empatia para quem vive fora das fazendas.',
    ],
    critic: [
      'Eu defendo não explorar animais, mas cuidar de animais selvagens já me parece outra pauta: não fomos nós que causamos o sofrimento na natureza, e interferir demais pode causar desequilíbrio pior. Como decidir onde agir sem estragar tudo?',
      'Mesmo com boa intenção e estudo, ecossistemas são cheios de surpresas. Quando a gente mexe numa espécie, outras podem sair prejudicadas. Você confiaria que já sabemos evitar esses riscos?',
    ],
    next: ['A1', 'F1', 'E1'],
  },
];

export const DIALOGUE_NODES = [
  ...BASE_DIALOGUE_NODES,
  ...EXTRA_DIALOGUE_NODES,
  ...DEEP_DIALOGUE_NODES,
  ...POLITICAS_NODES,
  ...MEGABRAIN_EXTRA_CONTEXTS,
  ...MEGABRAIN_SCENARIOS,
  ...ADVANCED_DEBATE_NODES,
  ...HUMANOS_CONTEXT_NODES,
  ...HISTORIA_NODES,
];


/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Expansão do superbanco de cenários para debates reais em português do Brasil.
// Cobre intenções conversacionais (saudação, concordância, frustração, humor,
// perguntas sobre a IA, pedidos de dica, fontes) e mais de 60 argumentos extras
// das famílias A–N para que praticamente qualquer fala receba uma resposta natural,
// conectada e sem tom acusatório ou jargão técnico.

export const CONVERSATION_INTENT_NODES = [
  {
    id: 'INT_GREET',
    intent: true,
    match: /^(oi+|ola+|e ai|eae|opa|salve|bom dia|boa tarde|boa noite|tudo bem|td bem|beleza|fala|bora|comecar)(?:\s+(?:tudo bem|td bem|beleza|amigo|amiga|pessoal|ia|bot|vegano|vegana))?$/i,
    vegan: [
      'Oi! Tudo ótimo por aqui, vamos trocar uma ideia com calma. Sobre esse tema, o que mais pesa na sua visão hoje?',
      'Olá! Bom conversar com você. Sem pressa e sem julgamento: qual é o seu ponto principal sobre esse assunto?',
    ],
    critic: [
      'Oi! Bora conversar de boa. Eu estou no papel de quem questiona seu ponto: qual é o seu argumento mais forte para começar?',
      'Olá! Tudo certo. Pode mandar sua ideia principal que eu vou trazer as dúvidas mais comuns de quem pensa diferente.',
    ],
    next: ['E1', 'D1', 'G1'],
  },
  {
    id: 'INT_ABOUT_AI',
    intent: true,
    match: /\b(voce e vegan\w*|vc e vegan\w*|voce come carne|vc come carne|voce e uma ia|vc e uma ia|vc e robo|voce e robo|voce sente dor|quem te criou|qual (?:o )?seu nome|voce e human\w*|voce e real)\b/i,
    vegan: [
      'Eu sou uma inteligência artificial feita para conversar sobre ética animal com calma e clareza. Não como nada e não sinto dor, mas estou aqui defendendo o ponto de vista de poupar quem sente. E você, o que te trouxe pra essa conversa?',
      'Sou só uma IA simulando esse debate com você, então não tenho prato nem rotina de compras. A ideia aqui é testar argumentos de verdade: qual dúvida você acha mais difícil de responder?',
    ],
    critic: [
      'Sou uma IA fazendo o papel de quem traz objeções reais do dia a dia pra você treinar seus argumentos. Pode mandar sua resposta como se estivesse falando com um amigo curioso!',
    ],
    next: ['E1', 'A1', 'J1'],
  },
  {
    id: 'INT_CONCEDE',
    intent: true,
    match: /(?<!\bnao )(?<!\bnem )(?<!\bnunca )\b(faz sentido|tem razao|voce tem razao|verdade|boa pergunta|nunca tinha pensado|pensando bem|interessante|concordo|me convenceu|ponto bom|bom ponto|vou pensar|talvez voce tenha|realmente|justo|ta certo|e verdade mesmo|nao tinha parado pra pensar)\b/i,
    vegan: [
      'Que bom ouvir isso! Muita gente só precisava parar dois minutos sem pressão para enxergar por esse lado. E pensando com sinceridade: qual seria a parte mais difícil de mudar na sua rotina se você quisesse tentar?',
      'Fico feliz que o ponto tenha feito sentido. Não precisa resolver tudo hoje nem virar perfeito de uma vez: na sua vida real, existe alguma troca pequena que já pareceria fácil pra você?',
    ],
    critic: [
      'Olha, você apresentou um argumento bem claro e honesto. Mesmo assim, na vida prática, o que mais costuma segurar quem já concorda em teoria é rotina, família e hábito. Como você ajuda alguém a dar o primeiro passo?',
      'Bom ponto, dá para ver coerência no que você disse. Se a gente estivesse encerrando a conversa agora, qual pequena mudança real você sugeriria para alguém que começou a concordar?',
    ],
    next: ['E10', 'J1', 'G1'],
  },
  {
    id: 'INT_HOW_TO_START',
    intent: true,
    match: /\b(como comecar|como virar vegan\w*|quero tentar|receita|receitas|o que comer|cafe da manha|almoco|jantar|substituir|substituto|dica|dicas|por onde comecar|passo a passo)\b/i,
    vegan: [
      'O jeito mais leve é começar pelo que você já conhece: arroz, feijão, macarrão com molho de tomate, pão na chapa com pasta de amendoim, tapioca e frutas. Testar uma ou duas refeições sem carne por semana já tira a pressão. Qual refeição você acha mais fácil de adaptar primeiro?',
      'Ninguém precisa comprar nada caro nem decorar receita difícil. Dá pra começar trocando o leite de um café, ou fazendo um feijão bem temperado com legumes e banana da terra. Quer testar uma ideia simples pro almoço?',
    ],
    critic: [
      'Ter receitas fáceis e baratas ajuda bastante mesmo. A dúvida de quem ouve isso é se dá pra manter fora de casa, no trabalho e no fim de semana sem ficar cansado de repetir sempre os mesmos pratos.',
    ],
    next: ['J1', 'G1', 'E10'],
  },
  {
    id: 'INT_FEEL_JUDGED',
    intent: true,
    match: /\b(me julg\w*|ta me acus\w*|me acus\w*|me chamando de assassino|para de me atac\w*|me senti atacad\w*|agressiv\w*|sermao|cala a boca|que saco|que chato|chega disso|nao me obriga|para de me cobrar)\b/i,
    vegan: [
      'Desculpa se soou como cobrança ou julgamento, não é essa a ideia mesmo. Quase todo mundo que hoje evita carne também comeu por muitos anos, então ninguém é melhor que ninguém. Se quiser, a gente continua bem mais leve: qual parte do tema te interessa discutir de verdade?',
      'Não estou aqui para te chamar de nada nem dar sermão. Quero só ouvir o seu ponto com respeito e compartilhar o meu. Quer seguir mais tranquilo ou trocar o foco da conversa?',
    ],
    critic: [
      'Justo, ninguém pensa direito quando se sente julgado. Meu objetivo aqui é só levantar dúvidas comuns pra gente conversar com calma. Qual é o ponto central que você quer defender sem pressão?',
    ],
    next: ['L1', 'E1', 'E10'],
  },
  {
    id: 'INT_SOURCES',
    intent: true,
    match: /\b(cade a fonte|tem estudo|qual estudo|prova isso|provas|de onde tirou|nao acredito nesse dado|estatistica|fonte confiavel|referencia)\b/i,
    vegan: [
      'Pergunta ótima, é importante desconfiar de número jogado ao vento! Os pontos principais aqui vêm de coisas bem amplas e verificáveis: órgãos de nutrição reconhecem dietas vegetais bem planejadas, levantamentos ambientais mostram o peso do pasto no desmatamento e estudos de comportamento já comprovam sinais claros de dor em mamíferos, aves e peixes. Qual dessas partes você queria conferir com mais calma?',
      'Faz todo sentido pedir base em vez de aceitar qualquer frase pronta. Eu prefiro não inventar porcentagem exata de cabeça; o mais seguro é olhar a lógica simples e conferir depois em fontes de nutrição, meio ambiente e ciência animal. Qual ponto te deixou mais desconfiado?',
    ],
    critic: [
      'Acho ótimo pedir fonte, porque dos dois lados circula muito número exagerado na internet. Você tem algum exemplo concreto ou experiência prática que sustente esse ponto sem depender só de estatística?',
    ],
    next: ['G1', 'H1', 'A1'],
  },
  {
    id: 'INT_PROVOKE_JOKE',
    intent: true,
    match: /\b(comer o dobro|comendo picanha|comendo bacon|churrasco agora|minha comida caga|minha comida come a sua|comida da minha comida|come grama|comer grama|comendo grama|come mato|comer mato|come capim|comer capim|comida de coelho|vai pastar|so come alface|vive de alface|vive de luz|olha o que voce ta perdendo|vou matar um boi|comi dois hamburgueres|carne e vida|bife acebolado|tome essa|chora vegan|chora mais|faz muu|to comendo carne agora)\b/i,
    vegan: [
      'Haha, essa piada do "vou comer o dobro" eu já ouvi bastante! Brincadeiras à parte, a maioria de nós também adorava um churrasco antes de pensar melhor no assunto. Quando a risada passa, qual é o motivo mais sério que você vê pra manter esse hábito?',
      'Entendo o bom humor, mas o churrasco nunca foi o único lado dessa conversa. Tirando a brincadeira, o que te faz achar que vale continuar usando animais quando já tem tanta comida boa sem isso?',
      'Boa tentativa de me provocar, haha! Mas relaxa que a gente não vive de grama nem de alface: arroz, feijão, batata frita, pizza e brigadeiro seguem firmes no cardápio. Saindo da zoeira, qual é o ponto mais real que te segura na carne?',
    ],
    critic: [
      'Piada à parte, o humor mostra como muita gente ainda vê comida como afeto e diversão, e não como um problema ético. Como você faz pra levar essa conversa a sério sem soar sisudo demais?',
    ],
    next: ['J6', 'L1', 'D1'],
  },
  {
    id: 'INT_WRAP_UP',
    intent: true,
    match: /\b(resumindo|em resumo|fechando|concluindo|pra terminar|para terminar|minha conclusao|no fim das contas|pra encerrar|encerro dizendo)\b/i,
    vegan: [
      'Ótimo fechamento! Se eu tivesse que resumir meu lado em uma frase simples: já que a gente consegue viver bem e comer gostoso sem precisar causar dor a animais, faz todo sentido escolher o caminho mais gentil. Foi muito bom conversar com você!',
      'Boa síntese! No fim das contas, ninguém precisa ser perfeito amanhã, só olhar com carinho para escolhas possíveis que evitem sofrimento. Obrigado pela troca honesta.',
    ],
    critic: [
      'Obrigado por resumir com clareza. Pra fechar do meu lado, eu diria que mudar um hábito tão grande exige olhar pro contexto real de cada pessoa, com tempo, praticidade e equilíbrio. Foi uma boa conversa!',
    ],
    next: ['E10', 'A13', 'J1'],
  },
  {
    id: 'INT_SHORT_SHRUG',
    intent: true,
    match: /^(sei la|nem sei|tanto faz|depende|pode ser|aham|uhum|hm+|hmm+|talvez|nao sei dizer|mais ou menos|vai saber)[!.?\s]*$/i,
    vegan: [
      'Tudo bem não ter uma resposta fechada agora, esse assunto realmente faz a gente pensar. Se eu te fizesse uma pergunta mais simples: se um amigo servisse dois pratos iguais no sabor e no preço, um com carne e outro sem, qual você pegaria?',
      'Sem pressa! Pensando bem no dia a dia: o que te incomoda mais na ideia de reduzir carne, é o gosto, o preço, a família ou só a força do hábito?',
    ],
    critic: [
      'Tudo bem ficar na dúvida, faz parte de uma conversa honesta. Do seu ponto de vista, o que mais ajuda alguém indeciso a dar o primeiro passo?',
    ],
    next: ['J6', 'J1', 'D1'],
  },
];

export const EXTRA_DIALOGUE_NODES = [
  // ---- FAMÍLIA A (extras) ----
  {
    id: 'A5',
    family: 'A',
    match: /\b(graus de consciencia|menos conscientes|menos inteligente|humano sofre mais|sofre mais que|sentem menos)\b/i,
    vegan: [
      'Pode até existir diferença no tipo de pensamento entre espécies, mas na dor física básica (fome, medo, corte, aperto) um boi ou um porco sofre de verdade. Mesmo se um sofrimento fosse um pouco menor, isso justificaria causar ele só por causa do sabor de uma refeição?',
      'A gente não usa esse critério entre humanos: ninguém acha certo maltratar uma pessoa mais simples só porque outra pensa mais longe. Quando a gente tem opção fácil no prato, evitar dor continua valendo muito.',
    ],
    critic: [
      'Eu concordo que dor física existe e merece respeito. Só continuo pensando que perder a vida pesa mais para quem faz planos para o futuro, tem memória longa e laços complexos. Não é justo dar pesos diferentes?',
    ],
    next: ['A1', 'A8', 'A13'],
  },
  {
    id: 'A7',
    family: 'A',
    match: /\b(humaniz|antropomorf|personifica|acha que bicho e gente|trata cachorro igual gente)\b/i,
    vegan: [
      'Não precisa imaginar um porco fazendo conta ou escrevendo carta pra saber que ele sente medo e dor. Respeitar isso não é achar que ele é humano, é só reconhecer o que ele já sente no próprio corpo.',
      'A gente não precisa tratar uma galinha como uma pessoa pra evitar trancá-la numa gaiola apertada. É só reconhecer o básico: ninguém gosta de sofrer.',
    ],
    critic: [
      'Às vezes eu sinto que as campanhas exageram projetando sentimentos humanos bem complexos em qualquer animal. Não dá pra ser justo com os bichos sem exagerar na comparação?',
    ],
    next: ['A1', 'A8', 'L1'],
  },
  {
    id: 'A10',
    family: 'A',
    match: /\b(especie e biologia|raca e construcao|diferenca biologica|nao e igual racismo|comparar especie)\b/i,
    vegan: [
      'É claro que espécies são diferentes na biologia, e ninguém está dizendo que um boi precisa votar ou ir à escola. O que se compara é só a ideia de deixar de lado a dor de alguém por causa de um grupo ao qual ele nasceu pertencendo.',
      'Dizer que um cachorro tem mais direito a cuidado do que um porco não vem da biologia da dor, porque os dois sentem igual; vem do nosso costume cultural.',
    ],
    critic: [
      'Pra mim, usar palavras parecidas com preconceito humano acaba confundindo e até ofendendo quem sofre injustiças reais na sociedade. Não fica melhor falar de cuidado animal com as próprias palavras?',
    ],
    next: ['L9', 'A8', 'A13'],
  },
  {
    id: 'A16',
    family: 'A',
    match: /\b(nao falam|nao tem linguagem|nao se comunica|nao reclama|nao pede ajuda|nao sabe falar)\b/i,
    vegan: [
      'Não falar português não impede ninguém de sofrer. Um bebê chora, um cachorro geme e um boi recua de medo diante do cheiro de sangue. Quando alguém não consegue pedir ajuda com palavras, costuma precisar ainda mais de cuidado.',
    ],
    critic: [
      'Entendo que dá pra perceber dor sem palavras. A dúvida é que, sem linguagem e acordo mútuo, fica difícil encaixar animais no mesmo sistema de direitos que humanos usam entre si.',
    ],
    next: ['A21', 'A1', 'A8'],
  },
  {
    id: 'A17',
    family: 'A',
    match: /\b(nao tem alma|alma|espirito|pecado|ceu|inferno)\b/i,
    vegan: [
      'Mesmo entre pessoas religiosas existe muita diferença sobre o que é alma e quem tem. O que dá pra ver agora, sem precisar concordar em teologia, é que o animal sente dor de verdade neste mundo. Não parece mais gentil poupar quem sente?',
    ],
    critic: [
      'A minha visão sobre o lugar dos humanos e dos animais vem muito da fé e do jeito que fui criado. É difícil mudar isso só com argumento filosófico.',
    ],
    next: ['D10', 'A1', 'E3'],
  },
  {
    id: 'A21',
    family: 'A',
    match: /\b(deveres|nao tem dever|direito exige dever|contrato social|nao paga imposto|nao respeita lei|nao assina contrato)\b/i,
    vegan: [
      'Se só tivesse proteção quem cumpre deveres e assina contrato, então bebês, pessoas com Alzheimer ou alguém em coma ficariam sem nenhum direito. A gente protege justamente quem não consegue se defender sozinho.',
    ],
    critic: [
      'Mas bebês fazem parte das nossas famílias e pessoas com doença ainda têm laços humanos diretos. Com um animal de fazenda não existe esse mesmo vínculo comunitário.',
    ],
    next: ['A1', 'A13', 'E1'],
  },
  {
    id: 'A24',
    family: 'A',
    match: /\b(propriedade|meu animal|eu comprei|paguei por ele|dono do animal|bem material|mercadoria)\b/i,
    vegan: [
      'Pagar por alguém diz o que o papel do mercado permite, mas não muda o que esse ser sente. Por isso mesmo a gente já concorda que comprar um cachorro não dá direito de maltratar ele em casa.',
    ],
    critic: [
      'Claro que comprar não dá direito de torturar. Mas quando falamos de fazenda e criação legalizada, a propriedade é a base da renda de muita gente e das regras do país.',
    ],
    next: ['D9', 'J13', 'B1'],
  },
  {
    id: 'A29',
    family: 'A',
    match: /\b(toda vida tem valor|todas as vidas|vida e vida|microbio|celula|fungo|cogumelo)\b/i,
    vegan: [
      'É bonito valorizar a vida, mas no dia a dia todo mundo distingue um ser que sente medo e dor de um fungo ou de uma folha. Se você pisar numa grama não é a mesma coisa que pisar num gato, certo?',
    ],
    critic: [
      'Se a gente separa por quem sente dor, faz sentido. Só que na natureza até quem sente dor vive competindo pela sobrevivência.',
    ],
    next: ['A4', 'A3', 'C5'],
  },

  // ---- FAMÍLIA B (extras) ----
  {
    id: 'B3',
    family: 'B',
    match: /\b(vida boa|viveu bem|viveu feliz|morte rapida|nao percebeu|foi feliz|bom trato)\b/i,
    vegan: [
      'Ter uma vida confortável antes ajuda muito a reduzir o sofrimento, e eu respeito quem se preocupa com isso. Ainda assim, quando um animal saudável é abatido com poucos meses ou poucos anos, ele perde quase toda a vida que teria pela frente. Só faz sentido encerrar uma vida boa cedo se não houver opção.',
    ],
    critic: [
      'Eu ainda sinto que comparar um boi criado bem com uma criação industrial cruel apaga uma diferença enorme. Como incentivar melhorias reais se todo mundo recebe a mesma crítica?',
    ],
    next: ['B1', 'B2', 'B4'],
  },
  {
    id: 'B8',
    family: 'B',
    match: /\b(estressado|carne ruim|adrenalina|produtor cuida|fazendeiro cuida|interessa cuidar|zootecnista|veterinario cuida)\b/i,
    vegan: [
      'É verdade que o produtor tenta evitar estresse na hora final porque isso atrapalha a qualidade da carne. Só que cuidar só até o ponto de render mais dinheiro é bem diferente de respeitar o animal por ele mesmo: ninguém manda um cachorro jovem pro abatedouro só porque ele está macio.',
    ],
    critic: [
      'Na prática, muita fazenda hoje investe em veterinário, sombra e boa ração. Dizer que ninguém cuida dos bichos no campo parece injusto com quem trabalha sério.',
    ],
    next: ['B1', 'B10', 'B14'],
  },
  {
    id: 'B10',
    family: 'B',
    match: /\b(legislacao garante|fiscalizacao|normas de bem estar|sif|mapa|transporte de animais|carga viva|navio)\b/i,
    vegan: [
      'As regras existem justamente porque há sofrimento real envolvido, e ainda bem que alguma proteção existe. Mesmo seguindo a lei, porém, o transporte longo em calor ou frio e a morte precoce continuam permitidos. Cumprir o mínimo da norma não quer dizer que seja gentil.',
    ],
    critic: [
      'Eu acho que fiscalizar melhor e punir abuso traz um resultado muito mais realista do que esperar que todo mundo pare de comer carne de uma vez.',
    ],
    next: ['D9', 'B1', 'E10'],
  },
  {
    id: 'B12',
    family: 'B',
    match: /\b(foie gras|pato|ganso|alimentacao forcada|figado)\b/i,
    vegan: [
      'No caso do foie gras, um tubo é empurrado goela abaixo pra engordar o fígado muito além do normal, o que causa dor e falta de ar. Patos comem bastante no inverno por conta própria, mas nunca nesse extremo forçado.',
    ],
    critic: [
      'Esse é um exemplo que até eu concordo que passa do ponto e deveria ser bem revisto. Mas eu não acho justo usar os casos mais extremos pra condenar qualquer alimento animal.',
    ],
    next: ['B1', 'B4', 'D1'],
  },
  {
    id: 'B13',
    family: 'B',
    match: /\b(lagosta|caranguejo|agua fervente|cozida viva|mais fresca)\b/i,
    vegan: [
      'A ciência já viu que lagostas e caranguejos têm receptores de dor e tentam escapar da água quente com força. Vários países inclusive proibiram cozinhá-los vivos. O sabor fresco dura pouco, mas a agonia dura vários segundos inteiros.',
    ],
    critic: [
      'Cozinhar vivo realmente dá aflição mesmo pra quem come carne. Se houver uma forma rápida antes ou opção sem isso, concordo que já melhora muito.',
    ],
    next: ['A2', 'B1', 'J6'],
  },
  {
    id: 'B14',
    family: 'B',
    match: /\b(videos? sao? excecoes?|manipulados?|exagero|documentario manipulado|sensacionalista|nao vive na fazenda|nunca foi numa fazenda|da cidade)\b/i,
    vegan: [
      'É saudável questionar vídeo da internet porque nem tudo mostra a rotina inteira. Mas mesmo nas fazendas que seguem todas as regras e nunca aparecem em escândalo, a vaca ainda perde o bezerro, o frango ainda vive bem apertado e todo mundo ainda vai pro abate jovem.',
    ],
    critic: [
      'Eu cresci perto do campo e conheço muita gente simples que respeita os animais dentro do trabalho delas. Quando o vídeo mostra só o pior caso, parece que todo produtor é vilão.',
    ],
    next: ['B4', 'B8', 'J13'],
  },
  {
    id: 'B16',
    family: 'B',
    match: /\b(troca justa|nao ligam|ate gostam|consentem|contrato com a vaca|comemos porque damos comida)\b/i,
    vegan: [
      'Para ser uma troca justa de verdade, os dois lados precisariam entender o acordo e poder dizer não. Dar ração e abrigo por alguns meses em troca da vida inteira do animal no final não é um acordo equilibrado.',
    ],
    critic: [
      'Claro que não é um contrato assinado, é só uma forma de dizer que os animais ganham cuidado, comida e proteção contra predadores enquanto vivem.',
    ],
    next: ['B7', 'B3', 'B1'],
  },

  // ---- FAMÍLIA C (extras) ----
  {
    id: 'C4',
    family: 'C',
    match: /\b(fez evoluir|cerebro cresceu|fogo|cozinhar carne|homem das cavernas|ancestrais|pre historia|paleolitico)\b/i,
    vegan: [
      'O que ajudou nossos antepassados a sobreviver numa época sem mercado não vira obrigação para quem hoje tem arroz, feijão e geladeira cheia. A gente já usou cavernas e peles pra não morrer de frio, mas hoje escolhe casa e casaco de tecido.',
    ],
    critic: [
      'Não quer dizer que a gente tenha que voltar pra caverna, mas nossa história e nosso metabolismo foram moldados por milhares de anos comendo carne. Mudar tudo de uma vez sempre traz resistência.',
    ],
    next: ['C1', 'C2', 'G1'],
  },
  {
    id: 'C9',
    family: 'C',
    match: /\b(lei do mais forte|mais forte|sobrevivencia do mais apto|quem manda|hierarquia|dominar)\b/i,
    vegan: [
      'Se a regra fosse "o mais forte pode fazer o que quiser com o mais fraco", nenhuma lei contra violência faria sentido nem entre humanos. A gente inventou ética justamente para proteger quem é mais frágil.',
    ],
    critic: [
      'Eu não defendo a lei do mais forte entre pessoas, claro. Só queria dizer que a competição e o uso de outros seres sempre apareceram na história da natureza.',
    ],
    next: ['C5', 'A8', 'A21'],
  },
  {
    id: 'C10',
    family: 'C',
    match: /\b(existem para isso|nasceram para|foram feitos para|proposito deles|servem para alimentar|recurso)\b/i,
    vegan: [
      'Fomos nós que decidimos usar bois e galinhas pra comida, não foi um manual que veio junto com eles. Quando você olha pro bicho vivo, ele claramente quer descansar, comer e evitar dor, não virar bife.',
    ],
    critic: [
      'Eu entendo que o animal não escolheu esse papel. Mesmo assim, essas raças só existem hoje nesse formato porque a humanidade as domesticou há milênios para alimentação.',
    ],
    next: ['B7', 'C1', 'A8'],
  },
  {
    id: 'C11',
    family: 'C',
    match: /\b(vaca precisa ser ordenhada|vacas explodem|precisa tirar o leite|sente dor se nao ordenhar)\b/i,
    vegan: [
      'Uma vaca só produz esse excesso de leite porque foi criada pra dar muito leite o ano todo e porque o bezerro dela foi tirado cedo. Sem gestação contínua, ela não precisa ficar sendo ordenhada o tempo inteiro.',
    ],
    critic: [
      'Entendo que é consequência da criação. Mas pras vacas que já existem hoje em fazendas, cuidar e ordenhar acaba sendo necessário pra elas não terem infecção.',
    ],
    next: ['B5', 'B7', 'I10'],
  },
  {
    id: 'C12',
    family: 'C',
    match: /\b(dominar o planeta|invadir tudo|encher de vaca|encher de boi|superpopulacao de boi)\b/i,
    vegan: [
      'A gente não precisaria soltar bilhões de bois de uma vez na rua! A mudança acontece aos poucos: menos gente compra, menos animais são colocados pra nascer nas fazendas, e quem já está vivo pode seguir em paz.',
    ],
    critic: [
      'Faz sentido que a queda seria gradual. A minha dúvida maior é sobre o impacto na terra, nos empregos e na economia rural durante essa transição.',
    ],
    next: ['J13', 'B7', 'K1'],
  },

  // ---- FAMÍLIA D (extras) ----
  {
    id: 'D4',
    family: 'D',
    match: /\b(meu avo|minha avo|vovo|bisavo|viveu ate 90|viveu ate 100|sempre comeu carne e ta vivo)\b/i,
    vegan: [
      'Que bom que seus avós viveram muito e bem! Isso mostra que a vida de uma pessoa depende de muitos fatores juntos, como rotina e genética. Só que alguém viver até os 90 comendo carne não apaga o sofrimento dos animais envolvidos.',
    ],
    critic: [
      'Eu conto isso mais pra mostrar que carne não é veneno como alguns dizem. Dá pra ter uma vida longa e saudável comendo de forma equilibrada.',
    ],
    next: ['G1', 'D1', 'G16'],
  },
  {
    id: 'D7',
    family: 'D',
    match: /\b(indigena|indigenas|tribo|aldeia|comunidade tradicional|povos originarios|esquimo|inuit|etnocentrismo)\b/i,
    vegan: [
      'Comunidades isoladas que dependem de caça e pesca pra sobreviver estão numa situação muito diferente da nossa na cidade, com mercado cheio em toda esquina. Ninguém cobra igual de quem não tem alternativa real; a conversa aqui é sobre quem pode escolher fácil.',
    ],
    critic: [
      'Concordo que não faz sentido julgar povos que vivem da própria subsistência. Mas eu também acho importante não julgar culturas regionais inteiras como atrasadas só por causa da comida.',
    ],
    next: ['F1', 'D1', 'J1'],
  },
  {
    id: 'D10',
    family: 'D',
    match: /\b(jesus comeu peixe|jesus comia carne|deus deu dominio|deus permitiu|dominio sobre os animais|deus|biblia|jesus|cristao|evangelico|catolico|criador|alcorao|religioso)\b/i,
    vegan: [
      'Muita gente de fé lê essas passagens como um convite a cuidar com responsabilidade, não a causar dor à toa. Mesmo quando olhamos para Jesus e outros tempos antigos, a comida acessível na cidade hoje é bem diferente. Dá pra unir fé e compaixão pelos animais.',
    ],
    critic: [
      'Eu respeito quem lê a fé pelo lado da compaixão, mas dentro da minha tradição consumir carne nunca foi visto como pecado. É uma interpretação legítima de muita gente.',
    ],
    next: ['D1', 'A17', 'E1'],
  },
  {
    id: 'D13',
    family: 'D',
    match: /\b(sacrificio|ritual|umbanda|candomble|matriz africana|terreiro|liberdade de culto|racismo religioso)\b/i,
    vegan: [
      'Esse é um tema delicado e merece muito respeito: perseguir religiões de matriz africana é preconceito mesmo, e muita gente acaba criticando só essas práticas enquanto come churrasco todo domingo. O cuidado pelos animais precisa ser honesto e valer para todo mundo, começando pelo nosso próprio prato.',
    ],
    critic: [
      'Gosto de ouvir essa diferenciação. Muitas críticas pesam de forma desigual contra religiões minoritárias, então manter respeito e coerência faz toda diferença.',
    ],
    next: ['D1', 'L1', 'D9'],
  },

  // ---- FAMÍLIA E (extras) ----
  {
    id: 'E2',
    family: 'E',
    match: /\b(estado nao pode|proibir carne|governo nao pode|ditadura|autoritarismo|liberdade individual|censura)\b/i,
    vegan: [
      'Conversar sobre ética não é pedir ditadura nem polícia na cozinha de ninguém. É o mesmo processo que já aconteceu com outras causas: primeiro as pessoas refletem, depois o consumo muda, e só com apoio da sociedade é que as leis acompanham.',
    ],
    critic: [
      'Fico mais tranquilo quando o foco é conversa e convencimento, não proibição. Ninguém gosta de sentir que vão controlar até o que compra no mercado.',
    ],
    next: ['E1', 'D9', 'K1'],
  },
  {
    id: 'E4',
    family: 'E',
    match: /\b(ideologia|veganismo e ideologia|nao sou ideologico|so como normal|neutro|apolitico)\b/i,
    vegan: [
      'A gente costuma chamar de "normal" o que todo mundo já faz desde criança, mas comer carne também carrega uma ideia sobre quais animais merecem proteção. Olhar pra isso com calma não é virar militante, é só pensar por conta própria.',
    ],
    critic: [
      'Faz sentido dizer que todo hábito carrega uma visão de mundo. Só que pra maioria das pessoas comer carne não é uma bandeira política, é só rotina herdada.',
    ],
    next: ['D1', 'E1', 'L1'],
  },
  {
    id: 'E6',
    family: 'E',
    match: /\b(filosofos discordam|nem a ciencia concorda|ias dizem|chatgpt disse|inteligencia artificial disse|nao tem consenso)\b/i,
    vegan: [
      'É verdade que filósofos debatem detalhes difíceis o tempo todo, mas quase ninguém hoje discorda de um ponto bem simples: animais sentem dor e causar dor sem necessidade é algo ruim. Esse básico já resolve boa parte do dia a dia.',
    ],
    critic: [
      'Se ainda existem bons argumentos dos dois lados em coisas mais complexas, então é razoável que cada pessoa siga o caminho que acha mais sensato, sem radicalismo.',
    ],
    next: ['E3', 'A1', 'E10'],
  },
  {
    id: 'E12',
    family: 'E',
    match: /\b(nao quero ver|nao mostra video|nao quero pensar nisso|me da agonia|me da nojo|prefiro nao saber|fechar os olhos)\b/i,
    vegan: [
      'É super compreensível não querer ver cenas pesadas, eu também não gosto. Só fica um pensamento gentil: se até olhar de longe dá agonia, talvez seja um sinal de que lá no fundo a gente já sabe que aquilo não é legal.',
    ],
    critic: [
      'Muita gente também não conseguiria ver uma cirurgia de hospital e mesmo assim confia no trabalho do médico. Só sentir agonia ao ver sangue não prova sozinho que algo é errado.',
    ],
    next: ['E15', 'B1', 'E10'],
  },
  {
    id: 'E13',
    family: 'E',
    match: /\b(pessoa boa|pessoas boas|gente boa|minha mae come|meu pai come|todo mundo e ruim|entao sou ruim|assassino)\b/i,
    vegan: [
      'Claro que pessoas boas comem carne! Quase todo mundo que hoje é vegano também comeu durante a vida inteira, e ama familiares que continuam comendo. A conversa é sobre o hábito e a dor do animal, nunca sobre dizer que alguém não presta.',
    ],
    critic: [
      'Que bom deixar isso claro. Quando o debate vira "bom contra mau", as pessoas fecham o coração na hora.',
    ],
    next: ['L1', 'E10', 'D1'],
  },
  {
    id: 'E18',
    family: 'E',
    match: /\b(o que eu ganho|que vantagem|nao me traz vantagem|pra que ser etico|egoismo)\b/i,
    vegan: [
      'A gente costuma agir bem por uma mistura de respeito, empatia e vontade de viver em paz com o que acredita. Não dá pra esperar vantagem direta em tudo, senão ninguém devolvia carteira perdida nem cuidava de quem não pode retribuir.',
    ],
    critic: [
      'Justo, empatia importa. Só que quando alguém já está exausto e cheio de boletos, é muito difícil pedir um esforço que não devolve nenhum alívio imediato.',
    ],
    next: ['E15', 'J1', 'E10'],
  },

  // ---- FAMÍLIA F (extras) ----
  {
    id: 'F5',
    family: 'F',
    match: /\b(dirigir|carro|para-brisa|atropela inseto|inseto no carro|mosquito|pernilongo|barata|dedetiza|rato em casa)\b/i,
    vegan: [
      'Ninguém quer ser picado por mosquito transmissor de doença nem viver com barata em cima da comida. A diferença entre se proteger de um risco real ou de um acidente sem querer e pagar para criar e abater um porco no mercado é bem grande.',
    ],
    critic: [
      'Concordo que não é a mesma situação. Eu só uso esse exemplo pra mostrar que a gente vive fazendo escolhas práticas que colocam nossa segurança e conforto na frente.',
    ],
    next: ['H2', 'A3', 'F1'],
  },
  {
    id: 'F7',
    family: 'F',
    match: /\b(ostra|ostras|mexilhao|mexilhoes|marisco|esponja do mar|agua viva)\b/i,
    vegan: [
      'Ostras e mexilhões são bem diferentes de peixes e vacas: eles não têm cérebro nem sistema nervoso central, então a chance de sentirem dor é bem pequena. Por isso faz todo sentido focar primeiro onde o sofrimento é claro e comprovado, como bois, porcos, frangos e peixes.',
    ],
    critic: [
      'Gosto quando alguém admite que existem casos duvidosos. Esse tipo de bom senso deixa a conversa muito mais pé no chão.',
    ],
    next: ['A2', 'A3', 'E10'],
  },
  {
    id: 'F9',
    family: 'F',
    match: /\b(galinha resgatada|galinha no quintal|meu quintal|ovo da vizinha|ovos do quintal)\b/i,
    vegan: [
      'Cuidar de uma galinha resgatada com carinho no quintal não tem nada a ver com comprar bandeja de granja industrial. Nesse caso particular quase não existe comparação, só vale lembrar que muitas pessoas acabam nem achando mais necessário pegar o ovo.',
    ],
    critic: [
      'Legal você diferenciar! Quando a regra vira "é sempre proibido em qualquer caso", fica mais difícil de defender no mundo real.',
    ],
    next: ['B5', 'B4', 'E10'],
  },
  {
    id: 'F11',
    family: 'F',
    match: /\b(vai pro lixo|ia pro lixo|desperdicio|sobra de carne|morreu de causas naturais|freegan|restaurante errou|veio com queijo)\b/i,
    vegan: [
      'Se algo já foi comprado por engano ou ia pro lixo, não gera uma nova compra no mercado. Tem gente que prefere doar, tem gente que come para não desperdiçar e tem gente que evita por conforto. O que realmente pesa pros animais é o que a gente escolhe pagar.',
    ],
    critic: [
      'Pensando por esse lado prático de evitar desperdício e olhar a demanda real, faz bem mais sentido do que seguir uma regra rígida sem pensar no efeito.',
    ],
    next: ['K1', 'E10', 'F1'],
  },

  // ---- FAMÍLIA G (extras) ----
  {
    id: 'G3',
    family: 'G',
    match: /\b(proteina incompleta|aminoacido|aminoacidos|combinacao de graos|soja da hormonio|estrogenio|ginecomastia|cancer de soja|antinutriente|fitato)\b/i,
    vegan: [
      'Isso é um mito antigo que já caiu por terra! O próprio arroz com feijão do brasileiro já entrega todos os aminoácidos que o corpo precisa ao longo do dia, sem precisar calcular nada. E os compostos naturais da soja não são hormônios humanos e não causam câncer quando consumidos normalmente.',
    ],
    critic: [
      'É bom esclarecer esse mito da soja. Ainda assim, muita gente sente que precisa estudar bem mais nutrição pra não errar quando tira carne, leite e ovo de uma vez.',
    ],
    next: ['G1', 'G4', 'J1'],
  },
  {
    id: 'G6',
    family: 'G',
    match: /\b(leite pro osso|calcio|osteoporose|omega 3|omega-3|dha|epa|so peixe tem)\b/i,
    vegan: [
      'Cálcio tem em couve, brócolis, gergelim, feijão e bebidas vegetais fortificadas. E o ômega-3 que os peixes têm vem das algas que eles comem, então dá pra ir direto na semente de linhaça, chia ou óleo de microalga sem contaminar o prato com mercúrio.',
    ],
    critic: [
      'Entendo que existem alternativas vegetais, mas não dá pra negar que um copo de leite ou sardinha já é bem conhecido e fácil de achar em qualquer mercadinho.',
    ],
    next: ['G1', 'G4', 'B5'],
  },
  {
    id: 'G10',
    family: 'G',
    match: /\b(crianca|criancas|bebe|bebes|gestante|gravida|amamentar|idoso|idosos|terceira idade|filho vegano)\b/i,
    vegan: [
      'Grandes associações de nutrição dizem que uma alimentação vegetal bem planejada funciona em todas as fases da vida, inclusive gravidez e infância. O cuidado importante é o mesmo de qualquer dieta infantil: acompanhamento pediátrico, variedade e atenção à vitamina B12 e ao ferro.',
    ],
    critic: [
      'Quando envolve criança pequena, todo pai e mãe fica com medo dobrado de faltar algum nutriente. Se o médico não apoiar, é compreensível preferir o caminho mais tradicional.',
    ],
    next: ['G1', 'M1', 'E10'],
  },
  {
    id: 'G16',
    family: 'G',
    match: /\b(carnivora|paleo|keto|cetogenica|low carb|jejum|oms exagera|carne vermelha nao faz mal|ultraprocessad)\b/i,
    vegan: [
      'Realmente não dá pra comparar comer salgadinho o dia inteiro com comer comida de verdade, seja vegano ou não. Uma alimentação vegetal saudável é feita de comida simples de feira: feijão, legumes, grãos e frutas, não de pacote ultraprocessado.',
    ],
    critic: [
      'Nisso a gente concorda fácil: tanto faz o estilo alimentar, comer comida de verdade sempre ganha de industrializado. Mas eu ainda acho que carne limpa tem seu espaço na saúde de muita gente.',
    ],
    next: ['G1', 'J1', 'G4'],
  },

  // ---- FAMÍLIA H (extras) ----
  {
    id: 'H4',
    family: 'H',
    match: /\b(agrotoxico|veneno|abacate|amendoa|gasta muita agua|comida importada|transporte|aviao|quilometro)\b/i,
    vegan: [
      'A gente não precisa comer abacate nem amêndoa importada pra evitar carne: feijão, arroz, mandioca, banana e lentilha usam muito menos água e podem ser produzidos aqui perto. E o que a comida viaja pesa bem menos no clima do que o tipo de alimento no prato.',
    ],
    critic: [
      'Concordo que escolher comida local é melhor em qualquer dieta. Só que na prática o debate climático é bem maior do que trocar o bife por feijão.',
    ],
    next: ['H1', 'H7', 'J1'],
  },
  {
    id: 'H7',
    family: 'H',
    match: /\b(combustivel fossil|petroleo|carro polui|aviao polui|metano biogenico|regenerativa|sequestra carbono|esterco|adubo|boi bombeiro|pasto onde nao da)\b/i,
    vegan: [
      'Combustíveis fósseis são um problemão enorme mesmo, e a gente precisa mudar energia e transporte também. Mas a pecuária continua sendo uma das maiores fontes de metano e perda de floresta, especialmente no Brasil. Dá pra cuidar dos dois ao mesmo tempo.',
    ],
    critic: [
      'É verdade que ambos pesam. A minha preocupação é quando toda a culpa climática cai só no campo brasileiro enquanto países ricos continuam queimando carvão e petróleo sem parar.',
    ],
    next: ['H1', 'J13', 'K1'],
  },
  {
    id: 'H16',
    family: 'H',
    match: /\b(couro e mais sustentavel|la e sustentavel|sintetico e plastico|plastico polui|microplastico|durabilidade)\b/i,
    vegan: [
      'É um ótimo ponto se preocupar com plástico e durabilidade! Na prática, o couro também usa muita química pesada no curtimento além da criação do gado. Hoje já existem alternativas de algodão grosso, lona, cortiça e outros materiais resistentes que não vêm nem de animal nem de plástico descartável.',
    ],
    critic: [
      'Eu gosto de comprar coisa que dure anos e anos. Quando os materiais alternativos forem igualmente duráveis e acessíveis, fica muito mais fácil trocar.',
    ],
    next: ['I20', 'H1', 'J1'],
  },
  {
    id: 'H18',
    family: 'H',
    match: /\b(comer inseto|farinha de grilo|proteina de inseto|pesca sustentavel|aquicultura|caca controla|javali)\b/i,
    vegan: [
      'A gente não precisa comer grilo nem depender de pesca industrial pra ter proteína barata no Brasil: feijão, soja e grão-de-bico já resolvem bem isso sem criar ou capturar animais.',
    ],
    critic: [
      'Cada país procura uma saída prática pro futuro da alimentação. Eu só tenho dúvidas se uma dieta só de plantas vai convencer todo mundo sem novas alternativas no meio do caminho.',
    ],
    next: ['A2', 'A3', 'K11'],
  },

  // ---- FAMÍLIA I (extras) ----
  {
    id: 'I5',
    family: 'I',
    match: /\b(estudante|medicina|veterinaria|anatomia|dissecar|orgao de porco|transplante|xenotransplante)\b/i,
    vegan: [
      'Na formação médica e nos transplantes existem dilemas bem difíceis, onde vidas humanas estão em jogo. Já existem simuladores e cadáveres doados que reduzem bastante o uso de animais vivos, e isso não muda o fato de que no prato do dia a dia a troca já é simples.',
    ],
    critic: [
      'Como estudante ou paciente, a gente pensa primeiro em salvar vidas e formar bons profissionais. Concordo que quanto mais simuladores reais existirem, melhor.',
    ],
    next: ['I1', 'F1', 'A13'],
  },
  {
    id: 'I10',
    family: 'I',
    match: /\b(ovelha|tosquia|precisa tosquiar|mel|abelha|abelhas|apicultura|carmim|corante|seda|pluma)\b/i,
    vegan: [
      'No caso das ovelhas, elas só acumulam tanta lã porque foram selecionadas pra isso pela gente. E com abelhas e mel, dá pra adotar adoçantes vegetais fáceis no dia a dia sem mexer nas colmeias. Ainda assim, o mais urgente sempre é onde existe sofrimento mais claro e em maior escala.',
    ],
    critic: [
      'Eu acho que quando o debate foca em mel ou lã, muita gente acaba achando o veganismo complicado demais e perde o foco do que realmente importa.',
    ],
    next: ['E10', 'A2', 'I20'],
  },
  {
    id: 'I15',
    family: 'I',
    match: /\b(zoologico|zoo|aquario|golfinho|orca|santuario|safari|turismo com animal|nadar com golfinho|andar de elefante)\b/i,
    vegan: [
      'Diferente de um santuário que só acolhe animais machucados sem cobrar ingresso pra show, muitos zoológicos e aquários mantêm bichos que percorreriam quilômetros livres presos em espaços pequenos só pra visitação. Dá pra aprender sobre a natureza por documentários lindos sem prender ninguém.',
    ],
    critic: [
      'Eu entendo criticar tanques pequenos e shows. Mas alguns zoos sérios ajudam na conservação e na educação de crianças que nunca veriam esses bichos de outro jeito.',
    ],
    next: ['I20', 'N1', 'D1'],
  },
  {
    id: 'I26',
    family: 'I',
    match: /\b(pesca esportiva|pesque e solte|pesco o que como|mais honesto que comprar|caca esportiva|cacador|carroca|cavalo)\b/i,
    vegan: [
      'Quem pesca ou caça o próprio alimento costuma encarar de frente o que acontece, sem esconder atrás da embalagem, e isso é mais transparente. Só que do ponto de vista do peixe ou do cavalo, o anzol ou o peso contínuo ainda machucam mesmo quando não há má intenção.',
    ],
    critic: [
      'Na pesca esportiva solta o peixe, e no caso do cavalo da carroça muitas vezes é o único sustento de uma família simples. A gente precisa ajudar as pessoas antes de só proibir.',
    ],
    next: ['A2', 'J13', 'I20'],
  },
  {
    id: 'I33',
    family: 'I',
    match: /\b(comprar cachorro|cachorro de raca|gato de raca|canil|adotar|gaiola|passarinho|ter pet|gato come carne|racao vegana|castracao)\b/i,
    vegan: [
      'Adotar quem já está precisando de um lar é lindo! O ponto complicado é incentivar a criação comercial enquanto tantos cães e gatos esperam adoção na rua. Sobre cuidados como alimentação e castração, o objetivo sempre é proteger a saúde deles com orientação veterinária.',
    ],
    critic: [
      'Concordo que adotar é ótimo. Só acho estranho alguns defensores dos animais criticarem quem gosta de uma raça específica ou cuida com todo amor de um pet em casa.',
    ],
    next: ['A13', 'L1', 'E10'],
  },

  // ---- FAMÍLIA J (extras) ----
  {
    id: 'J7',
    family: 'J',
    match: /\b(sem graca|sem sabor|so salada|matinho|nao gosto de legume|nao gosto de verdura|comida ruim|vegetariano|pescetariano|frango no lugar)\b/i,
    vegan: [
      'Comer só alface seria sem graça mesmo, eu também não aguentaria! O sabor da comida quase sempre vem do tempero, do alho, da cebola, do assado e da textura. E se você já trocou carne vermelha ou virou vegetariano, já deu um passo bacana; só vale lembrar que frango, leite e ovos ainda carregam bastante sofrimento.',
    ],
    critic: [
      'Eu admito que ainda não experimentei muita comida vegetal bem temperada. Quem cresceu com bife e arroz acaba achando que sem carne falta "comida de verdade" no prato.',
    ],
    next: ['J6', 'INT_HOW_TO_START', 'E10'],
  },
  {
    id: 'J13',
    family: 'J',
    match: /\b(emprego|empregos|fazendeiro|pecuarista|frigorifico|pib|agro|agronegocio|sustento|minha familia vive disso|vaqueiro|pescador)\b/i,
    vegan: [
      'Ninguém quer deixar trabalhador rural ou família simples sem renda. Toda economia muda aos poucos, como já aconteceu com várias outras indústrias. Apoiar quem trabalha no campo pra produzir grãos, frutas e novos alimentos garante emprego sem precisar manter esse sofrimento.',
    ],
    critic: [
      'No Brasil o agro paga muita conta e move cidades inteiras do interior. Falar em diminuir isso parece distante de quem depende daquele salário todo mês.',
    ],
    next: ['K1', 'H1', 'D1'],
  },
  {
    id: 'J20',
    family: 'J',
    match: /\b(problemas humanos|gente passando fome|criancas morrendo|guerra|pobreza|miseria|saude publica|educacao|mais importante|prioridade)\b/i,
    vegan: [
      'Combater a fome e a pobreza é urgente demais, e ninguém precisa escolher entre ajudar pessoas e evitar machucar animais. No dia a dia, deixar de comprar carne no almoço não tira tempo nem dinheiro de ajudar quem passa necessidade; na verdade, produzir grãos direto ainda alimenta muito mais gente com menos terra.',
    ],
    critic: [
      'Eu entendo que dá pra fazer os dois. Mas na hora de escolher onde gastar energia política e atenção da sociedade, eu ainda colocaria os problemas humanos na frente.',
    ],
    next: ['A13', 'H1', 'J1'],
  },
  {
    id: 'J22',
    family: 'J',
    match: /\b(agenda globalista|nova ordem|politica|esquerda|direita|comunismo|capitalismo|virou negocio|grande negocio|marcas grandes)\b/i,
    vegan: [
      'Cuidar de animais não tem dono nem partido: tem gente de todas as visões que simplesmente não gosta de ver bicho sofrendo à toa. E quando uma marca grande vende hambúrguer vegetal, é só sinal de que mais pessoas comuns estão procurando opções diferentes.',
    ],
    critic: [
      'Eu acabo ficando desconfiado quando empresas gigantes e campanhas políticas pegam carona na causa. Às vezes parece mais negócio do que cuidado sincero.',
    ],
    next: ['K1', 'E4', 'L1'],
  },
  {
    id: 'J12',
    family: 'J',
    match: /\b(excluido|excluida|festa de familia|comer junto|amigos|namorad|esposa|marido|casa da sogra|nao quero dar trabalho)\b/i,
    vegan: [
      'Essa parte social pesa muito mesmo, talvez até mais que o sabor! Levar um prato gostoso pra dividir na mesa costuma deixar todo mundo à vontade, sem precisar brigar nem dar trabalho pra ninguém.',
    ],
    critic: [
      'É exatamente isso que segura muita gente: ninguém quer ser a pessoa difícil no almoço de domingo ou em cada saída com os amigos.',
    ],
    next: ['D1', 'E10', 'INT_HOW_TO_START'],
  },

  // ---- FAMÍLIA K (extras) ----
  {
    id: 'K6',
    family: 'K',
    match: /\b(lutar por leis|politica publica|mudar a lei|imposto na carne|taxar carne|subsidio|voto|legislacao muda|mude as empresas|mudar as empresas|consumo etico no capitalismo|nao existe consumo etico|nao o meu prato|culpar o consumidor)\b/i,
    vegan: [
      'Cobrar leis melhores e rever incentivos é super importante mesmo, e eu apoio! Só que os políticos costumam seguir o que os eleitores já praticam. Mudar o próprio prato e cobrar regras mais justas andam muito bem juntos.',
    ],
    critic: [
      'Eu acho que imposto mais alto na carne só castiga quem ganha menos se não houver alternativa igualmente barata e gostosa na prateleira.',
    ],
    next: ['K1', 'J1', 'D9'],
  },
  {
    id: 'K11',
    family: 'K',
    match: /\b(carne cultivada|carne de laboratorio|carne celular|vou esperar|no futuro eu paro)\b/i,
    vegan: [
      'Carne cultivada pode ser um avanço gigante pra quem sente muita falta do sabor! Só que enquanto ela não fica barata e comum no mercado, dá pra ir reduzindo aos poucos com o que já temos hoje.',
    ],
    critic: [
      'Quando essa tecnologia chegar com preço bom e gosto igual, aposto que muita gente vai trocar sem nem pensar duas vezes.',
    ],
    next: ['E10', 'J6', 'K1'],
  },

  // ---- FAMÍLIA L (extras) ----
  {
    id: 'L6',
    family: 'L',
    match: /\b(coisa de macho|masculinidade|mulherzinha|frango|soja boy|fresco|frescura|coisa de rico|burgues|classe media)\b/i,
    vegan: [
      'Força e caráter não vêm do que a pessoa come, tanto que existem lutadores, atletas e trabalhadores braçais que vivem super bem sem carne. Cuidar de quem é mais frágil é justamente sinal de coragem, não de frescura.',
    ],
    critic: [
      'Brincadeira à parte, essas ideias antigas ainda pesam bastante em alguns grupos e tornam a conversa mais difícil pra muita gente.',
    ],
    next: ['G1', 'L1', 'D1'],
  },
  {
    id: 'L9',
    family: 'L',
    match: /\b(hitler|nazismo|holocausto|escravidao|comparacao ofensiva|ofensivo comparar|comparar com escrav)\b/i,
    vegan: [
      'Comparações históricas pesadas costumam mais machucar e afastar as pessoas do que ajudar a conversar, então eu evito isso. E sobre quem era vegetariano no passado, isso não prova nada sobre a ideia em si: dá pra falar de respeito aos animais de um jeito simples e respeitoso.',
    ],
    critic: [
      'Agradeço por reconhecer isso. Quando o diálogo evita comparações exageradas, todo mundo consegue ouvir muito melhor.',
    ],
    next: ['L1', 'A10', 'A1'],
  },
  {
    id: 'L18',
    family: 'L',
    match: /\b(imitacao de carne|hamburguer vegano|bacon vegano|quer carne|se gosta do gosto|porque imita|parece carne)\b/i,
    vegan: [
      'É justamente porque muita gente gosta do gosto e da textura do hambúrguer, só não gosta do que acontece pra fazer ele! Trocar por uma versão vegetal permite curtir o mesmo lanche sem machucar ninguém.',
    ],
    critic: [
      'Faz sentido pensar que as pessoas gostam do sabor, não da morte. Mesmo assim, quase toda imitação ainda custa mais caro e nem sempre chega perto do original.',
    ],
    next: ['J6', 'J1', 'E10'],
  },
  {
    id: 'L25',
    family: 'L',
    match: /\b(moda|modinha|dieta da moda|maioria desiste|todo mundo volta|nao dura|apelo emocional|emocional demais)\b/i,
    vegan: [
      'Quando algo vira moda passageira de dieta, muita gente larga mesmo depois de uns meses. Quem muda porque se importa com os animais costuma manter por bem mais tempo, e ter mais opções nas prateleiras só ajuda. E empatia não precisa substituir a razão: as duas caminham juntas.',
    ],
    critic: [
      'Eu ainda vejo muita gente empolgada no início e desistindo depois de um ano por cansaço social ou prático. Isso mostra que o caminho não é tão simples quanto parece.',
    ],
    next: ['M1', 'E10', 'A1'],
  },

  // ---- FAMÍLIA M (extras) ----
  {
    id: 'M6',
    family: 'M',
    match: /\b(rotulo|nao quero rotulo|obsessao|culpa|bitolado|ansiedade|grupo chato|nao quero fazer parte)\b/i,
    vegan: [
      'Você não precisa de rótulo nenhum, nem fazer parte de grupo nenhum, nem viver com culpa pra fazer escolhas mais gentis. É muito mais saudável ir no seu ritmo, cuidando da sua mente e fazendo o que cabe bem na sua vida.',
    ],
    critic: [
      'Essa pressão de perfeição e rótulo acaba cansando muita gente boa. Sem isso, mais pessoas topariam diminuir o consumo sem estresse.',
    ],
    next: ['E10', 'L1', 'M1'],
  },

  // ---- FAMÍLIA N (extras) ----
  {
    id: 'N6',
    family: 'N',
    match: /\b(nao fomos nos que causamos|outra pauta|nao e veganismo|domesticos sao nossa|selvagens nao sao|quem somos nos|brincar de deus)\b/i,
    vegan: [
      'Faz sentido separar o que a gente causa direto nas fazendas do sofrimento que acontece sozinho na mata. A gente não tem solução pra tudo na natureza hoje, mas estudar com cautela formas seguras de ajudar (como vacinas contra raiva ou resgate de filhotes feridos) mostra empatia além das fazendas.',
    ],
    critic: [
      'Mesmo pensando com calma, eu ainda acredito que temos obrigação bem maior com os animais que criamos e prendemos do que com tentar consertar uma floresta inteira.',
    ],
    next: ['N1', 'F1', 'A13'],
  },
  {
    id: 'N15',
    family: 'N',
    match: /\b(biodiversidade|extincao de especies|acabar com floresta|acabar com predador|parasita|controle populacional)\b/i,
    vegan: [
      'Ninguém sério propõe destruir florestas nem sair mexendo às cegas nos predadores, até porque isso poderia piorar tudo. O que se discute é usar ciência ecológica de verdade para entender quando uma ajuda pequena evita dor sem quebrar o ambiente.',
    ],
    critic: [
      'Quando a ideia envolve só ações bem estudadas e localizadas, fica bem mais fácil conversar. O meu receio é quando a teoria parece simples demais para um ecossistema cheio de imprevistos.',
    ],
    next: ['N1', 'N6', 'A1'],
  },
  {
    id: 'N21',
    family: 'N',
    match: /\b(ia sente|ias sentem|robo sente|robos|maquina sente|inteligencia artificial sente|direito de robo|futuro|geracoes futuras|ficcao cientifica)\b/i,
    vegan: [
      'Hoje as IAs e robôs não sentem dor nem medo de verdade, são só programas fazendo contas. Enquanto não houver sinal real de sentimento, o foco continua firme em quem já sofre agora na nossa frente: humanos e animais.',
    ],
    critic: [
      'Ainda bem que concordamos nisso! Falar de direitos de robô agora acaba distraindo dos problemas concretos que a gente pode resolver hoje.',
    ],
    next: ['A1', 'J20', 'N1'],
  },
];

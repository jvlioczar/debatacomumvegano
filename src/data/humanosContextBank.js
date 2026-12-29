/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Contexto de apoio extraído e adaptado de argumentos de ética humana e
// epistemologia (igualdade, hierarquia, aparência, ciência, opinião, classe e
// crítica ao ativismo) para enriquecer o debate de ética animal quando o
// usuário traz paralelos humanos, SEM transformar o site em um debate sobre
// política humana geral.

export const HUMANOS_CONTEXT_NODES = [
  {
    id: 'HUM_IGUALDADE_DIFERENCA',
    family: 'A',
    match: /\b(pessoas sao diferentes|seres sao diferentes|igualdade e utopia|nao somos iguais|tratar igual|mesmo tratamento|direitos iguais e impossivel|igualdade nao existe)\b/i,
    vegan: [
      'Ninguém que defende igual consideração pede que todos sejam idênticos em força, inteligência ou função: humanos também são muito diferentes entre si e nem por isso aceitamos hierarquia moral na hora de evitar dor. A ideia é dar peso parecido a interesses parecidos, como não sofrer. Isso faz mais sentido que exigir igualdade total?',
    ],
    critic: [
      'Concordo que não precisaríamos ser idênticos em talento para ter direitos básicos. A dúvida prática é até onde a diferença entre espécies muda quais interesses devem ter proteção forte e quais ficam em segundo plano.',
    ],
    next: ['A8', 'ADV_MARGINAL_CASES', 'HUM_INTELIGENCIA_MERITO'],
  },
  {
    id: 'HUM_HIERARQUIA_NATURAL',
    family: 'C',
    match: /\b(hierarquia|dominantes e dominados|lei do mais forte|mais forte manda|natureza fez hierarquias|sempre houve dominacao|sempre existiu hierarquia)\b/i,
    vegan: [
      'Na história humana também sempre existiram hierarquias e o uso da força, mas a gente não olha para isso como justificativa moral hoje. Descrever quem domina quem na natureza não decide o que é justo fazer quando temos escolha. Você aceitaria a "lei do mais forte" se o alvo fosse um grupo humano mais fraco?',
    ],
    critic: [
      'A maioria de nós rejeita a lei do mais forte entre pessoas, e isso é ótimo. Só fica em aberto se essa mesma lógica abolicionista vale igual quando envolve animais de produção ou se ainda existe uma diferença de grau.',
    ],
    next: ['C1', 'ADV_HUME', 'HUM_INTELIGENCIA_MERITO'],
  },
  {
    id: 'HUM_INTELIGENCIA_MERITO',
    family: 'A',
    match: /\b(mais inteligente merece|mais capaz merece|capacidade define valor|quem tem menos inteligencia|merito define valor|valor pela inteligencia|qi\b|mais produtivo vale)\b/i,
    vegan: [
      'Capacidade e inteligência servem muito bem para escolher quem faz uma cirurgia ou pilota um avião, não para decidir de quem a dor e a vida importam. Se inteligência definisse valor moral, até humanos com menor capacidade ficariam rebaixados. Por que usar essa régua contra animais se a gente a rejeita entre humanos?',
    ],
    critic: [
      'Entre humanos nós recusamos usar inteligência como régua moral porque partilhamos uma comunidade de respeito mútuo. A questão é saber se o vínculo social e o tipo de espécie não entram nessa conta além da inteligência isolada.',
    ],
    next: ['A8', 'ADV_MARGINAL_CASES', 'HUM_RECIPROCIDADE'],
  },
  {
    id: 'HUM_RECIPROCIDADE',
    family: 'E',
    match: /\b(nao contribui|nao paga imposto|nao tem dever|nao faz acordo|contrato social|reciprocidade|nao retribui|nao devolve nada|so tem direito quem)\b/i,
    vegan: [
      'A reciprocidade faz sentido em acordos entre adultos que podem negociar, mas falha completamente como única base de direitos: bebês, idosos frágeis e pessoas com deficiência severa não contribuem em pé de igualdade e continuam merecendo proteção. No fundo, não é só quem assina o contrato que conta, mas quem pode sofrer. Concorda?',
    ],
    critic: [
      'Esse é um desafio sério para o contratualismo puro. Muitos autores tentam responder dizendo que protegemos humanos vulneráveis por cuidado indireto e laços familiares, algo bem mais fraco com animais de fazenda.',
    ],
    next: ['ADV_MARGINAL_CASES', 'POL_CONTRAT', 'A8'],
  },
  {
    id: 'HUM_BELEZA_APARENCIA',
    family: 'A',
    match: /\b(beleza|aparencia|bonito|bonita|feio|feia|fofo|fofa|fofura|carisma|primeira impressao|estetica|efeito halo|atrativo|pilula preta)\b/i,
    vegan: [
      'A aparência pesa rápido mesmo: estudos mostram que julgamos rostos em menos de um segundo e tendemos a proteger muito mais quem parece bonito ou fofo, tanto entre humanos quanto entre animais (como pandas e filhotes de cachorro) enquanto comemos porcos e peixes sem pensar. Só que beleza nunca muda a capacidade de alguém sofrer ou merecer respeito. Por que a gente deixa a estética pesar tanto na hora de decidir quem importa?',
    ],
    critic: [
      'É verdade que empatia humana responde muito à aparência e à fofura, isso é um viés real da nossa psicologia. A dúvida é se dá para cobrar que as pessoas sintam exatamente a mesma proximidade por um peixe ou um inseto que sentem por um cachorro.',
    ],
    next: ['A2', 'A8', 'ADV_COGNITIVE_BIAS'],
  },
  {
    id: 'HUM_DEFICIENCIA_RESPEITO',
    family: 'A',
    match: /\b(deficiencia intelectual|pessoas com deficiencia|vida com deficiencia|capacitismo|capacitista|nao vale a pena viver|nao podem decidir)\b/i,
    vegan: [
      'É super importante falar disso com respeito: a capacidade de decidir nunca é um interruptor liga-desliga, e pessoas com deficiência têm dignidade inteira e direitos próprios. Quando esse tema entra na ética animal, o ponto nunca é rebaixar ninguém, e sim mostrar que nem mesmo entre humanos a inteligência define o direito de não sofrer. Faz sentido cuidar bem desse paralelo?',
    ],
    critic: [
      'Agradeço esse cuidado com a linguagem. Muitas vezes, quando debates sobre animais citam pessoas com deficiência de forma descuidada, acabam soando ofensivos e afastando quem gostaria de refletir sobre o tema.',
    ],
    next: ['A8', 'A19', 'A25'],
  },
  {
    id: 'HUM_INV_OCIDENTAL',
    family: 'D',
    match: /\b(invencao ocidental|coisa de ocidental|coisa de americano|coisa de europeu|importado da europa|cultura ocidental|so existe no ocidente)\b/i,
    vegan: [
      'A origem geográfica de uma ideia não decide se ela é verdadeira ou justa, e o respeito aos animais nem nasceu só no Ocidente: tradições antigas na Índia e na Ásia defendem não violência há milênios. Mesmo no Brasil, muita comida popular já é vegetal. Onde uma ideia nasceu muda a dor que um animal sente?',
    ],
    critic: [
      'Concordo que origem não invalida uma ideia. O ponto mais realista é lembrar que cada região tem cultura, clima e renda próprios, então modelos prontos de fora nem sempre funcionam igual aqui.',
    ],
    next: ['D1', 'J1', 'E3'],
  },
  {
    id: 'HUM_CIENCIA_OPINIAO',
    family: 'G',
    match: /\b(ciencia e so opiniao|ciencia tambem e opiniao|ciencia e uma opiniao|ciencia e construcao social|cada cientista diz uma coisa|estudo diz tudo)\b/i,
    vegan: [
      'A frase confunde uma opinião isolada com o método que corrige opiniões pela evidência. Um estudo solto pode falhar, mas quando décadas de pesquisas independentes convergem (como em nutrição vegetal ou na dor em vertebrados), isso pesa muito mais do que um palpite pessoal. Como você decide em qual evidência confiar?',
    ],
    critic: [
      'É verdade que método científico não é igual a opinião pessoal. Ainda assim, em nutrição e clima existe bastante debate sobre detalhes e tamanho do efeito, então é normal manter cautela com certezas absolutas.',
    ],
    next: ['HUM_CIENCIA_ERROU', 'HUM_CONSENSO_AUTORIDADE', 'G1'],
  },
  {
    id: 'HUM_CIENCIA_ERROU',
    family: 'G',
    match: /\b(ciencia ja errou|cientistas ja erraram|antes diziam que ovo|antes diziam que carne|muda toda hora|ciencia nao acerta|nao da pra confiar na ciencia)\b/i,
    vegan: [
      'Quando a ciência corrige um erro antigo, é justamente o método funcionando, não falhando! O mesmo processo que revisou erros do passado é o que hoje confirma com mais precisão tanto que animais sentem dor quanto que uma dieta vegetal planejada sustenta saúde. Se não confiarmos no processo que se corrige, em que base melhor podemos nos apoiar?',
    ],
    critic: [
      'Eu valorizo o método de autocorreção, só acho que isso também recomenda humildade diante de conclusões fortes demais hoje. O que parece consenso agora ainda pode ser afinado com novos dados.',
    ],
    next: ['HUM_CIENCIA_OPINIAO', 'ADV_UNCERTAINTY', 'G1'],
  },
  {
    id: 'HUM_CONSENSO_AUTORIDADE',
    family: 'G',
    match: /\b(consenso cientifico e autoridade|argumento de autoridade|falacia de autoridade|quem define o que e fato|os poderosos definem|comissao comprada)\b/i,
    vegan: [
      'Apelo à autoridade é aceitar algo só porque alguém famoso disse; consenso científico é o acordo independente de milhares de pesquisadores que testaram e tentaram refutar os dados uns dos outros. Vale sempre conferir conflito de interesse e método, claro, mas descartar o consenso inteiro sem mostrar erro nos dados deixa a conversa sem chão. Que tipo de dado mudaria sua visão?',
    ],
    critic: [
      'Desconfiar de financiamento e conflito de interesse é saudável dos dois lados, inclusive em pesquisas sobre dieta e indústria de alimentos. O equilíbrio está em ler os métodos, não só o título da manchete.',
    ],
    next: ['HUM_MIDIA_MENTE', 'G1', 'ADV_UNCERTAINTY'],
  },
  {
    id: 'HUM_MIDIA_MENTE',
    family: 'L',
    match: /\b(a midia mente|imprensa mente|nada e verdade|tudo e manipulacao|tudo e propaganda|nao acredito em nada|tudo fake)\b/i,
    vegan: [
      'Desconfiar de manchete sensacionalista e conferir a fonte é uma ótima atitude! Mas de "a mídia erra às vezes" não segue "então nada é verdade". Mesmo fora de qualquer documentário ou notícia, fatos básicos sobre leite, ovos e criação de gado podem ser checados direto em manuais técnicos da própria pecuária. Qual fonte você considera mais confiável para checar isso?',
    ],
    critic: [
      'Faz sentido separar exagero de mídia do fato verificável. Quando a conversa fica apoiada em dados diretos e fáceis de conferir, os dois lados avançam bem mais rápido.',
    ],
    next: ['L27', 'INT_SOURCES', 'HUM_CONSENSO_AUTORIDADE'],
  },
  {
    id: 'HUM_SO_OPINIAO',
    family: 'E',
    match: /\b(e so minha opiniao|so a minha opiniao|tenho direito a minha opiniao|cada um tem sua verdade|minha verdade|direito de opinar)\b/i,
    vegan: [
      'Todo mundo tem direito de expressar opinião sobre gosto pessoal, claro. Mas o direito de ter uma opinião não torna a afirmação automaticamente correta nem impede questionamento quando existe um terceiro envolvido que sente dor. Se alguém dissesse "é só minha opinião que maltratar gato é tranquilo", isso encerraria o assunto?',
    ],
    critic: [
      'Concordo que dizer "é só minha opinião" não prova nada por si só. Mesmo assim, quando uma conversa vira cobrança moral pesada, as pessoas acabam usando essa frase como escudo para encerrar o atrito.',
    ],
    next: ['E3', 'E1', 'ADV_MORAL_ANTIREALISM'],
  },
  {
    id: 'HUM_COMER_BEM_DINHEIRO',
    family: 'J',
    match: /\b(comer bem e (?:so )?(?:uma )?questao de escolha|ninguem passa fome|tem comida sobrando|pobre come mal porque quer|so nao come bem quem nao quer|falta forca de vontade pra comer)\b/i,
    vegan: [
      'É verdade que grãos básicos como arroz e feijão costumam ser baratos, mas dizer que comer bem é só força de vontade ignora a realidade de quem trabalha demais, tem pouco tempo, vive longe de boas feiras ou convive com insegurança alimentar. Por isso a ética animal precisa andar junto com acesso real, e não com culpa em cima de quem tem menos escolha. Como deixar opções vegetais mais práticas e baratas para todos?',
    ],
    critic: [
      'Muito bom ouvir esse cuidado! Quando um debate reconhece que tempo, acesso e renda pesam de verdade no prato de quem trabalha duro, fica bem mais fácil conversar sem elitismo.',
    ],
    next: ['J1', 'E10', 'J3'],
  },
  {
    id: 'HUM_CULPA_ORIGEM_ATIVISTA',
    family: 'L',
    match: /\b(era so uma piada|so uma piada|humor nao faz mal|piada de churrasco|querem chamar atencao|fazem por culpa|culpa burguesa|sinalizacao de virtude|sinalizar virtude)\b/i,
    vegan: [
      'Atribuir culpa oculta ou dizer que "foi só piada" desvia o olhar da ideia em si: mesmo que a motivação de alguém não seja perfeita ou que o tom seja brincalhão, isso não muda se a prática causa dor evitável. Vamos deixar de lado as motivações imaginadas e as piadas por um segundo: o argumento sobre sofrimento animal para você para de pé ou falha em algum ponto?',
    ],
    critic: [
      'Humor leve quebra gelo e não deveria virar tribunal. Mas eu reconheço que, quando o debate fica só em piada ou suspeita sobre a intenção do outro, nenhum lado responde realmente ao argumento.',
    ],
    next: ['L1', 'ADV_COGNITIVE_BIAS', 'E1'],
  },
];

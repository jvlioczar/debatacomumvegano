/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Contexto histórico resumido e verificado sobre a ética animal e o veganismo
// (da Antiguidade até as declarações científicas recentes e a história no Brasil,
// incluindo a disputa original entre Donald Watson e Leslie Cross na Vegan Society).

export const HISTORIA_NODES = [
  {
    id: 'HIS_MODA_RECENTE',
    family: 'D',
    match: /\b(modinha|moda recente|moda nova|coisa de internet|coisa da geracao|geracao z|surgiu ontem|coisa nova|antes ninguem falava|sempre comeram agora inventaram)\b/i,
    vegan: [
      'A palavra "vegano" só ganhou esse nome em 1944, mas a ideia é bem antiga: no século III Porfírio já defendia não matar animais, e o poeta árabe Al-Ma\'arri já recusava carne, leite, ovos e mel há cerca de mil anos. A internet só facilitou conversar sobre algo que já vinha crescendo há séculos. Sabendo disso, o que você acha que faz uma ideia atravessar tanto tempo assim?',
    ],
    critic: [
      'É justo reconhecer que a discussão filosófica é antiga e não nasceu nas redes sociais. Mesmo assim, por séculos foi uma postura bem minoritária; a minha dúvida é se hoje ela realmente alcança escala prática na sociedade inteira.',
    ],
    next: ['HIS_ANTIGUIDADE', 'HIS_BENTHAM_SALT', 'HIS_BRASIL'],
  },
  {
    id: 'HIS_ANTIGUIDADE',
    family: 'D',
    match: /\b(porfirio|al[- ]?maarri|almaarri|antiguidade|idade media|seculo iii|historia do veganismo|origem do veganismo|historia antiga)\b/i,
    vegan: [
      'A história do respeito aos animais vai muito antes da era moderna: Porfírio escreveu contra matar animais no século III, e Al-Ma\'arri já rejeitava carne, peixe, leite, ovos e mel na poesia há cerca de mil anos. Isso ajuda a derrubar o mito de que se preocupar com animais nasceu ontem no Ocidente. Que tipo de tradição histórica pesa mais na sua visão?',
    ],
    critic: [
      'Esses autores mostram que a crítica existe há muito tempo, mas também mostram como ela permaneceu rara por séculos diante de fome e escassez. Hoje temos mais escolha, concordo, mas os costumes continuam fortes.',
    ],
    next: ['HIS_BENTHAM_SALT', 'HUM_INV_OCIDENTAL', 'HIS_WATSON_CROSS'],
  },
  {
    id: 'HIS_BENTHAM_SALT',
    family: 'A',
    match: /\b(bentham|jeremy bentham|henry salt|primatt|humphry primatt|1789|1822|1892|1776|nao e se podem pensar|se podem sofrer)\b/i,
    vegan: [
      'Humphry Primatt (1776) e Jeremy Bentham (1789) ajudaram a virar a chave com uma pergunta direta: o ponto moral não é se os animais raciocinam ou falam, mas se podem sofrer. Em 1822 saiu uma das primeiras leis nacionais contra maus-tratos na Grã-Bretanha e, em 1892, Henry Salt já defendia direitos animais ligados ao progresso social. Você acha que o critério de Bentham ainda responde bem hoje?',
    ],
    critic: [
      'A pergunta de Bentham é ótima para condenar crueldade gratuita. A minha dúvida continua sendo prática: reconhecer que sofrem basta para igualar o status moral deles ao nosso, ou ainda existem níveis diferentes de proteção?',
    ],
    next: ['HIS_MODERNA_OXFORD', 'A8', 'A1'],
  },
  {
    id: 'HIS_WATSON_CROSS',
    family: 'L',
    match: /\b(donald watson|leslie cross|watson|vegan society|sociedade vegana|1944|1945|1950|1957|vegan news|quem inventou o veganismo|quem criou a palavra|disputa interna|plant milk)\b/i,
    vegan: [
      'A própria origem da palavra já tinha esse debate! Donald Watson criou o termo "vegano" em novembro de 1944 e fundou a Vegan Society em 1945 focando na dieta sem derivados animais e incentivando evitar outros usos, num tom acolhedor. Depois, Leslie Cross assumiu em 1950 querendo endurecer a definição como exigência estrita de direitos animais, chegou a revogar os títulos honorários dos fundadores e a sociedade encolheu de cerca de 600 para 240 membros antes de mudar o texto de novo em 1957. Essa história ensina algo valioso: exigir pureza rígida demais costuma afastar gente que ajudaria. Como você vê o equilíbrio entre firmeza ética e acolhimento?',
    ],
    critic: [
      'Essa disputa entre Watson e Cross é um exemplo clássico! Quando um movimento fecha demais a definição e vira fiscalização de quem é "puro", perde apoio real muito rápido. Você prefere uma visão mais ampla como a de Watson ou mais estrita como a de Cross?',
    ],
    next: ['HIS_DEFINICAO_VERDADEIRO_VEGANO', 'L1', 'ADV_REFORM_VS_ABOLITION'],
  },
  {
    id: 'HIS_DEFINICAO_VERDADEIRO_VEGANO',
    family: 'L',
    match: /\b(verdadeiro vegano|vegano de verdade|nao e vegano|definicao de veganismo|definicao oficial|fiscal de veganismo|purista|pureza vegana|gatekeeping)\b/i,
    vegan: [
      'Até dentro da história da Vegan Society essa disputa já existia entre Donald Watson (1944), mais aberto e focado em atrair pessoas, e Leslie Cross (1950), mais rígido e voltado a exigir adesão total a direitos animais. Na prática, ficar policiando quem merece o rótulo ajuda menos os animais do que apoiar passos reais e honestos no dia a dia. Para você, o que importa mais: a pureza do rótulo ou reduzir sofrimento de verdade?',
    ],
    critic: [
      'Bom saber dessa história! Quando alguém vira fiscal do rótulo, a conversa trava em vez de avançar. Faz muito mais sentido avaliar o impacto concreto de cada passo.',
    ],
    next: ['HIS_WATSON_CROSS', 'ADV_REFORM_VS_ABOLITION', 'E10'],
  },
  {
    id: 'HIS_MODERNA_OXFORD',
    family: 'A',
    match: /\b(ruth harrison|animal machines|grupo de oxford|richard ryder|peter singer|animal liberation|libertacao animal|tom regan|1964|1970|1975|1983|historia moderna)\b/i,
    vegan: [
      'Nos anos 1960 e 1970 o debate ganhou fôlego moderno: Ruth Harrison expôs a criação industrial em 1964 (Animal Machines), Richard Ryder cunhou "especismo" em 1970, Peter Singer lançou Animal Liberation em 1975 e Tom Regan defendeu direitos dos animais em 1983. Isso tirou o tema da conversa vaga e levou para a ética, o direito e a ciência. Qual dessas ideias você acha mais convincente ou mais contestável?',
    ],
    critic: [
      'É uma tradição intelectual respeitável, sem dúvida. Mesmo assim, entre os próprios filósofos do movimento existem visões diferentes (como o utilitarismo de Singer e os direitos de Regan), o que mostra que o tema ainda admite debate sério.',
    ],
    next: ['HIS_DECLARACOES', 'ADV_THRESHOLD_DEONT', 'POL_UTIL'],
  },
  {
    id: 'HIS_DECLARACOES',
    family: 'A',
    match: /\b(declaracao de cambridge|declaracao de montreal|declaracao de nova york|2012|2022|2024|consciencia animal|nova york sobre consciencia)\b/i,
    vegan: [
      'O consenso científico e filosófico vem avançando rápido: em 2012 a Declaração de Cambridge reconheceu consciência em muitos animais não humanos; em 2022 a Declaração de Montreal (cerca de 550 pesquisadores) apontou a exploração animal como injusta; e em 2024 a Declaração de Nova York afirmou possibilidade realista de consciência em todos os vertebrados e parte dos invertebrados, defendendo precaução. Diante desses documentos recentes, o que ainda justifica ignorar esse risco?',
    ],
    critic: [
      'Esses documentos fortalecem o cuidado contra sofrimento desnecessário, reconheço. A parte mais difícil continua sendo traduzir "possibilidade realista" em regras práticas para cada espécie e cada situação econômica.',
    ],
    next: ['A2', 'ADV_UNCERTAINTY', 'HUM_CONSENSO_AUTORIDADE'],
  },
  {
    id: 'HIS_BRASIL',
    family: 'D',
    match: /\b((?:historia|protecao|movimento|veganismo|direitos)(?: \w+){0,3} (?:no|do) brasil|brasil(?: \w+){0,4} (?:comecou|surgiu|protecao animal|movimento|historia)|uipa|1895|constituicao de 1988|artigo 225|lei 9605|9\.605|crimes ambientais|marly winckler|svb|sociedade vegetariana brasileira|nina rosa|naconecy|anda\b|veddas|vista[- ]?se|instituto royal)\b/i,
    vegan: [
      'No Brasil a proteção animal também tem estrada longa! A UIPA nasceu em São Paulo em 1895, a Constituição de 1988 proibiu crueldade no artigo 225, a Lei 9.605 de 1998 tornou maus-tratos crime, Marly Winckler fundou a Sociedade Vegetariana Brasileira em 2003, e nos anos seguintes surgiram iniciativas como Instituto Nina Rosa, o livro de Carlos Naconecy (2006), Vista-se, ANDA e VEDDAS (2008). Como você enxerga essa evolução brasileira no seu próprio dia a dia?',
    ],
    critic: [
      'Legal lembrar dessa história brasileira, porque mostra que o tema não é só importado. Ao mesmo tempo, o Brasil tem uma tradição enorme de churrasco e pecuária, então a transição cultural por aqui ainda encontra muita resistência prática.',
    ],
    next: ['D9', 'D1', 'HUM_INV_OCIDENTAL'],
  },
];

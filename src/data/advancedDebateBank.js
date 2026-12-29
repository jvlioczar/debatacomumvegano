/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Camada de alta complexidade (Megabrain Avançado) para debatedores experientes,
// filósofos, cientistas ou pessoas com argumentação muito sofisticada.
// Responde com rigor lógico, honestidade intelectual (inclusive concedendo pontos
// fortes reais!) e perguntas socráticas profundas em português claro.

export const ADVANCED_DEBATE_NODES = [
  {
    id: 'ADV_HUME',
    family: 'C',
    match: /\b(hume|lei de hume|falacia naturalista|ge moore|g e moore|do ser nao sai|ser nao gera dever|ser ao dever|do e ao deve|is ought|fato e valor|normatividade|descritivo e normativo)\b/i,
    vegan: [
      'Você foi direto ao ponto mais preciso: descrever um fato biológico ou evolutivo não cria, sozinho, um dever moral. A ponte que falta é uma premissa de valor simples e difícil de rejeitar: evitar sofrimento grave sem necessidade é bom. Como você responderia a quem aceita essa premissa de valor junto com o fato de que animais sentem dor?',
    ],
    critic: [
      'Concordo que saltar direto de "é natural" para "é certo" viola a distinção entre fato e valor. Só que o outro lado também precisa justificar sua premissa normativa: por que a capacidade de sentir dor, sozinha, gera um dever vinculante de mesmo peso entre espécies diferentes?',
    ],
    next: ['E3', 'A1', 'POL_UTIL'],
  },
  {
    id: 'ADV_NON_IDENTITY',
    family: 'B',
    match: /\b(nao identidade|parfit|derek parfit|logica do larder|replaceable|substituibilidade|assimetria populacional|assinatura de vida|vida que vale a pena viver|conclusao repugnante|repugnant conclusion)\b/i,
    vegan: [
      'Esse é um dos pontos mais sutis da ética populacional! O problema da "lógica da despensa" é duplo: primeiro, ela só funcionaria se a vida média nas fazendas fosse realmente positiva (o que falha na criação intensiva); segundo, pela mesma substituibilidade, criar uma pessoa nova feliz também justificaria matar outra mais velha sem dor. Você aceitaria esse princípio no caso humano?',
    ],
    critic: [
      'É verdade que a substituibilidade fica contra-intuitiva quando aplicada a humanos com projetos de longo prazo. Mesmo assim, para seres sem planejamento futuro contínuo, há filósofos sérios discutindo se a conta de bem-estar líquido agregado funciona de modo diferente. Onde você traça essa diferença sem recorrer a um truque conceitual?',
    ],
    next: ['B7', 'B2', 'POL_UTIL'],
  },
  {
    id: 'ADV_UNCERTAINTY',
    family: 'A',
    match: /\b(incerteza moral|outras mentes|problema das outras mentes|nocicepcao|valor esperado|expected value|moral weights|pesos morais|solipsismo|falsificavel|popper|epistemolog\w*)\b/i,
    vegan: [
      'Sob incerteza sobre outras mentes, nunca temos certeza absoluta nem sobre outro humano, apenas convergência de evidências comportamentais e neurais. Quando há probabilidade razoável de sofrimento e custo baixo para evitar o risco, o valor esperado favorece claramente a precaução. Qual nível mínimo de evidência você exigiria para aplicar precaução?',
    ],
    critic: [
      'Aplicar precaução faz muito sentido diante de baixo custo e alta probabilidade, como em mamíferos. A minha dúvida é como calibrar pesos morais quando a probabilidade cai muito, como em invertebrados simples, sem paralisar qualquer decisão prática.',
    ],
    next: ['A2', 'A3', 'POL_EA_LONG'],
  },
  {
    id: 'ADV_EXTERNALITIES',
    family: 'K',
    match: /\b(externalidade|externalidades|tragedia dos comuns|dilema do prisioneiro|teoria dos jogos|elasticidade|oferta inelastica|custo de oportunidade|falha de mercado|bem publico|free rider|carona)\b/i,
    vegan: [
      'Ótima análise estrutural! Na prática, o abate é uma externalidade negativa severa sem preço real na etiqueta, e o boicote puro sofre do problema do carona. Mas em mercados reais com elasticidade positiva, quedas cumulativas na demanda deslocam o ponto de equilíbrio e tornam viáveis alternativas baratas e regulação futura. Você acha que ação coletiva e escolha individual são substitutas ou complementares?',
    ],
    critic: [
      'Concordo que há externalidades não precificadas e que demanda acumulada ajuda a financiar inovação. Ainda assim, do ponto de vista de custo-benefício, internalizar custos via regulação ou investimento em proteína alternativa tende a superar em muito o impacto marginal de uma dieta individual isolada.',
    ],
    next: ['K1', 'K6', 'POL_PRAGM'],
  },
  {
    id: 'ADV_MARGINAL_CASES',
    family: 'A',
    match: /\b(casos marginais|argumento dos casos marginais|sobreposicao de especies|species overlap|traco moral|propriedade relevante|assimetria moral|supervenien\w*|arbitrariedade)\b/i,
    vegan: [
      'O teste dos casos marginais é tão forte justamente porque obriga a escolher uma propriedade moral real e constante: se o critério for racionalidade, linguagem ou agência moral, ele exclui alguns humanos; se for pertencimento biológico à espécie, vira fronteira arbitrária. Qual critério único inclui todos os humanos que você protege e deixa de fora todos os animais de fazenda?',
    ],
    critic: [
      'Alguns defensores respondem que direitos não precisam apoiar-se só numa propriedade individual isolada, mas também em tipos naturais, relações comunitárias e instituições de proteção mútua. Você diria que esse tipo de resposta relacional falha por completo, ou apenas parece menos limpa logicamente?',
    ],
    next: ['A8', 'A19', 'POL_CONTRAT'],
  },
  {
    id: 'ADV_NEGATIVE_UTIL',
    family: 'N',
    match: /\b(utilitarismo negativo|utilitarismo de preferencias|monstro de utilidade|assimetria dor prazer|axiologia|sofrimento liquido|antinatalismo|senciencia negativa)\b/i,
    vegan: [
      'A distinção entre evitar dor extrema e maximizar prazer é central em ética animal: mesmo sem aderir a um utilitarismo negativo estrito, quase toda teoria moral aceita que existe uma assimetria forte contra infligir sofrimento severo por benefício trivial. Em que cenário real você diria que o prazer compensa um sofrimento agudo e prolongado?',
    ],
    critic: [
      'O risco de uma visão focada só em minimizar sofrimento é escorregar para conclusões radicais, como desejar menos vida mesmo quando há prazer real. Como você equilibra reduzir dor sem perder de vista experiências positivas genuínas?',
    ],
    next: ['N1', 'N11', 'POL_UTIL'],
  },
  {
    id: 'ADV_THRESHOLD_DEONT',
    family: 'F',
    match: /\b(deontologia de limiar|threshold deontology|restricao lateral|side constraint|nozick|absolutismo moral|consequencialismo de regras|equilibrio reflexivo)\b/i,
    vegan: [
      'Usar equilíbrio reflexivo e restrições laterais com limiar resolve bem os casos extremos: você pode abrir uma exceção em emergência extrema (como sobrevivência ou cura de doença grave) sem perder a proibição firme contra matar por gosto no almoço. Esse modelo com limiar parece coerente para você?',
    ],
    critic: [
      'A ideia de limiar é muito elegante, mas abre a pergunta clássica: onde exatamente fica o ponto de virada? Se aceitamos pesar danos e benefícios para definir o limiar, não estamos voltando parcialmente ao consequencialismo?',
    ],
    next: ['F1', 'I1', 'POL_DEONT'],
  },
  {
    id: 'ADV_REFORM_VS_ABOLITION',
    family: 'B',
    match: /\b(reforma ou abolicao|abolicao|reformismo|abolicionismo|bem estarismo|bem estarista|francione|gary francione|welfarismo|novas reformas|jaula maior|welfare washing|humane washing)\b/i,
    vegan: [
      'Esse é um debate interno super sério entre defensores dos animais! O risco real do reformismo é legitimar o consumo com selos confortáveis; o risco do abolicionismo puro é perder ganhos imediatos para bilhões de animais que sofrem agora. Como medir empiricamente qual estratégia reduz mais sofrimento ao longo de dez anos?',
    ],
    critic: [
      'Acho muito saudável que o próprio movimento questione a própria estratégia. Se reformas tangíveis ajudam animais vivos hoje enquanto a cultura amadurece, por que recusá-las por pureza teórica?',
    ],
    next: ['B1', 'K6', 'POL_PRAGM'],
  },
  {
    id: 'ADV_MORAL_ANTIREALISM',
    family: 'E',
    match: /\b(antirrealismo|teoria do erro|error theory|mackie|j l mackie|niilismo moral|emotivismo|expressivismo|nao cognitivismo|construtivismo|realismo moral|objetividade moral)\b/i,
    vegan: [
      'Mesmo sob uma leitura antirrealista ou construtivista (onde valores nascem de preferências e empatia humanas, não de partículas cósmicas), quase todos nós continuamos querendo evitar crueldade gratuita e manter coerência com nossas próprias intuições. Não precisamos de realismo metafísico para notar que quem condena torturar um cachorro tem boas razões internas para rever o que financia no prato. Concorda?',
    ],
    critic: [
      'É uma resposta honesta: mesmo sem verdades morais objetivas no universo, ainda dá para apelar à consistência interna com os próprios valores de quem ouve. Só fica claro que a disputa deixa de ser "verdade absoluta" e vira persuasão ética.',
    ],
    next: ['E3', 'E5', 'POL_ETICA_DISCURSO'],
  },
  {
    id: 'ADV_COGNITIVE_BIAS',
    family: 'L',
    match: /\b(dissonancia cognitiva|paradoxo da carne|4ns|melanie joy|carnismo|status quo|raciocinio motivado|vies de confirmacao|reatancia|justificacao do sistema|negacao de mente)\b/i,
    vegan: [
      'Conhecer esses vieses (como negar mente aos animais que comemos ou reagir com resistência quando nos sentimos cobrados) ajuda demais a debater melhor! Afinal, vieses atingem os dois lados, inclusive ativistas que exageram dados. Como você acha que dá pra conversar sobre isso de um jeito que convide à reflexão em vez de ativar defesa automática?',
    ],
    critic: [
      'O curioso é que apontar viés cognitivo também pode virar armadilha se usado para desqualificar qualquer discordância. Como distinguir um viés real de uma objeção legítima que merece resposta séria?',
    ],
    next: ['E12', 'L1', 'INT_CONCEDE'],
  },
  {
    id: 'ADV_DEMOCRACY_LAW',
    family: 'E',
    match: /\b(paternalismo|neutralidade liberal|pluralismo razoavel|consenso sobreposto|overlapping consensus|rawlsiano|desobediencia civil|autonomia deliberativa)\b/i,
    vegan: [
      'Dentro do pluralismo razoável, a neutralidade do Estado termina onde começa dano significativo a terceiros vulneráveis. A questão central nunca é impor um gosto pessoal por decreto, mas discutir se os animais contam como terceiros com interesse básico em não sofrer. Se contarem, protegê-los fere ou cumpre o princípio liberal?',
    ],
    critic: [
      'A resposta depende justamente de haver consenso suficiente na sociedade sobre esse status moral. Sem um mínimo de acordo democrático, leis rígidas demais acabam gerando rejeição e retrocesso.',
    ],
    next: ['POL_LIBERAL', 'POL_CONTRAT', 'E2'],
  },
  {
    id: 'ADV_DIGITAL_MINDS',
    family: 'N',
    match: /\b(senciencia digital|substratismo|substrato|funcionalismo|mente artificial|consciencia artificial|senciencia de ia|superinteligencia|s-risk|riscos s|sofrimento astronomico)\b/i,
    vegan: [
      'O ponto sobre substratismo é fascinante: se a consciência vier da organização da informação e não apenas de neurônios de carbono, no futuro poderemos criar mentes digitais capazes de sofrer em escala imensa. Mas o teste prático mais imediato para a nossa geração ainda é provar que sabemos respeitar seres de carne e osso que já sofrem hoje. Concorda que isso prepara a cultura para o futuro?',
    ],
    critic: [
      'É uma hipótese instigante e vale manter humildade científica sobre ela. Ainda assim, enquanto não temos um teste confiável nem para invertebrados simples, parece arriscado agir com certezas fortes sobre mentes artificiais.',
    ],
    next: ['N21', 'ADV_UNCERTAINTY', 'N1'],
  },
];

// Palavras-chave que sinalizam que o usuário está debatendo em alto nível
// (ativa tom intelectualmente rigoroso no motor socrático e reconhece o mérito no veredito).
export const ADVANCED_REASONING_RE = /\b(lei de hume|fal[aá]cia naturalista|premissa|axioma|epistemol|ontol[oó]g|utilitarism|consequencialism|deontolog|contratualism|non[- ]identity|n[aã]o[- ]identidade|parfit|rawls|v[eé]u da ignor[aâ]ncia|kant|nozick|externalidade|elasticidade|teoria dos jogos|dilema do prisioneiro|trag[eé]dia dos comuns|incerteza moral|valor esperado|casos marginais|supervenien|normativ|descritiv|antirrealism|construtivism|equil[ií]brio reflexivo|falsific[aá]vel|disson[aâ]ncia cognitiva|paradoxo da carne|assimetria|custo de oportunidade|bem p[uú]blico|carona|free rider|pluralism|consenso sobreposto|substratism|funcionalism|nocicep[cç][aã]o|senci[eê]ncia digital|supondo que|se aceitarmos|concedo que|distin[cç][aã]o|contra[- ]?exemplo|redu[cç][aã]o ao absurdo|coer[eê]ncia interna)\b/i;

export const ADVANCED_SOCRATIC_PROBES = {
  vegan: [
    'Se aceitarmos esse princípio como regra geral, qual é o contra-exemplo mais forte que ele ainda precisa explicar?',
    'A distinção que você fez depende de um traço verificável nos fatos ou de uma fronteira convencional que adotamos por hábito?',
    'Mesmo concedendo a sua premissa mais forte, ela ainda se mantém sob o véu da ignorância se você não soubesse em qual posição nasceria?',
    'Qual evidência concreta ou mudança de circunstância faria você revisar essa conclusão?',
  ],
  devil: [
    'Qual é o contra-exemplo mais difícil contra a sua própria tese, e como você responde a ele sem abrir mão da coerência?',
    'Se tivermos incerteza real sobre custos e consequências, qual critério decisório você prioriza na prática?',
    'Essa posição exige algum princípio novo que a maioria das pessoas rejeitaria em outras áreas da ética?',
    'Entre o ideal normativo e a eficácia prática no mundo real, onde você aceitaria fazer uma concessão estratégica?',
  ],
};

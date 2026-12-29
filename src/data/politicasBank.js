/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Todas as 29 objeções políticas e éticas (+ visão pela esquerda e pela direita)
// conectadas a https://pelosanimais.biblioverse.org/objecoes-politicas.html.
// Escritas em português natural, respeitoso e socrático: partem sempre dos
// valores da própria pessoa antes de fazer uma pergunta que leva à reflexão.

export const POLITICAS_NODES = [
  {
    id: 'POL_ESQUERDA',
    family: 'K',
    label: 'Esquerda e justiça social',
    match: /\b(sou de esquerda|pela esquerda|visao de esquerda|na esquerda|progressista|socialista|socialismo)\b/i,
    vegan: [
      'Muita gente de esquerda se conecta com os animais justamente pelos valores que já defende: igualdade, proteção dos mais vulneráveis e crítica a qualquer dominação. Se nenhuma hierarquia vale só porque sempre existiu, por que a hierarquia entre espécies ficaria de fora?',
      'A indústria da carne usa o corpo de quem não pode falar, votar nem resistir, em uma escala gigante. Como conciliar combater a opressão humana enquanto financiamos esse sistema no prato quando existe alternativa barata?',
    ],
    critic: [
      'Eu compartilho a preocupação com os vulneráveis, mas na prática a esquerda precisa priorizar salários, moradia e fome antes de colocar uma mudança alimentar difícil no centro da pauta.',
    ],
    next: ['POL_MARX', 'POL_INTERSEC', 'J20'],
  },
  {
    id: 'POL_DIREITA',
    family: 'D',
    label: 'Direita e responsabilidade pessoal',
    match: /\b(sou de direita|pela direita|visao de direita|na direita|liberal na economia|centro direita)\b/i,
    vegan: [
      'Pela direita também existem argumentos bem fortes pelos animais: responsabilidade pessoal pelo que se compra (sem depender do Estado!), não agressão contra quem é inocente e compaixão como virtude de caráter. Se a liberdade de cada um termina onde começa o dano ao outro, isso não valeria também para um animal que sente dor?',
      'Você não precisa ser de esquerda nem pedir proibição estatal pra evitar financiar sofrimento. Escolher diferente no mercado é responsabilidade individual pura. Como você vê essa ideia?',
    ],
    critic: [
      'Eu valorizo liberdade individual e responsabilidade, mas também desconfio de movimentos que começam na escolha pessoal e depois tentam proibir ou taxar a comida de todo mundo.',
    ],
    next: ['POL_LIBERT', 'POL_CONSERV', 'E2'],
  },
  {
    id: 'POL_LIBERAL',
    family: 'E',
    label: 'Liberalismo',
    match: /\b(liberalismo|liberal|direitos liberais|sujeito de direitos|estado de direito)\b/i,
    vegan: [
      'O liberalismo nasceu pra proteger indivíduos contra abusos e danos sem justificativa, até quem não tem força pra se defender sozinho. Se bebês e pessoas com deficiência têm direitos mesmo sem usar plena razão, qual critério impediria incluir outros seres que sentem dor?',
    ],
    critic: [
      'Eu concordo em evitar crueldade, mas dentro da tradição liberal os direitos plenos sempre foram ligados a cidadãos que compartilham leis e liberdades políticas.',
    ],
    next: ['POL_LIBERT', 'A21', 'E1'],
  },
  {
    id: 'POL_LIBERT',
    family: 'E',
    label: 'Libertarianismo',
    match: /\b(libertarian\w*|ancap|anarcocapital\w*|propriedade e sagrada|nao agressao|pna|imposto e roubo)\b/i,
    vegan: [
      'No libertarianismo, a regra central é não agredir quem é inocente e não tratar indivíduos como propriedade sem consentimento. Se um animal sente dor, tem medo e quer viver, como alguém poderia legitimamente chamá-lo de propriedade e agredi-lo só porque comprou?',
      'Pense nisso pelo princípio da não agressão: o mercado só deveria negociar coisas, não seres que sofrem. Onde exatamente você traça a linha entre o que pode ser propriedade e quem não pode?',
    ],
    critic: [
      'Para mim, o princípio da não agressão vale entre pessoas capazes de respeitá-lo reciprocamente. Estender isso aos animais parece transformar uma regra clara em algo impossível de aplicar.',
    ],
    next: ['A24', 'E2', 'K1'],
  },
  {
    id: 'POL_CONSERV',
    family: 'D',
    label: 'Conservadorismo',
    match: /\b(conservador\w*|preservar a tradicao|invencao moderna|mudar devagar|edmund burke|prudencia)\b/i,
    vegan: [
      'O conservadorismo sério quer preservar o que é bom e funciona, mas também reconhece que a tradição precisa de cuidado e prudência, nunca de crueldade cega. Muitas tradições respeitavam o vínculo com a criação familiar, bem diferente das granjas industriais de hoje. Preservar compaixão e caráter não combina mais com evitar dor desnecessária?',
    ],
    critic: [
      'Concordo em criticar exageros industriais modernos. Mesmo assim, desconfio de rupturas rápidas com costumes antigos que estruturam famílias e cidades inteiras.',
    ],
    next: ['D1', 'POL_VIRTUDES', 'B4'],
  },
  {
    id: 'POL_MARX',
    family: 'K',
    label: 'Marxismo',
    match: /\b(marx\w*|luta de classes|burguesia|proletariado|materialismo|mais valia|exploracao de classes|anticapitalis\w*)\b/i,
    vegan: [
      'A crítica marxista olha para quem trabalha e quem é tratado como mercadoria num sistema movido por lucro. Nas fazendas industriais, bilhões de animais são literalmente transformados em mercadoria viva, e os trabalhadores dos frigoríficos também sofrem com condições duras. Se a gente quer superar a exploração, por que deixar essa engrenagem intacta?',
      'Ninguém precisa escolher entre lutar por salários justos e evitar pagar pelo sofrimento animal no mercado. Como a exploração animal poderia desaparecer só esperando uma revolução futura se as pessoas continuarem achando normal comer carne?',
    ],
    critic: [
      'A exploração entre classes humanas é diferente porque animais não são trabalhadores nem têm consciência de classe. Pra mim, culpar o prato do trabalhador desvia o foco do sistema.',
    ],
    next: ['K1', 'POL_ESQUERDA', 'J13'],
  },
  {
    id: 'POL_ANARQ',
    family: 'K',
    label: 'Anarquismo',
    match: /\b(anarquismo|anarquista|hierarquia|dominacao|sem estado|autogestao)\b/i,
    vegan: [
      'O anarquismo questiona toda dominação sem justificativa: se alguém manda em outro só porque é mais forte, algo está errado. Entre humanos e animais existe exatamente uma hierarquia absoluta baseada na força. Não seria coerente questionar essa dominação também?',
    ],
    critic: [
      'Eu simpatizo com a crítica às hierarquias, mas a libertação humana e a autonomia das pessoas ainda têm um peso político muito mais imediato pra mim.',
    ],
    next: ['C9', 'POL_MARX', 'POL_ESQUERDA'],
  },
  {
    id: 'POL_UTIL',
    family: 'A',
    label: 'Utilitarismo',
    match: /\b(utilitaris\w*|john stuart mill|prazeres humanos|porco satisfeito|calculo de prazer|maior bem|peter singer)\b/i,
    vegan: [
      'Mesmo achando que prazeres humanos intelectuais valem muito, compare o que está realmente na mesa: de um lado, poucos minutos de um sabor que dá pra substituir; do outro, a dor, o medo e a vida inteira de um animal. Nessa conta simples, qual lado pesa mais?',
    ],
    critic: [
      'Se a gente compara só o prazer do gosto contra a vida inteira, fica difícil defender a carne mesmo. Só me pergunto se a maioria das pessoas toma decisões fazendo essa conta fria.',
    ],
    next: ['A5', 'J6', 'A1'],
  },
  {
    id: 'POL_CONTRAT',
    family: 'A',
    label: 'Contratualismo',
    match: /\b(contratualis\w*|rawls|veu da ignorancia|contrato social|acordo mutuo|senso de justica|reciprocidade)\b/i,
    vegan: [
      'Pense no teste do "véu da ignorância": se você não soubesse antes de nascer em qual corpo cairia, aceitaria um mundo que permite trancar e abater seres que sentem dor só pelo sabor? Se a justiça valesse só pra quem assina acordo, quem não tem voz ficaria sempre desprotegido.',
    ],
    critic: [
      'Esse teste mental é forte mesmo. A minha dúvida é que, na vida real, sociedades humanas funcionam porque os cidadãos podem cobrar uns dos outros o cumprimento das regras.',
    ],
    next: ['A21', 'POL_LIBERAL', 'A8'],
  },
  {
    id: 'POL_CAPAC',
    family: 'B',
    label: 'Abordagem das capacidades',
    match: /\b(capacidades|martha nussbaum|florescimento|viver de acordo com a especie|telos)\b/i,
    vegan: [
      'A ideia de deixar cada ser viver de acordo com as próprias capacidades é muito bonita. Só que uma vaca ou um porco têm uma capacidade fundamental: continuar vivos, saudáveis e livres do medo. Matar cedo interrompe todo esse florescimento antes da hora, mesmo se o pasto era bom.',
    ],
    critic: [
      'Eu gosto de olhar pro que cada espécie precisa pra viver bem. Se uma criação desse espaço, vínculo e vida digna, você ainda diria que não há diferença nenhuma?',
    ],
    next: ['B3', 'B4', 'B1'],
  },
  {
    id: 'POL_DEONT',
    family: 'A',
    label: 'Deontologia e Kant',
    match: /\b(deontolog\w*|kant|kantian\w*|fim em si mesmo|deveres indiretos|imperativo categorico|tom regan)\b/i,
    vegan: [
      'Mesmo pensando por deveres e respeito a cada indivíduo, se alguém chuta um cachorro a gente não acha errado só porque "deixa o humano mais grosso", mas porque o cachorro mesmo sofreu uma injustiça! Se o que torna um abuso errado é a vítima que sente, por que tratar animais só como meio?',
    ],
    critic: [
      'Kant ligou esse respeito pleno à autonomia racional. Ainda assim, reconhecer deveres de não crueldade direta me parece bem mais razoável do que chamar tudo de "dever indireto".',
    ],
    next: ['A8', 'A21', 'POL_VIRTUDES'],
  },
  {
    id: 'POL_COMUNIT',
    family: 'D',
    label: 'Comunitarismo',
    match: /\b(comunitarismo|comunitarista|lacos comunitarios|membro da comunidade)\b/i,
    vegan: [
      'Toda comunidade humana real já muda quando percebe que deixou alguém de fora injustamente: já foi assim em várias épocas da história. E animais já fazem parte das nossas casas, fazendas e cidades; eles não vivem em outro planeta. Quem decide até onde nossa comunidade alcança?',
    ],
    critic: [
      'Eu entendo que as fronteiras da comunidade podem crescer com o tempo. Só acho que elas crescem quando a própria cultura amadurece junto, sem imposição de fora.',
    ],
    next: ['D1', 'A13', 'POL_CONSERV'],
  },
  {
    id: 'POL_IGUAL',
    family: 'A',
    label: 'Igualitarismo',
    match: /\b(igualitaris\w*|igualdade entre cidadaos|iguais perante a lei|mesmo peso moral)\b/i,
    vegan: [
      'Igualdade de respeito não quer dizer tratar todo mundo exatamente igual (um bebê não vota, e ninguém acha isso injusto). Quer dizer dar o mesmo cuidado quando o interesse é o mesmo: não sentir dor e não ter medo. Por que a dor de outra espécie valeria zero?',
    ],
    critic: [
      'Colocando assim como "peso igual para dores iguais" fica bem mais fácil de entender do que imaginar que todo ser tem que ter exatamente os mesmos direitos civis.',
    ],
    next: ['A8', 'A13', 'POL_ESQUERDA'],
  },
  {
    id: 'POL_CUIDADO',
    family: 'A',
    label: 'Ética do cuidado',
    match: /\b(etica do cuidado|relacoes proximas|so cuido dos meus|vinculo afetivo)\b/i,
    vegan: [
      'Começar cuidando de quem está perto de nós é super humano e natural. Só que a gente também se preocupa com crianças que nunca vimos quando existe uma injustiça clara. Se um animal sofre longe dos nossos olhos por causa da nossa compra, o cuidado não pode olhar um passo além do quintal?',
    ],
    critic: [
      'Na prática, a gente tem energia limitada e naturalmente protege primeiro a família e quem convive com a gente. O desafio é estender essa empatia sem se esgotar.',
    ],
    next: ['A13', 'E12', 'F3'],
  },
  {
    id: 'POL_VIRTUDES',
    family: 'D',
    label: 'Ética das virtudes',
    match: /\b(etica das virtudes|virtude|aristoteles|carater humano|ser uma pessoa melhor|temperanca|prudencia)\b/i,
    vegan: [
      'Virtude envolve compaixão, justiça e autocontrole. Quando temos comida gostosa e acessível ao alcance da mão, o que expressa melhor esses valores: continuar pagando pela dor de quem é indefeso ou escolher um caminho mais gentil?',
    ],
    critic: [
      'Acho bonito pensar nisso como cuidado com o próprio caráter, e não só como uma lista de proibições. Isso deixa a conversa bem menos pesada.',
    ],
    next: ['POL_CONSERV', 'POL_ESTOIC', 'E10'],
  },
  {
    id: 'POL_FEMINISMO',
    family: 'L',
    label: 'Feminismo',
    match: /\b(feminismo|feminista|ecofeminis\w*|mulheres|vaca e galinha|controle reprodutivo)\b/i,
    vegan: [
      'O feminismo continua sendo sobre as mulheres, ninguém quer desviar o foco nem ofender ninguém! Algumas pensadoras feministas só notam um paralelo na lógica: em ambos os casos, corpos femininos são controlados para reprodução e lucro (como vacas leiteiras e galinhas poedeiras). Dá pra defender a dignidade das mulheres sem apoiar esse ciclo com os animais.',
    ],
    critic: [
      'É importante deixar bem claro que não se trata de comparar mulheres a animais como ofensa. Quando o foco é questionar a própria lógica de dominação, faz mais sentido.',
    ],
    next: ['POL_INTERSEC', 'B5', 'L9'],
  },
  {
    id: 'POL_INTERSEC',
    family: 'L',
    label: 'Interseccionalidade e antidiscriminação',
    match: /\b(interseccional\w*|antidiscriminac\w*|capacitismo|racismo|opressao humana|pauta de classe media branca|minoria|minorias)\b/i,
    vegan: [
      'A luta contra racismo, machismo e capacitismo tem sua própria história e nunca deve ser minimizada. Ao mesmo tempo, excluir alguém do respeito por uma característica que não escolheu (como a espécie) repete a mesma estrutura de injustiça. E a comida vegetal básica do Brasil (arroz, feijão, mandioca e legumes) não é luxo de classe média branca; ela é parte real da mesa do povo.',
    ],
    critic: [
      'Eu concordo que comparar lutas sem cuidado pode soar insensível. Se o movimento respeitar culturas e realidades diferentes, consegue muito mais diálogo.',
    ],
    next: ['J1', 'D7', 'L9'],
  },
  {
    id: 'POL_PACIF',
    family: 'E',
    label: 'Pacifismo',
    match: /\b(pacifismo|pacifista|nao violencia|ahimsa|gandhi)\b/i,
    vegan: [
      'Se a ideia da não violência é evitar causar dor desnecessária a qualquer vítima, parece natural incluir também os animais que sentem medo e dor. Por que a paz pararia justo na fronteira da espécie quando temos tanta comida boa sem violência?',
    ],
    critic: [
      'Para mim, a não violência começa nas relações entre pessoas e na política. Estender isso pro prato é um passo que cada um dá no próprio ritmo.',
    ],
    next: ['A1', 'E10', 'D14'],
  },
  {
    id: 'POL_EA_LONG',
    family: 'N',
    label: 'Altruísmo eficaz e longoprazismo',
    match: /\b(altruismo eficaz|longoprazis\w*|recursos limitados|custo beneficio|efetividade|futuro da humanidade)\b/i,
    vegan: [
      'Pensando em usar bem recursos limitados: reduzir o consumo de carne é uma das decisões pessoais mais baratas e de maior escala que existem, porque poupa centenas de animais por pessoa ao longo do tempo e ainda libera recursos e terra para o futuro. Não exige tirar nada de quem ajuda humanos.',
    ],
    critic: [
      'Se o custo pessoal for baixo e a escala de impacto for alta, é mesmo um argumento difícil de ignorar. Só me pergunto onde colocar o equilíbrio entre urgências humanas e animais.',
    ],
    next: ['J20', 'K1', 'N11'],
  },
  {
    id: 'POL_AMBIENT',
    family: 'H',
    label: 'Ambientalismo e ecocentrismo',
    match: /\b(ambientalismo|ambientalista|ecocentris\w*|salvar o planeta|ecossistema acima|especies e nao individuo)\b/i,
    vegan: [
      'Proteger florestas, espécies e rios é essencial, e diminuir a pecuária ajuda direto tudo isso. Só vale uma pergunta calma: uma floresta não sente dor sozinha; quem sente são os animais individuais que vivem ali. A gente não pode proteger o ecossistema e também se importar com quem sofre dentro dele?',
    ],
    critic: [
      'Muitos ambientalistas priorizam o equilíbrio do todo mesmo que indivíduos sofram. Eu acho que conciliar os dois olhares é bem mais realista do que escolher um só.',
    ],
    next: ['H1', 'N15', 'N1'],
  },
  {
    id: 'POL_PRAGM',
    family: 'K',
    label: 'Pragmatismo',
    match: /\b(pragmatis\w*|arte do possivel|nao da voto|inviavel|na pratica politica|politica real)\b/i,
    vegan: [
      'O pragmatismo é ótimo pra não ficar só no sonho. Olha que prático: você não precisa esperar um político corajoso aprovar lei nenhuma pra mudar o próprio prato hoje, e quando milhões fazem escolhas pequenas, a política acompanha rápido o que já virou viável.',
    ],
    critic: [
      'Eu acredito em passos viáveis: melhorar alternativas baratas e regras possíveis antes de tentar proibir ou convencer o país inteiro de uma vez.',
    ],
    next: ['K6', 'INT_COMPROMISE', 'E10'],
  },
  {
    id: 'POL_ESTOIC',
    family: 'A',
    label: 'Estoicismo',
    match: /\b(estoicismo|estoico|estoica|marco aurelio|epicteto|seneca|logos|virtude estoica)\b/i,
    vegan: [
      'Os antigos estoicos tinham poucas opções e achavam que animais não sentiam do mesmo jeito que hoje a ciência mostra. O coração do estoicismo é agir com justiça, temperança e cuidado mesmo diante do que podemos escolher: hoje temos pleno controle sobre o que compramos, e escolher poupar dor desnecessária combina muito com serenidade e caráter.',
    ],
    critic: [
      'O estoicismo realmente ensina a focar no que está sob nosso controle e cultivar temperança. Por esse ângulo, até reduzir excessos faz bastante sentido.',
    ],
    next: ['POL_VIRTUDES', 'A8', 'E10'],
  },
  {
    id: 'POL_LEI_NATURAL',
    family: 'C',
    label: 'Lei natural e tomismo',
    match: /\b(lei natural|tomismo|sao tomas|tomas de aquino|ordem natural|criados para uso)\b/i,
    vegan: [
      'Na tradição da lei natural, a razão humana busca o bem e evita o mal sem causar dano gratuito. Hoje, como sabemos que animais sentem dor e não precisamos matá-los pra viver bem, usar nossa razão para evitar um sofrimento desnecessário parece honrar ainda mais a ideia de cuidar da criação.',
    ],
    critic: [
      'Essa visão sempre colocou uma hierarquia clara entre humanos racionais e outros seres. Ainda assim, evitar crueldade gratuita sempre fez parte da boa moralidade.',
    ],
    next: ['D10', 'C1', 'C10'],
  },
  {
    id: 'POL_ETICA_DISCURSO',
    family: 'A',
    label: 'Ética do discurso',
    match: /\b(etica do discurso|habermas|dialogo racional|nao podem dialogar|nao podem argumentar)\b/i,
    vegan: [
      'Se uma norma só valesse para quem consegue debater em palavras numa mesa, bebês e pessoas com deficiência severa ficariam de fora da proteção. Quando dialogamos com honestidade, podemos justamente representar quem sente mas não consegue falar.',
    ],
    critic: [
      'Boa observação: mesmo sem participar da conversa diretamente, os interesses de quem é vulnerável deveriam ser levados em conta por quem tem voz.',
    ],
    next: ['A16', 'A21', 'A1'],
  },
  {
    id: 'POL_HUMANISMO',
    family: 'A',
    label: 'Humanismo',
    match: /\b(humanismo|humanista|dignidade humana|rebaixar os humanos|mesmo patamar)\b/i,
    vegan: [
      'Valorizar a dignidade humana é algo ótimo, e cuidar dos animais não tira um milímetro desse valor! Na verdade, o que existe de mais bonito na humanidade é justamente usar a nossa inteligência e empatia para proteger quem não pode se defender.',
    ],
    critic: [
      'Se ficar claro que proteger animais amplia a compaixão humana sem diminuir ninguém, eu consigo olhar pro assunto com bem menos resistência.',
    ],
    next: ['A25', 'A13', 'A8'],
  },
];

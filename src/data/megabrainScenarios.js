/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Cenários avançados do modo Megabrain: cultura brasileira regional,
// restrições médicas/sensoriais reais, memórias pessoais, experimentos mentais,
// desafios diretos de debate ("sim ou não", "você não respondeu"), ciência da
// cognição animal e economia atual.

export const MEGABRAIN_SCENARIOS = [
  {
    id: 'MB_BR_DISHES',
    family: 'D',
    match: /\b(feijoada|moqueca|pao de queijo|brigadeiro|strogonoff|estrogonofe|coxinha|pastel|acaraje|chimarr|tapioca|cuscuz|baiao de dois|churrasco gaucho)\b/i,
    vegan: [
      'A comida brasileira é maravilhosa justamente pelos temperos, pelo alho, pela cebola, pelo dendê, pelo leite de coco e pelo feijão! Quase todo clássico nosso já tem versão deliciosa sem animal: feijoada de feijão preto com legumes defumados, moqueca de banana-da-terra, coxinha de jaca e brigadeiro de leite condensado vegetal. Qual prato brasileiro você acharia mais difícil de imaginar diferente?',
      'A boa notícia é que o afeto e a identidade dos nossos pratos estão na receita e na mesa cheia, não no sofrimento. Uma feijoada bem temperada ou um strogonoff de cogumelos continua unindo todo mundo do mesmo jeito. Você já provou alguma versão assim?',
    ],
    critic: [
      'Dá pra adaptar muita coisa, é verdade, mas o sabor de um pão de queijo de verdade ou de uma feijoada tradicional ainda tem uma memória muito forte pra quem cresceu com aquilo. Não parece pedir demais mudar receitas que definem a gente?',
    ],
    next: ['D1', 'J6', 'J7'],
  },
  {
    id: 'MB_PERSONAL_STORY',
    family: 'D',
    match: /\b(cresci na roca|cresci na fazenda|meu pai era acougueiro|meu avo tinha fazenda|ja passei fome|passei fome|quando eu era crianca|matavamos galinha|vida dura na roca|fui criado no sitio)\b/i,
    vegan: [
      'Obrigado por compartilhar isso de verdade. Quem cresceu no campo ou enfrentou falta de comida sabe o valor real de cada refeição, e ninguém deveria julgar a história de sobrevivência de outra pessoa. A minha pergunta é só pro presente: hoje, se você tem escolha fácil e acessível, ainda faz sentido manter o mesmo costume de quando não havia opção?',
    ],
    critic: [
      'Ouvir histórias assim lembra que nem todo debate sobre comida nasce num escritório confortável. Muitas famílias só aprenderam a respeitar a comida porque tiveram que suar muito pra tê-la no prato.',
    ],
    next: ['D1', 'J1', 'F1'],
  },
  {
    id: 'MB_FITNESS',
    family: 'G',
    match: /\b(hipertrofia|bulking|cutting|whey|creatina|bater proteina|bater meta|maromba|bodybuilder|fisiculturismo|shap|ganhar massa|crossfit)\b/i,
    vegan: [
      'Dá pra bater proteína e ganhar massa muscular muito bem sem carne! Soja, tofu, lentilha, grão-de-bico, pasta de amendoim, ervilha e proteína vegetal em pó entregam ótimo resultado, e até a creatina comum já é sintética e vegana. Como você faz hoje pra bater sua meta sem depender de suplemento caro?',
    ],
    critic: [
      'Com planejamento e proteína vegetal dá pra evoluir mesmo, só que é bem mais fácil e barato bater 150g de proteína por dia com frango e ovo do que com grãos. Pra quem treina sério, praticidade pesa muito.',
    ],
    next: ['G1', 'G3', 'J1'],
  },
  {
    id: 'MB_MEDICAL_ALLERGY',
    family: 'G',
    match: /\b(alergia a soja|alergico a soja|intolerancia a soja|celiaco|gluten|nao posso comer feijao|sindrome do intestino|diabetico|gastrite|autismo|seletividade alimentar|neurodivergen\w*|disturbio alimentar|anemia cronica)\b/i,
    vegan: [
      'Faz todo sentido cuidar de uma condição de saúde ou seletividade alimentar primeiro, e ninguém deve se culpar por uma limitação real do próprio corpo! A ideia nunca é colocar saúde em risco; quem tem restrição forte faz o que é possível dentro da própria realidade. Você já conseguiu testar se existe alguma alternativa confortável fora dos alimentos que te fazem mal?',
    ],
    critic: [
      'Respeitar limitações médicas e sensoriais é essencial. Quando alguém impõe a mesma regra pra todo corpo, acaba deixando de lado gente real que já tem dificuldade pra comer bem.',
    ],
    next: ['G15', 'M1', 'E10'],
  },
  {
    id: 'MB_COGNITION_WONDERS',
    family: 'A',
    match: /\b(golfinho|baleia|elefante|chimpanze|corvo|polvo|vaca tem melhor amiga|porco e inteligente|abelha sente|memoria de elefante|animal inteligente)\b/i,
    vegan: [
      'A ciência não para de se surpreender com o que os animais sentem e entendem: polvos resolvem problemas, vacas criam amizades e sofrem quando são separadas, porcos se reconhecem e brincam como cães. Se eles têm essa vida mental toda, o que ainda separa a forma como tratamos um cachorro da forma como tratamos uma vaca?',
    ],
    critic: [
      'Essas descobertas são fascinantes mesmo. Só me pergunto se a mesma empatia que a gente sente por golfinhos ou elefantes também faz sentido no mesmo grau para animais bem mais simples.',
    ],
    next: ['A1', 'A2', 'A8'],
  },
  {
    id: 'MB_THOUGHT_EXP',
    family: 'F',
    match: /\b(dilema do bonde|trolley|se vacas falassem|se os animais falassem|extraterrestre|alienigena|aliens|se um alien|e se voce fosse um leao|voltar no tempo|zumbi|mundo inteiro virar)\b/i,
    vegan: [
      'Imagina esse experimento mental por um segundo: se chegasse uma espécie alienígena muito mais inteligente que nós e quisesse nos criar em fazendas dizendo "é só cadeia alimentar", você acharia esse argumento convincente? Quando invertemos o lado, fica bem claro que inteligência maior não justifica machucar quem sente dor.',
    ],
    critic: [
      'É um ótimo exercício de imaginação! Eu ainda diria que a comparação força um pouco, porque entre nós e outros animais existe uma história concreta de convivência e sobrevivência que não existe em ficção científica.',
    ],
    next: ['F1', 'A8', 'C5'],
  },
  {
    id: 'MB_CLIMATE_BR',
    family: 'H',
    match: /\b(enchente|queimada|queimadas|calor recorde|pantanal|cerrado|seca|crise climatica|aquecimento global|gases de efeito estufa|mudanca climatica)\b/i,
    vegan: [
      'Com tanto calor extremo, queimadas e enchentes aqui no Brasil, olhar pro que a gente come ficou ainda mais urgente. O pasto e a ração ocupam uma parte enorme das terras abertas no Cerrado e na Amazônia. Mudar o prato não resolve o clima sozinho, claro, mas é uma das ações mais rápidas que qualquer pessoa pode tomar hoje. Você vê sentido em somar isso às outras soluções?',
    ],
    critic: [
      'Os eventos climáticos assustam mesmo. Só sinto que precisamos cobrar principalmente desmatamento ilegal, energia limpa e políticas de governo em vez de jogar o peso todo na escolha individual de comida.',
    ],
    next: ['H1', 'H7', 'K6'],
  },
  {
    id: 'MB_MODERN_TECH',
    family: 'K',
    match: /\b(fazenda vertical|leite de laboratorio|queijo vegano de fermentacao|fermentacao de precisao|proteina de ervilha|carne de planta|beyond|impossivel burger|futuro da comida)\b/i,
    vegan: [
      'As novas tecnologias de proteína vegetal e fermentação ajudam demais quem sente falta da textura e da praticidade! O bom é que você não precisa esperar a tecnologia ficar perfeita e barata: feijão, lentilha e proteína de soja já resolvem bem hoje enquanto essas opções evoluem. Se o preço empatar logo, você toparia trocar?',
    ],
    critic: [
      'Eu aposto muito nessa evolução tecnológica. Quando existir um substituto com o mesmo sabor, textura e preço menor, a maioria das pessoas vai trocar sem nem precisar discutir filosofia.',
    ],
    next: ['K11', 'J6', 'J1'],
  },
  {
    id: 'MB_DIRECT_YESNO',
    family: 'E',
    match: /\b(sim ou nao|responde sim ou nao|responde direto|direto ao ponto|sem enrolar|voce nao respondeu|vc nao respondeu|responde minha pergunta|foge da pergunta|nao desvi)\b/i,
    vegan: [
      'Vou responder bem direto: sim, eu acho que causar dor ou matar animais quando temos opção fácil e acessível no mercado é algo que deveríamos evitar. Não porque ninguém seja "mau", mas porque o resultado importa. Agora devolvo direto pra você: qual é a razão mais forte que te faz discordar disso?',
    ],
    critic: [
      'Indo direto ao ponto: não, eu ainda não acho justo tratar todo consumo de carne como um erro grave igual à tortura, porque há diferenças reais de contexto, cultura e praticidade. E você: aceitaria algum caso real em que comer animal é compreensível?',
    ],
    next: ['E1', 'A1', 'F1'],
  },
  {
    id: 'MB_META_FALLACY',
    family: 'L',
    match: /\b(isso e falacia|voce cometeu falacia|espantalho|mudou de assunto|ad hominem|falsa equivalencia|voce ta fugindo|argumento circular)\b/i,
    vegan: [
      'Boa cobrança! Gosto quando a gente cuida da lógica da conversa. Se em algum momento eu distorci o seu ponto ou pareci fugir dele, me corrige em uma frase curta: qual é a versão mais forte do seu argumento agora?',
    ],
    critic: [
      'Justo apontar quando o raciocínio escorrega. Em uma frase só, qual parte da minha resposta você achou que não atacou o seu ponto real?',
    ],
    next: ['E3', 'INT_EXAMPLE_REQUEST', 'A1'],
  },
  {
    id: 'MB_SITE_META',
    family: 'E',
    match: /\b(de onde vem (?:esse site|o site|esse app|o app|a base|essas respostas|esses dados|isso tudo)|qual a fonte do site|como funciona esse|como funciona o app|que site e esse|quem fez esse site|pelos animais)\b/i,
    vegan: [
      'Este app usa como base o Guia Pelos Animais, que reúne mais de 300 objeções reais, 29 visões políticas e éticas, falácias, vieses e um glossário com 756 verbetes pra você treinar conversas de verdade em português simples. Qual assunto você quer testar comigo agora?',
    ],
    critic: [
      'A base vem do Guia Pelos Animais, mas aqui eu estou testando o lado contrário de forma honesta pra ajudar você a afiar seus próprios argumentos. Qual ponto mais difícil você quer enfrentar?',
    ],
    next: ['E1', 'J1', 'G1'],
  },
  {
    id: 'MB_SHORT_YES_OR_OK',
    family: 'E',
    match: /^(ok+|beleza|blz|entendi|entendo|certo|ta bom|tudo bem|pode crer|verdade ne|interessante ne|faz parte|pois e)[!.?\s]*$/i,
    vegan: [
      'Legal seguir nessa conversa com calma! Pensando no que a gente acabou de falar, tem algum ponto que ainda te deixa em dúvida ou você enxerga alguma diferença na prática?',
    ],
    critic: [
      'Boa, vamos aprofundar então: qual você acha que é o argumento mais difícil de rebater contra o seu lado?',
    ],
    next: ['E10', 'J6', 'A1'],
  },
];

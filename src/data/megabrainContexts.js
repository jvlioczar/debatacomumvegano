/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Expansão Megabrain: cobre provocações clássicas/memes ("você come grama",
// "minha comida caga na sua", "vou comer o dobro") e dezenas de contextos reais
// brasileiros (churrasco, namoro, trabalho, viagem, preço, saúde, B12, agro,
// religião, pesca, pets, entretenimento, culpa, tempo, insetos, tecnologia e
// perguntas diretas sobre a própria IA simbólica).

export const MEGABRAIN_EXTRA_CONTEXTS = [
  // ---- MEMES, PROVOCAÇÕES E HUMOR CLÁSSICO ----
  {
    id: 'MBX_COME_GRAMA',
    family: 'J',
    match: /\b((?:voce|vc|tu|vegano|veganos) (?:so )?come\w* (?:grama|mato|capim|folha|pasto|alface|terra|pedra)|come grama|comer grama|comendo grama|come mato|comer mato|come capim|comer capim|imagina viver comendo grama|comida de coelho|so come salada|vive de alface|vive de salada|vive de luz|vai pastar|pasto e o seu prato)\b/i,
    vegan: [
      'Haha, quem me dera economizar com grama do jardim! Mas falando sério: quase ninguém vive de alface ou capim. O cardápio real é arroz, feijão, macarrão, batata frita, pizza, coxinha, hambúrguer, pasta de amendoim, açaí e brigadeiro. Saindo da zoeira, o que você realmente acha que falta numa refeição sem carne?',
      'Boa piada, essa da grama é patrimônio histórico da internet! Na prática, o prato vegano parece muito mais com feijoada, lasanha, tapioca e curry do que com pasto. Brincadeira à parte: se a comida for gostosa de verdade, qual motivo ainda pesa pra manter carne?',
      'Relaxa que eu não fico pastando no quintal, não! Todo prato que a gente ama só muda a proteína: feijão, grão-de-bico, lentilha, soja e cogumelo bem temperados. Tirando o meme, você já provou algum prato vegano que realmente te surpreendeu?',
    ],
    critic: [
      'A piada da grama exagera mesmo, claro que existe muita comida boa sem carne. Ainda assim, pra muita gente comum fora das capitais, montar prato variado e gostoso sem carne ainda parece trabalhoso demais.',
    ],
    next: ['J6', 'J7', 'MB_BR_DISHES'],
  },
  {
    id: 'MBX_COMIDA_CAGA',
    family: 'H',
    match: /\b(minha comida caga|minha comida faz coco|minha comida come a sua|comida da minha comida|eu como o que come (?:a sua|sua|planta|grama|salada)|o boi come (?:a sua|sua) salada|minha comida mija na sua)\b/i,
    vegan: [
      'Essa frase é clássica demais, confesso que sempre arranca risada! Só tem um detalhe curioso na conta: o boi come uma montanha de grãos, pasto e água pra devolver só uma fração disso em carne no prato. Então a "sua comida" gasta muito mais planta e terra do que eu comendo direto. Piada à parte, você já tinha parado pra olhar essa conta de energia?',
      'Boa, nunca falha numa roda de churrasco! Mas ironicamente é exatamente por isso que a gente fala de comida direta de planta: o animal funciona como um intermediário caro que consome muito mais lavoura pra gerar bem menos comida no fim. Saindo da provocação, o que você acha mais forte contra a ideia vegana?',
    ],
    critic: [
      'Piada velha, mas o ponto escondido atrás dela é que o gado também transforma capim que humanos não digerem em alimento. Aí a discussão volta para saber em quais terras isso realmente faz sentido.',
    ],
    next: ['H1', 'H2', 'H4'],
  },
  {
    id: 'MBX_VOU_COMER_DOBRO',
    family: 'L',
    match: /\b(vou comer o dobro|comendo picanha|comendo bacon|tome essa picanha|chora vegan\w*|chora mais|vou pedir dois x bacon|vou assar (?:uma|um) (?:picanha|churrasco)|to comendo carne agora|to comendo churrasco|olha esse bacon|bife acebolado na sua frente|carne e vida|bacon e vida)\b/i,
    vegan: [
      'Haha, tá tudo bem, você não precisa me provocar pra testar seus argumentos! Comer o dobro por birra só pesa no seu bolso e no seu colesterol, e não responde nenhuma pergunta sobre ética. Deixando a zoeira de lado: qual é a razão mais honesta que você usa pra defender comer carne?',
      'Entendo o clima de meme, eu levo numa boa! Só repara que tentar irritar o outro lado nunca deixa um argumento mais forte. Se a gente voltar pro papo franco: o que você acha mais difícil de engolir no veganismo?',
    ],
    critic: [
      'Fazer piada com "vou comer o dobro" virou jeito de desarmar uma conversa que às vezes parece moralista demais. Mas no fundo, quando a zoeira baixa, quase todo mundo admite que humor não substitui argumento.',
    ],
    next: ['J6', 'L1', 'E1'],
  },
  {
    id: 'MBX_VEGANO_FRACO_ZOEIRA',
    family: 'G',
    match: /\b(parece doente|ta palido|esta palido|braco de palito|desmaiar|vai desmaiar|vai voar com o vento|come um bifinho|faltando b12|falta de b12 no|vegano e fraco|vegano magricelo|raquitico|cara de doente)\b/i,
    vegan: [
      'Mito bem popular esse! Existem atletas olímpicos, lutadores de MMA, corredores de ultramaratona e fisiculturistas que não comem nada animal. Fraqueza acontece em dieta mal planejada de qualquer tipo, não por falta de bife. Na sua rotina, você conhece alguém que come mal mesmo comendo carne todo dia?',
      'Pode ficar tranquilo que feijão, lentilha, soja, tofu e aveia seguram bem a energia de qualquer um! O que define saúde de verdade é planejamento e exame em dia, coisa que até quem come carne às vezes deixa de lado. Faz sentido pra você?',
    ],
    critic: [
      'É verdade que existem atletas veganos fortes, mas a impressão de que a dieta é mais difícil de acertar vem de gente comum que cortou carne sem substituir proteína e acabou ficando cansada.',
    ],
    next: ['G1', 'MB_FITNESS', 'G4'],
  },

  // ---- VIDA REAL, ROTINA, FAMÍLIA, NAMORO, TRABALHO ----
  {
    id: 'MBX_NAMORO_RELACIONAMENTO',
    family: 'J',
    match: /\b(namorad[oa]|espos[oa]|marido|mulher|sogr[oa]|casamento|jantar em casal|conheci alguem|morar junto|casa dos pais|familia nao apoia|nao me apoiam|brigam comigo)\b/i,
    vegan: [
      'Conviver com quem come diferente exige muito carinho e zero sermão! O segredo que mais funciona em casal e em família é focar em pratos que todo mundo ama juntos (macarrão, pizza, batata, arroz e feijão, risoto) e respeitar o tempo de cada um sem vigiar prato alheio. Você já enfrenta essa situação no seu dia a dia?',
    ],
    critic: [
      'Essa parte é uma das mais pesadas na prática mesmo. Comer junto é gesto de afeto dentro de casa, e quando uma pessoa muda sozinha, muita família sente como rejeição ao cuidado de quem cozinhou.',
    ],
    next: ['D1', 'J13', 'E1'],
  },
  {
    id: 'MBX_TRABALHO_VIAGEM',
    family: 'J',
    match: /\b(marmita|almoco da firma|restaurante por quilo|self service|viajar|viagem|aviao|aeroporto|estrada|rodovia|cidade pequena|interior sem opcao|hotel|cafe da manha de hotel|trabalho o dia todo|plantao)\b/i,
    vegan: [
      'Viajar e comer fora no corre-corre pede truque simples mesmo! No self-service brasileiro quase sempre tem arroz, feijão, farofa, salada, legumes refogados e batata; na estrada dá pra levar castanha, fruta, pão ou pasta de amendoim na mochila. Não precisa achar restaurante gourmet pra se virar bem. Qual situação fora de casa te parece mais chata?',
    ],
    critic: [
      'Em cidade grande é tranquilo, mas em estrada, interior ou plantão corrido ainda falta opção prática com proteína de verdade. Ninguém quer viver só de batata frita e alface quando está viajando.',
    ],
    next: ['J1', 'J13', 'E10'],
  },
  {
    id: 'MBX_PRECO_SUPERMERCADO',
    family: 'J',
    match: /\b(cesta basica|supermercado|mercado|feira|xepa|inflacao|vale alimentacao|pts|proteina texturizada|grao de bico|lentilha|arroz e feijao|carne ta cara|preco da carne|salario minimo|orcamento apertado)\b/i,
    vegan: [
      'Se a gente olhar só pro hambúrguer pronto de caixinha, sai caro mesmo! Só que a base do prato brasileiro (arroz, feijão, lentilha, banana, abóbora, proteína de soja texturizada e legumes da estação na feira) costuma ser bem mais barata que quilo de carne vermelha. Você já comparou o preço do quilo da lentilha ou da PTS com o da carne no mercado?',
    ],
    critic: [
      'No básico cru sai barato mesmo, mas tem família que gasta mais gás e tempo cozinhando feijão e preparando do zero do que jogando um bife ou ovo rápido na frigideira. Esse custo invisível também pesa.',
    ],
    next: ['J1', 'J3', 'HUM_COMER_BEM_DINHEIRO'],
  },
  {
    id: 'MBX_MEL_QUEIJO_MANTEIGA',
    family: 'B',
    match: /\b(nao vivo sem queijo|amo queijo|queijo vicia|caseina|manteiga|requeijao|leite condensado|doce de leite|iogurte|sorvete|pizza de mussarela|pao na chapa|mel de abelha|abelha sofre|apicultura|chocolate ao leite)\b/i,
    vegan: [
      'Queijo é quase unanimidade como a coisa mais difícil de largar mesmo! Ele junta sal, gordura e uma proteína (caseína) que dá aquela sensação gostosa de conforto. Muita gente que vira vegana começa cortando carne primeiro e deixa o queijo pro final, quando já descobriu boas opções vegetais e pasta de castanha. Você acha que conseguiria reduzir carne antes mesmo de pensar em queijo?',
    ],
    critic: [
      'Cortar carne já é um passo grande; abrir mão de queijo, manteiga, doce e pizza tradicional costuma ser o muro onde a maioria das pessoas para de vez.',
    ],
    next: ['B5', 'B6', 'J6'],
  },
  {
    id: 'MBX_PRODUTOS_COSMETICOS',
    family: 'I',
    match: /\b(maquiagem|shampoo|xampu|sabonete|protetor solar|perfume|pasta de dente|produto de limpeza|couro|jaqueta de couro|sapato de couro|bolsa de couro|la de ovelha|seda|sofa de couro|cruelty free|testado em animais)\b/i,
    vegan: [
      'O legal de olhar além do prato é que hoje ficou bem fácil trocar cosméticos e produtos de higiene: um monte de marca brasileira acessível já não testa em animais e tem selo vegano. E couro ou lã também têm ótimas alternativas duráveis de tecido, lona ou algodão. Você já costuma olhar o rótulo desses produtos antes de comprar?',
    ],
    critic: [
      'Trocar shampoo e maquiagem é bem tranquilo hoje, eu concordo. Mas em itens duráveis como bota de trabalho, cinto ou sofá, muita gente ainda prefere couro pela durabilidade de décadas contra plástico que descasca.',
    ],
    next: ['I1', 'I10', 'E10'],
  },

  // ---- SAÚDE, EVOLUÇÃO, B12, DOENÇAS ----
  {
    id: 'MBX_DENTES_CANINOS_EVOLUCAO',
    family: 'C',
    match: /\b(caninos?|dente\w* de predador|olhos na frente|estomago acido|intestino curto|intestino longo|homem das cavernas|ancestrais|cacador coletor|descobriu o fogo|paleo|paleolitica|dieta carnivora|onivoro)\b/i,
    vegan: [
      'Os nossos caninos são bem pequenininhos comparados aos de um gato ou cachorro, e mesmo gorilas e hipopótamos têm caninos enormes comendo só plantas! Mas o ponto principal é ainda mais simples: ser onívoro quer dizer que a gente *pode* comer de tudo, não que somos *obrigados* a comer carne. Na sua visão, o que nossos antepassados precisavam fazer pra sobreviver precisa mandar nas escolhas de hoje?',
    ],
    critic: [
      'A evolução humana se beneficiou muito da caça e do cozimento da carne no passado, e nosso corpo está bem adaptado pra digerir alimentos animais. Isso não obriga ninguém, mas explica por que o hábito ainda funciona tão bem fisiologicamente.',
    ],
    next: ['C1', 'C2', 'G1'],
  },
  {
    id: 'MBX_B12_SUPLEMENTO',
    family: 'G',
    match: /\b(vitamina b12|b12|suplemento|pilula|capsula|se precisa tomar|nao e natural tomar|inje\w* de b12|omega 3|dha|epa|ferro heme|calcio|zinco|vitamina d|iodo)\b/i,
    vegan: [
      'Muita gente não sabe disso, mas a B12 nem é feita pela vaca: ela é produzida por bactérias do solo e da água! Na pecuária moderna, os próprios animais confinados muitas vezes recebem suplemento de B12 na ração. Tomar uma gotinha ou comprimido direto sai mais simples, barato e até quem come carne acima dos 50 anos costuma precisar acompanhar. Já tinha ouvido esse dado?',
    ],
    critic: [
      'Mesmo sabendo que os animais também são suplementados em granjas, muita gente ainda sente um pé atrás quando uma dieta exige comprimido de B12 pra fechar a conta direito.',
    ],
    next: ['G1', 'G4', 'G15'],
  },
  {
    id: 'MBX_ZOONOSE_SAUDE_PUBLICA',
    family: 'G',
    match: /\b(antibiotico|superbacteria|resistencia bacteriana|pandemia|gripe aviaria|gripe suina|vaca louca|zoonose|hormonio|colesterol|infarto|cardiovascular|cancer colorretal|embutido|salsicha|presunto|salame|mortadela|bacon da cancer|oms)\b/i,
    vegan: [
      'O lado de saúde pública também pesa bastante nessa conta! Criação intensiva de milhões de animais juntos usa uma fatia enorme dos antibióticos do mundo, aumenta risco de bactérias resistentes e favorece vírus novos, além do impacto de embutidos e excesso de gordura saturada no coração. Você acha que esse risco coletivo já justificaria reduzir o consumo mesmo pra quem não pensa nos animais?',
    ],
    critic: [
      'Controlar embutido e uso exagerado de antibiótico faz todo sentido, eu concordo nisso. Só não dá pra colocar um bife simples e uma salsicha ultraprocessada exatamente no mesmo pacote de risco.',
    ],
    next: ['G1', 'G16', 'G18'],
  },
  {
    id: 'MBX_FASES_DA_VIDA',
    family: 'G',
    match: /\b(gravida|gestante|gravidez|amamentacao|amamentar|bebe|recem nascido|introducao alimentar|pediatra|crianca vegana|meu filho|minha filha|adolescente|menopausa|idoso|terceira idade|osteoporose|ossos fracos)\b/i,
    vegan: [
      'Em fases sensíveis como gravidez, infância e terceira idade, o acompanhamento de nutricionista ou pediatra é ouro em qualquer dieta! Grandes associações de nutrição do mundo confirmam que uma alimentação vegetal bem planejada, com atenção a B12, ferro, cálcio, proteína e vitamina D, atende todas as fases da vida. O segredo nunca é improvisar, é planejar direito. Qual fase te deixa com mais dúvida?',
    ],
    critic: [
      'O medo de errar com criança pequena ou gestante é super compreensível: quando é a nossa saúde a gente arrisca, mas quando envolve um filho, quase todo pai prefere o caminho que já conhece bem.',
    ],
    next: ['G10', 'G15', 'G4'],
  },

  // ---- AGRO, ECONOMIA, POLÍTICA, FOME ----
  {
    id: 'MBX_AGRO_PIB_EMPREGO',
    family: 'J',
    match: /\b(agro e pop|agronegocio|pib|exportacao|balanca comercial|frigorifico|jbs|marfrig|brf|caminhoneiro|peao|vaqueiro|fazendeiro|pecuarista|emprego no campo|economia brasileira|vai quebrar o brasil)\b/i,
    vegan: [
      'A economia do campo é gigante e merece transição justa, nunca desprezo por quem trabalha lá! Ninguém imagina desligar o agro de um dia pro outro: a mudança de consumo acontece devagar ao longo de décadas, e a mesma terra, logística e mão de obra vão migrando pra grãos, frutas, leguminosas, proteínas vegetais e tecnologia alimentar. Como você imagina apoiar o trabalhador rural numa mudança assim?',
    ],
    critic: [
      'No Brasil, milhões de empregos diretos e indiretos dependem hoje da cadeia da carne e de exportação. Propor uma mudança brusca sem plano econômico realista soa irresponsável pra quem vive do campo.',
    ],
    next: ['J22', 'K6', 'ADV_EXTERNALITIES'],
  },
  {
    id: 'MBX_POLITICA_SUBSIDIO_LEI',
    family: 'K',
    match: /\b(imposto|taxa|subsidio|credito rural|plano safra|merenda escolar|bancada ruralista|congresso|lobby|fiscalizacao|rotulo|propaganda enganosa|projeto de lei|proibir carne|taxar carne)\b/i,
    vegan: [
      'Antes mesmo de falar em proibir qualquer coisa, olha que ponto curioso: hoje boa parte do imposto que todo mundo paga ajuda a baratear a cadeia da carne com crédito e incentivo público. Parar de subsidiar dano e garantir transparência nos rótulos já deixaria o jogo muito mais justo sem mandar no prato de ninguém. O que você acha dessa ideia?',
    ],
    critic: [
      'Retirar subsídio distorcido faz muito mais sentido pra mim do que proibir ou criar imposto extra em cima da comida da população mais pobre, que já sofre no mercado.',
    ],
    next: ['E2', 'K6', 'ADV_DEMOCRACY_LAW'],
  },
  {
    id: 'MBX_FOME_DESIGUALDADE',
    family: 'J',
    match: /\b(fome no mundo|mapa da fome|inseguranca alimentar|periferia|favela|deserto alimentar|ribeirinh[oa]|quilombola|indigena|sertao|passando fome|pobreza extrema)\b/i,
    vegan: [
      'Justiça alimentar vem sempre em primeiro lugar! Quem não tem comida suficiente ou vive isolado com pouca escolha não deve nunca ser cobrado por ser vegano. O que chama atenção é o lado estrutural: a gente usa áreas imensas pra plantar ração animal quando poderia produzir muito mais comida acessível pra humanos na mesma terra. Como você enxerga esse equilíbrio entre acesso e ética?',
    ],
    critic: [
      'Em comunidades ribeirinhas, indígenas e periferias sem acesso, falar de escolher o prato como pauta principal acaba parecendo desconectado da urgência real de quem só quer garantir o jantar.',
    ],
    next: ['J3', 'J20', 'HUM_COMER_BEM_DINHEIRO'],
  },

  // ---- RELIGIÃO, ESPIRITUALIDADE, CULTURA ----
  {
    id: 'MBX_RELIGIAO_BR',
    family: 'D',
    match: /\b(biblia|jesus|genesis|arca de noe|evangelico|catolico|igreja|pastor|padre|deus fez|espiritismo|espirita|kardec|reencarnacao|budismo|budista|ahimsa|hinduismo|vaca sagrada|islamismo|halal|judaismo|kosher|umbanda|candomble|orixa)\b/i,
    vegan: [
      'Dá pra respeitar profundamente cada fé e ainda assim conversar sobre compaixão! Na verdade, quase toda tradição religiosa (cristianismo, espiritismo, budismo, hinduísmo, judaísmo, islamismo e religiões de matriz africana) valoriza cuidar da criação e evitar crueldade quando não há necessidade. Mesmo quem lê os textos antigos com fé pode se perguntar: hoje, com tanta abundância, qual escolha honra melhor a compaixão?',
    ],
    critic: [
      'Tradições religiosas interpretam a relação com os animais de jeitos muito diferentes, e para muita gente de fé a permissão sagrada ou o papel ritual têm peso maior do que argumentos filosóficos seculares.',
    ],
    next: ['D10', 'D13', 'D14'],
  },

  // ---- ANIMAIS AQUÁTICOS, PETS, ENTRETENIMENTO, INSETOS ----
  {
    id: 'MBX_PESCA_OCEANOS',
    family: 'I',
    match: /\b(pesca|pescaria|pesque e solte|anzol|salmao|atum|sardinha|bacalhau|camarao|lagosta|caranguejo|polvo|lula|ostra|mexilhao|aquicultura|piscicultura|rede de arrasto|pesca fantasma|peixe sente)\b/i,
    vegan: [
      'Peixes e polvos são muito subestimados só porque não gritam nem fazem expressão facial parecida com a nossa! Estudos já mostram receptores de dor, resposta ao medo e aprendizado claro neles, e a pesca industrial ainda arrasta trilhões de animais e destrói o fundo do mar. Mesmo no pesque e solte, o anzol e o sufocamento fora da água causam estresse real. Você vê diferença grande entre peixes e mamíferos nessa hora?',
    ],
    critic: [
      'Para peixes pequenos, camarão e principalmente ostras e mexilhões sem cérebro centralizado, a dúvida científica sobre o grau de sofrimento continua bem maior do que com bois e porcos.',
    ],
    next: ['A2', 'I26', 'J22'],
  },
  {
    id: 'MBX_PETS_CAES_GATOS',
    family: 'I',
    match: /\b(cachorro come carne|gato e carnivoro|racao vegana|racao pra gato|racao pra cachorro|adotar ou comprar|criador responsavel|canil|pitbull|bulldog|pug|raca pura|abandono de animais|animal de rua|ong de animais|santuario)\b/i,
    vegan: [
      'Cuidar bem de quem já foi domesticado e está sob nossa guarda faz todo sentido! Adotar salva vida, enquanto comprar alimenta um mercado que muitas vezes mantém fêmeas presas só reproduzindo. Sobre alimentação de pets, cães são onívoros e já têm ração completa de planta com acompanhamento vet, enquanto gatos exigem cuidado nutricional redobrado com taurina e supervisão profissional. Você tem algum bicho em casa hoje?',
    ],
    critic: [
      'É ótimo adotar, mas muita gente defende criar raças específicas com cuidado responsável para manter temperamentos conhecidos, e ainda tem muito receio de dar ração vegetal pra animais que evoluíram comendo carne.',
    ],
    next: ['I33', 'I37', 'I38'],
  },
  {
    id: 'MBX_ENTRETENIMENTO_ANIMAL',
    family: 'I',
    match: /\b(rodeio|vaquejada|farra do boi|rinha|corrida de cavalo|turfe|charrete|circo|aquario|golfinho|orca|sea world|selfie com bicho|cafe com gato|fazendinha|cavalgada)\b/i,
    vegan: [
      'A gente consegue se divertir e ensinar crianças sobre natureza com música, santuários de resgate, documentários e parques abertos, sem precisar prender animal em tanque ou usar choque e sedém pra arrancar salto em arena. Quando você vai a um show ou festa, o que faz ele ser bom de verdade: o animal assustado ou a convivência e a cultura?',
    ],
    critic: [
      'Pra shows puros como rinha ou circo antigo quase ninguém defende mais, mas em rodeios tradicionais e zoológicos sérios de conservação ainda existe um debate real entre cultura, educação e bem-estar.',
    ],
    next: ['I15', 'I20', 'I12'],
  },
  {
    id: 'MBX_INSETOS_PRAGAS',
    family: 'N',
    match: /\b(barata|pernilongo|mosquito|dengue|carrapato|pulga|formiga|rato|escorpiao|aranha|dedetizacao|veneno pra rato|mata mosquito)\b/i,
    vegan: [
      'Se defender de mosquito com dengue, escorpião dentro de casa ou praga que ameaça a própria saúde é autodefesa clara, não tem nada a ver com criar um boi ou porco só pra virar lanche! O veganismo é evitar sofrimento desnecessário no que dá pra escolher, não virar mártir diante de um pernilongo. Faz sentido separar autodefesa de consumo?',
    ],
    critic: [
      'Separar autodefesa é razoável, mas em casos como controle de javalis invasores ou agricultura que usa inseticida em escala gigante, a linha entre proteger e matar continua bem cinzenta.',
    ],
    next: ['F5', 'N1', 'H21'],
  },

  // ---- TEMPO, CULPA, HÁBITO, REDES SOCIAIS, SAUDOSISMO ----
  {
    id: 'MBX_TEMPO_PREGUICA_HABITO',
    family: 'J',
    match: /\b(nao sei cozinhar|preguica|falta de tempo|correria|miojo|delivery|ifood|fast food|esqueci|forca do habito|zona de conforto|segunda eu comeco|um dia eu paro|muito dificil parar|nao consigo parar)\b/i,
    vegan: [
      'Super humano falar isso! Ninguém nasce chef nem precisa aprender dez receitas complicadas numa semana. O mais leve é manter três pratos fáceis na manga (macarrão ao molho, arroz com feijão e legumes, sanduíche ou tapioca) e testar um dia leve por semana sem culpa. Se não fosse uma regra de tudo ou nada, qual refeição seria a mais fácil de trocar hoje?',
    ],
    critic: [
      'Entre trabalho, filho, trânsito e cansaço no fim do dia, o hábito automático e o delivery ganham quase sempre da boa intenção. Mudar rotina real é muito mais difícil do que concordar num debate.',
    ],
    next: ['J1', 'J12', 'E14'],
  },
  {
    id: 'MBX_CULPA_ECOANSIEDADE',
    family: 'E',
    match: /\b(sinto culpa|me sinto culpado|me sinto mal|video de abate|nao aguento ver|me da agonia|ecoansiedade|ansiedade climatica|nao consigo salvar todos|desanimo|mundo vai acabar|estamos perdidos)\b/i,
    vegan: [
      'Eu entendo esse peso, e você não precisa assistir vídeo chocante nem carregar o sofrimento do mundo inteiro nas costas. Culpa pesada costuma travar a gente em vez de ajudar; já uma escolha calma e possível no dia a dia dá alívio real e sentido. Respirando leve: qual passo pequenininho te deixaria mais em paz com você mesmo?',
    ],
    critic: [
      'A culpa constante às vezes gera o efeito contrário: a pessoa se afasta da conversa inteira só pra não ficar se sentindo mal o tempo todo com o que come.',
    ],
    next: ['E12', 'E10', 'K1'],
  },
  {
    id: 'MBX_REDES_SOCIAIS_FAMOSOS',
    family: 'L',
    match: /\b(tiktok|instagram|twitter|influencer|influenciador|famoso vegano|celebridade|cancelamento|treta de internet|algoritmo|youtuber|podcast|viralizou|fake news vegana)\b/i,
    vegan: [
      'A internet ama empurrar os extremos de todo assunto pro topo porque gritaria gera mais clique! Por isso muita gente acha que todo vegano é brigão ou que todo comedor de carne é insensível, quando na vida real a maioria das pessoas só quer conversar numa boa. Deixando a bolha das redes de lado, como você prefere debater esse assunto na vida real?',
    ],
    critic: [
      'É verdade que o algoritmo premia os vídeos mais radicais e caricatos dos dois lados, e isso estraga a chance de muita gente comum ouvir um argumento calmo e razoável.',
    ],
    next: ['L1', 'L27', 'M6'],
  },
  {
    id: 'MBX_SAUDOSISMO_PASSADO',
    family: 'D',
    match: /\b(antigamente era melhor|comida de vo|banha de porco|leite direto da vaca|ovo caipira de verdade|meu avo viveu|minha avo viveu|95 anos|100 anos|fumava e bebia|torresmo|tempo dos meus avos)\b/i,
    vegan: [
      'Memória de comida de vó é uma das coisas mais preciosas da vida! E sim, sempre existe um exemplo de alguém que viveu até os 90 comendo banha ou até fumando, só que a saúde de um caso isolado não apaga a média da população inteira nem muda o que acontece com o animal hoje. Dá pra honrar o afeto dos nossos avós guardando o amor e adaptando o que a gente aprende de novo, não acha?',
    ],
    critic: [
      'Ver gerações inteiras saudáveis comendo comida tradicional de verdade faz muita gente desconfiar quando alguém chega dizendo que aquele jeito de comer estava errado o tempo todo.',
    ],
    next: ['D4', 'D1', 'D9'],
  },
  {
    id: 'MBX_TESTES_VACINAS_REMEDIOS',
    family: 'I',
    match: /\b(vacina|insulina|cirurgia|anestesia|quimioterapia|remedio essencial|teste em camundongo|rato de laboratorio|coelho de laboratorio|macaco de laboratorio|vivisseccao|orgao de porco|xenotransplante|salvar uma vida)\b/i,
    vegan: [
      'Na medicina de emergência quase todo mundo reconhece que a conversa é mais delicada do que no prato do dia a dia: ninguém recusa uma vacina ou cirurgia necessária quando não há opção! O ponto é continuar investindo em métodos modernos sem animais (como órgãos-em-chip e modelagem computacional) e nunca usar o caso extremo do hospital pra justificar um bife dispensável no almoço. Faz sentido separar os dois?',
    ],
    critic: [
      'Esse é talvez o ponto mais forte contra uma regra absoluta: se a maioria concorda que um remédio salvo por teste em animal pode ser usado numa emergência, fica claro que o valor da vida humana ainda fala mais alto em casos graves.',
    ],
    next: ['I1', 'I5', 'F1'],
  },
  {
    id: 'MBX_CARNE_CULTIVADA_ALTERNATIVAS',
    family: 'K',
    match: /\b(carne de laboratorio|carne cultivada|hamburguer de planta|proteina de fungo|micoproteina|seitan|tempeh|jaca verde|cogumelo|tofu|beyond burger|impossible|futuro alimentar|alimentos do futuro)\b/i,
    vegan: [
      'A variedade atual ajuda todo mundo: tem quem ame jaca desfiada, cogumelo, seitan, tempeh e proteína de ervilha hoje mesmo, enquanto a carne cultivada avança pra quem quer sabor e textura idênticos sem abate. Se um dia a versão sem animal custar o mesmo e tiver o mesmo gosto, você toparia trocar de boa?',
    ],
    critic: [
      'Eu ainda desconfio um pouco de comida muito industrializada de laboratório, prefiro ingredientes naturais que conheço há séculos. Mas se provar que é segura, barata e gostosa, a maioria acaba testando.',
    ],
    next: ['K11', 'J6', 'MB_MODERN_TECH'],
  },
  {
    id: 'MBX_PERGUNTA_DIRETA_AI',
    family: 'E',
    match: /\b(voce e vegano mesmo|vc e vegano|voce come carne|vc come carne|voce sente gosto|voce sente sabor|voce tem cachorro|voce tem sentimento|ia pode ser vegana|voce e o chatgpt|voce e robo|quem te programou)\b/i,
    vegan: [
      'Haha, ótima pergunta: eu sou uma IA simbólica feita pra debater ética animal em português simples, então eu não tenho prato, estômago nem cachorro em casa! Meu papel aqui é testar argumentos de forma calma e honesta com você. Quer continuar testando o seu melhor ponto contra mim?',
    ],
    critic: [
      'Sendo bem sincero: sou uma IA simbólica, não como carne nem planta e não tenho sentimentos. Estou só fazendo o papel contrário aqui pra afiar os seus argumentos de verdade. Qual objeção mais difícil você quer testar agora?',
    ],
    next: ['E1', 'MB_SITE_META', 'A1'],
  },
  {
    id: 'MBX_DIREITO_LIBERDADE_PRATO',
    family: 'E',
    match: /\b(cada um cuida da sua vida|respeite minha escolha|liberdade individual|ditadura do prato|nao se mete na minha comida|meu prato minhas regras|nao me manda comer|para de fiscalizar meu prato|nao quero policia no meu prato)\b/i,
    vegan: [
      'Concordo totalmente que ninguém quer fiscalização chata no próprio prato nem falta de respeito! A minha dúvida é só filosófica mesmo: a nossa liberdade individual normalmente vai até onde começa a machucar outro ser que sente dor. Se não fosse uma regra imposta, mas uma escolha sua, onde você coloca esse limite?',
    ],
    critic: [
      'Respeitar a autonomia de cada pessoa na própria mesa é fundamental numa sociedade livre. Quando um movimento tenta proibir ou constranger escolhas comuns, acaba perdendo até quem simpatiza com a causa.',
    ],
    next: ['E1', 'E2', 'POL_LIBERAL'],
  },
  {
    id: 'MBX_SUSTENTABILIDADE_AGUA_LIXO',
    family: 'H',
    match: /\b(pegada hidrica|litros de agua|gasta quanta agua|metano|co2|efeito estufa|compostagem|plastico|canudo|reciclagem|carro eletrico|aviao particular|desperdicio de comida)\b/i,
    vegan: [
      'Reciclar, evitar plástico e economizar água são hábitos ótimos! O detalhe que surpreende muita gente é o tamanho do impacto no prato: produzir carne bovina costuma gastar muito mais água e emitir mais gases do que produzir feijão, arroz ou legumes com a mesma quantidade de proteína. Somar tudo deixa a escolha ainda mais leve pro planeta. Você já acompanha qual hábito pesa mais no seu dia a dia?',
    ],
    critic: [
      'Muita gente sente que cobrar reciclagem, canudo e ainda a comida do indivíduo tira o foco de petroleiras, transporte aéreo e grandes indústrias que emitem bem mais de uma vez só.',
    ],
    next: ['H1', 'H4', 'H7'],
  },
  {
    id: 'MBX_VIDA_BOA_UM_DIA_RUIM',
    family: 'B',
    match: /\b(um dia ruim|vida boa e um dia ruim|boi feliz|morte rapida|atordoamento|pistola cativa|degola|choque eletrico|camara de gas|pintinho macho|triturado|separacao do bezerro|ordenha forcada)\b/i,
    vegan: [
      'Essa frase da "vida boa e um dia ruim" parece suave, mas pensa no que ela aceitaria com outros seres: ninguém diria que criar um cachorro bem por dois anos dá direito de mandá-lo pro abate jovem só por gosto. E no mundo real, ainda acontecem erros graves de atordoamento, separação do bezerro e descarte de pintinhos machos logo ao nascer. Mesmo que fosse sem dor, você acha justo tirar uma vida saudável cedo sem necessidade?',
    ],
    critic: [
      'A maioria das pessoas realmente se choca com práticas como descarte de pintinhos e erros de abate, mas defende reformar e fiscalizar com rigor antes de abolir completamente qualquer criação animal.',
    ],
    next: ['B1', 'B2', 'B5'],
  },

  // ---- CULTURA BRASILEIRA, MÚSICA, MEMES, EXPRESSÕES E LACUNAS DA AUDITORIA ----
  {
    id: 'MBX_AGRONEJO_SERTANEJO_COWBOY',
    family: 'D',
    match: /\b(agronejo|sertanejo|modao|viola|cowboy|vaqueiro|peao|sou agro|barretos|festa do peao|chapeu e bota|sertanejo universitario)\b/i,
    vegan: [
      'Dá pra curtir um bom sertanejo, modão de viola e cultura do interior sem precisar achar que sofrimento animal é obrigatório! Música, dança, chapéu e festa com os amigos não dependem de bicho em arena nem de churrasco. Você acha que o que emociona na música sertaneja é o rodeio ou a história e a nostalgia da roça?',
      'Haha, curto a pergunta! Como IA eu não tenho fone nem bota, mas respeito demais a cultura sertaneja e a música brasileira. Até no agronejo e no interior já tem gente começando a olhar pros animais com mais carinho, porque gostar de viola não obriga ninguém a concordar com tudo que sempre se fez. O que mais te conecta a esse universo?',
    ],
    critic: [
      'Pro Brasil do interior, sertanejo, festa do peão e vida no campo são identidade cultural de verdade, não só estética. Quando a crítica soa como desprezo pela cultura da roça, quase ninguém abre espaço pra ouvir.',
    ],
    next: ['D1', 'J22', 'MBX_ENTRETENIMENTO_ANIMAL'],
  },
  {
    id: 'MBX_SOU_RICO',
    family: 'J',
    match: /\b(sou rico|sou rica|tenho dinheiro|dinheiro nao e problema|pago caro mesmo|compro o melhor|compro o que eu quiser|posso pagar|tenho muita grana|milionario|bilionario)\b/i,
    vegan: [
      'Que bom que dinheiro não te aperta, isso na verdade torna tudo ainda mais fácil! Quando não existe barreira de preço nem de acesso, dá pra experimentar as melhores opções vegetais sem sacrifício nenhum. Se custar zero dor e ainda sobrar escolha boa na mesa, qual argumento continua te segurando?',
    ],
    critic: [
      'Ter dinheiro realmente tira a desculpa do custo, mas não resolve a questão do hábito, da preferência pessoal nem da liberdade individual que muita gente valoriza.',
    ],
    next: ['E1', 'J6', 'J1'],
  },
  {
    id: 'MBX_NAZARE_MEME',
    family: 'E',
    match: /\b(nazare|nazare confusa|fazendo as contas|fazendo conta|bugou|to bugado|buguei|nao fechei a conta|nao fecha a conta|meme da nazare|conta nao fecha)\b/i,
    vegan: [
      'Haha, peguei a referência da Nazaré fazendo as contas! E olha que quando a gente coloca a ética na ponta do lápis dá mesmo aquele curto-circuito no começo: amar cachorro e comer porco, cuidar da natureza e manter o pasto. Qual parte dessa conta mais fez sua cabeça dar nó agora?',
    ],
    critic: [
      'Às vezes a conversa de ética animal realmente parece um monte de fórmulas da Nazaré voando na tela quando a gente tenta conciliar saúde, bolso, clima e família ao mesmo tempo!',
    ],
    next: ['E1', 'A1', 'L1'],
  },
  {
    id: 'MBX_EXPRESSOES_BR',
    family: 'D',
    match: /\b(eita|oxe|uai|bah|trem bom|baita|sextou|domingao|resenha|nem ferrando|so no cheirinho|saco vazio nao para|pimenta no olho|agua mole em pedra dura|casa da mae joana|farinha pouca meu pirao|cada macaco no seu galho|fazendo a egipcia|na teoria e lindo|falar e facil|quem pode mais chora menos|festa junina|pamonha|pipoca|boteco|cervejinha|sou gaucho|sou mineiro|sou baiano|sou nordestino|sou caipira)\b/i,
    vegan: [
      'Adoro o jeito brasileiro de falar e colocar o pé no chão! É bem verdade que na teoria tudo parece bonito e na prática do boteco, da festa junina (olha a pamonha e a pipoca aí já sendo maravilhosas!) ou do domingão as coisas ficam mais reais. Sem discurso bonito demais: qual parte do dia a dia brasileiro te parece mais fácil ou mais difícil de adaptar?',
    ],
    critic: [
      'Entre um "falar é fácil" e um "cada macaco no seu galho", a sabedoria popular brasileira lembra sempre que o cotidiano manda mais do que discurso abstrato de internet.',
    ],
    next: ['D1', 'MB_BR_DISHES', 'J6'],
  },
  {
    id: 'MBX_CAO_GUIA_SERVICO',
    family: 'I',
    match: /\b(cao guia|cão guia|cao policial|cao farejador|cao de terapia|cao de assistencia|cachorro guia|ajudar cego|deficiencia visual)\b/i,
    vegan: [
      'Cães-guia e de assistência são um caso bem sensível porque ajudam diretamente a autonomia de pessoas com deficiência! Muita gente dentro da própria ética animal debate isso com cuidado, sempre buscando alternativas tecnológicas e garantindo bem-estar máximo pro cão. Mas olha o essencial: um caso difícil e raro assim nunca justifica criar bilhões de bois, porcos e frangos só por gosto no prato. Concorda em separar os dois?',
    ],
    critic: [
      'Mesmo defendendo o máximo respeito aos animais, quase todo mundo abre uma exceção sincera quando o trabalho do animal devolve independência e segurança pra uma pessoa vulnerável.',
    ],
    next: ['A13', 'I33', 'F1'],
  },
  {
    id: 'MBX_SEGUNDA_SEM_CARNE',
    family: 'K',
    match: /\b(segunda sem carne|reduzir ja basta|prefiro reduzir|reduzo|estou reduzindo|to reduzindo|diminui a carne|diminuindo|flexitariano|flexitariana|como pouca carne|so no fim de semana)\b/i,
    vegan: [
      'Reduzir e fazer Segunda Sem Carne já poupa vidas de verdade e mostra cuidado sincero, então nunca vou desmerecer esse passo! A única pergunta que fica é prática: se num dia da semana você come bem, gasta menos e não passa mal, o que ainda impediria ir estendendo esse gesto aos poucos pro resto da semana?',
    ],
    critic: [
      'Pra muita gente, reduzir bastante e manter qualidade de vida é muito mais sustentável no longo prazo do que tentar uma regra rígida de tudo ou nada e desistir depois.',
    ],
    next: ['K1', 'E10', 'J1'],
  },
  {
    id: 'MBX_COURO_LA_MEL',
    family: 'I',
    match: /\b(couro ia pro lixo|couro seria jogado|couro e sobra|couro e residuo|la de ovelha|tosar ovelha|ovelha precisa tosar|mel faz bem|salvar as abelhas)\b/i,
    vegan: [
      'Couro e lã costumam ser vendidos como "aproveitamento de sobra", mas na prática são subprodutos super lucrativos que ajudam a pagar a conta da pecuária (o couro às vezes vale mais por quilo que a carne!). E sobre ovelhas e abelhas, a criação comercial selecionou ovelhas que sofrem calor extremo e substitui abelhas nativas por apiários de lucro. Olhando pro dinheiro por trás, não faz sentido que comprar isso também sustente a cadeia?',
    ],
    critic: [
      'Na vida prática, muita gente enxerga diferença entre encomendar um animal só pela pele e usar um material durável que já vem junto da produção de alimentos.',
    ],
    next: ['I10', 'I1', 'B5'],
  },
  {
    id: 'MBX_ALMA_E_ESPIRITO',
    family: 'D',
    match: /\b(nao tem alma|sem alma|nao tem espirito|sem espirito|so humano tem alma)\b/i,
    vegan: [
      'A gente nem precisa fechar uma resposta religiosa sobre alma pra saber que um animal sente medo, frio, alegria e dor física aqui e agora! Mesmo quem acredita que só humanos têm alma imortal costuma concordar que causar sofrimento desnecessário a um ser vivo que sente dor não é um gesto bonito. Faz sentido cuidar do sofrimento que a gente já consegue ver?',
    ],
    critic: [
      'Para quem parte de uma visão espiritual específica, a ideia de uma diferença essencial entre alma humana e vida animal ainda pesa forte na forma de enxergar o mundo.',
    ],
    next: ['D10', 'A1', 'MBX_RELIGIAO_BR'],
  },
  {
    id: 'MBX_DIETA_MODA_JEJUM',
    family: 'G',
    match: /\b(dieta carnivora|carnivora curou|jejum intermitente|low carb|cetogenica|keto|paleolitica|paleo|so carne ovo e manteiga)\b/i,
    vegan: [
      'Quando alguém sai de uma dieta cheia de açúcar e ultraprocessado pra qualquer plano mais simples (seja low carb, jejum ou à base de plantas), costuma se sentir melhor mesmo! Mas relatos individuais de internet não substituem décadas de estudo com milhares de pessoas, que ligam excesso de gordura saturada e carne processada a mais risco cardíaco. Se quiser comparar justo, qual estudo ou exame mais te convenceu?',
    ],
    critic: [
      'Muita gente relata melhora real em energia e inflamação cortando ultraprocessados e priorizando proteína animal simples. Quando a experiência no próprio corpo é boa, fica difícil ignorar.',
    ],
    next: ['G16', 'G18', 'G15'],
  },
  {
    id: 'MBX_POVOS_EXTREMOS',
    family: 'D',
    match: /\b(inuit|esquimo|esquimos|artico|tundra|povos isolados|povos do gelo|deserto sem planta|sobrevivencia extrema)\b/i,
    vegan: [
      'Povos que vivem no Ártico ou em regiões extremas sem agricultura estão lidando com sobrevivência real, e ninguém sério cobraria que virassem veganos sem acesso a comida! Mas a maioria de nós vive em cidade com mercado cheio de feijão, arroz, frutas e grãos o ano inteiro. Faz sentido usar a falta de escolha de alguém no gelo pra justificar o que a gente escolhe num supermercado?',
    ],
    critic: [
      'Lembrar de povos do Ártico e regiões áridas serve pra mostrar que uma regra alimentar universal não funciona em todo planeta sem olhar geografia e acesso real.',
    ],
    next: ['D7', 'F1', 'E1'],
  },
  {
    id: 'MBX_O_QUE_COMER_PRATICO',
    family: 'J',
    match: /\b(q q eu como|oque eu como|o que eu como|o que (?:eu )?(?:vou|posso|devo|da pra) comer|o que comer|comer no dia a dia|cafe da manha|receita rapida|vgn eh caro|to liso|to quebrado|sem grana)\b/i,
    vegan: [
      'Dá pra comer super bem, simples e barato com o que já tem em qualquer mercado: café da manhã com pão, banana, aveia ou tapioca com pasta de amendoim; almoço com arroz, feijão, legumes refogados e proteína de soja ou lentilha; lanche com pipoca, fruta ou batata assada. Zero ingrediente caro nem receita complicada! Qual dessas refeições você já come hoje?',
    ],
    critic: [
      'Aprender a temperar e variar pratos simples leva algumas semanas de prática, mas quando a pessoa descobre três ou quatro receitas rápidas favoritas, o dia a dia fica bem mais leve.',
    ],
    next: ['J1', 'INT_HOW_TO_START', 'MB_BR_DISHES'],
  },
  {
    id: 'MBX_PRIORIZACAO_INCENDIO',
    family: 'A',
    match: /\b(prefiro salvar uma crianca|salvar uma galinha ou uma crianca|salvar um cachorro ou|num incendio|incendio quem voce salva|crianca ou vaca|bebe ou porco|cachorro ou humano)\b/i,
    vegan: [
      'Num incêndio extremo, quase todo mundo salva a criança humana primeiro, e isso não tem problema nenhum! Só repara na pegadinha: no supermercado a escolha nunca é entre uma criança pegando fogo e uma vaca. A escolha real é entre um prato sem animal e um prato com carne. Faz sentido separar uma tragédia rara da nossa escolha calma no almoço?',
    ],
    critic: [
      'Esse dilema do incêndio mostra que, quando pressionados ao limite, quase todos nós atribuímos um peso moral maior à vida humana do que à de outros animais.',
    ],
    next: ['A13', 'F1', 'A8'],
  },
  {
    id: 'MBX_JAVALI_INVASOR_CONTRAC',
    family: 'F',
    match: /\b(javali invasor|javali.*controle populacional|controle populacional.*javali|javali|javaporco|especie invasora|especies invasoras|contraceptivo|pzp|gonacon|castrar e devolver|abate de javali|controle de javali|fauna exotica|dispersa os animais)\b/i,
    vegan: [
      'Espécie invasora é um problema real e quem trouxe quase sempre foi o próprio ser humano! O ponto prático é que a caça de javali já é liberada no Brasil desde 2013 e não resolveu, porque ela espalha os grupos pra áreas novas. Quando se discute manejo, vale comparar métodos menos violentos (como barreiras, monitoramento e contraceptivos como PZP ou GonaCon) em vez de apostar só no abate. Mas diz aí: mesmo num caso ambiental difícil, isso muda nossa escolha tranquila no supermercado?',
    ],
    critic: [
      'Na biologia da conservação, espécies exóticas invasoras como o javali destroem lavouras e fauna nativa sem predador natural. Métodos contraceptivos funcionam melhor em áreas pequenas e fechadas, não em escala de país inteiro.',
    ],
    next: ['F1', 'F6', 'E1'],
  },
  {
    id: 'MBX_ZOOLOGICO_SANTUARIO_CONSERV',
    family: 'I',
    match: /\b(zoologico|zoo|bioparque|girafa|santuario virtual|escola publica.*elefante|educacao ambiental.*zoologico|criadouro cientifico|conservacao.*zoologico|tirar o elefante|arca de noe.*zoo)\b/i,
    vegan: [
      'Ninguém que defende animais é contra conservação de verdade! Dá pra diferenciar zoológico comercial de exibição e projetos sérios de resgate e reintrodução em habitat natural, sem confinar elefantes e grandes mamíferos pra virar passeio. E sobre crianças de escola pública, educação ambiental hoje funciona muito melhor com parques abertos, unidades de conservação, ciência e tecnologia do que olhando um bicho estressado atrás do vidro. Você acha que prender o indivíduo é o único jeito de salvar uma espécie?',
    ],
    critic: [
      'Bons zoológicos modernos ajudam na reprodução de espécies ameaçadas, pesquisa veterinária e educação ambiental pra crianças que nunca veriam esses animais na natureza. Colocar todo zoológico na mesma caixa de circo ruim simplifica demais.',
    ],
    next: ['I20', 'I21', 'B5'],
  },
  {
    id: 'MBX_CAMBRIDGE_CONSCIENCIA',
    family: 'A',
    match: /\b(declaracao de cambridge|stephen hawking|nova york.*consciencia|teste do espelho|autoconhecimento|senciencia.*sentimento|porcos.*sentimentos)\b/i,
    vegan: [
      'Você tocou num ponto científico super importante! A Declaração de Cambridge sobre a Consciência (e depois a de Nova York) confirmou o que a neurociência já mostra: mamíferos, aves e até muitos outros animais têm substratos neurológicos pra consciência, medo e dor. O teste do espelho não é a única prova de vida mental rica, e a gente nem precisa que um porco escreva poesia pra saber que ele não quer sofrer. Que capacidade você acha que realmente importa pra merecer respeito?',
    ],
    critic: [
      'Reconhecer senciência e reação à dor não significa dizer que um porco ou peixe tenha os mesmos sentimentos complexos ou a mesma autoconsciência de um ser humano adulto.',
    ],
    next: ['A1', 'A2', 'A8'],
  },
  {
    id: 'MBX_COURO_JACARE_SUBSISTENCIA',
    family: 'I',
    match: /\b(couro de jacare|repovoamento|criacao de subsist|galinha no sertao|quintal.*galinha|no sertao.*galinha|pessoa no sertao)\b/i,
    vegan: [
      'A ética animal não cobra a mesma coisa de quem cria galinha no quintal por pura sobrevivência no sertão e de quem tem mercado cheio na cidade! É justamente por isso que a definição fala em "na medida do possível e do praticável". Já transformar pele de jacaré ou carne em comércio lucrativo é bem diferente de necessidade real. Faz sentido separar sobrevivência de quem não tem escolha do consumo urbano por costume?',
    ],
    critic: [
      'No caso de programas regulamentados de manejo sustentável ou criações familiares de subsistência, muita gente vê uma relação bem mais equilibrada com a natureza do que na indústria intensiva.',
    ],
    next: ['I10', 'D7', 'F1'],
  },
  {
    id: 'MBX_CARNE_VERMELHA_PROCESSADA_OMS',
    family: 'G',
    match: /\b(mesmo grupo.*cigarro|grupo 1|grupo 2a|carne processada|carne vermelha.*inca|inca recomenda|o que vale e a dose|igual agua.*dose|oms.*cancer)\b/i,
    vegan: [
      'Boa checagem técnica! A OMS separa mesmo as duas coisas: carne processada (salsicha, bacon, presunto) está no grupo 1 de evidência de risco de câncer, junto com o cigarro (o que mede a certeza da prova científica, não que mate na mesma proporção), e carne vermelha fresca está no grupo 2A. Já o INCA recomenda reduzir as duas no Brasil. Mas o principal continua fora do câncer: se existe prato bom sem isso, por que insistir no sofrimento animal?',
    ],
    critic: [
      'É desonesto dizer que carne vermelha fresca é igual cigarro: o grupo da classificação indica força da evidência estatística, não tamanho do risco, e na prática o que pesa mesmo é a quantidade e o equilíbrio da dieta.',
    ],
    next: ['G15', 'G16', 'G18'],
  },
  {
    id: 'MBX_ABATE_INSENSIBILIZACAO',
    family: 'B',
    match: /\b(insensibiliz|pistola pneumatica|abate respeitoso|abate humanitario|nao pressente a morte|vida digna.*abate|42 dias|frango.*42|porco viveria anos|deita na mesma lama)\b/i,
    vegan: [
      'Essa imagem de "vida digna e morte sem dor" soa confortável, mas falha na prática por dois motivos: primeiro, erros de insensibilização ainda acontecem em linha rápida de frigorífico; segundo, um frango de corte vive uns 42 dias e um porco morre em poucos meses quando poderia viver anos. Mesmo sem dor física no último segundo, tirar uma vida inteira de um ser que quer continuar vivendo só por sabor continua justo pra você?',
    ],
    critic: [
      'A indústria moderna utiliza normas rígidas de insensibilização justamente para evitar dor e estresse no momento do abate, e comparar a expectativa de vida natural com a de criação ignora o próprio objetivo da produção de alimentos.',
    ],
    next: ['B1', 'B5', 'B10'],
  },
  {
    id: 'MBX_GALINHA_CALCIO_OVO_GAIOLA',
    family: 'B',
    match: /\b(90.*galinha|galinha.*gaiola|poedeira|falta de calcio|se quebra.*ovo|dar o ovo para a galinha|ovo que ia nascer|ovo galado)\b/i,
    vegan: [
      'Curiosidade biológica rápida: o ovo de granja não é galado, então não tem pintinho ali dentro (devolver o ovo cozido pra galinha até repõe o cálcio que o corpo dela perde botando muito além do natural!). E no Brasil a grande maioria das poedeiras comerciais ainda vive em gaiolas apertadas por genética forçada pra botar centenas de ovos por ano. Olhando por esse lado, o ovo acaba ficando bem longe de ser "de graça", né?',
    ],
    critic: [
      'Com certeza existe espaço pra melhorar as condições das galinhas poedeiras e tirar aves de gaiolas pequenas, mas muita gente ainda prefere consumir ovos de criações com melhor manejo em vez de eliminar totalmente o alimento.',
    ],
    next: ['B1', 'B8', 'I1'],
  },
  {
    id: 'MBX_FEIJAO_300G_FERRO',
    family: 'G',
    match: /\b(300 ?g de feijao|300g.*feijao|100 ?g de carne|falta ferro|absorcao.*ferro|ferro heme|exige muito conhecimento|precisa inventar substituto|aminoacidos completos)\b/i,
    vegan: [
      'Ninguém precisa bater 300g de feijão num prato só! O corpo soma proteína ao longo do dia todo: arroz, feijão, lentilha, grão-de-bico, soja, aveia e amendoim já entregam todos os aminoácidos essenciais sem complicação. E pro ferro vegetal, um limão ou laranja junto da refeição turbina a absorção na hora! Sem precisar de comida chique nem tabela complicada, qual desses pratos simples você já come no dia a dia?',
    ],
    critic: [
      'Proteína e ferro de origem animal têm densidade e biodisponibilidade bem altas por porção pequena; numa dieta totalmente sem carne, a pessoa realmente precisa ficar mais atenta às combinações e aos exames.',
    ],
    next: ['G1', 'G4', 'MBX_O_QUE_COMER_PRATICO'],
  },
  {
    id: 'MBX_AGRO_12_POR_CENTO_DESMATA',
    family: 'H',
    match: /\b(12 ?%|12 ?por ?cento|doze por cento|agro.*12\b.*emiss|12\b.*das emissoes|85 ?% da soja|85 ?(?:por cento)? ?da soja|soja.*vegano|cerrado.*soja|populacao humana vai cair|populacao.*metade|parcela pequena.*agro|produzir de forma melhor)\b/i,
    vegan: [
      'Vale sempre usar os números com precisão: dizer que "65% do Cerrado virou soja" exagera, mas a maior parte da soja do mundo realmente vai pra ração animal (perto de 75% a 80%, dependendo da base), e a pecuária pesa muito tanto nas emissões diretas (metano) quanto no desmatamento e uso de terra. Dá pra melhorar a técnica no campo, mas comer plantas direto sempre economiza água e lavoura. Onde você acha que dá pra cortar mais desperdício primeiro?',
    ],
    critic: [
      'Quando olhamos só emissões diretas globais sem misturar todo o uso da terra, a agropecuária aparece como parcela menor do que muita gente imagina, e tecnologias de manejo mais eficiente também reduzem bastante o impacto.',
    ],
    next: ['H1', 'H4', 'H7'],
  },
  {
    id: 'MBX_ONCA_DILEMA_EXTREMO',
    family: 'F',
    match: /\b(mata a onca|onca.*crianca|onca atacar|atacar uma crianca)\b/i,
    vegan: [
      'Em legítima defesa imediata contra um ataque real de onça, qualquer pessoa age pra proteger a própria vida ou a de uma criança! Só que uma situação rara de perigo extremo não justifica criar e abater bilhões de bois, porcos e frangos mansos todos os anos pra um almoço que poderia ser vegetal. Faz sentido não confundir autodefesa de emergência com escolha de rotina?',
    ],
    critic: [
      'Esse exemplo mostra que, quando a segurança humana está diretamente ameaçada, a prioridade pela vida humana se impõe na prática sem hesitação.',
    ],
    next: ['MBX_PRIORIZACAO_INCENDIO', 'F1', 'A13'],
  },
  {
    id: 'MBX_GATO_SOLTO_FAUNA',
    family: 'I',
    match: /\b(gato solto|gatos soltos|gato na natureza|gatos.*fauna|gato caca passarinho)\b/i,
    vegan: [
      'Você tem toda razão em lembrar desse problema! Gatos domésticos soltos na rua causam um impacto gigante sobre aves e pequenos animais silvestres. Por isso quem cuida de verdade defende guarda responsável dentro de casa (com tela!), castração e nunca abandonar. Cuidar de um pet sem prejudicar a fauna nativa não combina justamente com respeitar todos os animais?',
    ],
    critic: [
      'O impacto de gatos domésticos livres sobre a fauna silvestre mostra que mesmo ações bem-intencionadas em relação aos animais podem gerar efeitos ecológicos sérios.',
    ],
    next: ['I33', 'MBX_JAVALI_INVASOR_CONTRAC', 'F1'],
  },
  {
    id: 'MBX_CARNE_CULTIVADA_FUTURO',
    family: 'J',
    match: /\b(carne cultivada.*sintetica|nao e sintetica|cultivo simples|carne de laboratorio.*escala|carne celular.*barata)\b/i,
    vegan: [
      'Carne cultivada é feita a partir de células animais reais, então tecnicamente não é "plástico" nem artificial no sentido popular, e tem potencial enorme! O desafio hoje ainda é custo e escala industrial pra chegar barata no mercado. Mas a boa notícia é que enquanto ela não populariza, a gente já consegue poupar vidas hoje com comida gostosa e acessível. Se ela custar igual amanhã, você trocaria sem pensar duas vezes?',
    ],
    critic: [
      'A carne cultivada é uma promessa tecnológica interessante, mas ainda enfrenta barreiras enormes de custo, energia e aceitação do consumidor antes de substituir a produção tradicional.',
    ],
    next: ['MBX_FUTURO_ALIMENTAR', 'J6', 'J1'],
  },
  {
    id: 'MBX_HUMANIZAR_ANIMAIS',
    family: 'A',
    match: /\b(humanizar animais?|humanizacao.*animal|tratar bicho como gente|bicho nao e gente|roupinha em cachorro)\b/i,
    vegan: [
      'Concordo contigo que humanizar de um jeito que desrespeita o instinto do animal faz mal pra ele! Cachorro precisa farejar e correr, não ser tratado como boneco. Só repara numa coisa: respeitar a natureza de um bicho significa não atrapalhar a vida dele nem causar dor, o que também inclui não colocar o boi numa jaula ou no abatedouro. Concorda que dá pra não humanizar e mesmo assim não maltratar?',
    ],
    critic: [
      'Tratar animais como se fossem seres humanos de verdade pode até prejudicar o bem-estar deles; respeitar as diferenças naturais de cada espécie é parte do cuidado sério.',
    ],
    next: ['A1', 'A8', 'I33'],
  },
  {
    id: 'MBX_DISNEY_ABOLICAO_PALAVRA',
    family: 'L',
    match: /\b(documentario da disney|filme da disney|fora da curva.*maus tratos|abolicao.*escravidao|palavra abolicao|exterminar seres humanos|querem exterminar humanos)\b/i,
    vegan: [
      'Três pontos rápidos e diretos: primeiro, a palavra "abolição" existe no dicionário pra qualquer prática que a gente decide encerrar (não é só pra um capítulo da história humana); segundo, ninguém sério propõe exterminar humanos, é literalmente o oposto, queremos menos violência; e terceiro, o problema não é só "fazenda fora da curva", até práticas comuns e legais causam sofrimento. Se a gente deixar os exageros de lado, qual ponto real mais te incomoda nessa ideia?',
    ],
    critic: [
      'Quando o debate usa palavras carregadas demais ou mostra só os piores casos extremos, muita gente sente que a crítica fica injusta com quem tenta trabalhar dentro das regras.',
    ],
    next: ['L1', 'ADV_REFORM_VS_ABOLITION', 'B10'],
  },
];

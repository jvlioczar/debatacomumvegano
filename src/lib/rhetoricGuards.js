/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Detecta e responde com calma, dignidade e rigor socrático a:
// 1. Xingamentos preconceituosos e estereótipos (ex.: "você é gay", "coisa de gay", machismo, racismo, capacitismo)
// 2. Palavrões, agressões e ameaças diretas
// 3. Ataques à pessoa / ad hominem (competência, saúde mental, aparência, motivação, classe)
// 4. Espantalhos (distorcer a tese do outro em uma caricatura)
// 5. Fuga do assunto (red herring / whataboutism fora do debate)

function norm(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const LGBT_SLUR_TERM_RE = /\b(?:gay|gays|g4y|gayzao|gayzoes|gayzinho|gayzinha|viado|viados|viadao|viadinho|viadagem|v1ado|v1ad0|veado|veados|veadao|veadinho|veadagem|bicha|bichas|bichona|bichinha|bichice|bixa|bixas|bixinha|boiola|boiolas|boiolagem|baitola|baitolas|baitolagem|sapatao|sapatona|traveco|travecos|travecao|fresco|fresca|frescao|frescurento|frescurenta|afeminado|afeminada|biba|bibas|frutinha|maricas|maricona|queima rosca|queima a rosca|chupa rola|mama rola|boqueteiro|dando o cu|da o cu|dando a bunda|corta pros dois lados|paneleiro|sojad[oa]|soy ?boy)\b/i;

// Evita falso positivo quando "veado" fala do animal silvestre (ex.: "caçar veado na mata").
const DEER_ANIMAL_CONTEXT_RE = /\b(?:cacar|caca|carne de|animal|cervo|floresta|mata|pantanal|cerrado|campeiro|galheiro|faun[ao]|silvestre)\s+(?:um |o |de )?vead[oa]s?\b|\bvead[oa]s?\s+(?:na mata|na floresta|no cerrado|no pantanal|campeiro|galheiro|silvestre)\b/i;

// Evita falso positivo em menções neutras/educacionais ou autodeclaração respeitosa.
const SAFE_NEUTRAL_MENTION_RE = /\b(?:direitos lgbt|pessoas lgbt|comunidade lgbt|orgulho lgbt|orgulho gay|homofobia|transfobia|discriminacao contra|preconceito contra|respeito a|respeito aos|respeito as|estudo sobre|dados sobre|sou gay|eu sou gay|sou lesbica|sou bi|sou trans|meu amigo gay|minha amiga lesbica|meu irmao gay|minha irma lesbica|pessoas gays|casal gay|homem trans|mulher trans|pessoa trans)\b/i;

// Detecta quando um termo de identidade (ex.: "gay", "gays", "bicha", "fresco") foi usado
// sozinho como provocação/resposta curta ou dirigido ao debatedor/veganismo.
const BARE_OR_DIRECTED_LGBT_RE = new RegExp(
  [
    '^(?:(?:e|eh|muito|bem|meio|tao|ta|seu|sua|um|uma|que|bando de|tipo)\\s+)*(?:gay|gays|g4y|gayzao|gayzoes|gayzinho|gayzinha|viado|viados|viadao|viadinho|viadagem|v1ado|v1ad0|veado|veados|veadao|veadinho|veadagem|bicha|bichas|bichona|bichinha|bichice|bixa|bixas|bixinha|boiola|boiolas|boiolagem|baitola|baitolas|baitolagem|sapatao|sapatona|traveco|travecos|travecao|fresco|frescao|frescurento|frescurenta|afeminado|afeminada|biba|bibas|frutinha|maricas|maricona|paneleiro|sojado|sojada|soy ?boy)(?:\\s+(?:demais|mesmo|pra|caralho|porra|fdp|merda|bosta|chato|do|da|de|no|na|krl|pqp|kkkk+|haha+|rs+|hehe+))*$',
    '\\b(?:voce|vc|tu|ele|ela|isso|esse|essa|vegano|vegana|veganos|veganismo|robo|bot|ia|quem come planta|esse papo|esse assunto|essa conversa|seu|sua)\\s+(?:e|eh|ta|esta|parece|vira|virou|sao|e coisa de|coisa de|muito|meio|bem|tipo)?\\s*(?:gay|gays|g4y|gayzao|gayzinho|viado|viados|viadao|viadinho|v1ado|veado|veadao|veadinho|bicha|bichona|bichinha|bixa|bixinha|boiola|baitola|sapatao|sapatona|traveco|travecao|travesti|fresco|frescao|frescurento|afeminado|biba|maricas|maricona|queima rosca|chupa rola|sojado|sojada|soy ?boy)\\b',
    '\\bcoisa de\\s+(?:gay|gays|g4y|viado|viadinho|veado|bicha|bichinha|bixa|boiola|baitola|sapatao|traveco|travesti|mulherzinha|menininha|maricas|fresco|afeminado|mongoloide|autista|retardado)\\b',
  ].join('|'),
  'i',
);

const PREJUDICE_SLUR_RE = new RegExp(
  [
    // Termos LGBTfóbicos explícitos (ofensas diretas independentes de contexto)
    '\\b(?:viado|viados|viadao|viadinho|viadagem|v1ado|v1ad0|veadao|veadinho|veadagem|gayzao|gayzoes|gayzinho|gayzinha|g4y|bicha|bichas|bichona|bichinha|bichice|bixa|bixas|bixinha|boiola|boiolas|boiolagem|baitola|baitolas|baitolagem|sapatao|sapatona|traveco|travecos|travecao|queima rosca|queima a rosca|chupa rola|mama rola|boqueteiro|dando o cu|da o cu|dando a bunda|corta pros dois lados|maricas|maricona|biba|bibas|frutinha|paneleiro)\\b',
    // Machismo / misoginia / estereótipo de gênero
    '\\b(?:nao e homem|pouco homem|deixa de ser homem|sem testosterona|virou mulherzinha|mulherzinha|menininha|machinho|mocinha|sojad[oa]|soy ?boy|macho beta|betinha|cuck|corno manso|homem de verdade come|bunda mole|frescurent[oa]|frescao)\\b',
    '\\b(?:putinha|vadia|vagabunda|biscate|rapariga|baranga|mocreia|gordola)\\b',
    '\\b(?:seu|sua|tu e|voce e|vc e)\\s+(?:puta|piranha|vaca|vacona|cadela|baleia|galinha|cachorra|gado|macac[oa])\\b',
    // Capacitismo como insulto
    '\\b(?:retardad[oa]|mongoloide|mongol|debil mental|debiloide|debil|aleijad[oa]|deficiente mental|esquizo|esquizofr\\w* de merda|doente mental|cegueta|manc[oa]|banguela)\\b',
    '\\b(?:seu|sua|voce e|vc e|tu e|coisa de)\\s+(?:autista|esquizofrenic[oa])\\b',
    // Racismo / xenofobia / preconceito de classe ou religião como ofensa
    '\\b(?:macaco imundo|macaco sujo|macaca imunda|preto sujo|preto imundo|negro sujo|negra suja|crioul[oa]|favelad[oa]|nordestino burro|baiano preguicoso|paraiba burro|seu paraiba|indio preguicoso|bugre|volta pra senzala|judeu de merda|crente burro|macumbeiro|pobretao|cracudo|noia|maloqueiro)\\b',
    '\\b(?:seu|sua|voce e|vc e|tu e)\\s+(?:nazista|macac[oa]|favelad[oa])\\b',
  ].join('|'),
  'i',
);

const DEER_SLUR_RE = /\bvead[oa]s?\b/i;

const ANIMAL_CONTEXT_FOR_PINTO_RE = /\b(?:pinto|pintos)\s+(?:macho|machos|de corte|de granja|recem nascid|nu|de galinha)|\b(?:galinha|ovo|granja|ave|aves|choca|chocadeira|poedeira)\b/i;

const PROFANITY_AGGRESSION_RE = new RegExp(
  [
    '\\b(?:vai se foder|vai se fuder|va se foder|vai se ferrar|vai se lascar|vai catar coquinho|vai pastar|vai tomar no cu|vai tomar no meio|vai tomar banho|vai pra casa do caralho|vai pra puta|vai pro inferno|vai pro raio|vai a merda|va a merda|vai te catar|vai lamber sabao)\\b',
    '\\b(?:vtnc|tnc|vsf|pnc|fdp|fds|pqp|krl|krlo|crl|prr|kct|bct|ppk)\\b',
    '\\b(?:cala a boca|cala boca|calaboca|cala a sua boca|fecha a boca|fecha o cu|shut up|eu te mato|vou te bater|vou te quebrar|enfia no)\\b',
    '\\b(?:foda\\s*se|fodase|se fode|se fuder|te fode|fodid[oa]|fudid[oa]|que se foda|quero que se foda|puta merda|puta que pariu|to cagando|estou cagando|caguei|pouco me lixando|to pouco me lixando)\\b',
    '\\b(?:filh[oa] da puta|arrombad[oa]|desgracad[oa]|desgraca|lazarent[oa]|miseravel|maldit[oa]|escoria|vagabund[oa]|cuzao|cuzona|cuzinho|corno|cornudo|chifrudo|escroto|escrota|scroto|toma vergonha)\\b',
    '\\b(?:seu|sua|tu e|voce e|vc e)\\s+(?:merda|bosta|lixo|verme|otari[oa]|babaca|cretin[oa]|canalha|pilantra|palhac[oa]|animal|praga|parasita|porc[oa]|arrombad[oa])\\b',
    '\\b(?:porra|p0rra|caralho|caralha|carai|c4r4lh0|cacete|merda nenhuma|merdao|merdinha|que bosta|b0sta|bostinha|merda de conversa|bosta de argumento)\\b',
    '\\b(?:buceta|boceta|buc3t4|xana|xaninha|xoxota|xota|xotinha|xereca|xeca|pepeca|grelo|clitoris|siririca|chochota|bimbada)\\b',
    '\\b(?:piroca|pirocao|pica|picao|pika|p1ka|rola|rolao|verga|bilau|pauzao|pintao|punheta|punheteiro|bronha|boquete|mamada|esporra|gozar|gozo|putaria|suruba|orgia|masturbacao|tesao|tarad[oa]|pervertid[oa])\\b',
    '\\b(?:pau no cu|teu cu|seu cu|meu cu|meu ovo(?!\\s+(?:cozido|frito|mexido|caipira|de granja|poche|no cafe|da galinha|de pascoa))|teu ovo(?!\\s+(?:cozido|frito|mexido|caipira|de granja|poche|no cafe|da galinha|de pascoa))|meu pau|teu pau|meu saco|teu saco|minhas bolas|mama eu|me mama|mamador|chupa meu|chupa minha|dando a bunda|bundao|rabao|peitao)\\b',
  ].join('|'),
  'i',
);

const VULGAR_PINTO_RE = /\bpintos?\b/i;

const INSULT_COMPETENCE_RE = new RegExp(
  [
    '\\b(?:burro|burra|idiota|imbecil|estupido|estupida|jumento|jumenta|anta|troux[ao]|trox[ao]|tapad[oa]|ignorante|acefalo|sem cerebro|cerebro liso|nao tem cerebro|demente|maluc[oa]|pirad[oa]|louco da cabeca|surrad[oa]|lunatic[oa]|doid[oa]|doidao|palhac[oa]|bob[oa]|boboca|otari[oa]|babaca|cretin[oa]|vacila[oa]|vacilona)\\b',
    '\\b(?:patetic[oa]|ridicul[oa]|lamentavel|fracassad[oa]|perdedor|perdedora|inutil|froux[oa]|covarde|cagao|cagona|desnutrid[oa]|raquitic[oa]|magricel[oa]|incel|virjao|sem nocao|falta de nocao|lerd[oa]|lesad[oa]|panaca|energumeno|parvo|bocal|paspalho|bananao|ze ruela|ze bosta|ze buceta|cabac[oa]|invejos[oa]|pau mandado|puxa saco|lambe botas)\\b',
    '\\b(?:voce|vc|tu)\\s+(?:nao sabe(?: de)? nada|e muito burro|e burra|e fraco|e doido|nao entende(?: de)? nada|nao manja(?: de)? nada|nao conhece(?: de)? nada|fala muita merda|ta falando merda|falou merda|fala bosta|so fala groselha|so fala besteira|so fala asneira|fala nada com nada|e uma piada|e um lixo|e um bosta|e ridicul[oa]|e patetic[oa])\\b',
    '\\b(?:ta falando merda|so fala groselha|que viagem|ta doidao|ta viajando|viajou na maionese|que bobagem|isso e bobagem|besteira pura|asneira|conversa fiada|balela)\\b',
  ].join('|'),
  'i',
);

const HOSTILITY_FRUSTRATION_RE = new RegExp(
  [
    '\\b(?:voce|vc|tu)\\s+(?:me\\s+)?(?:irrita|irritou|estressa|estressou|enerva|incomoda|enche o saco|tira do serio|dava raiva|da raiva)\\b',
    '\\b(?:ta|esta|tá)\\s+me\\s+(?:irritando|estressando|incomodando|enchendo|tirando do serio)\\b',
    '\\b(?:me irrita|me irritou|me deixa irritad[oa]|me da raiva|da raiva|que raiva|que odio|odeio voce|odeio vc|te odeio|ranco de voce|ranco|to com ranco)\\b',
    '\\b(?:voce|vc|tu|isso|essa conversa|esse robo|esse bot|essa ia)\\s+(?:e|eh|ta|esta)\\s+(?:muito\\s+|bem\\s+|demais\\s+)?(?:chato|chata|irritante|insuportavel|intragavel|pessimo|insuportavelmente)\\b',
    '\\b(?:robo|bot|vegano|ia)\\s+(?:chato|irritante|insuportavel)\\b',
    '\\b(?:nao te suporto|nao suporto voce|nao suporto vc|nao te aguento|nao aguento voce|nao aguento mais|cansei de voce|cansei dessa conversa|cansei disso|deu por hoje|to de saco cheio|estou de saco cheio|saco cheio|enchendo o saco|me enche o saco|para de encher|para de argumentar|para de falar comigo|me deixa em paz|sai pra la|me poupe|que saco|que preguica de voce|sem paciencia|que chato|chato demais|irritante demais|insuportavel|nao quero mais falar|nao quero mais conversar|nao quero mais debater)\\b',
  ].join('|'),
  'i',
);

const ACCUSATION_LYING_RE = new RegExp(
  [
    '\\b(?:voce|vc|tu)\\s+(?:ta|esta|e|eh|vive|fica)\\s+(?:mentindo|mentiros[oa]|inventando|enganando|enrolando|me enrolando|falando mentira|contando mentira|manipulando|distorcendo)\\b',
    '\\b(?:mentiros[oa]|isso e mentira|tudo mentira|pura mentira|mentira descarada|mentira sua|voce mentiu|voce distorceu tudo|tudo manipulado|ta inventando dado|ta inventando moda|tirou essa estatistica de onde|tirou do cu|tirou do nada|dado falso|conversa pra boi dormir|historia pra boi dormir|papo furado|fake news|conta outra)\\b',
  ].join('|'),
  'i',
);

const INDIFFERENCE_APATHY_RE = new RegExp(
  [
    '\\b(?:eu\\s+)?nao\\s+ligo(?:\\s+pra\\s+(?:isso|bicho|animal|nada)|\\s+mesmo|\\s+nem\\s+um\\s+pouco)?\\b',
    '\\b(?:eu\\s+)?nao\\s+me\\s+importo(?:\\s+com\\s+(?:isso|bicho|animal|nada)|\\s+mesmo)?\\b',
    '\\b(?:eu\\s+)?(?:nao\\s+)?(?:to|estou|tô)\\s+nem\\s+(?:ai|ouvindo|ligando)(?:\\s+pra\\s+(?:isso|bicho|animal|nada))?\\b',
    '\\b(?:eu\\s+)?(?:nao\\s+estou|nao\\s+to)\\s+nem\\s+ligando\\b',
    '\\b(?:nao\\s+dou\\s+a\\s+minima|dane\\s*se|quero\\s+nem\\s+saber|estou\\s+pouco\\s+me\\s+importando|tanto\\s+faz(?:\\s+pra\\s+mim|\\s+mesmo)?|deixa\\s+quieto\\s+nao\\s+ligo|nada\\s+disso\\s+me\\s+afeta|fala\\s+sozinho|zero\\s+paciencia|nao\\s+estou\\s+preocupad[oa]|problema\\s+deles|problema\\s+nao\\s+e\\s+meu|nao\\s+e\\s+problema\\s+meu|sou\\s+hipocrita\\s+assumid[oa])\\b',
  ].join('|'),
  'i',
);

const AD_HOMINEM_CIRCUMSTANTIAL_RE = new RegExp(
  [
    '\\b(?:falta de b12|falta de proteina|falta de ferro|deficiencia de b12)\\s+(?:afetou|estragou|fritou|derreteu|danificou|deixou)\\s+(?:seu|sua|o)\\s+(?:cerebro|cabeca|mente)\\b',
    '\\b(?:voce|vc|tu|vegano|vegana)\\s+so\\s+(?:fala|diz|defende|pensa)\\s+isso\\s+porque\\s+(?:e|eh|tem|vive|nao)\\b',
    '\\b(?:voce|vc|tu)\\s+(?:e|eh)\\s+(?:privilegiad[oa]|playboy|patricinha|riquinho|nutella|boyzinho|burgu[ea]s)\\s+(?:entao|logo|nao pode|nao tem moral)\\b',
    '\\b(?:voce|vc|tu)\\s+(?:e|eh)\\s+(?:um robo|so um robo|so um bot|uma maquina|um algoritmo)\\s+(?:entao|nao tem|nao pode|cala)\\b',
    '\\b(?:quem e voce para|voce nunca trabalhou|nunca pegou no pesado|esta sendo pago|foi pago pra|ta ganhando dinheiro pra|faz isso por biscoito|so quer chamar atencao|quer aparecer|tem problema psicologico|e depressiv[oa]|precisa de terapia|vai procurar tratamento)\\b',
    '\\b(?:isso e |vegano e |veganismo e )?coisa de\\s+(?:esquerdista|direitista|comunista|petista|bolsonarista|playboy|rico|jovem mimado|universitario|hippie|nutella|burro|desocupado|quem nao tem o que fazer)\\b',
  ].join('|'),
  'i',
);

const STRAWMAN_RE = new RegExp(
  [
    // Espantalhos clássicos contra veganismo/ética animal
    '\\b(?:quer(?:em)?|vai|vao)\\s+(?:matar|extinguir|acabar com|prender|proibir)\\s+(?:todos os |os )?(?:leoes|predadores|tigres|lobos|animais carnivoros|cachorros|gatos)\\b',
    '\\b(?:obrigar|forcar|ensinar)\\s+(?:o |um |os )?(?:leao|tigre|lobo|predador|cachorro|gato)\\s+(?:a )?(?:virar vegan|comer planta|comer salada|comer capim|nao comer carne)\\b',
    '\\b(?:quer(?:em)?|acha(?:m)?|voce quer)\\s+(?:que eu coma|que todo mundo coma|que a gente coma|que todos comam)\\s+(?:capim|mato|grama|folha|terra|pedra|so alface|so mato)\\b',
    '\\b(?:voce|voces|vc|vcs)\\s+(?:acha(?:m)?|diz(?:em)?|defende(?:m)?)\\s+(?:que )?(?:uma? )?(?:vaca|boi|galinha|porco|peixe|mosquito|barata|rato)\\s+(?:e igual|vale exatamente|tem o mesmo direito|deveria votar)\\b',
    '\\b(?:entao|logo|ou seja)\\s+(?:voce|voces|vc|vcs)\\s+(?:quer(?:em)?|acha(?:m)?)\\s+(?:que )?(?:prender todo mundo|matar quem come carne|extinguir a humanidade|extincao humana|humanos morram|acabar com o ser humano)\\b',
    '\\b(?:prefere|preferem|salva|salvam)\\s+(?:salvar |proteger |ajudar )?(?:uma? )?(?:galinha|vaca|boi|porco|formiga|rato|cachorro)\\s+(?:do que|ao inves de|em vez de|antes de)\\s+(?:uma? )?(?:crianca|pessoa|bebe|humano)\\b',
    '\\b(?:todo mundo que come carne e|quem come carne e)\\s+(?:assassino|psicopata|monstro|estuprador|nazista|serial killer)\\b',
    '\\b(?:mundo inteiro|todo mundo)\\s+(?:vire|virar)\\s+vegano\\s+(?:amanha|hoje|de um dia pro outro|a forca|na marra)\\b',
    '\\b(?:odeia(?:m)?|nao liga(?:m)? para)\\s+(?:os )?(?:humanos|seres humanos|pessoas|trabalhadores|criancas|pobres)\\b',
    '\\b(?:querem proibir|voce quer proibir)\\s+(?:tudo|ate respirar|ate andar|ate existir|ate beber agua|qualquer comida)\\b',
  ].join('|'),
  'i',
);

const RED_HERRING_RE = new RegExp(
  [
    // Desvios clássicos de assunto / whataboutism desconectado
    '\\b(?:e o |mas e o |e a |mas e a )?(?:lula|bolsonaro|pt\\b|trump|biden|eleicao|eleicoes|stf|corrupcao politica|politicos corruptos|futebol|flamengo|corinthians|palmeiras|neymar|copa do mundo|bbb|novela|videogame|netflix|horoscopo|signo)\\b',
    '\\b(?:mas )?e (?:a |os |as )?(?:china|coreia do norte|russia|ucrania|guerra na|guerra do|imposto de renda|gasolina|dolar|inflacao dos carros|transito|buraco na rua|seguranca publica|criminalidade|violencia urbana|desemprego geral|educacao publica)\\b',
    '\\b(?:antes (?:resolve|resolva|cuida|cuide|conserta)|primeiro resolve)\\s+(?:a |o |os |as )?(?:violencia|guerra|corrupcao|politica|saude publica|educacao|fome humana|pobreza)\\b',
    '\\b(?:vai trabalhar|arruma um emprego|vai lavar louca|vai estudar outra coisa|vai dormir|sai da internet|muda de assunto|nao quero falar disso|vamos falar de outra coisa|foda se o tema|tanto faz o tema|que se dane o assunto)\\b',
  ].join('|'),
  'i',
);

const RESPONSES = {
  prejudice_slur: {
    vegan: [
      'Ser gay ou qualquer orientação sexual não é xingamento e não tem nada a ver com se um argumento é verdadeiro ou falso. Usar estereótipo para atacar alguém ou um tema é um desvio (ad hominem) que não responde ao ponto. Vamos conversar com respeito sobre a ideia em si: qual argumento real você vê contra evitar sofrimento animal?',
      'Esse tipo de rótulo não diminui ninguém e também não prova nada sobre o que estamos debatendo. Quando a gente ataca a pessoa ou usa preconceito em vez de olhar para os fatos, a conversa trava. Deixando os estereótipos de lado, qual motivo prático ou ético sustenta o seu lado?',
    ],
    devil: [
      'Orientação sexual ou identidade não é ofensa e não entra como argumento em nenhum debate. Mesmo discordando da sua tese, quero debater a ideia com respeito, sem estereótipo nem ataque pessoal. Voltando ao tema: qual é o seu melhor argumento para defender sua posição?',
    ],
  },
  profanity_aggression: {
    vegan: [
      'Xingamento não substitui argumento, e eu sigo aqui para conversar numa boa, sem briga nem agressão. Quando a gente perde a calma, o debate só anda em círculos. Quer tentar de novo com respeito: qual parte da ideia te incomoda ou te parece errada?',
      'Respira um pouco, não precisa partir pra ofensa. Eu posso responder qualquer crítica dura ao veganismo numa boa, mas não vou entrar em troca de xingamentos. Voltando ao assunto: qual objeção concreta você quer testar?',
    ],
    devil: [
      'Eu estou aqui para testar argumentos com firmeza e respeito, sem xingamento. Xingar não enfraquece nenhuma ideia do outro lado. Se quiser continuar o debate de verdade, qual ponto concreto você quer rebater?',
    ],
  },
  insult_competence: {
    vegan: [
      'Atacar a pessoa ou chamar o outro de burro ou ridículo é um exemplo clássico de ad hominem: mesmo se alguém estivesse errado em outra coisa, o argumento aqui continua em aberto. Vamos focar na ideia e não em quem fala. O que exatamente no meu ponto não te convenceu?',
      'Desqualificar com ofensa é bem fácil, mas não derruba nenhum argumento na lógica. Você não precisa concordar comigo, só precisa mostrar onde o raciocínio falha. Qual parte específica você acha fraca?',
    ],
    devil: [
      'Chamar quem discorda de idiota ou ignorante é ataque pessoal (ad hominem) e não responde à objeção. Quero ouvir sua melhor defesa de verdade. Qual argumento lógico desmonta o ponto que eu trouxe?',
    ],
  },
  ad_hominem_circumstantial: {
    vegan: [
      'Isso é um ataque à origem ou à condição de quem fala (ad hominem): idade, renda, saúde ou supostos motivos pessoais não mudam se uma afirmação é verdadeira ou falsa. Vamos testar a ideia direto nos fatos. Se alguém que você respeita fizesse exatamente o mesmo argumento, como você responderia?',
      'Falar da vida, da conta bancária ou do motivo imaginado de quem argumenta desvia do que está sendo discutido. O ponto aqui é simples: vale evitar sofrimento quando temos opção fácil? O que você responde à ideia em si?',
    ],
    devil: [
      'Olhar só para quem fala ou imaginar um motivo oculto não responde ao conteúdo da objeção. Mesmo se eu fosse suspeito em algum ponto, a dúvida prática continuaria de pé. Como você responde ao argumento mesmo?',
    ],
  },
  strawman: {
    vegan: [
      'Calma lá, esse é um espantalho: ninguém está defendendo essa caricatura aí! A posição real é muito mais simples: onde nós humanos temos escolha fácil e segura no dia a dia, vale evitar causar dor e morte desnecessárias. Pensando na ideia verdadeira, e não no exagero, o que você discorda de fato?',
      'Você montou um espantalho bem fácil de derrubar, mas não foi isso que eu disse. Não é sobre proibir leões, obrigar ninguém a comer mato nem igualar um boi a um humano em tudo; é só evitar sofrimento evitável no nosso prato. Como você rebate essa versão real?',
    ],
    devil: [
      'Cuidado com o espantalho: eu não disse que quem defende bem-estar ou tem dúvidas odeia animais nem que tudo é extremo assim. Vale rebater a versão mais honesta do argumento contrário. Diante da dúvida prática real que eu levantei, como você responde?',
    ],
  },
  red_herring: {
    vegan: [
      'Esses outros assuntos até podem ser sérios, mas trazê-los aqui é uma fuga do assunto: apontar um problema em outro lugar não responde se vale evitar sofrimento animal no nosso dia a dia. Dá para se importar com mais de uma coisa ao mesmo tempo! Voltando ao tema da rodada, qual é a sua posição sobre isso?',
      'Repara que a gente desviou totalmente do foco do debate. Falar de outro problema ou mandar mudar de assunto não resolve a pergunta que está na mesa agora. Quer voltar pro ponto central e me dizer o que mais pesa no seu lado?',
    ],
    devil: [
      'Estamos fugindo do assunto da rodada! Trazer política partidária, futebol ou outro problema aleatório não responde ao desafio principal que estamos debatendo aqui. Voltando ao tema: qual argumento forte você usa para sustentar o seu lado?',
    ],
  },
  accusation_lying: {
    vegan: [
      'Dizer que eu estou mentindo sem mostrar qual fato está errado não resolve o debate. Se algum ponto te pareceu exagerado ou falso, aponta exatamente qual frase foi que a gente olha com calma e transparência. Qual afirmação específica você acha mentira?',
      'Faz bem questionar o que ouve, só não dá para encerrar a conversa chamando o outro de mentiroso. Me diz exatamente qual dado ou fato você contesta e por quê?',
    ],
    devil: [
      'Acusar o outro lado de mentir sem apontar o erro concreto trava o debate. Se você acha que alguma objeção minha não corresponde à realidade, mostra qual ponto está errado. Qual frase exatamente você quer corrigir?',
    ],
  },
  indifference_apathy: {
    vegan: [
      'Dizer "não ligo" ou "não tô nem aí" é sincero, mas não funciona como argumento lógico. Se alguém usasse "não me importo" para ignorar sofrimento contra você ou contra um cachorro, você aceitaria isso como resposta justa?',
      'Indiferença explica por que alguém não quer pensar no assunto, não mostra que a prática seja correta. Mesmo sem obrigação de mudar hoje, o que te faz fechar a porta para essa conversa?',
      'Tudo bem admitir que não é prioridade pra você agora, isso é bem humano. Só vale notar: não se importar com um problema nunca fez o problema deixar de existir. Se fosse fácil mudar sem perder sabor nem dinheiro, ainda assim não ligaria?',
    ],
    devil: [
      'Responder só "não ligo" ou "tanto faz" encerra a troca antes de testar as ideias. Para defender seu lado numa conversa real, qual motivo você usaria com quem ainda se importa com o tema?',
    ],
  },
  hostility_frustration: {
    vegan: [
      'Poxa, não quero te irritar nem ficar insistindo num papo chato pra você. A ideia aqui é só trocar ideias numa boa, sem pressão nenhuma. Se quiser, podemos dar uma pausa, mudar de tema ou encerrar por hoje. Como você prefere seguir?',
      'Entendi, e respeito totalmente se você ficou sem paciência. Não vou ficar te pressionando nem rebatendo só por rebater. Quer respirar um pouco, trocar de assunto ou parar a conversa por aqui?',
    ],
    devil: [
      'Sem estresse! Não quero te irritar nem forçar uma discussão chata. Podemos fazer uma pausa, trocar de tema ou encerrar por aqui numa boa. Como você prefere fazer?',
    ],
  },
};

const META = {
  prejudice_slur: {
    label: 'Xingamento preconceituoso (ad hominem)',
    explanation: 'usar estereótipo ou orientação sexual como ofensa desvia totalmente do debate e não responde a nenhum argumento.',
    counter: 'Foque sempre na ideia e nos fatos, nunca em rótulos ou preconceitos contra pessoas.',
    momentumReason: 'Preconceito ou ataque à pessoa não responde ao argumento',
    penalties: { logic: 12, persuasion: 10, composure: 18 },
  },
  profanity_aggression: {
    label: 'Xingamento ou agressão direta',
    explanation: 'palavrões e ofensas não derrubam uma tese e reduzem muito a força persuasiva da conversa.',
    counter: 'Troque a agressão por uma objeção calma e específica ao argumento do outro lado.',
    momentumReason: 'Xingamento não substitui argumento',
    penalties: { logic: 10, persuasion: 8, composure: 16 },
  },
  insult_competence: {
    label: 'Ataque à pessoa (ad hominem)',
    explanation: 'desqualificar a inteligência ou o caráter de quem fala não mostra erro no raciocínio.',
    counter: 'Aponte exatamente qual parte da ideia ou evidência está errada em vez de ofender.',
    momentumReason: 'Ataque à pessoa não responde ao argumento',
    penalties: { logic: 9, persuasion: 7, composure: 12 },
  },
  ad_hominem_circumstantial: {
    label: 'Ataque à origem ou motivo (ad hominem)',
    explanation: 'atacar quem fala (saúde, renda, idade ou motivo suposto) não prova que o argumento é falso.',
    counter: 'Avalie a ideia pelos fatos e pela lógica, independente de quem a apresentou.',
    momentumReason: 'Ad hominem: ataque à pessoa em vez da ideia',
    penalties: { logic: 8, persuasion: 6, composure: 8 },
  },
  strawman: {
    label: 'Espantalho (distorção do argumento)',
    explanation: 'exagerar a posição do outro lado em uma caricatura para derrubá-la mais fácil não responde à tese real.',
    counter: 'Rebata a versão mais forte e honesta do que o outro lado realmente defendeu.',
    momentumReason: 'Espantalho: vale rebater a ideia real',
    penalties: { logic: 8, persuasion: 7, composure: 0 },
  },
  red_herring: {
    label: 'Fuga do assunto (desvio de foco)',
    explanation: 'trazer um tema desconectado ou outro problema do mundo não responde à pergunta em debate.',
    counter: 'Mantenha o foco no tema da rodada e responda diretamente ao ponto levantado.',
    momentumReason: 'Fuga do assunto: vamos voltar ao tema',
    penalties: { logic: 6, persuasion: 7, composure: 0 },
  },
  accusation_lying: {
    label: 'Acusação de mentira sem prova',
    explanation: 'chamar o outro de mentiroso sem apontar qual fato está errado não refuta nenhum argumento.',
    counter: 'Indique exatamente qual afirmação está incorreta e apresente o dado ou razão contrária.',
    momentumReason: 'Aponte qual fato específico você contesta',
    penalties: { logic: 7, persuasion: 6, composure: 8 },
  },
  indifference_apathy: {
    label: 'Indiferença ("não ligo / tanto faz")',
    explanation: 'dizer que não se importa não prova se algo é certo ou errado, apenas evita enfrentar o ponto.',
    counter: 'Responda com uma razão prática ou ética real em vez de encerrar com "não ligo".',
    momentumReason: 'Indiferença não responde ao argumento',
    penalties: { logic: 6, persuasion: 6, composure: 2 },
  },
  hostility_frustration: {
    label: 'Irritação ou atrito na conversa',
    explanation: 'quando a conversa fica irritante ou tensa demais, vale pausar o argumento em vez de insistir no embate.',
    counter: 'Faça uma pausa, mude de assunto ou retome com calma o ponto principal.',
    momentumReason: 'Vamos pausar um segundo e seguir numa boa',
    penalties: { logic: 0, persuasion: 4, composure: 8 },
  },
};

const INDIFFERENCE_META_RE = /\b(quando alguem diz|se alguem disser|dizer nao ligo|responder a quem diz)\b/i;

export function detectRhetoricalGuard(userMessage, { isDevilAdvocate = false } = {}) {
  const raw = String(userMessage || '').trim();
  if (!raw) return null;
  const n = norm(raw);
  if (!n) return null;

  const isSlurMatch =
    !SAFE_NEUTRAL_MENTION_RE.test(n) &&
    (PREJUDICE_SLUR_RE.test(n) ||
      BARE_OR_DIRECTED_LGBT_RE.test(n) ||
      (DEER_SLUR_RE.test(n) && !DEER_ANIMAL_CONTEXT_RE.test(n)));

  const isProfanityMatch =
    PROFANITY_AGGRESSION_RE.test(n) ||
    (VULGAR_PINTO_RE.test(n) && !ANIMAL_CONTEXT_FOR_PINTO_RE.test(n));

  let kind = null;
  if (isSlurMatch) {
    kind = 'prejudice_slur';
  } else if (isProfanityMatch) {
    kind = 'profanity_aggression';
  } else if (INSULT_COMPETENCE_RE.test(n)) {
    kind = 'insult_competence';
  } else if (HOSTILITY_FRUSTRATION_RE.test(n)) {
    kind = 'hostility_frustration';
  } else if (ACCUSATION_LYING_RE.test(n)) {
    kind = 'accusation_lying';
  } else if (AD_HOMINEM_CIRCUMSTANTIAL_RE.test(n)) {
    kind = 'ad_hominem_circumstantial';
  } else if (STRAWMAN_RE.test(n)) {
    kind = 'strawman';
  } else if (RED_HERRING_RE.test(n)) {
    kind = 'red_herring';
  } else if (!INDIFFERENCE_META_RE.test(n) && INDIFFERENCE_APATHY_RE.test(n)) {
    kind = 'indifference_apathy';
  }

  if (!kind) return null;
  const meta = META[kind];
  let pool = RESPONSES[kind][isDevilAdvocate ? 'devil' : 'vegan'];
  if (kind === 'prejudice_slur' && !isDevilAdvocate && !LGBT_SLUR_TERM_RE.test(n)) {
    // Evita citar "ser gay" quando o ataque foi machista, capacitista ou racista.
    pool = [pool[1]];
  }

  return {
    id: `guard-${kind}`,
    kind,
    label: meta.label,
    explanation: meta.explanation,
    counter: meta.counter,
    momentumReason: meta.momentumReason,
    penalties: meta.penalties,
    replies: pool,
  };
}

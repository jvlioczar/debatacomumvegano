/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Camada extra do superbanco de ideias:
// - 5 novas intenções conversacionais (placar, repetir pergunta, pedir exemplo,
//   mudar de assunto e meio-termo/redução gradual).
// - 36 novos nós profundos das famílias A–N para cobrir praticamente qualquer
//   dúvida, objeção ou nuance real em português brasileiro.
// - Perguntas de fechamento específicas por família (A–N), pontes para falas com
//   dois argumentos juntos e aberturas naturais para todos os temas prontos.

export const EXTRA_CONVERSATION_INTENTS = [
  {
    id: 'INT_WHO_WON',
    intent: true,
    match: /\b(quem venceu|quem ganhou|quem ta ganhando|quem esta ganhando|como eu estou indo|como eu to indo|to indo bem|estou indo bem|qual o placar|placar)\b/i,
    vegan: [
      'A ideia aqui não é brigar por troféu, é trocar argumentos sinceros! O placar oficial sai no final da rodada, quando o tempo acabar. Enquanto isso, bora continuar: qual é o seu ponto mais forte agora?',
    ],
    critic: [
      'O resultado final sai quando o relógio zerar! Mas você está indo bem trazendo seus pontos com calma. Como você responderia ao último ponto que eu levantei?',
    ],
    next: ['E1', 'A1', 'E10'],
  },
  {
    id: 'INT_REPEAT_QUESTION',
    intent: true,
    match: /\b(repete|pode repetir|repetir|qual era a pergunta|qual a pergunta|nao ouvi|nao escutei|o que voce perguntou|o que vc perguntou)\b/i,
    vegan: [
      'Claro! A minha pergunta simples é: se hoje já dá pra viver bem e comer gostoso sem precisar causar dor a animais, o que ainda pesa mais pra continuar?',
    ],
    critic: [
      'Claro! O ponto que eu trouxe é: mesmo sabendo dos problemas da indústria, como a gente faz uma mudança tão grande funcionar no dia a dia real de todo mundo?',
    ],
    next: ['E1', 'J1', 'A1'],
  },
  {
    id: 'INT_EXAMPLE_REQUEST',
    intent: true,
    match: /\b(me da um exemplo|da um exemplo|tipo o que|exemplo pratico|por exemplo|como assim na pratica|mostra um exemplo)\b/i,
    vegan: [
      'Um exemplo bem simples do dia a dia: imagine um almoço de quarta-feira com arroz, feijão bem temperado, farofa, salada e bife de proteína de soja ou grão-de-bico. Custa barato, mata a fome, entrega proteína e não precisa abater nenhum animal. Dá pra imaginar isso na sua rotina?',
      'Pensa num exemplo bem perto da gente: a maioria das pessoas protege um cachorro de maus-tratos mesmo sem ele fazer conta nem falar. Com um porco ou uma vaca, a dor e o medo são muito parecidos; só muda o hábito de ver um no sofá e outro no prato.',
    ],
    critic: [
      'Um exemplo bem real: uma família que trabalha fora o dia inteiro, ganha pouco e resolve a janta com ovo ou frango rápido. É nesse cenário concreto que eu fico na dúvida se cobrar corte total é justo.',
    ],
    next: ['J1', 'A8', 'B1'],
  },
  {
    id: 'INT_SWITCH_TOPIC',
    intent: true,
    match: /\b(mudando de assunto|vamos falar de|outro ponto|trocar de assunto|e outra coisa|falando nisso|agora sobre)\b/i,
    vegan: [
      'Bora mudar o foco sim! Qual outro lado desse tema você quer colocar na mesa agora: saúde, preço, meio ambiente, tradição ou o que acontece com os animais?',
    ],
    critic: [
      'Tranquilo, vamos olhar por outro ângulo! Qual outro argumento você quer testar comigo agora?',
    ],
    next: ['G1', 'H1', 'J1', 'D1'],
  },
  {
    id: 'INT_COMPROMISE',
    intent: true,
    match: /\b(segunda sem carne|meio termo|diminuir aos poucos|flexitariano|flexitariana|so no fim de semana|so fim de semana|posso tentar reduzir|reduzir devagar|menos carne por semana|um dia sem carne)\b/i,
    vegan: [
      'Começar com um dia sem carne ou diminuir aos poucos já ajuda de verdade e mostra boa vontade! A única coisa legal de lembrar é que, conforme isso fica fácil, dá pra dar mais um passo no seu ritmo sem pressão. Qual refeição você sente que seria mais tranquila de trocar primeiro?',
      'Esse meio-termo é muito melhor do que não fazer nada. Muita gente começou exatamente assim, reduzindo no dia a dia, e com o tempo percebeu que nem sentia tanta falta quanto imaginava.',
    ],
    critic: [
      'Eu acho esse caminho gradual muito mais realista do que cobrar tudo ou nada. Quando as pessoas podem reduzir no próprio ritmo, muito mais gente participa sem resistência.',
    ],
    next: ['E10', 'J1', 'G1'],
  },
  {
    id: 'INT_LETS_GO',
    intent: true,
    match: /^(?:vamos|vamo|vm|vambora|simbora|partiu|bora|bora la|bora nessa|bora continuar|manda|manda ver|manda bala|pode mandar|pode falar|pode ir|pode vir|pode continuar|vai|vai la|segue|continua|prossiga|continua ai|fala ai|desembucha|quero ver|mostra|to pronto|estou pronto|to pronta|estou pronta|pronto|pronta|comeca|comeca ai|solta|joga|cai dentro|comecamos|vamos nessa|vamos la|vamo nessa|vamo la)(?:\s+(?:la|nessa|entao|logo|de vez|ai|ver|continuar|falar|conversar|debater|nessa entao|nessa ai|cara|mano|amigo|amiga|robo|bot|ia|vegano))*[!.?\s]*$/i,
    vegan: [
      'Bora nessa! Pra gente começar bem, o que mais pesa na sua visão hoje: o que acontece com os animais, o preço, a saúde, a tradição ou o meio ambiente?',
      'Vamos lá, sem pressa e numa boa! Me diz qual é o seu ponto principal ou dúvida mais sincera sobre comer carne e derivados?',
      'Fechado, estou pronto! Manda seu melhor argumento, sua maior dúvida ou até uma piada sobre o assunto que eu respondo com calma.',
    ],
    critic: [
      'Bora lá! Eu fico no papel de quem questiona seu lado com dúvidas reais do dia a dia. Qual é o seu argumento mais forte pra começar?',
      'Vamos nessa! Pode mandar a sua ideia principal que eu trago as objeções mais comuns de quem pensa diferente.',
    ],
    next: ['E1', 'D1', 'G1', 'J1'],
  },
  {
    id: 'INT_SHORT_ACK',
    intent: true,
    match: /^(?:ok+|okay|okei|oki|k|kk|blz|beleza|suave|tranquilo|tranquila|de boa|deboas|tranqs|fechou|firmeza|tamo junto|tmj|pdp|pode cre|pdcre|ta bom|tabom|ta|certo|certinho|entendi|entendido|tendi|saquei|capiche|ah sim|ahh+|oh+|show|show de bola|top|massa|legal|dahora|daora|maneiro|boa|perfeito|maravilha|combinado|sussa|joia|bacana|fino|otimo|otima|isso|isso ai|e isso|pois e|pois nao|ne|hm|humm|uhum|aham|sim sim|ta certo|ta tranquilo|ta suave|ta de boa|suave entao|de boa entao)(?:\s+(?:entao|mano|cara|amigo|amiga|ai|mesmo|ne|blz|valeu|vlw))*[!.?\s]*$/i,
    vegan: [
      'Beleza! Se quiser puxar outro ângulo, vale ir pro que mais te pega na vida real: sabor, preço, saúde, família ou o lado dos animais. Qual desses você quer testar agora?',
      'Tranquilo! Estou aqui no seu ritmo. Tem algum ponto específico que você quer questionar ou alguma dúvida prática que ficou em aberto?',
      'Show! Como a gente tá seguindo numa boa, me conta: qual seria o maior obstáculo ou discordância que você ainda vê nessa conversa?',
    ],
    critic: [
      'Beleza! Se quiser continuar treinando, manda outro argumento do seu lado que eu tento achar o ponto mais difícil de defender.',
      'Tranquilo! Qual outra objeção do dia a dia você quer testar comigo agora?',
    ],
    next: ['E1', 'J1', 'J6', 'D1'],
  },
  {
    id: 'INT_SHORT_LAUGH',
    intent: true,
    match: /^(?:k{2,}|(?:ha){2,}h?|(?:he){2,}h?|(?:hi){2,}h?|(?:ho){2,}h?|(?:hu){2,}h?|(?:ka){2,}k?|(?:ke){2,}k?|(?:ki){2,}k?|(?:ko){2,}k?|(?:rs){2,}r?|(?:ks){2,}k?|(?:sk){2,}s?|(?:ja){2,}j?|huashua\w*|hsuahsu\w*|hsauhs\w*|uahsuah\w*|uhasuh\w*|ashuash\w*|suahsu\w*|shauhs\w*|sauhsu\w*|shuash\w*|kaospk\w*|kapsok\w*|kaposk\w*|akspoa\w*|aksoka\w*|pkaspo\w*|psokap\w*|oskapo\w*|kpoask\w*|lol+|lmao+|rofl+|morri|morri rindo|to rindo|estou rindo|que engracado|engracado|hilario|piada|zoeira|zoei|brincadeira|brincando|so brincando|tava brincando|era zoeira|to zoando|zoando|zoacao|humor|meme|ri alto|ri demais|rindo muito)(?:\s+(?:boa|essa|verdade|real|mano|cara|vey|vei|nossa|eita|demais|po))*[!.?\s]*$/i,
    vegan: [
      'Haha, bom humor deixa qualquer debate mais leve! Saindo um pouquinho da risada: o que mais te faz concordar ou discordar nessa conversa?',
      'Adoro quando dá pra dar risada sem virar briga! Agora me diz numa boa: qual é o ponto mais sério que você vê sobre esse tema?',
    ],
    critic: [
      'Haha, rir faz bem mesmo! Voltando pro debate de leve: qual é o argumento que você acha mais convincente pro seu lado?',
    ],
    next: ['E1', 'J6', 'D1'],
  },
  {
    id: 'INT_SHORT_YES',
    intent: true,
    match: /^(?:sim+|s|ss+|claro|com certeza|com certesa|concerteza|logico|obvio|positivo|exatamente|exato|absolutamente|sem duvida|demais|bastante|total|totalmente|aceito|topo|quero|quero sim|acho que sim|creio que sim|eh sim|e sim|vdd|verdade|yep|yes|si)(?:\s+(?:mesmo|cara|mano|claro|sim|demais|com certeza|exatamente|po|ue))*[!.?\s]*$/i,
    vegan: [
      'Boa! Já que você disse sim nisso, dá pra ir um passo além: o que ainda te segura na prática quando a gente pensa nas escolhas do dia a dia?',
      'Legal ter essa clareza! E pensando com sinceridade: se fosse fácil e gostoso no dia a dia, você toparia testar uma mudança pequena?',
    ],
    critic: [
      'Boa, entendi sua resposta! E na prática real de quem não concorda contigo, qual dúvida você acha que ainda sobra nesse ponto?',
    ],
    next: ['E10', 'J1', 'J6'],
  },
  {
    id: 'INT_SHORT_NO',
    intent: true,
    match: /^(?:nao+|n|nn+|jamais|nunca|de jeito nenhum|nem a pau|nem morto|nem morta|nem ferrando|negativo|impossivel|nada disso|que nada|capaz|imagina|acho que nao|creio que nao|duvido|nao quero|quero nao|nao mesmo|nem pensar|esquece|deixa pra la|sem chance|nop|nope|no)(?:\s+(?:mesmo|cara|mano|nunca|jamais|obrigado|obrigada|nao|nem|po))*[!.?\s]*$/i,
    vegan: [
      'Tranquilo, respeito seu "não" e não vou te forçar em nada! Só por curiosidade sincera: o que pesa mais pra você dizer não agora, é o hábito, o gosto, o preço ou você não vê problema ético nisso?',
      'Beleza, você tem total direito de discordar! Se quiser me mostrar o seu lado: qual motivo principal te faz responder não?',
    ],
    critic: [
      'Entendi, direto ao ponto! E como você explica esse "não" pra alguém que traz um argumento diferente do seu?',
    ],
    next: ['E1', 'J6', 'D1', 'A1'],
  },
  {
    id: 'INT_BYE',
    intent: true,
    match: /^(?:tchau+|xau+|flw+|falou+|valeu flw|ate mais|ate logo|ate depois|ate amanha|ate a proxima|adeus|abraco|abracos|beijo|beijos|bjs|fui|vazei|vou sair|to saindo|estou saindo|indo embora|preciso ir|to indo|tenho que ir|tenho q ir|encerrar|quero encerrar|pode encerrar|vou parar|parei|fim|acabou|tchau\s+(?:amigo|amiga|robo|bot|ia|vegano|obrigado|obrigada|valeu|flw))[!.?\s]*$/i,
    vegan: [
      'Valeu pela conversa! Foi ótimo trocar ideia com você. Se quiser continuar ou testar outro tema depois, é só voltar. Até a próxima!',
      'Até mais! Obrigado pelo tempo e pela conversa tranquila. Quando quiser debater de novo, estarei por aqui.',
    ],
    critic: [
      'Valeu pela troca! Boa continuação pra você, e quando quiser treinar mais argumentos é só voltar. Até mais!',
    ],
    next: ['E10', 'J1'],
  },
  {
    id: 'INT_THANKS',
    intent: true,
    match: /^(?:obrigado|obrigada|obg|obgd|valeu+|vlw+|valeu mesmo|valeu demais|muito obrigado|muito obrigada|agradeco|brigadao|brigada|gratidao|tmj obrigado|show obrigado|bom debate|gostei da conversa|foi bom conversar|foi otimo|valeu pela conversa|obrigado pela conversa)(?:\s+(?:mesmo|demais|cara|mano|amigo|amiga|ai|ia|bot|robo|tmj|flw|tchau))*[!.?\s]*$/i,
    vegan: [
      'Eu que agradeço! Conversar com respeito e abertura já vale muito. Quer continuar mais um pouquinho ou já fechamos por aqui?',
      'De nada! É sempre bom trocar ideia numa boa. Se ainda tiver alguma curiosidade ou ponto pra testar, pode mandar!',
    ],
    critic: [
      'Valeu demais! Foi ótimo testar os dois lados com você. Quer mandar mais um argumento ou encerrar numa boa?',
    ],
    next: ['E1', 'J1'],
  },
  {
    id: 'INT_WAIT_PAUSE',
    intent: true,
    match: /^(?:espera+|espera ai|pera+|perai|calma+|calma ai|segura|segura ai|um segundo|1 segundo|um minuto|um minutinho|devagar|vai com calma|pausa|pausar|para|para ai|respira|menos pressa|hold on|wait|ja volto|volto ja|so um minuto|so um segundo)[!.?\s]*$/i,
    vegan: [
      'Sem pressa nenhuma, estou aqui! Respira e me chama quando quiser continuar, ou pode mudar de tema se preferir.',
      'Calma total, eu espero no seu tempo. Quando estiver pronto, me manda o que você quer conversar!',
    ],
    critic: [
      'Sem pressa, fica tranquilo! Quando quiser voltar ao ponto ou mandar outro ângulo, é só falar.',
    ],
    next: ['E1', 'J1'],
  },
  {
    id: 'INT_CONFUSED_SHORT',
    intent: true,
    match: /^(?:que|o que|oq|como|como assim|hein|ham|han|ahn|ue+|oxi|oxe|uai|nao entendi|tendi nada|entendi nada|como e|pode explicar|explica melhor|explica|traduz|fala mais simples|mais simples|ta confuso|fiquei confuso|fiquei confusa|buguei|to perdido|to perdida|estou perdido|me perdi|boiei|oi\?+|q\?+|\?+)[!.?\s]*$/i,
    vegan: [
      'Deixa eu simplificar bem: meu ponto é só perguntar se vale evitar dor e morte de animais quando hoje já temos comida fácil, barata e gostosa sem isso. O que você acha dessa ideia direta?',
      'Foi mal se enrolei! Falando em uma frase simples: se a gente consegue comer bem sem machucar bichos que sentem dor, por que continuar? Qual sua visão sincera?',
    ],
    critic: [
      'Deixa eu deixar mais simples: minha dúvida prática é como fazer essa mudança funcionar no dia a dia real sem pesar no bolso nem na rotina. Como você vê isso?',
    ],
    next: ['E1', 'A1', 'J1'],
  },
  {
    id: 'INT_DISBELIEF_SURPRISE',
    intent: true,
    match: /^(?:xi+|x+i+|ih+|ah+|oh+|uh+|eh+|ui+|ai+|ops|opa|epa|puxa|cruzes|serio+|jura|serio mesmo|mentira|e serio|caramba|eita+|vish+|vixi+|vixe+|aff+|afe+|mds|meu deus|jesus|credo|nossa+|nossa senhora|sinistro|pesado|forte|bizarro|bizarra|estranho|estranha|esquisito|esquisita|esquisitao|macabro|cringe|paia|mico|vergonha alheia|fiasco|zuado|zoado|brisa|lombra|que brisa|que viagem|duvidoso|suspeito|sus|red flag|meia boca|meh|blase|uau+|wow+|slk|seloko|ce e loko|ta falando serio|fala serio|imagina so|olha so|ai e osso|ai complica|tenso|complicado|dificil|puxado|caraca|putz|que loucura|loucura|nao creio|inacreditavel|ta doido|nada a ver|nada ver|doidice|maluquice)(?:\s+(?:mesmo|cara|mano|vei|vey|nossa|isso|ai|hein|po|demais|nao))*[!.?\s]*$/i,
    vegan: [
      'Pois é, quando a gente para pra olhar com calma acaba surpreendendo mesmo! Qual parte dessa conversa mais te deixou pensando ou em dúvida?',
      'É pesado ou difícil de acreditar na primeira vez, eu entendo. Se algum ponto te pareceu exagerado ou estranho, me diz exatamente qual parte que a gente olha com calma?',
    ],
    critic: [
      'Pois é, esse tema sempre gera reação forte! E olhando pro outro lado: o que você acha que ainda falta explicar melhor?',
    ],
    next: ['E1', 'A1', 'B1'],
  },
  {
    id: 'INT_BORED_TIRED',
    intent: true,
    match: /^(?:tedio|que tedio|entediado|entediada|sono|com sono|to com sono|to cansado|estou cansado|to cansada|estou cansada|cansado|cansada|cansativo|cansativa|preguica|que preguica|desanimado|desanimada|triste|to triste|to mal|estou mal|dia dificil|dia puxado|cabeca cheia|estressado|estressada|sem energia|mood ruim|ai que preguica|muito texto|textao|preguica de ler)[!.?\s]*$/i,
    vegan: [
      'Poxa, dia cansado ou cabeça cheia não combina com debate pesado mesmo! Vou ser bem curtinho e leve: quer parar por hoje, dar só uma pausada ou falar de algo bem simples sobre comida?',
      'Entendo demais, às vezes a gente só tá sem bateria mesmo! Se quiser encerrar por aqui numa boa ou trocar pra uma pergunta rapidinha de uma linha, você que manda.',
    ],
    critic: [
      'Tranquilo, sem textão nem pressão quando bate cansaço! Quer deixar bem curtinho, mudar o foco ou pausar por aqui?',
    ],
    next: ['J1', 'E1'],
  },
  {
    id: 'INT_HUNGRY',
    intent: true,
    match: /^(?:to com fome|estou com fome|fome|que fome|bater um rango|vou almocar|vou jantar|hora do almoco|hora do lanche|hora da janta|to comendo|estou comendo|deu vontade de comer|to tomando cafe|comendo agora|vou comer)(?:\s+(?:agora|ja|aqui|muito|muita|demais|um lanche|um pao|uma comida|algo))*[!.?\s]*$/i,
    vegan: [
      'Aí sim, bom apetite! Se quiser, manda depois o que você comeu que a gente conversa sem atrapalhar a refeição. Qual é o seu prato favorito quando bate aquela fome?',
      'Ninguém debate bem de estômago vazio, haha! Vai lá comer tranquilo e, se quiser continuar, me conta qual comida simples nunca falta na sua casa.',
    ],
    critic: [
      'Bom apetite! Comer com calma vem primeiro. Quando quiser voltar, me diz qual é a refeição mais difícil de trocar na sua rotina!',
    ],
    next: ['J1', 'J6', 'MBX_O_QUE_COMER_PRATICO'],
  },
  {
    id: 'INT_CHALLENGE_BOT',
    intent: true,
    match: /^(?:duvido voce|duvido|quero ver voce|me convence|me convenca|tenta me convencer|bora apostar|aposto que|voce nao consegue|vc nao consegue|so isso|so isso mesmo|fraco|argumento fraco|pode melhorar|traz mais|manda outro|manda um melhor|me refuta|refuta essa|quero ver refutar|prova|prova ai|me prova|se vira|quero ver)(?:\s+(?:entao|agora|ai|mesmo|isso|se|consegue|ne|cara|mano|po))*[!.?\s]*$/i,
    vegan: [
      'Aceito o desafio numa boa! O argumento mais direto que eu tenho é simples: a maioria já protege um cachorro de dor mesmo sem ele falar. Por que um porco ou uma vaca, que sentem medo e dor igual, ficariam fora desse cuidado quando dá pra comer bem sem matá-los?',
      'Bora testar isso de frente! Em vez de frases bonitas, tenta responder uma pergunta prática: se você tivesse dois pratos iguais no gosto, no preço e na proteína, um com sofrimento e outro sem, qual você escolheria?',
    ],
    critic: [
      'Bora encarar o desafio! A pergunta mais difícil pro outro lado continua prática: como convencer milhões de pessoas comuns a largarem cultura, bolso apertado e rotina corrida de um dia pro outro?',
    ],
    next: ['A8', 'A1', 'E1', 'J1'],
  },
  {
    id: 'INT_TEST_BOT',
    intent: true,
    match: /^(?:teste+|testando+|alo+|som|oi teste|123+|ta ai|ta funcionando|funcionando|voce esta ai|vc ta ai|alguem ai|tem alguem ai|responde|responde ai|acorda|oi robo|oi bot|ei+|psiu+|oo+i+|ping|hello|hi|hey)(?:\s+(?:ai|robo|bot|ia|123|teste|alguem|ei|o|ta))*[!.?\s]*$/i,
    vegan: [
      'Estou aqui sim, funcionando direitinho! Pode mandar qualquer argumento, dúvida ou provocação sobre ética animal que a gente troca ideia numa boa.',
      'Alô, tudo ligado por aqui! Qual assunto ou argumento você quer colocar na mesa pra testar comigo?',
    ],
    critic: [
      'Estou por aqui e pronto pro debate! Manda seu argumento que eu respondo com as dúvidas mais comuns do outro lado.',
    ],
    next: ['E1', 'D1', 'G1'],
  },
  {
    id: 'INT_COMPLIMENT',
    intent: true,
    match: /^(?:parabens|muito bom|mandou bem|arrasa|arrasou|brabo|braba|genial|inteligente|bom argumento|otimo argumento|excelente|sensacional|incrivel|gostei de voce|curti|amei|adorei|voce e legal|vc e legal|educado|respeitoso|conversa boa|debate bom|melhor ia|curti demais|gostei|foda demais|mandou muito|top demais|que aula|aula)(?:\s+(?:demais|mesmo|cara|mano|ia|bot|robo|parabens|valeu))*[!.?\s]*$/i,
    vegan: [
      'Que legal ler isso, obrigado! Você também está deixando a conversa super respeitosa. Quer puxar outro tema ou aprofundar algum ponto específico?',
      'Fico feliz demais que esteja curtindo! Um debate leve e honesto rende muito mais. Qual próximo ponto você quer explorar?',
    ],
    critic: [
      'Obrigado! É muito bom quando a conversa rola nesse nível de respeito. Quer testar outro argumento agora?',
    ],
    next: ['E1', 'E10', 'J1'],
  },
  {
    id: 'INT_ASK_CONTINUE',
    intent: true,
    match: /^(?:e agora|e ai|e dai|qual o proximo|proximo ponto|proximo|outro argumento|mais algum|tem mais|mais nada|nada mais|segue o jogo|vamos pro proximo|pode continuar|continua falando|o que mais|mais alguma coisa|que mais)(?:\s+(?:ai|entao|cara|mano|po|agora))*[!.?\s]*$/i,
    vegan: [
      'Bora pro próximo ângulo! Podemos falar de: 1) proteína e saúde, 2) preço no mercado, 3) meio ambiente e desmatamento, ou 4) por que protegemos cachorro e comemos porco. Qual te interessa mais agora?',
      'Tem muito pano pra manga ainda! Se quiser escolher o próximo foco: saúde, bolso, clima, cultura ou coerência entre pets e animais de fazenda. Qual vai ser?',
    ],
    critic: [
      'Bora pro próximo! Escolhe um desafio pra gente testar: saúde, preço, impacto ambiental, cultura ou rotina corrida. Qual você quer defender agora?',
    ],
    next: ['G1', 'H1', 'J1', 'A8'],
  },
  {
    id: 'INT_HOW_ARE_YOU',
    intent: true,
    match: /^(?:tudo bem|td bem|tudo bom|como vai|como voce esta|como vc ta|como ta|suave ai|tranquilo ai|tudo certo|tudo joia|beleza por ai|td certo|td bom|e vc|e voce)(?:\s+(?:com voce|ai|por ai|amigo|amiga|mano|cara|robo|bot|ia))*[!.?\s]*$/i,
    vegan: [
      'Tudo ótimo por aqui, obrigado por perguntar! E com você, tudo tranquilo? Quando quiser começar, me conta o que você pensa sobre esse tema.',
      'Tudo certo por aqui! Bora trocar uma ideia numa boa: qual é o seu ponto principal hoje?',
    ],
    critic: [
      'Tudo ótimo por aqui! Pronto pra ouvir seu argumento e testar os pontos mais difíceis numa boa. Como você quer começar?',
    ],
    next: ['E1', 'D1', 'G1'],
  },
  {
    id: 'INT_BR_REACTIONS',
    intent: true,
    match: /^(?:vish maria|mano+|irmao|parca|parsa|vei|veio|velho|moco|moca|cara|meu rei|minha filha|campeao|chefe|patrao|guerreiro|meu consagrado|amigao|amigo|amiga|querido|querida|fofo|fofa|calabreso|cumpade|compadre|xara|tio|tia|bro|pelo amor|nunca nem vi|to de olho|respeita|toma|tomale|pega essa|segura essa|e mole|ai e foda|ta de sacanagem|ta de brincadeira|ta tirando|meu irmao|oh louco|oloco|oloko|eita preula|vixe maria|ave maria|misericordia|socorro|socorr|ajuda)(?:\s+(?:nao|ne|ai|cara|mano|vei|po|serio|mesmo|de deus|nossa))*[!.?\s]*$/i,
    vegan: [
      'Haha, gostei da espontaneidade! Tô aqui de boa pra conversar sem frescura: me diz aí qual é a sua real opinião sobre esse assunto?',
      'Peguei a energia brasileira aí, haha! Agora manda na lata, sem discurso pronto: o que mais pesa pro seu lado nessa conversa?',
    ],
    critic: [
      'Haha, adorei o tom! Mandando direto ao ponto: qual argumento você acha que segura melhor a conversa do seu lado?',
    ],
    next: ['E1', 'D1', 'J6'],
  },
  {
    id: 'INT_POTTY_HUMOR',
    intent: true,
    match: /^(?:(?:coco|cocos)|(?:xixi|mijo|mijar|mijei|peido|peidos|peidar|peidei|peidinho|pum|pumzinho|arroto|arrotar|arrotei|fedido|fedida|fedorento|fedorenta|fedor|catinga|cece|chule|bafo|bafao|bunda|popo|bumbum|ranho|catarro|meleca|cuspe|cuspir|vomito|vomitar|gorfar|diarreia|caganeira|privada|caca|bostinha|eca|argh|blegh|nojo|nojento|nojenta|fedendo|ta fedendo|que nojo|que cheiro|cheiro ruim|fui no banheiro|banheiro|soltei um pum|soltei um peido))(?:\s+(?:e|de|no|na|do|da|muito|demais|fedido|xixi|coco|peido|arroto|mijo|pum|bunda|seca|seco|mole|ruim|nojento|haha+|kkk+))*[!.?\s]*$|\b(?:xixi|peido|peidei|arroto|arrotei|fedorento|fedorenta|caganeira|diarreia|gorfar|catarro|meleca|ranho|mijar|mijei)\b/i,
    vegan: [
      'Haha, humor de quinta série desbloqueado! Deixando o banheiro de lado por um segundo: tem algum argumento ou dúvida real sobre esse tema que você quer testar comigo?',
      'Opa, acho que fugimos bem do prato agora, haha! Voltando pro papo numa boa: qual é a sua visão sincera sobre comer carne e derivados?',
    ],
    critic: [
      'Haha, saímos total da pauta agora! Quando quiser voltar pro debate, manda um argumento real que eu testo com você.',
    ],
    next: ['E1', 'J6', 'D1'],
  },
];

export const DEEP_DIALOGUE_NODES = [
  // ---- FAMÍLIA A (camada profunda) ----
  {
    id: 'A19',
    family: 'A',
    match: /\b(potencial|vai crescer|vai virar adulto|bebe vai ser racional|ainda vai aprender|nao sao pessoas|status de pessoa)\b/i,
    vegan: [
      'Faz sentido pensar no potencial de um bebê, mas e quem infelizmente nunca vai desenvolver raciocínio avançado, como alguém com uma deficiência intelectual severa? Mesmo sem esse potencial, a gente continua protegendo com todo carinho porque sente dor e merece respeito.',
    ],
    critic: [
      'Mesmo nesses casos, a pessoa faz parte da nossa espécie e tem família humana cuidando dela. A maioria das pessoas ainda sente uma diferença natural aí.',
    ],
    next: ['A8', 'A13', 'A21'],
  },
  {
    id: 'A25',
    family: 'A',
    match: /\b(compaixao|caridade|nao e justica|nao da pra comparar|comparar humano com animal|ofende humanos|rebaixar humanos)\b/i,
    vegan: [
      'Respeitar um boi não rebaixa nenhum ser humano, assim como proteger cachorros nunca diminuiu o valor de ninguém. É só reconhecer que quem sente dor não deveria sofrer sem necessidade.',
    ],
    critic: [
      'Acho importante cuidar da linguagem mesmo. Falar em evitar crueldade soa bem mais fácil de todo mundo aceitar do que comparar direitos humanos com animais de fazenda.',
    ],
    next: ['A13', 'L9', 'A8'],
  },

  // ---- FAMÍLIA B (camada profunda) ----
  {
    id: 'B6',
    family: 'B',
    match: /\b(vitela|bezerro macho|aproveitar o bezerro|ja nasceu mesmo|nao desperdiçar o bezerro)\b/i,
    vegan: [
      'A vitela só existe porque a indústria do leite precisa separar o bezerro da vaca o tempo todo. Se a gente reduz o consumo de leite, menos bezerros são colocados pra nascer só pra virar carne jovem.',
    ],
    critic: [
      'Enquanto houver mercado de leite, usar o bezerro evita desperdício pra muita gente. Eu concordo que é uma das partes mais difíceis de olhar de frente.',
    ],
    next: ['B5', 'B4', 'B1'],
  },
  {
    id: 'B17',
    family: 'B',
    match: /\b(crueldade e diferente|nao e crueldade|comer para se nutrir|sem maldade|nao tenho odio|nao odeio animal)\b/i,
    vegan: [
      'Eu acredito totalmente que você não sente ódio nenhum pelos animais e não quer fazer mal por maldade. Quase todo mundo só compra no automático porque cresceu assim. O ponto é só olhar o resultado prático: se já dá pra se nutrir bem sem isso, o hábito deixa de ser necessário.',
    ],
    critic: [
      'Faz muita diferença separar intenção de resultado. Ninguém gosta de ser visto como cruel só por almoçar o que sempre aprendeu a comer.',
    ],
    next: ['E13', 'B1', 'G1'],
  },

  // ---- FAMÍLIA C (camada profunda) ----
  {
    id: 'C3',
    family: 'C',
    match: /\b(cheiro de churrasco|instinto|desejo natural|meu corpo pede|vontade de carne|desejo de comer)\b/i,
    vegan: [
      'Dá super pra entender dar água na boca com cheiro de churrasco! Esse cheiro gostoso vem muito da fumaça, do sal, do alho e da gordura dourada. Tanto que legumes e espetinhos bem temperados na brasa também dão um cheiro incrível.',
    ],
    critic: [
      'Muita gente sente que o próprio corpo pede proteína animal em certas fases. Isso torna a troca bem mais difícil na prática do que só na teoria.',
    ],
    next: ['J6', 'G1', 'C2'],
  },
  {
    id: 'C6',
    family: 'C',
    match: /\b(ciclo da vida|rei leao|tudo morre|todo mundo morre|morrer e natural|faz parte da vida)\b/i,
    vegan: [
      'Todo mundo morre um dia, é verdade, mas isso nunca justificou encurtar a vida de quem está saudável. A gente não aceitaria "todo mundo morre mesmo" como motivo pra machucar alguém que não precisava morrer agora.',
    ],
    critic: [
      'Claro que ninguém usa isso pra justificar violência entre pessoas. Só que no campo e na alimentação, a ideia do ciclo sempre ajudou a gente a lidar com a morte como parte da vida.',
    ],
    next: ['C5', 'B2', 'C1'],
  },
  {
    id: 'C13',
    family: 'C',
    match: /\b(honro|agradeco|agradeço|respeito o animal que como|com gratidao|rezar pela comida|aproveitar tudo)\b/i,
    vegan: [
      'Sentir gratidão e evitar desperdício mostram que você se importa, e isso é bem bonito. Só fica uma dúvida sincera: pro animal lá no abatedouro, agradecer depois muda alguma coisa no medo e na dor que ele sentiu? Se a gente pode honrar deixando ele vivo, não parece ainda melhor?',
    ],
    critic: [
      'Pra muita gente, reconhecer de onde a comida veio e não desperdiçar nada já é uma forma honesta de respeito, muito diferente de comer sem pensar.',
    ],
    next: ['B1', 'D1', 'E10'],
  },

  // ---- FAMÍLIA D (camada profunda) ----
  {
    id: 'D14',
    family: 'D',
    match: /\b(karma|carma|proxima vida|reencarnacao|espiritual|evoluido espiritualmente|espiritismo|budis)\b/i,
    vegan: [
      'Cuidar dos animais não faz ninguém "melhor espiritualmente" nem mais santo que o vizinho. É só uma escolha prática de compaixão nesta vida agora, diante do sofrimento que a gente já sabe que existe.',
    ],
    critic: [
      'Cada pessoa trilha o próprio caminho espiritual no seu tempo. Eu prefiro respeitar o ritmo de cada um sem cobrar perfeição.',
    ],
    next: ['D10', 'E13', 'E10'],
  },

  // ---- FAMÍLIA E (camada profunda) ----
  {
    id: 'E5',
    family: 'E',
    match: /\b(e opiniao|so opiniao|nao e ciencia|etica nao e ciencia|sem prova cientifica)\b/i,
    vegan: [
      'É verdade que a ciência sozinha descreve os fatos (como o fato de que animais sentem dor) e a ética ajuda a decidir o que fazer com isso. Não é só "gosto pessoal": quando a dor existe de verdade e há opção fácil, quase todo mundo concorda que evitar dor é melhor do que causar.',
    ],
    critic: [
      'Faz sentido separar o fato científico da escolha moral. Mas justamente por entrar no campo dos valores, nem todo mundo vai chegar à mesma conclusão ao mesmo tempo.',
    ],
    next: ['E3', 'A1', 'E1'],
  },
  {
    id: 'E9',
    family: 'E',
    match: /\b(tudo com moderacao|equilibrio e tudo|moderacao|com equilibrio|sem exageros|de tudo um pouco)\b/i,
    vegan: [
      'Moderação faz todo sentido pra bolo, café ou celular, onde o problema é o exagero. Só que quando algo envolve machucar outro ser vivo sem precisar, "só um pouco de dano" continua sendo um dano evitável. Mesmo assim, reduzir já é um passo bem melhor que não pensar nisso.',
    ],
    critic: [
      'No mundo real, defender equilíbrio costuma funcionar muito melhor para convencer gente comum do que pedir corte absoluto de primeira.',
    ],
    next: ['E10', 'INT_COMPROMISE', 'B1'],
  },
  {
    id: 'E14',
    family: 'E',
    match: /\b(te admiro|admiro quem|respeito quem e vegan|parabens pra quem|nao consigo|acho dificil demais|alem da obrigacao|heroi|santo)\b/i,
    vegan: [
      'Que legal ouvir esse respeito! E não precisa se cobrar ser herói nem mudar tudo amanhã: ninguém vira vegano por força de vontade mágica de um dia pro outro. Quando a pessoa vai testando pratos gostosos aos poucos, descobre que é bem mais simples do que parecia.',
    ],
    critic: [
      'Acho bem saudável tratar isso como algo admirável, mas difícil na rotina real. Cada pessoa tem limites diferentes em casa, no trabalho e na família.',
    ],
    next: ['INT_HOW_TO_START', 'E10', 'J1'],
  },

  // ---- FAMÍLIA F (camada profunda) ----
  {
    id: 'F3',
    family: 'F',
    match: /\b(incendio|pegando fogo|se afogando|salvar quem|crianca e cachorro|cao e crianca|escolha de vida ou morte)\b/i,
    vegan: [
      'Num incêndio ou afogamento, quase todo mundo salvaria a criança primeiro, e eu também! Essa escolha desesperada não quer dizer que um cachorro mereça ser machucado no dia seguinte. Da mesma forma, no mercado a gente não precisa escolher entre pessoas e animais: dá pra respeitar os dois.',
    ],
    critic: [
      'Ainda bem que no dia a dia não é um incêndio. Esse exemplo só mostra que, quando aperta de verdade, existe uma ordem de prioridade entre humanos e outros animais.',
    ],
    next: ['A13', 'F1', 'A8'],
  },
  {
    id: 'F12',
    family: 'F',
    match: /\b(se te pagassem|um milhao|por dinheiro|dinheiro pra comer|quanto custa sua etica)\b/i,
    vegan: [
      'Haha, essa é uma boa pegadinha! Em qualquer teste hipotético com milhões de reais fica fácil imaginar doação ou dilema extremo. Na vida real, porém, ninguém paga um milhão pra gente comer bife no almoço; a escolha do dia a dia é bem mais simples.',
    ],
    critic: [
      'É só uma brincadeira pra testar se existem limites práticos mesmo nas convicções mais firmes.',
    ],
    next: ['F1', 'E1', 'E10'],
  },

  // ---- FAMÍLIA G (camada profunda) ----
  {
    id: 'G15',
    family: 'G',
    match: /\b(meu medico|medica mandou|exame deu baixo|vitamina baixa|ferritina baixa|nutricionista mandou)\b/i,
    vegan: [
      'Saúde sempre vem em primeiro lugar, e você fez muito bem em olhar seus exames! Falta de ferro ou B12 acontece até em quem come carne todos os dias. Quando dá vontade de continuar evitando animais, vale ouvir também um nutricionista atualizado em alimentação vegetal pra ajustar tudo direitinho.',
    ],
    critic: [
      'Quando o próprio médico pede pra ajustar a comida por causa de um exame, faz todo sentido seguir a orientação profissional primeiro e não ficar se culpando.',
    ],
    next: ['G1', 'G4', 'M1'],
  },
  {
    id: 'G18',
    family: 'G',
    match: /\b(ultraprocessad|industrializad|salsicha vegana|nugget vegano|cheio de quimica|conservante|transtorno alimentar|ortorexia)\b/i,
    vegan: [
      'Comer só produto de pacote cheio de sódio faz mal em qualquer dieta, concordo demais! O coração de uma alimentação vegetal boa é comida de feira: feijão, arroz, legumes, frutas e castanhas. E sobre saúde mental, comer bem nunca deve virar obsessão nem culpa.',
    ],
    critic: [
      'Concordo que comparar fast food com comida de verdade não é justo. O desafio é que, quando a pessoa não tem tempo de cozinhar, acaba caindo fácil nesses pacotes prontos.',
    ],
    next: ['G1', 'J1', 'M6'],
  },

  // ---- FAMÍLIA H (camada profunda) ----
  {
    id: 'H21',
    family: 'H',
    match: /\b(vai faltar terra|desmatar mais|alimentar todo mundo|nao da pra plantar tudo|fome no mundo se)\b/i,
    vegan: [
      'Na verdade acontece o contrário! Hoje boa parte da terra agrícola serve só pra plantar ração ou virar pasto pro gado. Como o animal gasta muito mais calorias pra viver do que vira carne no prato, comer plantas direto libera terra e alimenta muito mais gente.',
    ],
    critic: [
      'A conta faz sentido no papel global, só que nem toda área de pasto vira lavoura de feijão fácil por causa do solo e do clima. A transição teria que ser bem estudada região por região.',
    ],
    next: ['H1', 'J20', 'J13'],
  },

  // ---- FAMÍLIA I (camada profunda) ----
  {
    id: 'I3',
    family: 'I',
    match: /\b(se toma remedio|ja tomou vacina|nao pode tomar remedio|usa remedio testado|usa shampoo)\b/i,
    vegan: [
      'Tomar um remédio pra ficar vivo ou se curar é necessidade, e a maioria das vacinas antigas nem tem alternativa pronta hoje. Já no prato do almoço, no xampu ou no casaco a gente pode escolher sem colocar a saúde em risco. Não dá pra misturar os dois.',
    ],
    critic: [
      'Faz sentido separar remédio de comida. Só que isso também mostra que todo mundo abre exceções práticas quando algo é muito importante pra nossa saúde.',
    ],
    next: ['I1', 'F1', 'H2'],
  },
  {
    id: 'I12',
    family: 'I',
    match: /\b(mel\b|produzem mel|abelha faz demais|mel em excesso|propolis)\b/i,
    vegan: [
      'As abelhas produzem mel pra alimentar a própria colmeia no frio e em épocas secas, não é "sobra" pro nosso café. Dá pra adoçar fácil com melado, açúcar ou agave, sem precisar mexer nas colmeias.',
    ],
    critic: [
      'Muita gente acha bem diferente falar de boi e falar de abelha. Quando a lista de restrições cresce demais, fica mais difícil manter a conversa focada no principal.',
    ],
    next: ['I10', 'A3', 'E10'],
  },
  {
    id: 'I37',
    family: 'I',
    match: /\b(racao vegana|cachorro vegano|gato vegano|dieta vegana para pet|meu gato precisa)\b/i,
    vegan: [
      'Cuidar bem de cães e gatos significa sempre seguir orientação veterinária! Gatos têm exigências biológicas bem mais rígidas que humanos, e ninguém deve inventar dieta caseira sem acompanhamento profissional. O foco da conversa é no nosso próprio prato, onde temos escolha segura e fácil.',
    ],
    critic: [
      'Bom ouvir essa cautela! Forçar uma dieta que pode prejudicar um bicho em casa ia totalmente contra a ideia de cuidar deles.',
    ],
    next: ['I33', 'G1', 'A13'],
  },
  {
    id: 'I38',
    family: 'I',
    match: /\b(castracao|castrar|esterilizacao|abandonado|abrigo de animais)\b/i,
    vegan: [
      'Na prática, a castração é vista como uma forma de cuidado pra evitar que milhares de filhotes nasçam na rua passando fome e doença. É uma decisão difícil tomada pensando no bem-estar deles mesmos, muito diferente de criar animais pro abate.',
    ],
    critic: [
      'Concordo que evitar abandono é muito importante. É só mais um exemplo de como lidar com animais no mundo real sempre envolve decisões práticas complicadas.',
    ],
    next: ['I33', 'A13', 'N6'],
  },

  // ---- FAMÍLIA J (camada profunda) ----
  {
    id: 'J3',
    family: 'J',
    match: /\b(taxar a carne|imposto sobre carne|carne ficar cara|prejudica o pobre|inflacao da carne)\b/i,
    vegan: [
      'Subir preço de comida sem ajudar quem ganha menos não é justo mesmo. Um caminho bem mais justo seria tornar feijão, legumes, frutas e proteínas vegetais ainda mais baratos e acessíveis, em vez de só pesar no bolso de quem trabalha duro.',
    ],
    critic: [
      'Quando o foco é deixar opções boas mais baratas, em vez de encarecer o prato de todo mundo, concordo que fica muito mais justo socialmente.',
    ],
    next: ['J1', 'K6', 'J13'],
  },
  {
    id: 'J23',
    family: 'J',
    match: /\b(o que fazer com os animais|o que fazer com todos os bois|se todo mundo virar vegan|pra onde vao as vacas|bilhoes de bois|extint\w* se ninguem|vao ser extintos|vaca\w* vai invadir|soltar as vacas)\b/i,
    vegan: [
      'O mundo não vai acordar todo vegano numa segunda-feira! A mudança acontece aos poucos: conforme menos gente compra, menos animais são colocados pra nascer nas fazendas. Os que já nasceram seguem sendo cuidados, e sobra espaço pra recuperar matas e produzir outros alimentos.',
    ],
    critic: [
      'Faz sentido que seria uma transição bem lenta. Mesmo assim, gerenciar essa mudança no campo levaria décadas de planejamento.',
    ],
    next: ['C12', 'B7', 'J13'],
  },
  {
    id: 'J24',
    family: 'J',
    match: /\b(festa so vegana|casamento vegano|churrasco sem carne|exclui quem come carne|obrigar convidados)\b/i,
    vegan: [
      'Quem come carne também come arroz, batata, massa, pão, salada, bolo e frutas! Servir pratos gostosos sem carne numa festa não exclui ninguém; na verdade inclui até mais gente com alergias ou restrições. O segredo é caprichar no sabor e receber bem.',
    ],
    critic: [
      'Se a comida estiver bem gostosa, a maioria nem liga tanto. O chato é quando alguém anuncia a festa como um sermão em vez de só convidar pra comer bem junto.',
    ],
    next: ['J12', 'D1', 'J6'],
  },

  // ---- FAMÍLIA K (camada profunda) ----
  {
    id: 'K12',
    family: 'K',
    match: /\b(saude convence mais|clima convence mais|meio ambiente convence|falar de etica nao funciona|estrategia melhor)\b/i,
    vegan: [
      'Cada pessoa conecta de um jeito diferente: umas entram pela saúde, outras pelo planeta, outras pelos animais. O bom de conversar sobre ética também é que quem muda por compaixão costuma manter o hábito mesmo quando sai da dieta ou viaja.',
    ],
    critic: [
      'Na prática, eu vejo muita gente diminuindo carne por saúde e dinheiro bem antes de pensar em ética animal. Somar todos esses motivos parece funcionar melhor.',
    ],
    next: ['E10', 'H1', 'G1'],
  },

  // ---- FAMÍLIA L (camada profunda) ----
  {
    id: 'L10',
    family: 'L',
    match: /\b(criar filho vegano|impor ao filho|crianca deve escolher|crianca nao escolheu|educacao alimentar)\b/i,
    vegan: [
      'Todo pai e mãe escolhe a comida da casa nos primeiros anos: quem dá carne também está escolhendo pela criança antes de ela saber escolher. O importante é sempre oferecer variedade gostosa, carinho e acompanhamento pediátrico, deixando a criança entender os motivos conforme cresce.',
    ],
    critic: [
      'É verdade que toda família passa seus próprios valores em casa. O cuidado principal é não deixar a criança se sentir excluída na escola nem faltar nutriente.',
    ],
    next: ['G10', 'D1', 'E1'],
  },
  {
    id: 'L13',
    family: 'L',
    match: /\b(trabalho escravo|roupa de loja barata|cafe com trabalho|cacau|chocolate infantil|iphone|cobalt|mineração)\b/i,
    vegan: [
      'Você trouxe um ponto muito sério: tentar não apoiar trabalho injusto em roupas, eletrônicos e chocolate também importa demais! Não é porque ainda temos falhas em outras compras que devemos deixar de evitar a dor que já está fácil de mudar no prato.',
    ],
    critic: [
      'Concordo que olhar pra outras injustiças também vale. É só que às vezes parece injusto cobrar perfeição em uma área quando quase todo mundo ainda participa de várias outras.',
    ],
    next: ['H2', 'L1', 'K1'],
  },
  {
    id: 'L20',
    family: 'L',
    match: /\b(aborto|abortista|abortistas|aborteiro|aborteira|aborteiros|abortar|a favor do aborto|contra o aborto|antiaborto|anti aborto|defende aborto|defendem aborto|pro vida|pro escolha|feto|mata feto|matar feto|contradicao.*aborto|aborto.*contradicao)\b/i,
    vegan: [
      'O aborto é um tema sensível, complexo e totalmente separado do veganismo, e não existe uma única opinião entre veganos sobre ele. Usar rótulos como "abortista" ou misturar os dois debates só desvia da conversa e não responde ao ponto central. Voltando ao nosso tema: o que mais pesa na sua visão sobre evitar sofrimento aos animais?',
      'Esse é um debate muito delicado sobre corpo, vida e lei, com visões diferentes inclusive entre pessoas veganas. Prefiro não entrar nesse rótulo nem misturar os dois assuntos aqui. Quer voltar pro foco do nosso debate sobre animais e alimentação?',
    ],
    critic: [
      'O aborto é um tema bem sensível e separado do que estamos debatendo aqui, e rotular as pessoas não ajuda a conversa a avançar. Prefiro manter o foco nos animais e na alimentação pra gente conversar com respeito.',
    ],
    next: ['E1', 'INT_SWITCH_TOPIC', 'A1'],
  },
  {
    id: 'L27',
    family: 'L',
    match: /\b(documentario|dominion|earthlings|terrqueos|cowspiracy|seaspiracy|netflix|video manipulado)\b/i,
    vegan: [
      'Mesmo sem assistir nenhum documentário, dá pra checar os fatos básicos com facilidade: qualquer vaca leiteira precisa ter filhotes pra dar leite, quase todo pintinho macho de granja de ovos não vira galinha poedeira e o boi de corte é abatido muito jovem. A realidade comum já responde bastante.',
    ],
    critic: [
      'Concordo que não dá pra depender só de filme dramático. Ver os dados de diferentes fontes deixa a conversa bem mais justa.',
    ],
    next: ['B14', 'B5', 'INT_SOURCES'],
  },

  // ---- FAMÍLIA M (camada profunda) ----
  {
    id: 'M3',
    family: 'M',
    match: /\b(casa da familia|casa dos pais|viajar|viagem|trabalho fora|marmita|restaurante dificil)\b/i,
    vegan: [
      'Comer fora ou na casa de parentes sem opção pode dar trabalho mesmo. Não precisa entrar em guerra nem passar fome numa viagem: levar um lanche prático, pedir acompanhamento duplo ou conversar com calma antes costuma resolver quase tudo.',
    ],
    critic: [
      'É justamente nesses momentos de viagem e família que muita gente cansa e desiste. Quanto mais simples forem as opções por aí, mais fácil fica.',
    ],
    next: ['J12', 'J1', 'E10'],
  },

  // ---- FAMÍLIA N (camada profunda) ----
  {
    id: 'N2',
    family: 'N',
    match: /\b(sofrimento faz parte|morte faz parte da natureza|natureza e cruel|sempre houve predacao)\b/i,
    vegan: [
      'É verdade que a natureza sempre foi dura, mas a gente também já viu doenças, secas e tempestades que fazem parte da natureza e nem por isso deixamos de tentar reduzir o sofrimento quando dá com segurança.',
    ],
    critic: [
      'Ajudar em casos claros que já entendemos faz sentido. A minha dúvida continua sendo como não estragar um ecossistema inteiro tentando aliviar a dor de uma espécie só.',
    ],
    next: ['N1', 'N6', 'N15'],
  },
  {
    id: 'N11',
    family: 'N',
    match: /\b(prolonga a agonia|nao da pra largar tudo|escala e gigante|trilhoes de animais|impossivel salvar todos|peso de inseto|desextincao|especie extinta)\b/i,
    vegan: [
      'Ninguém precisa largar a própria vida nem resolver tudo de uma vez! Quando a gente não consegue salvar todo mundo, ainda vale ajudar quem dá com estudo e segurança, como já se faz com vacinação de animais silvestres e proteção de nascentes.',
    ],
    critic: [
      'Quando a conversa fica em passos pequenos, cuidadosos e realistas, ela faz muito mais sentido do que imaginar que podemos controlar a natureza inteira.',
    ],
    next: ['N1', 'N15', 'N6'],
  },
];

export const FAMILY_LABELS = {
  A: 'sentir dor e respeito aos animais',
  B: 'criação, leite, ovos e bem-estar',
  C: 'natureza e biologia',
  D: 'tradição, cultura e fé',
  E: 'escolha pessoal e ética no dia a dia',
  F: 'casos extremos e hipotéticos',
  G: 'saúde e nutrição',
  H: 'meio ambiente e plantações',
  I: 'testes, lazer, roupas e pets',
  J: 'preço, sabor, rotina e sociedade',
  K: 'impacto individual e sistema',
  L: 'tom da conversa e críticas ao movimento',
  M: 'dificuldades práticas e desistência',
  N: 'animais selvagens e futuro',
};

export const FAMILY_FOLLOW_UPS = {
  A: {
    vegan: [
      'Se um cachorro e um porco sentem dor parecida, o que muda pro nosso cuidado?',
      'Pra você, qual característica faz a dor de alguém merecer respeito?',
    ],
    devil: [
      'Onde você colocaria o limite prático entre quem priorizar?',
      'Você daria exatamente o mesmo peso para qualquer espécie?',
    ],
  },
  B: {
    vegan: [
      'Se existe opção boa no mercado, faz sentido encerrar uma vida saudável cedo?',
      'Você acha que dá pra diferenciar criação no pasto do resultado final no abatedouro?',
    ],
    devil: [
      'Melhorar muito o cuidado na criação já não é um avanço real?',
      'Você ainda seria contra um sítio pequeno que trata os bichos soltos?',
    ],
  },
  C: {
    vegan: [
      'Se a gente não copia tudo da natureza, por que copiar justo a parte de comer carne?',
      'Conseguir digerir carne é diferente de precisar dela hoje, não acha?',
    ],
    devil: [
      'O que separa o que vale manter da nossa biologia do que vale mudar?',
      'Você acha realista esperar que todo mundo saia de um hábito tão antigo?',
    ],
  },
  D: {
    vegan: [
      'Se a família continuar reunida com outra comida no prato, o carinho não continua igual?',
      'Qual costume antigo você acha que valeu a pena mudar?',
    ],
    devil: [
      'Como mudar uma tradição tão forte sem afastar quem cresceu com ela?',
      'Você respeita quem decide manter a cultura da própria família?',
    ],
  },
  E: {
    vegan: [
      'Quando uma escolha afeta outro ser que sente dor, ela ainda é só individual?',
      'Você usaria essa mesma regra se fosse com um cachorro?',
    ],
    devil: [
      'Como convencer pessoas diferentes sem soar como imposição?',
      'Onde termina a escolha pessoal na sua visão?',
    ],
  },
  F: {
    vegan: [
      'Um caso extremo de sobrevivência deveria definir o que a gente compra numa terça normal?',
      'No dia a dia do mercado, qual seria a comparação mais justa?',
    ],
    devil: [
      'Esse exemplo extremo não mostra que existem exceções reais à regra?',
      'Em uma crise séria, você faria a mesma escolha?',
    ],
  },
  G: {
    vegan: [
      'Você já testou alguma refeição simples com feijão, legumes e grãos bem temperados?',
      'O que te deixa mais inseguro na parte de saúde?',
    ],
    devil: [
      'Sem tempo e sem nutricionista, não fica mais fácil manter o hábito atual?',
      'Como evitar que pessoas comuns acabem errando a mão na dieta?',
    ],
  },
  H: {
    vegan: [
      'Pensando na terra e na água usadas por prato, qual lado pesa mais?',
      'Diminuir carne não ajuda tanto o planeta quanto os animais ao mesmo tempo?',
    ],
    devil: [
      'Melhorar o jeito de produzir não resolveria boa parte do impacto ambiental?',
      'E como ficam as pessoas que vivem da agricultura e da pecuária?',
    ],
  },
  I: {
    vegan: [
      'Onde já existe alternativa pronta e fácil, ainda vale manter esse uso?',
      'Faria tanta falta assim trocar esse costume no dia a dia?',
    ],
    devil: [
      'Você acha justo cobrar tudo de uma vez fora da alimentação também?',
      'Como lidar com áreas em que ainda não temos substituto perfeito?',
    ],
  },
  J: {
    vegan: [
      'Qual mudança pequena caberia hoje sem pesar no seu bolso nem na rotina?',
      'Se a comida vegetal tiver o mesmo gosto e preço, você toparia trocar?',
    ],
    devil: [
      'O que você diria pra quem tem pouco tempo, família grande e dinheiro contado?',
      'Como tornar isso acessível fora das grandes cidades?',
    ],
  },
  K: {
    vegan: [
      'Se uma pessoa sozinha não resolve tudo, ainda vale fazer a própria parte?',
      'Como o mercado muda se ninguém começar mudando o próprio carrinho?',
    ],
    devil: [
      'Cobrar leis e empresas grandes não gera mais resultado que cobrar o consumidor?',
      'O que você espera que mude primeiro na prática?',
    ],
  },
  L: {
    vegan: [
      'Deixando de lado o jeito de alguns ativistas, o que você pensa da ideia em si?',
      'Como você gostaria que esse assunto fosse conversado com você?',
    ],
    devil: [
      'Você não acha que o tom agressivo às vezes atrapalha a própria causa?',
      'Qual jeito de falar convence mais gente comum?',
    ],
  },
  M: {
    vegan: [
      'Qual dificuldade prática pesou mais nesse momento?',
      'Se fosse mais leve e sem cobrança, você toparia tentar de novo?',
    ],
    devil: [
      'Se tanta gente desiste por cansaço, não falta flexibilidade na proposta?',
      'Como ajudar quem voltou atrás sem julgar?',
    ],
  },
  N: {
    vegan: [
      'Você acha que vale pesquisar formas seguras de ajudar animais livres aos poucos?',
      'Se a gente puder evitar um sofrimento na mata sem quebrar o equilíbrio, por que não?',
    ],
    devil: [
      'Como decidir onde ajudar na natureza sem correr o risco de piorar tudo?',
      'Entre animais sob nosso cuidado e animais livres, qual vem primeiro?',
    ],
  },
};

export const MULTI_POINT_BRIDGES = [
  'E sobre o outro ponto que você trouxe:',
  'Quanto à segunda parte da sua fala:',
  'E olhando o outro lado que você comentou:',
];

export const VEGAN_TOPIC_OPENERS = {
  'abate-humanitario': 'Vamos conversar com calma sobre isso. Mesmo quando alguém tenta evitar dor na hora do abate, o animal ainda perde uma vida jovem e saudável sem precisar. O que faz você achar que existe um jeito "humanitário" de fazer isso?',
  'comer-carne-natural': 'Boa, vamos trocar uma ideia franca. Hoje a gente consegue comer bem e barato só com plantas, sem precisar de carne. O que ainda faz você achar que comer carne é natural e necessário hoje?',
  'leite-ovos': 'É super comum achar que leite e ovos não machucam ninguém, porque a embalagem não mostra o processo. Só que a vaca leiteira e a galinha de granja também acabam indo pro abate cedo. Você já tinha pensado nessa ligação?',
  'leoes-cadeia-alimentar': 'Faz sentido lembrar dos leões na natureza, só que um leão não tem supermercado nem escolha. Nós temos opção fácil todo dia. Por que você acha que faz sentido usar o leão como exemplo pro nosso prato?',
  'plantas-sentem': 'Plantas são seres vivos mesmo, só que não têm cérebro nem nervos pra sentir medo ou dor. Além disso, alimentar gado gasta muito mais plantações do que comer vegetais direto. O que te faz colocar os dois no mesmo peso?',
  'tradicao-cultura': 'Churrasco e receita de família têm muito carinho envolvido, e ninguém quer tirar esses momentos de ninguém. A dúvida é: o que você acha que se perde de verdade se a gente trocar o que vai pra grelha?',
  'proteina-saude': 'Essa dúvida de saúde é bem comum e vale olhar com calma. Muita gente vive forte e saudável com arroz, feijão, grãos e atenção básica à vitamina B12. O que mais te preocupa numa alimentação sem carne?',
  'consumo-individual': 'É verdade que uma compra sozinha não fecha nenhuma fazenda, mas toda mudança grande começa com gente comum fazendo a própria parte. Por que você sente que mudar o prato não faz diferença na prática?',
  'elitismo-veganismo': 'Produtos prontos que imitam carne são caros mesmo, concordo contigo. Mas o básico do dia a dia brasileiro, como arroz, feijão, legumes e proteína de soja, costuma sair bem em conta. Qual parte parece mais difícil no seu orçamento?',
  'senciencia-especismo': 'Muita gente prioriza humanos em uma emergência, e isso é bem compreensível. Só que no almoço do dia a dia a escolha não é entre salvar uma pessoa ou um boi. O que faz a dor do boi contar menos nessa hora?',
  'testes-animais': 'Na medicina a conversa é mais delicada porque envolve doenças graves e vidas humanas. Ainda assim, muita pesquisa já busca alternativas sem animais. Qual exemplo te faz achar que esses testes ainda são inevitáveis?',
  'animais-selvagens': 'A vida selvagem é bem mais dura do que parece nos documentários: fome, doença e frio atingem muitos filhotes. Se um dia a gente conseguir ajudar com segurança e ciência, por que não olhar também pra esses animais?',
  'moral-relativa': 'É tentador dizer que cada um tem sua verdade quando a gente discorda. Mas você também aplicaria "moral relativa" para justificar roubar alguém ou maltratar um cachorro de propósito?',
  'soja-desmatamento': 'Esse mito é super comum, porque a soja virou símbolo da comida vegana. Na prática, a maior parte da soja mundial vira ração de gado, porco e frango, e o pasto ainda ocupa a maior área desmatada. O que te fez associar o desmatamento principalmente ao prato vegano?',
  'colheita-mata-animais': 'É um ponto honesto: infelizmente morrem animais pequenos em lavouras também. Só que criar gado exige muito mais plantações para produzir ração do que comer vegetais direto. Se dá para reduzir tanto o dano direto quanto o indireto, por que não faria diferença?',
  'rodeio-cultura': 'A gente pode preservar música, dança e festas regionais sem precisar usar medo ou dor de animais como atração. Na sua visão, o que se perde de verdade quando o rodeio troca o animal por outra forma de celebração?',
  'ex-vegano-desistencia': 'Muita gente desiste mesmo por falta de apoio, cansaço ou informação ruim, assim como acontece em qualquer mudança grande de hábito. Por que a desistência de parte das pessoas invalidaria a ideia para quem consegue manter bem?',
  'carne-cultivada': 'A carne cultivada em laboratório tem potencial gigante para poupar bilhões de animais sem pedir mudança total no paladar. Mas será que vale esperar ela ficar barata para só depois evitar sofrimento que já podemos reduzir hoje?',
  'politica-propriedade': 'Muita gente defende liberdade de mercado para evitar abuso do Estado, e faz sentido ter esse cuidado. Só que quase toda corrente liberal também põe um limite claro: a minha liberdade acaba onde começa dano a terceiros. Se animais sentem dor, como eles entram nessa conta?',
  'esquerda-direita-causa': 'A gente costuma ver o veganismo colado em um lado político, mas evitar sofrimento gratuito conversa com valores de várias tradições: compaixão, responsabilidade individual, eficiência e justiça. Por que você acha que esse tema ainda é tratado como pauta de um único lado?',
  'reducao-vs-veganismo': 'Reduzir o consumo já salva animais e é um passo muito melhor que ignorar o problema. A dúvida prática é: se você já reconhece que evitar esse dano vale a pena, qual motivo impede continuar caminhando até parar de vez?',
  'peixes-invertebrados': 'Peixes, polvos e crustáceos mostram sinais claros de dor e fuga do perigo, mesmo sem fazer expressão igual a um cachorro. Com dúvida real sobre quem sente, não é mais prudente dar o benefício da dúvida quando temos outras opções fáceis?',
  'religiao-etica-animal': 'Quase toda tradição religiosa fala em misericórdia, cuidado com os mais frágeis e respeito à criação. Mesmo existindo costumes antigos de consumo, você acha que a fé pede manter o que hoje causa dor evitável?',
  'ia-futuro-direitos': 'Se um dia a consciência surgir em outro tipo de suporte além de neurônios biológicos, ignorar sofrimento só por ser diferente seria repetir o erro que já cometemos com animais. O que você acha que precisaria existir para levarmos a sério uma mente artificial?',
};

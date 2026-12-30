/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Camada Megabrain:
// 1. Memória conversacional e callbacks socráticos (detecta tensões ou
//    contradições suaves entre falas anteriores e a fala atual do usuário).
// 2. Leitura do clima emocional da conversa (frustrado, pessoal, analítico,
//    curioso, humor) para adaptar o início da resposta com naturalidade.
// 3. Garantia de pergunta socrática única ao final (sem empilhar duas perguntas).
// 4. Síntese de fechamento nos últimos 25 segundos citando o ponto real trazido.

function normMB(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Detecta risadas brasileiras clássicas e "keyboard smash" (huashuas, hsuahsaus,
// kakaka, ksksks, kaospka, akspoak, hehehe, uahsuah, etc.) sem falsos positivos.
const CLASSIC_LAUGH_RE = /^(?:k{2,}|(?:ha){2,}h?|(?:he){2,}h?|(?:hi){2,}h?|(?:ho){2,}h?|(?:hu){2,}h?|(?:ka){2,}k?|(?:ke){2,}k?|(?:ki){2,}k?|(?:ko){2,}k?|(?:ku){2,}k?|(?:ks){2,}k?|(?:sk){2,}s?|(?:rs){2,}r?|(?:ja){2,}j?|(?:ua){2,}u?|(?:ah){2,}a?|(?:eh){2,}e?|lol+|lmao+|rofl+|lmfao+)+$/;
const SMASH_AHSU_RE = /^[ahsu]{5,}$/;
const SMASH_KAOSP_RE = /^[kaospd]{5,}$/;
const SMASH_ASDF_RE = /^[asdfjklhg]{6,}$/;

export function isBrazilianLaugh(text) {
  const n = normMB(text);
  if (!n || n.length > 80) return false;
  const tokens = n.split(' ').filter(Boolean);
  if (tokens.length === 0 || tokens.length > 4) return false;
  // Permite até uma interjeição curta junto com a risada (ex.: "hsuahsaus mano").
  let laughTokens = 0;
  for (const tok of tokens) {
    if (CLASSIC_LAUGH_RE.test(tok)) {
      laughTokens++;
      continue;
    }
    if (SMASH_AHSU_RE.test(tok) && tok.includes('h') && tok.includes('s') && /[au]/.test(tok)) {
      laughTokens++;
      continue;
    }
    if (
      SMASH_KAOSP_RE.test(tok) &&
      tok.includes('k') &&
      (/[ps]/.test(tok)) &&
      (/[ao]/.test(tok)) &&
      (tok.match(/k/g)?.length >= 2 || /kp|pk|sk|ks|sp|ps/.test(tok))
    ) {
      laughTokens++;
      continue;
    }
    if (SMASH_ASDF_RE.test(tok) && tok.includes('k') && tok.includes('s') && /[ajh]/.test(tok)) {
      laughTokens++;
      continue;
    }
    if (!/^(?:mano|cara|vei|vey|nossa|boa|essa|verdade|real|eita|po|ai|kkk+|haha+|rsrs+)$/.test(tok)) {
      return false;
    }
  }
  return laughTokens >= 1;
}

// Regras de coerência entre falas anteriores e a fala atual.
// Cada regra procura um par (claimEarlier -> claimNow) nas falas do usuário.
export const CONSISTENCY_CALLBACKS = [
  {
    id: 'amo-vs-nao-ligo',
    earlier: /\b(amo (?:os )?animais|gosto de (?:bicho|animais)|adoro cachorro|meu cachorro|meu gato|respeito os animais|sou contra maus tratos)\b/,
    now: /\b(nao ligo|nao me importo|tanto faz|to nem ai|e so um animal|sao so animais|so comida|nao vou mudar)\b/,
    vegan: 'Olha que curioso: um pouco atrás você disse que gosta ou respeita os animais, e agora falou que não liga muito. Qual diferença você vê entre o animal que merece carinho e o que vai pro prato?',
    critic: 'Você começou falando de cuidar dos animais, mas agora parece menos rígido com isso. Onde fica a linha que separa os dois momentos pra você?',
    verdictNote: 'Houve uma tensão entre demonstrar carinho por animais e depois dizer que não se importa com o consumo deles.',
  },
  {
    id: 'caro-vs-picanha',
    earlier: /\b(muito caro|caro demais|elitista|nao tenho dinheiro|pobre nao consegue|pesado no bolso)\b/,
    now: /\b(picanha|bacon|churrasco|camarao|lagosta|queijo caro|salmao|file mignon|rodizio)\b/,
    vegan: 'Um minutinho atrás você comentou do preço, mas carnes e queijos especiais também costumam pesar bastante no bolso! Será que o que segura mais é mesmo o orçamento ou o gosto e o costume?',
    critic: null,
    verdictNote: 'Você levantou o custo alto como obstáculo, mas também defendeu alimentos animais que costumam ser ainda mais caros.',
  },
  {
    id: 'um-so-vs-reduzir',
    earlier: /\b(um so nao muda|nao muda nada|nao faz diferenca|gota no oceano|inutil parar)\b/,
    now: /\b(como pouca|reduz|diminu|segunda sem carne|aos poucos|faco o que posso|tento evitar)\b/,
    vegan: 'Repara que interessante: antes você achava que uma pessoa sozinha não mudava nada, e agora contou que já reduz ou tenta fazer a própria parte! No fundo, você também vê valor nessa escolha individual, não é?',
    critic: null,
    verdictNote: 'Você argumentou que a ação individual não muda nada, mas depois valorizou reduzir o consumo aos poucos.',
  },
  {
    id: 'natural-vs-remedio',
    earlier: /\b(e natural comer|faz parte da natureza|natureza manda|sempre foi natural|ciclo da vida|leao come)\b/,
    now: /\b(remedio|vacina|medicina|hospital|ciencia|tecnologia|teste|suplemento|celular)\b/,
    vegan: 'Gosto de olhar a coerência aqui: há pouco usamos a natureza como guia pra comida, mas na saúde e na rotina todos nós confiamos em ciência e tecnologia que não são naturais. Por que a natureza valeria só na hora do prato?',
    critic: null,
    verdictNote: 'Você usou a natureza como justificativa para a comida, mas também reconheceu escolhas não naturais como positivas na ciência ou na saúde.',
  },
  {
    id: 'lei-vs-tradicao',
    earlier: /\b(limite e a lei|se e legal|a lei permite|nao e crime)\b/,
    now: /\b(tradicao|cultura|sempre fizemos|costume|deus|biblia|minha escolha)\b/,
    vegan: 'Antes a régua era a lei do momento, e agora virou tradição ou escolha pessoal. Quando precisamos mudar de argumento no meio do caminho, será que o critério inicial era firme mesmo?',
    critic: null,
    verdictNote: 'A régua usada variou entre seguir a lei e seguir a tradição ou escolha pessoal, sem um critério único.',
  },
  {
    id: 'humanos-primeiro-vs-ambiente',
    earlier: /\b(humanos primeiro|fome humana|problemas humanos|criancas passando fome|gente pobre)\b/,
    now: /\b(soja|desmatamento|clima|agua|amazonia|poluicao|enchente|calor)\b/,
    vegan: 'Olha como os dois pontos que você trouxe se juntam: cuidar do clima, da terra e da água também protege diretamente humanos e quem passa fome. Diminuir carne libera lavoura pra alimentar muito mais pessoas!',
    critic: null,
    verdictNote: 'Você levantou tanto prioridades humanas quanto temas ambientais, que na prática acabam apontando para o mesmo lado.',
  },
  {
    id: 'sem-tempo-vs-nao-quer',
    earlier: /\b(nao tenho tempo|correria|dificil|complicado|rotina apertada)\b/,
    now: /\b(nao vou mudar|nao quero|tanto faz|preguica|nao abro mao)\b/,
    vegan: 'Falta de tempo a gente resolve fácil com arroz, feijão e prato simples; já não querer mudar agora é uma questão diferente. Qual desses dois pesa mais de verdade pra você?',
    critic: null,
    verdictNote: 'A fala mudou de uma barreira prática (falta de tempo) para uma recusa pessoal de mudar o hábito.',
  },
  {
    id: 'sitio-vs-mercado',
    earlier: /\b(caipira|sitio pequeno|produtor local|pasto|bem cuidado|fazenda pequena)\b/,
    now: /\b(caro|nao tenho tempo|restaurante|churrasco|todo mundo come|mercado|fast food)\b/,
    vegan: 'Você defendeu comprar de sítio pequeno bem cuidado, mas no dia a dia apertado quase todo mundo acaba pegando carne comum de mercado ou restaurante mesmo. Será que essa exceção funciona na rotina real?',
    critic: null,
    verdictNote: 'A defesa partiu da criação em sítio pequeno, mas o consumo real citado depois envolve mercado e rotina corrida.',
  },
  {
    id: 'saude-vs-embutido',
    earlier: /\b(saude|nutri|saudavel|medico|exame|vitamina|proteina|b12|fraco|anemia)\b/,
    now: /\b(bacon|salsicha|linguica|presunto|salame|mortadela|nugget|hamburguer|fast food|fritura|embutido)\b/,
    vegan: 'Repara nesse contraste: antes você mostrou preocupação com saúde e nutrição, mas agora citou embutidos ou fast food que a própria OMS alerta como risco. Dá pra cuidar bem da saúde sem precisar desses produtos, né?',
    critic: null,
    verdictNote: 'Houve contraste entre cobrar rigor nutricional do veganismo e defender alimentos animais associados a risco na saúde.',
  },
  {
    id: 'sustentavel-vs-pasto',
    earlier: /\b(sustentavel|meio ambiente|amazonia|desmatamento|clima|natureza|agua|soja desmata)\b/,
    now: /\b(carne|boi|pasto|pecuar|churrasco|gado|picanha)\b/,
    vegan: 'Olha a ligação direta com o que falamos há pouco sobre ambiente: a maior parte da soja e da terra desmatada vira pasto e ração pro gado, não comida de vegano. Se o clima pesa pra você, isso não aponta pro mesmo lado?',
    critic: null,
    verdictNote: 'O tema ambiental levantado antes se conecta diretamente ao alto uso de terra e água da própria pecuária.',
  },
  {
    id: 'plantas-vs-animal',
    earlier: /\b(planta(?:s)? (?:tambem )?sent(?:e|em)|alface sente|vegetal sente|sofrimento das plantas)\b/,
    now: /\b(boi|vaca|porco|frango|gado|carne|leite|ovo|picanha)\b/,
    vegan: 'Lembra do que você trouxe sobre plantas sentirem? Mesmo que isso fosse verdade, o boi come muito mais planta ao longo da vida do que uma pessoa comendo arroz e feijão direto. Então parar com carne ainda pouparia mais plantas também!',
    critic: null,
    verdictNote: 'Se o cuidado com plantas fosse levado a sério, reduzir carne também reduziria o total de plantas colhidas para ração.',
  },
  {
    id: 'escolha-vs-zoar',
    earlier: /\b(minha escolha|respeita minha|cada um come|liberdade individual|nao enche o saco|nao impoe)\b/,
    now: /\b(vegano chato|zoar vegano|come grama|nutella|frescura|playboy|modinha|ridiculo)\b/,
    vegan: 'Há pouco você pediu respeito pela escolha individual de cada um, mas agora tirou sarro de quem escolhe não comer carne. Se a regra é respeitar a liberdade no prato, ela não deveria valer pros dois lados?',
    critic: null,
    verdictNote: 'A fala defendeu liberdade de escolha individual, mas depois desqualificou a escolha de quem evita produtos animais.',
  },
  {
    id: 'soja-vs-gado',
    earlier: /\b(odeio soja|soja faz mal|soja tem estrogenio|soja desmata|tudo e soja)\b/,
    now: /\b(carne|frango|porco|gado|boi|leite|ovo|racao)\b/,
    vegan: 'Só um gancho rápido com o que falamos da soja: a imensa maioria da soja no Brasil vira ração de boi, frango e porco, e o vegano pode comer feijão, lentilha, grão-de-bico e amendoim sem encostar em soja. Que outro receio ainda pesa mais pra você?',
    critic: null,
    verdictNote: 'O receio com a soja se aplica muito mais à cadeia de ração animal do que à alimentação cotidiana à base de feijão e grãos.',
  },
  {
    id: 'deus-vs-crueldade',
    earlier: /\b(deus|biblia|jesus|religiao|fe|sagrado|genesis)\b/,
    now: /\b(sofrimento|crueldade|maus tratos|abate|dor|matar)\b/,
    vegan: 'Voltando ao ponto de fé que você trouxe: a maior parte das tradições religiosas também ensina compaixão e cuidado com a criação. Quando hoje existe comida boa sem precisar causar dor, cuidar dos bichos não combina com esse mesmo princípio?',
    critic: null,
    verdictNote: 'A referência religiosa pode dialogar tanto com tradição quanto com o valor da compaixão diante de sofrimento evitável.',
  },
  {
    id: 'tradicao-vs-direitos',
    earlier: /\b(tradicao|sempre foi assim|desde sempre|costume antigo|nossos avos|cultura)\b/,
    now: /\b(evolu|moderno|hoje em dia|tecnologia|direito|progresso|ciencia|mudou)\b/,
    vegan: 'Olha que ponto bom pra conectar: mais cedo a tradição pesou bastante, mas agora você reconheceu como as coisas evoluem hoje em dia. Se a sociedade já mudou tantos costumes antigos quando encontrou jeito melhor, por que o prato ficaria fora disso?',
    critic: null,
    verdictNote: 'Houve abertura para reconhecer que a sociedade evolui e revê costumes, mesmo tendo usado tradição como defesa inicial.',
  },
  {
    id: 'proteina-vs-comida-simples',
    earlier: /\b(falta proteina|precisa de carne|sem carne fica fraco|de onde vem a proteina)\b/,
    now: /\b(arroz|feijao|lentilha|grao|amendoim|castanha|comida simples|comida de vo|tofu)\b/,
    vegan: 'Olha como seu próprio exemplo responde parte da dúvida anterior sobre proteína: o combo brasileiro de arroz com feijão, mais lentilha ou amendoim, já entrega aminoácidos completos pro dia a dia. O que ainda faltaria pra testar isso numa refeição?',
    critic: null,
    verdictNote: 'Os alimentos simples citados na própria conversa já respondem boa parte da dúvida inicial sobre proteína.',
  },
  {
    id: 'cachorro-vs-porco',
    earlier: /\b(meu cachorro|meu gato|amo cachorro|adoro gato|cachorro e familia|maus tratos.*cachorro|pet)\b/,
    now: /\b(porco|boi|vaca|frango|bacon|picanha|churrasco|costela)\b/,
    vegan: 'Lembra que você falou com carinho de cachorro ou gato há pouco? O porco tem inteligência parecida e sente o mesmo medo e dor. O que explica proteger um dentro de casa e comer o outro no almoço?',
    critic: null,
    verdictNote: 'O critério moral aplicado aos animais de estimação foi diferente do aplicado aos animais de consumo.',
  },
  {
    id: 'leite-vs-sofrimento',
    earlier: /\b(nao matam.*leite|leite nao mata|so tiro o leite|queijo nao mata|vegetariano ja basta)\b/,
    now: /\b(vaca|bezerro|abate|sofrimento|crueldade|industria|fazenda)\b/,
    vegan: 'Voltando ao leite que você mencionou: pra vaca produzir leite sem parar ela precisa dar cria, e na prática o bezerro macho e a vaca velha quase sempre acabam no mesmo abate. Quando olhamos a cadeia inteira, o queijo também carrega essa dor?',
    critic: null,
    verdictNote: 'A indústria de laticínios permanece ligada ao mesmo ciclo de reprodução forçada e abate.',
  },
  {
    id: 'ovo-vs-pintinho',
    earlier: /\b(ovo nao mata|ovo caipira|galinha feliz|galinha bota ovo)\b/,
    now: /\b(sofrimento|crueldade|abate|industria|comprar ovo)\b/,
    vegan: 'Só ligando ao ponto do ovo de antes: mesmo em criações mais soltas, os pintinhos machos não botam ovo e costumam ser descartados logo ao nascer. Será que o selo "caipira" realmente resolve esse lado?',
    critic: null,
    verdictNote: 'A produção comercial de ovos envolve descarte de machos mesmo fora das gaiolas tradicionais.',
  },
  {
    id: 'peixe-vs-dor',
    earlier: /\b(peixe nao sente|so como peixe|pescetariano|frutos do mar|camarao)\b/,
    now: /\b(dor|sencien|crueldade|sofrimento|sistema nervoso|animal sente)\b/,
    vegan: 'Ligando ao ponto do peixe que você trouxe: a ciência já mostra que peixes têm receptores de dor, reagem ao estresse e aprendem a evitar sofrimento. Então trocar boi por peixe reduz sofrimento ou só troca a vítima?',
    critic: null,
    verdictNote: 'Peixes também têm evidências científicas de senciência e resposta à dor.',
  },
  {
    id: 'inteligencia-vs-bebe',
    earlier: /\b(nao sao inteligentes|nao raciocinam|menos inteligente|irracional|nao falam)\b/,
    now: /\b(bebe|crianca|idoso|deficiencia|humano|direitos humanos|respeito)\b/,
    vegan: 'Olha o teste lógico que aparece quando juntamos suas duas falas: um bebê ou alguém com deficiência severa também não raciocina como um adulto, e nem por isso perde o direito de não sofrer. Então a inteligência pode mesmo ser o critério?',
    critic: null,
    verdictNote: 'Usar inteligência como régua moral entraria em conflito com a proteção garantida a humanos vulneráveis.',
  },
  {
    id: 'emprego-vs-tecnologia',
    earlier: /\b(emprego|trabalhador|pecuarista|vai quebrar|economia|renda)\b/,
    now: /\b(tecnologia|evolucao|progresso|maquina|internet|ia|inteligencia artificial|moderno)\b/,
    vegan: 'Repara no paralelo: a tecnologia e o progresso sempre transformaram setores inteiros, criando novos empregos enquanto antigos mudam aos poucos. Por que na alimentação a transição gradual seria impossível?',
    critic: null,
    verdictNote: 'O receio econômico com empregos ignora que transições graduais também acontecem em outros setores tecnológicos.',
  },
  {
    id: 'preco-vs-feijao',
    earlier: /\b(vegano e caro|vegano.*car[oa]|comida vegana.*(?:cara|rico)|coisa de rico|elitista|so rico consegue)\b/,
    now: /\b(arroz|feijao|banana|batata|aveia|lentilha|pao|comida simples|mercado)\b/,
    vegan: 'Aí está o ponto que aproxima nossas falas: os alimentos mais baratos da cesta básica brasileira já são vegetais (arroz, feijão, batata, banana, farinha). O que encarece mesmo é o industrializado pronto, não o prato simples!',
    critic: null,
    verdictNote: 'Os alimentos básicos vegetais citados mostram que o custo alto está nos processados, não na base vegetal.',
  },
  {
    id: 'gosto-vs-respeito',
    earlier: /\b(e gostoso|gosto muito|delicia|sabor|vontade|nao abro mao do gosto)\b/,
    now: /\b(respeito|etico|justo|errado|crueldade|maus tratos|empatia)\b/,
    vegan: 'É bonito ver que respeito e justiça importam pra você! Juntando com o gosto que você citou antes: em algum outro assunto da vida a gente aceitaria causar dor só porque dá prazer por alguns minutos?',
    critic: null,
    verdictNote: 'O valor do respeito e da justiça colide com usar apenas prazer de paladar para justificar sofrimento.',
  },
];

export function stripTrailingCurrentUser(transcript = [], currentUserMessage = '') {
  if (!Array.isArray(transcript) || transcript.length === 0) return [];
  const curNorm = normMB(currentUserMessage);
  if (!curNorm) return transcript;
  const last = transcript[transcript.length - 1];
  if (last && last.speaker === 'YOU' && normMB(last.text) === curNorm) {
    return transcript.slice(0, -1);
  }
  return transcript;
}

export function detectConversationCallback(transcript, currentUserMessage, { isDevilAdvocate = false } = {}) {
  const cleanTranscript = stripTrailingCurrentUser(transcript, currentUserMessage);
  const prevUserNorms = cleanTranscript
    .filter((t) => t.speaker === 'YOU' && t.text)
    .map((t) => ({ norm: normMB(t.text), raw: t.text.trim(), ts: t.timestampSec || 0 }));
  if (prevUserNorms.length === 0) return null;

  const nowNorm = normMB(currentUserMessage);
  if (!nowNorm) return null;

  for (const rule of CONSISTENCY_CALLBACKS) {
    const reply = isDevilAdvocate ? rule.critic : rule.vegan;
    if (!reply) continue;
    const matchedEarlier = prevUserNorms.find((p) => rule.earlier.test(p.norm));
    if (matchedEarlier && rule.now.test(nowNorm)) {
      return {
        id: rule.id,
        reply,
        verdictNote: rule.verdictNote,
        earlierQuote: matchedEarlier.raw,
        earlierTs: matchedEarlier.ts,
      };
    }
  }
  return null;
}

export function findTranscriptCallbacks(transcript, { isDevilAdvocate = false } = {}) {
  const userRows = transcript.filter((t) => t.speaker === 'YOU' && t.text);
  const found = [];
  const seenIds = new Set();
  for (let i = 1; i < userRows.length; i++) {
    const hit = detectConversationCallback(
      userRows.slice(0, i),
      userRows[i].text,
      { isDevilAdvocate },
    );
    if (hit && !seenIds.has(hit.id)) {
      seenIds.add(hit.id);
      found.push({
        ...hit,
        laterQuote: userRows[i].text.trim(),
        laterTs: userRows[i].timestampSec || 0,
      });
    }
  }
  return found;
}

// Classificação rápida do tom emocional da última mensagem
export function detectUserTone(userMessage) {
  const norm = normMB(userMessage);
  if (!norm) return 'neutral';
  if (/\b(meu cachorro morreu|meu gato morreu|meu pai morreu|minha mae|passei fome|fui pobre|meu avo|minha avo|choro|triste|doenca grave|perdi meu)\b/.test(norm)) {
    return 'personal';
  }
  if (/\b(sem paciencia|cansado disso|deixa quieto|para com isso|que saco|irritante|me irrita|me irritou|irritando|da raiva|que raiva|que odio|insuportavel|ranco|saco cheio|me deixa em paz|nao aguento|chato demais|chega)\b/.test(norm)) {
    return 'frustrated';
  }
  if (/\b(nunca pensei|sera mesmo|curioso|interessante|quero entender|me ajuda a pensar|boa duvida|como funciona)\b/.test(norm)) {
    return 'curious';
  }
  if (/\b(criterio|coerencia|principio|hipotese|logica|contradicao|premissa|prova|argumento|universal)\b/.test(norm)) {
    return 'analytical';
  }
  return 'neutral';
}

const TONE_SOFTENERS = {
  personal: 'Sinto respeito pela sua história, de verdade.',
  frustrated: 'Tranquilo, vamos bem mais leve sem pressão.',
  curious: 'Adoro essa curiosidade sincera.',
};

// Evita empilhar duas perguntas no mesmo turno: mantém no máximo a última pergunta.
export function ensureSingleEndingQuestion(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const questionIndices = [];
  for (let i = 0; i < sentences.length; i++) {
    if (sentences[i].endsWith('?')) questionIndices.push(i);
  }
  if (questionIndices.length <= 1) return clean;
  // Mantém todas as afirmações + apenas a última pergunta (a mais socrática e direta).
  const keepIdx = questionIndices[questionIndices.length - 1];
  const filtered = sentences.filter((s, idx) => !s.endsWith('?') || idx === keepIdx);
  return filtered.join(' ').trim();
}

// Adiciona um toque humano sutil só quando o tom pede e o texto ainda não tem abertura acolhedora.
export function applyTonePrefix(reply, tone) {
  const prefix = TONE_SOFTENERS[tone];
  if (!prefix) return reply;
  if (/^(desculpa|sinto|tranquilo|adoro|obrigado|haha|oi|ola|que bom|que legal|fico feliz|respeit)/i.test(reply)) {
    return reply;
  }
  return `${prefix} ${reply}`;
}

// Fechamento memorável nos últimos 20s tecendo início e fim da conversa
export function buildClosingSummary({ transcript, isDevilAdvocate, topic, memory = null }) {
  const userRows = (Array.isArray(transcript) ? transcript : [])
    .filter((t) => t.speaker === 'YOU' && t.text && t.text.trim().length >= 12);
  const firstSubstantive = userRows[0] || null;
  const lastSubstantive = userRows.length > 1 ? userRows[userRows.length - 1] : null;
  const firstSnippet = firstSubstantive
    ? firstSubstantive.text.trim().slice(0, 56).replace(/[.,;!?]+$/, '')
    : '';
  const lastSnippet = lastSubstantive
    ? lastSubstantive.text.trim().slice(0, 56).replace(/[.,;!?]+$/, '')
    : '';
  const themesText =
    memory && Array.isArray(memory.themes) && memory.themes.length >= 2
      ? ` (passando por ${memory.themes.slice(0, 3).join(', ')})`
      : '';
  const agreementText =
    memory && memory.agreementsCount > 0
      ? ` A gente até encontrou ${memory.agreementsCount === 1 ? '1 ponto em comum' : `${memory.agreementsCount} pontos em comum`} no caminho.`
      : '';

  if (isDevilAdvocate) {
    if (firstSnippet && lastSnippet && firstSnippet !== lastSnippet) {
      return `Pra fechar nossa rodada sobre "${topic}"${themesText}: você abriu com "${firstSnippet}" e fechou com "${lastSnippet}".${agreementText} Em uma frase final, qual argumento resume melhor a sua defesa?`;
    }
    return firstSnippet
      ? `Pra fechar nossa rodada sobre "${topic}": você trouxe um ponto forte ao falar "${firstSnippet}". Em uma frase final, qual é o argumento mais importante que você quer deixar?`
      : `Pra fechar nossa rodada sobre "${topic}": qual é a sua frase final mais forte pra me convencer?`;
  }
  if (firstSnippet && lastSnippet && firstSnippet !== lastSnippet) {
    return `Fechando com respeito nossa conversa sobre "${topic}"${themesText}: ouvi desde "${firstSnippet}" até "${lastSnippet}".${agreementText} Fica uma pergunta sincera: se hoje dá pra comer bem sem causar dor, qual seria o primeiro passo possível pra você?`;
  }
  return firstSnippet
    ? `Fechando com respeito: eu ouvi bem seu ponto sobre "${firstSnippet}".${agreementText} No fim, fica uma única pergunta pra levar pro dia a dia: se hoje dá pra comer bem sem causar dor, o que impede o primeiro passo?`
    : `Fechando nossa conversa sobre "${topic}": se hoje existe comida gostosa e acessível sem machucar ninguém, o que ainda impediria tentar uma mudança pequena?`;
}

const FOLLOW_UP_ANAPHORA_RE = /^(e isso|e dai|e da[ií]|e ai|e agora|por que|pq|porque|como assim|explica|explica melhor|fala mais|conta mais|me explica|nao entendi isso|da um exemplo|tem exemplo|e no brasil|e na pratica|e no dia a dia|mas e ai|e quanto a isso|prova isso|qual a fonte disso|e o outro lado|e depois|ta bom mas|mas isso nao|isso nao faz sentido|isso e verdade|sera mesmo|serio)\b/;
const DEMONSTRATIVE_REF_RE = /\b(isso|essa parte|esse ponto|esse argumento|essa ideia|disso|nisso|aquele ponto|aquela parte|sobre o que voce falou|o que voce disse|que voce citou|como voce falou|antes voce disse)\b/;

/**
 * Resolve falas curtas ou anafóricas ("e isso?", "por quê?", "e no Brasil?",
 * "dá um exemplo disso") usando o contexto recente da conversa.
 */
export function detectFollowUpAnchor(userMessage = '', transcript = []) {
  const cleanTranscript = stripTrailingCurrentUser(transcript, userMessage);
  if (cleanTranscript.length === 0) return null;
  const norm = normMB(userMessage);
  if (!norm) return null;
  const words = norm.split(' ').filter(Boolean);
  const isAnaphoric =
    (words.length <= 7 && FOLLOW_UP_ANAPHORA_RE.test(norm)) ||
    (words.length <= 9 && DEMONSTRATIVE_REF_RE.test(norm));
  if (!isAnaphoric) return null;

  const recentAi = [...cleanTranscript].reverse().find((t) => t.speaker === 'GEMINI' && t.text);
  const recentUser = [...cleanTranscript].reverse().find((t) => t.speaker === 'YOU' && t.text);
  const anchorText = [recentUser?.text || '', recentAi?.text || ''].filter(Boolean).join(' ').trim();
  if (!anchorText) return null;

  return {
    isFollowUp: true,
    anchorText: anchorText.slice(0, 420),
    lastAiText: recentAi?.text || '',
    lastUserText: recentUser?.text || '',
  };
}

const MEMORY_RECALL_RE = /\b(o que (?:a gente|nos) ja (?:falou|conversou|discutiu|viu)|resume (?:o debate|a conversa|tudo|ate aqui)|resumo (?:do debate|da conversa|ate aqui)|qual foi (?:o )?meu primeiro|o que eu (?:disse|falei) (?:no comeco|no inicio|antes|la atras|primeiro)|em que (?:a gente|nos) concord|quais pontos (?:a gente|nos) (?:ja )?(?:falou|trouxe|viu)|voce (?:se )?lembra (?:do que|de o que) eu (?:disse|falei)|relembra|recapitula)\b/;

export function detectMemoryRecallRequest(userMessage = '') {
  const norm = normMB(userMessage);
  if (!norm) return false;
  return MEMORY_RECALL_RE.test(norm);
}

const PROFILE_FACT_PATTERNS = [
  { id: 'pet', label: 'Tem ou ama animal de estimação', re: /\b(meu cachorro|minha cachorra|meu gato|minha gata|tenho cachorro|tenho gato|tenho pet|amo cachorro|amo gato)\b/ },
  { id: 'academia', label: 'Pratica academia ou esporte', re: /\b(academia|treino|musculacao|hipertrofia|maromba|corro|corrida|atleta|esporte|whey)\b/ },
  { id: 'agro_interior', label: 'Afinidade com campo, interior, sertanejo ou cowboy', re: /\b(agronejo|sertanejo|cowboy|peao|roca|interior|sitio|fazenda|modao|viola|rodeio|barretos|sou agro)\b/ },
  { id: 'familia', label: 'Valoriza família, filhos ou comida de vó', re: /\b(minha mae|meu pai|minha vo|comida de vo|meu filho|minha filha|familia|almoco de domingo|churrasco de domingo)\b/ },
  { id: 'fe', label: 'Referência espiritual ou religiosa', re: /\b(deus|biblia|jesus|cristao|catolico|evangelico|espirita|igreja|minha fe|religiao)\b/ },
  { id: 'orcamento', label: 'Preocupação com orçamento ou rotina corrida', re: /\b(sem grana|to liso|dinheiro curto|salario|nao tenho tempo|correria|estudante|trabalho muito|caro demais)\b/ },
  { id: 'rico', label: 'Afirmou não ter barreira financeira', re: /\b(sou rico|sou rica|dinheiro nao e problema|pago caro mesmo|grana sobrando)\b/ },
  { id: 'regional', label: 'Identidade regional brasileira', re: /\b(sou gaucho|sou mineiro|sou baiano|sou nordestino|sou paulista|sou carioca|sou caipira|uai|oxe|bah|tche)\b/ },
];

export function detectUserProfileFacts(transcript = [], currentUserMessage = '') {
  const allUser = [
    ...stripTrailingCurrentUser(transcript, currentUserMessage).filter((t) => t.speaker === 'YOU').map((t) => t.text || ''),
    currentUserMessage || '',
  ];
  const combined = normMB(allUser.join(' '));
  if (!combined) return [];
  return PROFILE_FACT_PATTERNS.filter((p) => p.re.test(combined)).map((p) => p.label);
}

const RESISTANCE_EARLY_RE = /\b(nunca vou|jamais vou|nao vou mudar|nem morto|carne e vida|nao ligo|nao me importo|tanto faz|sem chance|odeio vegano|impossivel virar)\b/;
const OPENNESS_NOW_RE = /\b(talvez|faz sentido pensar|vou pensar|posso testar|posso tentar|segunda sem carne|reduzir um pouco|diminuir aos poucos|nao tinha pensado nisso|mudei um pouco|vou dar uma chance|quem sabe)\b/;

export function detectStanceShift(transcript = [], currentUserMessage = '', { isDevilAdvocate = false } = {}) {
  if (isDevilAdvocate) return null;
  const cleanTranscript = stripTrailingCurrentUser(transcript, currentUserMessage);
  const earlierUsers = cleanTranscript.filter((t) => t.speaker === 'YOU' && t.text);
  if (earlierUsers.length === 0) return null;
  const hadStrongResistance = earlierUsers.some((r) => RESISTANCE_EARLY_RE.test(normMB(r.text)));
  const nowNorm = normMB(currentUserMessage);
  if (hadStrongResistance && OPENNESS_NOW_RE.test(nowNorm)) {
    return {
      reply: 'Admiro demais essa sinceridade! Você começou bem firme contra mudar, e agora considerou olhar com calma ou dar um passo pequeno. Isso é debate de alto nível! Qual seria o teste mais leve que faria sentido pra você?',
      contextNote: 'O usuário demonstrou evolução clara durante a conversa (passou de resistência forte para abertura/redução). Reconheça essa honestidade intelectual com respeito e sem exagero.',
    };
  }
  return null;
}

/**
 * Constrói uma memória estruturada de TODA a rodada (não apenas dos últimos turnos),
 * para o motor simbólico e para o prompt da IA gratuita.
 */
export function buildConversationMemory(
  transcript = [],
  { currentUserMessage = '', topic = '', familyLabels = {}, matchFamiliesFn = null } = {},
) {
  const history = stripTrailingCurrentUser(transcript, currentUserMessage).filter(
    (t) => t && typeof t.text === 'string' && t.text.trim().length > 0,
  );
  const userRows = history.filter((t) => t.speaker === 'YOU');
  const aiRows = history.filter((t) => t.speaker === 'GEMINI');

  const themeSet = new Set();
  const themes = [];
  if (typeof matchFamiliesFn === 'function') {
    for (const row of history) {
      const fams = matchFamiliesFn(row.text);
      for (const fam of fams) {
        const label = familyLabels[fam];
        if (label && !themeSet.has(label)) {
          themeSet.add(label);
          themes.push(label);
        }
      }
    }
  }

  const profileFacts = detectUserProfileFacts(history, currentUserMessage);

  const formatClip = (text, max = 96) => {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
  };

  const formatTs = (sec) => {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  // Mantém o primeiro ponto + os pontos mais recentes para nunca perder o início da conversa
  const substantiveUsers = userRows.filter((r) => r.text.trim().length >= 8);
  const firstClaim = substantiveUsers[0] || userRows[0] || null;
  const lastClaim = substantiveUsers[substantiveUsers.length - 1] || userRows[userRows.length - 1] || null;
  const selectedClaims = [];
  if (firstClaim) selectedClaims.push(firstClaim);
  for (const row of substantiveUsers.slice(-14)) {
    if (row !== firstClaim && selectedClaims.length < 15) {
      selectedClaims.push(row);
    }
  }

  const agreements = [];
  for (const row of userRows) {
    const n = normMB(row.text);
    if (!DISAGREE_GUARD_RE.test(n) && EXPLICIT_AGREE_RE.test(n) && !SARCASM_RE.test(n)) {
      agreements.push(`[${formatTs(row.timestampSec)}] ${formatClip(row.text, 80)}`);
    }
  }

  let lastAiQuestion = null;
  for (let i = aiRows.length - 1; i >= 0; i -= 1) {
    const parts = String(aiRows[i].text).split(/(?<=[.!?])\s+/).map((s) => s.trim());
    const q = [...parts].reverse().find((s) => s.endsWith('?'));
    if (q) {
      lastAiQuestion = formatClip(q, 140);
      break;
    }
  }

  const summaryLines = [];
  if (history.length > 0) {
    summaryLines.push(`Turnos até aqui: ${userRows.length} do usuário e ${aiRows.length} da IA (tema: ${topic || 'ética animal'}).`);
  }
  if (profileFacts.length > 0) {
    summaryLines.push(`Perfil percebido do debatedor: ${profileFacts.join('; ')}.`);
  }
  if (themes.length > 0) {
    summaryLines.push(`Temas já tratados na rodada: ${themes.slice(0, 8).join(', ')}.`);
  }
  if (selectedClaims.length > 0) {
    summaryLines.push(
      'Falas-chave do usuário na rodada (do início ao momento atual):\n' +
        selectedClaims
          .map((c) => `- [${formatTs(c.timestampSec)}] "${formatClip(c.text, 105)}"`)
          .join('\n'),
    );
  }
  if (agreements.length > 0) {
    summaryLines.push(`Pontos de concordância registrados: ${agreements.slice(-6).join(' | ')}.`);
  }
  if (lastAiQuestion) {
    summaryLines.push(`Última pergunta em aberto da IA: "${lastAiQuestion}"`);
  }

  return {
    totalMessages: history.length,
    userTurnCount: userRows.length,
    aiTurnCount: aiRows.length,
    themes,
    profileFacts,
    firstClaim: firstClaim ? { text: formatClip(firstClaim.text, 110), ts: firstClaim.timestampSec || 0 } : null,
    lastClaim: lastClaim ? { text: formatClip(lastClaim.text, 110), ts: lastClaim.timestampSec || 0 } : null,
    userClaims: selectedClaims.map((c) => ({ text: formatClip(c.text, 110), ts: c.timestampSec || 0 })),
    agreements,
    agreementsCount: agreements.length,
    lastAiQuestion,
    promptSummary: summaryLines.join('\n'),
  };
}

export function buildMemoryRecallReply(memory, { topic = 'o tema', isDevilAdvocate = false } = {}) {
  if (!memory || memory.userTurnCount === 0) {
    return `A gente acabou de começar sobre "${topic}", então ainda não tem histórico longo pra resumir! Qual é o seu primeiro argumento mais forte pra colocar na mesa?`;
  }
  const parts = [];
  if (memory.firstClaim) {
    parts.push(`Você abriu a conversa com "${memory.firstClaim.text.replace(/[.,;!?]+$/, '')}"`);
  }
  if (memory.lastClaim && memory.lastClaim.text !== memory.firstClaim?.text) {
    parts.push(`e mais recentemente trouxe "${memory.lastClaim.text.replace(/[.,;!?]+$/, '')}"`);
  }
  const openLine = parts.length > 0 ? `${parts.join(' ')}.` : `Já tivemos ${memory.userTurnCount} fala(s) sobre "${topic}".`;
  const themesLine =
    memory.themes.length > 0
      ? ` Passamos por ${memory.themes.slice(0, 4).join(', ')}.`
      : '';
  const agreeLine =
    memory.agreementsCount > 0
      ? ` Além disso, encontramos ${memory.agreementsCount === 1 ? '1 ponto em comum' : `${memory.agreementsCount} pontos em comum`} ao longo da troca.`
      : '';
  const question = isDevilAdvocate
    ? ' Qual desses pontos você acha mais forte pra defender os animais até o fim?'
    : ' Qual desses pontos você sente que ainda ficou sem resposta satisfatória?';
  return `${openLine}${themesLine}${agreeLine}${question}`;
}

const ECHO_STOPWORDS = new Set([
  'para', 'como', 'mais', 'menos', 'muito', 'muita', 'muitos', 'muitas',
  'isso', 'esse', 'essa', 'este', 'esta', 'eles', 'elas', 'voce', 'voces',
  'nosso', 'nossa', 'nossos', 'nossas', 'com', 'sem', 'por', 'uma', 'uns',
  'umas', 'dos', 'das', 'nos', 'nas', 'pelo', 'pela', 'pelos', 'pelas',
  'seu', 'sua', 'seus', 'suas', 'sao', 'tem', 'ter', 'ser', 'foi', 'vai',
  'mas', 'tambem', 'tudo', 'toda', 'todo', 'todos', 'pode', 'podem',
  'deve', 'devem', 'sobre', 'porque', 'quando', 'onde', 'qual', 'quais',
  'que', 'aqui', 'agora', 'acho', 'achar', 'coisa', 'coisas', 'gente',
  'pessoa', 'pessoas', 'fazer', 'feita', 'feito', 'falar', 'disse', 'dizer',
  'entao', 'ainda', 'mesmo', 'mesma', 'apenas', 'somente', 'entre', 'depois',
  'antes', 'sim', 'nao', 'nem', 'nada', 'faz', 'parte', 'ver', 'fala',
  'falou', 'falando', 'tema', 'ponto', 'lado', 'dessa', 'desse', 'disso',
  'nesse', 'nessa', 'nisso', 'algo', 'algum', 'alguma', 'nenhum', 'nenhuma',
  'outra', 'outro', 'outras', 'outros', 'assim', 'tinha', 'tipo', 'cada',
  'dia', 'ideia', 'pouco', 'meu', 'minha', 'meus', 'minhas', 'dele', 'dela',
  'esta', 'estao', 'estava', 'estou', 'pra', 'pro', 'ate', 'concordo',
  'verdade', 'razao', 'sentido', 'exato', 'exatamente', 'certo', 'justo',
]);

const EXPLICIT_AGREE_RE = /\b(concordo|concordamos|estou de acordo|to de acordo|tamo junto|isso mesmo|exatamente|exato|bem isso|e isso ai|falou tudo|tem toda razao|voce tem razao|vc tem razao|tem razao|faz todo sentido|faz sentido|e verdade|verdade mesmo|pura verdade|realmente|sem duvida|com certeza|ta certo|acertou|me convenceu|fecho contigo|penso igual|penso o mesmo|eu tambem acho|tambem penso assim|eu tambem penso|nunca tinha pensado|pensando bem|bom ponto|ponto bom)\b/;
const DISAGREE_GUARD_RE = /\b(nao concordo|nem concordo|discordo|nao faz sentido|nem faz sentido|nao tem sentido|nem tem sentido|sem sentido|nao tem razao|nao e verdade|nao e bem assim|nao acho|nunca concordei|nada a ver|claro que nao|de jeito nenhum|nao me convenceu|nao ta certo|mentira|errado|bobagem|falso|nao acredito|duvido)\b/;
const CONTRAST_PIVOT_RE = /\b(mas|porem|contudo|entretanto|todavia|so que|ainda assim|por outro lado|no entanto|mesmo assim|apesar disso)\b/;
const SARCASM_RE = /\b(sei sei|aham ta|ta bom entao|claro ne|so que nao)\b/;

function tokenizeForEcho(norm) {
  const seen = new Set();
  const out = [];
  for (const raw of norm.split(' ')) {
    if (raw.length < 4 || ECHO_STOPWORDS.has(raw) || seen.has(raw)) continue;
    const stem = raw.replace(/(?:oes|aes)$/, 'ao').replace(/es$/, '').replace(/s$/, '');
    if (stem.length < 3 || ECHO_STOPWORDS.has(stem) || seen.has(stem)) continue;
    seen.add(stem);
    out.push(stem);
  }
  return out;
}

function measureOverlap(userTokens, targetNorm) {
  if (userTokens.length < 2 || !targetNorm) return 0;
  const targetTokens = new Set(tokenizeForEcho(targetNorm));
  if (targetTokens.size === 0) return 0;
  let hit = 0;
  for (const t of userTokens) {
    if (targetTokens.has(t)) hit++;
  }
  return hit / userTokens.length;
}

export function detectAgreementOrEcho(transcript = [], currentUserMessage = '', { isDevilAdvocate = false } = {}) {
  const cleanTranscript = stripTrailingCurrentUser(transcript, currentUserMessage);
  const norm = normMB(currentUserMessage);
  if (!norm || norm.length < 4) return null;
  if (SARCASM_RE.test(norm)) return null;

  const hasDisagree = DISAGREE_GUARD_RE.test(norm);
  const hasExplicitAgree = !hasDisagree && EXPLICIT_AGREE_RE.test(norm);
  const hasContrast = CONTRAST_PIVOT_RE.test(norm);
  const userTokens = tokenizeForEcho(norm);

  // Ignora respostas que perguntam "quem ganhou", "repete a pergunta" ou pedem resumo da conversa.
  if (/\b(quem ganhou|repete|repita|qual foi a pergunta|oi |ola |bom dia|boa tarde|boa noite|resume|resumo|o que a gente ja falou|qual foi meu primeiro)\b/.test(norm)) {
    return null;
  }

  // 1. Verifica se a pessoa repetiu um argumento que a própria IA já trouxe em QUALQUER ponto da rodada (até 80 falas).
  if (!hasDisagree && !hasContrast && userTokens.length >= 3) {
    const aiRows = [...cleanTranscript]
      .filter((t) => t.speaker === 'GEMINI' && t.text)
      .reverse()
      .slice(0, 80);
    for (const row of aiRows) {
      const aiNorm = normMB(row.text);
      const overlap = measureOverlap(userTokens, aiNorm);
      // Evita falso positivo quando o usuário apenas repete a pergunta final da IA.
      const statementsOnly = String(row.text || '')
        .split(/(?<=[.!?])\s+/)
        .filter((s) => !s.trim().endsWith('?'))
        .join(' ');
      const stmtOverlap = measureOverlap(userTokens, normMB(statementsOnly));
      if (stmtOverlap >= 0.72 || (overlap >= 0.8 && userTokens.length >= 4 && stmtOverlap >= 0.5)) {
        const aiPool = isDevilAdvocate
          ? [
              'Parece que nisso a gente concorda! Esse é justamente um ponto que eu já tinha levantado há pouco. Dando um passo além, qual seria o próximo desafio mais forte pro seu lado?',
              'Boa, estamos alinhados nesse ponto, eu mesmo tinha citado isso agora há pouco! Saindo dessa parte que já concordamos, qual argumento você ainda acha decisivo?',
            ]
          : [
              'Olha que legal, parece que nisso a gente concorda! Eu tinha trazido esse mesmo ponto há pouco. Como já estamos na mesma página aqui, o que ainda pesa do outro lado pra você?',
              'Nisso a gente tá falando a mesma língua! Esse é um ponto que eu já concordo com você e citei logo acima. Indo um passo além, o que seria mais difícil mudar na prática?',
            ];
        return {
          kind: 'echo_ai',
          replies: aiPool,
          contextNote: 'O usuário repetiu um argumento que a própria IA já apresentou. Diga claramente que vocês concordam nesse ponto e avance para um novo ângulo.',
        };
      }
    }
  }

  // 2. Concordância explícita (pura ou parcial com "mas / só que / porém").
  if (hasExplicitAgree) {
    if (hasContrast) {
      return {
        kind: 'partial_agreement',
        prefix: 'Nisso a gente concorda!',
        contextNote: 'O usuário concordou em parte e trouxe uma ressalva ("mas / só que / porém"). Reconheça explicitamente o ponto em que concordam e responda com calma à ressalva.',
      };
    }
    const agreePool = isDevilAdvocate
      ? [
          'Que bom, nisso a gente concorda! Fico feliz quando o debate avança em cima de pontos em comum. Seguindo daqui, qual ponto mais difícil ainda vale testar?',
          'Perfeito, estamos de acordo nisso! Já que fechamos essa parte juntos, o que você diria para alguém que ainda hesita na prática?',
        ]
      : [
          'Que bom, nisso a gente concorda! Quando a gente olha com calma, fica bem mais fácil achar terreno comum. Indo um passo além: o que ainda te parece difícil de mudar no dia a dia?',
          'Fico feliz que a gente concorde nesse ponto! Não precisa mudar tudo de uma vez nem buscar perfeição: qual seria uma troca simples que faria sentido pra você?',
        ];
    return {
      kind: 'pure_agreement',
      replies: agreePool,
      contextNote: 'O usuário concordou explicitamente com o ponto. Reconheça com clareza que vocês concordam e avance com uma única pergunta leve e prática.',
    };
  }

  // 3. Usuário repetiu um argumento que ele mesmo já trouxe em qualquer ponto da rodada (até 80 falas).
  if (!hasDisagree && !hasContrast && userTokens.length >= 3) {
    const prevUserRows = [...cleanTranscript]
      .filter((t) => t.speaker === 'YOU' && t.text)
      .reverse()
      .slice(0, 80);
    for (const row of prevUserRows) {
      const prevNorm = normMB(row.text);
      if (prevNorm === norm || measureOverlap(userTokens, prevNorm) >= 0.78) {
        const repeatPool = isDevilAdvocate
          ? [
              'A gente já passou por esse ponto agora há pouco, e eu ouvi bem o que você trouxe. Pra não ficar andando em círculos, quer tentar outro ângulo mais forte?',
              'Esse mesmo argumento já apareceu antes na conversa e ficou registrado! Qual outro motivo diferente você ainda usa pra defender seu lado?',
            ]
          : [
              'A gente já conversou sobre esse mesmo ponto há pouco! Eu entendo por que ele pesa pra você, mas pra nossa conversa render mais: tem algum outro ponto que você ainda queria testar?',
              'Boa, você voltou num ponto que já trouxemos agora pouco! Deixando esse de lado por um instante, qual outro lado dessa conversa mais te chama atenção?',
            ];
        return {
          kind: 'repeat_user',
          replies: repeatPool,
          contextNote: 'O usuário repetiu um argumento que já havia apresentado antes. Reconheça com educação que esse ponto já foi tratado e convide um novo ângulo.',
        };
      }
    }
  }

  return null;
}


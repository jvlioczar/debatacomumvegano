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
];

export function detectConversationCallback(transcript, currentUserMessage, { isDevilAdvocate = false } = {}) {
  const prevUserNorms = transcript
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
  if (/\b(sem paciencia|cansado disso|deixa quieto|para com isso|que saco|irritante|chato demais|chega)\b/.test(norm)) {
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

// Fechamento memorável nos últimos 20s lembrando o que o próprio usuário trouxe
export function buildClosingSummary({ transcript, isDevilAdvocate, topic }) {
  const lastSubstantive = [...transcript]
    .reverse()
    .find((t) => t.speaker === 'YOU' && t.text && t.text.trim().length >= 12);
  const snippet = lastSubstantive
    ? lastSubstantive.text.trim().slice(0, 68).replace(/[.,;!?]+$/, '')
    : '';
  if (isDevilAdvocate) {
    return snippet
      ? `Pra fechar nossa rodada sobre "${topic}": você trouxe um ponto forte ao falar "${snippet}". Em uma frase final, qual é o argumento mais importante que você quer deixar?`
      : `Pra fechar nossa rodada sobre "${topic}": qual é a sua frase final mais forte pra me convencer?`;
  }
  return snippet
    ? `Fechando com respeito: eu ouvi bem seu ponto sobre "${snippet}". No fim, fica uma única pergunta pra levar pro dia a dia: se hoje dá pra comer bem sem causar dor, o que impede o primeiro passo?`
    : `Fechando nossa conversa sobre "${topic}": se hoje existe comida gostosa e acessível sem machucar ninguém, o que ainda impediria tentar uma mudança pequena?`;
}

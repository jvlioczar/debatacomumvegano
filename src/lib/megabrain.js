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
const DISAGREE_GUARD_RE = /\b(nao concordo|discordo|nao faz sentido|nao tem razao|nao e verdade|nao e bem assim|nao acho|nunca concordei|nada a ver|claro que nao|de jeito nenhum|nao me convenceu|nao ta certo|mentira|errado|bobagem|falso|nao acredito|duvido)\b/;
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
  const norm = normMB(currentUserMessage);
  if (!norm || norm.length < 4) return null;
  if (SARCASM_RE.test(norm)) return null;

  const hasDisagree = DISAGREE_GUARD_RE.test(norm);
  const hasExplicitAgree = !hasDisagree && EXPLICIT_AGREE_RE.test(norm);
  const hasContrast = CONTRAST_PIVOT_RE.test(norm);
  const userTokens = tokenizeForEcho(norm);

  // Ignora respostas que perguntam "quem ganhou" ou "repete a pergunta".
  if (/\b(quem ganhou|repete|repita|qual foi a pergunta|oi |ola |bom dia|boa tarde|boa noite)\b/.test(norm)) {
    return null;
  }

  // 1. Verifica se a pessoa repetiu um argumento que a própria IA já trouxe.
  if (!hasDisagree && !hasContrast && userTokens.length >= 3) {
    const aiRows = [...transcript]
      .filter((t) => t.speaker === 'GEMINI' && t.text)
      .reverse()
      .slice(0, 6);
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

  // 3. Usuário repetiu um argumento que ele mesmo já trouxe antes na rodada.
  if (!hasDisagree && !hasContrast && userTokens.length >= 3) {
    const prevUserRows = [...transcript]
      .filter((t) => t.speaker === 'YOU' && t.text)
      .reverse()
      .slice(0, 6);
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


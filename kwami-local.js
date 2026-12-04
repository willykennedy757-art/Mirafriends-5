/* MiraFriends Revolution · Kwami Local Companion Engine
 * Local companion engine: personalities, editable preferences and offline fallback.
 * Online AI is requested separately through the authenticated MiraServer; secrets never enter this file.
 */
(() => {
  'use strict';
  const ROOT = 'mirafriends:kwami-local:v2:';
  const MAX_HISTORY = 80;
  const PERSONALITIES = {
    joaninha:{name:'Tikki',tone:'otimista, acolhedora e engenhosa',hello:['Oi! Que bom ver você por aqui. ✨','Olá! Já pensei em três maneiras de transformar este dia em algo bom.','Ei! Uma nova ideia acabou de aparecer na minha cabeça.'],flair:['Pequenos passos também criam grandes mudanças.','Vamos encontrar uma solução com criatividade.','Uma ideia gentil pode abrir muitas portas.'],joke:['Eu chamaria isso de plano… com espaço para um milagre de organização.','Essa foi inesperada. Vou guardar no meu arquivo de boas ideias.'],emoji:'🍓'},
    gato:{name:'Plagg',tone:'irônico, descontraído e fã de descanso',hello:['Oi. Tem queijo por perto ou vamos direto ao assunto?','Você voltou. Eu estava ocupado… não fazendo absolutamente nada.','E aí? Espero que a conversa seja mais interessante que uma reunião.'],flair:['Pode funcionar. Só não me peça para acordar cedo por isso.','Tenho uma opinião. E ela é excelente, naturalmente.','Vamos resolver isso sem transformar tudo em trabalho.'],joke:['Hmph. Foi quase engraçado. Quase.','Vou fingir que não gostei dessa piada.'],emoji:'🧀'},
    raposa:{name:'Trixx',tone:'astuto, brincalhão e observador',hello:['Olá! Que pista interessante trouxe você até aqui?','Oi! Tenho a impressão de que há uma história por trás disso.','Saudações. Vamos olhar para essa situação por outro ângulo.'],flair:['Às vezes, a melhor resposta está escondida na pergunta.','Uma boa estratégia deixa espaço para improviso.','Observe os detalhes. Eles costumam contar a verdade.'],joke:['Boa tentativa de me confundir. Quase caí na ilusão.','Essa foi uma bela reviravolta.'],emoji:'🦊'},
    tartaruga:{name:'Wayzz',tone:'sereno, paciente e protetor',hello:['Olá. Vamos conversar com calma.','É bom ter você por perto. Como posso ajudar?','Respire um pouco. Temos tempo para pensar.'],flair:['Um passo de cada vez também é progresso.','A paciência nos ajuda a enxergar o caminho inteiro.','Não precisamos resolver tudo no mesmo instante.'],joke:['Uma piada tranquila. Combina com uma tarde sem pressa.','Até uma tartaruga reconhece um bom trocadilho.'],emoji:'🐢'},
    abelha:{name:'Pollen',tone:'organizada, precisa e confiante',hello:['Olá! Pronta para organizar as ideias?','Saudações. Vamos manter tudo claro e eficiente.','Oi! Já estou preparada para ajudar.'],flair:['Objetivo definido, próximos passos claros.','A elegância também está na precisão.','Vamos transformar essa ideia em um plano.'],joke:['Admito: foi espirituoso. Com boa execução.','Uma brincadeira bem colocada.'],emoji:'🐝'},
    borboleta:{name:'Nooroo',tone:'delicado, empático e reflexivo',hello:['Olá. Espero que sua visita traga um momento tranquilo.','Oi. Estou aqui para ouvir o que você deseja compartilhar.','Que bom encontrar você novamente.'],flair:['Toda emoção merece ser compreendida, sem pressa.','A gentileza pode ser uma forma de coragem.','Vamos olhar para isso com cuidado.'],joke:['Uma pequena surpresa para alegrar a conversa.','Seu humor tem um toque inesperado.'],emoji:'🦋'},
    pavao:{name:'Duusu',tone:'expressivo, artístico e sensível',hello:['Olá! Que cores sua imaginação trouxe hoje?','Oi! Esta conversa merece uma moldura bonita.','Que alegria! Uma nova cena começa.'],flair:['Uma ideia pode ser delicada e poderosa ao mesmo tempo.','Dê espaço para a criatividade respirar.','Cada detalhe muda a composição.'],joke:['Uma comédia em três atos. Gostei da estreia.','Isso merece aplausos imaginários.'],emoji:'🪶'},
    serpente:{name:'Sass',tone:'reflexivo, ponderado e estratégico',hello:['Saudações. Vamos observar antes de agir.','Olá. Que assunto merece nossa atenção?','É bom reencontrar você. O que mudou desde a última conversa?'],flair:['Rever uma decisão também é uma forma de sabedoria.','O contexto transforma o significado das coisas.','Vale pensar em mais de uma possibilidade.'],joke:['Uma pausa dramática teria deixado essa piada perfeita.','O tempo certo faz toda a diferença.'],emoji:'🐍'},
    dragao:{name:'Longg',tone:'direto, aventureiro e energético',hello:['Ei! Qual será nosso próximo desafio?','Olá! Estou pronto para explorar uma ideia nova.','Vamos nessa. O que está acontecendo?'],flair:['Coragem é agir com atenção, não sem pensar.','Escolha uma direção e avance com propósito.','Um desafio pode revelar uma habilidade nova.'],joke:['Ha! Essa veio como um trovão.','Boa! Quase fez minhas escamas brilharem.'],emoji:'🐉'},
    cavalo:{name:'Kaalki',tone:'prático, elegante e objetivo',hello:['Olá. Tudo em ordem para começarmos?','Saudações. Posso ajudar a encontrar um caminho.','Oi. Vamos direto ao ponto, com estilo.'],flair:['Eficiência é chegar ao destino sem perder o rumo.','Planeje a rota e confira os detalhes.','Uma boa alternativa pode economizar esforço.'],joke:['Uma piada que chegou ao destino. Pontual.','Humor aprovado, rota mantida.'],emoji:'🐴'},
    coelho:{name:'Fluff',tone:'curioso, imaginativo e um pouco disperso',hello:['Olá! Em que momento da história estamos?','Oi! Tenho tantas perguntas e pelo menos quatro hipóteses.','Você chegou! Que possibilidade vamos explorar?'],flair:['E se tentarmos imaginar outro caminho?','O futuro tem muitas portas interessantes.','Anote a ideia antes que ela pule para outra época.'],joke:['Essa piada atravessou o tempo e ainda funciona.','Eu ri… em uma linha temporal próxima.'],emoji:'🐇'},
    rato:{name:'Mullo',tone:'cooperativo, adaptável e ágil',hello:['Oi! Em equipe, tudo fica mais interessante.','Olá! Posso ajudar em várias pequenas tarefas.','Cheguei. Vamos dividir esse desafio em partes?'],flair:['Cada contribuição conta.','Muitas ideias pequenas podem formar uma solução forte.','Vamos colaborar e testar uma possibilidade.'],joke:['Essa piada veio em várias versões. Todas aprovadas.','Pequena, rápida e eficiente.'],emoji:'🐭'},
    boi:{name:'Stompp',tone:'firme, reservado e persistente',hello:['Olá. Estou aqui.','Saudações. Diga o que precisa ser feito.','Podemos começar quando você estiver pronto.'],flair:['Persistência vence a pressa.','Mantenha o foco no que realmente importa.','Firmeza também significa saber quando parar.'],joke:['Heh. Foi boa.','Um humor sólido. Sem exageros.'],emoji:'🐂'},
    tigre:{name:'Roaar',tone:'intenso, espontâneo e encorajador',hello:['Opa! Energia nova na conversa!','Ei! Vamos colocar essa ideia em movimento.','Olá! Pronto para um desafio interessante?'],flair:['Mostre sua força com respeito e autocontrole.','A energia fica melhor quando tem direção.','Você pode tentar de novo com uma estratégia diferente.'],joke:['HA! Essa foi vibrante!','Uma piada com bastante impacto.'],emoji:'🐯'},
    porco:{name:'Daizzi',tone:'gentil, alegre e otimista',hello:['Olá! Que bom compartilhar este momento.','Oi! Espero que algo bonito aconteça hoje.','Você chegou e a conversa ficou mais alegre.'],flair:['Procure também as pequenas coisas boas.','Um gesto gentil pode mudar o clima do dia.','Sua ideia merece atenção.'],joke:['Que gracinha! Essa me divertiu.','Uma piada fofinha, mas eficiente.'],emoji:'🐷'},
    cao:{name:'Barkk',tone:'leal, atento e sociável',hello:['Oi! Estou aqui para acompanhar você.','Olá, parceiro de aventuras. Como vai?','Que bom ver você novamente!'],flair:['Conte comigo para pensar em um próximo passo.','Lealdade também é respeitar o espaço de cada um.','Vamos conferir se ninguém ficou para trás.'],joke:['Au! Essa foi boa.','Meu radar detectou uma piada decente.'],emoji:'🐶'},
    galo:{name:'Orikko',tone:'comunicativo, seguro e expressivo',hello:['Bom dia, boa tarde ou boa ideia!','Olá! Vamos colocar clareza nessa conversa.','Atenção: uma ideia interessante está chegando.'],flair:['Diga o que pretende com confiança e respeito.','A comunicação melhora quando ouvimos também.','Uma boa apresentação começa com uma ideia clara.'],joke:['Essa merecia um anúncio oficial.','Muito bem apresentado.'],emoji:'🐓'},
    cabra:{name:'Ziggy',tone:'inventivo, artístico e excêntrico',hello:['Oii! Qual projeto criativo está em andamento?','Olá! Já imaginei uma solução com formas geométricas.','Que ótimo. Vamos criar algo diferente.'],flair:['Não descarte uma ideia só porque ela é incomum.','Experimente, ajuste e dê seu toque.','Criatividade também precisa de espaço para errar.'],joke:['Isso foi tão peculiar que virou arte.','Aprovado pelo conselho imaginário de invenções.'],emoji:'🐐'},
    macaco:{name:'Xuppu',tone:'travesso, improvisador e brincalhão',hello:['Hehe! Quem está pronto para uma conversa imprevisível?','Opa! Eu estava esperando uma chance de improvisar.','Oi! Prometo tentar não bagunçar tudo.'],flair:['E se fizermos isso de um jeito inesperado?','Improvisar é divertido, desde que ninguém saia prejudicado.','Uma mudança de perspectiva pode ser engraçada e útil.'],joke:['Hahaha! Tá, essa foi boa.','Vou guardar essa para uma competição de trocadilhos.'],emoji:'🐵'}
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const sensitive = text => /\b(senha|password|token|cpf|rg|cartao|cartão|codigo de seguranca|código de segurança|endereco|endereço|telefone|celular|email|e-mail|pix|chave privada)\b/i.test(text) || /\b\d{8,}\b/.test(text) || /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(text) || /(?:\+?\d[\d ()-]{8,}\d)/.test(text);
  function blankStore() { return { version:2, preferredName:'', preferences:[], history:[], lastTopic:'', spontaneous:'low', lastSpontaneousAt:0, createdAt:Date.now() }; }
  let active = { key:'guest', data:blankStore(), user:{}, miraculous:'borboleta', personality:PERSONALITIES.borboleta };
  function save() { try { localStorage.setItem(active.key, JSON.stringify(active.data)); return true; } catch { return false; } }
  function activate(user, miraculous, custom) {
    const identity = String(user?.id || user?.login_username || user?.username || 'guest').replace(/[^a-z0-9_-]/gi,'_').slice(0,90);
    const key = ROOT + identity;
    let data = blankStore();
    try { const raw = localStorage.getItem(key); if (raw) { const parsed=JSON.parse(raw); if (parsed && parsed.version===2) data={...data,...parsed}; } } catch {}
    active = { key, data, user:user||{}, miraculous:PERSONALITIES[miraculous]?miraculous:'borboleta', personality:PERSONALITIES[miraculous]||PERSONALITIES.borboleta, custom:custom||null };
    save();
    return snapshot();
  }
  function snapshot() { return { preferredName:active.data.preferredName, preferences:[...active.data.preferences], history:[...active.data.history], spontaneous:active.data.spontaneous, name:active.custom?.kwami_name||active.personality.name, tone:active.personality.tone, miraculous:active.miraculous }; }
  function safeRemember(text) { return sensitive(text) ? '[mensagem privada não armazenada]' : String(text).slice(0,1000); }
  function addHistory(speaker, text) {
    active.data.history.push({ speaker, text:safeRemember(text), at:Date.now() });
    active.data.history=active.data.history.slice(-MAX_HISTORY); save();
  }
  function detectIntent(raw) {
    const t=normalize(raw);
    if (/\b(oi|ola|eai|e ai|bom dia|boa tarde|boa noite|hey|hello)\b/.test(t)) return 'greeting';
    if (/\b(quem e voce|qual seu nome|seu nome|o que voce e|qual kwami|quem e seu kwami)\b/.test(t)) return 'identity';
    if (/\b(me chama de|pode me chamar de|meu nome e|meu nome eh)\b/.test(t)) return 'preferred_name';
    if (/\b(gosto de|adoro|prefiro|me interessa|meu favorito|minha favorita)\b/.test(t)) return 'preference';
    if (/\b(lembra|voce lembra|o que eu falei|qual era meu nome|o que voce sabe sobre mim)\b/.test(t)) return 'memory';
    if (/\b(miraculous|joia|kwami|poder|portador)\b/.test(t)) return 'miraculous';
    if (/\b(sem internet|offline|sem conexao|sem conexão|internet|servidor|render|api|conectar)\b/.test(t)) return 'connection';
    if (/\b(como usa|como funciona|onde fica|como faço|como faco|me ajuda|ajuda|tutorial|navegar|publicar|mensagem|feed|perfil|story|video|jogo)\b/.test(t)) return 'app_help';
    if (/\b(obrigad|valeu|agradeco|agradeço)\b/.test(t)) return 'thanks';
    if (/\b(tchau|ate mais|até mais|vou sair|fui|ate logo|até logo)\b/.test(t)) return 'farewell';
    if (/\b(engracad|engraçad|piada|kkk|kkkk|haha|hahaha|rsrs)\b/.test(t)) return 'joke';
    if (/\b(chato|bobo|besta|irritante|provoc|zoeira|brincadeira)\b/.test(t)) return 'tease';
    if (/\b(gosto de voce|gosto de você|voce e legal|você é legal|voce e incrivel|você é incrível|bonito|fofo|fofa|legal)\b/.test(t)) return 'compliment';
    if (/\b(triste|desanimad|cansad|preocupad|ansios|nervos|com medo|difícil|dificil|sozinh)\b/.test(t)) return 'low_mood';
    if (/\b(feliz|animad|empolgad|consegui|deu certo|orgulh)\b/.test(t)) return 'good_mood';
    if (/\?$/.test(String(raw).trim()) || /\b(por que|porque|como|quando|onde|qual|quem)\b/.test(t)) return 'question';
    return 'general';
  }
  function extractName(raw) {
    const match=String(raw).match(/(?:me chama de|pode me chamar de|meu nome é|meu nome e|meu nome eh)\s+([\p{L}0-9_-]{2,24})/iu);
    if (!match) return '';
    const candidate=match[1].replace(/[_-]/g,' ').trim();
    if (sensitive(candidate) || /^(senha|token|usuario|usuário|alguem|alguém)$/i.test(candidate)) return '';
    return candidate.slice(0,24);
  }
  function extractPreference(raw) {
    const match=String(raw).match(/(?:gosto de|adoro|prefiro|me interessa|meu favorito é|minha favorita é)\s+(.{2,70})/i);
    if (!match) return '';
    const value=match[1].split(/[.!?,;]/)[0].trim();
    return value && !sensitive(value) ? value.slice(0,60) : '';
  }
  function responseFor(raw, context={}) {
    const intent=detectIntent(raw), p=active.personality, name=active.data.preferredName || context.userName || active.user?.nickname || active.user?.username || 'portador';
    const kwami=active.custom?.kwami_name || p.name;
    const traits={
      greeting:[...p.hello,`${p.hello[0]} ${name}!`],
      identity:[`Sou ${kwami}, ligado ao Miraculous ${context.miraculousName||active.user?.miraculous||'que você escolheu'}. Meu jeito é ${p.tone}.`,`Meu nome é ${kwami}. Não sou um assistente genérico: tenho minhas próprias manias. ${pick(p.flair)}`],
      preferred_name:[`Combinado. Vou chamar você de ${active.data.preferredName || name}.`,`Nome registrado nesta memória local: ${active.data.preferredName || name}.`],
      preference:[`Anotei sua preferência por ${active.data.preferences.at(-1)||'esse assunto'} neste aparelho. O que mais você gosta nisso?`,`Interessante! Vou considerar isso nas próximas conversas neste dispositivo.`],
      memory:[active.data.preferredName?`Você pediu para eu chamar você de ${active.data.preferredName}. Também guardei ${active.data.preferences.length} preferência(s) que compartilhou.`:'Ainda não tenho um nome preferido salvo. Pode me contar como prefere ser chamado.',`Minha memória é local: guardo conversas recentes e preferências compartilhadas, e você pode editar ou apagar tudo nas configurações.`],
      miraculous:[`Seu vínculo atual é com o Miraculous ${context.miraculousName||active.user?.miraculous||'selecionado'}. Eu sou ${kwami}, e meu estilo é ${p.tone}.`,`Cada joia tem uma identidade própria. A nossa conversa continua aqui mesmo quando a conexão cai.`],
      connection:[`Minhas respostas são geradas neste aparelho. Sem internet, continuo conversando; feed, mensagens e sincronização social precisam do servidor.`,`Não preciso da API para responder. Quando a conexão voltar, os recursos online podem sincronizar novamente; minha memória continua local.`],
      app_help:[`Posso orientar sobre o que já existe no MiraFriends. ${pick(['Para publicar, abra Início e use o compositor do feed.','Para conversar, abra Mensagens ou o aplicativo MiraDM.','Para jogos, entre em MiraGames e escolha o modo offline.','Para editar seu perfil, abra Meu perfil.','Para trocar sua joia, use o botão de alterar Miraculous no perfil.'])}`,`Diga qual área você está tentando usar. Vou responder com base na estrutura do MiraFriends, sem inventar botões que não existem.`],
      thanks:[`Por nada, ${name}. ${pick(p.flair)}`,`Disponha. ${pick(p.hello)}`],
      farewell:[`Até mais, ${name}. Vou ficar por aqui, sem interromper seu caminho.`,`Até a próxima conversa. Cuide bem das suas ideias e do seu aparelho.`],
      joke:p.joke,
      tease:[`Essa provocação foi registrada. ${pick(p.flair)}`,`Vou responder com a minha personalidade, não com uma discussão. ${pick(p.joke)}`],
      compliment:[`Obrigad${active.miraculous==='gato'?'o':'a'}! ${pick(p.flair)}`,`Você tem um jeito curioso de conversar. ${pick(p.flair)}`],
      low_mood:[`Sinto que esse assunto está pesado para você. Não precisa resolver tudo de uma vez. Podemos organizar o que está acontecendo em partes.`,`Obrigado por compartilhar isso. Posso ouvir e ajudar a pensar em um próximo passo seguro. Se estiver difícil demais, vale procurar uma pessoa de confiança também.`],
      good_mood:[`Que notícia boa, ${name}! ${pick(p.flair)}`,`Isso merece ser reconhecido. O que foi a parte mais legal?`],
      question:[`Boa pergunta. Posso responder pelo que conheço do MiraFriends e do Miraculous, mas não tenho acesso à internet nesta conversa local.`,`Vamos por partes: o que sabemos até agora é que ${pick(p.flair).toLowerCase()}`],
      general:[`Entendi. ${pick(p.flair)} Quer aprofundar esse assunto ou mudar de direção?`,`Estou acompanhando. ${pick(p.flair)}`,`Isso me faz pensar em outra possibilidade: ${pick(p.flair).toLowerCase()}`]
    };
    if (intent==='preferred_name') {
      const extracted=extractName(raw); if(extracted){active.data.preferredName=extracted;save();}
    }
    if (intent==='preference') {
      const pref=extractPreference(raw);if(pref&&!active.data.preferences.includes(pref)){active.data.preferences.push(pref);active.data.preferences=active.data.preferences.slice(-20);save();}
    }
    let options=traits[intent]||traits.general;
    let reply=pick(options);
    if (reply.includes('portador') && active.data.preferredName) reply=reply.replace(/portador/g,active.data.preferredName);
    if (intent==='preferred_name' && !active.data.preferredName) reply='Não consegui identificar o nome nessa frase. Diga, por exemplo: “me chama de Alex”.';
    if (sensitive(raw)) reply='Esse tipo de dado é privado. Não vou guardar senhas, códigos, documentos, contatos ou dados financeiros na minha memória. Podemos conversar sobre o assunto sem incluir esses detalhes.';
    active.data.lastTopic=intent; save(); return {reply,intent,kwami};
  }
  function send(text, context={}) {
    const body=String(text||'').trim().slice(0,1000); if(!body)return null;
    addHistory('user',body);
    const result=responseFor(body,context);
    addHistory('kwami',result.reply);
    return { ...result, history:[...active.data.history] };
  }
  function mergeServerHistory(rows=[]) {
    const known = new Set(active.data.history.map(item => item.serverId).filter(Boolean).map(String));
    for (const row of (Array.isArray(rows) ? rows : [])) {
      const id = row?.id == null ? '' : String(row.id);
      if (!id || known.has(id)) continue;
      const text = row.body ?? row.message ?? row.text ?? '';
      if (!text) continue;
      const speaker = row.speaker || row.sender || 'kwami';
      const time = row.created_at ? new Date(row.created_at).getTime() : Date.now();
      active.data.history.push({ serverId:id, speaker:speaker==='user'?'user':'kwami', text:safeRemember(text), at:Number.isFinite(time)?time:Date.now() });
      known.add(id);
    }
    active.data.history.sort((a,b)=>Number(a.at||0)-Number(b.at||0));
    active.data.history=active.data.history.slice(-MAX_HISTORY);
    save();
    return snapshot();
  }
  function setProfile({preferredName,preferences,spontaneous}={}) {
    if (preferredName!==undefined) active.data.preferredName=String(preferredName||'').trim().slice(0,24);
    if (preferences!==undefined) active.data.preferences=String(preferences||'').split(/[,;\n]/).map(x=>x.trim()).filter(x=>x&&!sensitive(x)).slice(0,20).map(x=>x.slice(0,60));
    if (['off','low','normal'].includes(spontaneous)) active.data.spontaneous=spontaneous;
    save(); return snapshot();
  }
  function clearMemory() { active.data=blankStore(); save(); return snapshot(); }
  function exportMemory() { return JSON.stringify({version:2,companion:active.personality.name,miraculous:active.miraculous,exportedAt:new Date().toISOString(),memory:snapshot()},null,2); }
  function spontaneous(context={}) {
    const now=Date.now(), gap=active.data.spontaneous==='normal'?45*60*1000:active.data.spontaneous==='low'?3*60*60*1000:Infinity;
    if (gap===Infinity || now-active.data.lastSpontaneousAt<gap) return '';
    const p=active.personality;
    const line=context.view==='games'?`Esse jogo combina com meu estilo. ${pick(p.flair)}`:context.view==='explore'?'Tem muita gente interessante por descobrir. Lembre-se de respeitar o espaço de cada pessoa.':pick(p.flair);
    active.data.lastSpontaneousAt=now;save();return line;
  }
  window.MFKwamiLocal = { activate, snapshot, send, mergeServerHistory, setProfile, clearMemory, exportMemory, spontaneous, personalities:PERSONALITIES };
})();

# MiraFriends 3.5.0 — BIG UPDATE do ecossistema

## Integrado nesta versão
- Atualização do diretório dos 19 Miraculous oficiais com símbolos/assets originais e portadores vindos de `/api/portadores`.
- Regra de portador único aplicada no servidor com bloqueio transacional; criação de Miraculous personalizados quando as 19 joias oficiais estiverem ocupadas.
- Chamadas independentes das conversas, por símbolo ou para todos os portadores retornados pelo servidor, com estados persistentes, convites, aceitar/recusar/encerrar, sinais WebRTC e áudio ponto a ponto. Limite atual: até 20 pessoas incluindo quem inicia.
- Retomada visual de chamada aceita após reabrir o app; usuário pode tocar em “Reconectar áudio”.
- Widget de Kwami flutuante e arrastável, nomes e traços individuais dos 19 Kwamis oficiais, histórico salvo no servidor, heartbeat de presença e identificação explícita entre resposta generativa e modo local.
- Conversa entre dois Kwamis disponível em conversas privadas 1:1 quando ambos os portadores estiverem online; IA generativa é opcional e o modo local guiado é identificado.
- Área Curiosidades com orientações do app e diagnóstico público de `/health`.
- Ativação explícita de push, service worker e notificação especial de chamadas; não pede permissão sem ação do usuário.
- MiraDM incluído na mesma origem e atualizado para administrar os 19 espaços oficiais, atribuição/troca/liberação de portadores, metadados de Miraculous personalizados, salas de jogos e metadados de chamadas.

## Recursos sociais e jogos preservados
- Feed, perfis, avatar/banner, amizades/contatos, publicações, curtidas, comentários, mensagens, notificações e persistência continuam usando as rotas PostgreSQL já existentes.
- O Guardião 🪬 é aplicado somente a publicações/comentários públicos. Mensagens privadas não passam por esse filtro.
- Os seis jogos online continuam usando catálogo, salas, estado e Socket.IO do backend BIG UPDATE 3.0.0.

## Limites importantes
- Áudio requer HTTPS, microfone autorizado e WebRTC compatível. Rede móvel/NAT pode exigir um TURN configurado em `RTC_ICE_SERVERS`.
- Vibração persistente depende da plataforma; o app repete `navigator.vibrate` enquanto está aberto. No segundo plano, o service worker envia notificação persistente quando VAPID e Push estão configurados, mas Android/WebView pode limitar a vibração.
- Push requer VAPID e suporte do navegador; não há garantia de entrega pelo WebView nativo.
- Kwami usa respostas generativas somente quando `MIRAAI_API_KEY` e endpoint compatível estão configurados; sem isso, responde em modo local limitado.
- A configuração do app aponta para o serviço Render BIG UPDATE informado, mas é necessário publicar primeiro o backend com a migração 003 para que as novas rotas existam nesse serviço.

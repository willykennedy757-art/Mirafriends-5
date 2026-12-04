# APP_BACKLOG_4.3 — funcionalidades ainda pendentes nas interfaces

Este documento não é uma lista de coisas que o servidor “já fez”. Ele separa as rotas reais que já existem das partes visuais/cliente que ainda precisam ser construídas e testadas. A tela de login/cadastro e a seleção dos 19 Miraculous foram mantidas e conferidas nesta revisão.

## MiraFriends — pendências de interface

1. **Backup de conta `.mirafriends`**: criar exportador/importador no cliente, criptografia AES-GCM com senha escolhida pelo titular, verificação de integridade, botão “Exportar minha conta” nas configurações e no cadastro, seleção do arquivo e a tela “Encontramos um backup da sua conta. Deseja restaurar seus dados?” com “Restaurar backup” e “Fazer isso depois”. O servidor já oferece `/api/account/backup/export` e `/api/account/backup/import`; o cliente ainda não gera nem abre o arquivo criptografado. O servidor mantém snapshot de seguidores recebidos, sem forçar outras contas a seguir novamente.
2. **Fotos, GIFs e vídeos em avatar/banner**: ampliar os seletores e prévias do editor de perfil. O HTML atual aceita apenas imagem PNG/JPEG/WebP. A API agora aceita imagens/GIFs e vídeos MP4/WebM em avatar/banner e o servidor remove a faixa de áudio dos vídeos com FFmpeg.
3. **Presença de outras pessoas**: conectar os componentes de perfil, pesquisa, sugestões e conversas a `/api/users/:id/presence` e aos eventos Socket.IO `presence:update`, distinguindo online/offline de “digitando”. O backend tem heartbeat, presença Socket.IO e eventos de digitação separados; a tela ainda não exibe o estado completo.
4. **Chamadas de vídeo**: o app atual possui fluxo WebRTC de áudio. Criar UI de vídeo, prévia de câmera, aceitar/recusar, alternar câmera, silenciar microfone, desligar câmera, encerrar e reconectar. A API oferece sinalização e aceita `call_type=video`, mas não transporta mídia; TURN real é dependência externa.
5. **Stories e mídia**: UI já aceita fotos/vídeos em Stories e exibe duração de 24h. Adicionar visual de expiração/contador e testar upload de arquivo real em Safari/iOS e WebView Android.
6. **Push**: o botão “Ativar notificações no aparelho” já existe e o app reinscreve quando a permissão já foi concedida. Melhorar estados “não permitido”, “VAPID não configurado”, “inscrito” e botão de teste. A permissão do navegador/SO não pode ser forçada por código; precisa de ação e autorização do usuário.
7. **PWA iPhone**: manifesto, Service Worker, ícones e meta tags estão no pacote. Ainda precisa de teste em iPhone/Safari físico (instalação, standalone, safe areas, upload, push e ciclo offline/online). Não é IPA.

## MiraDM — pendências de interface

1. **Central de Contas Oficiais**: criar aba própria no painel com lista, busca, criação, edição, desativação/reativação, avatar/banner/biografia e seletor de conta ativa. Ao selecionar, chamar `/api/admin/official-accounts/:id/session`, trocar o token de contexto sem alterar o token administrativo e oferecer um “Voltar à conta administrativa”. A API de listar/criar/editar/desativar/reativar/sessão delegada já existe; o painel visual de troca ainda não existe.
2. **Painel administrativo completo**: exibir todos os campos já retornados por `/api/admin/overview`: online/offline, mensagens, contas suspensas/banidas, contas oficiais, dispositivos Push, Stories ativos, salas/jogos e chamadas; acrescentar indicadores reais de banco/Push/servidor. O painel atual já exibe parte das estatísticas e inclui usuários, denúncias, etiquetas, Miraculous, jogos, chamadas e auditoria.
3. **Mensagens multimídia**: o cliente permite texto, imagem e selecionar arquivos de áudio. Adicionar GIF e vídeo no seletor, gravação de áudio com MediaRecorder (permissão explícita), prévia, envio/cancelamento e reprodução adequada.
4. **Editar/excluir mensagens**: criar menus por mensagem para editar e apagar só para mim/para todos, respeitando a janela e permissões retornadas pela API. O backend tem PATCH/DELETE e histórico por conversa; o cliente ainda não mostra os controles.
5. **Tempo real**: trocar polling como mecanismo principal por Socket.IO (watch da conversa, evento de nova mensagem, edição, exclusão, digitação e reconexão). Polling pode permanecer como fallback.
6. **Chamadas no MiraDM**: ligar interface de chamadas WebRTC de voz e vídeo, permissões, controles de câmera/microfone e sinalização. A API oferece signaling/STUN e TURN por configuração; mídia real depende do navegador, rede e servidor TURN.
7. **Sessão de conta oficial**: manter o painel administrativo autenticado em sessão independente; os tokens administrativos e de mensagens já usam espaços de armazenamento distintos. A troca para perfis oficiais ainda está pendente.

## Recursos preservados/conferidos no cliente atual

- Login: usuário + senha (sem e-mail).
- Cadastro: usuário + senha + apelido.
- Grade dos 19 Miraculous e prévia do símbolo/Kwami.
- Perfil/feed, Stories, publicações, comentários, sugestões, denúncias, MiraGames, eventos, mensagens, notificações e chamadas de voz existentes.
- Etiquetas oficiais com símbolos: ADM do app ✦, Influencer ◈, Famoso ★, Criador do app ✧.

As pendências acima não devem ser marcadas como concluídas até existir UI funcional e testes de dispositivo.

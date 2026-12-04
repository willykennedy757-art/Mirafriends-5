# Changelog — MiraFriends Revolution 4.4.0

## Backend API 3.0.0

- Backup de conta autenticado, cifrado no cliente, verificação de integridade, restauração transacional e referências idempotentes.
- Denúncias únicas por denunciante, moderação de denúncia válida/inválida, suspensão temporária revisável e banimento/desbanimento manual auditado.
- Central de Contas Oficiais com CRUD lógico, perfil/mídia/bio, sessão delegada por tempo limitado e auditoria.
- Dashboard com contagens de contas, online/offline, publicações, mensagens, denúncias, suspensões, banimentos, oficiais, push, Stories, chamadas e estado do banco.
- Stories com expiração de 24h e limpeza agendada no servidor.
- Edição/exclusão de publicações, comentários e mensagens com validação de propriedade/papel.
- Fotos, GIFs e vídeos; avatar/banner em vídeo são transcodificados silenciosamente via FFmpeg e não retêm áudio.
- Mensagens com imagem/GIF/vídeo/áudio, mídia privada, MediaRecorder no MiraDM, histórico e sincronização Socket.IO com fallback de polling.
- Chamadas de voz/vídeo 1:1 e Miraculous multiportador com WebRTC, signaling, controles e estado de chamadas perdidas.
- Presença online/offline via heartbeat/socket e evento de digitação separado.
- Web Push via web-push/VAPID, inscrições por dispositivo, envio e remoção de inscrições inválidas.
- Etiquetas oficiais com símbolos: ADM do app ✦, Influencer ◈, Famoso ★, Criador do app ✧.
- Conta privada: solicitação para seguir, estado “Solicitação enviada” e UI para aceitar/recusar na página de Notificações.

## Clientes

- Mantida a tela de login com usuário e senha e cadastro com usuário, senha e apelido; não existe campo de e-mail.
- Seleção dos 19 Miraculous com prévia de símbolo/Kwami.
- MiraFriends e MiraDM permanecem clientes separados; o MiraDM tem sessões locais separadas para mensagens e Admin.
- PWA só do MiraFriends, com manifest, ícones iOS, safe areas e Service Worker versionado.

## Pendências externas

- Aplicação e validação das migrações no PostgreSQL de produção.
- Chaves VAPID e teste de Push real em aparelhos.
- TURN para redes restritas e teste de chamadas entre redes.
- Importação no AppMint e testes em Android WebView.
- Instalação/testes em Safari/iPhone físico.
- Carga/escala e restauração em cópia de homologação.

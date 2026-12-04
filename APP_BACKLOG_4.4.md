# Backlog real de validação — MiraFriends Revolution 4.4.0

As funções de produto descritas em `CHANGELOG_4.4.0.md` estão presentes no código do cliente e/ou API. Este documento não deve ser lido como prova de teste de produção. Os itens abaixo dependem de publicação/serviços/aparelhos reais.

## Necessário antes de declarar 100% validado

1. Aplicar as migrações no PostgreSQL compartilhado em janela controlada e verificar todas as constraints/índices existentes. O ambiente desta construção não possui acesso ao banco de produção.
2. No Render, configurar `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT`; então testar push recebido em Android real, app WebView/AppMint e iPhone PWA instalado pela Tela de Início.
3. Configurar um serviço TURN confiável em `TURN_SERVERS_JSON` e testar chamadas de voz/vídeo entre redes móveis/Wi-Fi diferentes. Sem TURN, STUN pode falhar em redes restritas.
4. Importar os ZIPs no AppMint e testar câmera, microfone, gravação MediaRecorder, seleção de arquivos e execução em WebView Android. O código foi testado em Chromium com APIs simuladas; a validação de runtime do AppMint ainda depende do ambiente externo.
5. Publicar `iPhone_PWA/` por HTTPS e testar Safari no iPhone real: instalação, safe areas, upload, chamadas e push. Não foi usado iPhone físico nesta construção.
6. Fazer teste de carga/limites de mídia e backup com cópia de homologação do banco; a restauração `.mirafriends` tem limites explícitos documentados.

## Configuração externa necessária

- FFmpeg disponível no Render (`ffmpeg-static` opcional ou `FFMPEG_PATH`) para conversão silenciosa de vídeos de perfil/banner.
- VAPID para Web Push.
- TURN para chamadas entre redes com NAT restritivo.
- HTTPS e `CORS_ORIGINS` ajustado para origens efetivamente publicadas, se a lista de CORS estiver habilitada.

## O que não fazer

- Não trocar `DATABASE_URL` se a intenção é reutilizar a base existente.
- Não trocar `JWT_SECRET` durante atualização, porque tokens existentes podem deixar de validar.
- Não publicar `.env` nem credenciais em GitHub ou nos ZIPs.
- Não executar DROP/TRUNCATE para “limpar” tabelas.

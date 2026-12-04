# MiraFriends Revolution 3.6.0

- Corrigido o ciclo de atualização de conversas: polling de mensagens não encerra mais o heartbeat de presença nem a rotina de chamadas Miraculous.
- Reforçados os cuidados de área segura, viewport dinâmica, toque e movimento reduzido no celular.
- Adicionado manifest PWA com ícones instaláveis e metadados compatíveis com iOS.
- Mantida a URL do servidor e a exigência explícita da API 3.0.0.
- Incluído MiraDM 2.0.0 com cliente independente de mensagens privadas; o painel administrativo anterior permanece em `MiraDM/admin/`.
- Incluída preparação Capacitor para gerar projetos nativos Android/iOS a partir dos mesmos arquivos web.

## Recursos preservados
Feed, publicações, curtidas, comentários, perfis, pesquisa, seguir, mensagens, notificações, 19 Miraculous, chamadas WebRTC, Kwamis, Curiosidades e catálogo multiplayer continuam no código original.

## Limites desta revisão
MiraStorys, MiraVídeos, MiraEventos, privacidade avançada e a expansão para 20 jogos ainda não possuem implementação integral neste pacote. Não foram adicionadas rotas fictícias nem gravações locais apresentadas como persistência remota. O servidor não foi alterado.

## Servidor
O código do backend não foi incluído nos arquivos enviados; por isso, esta revisão não altera o serviço Render nem cria um ZIP de servidor fictício. URL e API esperada permanecem `https://mirafriends-big-update.onrender.com/` e `3.0.0`.

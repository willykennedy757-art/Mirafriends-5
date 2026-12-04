# MiraFriends 5.0 — relatório de entrega

## Alterações incluídas

- Tema fixo baseado no Miraculous da conta para as 19 joias reconhecidas, com variações escuras e claras da mesma família cromática. As cores foram aproximadas visualmente dos PNGs de símbolo já presentes; não foram usados o wallpaper, o ícone da interface ou o Kwami para escolher a paleta.
- O usuário ainda pode personalizar foto, banner, biografia e decorações já suportadas, mas não há seletor livre de paleta principal.
- Solicitação e aceite/recusa de amizade no MiraFriends e no MiraDM. O envio de mensagens novas e interações de Kwami dentro da conversa exige amizade aceita também no servidor. Conversas históricas continuam consultáveis.
- A migração transforma conversas antigas e follows mútuos em amizades iniciais para não bloquear históricos existentes.
- Etiqueta `✦ Conta oficial` adicionada à listagem administrativa de contas oficiais e aos perfis/cartões que recebem os metadados do servidor.
- Fallback de notificações sem OnePush/OneSignal: registros persistentes no servidor, Socket.IO e consulta periódica no cliente. Web Push nativo permanece opcional e requer VAPID e permissão de notificações do dispositivo.
- Atualização do cache do Service Worker para a versão 5.0 e inclusão dos arquivos centrais do MiraDM.

## Estrutura dos pacotes

Os arquivos do site permanecem achatados na raiz, conforme o formato de publicação deste projeto. As duas partes precisam ser extraídas no mesmo diretório da hospedagem. Nenhuma parte contém mais de 100 arquivos. O servidor também é entregue com arquivos diretamente na raiz do ZIP.

## Implantação resumida

**MiraServer:** Render Build Command `npm install`; Start Command `npm start`; Node.js 20+. Preserve `DATABASE_URL` e `JWT_SECRET` atuais. Faça snapshot do PostgreSQL antes da publicação.

**MiraFriends:** extraia as duas partes na raiz da hospedagem estática, sem uma pasta externa. Mantenha `mf-cloud-config.js` e o endpoint de API atual.

## Não concluído nesta revisão

Esta entrega não implementa integralmente MiraGroups, MiraPages, MiraArchive, MiraProfile Studio avançado, MiraWiki, MiraBoard, transmissão broadcast de MiraLive nem MiraGames 2.0. As implementações existentes foram preservadas. MiraLive permanece com sinalização de chamadas WebRTC diretas, não transmissão de um anfitrião para muitos espectadores. Não foi criado botão falso ou tela ilustrativa para declarar esses módulos prontos.

## Testes e limites

Foram executados os verificadores de sintaxe e testes automatizados presentes no ZIP do servidor. São verificações estáticas e de pipeline de mídia; não comprovam fluxos reais de login, contas, banco de produção, chamadas, push remoto, WebView/Android ou painel em serviço hospedado. Nenhum deploy foi realizado.

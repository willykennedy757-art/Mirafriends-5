# MiraFriends Web 5.0.0

Site/PWA e MiraDM integrados. Os arquivos deste pacote são publicados diretamente na raiz do diretório estático. Extraia as partes 1 e 2 no mesmo diretório; ambas são planas e têm até 100 arquivos.

## Atualizações desta revisão

- Temas 19 Miraculous por símbolo: dark intenso/profundo e light pastel da mesma paleta.
- Amizades com solicitação, aceite e recusa. Mensagens novas liberadas somente após amizade aceita, com validação também pelo MiraServer.
- Contas oficiais marcadas com etiqueta `✦ Conta oficial` no perfil, publicações e cartões/painel.
- Notificações sem OnePush/OneSignal: persistência no servidor, Socket.IO e polling de fallback; notificações de sistema em background ainda dependem de VAPID e permissão do aparelho.

## Publicação

1. Atualize primeiro o MiraServer para 5.0.0 no Render existente e valide `/health`.
2. Extraia as duas partes do site no mesmo diretório da hospedagem, substituindo os arquivos antigos. Não coloque cada ZIP em uma pasta própria.
3. Mantenha o endereço do servidor em `mf-cloud-config.js`.
4. Limpe/renove o cache do PWA se o navegador continuar com arquivos antigos. O Service Worker usa uma nova chave de cache 5.0.0.

O deploy da hospedagem estática não exige Build Command. Para o servidor, consulte o README do MiraServer.

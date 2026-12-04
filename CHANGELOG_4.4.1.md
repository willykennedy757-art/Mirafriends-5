# MiraFriends 4.4.1 — acesso centralizado ao MiraDM

- Adicionado atalho **Central MiraDM** no menu de dispositivos móveis e no dock desktop, exibido apenas para contas com cargo de equipe.
- O MiraFriends emite no servidor um código SSO aleatório de uso único ao abrir a central.
- O código é enviado no fragmento da URL e a central o troca por uma sessão administrativa temporária.
- O login de usuário e senha permanece exclusivamente no MiraFriends. O aplicativo de mensagens MiraDM original não foi removido nem substituído.
- Permite configurar `miradmAdminUrl` em `mf-cloud-config.js` quando a central for hospedada em outro endereço AppMint.

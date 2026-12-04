# MiraFriends Revolution 4.4.0

Este projeto preserva o cliente MiraFriends e sua estrutura original, com API central `https://mirafriends-big-update.onrender.com` (contrato 3.0.0). O MiraDM permanece também em subpasta para caminhos existentes e é distribuído separadamente.

Login: usuário e senha. Cadastro: usuário, senha e apelido. Não existe campo de e-mail.

Veja `CHANGELOG_4.4.0.md`, `APP_BACKLOG_4.4.md` e a pasta `Documentation/` do pacote completo para recursos, configuração e validação.


## Central administrativa MiraDM — SSO 4.4.1

O login é feito no MiraFriends. Contas com cargo autorizado visualizam o atalho **Central MiraDM**, que pede ao backend um código de uso único (90 segundos) e abre a central sem formulário de login. O MiraDM troca o código por uma sessão administrativa limitada às rotas `/api/admin/*`.

Se a central estiver hospedada separadamente no AppMint, preencha `miradmAdminUrl` em `mf-cloud-config.js` com o endereço público do MiraDM. Se estiver no pacote integrado, deixe em branco. Se `CORS_ORIGINS` estiver configurado no servidor, inclua as origens do MiraFriends e da central MiraDM.

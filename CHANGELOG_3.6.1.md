# MiraFriends Revolution 3.6.1

## Correcao de cadastro e login
- Corrigido o nome do campo enviado pelo MiraFriends: `username` em vez de `login_username`.
- Corrigido o mesmo contrato no login do MiraDM.
- Aplicada a correcao aos arquivos web e as copias usadas pelos projetos Capacitor Android/iOS.
- Mantida a API central `https://mirafriends-big-update.onrender.com` e a versao esperada `3.0.0`.
- Nenhuma rota, migration, variavel do Render ou tabela do banco foi alterada.

## Validacao local
- Conferido que os payloads de autenticacao nos clientes enviam `username`.
- Conferido que nao restam ocorrencias de `login_username` como chave do payload de autenticacao.
- A autenticacao real contra o PostgreSQL de producao nao foi executada nesta validacao.

# MiraFriends Revolution 4.2.0

## Interface atualizada
- Redesenho restrito à tela de entrar/criar conta.
- Login tem somente usuário e senha; o cadastro tem usuário, senha e apelido.
- Removida a aceitação de e-mail como identificador na tela e no endpoint de login.
- Redesenho da seleção de Miraculous: grade oficial de 19 joias, prévia dinâmica do símbolo, nome e arte do Kwami, estado selecionado e layout adaptável a celular.
- As outras telas do MiraFriends foram preservadas; as melhorias que ainda faltam estão registradas em `APP_BACKLOG_4.2.md`.

## Conexão
- App aponta para `https://new-mirafriends.onrender.com`.
- Contrato/API continua `3.0.0`.
- Service Worker tem cache revisto para `4.2.0`.

## Notificações
- O botão de ativação pede permissão após toque do usuário, registra a subscription e tenta enviar notificação de teste.
- A permissão não é forçada nem contornada. Sem consentimento ou VAPID ativo não existe Push em segundo plano.

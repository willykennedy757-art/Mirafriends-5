# MiraFriends 3.4.0 + MiraDM 1.2.0 — integração BIG UPDATE 3.0.0

## MiraFriends
- Atualizado o health check para aceitar APIs 2.2.0 e 3.0.0, com versão apresentada no status de conexão.
- Centralizada a URL de API no `mf-cloud-config.js`, sem fallback duplicado em scripts.
- Integrada a área MiraGames Online ao catálogo e às rotas verdadeiras de salas do backend 3.0.0.
- Adicionados criação de sala, descoberta de salas públicas, entrada por código, prontidão, início, convites por ID, ações específicas dos seis motores e chat.
- Adicionada sincronização com Socket.IO e atualização HTTP automática como fallback.
- Mantidos minijogos offline e ranking individual antigo.
- Corrigida a interface de cartas para não permitir selecionar cartas já reveladas ou combinadas.

## MiraDM 1.2.0
- Mantida a autenticação sem login próprio.
- Reutiliza a sessão do MiraFriends pela mesma origem e arquivo central de configuração.
- Erro de configuração ausente agora é apresentado sem tentar requisições a uma URL vazia.
- Verificação de cargo visual e autorização administrativa do backend preservadas.

## Compatibilidade e segurança
- A URL ativa recebida permaneceu inalterada até validação do novo Render/Neon.
- Nenhuma credencial, senha ou token foi incluído.
- Nenhuma migração de dados foi executada.
- O frontend é pacote web/PWA, não APK.

## Limites desta compilação
- A URL de API foi preservada; a URL nova do Render não foi fornecida nem validada.
- A interface multiplayer está ligada às rotas 3.0.0, mas a sincronização real precisa ser validada em staging com duas ou mais contas.
- Não foi executada instalação de dependências do backend, nem conexão com Neon ou teste de `/health` remoto.

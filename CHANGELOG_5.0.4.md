# MiraFriends Web 5.0.4 — acesso administrativo por menu oculto

## Novo fluxo do MiraDM
- O atalho flutuante antigo do MiraDM foi removido.
- O gesto de sete toques deve ser feito especificamente no símbolo do MiraFriends, no cabeçalho.
- Após o sétimo toque válido, o menu **Mais** abre e revela a seção **Áreas da equipe**.
- As nove opções administrativas correspondem às áreas reais já existentes no MiraDM: Visão geral, Usuários, Etiquetas, Contas oficiais, Denúncias, Miraculous, MiraGames, Chamadas e Auditoria.
- Cada opção abre o painel integrado diretamente na área escolhida. A navegação de desktop também revela o mesmo conjunto de áreas na navegação lateral.
- O atalho permanece oculto antes do gesto e é removido ao encerrar a sessão.

## Segurança e compatibilidade
- A revelação dos atalhos é apenas uma mudança de interface; não concede permissões administrativas.
- A abertura continua solicitando `/api/auth/miradm/session` ao MiraServer e usando a sessão temporária validada pelo servidor.
- As permissões internas de cada módulo do MiraDM e os endpoints do backend não foram alterados.
- Não foi criado outro servidor e não foram modificadas as URLs ou configurações da API.
- A tela do MiraDM recebe a área inicial pelo fragmento da URL, sem colocar o token em query string.

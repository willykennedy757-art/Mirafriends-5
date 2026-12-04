# MiraFriends Revolution 4.7.0

- MiraDM administrativo agora abre em uma camada de tela cheia dentro da página principal do MiraFriends; não muda para uma página externa nem abre nova aba.
- A sessão administrativa temporária é obtida pelo endpoint real `POST /api/auth/miradm/session` e mantida no contexto da aba.
- O painel pode ser fechado pelo próprio botão de retorno; o servidor recebe o logout e a sessão administrativa é revogada quando o patch de sessão revogável está implantado.
- A ação de uma conta oficial não abre popup, não pede URL manual e não usa domínio externo.
- “Abrir no MiraFriends” cria a sessão delegada pelo endpoint existente da conta oficial e envia o token à janela principal via `postMessage` restrito à mesma origem.
- O MiraFriends abre a própria página com `mf_official_token`; a barra de sessão oficial permite voltar ao MiraDM quando a sessão administrativa anterior ainda está válida.
- Removido o formulário redundante de endereço público da aplicação na Central de Contas Oficiais.
- API 3.0.0, rotas administrativas e esquema do banco não foram alterados nesta atualização do frontend.

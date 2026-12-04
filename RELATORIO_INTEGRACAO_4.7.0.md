# Relatório de integração MiraDM 4.7.0

## Experiência administrativa

- `index.html` contém uma camada `miradm-fullscreen-layer` com iframe do painel, cobrindo a aplicação dentro do mesmo domínio.
- `openMiraDMAdmin()` solicita o token restrito pelo endpoint `POST /api/auth/miradm/session`, guarda a cópia de retorno em `sessionStorage` e carrega a página administrativa na camada interna.
- O painel avisa a página principal por `postMessage` apenas quando a origem e a janela remetente correspondem ao iframe esperado.
- O botão de retorno do MiraDM chama `POST /api/auth/logout`, limpa a cópia local e fecha a camada.

## Contas oficiais

- A operação `POST /api/admin/official-accounts/:id/session` permanece como fonte do token delegado.
- O painel envia o token ao pai via `postMessage` com a origem exata do mesmo site.
- A página principal navega para `index.html#mf_official_token=...`; o bootstrap atual do MiraFriends consome o fragmento e valida `/api/me`.
- Se a sessão foi aberta a partir do painel, `mf_miradm_return_token` permite retornar ao MiraDM; ao sair do perfil oficial, a aplicação troca de volta para a sessão pessoal e reabre a camada administrativa.

## Segurança

- Nenhum token foi inserido em query string ou enviado para domínio externo.
- `postMessage` é aceito somente para mensagens da mesma origem e do iframe esperado.
- O token oficial é temporário e continua sujeito ao middleware do MiraServer.
- O gesto secreto é apenas conveniência/discrição e não substitui as verificações do servidor.

## Limites

Não houve teste de login real, transações no PostgreSQL remoto ou autorização com contas de produção. O teste de sintaxe e os testes locais de integração estão descritos em `RELATORIO_TESTES_4.7.0.md`.

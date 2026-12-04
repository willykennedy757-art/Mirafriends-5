# Relatório de integração MiraDM — 4.6.0

## Estrutura entregue

O projeto é um único ZIP com todos os 177 arquivos no nível raiz, sem diretório de projeto interno. O site permanece estático e usa o mesmo `index.html`.

## Fluxo de entrada

1. A pessoa entra normalmente no MiraFriends.
2. Toca sete vezes no logo do cabeçalho em até 3,5 segundos.
3. O botão discreto MiraDM aparece.
4. Ao tocar no botão, o cliente chama `POST /api/auth/miradm/session` com o token normal da conta.
5. O servidor revalida a conta e emite um token temporário de escopo exclusivo do painel.
6. O navegador navega para `MiraDM__admin__index.html` no mesmo site, enviando o token apenas no fragmento da URL.
7. O painel consome e remove o fragmento e valida a sessão com `/api/me`.

## Retorno

O botão “Voltar ao MiraFriends” chama `POST /api/auth/logout` com a sessão MiraDM. O servidor revoga a sessão administrativa quando a implementação de sessões revogáveis da API está implantada. O cliente limpa o token de `sessionStorage` e retorna para `index.html`.

## Segurança

- O gesto secreto é apenas discrição visual, não autenticação.
- Nenhuma senha, segredo ou token permanente foi incluído no frontend.
- A autorização depende do endpoint `POST /api/auth/miradm/session` e das verificações do MiraServer.
- Usuários sem autorização devem receber HTTP 403 do servidor; a interface não concede acesso.
- O painel mantém as verificações de cargo por operação e as restrições do backend.
- O token temporário MiraDM é separado da sessão normal do MiraFriends.

## Configuração esperada no MiraServer

- `MIRADM_ADMIN_USERNAME`: usuário proprietário definido no servidor.
- `DATABASE_URL` e `JWT_SECRET`: manter os valores existentes; não os inserir no site.
- O servidor deve ter a rota `/api/auth/miradm/session` e a migration/tabela de sessões MiraDM implantadas.
- `CORS_ORIGINS` deve permitir a origem exata do site MiraFriends.

## Verificações executadas neste pacote

Os testes de sintaxe JavaScript, consistência de referências locais, conteúdo do manifesto e estrutura ZIP foram executados. Não houve autenticação HTTP com conta real, conexão ao PostgreSQL hospedado ou teste visual em dispositivo Android. Esses testes de produção permanecem pendentes.

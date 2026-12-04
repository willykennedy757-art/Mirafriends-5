# Relatório de testes MiraFriends 4.7.0

## Aprovado localmente

- Sintaxe de `app.js`, `sw.js`, `mf-cloud-config.js` e scripts inline do painel.
- Verificação estrutural dos HTMLs e duplicidade de IDs.
- Confirmação de que o painel carrega na camada interna da página principal.
- Confirmação estática dos dois fluxos: token administrativo para o painel e token delegado de conta oficial de volta para `index.html`.
- Verificação de que a comunicação entre painel e página pai exige a mesma origem e a janela iframe esperada.
- A tentativa de smoke test automatizado com Chromium headless não concluiu neste ambiente; por isso, nenhum teste visual/navegacional de navegador é marcado como aprovado.
- Integridade de ambos os ZIPs e contagem de arquivos por pacote.

## Não executado

- Login com credenciais reais no MiraServer publicado.
- Abertura de conta oficial usando tokens reais de produção.
- Teste físico em Android ou iPhone.
- Verificação de permissões e auditoria no PostgreSQL de produção.

Os testes estáticos não comprovam disponibilidade do Render, CORS, permissões ou estado do banco remoto.

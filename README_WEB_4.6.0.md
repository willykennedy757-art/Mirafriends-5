# MiraFriends Revolution 4.6.0 — site único com MiraDM integrado

Este é um site estático. **Todos os arquivos do ZIP ficam diretamente na raiz**, sem uma pasta `MiraFriends/`, `MiraDM/` ou outro subprojeto. Publique o conteúdo completo do ZIP como um único projeto Static Site no Render, mantendo `.` como Publish Directory e sem Build Command.

## Abrir o MiraDM administrativo

Entre normalmente no MiraFriends e toque sete vezes no logo do cabeçalho em até 3,5 segundos. Um botão discreto chamado MiraDM aparecerá. Toque nele para solicitar uma sessão administrativa ao MiraServer 3.0.0. A rota do servidor decide se a conta pode entrar; o gesto secreto não substitui autenticação.

O painel abre no mesmo site (`MiraDM__admin__index.html`). Use “Voltar ao MiraFriends” para encerrar a sessão administrativa e retornar.

## API e variáveis

A URL da API permanece no `mf-cloud-config.js` (atualmente `https://mirafriends-big-update.onrender.com`). O frontend não contém `DATABASE_URL`, `JWT_SECRET` nem senha de administrador.

No serviço backend existente, mantenha as variáveis secretas e configure `MIRADM_ADMIN_USERNAME`. A origem pública exata deste site precisa estar autorizada em `CORS_ORIGINS`.

## Publicação

- Tipo: Static Site existente do MiraFriends.
- Publish Directory: `.`
- Build Command: vazio.
- Não substitua nem reutilize o Web Service do MiraServer como Static Site.
- Não publique o backend dentro do ZIP do frontend.

## Observação de homologação

A integração está conectada às rotas já presentes no código. Login administrativo, permissões, revogação e CORS precisam ser confirmados com o MiraServer e PostgreSQL reais após o deploy. Consulte `RELATORIO_INTEGRACAO_MIRADM_4.6.0.md`.

## Gesto secreto

O acionador é o logo MiraFriends no topo: sete toques em sequência dentro de 3,5 segundos revelam o botão MiraDM. O gesto é deliberadamente discreto, mas não é uma barreira de segurança; o MiraServer continua decidindo quem pode emitir a sessão administrativa.

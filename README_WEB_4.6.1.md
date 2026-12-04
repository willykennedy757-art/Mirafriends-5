# MiraFriends Revolution 4.6.1 — correções de responsividade e MiraDM

Este é o mesmo projeto web estático em um único ZIP. Todos os arquivos permanecem diretamente na raiz, sem pastas de projetos separadas. A API continua apontando para `https://mirafriends-big-update.onrender.com`.

## Correções

- O MiraDM limita cada requisição administrativa a 25 segundos e mostra uma mensagem quando o servidor não responde.
- As seções administrativas são carregadas de forma independente. Uma rota que falha mostra o erro naquela seção, mas não bloqueia as demais.
- Os botões de operações administrativas ficam desativados durante a requisição para evitar cliques repetidos e são reativados ao terminar.
- Pesquisas de usuários e etiquetas usam temporizadores separados e ignoram respostas antigas fora de ordem.
- Requisições do MiraFriends têm limite de 20 segundos; a verificação inicial do servidor tem limite de 12 segundos.
- O banner do perfil é exibido por um elemento de imagem/vídeo real com `object-fit: contain`, mantendo o conteúdo inteiro visível.
- Ao escolher um banner, a prévia é apresentada antes de salvar. Imagens são comprimidas sem distorcer a proporção.

## Publicação

Publique o conteúdo completo do ZIP no mesmo Static Site, usando `.` como Publish Directory e sem Build Command. O service worker usa um novo nome de cache para buscar os arquivos atualizados.

## Limites dos testes

A sintaxe e as referências locais são verificadas nesta entrega. Não houve autenticação com credenciais reais, conexão ao PostgreSQL hospedado nem teste em aparelho Android físico.

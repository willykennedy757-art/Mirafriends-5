# Relatório da correção 4.0.1 / 2.1.1

## MiraFriends Revolution 4.0.1

- Corrigida a largura dos cartões e das mídias: vídeo/imagem agora respeita a largura disponível, com `min-width: 0`, largura máxima e contenção de overflow.
- A barra móvel apresenta cinco atalhos principais (Início, Explorar, Mensagens, Meu Kwami e Mais). O menu Mais concentra MiraGames, Notificações, MiraStorys, MiraVídeos, MiraEventos, Curiosidades e Meu perfil. Ele fecha ao navegar, tocar fora ou pressionar Escape.
- O wallpaper e o símbolo do Miraculous selecionado são aplicados ao plano de fundo, cabeçalho, banner, cartões e menu rápido. Foram usados os arquivos `wallpaper.jpg` e `symbol.png` existentes em `assets/miraculous/<slug>/`, sem substituir as imagens originais.
- Todas as 19 joias oficiais continuam selecionáveis por qualquer conta. O seletor não desativa uma joia só porque outra pessoa já a escolheu.
- A Grade dos Portadores exibe os nomes de todas as contas retornadas pela API, em uma área rolável.
- Texto da interface esclarece que a quantidade de portadores não tem limite global. O limite técnico de 20 participantes das chamadas em grupo é uma restrição separada e não limita os portadores cadastrados.

## MiraDM 2.1.1 e painel 1.4.1

- Atualizado o painel para listar todos os portadores de cada joia.
- A ação de adicionar conta preserva os demais portadores.
- A ação destrutiva de limpar a lista é explicitamente nomeada `Remover todos os portadores`.
- Corrigidos os caminhos de retorno do painel no pacote MiraDM independente.

## MiraFriends Server API 3.0.0

- Ajustada a rota administrativa `PATCH /api/admin/miraculous/:slug/holder` para não desativar os demais usuários associados ao mesmo Miraculous.
- A conta que está sendo editada continua com apenas uma joia oficial ativa por vez; uma joia pode ter muitas contas ativas.
- A ação `user_id: null` limpa todos os portadores daquela joia e sincroniza o campo legado `mf_users.miraculous`.
- A tabela, o schema, os endpoints de cliente e a versão da API permanecem inalterados. Não há migration.

## Configuração de produção

Todos os clientes apontam para `https://mirafriends-big-update.onrender.com/` e exigem API `3.0.0`. O patch de servidor está empacotado separadamente. **Ele ainda não foi implantado no Render por este ambiente**; veja `DEPLOY_EXISTING_RENDER.md` dentro do ZIP do servidor. Não crie outro serviço.

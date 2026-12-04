# MiraFriends Web 5.2.0 — MiraGames 3D

## Implementado nesta atualização
- Substituição da biblioteca antiga por seis experiências MiraGames 3D dentro do MiraFriends.
- Abertura imersiva em tela inteira, com retorno à biblioteca.
- Motor Three.js e cenários construídos com geometria 3D real.
- Controles por joystick virtual e teclado.
- Personagem 3D com personalização inicial de nome, cabelo e roupa em Paris Life.
- NPCs com diálogos, pontos de interesse e fragmentos colecionáveis.
- Salvamento local por jogo em `localStorage`.
- Remoção do antigo catálogo offline e da interface multiplayer antiga da área de jogos.
- Preservação dos demais módulos e da configuração existente do servidor.

## Estado honesto da implementação
Esta versão estabelece a base 3D jogável e abre os seis mundos com ambientes temáticos. Paris Life possui criação inicial de personagem, exploração, NPCs, diálogos e coleta. Os outros cinco títulos ainda usam a base compartilhada de exploração e coleta; seus sistemas específicos de capítulos, aulas, missões avançadas, múltiplos finais e construção livre ainda precisam ser desenvolvidos em etapas posteriores.

## Dependências e testes
- Three.js 0.160.0 é carregado pelo CDN jsDelivr; o primeiro carregamento do motor exige conexão.
- `app.js` e `miragames-3d.js` passaram na verificação sintática do Node.js.
- A execução visual em navegador não pôde ser validada neste ambiente; testar em Android após publicar.
- Nenhuma rota, tabela, evento ou endpoint do backend foi criado ou alterado.

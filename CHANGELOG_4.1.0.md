# MiraFriends Revolution 4.1.0

## Novidades
- Distintivos oficiais de perfil administrados pelo MiraDM: ADM do app, Influencer, Famoso e Criador do app.
- Exibição das etiquetas no perfil, nos autores de publicações, nas buscas e nas sugestões.
- O selo verificado já existente foi preservado e permanece separado das etiquetas.
- Integração das etiquetas com o backend e PostgreSQL, com auditoria de atribuição.
- Service Worker registra o shell PWA e mantém arquivos estáticos em cache sem armazenar respostas de API.
- Manifest e instruções de instalação no iPhone preparados para implantação web.

## Compatibilidade
- A API continua anunciando `3.0.0`; não alterar `DATABASE_URL` ou `JWT_SECRET`.
- O MiraDM continua sendo projeto separado e não está incluído no pacote iPhone PWA.

## Limites
A atualização desta entrega não constitui conclusão de todos os itens maiores do escopo original. O relatório de validação identifica os recursos que ainda exigem implementação e testes de integração.

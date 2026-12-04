# MiraFriends Revolution 4.1.2

- Mantém API compatível com 3.0.0 e aponta os aplicativos para `https://new-mirafriends.onrender.com`.
- Atualiza o cache do Service Worker para retirar a versão anterior do shell.
- MiraDM passa a guardar sua sessão em uma chave própria.
- MiraDM Admin passa a oferecer login independente do token do MiraFriends e do MiraDM de mensagens.
- O servidor 3.0.0 associado ao pacote ganha a extensão aditiva de etiquetas oficiais.
- Stories passam a expirar após 24 horas, sem escolha de duração pelo cliente.
- Publicações e comentários ganham edição e exclusão com validação de autoria no servidor.
- Conversas aceitam anexos de áudio além de imagens, com mídia privada protegida por autenticação.

## Limites verificados

Esta revisão corrige o apontamento, a sessão e a rota/tabela das etiquetas. Ela **não é uma alegação de que todos os recursos planejados para uma futura atualização maior estejam completos**. O servidor público respondeu na rota `/` como online, mas a consulta externa `/health` (que executa `SELECT NOW()` no PostgreSQL) não pôde ser lida pela ferramenta nesta sessão; por isso, banco de produção não é declarado como verificado.

# MiraFriends 3.4.1 — conexão BIG UPDATE 3.0.0

- Configuração central `mf-cloud-config.js` apontada para `https://mirafriends-big-update.onrender.com`.
- MiraFriends e MiraDM usam o mesmo arquivo de configuração e o mesmo host de API.
- MiraDM permanece dentro da mesma origem do app para reutilizar a sessão local `mirafriends_server_token_v2`.
- Mantido suporte de verificação de versão para as APIs 2.2.0 e 3.0.0, permitindo rollback controlado quando o host antigo real for conhecido.
- Documentação atualizada com requisitos CORS e observação de que o endereço anterior configurado era provisório, não validado como produção.
- Nenhuma credencial ou segredo foi incluído no pacote.

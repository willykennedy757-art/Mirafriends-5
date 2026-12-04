# MiraFriends Web 5.0.1

- Integração do envio do chat dos Kwamis com `/api/kwami/chat`.
- Histórico remoto carregado e mesclado com a memória local do aparelho.
- Respostas locais mantidas como alternativa sem internet/sem configuração da IA.
- Rótulos da interface atualizados para distinguir IA online e modo offline.
- API base permanece `https://mirafriends-big-update.onrender.com`; `https://mirasite.onrender.com` é a origem web informada e não foi colocado como endereço de API.
- Compatibilidade aceita API 5.0.0 e 5.0.1 durante a implantação gradual.

A chave de IA nunca é inserida no frontend. Configure `KWAMI_AI_ENDPOINT`, `KWAMI_AI_API_KEY` e `KWAMI_AI_MODEL` no Environment do serviço MiraServer no Render.

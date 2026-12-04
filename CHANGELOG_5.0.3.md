# MiraFriends Web 5.0.3 — correção das interfaces

## Correções aplicadas
- Removida a camada visual 5.0.2 que impunha fundos azul-petróleo/esverdeados a todos os Miraculous.
- Criada uma camada de interface baseada nas capturas do ZIP de referências: contatos em linhas, conversa com balões diferenciados e perfil em cartão com ação de edição.
- As cores de destaque continuam sendo definidas por `miraculous-themes.css`; o Miraculous Borboleta usa o roxo já definido (`#8040e0` em modo escuro).
- Wallpapers, símbolos, imagens dos Kwamis e duas decorações por Miraculous continuam apontando para os mesmos arquivos originais.
- A edição do perfil agora abre apenas pelo botão **Editar perfil**; Cancelar descarta os arquivos temporários e restaura os campos atuais.
- No celular, a caixa de entrada exibe primeiro a lista; ao abrir uma conversa aparece o botão de voltar para a lista.
- Ajustados os cartões de publicação de Story, vídeo e evento para respeitar a estrutura real de cada formulário.
- A lista de pessoas volta a uma coluna no celular, como nas referências.
- Atualizado o cache do Service Worker para incluir `reference-interface.css`.

## Preservado
- `app.js` mantém as rotas, endpoints, modelos, Socket.IO e integrações anteriores; não houve mudança de API nem de servidor.
- Os recursos de jogos, Kwami, chamadas, notificações, Stories, MiraVídeos, MiraEventos, amizades, solicitações, publicações e backup foram mantidos.
- Nenhum dos 19 conjuntos de arte dos Miraculous foi substituído.

## Verificações
- Sintaxe JavaScript verificada com `node --check`.
- HTML/CSS/JS e ZIP verificados estruturalmente.
- Sintaxe de `app.js`, `sw.js` e dos demais scripts locais verificada com `node --check`.
- Regras CSS analisadas sem erros de parsing; IDs HTML conferidos sem duplicações; integridade dos 19 conjuntos de arte comparada byte a byte com o pacote original.
- O navegador de pré-visualização desta execução bloqueou a abertura de páginas locais, então não foi possível concluir uma verificação visual real nem testar a sessão com MiraServer. Essa limitação não foi tratada como aprovação visual.

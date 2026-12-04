# MiraFriends Web 5.1.0 — correção integrada

## Conversas e estabilidade
- Corrigido o acesso ao contador opcional `#message-count` em `loadNotifications`; a ausência desse badge não interrompe mais a tela de conversas.
- Protegida a montagem da conversa quando o contêiner `#chat-panel` não existe no HTML publicado.
- Removida uma referência a variável inexistente no tratamento de erro de `openConversation`.
- Evitada a segunda busca da lista de conversas ao iniciar uma conversa nova.

## Administração integrada
- Acesso administrativo revelado por sete toques no símbolo do MiraFriends para membros de equipe autorizados.
- As nove opções do menu apontam para as nove abas reais do MiraDM: Visão geral, Usuários, Etiquetas, Contas oficiais, Denúncias, Miraculous, MiraGames, Chamadas e Auditoria.
- Sessão temporária emitida e validada pelo MiraServer; revelar os botões não concede permissões.
- O painel integrado recebe o tema atual e confirma que a interface/aba solicitada existe.

## Temas dos 19 Miraculous
- Paletas fixas correspondentes aos símbolos oficiais do projeto; modo escuro usa tons profundos e modo claro usa versões pastéis da mesma identidade.
- Símbolos, ícones de interface e personagens Kwami permanecem como recursos distintos.
- Paleta principal não fica disponível como escolha livre no formulário de usuário.
- MiraDM independente e painel administrativo integrado recebem o Miraculous e as cores atuais.
- Wallpapers e demais recursos existentes são preservados; wallpapers não são usados para inferir paletas.

## Login e seleção
- Tela de login com a arte fotográfica fornecida no ZIP de ideias.
- Tela de seleção usa a própria arte circular enviada, com 19 áreas de toque posicionadas sobre os setores corretos e os símbolos oficiais.
- Ao escolher, a área recebe brilho visual e a seleção é salva no servidor ao confirmar.
- Lista acessível alternativa permanece disponível.

## Ciclo de vida dos Kwamis
- Check-in manual diário; três dias consecutivos fazem o nascimento.
- O ovo exibe o símbolo oficial; a animação de nascimento eleva o símbolo e revela o Kwami correspondente.
- Após nascer, o Kwami aparece no widget flutuante animado.
- A primeira refeição vence 48 horas após o nascimento e as seguintes respeitam intervalos de 48 horas.
- Atraso de alimentação sinaliza fome, sem apagar ou eliminar o companheiro.
- A imagem de alimento foi recolorida para as 19 paletas.

## Desempenho
- Consultas não essenciais foram adiadas; polling foi reduzido e pausado quando a aba fica em segundo plano.
- Solicitações de amizade são carregadas quando a tela de notificações é aberta, em vez de no arranque de todas as sessões.

## Publicação
- Esta versão requer MiraServer 5.0.2 para seleção de tema sincronizada, sessões administrativas integradas e endpoints de cuidado dos Kwamis.
- A IA externa é opcional e precisa de `KWAMI_AI_ENDPOINT`, `KWAMI_AI_API_KEY` e `KWAMI_AI_MODEL` configurados somente no ambiente do servidor.

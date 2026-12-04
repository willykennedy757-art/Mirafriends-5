# MiraFriends Web 5.3.1 — Atualização integrada

Esta revisão corrige a comunicação em tempo real do sistema de mensagens do MiraFriends Web 5.3.0 e mantém compatibilidade com a API MiraServer 5.3.0 já existente. Não cria um segundo servidor.

## O que foi atualizado

- **Portadores e equipes:** seleção começa pelo símbolo do Miraculous e só então apresenta portadores associados; gerenciamento de equipe e sinais para integrantes.
- **Sinais de equipe:** envio de sinal pelo símbolo do integrante, com estado pendente no servidor para o próximo acesso de quem estiver offline.
- **Storys:** visualização, curtidas, comentários, respostas e menções, incluindo resposta do Mirax quando mencionado e habilitado.
- **Perfis públicos:** abrir perfil em modo de leitura; abas de publicações, curtidas, salvos, seguidores e seguindo; visibilidade de salvos controlada pelo dono e respeitando privacidade.
- **Criação de conteúdo:** botão central na navegação inferior; compositor em janela própria; captura de foto/vídeo, seleção da galeria, prévia, capa, legenda, menções, filtro de imagem e publicação. O antigo formulário de postagem foi removido da página inicial.
- **Menções e comentários:** menções em bio, publicações/vídeos e comentários; resposta a comentários.
- **Conta e moderação:** controles de exclusão da própria conta e de exclusão administrativa separados do banimento/suspensão.
- **Mirax:** perfil social oficial, conversa direta, publicações e área administrativa de configuração de personalidade, instruções e estado habilitado.
- **Kwami:** antes do nascimento, a experiência direciona para o Mirax e oculta o chat/atalho pessoal do Kwami; após o nascimento, exibe o companheiro correspondente.
- **Cronômetro:** contagem regressiva, iniciar/pausar/reiniciar, estado normal e alarme visual/sonoro com vibração quando disponível.
- **MiraGames 3D:** objetivos e loops distintos para seis experiências, controles por toque/teclado e progresso local no dispositivo.
- **MiraDM:** configuração do Mirax e ação administrativa de exclusão de perfil, separada das ações de banimento/suspensão.
- **Mensagens — comunicação em tempo real:** corrigido o uso do identificador de conversa no Socket.IO; agora o app entra na sala correta, recebe atualizações da conversa ativa e processa o estado “Digitando…” com o mesmo ID numérico utilizado nas rotas HTTP. A atualização periódica permanece como contingência.
- **Mensagens — segurança da interface:** verificados os seletores de elementos do chat, os campos de anexos e os formulários presentes no HTML.
- **Correções e compatibilidade:** cache offline com identificador 5.3.1 e instruções de publicação divididas em três partes com no máximo 100 arquivos cada.

## Observações importantes

- O site exige MiraServer API 5.3.0. Publique o servidor primeiro.
- A captura pela câmera e a galeria dependem de HTTPS, permissões do navegador/WebView e suporte do aparelho.
- O pipeline de vídeo existente no servidor remove a faixa de áudio. A interface informa isso ao publicar vídeos.
- As experiências MiraGames 3D salvam a progressão no armazenamento local do navegador/dispositivo nesta versão; não há sincronização de progresso entre aparelhos.
- Filtros de imagem são aplicados às fotos. Os filtros não são renderizados sobre o vídeo nesta versão.
- Notificações em segundo plano dependem da configuração VAPID e da permissão concedida pelo usuário. Sinais pendentes são consultados quando o cliente volta a abrir/usar o app.
- A IA generativa do Mirax depende da configuração do provedor no ambiente do servidor. Sem as variáveis necessárias, a interface permanece utilizável, mas o servidor usa uma resposta de contingência.
- Esta revisão foi verificada com sintaxe JavaScript, testes automatizados do servidor, conferência de IDs HTML e referências locais, além de verificações estáticas específicas do fluxo de mensagens. Não foi possível executar uma sessão autenticada contra o PostgreSQL do Render nem validar em aparelho Android real.

## Publicação

1. Faça backup do site atual.
2. Extraia as três partes do MiraFriends Web 5.3.1 na mesma pasta, mesclando os arquivos.
3. Publique o conteúdo combinado na raiz do host web; não mantenha uma pasta adicional chamada Parte 1, Parte 2 ou Parte 3.
4. Confirme que o servidor existente está na API 5.3.0.
5. Abra o app, atualize/recarregue e, se necessário, remova a instalação PWA antiga e instale novamente para renovar o cache.

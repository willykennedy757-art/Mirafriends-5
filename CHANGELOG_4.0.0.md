# MiraFriends Revolution 4.0.0 — BIG UPDATE

## Interface e navegação
- Camada visual holográfica/futurista, novos componentes e ajustes de responsividade.
- Navegação móvel ampliada para MiraStorys, MiraVídeos e MiraEventos.
- Visualizador de Stories, cartões de eventos, feed de vídeos e estados de conexão local.

## Recursos sociais
- MiraStorys publica e lista mídia com expiração definida pelo servidor.
- MiraVídeos usa a publicação de vídeo existente e o feed autenticado para exibir reações/comentários com contagens reais.
- MiraEventos usa criação, listagem pública e participação já expostas pela API 3.0.0.

## Kwamis
- Conversação individual local com perfis de personalidade para os 19 Miraculous.
- Detecção de intenções, respostas contextuais variadas, histórico local, preferências editáveis e opção de exportar/apagar memória.
- Não chama a rota `/api/kwami/chat`; as respostas continuam disponíveis offline após a conta e o Miraculous terem sido armazenados neste aparelho.
- O motor não guarda conteúdo identificado como dado sensível.

## MiraGames
- 17 novos modos offline adicionados aos três modos locais já existentes: 20 modos distintos catalogados.
- Pontuações, quantidade de partidas e recordes offline ficam salvos no aparelho; resultados desses 17 modos não são enviados ao ranking do servidor.

## MiraDM
- Cliente de mensagens 2.1.0 preserva a API compartilhada e adiciona cache de perfil sem credenciais para reabrir a interface em caso de falha de rede, com tentativas automáticas de reconexão.
- O cliente informa leitura quando o servidor retorna `read_at`. Sincronização de mensagens continua por polling de aproximadamente 6,5 s.

## Compatibilidade
- API central mantida em 3.0.0. Nenhum arquivo do projeto de servidor foi alterado ou incluído neste pacote.
- Wrapper Capacitor preservado para Android e preparado para gerar projeto iOS em um Mac com Xcode.

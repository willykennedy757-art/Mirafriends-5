# Relatório de alterações — BIG UPDATE MiraFriends + MiraDM

**Data:** 28/11/2026  
**Versões finais:** MiraFriends Revolution 4.0.0 · MiraDM 2.1.0 · API mantida em 3.0.0

## Fontes e escolha da base

O MiraFriends 3.6.1 é um app web HTML/CSS/JavaScript com Capacitor e recursos visuais locais dos 19 Miraculous. O ZIP principal continha o cliente MiraDM 2.0.1 e o painel administrativo 1.4.0. O ZIP separado `MiraDM_1.3.0_BIG_UPDATE` continha somente o painel administrativo standalone, não o cliente de mensagens. Por isso, foi atualizado o cliente completo que veio no MiraFriends e preservado seu painel 1.4.0 mais recente.

O ZIP do servidor foi consultado somente para compatibilidade. Nenhum arquivo do backend foi alterado, implantado ou incluído nos pacotes finais.

## MiraFriends Revolution 4.0.0

- Nova camada de interface em `big-update.css`, com painéis translúcidos, realces, transições, estados e ajustes responsivos.
- Navegação e atalhos para MiraStorys, MiraVídeos e MiraEventos; visualizador de Stories; formulários de publicação; cartões de eventos.
- Stories integrados às rotas existentes: publicação de imagem/vídeo, visibilidade e duração. Limite visual de upload: 16 MB.
- MiraVídeos publica pela rota já existente e usa o feed autenticado filtrado por vídeo para recuperar contagens reais de curtidas/comentários.
- MiraEventos usa criação, listagem pública e participação existentes. A interface só permite criação pública porque a listagem da API consultada retorna eventos públicos.
- Feed preserva ações existentes e passa a renderizar mídia de vídeo.
- Cache mínimo do perfil para permitir abrir Kwamis e jogos locais quando uma conta previamente autenticada perde a conexão.

## Kwamis locais

Novo arquivo `kwami-local.js` com 19 personalidades ligadas aos 19 Miraculous, classificação local de intenções, respostas contextuais variadas, histórico recente, nome preferido, preferências, exportação e exclusão da memória. Comentários espontâneos são limitados pelo nível escolhido pelo usuário e podem reagir à navegação. O motor não chama `fetch`, API externa ou `/api/kwami/chat`.

**Limite técnico:** é um motor local baseado em regras, intenções e modelos de resposta, não um modelo generativo de linguagem. A memória usa `localStorage` e não é criptografada pelo aplicativo. A triagem de dados sensíveis é heurística.

## MiraGames

Os três jogos offline existentes foram preservados. Foram acrescentados 17 modos realmente interativos: Reflexo das Estrelas, Cálculo Relâmpago, Tecelão de Palavras, Caça aos Símbolos, Ordem das Runas, Próxima Runa, Labirinto do Portal, Sinal Cromático, Apanhador de Estrelas, Portais Seguros, Contagem Arcana, Trilha da Memória, Corrente de Palavras, Cifra das Runas, Espelho Mágico, Constelação e Balança de Cristais. Total: 20 modos offline distintos. Progresso e recordes ficam no aparelho; os 17 novos modos não enviam pontuação ao ranking do backend. Os seis modos multiplayer existentes permanecem separados e dependem da conexão.

## MiraDM 2.1.0

- Interface e estados de conexão refinados.
- Mesma conta, token já utilizado e API MiraFriends 3.0.0.
- Cache apenas de ID, nome e avatar, sem senha ou token adicional.
- Preserva conversas que já estavam na memória durante falha transitória e tenta reconectar ao voltar online.
- Exibe “Lida” apenas quando a API devolve `read_at`.
- Mantém sincronização por polling (~6,5 segundos). Não foi anunciado como WebSocket instantâneo.
- Texto e imagens continuam suportados; a API examinada não tem vídeo em mensagens privadas. Mensagens não são copiadas para armazenamento local.

## Plataforma móvel

Os wrappers Capacitor dos dois apps foram atualizados e receberam o conteúdo web final. Os diretórios nativos `android/` e `ios/` ainda precisam ser gerados no ambiente de plataforma. O pacote não contém APK, AAB, projeto Xcode nativo gerado ou IPA assinado.

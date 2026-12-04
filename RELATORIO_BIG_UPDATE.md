# Relatório técnico — BIG UPDATE MiraFriends Revolution + MiraDM

**Data:** 28/11/2026  
**Aplicativos:** MiraFriends Revolution 4.0.0 · MiraDM 2.1.0  
**Backend de compatibilidade:** MiraFriends Server API 3.0.0 · `https://mirafriends-big-update.onrender.com/`

## 1. Análise das fontes

- MiraFriends 3.6.1: aplicação web HTML/CSS/JavaScript com wrappers Capacitor e recursos visuais locais dos 19 Miraculous.
- O ZIP principal continha o cliente de mensagens MiraDM 2.0.1 em `MiraDM/`, além do painel administrativo 1.4.0.
- O ZIP separado chamado MiraDM 1.3.0 era, na prática, o painel administrativo standalone, não o cliente de mensagens. Para não substituir o cliente completo por um painel isolado mais antigo, foi mantido o cliente 2.0.1 do pacote principal e evoluído para 2.1.0. O painel 1.4.0 incluído no MiraFriends foi preservado.
- O ZIP do servidor foi consultado somente para conferir rotas e formatos. Nenhum arquivo do servidor foi alterado, executado para migração ou incluído nos pacotes entregues.

## 2. Alterações no MiraFriends

- Nova camada visual em `big-update.css`, mantendo a estrutura funcional original e acrescentando componentes translúcidos, realces, estados, transições e ajustes para telas estreitas.
- Navegação ampliada para MiraStorys, MiraVídeos e MiraEventos, incluindo atalhos, visualizador de Stories e formulários conectados às rotas existentes.
- Stories: listagem, publicação de imagem/vídeo, privacidade e duração. O limite de arquivo no cliente foi definido em 16 MB, abaixo do limite de 18 MB presente no código do servidor consultado.
- Vídeos: publicação pela rota de vídeo existente; o feed de vídeos usa `/api/feed` filtrado por mídia de vídeo para mostrar as contagens reais de reações/comentários e `liked_by_me` presentes no feed, pois a rota específica de vídeos não retorna esses contadores.
- Eventos: criação pública, agenda pública e participação pela rota existente. A listagem do backend consultado expõe eventos públicos; por isso, a interface não oferece visibilidade privada como se fosse listável.
- Publicações do feed passaram a renderizar mídia de vídeo mantendo ações existentes de curtida e comentários.
- Cache local mínimo de perfil para reabrir Kwami e MiraGames após uma conta autenticada perder rede. Feed, Stories, vídeos, eventos, mensagens e demais operações sociais continuam exigindo conexão.

## 3. Kwamis locais

Arquivo novo: `kwami-local.js`.

- 19 personalidades separadas, relacionadas aos 19 Miraculous e com nomes, tons, cumprimentos, comentários e manias próprios.
- Classificação local de intenções, incluindo cumprimentos, identidade, nome preferido, preferências, memória, Miraculous, conexão, ajuda no aplicativo, agradecimento, despedida, brincadeira, elogio, estado emocional e pergunta geral.
- Respostas variáveis com contexto recente; histórico limitado a 80 entradas.
- Preferências e nome preferido podem ser editados. O usuário pode exportar ou apagar a memória e controlar comentários espontâneos (desativados, baixa frequência ou moderada).
- Pequenas observações contextuais também podem aparecer na navegação e no companheiro flutuante, respeitando o intervalo configurado.
- Não há `fetch`, chave de serviço externo ou chamada à rota remota `/api/kwami/chat` no motor local.
- O sistema é um mecanismo local baseado em regras, intenções e modelos de resposta. Não é um LLM generativo nem deve ser apresentado como inteligência geral. A memória usa `localStorage`, não é criptografada pelo app, e o filtro de texto sensível é heurístico.

## 4. MiraGames

- Os três jogos offline que já existiam foram preservados.
- Foram acrescentados 17 modos locais: Reflexo das Estrelas, Cálculo Relâmpago, Tecelão de Palavras, Caça aos Símbolos, Ordem das Runas, Próxima Runa, Labirinto do Portal, Sinal Cromático, Apanhador de Estrelas, Portais Seguros, Contagem Arcana, Trilha da Memória, Corrente de Palavras, Cifra das Runas, Espelho Mágico, Constelação e Balança de Cristais.
- Total catalogado: 20 jogos offline distintos. O progresso e recordes são gravados localmente; resultados desses 17 modos não são enviados ao ranking do servidor.
- Os seis modos multiplayer existentes foram preservados e continuam dependentes da API/Socket.IO.

## 5. MiraDM 2.1.0

- Cliente de mensagens refinado visualmente e responsivo.
- Mantém a autenticação e a API central MiraFriends 3.0.0.
- Cache local limitado a ID, nome e avatar; senha e token não são copiados para esse cache.
- Em falha transitória de rede, preserva a sessão existente e tenta reconectar quando o navegador volta online. A lista em memória não é removida durante uma falha transitória.
- Indicador de leitura só aparece quando `read_at` é retornado pelo servidor.
- O mecanismo do cliente é polling de aproximadamente 6,5 segundos, não WebSocket instantâneo.
- Envio de texto e imagens continua suportado. A API consultada não oferece envio de vídeo em mensagens privadas.
- Mensagens não são replicadas para `localStorage`; em uma abertura totalmente offline não há histórico privado local disponível. O histórico remoto reaparece quando a rede volta.

## 6. Compatibilidade do backend

Verificações estáticas no código-fonte recebido do servidor confirmaram:

- API declarada como `3.0.0` e versão exigida pelo cliente.
- Rotas GET/POST de Stories.
- Rota POST de vídeos e feed autenticado com campos de reações/comentários.
- Rotas GET/POST de eventos e POST de participação.
- Rotas de mensagens privadas com campos `read_at` e mídia de imagem.

A URL pública está configurada nos dois aplicativos. Não foi feito teste transacional com uma conta real na produção, nem alteração de registros de usuários. A inspeção do código-fonte não substitui um teste de ponta a ponta com a API publicada.

## 7. Testes realizados

| Verificação | Resultado |
|---|---|
| `node --check` nos arquivos JavaScript do pacote principal, MiraDM e painel | Aprovado |
| Parsing de `package.json`, configurações JSON e manifests web | Aprovado |
| Referências locais de CSS, JS, imagens e ícones em três páginas HTML; IDs duplicados | Nenhuma referência ausente ou ID duplicado detectado |
| Presença dos três arquivos visuais (`kwami.png`, `symbol.png`, `wallpaper.jpg`) para os 19 Miraculous | 57 arquivos presentes |
| Motor Kwami em ambiente Node isolado, sem rede: 19 perfis, cumprimentos, nome preferido, preferências, filtro heurístico e apagar memória | Aprovado |
| Os 17 novos jogos: cinco rodadas completas por modo, ou percurso completo no labirinto, com callback de conclusão | Aprovado no harness automatizado com DOM simulado |
| Compatibilidade estática das rotas com a API 3.0.0 consultada | Aprovado |
| Espelhamento dos arquivos web atualizados nos dois wrappers Capacitor | Aprovado por comparação de arquivos |

## 8. O que não foi possível validar neste ambiente

- Não houve teste de renderização em navegador real, WebView ou aparelho físico. A validação de HTML/CSS foi estática; os testes de Kwamis e dos 17 novos jogos usaram harnesses Node com DOM simulado.
- Os três jogos offline originais foram preservados e passaram pela checagem sintática geral, mas não foram percorridos em uma sessão visual de navegador.
- Login, cadastro, publicação real, mensagens entre duas contas, notificações push e chamadas WebRTC não foram executados em produção, pois isso exige contas/dispositivos de teste e altera dados reais.
- Android Studio/SDK não estava disponível para gerar ou compilar um APK. Os wrappers Capacitor foram mantidos e sincronizados; as pastas nativas precisam ser geradas/compiladas em uma máquina com as ferramentas Android.
- O ambiente não possui macOS/Xcode. Os ZIPs iOS entregam o wrapper Capacitor, dependências e conteúdo web prontos para gerar o diretório `ios/` em um Mac (`npm run ios:add`), mas não contêm projeto Xcode nativo gerado, IPA ou assinatura.
- O envio de vídeo no MiraDM, conversas entre vários Kwamis e sincronização instantânea por WebSocket não foram adicionados porque não são suportados pelo contrato/estrutura do cliente examinados.

## 9. Integridade e entrega

- O código do servidor não foi copiado para os ZIPs de aplicativos.
- Não foram incluídas senhas, tokens, JWT secrets, chaves VAPID ou chaves privadas.
- MiraFriends e MiraDM permanecem em pacotes separados; cada app independente requer login na mesma conta do servidor.
- Os arquivos ZIP foram validados com `unzip -t` após a montagem.

# Relatório de testes — BIG UPDATE MiraFriends + MiraDM

**Data:** 28/11/2026

## Verificações aprovadas

| Teste | Resultado |
|---|---|
| `node --check` em JavaScript do app, MiraDM e painel | Aprovado |
| Parsing de JSON, `package.json` e manifest web | Aprovado |
| Referências locais de CSS, JS, imagens e ícones nas páginas MiraFriends, MiraDM e admin | Nenhuma referência ausente encontrada |
| IDs duplicados nas três páginas examinadas | Nenhum detectado |
| Conjuntos dos 19 Miraculous com `kwami.png`, `symbol.png` e `wallpaper.jpg` | 57 arquivos presentes |
| Motor local Kwami em Node sem rede: 19 personalidades, cumprimentos, nome preferido, preferências, histórico limitado, filtro de texto sensível e apagar memória | Aprovado |
| 17 novos jogos: cinco rodadas completas por modo (labirinto: percurso completo), acionando conclusão | Aprovado no harness automatizado com DOM simulado |
| Compatibilidade estática de Stories, vídeos, feed, eventos, participação e `read_at` com o servidor-fonte API 3.0.0 | Aprovado |
| Conferência da URL e versão configuradas nos clientes | Aprovado |
| Sincronização das cópias web em ambos wrappers Capacitor | Aprovado |

## Testes de compatibilidade com API

O código-fonte fornecido do servidor declara `API_VERSION = '3.0.0'` e contém as rotas de Stories, vídeos, feed, eventos e participação usadas pelos clientes. Também foram conferidos os campos de mídia, privacidade, duração, contagens do feed e `read_at` usados pelos apps.

Essas verificações são estáticas no código-fonte fornecido. Não são um teste de transação contra a instância Render em produção; não foram usados dados ou contas reais.

## Limites de validação

- Não houve renderização visual em navegador real, WebView ou aparelho físico. A validação de HTML/CSS foi estática e os testes dos Kwamis/jogos novos usaram um ambiente Node com DOM simulado.
- Os três jogos offline originais foram preservados e passaram pela checagem sintática geral, mas não foram percorridos em uma sessão visual no navegador.
- Login, cadastro, postagem real, mensagens entre duas contas, notificações push e chamadas WebRTC não foram executados em produção, pois exigem contas/dispositivos de teste e alteram dados reais.
- Android Studio/SDK não estava disponível para gerar ou compilar APK. Os wrappers Capacitor estão atualizados, mas `android/` deve ser gerado no ambiente Android.
- Não há macOS/Xcode neste ambiente. Os ZIPs iOS incluem wrapper Capacitor, dependências, configuração e conteúdo web prontos para gerar `ios/` em um Mac (`npm run ios:add`); não incluem projeto Xcode nativo gerado, IPA ou assinatura.
- Não foi adicionado envio de vídeo em MiraDM, diálogo entre vários Kwamis, nem entrega instantânea de mensagens por WebSocket: esses recursos não fazem parte do contrato/cliente examinados.

## Integridade

- O backend não foi modificado nem incluído nas entregas.
- Não foram incluídas senhas, tokens, JWT secrets, chaves VAPID ou credenciais.
- Os ZIPs finais foram examinados com `unzip -t` após a montagem.

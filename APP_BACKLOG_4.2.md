# MiraFriends — funcionalidades de interface ainda pendentes (4.2)

Este arquivo registra o trabalho que ficou reservado nas interfaces. Não marca recursos como concluídos apenas por existirem rotas no servidor.

## Conta e backup
- Fluxo de exportação real para `.mirafriends`, usando Web Crypto AES-GCM no cliente, senha/chave definida pelo titular, checksum/versão de formato e download do arquivo.
- Fluxo de importação: selecionar arquivo, descriptografar, validar conta proprietária, mostrar resumo e pedir confirmação antes de restaurar.
- Incluir mídia, posts, comentários próprios, curtidas, preferências e relações que a pessoa tem autorização para reconstituir; mostrar claramente itens que não puderam ser restaurados.

## Comunidade
- Caixa de entrada de solicitações para seguir, com aceitar/recusar e estado atualizado no perfil.
- Interface para editar/excluir publicações e comentários integrada às novas rotas, com atualização otimista segura, desfazer quando possível e mensagens de erro.
- Telas de denúncia, status da denúncia e motivo de ações de moderação.
- Indicadores online/offline e atualização em tempo real, sem confundir presença com “digitando”.

## MiraDM e mensagens
- Seletor de GIF/vídeo/áudio e gravação de áudio no cliente; player com duração, pausa, cancelamento e reenvio.
- Edição/exclusão de mensagens com avisos para participantes e histórico visual.
- Estados de envio, falha, reenvio e sincronização entre dispositivos.

## Chamadas
- Interface de chamada de vídeo: prévia de câmera, aceitar/recusar, alternar câmera, silenciar microfone, desligar vídeo e finalizar.
- Reconexão, estados de rede, chamada perdida e testes com pessoas em redes diferentes.
- TURN real em `TURN_SERVERS_JSON`; STUN sozinho não garante conexões entre redes restritivas.

## Contas oficiais e MiraDM Admin
- UI para criar, listar, editar, desativar e alternar entre contas oficiais sem misturar as sessões.
- Área de publicação/interação em nome de uma conta oficial, com identificação da identidade ativa e histórico/auditoria visível.
- Painel de estatísticas, denúncias e histórico de moderação completo, ligado às rotas administrativas já existentes.

## Mídias de perfil e banners
- UI para selecionar foto, GIF ou vídeo e mostrar prévia/corte antes de salvar.
- Processamento de vídeo para remover áudio no servidor, limites e validação/transcodificação. A simples marcação `muted` no elemento HTML não remove a faixa de áudio do arquivo armazenado.
- Testes de reprodução loop e autoplay em Android, Safari/PWA e WebView.

## Push
- Tela de gestão de dispositivos inscritos (ver/remover aparelho), diagnóstico de permissão e botão de teste.
- Onboarding visual explicando a permissão antes de abrir o diálogo do navegador.
- Testes de push em Android instalado, navegador e iPhone PWA instalado; a entrega precisa de HTTPS, service worker, VAPID e permissão.

## Qualidade e dispositivos
- Testes end-to-end com banco de homologação, contas distintas, chamadas reais e Web Push.
- Testes físicos em Android, AppMint/WebView e iPhone Safari PWA.
- Acessibilidade, leitor de tela, safe-area, estados sem rede e recuperação de sessão.

Não estão pendentes nesta lista as APIs já presentes e protegidas no servidor, mas cada tela só será considerada concluída após conectar e testar a ação real.

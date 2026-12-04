# MiraDM 2.0.0

- Criado cliente independente de mensagens privadas, com login próprio usando a autenticação central MiraFriends.
- Lista de conversas, pesquisa local de conversas e busca de usuários no endpoint já usado pelo MiraFriends.
- Envio de mensagens de texto e imagens, histórico remoto, atualização periódica e recuperação após falhas de conexão.
- Imagens privadas carregadas com token de sessão e URLs temporárias revogadas ao trocar de conversa.
- O painel administrativo 1.3.1 foi preservado em `admin/`; nenhuma ferramenta administrativa foi apagada.
- Configuração local da API sincronizada com a configuração central e API esperada 3.0.0.
- Preparação de PWA e Capacitor para Android/iOS.

## Limites
- O cliente implementa apenas os tipos de mídia já suportados pelo cliente MiraFriends original (texto e imagem). Vídeo, confirmação de leitura e notificações nativas precisam de suporte/contrato específico no backend e de configuração nativa.
- Aplicativos instalados separadamente não compartilham `localStorage`; cada instalação deve autenticar a mesma conta no servidor central.

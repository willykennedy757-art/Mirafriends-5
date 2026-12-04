# MiraDM 2.1.0

- Refinos visuais responsivos e estados de conexão.
- Perfil mínimo em cache local (ID, nome e avatar), sem guardar senha ou token adicional.
- Sessão/token existente é mantida durante falha transitória de rede; reconexão ao voltar online.
- Indicador “Lida” exibido somente quando `read_at` é retornado pela API.
- Sincronização segue o polling do cliente a cada ~6,5 s.
- Envio de imagens e mensagens de texto preservado; vídeo não é oferecido porque a rota atual de mensagens não implementa esse anexo.

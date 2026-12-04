# MiraFriends Revolution 4.6.1

- MiraFriends: requisições API encerram após 20 segundos e mostram erro específico de timeout.
- MiraDM: requisições administrativas encerram após 25 segundos.
- MiraDM: módulos do painel carregam de forma independente; erro em uma rota não bloqueia as demais seções.
- MiraDM: botões administrativos são bloqueados durante uma operação para evitar duplo envio e reativados ao concluir.
- MiraDM: pesquisas de usuários e etiquetas possuem debounce independente e descartam respostas antigas fora de ordem.
- MiraDM: erros assíncronos inesperados são apresentados no painel.
- Perfil: banners são renderizados como imagem/vídeo com `object-fit: contain`, sem recortar o conteúdo.
- Perfil: seleção de banner mostra prévia antes de salvar e usa compressão com proporção preservada, até 1920×1080.
- Service worker atualizado para invalidar o cache da versão anterior.
- API, endpoints e permissões do MiraServer não foram alterados.

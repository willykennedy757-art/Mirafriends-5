# MiraDM 5.3.0 — mensagens e administração integrada

Cliente de mensagens e painel administrativo do ecossistema MiraFriends, integrados à API central MiraServer 5.3.0 já existente. Este pacote não cria outro servidor.

O cliente preserva o histórico e os controles de amizade do servidor. Novas mensagens privadas seguem a regra de amizade validada pela API.

O painel `MiraDM__admin__index.html` usa a sessão administrativa restrita emitida pelo MiraServer. A versão 5.3.0 acrescenta a área de configuração social/IA do Mirax e a ação de exclusão administrativa de perfis comuns, mantendo exclusão, suspensão e banimento como ações distintas. As permissões são validadas no backend; ocultar/mostrar botões não substitui autorização do servidor.

O acesso continua dependente de HTTPS e da API central. Chamadas WebRTC usam sinalização no servidor, com mídia P2P; redes restritivas podem exigir TURN.

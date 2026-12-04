# MiraFriends Revolution 4.4.2

- A Central MiraDM abre diretamente pelo atalho do MiraFriends usando a sessão autenticada atual.
- Removida a emissão de ticket/código de uso único no cliente.
- O servidor deriva silenciosamente uma sessão de escopo administrativo, sem senha ou código adicional ao entrar.
- Corrigido o caminho da configuração da API e dos recursos na página administrativa integrada em `MiraDM/admin/`.
- A confirmação de senha é pedida somente no formulário de criação de conta oficial.
- Mantidas as verificações de cargo e as permissões das rotas administrativas no servidor.

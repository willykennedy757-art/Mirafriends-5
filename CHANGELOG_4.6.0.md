# MiraFriends Revolution Web 4.6.0

- Integra a Central administrativa MiraDM ao site MiraFriends, mantendo todos os arquivos na raiz do projeto.
- Remove os atalhos administrativos visíveis no menu móvel e no dock desktop.
- O logo do cabeçalho funciona como gesto secreto: sete toques em até 3,5 segundos revelam o botão MiraDM.
- O botão solicita `/api/auth/miradm/session` usando a sessão normal do MiraFriends.
- O MiraServer continua sendo a autoridade: a interface não concede cargos nem permissões.
- O painel `MiraDM__admin__index.html` abre no mesmo domínio/site, sem segundo aplicativo, nova hospedagem ou pasta separada.
- O botão de retorno solicita `/api/auth/logout`, remove a sessão administrativa local e retorna ao `index.html`.
- Atualiza o cache PWA para impedir que o navegador mantenha a versão anterior do JavaScript.
- Mantém a API MiraFriends 3.0.0 e o endereço já configurado em `mf-cloud-config.js`.

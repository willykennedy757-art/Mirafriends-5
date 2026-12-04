# MiraFriends Revolution 4.7.0 — instalação em duas partes

O projeto continua sendo um único site estático. Os arquivos dos dois ZIPs devem ser extraídos na mesma pasta, na raiz do repositório GitHub. Os ZIPs são apenas divisões de envio: nenhum subdiretório é necessário no site.

## MiraDM

Entre no MiraFriends e use o gesto secreto já configurado no logo. O MiraDM agora abre em uma camada interna de tela cheia na mesma página. O painel conserva as seções de usuários, etiquetas, contas oficiais, denúncias, Miraculous, jogos, chamadas e auditoria. O botão de retorno fecha o painel sem perder a página do aplicativo.

## Contas oficiais

Na Central de Contas Oficiais, selecione “Abrir no MiraFriends”. O servidor emite uma sessão delegada temporária para aquela conta; o MiraFriends abre a própria página autenticada como o perfil oficial. Não é necessário fornecer URL nem permitir popup. Se a sessão veio do MiraDM, a barra superior oferece “Voltar ao MiraDM”.

## Publicação

1. Extraia a Parte 1 e a Parte 2 para a mesma pasta do projeto/repositório.
2. Não crie pasta `Parte 1`, `Parte 2` ou `MiraFriends` dentro da raiz publicada.
3. Confira que `index.html`, `app.js`, `MiraDM__admin__index.html` e os assets ficaram no mesmo nível.
4. Publique o diretório raiz `.` no Netlify/Render Static Site.
5. Mantenha o MiraServer no Render e preserve as variáveis secretas.

A autenticação não é garantida pelo gesto secreto. O MiraServer deve aceitar a sessão administrativa e a sessão delegada da conta oficial, e continuar a validar os papéis em cada endpoint.

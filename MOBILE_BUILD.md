# Publicação — MiraFriends Revolution 4.5.0

- **Android / AppMint:** importe `MiraFriends_Revolution_4.5.0_REDESIGN_APP.zip` como projeto web. `index.html` continua na raiz e os diretórios de recursos precisam ser mantidos.
- **Site para computador e celulares:** use `MiraFriends_Web_4.5.0_RENDER_SEM_PASTAS.zip`. É a versão estática com os arquivos achatados na raiz.
- **Render:** crie um novo serviço **Static Site**, separado da API atual. O Render conecta um repositório Git; mantenha os arquivos enviados ao repositório na raiz, deixe Build Command vazio e use `.` como Publish Directory.
- **iPhone:** publique o site em HTTPS. No iPhone, abra o endereço no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”. Isso instala uma PWA, não gera IPA.
- **Backend:** não substitua nem recrie o serviço de API. A configuração atual `https://mirafriends-big-update.onrender.com` permanece no `mf-cloud-config.js`.

A publicação no Render/AppMint e os testes em aparelhos físicos precisam ser feitos nas respectivas contas/dispositivos.

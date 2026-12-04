/*
 * Configuração central da API MiraFriends.
 * Serviço Render informado pelo proprietário do projeto.
 * API compatível: 5.3.0. Não inserir credenciais neste arquivo.
 */
window.MF_CLOUD_CONFIG = Object.freeze({
  apiBase: 'https://mirafriends-big-update.onrender.com',
  supportedApiVersions: ['5.3.0'],
  // Deixe vazio para abrir a central integrada em /MiraDM/admin/.
  // Se o MiraDM estiver em outro domínio/AppMint, informe aqui a URL pública dele. A sessão administrativa será aberta automaticamente pelo servidor.
  miradmAdminUrl: ''
});

(() => {
  'use strict';
  const API_BASE = String(window.MF_CLOUD_CONFIG?.apiBase || '').replace(/\/$/, '');
  const SUPPORTED_API_VERSIONS = (Array.isArray(window.MF_CLOUD_CONFIG?.supportedApiVersions) ? window.MF_CLOUD_CONFIG.supportedApiVersions : ['5.3.0']).map(version => String(version).trim()).filter(Boolean);
  const TOKEN_KEY = 'mirafriends_server_token_v2';
  const USER_CACHE_KEY = 'mirafriends_cached_profile_v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let creatorStream = null, creatorRecorder = null, creatorRecordTimer = 0, creatorChunks = [];
  let timerInterval = 0, timerRemaining = 0, timerRunning = false;
  const state = { token: '', user: null, view: 'home', serverReady: false, offlineMode: false, connectionOffline: false, stories: [], storyIndex: 0, storyTimer: 0, storyData: '', videoData: '', activeConversation: null, activeOtherUser: null, reportTarget: null, commentsOpen: new Set(), toastTimer: 0, pollTimer: 0, selectedMiraculous: '', pickerCanCancel: false, pickerReturnView: 'profile', postImageData: '', postMediaType:'image', postCoverData:'', creatorFilter:'none', teamId:null, teamSelectedMiraculous:'', messageImageData: '', avatarImageData: '', bannerImageData: '', privateImageUrls: [], kwamiPairOpen: false, gameMode: 'offline', gameId: 'memoria-simbolos', game: null, gameTimer: 0, sequenceTimer: 0, apiVersion: '', onlineCatalog: [], onlineSelectedGame: 'mira-mangos', onlineRooms: [], onlineInvites: [], onlineRoom: null, onlineSocket: null, onlineSocketLoading: null, onlinePollTimer: 0, onlineLastEventId: 0, onlineChat: [], holderGroups: [], callSelection: new Set(), activeMagicCall: null, magicCallRole: '', magicCallAccepted: false, magicCallPollTimer: 0, magicCallVibeTimer: 0, magicCallSignalCursor: 0, magicLocalStream: null, magicPeers: new Map(), magicIceServers: [{urls:'stun:stun.l.google.com:19302'}], presenceTimer: 0, socialSocket: null, socialSocketLoading: null, presenceUsers: new Map(), officialToken: '', activeAreFriends: false, pendingBackupText: '', pushState: 'unknown', magicCallType: 'voice', magicCameraEnabled: true, magicMicEnabled: true, magicFacingMode: 'user', adminSecretTapCount: 0, adminSecretLastTap: 0, adminAccessRevealed: false, lastNotificationId: 0, kwamiCompanion: null, kwamiAiConfigured: false, socialPollCount: 0 };
  const ADMIN_STAFF_ROLES = new Set(['owner', 'admin', 'moderator', 'analyst', 'creator']);
  const MIRADM_TABS = new Set(['overview', 'users', 'labels', 'official', 'mirax', 'reports', 'holders', 'games', 'calls', 'audit']);
  const MIRACULOUS_NAMES = { joaninha: 'Joaninha', gato: 'Gato', raposa: 'Raposa', tartaruga: 'Tartaruga', abelha: 'Abelha', borboleta: 'Borboleta', pavao: 'Pavão', serpente: 'Serpente', dragao: 'Dragão', cavalo: 'Cavalo', coelho: 'Coelho', rato: 'Rato', boi: 'Boi', tigre: 'Tigre', porco: 'Porco', cao: 'Cão', galo: 'Galo', cabra: 'Cabra', macaco: 'Macaco' };
  const KWAMI_NAMES = {joaninha:'Tikki',gato:'Plagg',raposa:'Trixx',tartaruga:'Wayzz',abelha:'Pollen',borboleta:'Nooroo',pavao:'Duusu',serpente:'Sass',dragao:'Longg',cavalo:'Kaalki',coelho:'Fluff',rato:'Mullo',boi:'Stompp',tigre:'Roaar',porco:'Daizzi',cao:'Barkk',galo:'Orikko',cabra:'Ziggy',macaco:'Xuppu'};
  const KWAMI_TRAITS = {joaninha:'Otimista e engenhoso',gato:'Brincalhão e curioso',raposa:'Inventivo e observador',tartaruga:'Calmo e paciente',abelha:'Confiante e organizado',borboleta:'Atencioso e estratégico',pavao:'Artístico e elegante',serpente:'Reflexivo e paciente',dragao:'Aventureiro e energético',cavalo:'Prático e observador',coelho:'Curioso e imaginativo',rato:'Colaborativo e adaptável',boi:'Estável e persistente',tigre:'Animado e encorajador',porco:'Gentil e alegre',cao:'Leal e sociável',galo:'Comunicativo e confiante',cabra:'Inventivo e artístico',macaco:'Divertido e improvisador'};
  const miraculousAsset = (key, file) => `assets__miraculous__${MIRACULOUS_NAMES[key] ? key : 'borboleta'}__${file}`;
  function applyMiraculousDecorations() {
    $$('.miraculous-hotspot').forEach(card => { const key=card.dataset.miraculous; const img=$('img',card); if(img){img.src=miraculousAsset(key,'symbol.png');img.alt='';} });
    $$('.miraculous-option').forEach(card => {
      const key = card.dataset.miraculous;
      const wallpaper = miraculousAsset(key, 'wallpaper.jpg');
      card.style.setProperty('--miraculous-wallpaper', `url("${wallpaper}")`);
      const symbol = $('.jewel-symbol', card);
      const kwami = $('.jewel-kwami-mini', card);
      if (symbol) symbol.src = miraculousAsset(key, 'symbol.png');
      if (kwami) kwami.src = miraculousAsset(key, 'kwami.png');
    });
  }
  function updateMiraculousArtwork(key) {
    const selected = MIRACULOUS_NAMES[key] ? key : 'borboleta';
    const symbolPath = miraculousAsset(selected, 'symbol.png');
    const kwamiPath = miraculousAsset(selected, 'kwami.png');
    const wallpaperPath = miraculousAsset(selected, 'wallpaper.jpg');
    const emblem = $('.welcome-emblem img');
    if (emblem) { emblem.src = symbolPath; emblem.alt = `Símbolo do Miraculous ${MIRACULOUS_NAMES[selected]}`; }
    const shell = $('#app-shell');
    if (shell) {
      shell.style.setProperty('--mf-current-wallpaper', `url("${wallpaperPath}")`);
      shell.style.setProperty('--mf-current-symbol', `url("${symbolPath}")`);
    }
    document.body.style.setProperty('--mf-current-wallpaper', `url("${wallpaperPath}")`);
    document.body.style.setProperty('--mf-current-symbol', `url("${symbolPath}")`);
    const hero = $('.welcome-banner');
    if (hero) hero.style.setProperty('--selected-wallpaper', `url("${wallpaperPath}")`);
    const companion = $('#kwami-companion-image');
    if (companion) { companion.src = kwamiPath; companion.alt = `Kwami do Miraculous ${MIRACULOUS_NAMES[selected]}`; }
    const gallery = $('#profile-miraculous-gallery');
    if (gallery) {
      gallery.style.setProperty('--gallery-wallpaper', `url("${wallpaperPath}")`);
      const imgs = $$('.miraculous-gallery-decor', gallery);
      if (imgs[0]) imgs[0].src = miraculousAsset(selected, 'decor-1.jpg');
      if (imgs[1]) imgs[1].src = miraculousAsset(selected, 'decor-2.jpg');
      const wall = $('.miraculous-gallery-wallpaper', gallery);
      if (wall) wall.src = wallpaperPath;
    }
  }

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const initials = name => String(name || 'M').trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'M';
  const resolveMediaUrl = value => !value ? '' : (/^(?:https?:|data:)/i.test(value) ? value : `${API_BASE}${value.startsWith('/') ? value : `/${value}`}`);
  const renderMentions = value => escapeHTML(value).replace(/(^|\s)@([a-z0-9_.-]{3,20})/gi, (match, prefix, username) => `${prefix}<button class="mention-link" type="button" data-mention-user="${escapeHTML(username)}">@${escapeHTML(username)}</button>`);
  const avatar = (name, url, className = 'post-avatar', mediaType = '') => `<div class="${className}">${url ? (String(mediaType).startsWith('video/') ? `<video src="${escapeHTML(resolveMediaUrl(url))}" autoplay muted loop playsinline aria-label="Vídeo de perfil"></video>` : `<img src="${escapeHTML(resolveMediaUrl(url))}" alt="" loading="lazy">`) : escapeHTML(initials(name))}</div>`;
  const verifiedBadge = verified => verified ? '<span class="verified-badge" title="Perfil verificado" aria-label="Perfil verificado">✓</span>' : '';
  const officialAccountBadge = account => account?.is_official ? '<span class="official-account-badge" title="Conta oficial criada pela equipe MiraDM" aria-label="Conta oficial">✦ Conta oficial</span>' : '';
  const LABEL_DEFINITIONS = {
    app_admin: { name: 'ADM do app', symbol: '✦', color: '#71d8f6' },
    influencer: { name: 'Influencer', symbol: '◈', color: '#bd9aff' },
    famous: { name: 'Famoso', symbol: '★', color: '#f6cd78' },
    app_creator: { name: 'Criador do app', symbol: '✧', color: '#ff9fc8' }
  };
  function profileLabelsHTML(labels, emptyText = '') {
    const valid = (Array.isArray(labels) ? labels : []).filter(label => LABEL_DEFINITIONS[label?.key]);
    if (!valid.length) return emptyText ? `<span class="profile-labels-empty">${escapeHTML(emptyText)}</span>` : '';
    return valid.map(label => {
      const definition = LABEL_DEFINITIONS[label.key];
      return `<span class="profile-label-badge label-${label.key}" title="${escapeHTML(definition.name)}" aria-label="${escapeHTML(definition.name)}"><i>${definition.symbol}</i>${escapeHTML(definition.name)}</span>`;
    }).join('');
  }
  const formatDate = value => {
    if (!value) return '';
    const date = new Date(`${String(value).replace(' ', 'T')}Z`);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
  };
  function toast(message) {
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    element.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => element.classList.remove('show'), 2700);
  }
  function setServerStatus(status, message) {
    const box = $('#server-status');
    const text = $('#server-status-text');
    if (box) box.classList.toggle('is-online', status === 'online');
    if (box) box.classList.toggle('is-offline', status === 'offline');
    if (text) text.textContent = message;
    const appLabel = $('#app-server-label');
    if (appLabel) appLabel.textContent = status === 'online' ? 'Conexão ativa' : status === 'offline' ? 'Servidor indisponível' : 'Verificando conexão';
  }
  async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (state.officialToken || state.token) headers.Authorization = `Bearer ${state.officialToken || state.token}`;
    let response;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      response = await fetch(`${API_BASE}${path}`, { ...options, headers, mode: 'cors', cache: 'no-store', signal: controller.signal });
    } catch (error) {
      if (error?.name === 'AbortError') throw new Error('O servidor demorou mais de 20 segundos para responder. Tente novamente.');
      throw new Error('Não foi possível conectar ao servidor. Confira sua internet e a configuração CORS do Render.');
    } finally {
      clearTimeout(timeout);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 && !path.startsWith('/api/auth/')) clearSession(true);
      throw new Error(data.error || `O servidor respondeu com erro ${response.status}.`);
    }
    return data;
  }
  async function checkServer() {
    setServerStatus('checking', 'Verificando conexão com o servidor...');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(`${API_BASE}/health`, { mode: 'cors', cache: 'no-store', signal: controller.signal });
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error(`O serviço não confirmou disponibilidade (HTTP ${response.status}).`);
      state.apiVersion = String(data.version || data.api_version || '').trim();
      state.serverReady = SUPPORTED_API_VERSIONS.includes(state.apiVersion);
      if (state.serverReady) {
        setServerStatus('online', `Servidor conectado · versão ${state.apiVersion}`);
      } else {
        setServerStatus('outdated', `Servidor acessível, mas a versão recebida foi “${state.apiVersion || 'desconhecida'}”; versões aceitas: ${SUPPORTED_API_VERSIONS.join(', ') || 'nenhuma'}.`);
      }
      $('#auth-submit').disabled = !state.serverReady;
      return state.serverReady;
    } catch (error) {
      state.serverReady = false;
      $('#auth-submit').disabled = true;
      setServerStatus('offline', error?.name === 'AbortError' ? 'O servidor demorou para responder. Tente novamente.' : 'Não foi possível alcançar o servidor. Verifique internet e CORS.');
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  function setAuthMode(mode) {
    const register = mode === 'register';
    $$('[data-auth-mode]').forEach(button => {
      const selected = button.dataset.authMode === (register ? 'register' : 'login');
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    $('#auth-name-wrap').hidden = !register;
    $('#auth-name').required = register;
    const usernameField = $('#auth-username');
    usernameField.autocomplete = 'username';
    // O campo é sempre usuário: não exibir nem aceitar e-mail na interface de acesso.
    usernameField.pattern = '[A-Za-z0-9_.\\-]{3,20}';
    usernameField.maxLength = 20;
    usernameField.placeholder = 'seu_usuario';
    usernameField.inputMode = 'text';
    usernameField.setAttribute('aria-label', 'Nome de usuário');
    $('#auth-password').autocomplete = register ? 'new-password' : 'current-password';
    $('#auth-password').setAttribute('aria-label', 'Senha');
    $('#auth-name').setAttribute('aria-label', 'Apelido');
    $('#auth-title').textContent = register ? 'Crie sua identidade!' : 'Que bom ter você aqui!';
    $('#auth-subtitle').textContent = register ? 'Escolha seu usuário, senha e apelido. Depois, selecione seu Miraculous.' : 'Entre com seu nome de usuário e senha.';
    $('#auth-submit').innerHTML = register ? 'Criar minha conta <span>↗</span>' : 'Entrar na minha conta <span>↗</span>';
    $('#auth-error').textContent = '';
    $('#auth-form').dataset.mode = register ? 'register' : 'login';
  }
  function persistToken(token) {
    state.token = token || '';
    try {
      if (state.token) localStorage.setItem(TOKEN_KEY, state.token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch { /* A sessão fica em memória se o WebView não permitir guardar o token. */ }
  }
  function persistCachedUser(user) {
    if (!user) return;
    const safe = { id:user.id||null, username:user.username||'', login_username:user.login_username||'', nickname:user.nickname||user.username||'', bio:user.bio||'', avatar_url:user.avatar_url||'', banner_url:user.banner_url||'', miraculous:user.miraculous||'', custom_miraculous_id:user.custom_miraculous_id||null, custom_miraculous:user.custom_miraculous||null };
    try { localStorage.setItem(USER_CACHE_KEY, JSON.stringify(safe)); } catch { /* O perfil em cache é opcional. */ }
  }
  function readCachedUser() {
    try { const value=JSON.parse(localStorage.getItem(USER_CACHE_KEY)||'null'); return value && typeof value==='object' ? value : null; } catch { return null; }
  }
  function setAdminAccessRevealed(revealed, openMore = false) {
    state.adminAccessRevealed = Boolean(revealed);
    const mobileOptions = $('#miradm-admin-menu-options');
    const desktopOptions = $('#miradm-admin-sidebar-options');
    if (mobileOptions) mobileOptions.hidden = !state.adminAccessRevealed;
    if (desktopOptions) desktopOptions.hidden = !state.adminAccessRevealed;
    if (openMore && state.adminAccessRevealed) {
      const menu = $('#mobile-more-menu');
      const toggle = $('#mobile-more-button');
      if (menu) menu.hidden = false;
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'true');
        toggle.classList.add('active');
      }
    }
  }
  function clearSession(showLogin = true) {
    persistToken('');
    try { localStorage.removeItem(USER_CACHE_KEY); } catch {}
    closeOnlineSocket(); clearInterval(state.onlinePollTimer); state.onlineRoom=null; state.onlineChat=[];
    clearPrivateImageUrls();
    if(window.__mfSocialPollTimer){clearInterval(window.__mfSocialPollTimer);window.__mfSocialPollTimer=0;}
    if(state.presenceTimer){clearInterval(state.presenceTimer);state.presenceTimer=0;}
    if(state.magicCallPollTimer){clearInterval(state.magicCallPollTimer);state.magicCallPollTimer=0;}closeMagicCall(false);
    state.user = null;
    state.adminSecretTapCount = 0;
    state.adminSecretLastTap = 0;
    setAdminAccessRevealed(false);
    state.activeConversation = null;
    state.activeOtherUser = null;
    clearInterval(state.pollTimer);
    if (showLogin) {
      $('#app-shell').hidden = true;
      $('#auth-screen').hidden = false;
      setAuthMode('login');
      $('#auth-error').textContent = 'Sua sessão terminou. Entre novamente.';
    }
  }
  async function submitAuth(event) {
    event.preventDefault();
    if (!state.serverReady) { $('#auth-error').textContent = 'O servidor não está em uma versão compatível. Confira a URL central em mf-cloud-config.js.'; return; }
    const button = $('#auth-submit');
    const errorNode = $('#auth-error');
    const mode = $('#auth-form').dataset.mode || 'login';
    const payload = { username: $('#auth-username').value.trim().toLowerCase(), password: $('#auth-password').value };
    if (!/^[a-z0-9_.-]{3,20}$/.test(payload.username)) { errorNode.textContent = 'Digite seu usuário, sem e-mail, com 3 a 20 caracteres.'; return; }
    if (mode === 'register') payload.nickname = $('#auth-name').value.trim();
    button.disabled = true;
    errorNode.textContent = '';
    try {
      const data = await request(mode === 'register' ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST', body: JSON.stringify(payload)
      });
      if (!data.token || !data.user) throw new Error('O servidor não retornou uma sessão válida.');
      state.offlineMode = false;
      persistToken(data.token);
      state.user = data.user;
      state.connectionOffline = false; persistCachedUser(state.user);
      $('#auth-password').value = '';
      await openApp();
    } catch (error) {
      errorNode.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }
  function setView(view, options = {}) {
    const valid = ['home', 'explore', 'messages', 'friends', 'notifications', 'profile', 'companion', 'curiosidades', 'games', 'stories', 'videos', 'events'];
    if (!valid.includes(view)) return;
    if (state.offlineMode && view !== 'games') { toast('No modo visitante, apenas os MiraGames ficam disponíveis.'); return; }
    if (state.connectionOffline && !['companion', 'games'].includes(view)) { toast('Sem conexão: o Kwami e os jogos locais continuam disponíveis.'); return; }
    state.view = view;
    if (view !== 'messages') $('.messages-layout')?.classList.remove('conversation-open');
    if (view !== 'profile') {
      const editor = $('#profile-editor-area');
      const editButton = $('#edit-profile-button');
      if (editor) editor.hidden = true;
      editButton?.setAttribute('aria-expanded', 'false');
    }
    $$('.view').forEach(section => {
      const active = section.id === `view-${view}`;
      section.classList.toggle('active', active);
      if (active) { section.classList.remove('view-enter'); void section.offsetWidth; section.classList.add('view-enter'); }
    });
    $$('[data-nav]').forEach(button => button.classList.toggle('active', button.dataset.nav === view));
    const moreToggle=$('#mobile-more-button');
    if(moreToggle){const inMore=!['home','explore','messages'].includes(view);moreToggle.classList.toggle('active',inMore);moreToggle.setAttribute('aria-expanded','false');}
    const moreMenu=$('#mobile-more-menu');if(moreMenu)moreMenu.hidden=true;
    if (view === 'home') { loadFeed(); loadStories(); }
    if (view === 'explore') { loadSuggestions(); loadPortadores(); loadTeams(); }
    if (view === 'messages' && !options.skipMessagesLoad) loadConversations();
    if (view === 'friends') loadFriends();
    if (view === 'notifications') loadNotifications();
    if (view === 'profile') loadOwnProfile();
    if (view === 'companion') { loadKwamiCompanion().then(()=>loadKwamiChat()); }
    if(state.user&&!state.offlineMode&&window.MFKwamiLocal){const note=window.MFKwamiLocal.spontaneous({view});const pageNote=$('#kwami-spontaneous-note'),floatNote=$('#kwami-float-note');if(pageNote)pageNote.textContent=view==='companion'?(note||''):'';if(floatNote){floatNote.textContent=note||'';floatNote.hidden=!note;}}
    if (view === 'curiosidades') loadCuriositiesStatus();
    if (view === 'games') { renderGameHub(); }
    if (view === 'stories') loadStories();
    if (view === 'videos') loadVideos();
    if (view === 'events') loadEvents();
    if (view !== 'messages') clearInterval(state.pollTimer);
    if (view !== 'games') { clearGameTimers(); window.MiraGames3D?.dispose(); }
  }
  function updateAccountUI() {
    const user = state.user;
    if (!user) return;
    const name = user.username || 'Portador';
    const handle = user.login_username || 'portador';
    $('#sidebar-username').textContent = name;
    $('#sidebar-handle').textContent = `@${handle}`;
    const content = user.avatar_url ? (String(user.avatar_media_type||'').startsWith('video/') ? `<video src="${escapeHTML(resolveMediaUrl(user.avatar_url))}" autoplay muted loop playsinline></video>` : `<img src="${escapeHTML(resolveMediaUrl(user.avatar_url))}" alt="">`) : `<span>${escapeHTML(initials(name))}</span>`;
    $('#sidebar-avatar').innerHTML = content;
    $('#top-avatar').innerHTML = content;
    $('#composer-avatar').innerHTML = content;
    $('#composer-name').textContent = `Compartilhe com a comunidade, ${name}`;
    $('#app-shell').classList.toggle('offline-mode', !!state.offlineMode || !!state.connectionOffline);
    const officialBadge = $('#profile-official-badge');
    if (officialBadge) officialBadge.hidden = !state.user.official_account?.is_official;
    const canUseAdminMenu = !!state.token && ADMIN_STAFF_ROLES.has(user.role) && !state.officialToken && !state.offlineMode && !state.connectionOffline;
    if (!canUseAdminMenu && state.adminAccessRevealed) setAdminAccessRevealed(false);
  }
  function updateMiraculousPickerPreview(key) {
    const selected = MIRACULOUS_NAMES[key] ? key : '';
    const preview = $('#miraculous-selected-preview');
    const art = $('#selected-miraculous-art');
    const title = $('#selected-miraculous-title');
    const kwami = $('#selected-miraculous-kwami');
    const kwamiArt = $('#selected-miraculous-kwami-art');
    if (!preview || !art || !title || !kwami) return;
    preview.classList.toggle('has-selection', Boolean(selected));
    art.src = miraculousAsset(selected || 'borboleta', 'symbol.png');
    art.alt = selected ? `Símbolo do Miraculous ${MIRACULOUS_NAMES[selected]}` : 'Símbolo de Miraculous';
    if (kwamiArt) { kwamiArt.src = miraculousAsset(selected || 'borboleta', 'kwami.png'); kwamiArt.alt = selected ? `Kwami ${KWAMI_NAMES[selected]}` : 'Prévia de um Kwami'; }
    title.textContent = selected ? MIRACULOUS_NAMES[selected] : 'Escolha uma joia';
    kwami.textContent = selected ? `Kwami ${KWAMI_NAMES[selected]}` : 'Seu Kwami está esperando.';
  }
  function showMiraculousPicker(canCancel = false) {
    state.pickerCanCancel = canCancel;
    state.selectedMiraculous = state.user?.miraculous || '';
    updateMiraculousPickerPreview(state.selectedMiraculous);
    $('#auth-screen').hidden = true;
    $('#app-shell').hidden = true;
    $('#miraculous-screen').hidden = false;
    $('#miraculous-error').textContent = '';
    $('#cancel-miraculous').hidden = !canCancel;
    $$('.miraculous-option,.miraculous-hotspot').forEach(card => { const selected = card.dataset.miraculous === state.selectedMiraculous; card.classList.toggle('selected', selected); card.setAttribute('aria-pressed', String(selected)); });
    $('#confirm-miraculous').disabled = !state.selectedMiraculous;
    $('#confirm-miraculous').textContent = state.selectedMiraculous ? 'Salvar meu Miraculous ↗' : 'Confirmar escolha ↗';
    // Um Miraculous oficial pode ter quantos portadores quiser. A seleção é individual por conta;
    // a disponibilidade global nunca desabilita uma joia para outra pessoa.
    const customPicker=$('#picker-custom-miraculous');
    if(customPicker) customPicker.hidden=false;
    $$('.miraculous-option').forEach(card=>{card.disabled=false;card.classList.remove('is-occupied');card.removeAttribute('aria-disabled');});
  }
  async function confirmMiraculous() {
    if (!state.selectedMiraculous) { $('#miraculous-error').textContent = 'Escolha uma joia para continuar.'; return; }
    const button = $('#confirm-miraculous');
    button.disabled = true;
    $('#miraculous-error').textContent = '';
    try {
      const data = await request('/api/me/miraculous', { method: 'PATCH', body: JSON.stringify({ miraculous: state.selectedMiraculous }) });
      state.user = { ...state.user, ...data.user };
      persistCachedUser(state.user); updateMiraculousUI();
      $('#miraculous-screen').hidden = true;
      $('#app-shell').hidden = false;
      updateAccountUI();
      setView(state.pickerCanCancel ? state.pickerReturnView : 'home');
      deferNonCritical(()=>Promise.allSettled([loadNotifications(),loadRealtimeConfig(),loadKwamiCompanion(),connectSocialSocket(),registerPushSilently()]));
      startAppPolling();
      toast(`Seu Miraculous ${MIRACULOUS_NAMES[state.selectedMiraculous]} foi salvo na sua conta! ✦`);
    } catch (error) {
      $('#miraculous-error').textContent = error.message;
      button.disabled = false;
    }
  }
  function updateMiraculousUI() {
    const custom = state.user?.custom_miraculous || null;
    if (state.user) { persistCachedUser(state.user); window.MFKwamiLocal?.activate(state.user, state.user.miraculous, custom); }
    const name = custom?.name || MIRACULOUS_NAMES[state.user?.miraculous] || 'Não escolhido';
    const welcome = $('#welcome-miraculous');
    const profile = $('#profile-miraculous-name');
    if (welcome) welcome.textContent = `SUA JOIA · ${name.toUpperCase()}`;
    if (profile) profile.textContent = name;
    const activeMiraculous = MIRACULOUS_NAMES[state.user?.miraculous] ? state.user.miraculous : 'borboleta';
    if ($('#app-shell')) $('#app-shell').dataset.miraculous = activeMiraculous;
    document.body.dataset.miraculous = activeMiraculous;
    const companionName = custom?.kwami_name ? custom.kwami_name : (KWAMI_NAMES[state.user?.miraculous] || (name === 'Não escolhido' ? 'Seu Kwami' : `Kwami da ${name}`));
    if ($('#kwami-name-title')) $('#kwami-name-title').textContent = companionName;
    if ($('#kwami-jewel-label')) $('#kwami-jewel-label').textContent = name === 'Não escolhido' ? 'COMPANHEIRO DIGITAL' : `COMPANHEIRO DO ${name.toUpperCase()}`;
    if ($('#kwami-float-name')) $('#kwami-float-name').textContent = companionName;
    if ($('#kwami-float-personality')) $('#kwami-float-personality').textContent = custom ? 'Personalidade da comunidade' : (KWAMI_TRAITS[state.user?.miraculous] || 'Companheiro mágico');
    if ($('#kwami-float-image')) $('#kwami-float-image').src = miraculousAsset(state.user?.miraculous || 'borboleta','kwami.png');
    const customSigil=custom?.sigil||'';for(const id of ['#kwami-float-custom-sigil','#kwami-stage-custom-sigil']){const node=$(id);if(node){node.textContent=customSigil;node.hidden=!customSigil;node.style.setProperty('--kwami-custom-color',custom?.accent_color||'#d4c1ff');}}
    if($('#app-shell'))$('#app-shell').style.setProperty('--kwami-custom-color',custom?.accent_color||'#d4c1ff');
    updateMiraculousArtwork(state.user?.miraculous);
    const themeKey = MIRACULOUS_NAMES[state.user?.miraculous] ? state.user.miraculous : 'borboleta';
    const food = $('#kwami-food-image'); if(food) food.src = `assets__kwami__food__${themeKey}.png`;
    const egg = $('#kwami-egg-symbol'); if(egg) egg.src = miraculousAsset(themeKey,'symbol.png');
  }
  function syncOfficialSessionBanner(){
    const banner=$('#official-session-banner');if(!banner)return;
    banner.hidden=!state.officialToken;
    if(state.officialToken){
      banner.querySelector('strong').textContent=`Modo conta oficial · @${state.user?.login_username||state.user?.username||'perfil'}`;
      const exit=banner.querySelector('#official-session-exit');
      let hasAdminReturn=false;try{hasAdminReturn=Boolean(sessionStorage.getItem('mf_miradm_return_token'));}catch{}
      if(exit)exit.textContent=hasAdminReturn?'Voltar ao MiraDM':'Voltar à minha conta';
    }
  }
  async function connectSocialSocket(){
    if((!state.token&&!state.officialToken)||state.connectionOffline)return;
    if(state.socialSocket?.connected)return;
    if(!state.socialSocketLoading){state.socialSocketLoading=new Promise((resolve,reject)=>{
      if(window.io)return resolve();
      const script=document.createElement('script');script.src=`${API_BASE}/socket.io/socket.io.js`;script.async=true;
      script.onload=()=>window.io?resolve():reject(new Error('Socket.IO indisponível.'));
      script.onerror=()=>reject(new Error('Não foi possível carregar Socket.IO.'));document.head.appendChild(script);
    }).finally(()=>{state.socialSocketLoading=null;});}
    try{await state.socialSocketLoading;const socket=window.io(API_BASE,{auth:{token:state.officialToken||state.token},transports:['websocket','polling'],reconnection:true});state.socialSocket=socket;
      socket.on('connect',()=>{
        if(state.activeConversation)socket.emit('conversation:watch',{conversation_id:Number(state.activeConversation)});
      });
      socket.on('presence:update',payload=>{const id=Number(payload.user_id);if(!id)return;state.presenceUsers.set(id,{online:Boolean(payload.online),last_seen_at:payload.last_seen_at});document.querySelectorAll(`[data-presence-id="${id}"]`).forEach(node=>{node.textContent=payload.online?'Online':'Offline';node.classList.toggle('is-online',Boolean(payload.online));node.classList.toggle('is-offline',!payload.online);});});
      socket.on('notification:new',()=>loadNotifications());
      socket.on('message:new',()=>{
        if(state.view==='messages')loadConversations();
      });
      socket.on('conversation:message',payload=>{
        if(Number(payload?.conversation_id)===Number(state.activeConversation))refreshActiveConversation();
      });
      socket.on('conversation:typing',payload=>{
        if(Number(payload?.conversation_id)!==Number(state.activeConversation)||Number(payload?.user_id)===Number(state.user?.id))return;
        const status=$('#chat-user-status');
        if(status)status.textContent=payload.typing?'Digitando…':'Conversa privada';
      });
      socket.on('disconnect',()=>{state.presenceUsers.clear();});
    }catch(error){console.warn('[MiraFriends realtime]',error.message);}
  }
  function presenceBadge(userId){const known=state.presenceUsers.get(Number(userId));return `<small class="presence-badge ${known?.online?'is-online':'is-offline'}" data-presence-id="${Number(userId)}">${known?known.online?'Online':'Offline':'Verificando…'}</small>`;}
  async function refreshPresence(userIds){
    const ids=[...new Set((userIds||[]).map(Number).filter(n=>Number.isSafeInteger(n)&&n>0))].slice(0,12);
    await Promise.all(ids.map(async id=>{
      const current=state.presenceUsers.get(id);
      if(current?.checkedAt && Date.now()-current.checkedAt<60000){
        document.querySelectorAll(`[data-presence-id="${id}"]`).forEach(node=>{node.textContent=current.online?'Online':'Offline';node.classList.toggle('is-online',current.online);node.classList.toggle('is-offline',!current.online);});
        return;
      }
      try{const data=await request(`/api/users/${id}/presence`);const value={online:Boolean(data.online),last_seen_at:data.last_seen_at,checkedAt:Date.now()};state.presenceUsers.set(id,value);document.querySelectorAll(`[data-presence-id="${id}"]`).forEach(node=>{node.textContent=value.online?'Online':'Offline';node.classList.toggle('is-online',value.online);node.classList.toggle('is-offline',!value.online);});}catch{}
    }));
  }
  function startPresenceHeartbeat() {
    if (state.presenceTimer) clearInterval(state.presenceTimer);
    const beat = () => { if (state.token || state.officialToken) request('/api/presence/heartbeat', { method: 'POST', body: '{}' }).catch(() => {}); };
    beat();
    state.presenceTimer = setInterval(beat, 60000);
  }
  function deferNonCritical(callback){
    if('requestIdleCallback' in window) window.requestIdleCallback(callback,{timeout:2200});
    else window.setTimeout(callback,900);
  }
  function startAppPolling() {
    if ((!state.token&&!state.officialToken) || state.connectionOffline) return;
    startPresenceHeartbeat();
    startMagicCallPolling();
    if (!window.__mfStoryCountdownTimer) window.__mfStoryCountdownTimer=setInterval(()=>{if(!document.hidden&&state.token&&state.view==='stories')loadStories();},90000);
    if (!window.__mfSocialPollTimer) window.__mfSocialPollTimer = setInterval(() => {
      if ((!state.token && !state.officialToken) || document.hidden) return;
      state.socialPollCount += 1;
      if (state.socialPollCount % 2 === 0) loadNotifications();
      if (!state.socialSocket && state.view === 'home' && state.socialPollCount % 2 === 0) loadFeed();
      if (state.view === 'explore' && state.socialPollCount % 3 === 0) loadPortadores();
      if(state.socialPollCount % 2 === 0)checkTeamSignals();
    }, 60000);
  }
  async function openApp() {
    $('#auth-screen').hidden = true;
    if (!state.user?.miraculous && !state.user?.custom_miraculous_id) { showMiraculousPicker(false); return; }
    $('#miraculous-screen').hidden = true;
    $('#app-shell').hidden = false;
    $('#kwami-floating-widget').hidden = true;
    syncOfficialSessionBanner();
    $('#connection-offline-banner').hidden = !state.connectionOffline;
    updateAccountUI();
    updateMiraculousUI();
    if (state.connectionOffline) {
      setServerStatus('offline', 'Sessão local · servidor indisponível');
      setView('companion');
      loadKwamiChat();
      return;
    }
    setView('home');
    // A tela inicial solicita feed e Stories uma única vez. Outras telas carregam apenas ao serem abertas.
    deferNonCritical(() => {
      if(!state.token&&!state.officialToken)return;
      Promise.allSettled([loadNotifications(),loadRealtimeConfig(),connectSocialSocket(),loadKwamiCompanion(),registerPushSilently(),checkTeamSignals(),loadMiraxProfile()]);
    });
    startAppPolling();
    await promptPendingBackupIfAny();
  }
  function renderPost(post, compact = false) {
    const liked = Number(post.liked_by_me) === 1 || post.liked_by_me === true;
    const media = post.media_url ? (post.media_type === 'video' || post.post_type === 'video' ? `<video class="post-media-video" src="${escapeHTML(resolveMediaUrl(post.media_url))}" ${post.cover_url?`poster="${escapeHTML(resolveMediaUrl(post.cover_url))}"`:''} controls playsinline preload="metadata"></video>` : `<img class="post-media-image" src="${escapeHTML(resolveMediaUrl(post.media_url))}" alt="Imagem da publicação" loading="lazy">`) : '';
    const comments = state.commentsOpen.has(String(post.id));
    const me = Number(post.user_id) === Number(state.user?.id);
    return `<article class="post-card" data-post-id="${Number(post.id)}">
      <header class="post-head">${avatar(post.username, post.avatar_url,'post-avatar',post.avatar_media_type)}<div class="post-author"><strong>${escapeHTML(post.username || 'Portador')} ${verifiedBadge(post.verified)} ${officialAccountBadge(post.official_account)} ${profileLabelsHTML(post.labels)}</strong><small>${escapeHTML(formatDate(post.created_at))}</small><small class="post-miraculous">✦ ${escapeHTML(MIRACULOUS_NAMES[post.miraculous] || 'Portador')}</small>${presenceBadge(post.user_id)}</div>${me ? `<div class="post-owner-controls"><button type="button" data-edit-post="${Number(post.id)}">Editar</button><button type="button" data-delete-post="${Number(post.id)}">Excluir</button></div>` : (post.are_friends ? '<button class="post-menu" type="button" data-message-user="'+Number(post.user_id)+'" aria-label="Enviar mensagem">···</button>' : '<span class="post-menu post-menu-locked" title="Envie uma solicitação de amizade para conversar" aria-label="Mensagens disponíveis apenas para amigos">♡</span>')}</header>
      ${post.body ? `<p class="post-body">${renderMentions(post.body)}</p>` : ''}${media}
      <div class="post-stats"><span>${Number(post.likes_count || 0)} curtida(s)</span><span>${Number(post.comments_count || 0)} comentário(s)</span></div>
      <div class="post-actions"><button class="post-action ${liked ? 'liked' : ''}" type="button" data-like-post="${Number(post.id)}">${liked ? '♥ Curtido' : '♡ Curtir'}</button><button class="post-action" type="button" data-save-post="${Number(post.id)}">${post.saved_by_me?'▣ Salvo':'▢ Salvar'}</button><button class="post-action" type="button" data-toggle-comments="${Number(post.id)}">▤ Comentar</button>${!me ? `${post.are_friends ? `<button class="post-action" type="button" data-message-user="${Number(post.user_id)}">◇ Mensagem</button>` : `<button class="post-action" type="button" disabled title="Adicione a pessoa como amiga para enviar mensagens">◇ Apenas amigos</button>`}<button class="post-action report-action" type="button" data-report-type="post" data-report-id="${Number(post.id)}">⚑ Denunciar</button>` : ''}</div>
      <section class="post-comments" data-comments-panel="${Number(post.id)}" ${comments ? '' : 'hidden'}><div class="comment-list" id="comments-${Number(post.id)}"><p class="muted-copy">Carregando comentários...</p></div><form class="comment-form" data-comment-form="${Number(post.id)}"><input name="body" maxlength="1000" placeholder="Escreva um comentário..." required><button type="submit">Enviar</button></form></section>
    </article>`;
  }
  async function loadFeed() {
    if (!state.token || state.view !== 'home') return;
    const host = $('#feed-list');
    if (!host) return;
    host.innerHTML = '<div class="loading-card"><span class="loader"></span> Carregando publicações do servidor...</div>';
    try {
      const data = await request('/api/posts');
      host.innerHTML = data.posts?.length ? data.posts.map(post => renderPost(post)).join('') : '<div class="empty-state">Ainda não há publicações. Seja a primeira pessoa a compartilhar um momento! ✦</div>'; await refreshPresence((data.posts||[]).map(post=>post.user_id));
    } catch (error) {
      host.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`;
    }
  }
  function renderProfileBanner(cover, source, mediaType = '') {
    if (!cover) return;
    cover.querySelectorAll('.profile-banner-image,.profile-banner-video').forEach(node => node.remove());
    cover.style.backgroundImage = '';
    const hasMedia = Boolean(source);
    cover.classList.toggle('has-banner-media', hasMedia);
    if (!hasMedia) return;
    const isVideo = String(mediaType).startsWith('video/');
    const media = document.createElement(isVideo ? 'video' : 'img');
    media.className = isVideo ? 'profile-banner-video' : 'profile-banner-image';
    media.src = resolveMediaUrl(source);
    if (isVideo) {
      media.autoplay = true;
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      media.setAttribute('aria-label', 'Vídeo do banner do perfil');
      media.play?.().catch(() => {});
    } else {
      media.alt = 'Banner do perfil';
      media.loading = 'eager';
      media.decoding = 'async';
      media.addEventListener('error', () => {
        media.remove();
        cover.classList.remove('has-banner-media');
      }, { once: true });
    }
    cover.prepend(media);
  }

  async function loadOwnProfile() {
    if (!state.token || !state.user) return;
    try {
      const data = await request(`/api/users/${state.user.id}`);
      const user = data.user;
      state.user = { ...state.user, username: user.username, nickname: user.username, bio: user.bio, avatar_url: user.avatar_url, banner_url: user.banner_url, avatar_media_type:user.avatar_media_type, banner_media_type:user.banner_media_type, verified: user.verified, labels: user.labels || [], official_account: user.official_account || null };
      updateAccountUI();
      updateMiraculousUI();
      $('#profile-display-name').innerHTML = `${escapeHTML(user.username)} ${verifiedBadge(user.verified)}`;
      $('#profile-labels').innerHTML = officialAccountBadge(user.official_account) + profileLabelsHTML(user.labels, 'Etiquetas disponíveis aparecem aqui quando a equipe reconhecer este perfil.');
      $('#profile-handle').textContent = `@${state.user.login_username || 'portador'}`;
      $('#profile-bio-display').innerHTML = renderMentions(user.bio || 'Conte um pouco sobre você.');
      $('#profile-name-input').value = user.username || '';
      $('#profile-bio-input').value = user.bio || '';
      if($('#profile-show-saved'))$('#profile-show-saved').checked=Boolean(user.show_saved_posts);
      $('#profile-post-count').textContent = Number(user.posts_count || 0);
      $('#profile-follower-count').textContent = Number(user.followers_count || 0);
      $('#profile-following-count').textContent = Number(user.following_count || 0);
      $('#profile-avatar').innerHTML = user.avatar_url ? (String(user.avatar_media_type||'').startsWith('video/') ? `<video src="${escapeHTML(resolveMediaUrl(user.avatar_url))}" autoplay muted loop playsinline aria-label="Vídeo de perfil"></video>` : `<img src="${escapeHTML(resolveMediaUrl(user.avatar_url))}" alt="Foto de perfil">`) : `<span>${escapeHTML(initials(user.username))}</span>`;
      const cover = $('#profile-cover-art');
      if (cover) renderProfileBanner(cover, user.banner_url || '', user.banner_media_type || '');
      $('#verified-manager').hidden = !['owner','admin'].includes(state.user.role);
      $('#profile-posts').innerHTML = data.posts?.length ? data.posts.map(post => renderPost(post, true)).join('') : '<div class="empty-state">Você ainda não publicou nada. Que tal compartilhar seu primeiro momento?</div>';
    } catch (error) {
      $('#profile-error').textContent = error.message;
    }
  }
  function compressImage(file, maxWidth = 1280, maxHeight = 1280, maxBytes = 780 * 1024) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return reject(new Error('Escolha uma imagem PNG, JPG ou WebP.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('Imagem inválida.'));
        image.onload = () => {
          const ratio = Math.min(1, maxWidth / image.width, maxHeight / image.height);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.width * ratio));
          canvas.height = Math.max(1, Math.round(image.height * ratio));
          const context = canvas.getContext('2d');
          if (!context) return reject(new Error('Não foi possível otimizar a imagem.'));
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          let quality = .86;
          const encode = () => {
            const data = canvas.toDataURL('image/jpeg', quality);
            if (data.length <= maxBytes * 1.38 || quality <= .48) {
              if (data.length > 1100000) return reject(new Error('A imagem continua muito grande. Escolha outra menor.'));
              return resolve(data);
            }
            quality -= .08;
            encode();
          };
          encode();
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  async function submitPost(event) {
    event.preventDefault();
    const button = $('#post-form button[type="submit"]');
    const body = $('#post-body').value.trim();
    if (!body && !state.postImageData) { $('#post-error').textContent = 'Escreva algo ou adicione uma foto ou vídeo.'; return; }
    button.disabled = true; $('#post-error').textContent = '';
    try {
      const visibility=$('#post-visibility')?.value||'public';
      const finalMediaData=state.postMediaType==='image'&&state.postImageData
        ? await renderFilteredImage(state.postImageData,state.creatorFilter)
        : state.postImageData;
      const payload=state.postMediaType==='video'
        ? {media_data:finalMediaData,cover_media_data:state.postCoverData||undefined,caption:body,visibility}
        : {body,media_data:finalMediaData||undefined,cover_media_data:state.postCoverData||undefined,media_type:'image',visibility};
      await request(state.postMediaType==='video'?'/api/videos':'/api/posts', { method:'POST', body:JSON.stringify(payload) });
      $('#post-body').value='';$('#post-image').value='';$('#post-image-name').textContent='Nenhuma mídia selecionada';
      $('#post-image-preview').hidden=true;$('#post-image-preview').removeAttribute('src');
      $('#post-video-preview').hidden=true;$('#post-video-preview').removeAttribute('src');
      $('#creator-cover-file').value='';state.postImageData='';state.postCoverData='';state.postMediaType='image';state.creatorFilter='none';$('#post-image-preview').style.filter='none';applyCreatorFilter('none');
      closeCreatorModal();toast('Publicação enviada ao servidor MiraFriends! ✦');
      await Promise.allSettled([loadFeed(),loadVideos(),loadOwnProfile()]);
    } catch(error){$('#post-error').textContent=error.message;} finally {button.disabled=false;}
  }
  async function toggleLike(postId, button) {
    button.disabled = true;
    try {
      const data = await request(`/api/posts/${postId}/like`, { method: 'POST', body: '{}' });
      const card = button.closest('.post-card');
      const stats = card?.querySelector('.post-stats span');
      button.classList.toggle('liked', data.liked);
      button.textContent = data.liked ? '♥ Curtido' : '♡ Curtir';
      if (stats) stats.textContent = `${data.likes_count} curtida(s)`;
    } catch (error) { toast(error.message); }
    finally { button.disabled = false; }
  }
  async function loadComments(postId) {
    const list = $(`#comments-${postId}`);
    if (!list) return;
    try {
      const data = await request(`/api/posts/${postId}/comments`);
      const comments=Array.isArray(data.comments)?data.comments:[];
      const canManage=comment=>Number(comment.user_id)===Number(state.user?.id)||['creator','owner','admin'].includes(state.user?.role);
      const renderComment=comment=>`<div class="comment-item" data-comment-id="${Number(comment.id)}">${avatar(comment.username,comment.avatar_url,'post-avatar',comment.avatar_media_type)}<div class="comment-bubble"><strong>${escapeHTML(comment.username)}</strong><span>${renderMentions(comment.body)}</span><small>${escapeHTML(formatDate(comment.created_at))}</small><div class="comment-manage"><button type="button" data-reply-comment="${Number(comment.id)}" data-comment-post="${Number(postId)}">Responder</button>${canManage(comment)?`<button type="button" data-edit-comment="${Number(comment.id)}" data-comment-post="${Number(postId)}">Editar</button><button type="button" data-delete-comment="${Number(comment.id)}" data-comment-post="${Number(postId)}">Excluir</button>`:''}</div></div></div>`;
      const roots=comments.filter(c=>!c.parent_id);
      list.innerHTML=roots.length?roots.map(root=>`${renderComment(root)}<div class="comment-replies">${comments.filter(c=>Number(c.parent_id)===Number(root.id)).map(renderComment).join('')}</div>`).join(''):'<p class="muted-copy">Ainda não há comentários. Comece a conversa!</p>';
    } catch (error) { list.textContent = error.message; }
  }
  async function submitComment(event) {
    event.preventDefault();
    const form = event.target.closest('[data-comment-form]');
    if (!form) return;
    const postId = Number(form.dataset.commentForm);
    const input = $('input[name="body"]', form);
    const body = input.value.trim();
    if (!body) return;
    const button = $('button', form); button.disabled = true;
    try {
      const parentId=form.dataset.parentId?Number(form.dataset.parentId):null;
      await request(`/api/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ body, parent_id:parentId }) });
      delete form.dataset.parentId;
      input.value = '';
      await loadComments(postId);
      await loadFeed();
    } catch (error) { toast(error.message); }
    finally { button.disabled = false; }
  }
  function renderPerson(user) {
    const following = Number(user.followed_by_me) === 1 || user.followed_by_me === true;
    const requested = Boolean(user.requested_by_me);
    const friendAction = user.are_friends
      ? '<span class="friend-state-pill">♡ Amigos</span>'
      : user.friend_request_received
        ? `<button type="button" data-friend-accept="${Number(user.incoming_friend_request_id || 0)}">Aceitar amizade</button>`
        : user.friend_request_sent
          ? '<button type="button" disabled>Solicitação enviada</button>'
          : `<button type="button" data-friend-request="${Number(user.id)}">＋ Solicitar amizade</button>`;
    const messageAction = user.are_friends
      ? `<button class="secondary" type="button" data-message-user="${Number(user.id)}">Mensagem</button>`
      : '<button class="secondary" type="button" disabled title="Só amigos podem trocar mensagens">Mensagem (amigos)</button>';
    return `<article class="person-card" data-person-id="${Number(user.id)}"><div class="person-card-top">${avatar(user.username, user.avatar_url,'post-avatar',user.avatar_media_type)}<div><h3>${escapeHTML(user.username)} ${verifiedBadge(user.verified)} ${officialAccountBadge(user.official_account)}</h3><div class="person-labels">${profileLabelsHTML(user.labels)}</div><small class="person-miraculous">✦ ${escapeHTML(MIRACULOUS_NAMES[user.miraculous] || 'Portador')}</small>${presenceBadge(user.id)}<small>${Number(user.followers_count || 0)} seguidor(es)</small></div></div><p>${renderMentions(user.bio || 'Ainda não adicionou uma descrição.')}</p><div class="person-card-actions"><button class="secondary" type="button" data-open-public-profile="${Number(user.id)}">Abrir perfil</button>${friendAction}<button type="button" class="secondary" data-follow-user="${Number(user.id)}" ${requested?'disabled':''}>${following ? '✓ Seguindo' : requested ? 'Pedido de seguir enviado' : '+ Seguir'}</button>${messageAction}<button class="secondary" type="button" data-report-type="user" data-report-id="${Number(user.id)}">Denunciar</button></div></article>`;
  }
  async function openPublicProfile(userId){const modal=$('#public-profile-modal'),host=$('#public-profile-body');if(!modal||!host)return;modal.hidden=false;host.innerHTML='<div class="loading-card">Carregando perfil…</div>';try{const data=await request(`/api/users/${userId}`);const user=data.user;const tabs=[['posts','Publicações',data.posts||[]],['liked_posts','Curtidas',data.liked_posts||[]],...(data.saved_posts_visible?[['saved_posts','Salvos',data.saved_posts||[]]]:[]),['followers','Seguidores',data.followers||[]],['following','Seguindo',data.following||[]]];host.innerHTML=`<div class="public-profile-head">${avatar(user.username,user.avatar_url,'avatar-profile',user.avatar_media_type)}<div><h2>${escapeHTML(user.username)} ${verifiedBadge(user.verified)} ${officialAccountBadge(user.official_account)}</h2><small>@${escapeHTML(user.login_username||'portador')}</small><p>${renderMentions(user.bio||'Sem biografia.')}</p></div></div><div class="public-profile-tabs">${tabs.map((t,i)=>`<button type="button" data-public-tab="${t[0]}" class="${i===0?'active':''}">${t[1]}</button>`).join('')}</div><div id="public-profile-tab-body">${renderPublicProfileTab(tabs[0][0],tabs[0][2])}</div>`;modal.dataset.profileId=String(userId);modal._profileTabs=tabs;}catch(error){host.innerHTML=`<div class="empty-state">${escapeHTML(error.message)}</div>`;}}
  function renderPublicProfileTab(key,items){if(key==='followers'||key==='following')return items.length?`<div class="people-grid">${items.map(user=>`<article class="person-card">${avatar(user.username,user.avatar_url,'post-avatar',user.avatar_media_type)}<strong>${escapeHTML(user.username)}</strong><small>${escapeHTML(MIRACULOUS_NAMES[user.miraculous]||'Portador')}</small></article>`).join('')}</div>`:'<div class="empty-state">Nenhuma conta para mostrar.</div>';return items.length?`<div class="feed-list">${items.map(post=>renderPost(post,true)).join('')}</div>`:'<div class="empty-state">Nenhuma publicação nesta seção.</div>';}
  async function loadSuggestions() {
    if (!state.token&&!state.officialToken) return;
    const host = $('#suggestions-list');
    if (!host) return;
    try {
      const data = await request('/api/users/suggestions');
      host.innerHTML = data.users?.length ? data.users.slice(0, 5).map(user => `<div class="suggestion-item">${avatar(user.username, user.avatar_url,'post-avatar',user.avatar_media_type)}<div class="suggestion-info"><strong>${escapeHTML(user.username)} ${officialAccountBadge(user.official_account)}</strong><span class="suggestion-labels">${profileLabelsHTML(user.labels)}</span>${presenceBadge(user.id)}<small>✦ ${escapeHTML(MIRACULOUS_NAMES[user.miraculous] || 'Portador')}</small><small>${Number(user.followers_count || 0)} seguidores</small></div><button class="mini-follow" type="button" data-follow-user="${Number(user.id)}" ${user.requested_by_me?'disabled':''}>${user.followed_by_me?'✓ Seguindo':user.requested_by_me?'Solicitação enviada':'+ Seguir'}</button></div>`).join('') : '<p class="muted-copy">Novas pessoas aparecerão por aqui.</p>';
      const results = $('#people-results');
      if (results && state.view === 'explore' && !$('#people-search-input').value.trim()) {
        results.innerHTML = data.users?.length ? data.users.map(renderPerson).join('') : '<div class="empty-state">Ainda não há outras contas por aqui.</div>';
      } await refreshPresence((data.users||[]).map(u=>u.id));
    } catch (error) { host.innerHTML = `<p class="muted-copy">${escapeHTML(error.message)}</p>`; }
  }
  function renderCallSelection() {
    const button=$('#call-selected-miraculous');
    if(button){button.disabled=state.callSelection.size===0;button.textContent=`◉ Chamar selecionados (${state.callSelection.size})`;}
    $$('.holder-card').forEach(card=>card.classList.toggle('is-call-selected',state.callSelection.has(card.dataset.holderKey)));
  }
  function toggleCallSelection(key) {
    if(state.callSelection.has(key))state.callSelection.delete(key);else state.callSelection.add(key);
    renderCallSelection();
  }
  async function loadPortadores() {
    if (!state.token&&!state.officialToken) return;
    const host = $('#holder-grid');
    if (!host) return;
    try {
      const data = await request('/api/portadores');
      state.holderGroups=data.groups||[];
      host.innerHTML = state.holderGroups.map(group => {
        const key=String(group.key||group.slug||'');
        const official=Boolean(MIRACULOUS_NAMES[group.slug]);
        const emblem=official?`<img src="${miraculousAsset(group.slug,'symbol.png')}" alt="Símbolo do ${escapeHTML(group.name)}">`:`<span>${escapeHTML(group.symbol||'✧')}</span>`;
        const holders=Array.isArray(group.holders)?group.holders:[];
        return `<article class="holder-card" data-holder-key="${escapeHTML(key)}" style="--holder-accent:${escapeHTML(group.color||'#a58bea')}"><button class="holder-sigil" type="button" data-holder-symbol="${escapeHTML(key)}" data-team-miraculous="${escapeHTML(key)}" aria-label="Selecionar símbolo de ${escapeHTML(group.name)}">${emblem}</button><div><strong>${escapeHTML(group.name)}</strong><small>${holders.length} portador(es)</small></div><div class="holder-stack">${holders.slice(0,3).map(user => avatar(user.username,user.avatar_url,'holder-avatar')).join('') || '<span class="holder-empty">—</span>'}</div>${holders.length ? `<div class="holder-names" aria-label="Todos os portadores de ${escapeHTML(group.name)}">${holders.map(user => `<span class="holder-team-row">${avatar(user.username,user.avatar_url,'holder-name-avatar',user.avatar_media_type)}<span>${escapeHTML(user.username)} ${verifiedBadge(user.verified)}</span><button type="button" data-team-add="${Number(user.id)}" data-team-miraculous="${escapeHTML(key)}">＋ Equipe</button></span>`).join('')}</div><div class="holder-call-actions"><button class="mini-follow" type="button" data-call-holder="${escapeHTML(key)}">Chamar ${holders.length>1?'portadores':'portador'}</button><button class="holder-select-button" type="button" data-select-holder="${escapeHTML(key)}">Selecionar</button></div>` : '<small class="holder-vacant">Aguardando portador</small>'}</article>`;
      }).join('');
      const create=$('#create-custom-miraculous');
      if(create){create.hidden=false;create.title='Criar uma joia personalizada sem limitar os portadores dos Miraculous oficiais.';}
      renderCallSelection();
    } catch (error) { host.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`; }
  }
  async function loadCuriositiesStatus(){
    const node=$('#curiosities-server-status');if(!node)return;
    try{const response=await fetch(`${API_BASE}/health`,{mode:'cors',cache:'no-store'});const data=await response.json();if(!response.ok||!data.ok)throw new Error('O servidor não confirmou disponibilidade.');node.textContent=`Servidor ${data.version} conectado · banco: ${data.database_connected?'conectado':'não confirmado'} · jogos online: ${data.features?.includes('online-games')?'disponíveis':'não informados'}.`;}catch(error){node.textContent=`Não foi possível confirmar o estado agora: ${error.message}`;}
  }
  async function searchUsers(query) {
    const host = $('#people-results');
    const value = String(query || '').trim();
    if (value.length < 2) { $('#explore-results-title').textContent = 'Sugestões para você'; await loadSuggestions(); return; }
    $('#explore-results-title').textContent = `Resultados para “${value}”`;
    host.innerHTML = '<div class="loading-card"><span class="loader"></span> Procurando no servidor...</div>';
    try {
      const data = await request(`/api/users/search?q=${encodeURIComponent(value)}`);
      host.innerHTML = data.users?.length ? data.users.map(renderPerson).join('') : '<div class="empty-state">Não encontramos ninguém com esse nome.</div>'; await refreshPresence((data.users||[]).map(u=>u.id));
    } catch (error) { host.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`; }
  }
  async function toggleFollow(userId, button) {
    button.disabled = true;
    let pendingRequest = false;
    try {
      const data = await request(`/api/users/${userId}/follow`, { method: 'POST', body: '{}' });
      button.textContent = data.requested ? 'Solicitação enviada' : data.following ? '✓ Seguindo' : '+ Seguir';
      if (data.requested) { pendingRequest = true; toast('Pedido enviado. A pessoa precisa aprovar antes de você seguir.'); }
      const card = button.closest('.person-card');
      const count = card?.querySelector('.person-card-top small');
      if (count) {
        const current = Number(count.textContent.match(/\d+/)?.[0] || 0);
        count.textContent = `${Math.max(0, current + (data.following ? 1 : -1))} seguidor(es)`;
      }
      if (state.view === 'home') loadSuggestions();
      if (state.view === 'profile') loadOwnProfile();
    } catch (error) { toast(error.message); }
    finally { button.disabled = pendingRequest; }
  }
  async function openConversationWith(userId) {
    try {
      const data = await request('/api/messages/conversations', { method: 'POST', body: JSON.stringify({ user_id: Number(userId) }) });
      state.activeConversation = Number(data.conversation.id);
      state.activeOtherUser = Number(userId);
      setView('messages', { skipMessagesLoad: true });
      await loadConversations();
      await openConversation(state.activeConversation, state.activeOtherUser);
    } catch (error) { toast(error.message); }
  }
  async function loadConversations() {
    if (!state.token&&!state.officialToken) return;
    const host = $('#conversation-list');
    if (!host) { console.warn('[MiraFriends messages] #conversation-list ausente; ignorando renderização.'); return; }
    host.setAttribute('aria-busy','true');
    try {
      const data = await request('/api/messages/conversations');
      const conversations = Array.isArray(data.conversations) ? data.conversations : [];
      const unreadTotal = conversations.reduce((sum, item) => sum + Number(item.unread_count || 0), 0);
      const counter = $('#message-count');
      if (counter) { counter.hidden = unreadTotal < 1; counter.textContent = unreadTotal > 99 ? '99+' : String(unreadTotal); }
      host.innerHTML = conversations.length ? conversations.map(conversation => `<button class="conversation-item ${Number(conversation.id) === Number(state.activeConversation) ? 'active' : ''}" type="button" data-open-conversation="${Number(conversation.id)}" data-other-user="${Number(conversation.other_user_id)}">${avatar(conversation.other_username, conversation.other_avatar_url)}<span class="conversation-meta"><strong>${escapeHTML(conversation.other_username)}</strong><small>${escapeHTML(conversation.last_message || 'Inicie uma conversa')}</small>${presenceBadge(conversation.other_user_id)}</span>${Number(conversation.unread_count) ? `<b class="mini-unread">${Number(conversation.unread_count)}</b>` : ''}</button>`).join('') : '<div class="empty-state">Você ainda não tem conversas. Explore a comunidade para encontrar alguém!</div>';
      refreshPresence(conversations.slice(0,12).map(conversation=>conversation.other_user_id)).catch(()=>{});
    } catch (error) {
      host.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`;
    } finally { host.removeAttribute('aria-busy'); }
  }
  function clearPrivateImageUrls() {
    state.privateImageUrls.forEach(url => URL.revokeObjectURL(url));
    state.privateImageUrls = [];
  }
  async function loadPrivateMessageImages(messages) {
    const conversationAtStart = state.activeConversation;
    const chatHost = $('#chat-messages');
    if (!chatHost || !state.token) return;
    const imageMessages = (messages || []).filter(message => Number(message.has_media) === 1);
    await Promise.all(imageMessages.map(async message => {
      const image = $(`[data-private-media="${Number(message.id)}"], [data-private-audio="${Number(message.id)}"]`, chatHost);
      if (!image) return;
      try {
        const response = await fetch(`${API_BASE}/api/messages/${Number(message.id)}/media`, {
          headers: { Authorization: `Bearer ${state.token}` }, mode: 'cors', cache: 'no-store'
        });
        if (!response.ok) throw new Error('Imagem privada indisponível.');
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        if (state.activeConversation !== conversationAtStart || !image.isConnected) { URL.revokeObjectURL(url); return; }
        state.privateImageUrls.push(url);
        image.src = url;
        if (image.tagName === 'AUDIO') image.load();
      } catch {
        if (image.tagName === 'IMG') image.alt = 'Não foi possível carregar esta imagem privada';
        image.classList.add('media-error');
      }
    }));
  }
  function renderChatMessages(messages) {
    return messages?.length ? messages.map(message => `<div class="chat-message ${Number(message.sender_id) === Number(state.user.id) ? 'mine' : ''}">${message.body ? `<p>${escapeHTML(message.body)}</p>` : ''}${Number(message.has_media) === 1 ? (message.media_type === 'audio' ? `<audio class="chat-media-audio" data-private-audio="${Number(message.id)}" controls preload="metadata"></audio>` : `<img class="chat-media-image" data-private-media="${Number(message.id)}" alt="Carregando imagem privada" loading="lazy">`) : ''}<time>${escapeHTML(formatDate(message.created_at))}</time></div>`).join('') : '<div class="empty-state">Diga olá para começar! ✦</div>';
  }
  async function openConversation(conversationId, otherUserId) {
    state.activeConversation = Number(conversationId);
    state.activeOtherUser = Number(otherUserId);
    const host = $('#chat-panel');
    if (!host) {
      console.error('[MiraFriends messages] #chat-panel ausente; o layout publicado não contém o painel de conversa.');
      toast('A interface de conversa não foi carregada neste pacote. Atualize o MiraFriends completo.');
      return;
    }
    $('.messages-layout')?.classList.add('conversation-open');
    clearPrivateImageUrls();
    if(window.__mfSocialPollTimer){clearInterval(window.__mfSocialPollTimer);window.__mfSocialPollTimer=0;}
    if(state.presenceTimer){clearInterval(state.presenceTimer);state.presenceTimer=0;}
    if(state.magicCallPollTimer){clearInterval(state.magicCallPollTimer);state.magicCallPollTimer=0;}closeMagicCall(false);
    host.innerHTML = '<div class="loading-card"><span class="loader"></span> Carregando conversa do servidor...</div>';
    try {
      const data = await request(`/api/messages/conversations/${conversationId}`);
      state.activeAreFriends = Boolean(data.conversation?.are_friends);
      const row = $(`[data-open-conversation="${conversationId}"]`);
      const name = row?.querySelector('.conversation-meta strong')?.textContent || 'Conversa';
      const avatarHtml = row?.querySelector('.post-avatar')?.outerHTML || '<div class="post-avatar">M</div>';
      clearPrivateImageUrls();
    if(window.__mfSocialPollTimer){clearInterval(window.__mfSocialPollTimer);window.__mfSocialPollTimer=0;}
    if(state.presenceTimer){clearInterval(state.presenceTimer);state.presenceTimer=0;}
    if(state.magicCallPollTimer){clearInterval(state.magicCallPollTimer);state.magicCallPollTimer=0;}closeMagicCall(false);
      host.innerHTML = `<header class="chat-head"><button type="button" class="chat-back-button" data-back-conversations aria-label="Voltar à lista de conversas">‹</button>${avatarHtml}<div><strong>${escapeHTML(name)}</strong><small id="chat-user-status" aria-live="polite">${state.activeAreFriends?'Amizade confirmada · mensagens privadas':'Histórico preservado · solicite amizade para enviar novas mensagens'}</small></div>${state.activeAreFriends?'<button type="button" class="soft-button kwami-pair-trigger" id="open-kwami-pair">✧ Reunir Kwamis</button>':''}</header><div class="chat-messages" id="chat-messages">${renderChatMessages(data.messages)}</div>${state.activeAreFriends?`<div class="chat-attachment-row"><label class="file-chip">▧ Anexo<input id="message-image" type="file" accept="image/png,image/jpeg,image/webp,audio/webm,audio/ogg,audio/mpeg,audio/mp4,audio/wav,audio/aac" hidden></label><span id="message-image-name">Sem anexo</span></div><form class="chat-form" id="chat-form"><input id="chat-input" maxlength="3000" placeholder="Escreva uma mensagem..." autocomplete="off"><button type="submit">Enviar ↗</button></form>`:'<div class="friend-lock-note">♡ Vocês não são amigos no momento. O histórico continua disponível, mas novas mensagens só podem ser enviadas depois que uma solicitação de amizade for aceita.</div>'}<section class="kwami-pair-card" id="kwami-pair-card" hidden><div class="section-title-row"><div><span class="section-kicker">ENCONTRO DOS COMPANHEIROS</span><h3>Conversa entre Kwamis</h3></div><button type="button" class="soft-button" id="kwami-pair-next">Continuar conversa ↗</button></div><small id="kwami-pair-mode" class="muted-copy">Modo guiado local · configure a IA no servidor para diálogos generativos.</small><div id="kwami-pair-messages" class="kwami-pair-messages"><p class="muted-copy">Os Kwamis ainda não se encontraram.</p></div></section>`;
      state.messageImageData = '';
      if(state.socialSocket?.connected)state.socialSocket.emit('conversation:watch',{conversation_id:Number(conversationId)});
      const messages = $('#chat-messages');
      if (messages) messages.scrollTop = messages.scrollHeight;
      await loadPrivateMessageImages(data.messages);
      $$('.conversation-item').forEach(button => {
        const active = Number(button.dataset.openConversation) === state.activeConversation;
        button.classList.toggle('active', active);
        if (active) button.querySelector('.mini-unread')?.remove();
      });
      $('#message-image')?.addEventListener('change', async event => {
        const file=event.target.files?.[0];if(!file)return;
        try{if(file.type.startsWith('audio/')){if(file.size>6*1024*1024)throw new Error('O áudio precisa ter até 6 MB.');state.messageImageData=await readMediaData(file,['audio/']);}else{state.messageImageData=await compressImage(file,1100,1100);}$('#message-image-name').textContent=file.name;}
        catch(error){state.messageImageData='';toast(error.message);event.target.value='';}
      });
      const chatInput=$('#chat-input');
      let typingStopTimer=0;
      const stopTyping=()=>{
        if(typingStopTimer){clearTimeout(typingStopTimer);typingStopTimer=0;}
        if(state.socialSocket?.connected)state.socialSocket.emit('conversation:typing:stop',{conversation_id:Number(conversationId)});
      };
      chatInput?.addEventListener('input',()=>{
        if(!state.socialSocket?.connected)return;
        state.socialSocket.emit('conversation:typing:start',{conversation_id:Number(conversationId)});
        if(typingStopTimer)clearTimeout(typingStopTimer);
        typingStopTimer=setTimeout(stopTyping,1400);
      });
      chatInput?.addEventListener('blur',stopTyping);
      $('#open-kwami-pair')?.addEventListener('click', loadKwamiPairDialogue);
      $('#kwami-pair-next')?.addEventListener('click', continueKwamiDialogue);
      clearInterval(state.pollTimer);
      state.pollTimer = setInterval(() => { if (!document.hidden && state.view === 'messages' && state.activeConversation === Number(conversationId)) refreshActiveConversation(); }, 12000);
    } catch (error) {
      host.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`;
    }
  }
  async function loadKwamiPairDialogue() {
    if (!state.activeConversation) return;
    const card = $('#kwami-pair-card');
    if (!card) return;
    card.hidden = false;
    try {
      const data = await request(`/api/messages/conversations/${state.activeConversation}/kwamis`);
      if($('#kwami-pair-mode'))$('#kwami-pair-mode').textContent = data.ai_configured ? 'IA generativa configurada no servidor · disponibilidade depende do provedor.' : 'Modo guiado local · configure KWAMI_AI_ENDPOINT, KWAMI_AI_API_KEY e KWAMI_AI_MODEL somente no servidor.';
      renderKwamiPairMessages(data.messages || []);
    } catch (error) { $('#kwami-pair-messages').textContent = error.message; }
  }
  function renderKwamiPairMessages(messages) {
    const host = $('#kwami-pair-messages');
    if (!host) return;
    host.innerHTML = messages.length ? messages.map(message => `<article class="kwami-pair-line"><span>✧</span><div><strong>${escapeHTML(KWAMI_NAMES[message.miraculous] || `Kwami do ${MIRACULOUS_NAMES[message.miraculous] || message.miraculous}`)}</strong><p>${escapeHTML(message.body)}</p></div></article>`).join('') : '<p class="muted-copy">Os Kwamis ainda não se encontraram. Toque em “Continuar conversa”.</p>';
  }
  async function continueKwamiDialogue() {
    if (!state.activeConversation) return;
    const button = $('#kwami-pair-next');
    if (button) button.disabled = true;
    try {
      const data = await request(`/api/messages/conversations/${state.activeConversation}/kwamis/turn`, { method:'POST', body:'{}' });
      await loadKwamiPairDialogue();
      if($('#kwami-pair-mode'))$('#kwami-pair-mode').textContent = data.ai_mode === 'generative' ? 'Diálogo gerado pela IA configurada.' : 'Diálogo guiado local · sem provedor de IA ativo.';
      renderKwamiPairMessages(data.messages || []);
    } catch (error) { toast(error.message); }
    finally { if (button) button.disabled = false; }
  }
  async function refreshActiveConversation() {
    if (!state.activeConversation) return;
    try {
      const data = await request(`/api/messages/conversations/${state.activeConversation}`);
      const currentFriendState=Boolean(data.conversation?.are_friends);
      if (currentFriendState !== state.activeAreFriends) { state.activeAreFriends=currentFriendState; openConversation(state.activeConversation,state.activeOtherUser); return; }
      const host = $('#chat-messages');
      if (!host) return;
      const oldHeight = host.scrollHeight;
      clearPrivateImageUrls();
      host.innerHTML = renderChatMessages(data.messages);
      await loadPrivateMessageImages(data.messages);
      if (host.scrollHeight > oldHeight) host.scrollTop = host.scrollHeight;
    } catch (error) { /* A próxima atualização manual pode recuperar a conversa. */ }
  }
  async function submitMessage(event) {
    event.preventDefault();
    if (!state.activeConversation) return;
    const input = $('#chat-input');
    const body = input.value.trim();
    const button = $('button[type="submit"]', event.currentTarget);
    if (!body && !state.messageImageData) { toast('Escreva uma mensagem ou anexe uma imagem/áudio.'); return; }
    button.disabled = true;
    try {
      await request(`/api/messages/conversations/${state.activeConversation}`, { method: 'POST', body: JSON.stringify({ body, media_data: state.messageImageData }) });
      input.value = '';
      state.messageImageData = '';
      $('#message-image').value = '';
      $('#message-image-name').textContent = 'Sem anexo';
      await refreshActiveConversation();
      await loadConversations();
    } catch (error) { toast(error.message); }
    finally { button.disabled = false; }
  }
  function localKwamiContext() {
    return { userName:state.user?.nickname||state.user?.username||'', miraculousName:MIRACULOUS_NAMES[state.user?.miraculous]||state.user?.custom_miraculous?.name||'selecionado', view:state.view };
  }
  function renderLocalKwamiHistory(target, compact=false) {
    if(!target||!window.MFKwamiLocal)return;
    const history=window.MFKwamiLocal.snapshot().history;
    target.innerHTML=history.length?history.slice(compact?-18:-60).map(item=>`<article class="kwami-chat-line ${item.speaker==='user'?'from-user':'from-kwami'}"><span>${item.speaker==='user'?'◉':`<img src="${miraculousAsset(state.user?.miraculous,'kwami.png')}" alt="">`}</span><div><strong>${item.speaker==='user'?'Você':escapeHTML(state.user?.custom_miraculous?.kwami_name||KWAMI_NAMES[state.user?.miraculous]||'Seu Kwami')}</strong><p>${escapeHTML(item.text)}</p><time>${new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit'}).format(new Date(item.at))}</time></div></article>`).join(''):'<div class="empty-state">Seu Kwami está aqui, mesmo sem internet. Comece com um cumprimento ou conte uma ideia. ✨</div>';
    target.scrollTop=target.scrollHeight;
  }
  async function loadKwamiChat() {
    if(!state.user||!window.MFKwamiLocal)return;
    if(state.kwamiCompanion?.stage!=='born'){await loadMiraxChat();return;}
    window.MFKwamiLocal.activate(state.user,state.user.miraculous,state.user.custom_miraculous);
    renderLocalKwamiHistory($('#kwami-chat-list'));
    const data=window.MFKwamiLocal.snapshot();
    $('#kwami-mode-label').textContent=`IA externa não confirmada · modo local disponível · ${data.tone}`;
    $('#kwami-memory-name').value=data.preferredName;
    $('#kwami-memory-preferences').value=data.preferences.join(', ');
    $('#kwami-spontaneous').value=data.spontaneous;
    if(!state.token&&!state.officialToken)return;
    try{
      const kwami=state.user.custom_miraculous?.kwami_name||KWAMI_NAMES[state.user.miraculous]||'Kwami';
      const remote=await request(`/api/kwami/chat?kwami=${encodeURIComponent(kwami)}`);
      window.MFKwamiLocal.mergeServerHistory(remote.messages||[]);
      state.kwamiAiConfigured=Boolean(remote.ai_configured);
      $('#kwami-mode-label').textContent=state.kwamiAiConfigured?`IA externa configurada · ${data.tone} · memória local editável`:`IA externa não configurada no MiraServer · respostas locais ativas · ${data.tone}`;
      renderLocalKwamiHistory($('#kwami-chat-list'));
    }catch(error){
      state.kwamiAiConfigured=false;
      $('#kwami-mode-label').textContent=`Servidor de IA não consultado · modo local disponível · ${data.tone}`;
    }
  }
  function renderKwamiCompanion(companion){
    state.kwamiCompanion=companion;
    const slug=companion?.miraculous||state.user?.miraculous||'borboleta';
    const stage=$('#kwami-care-stage'), desc=$('#kwami-care-description'), egg=$('#kwami-egg-wrap');
    const check=$('#kwami-check-in'), count=$('#kwami-attendance-count'), label=$('#kwami-attendance-label'), progress=$('#kwami-attendance-progress'), status=$('#kwami-care-status');
    const feedArea=$('#kwami-feed-area'), feedButton=$('#kwami-feed-button'), feedStatus=$('#kwami-feed-status');
    const symbol=$('#kwami-egg-symbol'), feedImage=$('#kwami-food-image');
    if(symbol)symbol.src=miraculousAsset(slug,'symbol.png');
    if(feedImage)feedImage.src=`assets__kwami__food__${slug}.png`;
    const total=Math.min(3,Number(companion?.attendance_streak||0));
    if(count)count.textContent=`${total}/3`;
    if(label)label.textContent=`${total} de 3 presenças consecutivas`;
    if(progress)progress.style.width=`${Math.round(total/3*100)}%`;
    const born=companion?.stage==='born';
    const floatingKwami=$('#kwami-floating-widget');if(floatingKwami)floatingKwami.hidden=!born;
    const kwamiChat=$('.kwami-chat-card'),miraxChat=$('#mirax-pre-hatch-card');
    if(kwamiChat)kwamiChat.hidden=!born;
    if(miraxChat)miraxChat.hidden=born;
    if(!born)loadMiraxChat();
    if(stage)stage.textContent=born?'KWAMI NASCIDO':'OVO MÁGICO';
    if(desc)desc.textContent=born?'Seu Kwami está vivo! Cuide dele e mantenha a conexão.':'Marque sua presença por três dias consecutivos para o ovo despertar.';
    if(egg)egg.hidden=born;
    if(check){check.hidden=born;check.disabled=Boolean(companion?.checked_in_today);check.textContent=companion?.checked_in_today?'✓ Presença de hoje registrada':'✦ Marcar presença';}
    if(status)status.textContent=born?'Seu Kwami nasceu e está pronto para viver novas aventuras!':companion?.checked_in_today?'Você já marcou presença hoje. Volte amanhã para continuar.':`Você precisa de ${Math.max(0,3-total)} presença(s) consecutiva(s) para o nascimento.`;
    if(feedArea)feedArea.hidden=!born;
    if(feedStatus&&born){
      if(companion.feed_due)feedStatus.textContent=companion.hungry?'Seu Kwami está com fome. Alimente-o para cuidar dele.':'Está na hora de oferecer a comida especial do seu Miraculous.';
      else {const next=new Date(companion.next_feed_at);feedStatus.textContent=`Próxima alimentação em ${new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(next)}.`;}
    }
    if(feedButton){feedButton.disabled=!born||!companion.feed_due;feedButton.textContent=companion?.hungry?'♡ Alimentar agora':'♡ Alimentar meu Kwami';}
    const floating=$('#kwami-floating-widget');if(floating){floating.classList.toggle('kwami-is-born',born);floating.hidden=!born;}
    const stageTop=$('.kwami-stage');if(stageTop)stageTop.classList.toggle('kwami-not-born',!born);
    const nameNode=$('#kwami-name-title');if(nameNode)nameNode.textContent=born?(KWAMI_NAMES[slug]||companion.kwami_name||'Seu Kwami'):`Ovo de ${KWAMI_NAMES[slug]||companion.kwami_name||'Kwami'}`;
  }
  async function loadKwamiCompanion(){
    if(!state.token&&!state.officialToken)return;
    try{const companion=await request('/api/kwami/companion');renderKwamiCompanion(companion);}
    catch(error){const node=$('#kwami-care-status');if(node)node.textContent=error.message.includes('5.3.0')?'Atualize o MiraServer para ativar o nascimento e cuidado dos Kwamis.':error.message;}
  }
  async function markKwamiAttendance(){
    const button=$('#kwami-check-in');if(button)button.disabled=true;
    try{const result=await request('/api/kwami/companion/check-in',{method:'POST',body:'{}'});renderKwamiCompanion(result.companion||result);if(result.hatched_now)playKwamiHatchAnimation();else toast(result.already_checked_in?'Sua presença de hoje já foi registrada.':'Presença registrada! O ovo está mais perto de despertar.');}
    catch(error){toast(error.message);if(button)button.disabled=false;}
  }
  async function feedKwami(){
    const button=$('#kwami-feed-button');if(button)button.disabled=true;
    try{const result=await request('/api/kwami/companion/feed',{method:'POST',body:'{}'});renderKwamiCompanion(result.companion||result);toast('Seu Kwami foi alimentado. Obrigado pelo carinho! ✦');}
    catch(error){toast(error.message);if(button)button.disabled=false;await loadKwamiCompanion();}
  }
  function playKwamiHatchAnimation(){
    const slug=state.user?.miraculous||'borboleta';const overlay=$('#kwami-hatch-overlay');if(!overlay)return;
    const sigil=$('#kwami-hatch-symbol'),image=$('#kwami-hatch-image');if(sigil)sigil.src=miraculousAsset(slug,'symbol.png');if(image)image.src=miraculousAsset(slug,'kwami.png');
    overlay.hidden=false;overlay.classList.remove('is-playing');void overlay.offsetWidth;overlay.classList.add('is-playing');
    const floating=$('#kwami-floating-widget');if(floating)floating.classList.add('kwami-is-born');
  }
  function closeKwamiHatch(){const overlay=$('#kwami-hatch-overlay');if(overlay)overlay.hidden=true;}

  async function sendKwamiTurn(input, primaryHost, secondaryHost=null) {
    if(state.kwamiCompanion?.stage!=='born'){toast('Seu Kwami ainda não nasceu. Converse com o Mirax enquanto o ovo desperta.');return;}
    const body=input.value.trim();if(!body)return;
    const submit=input.form?.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
    try{
      const kwami=state.user.custom_miraculous?.kwami_name||KWAMI_NAMES[state.user.miraculous]||'Kwami';
      const remote=await request('/api/kwami/chat',{method:'POST',body:JSON.stringify({body,kwami_name:kwami})});
      window.MFKwamiLocal?.mergeServerHistory([remote.user_message,remote.reply].filter(Boolean));
      input.value='';
      if($('#kwami-mode-label'))$('#kwami-mode-label').textContent=remote.ai_mode==='online'?'IA do Kwami conectada · conversa sincronizada':remote.ai_mode==='local_fallback'?'IA temporariamente indisponível · resposta de reserva':'Modo local · configure as chaves de IA no servidor';
      if(remote.ai_mode==='local_fallback')toast('A IA está temporariamente indisponível. O Kwami respondeu pelo modo de reserva.');
      if(remote.ai_mode==='local')toast('O Kwami está no modo local. Configure a IA no servidor para respostas avançadas.');
    }catch(error){
      const fallback=window.MFKwamiLocal?.send(body,localKwamiContext());
      if(!fallback){toast(error.message||'O Kwami não conseguiu responder.');return;}
      input.value='';toast('Sem conexão com o servidor. Resposta local usada neste aparelho.');
    }finally{
      if(submit)submit.disabled=false;
      renderLocalKwamiHistory(primaryHost);
      if(secondaryHost)renderLocalKwamiHistory(secondaryHost);
    }
  }
  function submitKwamiChat(event) { event.preventDefault();sendKwamiTurn($('#kwami-chat-input'),$('#kwami-chat-list')); }
  async function loadRealtimeConfig(){
    try{const data=await request('/api/realtime/config');if(Array.isArray(data.ice_servers)&&data.ice_servers.length)state.magicIceServers=data.ice_servers;}catch{ /* STUN público de contingência permanece */ }
  }
  function decodeVapidKey(value){const base=String(value||'').replace(/-/g,'+').replace(/_/g,'/');const padded=base+'='.repeat((4-base.length%4)%4);const raw=atob(padded);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
  async function registerPushSilently(){
    if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)||Notification.permission!=='granted')return;
    try{const cfg=await request('/api/push/public-key');if(!cfg.configured||!cfg.public_key)return;const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodeVapidKey(cfg.public_key)});await request('/api/push/subscribe',{method:'POST',body:JSON.stringify({subscription:sub})});}catch(error){console.warn('[MiraFriends push]',error.message);}
  }
  function renderPushStatus(message,kind='info'){const node=$('#push-status');if(node){node.textContent=message;node.dataset.state=kind;}}
  async function enablePushNotifications(){
    renderPushStatus('Verificando permissão e configuração do servidor…');
    if(!window.isSecureContext){toast('Notificações precisam de uma conexão HTTPS segura.');return;}
    if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){toast('Este navegador/WebView não oferece Web Push. No iPhone, instale o MiraFriends pela Tela de Início do Safari.');return;}
    if(Notification.permission==='denied'){toast('As notificações foram bloqueadas no navegador ou aparelho. Ative a permissão nas configurações do site e tente novamente.');return;}
    try{
      const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
      if(permission!=='granted'){toast('Permissão não concedida. O MiraFriends não pode ignorar a escolha do navegador.');return;}
      const cfg=await request('/api/push/public-key');
      if(!cfg.configured||!cfg.public_key){toast('O servidor está sem VAPID configurado. As notificações ainda não podem ser enviadas em segundo plano.');return;}
      const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
      let sub=await reg.pushManager.getSubscription();
      if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodeVapidKey(cfg.public_key)});
      await request('/api/push/subscribe',{method:'POST',body:JSON.stringify({subscription:sub})});
      const test=await request('/api/push/test',{method:'POST',body:'{}'}).catch(error=>({sent_count:0,error:error.message}));
      if(Number(test.sent_count)>0){renderPushStatus('Inscrito e teste enviado com sucesso.','success');toast('Notificações ativadas! Enviamos um teste para este aparelho.');}
      else {renderPushStatus('Inscrição salva, mas o teste não foi confirmado.','warning');toast('Inscrição salva. O envio de teste não foi confirmado; confira as chaves VAPID e as permissões do aparelho.');}
    }catch(error){renderPushStatus(error.message,'error');toast('Não foi possível ativar push: '+error.message);}
  }
  function openFloatingKwami(){const panel=$('#kwami-float-panel');if(!panel)return;panel.hidden=!panel.hidden;if(!panel.hidden){renderFloatingKwami();$('#kwami-float-input')?.focus();}}
  function renderFloatingKwami(){const host=$('#kwami-float-messages');if(!host||!state.user||!window.MFKwamiLocal)return;window.MFKwamiLocal.activate(state.user,state.user.miraculous,state.user.custom_miraculous);renderLocalKwamiHistory(host,true);}
  function submitFloatingKwami(event){event.preventDefault();sendKwamiTurn($('#kwami-float-input'),$('#kwami-float-messages'),$('#kwami-chat-list'));}
  function setupKwamiDragging(){const widget=$('#kwami-floating-widget'),handle=$('#kwami-float-toggle');if(!widget||!handle)return;let drag=null;handle.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;const r=widget.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};handle.setPointerCapture?.(e.pointerId);});handle.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>8)drag.moved=true;if(!drag.moved)return;const maxX=Math.max(8,innerWidth-widget.offsetWidth-8),maxY=Math.max(8,innerHeight-widget.offsetHeight-8);widget.style.left=Math.min(maxX,Math.max(8,drag.left+dx))+'px';widget.style.top=Math.min(maxY,Math.max(8,drag.top+dy))+'px';widget.style.right='auto';widget.style.bottom='auto';});const finish=()=>{if(drag?.moved)widget.dataset.dragged='1';drag=null;};handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);handle.addEventListener('click',e=>{if(widget.dataset.dragged==='1'){widget.dataset.dragged='0';e.stopImmediatePropagation();}});}
  function showMagicCall(call,incoming=false){state.activeMagicCall=call;state.magicCallRole=incoming?'callee':'caller';state.magicCallAccepted=!incoming;state.magicCallType=call.call_type==='video'?'video':'voice';state.magicMicEnabled=true;state.magicCameraEnabled=true;const overlay=$('#miraculous-call-overlay');if(!overlay)return;overlay.hidden=false;$('#magic-call-kicker').textContent=incoming?'CHAMADA RECEBIDA':'CHAMADA MIRACULOUS';$('#magic-call-title').textContent=incoming?`${call.caller_username||'Um portador'} está chamando`:'Chamando os portadores';$('#magic-call-status').textContent=incoming?'Seu Miraculous foi chamado. Atenda para iniciar a chamada.':'Convite enviado · aguardando respostas';const acceptedAgain=incoming&&call.participant_status==='accepted';$('#magic-call-accept').hidden=!incoming;$('#magic-call-accept').textContent=acceptedAgain?'Reconectar':'Atender';$('#magic-call-decline').hidden=!incoming||acceptedAgain;$('#magic-call-end').hidden=incoming&&!acceptedAgain;$('#magic-call-controls').hidden=incoming&&!acceptedAgain;$('#magic-call-toggle-camera').hidden=state.magicCallType!=='video';$('#magic-call-switch-camera').hidden=state.magicCallType!=='video';$('#magic-call-toggle-mic').textContent=state.magicMicEnabled?'Microfone ligado':'Microfone desligado';$('#magic-call-toggle-camera').textContent=state.magicCameraEnabled?'Câmera ligada':'Câmera desligada';renderMagicCallParticipants(call.participants||[]);}
  function renderMagicCallParticipants(items){const node=$('#magic-call-participants');if(!node)return;node.innerHTML=(items||[]).map(p=>`<span class="magic-call-person ${p.status==='accepted'?'accepted':''}">${escapeHTML(p.username||'Portador')} · ${escapeHTML(p.status||'convidado')}</span>`).join('')||'<span class="magic-call-person">Aguardando portadores…</span>';}
  async function startMiraculousCall(keys,all=false,callType=state.magicCallType||'voice'){if(state.activeMagicCall){toast('Você já está em uma chamada.');return;}state.magicCallType=callType==='video'?'video':'voice';try{const data=await request('/api/miraculous/calls',{method:'POST',body:JSON.stringify({miraculous_keys:keys,all,call_type:state.magicCallType})});showMagicCall(data.call,false);state.magicCallRole='caller';state.magicCallAccepted=true;state.magicCallSignalCursor=0;startMagicCallPolling();}catch(error){toast(error.message);}}
  function startMagicCallPolling(){if(state.magicCallPollTimer)clearInterval(state.magicCallPollTimer);if(!state.token)return;pollMagicCalls();state.magicCallPollTimer=setInterval(pollMagicCalls,state.activeMagicCall?3500:10000);}
  async function pollMagicCalls(){if(!state.token)return;try{if(!state.activeMagicCall){const incoming=await request('/api/miraculous/calls/incoming');if(incoming.calls?.length){const call=incoming.calls[0];showMagicCall(call,true);state.magicCallRole='callee';if(call.participant_status==='accepted'){$('#magic-call-status').textContent='Chamada retomada · toque em Reconectar áudio para restaurar o microfone.';}else startCallVibration();}}if(!state.activeMagicCall)return;const detail=await request(`/api/miraculous/calls/${encodeURIComponent(state.activeMagicCall.id)}`);const call=detail.call;state.activeMagicCall={...state.activeMagicCall,...call};renderMagicCallParticipants(call.participants||[]);if(['ended','declined','missed'].includes(call.status)){toast('A chamada terminou.');closeMagicCall(false);return;}if(state.magicCallRole==='caller'){const accepted=(call.participants||[]).filter(p=>p.status==='accepted');for(const p of accepted)await createMagicPeer(Number(p.user_id),true);$('#magic-call-status').textContent=accepted.length?`Áudio conectado com ${accepted.length} portador(es) · outros convites continuam tocando`:'Convite enviado · aguardando alguém atender';}await pollMagicSignals();}catch(error){if(state.activeMagicCall&&/404|não encontrado/i.test(error.message)){closeMagicCall(false);}else console.warn('[MiraFriends calls]',error.message);}}
  function startCallVibration(){if(state.magicCallVibeTimer)clearInterval(state.magicCallVibeTimer);const vibrate=()=>{try{navigator.vibrate?.([450,180,450]);}catch{}};vibrate();state.magicCallVibeTimer=setInterval(vibrate,1500);}
  function stopCallVibration(){if(state.magicCallVibeTimer)clearInterval(state.magicCallVibeTimer);state.magicCallVibeTimer=0;try{navigator.vibrate?.(0);}catch{}}
  async function getMagicMedia(){if(!navigator.mediaDevices?.getUserMedia||typeof RTCPeerConnection==='undefined')throw new Error('Este aplicativo não oferece acesso a microfone/câmera/WebRTC. Use HTTPS e conceda as permissões.');if(!state.magicLocalStream){state.magicLocalStream=await navigator.mediaDevices.getUserMedia({audio:true,video:state.magicCallType==='video'?{facingMode:state.magicFacingMode}:false});state.magicLocalStream.getAudioTracks().forEach(t=>t.enabled=state.magicMicEnabled);state.magicLocalStream.getVideoTracks().forEach(t=>t.enabled=state.magicCameraEnabled);}const local=$('#magic-local-video');if(local&&state.magicCallType==='video'){local.srcObject=state.magicLocalStream;local.hidden=false;local.muted=true;local.playsInline=true;local.play?.().catch(()=>{});}$('#magic-call-controls').hidden=false;return state.magicLocalStream;}
  function toggleMagicMic(){state.magicMicEnabled=!state.magicMicEnabled;state.magicLocalStream?.getAudioTracks().forEach(t=>t.enabled=state.magicMicEnabled);$('#magic-call-toggle-mic').textContent=state.magicMicEnabled?'Microfone ligado':'Microfone desligado';}
  function toggleMagicCamera(){state.magicCameraEnabled=!state.magicCameraEnabled;state.magicLocalStream?.getVideoTracks().forEach(t=>t.enabled=state.magicCameraEnabled);$('#magic-call-toggle-camera').textContent=state.magicCameraEnabled?'Câmera ligada':'Câmera desligada';}
  async function switchMagicCamera(){if(!state.magicLocalStream||!navigator.mediaDevices?.getUserMedia)return;try{state.magicFacingMode=state.magicFacingMode==='user'?'environment':'user';const replacement=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:state.magicFacingMode}});const newTrack=replacement.getVideoTracks()[0];if(!newTrack)throw new Error('Câmera indisponível.');for(const pc of state.magicPeers.values()){const sender=pc.getSenders().find(x=>x.track?.kind==='video');if(sender)await sender.replaceTrack(newTrack);}const old=state.magicLocalStream.getVideoTracks();old.forEach(track=>{track.stop();state.magicLocalStream.removeTrack(track);});state.magicLocalStream.addTrack(newTrack);newTrack.enabled=state.magicCameraEnabled;const local=$('#magic-local-video');if(local){local.srcObject=state.magicLocalStream;local.play?.().catch(()=>{});}toast(state.magicFacingMode==='user'?'Câmera frontal':'Câmera traseira');}catch(error){state.magicFacingMode=state.magicFacingMode==='user'?'environment':'user';toast(`Não foi possível trocar a câmera: ${error.message}`);}}
  async function sendMagicSignal(userId,signal){if(!state.activeMagicCall)return;await request(`/api/miraculous/calls/${encodeURIComponent(state.activeMagicCall.id)}/signals`,{method:'POST',body:JSON.stringify({target_user_id:userId,signal})});}
  async function createMagicPeer(userId,offerer){if(state.magicPeers.has(userId))return state.magicPeers.get(userId);const stream=await getMagicMedia();const pc=new RTCPeerConnection({iceServers:state.magicIceServers});state.magicPeers.set(userId,pc);stream.getTracks().forEach(track=>pc.addTrack(track,stream));pc.onicecandidate=e=>{if(e.candidate)sendMagicSignal(userId,{kind:'ice',candidate:e.candidate}).catch(err=>console.warn('[WebRTC ICE]',err.message));};pc.ontrack=e=>{const remoteStream=e.streams?.[0]||new MediaStream([e.track]);if(state.magicCallType==='video'){let video=$(`#magic-video-${userId}`);if(!video){video=document.createElement('video');video.id=`magic-video-${userId}`;video.autoplay=true;video.playsInline=true;video.className='magic-remote-video';video.muted=false;$('#magic-call-participants').append(video);}video.srcObject=new MediaStream(remoteStream.getVideoTracks());video.play?.().catch(()=>{});let audio=$(`#magic-audio-${userId}`);if(!audio){audio=document.createElement('audio');audio.id=`magic-audio-${userId}`;audio.autoplay=true;audio.playsInline=true;$('#miraculous-call-overlay').append(audio);}audio.srcObject=new MediaStream(remoteStream.getAudioTracks());audio.play?.().catch(()=>{});}else{let audio=$(`#magic-audio-${userId}`);if(!audio){audio=document.createElement('audio');audio.id=`magic-audio-${userId}`;audio.autoplay=true;audio.playsInline=true;$('#miraculous-call-overlay').append(audio);}audio.srcObject=new MediaStream(remoteStream.getAudioTracks());audio.play?.().catch(()=>{});}};pc.onconnectionstatechange=()=>{if(pc.connectionState==='connected')$('#magic-call-status').textContent=state.magicCallType==='video'?'Vídeo conectado':'Áudio conectado';if(['failed','disconnected'].includes(pc.connectionState))$('#magic-call-status').textContent='Conexão de áudio instável. Verifique rede e TURN.';};if(offerer){const offer=await pc.createOffer();await pc.setLocalDescription(offer);await sendMagicSignal(userId,{kind:'description',description:pc.localDescription});}return pc;}
  async function pollMagicSignals(){if(!state.activeMagicCall||(state.magicCallRole==='callee'&&!state.magicCallAccepted))return;const data=await request(`/api/miraculous/calls/${encodeURIComponent(state.activeMagicCall.id)}/signals?after=${state.magicCallSignalCursor}`);for(const item of data.signals||[]){state.magicCallSignalCursor=Math.max(state.magicCallSignalCursor,Number(item.id));const sender=Number(item.sender_id),signal=item.signal||{};if(signal.kind==='description'&&signal.description){const pc=await createMagicPeer(sender,false);await pc.setRemoteDescription(signal.description);for(const candidate of (pc.__pendingCandidates||[]))await pc.addIceCandidate(candidate);pc.__pendingCandidates=[];if(signal.description.type==='offer'){const answer=await pc.createAnswer();await pc.setLocalDescription(answer);await sendMagicSignal(sender,{kind:'description',description:pc.localDescription});}}else if(signal.kind==='ice'&&signal.candidate){const pc=state.magicPeers.get(sender);if(pc){if(pc.remoteDescription)await pc.addIceCandidate(signal.candidate);else (pc.__pendingCandidates ||= []).push(signal.candidate);}}}}
  async function acceptMagicCall(){const call=state.activeMagicCall;if(!call)return;try{await getMagicMedia();if(call.participant_status!=='accepted')await request(`/api/miraculous/calls/${encodeURIComponent(call.id)}/respond`,{method:'PATCH',body:JSON.stringify({status:'accepted'})});state.magicCallAccepted=true;stopCallVibration();$('#magic-call-accept').hidden=true;$('#magic-call-decline').hidden=true;$('#magic-call-end').hidden=false;$('#magic-call-controls').hidden=false;$('#magic-call-status').textContent=state.magicCallType==='video'?'Atendida · aguardando conexão de vídeo':'Atendida · aguardando conexão de áudio';state.magicCallRole='callee';state.magicCallSignalCursor=0;await pollMagicCalls();}catch(error){toast(error.message);}}
  async function declineMagicCall(){const call=state.activeMagicCall;if(!call)return;try{await request(`/api/miraculous/calls/${encodeURIComponent(call.id)}/respond`,{method:'PATCH',body:JSON.stringify({status:'declined'})});}catch(error){toast(error.message);}closeMagicCall(false);}
  async function endMagicCall(){const call=state.activeMagicCall;if(!call)return;try{await request(`/api/miraculous/calls/${encodeURIComponent(call.id)}`,{method:'PATCH',body:'{}'});}catch(error){toast(error.message);}closeMagicCall(false);}
  function closeMagicCall(notifyServer=false){state.magicCallAccepted=false;if(notifyServer&&state.activeMagicCall)endMagicCall();state.activeMagicCall=null;stopCallVibration();for(const pc of state.magicPeers.values())try{pc.close();}catch{}state.magicPeers.clear();if(state.magicLocalStream){state.magicLocalStream.getTracks().forEach(t=>t.stop());state.magicLocalStream=null;}$('#miraculous-call-overlay').hidden=true;$('#magic-call-accept').hidden=true;$('#magic-call-decline').hidden=true;$('#magic-call-end').hidden=false;$('#magic-call-controls').hidden=true;$('#magic-local-video').hidden=true;state.magicMicEnabled=true;state.magicCameraEnabled=true;$('#miraculous-call-overlay').querySelectorAll('audio,video').forEach(a=>a.remove());}
  async function createCustomMiraculous(form,errorSelector){const fd=new FormData(form);const payload={name:String(fd.get('name')||'').trim(),kwami_name:String(fd.get('kwami_name')||'').trim(),sigil:String(fd.get('sigil')||'✧').trim(),accent_color:String(fd.get('accent_color')||'#9b8cff')};const error=$(errorSelector);if(error)error.textContent='';try{const result=await request('/api/miraculous/custom',{method:'POST',body:JSON.stringify(payload)});state.user={...state.user,custom_miraculous_id:result.miraculous.id,custom_miraculous:result.miraculous};form.reset();if(form.id==='picker-custom-form'){$('#miraculous-screen').hidden=true;$('#app-shell').hidden=false;updateAccountUI();updateMiraculousUI();setView('home');await Promise.allSettled([loadFeed(),loadSuggestions(),loadNotifications(),loadOwnProfile(),loadPortadores(),loadKwamiChat(),registerPushSilently(),loadRealtimeConfig()]);startAppPolling();}else{$('#custom-miraculous-form').hidden=true;updateMiraculousUI();await loadPortadores();}toast('Miraculous personalizado criado e vinculado à sua conta.');}catch(err){if(error)error.textContent=err.message;else toast(err.message);}}

  function clearGameTimers() { window.MiraGames3D?.dispose(); }
  function renderGameHub() {
    const root=$('#mg3-library-root');
    if(root&&window.MiraGames3D){window.MiraGames3D.render(root);return;}
  }
  const BACKUP_SESSION_KEY='mf_pending_encrypted_backup_v1';
  const BACKUP_ITERATIONS=310000;
  function bytesToB64(bytes){let binary='';const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk));return btoa(binary);}
  function b64ToBytes(value){const binary=atob(String(value||''));const out=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)out[i]=binary.charCodeAt(i);return out;}
  async function deriveBackupKey(password,salt){const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:BACKUP_ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
  async function sha256B64(bytes){return bytesToB64(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));}
  function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  async function exportAccountBackup(){
    if(!state.token&&!state.officialToken){setAuthMode('login');toast('Entre na sua conta para exportar o backup.');return;}
    if(!window.crypto?.subtle){toast('Este navegador não oferece criptografia segura. Abra o app em HTTPS.');return;}
    const password=window.prompt('Crie uma senha para criptografar o arquivo .mirafriends (mínimo 10 caracteres):');if(password===null)return;if(password.length<10){toast('Use uma senha de pelo menos 10 caracteres.');return;}
    const confirmPassword=window.prompt('Digite novamente a senha do backup:');if(confirmPassword!==password){toast('As senhas não conferem.');return;}
    try{
      const response=await request('/api/account/backup/export');const plain=new TextEncoder().encode(JSON.stringify(response.backup));
      const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await deriveBackupKey(password,salt);
      const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('MIRAFRIENDS-BACKUP-1')},key,plain));
      const wrapper={format:'mirafriends-encrypted-backup',version:1,created_at:new Date().toISOString(),kdf:'PBKDF2-SHA-256',iterations:BACKUP_ITERATIONS,salt:bytesToB64(salt),cipher:'AES-256-GCM',iv:bytesToB64(iv),ciphertext:bytesToB64(encrypted),sha256:await sha256B64(encrypted)};
      downloadBlob(new Blob([JSON.stringify(wrapper)],{type:'application/vnd.mirafriends.backup+json'}),`MiraFriends-${state.user?.login_username||'conta'}-${new Date().toISOString().slice(0,10)}.mirafriends`);
      toast('Backup criptografado exportado. Guarde o arquivo e a senha em local seguro.');
    }catch(error){toast(`Não foi possível exportar: ${error.message}`);}
  }
  function showBackupRestore(){const modal=$('#backup-restore-modal');if(modal)modal.hidden=false;}
  function stageBackup(text){state.pendingBackupText=text;try{sessionStorage.setItem(BACKUP_SESSION_KEY,text);}catch{}if(state.token||state.officialToken)showBackupRestore();else{setAuthMode('login');$('#auth-error').textContent='Encontramos um backup da sua conta. Entre na conta correspondente para restaurar os dados.';toast('Backup detectado. Entre na conta original para continuar.');}}
  async function promptPendingBackupIfAny(){if(!state.token&&!state.officialToken)return; if(state.pendingBackupText)return showBackupRestore();try{const stored=sessionStorage.getItem(BACKUP_SESSION_KEY);if(stored){state.pendingBackupText=stored;showBackupRestore();}}catch{}}
  async function readBackupFile(file){if(!file)return;if(file.size>18*1024*1024)throw new Error('O arquivo de backup ultrapassa 18 MB.');const text=await file.text();const data=JSON.parse(text);if(data.format!=='mirafriends-encrypted-backup'||data.version!==1||data.cipher!=='AES-256-GCM'||data.kdf!=='PBKDF2-SHA-256')throw new Error('Este não é um arquivo .mirafriends compatível.');const encrypted=b64ToBytes(data.ciphertext);if(await sha256B64(encrypted)!==data.sha256)throw new Error('A integridade do arquivo não confere.');stageBackup(text);}
  async function restoreAccountBackup(){
    const text=state.pendingBackupText||sessionStorage.getItem(BACKUP_SESSION_KEY);if(!text)throw new Error('Selecione primeiro um arquivo de backup.');
    const wrapper=JSON.parse(text),password=$('#backup-password').value;if(!password)throw new Error('Digite a senha do backup.');
    const key=await deriveBackupKey(password,b64ToBytes(wrapper.salt));let plain;
    try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64ToBytes(wrapper.iv),additionalData:new TextEncoder().encode('MIRAFRIENDS-BACKUP-1')},key,b64ToBytes(wrapper.ciphertext));}catch{throw new Error('Senha incorreta ou arquivo alterado.');}
    const backup=JSON.parse(new TextDecoder().decode(plain));if(backup.format!=='mirafriends-account-backup'||backup.version!==1)throw new Error('Conteúdo interno do backup inválido.');
    const result=await request('/api/account/backup/import',{method:'POST',body:JSON.stringify({backup})});
    $('#backup-restore-modal').hidden=true;$('#backup-password').value='';state.pendingBackupText='';try{sessionStorage.removeItem(BACKUP_SESSION_KEY);}catch{}
    toast(`Restauração concluída · ${Number(result.counts?.posts||0)} publicações e ${Number(result.counts?.media||0)} mídias importadas.`);await Promise.allSettled([loadFeed(),loadOwnProfile(),loadStories(),loadNotifications()]);
  }
  const MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
  function readMediaData(file, allowedPrefix) {
    return new Promise((resolve,reject)=>{
      if(!file)return reject(new Error('Selecione um arquivo.'));
      if(file.size>MAX_UPLOAD_BYTES)return reject(new Error('O arquivo ultrapassa o limite de 16 MB.'));
      if(!allowedPrefix.some(prefix=>file.type.startsWith(prefix)))return reject(new Error('Formato de mídia não compatível.'));
      const reader=new FileReader();reader.onerror=()=>reject(new Error('Não foi possível ler o arquivo.'));
      reader.onload=()=>resolve(String(reader.result||''));reader.readAsDataURL(file);
    });
  }
  function storySeenIds(){try{return JSON.parse(localStorage.getItem('mf_story_seen_ids_v1')||'[]').map(String);}catch{return [];}}
  function markStorySeen(id){const ids=new Set(storySeenIds());ids.add(String(id));try{localStorage.setItem('mf_story_seen_ids_v1',JSON.stringify([...ids].slice(-400)));}catch{}}
  function renderStoryCard(story,compact=false){
    const seen=storySeenIds().includes(String(story.id));
    const thumb=story.media_type==='video'?'<span class="story-video-mark">▶</span>':'';const remaining=Math.max(0,new Date(story.expires_at).getTime()-Date.now());const hours=Math.floor(remaining/3600000),minutes=Math.floor((remaining%3600000)/60000);
    return `<button type="button" class="story-card ${seen?'seen':''} ${compact?'compact':''}" data-open-story="${Number(story.id)}"><span class="story-avatar-ring">${avatar(story.username,story.avatar_url,'story-avatar',story.avatar_media_type)}</span><strong>${escapeHTML(story.username||'Portador')}</strong><small>${seen?'Visto':`expira em ${hours}h ${minutes}min`}</small>${thumb}</button>`;
  }
  async function loadStories(){
    if(!state.token||state.connectionOffline)return;
    const host=$('#story-list'),rail=$('#home-story-rail');if(host)host.innerHTML='<div class="loading-card">Carregando Stories...</div>';
    try{
      const data=await request('/api/stories');state.stories=Array.isArray(data.stories)?data.stories:[];
      if(host)host.innerHTML=state.stories.length?state.stories.map(story=>renderStoryCard(story)).join(''):'<div class="empty-state">Nenhum Story ativo agora. Publique o primeiro momento.</div>';
      if(rail)rail.innerHTML=`<button class="story-card story-add" type="button" data-nav="stories"><span class="story-add-mark">＋</span><strong>Seu Story</strong><small>Publicar</small></button>${state.stories.slice(0,12).map(story=>renderStoryCard(story,true)).join('')||'<span class="story-rail-empty">Ainda não há Stories ativos.</span>'}`;
    }catch(error){if(host)host.innerHTML=`<div class="empty-state">${escapeHTML(error.message)}</div>`;if(rail)rail.innerHTML='<span class="story-rail-empty">Stories indisponíveis no momento.</span>';}
  }
  async function submitStory(event){
    event.preventDefault();const button=$('#story-form button[type="submit"]'),file=$('#story-file').files?.[0];button.disabled=true;$('#story-error').textContent='';
    try{
      const media_data=await readMediaData(file,['image/','video/']);
      await request('/api/stories',{method:'POST',body:JSON.stringify({media_data,media_type:file.type.startsWith('video/')?'video':'image',caption:$('#story-caption').value.trim(),visibility:$('#story-visibility').value,duration_hours:24})});
      $('#story-form').reset();$('#story-preview').innerHTML='<span>◌</span><p>A prévia da sua mídia aparecerá aqui.</p>';toast('Story publicado. Ele será removido ao expirar.');await loadStories();
    }catch(error){$('#story-error').textContent=error.message;}finally{button.disabled=false;}
  }
  function openStoryIndex(index){
    if(!state.stories.length)return;state.storyIndex=(index+state.stories.length)%state.stories.length;const story=state.stories[state.storyIndex],host=$('#story-viewer-content');
    clearTimeout(state.storyTimer);markStorySeen(story.id);
    const media=story.media_type==='video'?`<video src="${escapeHTML(resolveMediaUrl(story.media_url))}" controls autoplay muted playsinline></video>`:`<img src="${escapeHTML(resolveMediaUrl(story.media_url))}" alt="Story de ${escapeHTML(story.username||'portador')}">`;
    host.innerHTML=`<div class="story-viewer-meta">${avatar(story.username,story.avatar_url,'story-avatar')}<div><strong>${escapeHTML(story.username||'Portador')}</strong><small>${escapeHTML(formatDate(story.created_at))} · expira ${escapeHTML(formatDate(story.expires_at))}</small></div></div><div class="story-viewer-media">${media}</div>${story.caption?`<p class="story-viewer-caption">${renderMentions(story.caption)}</p>`:''}<div class="story-engagement"><button type="button" id="story-like-button" data-story-like="${Number(story.id)}">${story.liked_by_me?'♥ Curtido':'♡ Curtir'} · ${Number(story.likes_count||0)}</button><div id="story-comments-list" class="story-comments-list">Carregando comentários…</div><form id="story-comment-form" data-story-comment="${Number(story.id)}"><input name="body" maxlength="1000" placeholder="Comente neste Story…" required><button type="submit">Enviar</button></form></div>`;
    loadStoryComments(story.id);
    $('#story-viewer').hidden=false;
    const video=host.querySelector('video');if(video)video.addEventListener('ended',()=>openStoryIndex(state.storyIndex+1),{once:true});else state.storyTimer=setTimeout(()=>openStoryIndex(state.storyIndex+1),8000);
    loadStories();
  }
  async function loadStoryComments(storyId){const host=$('#story-comments-list');if(!host)return;try{const data=await request(`/api/stories/${storyId}/comments`);host.innerHTML=(data.comments||[]).map(c=>`<p><strong>${escapeHTML(c.username)}</strong> ${renderMentions(c.body)}</p>`).join('')||'<small class="muted-copy">Ainda sem comentários.</small>';}catch(error){host.textContent=error.message;}}
  async function toggleStoryLike(button){button.disabled=true;try{const result=await request(`/api/stories/${button.dataset.storyLike}/like`,{method:'POST',body:'{}'});button.textContent=`${result.liked?'♥ Curtido':'♡ Curtir'} · ${result.likes_count}`;const story=state.stories.find(x=>Number(x.id)===Number(button.dataset.storyLike));if(story){story.liked_by_me=result.liked;story.likes_count=result.likes_count;}}catch(error){toast(error.message);}finally{button.disabled=false;}}
  async function submitStoryComment(event){event.preventDefault();const form=event.currentTarget,storyId=Number(form.dataset.storyComment),input=form.elements.body,button=form.querySelector('button[type=submit]');if(!input.value.trim())return;button.disabled=true;try{await request(`/api/stories/${storyId}/comments`,{method:'POST',body:JSON.stringify({body:input.value.trim()})});input.value='';await loadStoryComments(storyId);}catch(error){toast(error.message);}finally{button.disabled=false;}}
  function closeStoryViewer(){clearTimeout(state.storyTimer);$('#story-viewer').hidden=true;$('#story-viewer-content').innerHTML='';}
  async function loadVideos(){
    if(!state.token||state.connectionOffline)return;const host=$('#video-feed');if(!host)return;host.innerHTML='<div class="loading-card">Carregando vídeos...</div>';
    try{
      // /api/feed inclui contagens reais de reações/comentários e liked_by_me; /api/videos não os inclui.
      const data=await request('/api/feed?limit=100');
      const videos=(data.posts||[]).filter(post=>post.media_type==='video'||post.post_type==='video');
      host.innerHTML=videos.length?videos.map(post=>renderPost(post)).join(''):'<div class="empty-state">Ainda não há vídeos. Publique o primeiro no MiraVídeos.</div>';
    }catch(error){host.innerHTML=`<div class="empty-state">${escapeHTML(error.message)}</div>`;}
  }
  async function submitVideo(event){
    event.preventDefault();const button=$('#video-form button[type="submit"]'),file=$('#video-file').files?.[0];button.disabled=true;$('#video-error').textContent='';
    try{const media_data=await readMediaData(file,['video/mp4','video/webm']);await request('/api/videos',{method:'POST',body:JSON.stringify({media_data,caption:$('#video-caption').value.trim(),visibility:$('#video-visibility').value})});$('#video-form').reset();state.videoData='';toast('Vídeo enviado para o MiraFriends.');await loadVideos();}
    catch(error){$('#video-error').textContent=error.message;}finally{button.disabled=false;}
  }
  function renderEvent(event){
    const when=event.starts_at?new Intl.DateTimeFormat('pt-BR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(event.starts_at)):'Data a confirmar';
    const creator=event.creator_name||'Comunidade';
    return `<article class="event-card"><div class="event-card-top"><span>⌖ MIRAEVENTO</span><small>${escapeHTML(event.visibility||'public')}</small></div><h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.description||'Sem descrição adicional.')}</p><div class="event-meta"><span>◷ ${escapeHTML(when)}</span><span>◎ ${Number(event.attendees||0)} participantes</span></div><div class="event-card-foot"><small>Criado por ${escapeHTML(creator)}</small><button class="button-primary" type="button" data-attend-event="${Number(event.id)}">Participar</button></div></article>`;
  }
  async function loadEvents(){
    if(!state.token||state.connectionOffline)return;const host=$('#event-list');if(!host)return;host.innerHTML='<div class="loading-card">Carregando eventos...</div>';
    try{const data=await request('/api/events');host.innerHTML=data.events?.length?data.events.map(renderEvent).join(''):'<div class="empty-state">Nenhum evento público cadastrado ainda.</div>';}
    catch(error){host.innerHTML=`<div class="empty-state">${escapeHTML(error.message)}</div>`;}
  }
  async function submitEvent(event){
    event.preventDefault();const button=$('#event-form button[type="submit"]');button.disabled=true;$('#event-error').textContent='';
    try{
      const start=$('#event-start').value,end=$('#event-end').value;
      if(start&&end&&new Date(end)<=new Date(start))throw new Error('O término precisa ser posterior ao início.');
      await request('/api/events',{method:'POST',body:JSON.stringify({title:$('#event-title').value.trim(),description:$('#event-description').value.trim(),starts_at:start?new Date(start).toISOString():null,ends_at:end?new Date(end).toISOString():null,visibility:$('#event-visibility').value})});
      $('#event-form').reset();toast('Evento criado e enviado ao servidor.');await loadEvents();
    }catch(error){$('#event-error').textContent=error.message;}finally{button.disabled=false;}
  }
  async function attendEvent(id,button){button.disabled=true;try{await request(`/api/events/${Number(id)}/attend`,{method:'POST',body:JSON.stringify({status:'going'})});toast('Participação registrada.');await loadEvents();}catch(error){toast(error.message);}finally{button.disabled=false;}}

  async function loadFriends() {
    if (!state.token && !state.officialToken) return;
    const list = $('#friends-list');
    if (!list) return;
    list.innerHTML = '<div class="loading-card">Carregando sua lista de amigos...</div>';
    try {
      const data = await request('/api/friends');
      list.innerHTML = data.friends?.length ? data.friends.map(renderPerson).join('') : '<div class="empty-state">Você ainda não tem amizades aceitas. Encontre portadores e envie uma solicitação.</div>';
      await loadIncomingFriendRequests();
      await refreshPresence((data.friends || []).map(friend => friend.id));
    } catch (error) { list.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`; }
  }
  async function loadIncomingFriendRequests() {
    const host = $('#friend-requests-list');
    if (!host || (!state.token && !state.officialToken)) return;
    try {
      const data = await request('/api/friend-requests/incoming');
      host.innerHTML = data.requests?.length ? data.requests.map(item => `<article class="notification-item"><span class="notification-icon">♡</span><div class="notification-copy"><p><strong>${escapeHTML(item.nickname || item.username)}</strong> quer ser seu amigo.</p><small>${escapeHTML(formatDate(item.created_at))}</small></div><button type="button" data-friend-accept="${Number(item.id)}">Aceitar</button><button type="button" class="secondary" data-friend-decline="${Number(item.id)}">Recusar</button></article>`).join('') : '<p class="muted-copy">Nenhuma solicitação de amizade pendente.</p>';
    } catch (error) { host.innerHTML = `<p class="muted-copy">${escapeHTML(error.message)}</p>`; }
  }
  async function sendFriendRequest(userId, button) {
    if (button) button.disabled = true;
    try {
      const result = await request(`/api/users/${Number(userId)}/friend-request`, { method:'POST', body:'{}' });
      if (result.are_friends || result.status === 'friends') toast('Vocês já são amigos.');
      else if (result.status === 'incoming') toast('Essa pessoa já enviou uma solicitação. Aceite-a na área Amigos.');
      else toast('Solicitação de amizade enviada.');
      await Promise.allSettled([loadFriends(), loadSuggestions(), state.view === 'explore' ? searchUsers($('#people-search-input').value) : Promise.resolve()]);
    } catch (error) { toast(error.message); }
  }
  async function respondFriendRequest(requestId, accept, button) {
    if (button) button.disabled = true;
    try {
      await request(`/api/friend-requests/${Number(requestId)}/respond`, { method:'POST', body:JSON.stringify({accept}) });
      toast(accept ? 'Amizade aceita. Agora vocês podem conversar.' : 'Solicitação recusada.');
      await Promise.allSettled([loadIncomingFriendRequests(), loadFriends(), loadNotifications()]);
    } catch (error) { toast(error.message); if (button) button.disabled = false; }
  }
  async function loadIncomingFollowRequests() {
    const host = $('#follow-requests-list');
    if (!host || !state.token) return;
    try {
      const data = await request('/api/follow-requests/incoming');
      const requests = data.requests || [];
      host.innerHTML = requests.length ? requests.map(item => `<article class="notification-item"><span class="notification-icon">♡</span><div class="notification-copy"><p><strong>${escapeHTML(item.nickname || item.username)}</strong> quer seguir você.</p><small>${escapeHTML(formatDate(item.created_at))}</small></div><button type="button" data-follow-request="${Number(item.id)}" data-accept="true">Aceitar</button><button type="button" data-follow-request="${Number(item.id)}" data-accept="false">Recusar</button></article>`).join('') : '<p class="muted-copy">Nenhuma solicitação pendente.</p>';
    } catch (error) { host.innerHTML = `<p class="muted-copy">${escapeHTML(error.message)}</p>`; }
  }
  async function loadNotifications() {
    if (!state.token&&!state.officialToken) return;
    try {
      const data = await request('/api/notifications');
      if (state.view === 'notifications') {
        await loadIncomingFollowRequests();
        await loadIncomingFriendRequests();
      }
      const notifications = data.notifications || [];
      const newestId = notifications.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
      if (state.lastNotificationId && 'Notification' in window && Notification.permission === 'granted') {
        const fresh = notifications.filter(item => Number(item.id) > state.lastNotificationId && !item.read_at).slice(0, 5);
        for (const item of fresh) {
          const title = item.type === 'message' ? 'Nova mensagem · MiraFriends' : item.type === 'friend_request' ? 'Nova solicitação de amizade' : 'MiraFriends';
          const body = String(item.body || item.actor_username || 'Você tem uma nova atualização.').slice(0, 160);
          try { if (document.hidden) { const reg = await navigator.serviceWorker?.getRegistration(); if (reg?.showNotification) await reg.showNotification(title, { body, icon:'assets__pwa-192.png', data:{url:'./',type:item.type} }); else new Notification(title,{body,icon:'assets__pwa-192.png'}); } else { toast(`${title}: ${body}`); } } catch {}
        }
      }
      state.lastNotificationId = Math.max(state.lastNotificationId, newestId);
      const count = Number(data.unread || 0);
      const notificationCounter = $('#notification-count');
      if (notificationCounter) {
        notificationCounter.hidden = count < 1;
        notificationCounter.textContent = count > 99 ? '99+' : String(count);
      }
      const messageCounter = $('#message-count');
      if (messageCounter) messageCounter.hidden = true;
      const host = $('#notifications-list');
      if (!host) return;
      host.innerHTML = data.notifications?.length ? data.notifications.map(item => {
        const actor = escapeHTML(item.actor_username || 'Uma conta');
        const labels = { friend_request:'enviou uma solicitação de amizade.', friend_request_accepted:'aceitou sua solicitação de amizade.', follow: 'começou a seguir você.', follow_request:'solicitou seguir seu perfil.', like: 'curtiu sua publicação.', comment: 'comentou em sua publicação.', message: 'enviou uma mensagem.', game_invite:'convidou você para uma sala do MiraGames.', miraculous_call:'está chamando o seu Miraculous.', miraculous_call_accepted:'aceitou sua chamada Miraculous.' };
        const icons = { friend_request:'♡', friend_request_accepted:'♡', follow: '♡', follow_request:'♡', like: '♥', comment: '▤', message: '◇', game_invite:'▧', miraculous_call:'✦', miraculous_call_accepted:'◉' };
        return `<article class="notification-item ${item.read_at ? '' : 'unread'}"><span class="notification-icon">${icons[item.type] || '✦'}</span><div class="notification-copy"><p><strong>${actor}</strong> ${labels[item.type] || 'interagiu com você.'}</p><small>${escapeHTML(formatDate(item.created_at))}</small></div>${item.read_at ? '' : `<button type="button" data-read-notification="${Number(item.id)}">Marcar lida</button>`}</article>`;
      }).join('') : '<div class="empty-state">Você está em dia! Quando alguém interagir com você, as novidades aparecerão aqui. ✦</div>';
    } catch (error) {
      const host = $('#notifications-list');
      if (host) host.innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`;
    }
  }
  function openReport(type, id) {
    state.reportTarget = { type, id: Number(id) };
    $('#report-error').textContent = '';
    $('#report-reason').value = '';
    $('#report-details').value = '';
    $('#report-modal').hidden = false;
  }
  function closeReport() {
    $('#report-modal').hidden = true;
    state.reportTarget = null;
  }
  async function submitReport(event) {
    event.preventDefault();
    if (!state.reportTarget) return;
    const button = $('button[type="submit"]', event.currentTarget);
    if (button.disabled) return;
    button.disabled = true;
    $('#report-error').textContent = '';
    try {
      await request('/api/reports', { method: 'POST', body: JSON.stringify({
        target_type: state.reportTarget.type === 'user' ? 'user' : 'post',
        target_id: state.reportTarget.id,
        reason: $('#report-reason').value,
        submitted_content: $('#report-details').value.trim()
      }) });
      closeReport();
      toast('Denúncia enviada à moderação. Obrigado por ajudar a comunidade.');
    } catch (error) {
      $('#report-error').textContent = error.message;
    } finally { button.disabled = false; }
  }
  async function saveProfile(event) {
    event.preventDefault();
    const button = $('button[type="submit"]', event.currentTarget);
    button.disabled = true;
    $('#profile-error').textContent = '';
    const payload = { username: $('#profile-name-input').value.trim(), bio: $('#profile-bio-input').value.trim(), show_saved_posts:$('#profile-show-saved')?.checked===true, avatar_data: state.avatarImageData || undefined, banner_data: state.bannerImageData || undefined };
    try {
      const data = await request('/api/me', { method: 'PATCH', body: JSON.stringify(payload) });
      state.user = { ...state.user, ...data.user };
      persistCachedUser(state.user);
      state.avatarImageData = ''; state.bannerImageData = '';
      $('#profile-avatar-file').value = ''; $('#profile-banner-file').value = '';
      updateAccountUI();
      await loadOwnProfile();
      const editor = $('#profile-editor-area');
      if (editor) editor.hidden = true;
      $('#edit-profile-button')?.setAttribute('aria-expanded', 'false');
      toast('Perfil atualizado no servidor! ✦');
    } catch (error) { $('#profile-error').textContent = error.message; }
    finally { button.disabled = false; }
  }
  async function openMiraxProfile(){const modal=$('#mirax-profile-modal');if(!modal)return;modal.hidden=false;await loadMiraxProfile();}
  async function loadMiraxProfile(){if(!state.token&&!state.officialToken)return;try{const data=await request('/api/mirax/profile');const host=$('#mirax-posts');if(host)host.innerHTML=data.posts?.length?data.posts.map(post=>renderPost(post,true)).join(''):'<div class="empty-state">O Mirax ainda não publicou.</div>';const title=$('#mirax-profile-name');if(title)title.textContent=data.settings?.display_name||'Mirax';const bio=$('#mirax-profile-bio');if(bio)bio.textContent=data.settings?.description||'A inteligência oficial do MiraFriends.';}catch(error){const host=$('#mirax-posts');if(host)host.innerHTML=`<div class="empty-state">${escapeHTML(error.message)}</div>`;}}
  async function loadMiraxChat(){const host=$('#mirax-chat-history');if(!host||(!state.token&&!state.officialToken))return;try{const data=await request('/api/mirax/chat');host.innerHTML=(data.messages||[]).map(m=>`<article class="mirax-chat-line ${m.sender==='user'?'from-user':''}"><strong>${m.sender==='user'?'Você':'Mirax'}</strong><p>${renderMentions(m.body)}</p><small>${escapeHTML(formatDate(m.created_at))}</small></article>`).join('')||'<p class="muted-copy">O Mirax está pronto para conversar com você enquanto seu Kwami ainda está no ovo.</p>';host.scrollTop=host.scrollHeight;}catch(error){host.textContent=error.message;}}
  async function submitMiraxChat(event){event.preventDefault();const input=$('#mirax-chat-input'),button=$('#mirax-chat-form button[type=submit]');if(!input?.value.trim())return;button.disabled=true;try{await request('/api/mirax/chat',{method:'POST',body:JSON.stringify({body:input.value.trim()})});input.value='';await loadMiraxChat();}catch(error){toast(error.message);}finally{button.disabled=false;}}
  async function loadTeams(){const host=$('#mf-teams-list');if(!host||!state.token)return;try{const data=await request('/api/teams');const teams=data.teams||[];if(!teams.length){const select=$('#mf-team-select');if(select)select.innerHTML='<option value="">Nenhuma equipe criada</option>';state.teamId=null;host.innerHTML='<p class="muted-copy">Você ainda não criou uma equipe. Crie uma para começar.</p>';return;}if(!state.teamId)state.teamId=Number(teams[0].id);const team=teams.find(t=>Number(t.id)===Number(state.teamId))||teams[0];state.teamId=Number(team.id);const select=$('#mf-team-select');if(select)select.innerHTML=teams.map(t=>`<option value="${Number(t.id)}" ${Number(t.id)===state.teamId?'selected':''}>${escapeHTML(t.name)}</option>`).join('');host.innerHTML=team.members?.length?team.members.map(m=>`<div class="team-member-row"><span class="team-symbol" style="--team-accent:${escapeHTML(m.color||'#9b8cff')}">${escapeHTML(m.symbol||'✧')}</span><div><strong>${escapeHTML(m.username)}</strong><small>${escapeHTML(m.miraculous_name)}</small></div><button type="button" data-send-team-signal="${Number(m.user_id)}" data-team-id="${state.teamId}">Enviar sinal</button><button type="button" data-remove-team-member="${Number(m.user_id)}" data-team-id="${state.teamId}" aria-label="Remover da equipe">×</button></div>`).join(''):'<p class="muted-copy">Equipe vazia. Toque no símbolo de um Miraculous e adicione um dos portadores listados.</p>';}catch(error){host.textContent=error.message;}}
  async function createTeam(){const name=prompt('Nome da nova equipe:','Minha equipe');if(!name?.trim())return;try{const result=await request('/api/teams',{method:'POST',body:JSON.stringify({name:name.trim()})});state.teamId=Number(result.team.id);await loadTeams();toast('Equipe criada.');}catch(error){toast(error.message);}}
  async function addHolderToTeam(userId,miraculous){if(!state.teamSelectedMiraculous){toast('Primeiro toque no símbolo do Miraculous na grade. Depois escolha o portador.');return;}if(state.teamSelectedMiraculous!==miraculous){toast('Primeiro selecione o símbolo correto para esse portador.');return;}let teamId=state.teamId;if(!teamId){const data=await request('/api/teams');teamId=Number(data.teams?.[0]?.id)||0;if(!teamId){const created=await request('/api/teams',{method:'POST',body:JSON.stringify({name:'Minha equipe'})});teamId=Number(created.team.id);}state.teamId=teamId;}try{await request(`/api/teams/${teamId}/members`,{method:'POST',body:JSON.stringify({user_id:userId,miraculous})});await loadTeams();toast('Portador adicionado à equipe pelo símbolo correspondente.');}catch(error){toast(error.message);}}
  async function checkTeamSignals(){if(!state.token&&!state.officialToken)return;try{const data=await request('/api/team-signals/incoming');for(const signal of data.signals||[]){if(navigator.vibrate)navigator.vibrate([160,70,160]);toast(`Sinal recebido! ${signal.sender_name} chamou pelo ${signal.miraculous_name}.`);await request(`/api/team-signals/${Number(signal.id)}/ack`,{method:'POST',body:JSON.stringify({acknowledged:false})});}}catch(error){/* conexão ou recurso ainda indisponível */}}
  async function searchVerifiedProfiles(query) {
    const host=$('#verified-search-results');
    try {
      const data=await request(`/api/admin/users/search?q=${encodeURIComponent(query)}`);
      host.innerHTML=data.users?.length?data.users.map(user=>`<div class="verified-result"><span><strong>${escapeHTML(user.username)}</strong><small>@${escapeHTML(user.login_username)} · ${escapeHTML(MIRACULOUS_NAMES[user.miraculous]||'Portador')}</small></span><button type="button" data-set-verified="${Number(user.id)}" data-verified-value="${user.verified?0:1}">${user.verified?'Retirar selo':'✓ Verificar perfil'}</button></div>`).join(''):'<p class="muted-copy">Nenhum perfil encontrado.</p>';
    } catch(error){host.textContent=error.message;}
  }
  async function setProfileVerified(userId,verified,button){
    button.disabled=true;
    try{await request(`/api/admin/users/${userId}/verified`,{method:'PATCH',body:JSON.stringify({verified})});toast(verified?'Selo verificado concedido.':'Selo verificado removido.');await searchVerifiedProfiles($('#verified-search-input').value.trim());}
    catch(error){toast(error.message);}finally{button.disabled=false;}
  }
  function enterOfflineGames() {
    state.offlineMode=true; state.token=''; state.user={id:null,username:'Visitante',login_username:'offline',miraculous:''};
    $('#auth-screen').hidden=true; $('#miraculous-screen').hidden=true; $('#app-shell').hidden=false;
    updateAccountUI(); setView('games');
    toast('Modo offline ativado. Os jogos não serão sincronizados.');
  }
  function handleStoryClick(event){const button=event.target.closest('[data-open-story]');if(!button)return;const index=state.stories.findIndex(story=>Number(story.id)===Number(button.dataset.openStory));if(index>=0)openStoryIndex(index);}
  function handleClick(event) {
    const editPost = event.target.closest('[data-edit-post]');
    if (editPost) {
      const id = Number(editPost.dataset.editPost);
      const card = editPost.closest('.post-card');
      const current = card?.querySelector('.post-body')?.textContent || '';
      const body = window.prompt('Edite o texto da publicação:', current);
      if (body === null) return;
      request(`/api/posts/${id}`, { method:'PATCH', body:JSON.stringify({ body }) })
        .then(async () => { await loadFeed(); if (state.view === 'profile') await loadOwnProfile(); toast('Publicação atualizada.'); })
        .catch(error => toast(error.message));
      return;
    }
    const deletePost = event.target.closest('[data-delete-post]');
    if (deletePost) {
      const id = Number(deletePost.dataset.deletePost);
      if (!window.confirm('Excluir esta publicação?')) return;
      request(`/api/posts/${id}`, { method:'DELETE' })
        .then(async () => { await loadFeed(); if (state.view === 'profile') await loadOwnProfile(); toast('Publicação excluída.'); })
        .catch(error => toast(error.message));
      return;
    }
    const editComment = event.target.closest('[data-edit-comment]');
    if (editComment) {
      const postId = Number(editComment.dataset.commentPost);
      const commentId = Number(editComment.dataset.editComment);
      const current = editComment.closest('.comment-bubble')?.childNodes[1]?.textContent?.trim() || '';
      const body = window.prompt('Edite seu comentário:', current);
      if (body === null) return;
      request(`/api/posts/${postId}/comments/${commentId}`, { method:'PATCH', body:JSON.stringify({ body }) })
        .then(async () => { await loadComments(postId); toast('Comentário atualizado.'); })
        .catch(error => toast(error.message));
      return;
    }
    const deleteComment = event.target.closest('[data-delete-comment]');
    if (deleteComment) {
      const postId = Number(deleteComment.dataset.commentPost);
      const commentId = Number(deleteComment.dataset.deleteComment);
      if (!window.confirm('Excluir este comentário?')) return;
      request(`/api/posts/${postId}/comments/${commentId}`, { method:'DELETE' })
        .then(async () => { await loadComments(postId); await loadFeed(); toast('Comentário excluído.'); })
        .catch(error => toast(error.message));
      return;
    }
    const reply=event.target.closest('[data-reply-comment]');
    if(reply){const body=window.prompt('Escreva sua resposta:');if(body&&body.trim()){request(`/api/posts/${Number(reply.dataset.commentPost)}/comments`,{method:'POST',body:JSON.stringify({body:body.trim(),parent_id:Number(reply.dataset.replyComment)})}).then(()=>loadComments(Number(reply.dataset.commentPost))).catch(error=>toast(error.message));}return;}
    const save=event.target.closest('[data-save-post]');
    if(save){save.disabled=true;request(`/api/posts/${Number(save.dataset.savePost)}/save`,{method:'POST',body:'{}'}).then(result=>{save.textContent=result.saved?'▣ Salvo':'▢ Salvar';save.classList.toggle('saved',result.saved);}).catch(error=>toast(error.message)).finally(()=>save.disabled=false);return;}
    const openProfile=event.target.closest('[data-open-public-profile]');
    if(openProfile){openPublicProfile(Number(openProfile.dataset.openPublicProfile));return;}
    const mention=event.target.closest('[data-mention-user]');
    if(mention){const name=String(mention.dataset.mentionUser||'').toLowerCase();if(name==='mirax'){openMiraxProfile();return;}const input=$('#people-search-input');if(input){input.value=mention.dataset.mentionUser;setView('explore');searchUsers(input.value);}return;}
    const like = event.target.closest('[data-like-post]');
    if (like) { toggleLike(Number(like.dataset.likePost), like); return; }
    const comments = event.target.closest('[data-toggle-comments]');
    if (comments) {
      const id = String(comments.dataset.toggleComments);
      if (state.commentsOpen.has(id)) state.commentsOpen.delete(id); else state.commentsOpen.add(id);
      const panel = $(`[data-comments-panel="${id}"]`);
      if (panel) panel.hidden = !state.commentsOpen.has(id);
      if (state.commentsOpen.has(id)) loadComments(id);
      return;
    }
    const friendRequest = event.target.closest('[data-friend-request]');
    if (friendRequest) { sendFriendRequest(Number(friendRequest.dataset.friendRequest), friendRequest); return; }
    const friendAccept = event.target.closest('[data-friend-accept]');
    if (friendAccept) { respondFriendRequest(Number(friendAccept.dataset.friendAccept), true, friendAccept); return; }
    const friendDecline = event.target.closest('[data-friend-decline]');
    if (friendDecline) { respondFriendRequest(Number(friendDecline.dataset.friendDecline), false, friendDecline); return; }
    const follow = event.target.closest('[data-follow-user]');
    if (follow) { toggleFollow(Number(follow.dataset.followUser), follow); return; }
    const message = event.target.closest('[data-message-user]');
    if (message) { openConversationWith(Number(message.dataset.messageUser)); return; }
    const conversation = event.target.closest('[data-open-conversation]');
    if (conversation) { openConversation(Number(conversation.dataset.openConversation), Number(conversation.dataset.otherUser)); return; }
    const report = event.target.closest('[data-report-type]');
    if (report) { openReport(report.dataset.reportType, report.dataset.reportId); return; }
    const followRequest = event.target.closest('[data-follow-request]');
    if (followRequest) {
      followRequest.disabled = true;
      request(`/api/follow-requests/${Number(followRequest.dataset.followRequest)}/respond`, { method:'POST', body:JSON.stringify({accept:followRequest.dataset.accept==='true'}) })
        .then(async () => { await loadIncomingFollowRequests(); await loadNotifications(); toast(followRequest.dataset.accept==='true'?'Solicitação aceita.':'Solicitação recusada.'); })
        .catch(error => { followRequest.disabled=false; toast(error.message); });
      return;
    }
    const read = event.target.closest('[data-read-notification]');
    if (read) {
      request(`/api/notifications/${Number(read.dataset.readNotification)}/read`, { method: 'PATCH', body: '{}' }).then(loadNotifications).catch(error => toast(error.message));
    }
  }
  function showMiraDMPanel(adminToken, initialTab = 'overview') {
    if (!adminToken) throw new Error('Sessão administrativa não encontrada.');
    const layer = $('#miradm-fullscreen-layer');
    const frame = $('#miradm-fullscreen-frame');
    if (!layer || !frame) throw new Error('A tela integrada do MiraDM não foi encontrada no HTML publicado. Atualize o pacote do MiraFriends e limpe o cache do aplicativo.');
    const panelUrl = new URL('./MiraDM__admin__index.html', location.href);
    panelUrl.searchParams.set('mf_build','5.3.1');
    const panelParams = new URLSearchParams();
    const rootStyle=getComputedStyle($('#app-shell')||document.documentElement);
    panelParams.set('mf_miradm_session', adminToken);
    panelParams.set('mf_miradm_tab', MIRADM_TABS.has(initialTab) ? initialTab : 'overview');
    panelParams.set('mf_theme_accent',rootStyle.getPropertyValue('--mf-accent').trim()||'#9154dd');
    panelParams.set('mf_theme_deep',rootStyle.getPropertyValue('--mf-accent-deep').trim()||'#2c1450');
    panelParams.set('mf_theme_soft',rootStyle.getPropertyValue('--mf-accent-soft').trim()||'rgba(145,84,221,.16)');
    panelParams.set('mf_theme_glow',rootStyle.getPropertyValue('--mf-accent-glow').trim()||'rgba(145,84,221,.22)');
    panelParams.set('mf_theme_light',document.documentElement.dataset.theme==='light'?'1':'0');
    panelParams.set('mf_miraculous',state.user?.miraculous||'borboleta');
    panelUrl.hash = panelParams.toString();
    frame.onload = () => {
      try {
        const doc=frame.contentDocument;
        const text=doc?.body?.innerText||'';
        if(!doc || /404|Not Found|Cannot GET/i.test(text.slice(0,700))) {
          toast('A interface do MiraDM não foi encontrada neste pacote. Confira se MiraDM__admin__index.html foi publicado junto com index.html.');
          return;
        }
        if(!doc.querySelector('#dashboard') || !doc.querySelector('#view-'+(MIRADM_TABS.has(initialTab)?initialTab:'overview'))) {
          toast('O MiraDM abriu, mas a aba administrativa solicitada não existe nesta versão do painel.');
          return;
        }
      } catch { toast('Não foi possível verificar a interface do MiraDM. Confirme se o painel está hospedado na mesma origem do MiraFriends.'); }
    };
    frame.src = panelUrl.href;
    layer.hidden = false;
    document.body.classList.add('miradm-panel-open');
    const kwami = $('#kwami-floating-widget');
    if (kwami) kwami.hidden = true;
  }

  function closeMiraDMPanel() {
    const layer = $('#miradm-fullscreen-layer');
    const frame = $('#miradm-fullscreen-frame');
    if (layer) layer.hidden = true;
    if (frame) frame.src = 'about:blank';
    document.body.classList.remove('miradm-panel-open');
    try { sessionStorage.removeItem('mf_miradm_return_token'); } catch {}
    if ($('#kwami-floating-widget') && state.user && !state.officialToken) $('#kwami-floating-widget').hidden = false;
  }

  async function openMiraDMAdmin(initialTab = 'overview') {
    if (!state.token || !ADMIN_STAFF_ROLES.has(state.user?.role) || state.officialToken || state.offlineMode || state.connectionOffline) {
      toast('Acesso administrativo indisponível. Entre com uma conta autorizada e conexão ativa.');
      return;
    }
    const tab = MIRADM_TABS.has(initialTab) ? initialTab : 'overview';
    try {
      const result = await request('/api/auth/miradm/session', { method: 'POST', body: '{}' });
      if (!result.token) throw new Error('O servidor não retornou a sessão administrativa.');
      try { sessionStorage.setItem('mf_miradm_return_token', result.token); }
      catch { throw new Error('O navegador não permitiu guardar a sessão temporária deste painel.'); }
      showMiraDMPanel(result.token, tab);
    } catch (error) {
      toast(error.message || 'Não foi possível abrir o MiraDM. O servidor precisa autorizar esta conta.');
    }
  }

  async function returnToMiraDMFromOfficial() {
    let adminToken = '';
    try { adminToken = sessionStorage.getItem('mf_miradm_return_token') || ''; } catch {}
    state.officialToken = '';
    try { sessionStorage.removeItem('mf_official_context'); } catch {}
    if (adminToken && state.token) {
      try {
        const data = await request('/api/me');
        state.user = data.user;
        state.connectionOffline = false;
        await openApp();
        showMiraDMPanel(adminToken);
        toast('Você voltou à Central MiraDM.');
        return;
      } catch (error) {
        console.warn('[MiraDM return]', error.message);
      }
    }
    try { sessionStorage.removeItem('mf_miradm_return_token'); } catch {}
    clearSession(true);
    toast('Sessão oficial encerrada.');
  }

  function bindMiraDMParentMessages() {
    window.addEventListener('message', event => {
      if (event.origin !== location.origin) return;
      const frame = $('#miradm-fullscreen-frame');
      if (!frame || event.source !== frame.contentWindow) return;
      const message = event.data || {};
      if (message.type === 'miradm:close') {
        closeMiraDMPanel();
        return;
      }
      if (message.type === 'mirafriends:open-official') {
        const delegatedToken = String(message.token || '');
        if (!/^[A-Za-z0-9._~-]{20,4096}$/.test(delegatedToken)) {
          toast('O servidor retornou uma sessão de conta oficial inválida.');
          return;
        }
        const officialUrl = new URL('index.html', location.href);
        officialUrl.hash = 'mf_official_token=' + encodeURIComponent(delegatedToken);
        location.assign(officialUrl.href);
      }
    });
  }
  function applyCreatorFilter(filter){state.creatorFilter=filter;const image=$('#post-image-preview');if(image&&!image.hidden)image.style.filter=filter;$$('.creator-edit-tools button').forEach(b=>b.classList.toggle('active',(filter==='none'&&b.id==='creator-filter-normal')||(filter.includes('brightness')&&b.id==='creator-filter-bright')||(filter.includes('grayscale')&&b.id==='creator-filter-mono')));}
  function renderFilteredImage(data,filter){return new Promise((resolve,reject)=>{if(!data||filter==='none')return resolve(data);const img=new Image();img.onerror=()=>reject(new Error('Não foi possível aplicar o filtro à imagem.'));img.onload=()=>{const canvas=document.createElement('canvas');const ratio=Math.min(1,1600/img.width,1600/img.height);canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));const ctx=canvas.getContext('2d');if(!ctx)return reject(new Error('Não foi possível editar a imagem.'));ctx.filter=filter;ctx.drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.84));};img.src=data;});}
  function openCreatorModal(){const modal=$('#creator-modal');if(!modal)return;modal.hidden=false;$('#post-error').textContent='';$('#post-body')?.focus({preventScroll:true});}
  function stopCreatorCamera(){if(creatorRecorder&&creatorRecorder.state!=='inactive'){try{creatorRecorder.stop();}catch{}}clearTimeout(creatorRecordTimer);creatorRecordTimer=0;if(creatorStream){creatorStream.getTracks().forEach(track=>track.stop());creatorStream=null;}const preview=$('#creator-camera-preview');if(preview){preview.srcObject=null;preview.hidden=true;}$('#creator-camera-start')?.removeAttribute('disabled');$('#creator-camera-capture')?.setAttribute('disabled','');$('#creator-record-start')?.setAttribute('disabled','');$('#creator-camera-close')?.setAttribute('hidden','');}
  function closeCreatorModal(){stopCreatorCamera();const modal=$('#creator-modal');if(modal)modal.hidden=true;}
  async function startCreatorCamera(){try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Este navegador não oferece acesso à câmera.');stopCreatorCamera();creatorStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});const video=$('#creator-camera-preview');video.srcObject=creatorStream;video.hidden=false;await video.play();$('#creator-camera-start').setAttribute('disabled','');$('#creator-camera-capture').disabled=false;$('#creator-record-start').disabled=!window.MediaRecorder;$('#creator-camera-close').hidden=false;}catch(error){toast(`Não foi possível abrir a câmera: ${error.message}`);}}
  function captureCreatorPhoto(){const video=$('#creator-camera-preview'),canvas=$('#creator-camera-canvas');if(!video?.videoWidth||!canvas)return;const max=1600,ratio=Math.min(1,max/video.videoWidth);canvas.width=Math.round(video.videoWidth*ratio);canvas.height=Math.round(video.videoHeight*ratio);const ctx=canvas.getContext('2d');if(ctx){ctx.filter=state.creatorFilter||'none';ctx.drawImage(video,0,0,canvas.width,canvas.height);ctx.filter='none';}state.postImageData=canvas.toDataURL('image/jpeg',.88);state.postMediaType='image';$('#post-image-preview').src=state.postImageData;$('#post-image-preview').hidden=false;$('#post-video-preview').hidden=true;$('#post-image-name').textContent='Foto capturada pela câmera';toast('Foto capturada. Você pode editar a legenda e publicar.');}
  async function startCreatorRecording(){if(!creatorStream||!window.MediaRecorder)return;try{creatorChunks=[];const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp8')?'video/webm;codecs=vp8':'video/webm';creatorRecorder=new MediaRecorder(creatorStream,{mimeType:mime});creatorRecorder.ondataavailable=e=>{if(e.data?.size)creatorChunks.push(e.data);};creatorRecorder.onstop=async()=>{const blob=new Blob(creatorChunks,{type:creatorRecorder.mimeType||'video/webm'});try{if(blob.size>MAX_UPLOAD_BYTES)throw new Error('O vídeo ultrapassou 16 MB. Grave um trecho menor.');const file=new File([blob],`mirafriends-${Date.now()}.webm`,{type:blob.type});state.postImageData=await readMediaData(file,['video/']);state.postMediaType='video';const video=$('#post-video-preview');video.src=state.postImageData;video.hidden=false;$('#post-image-preview').hidden=true;$('#post-image-name').textContent='Vídeo gravado pela câmera';toast('Vídeo pronto para publicar.');}catch(error){toast(error.message);}finally{stopCreatorCamera();}};creatorRecorder.start(500);$('#creator-record-start').hidden=true;$('#creator-record-stop').hidden=false;creatorRecordTimer=window.setTimeout(()=>stopCreatorRecording(),15000);toast('Gravando… limite de 15 segundos.');}catch(error){toast(`Falha ao iniciar gravação: ${error.message}`);}}
  function stopCreatorRecording(){clearTimeout(creatorRecordTimer);creatorRecordTimer=0;if(creatorRecorder&&creatorRecorder.state!=='inactive'){creatorRecorder.stop();}$('#creator-record-stop').hidden=true;$('#creator-record-start').hidden=false;}
  function openTimer(){const modal=$('#mf-timer-modal');if(modal)modal.hidden=false;updateTimerDisplay();}
  function closeTimer(){if(timerRunning)pauseTimer();$('#mf-timer-modal').hidden=true;}
  function updateTimerDisplay(){const display=$('#mf-timer-display');if(!display)return;const seconds=Math.max(0,Math.ceil(timerRemaining));const mm=String(Math.floor(seconds/60)).padStart(2,'0'),ss=String(seconds%60).padStart(2,'0');display.textContent=`${mm}:${ss}`;display.classList.toggle('alarm',seconds===0&&timerRemaining<=0);$('#mf-timer-start').disabled=timerRunning||timerRemaining<=0;$('#mf-timer-pause').disabled=!timerRunning;}
  function playTimerAlarm(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ctx=new Audio();[0,.35,.7].forEach((delay,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=i%2?660:880;gain.gain.setValueAtTime(.0001,ctx.currentTime+delay);gain.gain.exponentialRampToValueAtTime(.14,ctx.currentTime+delay+.02);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+delay+.2);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+.22);});window.setTimeout(()=>ctx.close(),1500);}catch{}}
  function finishTimer(){clearInterval(timerInterval);timerInterval=0;timerRunning=false;timerRemaining=0;updateTimerDisplay();$('#mf-timer-status').textContent='Tempo esgotado!';playTimerAlarm();if(navigator.vibrate)navigator.vibrate([300,120,300,120,500]);}
  function startTimer(){if(!timerRemaining){const m=Math.max(0,Math.min(180,Number($('#mf-timer-minutes').value)||0)),s=Math.max(0,Math.min(59,Number($('#mf-timer-seconds').value)||0));timerRemaining=m*60+s;}if(timerRemaining<=0){toast('Defina um tempo maior que zero.');return;}if(timerRunning)return;timerRunning=true;$('#mf-timer-status').textContent='Contagem em andamento…';timerInterval=window.setInterval(()=>{timerRemaining=Math.max(0,timerRemaining-1);updateTimerDisplay();if(timerRemaining<=0)finishTimer();},1000);updateTimerDisplay();}
  function pauseTimer(){clearInterval(timerInterval);timerInterval=0;timerRunning=false;$('#mf-timer-status').textContent='Cronômetro pausado.';updateTimerDisplay();}
  function resetTimer(){clearInterval(timerInterval);timerInterval=0;timerRunning=false;timerRemaining=Math.max(0,Number($('#mf-timer-minutes').value)||0)*60+Math.max(0,Math.min(59,Number($('#mf-timer-seconds').value)||0));$('#mf-timer-status').textContent='Cronômetro reiniciado.';updateTimerDisplay();}
  function bindEvents() {
    bindMiraDMParentMessages();
    applyMiraculousDecorations();
    // A única delegação global de navegação mantém a barra inferior e o menu lateral sincronizados.
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        const menu = $('#mobile-more-menu');
        const toggle = $('#mobile-more-button');
        if (menu && !menu.hidden) { menu.hidden = true; toggle?.setAttribute('aria-expanded','false'); }
      }
    });
    $('#app-shell').addEventListener('click', event => {
      const creatorOpen=event.target.closest('[data-open-creator]');if(creatorOpen){event.preventDefault();openCreatorModal();return;}
      const miraxOpen=event.target.closest('[data-open-mirax]');if(miraxOpen){event.preventDefault();$('#mobile-more-menu').hidden=true;openMiraxProfile();return;}
      const timerOpen=event.target.closest('[data-open-timer]');if(timerOpen){event.preventDefault();$('#mobile-more-menu').hidden=true;openTimer();return;}
      const secretLogo = event.target.closest('[data-secret-admin-trigger]');
      if (secretLogo && !state.adminAccessRevealed && state.token && ADMIN_STAFF_ROLES.has(state.user?.role) && !state.officialToken && !state.offlineMode && !state.connectionOffline) {
        event.preventDefault();
        const now = Date.now();
        if (now - state.adminSecretLastTap > 3500) state.adminSecretTapCount = 0;
        state.adminSecretLastTap = now;
        state.adminSecretTapCount += 1;
        if (state.adminSecretTapCount >= 7) {
          state.adminSecretTapCount = 0;
          state.adminSecretLastTap = 0;
          setAdminAccessRevealed(true, true);
          toast('Áreas da equipe reveladas em Mais.');
        }
        return;
      }
      const adminArea = event.target.closest('[data-open-miradm-tab]');
      if (adminArea) {
        event.preventDefault();
        const menu = $('#mobile-more-menu');
        const toggle = $('#mobile-more-button');
        if (menu) menu.hidden = true;
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        openMiraDMAdmin(adminArea.dataset.openMiradmTab);
        return;
      }
      const editProfile = event.target.closest('[data-open-profile-editor]');
      if (editProfile) {
        const editor = $('#profile-editor-area');
        if (editor) {
          editor.hidden = false;
          editProfile.setAttribute('aria-expanded', 'true');
          editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.setTimeout(() => $('#profile-name-input')?.focus({ preventScroll: true }), 180);
        }
        return;
      }
      if (event.target.closest('#cancel-profile-edit')) {
        const editor = $('#profile-editor-area');
        if (editor) editor.hidden = true;
        $('#edit-profile-button')?.setAttribute('aria-expanded', 'false');
        $('#profile-error').textContent = '';
        $('#profile-name-input').value = state.user?.username || '';
        $('#profile-bio-input').value = state.user?.bio || '';
        $('#profile-avatar-file').value = '';
        $('#profile-banner-file').value = '';
        state.avatarImageData = '';
        state.bannerImageData = '';
        renderProfileBanner($('#profile-cover-art'), state.user?.banner_url || '', state.user?.banner_media_type || '');
        $('#edit-profile-button')?.focus({ preventScroll: true });
        return;
      }
      if (event.target.closest('[data-back-conversations]')) {
        clearPrivateImageUrls();
        clearInterval(state.pollTimer);
        state.pollTimer = 0;
        state.activeConversation = null;
        state.activeOtherUser = null;
        state.activeAreFriends = false;
        $('.messages-layout')?.classList.remove('conversation-open');
        const chat = $('#chat-panel');
        if (chat) chat.innerHTML = '<div class="chat-empty"><span class="chat-empty-symbol">◇</span><h2>Escolha uma conversa</h2><p>Selecione uma pessoa na lista para começar a conversar.</p><button class="button-primary" type="button" data-nav="explore">Encontrar pessoas <span>↗</span></button></div>';
        $$('.conversation-item').forEach(button => button.classList.remove('active'));
        return;
      }
      const moreToggle = event.target.closest('#mobile-more-button');
      const moreMenu = $('#mobile-more-menu');
      if (moreToggle) {
        const open = moreMenu?.hidden !== false;
        if (moreMenu) moreMenu.hidden = !open;
        moreToggle.setAttribute('aria-expanded', String(open));
        moreToggle.classList.toggle('active', open || !['home','explore','messages','companion'].includes(state.view));
        return;
      }
      if (moreMenu && !event.target.closest('#mobile-more-menu')) {
        moreMenu.hidden = true;
        const toggle = $('#mobile-more-button');
        if (toggle) toggle.setAttribute('aria-expanded','false');
      }
      const nav = event.target.closest('[data-nav]');
      if (nav) {
        event.preventDefault();
        if (moreMenu) moreMenu.hidden = true;
        const toggle = $('#mobile-more-button');
        if (toggle) toggle.setAttribute('aria-expanded','false');
        setView(nav.dataset.nav);
        return;
      }
      if (event.target.closest('[data-change-miraculous]')) { state.pickerReturnView = state.view || 'profile'; showMiraculousPicker(true); return; }
    });
    const selectMiraculousFromPicker = (event) => {
      const card = event.target.closest('[data-miraculous]');
      if (!card) return;
      state.selectedMiraculous = card.dataset.miraculous;
      updateMiraculousPickerPreview(state.selectedMiraculous);
      $$('.miraculous-option').forEach(option => { const selected = option === card; option.classList.toggle('selected', selected); option.setAttribute('aria-pressed', String(selected)); });
      $('#confirm-miraculous').disabled = false;
      $('#confirm-miraculous').textContent = 'Salvar meu Miraculous ↗';
      $('#miraculous-error').textContent = '';
      $$('.miraculous-hotspot').forEach(option=>option.classList.toggle('selected',option.dataset.miraculous===state.selectedMiraculous));
      if(card.classList.contains('miraculous-hotspot')) confirmMiraculous();
    };
    $('#miraculous-grid')?.addEventListener('click', selectMiraculousFromPicker);
    $('#miraculous-hotspots')?.addEventListener('click', selectMiraculousFromPicker);
    $('#confirm-miraculous').addEventListener('click', confirmMiraculous);
    $('#cancel-miraculous').addEventListener('click', () => { $('#miraculous-screen').hidden = true; $('#app-shell').hidden = false; setView(state.pickerReturnView); });
    $$('[data-auth-mode]').forEach(button => button.addEventListener('click', () => setAuthMode(button.dataset.authMode)));
    $('#auth-form').addEventListener('submit', submitAuth);
    $('#auth-backup-file').addEventListener('change',async e=>{try{await readBackupFile(e.target.files?.[0]);}catch(error){toast(error.message);e.target.value='';}});
    $('#auth-import-backup').addEventListener('click',()=>$('#auth-backup-file').click());
    $('#auth-export-backup').addEventListener('click',()=>{if(state.token)exportAccountBackup();else{setAuthMode('login');toast('Entre na sua conta e exporte pelas configurações do perfil.');}});
    $('#post-form').addEventListener('submit', submitPost);
    document.addEventListener('submit',event=>{if(event.target.matches('#creator-form'))submitCreatorPost(event);});
    $('#feed-list').addEventListener('click', handleClick);
    $('#feed-list').addEventListener('submit', submitComment);
    $('#video-feed').addEventListener('click',handleClick);
    $('#video-feed').addEventListener('submit',submitComment);
    $('#profile-posts').addEventListener('click', handleClick);$('#profile-bio-display')?.addEventListener('click',event=>{const mention=event.target.closest('[data-mention-user]');if(!mention)return;if(String(mention.dataset.mentionUser||'').toLowerCase()==='mirax'){openMiraxProfile();return;}const input=$('#people-search-input');if(input){input.value=mention.dataset.mentionUser;setView('explore');searchUsers(input.value);}});
    $('#profile-posts').addEventListener('submit', submitComment);
    $('#suggestions-list').addEventListener('click', handleClick);
    $('#people-results').addEventListener('click', handleClick);
    $('#conversation-list').addEventListener('click', handleClick);
    $('#friends-list')?.addEventListener('click', handleClick);
    $('#friend-requests-list')?.addEventListener('click', handleClick);
    $('#refresh-friends')?.addEventListener('click', loadFriends);
    $('#refresh-friend-requests')?.addEventListener('click', loadIncomingFriendRequests);
    $('#notifications-list').addEventListener('click', handleClick);
    $('#follow-requests-list').addEventListener('click', handleClick);
    $('#refresh-follow-requests').addEventListener('click', loadIncomingFollowRequests);
    $('#chat-panel').addEventListener('submit', event => { if (event.target.id === 'chat-form') submitMessage(event); });
    $('#profile-form').addEventListener('submit', saveProfile);
    $('#profile-export-backup').addEventListener('click',exportAccountBackup);
    $('#profile-import-backup').addEventListener('click',()=>$('#profile-backup-file').click());
    $('#profile-backup-file').addEventListener('change',async e=>{try{await readBackupFile(e.target.files?.[0]);}catch(error){toast(error.message);e.target.value='';}});
    $('#profile-delete-account')?.addEventListener('click',async()=>{if(!confirm('Excluir sua conta e remover suas publicações, Stories, mensagens e relações? Esta ação não pode ser desfeita.'))return;const b=$('#profile-delete-account');b.disabled=true;try{await request('/api/account',{method:'DELETE'});clearSession(true);toast('Conta excluída.');}catch(error){toast(error.message);b.disabled=false;}});
    $('#backup-restore-later').addEventListener('click',()=>{$('#backup-restore-modal').hidden=true;$('#backup-password').value='';});
    $('#backup-restore-confirm').addEventListener('click',async()=>{const b=$('#backup-restore-confirm');b.disabled=true;try{await restoreAccountBackup();}catch(error){$('#backup-restore-error').textContent=error.message;}finally{b.disabled=false;}});
    $('#report-form').addEventListener('submit', submitReport);
    $('#report-close').addEventListener('click', closeReport);
    $('#report-modal').addEventListener('click', event => { if (event.target.id === 'report-modal') closeReport(); });
    $('#logout-button').addEventListener('click', async () => {
      if(state.officialToken){
        let adminToken='';try{adminToken=sessionStorage.getItem('mf_miradm_return_token')||'';}catch{}
        if(adminToken){
          const controller=new AbortController();
          const timeout=setTimeout(()=>controller.abort(),8000);
          try{await fetch(`${API_BASE}/api/auth/logout`,{method:'POST',mode:'cors',headers:{Authorization:`Bearer ${adminToken}`,'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:controller.signal});}catch{}finally{clearTimeout(timeout);}
        }
        state.officialToken='';
        try{sessionStorage.removeItem('mf_official_context');sessionStorage.removeItem('mf_miradm_return_token');}catch{}
        persistToken('');
        $('#app-shell').hidden=true;
        $('#auth-screen').hidden=false;
        setAuthMode('login');
        toast('Sessão encerrada.');
        return;
      }
      clearSession(true);
      toast('Você saiu da sua conta.');
    });
    $('#official-session-exit')?.addEventListener('click',returnToMiraDMFromOfficial);
    $('#top-avatar').addEventListener('click', () => setView('profile'));
    $('#open-notifications').addEventListener('click', () => setView('notifications'));
    $('#refresh-feed').addEventListener('click', loadFeed);
    $('#refresh-conversations').addEventListener('click', loadConversations);
    $('#mark-all-read').addEventListener('click', () => request('/api/notifications/read-all', { method: 'PATCH', body: '{}' }).then(loadNotifications).catch(error => toast(error.message)));
    $('#offline-games-button').addEventListener('click', enterOfflineGames);
    $('#offline-exit')?.addEventListener('click',()=>{state.offlineMode=false;state.user=null;$('#app-shell').hidden=true;$('#auth-screen').hidden=false;$('#auth-error').textContent='Você saiu da sessão offline.';});
    $('#post-image').addEventListener('change', async event => {
      const file=event.target.files?.[0]; if(!file)return;
      try{state.postImageData='';state.postMediaType=file.type.startsWith('video/')?'video':'image';const data=state.postMediaType==='video'?await readMediaData(file,['video/mp4','video/webm']):file.type==='image/gif'?await readMediaData(file,['image/gif']):await compressImage(file);state.postImageData=data;$('#post-image-name').textContent=file.name;if(state.postMediaType==='video'){$('#post-video-preview').src=data;$('#post-video-preview').hidden=false;$('#post-image-preview').hidden=true;}else{$('#post-image-preview').src=data;$('#post-image-preview').style.filter=state.creatorFilter||'none';$('#post-image-preview').hidden=false;$('#post-video-preview').hidden=true;}}
      catch(error){state.postImageData='';state.postMediaType='image';toast(error.message);event.target.value='';}
    });
    $('#profile-avatar-file').addEventListener('change', async event => {const file=event.target.files?.[0];if(!file)return;try{state.avatarImageData=file.type==='image/gif'||file.type.startsWith('video/')?await readMediaData(file,['image/gif','video/mp4','video/webm']):await compressImage(file,640,640);toast(file.type.startsWith('video/')?'Vídeo pronto. O servidor removerá qualquer faixa de áudio.':'Foto pronta para salvar.');}catch(error){toast(error.message);event.target.value='';}});
    $('#profile-banner-file').addEventListener('change', async event => {
      const file=event.target.files?.[0];
      if(!file)return;
      const input=event.target;
      const button=$('#profile-form button[type=submit]');
      try{
        input.disabled=true;
        state.bannerImageData=file.type==='image/gif'||file.type.startsWith('video/')
          ? await readMediaData(file,['image/gif','video/mp4','video/webm'])
          : await compressImage(file,1920,1080,900*1024);
        renderProfileBanner($('#profile-cover-art'),state.bannerImageData,file.type.startsWith('video/')?file.type:'image/jpeg');
        toast(file.type.startsWith('video/')?'Prévia do vídeo pronta. O servidor removerá o áudio.':'Prévia do banner pronta. A imagem inteira será exibida.');
      }catch(error){
        state.bannerImageData='';
        input.value='';
        const existing=state.user||{};
        renderProfileBanner($('#profile-cover-art'),existing.banner_url||'',existing.banner_media_type||'');
        $('#profile-error').textContent=error.message;
        toast(error.message);
      }finally{input.disabled=false;}
    });
    $('#creator-modal-x')?.addEventListener('click',closeCreatorModal);$('#creator-modal-close')?.addEventListener('click',closeCreatorModal);$('#creator-modal')?.addEventListener('click',e=>{if(e.target.matches('[data-close-creator]'))closeCreatorModal();});
    $('#creator-camera-start')?.addEventListener('click',startCreatorCamera);$('#creator-camera-close')?.addEventListener('click',stopCreatorCamera);$('#creator-camera-capture')?.addEventListener('click',captureCreatorPhoto);$('#creator-record-start')?.addEventListener('click',startCreatorRecording);$('#creator-record-stop')?.addEventListener('click',stopCreatorRecording);
    $('#creator-cover-file')?.addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file){state.postCoverData='';return;}try{state.postCoverData=await compressImage(file,1280,1280,600*1024);toast('Capa do vídeo pronta.');}catch(error){state.postCoverData='';e.target.value='';toast(error.message);}});
    $('#creator-filter-normal')?.addEventListener('click',()=>applyCreatorFilter('none'));$('#creator-filter-bright')?.addEventListener('click',()=>applyCreatorFilter('brightness(1.18) saturate(1.08)'));$('#creator-filter-mono')?.addEventListener('click',()=>applyCreatorFilter('grayscale(1) contrast(1.05)'));
    $('#public-profile-modal')?.addEventListener('click',e=>{if(e.target.matches('[data-close-public-profile]'))$('#public-profile-modal').hidden=true;const mention=e.target.closest('[data-mention-user]');if(mention){$('#public-profile-modal').hidden=true;if(String(mention.dataset.mentionUser||'').toLowerCase()==='mirax'){openMiraxProfile();return;}const input=$('#people-search-input');if(input){input.value=mention.dataset.mentionUser;setView('explore');searchUsers(input.value);}return;}const tab=e.target.closest('[data-public-tab]');if(tab){const modal=$('#public-profile-modal');const key=tab.dataset.publicTab;modal.querySelectorAll('[data-public-tab]').forEach(b=>b.classList.toggle('active',b===tab));const data=modal._profileTabs?.find(t=>t[0]===key);const host=$('#public-profile-tab-body');if(data&&host)host.innerHTML=renderPublicProfileTab(data[0],data[2]);}});
    $('#mirax-profile-modal')?.addEventListener('click',e=>{if(e.target.matches('[data-close-mirax]'))$('#mirax-profile-modal').hidden=true;const mention=e.target.closest('[data-mention-user]');if(mention){if(String(mention.dataset.mentionUser||'').toLowerCase()==='mirax')return;const input=$('#people-search-input');if(input){$('#mirax-profile-modal').hidden=true;input.value=mention.dataset.mentionUser;setView('explore');searchUsers(input.value);}}});
    $('#mf-timer-modal')?.addEventListener('click',e=>{if(e.target.matches('[data-close-timer]'))closeTimer();});$('#mf-timer-start')?.addEventListener('click',startTimer);$('#mf-timer-pause')?.addEventListener('click',pauseTimer);$('#mf-timer-reset')?.addEventListener('click',resetTimer);$('#mf-timer-minutes')?.addEventListener('change',()=>{if(!timerRunning)resetTimer();});$('#mf-timer-seconds')?.addEventListener('change',()=>{if(!timerRunning)resetTimer();});
    $('#create-team-button')?.addEventListener('click',createTeam);
    $('#kwami-chat-form').addEventListener('submit',submitKwamiChat);$('#mirax-chat-form')?.addEventListener('submit',submitMiraxChat);
    $('#kwami-check-in')?.addEventListener('click',markKwamiAttendance);
    $('#kwami-feed-button')?.addEventListener('click',feedKwami);
    $('[data-close-kwami-hatch]')?.addEventListener('click',closeKwamiHatch);
    $('#kwami-memory-toggle').addEventListener('click',()=>{$('#kwami-memory-panel').hidden=!$('#kwami-memory-panel').hidden;loadKwamiChat();});
    $('#kwami-memory-close').addEventListener('click',()=>$('#kwami-memory-panel').hidden=true);
    $('#kwami-memory-form').addEventListener('submit',event=>{event.preventDefault();const data=window.MFKwamiLocal.setProfile({preferredName:$('#kwami-memory-name').value,preferences:$('#kwami-memory-preferences').value,spontaneous:$('#kwami-spontaneous').value});$('#kwami-memory-status').textContent=`Memória salva neste aparelho · ${data.preferences.length} preferência(s).`;toast('Memória local atualizada.');});
    $('#kwami-memory-clear').addEventListener('click',()=>{if(!confirm('Apagar todo o histórico e as preferências locais deste Kwami?'))return;window.MFKwamiLocal.clearMemory();loadKwamiChat();$('#kwami-memory-status').textContent='Memória local apagada.';});
    $('#kwami-memory-export').addEventListener('click',()=>{const blob=new Blob([window.MFKwamiLocal.exportMemory()],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='mirafriends-kwami-memory.json';a.click();URL.revokeObjectURL(url);});
    $('#story-form').addEventListener('submit',submitStory);$('#video-form').addEventListener('submit',submitVideo);$('#event-form').addEventListener('submit',submitEvent);
    $('#refresh-stories').addEventListener('click',loadStories);$('#refresh-videos').addEventListener('click',loadVideos);$('#refresh-events').addEventListener('click',loadEvents);
    $('#home-story-rail').addEventListener('click',handleStoryClick);$('#story-list').addEventListener('click',handleStoryClick);
    $('#story-viewer-content').addEventListener('click',event=>{const like=event.target.closest('[data-story-like]');if(like){toggleStoryLike(like);return;}const mention=event.target.closest('[data-mention-user]');if(mention){const name=String(mention.dataset.mentionUser||'').toLowerCase();if(name==='mirax'){openMiraxProfile();return;}const input=$('#people-search-input');if(input){input.value=mention.dataset.mentionUser;setView('explore');searchUsers(input.value);}}});$('#story-viewer-content').addEventListener('submit',event=>{if(event.target.matches('[data-story-comment]'))submitStoryComment(event);});$('#story-viewer-close').addEventListener('click',closeStoryViewer);$('#story-viewer-prev').addEventListener('click',()=>openStoryIndex(state.storyIndex-1));$('#story-viewer-next').addEventListener('click',()=>openStoryIndex(state.storyIndex+1));
    $('#event-list').addEventListener('click',event=>{const b=event.target.closest('[data-attend-event]');if(b)attendEvent(b.dataset.attendEvent,b);});
    $('#story-file').addEventListener('change',async e=>{const file=e.target.files?.[0],host=$('#story-preview');if(!file){host.innerHTML='<span>◌</span><p>A prévia da sua mídia aparecerá aqui.</p>';return;}try{const data=await readMediaData(file,['image/','video/']);host.innerHTML=file.type.startsWith('video/')?`<video src="${data}" controls muted playsinline></video>`:`<img src="${data}" alt="Prévia do Story">`;}catch(error){$('#story-error').textContent=error.message;e.target.value='';}});
    $('#offline-retry').addEventListener('click',async()=>{const ok=await checkServer();if(!ok){toast('O servidor ainda não respondeu.');return;}try{const data=await request('/api/me');state.user=data.user;state.connectionOffline=false;persistCachedUser(state.user);$('#connection-offline-banner').hidden=true;await openApp();toast('Conexão restabelecida.');}catch(error){toast(error.message);}});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.token&&!state.connectionOffline){request('/api/presence/heartbeat',{method:'POST',body:'{}'}).catch(()=>{});loadNotifications();if(state.view==='home')loadFeed();if(state.activeMagicCall)pollMagicCalls();}});
    $('#kwami-float-toggle').addEventListener('click',openFloatingKwami);$('#kwami-float-close').addEventListener('click',()=>{$('#kwami-float-panel').hidden=true;});$('#kwami-float-form').addEventListener('submit',submitFloatingKwami);setupKwamiDragging();
    $('#enable-push').addEventListener('click',enablePushNotifications);
    if('Notification' in window){renderPushStatus(Notification.permission==='granted'?'Permissão concedida.':'Permissão ainda não concedida.',Notification.permission==='granted'?'success':'info');}
    $('#call-mode-voice')?.addEventListener('click',()=>{state.magicCallType='voice';$('#call-mode-voice')?.classList.add('active');$('#call-mode-video')?.classList.remove('active');$('#call-mode-voice')?.setAttribute('aria-pressed','true');$('#call-mode-video')?.setAttribute('aria-pressed','false');toast('Modo de chamada: voz.');});$('#call-mode-video')?.addEventListener('click',()=>{state.magicCallType='video';$('#call-mode-video')?.classList.add('active');$('#call-mode-voice')?.classList.remove('active');$('#call-mode-video')?.setAttribute('aria-pressed','true');$('#call-mode-voice')?.setAttribute('aria-pressed','false');toast('Modo de chamada: vídeo. O dispositivo solicitará acesso à câmera ao atender.');});$('#call-selected-miraculous').addEventListener('click',()=>startMiraculousCall([...state.callSelection]));$('#call-all-miraculous').addEventListener('click',()=>startMiraculousCall([],true));$('#create-custom-miraculous').addEventListener('click',()=>{$('#custom-miraculous-form').hidden=false;$('#custom-miraculous-form').scrollIntoView({behavior:'smooth',block:'center'});});$('#cancel-custom-miraculous').addEventListener('click',()=>$('#custom-miraculous-form').hidden=true);$('#custom-miraculous-form').addEventListener('submit',event=>{event.preventDefault();createCustomMiraculous(event.currentTarget,'#custom-miraculous-error');});
    $('#picker-custom-toggle').addEventListener('click',()=>{$('#picker-custom-form').hidden=!$('#picker-custom-form').hidden;});$('#picker-custom-form').addEventListener('submit',event=>{event.preventDefault();createCustomMiraculous(event.currentTarget,'#picker-custom-error');});
    $('#holder-grid').addEventListener('click',event=>{const addTeam=event.target.closest('[data-team-add]');if(addTeam){addHolderToTeam(Number(addTeam.dataset.teamAdd),addTeam.dataset.teamMiraculous);return;}const teamSigil=event.target.closest('[data-team-miraculous]:not([data-team-add])');if(teamSigil){state.teamSelectedMiraculous=teamSigil.dataset.teamMiraculous;$$('[data-team-miraculous]:not([data-team-add])').forEach(b=>b.classList.toggle('selected',b===teamSigil));$('#team-selection-hint') && ($('#team-selection-hint').textContent=`Símbolo selecionado: ${MIRACULOUS_NAMES[state.teamSelectedMiraculous]||state.teamSelectedMiraculous}. Agora escolha um portador.`);toast(`Símbolo selecionado: ${MIRACULOUS_NAMES[state.teamSelectedMiraculous]||state.teamSelectedMiraculous}. Escolha um portador abaixo.`);return;}const call=event.target.closest('[data-call-holder]');if(call){startMiraculousCall([call.dataset.callHolder]);return;}const select=event.target.closest('[data-select-holder], [data-holder-symbol]');if(select){toggleCallSelection(select.dataset.selectHolder||select.dataset.holderSymbol);}});
    $('#holder-grid').addEventListener('dblclick',event=>{const symbol=event.target.closest('[data-holder-symbol]');if(symbol){toggleCallSelection(symbol.dataset.holderSymbol);}});
    $('#magic-call-accept').addEventListener('click',acceptMagicCall);$('#magic-call-decline').addEventListener('click',declineMagicCall);$('#magic-call-end').addEventListener('click',endMagicCall);$('#magic-call-toggle-mic').addEventListener('click',toggleMagicMic);$('#magic-call-toggle-camera').addEventListener('click',toggleMagicCamera);$('#magic-call-switch-camera').addEventListener('click',switchMagicCamera);
    $('#verified-search-form').addEventListener('submit',event=>{event.preventDefault();const q=$('#verified-search-input').value.trim();if(q.length>=2)searchVerifiedProfiles(q);});
    bindOnlineGames();
    $('#refresh-holders').addEventListener('click',()=>{loadPortadores();loadTeams();});
    $('#mf-create-team')?.addEventListener('click',createTeam);$('#mf-team-select')?.addEventListener('change',event=>{state.teamId=Number(event.target.value)||null;loadTeams();});
    $('#mf-teams-list')?.addEventListener('click',async event=>{const signal=event.target.closest('[data-send-team-signal]');if(signal){signal.disabled=true;try{await request(`/api/teams/${Number(signal.dataset.teamId)}/signals`,{method:'POST',body:JSON.stringify({user_id:Number(signal.dataset.sendTeamSignal)})});toast('Sinal enviado. Se o portador estiver offline, receberá ao abrir o MiraFriends.');}catch(error){toast(error.message);}finally{signal.disabled=false;}return;}const remove=event.target.closest('[data-remove-team-member]');if(remove){if(!confirm('Remover este portador da equipe?'))return;try{await request(`/api/teams/${Number(remove.dataset.teamId)}/members/${Number(remove.dataset.removeTeamMember)}`,{method:'DELETE'});await loadTeams();}catch(error){toast(error.message);}}});
    $('#refresh-holders').addEventListener('click',loadPortadores);$('#refresh-curiosities-status').addEventListener('click',loadCuriositiesStatus);
    $('#verified-search-results').addEventListener('click',event=>{const button=event.target.closest('[data-set-verified]');if(button)setProfileVerified(Number(button.dataset.setVerified),button.dataset.verifiedValue==='1',button);});
    $('#people-search-form').addEventListener('submit', event => { event.preventDefault(); searchUsers($('#people-search-input').value); });
    $('#top-search-form').addEventListener('submit', event => { event.preventDefault(); $('#people-search-input').value = $('#top-search-input').value; setView('explore'); searchUsers($('#top-search-input').value); });
    $('#people-search-input').addEventListener('input', () => {
      clearTimeout(window.__mfSearchTimer);
      const query = $('#people-search-input').value.trim();
      if (query.length < 2) { if (!query) loadSuggestions(); return; }
      window.__mfSearchTimer = setTimeout(() => searchUsers(query), 350);
    });
  }
  async function boot() {
    // Sessão delegada do MiraDM: o token chega no fragmento, nunca em query string/log do servidor.
    try{const fragment=new URLSearchParams(location.hash.replace(/^#/,'').replace(/^\?/,' '));const delegated=fragment.get('mf_official_token');if(delegated){state.officialToken=delegated;sessionStorage.setItem('mf_official_context',delegated);history.replaceState(null,'',location.pathname+location.search);}else{state.officialToken=sessionStorage.getItem('mf_official_context')||'';}}catch{state.officialToken='';}
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(error => console.warn('[MiraFriends PWA]', error.message));
    bindEvents();
    setAuthMode('login');
    await checkServer();
    let token='';try{token=localStorage.getItem(TOKEN_KEY)||'';}catch{}
    if(!token&&!state.officialToken)return;
    state.token=token||state.officialToken||'';
    const cached=readCachedUser();
    if(!state.serverReady){
      if(cached?.miraculous||cached?.custom_miraculous_id){state.user=cached;state.connectionOffline=true;await openApp();toast('Conexão indisponível. Seu Kwami continua ativo localmente.');}
      else $('#auth-error').textContent=`O servidor ${state.apiVersion||'configurado'} está indisponível ou incompatível. Entre online ao menos uma vez para habilitar o modo local autenticado.`;
      return;
    }
    try{
      const data=await request('/api/me');state.user=data.user;state.connectionOffline=false;if(!state.officialToken)persistCachedUser(state.user);await openApp();
    }catch(error){
      if(/servidor|conectar|CORS|internet|rede|fetch/i.test(error.message)&& (cached?.miraculous||cached?.custom_miraculous_id)){
        state.user=cached;state.connectionOffline=true;await openApp();toast('Servidor sem resposta. O companheiro está em modo local.');
      }else if(/servidor|conectar|CORS|internet|rede|fetch/i.test(error.message)){
        $('#auth-error').textContent=`${error.message} Sua sessão será mantida para tentar novamente.`;
      }else{
        clearSession(false);$('#auth-error').textContent='Sua sessão expirou. Entre novamente.';
      }
    }
  }
  boot();
})();

# MiraFriends Revolution 4.5.0 — Web / PWA

O projeto é uma interface web estática responsiva. O mesmo `index.html` funciona em navegadores de computador e celular, inclusive Safari no iPhone. O manifesto e o service worker permitem instalação como PWA quando o navegador oferece suporte.

## API

A API existente permanece configurada em `mf-cloud-config.js`. Não substitua o serviço de backend do Render por este frontend.

## Publicação no Render

Crie um **novo serviço Static Site**, separado do Web Service da API. O Render publica um site estático conectado a um repositório Git; não substitua o serviço que contém o backend. Para o projeto com pastas, mantenha a árvore de arquivos inteira e use `.` como Publish Directory, sem comando de build.

## Instalar no iPhone

Abra a URL pública no Safari do iPhone, toque em Compartilhar e selecione “Adicionar à Tela de Início”. Isso instala a experiência web como PWA; não gera um arquivo IPA nem publica na App Store.

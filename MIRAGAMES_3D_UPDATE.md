# MiraGames 3D — integração no MiraFriends

A biblioteca foi integrada à página `view-games` do `index.html`. Não foi criado um aplicativo separado.

## Arquivos
- `miragames-3d.js`: catálogo, abertura dos mundos, cenas Three.js, personagem, controles, NPCs e salvamento local.
- `miragames-3d.css`: biblioteca responsiva, HUD e modo imersivo de tela inteira.
- `index.html`: nova biblioteca com os seis títulos e carregamento do Three.js.
- `app.js`: integração com a navegação do MiraFriends e remoção do fluxo antigo de minijogos.

## Controles
- Celular: arraste o joystick virtual e toque em **Interagir**.
- Computador: WASD ou setas; Espaço para interagir.
- **Biblioteca** retorna à seleção sem apagar o salvamento.

## Salvamento
Dados por jogo são guardados localmente na chave `mf_miragames3d_v1`. A personalização inicial de Paris Life também é guardada no aparelho.

## Limitações desta etapa
Os seis mundos já têm cenários 3D temáticos, personagem controlável, NPCs, diálogos e objetos colecionáveis. Ainda não equivalem à versão final completa descrita no plano: os cinco jogos além de Paris Life precisam de seus sistemas de gameplay específicos, e Paris Life ainda precisa de mapa maior, interiores, rotina, lojas, amizades avançadas, inventário e modelos GLB/GLTF animados. A cena atual usa modelos procedurais construídos com geometria Three.js, não modelos GLB externos.

O Three.js é obtido pelo CDN jsDelivr e requer conexão no primeiro carregamento. O restante do aplicativo e o backend existente não foram reconfigurados.

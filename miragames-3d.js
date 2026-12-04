/* MiraGames 3D — worlds generated with real Three.js geometry. */
(() => {
  'use strict';
  const GAMES = [
    {id:'paris-life',name:'Miraculous: Paris Life',genre:'Simulador de vida',desc:'Crie seu personagem, explore Paris e conheça moradores.',world:'paris',goal:'Conheça os cinco moradores de Paris.'},
    {id:'segredo-kwamis',name:'Miraculous: O Segredo dos Kwamis',genre:'Aventura mágica',desc:'Explore o templo, encontre artefatos e converse com Kwamis.',world:'temple',goal:'Recupere os cinco fragmentos do templo.'},
    {id:'academia',name:'Miraculous: Academia dos Portadores',genre:'Simulador escolar',desc:'Conheça a academia, participe das atividades e faça amizades.',world:'school',goal:'Participe das três aulas especiais.'},
    {id:'guardioes',name:'Miraculous: Guardiões de Paris',genre:'Aventura e missões',desc:'Ajude moradores e restaure os pontos mágicos da cidade.',world:'night',goal:'Restaure os cinco selos mágicos de Paris.'},
    {id:'ilha',name:'Miraculous: Ilha da Maré Muda',genre:'Mistério narrativo',desc:'Investigue a ilha, descubra pistas e desvende seus segredos.',world:'island',goal:'Encontre as cinco pistas da ilha.'},
    {id:'mundo-magico',name:'Miraculous: Meu Mundo Mágico',genre:'Construção e simulação',desc:'Decore seu espaço mágico e organize seus ambientes.',world:'magic',goal:'Monte cinco itens para decorar seu mundo.'}
  ];
  const $=(s,r=document)=>r.querySelector(s);
  let app=null,raf=0,last=0,keys={x:0,z:0},joy=null,cleanup=[];
  const saved=()=>{try{return JSON.parse(localStorage.getItem('mf_miragames3d_v1')||'{}')}catch{return {}}};
  const persist=(id,data)=>{const all=saved();all[id]={...(all[id]||{}),...data,updatedAt:Date.now()};try{localStorage.setItem('mf_miragames3d_v1',JSON.stringify(all))}catch{}};
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function library(){
    return `<div class="mg3-library-head"><span>MIRAFRIENDS · EXPERIÊNCIAS 3D</span><h1>MiraGames 3D</h1><p>Seis mundos para explorar. Escolha sua próxima aventura.</p></div><div class="mg3-library">${GAMES.map(g=>{const p=saved()[g.id]||{};return `<article class="mg3-game-card"><div class="mg3-cover mg3-cover-${g.world}"><span>✦</span><small>3D WORLD</small></div><div class="mg3-card-copy"><span>${g.genre}</span><h2>${g.name}</h2><p>${g.desc}</p><small>${p.visits?`Progresso salvo · ${p.visits} sessão(ões)`:'Nova aventura'}</small><button type="button" data-mg3-play="${g.id}">Jogar ↗</button></div></article>`}).join('')}</div>`;
  }
  function showLibrary(root){dispose();root.classList.remove('mg3-running');root.innerHTML=library();root.onclick=e=>{const b=e.target.closest('[data-mg3-play]');if(b)open(b.dataset.mg3Play,root)};}
  function open(id,root){
    const game=GAMES.find(g=>g.id===id);if(!game)return;
    dispose();
    root.classList.add('mg3-running');
    root.innerHTML=`<div class="mg3-world"><canvas id="mg3-canvas"></canvas><div class="mg3-hud"><button type="button" class="mg3-back" data-mg3-back>‹ Biblioteca</button><div class="mg3-hud-title"><b>${game.name}</b><small id="mg3-location">Paris · Centro</small></div><button type="button" class="mg3-menu" data-mg3-menu>⚙</button></div><div class="mg3-objective"><b>✦ Objetivo</b><span id="mg3-objective">${game.goal}</span></div><div class="mg3-dialogue" id="mg3-dialogue" hidden><b id="mg3-speaker">Morador</b><p id="mg3-line"></p><button type="button" data-mg3-dialogue-close>Continuar</button></div><div class="mg3-controls"><div class="mg3-joystick" id="mg3-joystick"><span></span></div><button type="button" class="mg3-action" data-mg3-action>Interagir</button></div><div class="mg3-avatar-setup" id="mg3-avatar-setup" ${id==='paris-life'?'':'hidden'}><div class="mg3-setup-card"><span>SEU PRIMEIRO DIA EM PARIS</span><h2>Crie seu personagem</h2><label>Nome do personagem<input id="mg3-avatar-name" maxlength="24" placeholder="Seu nome"></label><label>Cor do cabelo<input id="mg3-hair-color" type="color" value="#49302b"></label><label>Cor da roupa<input id="mg3-clothes-color" type="color" value="#7b61c9"></label><button type="button" data-mg3-create>Entrar em Paris ↗</button></div></div><div class="mg3-toast" id="mg3-toast" aria-live="polite"></div><div class="mg3-loading" id="mg3-loading">Preparando seu mundo 3D...</div></div>`;
    startWorld(game,root);
  }
  function startWorld(game,root){
    const THREE=window.THREE,canvas=$('#mg3-canvas',root);
    if(!THREE){$('#mg3-loading',root).textContent='Não foi possível carregar o motor 3D. Verifique a conexão e recarregue.';return}
    const renderer=new THREE.WebGLRenderer({canvas,antialias:!(/Android/i.test(navigator.userAgent)),powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setSize(canvas.clientWidth||innerWidth,canvas.clientHeight||innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    const scene=new THREE.Scene(),world=game.world;
    const bg=world==='night'?'#101a36':world==='island'?'#8bcbd4':world==='temple'?'#28213d':world==='magic'?'#34244c':'#9bc9df';
    scene.background=new THREE.Color(bg);scene.fog=new THREE.Fog(bg,28,90);
    const camera=new THREE.PerspectiveCamera(58,1,.1,180);
    const hemi=new THREE.HemisphereLight(0xdcecff,0x536078,2.0);scene.add(hemi);
    const sun=new THREE.DirectionalLight(0xffedcf,world==='night'?1.1:2.5);sun.position.set(-15,28,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
    const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
    const mats={ground:mat(world==='island'?'#d7c49a':world==='temple'?'#766b86':world==='magic'?'#6d558a':'#858e99'),road:mat('#424954'),side:mat('#d7c9b6'),wall:mat(world==='school'?'#dfd5bd':'#d9bca8'),roof:mat('#8d4e55'),glass:mat('#6e9db3'),green:mat('#4d8960'),trunk:mat('#70513d'),gold:mat('#e9c56d'),stone:mat('#aab3c0')};
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mats.ground);plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;scene.add(plane);
    const road=new THREE.Mesh(new THREE.PlaneGeometry(12,100),mats.road);road.rotation.x=-Math.PI/2;road.position.y=.015;road.receiveShadow=true;scene.add(road);
    const box=(x,y,z,w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o};
    const sphere=(x,y,z,r,m)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o};
    const buildings=[];
    for(let i=0;i<14;i++){
      const side=i%2?1:-1,z=-38+i*6.2,x=side*(10+Math.random()*2),h=5+Math.random()*8;
      const b=box(x,h/2,z,5,h,5.2,mats.wall);box(x,h+.22,z,5.35,.45,5.5,mats.roof);
      for(let yy=1.6;yy<h-1;yy+=2.1)for(let xx=-1.4;xx<=1.4;xx+=2.8)box(x+xx,yy,z+2.62,.85,1.05,.08,mats.glass);
      buildings.push(b);
    }
    for(let i=0;i<12;i++){const z=-34+i*6;box(-7.5,.08,z,2.7,.16,5.8,mats.side);box(7.5,.08,z,2.7,.16,5.8,mats.side)}
    // Recognizable landmarks by game world
    if(world==='paris'||world==='night'){
      box(0,2.5,-22,2,5,2,mats.gold);box(0,5.2,-22,3,.3,3,mats.gold);
      // café terrace
      box(-6,1.2,-7,3.5,2.4,2.8,mat('#bd8060'));box(-6,2.5,-7,4,.25,3.2,mat('#fff0d2'));
      // park and fountain
      const grass=box(16,.03,-4,20,.12,28,mats.green);
      const fountain=new THREE.Mesh(new THREE.CylinderGeometry(2,2.4,.65,24),mats.stone);fountain.position.set(16,.35,-5);scene.add(fountain);
      const water=new THREE.Mesh(new THREE.CylinderGeometry(1.65,1.65,.08,24),mat('#71c8dd'));water.position.set(16,.72,-5);scene.add(water);
      for(let i=0;i<8;i++){const x=11+(i%4)*3.2,z=-15+Math.floor(i/4)*18;sphere(x,2,z,1.2,mats.green);box(x,.9,z,.35,1.8,.35,mats.trunk)}
    }else if(world==='school'){
      box(0,3,-20,17,6,10,mat('#e6d9c1'));box(0,6.2,-20,18,.5,11,mats.roof);
      for(let x=-6;x<=6;x+=3)box(x,2.2,-14.8,1.5,2.6,.1,mats.glass);
    }else if(world==='temple'){
      box(0,1.4,-19,15,2.8,12,mat('#786b91'));for(let x=-6;x<=6;x+=4){const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,6,12),mats.gold);p.position.set(x,3,-13);scene.add(p)}
      const portal=new THREE.Mesh(new THREE.TorusGeometry(2.4,.22,12,40),mat('#a78bfa'));portal.position.set(0,3,-10);scene.add(portal);
    }else if(world==='island'){
      const sea=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat('#328ba7'));sea.rotation.x=-Math.PI/2;sea.position.y=-.3;scene.add(sea);
      box(0,.1,-22,28,.25,30,mat('#cdbb8c'));box(0,2,-32,9,4,8,mat('#b4a18c'));box(0,4.2,-32,10,.4,9,mats.roof);
    }else if(world==='magic'){
      const platform=new THREE.Mesh(new THREE.CylinderGeometry(13,13,.5,48),mat('#9d7acb'));platform.position.set(0,.2,-10);scene.add(platform);
      for(let i=0;i<5;i++){const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(1+Math.random()),mat('#b6a2f5'));crystal.position.set(-8+i*4,1.2,-13-Math.random()*8);scene.add(crystal)}
    }
    // Player character, built from actual 3D meshes; customizable in Paris Life
    const player=new THREE.Group();scene.add(player);
    const skin=mat('#e8b895'),hair=mat('#49302b'),shirt=mat('#7b61c9'),dark=mat('#303044');
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),shirt);torso.position.y=1.35;player.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.43,18,14),skin);head.position.y=2.25;player.add(head);
    const hairMesh=new THREE.Mesh(new THREE.SphereGeometry(.46,16,10,0,Math.PI*2,0,Math.PI*.58),hair);hairMesh.position.y=2.43;player.add(hairMesh);
    for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.65,3,7),dark);leg.position.set(x,.45,0);player.add(leg)}
    player.position.set(0,0,4);
    const savedGame=saved()[game.id]||{},avatar=savedGame.avatar||{name:'Portador',hair:'#49302b',clothes:'#7b61c9'};
    hair.color.set(avatar.hair);shirt.color.set(avatar.clothes);
    const npcs=[];
    const npcNames=game.id==='academia'?['Professor(a)','Alya','Marinette','Nino','Luka']:['Sophie','Luka','Alya','Marinette','Nino'];
    const npcLines=game.id==='academia'
      ? ['Bem-vindo à academia! A primeira atividade é conhecer o espaço.','A aula de criação começa depois do intervalo.','Vamos estudar os símbolos e suas histórias.','A atividade em equipe está quase pronta.','Você concluiu sua visita. Continue explorando!']
      : ['Bem-vindo! Há muito para descobrir por aqui.','Você já explorou o caminho ao lado?','Ouvi dizer que algo especial está acontecendo.','Que bom encontrar você! Continue explorando.','Sempre há uma nova aventura esperando por aqui.'];
    for(let i=0;i<5;i++){
      const npc=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.8,4,8),mat(['#d78372','#6b9bba','#b28cce','#d1a45c','#78a88c'][i]));body.position.y=1.25;npc.add(body);
      const face=new THREE.Mesh(new THREE.SphereGeometry(.36,14,12),skin);face.position.y=2.15;npc.add(face);
      npc.position.set(i%2?4:-4,0,-5-i*6);scene.add(npc);npcs.push(npc);
    }
    const objectiveObjects=[];
    const completed=new Set(Array.isArray(savedGame.objectives)?savedGame.objectives:[]);
    const totalObjectives=game.id==='academia'?3:5;
    const markerColors={ 'segredo-kwamis':'#ffe28b', academia:'#74c9ed', guardioes:'#ff71b5', ilha:'#d4bf8c', 'mundo-magico':'#b99aff' };
    const markerMat=mat(markerColors[game.id]||'#ffe28b',.35);
    const markerPositions=Array.from({length:totalObjectives},(_,i)=>({x:(i%2?1:-1)*(game.id==='guardioes'?8:7),z:-8-i*6}));
    if(game.id!=='paris-life'){
      markerPositions.forEach((pos,i)=>{
        let mesh;
        if(game.id==='guardioes'){
          mesh=new THREE.Mesh(new THREE.TorusGeometry(.9,.16,10,28),markerMat);mesh.rotation.x=Math.PI/2;mesh.position.set(pos.x,1.15,pos.z);
          const core=new THREE.Mesh(new THREE.SphereGeometry(.35,14,12),mat('#fff0fd'));core.position.set(pos.x,1.15,pos.z);scene.add(core);
        }else if(game.id==='ilha'){
          mesh=new THREE.Mesh(new THREE.BoxGeometry(.95,1.4,.35),mat('#b89e76'));mesh.position.set(pos.x,.75,pos.z);
          const rune=new THREE.Mesh(new THREE.TorusGeometry(.24,.06,8,20),mat('#f6e8c4'));rune.position.set(pos.x,.8,pos.z+.2);scene.add(rune);
        }else if(game.id==='academia'){
          mesh=new THREE.Mesh(new THREE.BoxGeometry(1.25,.18,.9),mat('#74c9ed'));mesh.position.set(pos.x,.7,pos.z);
          const sign=new THREE.Mesh(new THREE.BoxGeometry(.16,1.4,.16),mat('#dcecf7'));sign.position.set(pos.x,.8,pos.z);scene.add(sign);
        }else{
          mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.58),markerMat);mesh.position.set(pos.x,1.1,pos.z);
        }
        mesh.userData.objectiveIndex=i;mesh.userData.objectiveType=game.id;scene.add(mesh);mesh.visible=!completed.has(String(i));objectiveObjects.push(mesh);
      });
    }
    const obstacles=buildings.map(b=>({x:b.position.x,z:b.position.z,w:2.6,d:2.6}));
    const ray=new THREE.Raycaster();let dialogueIndex=0,started=false,clock=new THREE.Clock();
    const locationLabels={paris:'Paris · Praça central',temple:'Templo dos Guardiões',school:'Academia · Pátio',night:'Paris · Patrulha noturna',island:'Ilha · Costa misteriosa',magic:'Meu Mundo Mágico'};
    $('#mg3-location',root).textContent=locationLabels[world];
    function progressCount(){return game.id==='paris-life'?completed.size:completed.size;}
    function updateObjective(){
      const n=progressCount();
      const label=game.id==='paris-life'?'Moradores conhecidos':game.id==='segredo-kwamis'?'Fragmentos recuperados':game.id==='academia'?'Aulas concluídas':game.id==='guardioes'?'Selos restaurados':game.id==='ilha'?'Pistas descobertas':'Itens construídos';
      $('#mg3-objective',root).textContent=`${label}: ${n}/${totalObjectives}`;
    }
    updateObjective();
    $('#mg3-loading',root).hidden=true;
    if(world==='paris'&&!savedGame.avatar)$('#mg3-avatar-setup',root).hidden=false;
    function toast(t){const el=$('#mg3-toast',root);el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
    function showDialogue(name,line){const d=$('#mg3-dialogue',root);d.hidden=false;$('#mg3-speaker',root).textContent=name;$('#mg3-line',root).textContent=line}
    function saveProgress(){persist(game.id,{objectives:[...completed],collected:completed.size,visits:Number(savedGame.visits||0),avatar,completed:completed.size>=totalObjectives});}
    function finishObjective(index,name,line){
      const key=String(index);if(completed.has(key)){toast('Você já concluiu esta etapa.');return;}
      completed.add(key);const marker=objectiveObjects[index];if(marker)marker.visible=false;
      if(game.id==='mundo-magico'){
        const pos=marker?.position||player.position;const x=pos.x,z=pos.z;
        const base=new THREE.Mesh(new THREE.BoxGeometry(1.15,.55,.85),mat(['#b9a1ed','#77b9d5','#e8bf82','#9acb9e','#d98fb7'][index]));base.position.set(x,.35,z);scene.add(base);
        const deco=new THREE.Mesh(new THREE.OctahedronGeometry(.42),mat('#f3e7ff'));deco.position.set(x,.95,z);scene.add(deco);
      }
      saveProgress();updateObjective();toast(line);
      if(completed.size>=totalObjectives){saveProgress();showDialogue('MiraFriends','Missão concluída! Você completou este mundo. Seu progresso ficou salvo neste aparelho.');}
      else showDialogue(name,line);
    }
    function interact(){
      if(game.id==='paris-life'){
        const near=npcs.find(n=>n.position.distanceTo(player.position)<3.2);
        if(!near){toast('Aproxime-se de um morador para conhecê-lo.');return;}
        const n=npcs.indexOf(near),key=`resident-${n}`;
        if(!completed.has(key)){completed.add(key);saveProgress();updateObjective();toast(`Você conheceu ${npcNames[n]}!`);}
        showDialogue(npcNames[n],completed.size>=totalObjectives?'Você conheceu todos os moradores! Agora Paris é sua cidade.':npcLines[n]);
        if(completed.size>=totalObjectives)showDialogue('Alya','Você conheceu todos os moradores de Paris. Missão concluída!');
        return;
      }
      const near=objectiveObjects.find(o=>o.visible&&o.position.distanceTo(player.position)<3.1);
      if(near){
        const i=objectiveObjects.indexOf(near);
        const titles={ 'segredo-kwamis':['Fragmento da Criação','Fragmento da Coragem','Fragmento da União','Fragmento da Harmonia','Fragmento da Origem'],academia:['Aula de História','Aula de Símbolos','Atividade em Equipe'],guardioes:['Selo da Praça','Selo do Parque','Selo do Rio','Selo da Torre','Selo Central'],ilha:['Pegadas na areia','Diário antigo','Mapa rasgado','Símbolo na rocha','Mensagem final'],'mundo-magico':['Jardim luminoso','Fonte encantada','Banco mágico','Cristal decorativo','Portal ornamental']};
        const lines={ 'segredo-kwamis':'O artefato reage à energia dos Kwamis. Um fragmento foi recuperado.',academia:'Atividade concluída! Você aprendeu algo novo na academia.',guardioes:'O selo voltou a brilhar. Mais uma região de Paris está protegida.',ilha:'Pista registrada. A história da ilha está ficando mais clara.','mundo-magico':'Decoração construída e adicionada ao seu espaço mágico.'};
        finishObjective(i,titles[game.id][i],lines[game.id]);return;
      }
      const npc=npcs.find(n=>n.position.distanceTo(player.position)<3.2);
      if(npc){const i=npcs.indexOf(npc);showDialogue(npcNames[i],npcLines[i]);return;}
      toast('Aproxime-se do objetivo brilhante ou de um personagem para interagir.');
    }
    function move(dt){
      const speed=keys.run?7:4.2,dx=keys.x,dz=keys.z,len=Math.hypot(dx,dz)||1;
      if(Math.abs(dx)+Math.abs(dz)>.02){player.position.x+=dx/len*speed*dt;player.position.z+=dz/len*speed*dt;player.rotation.y=Math.atan2(dx,dz);player.position.x=THREE.MathUtils.clamp(player.position.x,-22,22);player.position.z=THREE.MathUtils.clamp(player.position.z,-43,12)}
      camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+6.2,player.position.z+9),1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.4,player.position.z-2.8);
    }
    function resize(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
    function loop(t){if(!app)return;raf=requestAnimationFrame(loop);const dt=Math.min(.04,(t-last)/1000||.016);last=t;move(dt);objectiveObjects.forEach((p,i)=>{if(p.visible){p.rotation.y+=dt*1.25;if(game.id!=='guardioes'&&game.id!=='ilha'&&game.id!=='academia')p.position.y=(game.id==='mundo-magico'?.95:1.1)+Math.sin(t*.002+i)*.16;}});renderer.render(scene,camera)}
    const down=e=>{const r=$('#mg3-joystick',root).getBoundingClientRect();joy={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2};e.currentTarget.setPointerCapture(e.pointerId);joyMove(e)};
    const joyMove=e=>{if(!joy||e.pointerId!==joy.id)return;const dx=e.clientX-joy.cx,dy=e.clientY-joy.cy,len=Math.hypot(dx,dy),max=42;keys.x=THREE.MathUtils.clamp(dx/max,-1,1);keys.z=THREE.MathUtils.clamp(dy/max,-1,1);const knob=$('#mg3-joystick span',root);knob.style.transform=`translate(${Math.max(-max,Math.min(max,dx))}px,${Math.max(-max,Math.min(max,dy))}px)`};
    const up=e=>{if(joy&&e.pointerId===joy.id){joy=null;keys.x=keys.z=0;$('#mg3-joystick span',root).style.transform='translate(0,0)'}};
    const keydown=e=>{if(['ArrowUp','w','W'].includes(e.key))keys.z=-1;if(['ArrowDown','s','S'].includes(e.key))keys.z=1;if(['ArrowLeft','a','A'].includes(e.key))keys.x=-1;if(['ArrowRight','d','D'].includes(e.key))keys.x=1;if(e.key==='Shift')keys.run=true;if(e.key===' '){e.preventDefault();interact()}};
    const keyup=e=>{if(['ArrowUp','w','W','ArrowDown','s','S'].includes(e.key))keys.z=0;if(['ArrowLeft','a','A','ArrowRight','d','D'].includes(e.key))keys.x=0;if(e.key==='Shift')keys.run=false};
    const click=e=>{const b=e.target.closest('[data-mg3-play]');if(b){open(b.dataset.mg3Play,root);return}if(e.target.closest('[data-mg3-back]')){showLibrary(root);return}if(e.target.closest('[data-mg3-action]')){interact();return}if(e.target.closest('[data-mg3-dialogue-close]')){$('#mg3-dialogue',root).hidden=true;return}if(e.target.closest('[data-mg3-menu]'))toast('Progresso salvo automaticamente neste aparelho.');if(e.target.closest('[data-mg3-create]')){const av={name:$('#mg3-avatar-name',root).value.trim()||'Portador',hair:$('#mg3-hair-color',root).value,clothes:$('#mg3-clothes-color',root).value};hair.color.set(av.hair);shirt.color.set(av.clothes);persist(game.id,{avatar:av,visits:(savedGame.visits||0)+1});$('#mg3-avatar-setup',root).hidden=true;toast(`Bem-vindo a Paris, ${av.name}!`)}};
    root.onclick=click;canvas.addEventListener('pointerdown',()=>{});const joyEl=$('#mg3-joystick',root);joyEl.addEventListener('pointerdown',down);window.addEventListener('pointermove',joyMove);window.addEventListener('pointerup',up);window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('resize',resize);
    cleanup.push(()=>joyEl.removeEventListener('pointerdown',down),()=>window.removeEventListener('pointermove',joyMove),()=>window.removeEventListener('pointerup',up),()=>window.removeEventListener('keydown',keydown),()=>window.removeEventListener('keyup',keyup),()=>window.removeEventListener('resize',resize),()=>renderer.dispose());
    app={renderer,scene,camera,player,game,root};resize();raf=requestAnimationFrame(loop);
    if(game.id==='paris-life')showDialogue('Alya','Oi! Você chegou a Paris. Conheça os cinco moradores para concluir sua primeira missão.');else if(game.id==='segredo-kwamis')showDialogue('Nooro','Os fragmentos foram espalhados pelo templo. Recupere os cinco para revelar o segredo.');else if(game.id==='academia')showDialogue('Professor(a)','Sua agenda tem três atividades. Procure os marcadores azuis pelo pátio.');else if(game.id==='guardioes')showDialogue('Guardião','A cidade precisa de você. Restaure os cinco selos corrompidos.');else if(game.id==='ilha')showDialogue('Explorador','Há cinco pistas escondidas nesta ilha. Examine cada marco para reconstruir a história.');else showDialogue('Mirax','Este é seu espaço mágico. Interaja com os cinco pontos de construção para decorá-lo.');
  }
  function dispose(){if(raf)cancelAnimationFrame(raf);raf=0;if(app?.root)app.root.onclick=null;cleanup.splice(0).forEach(fn=>{try{fn()}catch{}});app=null;keys={x:0,z:0};joy=null}
  window.MiraGames3D={games:GAMES,render:showLibrary,open,dispose};
})();

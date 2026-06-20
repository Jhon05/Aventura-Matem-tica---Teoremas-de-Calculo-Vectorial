/* ============================================================
 * Aventura Matemática · Platformer Vectorial Dragon Edition
 * Juego de plataforma con física: dragón, pistas y diagramas estilo Wolfram.
 * ============================================================ */
(function(){
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const TARGET_QUESTIONS = 10;
  const GRAVITY = 0.82;
  const JUMP = -17.5;
  const MOVE = 0.75;
  const MAX_SPEED = 7.2;
  const FRICTION = 0.82;
  const WORLD_W = 8200;
  const FLOOR_Y = 760;

  const WORLD_CONFIGS = [
    {
      name:'Valle Celeste de Green', short:'Mundo 1', key:'sky',
      topics:['green','conservativos'],
      myths:['griffin','manticore','cerberus','wyvern'],
      mission:'Vence 10 monstruos con respuestas correctas. Cajas ROJAS dan crecimiento, cajas AZULES dan escudo; junta ambas para modo vuelo.',
      beastLabel:'guardianes del Valle Celeste de Green'
    },
    {
      name:'Cuevas del Volcán de Stokes', short:'Mundo 2', key:'volcano',
      topics:['stokes'],
      myths:['drake','salamander','magmawyrm','wyvern'],
      mission:'Cuevas del Volcán de Stokes: vence 10 monstruos con preguntas sobre Stokes. Si aparece un volador, consigue caja ROJA + AZUL para enfrentarlo.',
      beastLabel:'guardianes de las Cuevas del Volcán de Stokes'
    },
    {
      name:'Templo de las Tormentas de Gauss', short:'Mundo 3', key:'storm',
      topics:['divergencia'],
      myths:['hydra','phoenix','serpent','cerberus'],
      mission:'Templo de las Tormentas de Gauss: vence 10 monstruos con preguntas de flujo y divergencia. El modo vuelo se activa con hongo rojo + azul.',
      beastLabel:'guardianes del Templo de las Tormentas de Gauss'
    }
  ];

  const S = {
    running:false,
    paused:true,
    modal:false,
    started:false,
    width:1280,
    height:720,
    dpr:1,
    camera:0,
    viewScale:1,
    worldOffsetY:0,
    viewWidthWorld:1280,
    keys:{},
    touchLeft:false,
    touchRight:false,
    touchJump:false,
    touchDown:false,
    timeStart:0,
    elapsed:0,
    timer:null,
    score:0,
    questionPoints:0,
    flightActivations:0,
    finalGrade:0,
    answered:0,
    worldAnswered:0,
    worldMonsterCorrect:0,
    worldIndex:0,
    correct:0,
    errors:0,
    coins:0,
    nextCoinGradeAt:50,
    coinGradeBonus:0,
    stars:0,
    bigTimer:0,
    shieldTimer:0,
    flyTimer:0,
    flyAlertShown:false,
    powerups:[],
    transitionTimer:0,
    transitionText:"",
    history:[],
    blockCount:0,
    quizZeroed:false,
    lastBlockReason:"",
    securityOpen:false,
    reportDownloaded:false,
    used:{},
    current:null,
    challenge:null,
    hintStep:0,
    gameFinished:false,
    castleOpen:false
  };

  const player = {
    x:90,y:520,w:76,h:74,vx:0,vy:0,onGround:false,dir:1,frame:0,
    inv:0,pose:"idle",name:"Draco",knockTimer:0,knockDuration:0,knockTargetX:0,knockTargetY:0,knockDir:1,knockVertical:0,knockMode:"horizontal"
  };

  const platforms = [
    {x:0,y:FLOOR_Y,w:WORLD_W,h:120,type:"ground"},
    {x:520,y:610,w:260,h:34,type:"stone"},
    {x:930,y:520,w:230,h:34,type:"stone"},
    {x:1320,y:640,w:290,h:34,type:"stone"},
    {x:1780,y:555,w:280,h:34,type:"stone"},
    {x:2200,y:470,w:230,h:34,type:"stone"},
    {x:2570,y:620,w:330,h:34,type:"stone"},
    {x:3150,y:540,w:240,h:34,type:"stone"},
    {x:3550,y:455,w:270,h:34,type:"stone"},
    {x:4010,y:615,w:340,h:34,type:"stone"},
    {x:4540,y:535,w:290,h:34,type:"stone"},
    {x:5090,y:460,w:260,h:34,type:"stone"},
    {x:5520,y:610,w:280,h:34,type:"stone"},
    {x:5980,y:520,w:260,h:34,type:"stone"},
    {x:6400,y:430,w:300,h:34,type:"stone"},
    {x:6870,y:590,w:280,h:34,type:"stone"},
    {x:7280,y:490,w:260,h:34,type:"stone"},
    {x:7560,y:395,w:240,h:34,type:"stone"}
  ];

  const BASE_ENEMY_SPECS = [
    [720, FLOOR_Y-62, "e1"], [1210, FLOOR_Y-62, "e2"], [1700, FLOOR_Y-62, "e3"], [2350, FLOOR_Y-62, "e4"],
    [3060, FLOOR_Y-62, "e5"], [3750, FLOOR_Y-62, "e6"], [4370, FLOOR_Y-62, "e7"], [4930, FLOOR_Y-62, "e8"],
    [1060, 520-62, "e9"], [3290, 540-62, "e10"], [5660, FLOOR_Y-62, "e11"], [6530, FLOOR_Y-62, "e12"],
    [7390, FLOOR_Y-62, "e13"]
  ];
  const enemies = [];
  initEnemies();

  const coins = [];
  for(let i=0;i<62;i++){
    coins.push({x:360+i*122 + (i%4)*24, y:520 - (i%6)*56, r:13, got:false, bob:Math.random()*Math.PI*2});
  }

  const blocks = [
    {x:450,y:465,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:690,y:420,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:1120,y:430,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:1450,y:500,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:1840,y:410,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:2265,y:355,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:2760,y:500,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:3180,y:415,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:3640,y:335,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:4210,y:455,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:4610,y:420,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:5170,y:360,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:5860,y:470,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:6235,y:375,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:6740,y:520,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:7140,y:445,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"},
    {x:7460,y:340,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"giant"},
    {x:7650,y:300,w:54,h:54,hit:false,asked:false,touchLatch:false,type:"shield"}
  ];

  const castle = {x:7730,y:FLOOR_Y-250,w:270,h:250};

  function currentWorld(){ return WORLD_CONFIGS[S.worldIndex] || WORLD_CONFIGS[0]; }
  function lastWorld(){ return S.worldIndex >= WORLD_CONFIGS.length-1; }
  function mythNames(){ return currentWorld().myths; }
  function enemy(x,y,id, opts={}){
    const myth = opts.myth || mythNames()[Math.floor(Math.random()*4)];
    const tier = opts.tier || 'normal';
    return {
      id,x,y,
      w: opts.w || (tier==='elite' ? 136 : 100),
      h: opts.h || (tier==='elite' ? 94 : 72),
      vx: opts.vx ?? ((tier==='elite' ? 2.25 : 1.55) * (Math.random()<.5?-1:1)),
      vy: opts.vy || 0,
      start: opts.start ?? x,
      range: opts.range ?? (tier==='elite' ? 220 : 110),
      defeated:false,
      removed:false,
      slideTimer:0,
      angry:0,
      growLevel:0,
      wrongCount:0,
      flying:false,
      wingPulse:0,
      glowTimer:0,
      phase:Math.random()*10,
      myth,
      tier,
      pursue: !!opts.pursue,
      spawnChildren: opts.spawnChildren ?? (tier==='normal'),
      speed: opts.speed || (tier==='elite' ? 3.05 : 1.75),
      spawned:false,
      difficultyBias: opts.difficultyBias || (tier==='elite' ? 'hard' : 'mid')
    };
  }

  function initEnemies(){
    enemies.length = 0;
    BASE_ENEMY_SPECS.forEach(([x,y,id])=> enemies.push(enemy(x,y,id)));
  }

  function spawnElitePair(parent){
    if(!parent || parent.spawned) return;
    parent.spawned = true;
    const y = Math.min(parent.y, FLOOR_Y-88);
    enemies.push(enemy(parent.x-155, y-6, parent.id+'a', {tier:'elite', pursue:true, myth:'griffin', start:parent.x-155, range:300, speed:3.15}));
    enemies.push(enemy(parent.x+155, y-6, parent.id+'b', {tier:'elite', pursue:true, myth:'manticore', start:parent.x+155, range:300, speed:3.05}));
    toast('¡La bestia cae, pero aparecen dos bestias mitológicas élite!');
  }

  function $(id){return document.getElementById(id);}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function rnd(a){return a[Math.floor(Math.random()*a.length)];}
  function rects(a,b){return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;}
  function bottom(o){return o.y+o.h;}

  function resize(){
    S.dpr = Math.min(window.devicePixelRatio || 1, 2);
    S.width = window.innerWidth;
    S.height = window.innerHeight;
    canvas.width = Math.floor(S.width*S.dpr);
    canvas.height = Math.floor(S.height*S.dpr);
    canvas.style.width = S.width+"px";
    canvas.style.height = S.height+"px";
    ctx.setTransform(S.dpr,0,0,S.dpr,0,0);

    const worldVisualHeight = FLOOR_Y + 120;
    const safeTop = S.width < 900 ? 122 : 112;
    const safeBottom = S.width < 900 ? 102 : 78;
    const availableH = Math.max(420, S.height - safeTop - safeBottom);
    S.viewScale = clamp(availableH / worldVisualHeight, 0.72, 1);
    S.worldOffsetY = safeTop + Math.max(0, (availableH - worldVisualHeight * S.viewScale) / 2);
    S.viewWidthWorld = S.width / S.viewScale;
  }

  function requestFullscreen(){
    const el = document.documentElement;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if(fn){
      try{
        return Promise.resolve(fn.call(el)).then(()=>{
          if(screen.orientation && screen.orientation.lock){
            try{ screen.orientation.lock("landscape").catch(()=>{}); }catch(e){}
          }
          return true;
        }).catch(()=>false);
      }catch(e){ return Promise.resolve(false); }
    }
    return Promise.resolve(false);
  }

  function typeset(nodes){
    const list = (nodes || []).filter(Boolean);
    if(window.MathJax && window.MathJax.typesetPromise){
      try{
        if(window.MathJax.typesetClear) window.MathJax.typesetClear(list);
        return window.MathJax.typesetPromise(list).catch(err=>{
          console.warn('MathJax render error', err);
          return Promise.resolve();
        });
      }catch(e){ console.warn('MathJax render exception', e); }
    }
    return Promise.resolve();
  }

  function toast(msg){
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._id);
    toast._id=setTimeout(()=>t.classList.remove("show"),2300);
  }

  function worldGradeCap(){
    // Máximo estricto por mundo actual:
    // Mundo 1: máximo 3.0, incluso si el castillo ya está abierto pero aún no ha entrado.
    // Mundo 2: máximo 4.0.
    // Mundo 3: máximo 5.0.
    if(S.worldIndex <= 0) return 3.0;
    if(S.worldIndex === 1) return 4.0;
    return 5.0;
  }

  function flightBonus(){
    return Math.min(0.5, (S.flightActivations || 0) * 0.1);
  }

  function computeFinalGrade(){
    if(S.quizZeroed) return 0;
    const cap = worldGradeCap();
    const ratio = S.answered > 0 ? (S.correct / S.answered) : 0;
    const base = cap * ratio;
    return Math.min(cap, +(base + flightBonus()).toFixed(2));
  }

  function addQuestionPoints(delta, label){
    S.questionPoints = Math.max(0, (S.questionPoints || 0) + delta);
    showPointsNotice(delta, label);
  }

  function showPointsNotice(delta, label){
    let node = document.getElementById("pointsNotice");
    if(!node){
      node = document.createElement("div");
      node.id = "pointsNotice";
      document.body.appendChild(node);
    }
    node.textContent = `${delta > 0 ? "+" : ""}${delta} puntos${label ? " · " + label : ""}`;
    node.classList.remove("show","good","bad");
    node.classList.add("show", delta >= 0 ? "good" : "bad");
    clearTimeout(showPointsNotice._t);
    showPointsNotice._t = setTimeout(()=>node.classList.remove("show"), 1600);
  }

  function updateHUD(){
    S.finalGrade = computeFinalGrade();
    $("hudGrade").textContent = S.finalGrade.toFixed(1);
    $("hudQuestions").textContent = `${Math.min(S.worldMonsterCorrect||0,TARGET_QUESTIONS)}/${TARGET_QUESTIONS}`;
    $("hudCorrect").textContent = S.correct;
    $("hudErrors").textContent = S.errors;
    if($("hudPoints")) $("hudPoints").textContent = S.questionPoints || 0;
    if($("hudCap")) $("hudCap").textContent = worldGradeCap().toFixed(1);
    $("hudCoins").textContent = S.coins;
    if($("hudPower")){
      if(S.flyTimer > 0) $("hudPower").textContent = "Vuelo " + Math.ceil(S.flyTimer/60) + "s";
      else if(S.shieldTimer > 0) $("hudPower").textContent = "Escudo " + Math.ceil(S.shieldTimer/60) + "s";
      else if(S.bigTimer > 0) $("hudPower").textContent = "Grande " + Math.ceil(S.bigTimer/60) + "s";
      else $("hudPower").textContent = "—";
    }
    if($("worldBadge")) $("worldBadge").textContent = `${currentWorld().short}`;
    if($("worldSubtitle")) $("worldSubtitle").textContent = `${currentWorld().short} · ${currentWorld().name}`;
    if($("hudBlocks")) $("hudBlocks").textContent = `${S.blockCount || 0}/5`;
    $("hudTime").textContent = fmtTime(S.elapsed);
    S.stars = Math.min(3, Math.floor(S.correct/3));
    if((S.worldMonsterCorrect||0) >= TARGET_QUESTIONS && !S.castleOpen){
      S.castleOpen = true;
      toast(lastWorld() ? "¡Castillo final desbloqueado!" : `¡Portal al siguiente mundo desbloqueado en ${currentWorld().name}!`);
      $("missionText").textContent = lastWorld() ?
        "¡Castillo final abierto! Llega a la puerta para terminar la aventura." :
        `¡Castillo abierto en ${currentWorld().name}! Entra para viajar al siguiente mundo.`;
    }
  }

  function fmtTime(sec){
    const m = Math.floor(sec/60), s = Math.floor(sec%60);
    return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
  }

  function startTimer(){
    S.timeStart = Date.now() - S.elapsed*1000;
    clearInterval(S.timer);
    S.timer = setInterval(()=>{
      if(!S.paused && S.started && !S.gameFinished){
        S.elapsed = Math.floor((Date.now()-S.timeStart)/1000);
        updateHUD();
      }
    },500);
  }

  function startGame(fullscreen){
    const run = ()=>{
      $("startOverlay").classList.remove("active");
      S.started = true;
      S.running = true;
      S.paused = false;
      S.gameFinished = false;
      startTimer();
      updateHUD();
      toast(`Comienza en ${currentWorld().name}. Golpea bestias y cajas para avanzar.`);
    setTimeout(()=>{ if(S.started && !S.gameFinished && !document.fullscreenElement) registerSecurityBlock('No se inició o no se mantuvo la pantalla completa.'); }, 900);
    };
    if(fullscreen){ requestFullscreen().then(()=>run()); }
    else run();
  }

  function restart(){
    player.x=90; player.y=520; player.vx=0; player.vy=0; player.inv=0; player.knockTimer=0; player.knockDuration=0; player.knockTargetX=90; player.knockTargetY=520; player.knockDir=1; player.knockVertical=0; player.knockMode="horizontal";
    S.camera=0; S.answered=0; S.worldAnswered=0; S.worldMonsterCorrect=0; S.worldIndex=0; S.correct=0; S.errors=0; S.coins=0; S.nextCoinGradeAt=50; S.coinGradeBonus=0; S.score=0; S.questionPoints=0; S.flightActivations=0; S.finalGrade=0; S.elapsed=0; S.bigTimer=0; S.shieldTimer=0; S.flyTimer=0; S.flyAlertShown=false; S.powerups=[]; S.history=[]; S.blockCount=0; S.quizZeroed=false; S.lastBlockReason=""; S.securityOpen=false; S.reportDownloaded=false; S.used={};
    S.current=null; S.challenge=null; S.hintStep=0; S.gameFinished=false; S.castleOpen=false; S.transitionTimer=0; S.transitionText="";
    initEnemies();
    coins.forEach(c=>c.got=false);
    blocks.forEach(b=>{b.hit=false;b.asked=false;});
    $("missionText").textContent = currentWorld().mission;
    $("resultModal").classList.add("hidden");
    $("startOverlay").classList.add("active");
    S.paused=true; S.started=false; updateHUD();
  }

  function prepareWorldTransition(){
    player.x=90; player.y=520; player.vx=0; player.vy=0; player.inv=90; player.knockTimer=0; player.knockDuration=0; player.knockTargetX=90; player.knockTargetY=520; player.knockDir=1; player.knockVertical=0; player.knockMode="horizontal";
    S.camera=0;
    S.worldAnswered=0;
    S.worldMonsterCorrect=0;
    S.castleOpen=false;
    S.bigTimer=0;
    S.shieldTimer=0;
    S.flyTimer=0;
    S.flyAlertShown=false;
    S.powerups=[];
    S.used={};
    S.current=null;
    S.challenge=null;
    S.modal=false;
    initEnemies();
    coins.forEach(c=>c.got=false);
    blocks.forEach(b=>{b.hit=false;b.asked=false;});
    $("questionModal").classList.add("hidden");
    $("resultModal").classList.add("hidden");
    $("missionText").textContent = currentWorld().mission;
    S.transitionText = `${currentWorld().short} · ${currentWorld().name}`;
    S.transitionTimer = 180;
    S.paused = false;
    S.started = true;
    updateHUD();
  }

  function advanceWorld(){
    if(lastWorld()) return finishGame(true);
    S.worldIndex++;
    prepareWorldTransition();
    toast(`Portal activado: entras a ${currentWorld().name}.`);
  }

  function pool(){
    const bank = window.QUESTION_BANK || [];
    return bank.length ? bank : fallbackQuestions();
  }


  function dynamicQuestionFor(topic){
    const rid = Math.floor(Math.random()*900000)+100000;
    const choice = Math.random();
    if(topic === "green"){
      const a = 1 + Math.floor(Math.random()*5);
      const b = a + 1 + Math.floor(Math.random()*4);
      const r = 2 + Math.floor(Math.random()*5);
      const k = (a+b)*r*r;
      return {
        id:`dyn_green_${rid}`, topic:"green", difficulty: r>=5 ? "avanzado" : "medio", type:"integer",
        title:"Green con circulación en un disco",
        statement:String.raw`Sea \(\vec F(x,y)=\langle -${a}y,${b}x\rangle\) y sea \(C:x^2+y^2=${r*r}\), orientada positivamente. Calcule \(\displaystyle\oint_C \vec F\cdot d\vec r\). Si el resultado es \(k\pi\), escriba solo el valor de \(k\).`,
        options:[], answer:0, answerValue:String(k),
        hints:[String.raw`Use Green: \(\oint_C P\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA\).`, String.raw`Aquí \(Q_x-P_y=${b}-(-${a})=${a+b}\).`, String.raw`El área del disco de radio \(${r}\) es \(${r*r}\pi\).`],
        feedbackCorrect:String.raw`Por Green, \(Q_x-P_y=${a+b}\). Como \(D\) es el disco de radio \(${r}\), \(\operatorname{Area}(D)=${r*r}\pi\). Entonces la integral vale \(${a+b}\cdot ${r*r}\pi=${k}\pi\).`,
        feedbackWrong:String.raw`La cuenta es \(Q_x-P_y=${b}-(-${a})=${a+b}\). El disco tiene área \(${r*r}\pi\). Por tanto \(\oint_C \vec F\cdot d\vec r=${k}\pi\), así que \(k=${k}\).`,
        diagram:"green"
      };
    }
    if(topic === "conservativos"){
      const A = 1 + Math.floor(Math.random()*4);
      const B = 1 + Math.floor(Math.random()*4);
      const px = 1 + Math.floor(Math.random()*4);
      const py = 1 + Math.floor(Math.random()*4);
      const value = A*px*px + B*py*py;
      return {
        id:`dyn_cons_${rid}`, topic:"conservativos", difficulty: "medio", type:"integer",
        title:"Integral de un campo conservativo",
        statement:String.raw`Sea \(\vec F(x,y)=\langle ${2*A}x,${2*B}y\rangle\). Calcule \(\displaystyle\int_C \vec F\cdot d\vec r\) desde \((0,0)\) hasta \(( ${px}, ${py} )\), sobre cualquier curva suave \(C\). Escriba el número entero resultante.`,
        options:[], answer:0, answerValue:String(value),
        hints:[String.raw`Busque un potencial \(f\) tal que \(\nabla f=\vec F\).`, String.raw`Un potencial es \(f(x,y)=${A}x^2+${B}y^2\).`, String.raw`Evalúe \(f(${px},${py})-f(0,0)\).`],
        feedbackCorrect:String.raw`El campo es conservativo con potencial \(f(x,y)=${A}x^2+${B}y^2\). Entonces la integral es \(f(${px},${py})-f(0,0)=${value}\).`,
        feedbackWrong:String.raw`Como \(\vec F=\nabla f\), con \(f(x,y)=${A}x^2+${B}y^2\), la integral no depende de la curva. Se obtiene \(f(${px},${py})=${A}(${px})^2+${B}(${py})^2=${value}\).`,
        diagram:"field2d"
      };
    }
    if(topic === "stokes"){
      const a = 1 + Math.floor(Math.random()*4);
      const b = a + 1 + Math.floor(Math.random()*4);
      const r = 1 + Math.floor(Math.random()*4);
      const k = (a+b)*r*r;
      return {
        id:`dyn_stokes_${rid}`, topic:"stokes", difficulty: r>=3 ? "avanzado" : "medio", type:"integer",
        title:"Stokes en un disco horizontal",
        statement:String.raw`Sea \(\vec F(x,y,z)=\langle -${a}y,${b}x,z\rangle\). Sea \(C\) la circunferencia \(x^2+y^2=${r*r}\), \(z=0\), orientada antihorariamente vista desde arriba. Calcule \(\displaystyle\oint_C\vec F\cdot d\vec r\). Si el resultado es \(k\pi\), escriba \(k\).`,
        options:[], answer:0, answerValue:String(k),
        hints:[String.raw`Use Stokes: \(\oint_C\vec F\cdot d\vec r=\iint_S(\nabla\times\vec F)\cdot\hat n\,dS\).`, String.raw`El componente \(k\) del rotacional es \(Q_x-P_y=${b}-(-${a})=${a+b}\).`, String.raw`El disco tiene área \(${r*r}\pi\).`],
        feedbackCorrect:String.raw`Por Stokes, sobre el disco horizontal importa el componente \(k\) del rotacional. Este vale \(${a+b}\). El área es \(${r*r}\pi\), así que la circulación es \(${k}\pi\).`,
        feedbackWrong:String.raw`Calcule \((\nabla\times\vec F)\cdot \hat k=Q_x-P_y=${b}-(-${a})=${a+b}\). Luego multiplique por el área \(${r*r}\pi\). El resultado es \(${k}\pi\).`,
        diagram:"stokesDisk3d"
      };
    }
    if(topic === "divergencia"){
      const a = 1 + Math.floor(Math.random()*3);
      const b = 1 + Math.floor(Math.random()*3);
      const c = 1 + Math.floor(Math.random()*3);
      const r = 1 + Math.floor(Math.random()*3);
      const h = 2 + Math.floor(Math.random()*4);
      const d = a+b+c;
      const k = d*r*r*h;
      return {
        id:`dyn_gauss_${rid}`, topic:"divergencia", difficulty: h>=4 ? "avanzado" : "medio", type:"integer",
        title:"Flujo por Gauss en un cilindro cerrado",
        statement:String.raw`Sea \(\vec F(x,y,z)=\langle ${a}x,${b}y,${c}z\rangle\). Sea \(S\) la superficie cerrada del cilindro \(x^2+y^2\le ${r*r}\), \(0\le z\le ${h}\), orientada hacia afuera. Calcule \(\displaystyle\iint_S\vec F\cdot\hat n\,dS\). Si el flujo es \(k\pi\), escriba \(k\).`,
        options:[], answer:0, answerValue:String(k),
        hints:[String.raw`Use Gauss: \(\iint_S\vec F\cdot\hat n\,dS=\iiint_E\nabla\cdot\vec F\,dV\).`, String.raw`La divergencia es \(${a}+${b}+${c}=${d}\).`, String.raw`El volumen del cilindro es \(\pi(${r})^2(${h})=${r*r*h}\pi\).`],
        feedbackCorrect:String.raw`Por Gauss, el flujo es \(\iiint_E ${d}\,dV\). El cilindro tiene volumen \(${r*r*h}\pi\). Entonces el flujo es \(${d}\cdot ${r*r*h}\pi=${k}\pi\).`,
        feedbackWrong:String.raw`La divergencia es \(\nabla\cdot\vec F=${d}\). El volumen del cilindro es \(${r*r*h}\pi\). Por tanto el flujo total es \(${k}\pi\), y \(k=${k}\).`,
        diagram:"cylinder3d"
      };
    }
    return null;
  }

  function maybeDynamicQuestion(q, source){
    const topic = q && q.topic;
    const dyn = dynamicQuestionFor(topic);
    // Genera variación numérica muy frecuentemente para evitar aprendizaje mecánico.
    if(dyn && Math.random() < 0.72) return dyn;
    return JSON.parse(JSON.stringify(q));
  }

  function nextQuestion(source){
    const bank = pool();
    let target = 'mid';
    if(source?.kind === 'enemy' && source.enemy?.difficultyBias) target = source.enemy.difficultyBias;
    else if(source?.kind === 'block') target = 'mid';

    const worldTopics = currentWorld().topics || [];
    let filtered = bank.filter(q => worldTopics.includes(q.topic));
    if(!filtered.length) filtered = bank;
    filtered = filtered.filter(q => {
      const d = String(q.difficulty || 'medio');
      if(target === 'hard') return d === 'avanzado' || String(q.topic||'') === 'final';
      if(target === 'mid') return d === 'medio' || d === 'avanzado';
      return true;
    });
    if(!filtered.length) filtered = bank;

    let available = filtered.filter(q=>!S.used[q.id || q.title]);
    if(!available.length){ S.used={}; available=filtered; }
    const q = rnd(available);
    S.used[q.id || q.title] = true;
    return maybeDynamicQuestion(q, source);
  }

  function normalizePrompt(q){
    if(!q || !q.statement) return;
    if(q.topic === 'green' && q.type === 'integer' && q.statement.includes('ejercicio con')){
      q.statement += ' <br><b>Instrucción:</b> calcule la integral de línea \(\displaystyle\oint_C\vec F\cdot d\vec r\) mediante Green y escriba solo el coeficiente \(k\) cuando el resultado sea \(k\pi\).';
    }
    if(q.topic === 'divergencia' && q.type === 'integer' && q.statement.includes('k\\pi')){
      q.statement += ' <br><b>Instrucción:</b> calcule el flujo total \(\displaystyle\iint_S\vec F\cdot\hat n\,dS\) y escriba solo \(k\).';
    }
  }

  function openChallenge(source){
    if(S.modal || S.gameFinished) return;
    S.paused = true;
    S.modal = true;
    S.challenge = source;
    S.current = nextQuestion(source);
    S.hintStep = 0;

    const q = S.current;
    normalizePrompt(q);
    $("questionModal").classList.remove("hidden");
    $("feedbackPanel").classList.add("hidden");
    $("feedbackPanel").classList.remove("ok","bad");
    $("hintPanel").classList.remove("hidden");
    $("hintText").innerHTML = "Presiona “Mostrar pista” para recibir ayuda paso a paso." + hintCounterText();
    $("hintBtn").textContent = q.hints && q.hints.length ? `Mostrar pista 1/${q.hints.length}` : "Sin pistas";
    $("hintBtn").disabled = !(q.hints && q.hints.length);
    const extraTag = source?.enemy?.tier === "elite" ? " · bestia élite" : "";
    $("qTopic").textContent = topicLabel(q.topic) + " · " + (q.difficulty || "medio") + extraTag;
    $("qTitle").innerHTML = q.title || "Desafío matemático";
    $("qStatement").innerHTML = q.statement || "";
    $("diagramPane").innerHTML = renderDiagram(q.diagram || q.topic, q);

    const options = $("qOptions");
    options.innerHTML = "";
    $("integerBox").classList.add("hidden");

    if(q.type === "statementsVF"){
      renderStatementVFQuestion(q, options);
    }else if(q.type === "integer"){
      $("integerBox").classList.remove("hidden");
      $("integerInput").value = "";
      q._correctDisplay = q.answerValue;
      $("integerCheck").onclick = ()=>checkIntegerAnswer();
    }else{
      const letters = "ABCDEF";
      const opts = q.options || [];
      const correctIndex = q.answer;
      const incorrect = opts.map((_,i)=>i).filter(i=>i!==correctIndex);
      shuffleInPlace(incorrect);

      const maxPos = Math.min(opts.length, letters.length);
      const correctPos = Math.floor(Math.random() * maxPos);
      const order = [];
      for(let pos=0; pos<maxPos; pos++){
        if(pos === correctPos) order.push(correctIndex);
        else order.push(incorrect.shift());
      }

      q._correctDisplay = "";
      order.forEach((oi,pos)=>{
        const btn = document.createElement("button");
        btn.className = "optionBtn";
        btn.dataset.originalIndex = String(oi);
        btn.innerHTML = `<span class="letter">${letters[pos]}</span><span class="optText">${q.options[oi]}</span>`;
        if(oi === correctIndex) q._correctDisplay = `${letters[pos]}. ${q.options[oi]}`;
        btn.onclick = ()=>checkChoiceAnswer(oi, btn, options);
        options.appendChild(btn);
      });
    }

    typeset([$("qTitle"), $("qStatement"), $("qOptions"), $("diagramPane"), $("hintText")]);
    setTimeout(initDiagramWidgets, 50);
  }

  function hintCounterText(){
    const q=S.current; const total=(q&&q.hints&&q.hints.length)||0;
    if(!total) return "";
    return `<div class="hintCounter">Pistas disponibles: ${Math.max(0,total-S.hintStep)} de ${total}</div>`;
  }

  function renderStatementVFQuestion(q, wrap){
    const labels = ['I','II','III','IV'];
    const rows = (q.statements || []).slice(0,4);
    q._correctDisplay = rows.map((s,i)=>`${labels[i]}: ${s.correct ? 'Verdadero' : 'Falso'}`).join(' · ');
    wrap.innerHTML = `<div class="statementVFBox">
      <p class="statementVFHelp">Clasifica cada afirmación con su propia lista desplegable. Cada fila se califica por separado; no hay una secuencia fija para marcar.</p>
      ${rows.map((s,i)=>`<div class="statementVFRow" data-idx="${i}">
        <div class="statementVFText"><b>${labels[i]}.</b> ${s.text}</div>
        <select class="statementVFSelect" data-idx="${i}">
          <option value="">Selecciona...</option>
          <option value="true">Verdadero</option>
          <option value="false">Falso</option>
        </select>
      </div>`).join('')}
      <button id="statementVFCheck" class="hintBtn statementVFCheck" type="button">Comprobar afirmaciones</button>
    </div>`;
    const check = $("statementVFCheck");
    if(check) check.onclick = () => checkStatementVFAnswer(q, wrap);
  }

  function checkStatementVFAnswer(q, wrap){
    const selects = [...wrap.querySelectorAll('.statementVFSelect')];
    if(!selects.length) return;
    if(selects.some(s=>s.value === '')){ toast('Selecciona Verdadero o Falso en todas las afirmaciones.'); return; }
    let correctCount = 0;
    const labels = ['I','II','III','IV'];
    const rows = q.statements || [];
    selects.forEach((sel,i)=>{
      const expected = !!rows[i]?.correct;
      const got = sel.value === 'true';
      const row = wrap.querySelector(`.statementVFRow[data-idx="${i}"]`);
      sel.disabled = true;
      if(got === expected){ correctCount++; row?.classList.add('tfCorrect'); }
      else row?.classList.add('tfWrong');
      const badge = document.createElement('span');
      badge.className = got === expected ? 'tfBadge ok' : 'tfBadge bad';
      badge.textContent = `${labels[i]}: ${expected ? 'V' : 'F'}`;
      row?.appendChild(badge);
    });
    const button = $("statementVFCheck");
    if(button) button.disabled = true;
    q._tfCorrectCount = correctCount;
    q._tfTotal = Math.max(1, rows.length);
    q._tfUserDisplay = selects.map((s,i)=>`${labels[i]}: ${s.value==='true'?'Verdadero':'Falso'}`).join('; ');
    applyStatementVFAnswer(q);
  }

  function shuffleInPlace(a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
  }

  function topicLabel(id){
    const t = (window.TOPICS || []).find(x=>x.id===id);
    return t ? t.label : (id || "Matemáticas");
  }


  function stripForReport(html){
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi,'')
      .replace(/\s+on\w+="[^"]*"/gi,'')
      .replace(/\s+on\w+='[^']*'/gi,'');
  }

  function answerExpected(q){
    if(!q) return '';
    if(q.type === 'integer') return q.answerValue || '';
    if(q.type === 'statementsVF') return q._correctDisplay || '';
    return q._correctDisplay || (q.options ? q.options[q.answer] : '');
  }

  function sourceLabel(){
    if(!S.challenge) return 'Desafío';
    if(S.challenge.kind === 'block') return 'Caja de poder';
    if(S.challenge.kind === 'enemy'){
      const e = S.challenge.enemy || {};
      const myth = e.myth ? e.myth.charAt(0).toUpperCase()+e.myth.slice(1) : 'Bestia';
      return `${myth}${e.tier==='elite' ? ' élite' : ''}`;
    }
    return 'Desafío';
  }

  function recordQuestionResult(q, ok, extra={}){
    if(!q) return;
    S.history.push({
      n:S.history.length+1,
      world:currentWorld().name,
      source:sourceLabel(),
      topic:topicLabel(q.topic),
      topicId:q.topic || '',
      title:q.title || 'Pregunta',
      difficulty:q.difficulty || 'medio',
      type:q.type || 'choice',
      statement:stripForReport(q.statement || ''),
      userAnswer:stripForReport(extra.userAnswer || q._userDisplay || ''),
      expected:stripForReport(extra.expected || answerExpected(q)),
      ok:!!ok,
      partial:extra.partial || '',
      feedback:stripForReport(ok ? (q.feedbackCorrect || 'Respuesta correcta.') : (q.feedbackWrong || 'Revisa el procedimiento.'))
    });
  }

  function checkChoiceAnswer(originalIndex, clicked, wrap){
    const q = S.current;
    q._userDisplay = q.options ? q.options[originalIndex] : '';
    const ok = originalIndex === q.answer;
    [...wrap.children].forEach(b=>b.disabled=true);
    [...wrap.children].forEach((b)=>{
      if(Number(b.dataset.originalIndex) === q.answer) b.classList.add("correct");
    });
    if(!ok) clicked.classList.add("wrong");
    applyAnswer(ok);
  }

  function checkIntegerAnswer(){
    const q = S.current;
    if(!q || q.type !== "integer" || !S.modal){ toast("No hay una pregunta numérica activa."); return; }
    const raw = ($("integerInput").value || "").replace(",",".").trim();
    const got = Number(raw);
    const want = Number(q.answerValue);
    if(raw === "" || Number.isNaN(got)){ toast("Escribe un número válido antes de comprobar."); return; }
    q._userDisplay = String(got);
    q._correctDisplay = q.answerValue;
    applyAnswer(Math.abs(got-want) < 1e-9);
  }

  function applyStatementVFAnswer(q){
    const total = q._tfTotal || 4;
    const correctCount = q._tfCorrectCount || 0;
    const wrongCount = Math.max(0, total - correctCount);
    const perfect = correctCount === total;
    const delta = +(0.2*(correctCount/total) - 0.1*(wrongCount/total)).toFixed(2);

    S.answered++;
    S.worldAnswered++;
    recordQuestionResult(q, perfect, {userAnswer:q._tfUserDisplay, expected:q._correctDisplay, partial:`${correctCount}/${total}`});
    if(perfect){
      S.correct++;
      countMonsterVictory();
      addQuestionPoints(5, "respuesta correcta");
      addCoins(50, "respuesta");
      defeatChallengeTarget();
    }else{
      S.errors++;
      addQuestionPoints(-3, "respuesta parcial/incorrecta");
      if(S.challenge && S.challenge.kind === 'enemy' && S.challenge.enemy){
        // Solo se enfurece el monstruo específico de esta pregunta parcial.
        enrageBeast(S.challenge.enemy, 'Respuesta parcial: este monstruo específico crece, brilla y se vuelve más rápido.');
      }
      hurtPlayer();
    }
    updateHUD();
    $("hintPanel").classList.add("hidden");
    const panel = $("feedbackPanel");
    panel.classList.remove("hidden");
    panel.classList.add(perfect ? "ok" : "bad");
    $("feedbackTitle").textContent = perfect ? "¡Correcto! Clasificaste todas las afirmaciones." : `Resultado parcial: ${correctCount}/${total} afirmaciones correctas.`;
    $("feedbackText").innerHTML = buildDetailedFeedback(q, perfect);
    typeset([$("feedbackText")]); setTimeout(()=>typeset([$("feedbackText")]), 80);
    setTimeout(()=>{ try{ panel.scrollIntoView({behavior:"smooth", block:"nearest"}); }catch(e){} }, 30);
    try{ if(window.SCORM && window.SCORM.setScore){ window.SCORM.setScore(Math.round(100 * (computeFinalGrade() / 5))); } }catch(e){}
  }


  function showFlyingModeAlert(message){
    let node = document.getElementById("flightModeAlert");
    if(!node){
      node = document.createElement("div");
      node.id = "flightModeAlert";
      document.body.appendChild(node);
    }
    node.innerHTML = message;
    node.classList.add("show");
    clearTimeout(showFlyingModeAlert._t);
    showFlyingModeAlert._t = setTimeout(()=>node.classList.remove("show"), 6500);
  }

  function activateFlightMode(){
    const wasInactive = !(S.flyTimer > 0);
    S.flyTimer = Math.max(S.flyTimer || 0, 60*30);
    if(wasInactive) S.flightActivations = (S.flightActivations || 0) + 1;
    S.flyAlertShown = true;
    player.inv = Math.max(player.inv || 0, 70);
    showFlyingModeAlert("🐉 <b>Modo vuelo activado:</b> hongo rojo + hongo azul. Ahora puedes enfrentar monstruos voladores y abrir sus preguntas.");
    toast("¡Combinación completa! El dragón crece, obtiene escudo y puede volar unos 60 pasos.");
  }

  function explainFlyingRequirement(){
    showFlyingModeAlert("⚠️ <b>Monstruo volador:</b> para vencerlo debes conseguir <b>hongo rojo</b> + <b>hongo azul</b>. Solo en <b>modo vuelo</b> puedes enfrentarlo y abrir su pregunta.");
  }

  function activateFlyingFury(beast){
    if(!beast) return;
    beast.flying = true;
    beast.pursue = true;
    beast.wingPulse = 1;
    beast.angry = Math.max(beast.angry || 0, 360);
    beast.glowTimer = 60 * 12;
    beast.vy = -2.6;
    beast.speed = Math.max(beast.speed || 2, beast.tier === 'elite' ? 4.45 : 3.55);
    beast.y = clamp(beast.y - 80, 150, FLOOR_Y - beast.h - 30);
    toast('¡Doble fallo! La criatura se transforma en monstruo volador furioso.');
    explainFlyingRequirement();
  }

  function enrageBeast(beast, reason){
    if(!beast) return;
    const oldBottom = beast.y + beast.h;
    beast.wrongCount = (beast.wrongCount || 0) + 1;
    beast.growLevel = Math.min(8, (beast.growLevel || 0) + 1);
    beast.glowTimer = 60 * (beast.wrongCount >= 2 ? 12 : 7);
    beast.angry = Math.max(beast.angry || 0, beast.wrongCount >= 2 ? 360 : 180);

    if(beast.wrongCount >= 2 && !beast.flying) activateFlyingFury(beast);

    const baseW = beast.tier === 'elite' ? 136 : 100;
    const baseH = beast.tier === 'elite' ? 94 : 72;
    const factor = beast.wrongCount >= 2
      ? Math.min(2.45, 2.0 + 0.10 * (beast.growLevel || 0))
      : 1 + 0.12 * (beast.growLevel || 0);

    beast.w = Math.round(baseW * factor);
    beast.h = Math.round(baseH * factor);
    beast.y = beast.flying ? clamp(beast.y, 140, FLOOR_Y - beast.h - 40) : oldBottom - beast.h;
    beast.speed = Math.min((beast.speed || 1.75) + (beast.flying ? 0.42 : 0.18), beast.tier === 'elite' ? 5.0 : 4.2);

    toast(reason || (beast.flying
      ? 'La criatura voladora se vuelve enorme y furiosa.'
      : 'La criatura se enfurece: crece y se vuelve más peligrosa.'));
  }

  function enrageWorldBeasts(exceptBeast){
    const candidates = enemies.filter(e => !e.defeated && e !== exceptBeast);
    shuffleInPlace(candidates);
    candidates.slice(0, Math.min(2, candidates.length)).forEach(e => {
      e.growLevel = Math.min(3, (e.growLevel || 0) + 1);
      e.glowTimer = 60 * 5;
      e.angry = Math.max(e.angry || 0, 120);
    });
  }

  function countMonsterVictory(){
    if(S.challenge && S.challenge.kind === "enemy"){
      S.worldMonsterCorrect = Math.min(TARGET_QUESTIONS, (S.worldMonsterCorrect || 0) + 1);
    }
  }

  function applyAnswer(ok){
    const q = S.current;
    recordQuestionResult(q, ok);
    S.answered++;
    S.worldAnswered++;
    if(ok){
      S.correct++;
      countMonsterVictory();
      addQuestionPoints(5, "respuesta correcta");
      addCoins(50, "respuesta");
      defeatChallengeTarget();
    }else{
      S.errors++;
      addQuestionPoints(-3, "respuesta incorrecta");
      if(S.challenge && S.challenge.kind === 'enemy' && S.challenge.enemy){
        // Solo se enfurece el monstruo específico que generó la pregunta.
        enrageBeast(S.challenge.enemy, 'Fallaste: este monstruo específico crece, brilla y se vuelve más rápido.');
      }
      hurtPlayer();
    }
    updateHUD();

    $("hintPanel").classList.add("hidden");
    const panel = $("feedbackPanel");
    panel.classList.remove("hidden");
    panel.classList.add(ok ? "ok" : "bad");
    $("feedbackTitle").textContent = ok ? "¡Correcto! La criatura retrocede." : "Incorrecto. La criatura sigue acechando.";
    $("feedbackText").innerHTML = buildDetailedFeedback(q, ok);
    typeset([$("feedbackText")]); setTimeout(()=>typeset([$("feedbackText")]), 80);
    setTimeout(()=>{ try{ panel.scrollIntoView({behavior:"smooth", block:"nearest"}); }catch(e){} }, 30);

    try{
      if(window.SCORM && window.SCORM.setScore){
        window.SCORM.setScore(Math.round(100 * (computeFinalGrade() / 5)));
      }
    }catch(e){}
  }

  function methodOutline(topic){
    const map = {
      conservativos:[
        String.raw`Verifique si \(P_y=Q_x\) y revise si el dominio permite concluir conservatividad global.`,
        String.raw`Si el campo es conservativo, busque \(f\) tal que \(\nabla f=\vec F\).`,
        String.raw`Para integrales entre dos puntos, use \(\int_C\vec F\cdot d\vec r=f(B)-f(A)\).`
      ],
      green:[
        String.raw`Escriba \(\vec F=\langle P,Q\rangle\) y calcule \(Q_x-P_y\).`,
        String.raw`Describa con claridad la región \(D\) encerrada por \(C\).`,
        String.raw`Aplique \(\displaystyle \oint_C P\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA\).`
      ],
      stokes:[
        String.raw`Calcule \(\nabla\times\vec F\).`,
        String.raw`Elija una superficie \(S\) con borde \(\partial S=C\) y orientación compatible.`,
        String.raw`Use \(\displaystyle \oint_C\vec F\cdot d\vec r=\iint_S(\nabla\times\vec F)\cdot\hat n\,dS\).`
      ],
      divergencia:[
        String.raw`Calcule \(\nabla\cdot\vec F\).`,
        String.raw`Describa el sólido \(E\) encerrado por la superficie cerrada \(S=\partial E\).`,
        String.raw`Aplique \(\displaystyle \iint_S\vec F\cdot\hat n\,dS=\iiint_E\nabla\cdot\vec F\,dV\).`
      ],
      final:[
        `Identifique el teorema adecuado: Green, Stokes o Gauss.`,
        `Justifique la orientación y la región o superficie elegida.`,
        `Desarrolle la cuenta paso a paso y verifique signos, límites y unidades.`
      ]
    };
    return map[topic] || [
      `Identifique el objeto geométrico principal.`,
      `Escriba el planteamiento correcto con orientación y límites.`,
      `Desarrolle la cuenta cuidando signos y unidades.`
    ];
  }

  function latexClean(s){
    return String(s || '')
      .replace(//g, '\\v')
      .replace(//g, '\\a')
      .replace(//g, '\\b')
      .replace(//g, '\\f');
  }

  function safish(s){ return s; }

  function buildDetailedFeedback(q, ok){
    const base = latexClean(ok ? (q.feedbackCorrect || 'Respuesta correcta.') : (q.feedbackWrong || 'Revisa el procedimiento.'));
    const steps = methodOutline(q.topic || '').map(latexClean);
    const hints = (q.hints || []).slice(0,3).map(latexClean);
    const correct = latexClean(q._correctDisplay || (q.type === "integer" ? q.answerValue : (q.options ? q.options[q.answer] : "")));
    const correctBlock = correct
      ? `<div class="correctAnswerBox"><b>Respuesta correcta:</b> ${correct}</div>`
      : "";
    const proportional = q.type === 'statementsVF'
      ? `<p><b>Calificación proporcional:</b> ${q._tfCorrectCount || 0}/${q._tfTotal || 4} afirmaciones correctas. Cada fila cuenta por separado.</p>`
      : "";
    return `<div class="feedbackBlock">
      ${correctBlock}
      ${proportional}
      <p>${base}</p>
      <p><b>Ruta de trabajo:</b></p>
      <ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>
      ${hints.length ? `<p><b>Claves para recordar:</b></p><ul>${hints.map(h=>`<li>${safish(h)}</li>`).join('')}</ul>` : ''}
    </div>`;
  }

  function revealHint(){
    const q = S.current;
    const hints = q && q.hints ? q.hints : [];
    if(!hints.length){ $("hintText").innerHTML = "No hay pistas disponibles para esta pregunta."; return; }
    const idx = Math.min(S.hintStep, hints.length-1);
    $("hintText").innerHTML = `<div><b>Pista ${idx+1}:</b> ${hints[idx]}</div>` + hintCounterText().replace(`${hints.length-idx}`, `${Math.max(0,hints.length-(idx+1))}`);
    S.hintStep++;
    $("hintBtn").textContent = S.hintStep < hints.length ? `Mostrar pista ${S.hintStep+1}/${hints.length}` : "Todas las pistas mostradas";
    if(S.hintStep >= hints.length) $("hintBtn").disabled = true;
    typeset([$("hintText")]);
  }

  function closeChallenge(){
    $("questionModal").classList.add("hidden");
    S.modal = false; S.paused = false; S.challenge = null; S.current = null;
  }



  function randomBeastX(beast){
    const margin = 420;
    let x = margin + Math.random() * Math.max(1, WORLD_W - margin*2);
    // Evita reaparecer encima del avatar.
    for(let i=0; i<8 && Math.abs(x - player.x) < 520; i++){
      x = margin + Math.random() * Math.max(1, WORLD_W - margin*2);
    }
    return clamp(x, 180, WORLD_W - (beast?.w || 100) - 180);
  }

  function placeBeastAtRandom(beast){
    if(!beast) return;
    const x = randomBeastX(beast);
    // 70% al piso, 30% sobre una plataforma amplia para que siga siendo jugable.
    const viable = platforms.filter(p => p.type !== "ground" && p.w > 220 && p.y < FLOOR_Y-80);
    const usePlatform = viable.length && Math.random() < 0.30;
    const pl = usePlatform ? rnd(viable) : null;
    beast.x = pl ? clamp(pl.x + 25 + Math.random()*(pl.w - beast.w - 50), pl.x+10, pl.x+pl.w-beast.w-10) : x;
    beast.y = pl ? pl.y - beast.h : FLOOR_Y - beast.h;
    beast.start = beast.x;
    beast.range = beast.tier === "elite" ? 260 : 140;
    beast.vx = (beast.speed || 1.8) * (Math.random()<.5 ? -1 : 1);
    beast.vy = 0;
    beast.defeated = false;
    beast.removed = false;
    beast.vanishOnDefeat = false;
    beast.defeatStyle = "";
    beast.slideTimer = 0;
    beast.angry = 0;
    beast.flying = false;
    beast.wingPulse = 0;
    beast.growLevel = 0;
    beast.wrongCount = 0;
    beast.glowTimer = 0;
    beast.w = beast.tier === "elite" ? 136 : 100;
    beast.h = beast.tier === "elite" ? 94 : 72;
  }

  function launchBeastToRandom(beast, force){
    if(!beast) return;
    beast.defeated = true;
    beast.slideTimer = 50 + Math.floor(Math.random()*25);
    beast.vx = (force || 9) * (player.dir || 1);
    beast.vy = -2.2;
    beast.angry = 0;
  }

  function pacifyAndSlowLaunchBeast(beast){
    if(!beast) return;
    const baseW = beast.tier === 'elite' ? 136 : 100;
    const baseH = beast.tier === 'elite' ? 94 : 72;
    const oldBottom = beast.y + beast.h;

    beast.flying = false;
    beast.wingPulse = 0;
    beast.growLevel = 0;
    beast.wrongCount = 0;
    beast.glowTimer = 0;
    beast.angry = 0;
    beast.w = baseW;
    beast.h = baseH;
    beast.y = Math.min(oldBottom - beast.h, FLOOR_Y - beast.h);
    beast.speed = beast.tier === 'elite' ? 3.05 : 1.75;

    beast.defeated = true;
    beast.slideTimer = 105 + Math.floor(Math.random()*35);
    beast.vx = 4.2 * (player.dir || 1);
    beast.vy = -1.4;
  }



  function addCoins(amount, source="moneda"){
    amount = Number(amount) || 0;
    if(amount <= 0) return;

    S.coins = Math.max(0, (S.coins || 0) + amount);

    if(typeof S.nextCoinGradeAt !== "number" || S.nextCoinGradeAt <= 0){
      S.nextCoinGradeAt = 50;
    }
    if(typeof S.coinGradeBonus !== "number"){
      S.coinGradeBonus = 0;
    }

    let gainedTenths = 0;
    while(S.coins >= S.nextCoinGradeAt){
      S.nextCoinGradeAt += 50;
      gainedTenths += 1;
    }

    if(gainedTenths > 0 && !S.quizZeroed){
      const bonus = +(gainedTenths * 0.1).toFixed(1);
      S.coinGradeBonus = +((S.coinGradeBonus || 0) + bonus).toFixed(1);
      toast(`Bonificación por monedas registrada: +${bonus.toFixed(1)} simbólico.`);
      showCoinGradeNotice(bonus);
    }

    updateHUD();
  }

  function showCoinGradeNotice(bonus){
    let node = document.getElementById("coinGradeNotice");
    if(!node){
      node = document.createElement("div");
      node.id = "coinGradeNotice";
      document.body.appendChild(node);
    }
    node.textContent = `+${bonus.toFixed(1)} por monedas`;
    node.classList.remove("show");
    void node.offsetWidth;
    node.classList.add("show");
    clearTimeout(showCoinGradeNotice._t);
    showCoinGradeNotice._t = setTimeout(()=>node.classList.remove("show"), 1800);
  }


  function spawnPowerupFromBlock(block){
    if(!block) return;
    const type = block.type || (Math.random() < 0.5 ? "giant" : "shield");
    S.powerups.push({
      x:block.x + 8,
      y:block.y - 44,
      w:46,
      h:42,
      vx: type === "giant" ? 1.15 : 1.35,
      vy:-4.5,
      type,
      life:60*28,
      bob:Math.random()*Math.PI*2
    });
    toast(type === "giant" ? "¡Seta roja de crecimiento liberada!" : "¡Seta azul de escudo liberada!");
  }

  function applyPowerup(p){
    if(!p) return;
    if(p.type === "giant"){
      S.bigTimer = Math.max(S.bigTimer || 0, 60*24);
      addCoins(25, "poder");
      toast("¡Seta roja! El dragón aumenta tamaño y fuerza.");
    }else{
      S.shieldTimer = Math.max(S.shieldTimer || 0, 60*18);
      addCoins(25, "poder");
      toast("¡Seta azul! Escudo arcano activo.");
    }

    if(S.bigTimer > 0 && S.shieldTimer > 0){
      activateFlightMode();
    }else if(!S.flyAlertShown){
      showFlyingModeAlert("Consejo: combina <b>seta roja</b> + <b>seta azul</b> para activar el <b>modo vuelo</b>. Es la única forma de vencer monstruos voladores.");
    }

    updateHUD();
  }

  function slideBeast(beast, force){
    launchBeastToRandom(beast, force || 9);
  }


  function defeatChallengeTarget(){
    if(S.challenge && S.challenge.kind === "enemy" && S.challenge.enemy){
      const beast = S.challenge.enemy;
      const wasFlying = !!beast.flying;

      beast.growLevel = 0;
      beast.wrongCount = 0;
      beast.glowTimer = 0;
      beast.angry = 0;
      beast.defeated = true;
      beast.removed = false;
      beast.vanishOnDefeat = true;
      beast.defeatStyle = wasFlying ? "flyingFall" : "groundSlide";

      if(wasFlying){
        // Se ve cómo pierde la furia, cae, se desliza y desaparece lentamente.
        beast.flying = false;
        beast.wingPulse = 0;
        beast.slideTimer = 130 + Math.floor(Math.random()*25);
        beast.vx = 2.4 * (player.dir || 1);
        beast.vy = -0.6;
        toast("¡Correcto! El monstruo volador pierde la furia, cae lentamente y desaparece.");
      }else{
        beast.slideTimer = 80 + Math.floor(Math.random()*20);
        beast.vx = 3.6 * (player.dir || 1);
        beast.vy = -1.2;
        toast("¡Correcto! Monstruo vencido: se desliza y desaparece del juego.");
      }

      player.vy = -13;
      if(beast.spawnChildren) spawnElitePair(beast);
    }
    if(S.challenge && S.challenge.kind === "block" && S.challenge.block){
      // Si responde bien, la caja libera poder, pero NO queda desactivada.
      S.challenge.block.hit = false;
      S.challenge.block.asked = false;
      spawnPowerupFromBlock(S.challenge.block);
      player.vy = -10;
    }
  }

  function hurtPlayer(){
    player.inv = 80;
    player.vx = -9 * player.dir;
    player.vy = -11;
    if(S.challenge && S.challenge.enemy) S.challenge.enemy.angry = 80;
  }

  function tick(){ requestAnimationFrame(tick); if(!S.paused && S.started && !S.gameFinished) update(); draw(); }

  function update(){
    const left = S.keys["ArrowLeft"] || S.keys["a"] || S.keys["A"] || S.touchLeft;
    const right = S.keys["ArrowRight"] || S.keys["d"] || S.keys["D"] || S.touchRight;
    const jump = S.keys[" "] || S.keys["ArrowUp"] || S.keys["w"] || S.keys["W"] || S.touchJump;
    const down = S.keys["ArrowDown"] || S.keys["s"] || S.keys["S"] || S.touchDown;

    if(S.bigTimer > 0) S.bigTimer--;
    if(S.shieldTimer > 0) S.shieldTimer--;
    if(S.flyTimer > 0) S.flyTimer--;

    const flyingMode = S.flyTimer > 0;
    const movePower = flyingMode ? MOVE*1.38 : (S.bigTimer > 0 ? MOVE*1.08 : MOVE);
    const maxPower = flyingMode ? MAX_SPEED*1.55 : (S.bigTimer > 0 ? MAX_SPEED*1.12 : MAX_SPEED);
    const jumpPower = flyingMode ? JUMP*0.72 : (S.bigTimer > 0 ? JUMP*1.08 : JUMP);

    const slidingByBeast = updateDragonKnockback();

    if(!slidingByBeast){
      if(left){ player.vx -= movePower; player.dir=-1; }
      if(right){ player.vx += movePower; player.dir=1; }
      if(!left && !right) player.vx *= FRICTION;
      player.vx = clamp(player.vx, -maxPower, maxPower);

      if(flyingMode){
        if(jump) player.vy -= 0.72;
        if(down) player.vy += 0.72;
        if(!jump && !down) player.vy *= 0.86;
        player.vy = clamp(player.vy, -8.2, 8.2);
        player.onGround = false;
        player._jumpLock = false;
      }else{
        if(jump && player.onGround && !player._jumpLock){ player.vy = jumpPower; player.onGround=false; player._jumpLock=true; }
        if(!jump) player._jumpLock=false;
      }
    }else{
      player.dir = player.knockDir || player.dir;
      player._jumpLock = true;
    }

    const prev = {x:player.x,y:player.y,w:player.w,h:player.h};
    player.vy += flyingMode ? GRAVITY*0.18 : GRAVITY;
    player.x += player.vx;
    collidePlatforms("x", prev);
    player.y += player.vy;
    player.onGround=false;
    collidePlatforms("y", prev);

    player.x = clamp(player.x, 0, WORLD_W-player.w);
    if(player.y > 1100){ player.x=90; player.y=500; player.vx=0; player.vy=0; player.knockTimer=0; player.knockDuration=0; }
    if(player.inv>0) player.inv--;

    if(S.transitionTimer>0) S.transitionTimer--;
    updateEnemies(); updateCoins(); updatePowerups(); updateBlocks(prev); checkCastle();
    S.camera = clamp(player.x - S.viewWidthWorld*0.42, 0, Math.max(0, WORLD_W - S.viewWidthWorld));
    player.frame += Math.abs(player.vx)*0.05 + 0.05;
    player.pose = player.knockTimer>0 ? "slide" : (flyingMode ? "fly" : (player.onGround ? (Math.abs(player.vx)>1 ? "run" : "idle") : "jump"));
  }

  function collidePlatforms(axis, prev){
    const pbox = {x:player.x,y:player.y,w:player.w,h:player.h};
    for(const pl of platforms){
      if(!rects(pbox,pl)) continue;
      if(axis==="x"){
        if(player.vx>0) player.x = pl.x - player.w;
        if(player.vx<0) player.x = pl.x + pl.w;
        player.vx = 0;
      }else{
        if(player.vy>0 && bottom(prev) <= pl.y + 15){ player.y = pl.y - player.h; player.vy=0; player.onGround=true; }
        else if(player.vy<0 && prev.y >= pl.y+pl.h-15){ player.y = pl.y + pl.h; player.vy=0; }
      }
    }
  }

  function knockDragonAwayFromBeast(beast){
    if(!beast) return;
    const beastCenter = beast.x + beast.w/2;
    const playerCenter = player.x + player.w/2;
    const distance = 360; // aproximadamente 20 pasos del mundo
    const leftLimit = 20;
    const rightLimit = WORLD_W - player.w - 20;

    let dir = playerCenter < beastCenter ? -1 : 1;
    let target = player.x + dir * distance;
    let reversed = false;

    if(target < leftLimit || target > rightLimit){
      dir *= -1;
      target = player.x + dir * distance;
      reversed = true;
    }
    target = clamp(target, leftLimit, rightLimit);

    const verticalMode = !!beast.flying;
    const verticalDir = verticalMode
      ? ((player.y + player.h/2) < (beast.y + beast.h/2) ? -1 : 1)
      : 0;
    const targetY = verticalMode
      ? clamp(player.y + verticalDir * 220, 130, FLOOR_Y - player.h - 20)
      : player.y;

    player.knockDuration = verticalMode ? 72 : 58;
    player.knockTimer = player.knockDuration;
    player.knockTargetX = target;
    player.knockTargetY = targetY;
    player.knockDir = dir;
    player.knockVertical = verticalDir;
    player.knockMode = verticalMode ? "flying" : "horizontal";
    player.vx = dir * (verticalMode ? 6.6 : 8.5);
    player.vy = verticalMode ? verticalDir * 4.4 : -6.2;
    player.onGround = false;
    player.dir = dir;
    player.inv = Math.max(player.inv || 0, player.knockDuration + 35);

    toast(verticalMode
      ? (verticalDir < 0 ? "La criatura voladora lanza lentamente al dragón hacia arriba." : "La criatura voladora empuja al dragón hacia abajo.")
      : (reversed ? "No había más mapa: la criatura lanza al dragón hacia el lado opuesto." : "La criatura crecida golpea al dragón y lo desliza unos 20 pasos."));
  }

  function updateDragonKnockback(){
    if((player.knockTimer || 0) <= 0) return false;

    const remaining = Math.max(1, player.knockTimer);
    const dx = player.knockTargetX - player.x;
    const dy = (player.knockTargetY || player.y) - player.y;

    let desiredX = dx / remaining;
    desiredX += player.knockDir * Math.min(2.8, remaining / Math.max(1, player.knockDuration) * 2.8);
    player.vx = clamp(desiredX, -9.8, 9.8);

    if(player.knockMode === "flying"){
      let desiredY = dy / remaining;
      desiredY += (player.knockVertical || 0) * Math.min(1.8, remaining / Math.max(1, player.knockDuration) * 1.8);
      player.vy = clamp(desiredY, -7.2, 7.2);
    }

    player.knockTimer--;

    if((Math.abs(dx) < 3 && (player.knockMode !== "flying" || Math.abs(dy) < 3)) || player.knockTimer <= 0){
      player.x = clamp(player.knockTargetX, 0, WORLD_W-player.w);
      if(player.knockMode === "flying") player.y = clamp(player.knockTargetY, 80, FLOOR_Y-player.h);
      player.vx *= 0.35;
      player.vy *= 0.35;
      player.knockTimer = 0;
      player.knockDuration = 0;
      player.knockMode = "horizontal";
      player.knockVertical = 0;
    }

    return true;
  }

  function updateEnemies(){
    const p = {x:player.x,y:player.y,w:player.w,h:player.h};

    for(const e of enemies){
      if(e.removed) continue;
      if(e.defeated){
        e.phase += .14;
        e.slideTimer = (e.slideTimer || 0) - 1;

        if(e.defeatStyle === "flyingFall"){
          e.vy = (e.vy || 0) + 0.12;
          e.vx *= 0.992;
        }else{
          e.vy = (e.vy || 0) + 0.18;
          e.vx *= 0.985;
        }

        e.x += e.vx;
        e.y += e.vy;

        if(e.y > FLOOR_Y - e.h){
          e.y = FLOOR_Y - e.h;
          e.vy = 0;
          e.vx *= 0.975;
        }

        if(e.slideTimer <= 0 || e.x < -220 || e.x > WORLD_W + 220 || e.y > FLOOR_Y + 220){
          if(e.vanishOnDefeat){
            e.removed = true;
            e.defeated = false;
            e.vanishOnDefeat = false;
          }else{
            placeBeastAtRandom(e);
          }
        }
        continue;
      }

      e.phase += .08;

      if(e.flying){
        const pCenter = player.x + player.w/2;
        const eCenter = e.x + e.w/2;
        const dir = pCenter > eCenter ? 1 : -1;
        e.vx = dir * Math.max(e.speed || 3.4, 3.4);

        // El monstruo volador sube y baja persiguiendo al dragón.
        const targetY = clamp(player.y - 18 + Math.sin(e.phase*2.2)*34, 120, FLOOR_Y - e.h - 80);
        e.vy = clamp((e.vy || 0) + (targetY - e.y) * 0.012, -3.8, 3.8);

        // Si el dragón intenta caer encima sin estar potenciado y rápido, el monstruo esquiva.
        const dragonFallingAbove = player.vy > 0 && player.y + player.h < e.y + 28 && Math.abs(pCenter - eCenter) < e.w * 0.9;
        const dragonReady = S.bigTimer > 0 && Math.abs(player.vx) > 5.2;
        if(dragonFallingAbove && !dragonReady){
          e.vx += (pCenter < eCenter ? 1 : -1) * 8.5;
          e.vy -= 2.8;
          e.angry = Math.max(e.angry || 0, 90);
          e.glowTimer = Math.max(e.glowTimer || 0, 120);
        }

        e.x += e.vx;
        e.y += e.vy;
        if(e.x < 30 || e.x > WORLD_W - e.w - 30) e.vx *= -1;
        e.x = clamp(e.x, 20, WORLD_W - e.w - 20);
        e.y = clamp(e.y, 110, FLOOR_Y - e.h - 40);
      } else if(e.pursue){
        const dir = player.x > e.x ? 1 : -1;
        e.vx = dir * e.speed;
        e.x += e.vx;
        if(Math.abs(player.x - e.x) < 220 && player.y + player.h < e.y + 8){ e.y += Math.sin(e.phase)*0.35; }
      } else {
        e.x += e.vx;
        if(Math.abs(e.x-e.start)>e.range) e.vx *= -1;
      }

      if(e.angry>0) e.angry--;
      if(e.glowTimer>0) e.glowTimer--;
      const eb = {x:e.x,y:e.y,w:e.w,h:e.h};

      if(rects(p,eb) && player.inv<=0 && !S.modal){
        const wasAbove = player.vy > 0 && (player.y+player.h-player.vy) <= e.y + 18;

        // En modo vuelo, el dragón puede enfrentar monstruos voladores o del piso
        // y abrir directamente la pregunta al golpearlos.
        if(S.flyTimer > 0){
          player.vy = e.flying ? -9 : -11;
          player.x += (player.x < e.x ? -12 : 12);
          openChallenge({kind:"enemy",enemy:e});
          toast(e.flying
            ? "¡Modo vuelo! Puedes enfrentar al monstruo volador y responder su pregunta."
            : "¡Modo vuelo! Golpeaste al monstruo del piso y se abre la pregunta.");
          continue;
        }

        if(S.bigTimer > 0 && !e.flying){
          launchBeastToRandom(e, 12);
          player.vx *= .45;
          player.vy = -8;
          toast("El dragón gigante empuja la bestia y la manda a otro punto del mapa.");
          continue;
        }

        if(S.shieldTimer > 0){
          slideBeast(e, 10);
          player.vy = -10;
          toast("El escudo arcano aparta la bestia sin pregunta.");
          continue;
        }

        if(e.flying){
          if(wasAbove){
            explainFlyingRequirement();
            toast("El monstruo volador esquiva. Necesitas hongo rojo + azul para activar modo vuelo.");
            e.x += (player.x < e.x ? 150 : -150);
            e.y = clamp(e.y - 65, 110, FLOOR_Y - e.h - 40);
            player.vy = -8;
            player.inv = 35;
            continue;
          }

          explainFlyingRequirement();
          knockDragonAwayFromBeast(e);
          continue;
        }

        if((e.growLevel || 0) > 0 && !wasAbove){
          knockDragonAwayFromBeast(e);
          continue;
        }

        if(wasAbove){
          player.y = e.y - player.h - 2;
          player.vy = -12;
          openChallenge({kind:"enemy",enemy:e});
        }
        else{ S.errors++; updateHUD(); hurtPlayer(); toast("Debes caer sobre la bestia desde arriba para abrir su desafío."); }
      }
    }
  }

  function updateCoins(){
    const p = {x:player.x,y:player.y,w:player.w,h:player.h};
    for(const c of coins){
      if(c.got) continue; c.bob += .08; const cb = {x:c.x-c.r,y:c.y-c.r,w:c.r*2,h:c.r*2};
      if(rects(p,cb)){ c.got=true; addCoins(5, "moneda"); }
    }
  }


  function updatePowerups(){
    const p = {x:player.x,y:player.y,w:player.w,h:player.h};
    for(const pow of S.powerups){
      if(pow.got) continue;
      pow.life--;
      pow.bob += .1;
      pow.vy += 0.35;
      pow.x += pow.vx;
      pow.y += pow.vy;

      for(const pl of platforms){
        const box = {x:pow.x,y:pow.y,w:pow.w,h:pow.h};
        if(rects(box, pl) && pow.vy > 0){
          pow.y = pl.y - pow.h;
          pow.vy = 0;
          if(Math.random() < .01) pow.vx *= -1;
        }
      }

      if(pow.x < 0 || pow.x > WORLD_W-pow.w) pow.vx *= -1;
      if(pow.life <= 0 || pow.y > 1050) pow.got = true;

      if(rects(p, pow)){
        pow.got = true;
        applyPowerup(pow);
      }
    }
    S.powerups = S.powerups.filter(p=>!p.got);
  }


  function updateBlocks(prev){
    for(const b of blocks){
      const box={x:b.x,y:b.y,w:b.w,h:b.h};
      const p={x:player.x,y:player.y,w:player.w,h:player.h};
      const touching = rects(p,box);

      // La caja puede reutilizarse, pero solo dispara UNA pregunta por cada toque/golpe.
      // Para volver a preguntar, el dragón debe separarse y volver a golpearla.
      if(!touching){
        b.touchLatch = false;
        continue;
      }

      if(touching && player.vy < 0 && prev.y >= b.y+b.h-10 && !S.modal && !b.touchLatch){
        player.y = b.y+b.h+2;
        player.vy = 2;
        b.touchLatch = true;
        openChallenge({kind:"block",block:b});
      }
    }
  }

  function checkCastle(){
    const portal = {x:castle.x+70,y:castle.y+78,w:128,h:172};
    const castleZone = {x:castle.x+24,y:castle.y+42,w:220,h:208};
    const p={x:player.x,y:player.y,w:player.w,h:player.h};
    const touchingCastle = rects(p, portal) || rects(p, castleZone) || (player.x + player.w > castle.x + 88 && player.x < castle.x + 220 && player.y + player.h > castle.y + 92);
    if(touchingCastle && !S.gameFinished){
      if(S.castleOpen) {
        player.x = castle.x + 140;
        player.y = castle.y + 140;
        if(lastWorld()) finishGame(true);
        else advanceWorld();
      } else toast(`El castillo de ${currentWorld().name} sigue cerrado. Debes vencer ${TARGET_QUESTIONS} monstruos con respuestas completamente correctas.`);
    }
  }

  function finishGame(reachedCastle){
    S.gameFinished=true; S.paused=true;
    const grade = computeFinalGrade();
    S.finalGrade = grade;
    const pct = Math.round(100*grade/5); const passed = grade >= 3;
    try{ if(window.SCORM){ if(window.SCORM.setScore) window.SCORM.setScore(pct); if(window.SCORM.finish) window.SCORM.finish(); } }catch(e){}
    $("resultModal").classList.remove("hidden");
    $("resultTitle").textContent = S.quizZeroed ? "Quiz anulado por bloqueos" : (reachedCastle ? "¡Los tres mundos fueron superados!" : "Partida finalizada");
    $("resultBody").innerHTML = `
      ${S.quizZeroed ? `<p class="annulledText"><b>QUIZ ANULADO:</b> se alcanzaron 5 bloqueos de seguridad. La nota queda en 0.0.</p>` : ``}
      <p><b>Nota final:</b> ${grade.toFixed(1)} / 5.0 · <b>Máximo permitido por mundo:</b> ${worldGradeCap().toFixed(1)}</p><p><b>Puntos de juego:</b> ${S.questionPoints || 0} (+5 acierto, −3 error) · <b>Bono modo vuelo:</b> +${flightBonus().toFixed(1)} · <b>Activaciones:</b> ${S.flightActivations || 0}</p>
      <p><b>Mundos completados:</b> ${S.worldIndex+1} / ${WORLD_CONFIGS.length}</p><p><b>Monstruos vencidos en el mundo:</b> ${S.worldMonsterCorrect || 0}/${TARGET_QUESTIONS}</p><p><b>Preguntas totales:</b> ${S.answered} · <b>Aciertos:</b> ${S.correct} · <b>Errores:</b> ${S.errors}</p>
      <p><b>Monedas:</b> ${S.coins} · <b>Bonificación por monedas:</b> +${(S.coinGradeBonus||0).toFixed(1)} · <b>Tiempo:</b> ${fmtTime(S.elapsed)}</p>
      <p><b>Regla:</b> nota = (aciertos / preguntas totales) × máximo del mundo + bono de vuelo, sin superar el máximo del mundo. Mientras esté en Mundo 1, máximo 3.0; mientras esté en Mundo 2, máximo 4.0; al llegar a Mundo 3, máximo 5.0.</p><p>${S.quizZeroed ? `Informe marcado como anulado por acumulación de bloqueos.` : (passed ? "Aprobado. Buen desempeño en el recorrido." : "Necesitas practicar más antes del rescate final.")}</p>`;
    if(!S.reportDownloaded){
      S.reportDownloaded = true;
      setTimeout(downloadReport, 650);
    }
  }


  function reportTopicStats(){
    const map = new Map();
    for(const h of S.history){
      const key = h.topic || 'Matemáticas';
      if(!map.has(key)) map.set(key,{topic:key,total:0,ok:0});
      const v=map.get(key); v.total++; if(h.ok) v.ok++;
    }
    return [...map.values()];
  }

  function reportPlan(stats){
    const weak = stats.filter(s=>s.ok < s.total).sort((a,b)=>(a.ok/a.total)-(b.ok/b.total));
    if(!weak.length) return '<li>Mantén la práctica con problemas integradores que combinen orientación, región y teorema adecuado.</li>';
    return weak.map(s=>`<li><strong>${s.topic}:</strong> repasa la interpretación geométrica, la orientación, el teorema aplicable y el desarrollo de las cuentas paso a paso.</li>`).join('') + '<li>Antes de calcular, escribe siempre qué región, superficie o curva estás usando y cuál es su orientación.</li>';
  }

  function reportFormulas(){
    return String.raw`<div class="formula-grid"><div class="formula-block"><h3>Campos conservativos</h3><ul><li class="latex">\(\vec F=\nabla f \Rightarrow \int_C\vec F\cdot d\vec r=f(B)-f(A)\)</li><li>En dominios simplemente conexos de \(\mathbb R^2\), si \(P_y=Q_x\), entonces el campo suele ser conservativo.</li></ul></div><div class="formula-block"><h3>Teorema de Green</h3><ul><li class="latex">\(\displaystyle \oint_C P\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA\)</li><li>La orientación positiva en el plano es antihoraria.</li></ul></div><div class="formula-block"><h3>Teorema de Stokes</h3><ul><li class="latex">\(\displaystyle \oint_C\vec F\cdot d\vec r=\iint_S(\nabla\times\vec F)\cdot\hat n\,dS\)</li><li>La orientación de \(C\) debe ser compatible con \(\hat n\).</li></ul></div><div class="formula-block"><h3>Divergencia de Gauss</h3><ul><li class="latex">\(\displaystyle \iint_{\partial E}\vec F\cdot\hat n\,dS=\iiint_E\nabla\cdot\vec F\,dV\)</li><li>Se usa para superficies cerradas orientadas hacia afuera.</li></ul></div></div>`;
  }

  function buildReportHTML(){
    const grade = computeFinalGrade();
    const stats = reportTopicStats();
    const statsRows = stats.length ? stats.map(s=>`<tr><td>${s.topic}</td><td>${s.ok}/${s.total}</td><td>${Math.round(100*s.ok/Math.max(1,s.total))}%</td></tr>`).join('') : '<tr><td>Sin preguntas</td><td>0/0</td><td>0%</td></tr>';
    const details = S.history.map(h=>`<article class="question-card"><div class="qtop"><span>${h.n}</span><div><h3>${h.source} · ${h.difficulty} · ${h.topic}</h3><p>${h.world} · ${h.title}</p></div><b class="${h.ok?'ok':'bad'}">${h.ok?'Correcta':'Incorrecta'}${h.partial?` · ${h.partial}`:''}</b></div><div class="latex">${h.statement}</div><div class="twocol"><div><h4>Respuesta del estudiante</h4><div class="latex">${h.userAnswer || 'Sin respuesta registrada'}</div></div><div><h4>Respuesta esperada</h4><div class="latex">${h.expected || 'No disponible'}</div></div></div><div class="solution"><h4>Retroalimentación</h4><div class="latex">${h.feedback || 'Sin retroalimentación registrada.'}</div></div></article>`).join('') || '<p>No hay preguntas registradas.</p>';
    const generatedAt = new Date().toLocaleString('es-CO');
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Informe Aventura Matemática</title><script>window.MathJax={tex:{inlineMath:[["\\\\(","\\\\)"]],displayMath:[["\\\\[","\\\\]"]],processEscapes:true},svg:{fontCache:"global"}};<\/script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"><\/script><style>*{box-sizing:border-box}body{margin:0;background:#f5f8ff;color:#10243d;font-family:Georgia,'Times New Roman',serif;line-height:1.58}.page{width:min(1040px,calc(100% - 24px));margin:22px auto 56px}.hero,.section,.question-card{background:white;border:1px solid #dfe8f5;border-radius:22px;padding:24px;margin:20px 0;box-shadow:0 10px 28px rgba(8,35,74,.07)}.hero{background:linear-gradient(145deg,#06184c,#112f7a);color:white;text-align:center}.hero h1{font-size:clamp(2rem,5vw,4rem);margin:8px 0;color:#ffd866}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.metric{background:#082d76;color:white;border-radius:16px;padding:16px}.metric b{display:block;font-size:1.7rem;color:#ffd866}h2{color:#062f8a;border-bottom:3px solid #dfe8f5;padding-bottom:8px}.latex,.solution{background:#f7fbff;border:1px solid #dfe8f5;border-radius:14px;padding:13px;margin:10px 0;overflow-x:auto}table{width:100%;border-collapse:collapse;background:white;border-radius:14px;overflow:hidden}td,th{border-bottom:1px solid #e7edf5;padding:10px;text-align:left}th{background:#062f8a;color:white}.qtop{display:flex;gap:12px;align-items:center}.qtop span{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#062f8a;color:white;font-weight:900}.qtop h3{margin:0;color:#062f8a}.qtop p{margin:2px 0 0;color:#5c6f8c}.qtop b{margin-left:auto;padding:8px 13px;border-radius:999px}.ok{background:#e4f8ee;color:#0b754f}.bad{background:#ffe7ed;color:#a80f32}.twocol,.formula-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.formula-block{background:#fbfdff;border:1px solid #dfe8f5;border-radius:16px;padding:14px}.formula-block h3{margin:0 0 10px;color:#0a357d}.formula-block ul{margin:0;padding-left:18px}.formula-block li{margin:8px 0}.footer{text-align:right;color:#667}mjx-container{font-size:118% !important}.latex mjx-container,.solution mjx-container{font-size:122% !important}@media(max-width:760px){.metrics,.twocol,.formula-grid{grid-template-columns:1fr}.hero,.section,.question-card{padding:16px}}</style></head><body><main class="page"><section class="hero"><div style="font-size:58px">🐉📐</div><h1>Informe Aventura Matemática</h1><p>Cálculo vectorial · Platformer</p><p>${generatedAt}</p></section><section class="section"><h2>Resumen</h2>${S.quizZeroed ? `<div style="background:#ffe1e1;border:2px solid #b00020;color:#760014;border-radius:18px;padding:16px;margin-bottom:16px"><h3 style="margin:0 0 8px">QUIZ ANULADO</h3><p style="margin:0">El estudiante acumuló 5 bloqueos de seguridad. La nota final queda en <b>0.00/5.0</b>.</p><p style="margin:8px 0 0"><b>Último motivo registrado:</b> ${escHtml(S.lastBlockReason||'Bloqueo de seguridad')}</p></div>` : ``}<div class="metrics"><div class="metric"><b>${grade.toFixed(2)}</b><span>Nota final / 5.0</span></div><div class="metric"><b>${S.correct}/${S.answered}</b><span>Aciertos</span></div><div class="metric"><b>${S.coins}</b><span>Monedas</span></div><div class="metric"><b>${S.questionPoints || 0}</b><span>Puntos de juego</span></div><div class="metric"><b>${flightBonus().toFixed(1)}</b><span>Bono vuelo</span></div><div class="metric"><b>${S.blockCount || 0}/5</b><span>Bloqueos</span></div></div><p><strong>Mundo alcanzado:</strong> ${currentWorld().name} · <strong>Máximo por mundo:</strong> ${worldGradeCap().toFixed(1)} · <strong>Monstruos vencidos en el mundo:</strong> ${S.worldMonsterCorrect || 0}/${TARGET_QUESTIONS} · <strong>Tiempo:</strong> ${fmtTime(S.elapsed)} · <strong>Bonificación por monedas:</strong> +${(S.coinGradeBonus||0).toFixed(1)} · <strong>Estado:</strong> ${S.quizZeroed?'QUIZ ANULADO por 5 bloqueos':'Partida registrada'}</p></section><section class="section"><h2>Desempeño por tema</h2><table><tr><th>Tema</th><th>Aciertos</th><th>Porcentaje</th></tr>${statsRows}</table></section><section class="section"><h2>Plan de mejora</h2><ul>${reportPlan(stats)}</ul></section><section class="section"><h2>Formulario teórico en LaTeX</h2><p>Resumen de fórmulas importantes de los temas evaluados en la partida.</p>${reportFormulas()}</section><section class="section"><h2>Detalle de preguntas</h2>${details}</section><p class="footer">Generado automáticamente por Aventura Matemática.</p></main></body></html>`;
  }

  function downloadReport(){
    const html = buildReportHTML();
    const blob = new Blob([html], {type:'text/html'});
    const a = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:T]/g,'-').slice(0,19);
    a.href = URL.createObjectURL(blob); a.download = `informe-aventura-matematica-${stamp}.html`; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
  }


  function draw(){
    ctx.clearRect(0,0,S.width,S.height);
    drawBackground();
    ctx.save();
    ctx.translate(0, S.worldOffsetY);
    ctx.scale(S.viewScale, S.viewScale);
    ctx.translate(-S.camera,0);
    drawWorld(); drawCoins(); drawBlocks(); drawPowerups(); drawEnemies(); drawCastle(); drawPlayer();
    ctx.restore();
    if(S.transitionTimer>0) drawWorldTransition();
    if(S.paused && S.started && !S.modal && !S.gameFinished) drawPauseText();
  }

  function drawBackground(){
    const world = currentWorld();
    let g=ctx.createLinearGradient(0,0,0,S.height);
    if(world.key==='volcano'){
      g.addColorStop(0,'#1c1424'); g.addColorStop(.38,'#5f2e2b'); g.addColorStop(.72,'#b6551d'); g.addColorStop(1,'#31160f');
      ctx.fillStyle=g; ctx.fillRect(0,0,S.width,S.height);
      drawLavaGlow(); drawCaveMountains(S.camera*.16,'#3c2528',0.9,310); drawCaveMountains(S.camera*.28,'#251217',1,380);
    }else if(world.key==='storm'){
      g.addColorStop(0,'#1a2950'); g.addColorStop(.4,'#365b86'); g.addColorStop(.75,'#99b7d8'); g.addColorStop(1,'#d8e8f6');
      ctx.fillStyle=g; ctx.fillRect(0,0,S.width,S.height);
      drawStormBands(); drawMountains(S.camera*.18, '#5b6e92', 0.66, 320); drawMountains(S.camera*.30, '#3c506f', 0.84, 390);
    }else{
      g.addColorStop(0,'#62b8ff'); g.addColorStop(.45,'#bfe5ff'); g.addColorStop(.78,'#d8f5c8'); g.addColorStop(1,'#87c76b');
      ctx.fillStyle=g; ctx.fillRect(0,0,S.width,S.height);
      ctx.fillStyle='rgba(255,255,255,.78)'; for(let i=0;i<6;i++){ const x=(i*290 - (S.camera*.13)%290); cloud(x,80+(i%3)*42,70+i%2*25); }
      drawMountains(S.camera*.18, '#6c83b3', 0.58, 300); drawMountains(S.camera*.30, '#506b9b', 0.72, 365);
    }
    ctx.save(); ctx.globalAlpha=.82; drawMiniCastle(S.width-270-(S.camera*.06%90), Math.max(150, S.worldOffsetY + 28), 0.7); ctx.restore();
  }

  function drawLavaGlow(){
    for(let i=0;i<6;i++){ const x=(i*260 - (S.camera*.2)%260); ctx.fillStyle='rgba(255,180,70,.15)'; ctx.beginPath(); ctx.ellipse(x+140, S.height-110-(i%2)*18, 140, 45,0,0,Math.PI*2); ctx.fill(); }
  }
  function drawCaveMountains(offset,color,alpha,base){
    ctx.fillStyle=color; ctx.globalAlpha=alpha; ctx.beginPath(); ctx.moveTo(-200,base+200);
    for(let x=-200;x<S.width+300;x+=220){ const xx=x-(offset%220); ctx.lineTo(xx+90,base-180-((x/220)%3)*45); ctx.lineTo(xx+220,base+200); }
    ctx.lineTo(S.width+300,S.height); ctx.lineTo(-200,S.height); ctx.fill(); ctx.globalAlpha=1;
  }
  function drawStormBands(){
    ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=3; for(let i=0;i<7;i++){ const y=90+i*55; ctx.beginPath(); ctx.moveTo(-20,y); ctx.quadraticCurveTo(S.width*0.35,y+18,S.width*0.65,y-12); ctx.quadraticCurveTo(S.width*0.84,y-26,S.width+30,y+6); ctx.stroke(); }
  }

  function cloud(x,y,s){ ctx.beginPath(); ctx.arc(x,y,s*.42,0,Math.PI*2); ctx.arc(x+s*.38,y-s*.10,s*.55,0,Math.PI*2); ctx.arc(x+s*.82,y,s*.40,0,Math.PI*2); ctx.arc(x+s*.25,y+s*.18,s*.38,0,Math.PI*2); ctx.fill(); }

  function drawMountains(offset,color,alpha,base){
    ctx.fillStyle=color; ctx.globalAlpha=alpha; ctx.beginPath(); ctx.moveTo(-200,base+150);
    for(let x=-200;x<S.width+300;x+=240){ const xx=x-(offset%240); ctx.lineTo(xx+120,base-150-((x/240)%2)*60); ctx.lineTo(xx+260,base+150); }
    ctx.lineTo(S.width+300,S.height); ctx.lineTo(-200,S.height); ctx.fill(); ctx.globalAlpha=1;
  }

  function drawWorld(){
    for(const pl of platforms){
      if(pl.x+pl.w < S.camera-80 || pl.x > S.camera+S.viewWidthWorld+80) continue;
      if(pl.type==="ground"){
        const world=currentWorld();
        const groundPal = world.key==='volcano' ? ['#4b2b1c','#2e150f','#1f0d0a','#ef8f2f'] : world.key==='storm' ? ['#8aa0b8','#57677e','#3f4d5e','#cfdeec'] : ['#55ae46','#347438','#2e6934','#7cd45f'];
        ctx.fillStyle=groundPal[0]; ctx.fillRect(pl.x,pl.y,pl.w,pl.h); ctx.fillStyle=groundPal[1]; ctx.fillRect(pl.x,pl.y+22,pl.w,pl.h-22);
        ctx.fillStyle=groundPal[2]; for(let x=pl.x;x<pl.x+pl.w;x+=64){ ctx.fillRect(x,pl.y+22,5,pl.h); }
        ctx.fillStyle=groundPal[3]; for(let x=pl.x;x<pl.x+pl.w;x+=22){ ctx.beginPath(); ctx.moveTo(x,pl.y+3); ctx.lineTo(x+8,pl.y-16); ctx.lineTo(x+16,pl.y+3); ctx.fill(); }
      }else{ const platFill = currentWorld().key==='volcano' ? '#7f5a45' : currentWorld().key==='storm' ? '#8a96a8' : '#9b8264'; const platTop = currentWorld().key==='volcano' ? '#bf8c63' : currentWorld().key==='storm' ? '#d2d9e3' : '#c4b08d'; rounded(pl.x,pl.y,pl.w,pl.h,10,platFill); ctx.fillStyle=platTop; ctx.fillRect(pl.x,pl.y,pl.w,9); ctx.strokeStyle="rgba(0,0,0,.18)"; ctx.lineWidth=2; for(let x=pl.x+30;x<pl.x+pl.w;x+=48){ctx.beginPath();ctx.moveTo(x,pl.y+6);ctx.lineTo(x-10,pl.y+pl.h-6);ctx.stroke();} }
    }
  }

  function rounded(x,y,w,h,r,color){ ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.fill(); }

  function drawCoins(){
    for(const c of coins){ if(c.got || c.x < S.camera-60 || c.x > S.camera+S.viewWidthWorld+60) continue; const y=c.y+Math.sin(c.bob)*7; ctx.save(); ctx.translate(c.x,y); ctx.scale(Math.cos(c.bob*.8)*.28+.72,1); ctx.fillStyle="#ffd955"; ctx.beginPath(); ctx.arc(0,0,c.r,0,Math.PI*2); ctx.fill(); ctx.strokeStyle="#9d6a13"; ctx.lineWidth=3; ctx.stroke(); ctx.fillStyle="#9d6a13"; ctx.font="bold 15px system-ui"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("$",0,1); ctx.restore(); }
  }


  function drawPowerups(){
    for(const p of S.powerups){
      if(p.got || p.x+p.w < S.camera-80 || p.x > S.camera+S.viewWidthWorld+80) continue;
      ctx.save();
      ctx.translate(p.x+p.w/2, p.y+p.h/2 + Math.sin(p.bob)*3);
      if(p.type === "giant") drawMushroom("#be2f2a", "#fff1d0", "ROJA");
      else drawMushroom("#2f69c9", "#d9f2ff", "AZUL");
      ctx.restore();
    }
  }

  function drawMushroom(cap, stem, mark){
    ctx.strokeStyle="#392515";
    ctx.lineWidth=3;
    ctx.fillStyle=cap;
    ctx.beginPath();
    ctx.moveTo(-24,4);
    ctx.quadraticCurveTo(-18,-28,0,-30);
    ctx.quadraticCurveTo(19,-28,25,4);
    ctx.quadraticCurveTo(7,13,-24,4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle=stem;
    ctx.beginPath();
    ctx.roundRect(-12,0,24,26,8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle="#ffffff";
    [-12,0,12].forEach(x=>{ctx.beginPath();ctx.arc(x,-10,5,0,Math.PI*2);ctx.fill();});
    ctx.fillStyle="#0a1b36";
    ctx.font=String(mark).length>2 ? "bold 10px system-ui" : "bold 20px system-ui";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(mark,0,10);
  }


  function drawBlocks(){
    for(const b of blocks){
      if(b.x+b.w < S.camera-80 || b.x > S.camera+S.viewWidthWorld+80) continue;
      const type = b.type || "giant";
      const fill = type==="giant" ? "#b7352d" : "#2468c9";
      const top = type==="giant" ? "#ffd2be" : "#d7ecff";
      rounded(b.x,b.y,b.w,b.h,8,fill);
      ctx.strokeStyle=type==="giant" ? "#5f170f" : "#0b2b6b";
      ctx.lineWidth=4;
      ctx.strokeRect(b.x+3,b.y+3,b.w-6,b.h-6);
      ctx.fillStyle=top;
      ctx.font="bold 14px system-ui";
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.fillText(type==="giant" ? "ROJA" : "AZUL", b.x+b.w/2, b.y+b.h/2-1);
      ctx.font="bold 18px system-ui";
      ctx.fillStyle="#fff";
      ctx.fillText(type==="giant" ? "↑" : "✦", b.x+b.w/2, b.y+b.h/2+17);
    }
  }

  function drawMythBeast(e){
    return drawDragonLikeGuardian(e);
  }

  function guardianPalette(e){
    const key = currentWorld().key;
    const elite = e.tier === 'elite';
    // Paletas complementarias al paisaje y distintas del dragón verde.
    // Mundo 1 azul/verde -> guardianes magenta/violeta con detalles dorados.
    if(key==='sky'){
      return elite
        ? {body:'#b027e0', belly:'#ffe3a5', wing:'rgba(176,39,224,.72)', outline:'#3b0757', horn:'#ffd66b', eye:'#fff9df', iris:'#26113d', glow:'#ff4fd8'}
        : {body:'#8a34b8', belly:'#f5d9a7', wing:'rgba(138,52,184,.62)', outline:'#35114d', horn:'#f0c76b', eye:'#fff8e6', iris:'#2a163f', glow:'#ff72d2'};
    }
    // Mundo 2 rojo/naranja volcánico -> guardianes turquesa/cian complementarios.
    if(key==='volcano'){
      return elite
        ? {body:'#00b7d8', belly:'#dbfff6', wing:'rgba(0,183,216,.72)', outline:'#043b4f', horn:'#a7fff4', eye:'#f2ffff', iris:'#022c3a', glow:'#42f6ff'}
        : {body:'#129db6', belly:'#d6fff3', wing:'rgba(18,157,182,.62)', outline:'#053848', horn:'#9df2e6', eye:'#f2ffff', iris:'#063041', glow:'#51e9ff'};
    }
    // Mundo 3 azul/morado tormenta -> guardianes naranja/ámbar complementarios.
    if(key==='storm'){
      return elite
        ? {body:'#ff8a1d', belly:'#fff0c8', wing:'rgba(255,138,29,.74)', outline:'#653000', horn:'#ffe07b', eye:'#fff9e8', iris:'#3a1700', glow:'#ffc247'}
        : {body:'#d96a16', belly:'#ffe7bd', wing:'rgba(217,106,22,.62)', outline:'#5a2600', horn:'#ffd37a', eye:'#fff9e8', iris:'#3a1700', glow:'#ffb53a'};
    }
    return {body:'#8a34b8', belly:'#f5d9a7', wing:'rgba(138,52,184,.62)', outline:'#35114d', horn:'#f0c76b', eye:'#fff8e6', iris:'#2a163f', glow:'#ff72d2'};
  }

  function drawDragonLikeGuardian(e){
    const pal = guardianPalette(e);
    const sc = beastScale(e) * (e.tier==='elite' ? 1.08 : 1) * (e.flying ? 1.18 : 1) * (1 + 0.08 * (e.growLevel || 0));
    const run = Math.sin(e.phase*1.65)*2.2;
    ctx.save();
    ctx.scale(sc, sc);
    ctx.lineCap='round'; ctx.lineJoin='round';
    if((e.growLevel||0)>0 || e.glowTimer>0 || e.flying){
      const aura = Math.min(0.72, 0.18 + 0.12*(e.growLevel||0));
      ctx.save();
      ctx.globalAlpha = aura;
      ctx.strokeStyle = pal.glow || '#ffcc55';
      ctx.lineWidth = 6 + 2*(e.growLevel||0);
      ctx.beginPath();
      ctx.ellipse(2,2,70 + 9*(e.growLevel||0) + (e.flying?18:0), 60 + 8*(e.growLevel||0) + (e.flying?14:0), 0, 0, Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    // Cola curva parecida al avatar
    ctx.strokeStyle=pal.outline; ctx.lineWidth=8;
    ctx.beginPath(); ctx.moveTo(24,8); ctx.quadraticCurveTo(54,-4,62,18+run); ctx.quadraticCurveTo(67,32,50,39); ctx.stroke();
    // Alas angulares. En modo furia voladora se vuelven grandes y batientes.
    ctx.fillStyle=pal.wing; ctx.strokeStyle=pal.outline; ctx.lineWidth=e.flying?4:3;
    const flap = e.flying ? Math.sin(e.phase*4.2)*9 : 0;
    ctx.beginPath(); ctx.moveTo(-2,-8); ctx.quadraticCurveTo(-46,-25-flap,-76,-72-flap); ctx.quadraticCurveTo(-32,-58-flap,-2,-16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14,-8); ctx.quadraticCurveTo(54,-25-flap,83,-64-flap); ctx.quadraticCurveTo(46,-54-flap,13,-15); ctx.closePath(); ctx.fill(); ctx.stroke();
    if(e.flying){
      ctx.strokeStyle=pal.glow; ctx.lineWidth=2.3;
      ctx.beginPath(); ctx.moveTo(-24,-26); ctx.lineTo(-62,-60-flap); ctx.moveTo(34,-25); ctx.lineTo(72,-54-flap); ctx.stroke();
    }
    // Cuerpo
    ctx.fillStyle=pal.body; ctx.strokeStyle=pal.outline; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(-24,2); ctx.quadraticCurveTo(-8,-20,15,-16); ctx.quadraticCurveTo(36,-11,39,11); ctx.quadraticCurveTo(33,34,5,36); ctx.quadraticCurveTo(-24,32,-28,10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Pecho
    ctx.fillStyle=pal.belly;
    ctx.beginPath(); ctx.moveTo(-8,-3); ctx.quadraticCurveTo(5,-12,17,-3); ctx.lineTo(13,26); ctx.quadraticCurveTo(3,32,-8,25); ctx.closePath(); ctx.fill();
    // Escamas
    ctx.fillStyle='rgba(255,255,255,.20)';
    for(let i=0;i<4;i++){ ctx.beginPath(); ctx.ellipse(-4+i*10, 8+(i%2)*4, 5, 2.5, -0.25, 0, Math.PI*2); ctx.fill(); }
    // Extremidades con manos/pies visibles
    ctx.strokeStyle=pal.outline; ctx.lineWidth=8;
    ctx.beginPath();
    ctx.moveTo(-13,28); ctx.lineTo(-18,45+run);
    ctx.moveTo(9,28); ctx.lineTo(12,46-run);
    ctx.moveTo(-22,7); ctx.lineTo(-38,18+run);
    ctx.moveTo(27,6); ctx.lineTo(41,18-run);
    ctx.stroke();
    ctx.fillStyle='#2d241f';
    ctx.beginPath(); ctx.roundRect(-26,42+run,14,8,4); ctx.roundRect(7,43-run,14,8,4); ctx.fill();
    // Garras manos y pies
    ctx.strokeStyle='#f6ead2'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(-41,18+run); ctx.lineTo(-47,22+run); ctx.moveTo(-37,19+run); ctx.lineTo(-40,25+run);
    ctx.moveTo(43,18-run); ctx.lineTo(49,22-run); ctx.moveTo(39,19-run); ctx.lineTo(43,25-run);
    ctx.moveTo(-23,49+run); ctx.lineTo(-29,53+run); ctx.moveTo(17,50-run); ctx.lineTo(23,54-run);
    ctx.stroke();
    // Cabeza con rostro tipo avatar
    ctx.fillStyle=pal.body; ctx.strokeStyle=pal.outline; ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(-31,-13); ctx.quadraticCurveTo(-24,-38,-2,-40); ctx.quadraticCurveTo(17,-39,25,-22); ctx.quadraticCurveTo(25,-6,9,1); ctx.lineTo(-12,1); ctx.quadraticCurveTo(-29,-2,-31,-13); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hocico
    ctx.fillStyle=pal.belly;
    ctx.beginPath(); ctx.moveTo(-2,-15); ctx.quadraticCurveTo(13,-18,21,-9); ctx.quadraticCurveTo(18,2,7,3); ctx.quadraticCurveTo(-4,0,-2,-15); ctx.closePath(); ctx.fill();
    // Cuernos y orejas
    ctx.fillStyle=pal.horn; ctx.strokeStyle=pal.outline; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(-15,-31); ctx.lineTo(-10,-50); ctx.lineTo(-2,-31); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3,-32); ctx.lineTo(12,-51); ctx.lineTo(14,-31); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle=pal.outline;
    ctx.beginPath(); ctx.moveTo(-25,-25); ctx.lineTo(-41,-38); ctx.lineTo(-31,-18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18,-25); ctx.lineTo(36,-38); ctx.lineTo(25,-17); ctx.closePath(); ctx.fill();
    // Ojos expresivos y cejas
    ctx.fillStyle=pal.eye;
    ctx.beginPath(); ctx.ellipse(-13,-18,5.2,4,-0.2,0,Math.PI*2); ctx.ellipse(1,-19,5.2,4,-0.2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=pal.iris; ctx.beginPath(); ctx.arc(-12,-18,2,0,Math.PI*2); ctx.arc(2,-19,2,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=e.angry>0?'#8a1212':'#21352a'; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(-20,-24); ctx.lineTo(-7,-22); ctx.moveTo(-3,-24); ctx.lineTo(10,-26); ctx.stroke();
    // Boca y colmillos
    ctx.strokeStyle='#704024'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(5,-6); ctx.quadraticCurveTo(13,-2,21,-7); ctx.stroke();
    ctx.fillStyle='#f6ead2';
    [-2,16].forEach(x=>{ ctx.beginPath(); ctx.moveTo(x,-5); ctx.lineTo(x+3,4); ctx.lineTo(x+6,-5); ctx.closePath(); ctx.fill(); });
    // Aura elite / enfurecida
    if(e.tier==='elite' || (e.growLevel||0)>0){
      ctx.strokeStyle=e.tier==='elite'?'rgba(255,213,94,.9)':(pal.glow || 'rgba(255,213,94,.9)');
      ctx.lineWidth=2.2 + (e.growLevel||0)*0.7;
      ctx.beginPath(); ctx.arc(2,0,66 + 7*(e.growLevel||0),0.05,Math.PI*1.35); ctx.stroke();
      if((e.growLevel||0)>1){
        ctx.fillStyle=pal.glow || '#ffcc55';
        for(let i=0;i<4;i++){
          const ang=-2.4+i*0.55;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang)*48, Math.sin(ang)*40);
          ctx.lineTo(Math.cos(ang)*62, Math.sin(ang)*54);
          ctx.lineTo(Math.cos(ang+0.18)*49, Math.sin(ang+0.18)*41);
          ctx.closePath(); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawEnemies(){
    for(const e of enemies){
      if(e.removed) continue;
      if(e.x+e.w < S.camera-100 || e.x > S.camera+S.viewWidthWorld+100) continue;
      ctx.save();
      ctx.translate(e.x+e.w/2,e.y+e.h/2);
      if(e.angry>0) ctx.translate(Math.sin(e.angry)*4,0);
      if(e.defeated) ctx.rotate(.5*Math.sin(e.phase));
      if(e.tier==='elite' || (e.growLevel||0)>0){
        const pal = guardianPalette(e);
        ctx.shadowColor = (e.growLevel||0)>0 ? (pal.glow || 'rgba(255,190,50,.65)') : 'rgba(185,77,255,.35)';
        ctx.shadowBlur = 16 + 6*(e.growLevel||0);
      }
      drawMythBeast(e);
      ctx.restore();
    }
  }



  function drawBeastFeatureOverlay(e){
    const sc = beastScale(e);
    ctx.save();
    ctx.scale(sc, sc);
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.fillStyle='rgba(255,255,255,.92)';
    ctx.strokeStyle='rgba(9,20,34,.9)'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.ellipse(-45,6,5.5,4.2,-0.15,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-32,5,5.2,4,-0.10,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle=e.tier==='elite'?'#ffcf38':'#10223a';
    ctx.beginPath(); ctx.arc(-44.5,6,2.2,0,Math.PI*2); ctx.arc(-31.5,5,2.1,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=e.angry>0?'#8a1212':'rgba(18,33,45,.95)'; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(-52,0); ctx.lineTo(-40,-2); ctx.moveTo(-37,-2); ctx.lineTo(-25,-4); ctx.stroke();
    ctx.fillStyle='#f5ead2'; ctx.strokeStyle='rgba(65,35,18,.8)'; ctx.lineWidth=1.2;
    [-47,-35].forEach(x=>{ ctx.beginPath(); ctx.moveTo(x,14); ctx.lineTo(x+4,24); ctx.lineTo(x+8,14); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    ctx.strokeStyle='rgba(26,28,31,.92)'; ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(-15,39); ctx.lineTo(-24,46); ctx.moveTo(-10,40); ctx.lineTo(-12,48); ctx.moveTo(8,39); ctx.lineTo(1,47); ctx.moveTo(14,40); ctx.lineTo(21,47);
    ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.22)';
    for(let i=0;i<4;i++){ ctx.beginPath(); ctx.ellipse(-3+i*10, 8+i%2*2, 5, 2.4, -0.25, 0, Math.PI*2); ctx.fill(); }
    if(e.tier==='elite'){
      ctx.strokeStyle='rgba(255,213,94,.9)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(0,0,60,0.05,Math.PI*1.25); ctx.stroke();
    }
    ctx.restore();
  }

  function beastScale(e){ return e.tier==='elite' ? 1.18 : 1; }

  function drawGriffin(e){
    const sc=beastScale(e); ctx.save(); ctx.scale(1.02*sc,1.02*sc);
    const run=Math.sin(e.phase*1.4)*2; ctx.strokeStyle='#3a2c21'; ctx.lineWidth=3;
    ctx.fillStyle=e.defeated?'#8d7c68':'#8a6339';
    ctx.beginPath(); ctx.moveTo(-28,16); ctx.quadraticCurveTo(-5,-8,28,-2); ctx.quadraticCurveTo(42,3,38,18); ctx.quadraticCurveTo(18,31,-10,30); ctx.quadraticCurveTo(-28,28,-28,16); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(164,112,63,.55)'; ctx.beginPath(); ctx.moveTo(-2,0); ctx.quadraticCurveTo(-28,-22,-42,-44); ctx.quadraticCurveTo(-14,-36,4,-12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14,0); ctx.quadraticCurveTo(39,-14,50,-37); ctx.quadraticCurveTo(28,-30,10,-8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#d9d1bf'; ctx.beginPath(); ctx.moveTo(-35,4); ctx.lineTo(-50,-3); ctx.lineTo(-62,4); ctx.lineTo(-66,16); ctx.lineTo(-56,22); ctx.lineTo(-40,18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#d0b56b'; ctx.beginPath(); ctx.moveTo(-64,15); ctx.lineTo(-75,18); ctx.lineTo(-64,22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#3a2c21'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-12,24); ctx.lineTo(-15,42+run); ctx.moveTo(5,24); ctx.lineTo(3,42-run); ctx.moveTo(22,21); ctx.lineTo(24,40+run); ctx.stroke();
    ctx.fillStyle='#f8fbff'; ctx.beginPath(); ctx.arc(-54,8,3.9,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#172235'; ctx.beginPath(); ctx.arc(-54,8,1.8,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawWyvern(e){
    const sc=beastScale(e); ctx.save(); ctx.scale(1.06*sc,1.04*sc); const run=Math.sin(e.phase*1.4)*2;
    ctx.strokeStyle='#0f4a36'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#4f7a66':'#2e8d67';
    ctx.beginPath(); ctx.moveTo(-24,14); ctx.quadraticCurveTo(-4,-10,24,-6); ctx.quadraticCurveTo(41,-2,39,13); ctx.quadraticCurveTo(18,31,-9,29); ctx.quadraticCurveTo(-27,28,-24,14); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(64,131,97,.48)'; ctx.beginPath(); ctx.moveTo(-4,-1); ctx.quadraticCurveTo(-35,-18,-44,-44); ctx.quadraticCurveTo(-15,-36,5,-10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15,-1); ctx.quadraticCurveTo(40,-14,54,-38); ctx.quadraticCurveTo(28,-32,9,-9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#2d8b67'; ctx.beginPath(); ctx.moveTo(-27,6); ctx.lineTo(-43,-2); ctx.lineTo(-56,1); ctx.lineTo(-59,13); ctx.lineTo(-48,20); ctx.lineTo(-31,16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#d0b36d'; ctx.beginPath(); ctx.moveTo(-49,-1); ctx.lineTo(-45,-18); ctx.lineTo(-37,-2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-38,-2); ctx.lineTo(-32,-18); ctx.lineTo(-26,-1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#11503b'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-12,24); ctx.lineTo(-13,41+run); ctx.moveTo(5,24); ctx.lineTo(5,41-run); ctx.moveTo(25,10); ctx.quadraticCurveTo(57,10,63,24); ctx.stroke();
    ctx.fillStyle='#ecffff'; ctx.beginPath(); ctx.arc(-46,7,3.6,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#13293f'; ctx.beginPath(); ctx.arc(-46,7,1.8,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawManticore(e){
    const sc=beastScale(e); ctx.save(); ctx.scale(1.04*sc,1.04*sc); const run=Math.sin(e.phase*1.25)*2;
    ctx.strokeStyle='#5a3115'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#8f6a55':'#b26733';
    ctx.beginPath(); ctx.moveTo(-30,16); ctx.quadraticCurveTo(-8,-8,26,-4); ctx.quadraticCurveTo(42,1,39,16); ctx.quadraticCurveTo(18,31,-9,31); ctx.quadraticCurveTo(-30,29,-30,16); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#c98e5d'; ctx.beginPath(); ctx.moveTo(-30,7); ctx.lineTo(-44,-1); ctx.lineTo(-56,3); ctx.lineTo(-59,15); ctx.lineTo(-48,22); ctx.lineTo(-33,18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(184,111,48,.44)'; ctx.beginPath(); ctx.moveTo(-2,-1); ctx.quadraticCurveTo(-32,-17,-42,-40); ctx.quadraticCurveTo(-16,-34,2,-9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14,-1); ctx.quadraticCurveTo(36,-12,47,-32); ctx.quadraticCurveTo(28,-28,11,-9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#5a3115'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-14,24); ctx.lineTo(-14,41+run); ctx.moveTo(4,24); ctx.lineTo(4,41-run); ctx.moveTo(20,22); ctx.lineTo(21,39+run); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28,10); ctx.quadraticCurveTo(58,0,65,-15); ctx.stroke();
    ctx.fillStyle='#713818'; ctx.beginPath(); ctx.moveTo(65,-15); ctx.lineTo(76,-18); ctx.lineTo(68,-8); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#f7f9fb'; ctx.beginPath(); ctx.arc(-47,8,3.5,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#1b2235'; ctx.beginPath(); ctx.arc(-47,8,1.7,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawCerberus(e){
    const sc=beastScale(e); ctx.save(); ctx.scale(1.02*sc,1.02*sc); const run=Math.sin(e.phase*1.35)*2;
    ctx.strokeStyle='#1c2329'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#5b646a':'#404850';
    ctx.beginPath(); ctx.moveTo(-22,15); ctx.quadraticCurveTo(0,-8,30,-3); ctx.quadraticCurveTo(42,2,38,18); ctx.quadraticCurveTo(18,31,-8,30); ctx.quadraticCurveTo(-22,28,-22,15); ctx.fill(); ctx.stroke();
    const heads=[[-44,5],[-56,8],[-32,3]];
    heads.forEach(([hx,hy],i)=>{ ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx-13,hy-8); ctx.lineTo(hx-24,hy-1); ctx.lineTo(hx-25,hy+11); ctx.lineTo(hx-15,hy+18); ctx.lineTo(hx,hy+12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hx-18,hy-2); ctx.lineTo(hx-14,hy-16); ctx.lineTo(hx-7,hy-2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#f4fbff'; ctx.beginPath(); ctx.arc(hx-16,hy+4,3.1,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#182332'; ctx.beginPath(); ctx.arc(hx-16,hy+4,1.6,0,Math.PI*2); ctx.fill(); ctx.fillStyle=e.defeated?'#5b646a':'#404850'; });
    ctx.strokeStyle='#1c2329'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-12,24); ctx.lineTo(-14,41+run); ctx.moveTo(5,24); ctx.lineTo(4,42-run); ctx.moveTo(22,21); ctx.lineTo(24,39+run); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(29,9); ctx.quadraticCurveTo(48,2,57,-12); ctx.stroke();
    ctx.restore();
  }


  function drawDrake(e){ const sc=beastScale(e); ctx.save(); ctx.scale(1.08*sc,1.02*sc); const run=Math.sin(e.phase*1.4)*2; ctx.strokeStyle='#143326'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#4a6d5f':'#2e8d67'; ctx.beginPath(); ctx.moveTo(-26,14); ctx.quadraticCurveTo(-6,-10,23,-6); ctx.quadraticCurveTo(40,-3,38,13); ctx.quadraticCurveTo(18,30,-8,30); ctx.quadraticCurveTo(-27,28,-26,14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-28,8); ctx.lineTo(-42,-1); ctx.lineTo(-56,3); ctx.lineTo(-60,16); ctx.lineTo(-49,22); ctx.lineTo(-32,17); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(60,120,90,.45)'; ctx.beginPath(); ctx.moveTo(-2,-2); ctx.quadraticCurveTo(-28,-15,-38,-38); ctx.quadraticCurveTo(-11,-31,6,-9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12,-2); ctx.quadraticCurveTo(35,-11,46,-30); ctx.quadraticCurveTo(26,-26,10,-8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle='#114634'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-12,24); ctx.lineTo(-13,41+run); ctx.moveTo(4,24); ctx.lineTo(4,41-run); ctx.moveTo(24,11); ctx.quadraticCurveTo(53,9,59,25); ctx.stroke(); ctx.restore(); }
  function drawSalamander(e){ const sc=beastScale(e); ctx.save(); ctx.scale(1.1*sc,.95*sc); const run=Math.sin(e.phase*1.5)*2; ctx.strokeStyle='#5b2414'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#91523a':'#d66a2d'; ctx.beginPath(); ctx.ellipse(4,12,35,17,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-32,7,17,12,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.strokeStyle='#5b2414'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(-12,23); ctx.lineTo(-10,38+run); ctx.moveTo(3,23); ctx.lineTo(2,38-run); ctx.moveTo(20,20); ctx.lineTo(24,35+run); ctx.moveTo(29,14); ctx.quadraticCurveTo(58,18,64,34); ctx.stroke(); ctx.fillStyle='#fff6da'; ctx.beginPath(); ctx.arc(-36,5,3,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  function drawMagmaWyrm(e){ const sc=beastScale(e); ctx.save(); ctx.scale(1.12*sc,1.0*sc); ctx.strokeStyle='#4b170b'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#8f4528':'#c44920'; ctx.beginPath(); ctx.moveTo(-34,12); ctx.quadraticCurveTo(-10,-18,26,-8); ctx.quadraticCurveTo(42,-2,41,16); ctx.quadraticCurveTo(18,30,-8,29); ctx.quadraticCurveTo(-34,27,-34,12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-35,4); ctx.lineTo(-52,-4); ctx.lineTo(-64,4); ctx.lineTo(-66,15); ctx.lineTo(-56,23); ctx.lineTo(-38,18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,128,50,.35)'; ctx.beginPath(); ctx.moveTo(27,5); ctx.quadraticCurveTo(54,8,62,24); ctx.quadraticCurveTo(46,18,34,14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,193,70,.8)'; ctx.beginPath(); ctx.moveTo(-66,15); ctx.lineTo(-78,10); ctx.lineTo(-72,21); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function drawHydra(e){ const sc=beastScale(e); ctx.save(); ctx.scale(1.05*sc,1.02*sc); ctx.strokeStyle='#183230'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#5b7f76':'#3c9b8e'; ctx.beginPath(); ctx.ellipse(6,14,30,15,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); [-14,0,14].forEach((dx,i)=>{ ctx.beginPath(); ctx.moveTo(dx,8); ctx.quadraticCurveTo(dx-2,-12,dx+(i-1)*12,-20); ctx.stroke(); ctx.beginPath(); ctx.arc(dx+(i-1)*12,-22,8,0,Math.PI*2); ctx.fill(); ctx.stroke(); }); ctx.strokeStyle='#183230'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(-8,24); ctx.lineTo(-8,40); ctx.moveTo(8,24); ctx.lineTo(8,40); ctx.moveTo(24,16); ctx.quadraticCurveTo(49,8,59,18); ctx.stroke(); ctx.restore(); }
  function drawPhoenix(e){ const sc=beastScale(e); ctx.save(); ctx.scale(1.04*sc,1.04*sc); ctx.strokeStyle='#6a2b12'; ctx.lineWidth=3; ctx.fillStyle=e.defeated?'#c17652':'#f28b2f'; ctx.beginPath(); ctx.moveTo(-22,15); ctx.quadraticCurveTo(-4,-6,20,-5); ctx.quadraticCurveTo(35,-1,34,12); ctx.quadraticCurveTo(15,28,-7,28); ctx.quadraticCurveTo(-23,27,-22,15); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(246,136,54,.5)'; ctx.beginPath(); ctx.moveTo(-2,-2); ctx.quadraticCurveTo(-34,-21,-44,-45); ctx.quadraticCurveTo(-13,-36,4,-10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(14,-3); ctx.quadraticCurveTo(45,-16,58,-42); ctx.quadraticCurveTo(28,-33,10,-8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ffd867'; ctx.beginPath(); ctx.arc(-33,5,10,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(23,10); ctx.quadraticCurveTo(49,8,58,24); ctx.stroke(); ctx.restore(); }
  function drawSerpent(e){ const sc=beastScale(e); ctx.save(); ctx.scale(1.08*sc,1.0*sc); ctx.strokeStyle='#22304a'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(-30,18); ctx.quadraticCurveTo(-10,-10,8,6); ctx.quadraticCurveTo(25,20,40,8); ctx.quadraticCurveTo(52,0,60,16); ctx.stroke(); ctx.fillStyle=e.defeated?'#7385a5':'#526da0'; ctx.beginPath(); ctx.arc(-34,15,14,0,Math.PI*2); ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#22304a'; ctx.stroke(); ctx.fillStyle='#d9ebff'; ctx.beginPath(); ctx.arc(-38,12,3.2,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#d14545'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-47,18); ctx.lineTo(-58,18); ctx.lineTo(-63,15); ctx.moveTo(-58,18); ctx.lineTo(-63,21); ctx.stroke(); ctx.restore(); }

  function drawPlayer(){
    ctx.save();
    const cx=player.x+player.w/2, cy=player.y+player.h/2;
    ctx.translate(cx,cy);
    if(player.pose==="slide") ctx.rotate((player.knockDir||1)*0.16);
    if(player.dir<0) ctx.scale(-1,1);
    if(player.inv>0 && Math.floor(player.inv/5)%2===0) ctx.globalAlpha=.35;
    const run = player.pose==="run" ? Math.sin(player.frame*2.2) : 0;
    const powerScale = S.flyTimer > 0 ? 1.62 : (S.bigTimer > 0 ? 1.48 : 1.24);
    ctx.scale(powerScale,powerScale);
    if(S.shieldTimer > 0){
      ctx.save();
      ctx.scale(1/powerScale,1/powerScale);
      ctx.strokeStyle=S.flyTimer>0 ? 'rgba(255,220,90,.9)' : 'rgba(80,180,255,.78)';
      ctx.lineWidth=S.flyTimer>0 ? 7 : 5;
      ctx.beginPath();
      ctx.arc(0,0,S.flyTimer>0 ? 72 : 62,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    if(S.flyTimer > 0){
      ctx.save();
      ctx.scale(1/powerScale,1/powerScale);
      ctx.fillStyle='rgba(255,219,87,.20)';
      ctx.beginPath();
      ctx.ellipse(0,0,88,68,0,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }

    if(player.pose==="slide"){
      ctx.save();
      ctx.scale(1/powerScale,1/powerScale);
      ctx.fillStyle="rgba(233,221,181,.65)";
      for(let i=0;i<5;i++){
        ctx.beginPath();
        ctx.ellipse(-42-i*10, 38+Math.sin(player.frame+i)*4, 8+i*1.4, 4+i*.4, 0, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }

    // tail
    ctx.strokeStyle="#1c5d47"; ctx.lineWidth=10; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(20,4); ctx.quadraticCurveTo(45,0,57,18+run*4); ctx.quadraticCurveTo(63,30,48,38); ctx.stroke();
    // wings, darker and more serious
    ctx.fillStyle="rgba(66,129,108,.34)"; ctx.strokeStyle="#134735"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-3,-7); ctx.quadraticCurveTo(-38,-18,-46,-49); ctx.quadraticCurveTo(-18,-40,-2,-15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16,-8); ctx.quadraticCurveTo(42,-14,55,-38); ctx.quadraticCurveTo(35,-33,15,-14); ctx.closePath(); ctx.fill(); ctx.stroke();
    // torso armor silhouette
    ctx.fillStyle="#256f56"; ctx.beginPath(); ctx.moveTo(-18,-2); ctx.quadraticCurveTo(-6,-20,14,-14); ctx.quadraticCurveTo(28,-10,28,10); ctx.quadraticCurveTo(24,32,2,34); ctx.quadraticCurveTo(-19,29,-21,10); ctx.closePath(); ctx.fill(); ctx.strokeStyle="#0d4a33"; ctx.lineWidth=4; ctx.stroke();
    // belly / chest plate
    ctx.fillStyle="#c6c5b5"; ctx.beginPath(); ctx.moveTo(-7,-4); ctx.quadraticCurveTo(3,-11,13,-4); ctx.lineTo(10,24); ctx.quadraticCurveTo(2,29,-6,24); ctx.closePath(); ctx.fill();
    // shoulder pad and belt
    ctx.fillStyle="#41484f"; ctx.beginPath(); ctx.moveTo(-18,-1); ctx.lineTo(-3,-10); ctx.lineTo(4,-3); ctx.lineTo(-11,5); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#6b4a2a"; ctx.fillRect(-14,13,28,6); ctx.fillStyle="#d0b36d"; ctx.fillRect(-2,13,6,6);
    // legs
    ctx.strokeStyle="#1e5a46"; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(-8,28); ctx.lineTo(-11+run*4,46); ctx.moveTo(8,28); ctx.lineTo(10-run*4,47); ctx.stroke();
    ctx.fillStyle="#3b2a20"; ctx.beginPath(); ctx.roundRect(-17+run*4,42,11,7,3); ctx.roundRect(5-run*4,43,11,7,3); ctx.fill();
    // arms
    ctx.strokeStyle="#1f684f"; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(-18,6); ctx.lineTo(-31,14+run*2); ctx.moveTo(18,5); ctx.lineTo(28,15-run*2); ctx.stroke();
    ctx.fillStyle="#c5c5b4"; ctx.beginPath(); ctx.arc(-31,15+run*2,4,0,Math.PI*2); ctx.arc(28,15-run*2,4,0,Math.PI*2); ctx.fill();
    // head
    ctx.fillStyle="#2c8565"; ctx.beginPath(); ctx.moveTo(-23,-12); ctx.quadraticCurveTo(-18,-34,2,-36); ctx.quadraticCurveTo(18,-35,24,-20); ctx.quadraticCurveTo(23,-5,9,0); ctx.lineTo(-8,0); ctx.quadraticCurveTo(-21,-2,-23,-12); ctx.closePath(); ctx.fill(); ctx.strokeStyle="#0d4a33"; ctx.lineWidth=4; ctx.stroke();
    // muzzle
    ctx.fillStyle="#c8c6b5"; ctx.beginPath(); ctx.moveTo(1,-14); ctx.quadraticCurveTo(14,-17,20,-9); ctx.quadraticCurveTo(18,0,8,1); ctx.quadraticCurveTo(-1,-2,1,-14); ctx.closePath(); ctx.fill();
    // horns / crest
    ctx.fillStyle="#d0b36d"; ctx.beginPath(); ctx.moveTo(-11,-28); ctx.lineTo(-7,-45); ctx.lineTo(0,-28); ctx.fill(); ctx.beginPath(); ctx.moveTo(1,-29); ctx.lineTo(8,-47); ctx.lineTo(11,-28); ctx.fill();
    ctx.fillStyle="#173e30"; ctx.beginPath(); ctx.moveTo(-17,-25); ctx.lineTo(-11,-36); ctx.lineTo(-6,-23); ctx.fill(); ctx.beginPath(); ctx.moveTo(9,-24); ctx.lineTo(15,-35); ctx.lineTo(18,-20); ctx.fill();
    // eyes, more serious
    ctx.fillStyle="#f2f7f8"; ctx.beginPath(); ctx.ellipse(-9,-17,4.8,3.8,-0.2,0,Math.PI*2); ctx.ellipse(2,-18,4.8,3.8,-0.2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#152d47"; ctx.beginPath(); ctx.arc(-8,-17,1.9,0,Math.PI*2); ctx.arc(3,-18,1.9,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#203727"; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-14,-22); ctx.lineTo(-5,-21); ctx.moveTo(-1,-23); ctx.lineTo(8,-22); ctx.stroke();
    // mouth / nostrils
    ctx.strokeStyle="#6d4b2c"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(6,-6); ctx.quadraticCurveTo(12,-3,18,-7); ctx.stroke();
    ctx.fillStyle="#6d4b2c"; ctx.beginPath(); ctx.arc(12,-11,1.4,0,Math.PI*2); ctx.arc(16,-10,1.4,0,Math.PI*2); ctx.fill();
    // subtle flame breath when jumping
    if(player.pose==="jump"){
      ctx.fillStyle="rgba(255,166,69,.78)"; ctx.beginPath(); ctx.moveTo(22,-9); ctx.lineTo(35,-5); ctx.lineTo(26,0); ctx.lineTo(40,4); ctx.lineTo(24,10); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawCastle(){
    ctx.save(); ctx.translate(castle.x,castle.y); const open=S.castleOpen; const w=currentWorld(); const body = w.key==='volcano' ? (open?'#e7b27b':'#996e5a') : w.key==='storm' ? (open?'#d7e5f8':'#94a7c0') : (open?'#dbe8f7':'#aebdd2'); const roof = w.key==='volcano' ? (open?'#b63d24':'#652117') : w.key==='storm' ? (open?'#6d8ddd':'#344d80') : (open?'#3b6fd5':'#344d80'); const door = w.key==='volcano' ? (open?'#ffda6a':'#3f1f10') : (open?'#ffd45e':'#27334f'); ctx.fillStyle=body; ctx.strokeStyle="#5b6d87"; ctx.lineWidth=4; ctx.fillRect(50,80,170,170);ctx.strokeRect(50,80,170,170); ctx.fillRect(10,45,70,205);ctx.strokeRect(10,45,70,205); ctx.fillRect(190,45,70,205);ctx.strokeRect(190,45,70,205); ctx.fillStyle=roof; tri(10,45,45,-25,80,45);tri(190,45,225,-25,260,45);tri(90,80,135,0,180,80); ctx.fillStyle=door; ctx.beginPath(); roundRectPath(108,138,54,112,25); ctx.fill(); if(open){ ctx.fillStyle= w.key==='volcano' ? 'rgba(255,142,77,.55)' : 'rgba(255,235,110,.55)'; ctx.beginPath();ctx.ellipse(135,190,78,130,0,0,Math.PI*2);ctx.fill(); } ctx.restore();
  }

  function tri(x1,y1,x2,y2,x3,y3){ ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();ctx.fill();ctx.stroke(); }
  function drawMiniCastle(x,y,s){ ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawCastleShape();ctx.restore(); }
  function drawCastleShape(){ ctx.fillStyle="#d5deec";ctx.fillRect(60,90,130,150);ctx.fillRect(15,60,60,180);ctx.fillRect(175,60,60,180);ctx.fillStyle="#3267bd";tri(15,60,45,0,75,60);tri(175,60,205,0,235,60);tri(85,90,125,20,165,90); }
  function drawPauseText(){ ctx.save();ctx.fillStyle="rgba(0,0,0,.28)";ctx.fillRect(0,0,S.width,S.height);ctx.fillStyle="#fff";ctx.font="bold 34px system-ui";ctx.textAlign="center";ctx.fillText("PAUSA",S.width/2,S.height/2);ctx.restore(); }

  function drawWorldTransition(){
    const a = Math.min(1, S.transitionTimer / 30);
    ctx.save();
    ctx.fillStyle = `rgba(9,18,38,${0.22 + 0.18*Math.min(1,S.transitionTimer/120)})`;
    ctx.fillRect(0,0,S.width,S.height);
    ctx.fillStyle = `rgba(255,255,255,${Math.min(1,0.55+a*0.45)})`;
    ctx.textAlign = "center";
    ctx.font = "700 24px system-ui";
    ctx.fillText("Nuevo mundo", S.width/2, S.height*0.34);
    ctx.font = "800 46px system-ui";
    ctx.fillText(S.transitionText || currentWorld().name, S.width/2, S.height*0.41);
    ctx.font = "600 20px system-ui";
    ctx.fillText(currentWorld().mission, S.width/2, S.height*0.48, S.width*0.74);
    ctx.restore();
  }
  function roundRectPath(x,y,w,h,r){ ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); }


  /* ---------------------------- Diagramas ----------------------------- */
  function renderDiagram(type, q){
    if(isInteractive3DType(type, q)) return renderGeo3DWidget(type, q);
    if(window.WolframDiagrams && typeof window.WolframDiagrams.diagramFor === 'function') {
      const wolframDiagram = window.WolframDiagrams.diagramFor(q, type);
      if(wolframDiagram) return wolframDiagram;
    }
    switch(type){
      case "field2d": return svgField2D(q);
      case "curveCircle2d": return svgCircleField(q);
      case "disk2d": return svgDisk2D(q);
      case "rectangle2d": return svgRectangle2D(q);
      case "ellipse2d": return svgEllipse2D(q);
      case "tri2d": return svgTri2D(q);
      case "jacobian2d": return svgJacobian2D(q);
      case "surfacePlane3d": return svgPlane3D(q);
      case "cylinder3d": return svgCylinder3D(q);
      case "sphere3d": return svgSphere3D(q);
      case "box3d": return svgBox3D(q);
      case "stokesDisk3d": return svgStokes3D(q);
      default:
        if((type||"").includes("3d") || (type||"").includes("surface") || (type||"").includes("sphere")) return svgPlane3D(q);
        return svgField2D(q);
    }
  }

  function svgShell(inner, mode, subtitle){
    const sub = subtitle || "Visualización matemática";
    return `<svg viewBox="0 0 520 340" role="img" aria-label="Gráfico matemático de alta calidad" class="hq-plot ${mode||'plot2d'}">
      <defs>
        <linearGradient id="plotBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcfdff"/><stop offset="1" stop-color="#eef4fb"/></linearGradient>
        <linearGradient id="plotBg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6fbff"/><stop offset="1" stop-color="#edf1f8"/></linearGradient>
        <linearGradient id="surfBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8eb0ff"/><stop offset="1" stop-color="#c77aea"/></linearGradient>
        <filter id="shadowPlot" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-opacity=".22"/></filter>
        <marker id="arrowBlue" markerWidth="10" markerHeight="10" refX="8.4" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#355f92"/></marker>
        <marker id="arrowRed" markerWidth="10" markerHeight="10" refX="8.4" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#ca463b"/></marker>
      </defs>
      <rect x="8" y="8" width="504" height="324" rx="22" fill="${(mode==='plot3d'?'url(#plotBg3)':'url(#plotBg)')}" stroke="#c8d5e6" stroke-width="2" filter="url(#shadowPlot)"/>
      <rect x="8" y="8" width="504" height="28" rx="22" fill="#f6f8fc" stroke="#d4dde9"/>
      <circle cx="28" cy="22" r="4.5" fill="#ff5f57"/><circle cx="44" cy="22" r="4.5" fill="#febc2e"/><circle cx="60" cy="22" r="4.5" fill="#28c840"/>
      <text x="86" y="25" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#53657d">${sub}</text>
      <rect x="16" y="48" width="34" height="238" rx="12" fill="#f3f6fa" stroke="#d8e2ee"/>
      <circle cx="33" cy="78" r="9" fill="#ffffff" stroke="#b4c3d6"/><path d="M28 78h10 M33 73v10" stroke="#6f86a4" stroke-width="1.8"/>
      <circle cx="33" cy="108" r="9" fill="#ffffff" stroke="#b4c3d6"/><path d="M28 108h10" stroke="#6f86a4" stroke-width="1.8"/>
      <circle cx="33" cy="138" r="9" fill="#ffffff" stroke="#b4c3d6"/><circle cx="33" cy="138" r="3" fill="#6f86a4"/>
      <rect x="70" y="48" width="424" height="250" rx="16" fill="#ffffff" stroke="#d6e0ea"/>
      ${inner}
      <rect x="98" y="305" width="200" height="16" rx="8" fill="#f5f8fb" stroke="#d6e0ea"/>
      <circle cx="116" cy="313" r="4" fill="#3e6fb2"/><text x="126" y="317" font-size="11" fill="#53657d">Vista interactiva tipo GeoGebra / Wolfram</text>
    </svg>`;
  }

  function grid2D(extra=''){
    let s='';
    for(let x=92;x<=462;x+=31) s += `<line x1="${x}" y1="66" x2="${x}" y2="280" stroke="#e7edf5" stroke-width="1"/>`;
    for(let y=66;y<=280;y+=26) s += `<line x1="92" y1="${y}" x2="462" y2="${y}" stroke="#e7edf5" stroke-width="1"/>`;
    s += `<line x1="92" y1="173" x2="462" y2="173" stroke="#1b2530" stroke-width="2.2" marker-end="url(#arrowBlue)"/>`;
    s += `<line x1="278" y1="280" x2="278" y2="66" stroke="#1b2530" stroke-width="2.2" marker-end="url(#arrowBlue)"/>`;
    for(let x=123;x<=431;x+=31) s += `<line x1="${x}" y1="169" x2="${x}" y2="177" stroke="#5f7187" stroke-width="1.5"/>`;
    for(let y=92;y<=254;y+=26) s += `<line x1="274" y1="${y}" x2="282" y2="${y}" stroke="#5f7187" stroke-width="1.5"/>`;
    s += `<text x="450" y="166" font-size="16" fill="#1b2530">x</text><text x="286" y="78" font-size="16" fill="#1b2530">y</text><text x="285" y="188" font-size="13" fill="#5f7187">0</text>`;
    return s + extra;
  }

  function fieldArrows(){
    let arrows='';
    for(let x=118;x<=438;x+=36){
      for(let y=88;y<=258;y+=28){
        const dx = -(y-173), dy=(x-278); const len=Math.hypot(dx,dy)||1;
        const ux=dx/len*12, uy=dy/len*12;
        arrows += `<line x1="${(x-ux).toFixed(1)}" y1="${(y-uy).toFixed(1)}" x2="${(x+ux).toFixed(1)}" y2="${(y+uy).toFixed(1)}" stroke="#486d99" stroke-width="1.8" marker-end="url(#arrowBlue)" opacity=".92"/>`;
      }
    }
    return arrows;
  }

  function svgField2D(){
    const inner = grid2D(fieldArrows() + `<circle cx="278" cy="173" r="80" fill="rgba(73,126,214,.07)" stroke="#255fb8" stroke-width="4"/><text x="392" y="96" font-size="14" fill="#284f86">Campo vectorial en ℝ²</text>`);
    return svgShell(inner, 'plot2d', 'Vector field plot');
  }

  function svgCircleField(){
    const inner = grid2D(fieldArrows() + `<circle cx="278" cy="173" r="92" fill="rgba(73,126,214,.08)" stroke="#255fb8" stroke-width="4"/><path d="M278 81 A92 92 0 1 1 277.8 81" fill="none" stroke="#ca463b" stroke-width="3" marker-end="url(#arrowRed)"/><text x="377" y="92" font-size="14" fill="#284f86">Curva C</text>`);
    return svgShell(inner, 'plot2d', 'Line integral / Green');
  }

  function svgDisk2D(){ const inner = grid2D(`<circle cx="278" cy="173" r="82" fill="rgba(64,133,223,.18)" stroke="#255fb8" stroke-width="4"/><text x="368" y="109" font-size="14" fill="#284f86">Disco D</text>`); return svgShell(inner,'plot2d','Region plot'); }
  function svgRectangle2D(){ const inner = grid2D(`<rect x="190" y="112" width="170" height="106" fill="rgba(64,133,223,.16)" stroke="#255fb8" stroke-width="4"/><text x="365" y="109" font-size="14" fill="#284f86">Rectángulo R</text>`); return svgShell(inner,'plot2d','Region plot'); }
  function svgEllipse2D(){ const inner = grid2D(`<ellipse cx="278" cy="173" rx="105" ry="64" fill="rgba(64,133,223,.16)" stroke="#255fb8" stroke-width="4"/><text x="383" y="106" font-size="14" fill="#284f86">Elipse E</text>`); return svgShell(inner,'plot2d','Implicit region'); }
  function svgTri2D(){ const inner = grid2D(`<polygon points="182,222 364,222 307,108" fill="rgba(64,133,223,.16)" stroke="#255fb8" stroke-width="4"/><text x="315" y="102" font-size="14" fill="#284f86">Triángulo T</text>`); return svgShell(inner,'plot2d','Polygon region'); }
  function svgJacobian2D(){
    let inner='';
    for(let x=104;x<=448;x+=34) inner += `<path d="M${x} 82 C${x+18} 130, ${x-16} 220, ${x} 266" fill="none" stroke="#7aa0d5" stroke-width="1.8"/>`;
    for(let y=84;y<=262;y+=30) inner += `<path d="M96 ${y} C180 ${y-25}, 350 ${y+22}, 454 ${y}" fill="none" stroke="#be83cf" stroke-width="1.8"/>`;
    inner += `<text x="106" y="72" font-size="14" fill="#284f86">Malla deformada / Jacobiano local</text>`;
    return svgShell(inner,'plot2d','Transformation view');
  }

  function axes3D(){
    return `<line x1="286" y1="246" x2="148" y2="276" stroke="#232323" stroke-width="2.3" marker-end="url(#arrowBlue)"/>
      <line x1="286" y1="246" x2="438" y2="260" stroke="#232323" stroke-width="2.3" marker-end="url(#arrowBlue)"/>
      <line x1="286" y1="246" x2="286" y2="84" stroke="#232323" stroke-width="2.3" marker-end="url(#arrowBlue)"/>
      <text x="135" y="286" font-size="16">x</text><text x="446" y="264" font-size="16">y</text><text x="292" y="79" font-size="16">z</text>`;
  }

  function meshSurface(path, xStart, yStart){
    let mesh='';
    for(let i=0;i<7;i++){ const y=yStart+i*18; mesh += `<path d="M${xStart} ${y} Q286 ${y-50} 414 ${y}" fill="none" stroke="rgba(35,58,115,.28)"/>`; }
    for(let i=0;i<7;i++){ const x=xStart+12+i*46; mesh += `<path d="M${x} ${yStart+2} Q${x+14} 176 ${x} 244" fill="none" stroke="rgba(120,33,150,.23)"/>`; }
    return mesh + path;
  }

  function svgPlane3D(){
    const surf = `<path d="M164 195 C202 126,370 126,408 195 C370 248,202 248,164 195Z" fill="url(#surfBlue)" opacity=".78" stroke="#173a73" stroke-width="3.2"/>`;
    const inner = axes3D() + meshSurface(surf,164,142) + `<text x="388" y="126" font-size="14" fill="#284f86">Superficie</text>`;
    return svgShell(inner,'plot3d','3D surface plot');
  }

  function svgCylinder3D(){
    const inner = axes3D() + `<ellipse cx="286" cy="130" rx="86" ry="28" fill="rgba(143,174,255,.72)" stroke="#173a73" stroke-width="4"/>
      <path d="M200 130 L200 228 M372 130 L372 228" stroke="#173a73" stroke-width="4"/>
      <ellipse cx="286" cy="228" rx="86" ry="28" fill="rgba(201,129,233,.58)" stroke="#173a73" stroke-width="4"/>
      <line x1="286" y1="130" x2="286" y2="228" stroke="#355f92" stroke-width="2.2" stroke-dasharray="6 5"/>
      <text x="394" y="111" font-size="14" fill="#284f86">Cilindro</text>`;
    return svgShell(inner,'plot3d','RegionPlot3D / Cylinder');
  }

  function svgSphere3D(){
    const inner = axes3D() + `<circle cx="286" cy="180" r="82" fill="url(#surfBlue)" opacity=".72" stroke="#173a73" stroke-width="3.2"/>
      <ellipse cx="286" cy="180" rx="82" ry="28" fill="none" stroke="rgba(23,58,115,.55)" stroke-width="2.2"/>
      <ellipse cx="286" cy="180" rx="28" ry="82" fill="none" stroke="rgba(23,58,115,.32)" stroke-width="2.2"/>
      <text x="389" y="110" font-size="14" fill="#284f86">Esfera</text>`;
    return svgShell(inner,'plot3d','3D sphere');
  }

  function svgBox3D(){
    const inner = axes3D() + `<polygon points="206,136 330,136 380,172 256,172" fill="rgba(145,183,255,.75)" stroke="#173a73" stroke-width="3"/>
      <polygon points="206,136 256,172 256,254 206,216" fill="rgba(112,145,214,.85)" stroke="#173a73" stroke-width="3"/>
      <polygon points="256,172 380,172 380,254 256,254" fill="rgba(188,105,235,.55)" stroke="#173a73" stroke-width="3"/>
      <text x="390" y="167" font-size="14" fill="#284f86">Caja</text>`;
    return svgShell(inner,'plot3d','3D box region');
  }

  function svgStokes3D(){
    const inner = axes3D() + `<path d="M170 200 C214 158,358 158,402 200 C358 238,214 238,170 200Z" fill="url(#surfBlue)" opacity=".72" stroke="#173a73" stroke-width="3.2"/>
      <path d="M186 198 C232 171,342 171,386 198" fill="none" stroke="#ca463b" stroke-width="3" marker-end="url(#arrowRed)"/>
      <line x1="286" y1="200" x2="254" y2="118" stroke="#355f92" stroke-width="3" marker-end="url(#arrowBlue)"/>
      <text x="390" y="191" font-size="14" fill="#284f86">∂S</text><text x="242" y="112" font-size="14" fill="#284f86">n̂</text>`;
    return svgShell(inner,'plot3d','Stokes / oriented surface');
  }




  function isInteractive3DType(type, q){
    const t = String(type || q?.diagram || q?.topic || '');
    return ['surfacePlane3d','cylinder3d','sphere3d','box3d','stokesDisk3d'].includes(t) || ['superficies','stokes','divergencia','volumes','tripleSetup','tripleEval','regions3d','changeVariable'].includes(String(q?.topic||''));
  }

  function escHtml(s){
    return String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

  function parse3DParams(type, q){
    const raw = String(q?.statement || q?.title || '');
    const clean = raw.replace(/\\/g,'').replace(/\s+/g,'');
    let m;
    if(type === 'cylinder3d' || /x\^2\+y\^2[≤<=]/.test(clean)){
      let r = 2, h = 5;
      m = clean.match(/x\^2\+y\^2(?:≤|<=)(\d+(?:\.\d+)?)/);
      if(m) r = Math.sqrt(Number(m[1]));
      m = clean.match(/0(?:≤|<=)z(?:≤|<=)(\d+(?:\.\d+)?)/);
      if(m) h = Number(m[1]);
      return {kind:'cylinder', R:r, h:h, chips:[`radio ${fmtNum(r)}`, `altura ${fmtNum(h)}`, 'ejes numerados']};
    }
    if(type === 'sphere3d' || /x\^2\+y\^2\+z\^2[≤<=]/.test(clean)){
      let r = 3;
      m = clean.match(/x\^2\+y\^2\+z\^2(?:≤|<=)(\d+(?:\.\d+)?)/);
      if(m) r = Math.sqrt(Number(m[1]));
      return {kind:'sphere', R:r, chips:[`radio ${fmtNum(r)}`, 'superficie cerrada', 'ejes numerados']};
    }
    if(type === 'box3d'){
      return {kind:'box', a:2, b:2.4, c:1.8, chips:['prisma rectangular', 'caras visibles', 'ejes numerados']};
    }
    if(type === 'stokesDisk3d' || String(q?.topic||'')==='stokes'){
      return {kind:'disk', R:2.2, chips:['curva frontera', 'normal n̂', 'orientación positiva']};
    }
    return {kind:'surface', R:2.6, chips:['superficie 3D', 'malla interactiva', 'ejes numerados']};
  }

  function fmtNum(v){ return Math.abs(v-Math.round(v)) < 1e-8 ? String(Math.round(v)) : Number(v).toFixed(2).replace(/\.00$/,''); }

  function renderGeo3DWidget(type, q){
    const info = parse3DParams(type, q);
    const chips = (info.chips || []).map(c => `<span class="vizChip">${escHtml(c)}</span>`).join('');
    return `<div class="viz3d-card compact">
      <div class="viz3d-topbar">
        <div class="viz3d-title mini">Vista 3D tipo GeoGebra</div>
        <div class="viz3d-legend compact">${chips}</div>
      </div>
      <div class="viz3d-panel big">
        <canvas class="viz3d-canvas" data-kind="${info.kind}" data-r="${info.R||''}" data-h="${info.h||''}" data-a="${info.a||''}" data-b="${info.b||''}" data-c="${info.c||''}" width="920" height="560"></canvas>
        <div class="viz3d-controls">
          <button type="button" data-rot="left">⟲ Girar</button>
          <button type="button" data-rot="right">Girar ⟳</button>
          <button type="button" data-rot="up">Inclinar ↑</button>
          <button type="button" data-rot="down">Inclinar ↓</button>
          <button type="button" data-rot="zoomIn">＋ Zoom</button>
          <button type="button" data-rot="zoomOut">－ Zoom</button>
          <button type="button" data-rot="pause">⏸ Pausar</button>
        </div>
      </div>
    </div>`;
  }

  function initDiagramWidgets(){
    document.querySelectorAll('.viz3d-canvas').forEach(canvas => {
      if(canvas.dataset.ready) return;
      canvas.dataset.ready = '1';
      const state = {ax:-0.58, ay:0.82, auto:true, dragging:false, lx:0, ly:0, zoom:1};
      const draw = () => drawGeo3D(canvas, state);
      const loop = () => {
        if(!document.body.contains(canvas)) return;
        if(state.auto && !state.dragging){ state.ay += 0.006; draw(); }
        state._raf = requestAnimationFrame(loop);
      };
      canvas.addEventListener('pointerdown', e=>{ state.dragging=true; state.lx=e.clientX; state.ly=e.clientY; canvas.setPointerCapture?.(e.pointerId); draw(); });
      canvas.addEventListener('pointermove', e=>{ if(!state.dragging) return; state.ay += (e.clientX-state.lx)*0.010; state.ax += (e.clientY-state.ly)*0.010; state.lx=e.clientX; state.ly=e.clientY; draw(); });
      canvas.addEventListener('wheel', e=>{ e.preventDefault(); const factor = e.deltaY < 0 ? 1.08 : 0.92; state.zoom = Math.max(0.65, Math.min(2.5, state.zoom * factor)); draw(); }, {passive:false});
      const stop=()=>{ state.dragging=false; };
      canvas.addEventListener('pointerup', stop); canvas.addEventListener('pointercancel', stop); canvas.addEventListener('pointerleave', stop);
      canvas.parentElement.querySelectorAll('[data-rot]').forEach(btn=>btn.addEventListener('click',()=>{
        const r=btn.dataset.rot;
        if(r==='left') state.ay -= 0.24;
        if(r==='right') state.ay += 0.24;
        if(r==='up') state.ax -= 0.18;
        if(r==='down') state.ax += 0.18;
        if(r==='zoomIn') state.zoom = Math.min(2.5, state.zoom * 1.12);
        if(r==='zoomOut') state.zoom = Math.max(0.65, state.zoom / 1.12);
        if(r==='pause'){ state.auto = !state.auto; btn.textContent = state.auto ? '⏸ Pausar' : '▶ Reanudar'; }
        draw();
      }));
      draw(); loop();
    });
  }

  function drawGeo3D(canvas, st){
    const c = canvas.getContext('2d'); const W = canvas.width, H = canvas.height;
    c.clearRect(0,0,W,H);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';

    c.fillStyle='#f4f6fb'; c.fillRect(0,0,W,H);
    c.fillStyle='#ffffff'; c.strokeStyle='#c9d5e3'; c.lineWidth=2; roundRectCtx(c,18,18,W-36,H-36,22); c.fill(); c.stroke();
    c.fillStyle='#eef2f7'; c.strokeStyle='#d4deea'; roundRectCtx(c,18,18,W-36,36,18); c.fill(); c.stroke();
    [['#ea4335',42],['#fbbc05',64],['#34a853',86]].forEach(([col,x])=>{ c.fillStyle=col; c.beginPath(); c.arc(x,36,6,0,Math.PI*2); c.fill(); });
    c.fillStyle='#5a6e8f'; c.font='26px Segoe UI'; c.fillText(labelForKind(canvas.dataset.kind), 122, 41);

    c.fillStyle='#edf1f6'; c.strokeStyle='#d4deea'; roundRectCtx(c,30,84,46,H-172,18); c.fill(); c.stroke();
    drawToolButton(c,53,126,'+'); drawToolButton(c,53,172,'−'); drawToolButton(c,53,218,'•');

    const viewport = {x:102, y:82, w:W-142, h:H-154};
    c.fillStyle='#fbfbfc'; c.strokeStyle='#d6e0ea'; roundRectCtx(c,viewport.x,viewport.y,viewport.w,viewport.h,26); c.fill(); c.stroke();
    drawViewportGrid(c, viewport.x+12, viewport.y+12, viewport.w-24, viewport.h-54);

    const kind=canvas.dataset.kind;
    const params = {
      kind,
      R: Number(canvas.dataset.r)||2,
      h: Number(canvas.dataset.h)||5,
      a: Number(canvas.dataset.a)||2,
      b: Number(canvas.dataset.b)||2.4,
      c: Number(canvas.dataset.c)||1.8
    };
    const proj = makeProjector(st, viewport, params);
    drawAxes3D(c, proj, params);
    if(kind==='cylinder') drawCylinder3D(c, proj, params.R, params.h);
    else if(kind==='sphere') drawSphere3D(c, proj, params.R);
    else if(kind==='box') drawBox3D(c, proj, params.a, params.b, params.c);
    else if(kind==='disk') drawDisk3D(c, proj, params.R);
    else drawSurface3D(c, proj, params.R);

    const pillW = Math.min(420, viewport.w-110);
    c.fillStyle='#f4f7fb'; c.strokeStyle='#d6e0ea'; roundRectCtx(c,viewport.x+viewport.w-pillW-18, viewport.y+viewport.h-36, pillW, 22, 11); c.fill(); c.stroke();
    c.fillStyle='#3f6fb3'; c.beginPath(); c.arc(viewport.x+viewport.w-pillW+8, viewport.y+viewport.h-25,5,0,Math.PI*2); c.fill();
    c.fillStyle='#5a6e8f'; c.font='23px Segoe UI'; c.fillText('Vista interactiva tipo GeoGebra / Wolfram · zoom '+st.zoom.toFixed(2)+'x', viewport.x+viewport.w-pillW+20, viewport.y+viewport.h-19);
  }

  function labelForKind(kind){ return ({cylinder:'3D cylinder',sphere:'3D sphere',box:'3D box',disk:'3D disk',surface:'3D surface'})[kind] || '3D view'; }
  function roundRectCtx(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r); c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h); c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r); c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y); c.closePath(); }
  function drawToolButton(c,x,y,txt){ c.fillStyle='#fff'; c.strokeStyle='#b7c5d8'; c.lineWidth=1.5; c.beginPath(); c.arc(x,y,15,0,Math.PI*2); c.fill(); c.stroke(); c.fillStyle='#7590b3'; c.font='bold 22px Segoe UI'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt,x,y-1); c.textAlign='start'; c.textBaseline='alphabetic'; }
  function drawViewportGrid(c,x,y,w,h){ c.strokeStyle='rgba(174,190,212,.24)'; c.lineWidth=1; for(let i=0;i<=10;i++){ let xx=x+i*w/10; c.beginPath(); c.moveTo(xx,y); c.lineTo(xx,y+h); c.stroke(); } for(let j=0;j<=7;j++){ let yy=y+j*h/7; c.beginPath(); c.moveTo(x,yy); c.lineTo(x+w,yy); c.stroke(); } }

  function rotatePoint(pt, ax, ay){
    let [x,y,z]=pt;
    const cy=Math.cos(ay), sy=Math.sin(ay), cx=Math.cos(ax), sx=Math.sin(ax);
    const x1=x*cy + z*sy;
    const z1=-x*sy + z*cy;
    const y1=y*cx - z1*sx;
    const z2=y*sx + z1*cx;
    return {x:x1,y:y1,z:z2};
  }

  function axisSize(params){
    if(params.kind==='cylinder') return Math.max(params.R*1.3, params.h*0.6, 2.8);
    if(params.kind==='sphere') return Math.max(params.R*1.3, 2.8);
    if(params.kind==='box') return Math.max(params.a, params.b, params.c)*1.35;
    if(params.kind==='disk') return Math.max(params.R*1.5, 2.8);
    return Math.max(params.R*1.35, 2.8);
  }

  function getModelSamples(params){
    const pts=[];
    const push = p => pts.push(p);
    const N = 72;
    if(params.kind==='cylinder'){
      for(let i=0;i<=N;i++){ const t=2*Math.PI*i/N, x=params.R*Math.cos(t), z=params.R*Math.sin(t); push([x,0,z]); push([x,params.h,z]); }
    } else if(params.kind==='sphere'){
      for(let j=0;j<=10;j++){ const phi=-Math.PI/2 + j*Math.PI/10; const rr=params.R*Math.cos(phi), yy=params.R*Math.sin(phi); for(let i=0;i<=N;i++){ const t=2*Math.PI*i/N; push([rr*Math.cos(t),yy,rr*Math.sin(t)]); } }
    } else if(params.kind==='box'){
      [[-params.a,0,-params.b],[params.a,0,-params.b],[params.a,0,params.b],[-params.a,0,params.b],[-params.a,params.c,-params.b],[params.a,params.c,-params.b],[params.a,params.c,params.b],[-params.a,params.c,params.b]].forEach(push);
    } else if(params.kind==='disk'){
      for(let i=0;i<=N;i++){ const t=2*Math.PI*i/N; push([params.R*Math.cos(t),0,params.R*Math.sin(t)]); }
      push([0,2.2,0]);
    } else {
      for(let i=0;i<=16;i++){ const rr=params.R*i/16; for(let j=0;j<=N;j++){ const t=2*Math.PI*j/N; const x=rr*Math.cos(t), z=rr*Math.sin(t), y=1.8 - 1.6*(x*x+z*z)/(params.R*params.R); push([x,y,z]); } }
    }
    const a = axisSize(params);
    [[0,0,0],[a,0,0],[0,0,a],[0,a,0]].forEach(push);
    return pts;
  }

  function makeProjector(st, viewport, params){
    const samples = getModelSamples(params).map(p=>rotatePoint(p, st.ax, st.ay));
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const p of samples){ if(p.x<minX) minX=p.x; if(p.x>maxX) maxX=p.x; if(p.y<minY) minY=p.y; if(p.y>maxY) maxY=p.y; }
    const modelW = Math.max(1e-6, maxX-minX), modelH = Math.max(1e-6, maxY-minY);
    const usableW = viewport.w*0.82, usableH = viewport.h*0.72;
    const scale = Math.min(usableW/modelW, usableH/modelH) * st.zoom;
    const cx = viewport.x + viewport.w/2 - (minX+maxX)*0.5*scale;
    const cy = viewport.y + viewport.h/2 + (minY+maxY)*0.5*scale - 8;
    return pt => { const r=rotatePoint(pt, st.ax, st.ay); return {x:cx + r.x*scale, y:cy - r.y*scale, z:r.z}; };
  }

  function drawLine3D(c,p,q,col='#243f90',lw=2){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(q.x,q.y); c.stroke(); }
  function drawAxes3D(c, proj, params){
    const a = axisSize(params), O=proj([0,0,0]), X=proj([a,0,0]), Y=proj([0,0,a]), Z=proj([0,a,0]);
    drawLine3D(c,O,X,'#1f1f1f',2.2); drawLine3D(c,O,Y,'#1f1f1f',2.2); drawLine3D(c,O,Z,'#1f1f1f',2.2);
    drawArrowHead(c,O,X,'#315f98'); drawArrowHead(c,O,Y,'#315f98'); drawArrowHead(c,O,Z,'#315f98');
    c.fillStyle='#111827'; c.font='bold 18px Georgia'; c.fillText('x', X.x+6, X.y+2); c.fillText('y', Y.x+6, Y.y+2); c.fillText('z', Z.x+6, Z.y+2); c.fillText('0', O.x+5, O.y-4);
    [1,2].forEach(t=>{ const px=proj([t,0,0]); const py=proj([0,0,t]); const pz=proj([0,t,0]); c.fillStyle='#203768'; c.font='14px Georgia'; c.fillText(String(t), px.x+2, px.y+16); c.fillText(String(t), py.x+2, py.y+16); c.fillText(String(t), pz.x+6, pz.y+4); c.beginPath(); c.arc(px.x,px.y,3,0,Math.PI*2); c.arc(py.x,py.y,3,0,Math.PI*2); c.arc(pz.x,pz.y,3,0,Math.PI*2); c.fill(); });
  }
  function drawArrowHead(c,p,q,col){ const ang=Math.atan2(q.y-p.y,q.x-p.x), hl=14, hw=7; c.fillStyle=col; c.beginPath(); c.moveTo(q.x,q.y); c.lineTo(q.x-hl*Math.cos(ang)+hw*Math.sin(ang), q.y-hl*Math.sin(ang)-hw*Math.cos(ang)); c.lineTo(q.x-hl*Math.cos(ang)-hw*Math.sin(ang), q.y-hl*Math.sin(ang)+hw*Math.cos(ang)); c.closePath(); c.fill(); }

  function depthSortPolys(polys){ return polys.sort((a,b)=>a.depth-b.depth); }
  function polyDepth(pts){ return pts.reduce((s,p)=>s+p.z,0)/pts.length; }
  function fillPoly(c, pts, fill, stroke, lw=2){ c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); if(fill){ c.fillStyle=fill; c.fill(); } if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw; c.stroke(); } }
  function strokePath(c, pts, col, lw, fill){ if(fill) fillPoly(c, pts, fill, null, 0); c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.stroke(); }
  function strokeLoop(c, pts, col, lw){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); c.stroke(); }
  function fillLoop(c, pts, fill){ c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); c.fillStyle=fill; c.fill(); }
  function fillFace(c, verts, face){ const [a,b,c1,d,fill]=face; fillPoly(c, [verts[a],verts[b],verts[c1],verts[d]], fill, '#325da8', 2.3); }

  function drawCylinder3D(c, proj, R, h){
    const N=84, top=[], bot=[];
    for(let i=0;i<=N;i++){ const t=2*Math.PI*i/N, x=R*Math.cos(t), z=R*Math.sin(t); top.push(proj([x,h,z])); bot.push(proj([x,0,z])); }
    const quads=[];
    for(let i=0;i<N;i++){
      const t1=2*Math.PI*i/N, t2=2*Math.PI*(i+1)/N;
      const p1=proj([R*Math.cos(t1),0,R*Math.sin(t1)]), p2=proj([R*Math.cos(t2),0,R*Math.sin(t2)]), p3=proj([R*Math.cos(t2),h,R*Math.sin(t2)]), p4=proj([R*Math.cos(t1),h,R*Math.sin(t1)]);
      quads.push({pts:[p1,p2,p3,p4], depth:polyDepth([p1,p2,p3,p4]), fill:(i%2===0?'rgba(136,171,255,.18)':'rgba(121,153,230,.12)')});
    }
    depthSortPolys(quads).forEach(q=>fillPoly(c,q.pts,q.fill,'rgba(64,108,194,.65)',1.5));
    fillLoop(c, bot, 'rgba(206,155,229,.38)');
    fillLoop(c, top, 'rgba(170,189,245,.52)');
    strokeLoop(c, bot, '#355fb0', 3); strokeLoop(c, top, '#355fb0', 3);
    for(let k=0;k<16;k++){ const t=2*Math.PI*k/16; drawLine3D(c, proj([R*Math.cos(t),0,R*Math.sin(t)]), proj([R*Math.cos(t),h,R*Math.sin(t)]), 'rgba(64,108,194,.72)', 1.4); }
    c.fillStyle='#274e8e'; c.font='bold 16px Georgia'; const p=proj([R+0.45,h*0.92,0]); c.fillText('Cilindro', p.x+6, p.y);
  }

  function drawSphere3D(c, proj, R){
    const latBands=[]; const longBands=[];
    for(let lat=-4; lat<=4; lat++){
      const phi=lat*Math.PI/12; const rr=R*Math.cos(phi), yy=R*Math.sin(phi), pts=[];
      for(let i=0;i<=120;i++){ const t=2*Math.PI*i/120; pts.push(proj([rr*Math.cos(t),yy,rr*Math.sin(t)])); }
      latBands.push({pts, depth:polyDepth(pts), fill: lat===0 ? 'rgba(194,161,231,.26)' : null});
    }
    latBands.forEach(b=>strokePath(c,b.pts,'rgba(95,113,174,.85)', b.fill?2.5:1.8, b.fill));
    for(let lon=0; lon<6; lon++){
      const th=lon*Math.PI/6, pts=[];
      for(let i=0;i<=100;i++){ const t=-Math.PI/2 + Math.PI*i/100; pts.push(proj([R*Math.cos(t)*Math.cos(th), R*Math.sin(t), R*Math.cos(t)*Math.sin(th)])); }
      longBands.push({pts, depth:polyDepth(pts)});
    }
    longBands.forEach(b=>strokePath(c,b.pts,'rgba(104,117,184,.72)', 1.5));
    c.fillStyle='#274e8e'; c.font='bold 16px Georgia'; const p=proj([R*1.18,R*0.98,0]); c.fillText('Esfera', p.x+8, p.y);
  }

  function drawBox3D(c, proj, a,b,h){
    const verts=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-a,h,-b],[a,h,-b],[a,h,b],[-a,h,b]].map(proj);
    const faces=[[0,1,2,3,'rgba(140,173,242,.38)'],[4,5,6,7,'rgba(196,145,228,.34)'],[1,2,6,5,'rgba(126,155,220,.28)'],[0,1,5,4,'rgba(92,138,215,.22)'],[2,3,7,6,'rgba(175,121,223,.22)']];
    faces.forEach(f=>fillFace(c, verts, f));
    [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>drawLine3D(c,verts[i],verts[j],'#325da8',2.3));
    c.fillStyle='#274e8e'; c.font='bold 16px Georgia'; c.fillText('Prisma', verts[6].x+8, verts[6].y);
  }

  function drawDisk3D(c, proj, R){
    const pts=[]; for(let i=0;i<=100;i++){ const t=2*Math.PI*i/100; pts.push(proj([R*Math.cos(t),0,R*Math.sin(t)])); }
    fillLoop(c, pts, 'rgba(189,137,230,.42)'); strokeLoop(c, pts, '#2b57a5', 3);
    const np=proj([0,2.2,0]), O=proj([0,0,0]); drawLine3D(c,O,np,'#335f99',3); drawArrowHead(c,O,np,'#335f99');
    c.fillStyle='#274e8e'; c.font='bold 16px Georgia'; c.fillText('∂S', pts[12].x+12, pts[12].y); c.fillText('n̂', np.x+8, np.y-4);
  }

  function drawSurface3D(c, proj, R){
    const cols=[]; for(let i=0;i<=14;i++){ const rr=R*i/14; const pts=[]; for(let j=0;j<=90;j++){ const t=2*Math.PI*j/90; const x=rr*Math.cos(t), z=rr*Math.sin(t), y=1.8 - 1.6*(x*x+z*z)/(R*R); pts.push(proj([x,y,z])); } cols.push(pts); }
    cols.forEach((pts,idx)=>strokePath(c, pts, idx===14 ? '#315fa4' : 'rgba(86,112,185,.72)', idx===14?2.6:1.2, idx===10 ? 'rgba(194,161,231,.18)' : null));
    for(let k=0;k<18;k++){ const th=2*Math.PI*k/18; const pts=[]; for(let i=0;i<=14;i++){ const rr=R*i/14; const x=rr*Math.cos(th), z=rr*Math.sin(th), y=1.8 - 1.6*(x*x+z*z)/(R*R); pts.push(proj([x,y,z])); } strokePath(c, pts, 'rgba(139,105,206,.55)', 1.15); }
    c.fillStyle='#274e8e'; c.font='bold 16px Georgia'; const p=proj([R*0.9,1.5,0]); c.fillText('Superficie', p.x+8,p.y); }


  function fallbackQuestions(){
    return [{
      id:"fallback1",topic:"linea",difficulty:"medio",type:"choice",
      title:"Integral de línea",
      statement:"Sea \\(\\vec F(x,y)=\\langle -y,x\\rangle\\) y \\(C:x^2+y^2=4\\) antihoraria. Calcule \\(\\oint_C \\vec F\\cdot d\\vec r\\).",
      options:["\\(8\\pi\\)","\\(4\\pi\\)","\\(0\\)","\\(2\\pi\\)"],answer:0,
      hints:["Use Green o parametrice la circunferencia de radio 2.","En Green, calcule Q_x-P_y.","El área del disco de radio 2 es 4π."],
      feedbackCorrect:"Correcto: el integrando por Green es \\(Q_x-P_y=2\\), y el área es \\(4\\pi\\), por tanto da \\(8\\pi\\).",
      feedbackWrong:"No. Por Green, \\(Q_x-P_y=1-(-1)=2\\); el disco tiene área \\(4\\pi\\), así que la integral es \\(8\\pi\\).",
      diagram:"field2d"
    }];
  }



  const MAX_SECURITY_BLOCKS = 5;
  let lastSecurityBlockAt = 0;
  function teacherPasswordNow(){
    const d = new Date();
    const hh = String(d.getHours()).padStart(2,'0');
    const mm = String(d.getMinutes()).padStart(2,'0');
    return `${hh}${mm}`;
  }
  function teacherPasswordMatches(v=''){
    const raw = String(v || '').trim();
    const compact = raw.replace(/\D/g,'');
    const hhmm = teacherPasswordNow();
    const colon = `${hhmm.slice(0,2)}:${hhmm.slice(2)}`;
    return compact === hhmm || raw === colon;
  }
  function securityActive(){ return S.started && !S.gameFinished && !S.quizZeroed; }
  function ensureSecurityGate(){
    let gate = $('securityGate');
    if(gate) return gate;
    gate = document.createElement('section');
    gate.id = 'securityGate';
    gate.className = 'securityGate hidden';
    gate.innerHTML = `<div class="securityCard"><div class="lockMark">🔒</div><h2>Bloqueo de seguridad</h2><p id="securityBlockReason">Acción no permitida.</p><div class="securityCounter">Bloqueos: <b id="securityBlockCounter">0/5</b></div><p>Pantalla completa obligatoria. Solo el docente puede reactivar la partida.</p><label>Contraseña docente <strong>****</strong><input id="securityTeacherPass" type="password" inputmode="numeric" autocomplete="off" placeholder="Contraseña docente" /></label><small id="securityPassMsg"></small><button id="securityReturnBtn" class="primaryBtn" type="button">Continuar</button></div>`;
    document.body.appendChild(gate);
    const pass = gate.querySelector('#securityTeacherPass');
    const msg = gate.querySelector('#securityPassMsg');
    const tryRestore = async ()=>{
      if(!teacherPasswordMatches(pass ? pass.value : '')){
        if(msg) msg.textContent = 'Contraseña incorrecta.';
        if(pass){ pass.focus(); pass.select(); }
        return;
      }
      if(msg) msg.textContent = 'Validando...';
      await requestFullscreen();
      gate.classList.add('hidden');
      S.securityOpen = false;
      if(pass) pass.value = '';
      if(msg) msg.textContent = '';
      S.paused = S.modal ? true : false;
      updateHUD();
    };
    gate.querySelector('#securityReturnBtn').addEventListener('click', tryRestore);
    if(pass) pass.addEventListener('keydown', ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); tryRestore(); } });
    return gate;
  }
  function updateSecurityCounters(){
    const n = S.blockCount || 0;
    if($('securityBlockCounter')) $('securityBlockCounter').textContent = `${n}/5`;
    if($('hudBlocks')) $('hudBlocks').textContent = `${n}/5`;
  }
  function showSecurityWarning(reason){
    const gate = ensureSecurityGate();
    if($('securityBlockReason')) $('securityBlockReason').textContent = reason;
    if($('securityTeacherPass')) $('securityTeacherPass').value = '';
    if($('securityPassMsg')) $('securityPassMsg').textContent = '';
    updateSecurityCounters();
    gate.classList.remove('hidden');
    S.securityOpen = true;
    S.paused = true;
    setTimeout(()=>{ if($('securityTeacherPass')) $('securityTeacherPass').focus(); }, 80);
  }
  function zeroQuizForBlocks(reason){
    if(S.quizZeroed) return;
    S.quizZeroed = true;
    S.blockCount = MAX_SECURITY_BLOCKS;
    S.score = 0;
    S.lastBlockReason = reason;
    updateSecurityCounters();
    toast('Nota cero por acumular 5 bloqueos de seguridad.');
    finishGame(false);
  }
  function registerSecurityBlock(reason){
    if(!securityActive()) return;
    const gate = $('securityGate');
    if(gate && !gate.classList.contains('hidden')) return;
    const now = Date.now();
    if(now - lastSecurityBlockAt < 2200) return;
    lastSecurityBlockAt = now;
    S.blockCount = (S.blockCount || 0) + 1;
    S.lastBlockReason = reason;
    updateSecurityCounters();
    if(S.blockCount >= MAX_SECURITY_BLOCKS){ zeroQuizForBlocks(reason); return; }
    showSecurityWarning(reason);
  }
  function teacherFinishPrompt(){
    if(!S.started || S.gameFinished){ finishGame(false); return; }
    const entered = prompt('Finalización docente. Ingrese contraseña docente:');
    if(teacherPasswordMatches(entered)) finishGame(false);
    else toast('Contraseña docente incorrecta. La partida continúa.');
  }

  function bind(){
    window.addEventListener("resize", resize);
    document.addEventListener("keydown", e=>{ S.keys[e.key]=true; if([" ","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) e.preventDefault(); }, {passive:false});
    document.addEventListener("keyup", e=>{S.keys[e.key]=false;});

    $("startBtn").onclick=()=>startGame(true);
    $("practiceBtn").onclick=()=>startGame(false);
    $("fsBtn").onclick=()=>requestFullscreen();
    $("finishBtn").onclick=teacherFinishPrompt;
    $("hintBtn").onclick=revealHint;
    $("continueBtn").onclick=closeChallenge;
    $("integerCheck").onclick=()=>checkIntegerAnswer();
    $("integerInput").addEventListener("keydown", e=>{ if(e.key==="Enter"){ e.preventDefault(); checkIntegerAnswer(); } });
    document.addEventListener("click", e=>{ if(e.target && e.target.id === "integerCheck"){ e.preventDefault(); checkIntegerAnswer(); } }, true);
    $("closeQuestionBtn").onclick=()=>{ toast("Responde y luego presiona continuar."); };
    $("restartBtn").onclick=restart;
    $("downloadReportBtn").onclick=downloadReport;

    bindTouch("touchLeft","touchLeft"); bindTouch("touchRight","touchRight"); bindTouch("touchJump","touchJump"); bindTouch("touchDown","touchDown");

    document.addEventListener("fullscreenchange",()=>{ if(securityActive() && !document.fullscreenElement){ registerSecurityBlock('Saliste de pantalla completa.'); } }, true);
    document.addEventListener("visibilitychange",()=>{ if(securityActive() && document.hidden){ registerSecurityBlock('Cambiaste de pestaña o minimizaste el navegador.'); } }, true);
  }

  function bindTouch(id,key){
    const b=$(id); if(!b) return;
    const down=e=>{e.preventDefault();S[key]=true;};
    const up=e=>{e.preventDefault();S[key]=false;};
    b.addEventListener("pointerdown",down,{passive:false});
    b.addEventListener("pointerup",up,{passive:false});
    b.addEventListener("pointercancel",up,{passive:false});
    b.addEventListener("pointerleave",up,{passive:false});
    b.addEventListener("touchstart",down,{passive:false});
    b.addEventListener("touchend",up,{passive:false});
  }
  function init(){ try{ if(window.SCORM && window.SCORM.init) window.SCORM.init(); }catch(e){} resize(); bind(); updateHUD(); tick(); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

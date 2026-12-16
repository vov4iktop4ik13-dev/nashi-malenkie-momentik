(()=>{
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const W=960,H=540,GROUND=454,WORLD=7200,PLAYER_W=36,PLAYER_H=54;
const sprite=new Image();sprite.src="sprites/characters.png";
const names=["ЯНВАРЬ","ФЕВРАЛЬ","МАРТ","АПРЕЛЬ","МАЙ","ИЮНЬ","ИЮЛЬ","АВГУСТ","СЕНТЯБРЬ","ОКТЯБРЬ","НОЯБРЬ","ДЕКАБРЬ"];
const chapters=[
["Самое начало","У каждой большой истории есть начало. И я счастлив, что моя история — с тобой."],
["Зимние улыбки","Даже в самый холодный день рядом с тобой становится тепло."],
["Наши улыбки","Пусть таких моментов, от которых хочется смеяться, будет ещё очень-очень много."],
["Весенние прогулки","Мир просыпается, дни становятся длиннее, а рядом всегда есть родной человек."],
["Маленькие приключения","Каждая прогулка и поездка становится особенной, когда мы вместе."],
["Время мечтать","Спасибо, что поддерживаешь, веришь и помогаешь идти вперёд."],
["Тёплые дни","Сохраним здесь один из тех дней, которые хочется переживать снова."],
["Лето вместе","Самые простые моменты иногда оказываются самыми яркими."],
["Новые истории","В каждом новом дне можно найти что-то хорошее — особенно вместе."],
["Уютные вечера","Дом — это не стены. Это тепло, забота и люди, которых любишь."],
["Первые снежинки","Пусть впереди будет ещё много уютных вечеров и счастливых историй."],
["Самое главное","Впереди ещё много глав. И я хочу пройти их вместе с тобой."]
];
const checkpoints=Array.from({length:12},(_,i)=>380+i*565);
const worldNames=["СНЕЖНЫЙ ЛЕС","ПРЯНИЧНАЯ ДЕРЕВНЯ","ГОРА СЕВЕРНОГО СИЯНИЯ"];
const platforms=[[0,GROUND,760,100],[840,GROUND-55,190,18],[1090,GROUND,460,100],[1600,GROUND-72,180,18],[1840,GROUND,480,100],[2350,GROUND-58,180,18],[2590,GROUND,470,100],[3100,GROUND-72,190,18],[3350,GROUND,480,100],[3870,GROUND-60,180,18],[4110,GROUND,470,100],[4620,GROUND-76,180,18],[4860,GROUND,480,100],[5370,GROUND-58,180,18],[5610,GROUND,470,100],[6120,GROUND-75,190,18],[6380,GROUND,820,100],
[250,365,120,15],[565,310,125,15],[1010,350,125,15],[1350,300,125,15],[1730,345,125,15],[2160,350,120,15],[2780,340,125,15],[3000,295,125,15],[3560,350,125,15],[3800,300,125,15],[4320,340,125,15],[4540,290,125,15],[5080,350,125,15],[5310,300,125,15],[5840,345,125,15],[6070,290,125,15]];
const stars=Array.from({length:85},(_,i)=>({x:150+i*82,y:250+(i%4)*-34,taken:false}));
const heartMessages=[
 ["Ты — мой дом","Рядом с тобой даже самый обычный день становится особенным. Спасибо, что рядом."],
 ["Спасибо за заботу","Я замечаю, сколько всего ты делаешь для меня. Спасибо за твоё большое сердце."],
 ["Ты меня вдохновляешь","Твоя сила и доброта помогают мне не сдаваться и верить в себя."],
 ["Пусть ты улыбаешься чаще","Желаю тебе побольше лёгких дней, приятных сюрпризов и искреннего смеха."],
 ["Я всегда за тебя","Хочу поддерживать тебя так же, как ты поддерживаешь меня."],
 ["Ты особенная","В мире много людей, но второй такой мамы, как ты, нет."],
 ["Спасибо за терпение","Спасибо, что объясняешь, прощаешь, учишь и продолжаешь верить в меня."],
 ["Пусть мечты сбываются","Желаю, чтобы у тебя было время на себя, любимые занятия и большие мечты."],
 ["Обнимашка на расстоянии","Если вдруг устанешь, помни: тебя очень любят. Крепко-крепко обнимаю!"],
 ["Ты заслуживаешь счастья","Пусть в твоей жизни будет больше спокойствия, тепла и поводов гордиться собой."],
 ["Я тобой горжусь","Спасибо за твой пример, за доброту и за всё хорошее, чему ты меня учишь."],
 ["Самое главное","Я очень сильно тебя люблю, мам. И это сердечко — ещё одно маленькое доказательство. ❤️"]
];
const hearts=Array.from({length:12},(_,i)=>({x:checkpoints[i]+48,y:GROUND-142-(i%3)*24,taken:false}));
const clouds=Array.from({length:22},(_,i)=>({x:i*390+60,y:45+(i%4)*42,s:0.7+(i%3)*.2}));
const enemies=Array.from({length:10},(_,i)=>({x:650+i*690,y:GROUND-25,base:650+i*690,dir:i%2?1:-1,alive:true}));
let player={x:65,y:GROUND-PLAYER_H,vx:0,vy:0,dir:1,onGround:false,invuln:0};
let mom={x:20,y:GROUND-PLAYER_H,dir:1};
let camera=0,score=0,lives=3,near=-1,paused=false,won=false,last=0,toastTimer=0;
let keys={},touch={left:false,right:false,jump:false},jumpQueued=false,muted=true,audioCtx=null;
let unlocked=Number(localStorage.getItem("moments-unlocked")||0);
let opened=new Set(JSON.parse(localStorage.getItem("moments-opened")||"[]"));
let savedStars=new Set(JSON.parse(localStorage.getItem("moments-stars")||"[]"));
let savedHearts=new Set(JSON.parse(localStorage.getItem("moments-hearts")||"[]"));
stars.forEach((s,i)=>s.taken=savedStars.has(i));
hearts.forEach((h,i)=>h.taken=savedHearts.has(i));
const $=id=>document.getElementById(id);
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function label(t,x,y,size=12,color="#fff"){ctx.fillStyle=color;ctx.font=`${size}px monospace`;ctx.fillText(t,x,y)}
function sound(freq=520,duration=.08){if(muted)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="square";o.frequency.value=freq;g.gain.setValueAtTime(.035,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function save(){localStorage.setItem("moments-unlocked",String(unlocked));localStorage.setItem("moments-opened",JSON.stringify([...opened]));localStorage.setItem("moments-stars",JSON.stringify([...savedStars]));localStorage.setItem("moments-hearts",JSON.stringify([...savedHearts]))}
function toast(message){$("toast").textContent=message;$("toast").classList.remove("hide");toastTimer=150}
function updateUI(){
 $("starCount").textContent=String(score).padStart(3,"0");$("chapterCount").textContent=opened.size;$("heartCount").textContent=savedHearts.size;$("lives").textContent="♥ ".repeat(lives).trim()||"—";
 $("hudProgress").textContent=Math.floor(player.x/WORLD*100)+"%";
 const world=Math.min(2,Math.floor(player.x/(WORLD/3)));$("worldLabel").textContent=`МИР ${world+1} · ${worldNames[world]}`;$("hudWorld").textContent=`УРОВЕНЬ ${world+1}-1`;
 const chapter=Math.min(11,Math.floor(player.x/WORLD*12));$("hudMonth").textContent=names[chapter]+" · ГЛАВА "+String(chapter+1).padStart(2,"0");
 document.querySelectorAll(".month-node").forEach((el,i)=>{el.classList.toggle("current",i===near||i===chapter);el.classList.toggle("done",opened.has(i));});
}
function drawSky(){
 const world=Math.min(2,Math.floor(camera/(WORLD/3)));
 const palettes=[["#17183d","#272d59","#425c83"],["#261a3c","#493052","#80516b"],["#101d3c","#193e60","#4c7294"]];
 const p=palettes[world],g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,p[0]);g.addColorStop(.68,p[1]);g.addColorStop(1,p[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // distant stars and aurora ribbons
 for(let i=0;i<90;i++){let x=(i*137-camera*.12)%WORLD;if(x<0)x+=WORLD;if(x<W)rect(x,(i*71)%260, i%7===0?3:2,2,i%4===0?"#ffe6a0":"#c4d5ef")}
 if(world===2){ctx.save();ctx.globalAlpha=.22;ctx.strokeStyle="#66e4c4";ctx.lineWidth=24;ctx.beginPath();ctx.moveTo(-50,150);ctx.bezierCurveTo(180,30,380,220,610,90);ctx.bezierCurveTo(750,20,900,130,1030,55);ctx.stroke();ctx.restore()}
 clouds.forEach((c,i)=>{let x=(c.x-camera*.24)%(WORLD+300);if(x< -150)x+=WORLD+300;if(x<W+100){let y=c.y;ctx.globalAlpha=.22;rect(x,y,65*c.s,13,"#e0e4ef");rect(x+13*c.s,y-8,34*c.s,12,"#e0e4ef");ctx.globalAlpha=1}});
 // layered mountain silhouettes
 for(let i=0;i<9;i++){let x=i*160-(camera*.32%160);ctx.fillStyle=i%2?"#252b55":"#202449";ctx.beginPath();ctx.moveTo(x,420);ctx.lineTo(x+75,280+(i%3)*28);ctx.lineTo(x+175,420);ctx.fill()}
}
function drawTrees(){
 const world=Math.min(2,Math.floor(camera/(WORLD/3)));
 for(let i=0;i<25;i++){let wx=i*305+95,x=wx-camera*.72;if(x< -70||x>W+70)continue;
   if(world===1){rect(x+16,GROUND-58,8,55,"#714b48");rect(x,GROUND-68,42,18,"#b85c5b");rect(x+5,GROUND-83,32,18,"#d18a64");rect(x+11,GROUND-98,20,18,"#e9b56b")}
   else{rect(x+15,GROUND-55,9,55,"#66472f");rect(x,GROUND-62,40,27,world===2?"#245c64":"#286c5d");rect(x+5,GROUND-80,30,24,world===2?"#317d7a":"#34866d");rect(x+12,GROUND-96,16,22,world===2?"#4a9b91":"#45a17c");rect(x+18,GROUND-101,5,6,"#eacb68")}
 }
}
function drawPlatforms(){
 platforms.forEach(([wx,y,w,h],i)=>{let x=wx-camera;if(x+w<0||x>W)return;
  let world=Math.min(2,Math.floor(wx/(WORLD/3)));let top=world===1?"#f0a75c":world===2?"#8bc9c1":"#d6e5f2",body=world===1?"#78455a":world===2?"#315a78":"#514c7d";
  rect(x,y,w,h,body);rect(x,y,w,7,top);rect(x,y+7,w,4,world===1?"#a96857":"#8279a1");
  for(let k=0;k<w;k+=30){rect(x+k,y+17,2,5,"#ffffff20");if(i%3===0)rect(x+k+7,y+28,3,3,"#ffffff18")}
 });
}
function drawCheckpoints(){
 checkpoints.forEach((wx,i)=>{let x=wx-camera;if(x< -60||x>W+60)return;let y=GROUND-113;
  ctx.save();ctx.globalAlpha=.18+Math.sin(performance.now()/220+i)*.06;rect(x-25,y-14,50,100,"#f7d36b");ctx.restore();
  rect(x-20,y,7,80,"#a77b48");rect(x+13,y,7,80,"#a77b48");rect(x-25,y-5,50,9,"#f2d27b");rect(x-18,y+9,36,5,"#d1a85d");
  label(opened.has(i)?"♥":"✦",x-6,y+34,16,opened.has(i)?"#f4a1ad":"#fff0a0");
  label(String(i+1).padStart(2,"0"),x-8,y+65,10,"#fff4d0");
 });
}
function drawCollectibles(){
 stars.forEach((s,i)=>{if(s.taken)return;let x=s.x-camera;if(x< -25||x>W+25)return;let y=s.y+Math.sin(performance.now()/170+i)*4;label("★",x,y,18,"#ffdf69");});
 hearts.forEach((h,i)=>{if(h.taken)return;let x=h.x-camera;if(x< -30||x>W+30)return;let pulse=1+Math.sin(performance.now()/130+i)*.12;ctx.save();ctx.translate(x,h.y+Math.sin(performance.now()/190+i)*5);ctx.scale(pulse,pulse);label("♥",-10,7,27,"#ff829f");ctx.restore();ctx.save();ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(x,h.y,22,0,Math.PI*2);ctx.fillStyle="#ff91ae";ctx.fill();ctx.restore();});
}
function drawEnemies(){enemies.forEach(e=>{if(!e.alive)return;let x=e.x-camera;if(x< -30||x>W+30)return;let y=GROUND-24+Math.sin(performance.now()/130+e.base)*2;rect(x,y+7,27,16,"#7c536e");rect(x+4,y,19,14,"#d88b9c");rect(x+7,y+7,4,5,"#241c3d");rect(x+18,y+7,4,5,"#241c3d");rect(x+5,y+22,6,4,"#332442");rect(x+17,y+22,6,4,"#332442")})}
function drawFinish(){let x=WORLD-130-camera;if(x< -120||x>W+100)return;rect(x,GROUND-110,88,110,"#8d4e78");rect(x-9,GROUND-120,106,14,"#f0c85e");rect(x+12,GROUND-155,64,42,"#d8a74e");rect(x+39,GROUND-155,10,42,"#fff0a4");label("★",x+35,GROUND-166,22,"#fff0a4");label("ФИНИШ",x+10,GROUND-7,10,"#fff0cf")}
function drawPerson(x,y,type,dir,frame){
 const row=type==="mom"?0:1,sw=72,sh=120,dw=67,dh=102;
 if(sprite.complete&&sprite.naturalWidth){ctx.save();if(dir<0){ctx.translate(Math.round(x+18),0);ctx.scale(-1,1);ctx.drawImage(sprite,frame*sw,row*sh,sw,sh,-dw/2,Math.round(y+PLAYER_H-dh),dw,dh)}else ctx.drawImage(sprite,frame*sw,row*sh,sw,sh,Math.round(x-15),Math.round(y+PLAYER_H-dh),dw,dh);ctx.restore()}
 else{rect(x+8,y+18,22,23,type==="mom"?"#b64f50":"#466b9a");rect(x+10,y+4,18,17,"#efbd91");rect(x+9,y,20,9,"#49362e");rect(x+10,y+40,8,12,"#332b3e");rect(x+22,y+40,8,12,"#332b3e")}
}
function drawWorld(){drawSky();drawTrees();drawPlatforms();drawCheckpoints();drawCollectibles();drawEnemies();drawFinish()}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;drawWorld();
 // shadows
 rect(player.x-camera+5,GROUND-4,30,4,"#08091c66");rect(mom.x-camera+5,GROUND-4,30,4,"#08091c55");
 const pframe=!player.onGround?3:(Math.abs(player.vx)>.2?1+(Math.floor(performance.now()/120)%2):0);
 const mframe=Math.abs(mom.x-mom.prevX)>.3?1+(Math.floor(performance.now()/155)%2):0;
 drawPerson(mom.x-camera,mom.y,"mom",mom.dir,mframe);
 drawPerson(player.x-camera,player.y,"son",player.dir,pframe);
 // tiny name tags
 label("МАМА",mom.x-camera-4,mom.y-8,8,"#ffe7c0");label("ТЫ",player.x-camera+7,player.y-8,8,"#ffe7c0");
 // interaction marker
 if(near>=0){let x=checkpoints[near]-camera;label("▼",x-5,GROUND-143+Math.sin(performance.now()/130)*4,17,"#ffe17b")}
 // snow sparkle / ground detail
 for(let i=0;i<45;i++){let x=(i*97-camera*.9)%(WORLD);if(x<0)x+=WORLD;if(x<W)rect(x,GROUND+18+(i%3)*13,3,2,"#ffffff17")}
}
function setCheckpoint(index){player.x=Math.max(0,checkpoints[index]-70);player.y=GROUND-PLAYER_H;player.vy=0;camera=Math.max(0,player.x-W*.38)}
function update(dt){
 if(paused)return;
 const direction=(keys.ArrowRight||keys.KeyD||touch.right?1:0)-(keys.ArrowLeft||keys.KeyA||touch.left?1:0);
 player.vx=direction*3.4;if(direction)player.dir=direction;
 const oldX=player.x,oldY=player.y;
 player.x=Math.max(0,Math.min(WORLD-PLAYER_W,player.x+player.vx*dt));
 if(jumpQueued&&player.onGround){player.vy=-11.6;player.onGround=false;sound(660,.09)}jumpQueued=false;
 player.vy=Math.min(13,player.vy+.52*dt);player.y+=player.vy*dt;player.onGround=false;
 // land on platform tops only
 for(const [x,y,w,h] of platforms){if(player.x+PLAYER_W>x&&player.x<x+w&&oldY+PLAYER_H<=y+5&&player.y+PLAYER_H>=y&&player.vy>=0){player.y=y-PLAYER_H;player.vy=0;player.onGround=true}}
 if(player.y>H+70){loseLife()}
 // Mother follows at a distance and catches up with little hops
 mom.prevX=mom.x;const target=player.x-player.dir*49;mom.x+=(target-mom.x)*Math.min(.16,.035*dt);mom.dir=player.dir;
 const targetY=player.y+(player.onGround?0:8);mom.y+=(targetY-mom.y)*.12;
 // collectibles
 stars.forEach((s,i)=>{if(!s.taken&&Math.abs(player.x-s.x)<27&&Math.abs(player.y-s.y)<55){s.taken=true;savedStars.add(i);score+=10;sound(880,.07);save();updateUI()}});
 hearts.forEach((h,i)=>{if(!h.taken&&Math.abs((player.x+18)-h.x)<34&&Math.abs((player.y+25)-h.y)<48){h.taken=true;savedHearts.add(i);save();sound(1040,.16);showHeartMessage(i);updateUI()}});
 // enemies: stomp from above or take a heart and reset to nearest chapter
 enemies.forEach(e=>{if(!e.alive)return;e.x+=e.dir*.55*dt;if(Math.abs(e.x-e.base)>55)e.dir*=-1;
  if(player.x+PLAYER_W-7>e.x&&player.x+7<e.x+27&&player.y+PLAYER_H>GROUND-25&&player.y+PLAYER_H<GROUND+10&&player.invuln<=0){
   if(player.vy>1&&player.y<GROUND-35){e.alive=false;player.vy=-7;sound(260,.08)}else loseLife()
  }
 });
 if(player.invuln>0)player.invuln-=dt;
 camera+=(Math.max(0,Math.min(WORLD-W,player.x-W*.38))-camera)*Math.min(1,.12*dt);
 near=checkpoints.findIndex(x=>Math.abs(player.x-x)<60);
 $("interactButton").style.display=near>=0?"block":"none";
 if(player.x>WORLD-175&&!won){won=true;setTimeout(()=>showModal("endingModal"),350)}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.add("hide")}
 updateUI();
}
function loseLife(){if(player.invuln>0)return;lives--;player.invuln=100;player.vy=-3;player.x=Math.max(0,player.x-180);player.y=GROUND-PLAYER_H;player.vx=0;sound(150,.18);if(lives<=0){lives=3;player.x=0;score=Math.max(0,score-20);toast("НЕ БЕДА! ПОПРОБУЕМ ЕЩЁ РАЗ ❤️")}else toast("ОЙ! БУДЬ ОСТОРОЖНЕЕ");updateUI()}
function showModal(id){paused=true;$(id).classList.add("open");$(id).setAttribute("aria-hidden","false")}
function hideModal(el){el.classList.remove("open");el.setAttribute("aria-hidden","true");if(!document.querySelector(".modal-backdrop.open"))paused=false}
function openChapter(i){
 const already=opened.has(i);$("memoryEyebrow").textContent=`ГЛАВА ${String(i+1).padStart(2,"0")} · ${names[i]}`;$("memoryTitle").textContent=chapters[i][0];$("memoryText").textContent=chapters[i][1];$("memoryReward").textContent=already?"♥ ГЛАВА УЖЕ СОХРАНЕНА":"✦ НОВАЯ ГЛАВА ОТКРЫТА";
 const photoIndex=i+1,photoWrap=$("memoryPhotoWrap"),photoEmpty=$("memoryPhotoEmpty");
 if(photoIndex<=9){$("memoryPhoto").src=`photos/moment-${String(photoIndex).padStart(2,"0")}.jpg`;photoWrap.hidden=false;photoEmpty.hidden=true}
 else{photoWrap.hidden=true;photoEmpty.hidden=false}
 if(!already){opened.add(i);unlocked=Math.max(unlocked,i+1);save();updateUI();sound(740,.12);toast("НОВАЯ ГЛАВА ОТКРЫТА ✦")}
 showModal("memoryModal");
}
function interact(){if(near>=0)openChapter(near)}
function showHeartMessage(i){
 $("heartMessageEyebrow").textContent=`СЕКРЕТНОЕ СЕРДЕЧКО ${String(i+1).padStart(2,"0")} / 12`;
 $("heartMessageTitle").textContent=heartMessages[i][0];
 $("heartMessageText").textContent=heartMessages[i][1];
 toast("ТЫ НАШЁЛ СЕКРЕТНОЕ СЕРДЕЧКО! ♥");
 showModal("heartModal");
}
function loop(t){const dt=Math.min(2.2,(t-last)/16.67||1);last=t;update(dt);draw();requestAnimationFrame(loop)}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp"," ","Spacebar"].includes(e.key))e.preventDefault();if(e.code==="Escape"){if($("pauseOverlay").classList.contains("open"))togglePause(false);else togglePause(true)}if(["Space","ArrowUp","KeyW"].includes(e.code)){jumpQueued=true;if(near>=0)interact()}keys[e.code]=true});
window.addEventListener("keyup",e=>{keys[e.code]=false});
function bindHold(button,prop){button.addEventListener("pointerdown",e=>{e.preventDefault();touch[prop]=true;if(prop==="jump")jumpQueued=true;button.setPointerCapture(e.pointerId)});["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,()=>touch[prop]=false))}
document.querySelectorAll("[data-control]").forEach(b=>bindHold(b,b.dataset.control));
$("interactButton").addEventListener("click",interact);
$("memoryContinue").addEventListener("click",()=>hideModal($("memoryModal")));
$("heartContinue").addEventListener("click",()=>hideModal($("heartModal")));
$("openLetterButton").addEventListener("click",()=>{
 const scene=$("envelopeScene"),finale=document.querySelector(".letter-finale"),paper=$("letterPaper");
 if(finale.classList.contains("letter-revealed"))return;
 scene.classList.add("opened");sound(520,.1);
 setTimeout(()=>{finale.classList.add("letter-revealed");paper.setAttribute("aria-hidden","false");sound(760,.16)},850);
});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>hideModal(b.closest(".modal-backdrop"))));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)hideModal(m)}));
function togglePause(force){paused=typeof force==="boolean"?force:!paused;$("pauseOverlay").classList.toggle("open",paused)}
$("pauseButton").addEventListener("click",()=>togglePause());$("resumeButton").addEventListener("click",()=>togglePause(false));
$("soundButton").addEventListener("click",()=>{muted=!muted;$("soundButton").textContent=muted?"♫":"♪";$("soundButton").title=muted?"Включить звук":"Выключить звук";if(!muted)sound(600,.08)});
$("restartButton").addEventListener("click",()=>{hideModal($("endingModal"));document.querySelector(".letter-finale").classList.remove("letter-revealed");$("envelopeScene").classList.remove("opened");$("letterPaper").setAttribute("aria-hidden","true");player.x=0;player.y=GROUND-PLAYER_H;player.vy=0;camera=0;won=false;enemies.forEach(e=>{e.alive=true;e.x=e.base});stars.forEach((s,i)=>s.taken=savedStars.has(i));hearts.forEach((h,i)=>h.taken=savedHearts.has(i));toast("СНОВА В ПУТЬ! ❤️")});
function buildTimeline(){names.forEach((name,i)=>{const b=document.createElement("button");b.className="month-node";b.innerHTML=`<span>${String(i+1).padStart(2,"0")}</span><br>${name.slice(0,3)}`;b.title=name;b.disabled=true;b.addEventListener("click",()=>openChapter(i));$("timeline").appendChild(b)})}
function buildCalendar(){$("calendarList").innerHTML="";names.forEach((name,i)=>{const item=document.createElement("div");item.className="calendar-item"+(opened.has(i)?" done":"");item.innerHTML=`<span class="cal-num">${String(i+1).padStart(2,"0")}</span><span><b>${name}</b><small>${opened.has(i)?"Глава открыта":"Ещё впереди"}</small></span>`;$("calendarList").appendChild(item)})}
buildTimeline();buildCalendar();updateUI();toast("ИССЛЕДУЙ МИР И СОБИРАЙ ЗВЁЗДЫ ✦");
$("timelineHint").textContent="12 ГЛАВ · 1 ИСТОРИЯ";
requestAnimationFrame(loop);
})();
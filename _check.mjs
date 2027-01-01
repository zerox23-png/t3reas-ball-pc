
import * as THREE from 'three';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {LoopSubdivision} from 'https://cdn.jsdelivr.net/npm/three-subdivide@1.1.5/build/index.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getDatabase,ref,set,get,update,remove,onValue,onDisconnect} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
const db=getDatabase(initializeApp({apiKey:"AIzaSyARrkEoGZhcjFECbctQMb6neHFhuUlM8WI",authDomain:"el-tafawok.firebaseapp.com",databaseURL:"https://el-tafawok-default-rtdb.europe-west1.firebasedatabase.app",projectId:"el-tafawok",appId:"1:566713499450:web:8b8de7bf0e53068b295a03"}));

/* ====== ط¹ط¯ظ‘ظ„ ط£ط³ظ…ط§ط، ط§ظ„ظ„ط§ط¹ظٹط¨ط© ظ‡ظ†ط§ (ط¨ط§ظ„طھط±طھظٹط¨ ظ…ظ† 1 ظ„ظ€ 22) ====== */
const ROSTER=['ط§ظ„ط­ط§ط±ط³','ظ…ط§طھظٹط§ط²',...Array.from({length:9},(_,i)=>'ظ„ط§ط¹ط¨ '+(i+3)),'ط§ظ„ط­ط§ط±ط³ 2',...Array.from({length:10},(_,i)=>'ظ„ط§ط¹ط¨ '+(i+13))];
const TURN=0; // ظ„ظˆ ط§ظ„ظ…ظˆط¯ظٹظ„ ط¨ظٹط¬ط±ظٹ ط¨ط¶ظ‡ط±ظ‡ ط®ظ„ظٹظ‡ط§ Math.PI
let LEN=180; // ظ…ط¯ط© ط§ظ„ظ…ط§طھط´ ط¨ط§ظ„ط«ظˆط§ظ†ظٹ

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=Math.random().toString(36).slice(2,10);
let me={name:'ظ„ط§ط¹ط¨',team:'ظپط±ظٹظ‚ظٹ',pic:1,form:'4-3-3'};
try{Object.assign(me,JSON.parse(localStorage.tfb))}catch{}
function saveMe(){
 me.name=$('name').value.trim()||'ظ„ط§ط¹ط¨';me.team=$('team').value.trim()||'ظپط±ظٹظ‚ظٹ';
 $('myimg').src=me.pic+'.png';$('myname').textContent=me.name;
 try{localStorage.tfb=JSON.stringify(me)}catch{}
 [...$('pics').children].forEach((e,i)=>e.classList.toggle('on',i+1==me.pic));
}
for(let i=1;i<=10;i++){const m=new Image();m.src=i+'.png';m.className='av';m.alt=i;m.onclick=()=>{me.pic=i;saveMe()};$('pics').append(m)}
$('fm').value=me.form||'4-3-3';$('fm').onchange=()=>{me.form=$('fm').value;saveMe()};
$('name').value=me.name;$('team').value=me.team;$('name').oninput=$('team').oninput=saveMe;saveMe();

/* ---------- ط§ظ„طµظˆطھ ---------- */
let queue=[],talking=false,AC,stop=()=>{};
let introAudio=null,introOn=false,skipVotes={};
function updateSkip(){const b=$('skip');if(!b)return;b.hidden=!introOn;if(!introOn)return;const humans=Object.keys(room?.players||{}).length||1,need=Math.floor(humans/2)+1;b.textContent=R?`طھط®ط·ظٹ ط§ظ„ظ…ظ‚ط¯ظ…ط© (${Object.keys(skipVotes).length}/${need})`:'طھط®ط·ظٹ ط§ظ„ظ…ظ‚ط¯ظ…ط©'}
$('skip').onclick=()=>{if(!introOn)return;if(R){set(ref(db,`football/${code}/skips/${uid}`),true)}else if(host&&intro){intro=false;emit('start')}};
function whistle(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
 o.type='sine';o.frequency.setValueAtTime(2300,t);o.frequency.linearRampToValueAtTime(2750,t+.22);o.frequency.linearRampToValueAtTime(2350,t+.45);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.03);g.gain.setValueAtTime(.35,t+.45);g.gain.linearRampToValueAtTime(0,t+.62);
 o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.65)}catch{}}
const SET_BANNER={1:'ط±ظ…ظٹط© طھظ…ط§ط³',2:'ظƒظˆط±ظ†ط±',4:'ط¶ط±ط¨ط© ط¬ط²ط§ط،'};
function say(file,text){$('say').textContent=text;queue.push(file);if(queue.length>2)queue.shift();next()}
function next(){
 if(talking||!queue.length)return;talking=true;
 const a=new Audio(queue.shift());let done=false;
 const end=()=>{if(done)return;done=true;talking=false;next()};
 a.onended=a.onerror=end;a.play().catch(end);const timer=setTimeout(end,7000);stop=()=>{clearTimeout(timer);a.pause();end()};
}
function bang(t){
 AC=AC||new AudioContext();const n=AC.sampleRate*[.25,.45,.9][t],b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
 const src=AC.createBufferSource(),f=AC.createBiquadFilter();f.frequency.value=[4000,1800,600][t];src.buffer=b;src.connect(f).connect(AC.destination);src.start();
}

/* ---------- ط§ظ„ط±ظˆظ… ---------- */
let room,R,host=false,code,unsubs=[],started=false;
async function create(size){
 saveMe();LEN=time=+$('len').value;code=String(1000+Math.random()*9000|0);R=ref(db,'football/'+code);host=true;
 try{
  if((await get(R)).exists())return create(size);
  await set(R,{size,host:uid,names:{0:me.team,1:'ط§ظ„ظ…ظ†ط§ظپط³'},players:{[uid]:{...me,side:0}}});
  onDisconnect(R).remove();listen();
 }catch(e){alert('Firebase: '+e.message)}
}
async function join(){
 saveMe();code=$('code').value.trim();if(!/^\d{4}$/.test(code))return alert('ط§ظƒطھط¨ ظƒظˆط¯ ظ…ظ† 4 ط£ط±ظ‚ط§ظ…');
 R=ref(db,'football/'+code);
 try{
  const d=(await get(R)).val();if(!d||d.state)return alert('ط§ظ„ط±ظˆظ… ظ…ط´ ظ…ظˆط¬ظˆط¯ ط£ظˆ ط§ظ„ظ…ط§طھط´ ط¨ط¯ط£');
  const all=Object.values(d.players||{}),n=s=>all.filter(p=>p.side==s).length;
  if(all.length>=d.size*2)return alert('ط§ظ„ط±ظˆظ… ظ…ظ„ظٹط§ظ†');
  const side=n(1)<d.size?1:0,mine=ref(db,`football/${code}/players/${uid}`);
  await set(mine,{...me,side});onDisconnect(mine).remove();
  if(n(side)==0)await set(ref(db,`football/${code}/names/${side}`),me.team);
  listen();
 }catch(e){alert('Firebase: '+e.message)}
}
function listen(){
 $('menu').hidden=true;$('lobby').hidden=false;$('go').hidden=!host;
 onValue(R,s=>{
  const d=s.val();if(!d){alert('ط§ظ„ظ‡ظˆط³طھ ظ‚ظپظ„ ط§ظ„ط±ظˆظ…');return location.reload()}
  room=d;const all=Object.entries(d.players||{});
  if(d.state){if(!started)startGame();if(!host)receive(d.state);return}
  $('rc').textContent='ظƒظˆط¯ ط§ظ„ط±ظˆظ…: '+code;
  $('list').innerHTML=[0,1].map(t=>`<div class="tm"><h3>${esc(d.names[t])}</h3>`+all.filter(([,p])=>p.side==t).map(([,p])=>`<div class="pl"><img class="av" src="${Number(p.pic)||1}.png"><b>${esc(p.name)}</b></div>`).join('')+'</div>').join('');
  $('go').disabled=[0,1].some(t=>all.filter(([,p])=>p.side==t).length!=d.size);
 });
}
$('c1').onclick=()=>create(1);$('c2').onclick=()=>create(2);$('join').onclick=join;
$('swap').onclick=()=>{
 const side=1-room.players[uid].side;
 if(Object.values(room.players).filter(p=>p.side==side).length>=room.size)return alert('ط§ظ„ظپط±ظٹظ‚ ظ…ظ„ظٹط§ظ†');
 update(R,{[`players/${uid}/side`]:side,[`names/${side}`]:me.team});
};
$('go').onclick=()=>startGame();
let level=1;
$('bot').onclick=()=>{saveMe();LEN=time=+$('len').value;host=true;level=+$('diff').value;room={names:{0:me.team,1:'ط§ظ„ط¨ظˆطھ'},players:{[uid]:{...me,side:0}}};startGame()};

/* ---------- طھظ†ظ‚ظ„ ط§ظ„ظ‚ط§ط¦ظ…ط© ظˆط¨ط§ظ†ط± ط§ظ„ظ…ط¹ظ„ظ‚ ---------- */
document.querySelector('nav').onclick=e=>{const t=e.target.dataset.t;if(!t)return;
 for(const b of e.currentTarget.children)b.classList.toggle('on',b.dataset.t==t);
 for(const p of document.querySelectorAll('[data-p]'))p.hidden=p.dataset.p!=t};
new MutationObserver(()=>{const b=$('say');b.classList.remove('show');void b.offsetWidth;b.classList.toggle('goal',b.textContent.startsWith('ط¬ظˆظˆظˆظˆظˆظ„'));b.classList.add('show')}).observe($('say'),{childList:true});

/* ---------- ط§ظ„ط®ط±ظˆط¬ ظ…ظ† ط§ظ„ظ…ط§طھط´ ---------- */
let sure=0;
$('leave').onclick=async e=>{
 const b=e.currentTarget;b.blur();
 if(!sure){b.textContent='ط§ط¶ط؛ط· طھط§ظ†ظٹ ظ„ظ„طھط£ظƒظٹط¯';sure=setTimeout(()=>{sure=0;b.textContent='ط®ط±ظˆط¬ ظ…ظ† ط§ظ„ظ…ط§طھط´'},3000);return}
 b.disabled=true;
 try{if(R){if(host)await remove(R);else{await remove(ref(db,`football/${code}/players/${uid}`));await remove(ref(db,`football/${code}/inputs/${uid}`))}}}catch(err){console.warn(err)}
 location.reload();
};

/* ---------- ط£ظ†ظٹظ…ظٹط´ظ† ط§ظ„ظ…ط§طھط´ ---------- */
let fxTimer;
function show(html,ms){
 clearTimeout(fxTimer);const f=$('fx');f.classList.remove('out');f.innerHTML=html;
 if(ms)fxTimer=setTimeout(()=>{f.classList.add('out');fxTimer=setTimeout(()=>f.innerHTML='',500)},ms);
}
const band=(t,c)=>`<div class="band" style="--c:${c}">${esc(t)}</div>`,COL=['#ff4d5e','#3d8bff'];
function goalShow(p,t){
 const bits=Array.from({length:40},(_,i)=>`<i class="bit" style="left:${Math.random()*100}%;animation-delay:${Math.random()}s;background:${[COL[t],'#d4ff3f','#fff'][i%3]}"></i>`).join('');
 show(`${bits}<div class="goal" style="--c:${COL[t]}"><div class="ttl">ط¬ظˆظˆظˆظˆظˆظˆظ„</div><div class="bar"><div class="num">${p<0?'âڑ½':p%11+1}</div><div class="who"><h3>${esc(ROSTER[p]||'ظ‡ط¯ظپ ط¹ظƒط³ظٹ')}</h3><small>${esc(room.names[t])}</small></div><div class="res"><small>${esc(room.names[0])}</small>${sc[0]} - ${sc[1]}<small>${esc(room.names[1])}</small></div></div></div>`,7000);
 $('hud').animate([{scale:1},{scale:1.35},{scale:1}],{duration:900,iterations:2});
}

/* ---------- ط§ظ„ظ…ظ„ط¹ط¨ ---------- */
const pbr=(o={})=>new THREE.MeshStandardMaterial({roughness:.65,metalness:0,...o});
const coat=(o={})=>new THREE.MeshPhysicalMaterial({roughness:.4,clearcoat:1,clearcoatRoughness:.08,...o});
const scene=new THREE.Scene();scene.background=new THREE.Color(0x04061a);scene.fog=new THREE.Fog(0x04061a,90,200);
const cam=new THREE.PerspectiveCamera(45,1,.1,300);
const gl=new THREE.WebGLRenderer({antialias:true});gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=.85;document.body.prepend(gl.domElement);
let post=null,ssao=null,bloom=null,usePost=false;
const resize=()=>{gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(post){post.setPixelRatio(gl.getPixelRatio());post.setSize(innerWidth,innerHeight)}};onresize=resize;resize();
const FS=1.4,field=new THREE.Group();field.scale.set(FS,1,FS);scene.add(field);
scene.add(new THREE.HemisphereLight(0xffffff,0x335533,1.5));
const sun=new THREE.DirectionalLight(0xfff1d6,1.0);sun.position.set(-20,40,25);scene.add(sun);
const spots=[-1,1].map(d=>{const lt=new THREE.SpotLight(0xfff4e0,45,160,.55,.6,1.4);lt.position.set(d*38,18.5,-34);lt.target.position.set(d*-6,0,0);scene.add(lt,lt.target);return lt});
function box(w,h,d,x,y,z,c){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.18),new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.15}));m.position.set(x,y,z);field.add(m);return m}
const pc=document.createElement('canvas');pc.width=2048;pc.height=1366;const g2=pc.getContext('2d'),U=2048/66;
for(let i=0;i<12;i++){g2.fillStyle=i%2?'#2e8b3a':'#3aa247';g2.fillRect(i*2048/12,0,2048/12+1,1366)}
for(let j=0;j<8;j+=2){g2.fillStyle='#ffffff12';g2.fillRect(0,j*1366/8,2048,1366/8)}
for(let i=0;i<26000;i++){g2.fillStyle=i%2?'#ffffff12':'#00000018';g2.fillRect(Math.random()*2048,Math.random()*1366,2,5)}
g2.translate(1024,683);g2.scale(U,U);g2.strokeStyle=g2.fillStyle='#f4fff4';g2.lineWidth=.22;
g2.strokeRect(-30,-20,60,40);g2.beginPath();g2.moveTo(0,-20);g2.lineTo(0,20);g2.stroke();
const arc=(x,y,r,a,b)=>{g2.beginPath();g2.arc(x,y,r,a,b);g2.stroke()},spot=(x,y)=>{g2.beginPath();g2.arc(x,y,.3,0,7);g2.fill()};
arc(0,0,5,0,7);spot(0,0);
for(const d of[-1,1]){g2.strokeRect(Math.min(d*30,d*21),-10,9,20);g2.strokeRect(Math.min(d*30,d*27),-6,3,12);spot(d*24,0);arc(d*24,0,5,d>0?2.22:-.93,d>0?4.07:.93);
 for(const y of[-20,20])arc(d*30,y,1,d>0?(y>0?Math.PI:Math.PI/2):(y>0?-Math.PI/2:0),d>0?(y>0?Math.PI*1.5:Math.PI):(y>0?0:Math.PI/2))}
for(let i=0;i<14;i++)for(let j=0;j<8;j++){g2.fillStyle=(i+j)%2?'rgba(255,255,255,.035)':'rgba(0,40,0,.07)';g2.fillRect(i*2048/14,j*1366/8,2048/14,1366/8)}
for(let i=0;i<60000;i++){g2.fillStyle=i%2?'rgba(210,255,150,.10)':'rgba(0,30,0,.12)';g2.fillRect(Math.random()*2048,Math.random()*1366,2,5)}
const tex=new THREE.CanvasTexture(pc);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(66,44).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:tex,roughness:.85,metalness:0}));pitch.receiveShadow=true;field.add(pitch);
/* ---------- ط§ظ„ط§ط³طھط§ط¯ ظˆط§ظ„ط¬ظ…ظ‡ظˆط± ---------- */
const flat=c=>new THREE.MeshBasicMaterial({color:c});
const glow=(c,i)=>pbr({color:0x000000,emissive:c,emissiveIntensity:i});
const white=coat({color:0xffffff,emissive:0x222222});
function tube(a,b,r){const A=new THREE.Vector3(...a),B2=new THREE.Vector3(...b),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B2),10),white);m.position.copy(A).lerp(B2,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B2.sub(A).normalize());field.add(m)}
const nets=[];let netHitS=null;
const netMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.45});
for(const d of[-1,1]){
 const F=d*30,T=d*31.6,K=d*33,H=3.4,pts=[],V=(x,y,z)=>new THREE.Vector3(x,y,z),seg=(a,b)=>pts.push(V(...a),V(...b));
 for(const z of[-5,5]){tube([F,0,z],[F,H,z],.17);tube([F,H,z],[T,H,z],.07);tube([T,H,z],[K,0,z],.07);tube([F,.07,z],[K,.07,z],.07)}
 tube([F,H,-5.15],[F,H,5.15],.17);tube([T,H,-5],[T,H,5],.07);tube([K,.07,-5],[K,.07,5],.07);
 for(let z=-5;z<=5;z+=.5){seg([F,H,z],[T,H,z]);seg([T,H,z],[K,0,z])}
 for(let i=0;i<=8;i++){const u=i/8,x=T+(K-T)*u,y=H*(1-u);seg([x,y,-5],[x,y,5]);for(const z of[-5,5])seg([F,y,z],[x,y,z])}
 const fine=[];for(let i=0;i<pts.length;i+=2)for(let k=0;k<8;k++)fine.push(pts[i].clone().lerp(pts[i+1],k/8),pts[i].clone().lerp(pts[i+1],(k+1)/8));
 const ng=new THREE.BufferGeometry().setFromPoints(fine),nl=new THREE.LineSegments(ng,netMat);nl.frustumCulled=false;field.add(nl);nets.push({d,g:ng,base:ng.attributes.position.array.slice()});
 for(const z of[-20,20]){tube([F,0,z],[F,1.6,z],.06);box(.7,.45,.05,F-d*.35,1.4,z,0xffd23f)}
}
box(110,.1,80,0,-.2,0,0x15321f);
/* 4 ظ„ظˆط­ط§طھ LED ط­ظˆط§ظ„ظٹظ† ط§ظ„ظ…ظ„ط¹ط¨: ط§ظ„ظƒظ„ط§ظ… ط¨ظٹط¬ط±ظٹطŒ ظˆظƒظ„ ط´ظˆظٹط© ط¨ظٹط¹ظ…ظ„ ط¬ظ„ظٹطھط´ */
const LED_TXT='طھط¹ط±ظٹطµ ظپظˆطھ ط¨ظˆظ„';
const ledSet=[[0,-22,0,64],[0,22.6,Math.PI,64],[-33,0,Math.PI/2,44],[33,0,-Math.PI/2,44]].map(([x,z,ry,len])=>{
 const W=Math.round(len*16),H=64,cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(len,1.6),pbr({color:0,emissive:0xffffff,emissiveIntensity:1.25,emissiveMap:tex}));
 m.position.set(x,.8,z);m.rotation.y=ry;field.add(m);
 return{cv,ctx:cv.getContext('2d'),tmp,tc:tmp.getContext('2d'),tex,W,H,off:Math.random()*400,last:0,next:0,gUntil:0};
});
/* ظˆطµظ„ط§طھ ظƒظ†ط³ط§ط¦ظٹط© ط±ظƒظ†ظٹط© طھط±ط¨ط· ظ„ظˆط­ط§طھ ط§ظ„ط´ط§ط´ط© ط¨ط¨ط¹ط¶ظ‡ط§ ظ…ظ† ط؛ظٹط± ظپط¬ظˆط§طھ */
for(const[x,z,ry]of[[-33,-22,-Math.PI/4],[33,-22,Math.PI/4],[-33,22,-3*Math.PI/4],[33,22,3*Math.PI/4]]){
 const cv=document.createElement('canvas');cv.width=512;cv.height=64;
 const cx=cv.getContext('2d');cx.fillStyle='#10132f';cx.fillRect(0,0,512,64);cx.fillStyle='#d4ff3f';cx.font='900 38px Cairo';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('STADIUM LIVE',256,34);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(8.5,1.6),pbr({color:0,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:1.2}));
 panel.position.set(x,.8,z);panel.rotation.y=ry;field.add(panel);
}
function ledPaint(L,now,glitch){
 const{tmp,tc,W,H}=L;
 tc.fillStyle='#10132f';tc.fillRect(0,0,W,H);tc.font='900 40px Cairo,Tahoma';tc.fillStyle='#d4ff3f';tc.textBaseline='middle';tc.textAlign='left';
 const tw=tc.measureText(LED_TXT).width+160,off=now/1000*90+L.off;
 for(let x=-(off%tw)-tw;x<W+tw;x+=tw)tc.fillText(LED_TXT,x,H/2+2);
 const c=L.ctx;c.fillStyle='#10132f';c.fillRect(0,0,W,H);c.drawImage(tmp,0,0);
 if(glitch){for(let k=0;k<5;k++){const sy=Math.random()*H|0,h=3+Math.random()*10|0,dx=(Math.random()-.5)*90|0;c.fillStyle='#10132f';c.fillRect(0,sy,W,h);c.drawImage(tmp,0,sy,W,h,dx,sy,W,h)}}
 L.tex.needsUpdate=true;
}
function ledFx(now){
 for(const L of ledSet){
  if(now>L.next){L.next=now+3000+Math.random()*5000;L.gUntil=now+180+Math.random()*260}
  const glitch=now<L.gUntil;
  if(!glitch&&now-L.last<50)continue;
  if(glitch&&now-L.last<33)continue;
  L.last=now;ledPaint(L,now,glitch);
 }
}
const fans=[[],[],[]],COLORS=[0xb22222,0x3b5998,0xd4a017,0xf5f5dc,0x6b8e23,0x8b4513];
function stand(cx,cz,len,ry){
 const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=ry;field.add(g);
 for(let r=0;r<15;r++){const top=1+r*.9+(r>7?2.2:0),st=new THREE.Mesh(new RoundedBoxGeometry(len,top,1.8,2,.12),new THREE.MeshStandardMaterial({color:r>9?0xb8913f:(r%2?0x8a5a2b:0x6b4423),roughness:.85,metalness:0}));st.position.set(0,top/2,-r*1.8);st.castShadow=st.receiveShadow=true;g.add(st);
  for(let x=-len/2+.6;x<len/2;x+=.75)fans[Math.random()*3|0].push({g,x:x+Math.random()*.3,y:top,z:-r*1.8})}
 const roof=new THREE.Mesh(new RoundedBoxGeometry(len,.4,4,2,.15),flat(0x7a3b1e));roof.position.set(0,18,-22);g.add(roof);
 const fascia=new THREE.Mesh(new THREE.CylinderGeometry(len*.72,len*.72,.55,32,1,true,0,Math.PI),pbr({color:0x17213f,roughness:.38,metalness:.45}));
 fascia.rotation.z=Math.PI/2;fascia.rotation.y=Math.PI/2;fascia.position.set(0,17,-24);g.add(fascia);
 for(let x=-len/2+3;x<len/2;x+=6){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,18,8),pbr({color:0x9aa7bd,metalness:.7,roughness:.25}));beam.position.set(x,9,-23.5);g.add(beam)}
}
stand(0,-24,70,0);stand(0,26,70,Math.PI);stand(-36,0,44,Math.PI/2);stand(36,0,44,-Math.PI/2);
const crowd=fans.map(list=>{
 const grp=new THREE.Group(),body=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.38,.9,6),new THREE.MeshLambertMaterial(),list.length),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.27,8,6),new THREE.MeshLambertMaterial(),list.length),o=new THREE.Object3D(),c=new THREE.Color();
 list.forEach((f,i)=>{f.g.updateMatrixWorld();o.position.set(f.x,f.y+.45,f.z);f.g.localToWorld(o.position);o.updateMatrix();body.setMatrixAt(i,o.matrix);o.position.y+=.68;o.updateMatrix();head.setMatrixAt(i,o.matrix);
  body.setColorAt(i,c.setHex(COLORS[Math.random()*6|0]));head.setColorAt(i,c.setHex([0xf1c27d,0xc68642,0x8d5524][i%3]))});
 const hands=new THREE.InstancedMesh(new THREE.TorusGeometry(.42,.08,4,10,Math.PI).rotateZ(Math.PI),new THREE.MeshLambertMaterial({color:0xc68642}),list.length),m4=new THREE.Matrix4(),v=new THREE.Vector3();
 list.forEach((f,i)=>{body.getMatrixAt(i,m4);v.setFromMatrixPosition(m4);o.position.set(v.x,v.y+1.05,v.z);o.rotation.y=f.g.rotation.y;o.updateMatrix();hands.setMatrixAt(i,o.matrix)});hands.visible=false;
 grp.add(body,head,hands);scene.add(grp);return grp;
});
const flags=Array.from({length:18},(_,i)=>{const h=new THREE.Group(),c=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.3,6,1).translate(1.1,0,0),new THREE.MeshBasicMaterial({color:COLORS[i%2],side:THREE.DoubleSide}));c.position.y=1.6;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.6),flat(0xdddddd));pole.position.y=1;h.add(pole,c);h.position.set(-34+i*4,3,-26);field.add(h);return h});
const apron=new THREE.Mesh(new THREE.PlaneGeometry(72,48).rotateX(-Math.PI/2),pbr({color:0x7a2f2a}));apron.position.y=-.08;field.add(apron);
for(const x of[-38,38])for(const z of[-34,24]){box(.5,18,.5,x,9,z,0x6b4423);const l=new THREE.Mesh(new THREE.BoxGeometry(3.5,1.8,.6),glow(0xfffbe0,4));l.position.set(x,18.5,z);l.lookAt(0,0,0);field.add(l)}
const pmrem=new THREE.PMREMGenerator(gl);const envTex=pmrem.fromScene(new RoomEnvironment(),.04).texture;
let envMap=envTex;
new RGBELoader().load('https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/textures/equirectangular/moonless_golf_1k.hdr',t=>{t.mapping=THREE.EquirectangularReflectionMapping;envMap=pmrem.fromEquirectangular(t).texture;t.dispose();applyGfx()},undefined,()=>console.warn('HDRI failed, using room light'));
const GFX={q:3,rt:1,refl:1,dl:0,gr:0,tm:'aces',ex:.85};
const TONES={aces:THREE.ACESFilmicToneMapping,agx:THREE.AgXToneMapping,reinhard:THREE.ReinhardToneMapping,cineon:THREE.CineonToneMapping};
try{Object.assign(GFX,JSON.parse(localStorage.tfbGfx))}catch{}
const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.035,.14,3).translate(0,.07,0),pbr({roughness:.9}),14000);
{const o=new THREE.Object3D(),c=new THREE.Color(),px=g2.getImageData(0,0,2048,1366).data;
 for(let i=0;i<grass.count;i++){const x=Math.random()*65.8-32.9,z=Math.random()*43.8-21.9,k=(((z+22)/44*1366|0)*2048+((x+33)/66*2048|0))*4;
  o.position.set(x,0,z);o.rotation.set(Math.random()*.4-.2,Math.random()*6.3,Math.random()*.4-.2);o.scale.setScalar(.6+Math.random()*.7);o.updateMatrix();grass.setMatrixAt(i,o.matrix);
  grass.setColorAt(i,c.setRGB(px[k]/255,px[k+1]/255,px[k+2]/255,THREE.SRGBColorSpace))}
 grass.receiveShadow=true;field.add(grass)}
for(const x of[-30,30])for(const z of[-20,20]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.5,8),white);p.position.set(x,.75,z);const f=new THREE.Mesh(new THREE.PlaneGeometry(.7,.45),pbr({color:0xd4ff3f,side:THREE.DoubleSide}));f.position.set(x-Math.sign(x)*.35,1.27,z);field.add(p,f)}
const glass=coat({color:0x88bbff,transparent:true,opacity:.35,depthWrite:false});
for(const x of[-9,9]){box(7,.25,1.3,x,.12,-21.2,0x222844);box(6.6,.35,.5,x,.5,-21.5,0xd4ff3f);
 const r=new THREE.Mesh(new RoundedBoxGeometry(7.2,.12,1.7,2,.05),glass),b=new THREE.Mesh(new THREE.BoxGeometry(7,1.4,.06),glass);r.position.set(x,2.65,-21.3);b.position.set(x,1.5,-21.9);b.scale.y=1.6;field.add(r,b)}
{const n=48,m=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,18,8),pbr({color:0x8892aa,metalness:.6,roughness:.35}),n),o=new THREE.Object3D();
 for(let i=0;i<n;i++){const j=i%24;o.position.set(-34+j*3,9,i<24?-49:51);o.updateMatrix();m.setMatrixAt(i,o.matrix)}field.add(m)}
const scv=document.createElement('canvas');scv.width=512;scv.height=192;const stx=new THREE.CanvasTexture(scv);stx.colorSpace=THREE.SRGBColorSpace;
function screenDraw(a,b){const x=scv.getContext('2d');x.fillStyle='#090b1f';x.fillRect(0,0,512,192);x.fillStyle='#d4ff3f';x.font='900 120px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(a+' - '+b,256,100);stx.needsUpdate=true}
screenDraw(0,0);
{const m=new THREE.Mesh(new THREE.PlaneGeometry(16,6),pbr({color:0,emissive:0xffffff,emissiveMap:stx}));m.position.set(0,23,-45);field.add(m)}
const push=Array.from({length:24},()=>new THREE.Vector3(999,0,999)),wind={value:0};
const blades=new THREE.InstancedMesh(new THREE.ConeGeometry(.045,.26,3,3,true).translate(0,.13,0),pbr({roughness:.8,side:THREE.DoubleSide}),Math.min(innerWidth,innerHeight)<700?22000:48000);
blades.material.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uPush:{value:push},uT:wind});
 sh.vertexShader='uniform vec3 uPush[24];uniform float uT;\n'+sh.vertexShader.replace('#include <project_vertex>',`vec4 w=modelMatrix*(instanceMatrix*vec4(transformed,1.));
 float hf=clamp(position.y/.26,0.,1.),bend=hf*hf;
 w.xz+=vec2(sin(uT*2.2+w.x*.35+w.z*.2),cos(uT*1.7+w.z*.4))*.09*bend;
 for(int i=0;i<24;i++){vec2 d=w.xz-uPush[i].xz;float L=length(d),f=(1.-smoothstep(.2,1.25,L))*(1.-smoothstep(.4,1.5,uPush[i].y));w.xz+=d/max(L,.01)*f*.35*bend;w.y*=1.-f*.75*hf;}
 vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;`)};
{const o=new THREE.Object3D(),c=new THREE.Color(),px=g2.getImageData(0,0,2048,1366).data;
 for(let i=0;i<blades.count;i++){const x=Math.random()*65.8-32.9,z=Math.random()*43.8-21.9,k=(((z+22)/44*1366|0)*2048+((x+33)/66*2048|0))*4;
  o.position.set(x,0,z);o.rotation.set(Math.random()*.5-.25,Math.random()*6.3,Math.random()*.5-.25);o.scale.setScalar(.6+Math.random()*.7);o.updateMatrix();blades.setMatrixAt(i,o.matrix);
  blades.setColorAt(i,c.setRGB(px[k]/255,px[k+1]/255,px[k+2]/255,THREE.SRGBColorSpace).multiplyScalar(.85+Math.random()*.4))}
 blades.receiveShadow=true;blades.frustumCulled=false;blades.visible=false;field.add(blades)}
[0,1].map(t=>{const grp=new THREE.Group(),bx=(t?1:-1)*12.6,o=new THREE.Object3D();scene.add(grp);
 const kit=pbr({color:t?0x2266ff:0xe63333}),skin=pbr({color:0xc68642}),dark=pbr({color:0x14172e}),seat=coat({color:0x20264a});
 const part=(geo,mat,list,to=grp)=>{const m=new THREE.InstancedMesh(geo,mat,5*list.length);let n=0;for(let i=0;i<5;i++)for(const[x,y,z]of list){o.position.set(bx+(i-2)*1.75+x,y,-30+z);o.updateMatrix();m.setMatrixAt(n++,o.matrix)}m.castShadow=true;to.add(m)};
 part(new THREE.CapsuleGeometry(.58,.42,4,10).rotateX(Math.PI/2),seat,[[0,1.2,-.5]],scene);
 return grp});
const coaches=[],subs=[];
/* ظٹط¬ظ…ط¹ ط§ظ„ظ…ظˆط¯ظٹظ„ ظپظٹ ظ…ظٹط´ط§طھ ظ‚ظ„ظٹظ„ط©طŒ ظˆظٹظ†ط²ظ‘ظ„ ط§ظ„ط¥ظٹط¯ظٹظ† ظ„ظˆ ظˆط§ظ‚ظپ T */
function prep(root){
 root.updateMatrixWorld(true);const groups=new Map();
 root.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone().applyMatrix4(m.matrixWorld),key=m.material.uuid+Object.keys(g.attributes).sort()+!!g.index;
  if(!groups.has(key))groups.set(key,{mat:m.material,list:[]});groups.get(key).list.push(g)});
 const out=new THREE.Group();for(const{mat,list}of groups.values()){const g=list.length>1?mergeGeometries(list):list[0];if(g)out.add(new THREE.Mesh(g,mat));else list.forEach(x=>out.add(new THREE.Mesh(x,mat)))}
 const bb=new THREE.Box3().setFromObject(out),H=bb.max.y-bb.min.y;
 if((bb.max.x-bb.min.x)/H>.7){const sy=bb.min.y+.69*H,sx=.095*H;out.children.forEach(m=>{const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),h=(y-bb.min.y)/H;if(h<.5||h>.8)continue;const w=THREE.MathUtils.smoothstep(Math.abs(x),sx*.7,sx*1.5);if(!w)continue;
   const sg=Math.sign(x),an=-1.25*w,dx=Math.abs(x)-sx,dy=y-sy;p.setXY(i,sg*(sx+dx*Math.cos(an)-dy*Math.sin(an)),sy+dx*Math.sin(an)+dy*Math.cos(an))}
  m.geometry.computeVertexNormals()})}
 return{scene:out,bb:new THREE.Box3().setFromObject(out)}}
function sitSubs(M){if(subs.length)return;[0,1].forEach(t=>{for(let i=0;i<5;i++){const a=actor(M[i==4?2+t:t],t?0x2266ff:0xe63333);a.g.remove(a.g.children[1]);a.u.uSit.value=1.5;a.g.position.set((t?12.6:-12.6)+(i-2)*1.75,-.53,-30.25);subs.push({...a,t})}})}
function stadFx(dt,now){
 ledFx(now);
 subs.forEach((q,i)=>q.g.position.y=-.53+(cele&&cele.t==q.t?Math.abs(Math.sin(now/130+i))*.5:0));
 coaches.forEach(c=>{const happy=cele&&cele.t==c.t,dx=c.to-c.g.position.x,walk=!happy&&Math.abs(dx)>.15;
  if(walk){const st=Math.sign(dx)*Math.min(Math.abs(dx),2.2*dt);c.g.position.x+=st;c.ph+=Math.abs(st)*2.4}
  else if((c.wait-=dt)<0){c.wait=2+Math.random()*3;c.to=(c.t?1:-1)*(2+Math.random()*9)}
  c.u.uPh.value=c.ph;c.u.uAmp.value+=((walk?.8:0)-c.u.uAmp.value)*.15;
  c.u.uUp.value+=((happy?1:0)-c.u.uUp.value)*.15;c.u.uAim.value+=((!walk&&!happy&&Math.sin(now/900+c.t*3)>.5?.8:0)-c.u.uAim.value)*.1;
  c.g.rotation.y=walk?Math.sign(dx)*1.5708:0;c.body.position.y=happy?Math.abs(Math.sin(now/140))*.6:Math.abs(Math.sin(c.ph))*.08*c.u.uAmp.value});
 wind.value=now/1000;
 if(blades.visible){pl.forEach((p,i)=>{if(i<22)push[i].set(p.g.position.x,0,p.g.position.z)});push[22].set(ball.position.x,ball.position.y,ball.position.z);if(referee)push[23].set(referee.g.position.x,0,referee.g.position.z)}
 const h=netHitS;if(!h)return;h.t+=dt;const n=nets.find(q=>q.d==h.d),a=n.g.attributes.position,b=n.base,amp=h.t>2?0:1.2*Math.exp(-2.2*h.t)*Math.cos(13*h.t);
 for(let i=0;i<a.count;i++){const x=b[i*3],y=b[i*3+1],z=b[i*3+2],back=Math.min(1,Math.max(0,(Math.abs(x)-30)/1.6)),sag=amp*back*Math.exp(-((y-h.y)**2+(z-h.z)**2)/4);a.setXYZ(i,x+h.d*sag,y-Math.abs(sag)*.15,z)}
 a.needsUpdate=true;if(h.t>2)netHitS=null}
function saveGfx(){try{localStorage.tfbGfx=JSON.stringify(GFX)}catch{}}
function applyGfx(){
 const q=Math.max(0,Math.min(3,+GFX.q)),dpr=devicePixelRatio||1;
 gl.setPixelRatio(Math.min(dpr,[1,1.25,1.5,3][q])*(GFX.dl?.75:1));tex.anisotropy=gl.capabilities.getMaxAnisotropy();
 gl.shadowMap.enabled=q>=1&&!!GFX.rt;gl.shadowMap.type=THREE.PCFSoftShadowMap;
 const size=[512,1024,2048,4096][q];
 sun.castShadow=gl.shadowMap.enabled;
 spots.forEach(lt=>{lt.castShadow=q>=3&&!!GFX.rt;lt.shadow.mapSize.set(q>=3?2048:1024,q>=3?2048:1024);lt.shadow.bias=-.0008;if(lt.shadow.map){lt.shadow.map.dispose();lt.shadow.map=null}});
 usePost=q>=2;
 if(usePost&&!post){
  post=new EffectComposer(gl,new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4}));post.addPass(new RenderPass(scene,cam));
  ssao=new SSAOPass(scene,cam,innerWidth,innerHeight);ssao.kernelRadius=32;ssao.minDistance=.002;ssao.maxDistance=.12;post.addPass(ssao);
  bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.5,.45,.8);post.addPass(bloom);post.addPass(new OutputPass());
 }
 if(ssao)ssao.enabled=usePost&&!!GFX.rt;
 if(bloom)bloom.enabled=usePost;
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 sun.shadow.mapSize.set(size,size);sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
 Object.assign(sun.shadow.camera,{left:-60,right:60,top:45,bottom:-45,near:1,far:120});sun.shadow.camera.updateProjectionMatrix();
 scene.environment=(q>=2&&GFX.refl)?envMap:null;
 gl.toneMapping=TONES[GFX.tm]||TONES.aces;gl.toneMappingExposure=+GFX.ex||.85;blades.visible=!!GFX.gr;grass.visible=q>=2&&!GFX.gr;if(ssao&&GFX.gr)ssao.enabled=false;
 $('gr').checked=!!GFX.gr;
 $('tm').value=GFX.tm;$('ex').value=gl.toneMappingExposure;
 scene.traverse(o=>{if(o.isMesh&&o.material)o.material.needsUpdate=true});
 $('gq').value=q;$('rt').checked=!!GFX.rt;$('refl').checked=!!GFX.refl;$('dl').checked=!!GFX.dl;
 resize();
}
$('gq').onchange=()=>{GFX.q=+$('gq').value;saveGfx();applyGfx()};
$('rt').onchange=()=>{GFX.rt=$('rt').checked?1:0;saveGfx();applyGfx()};
$('refl').onchange=()=>{GFX.refl=$('refl').checked?1:0;saveGfx();applyGfx()};
$('gr').onchange=()=>{GFX.gr=$('gr').checked?1:0;saveGfx();applyGfx()};
$('dl').onchange=()=>{GFX.dl=$('dl').checked?1:0;saveGfx();applyGfx()};
$('tm').onchange=()=>{GFX.tm=$('tm').value;saveGfx();applyGfx()};
$('ex').oninput=()=>{GFX.ex=+$('ex').value;gl.toneMappingExposure=GFX.ex;saveGfx()};
applyGfx();
const ball=new THREE.Group();scene.add(ball);
new GLTFLoader().load('b.glb',g=>{const b=new THREE.Box3().setFromObject(g.scene),k=.55/(b.max.y-b.min.y);g.scene.scale.multiplyScalar(k);g.scene.position.copy(b.getCenter(new THREE.Vector3())).multiplyScalar(-k);g.scene.traverse(m=>{if(!m.isMesh||!m.material.isMeshStandardMaterial)return;const p=coat();THREE.MeshStandardMaterial.prototype.copy.call(p,m.material);p.defines={STANDARD:'',PHYSICAL:''};p.roughness=.35;m.material=p;m.castShadow=true});ball.add(g.scene)},undefined,()=>ball.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.27,1),pbr({color:0xffffff,flatShading:true}))));
const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1.05,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd23f}));ring.position.y=.05;scene.add(ring);
const tgRing=new THREE.Mesh(new THREE.RingGeometry(1.25,1.65,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x25e6d9,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false}));tgRing.visible=false;scene.add(tgRing);

const draco=new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
const loader=new GLTFLoader().setDRACOLoader(draco);
/* ط§ظ„ظ…ط¯ط±ط¨: t1 ظˆ t2 ظ…ط¶ط؛ظˆط·ظٹظ† ط¨ظ€ DracoطŒ ظ„ط§ط²ظ… ظٹطھط­ظ…ظ„ظˆط§ ط¨ط¹ط¯ طھط¹ط±ظٹظپ ط§ظ„ظ„ظˆط¯ط± */
['t1','t2'].forEach((f,t)=>loader.load(f+'.glb',m=>{
 const a=actor(prep(m.scene),t?0x2266ff:0xe63333);a.g.remove(a.g.children[1]);a.g.position.set(t?7:-7,0,-28.6);coaches.push({...a,t,to:a.g.position.x,wait:1+t})
},undefined,e=>console.warn('coach '+f,e)));
const models=Promise.all(['tm1','tm3','gl1','gl2','ref'].map(f=>loader.loadAsync(f+'.glb').catch(()=>{console.warn('missing '+f);return null}))).then(list=>{if(GFX.q>=3)list.forEach(smooth);return list});
function smooth(src){src?.scene.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,tris=(g.index?g.index.count:g.attributes.position.count)/3;if(tris>15000)return;
 try{m.geometry=LoopSubdivision.modify(g,1,{split:true,uvSmooth:false,preserveEdges:true})}catch(e){console.warn('subdivide',e)}})}
/* طھط­ط±ظٹظƒ ط§ظ„ط±ط¬ظ„ظٹظ† ظˆط§ظ„ط¥ظٹط¯ظٹظ†: ط§ظ„ظ…ظˆط¯ظٹظ„ط§طھ ظ…ظپظٹظ‡ط§ط´ ط¹ط¶ظ… ظپط¨ظ†ط­ط±ظƒ ط§ظ„ظ†ظ‚ط· ظ†ظپط³ظ‡ط§ */
const RIG=`#include <begin_vertex>
float h=(transformed.y-uMin)/uH, xn=transformed.x/uH, sd=clamp(xn/.03,-1.,1.);
float arm=smoothstep(.085,.125,abs(xn))*smoothstep(.40,.46,h)*(1.-smoothstep(.72,.80,h));
float leg=(1.-smoothstep(.22,.52,h))*(1.-arm), sw=sin(uPh)*uAmp;
transformed.yz=mix(transformed.yz,swing(transformed.yz,uMin+.28*uH,-max(0.,sd*cos(uPh))*uAmp*1.1),leg*(1.-smoothstep(.24,.32,h)));
transformed.yz=mix(transformed.yz,swing(transformed.yz,uMin+.52*uH,sd*sw*.8+uKick*step(0.,xn)*1.4),leg);
transformed.yz=mix(transformed.yz,swing(transformed.yz,uMin+.28*uH,-uSit),leg*(1.-smoothstep(.24,.32,h)));
transformed.yz=mix(transformed.yz,swing(transformed.yz,uMin+.52*uH,uSit),leg);
transformed.y+=leg*max(0.,sd*cos(uPh))*uAmp*.08*uH;
transformed.yz=mix(transformed.yz,swing(transformed.yz,uMin+.74*uH,-sd*sw*(1.-uAim)+uUp*2.7+uAim*1.3+sd*uJaw),arm);
float torso=step(.40,h)*(1.-step(.76,h));
transformed.z=mix(transformed.z,min(transformed.z,.055*uH),uDance*torso);
transformed.x=mix(transformed.x,clamp(transformed.x,-.115*uH,.115*uH),uDance*torso);
transformed.x+=uSway*uH*sin(clamp(h/.82,0.,1.)*3.14159);`;
function robe(src,fallback){
 let out=fallback;
 try{src.scene.traverse(m=>{
  if(!m.isMesh||!m.material.map)return;const P=m.geometry.attributes.position,UV=m.geometry.attributes.uv,b=new THREE.Box3().setFromBufferAttribute(P),H=b.max.y-b.min.y;
  let best=0,z=-1e9;for(let i=0;i<P.count;i++){const h=(P.getY(i)-b.min.y)/H;if(h>.28&&h<.34&&Math.abs(P.getX(i))<.08*H&&P.getZ(i)>z){z=P.getZ(i);best=i}}
  const img=m.material.map.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
  const d=x.getImageData(Math.min(img.width-1,UV.getX(best)*img.width|0),Math.min(img.height-1,UV.getY(best)*img.height|0),1,1).data;
  out=new THREE.Color().setRGB(d[0]/255,d[1]/255,d[2]/255,THREE.SRGBColorSpace);
 })}catch(e){console.warn(e)}
 return out;
}
function actor(src,color){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const u={uSit:{value:0},uPh:{value:0},uAmp:{value:0},uKick:{value:0},uUp:{value:0},uAim:{value:0},uJaw:{value:0},uDance:{value:0},uSway:{value:0},uMin:{value:0},uH:{value:1}};
 if(src){
  const o=src.scene.clone(true),box3=new THREE.Box3().setFromObject(o),k=2.6/(box3.max.y-box3.min.y);
  o.traverse(m=>{
   if(!m.isMesh)return;m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,mu={...u,uMin:{value:(src.bb||bb).min.y},uH:{value:(src.bb||bb).max.y-(src.bb||bb).min.y}};
   m.material=m.material.clone();m.material.metalness=0;m.material.roughness=.6;m.frustumCulled=false;
   m.material.onBeforeCompile=sh=>{Object.assign(sh.uniforms,mu);
    sh.vertexShader='uniform float uSit,uPh,uAmp,uKick,uUp,uAim,uJaw,uDance,uSway,uMin,uH;\nvec2 swing(vec2 p,float c,float a){float d=c-p.x;return vec2(c-d*cos(a)+p.y*sin(a),d*sin(a)+p.y*cos(a));}\n'+sh.vertexShader.replace('#include <begin_vertex>',RIG)};
  });
  o.scale.multiplyScalar(k);o.position.y=-box3.min.y*k;o.rotation.y=TURN;body.add(o);
 }else{const c=new THREE.Mesh(new THREE.CapsuleGeometry(.5,1.4),pbr({color}));c.position.y=1.2;body.add(c)}
 const disc=new THREE.Mesh(new THREE.CircleGeometry(.65,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.55}));disc.position.y=.03;g.add(disc);
 const skin=pbr({color:0xc68642}),cloth=pbr({color:src&&!src.bb?robe(src,color):color});
 const arms=[-1,1].map(d=>{const arm=new THREE.Group();arm.position.set(d*.36,1.83,.05);
  const part=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);arm.add(m)},tube=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,14).rotateX(Math.PI/2),ball3=r=>new THREE.SphereGeometry(r,12,10),finger=new THREE.CapsuleGeometry(.028,.11,4,8).rotateX(Math.PI/2);
  part(ball3(.15),cloth,0,0,0);part(tube(.12,.14,.45),cloth,0,0,.22);part(ball3(.12),cloth,0,0,.44);part(tube(.165,.115,.4),cloth,0,0,.64);
  part(new THREE.TorusGeometry(.155,.022,8,18),cloth,0,0,.84);part(tube(.06,.07,.16),skin,0,0,.86);part(ball3(.09).scale(1.1,.55,1.2),skin,0,0,.98);
  for(let f=-1.5;f<2;f++)part(finger,skin,f*.047,0,1.11);part(finger,skin,-d*.12,0,.99);
  arm.visible=false;body.add(arm);return arm});
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);return{arms,g,body,u,ph:0,amp:0,kick:0};
}
function animate(a,x,z,dt){
 const m=Math.hypot(x-a.g.position.x/FS,z-a.g.position.z/FS),run=m<2?Math.min(1,m/dt/5):0;
 a.amp+=(run-a.amp)*Math.min(1,dt*10);if(m<2)a.ph+=m*2.4;
 a.g.position.set(x*FS,0,z*FS);a.kick=Math.max(0,a.kick-dt);
 a.u.uPh.value=a.ph;a.u.uAmp.value=a.amp;a.u.uKick.value=Math.sin(a.kick/.35*Math.PI);
 a.body.position.y=Math.abs(Math.sin(a.ph))*.18*a.amp+Math.sin(performance.now()/400+x)*.015;
 a.body.rotation.x=a.amp*.18;a.body.rotation.z=0;
}
let pl=[],referee;
async function buildPlayers(){
 const M=await models;sitSubs(M);
 const FORMS={'4-3-3':[4,3,3],'4-4-2':[4,4,2],'3-5-2':[3,5,2],'3-4-3':[3,4,3]};
function teamForm(t){const q=Object.values(room?.players||{}).find(x=>x.side==t&&x.form);const c=FORMS[q?q.form:(t?'4-4-2':'4-3-3')]||FORMS['4-3-3'];
 const xs=[-19,-10,-3],out=[[-28,0]];c.forEach((n,li)=>{const gap=[0,0,16,11,8.5,7][n];for(let k=0;k<n;k++)out.push([xs[li],(k-(n-1)/2)*gap])});return out}
 pl=ROSTER.map((r,i)=>{
  const t=i<11?0:1,gk=i%11==0,f=teamForm(t)[i%11],hx=t?-f[0]:f[0];
  return{...actor(M[gk?2+t:t],t?0x2266ff:0xe63333),t,hx,hz:f[1],x:hx,z:f[1],r:t?-1.57:1.57,gk,cd:0,skill:0,skillCd:0,slide:0,fallT:0};
 });
 referee=actor(M[4],0x111111);referee.g.position.set(0,0,6*FS);
}

/* ---------- ط§ظ„طھط­ظƒظ… ---------- */
const inp={v:0,tg:0,pt:-1,x:0,z:0,s:0,p:0,k:0,l:0,c:0,f:0,m:0,ax:0,az:0},keys={};
const chargeAt={};
function chargeStart(a){chargeAt[a]=performance.now()}
function chargeEnd(a){if(!chargeAt[a])return;inp[a+'r']=(inp[a+'r']||0)+1;inp[a+'w']=Math.min(1,(performance.now()-chargeAt[a])/1100);chargeAt[a]=0}
const NAMES={up:'ظپظˆظ‚',down:'طھط­طھ',left:'ط´ظ…ط§ظ„',right:'ظٹظ…ظٹظ†',s:'ط¬ط±ظٹ',k:'ط´ظˆطھ',p:'ط¨ط§طµ',l:'ظ‚ط·ط¹',c:'ظ…ظ‡ط§ط±ط© ط§ظ„ط­ظ…ط§ظٹط©',f:'ط¶ط±ط¨ ظ†ط§ط±'};
let binds={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',s:'ShiftLeft',k:'Mouse0',p:'Mouse2',l:'Space',c:'KeyE',f:'KeyF'},wait4='';
try{Object.assign(binds,JSON.parse(localStorage.tfbKeys))}catch{}
function drawBinds(){$('binds').innerHTML=Object.entries(NAMES).map(([a,n])=>`<button data-b="${a}">${n}: ${wait4==a?'ط§ط¶ط؛ط·...':binds[a]}</button>`).join('')}
$('set').onclick=()=>{$('binds').hidden=!$('binds').hidden;drawBinds()};
$('binds').onclick=e=>{const a=e.target.dataset.b;if(a){wait4=a;drawBinds()}};
function press(c,e){
 if(started&&!wait4&&/^Digit[1-4]$/.test(c))pickPass(+c[5]-1);
 if(wait4){e.preventDefault();if(c!='Escape')binds[wait4]=c;wait4='';drawBinds();try{localStorage.tfbKeys=JSON.stringify(binds)}catch{}return}
 keys[c]=1;if(!started)return;
 if(c==binds.left)inp.dv=-1;if(c==binds.right)inp.dv=1;
  if((inp.v||own==ctl[uid])&&(c==binds.left||c==binds.right))cycle(c==binds.right?1:-1);
 for(const a of['p','k','l','c','f'])if(binds[a]==c){inp[a]++;inp.m=c.startsWith('Mouse')?1:0;if(a=='p'||a=='k')chargeStart(a)}
}
onkeydown=e=>{if(started&&(e.code=='Space'||e.code.startsWith('Arrow')))e.preventDefault();if(!e.repeat)press(e.code,e)};
onkeyup=e=>{keys[e.code]=0;for(const a of['p','k'])if(binds[a]==e.code)chargeEnd(a)};
onpointerdown=e=>{if(e.pointerType=='mouse'&&(wait4||e.target==gl.domElement))press('Mouse'+e.button,e)};
onpointerup=e=>{keys['Mouse'+e.button]=0;for(const a of['p','k'])if(binds[a]=='Mouse'+e.button)chargeEnd(a)};
oncontextmenu=e=>e.preventDefault();
const ray=new THREE.Raycaster(),ground=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();let mouse;
onpointermove=e=>{if(e.pointerType=='mouse')mouse=new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)};
let touch={x:0,z:0},ts=0;
const st=$('stick'),mv=e=>{const b=st.getBoundingClientRect();touch={x:(e.clientX-b.x-65)/50,z:(e.clientY-b.y-65)/50}};
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);mv(e)};
st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))mv(e)};
st.onpointerup=st.onpointercancel=()=>touch={x:0,z:0};
for(const b of $('btns').children){const a=b.dataset.a;b.onpointerdown=()=>{if(a=='s')ts=1;else{inp[a]++;inp.m=0;if(a=='p'||a=='k')chargeStart(a)}};b.onpointerup=b.onpointercancel=()=>{if(a=='s')ts=0;else if(a=='p'||a=='k')chargeEnd(a)}}
function mates(){const i=ctl[uid],p=pl[i];if(!p)return[];const d=p.t?-1:1,a=j=>Math.atan2((pl[j].z-p.z)*d,(pl[j].x-p.x)*d);
 return pl.map((q,j)=>j).filter(j=>j!=i&&pl[j].t==p.t&&!pl[j].dead).sort((x,y)=>a(x)-a(y))}
function setAim(on){const i=ctl[uid],p=pl[i];inp.v=on&&p&&(sp&&sp.i==i&&sp.ready||own==i)?1:0;
 if(inp.v&&(inp.pt<0||!pl[inp.pt]||pl[inp.pt].dead||pl[inp.pt].t!=p.t))inp.pt=frontMate();}
let manualT=0,manualPick=false;
const inCone=(p,q)=>{if(!p||!q)return false;const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;return (dx*Math.sin(p.r)+dz*Math.cos(p.r))/l>.7&&l<40};
function frontMate(){const i=ctl[uid],p=pl[i];if(!p)return -1;let best=-1,bd=1e9;
 pl.forEach((q,j)=>{if(j==i||q.t!=p.t||q.dead||!inCone(p,q))return;const l=dist(p,q);if(l<bd){bd=l;best=j}});return best}
function spotPass(i,tx,tz,pw){
 const p=pl[i],d=Math.hypot(tx-p.x,tz-p.z)||1;B.to=-1;
 if(pw>.25){const T=.9+.5*pw,v=d*.8/(1-Math.pow(.45,T));kick(i,tx,tz,v,9*T)}
 else kick(i,tx,tz,Math.min(32,13+d));
}
function lobPass(i,pw,pt=-1){
 const p=pl[i];let best=-1,bd=1e9;
 if(pt>=0&&pl[pt]&&!pl[pt].dead&&pt!=i&&pl[pt].t==p.t&&inCone(p,pl[pt]))best=pt,bd=dist(p,pl[pt]);else pl.forEach((q,j)=>{if(j==i||q.t!=p.t||q.dead)return;const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,c=(dx*Math.sin(p.r)+dz*Math.cos(p.r))/l;if(inCone(p,q)&&l<bd){bd=l;best=j}});
 let ux=Math.sin(p.r),uz=Math.cos(p.r);
 if(best>=0){const q=pl[best],l=Math.hypot(q.x-p.x,q.z-p.z)||1;ux=(q.x-p.x)/l;uz=(q.z-p.z)/l;B.to=best}else B.to=-1;
 const L=6+30*pw,T=.9+.5*pw,v=L*.8/(1-Math.pow(.45,T));
 kick(i,p.x+ux*L,p.z+uz*L,v,9*T);
}
function frontPass(i,pt=-1){
 const p=pl[i];let best=-1,bd=1e9;
 if(pt>=0&&pl[pt]&&!pl[pt].dead&&pt!=i&&pl[pt].t==p.t&&inCone(p,pl[pt]))best=pt,bd=dist(p,pl[pt]);else pl.forEach((q,j)=>{if(j==i||q.t!=p.t||q.dead)return;const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,c=(dx*Math.sin(p.r)+dz*Math.cos(p.r))/l;if(inCone(p,q)&&l<bd){bd=l;best=j}});
 if(best>=0){const q=pl[best];B.to=best;kick(i,q.x+(q.vx||0)*.3,q.z+(q.vz||0)*.3,Math.min(32,13+bd));return}
 B.to=-1;kick(i,p.x+Math.sin(p.r)*20,p.z+Math.cos(p.r)*20,22);
}
function pickPass(k){const i=ctl[uid],p=pl[i];if(!p||!(own==i||sp&&sp.i==i))return;
 const rel=q=>{let a=Math.atan2(q.x-p.x,q.z-p.z)-p.r;while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return Math.abs(a)};
 const list=pl.map((q,j)=>j).filter(j=>j!=i&&pl[j].t==p.t&&!pl[j].dead&&inCone(p,pl[j])).sort((a,b)=>rel(pl[a])-rel(pl[b]));
 manualPick=true;inp.pt=list[k]??-1}
function cycle(n){const l=mates().filter(j=>inCone(pl[ctl[uid]],pl[j]));if(l.length){manualPick=true;inp.pt=l[(l.indexOf(inp.pt)+n+l.length)%l.length]}}
onwheel=e=>{if(inp.v||own==ctl[uid])cycle(Math.sign(e.deltaY))};
let stickDir=0,autoAim=false;
function readInput(){
 if(!(own==ctl[uid]||sp&&sp.i==ctl[uid])){inp.pt=-1;manualPick=false}
 if((own==ctl[uid]||sp&&sp.i==ctl[uid])&&(!manualPick||inp.pt<0||!pl[inp.pt]||pl[inp.pt].dead||!inCone(pl[ctl[uid]],pl[inp.pt]))){manualPick=false;inp.pt=frontMate()}
 const sx=Math.abs(touch.x)>.6?Math.sign(touch.x):0;if((inp.v||own==ctl[uid])&&sx&&sx!=stickDir)cycle(sx);stickDir=sx;
  const mine=!!(sp&&sp.ready&&sp.i==ctl[uid]);setAim(mine||(own==ctl[uid]&&!!pl[ctl[uid]]?.gk));autoAim=mine;
 if(inp.v&&own!=ctl[uid]&&!(sp&&sp.i==ctl[uid]))inp.v=0;
 const k=a=>keys[binds[a]]?1:0;
 inp.x=k('right')-k('left')||touch.x;inp.z=k('down')-k('up')||touch.z;inp.s=k('s')||ts;
 if(mouse){ray.setFromCamera(mouse,cam);if(ray.ray.intersectPlane(ground,hit)){inp.ax=r2(hit.x/FS);inp.az=r2(hit.z/FS)}}
}

/* ---------- ط§ظ„ظ…ط­ط§ظƒط§ط© (ط¹ظ†ط¯ ط§ظ„ظ‡ظˆط³طھ) ---------- */
let B={x:0,y:.4,z:0,vx:0,vy:0,vz:0},own=-1,last=-1,sc=[0,0],time=LEN,ev=[],evId=0,seen=0,ctl={},inputs={},used={},prevs={},sp=null,cele=null,intro=true,items=[],shots=[],spawn=5,over=false,wait=2;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function emit(k,p=-1,d=0){ev.push({i:++evId,k,p,d});ev=ev.slice(-8);hear()}
function hear(){for(const e of ev)if(e.i>seen){seen=e.i;const n=e.p+1,name=ROSTER[e.p];
 if(e.k=='dive'){if(pl[e.p])pl[e.p].dv={t:0,dir:e.d}}
 else if(e.k=='intro'){{const side=t=>`<div class="side" style="--c:${COL[t]}"><div class="crest">${esc([...room.names[t]||'?'][0])}</div><h3>${esc(room.names[t])}</h3><div class="row">${Object.values(room.players||{}).filter(q=>q.side==t).map(q=>`<div class="chip"><img class="av" src="${Number(q.pic)||1}.png"><b>${esc(q.name)}</b></div>`).join('')||'<div class="chip"><b style="padding:8px">ط§ظ„ط¨ظˆطھ</b></div>'}</div></div>`;
 show(`<div class="vs">${side(0)}${side(1)}<div class="mid">VS</div></div>`)}
 $('say').textContent='ط§ط³طھط¹ط¯ظˆط§';introOn=true;updateSkip();const a=new Audio('st.mp3');introAudio=a;const go=()=>{if(host&&intro){intro=false;emit('start')}};a.onended=a.onerror=go;a.play().catch(()=>setTimeout(go,2000))}
 else if(e.k=='start'){introOn=false;updateSkip();if(introAudio){introAudio.pause();introAudio=null}show('',0);$('say').textContent='ط¨ط¯ط£طھ ط§ظ„ظ…ط¨ط§ط±ط§ط©'}
 else if(e.k=='has')say(pl[e.p]?.gk?`gl${pl[e.p].t+1}.mp3`:n+'.mp3',name+' ظ…ط¹ط§ظ‡ ط§ظ„ظƒظˆط±ط©');
 else if(e.k=='lost')say(`t${n}.mp3`,'ط§ظ„ظƒظˆط±ط© ط§طھظ‚ط·ط¹طھ ظ…ظ† '+name);
 else if(e.k=='goal'){queue=[];stop();queue=[];stop();$('say').textContent='';const c=cele={p:e.p,t:e.d[0],at:performance.now(),done:false};
  const a=new Audio('go.mp3'),end=()=>c.done=true;a.onended=a.onerror=end;a.play().catch(end);goalShow(e.d[1]?-1:e.p,c.t)}
 else if(e.k=='set'){$('say').textContent=['','ط±ظ…ظٹط© طھظ…ط§ط³','ظƒظˆط±ظ†ط±','ط¶ط±ط¨ط© ظ…ط±ظ…ظ‰','ط¶ط±ط¨ط© ط¬ط²ط§ط،','ظپط§ظˆظ„'][e.d];
  if(SET_BANNER[e.d]){whistle();show(`<div class="word" style="--c:#2b2f77;font-size:clamp(54px,10vw,130px)">${SET_BANNER[e.d]}</div>`,1800)}}
 else if(e.k=='resume'){cele=null;show('',0)}
 else if(e.k=='shot')fx(e.p,e.d);
 else if(e.k=='boom')boom(e.d[0],e.d[1]);
 else if(e.k=='dead'){new Audio('d.mp3').play().catch(()=>{});$('say').textContent=name+' ط§طھظ‚طھظ„'}
 else if(e.k=='end')show('<div class="word" style="--c:#2b2f77;font-size:clamp(44px,10vw,110px)">ط§ظ†طھظ‡طھ ط§ظ„ظ…ط¨ط§ط±ط§ط©</div>'+band(`${room.names[0]}  ${sc[0]} : ${sc[1]}  ${room.names[1]}`,'#2b2f77'));
}}
function take(i){
 if(own>=0&&pl[own].t!=pl[i].t||own<0&&last>=0&&pl[last].t!=pl[i].t)emit('lost',own>=0?own:last);
 if(last!=i)emit('has',i);own=last=i;B.to=-1;pl[i].hold=0;
}
function kick(i,tx,tz,v,up=0){
 const p=pl[i],d=Math.hypot(tx-p.x,tz-p.z)||1;p.r=Math.atan2(tx-p.x,tz-p.z);
 B.x=p.x+(tx-p.x)/d*.8;B.z=p.z+(tz-p.z)/d*.8;B.vx=(tx-p.x)/d*v;B.vz=(tz-p.z)/d*v;B.vy=up;own=-1;p.cd=.5;
}
/* ط£ظ‚ط±ط¨ ط®طµظ… ظ„ط®ط· ط§ظ„ط¨ط§طµ */
function lane(a,b){let m=9;const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1;for(const q of pl)if(q.t!=a.t&&!q.dead){const u=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/l));m=Math.min(m,Math.hypot(a.x+dx*u-q.x,a.z+dz*u-q.z))}return m}
function pass(i,aim){
 const p=pl[i];let best=-1,bs=-1e9;
 pl.forEach((q,j)=>{if(j==i||q.t!=p.t||q.dead||(!q.gk&&q.x*(p.t?-1:1)>21&&Math.abs(q.z)<10))return;const d=dist(p,q),s=aim?-dist(q,aim):lane(p,q)*5+(q.x-p.x)*(p.t?-.6:.6)-d*.3-(q.gk?20:0);if(s>bs){bs=s;best=j}});
 if(best<0)return;const q=pl[best];B.to=best;kick(i,q.x+(q.vx||0)*.3,q.z+(q.vz||0)*.3,Math.min(32,13+dist(p,q)));
}
function shoot(i,err,aim,pw=.5){
 const p=pl[i],keeper=pl[p.t?0:11];
 kick(i,aim?aim.x:p.t?-31:31,(aim?aim.z:keeper.z>0?-3.8:3.8)+(Math.random()-.5)*err,18+14*pw,.5+7*pw);
}
function tackle(i,ch){
 const p=pl[i];if(own<0||pl[own].t==p.t||pl[own].gk||p.cd>0||dist(p,pl[own])>1.9)return;
 p.cd=.8;
 const b=pl[own];
 if(b.skill>0||dist(p,B)>1.05)return;
 const now=performance.now(),double=now-(p.tapAt||0)<450;p.tapAt=now;
 if(double){
  p.slide=1.05;p.r=Math.atan2(b.x-p.x,b.z-p.z);
  if(Math.random()<Math.min(.95,ch+.35)){b.fallT=1.35;b.cd=.9;take(i)}
 }else if(Math.random()<ch){b.cd=.8;take(i)}
}
function send(i,j,high){
 const p=pl[i],q=pl[j];if(!q)return;const d=dist(p,q),T=Math.max(.7,Math.min(1.7,d/18)),y=B.y;B.to=j;
 kick(i,q.x,q.z,high?d*.8/(1-Math.pow(.45,T)):Math.min(32,13+d),high?(1.2-y+9*T*T)/T:0);if(high)B.y=y;
}
function cross(i){const p=pl[i],d=p.t?-1:1;return pl.map((q,j)=>j).filter(j=>j!=i&&pl[j].t==p.t&&!pl[j].dead).sort((a,b)=>Math.hypot(pl[a].x-d*24,pl[a].z)-Math.hypot(pl[b].x-d*24,pl[b].z))[0]}
function setPiece(k,t,x,z){
 const ids=pl.map((p,i)=>i).filter(i=>pl[i].t==t&&!pl[i].dead&&(k==3?pl[i].gk:!pl[i].gk)).sort((a,b)=>Math.hypot(pl[a].x-x,pl[a].z-z)-Math.hypot(pl[b].x-x,pl[b].z-z));
 const i=ids[0]??t*11+9;pl[i].dead=0;own=-1;last=i;shots=[];Object.assign(B,{x,z,y:.27,vx:0,vy:0,vz:0,to:-1});sp={i,k,t,x,z,ready:0,age:0};emit('set',i,k);
}
/* ظƒظˆط±ظ†ط± / ط±ظ…ظٹط© طھظ…ط§ط³ / ط¶ط±ط¨ط© ظ…ط±ظ…ظ‰: ط§ظ„ظ„ط§ط¹ط¨ ظٹط±ظˆط­ ظ„ظ„ظƒظˆط±ط© ظˆط¨ط¹ط¯ظٹظ† ظٹظ„ط¹ط¨ظ‡ط§ */
/* ظ…ظˆط§ظ‚ط¹ ط§ظ„ظƒظˆط±ظ†ط±: ظƒظ„ ظ„ط§ط¹ط¨ ظ„ظٹظ‡ ظ…ظƒط§ظ†ظ‡طŒ ظ…ط´ ظƒظ„ظ‡ظ… ظپظٹ ط§ظ„ط¬ظˆظ† */
const CS_ATT=[[25,-4],[23,0],[25,4],[19,-8],[19,8],[13,-14],[13,14],[-6,-10],[-6,10]],
 CS_DEF=[[27,-7.5],[27,-4.5],[27,-1.5],[27,1.5],[27,4.5],[27,7.5],[20,-10],[20,10],[-4,-6],[-4,6]];
function cornerSlot(q,j,d,sp){const mem=pl.map((x,k)=>k).filter(k=>pl[k].t==q.t&&k!=sp.i&&!pl[k].gk&&!pl[k].dead);const r=Math.max(0,mem.indexOf(j));const S=q.t==sp.t?CS_ATT:CS_DEF,s=S[r%S.length];const sx=Math.sign(sp.x)||1,sz=Math.sign(sp.z)||1;return [sx*s[0],sz*s[1]]}
const TH_ATT=[[-6,-5],[5,-6],[-11,-12],[11,-12],[0,-14],[-20,-6],[20,-6],[-4,-18],[6,-19]],
 TH_DEF=[[-3,-4],[3,-4],[-9,-9],[9,-9],[-14,-6],[14,-6],[0,-10],[-18,-14],[18,-14],[0,-18]];
function throwSlot(q,j,sp){const mem=pl.map((x,k)=>k).filter(k=>pl[k].t==q.t&&k!=sp.i&&!pl[k].gk&&!pl[k].dead);const r=Math.max(0,mem.indexOf(j));const S=q.t==sp.t?TH_ATT:TH_DEF,s=S[r%S.length];
 const inward=-Math.sign(sp.z)||-1;return [Math.max(-31,Math.min(31,sp.x+s[0])),sp.z+inward*(-s[1])]}
function piece(dt){
 const p=pl[sp.i],d=sp.t?-1:1,go=(q,x,z,v)=>{const dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)<.35)return true;move(q,dx,dz,v,dt);return false};
 const ox=sp.k==1?sp.x:sp.k==4?sp.x-d*1.3:sp.x+Math.sign(sp.x)*.8,oz=sp.z;
 if(sp.k==4){const g=pl.find(q=>q.gk&&q.t!=sp.t);if(g){g.dead=0;g.dive=0;g.x=d*29;g.z=0;g.r=-d*1.5708}}
 sp.wait=(sp.wait||0)+dt;const there=sp.ready||sp.wait>6||go(p,Math.max(-31,Math.min(31,ox)),oz,9);
 if(there){if(sp.k==4){p.x=ox;p.z=oz}sp.ready=1;sp.age+=dt;p.r=Math.atan2(sp.k==1?0:-sp.x*.4,-sp.z||.01)}
 if(there&&(sp.k==3||sp.k==4))p.r=d*1.57;
 let box=0;pl.forEach((q,j)=>{if(j==sp.i||q.dead||q.gk||Object.values(ctl).includes(j))return;const n=j%11;
  if(sp.k==2){const sl=cornerSlot(q,j,d,sp);go(q,sl[0],sl[1],8)}
  else if(sp.k==1){const sl=throwSlot(q,j,sp);go(q,sl[0],sl[1],7)}
  else if(sp.k==4)go(q,d*(17-n%3*2.5),(j%11-5)*2.6+(q.t?1.2:0),8);
  else go(q,q.hx+sp.x*.45,q.hz+sp.z*.2,7)});
 if(sp.ready){B.x=p.x+Math.sin(p.r)*(sp.k==1?.15:.8);B.z=p.z+Math.cos(p.r)*(sp.k==1?.15:.8);B.y=sp.k==1?3.1:.27;if(sp.k!=1){B.x=sp.x;B.z=sp.z}}
 let how=0,j=-1,penAim=null,penPw=.7;
 for(const id of Object.keys(room.players||{})){const n=id==uid?inp:inputs[id]||{},o=prevs[id]||n;prevs[id]={...n};
  if(ctl[id]!=sp.i)continue;
  penAim=n.az??null;penPw=n.kw||.7;
  
  if(n.pr>(o.pr||0))how=1;else if(n.kr>(o.kr||0))how=2;if(n.pt>=0)j=n.pt;}
 const human=Object.values(ctl).includes(sp.i);
 if(!sp.ready||sp.age<.6||!(how||sp.age>(human?10:1.6)))return;
 const i=sp.i,k=sp.k,high=k==1||(how?how==2:k!=1);
 if(j<0)j=k==2?cross(i):pl.map((q,n)=>n).filter(n=>n!=i&&pl[n].t==p.t&&!pl[n].dead).sort((a,b)=>lane(p,pl[b])-dist(p,pl[b])*.15-lane(p,pl[a])+dist(p,pl[a])*.15)[0];
 if(k==4){
  const d=sp.t?-1:1,kidx=pl.findIndex(q=>q.gk&&q.t!=sp.t&&!q.dead);
  const kId=Object.keys(ctl).find(id=>ctl[id]==kidx),kin=kId?(kId==uid?inp:(inputs[kId]||{})):null;
  const tz=Math.max(-3.2,Math.min(3.2,penAim==null?(Math.random()<.5?-3:3):penAim)),sg=Math.sign(tz)||1;
  let dz=kin&&kin.az!=null?Math.max(-3.2,Math.min(3.2,kin.az)):(Math.random()<.5?-2.4:2.4);
  const save=Math.abs(dz-tz)<1.6?Math.random()<.85:Math.random()<.1;
  sp=null;
  if(!save)dz=-sg*2.8;
  if(kidx>=0){const g=pl[kidx];g.dive=.6;g.rest=1.5;g.dz=save?tz:dz;emit('dive',kidx,Math.sign(g.dz)||1)}
  shoot(i,.3,{x:d*31,z:tz},save?.45:penPw);p.cd=1;return}
 sp=null;send(i,j,high);p.cd=1;
}
function fire(i,aim){
 const p=pl[i];if(!p.gun||p.dead)return;
 if(aim)p.r=Math.atan2(aim.x-p.x,aim.z-p.z);
 const t=p.gun-1;p.gun=0;emit('shot',i,[t,r2(p.x),r2(p.z),r2(p.r)]);
 const spread=t==1?[-.24,-.12,0,.12,.24]:[0];
 for(const a of spread)shots.push({x:p.x,z:p.z,dx:Math.sin(p.r+a),dz:Math.cos(p.r+a),v:[55,40,24][t],left:[35,11,40][t],t,team:p.t});
}
function kill(q,i){if(q.dead)return;emit('dead',i);q.dead=5;q.gun=0;if(own==i){own=-1;B.vx=B.vz=0}
 const d=q.t?-1:1;
 if(!q.gk&&!sp&&q.x*d>21&&Math.abs(q.z)<12){setPiece(4,q.t,d*24,0);sp.i=i;last=i;q.dead=0;pl[i].dead=0}
}
function guns(dt){
 if((spawn-=dt)<0){spawn=7;if(items.length<3)items.push([r2(Math.random()*50-25),r2(Math.random()*34-17),1+(Math.random()*3|0)])}
 pl.forEach(p=>{if(p.dead||p.gun||p.gk)return;const n=items.findIndex(g=>Math.hypot(g[0]-p.x,g[1]-p.z)<1.2);if(n>=0){p.gun=items[n][2];items.splice(n,1)}});
 shots=shots.filter(b=>{
  for(let n=0;n<3;n++){const step=b.v*dt/3;b.x+=b.dx*step;b.z+=b.dz*step;b.left-=step;
   const j=pl.findIndex(q=>q.t!=b.team&&!q.dead&&dist(q,b)<.6);
   if(j>=0||b.t==2&&(b.left<0||Math.abs(b.x)>31||Math.abs(b.z)>21)){
    if(b.t==2){emit('boom',-1,[r2(b.x),r2(b.z)]);pl.forEach((q,i)=>{if(q.t!=b.team&&dist(q,b)<4)kill(q,i)})}else kill(pl[j],j);
    return false;
   }
  }
  return b.left>0;
 });
}
function move(p,x,z,v,dt){
 const d=Math.hypot(x,z);if(d<.15)return;const n=Math.min(1,d)/d;
 p.x=Math.max(-29,Math.min(29,p.x+x*n*v*dt));p.z=Math.max(-18,Math.min(18,p.z+z*n*v*dt));p.r=Math.atan2(x,z);
}
function reset(side){
 sp=null;
 pl.forEach(p=>{p.x=p.hx;p.z=p.hz;p.cd=0;p.dead=0});
 Object.assign(B,{x:0,y:.27,z:0,vx:0,vy:0,vz:0});shots=[];
 own=last=side*11+9;pl[own].x=side?.8:-.8;pl[own].hold=0;
}
function celebrate(dt){
 const star=pl[cele.p],d=cele.t?-1:1,tx=d*19,tz=8;
 const go=(p,x,z)=>{const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);if(l<.4)return true;const k=Math.min(l,11*dt)/l;p.x+=dx*k;p.z+=dz*k;p.r=Math.atan2(dx,dz);return false};
 if(go(star,tx,tz))star.r=Math.atan2(d*8,4);
 pl.filter(p=>p!=star&&p.t==cele.t&&!p.gk&&!p.dead).slice(0,4).forEach((p,i)=>{if(go(p,tx-d*4,tz-6+i*3))p.r=d*1.57});
 if(cele.done&&performance.now()-cele.at>9000){reset(1-cele.t);wait=1;emit('resume')}
}
function sim(dt){
 if(over||intro)return;if(cele){celebrate(dt);return}if(wait>0){wait-=dt;return}
 time-=dt;if(time<=0){time=0;over=true;emit('end');return}
 pl.forEach(p=>{if(p.dead&&(p.dead-=dt)<=0){p.dead=0;p.x=p.hx;p.z=p.hz}p.px=p.x;p.pz=p.z});
 pl.forEach(p=>{p.skill=Math.max(0,(p.skill||0)-dt);p.skillCd=Math.max(0,(p.skillCd||0)-dt);p.slide=Math.max(0,(p.slide||0)-dt);p.fallT=Math.max(0,(p.fallT||0)-dt)});
 const humans=Object.entries(room.players||{}),taken=new Set();ctl={};
 for(const[id,h]of [...humans].sort((a,b)=>(used[b[0]]==(sp?sp.i:own))-(used[a[0]]==(sp?sp.i:own)))){
  let best=-1,bd=1e9;
  pl.forEach((p,i)=>{if(p.t!=h.side||p.gk&&!(sp?.k==3&&sp.i==i)||p.dead||taken.has(i))return;const d=i==own||i==sp?.i?-1:dist(p,B)-(used[id]==i?3:0);if(d<bd){bd=d;best=i}});
  ctl[id]=used[id]=best;taken.add(best);
 }
 const chase=[0,1].map(t=>pl.map((p,i)=>i).filter(i=>pl[i].t==t&&!pl[i].gk&&!pl[i].dead&&!taken.has(i)).sort((a,b)=>dist(pl[a],B)-dist(pl[b],B)).slice(0,2));
 if(sp){const spI=sp.i,spK=sp.k;piece(dt);
 for(const id in ctl){const i=ctl[id],p=pl[i];if(i==spI||!p||p.dead||(spK==4&&p.gk))continue;const n=id==uid?inp:inputs[id]||{};move(p,n.x||0,n.z||0,n.s?9:6.2,dt)}
 pl.forEach(q=>{q.vx=q.vz=0;q.x=Math.max(-29,Math.min(29,q.x));q.z=Math.max(-18,Math.min(18,q.z))});return}
 pl.forEach((p,i)=>{
  p.cd-=dt;if(p.dead)return;
  const bot=!humans.some(([,h])=>h.side==p.t),lv=bot?level:1;
  const id=Object.keys(ctl).find(k=>ctl[k]==i);
  if(id){
   const n=id==uid?inp:inputs[id]||{},o=prevs[id]||n;prevs[id]={...n};
   const aim=n.m?{x:n.ax,z:n.az}:null;
   
   p.stam=Math.max(0,Math.min(100,(p.stam??100)+(n.s?-18:10)*dt));
   move(p,n.x||0,n.z||0,n.s&&p.stam>0?9:6.2,dt);
   if(n.c>(o.c||0)&&own==i&&p.stam>=25&&(p.skillCd||0)<=0){p.skill=1.25;p.skillCd=7;p.stam-=25;$('say').textContent='ظ…ظ‡ط§ط±ط© ط§ظ„ط­ظ…ط§ظٹط©'}
   if(n.f>(o.f||0))fire(i,aim);
   if(own==i){if(n.pr>(o.pr||0)){if((n.pw||0)>.25)lobPass(i,n.pw,n.pt??-1);else frontPass(i,n.pt??-1)}else if(n.kr>(o.kr||0)){if(p.gk)frontPass(i,n.pt??-1);else shoot(i,1,aim,n.kw||0)}}
   else if(n.l>(o.l||0))tackle(i,.7);
   return;
  }
  const v=[4.9,6.1,7.2][lv],dir=p.t?-1:1,foe=pl.filter(q=>q.t!=p.t&&!q.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0];
  if(p.gun&&foe&&dist(p,foe)<[7,12,18][lv]&&Math.random()<dt*[.6,1.5,3][lv])fire(i,foe);
  if(own==i){
   p.hold+=dt;const near=foe&&dist(p,foe)<3.2;
   if(p.gk){if(p.hold>.8)pass(i)}
   else if(Math.abs(dir*30-p.x)<[12,15,17][lv]&&p.hold>.25)shoot(i,[9,4,1.5][lv]);
   else if(near&&p.hold>[1.8,.8,.35][lv])pass(i);
   else move(p,dir*30-p.x,-p.z*.4+(near?Math.sign(p.z-foe.z||1)*8:0),v*.92,dt);
  }else if(p.gk){
   const k=humans.length>1?2:lv,shot=own<0&&B.vx*dir<-6,eta=shot?(p.x-B.x)/B.vx:0;
   p.dive=(p.dive||0)-dt;p.rest=(p.rest||0)-dt;
   if(shot){p.see=(p.see||0)+dt;p.err??=(Math.random()-.5)*[2.6,1.8,1.2][k]}else{p.see=0;p.err=null}
   const ready=shot&&p.see>[.32,.22,.14][k]&&eta>0;
   const tz=Math.max(-4.6,Math.min(4.6,ready?B.z+B.vz*eta*.8+p.err:B.z*.25));
   if(ready&&eta<.42&&Math.abs(tz-p.z)>.8&&p.rest<=0){p.dive=.45;p.rest=1.5;p.dz=tz;emit('dive',i,Math.sign(tz-p.z))}
   const out=shot?0:Math.max(0,Math.min(1.8,(18-Math.abs(B.x-p.hx))*.12));
   move(p,p.hx+dir*out-p.x,(p.dive>0?p.dz:tz)-p.z,p.dive>0?9:[4.4,5.4,6.4][k],dt);
   p.r=Math.atan2(B.x-p.x,B.z-p.z);
  }else if(chase[p.t].includes(i)&&(own<0||pl[own].t!=p.t)){
   const lead=i==chase[p.t][0]?.25:.7;
   move(p,B.x+B.vx*lead-p.x,B.z+B.vz*lead-p.z,v,dt);if(dist(p,B)<1.1)tackle(i,[.25,.35,.45][lv]);
  }else{const attack=own>=0&&pl[own].t==p.t;move(p,p.hx+B.x*.6+(attack?dir*7:-dir*2)-p.x,p.hz+B.z*.3-p.z+(attack?Math.sin(time+i)*3:0),v*.85,dt)}
 });
 /* ط§ظ„ط¨ظˆطھط§طھ (ط؛ظٹط± ط§ظ„ط­ط§ط±ط³) ظ…ط§ ط¨طھظ‚ظپط´ ط¬ظˆظ‡ طµظ†ط¯ظˆظ‚ ط§ظ„ط®طµظ… */
 pl.forEach((p,i)=>{if(p.dead||Object.values(ctl).includes(i))return;const d=p.t?-1:1;
  if(!p.gk&&p.x*d>21&&Math.abs(p.z)<10)p.x=d*21;
  p.x=Math.max(-29,Math.min(29,p.x));p.z=Math.max(-18,Math.min(18,p.z))});
 /* ط§ظ„ظ‡ظٹطھ ط¨ظˆظƒط³: ط§ظ„ظ„ط§ط¹ظٹط¨ط© ظ…ط¨ظٹط¯ط®ظ„ظˆط´ ظپظٹ ط¨ط¹ط¶ */
 for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=pl[i],b=pl[j],d=dist(a,b);const R=.8;if(!a.dead&&!b.dead&&d>0&&d<R){const k=(R-d)/2/d,x=(a.x-b.x)*k,z=(a.z-b.z)*k;a.x+=x;a.z+=z;b.x-=x;b.z-=z}}
 pl.forEach(p=>{p.vx=(p.x-p.px)/dt;p.vz=(p.z-p.pz)/dt});
 guns(dt);
 if(own>=0){
  const p=pl[own];Object.assign(B,{x:p.x+Math.sin(p.r)*.8,z:p.z+Math.cos(p.r)*.8,y:.27,vx:0,vy:0,vz:0});
 }else{
  B.x+=B.vx*dt;B.z+=B.vz*dt;B.y+=B.vy*dt;B.vy-=18*dt;
  if(B.y<.27){B.y=.27;B.vy*=-.4}
  if(Math.abs(B.x)>29.7&&Math.abs(B.z)<5.8&&B.y<3.6&&!netHitS){
   netHitS={d:Math.sign(B.x)||1,y:Math.max(.35,Math.min(3.2,B.y)),z:B.z/FS,t:0};
   B.vx*=.35;B.vz*=.35;
  }
  const f=Math.pow(.45,dt);B.vx*=f;B.vz*=f;
  const i=pl.findIndex(p=>!p.dead&&p.cd<=0&&dist(p,B)<(p.gk?(p.dive>0?1.5:.95):.8)&&B.y<(p.gk?2.9:2.4));
  if(i>=0){if(pl[i].gk&&pl[i].dive>0&&Math.hypot(B.vx,B.vz)>25){B.vx*=-.35;B.vz+=Math.random()<.5?-6:6;pl[i].cd=.5;last=i}else if(!pl[i].gk&&i!=B.to&&Math.hypot(B.vx,B.vz)>22){B.vx*=-.3;B.vz*=-.3;pl[i].cd=.4;last=i}else take(i)}
 }
 if(Math.abs(B.x)>30&&Math.abs(B.z)<5&&B.y<3){const t=B.x>0?0:1;sc[t]++;shots=[];const mine=last>=0&&pl[last].t==t,
  star=mine?last:pl.map((p,i)=>i).filter(i=>pl[i].t==t&&!pl[i].gk).sort((a,b)=>dist(pl[a],B)-dist(pl[b],B))[0];
  pl[star].dead=0;pl[star].gun=0;own=-1;B.vx=B.vy=B.vz=0;emit('goal',star,[t,mine?0:1])}
 else if(Math.abs(B.x)>30.5||Math.abs(B.z)>20){
  const lt=last<0?0:pl[last].t,sx=Math.sign(B.x)||1,sz=Math.sign(B.z)||1;
  if(Math.abs(B.z)>20)setPiece(1,1-lt,Math.max(-29,Math.min(29,B.x)),sz*19.8);
  else{const def=sx>0?1:0;if(lt==def)setPiece(2,1-def,sx*29.6,sz*19.6);else setPiece(3,def,sx*27,0)}
 }
}

/* ---------- ط§ظ„ط³ظ„ط§ط­ (ط§ظ„ط´ظƒظ„) ---------- */
let gunSrc=[];const groundGuns=new THREE.Group(),flying=[];scene.add(groundGuns);
const loadGuns=async()=>gunSrc=await Promise.all(['gun','shoutgun','rpg'].map(f=>new GLTFLoader().loadAsync(f+'.glb').catch(()=>null)));
function gunMesh(t){
 const g=new THREE.Group(),len=[.9,1.5,1.8][t];
 if(gunSrc[t]){const o=gunSrc[t].scene.clone(true),b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),k=len/Math.max(sz.x,sz.z);o.position.copy(b.getCenter(new THREE.Vector3())).multiplyScalar(-1);const w=new THREE.Group();w.add(o);w.scale.setScalar(k);if(sz.x>sz.z)w.rotation.y=-Math.PI/2;g.add(w)}
 else g.add(new THREE.Mesh(new THREE.BoxGeometry(.2,.25,len),pbr({color:[0x222222,0x6b4423,0x3d5c2e][t]})));
 return g;
}
function fx(i,[t,x,z,r]){
 bang(t);if(pl[i])pl[i].kick=0,pl[i].recoil=.3;
 for(const a of t==1?[-.24,-.12,0,.12,.24]:[0]){const m=new THREE.Mesh(new THREE.SphereGeometry([.12,.1,.3][t],6,6),new THREE.MeshBasicMaterial({color:0xffdd33}));m.position.set(x*FS,1.5,z*FS);scene.add(m);flying.push({m,vx:Math.sin(r+a)*[55,40,24][t]*FS,vz:Math.cos(r+a)*[55,40,24][t]*FS,life:[.6,.28,1.7][t],t})}
}
function boom(x,z){
 bang(2);for(const f of flying)if(f.t==2)f.life=0;
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,12),new THREE.MeshBasicMaterial({color:0xff7711,transparent:true,opacity:.8}));m.position.set(x*FS,1,z*FS);scene.add(m);flying.push({m,vx:0,vz:0,life:.4,t:3});
}

/* ---------- ط§ظ„ظ…ط²ط§ظ…ظ†ط© ---------- */
const r2=v=>Math.round(v*100)/100;
function receive(s){
 if(!pl.length)return;
 items=s.g||[];sp=s.sp?{i:s.sp[0],k:s.sp[1],ready:s.sp[2]}:null;(s.h||'').split('').forEach((c,i)=>{pl[i].gun=c%4;pl[i].dead=c>3?1:0});pl.forEach((p,i)=>{if(i==ctl[uid])p.stam=s.st?.[uid]});
 s.p.forEach((v,i)=>{const p=pl[Math.floor(i/3)];p[['nx','nz','r'][i%3]]=v});
 [B.x,B.y,B.z]=s.b;own=s.o;sc=s.sc;time=s.t;ctl=s.ctl||{};ev=s.ev||[];over=s.over;hear();
}
async function startGame(){
 if(started)return;started=true;
 $('menu').hidden=$('lobby').hidden=true;$('me').hidden=true;$('hud').hidden=$('pad').hidden=false;
 await Promise.all([buildPlayers(),loadGuns()]);
 if(R){
  if(host){onValue(ref(db,`football/${code}/inputs`),s=>inputs=s.val()||{})}
  else onDisconnect(ref(db,`football/${code}/inputs/${uid}`)).remove();
 }
 if(R)onValue(ref(db,`football/${code}/skips`),s=>{skipVotes=s.val()||{};updateSkip();const humans=Object.keys(room.players||{}).length||1;if(host&&intro&&Object.keys(skipVotes).length*2>humans){intro=false;emit('start')}});
 $('net').hidden=false;
 let netPing=0,netFps=0,netFrames=0,netFpsT=performance.now();
 if(R){const pingLoop=async()=>{const t0=performance.now();try{await set(ref(db,`football/${code}/pings/${uid}`),{t:Date.now()});netPing=performance.now()-t0}catch(e){}setTimeout(pingLoop,2000)};pingLoop()}
 if(host){reset(0);emit('intro')}else if(room.state)receive(room.state);
 let t0=performance.now(),net=0,sent='',prevOwn=-1,cheer=0,scorer=0,goals=0,shown=[0,0],hudWas='',infoWas='',hintWas='';const camTo=new THREE.Vector3(),atTo=new THREE.Vector3(),camAt=new THREE.Vector3();cam.position.set(0,20,34);
 gl.setAnimationLoop(t=>{
  const dt=Math.min((t-t0)/1000,.05);t0=t;readInput();
  netFrames++;if(t-netFpsT>500){netFps=Math.round(netFrames*1000/(t-netFpsT));netFrames=0;netFpsT=t;$('net').textContent=(R?`PING ${Math.round(netPing)}ms | `:'')+`FPS ${netFps}`}
  if(host)sim(dt);
  if(R&&t-net>50){
   net=t;
   if(host)update(R,{state:{p:pl.flatMap(p=>[r2(p.x),r2(p.z),r2(p.r)]),b:[r2(B.x),r2(B.y),r2(B.z)],o:own,sp:sp?[sp.i,sp.k,sp.ready]:null,sc,g:items,h:pl.map(p=>(p.dead?4:p.gun||0)).join(''),st:Object.fromEntries(Object.entries(ctl).map(([k,i])=>[k,pl[i]?.stam??100])),t:Math.ceil(time),ctl,ev,over}});
   else{const j=JSON.stringify(inp);if(j!=sent){sent=j;set(ref(db,`football/${code}/inputs/${uid}`),JSON.parse(j))}}
  }
  if(prevOwn>=0&&own<0){const q=pl[prevOwn];if(q.gk)q.th=.45;else q.kick=.35}prevOwn=own;
  if(sc[0]+sc[1]>goals){goals=sc[0]+sc[1];netHitS={d:Math.sign(ball.position.x)||1,y:Math.min(3,ball.position.y),z:ball.position.z/FS,t:0};scorer=sc[0]>shown[0]?0:1;shown=[...sc];cheer=2.5}
  cheer-=dt;
  pl.forEach((p,pi)=>{
   if(!host&&p.nx!=null){
    if(pi==ctl[uid]&&!sp&&!cele&&!over){move(p,inp.x||0,inp.z||0,inp.s?9:6.2,dt);const c=1-Math.pow(.97,dt*60);p.x+=(p.nx-p.x)*c;p.z+=(p.nz-p.z)*c}
    else{const k=1-Math.pow(.75,dt*60);p.x+=(p.nx-p.x)*k;p.z+=(p.nz-p.z)*k}
   }
   animate(p,p.x,p.z,dt);p.g.rotation.y+=Math.atan2(Math.sin(p.r-p.g.rotation.y),Math.cos(p.r-p.g.rotation.y))*Math.min(1,dt*12);
   if(p.shown!=(p.gun||0)){if(p.hand)p.g.remove(p.hand);p.hand=null;p.shown=p.gun||0;if(p.shown){p.hand=gunMesh(p.shown-1);p.g.add(p.hand)}}
   p.recoil=Math.max(0,(p.recoil||0)-dt);if(p.hand)p.hand.position.set(.2,p.gun==3?1.9:1.45,.75-p.recoil);
   p.u.uAim.value+=((p.gun||p.recoil?1:0)-p.u.uAim.value)*.25;
   const happy=cheer>0&&p.t==scorer,save=false;
   p.u.uUp.value+=((happy||save||sp&&sp.k==1&&sp.ready&&pl[sp.i]==p?1:0)-p.u.uUp.value)*.2;
   if(happy)p.body.position.y=Math.abs(Math.sin(t/120))*.7;
   p.fall=(p.fall||0)+((p.dead?1:0)-(p.fall||0))*Math.min(1,dt*9);
   if(p.fall>.01){p.body.rotation.x=-1.5*p.fall;p.body.position.y=.35*p.fall}
   if(cheer>0&&p.t!=scorer)p.body.rotation.x=.32;
   if(p.gk){const v=Math.hypot(p.x-(p.lx??p.x),p.z-(p.lz??p.z))/dt;p.lx=p.x;p.lz=p.z;
    if(v>.3&&v<12)p.u.uAmp.value=Math.max(.55,p.u.uAmp.value);
    else if(dist(p,B)<16){p.body.rotation.x=.18;p.body.position.y-=.07;p.u.uAim.value=Math.max(p.u.uAim.value,.45)}
    if(own==pi)p.u.uAim.value=1;
    if(p.th>0){p.th-=dt;p.u.uUp.value=Math.sin(Math.max(0,p.th)/.45*Math.PI)}
    if(p.dv){p.dv.t+=dt;const k=Math.sin(Math.min(1,p.dv.t/.75)*Math.PI);p.body.rotation.z=Math.sin(p.r)*p.dv.dir*1.4*k;p.body.position.y=.85*k;p.u.uUp.value=Math.min(1,k*1.5);if(p.dv.t>.75)p.dv=null}}
   if(sp&&sp.k==1&&sp.ready&&pl[sp.i]==p)p.body.rotation.x=-.45;
  });
  /* ط§ظ„ط­ظƒظ… ط¨ظٹط¬ط±ظٹ ظˆط±ط§ ط§ظ„ظƒظˆط±ط© */
  const rp={x:referee.g.position.x/FS,z:referee.g.position.z/FS},dx=B.x-3-rp.x,dz=Math.max(-18,Math.min(18,B.z+6))-rp.z,d=Math.hypot(dx,dz),step=d>1?Math.min(d,6*dt):0;
  animate(referee,rp.x+(step?dx/d*step:0),rp.z+(step?dz/d*step:0),dt);
  referee.g.rotation.y=step?Math.atan2(dx,dz):Math.atan2(B.x-rp.x,B.z-rp.z);
  referee.u.uUp.value+=((cheer>0||wait>0?.9:0)-referee.u.uUp.value)*.15;
  /* ط±ظ‚طµط© ط¨ظٹط¨ظٹ ط´ط§ط±ظƒ */
  const age=cele?(t-cele.at)/1000:0;
  pl.forEach((p,i)=>{
   const dancing=!!(cele&&i==cele.p&&age>1&&p.amp<.25);
   p.u.uJaw.value=0;p.u.uDance.value=dancing?1:0;p.u.uSway.value=0;p.body.rotation.y=0;p.arms.forEach(a=>a.visible=dancing);
   if(p.slide>0){p.body.rotation.x=-1.05;p.body.position.y=.55;p.body.rotation.z=Math.sin(t/55)*.12}
   else if(p.fallT>0){p.body.rotation.x=-1.25;p.body.position.y=.42;p.body.rotation.z=Math.sin(p.r)*.35}
   if(!dancing)return;
   const n=(age/2|0)%3,open=Math.abs(Math.sin(age*5.5));
   p.u.uAim.value=0;p.u.uUp.value=0;p.u.uAmp.value=.3;p.u.uPh.value=age*5.5;
   p.u.uSway.value=Math.sin(age*5.5)*.045;
   p.body.position.y=open*[.08,.18,.4][n];p.body.rotation.set(0,Math.sin(age*1.4)*.25,0);
   p.arms.forEach((a,j)=>{const top=j?-1:1;
    a.scale.setScalar([.75,.92,1.1][n]);
    a.position.x=(j?1:-1)*.36;
    a.rotation.set(top*-open*[.3,.65,1.15][n],(j?-1:1)*.34,0);
   });
  });
  crowd.forEach((g,i)=>g.position.y=cele?Math.abs(Math.sin(t/140+i*2))*.8:Math.max(0,Math.sin(t/600+i*2))*.15);
  crowd.forEach(g=>g.children[2].visible=!!cele);
  flags.forEach((f,i)=>{f.rotation.y=Math.sin(t/(cele?120:450)+i)*(cele?.8:.3);f.rotation.z=Math.sin(t/(cele?150:700)+i*2)*(cele?.35:.08)});
  if(!host&&own==ctl[uid]&&pl[own]){const q=pl[own];B.x=q.x+Math.sin(q.r)*.8;B.z=q.z+Math.cos(q.r)*.8;B.y=.27}
  ball.position.lerp(new THREE.Vector3(B.x*FS,B.y,B.z*FS),host?1:1-Math.pow(.65,dt*60));
  if(own<0&&Math.hypot(B.vx,B.vz)>.12)ball.rotation.x+=dt*Math.hypot(B.vx,B.vz)*.38;
  if(own>=0&&pl[own]?.gk&&!sp)ball.position.y=1.5;
  if(cele&&netHitS)ball.position.x=netHitS.d*(30.2+Math.min(2,netHitS.t*12))*FS;
  screenDraw&&(scv.k!=''+shown&&(scv.k=''+shown,screenDraw(shown[0],shown[1])));stadFx(dt,t);
  const c=pl[ctl[uid]];ring.visible=!!c;if(c)ring.position.set(c.x*FS,.05,c.z*FS);
  if(cele){const q=pl[cele.p].g.position,d=cele.t?-1:1,swing=Math.sin(age*.5)*2.5;camTo.set(q.x+d*8,3.4,q.z+4+swing);atTo.set(q.x,1.6,q.z)}
  else if(sp&&sp.k==4&&ctl[uid]!=null&&pl[ctl[uid]]&&(ctl[uid]==sp.i||(pl[ctl[uid]].gk&&pl[ctl[uid]].t!=sp.t))){
   const kp=pl[ctl[uid]],a=kp.g.position;
   if(ctl[uid]==sp.i){const d=sp.t?-1:1;camTo.set(a.x-d*FS*7,4.2,a.z);atTo.set(d*31*FS,0,0)}
   else{const out=Math.sign(a.x)||1;camTo.set(a.x+out*6,3.6,a.z);atTo.set(sp.x*FS,0,0)}
  }
  else if(inp.v&&pl[ctl[uid]]&&pl[inp.pt]){const a=pl[ctl[uid]].g.position,b=pl[inp.pt].g.position,l=a.distanceTo(b)||1,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;const gk=pl[ctl[uid]].gk,back=gk?10:8;camTo.set(a.x-dx*back,gk?8.5:6,a.z-dz*back);atTo.set(a.x+dx*(gk?13:9),0,a.z+dz*(gk?13:9))}
  else{camTo.set(ball.position.x*.85,15,ball.position.z*.4+26);atTo.set(ball.position.x*.85,0,ball.position.z*.5)}
  const ease=1-Math.pow(cele?.03:.001,dt);cam.position.lerp(camTo,ease);camAt.lerp(atTo,ease);cam.lookAt(camAt);
  const tg=!cele&&(inp.v||own==ctl[uid])&&inp.pt>=0&&pl[inp.pt]&&!pl[inp.pt].dead&&pl[inp.pt];$('tag').hidden=!tg;document.body.classList.toggle('goalon',!!cele);
  tgRing.visible=!!tg;if(tg){tgRing.position.set(tg.x*FS,.07,tg.z*FS);tgRing.scale.setScalar(1+.08*Math.sin(t/160));const v=new THREE.Vector3(tg.x*FS,3.3,tg.z*FS).project(cam);$('tag').textContent=ROSTER[inp.pt]+' | ط¨ط§طµ ط£ظˆ ط±ظپط¹ط©';$('tag').style.cssText=`left:${(v.x+1)*innerWidth/2}px;top:${(1-v.y)*innerHeight/2}px`}
  if(groundGuns.userData.k!=String(items)){groundGuns.userData.k=String(items);groundGuns.clear();for(const[x,z,n]of items){const m=gunMesh(n-1);m.position.set(x*FS,.8,z*FS);groundGuns.add(m)}}
  groundGuns.children.forEach(m=>m.rotation.y+=dt*2);
  for(let n=flying.length-1;n>=0;n--){const f=flying[n];f.life-=dt;f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;if(f.t==3)f.m.scale.addScalar(dt*9);if(f.life<=0){scene.remove(f.m);flying.splice(n,1)}}
  const cs=(chargeAt.p||chargeAt.k)&&own==ctl[uid];$('pw').hidden=!cs;if(cs)$('pw').firstElementChild.style.width=Math.min(100,(performance.now()-(chargeAt.p||chargeAt.k))/11)+'%';
  const s=Math.ceil(time),html=`<span>${esc(room.names[0])}</span><span class="sc">${sc[0]} - ${sc[1]}</span><span>${esc(room.names[1])}</span><span>${s/60|0}:${String(s%60).padStart(2,'0')}</span>`;
  if(html!=hudWas)$('hud').innerHTML=hudWas=html;
  const mi=ctl[uid],mp=pl[mi],card=mp?`<b style="--c:${COL[mp.t]}">${mi%11+1}</b><div>${esc(ROSTER[mi])}<small>${['ظ…ظ† ط؛ظٹط± ط³ظ„ط§ط­','ظ…ط³ط¯ط³ (ط·ظ„ظ‚ط©)','ط´ظˆطھط¬ظ† (ط·ظ„ظ‚ط©)','ط¢ط± ط¨ظٹ ط¬ظٹ (ط·ظ„ظ‚ط©)'][mp.gun||0]}</small><div class="stam"><i style="width:${Math.round(mp.stam??100)}%"></i></div></div>`:'';
  if(card!==infoWas)$('info').innerHTML=infoWas=card;
  const hint=[['k','ط´ظˆطھ'],['p','ط¨ط§طµ'],['l','ظ‚ط·ط¹'],['c','ظ…ظ‡ط§ط±ط©'],['s','ط¬ط±ظٹ'],['f','ظ†ط§ط±']].map(([a,n])=>`<kbd>${binds[a].replace(/^Key|Left$/g,'').replace('Mouse0','ظƒظ„ظٹظƒ ط´ظ…ط§ظ„').replace('Mouse2','ظƒظ„ظٹظƒ ظٹظ…ظٹظ†')}</kbd> ${n}`).join(' &nbsp; ');
  if(hint!==hintWas)$('keys').innerHTML=hintWas=hint;
  const rd=$('radar').getContext('2d'),dot=(x,z,c,r=3)=>{rd.fillStyle=c;rd.beginPath();rd.arc(75+x*2.3,50+z*2.3,r,0,7);rd.fill()};
  rd.clearRect(0,0,150,100);rd.strokeStyle='#ffffff77';rd.strokeRect(6,4,138,92);rd.beginPath();rd.moveTo(75,4);rd.lineTo(75,96);rd.stroke();rd.beginPath();rd.arc(75,50,12,0,7);rd.stroke();rd.strokeRect(6,27,21,46);rd.strokeRect(123,27,21,46);pl.forEach(p=>p.dead||dot(p.x,p.z,p.t?'#4488ff':'#ff4444'));items.forEach(g=>dot(g[0],g[1],'#c8f135',2));dot(B.x,B.z,'#fff',2.5);
  if(over&&!$('exit')){const b=document.createElement('button');b.id='exit';b.textContent='ط§ظ„ظ‚ط§ط¦ظ…ط© ط§ظ„ط±ط¦ظٹط³ظٹط©';b.style.cssText='position:fixed;top:80%;left:50%;transform:translateX(-50%)';b.onclick=async()=>{if(R&&host)await remove(R);location.reload()};document.body.append(b)}
  if(usePost&&post)post.render();else gl.render(scene,cam);
 });
}


'use strict';
const G = window.G = {};
G.renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true, powerPreference: 'high-performance' });
G.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
G.renderer.setSize(innerWidth, innerHeight);
G.renderer.shadowMap.enabled = true;
G.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
G.renderer.outputEncoding = THREE.sRGBEncoding;
G.renderer.toneMapping = THREE.ACESFilmicToneMapping;
G.renderer.toneMappingExposure = 1.15;

G.menuScene = new THREE.Scene();
G.menuScene.background = new THREE.Color(0x070908);
G.menuScene.fog = new THREE.FogExp2(0x070908, 0.085);
G.menuCamera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, 0.1, 40);
G.menuCamera.position.set(0, 1.55, 8.8);
G.menuCamera.lookAt(0, 1.42, 0.5);

G.scene = new THREE.Scene();
G.scene.background = new THREE.Color(0x040606);
G.scene.fog = new THREE.FogExp2(0x050707, 0.068);
G.camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, 0.08, 50);
G.camera.rotation.order = 'YXZ';
G.scene.add(G.camera);

addEventListener('resize', () => {
  G.renderer.setSize(innerWidth, innerHeight);
  G.menuCamera.aspect = G.camera.aspect = innerWidth/innerHeight;
  G.menuCamera.updateProjectionMatrix();
  G.camera.updateProjectionMatrix();
});

// --- АУДИО ---
let AC = null;
G.initAudio = () => { if (!AC) AC = new (window.AudioContext||window.webkitAudioContext)(); if (AC.state==='suspended') AC.resume(); };
function beep(f, d, v=0.1, t='sine') {
  if (!AC) return; const n=AC.currentTime, o=AC.createOscillator(), g=AC.createGain();
  o.type=t; o.frequency.setValueAtTime(f,n); g.gain.setValueAtTime(v,n);
  g.gain.exponentialRampToValueAtTime(0.001,n+d); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n+d);
}
function noise(d, f, v, t='bandpass') {
  if (!AC) return; const n=AC.currentTime, bs=Math.floor(AC.sampleRate*d), b=AC.createBuffer(1,bs,AC.sampleRate), a=b.getChannelData(0);
  for(let i=0;i<bs;i++) a[i]=Math.random()*2-1;
  const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain();
  s.buffer=b; fl.type=t; fl.frequency.setValueAtTime(f,n); g.gain.setValueAtTime(v,n);
  g.gain.exponentialRampToValueAtTime(0.001,n+d); s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(n);
}
G.sfx = {
  step: (c,s) => { noise(0.08, c?130:(s?400:260), c?0.03:(s?0.18:0.1)); beep(c?55:75, 0.05, 0.04); },
  pickup: () => [620,830,1100].forEach((f,i)=>setTimeout(()=>beep(f,0.16,0.1,'triangle'), i*60)),
  door: () => { if(!AC)return; const n=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(130,n); o.frequency.exponentialRampToValueAtTime(55,n+0.38); g.gain.setValueAtTime(0.12,n); g.gain.exponentialRampToValueAtTime(0.001,n+0.42); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n+0.45); noise(0.3,180,0.06,'lowpass'); },
  growl: () => { if(!AC)return; const n=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(80,n); o.frequency.exponentialRampToValueAtTime(35,n+0.75); g.gain.setValueAtTime(0.16,n); g.gain.exponentialRampToValueAtTime(0.001,n+0.8); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n+0.84); noise(0.7,190,0.08,'lowpass'); },
  alert: () => { if(!AC)return; const n=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(); o.type='square'; o.frequency.setValueAtTime(850,n); o.frequency.exponentialRampToValueAtTime(180,n+0.5); g.gain.setValueAtTime(0.18,n); g.gain.exponentialRampToValueAtTime(0.001,n+0.55); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n+0.6); },
  scream: () => { if(!AC)return; const n=AC.currentTime; for(let i=0;i<4;i++){ const o=AC.createOscillator(),g=AC.createGain(); o.type=i%2?'square':'sawtooth'; o.frequency.setValueAtTime(960-i*220,n); o.frequency.exponentialRampToValueAtTime(55+i*15,n+1.25); g.gain.setValueAtTime(0.23,n); g.gain.exponentialRampToValueAtTime(0.001,n+1.3); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n+1.35); } noise(1.2,1400,0.32,'highpass'); noise(1.2,120,0.28,'lowpass'); }
};

// --- ПРОЦЕДУРНЫЕ ТЕКСТУРЫ ---
function makePaired(size, drawA, drawB) {
  const ca=document.createElement('canvas'), cb=document.createElement('canvas');
  ca.width=ca.height=cb.width=cb.height=size;
  const xa=ca.getContext('2d'), xb=cb.getContext('2d');
  drawA(xa,size); drawB(xb,size);
  const map=new THREE.CanvasTexture(ca), bumpMap=new THREE.CanvasTexture(cb);
  map.wrapS=map.wrapT=bumpMap.wrapS=bumpMap.wrapT=THREE.RepeatWrapping;
  map.encoding=THREE.sRGBEncoding; map.anisotropy=4;
  return {map,bumpMap};
}
const f = (x,y) => Math.abs(Math.sin(x*127.1+y*311.7)*43758.5453)%1;
const vn = (x,y) => { const ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy, ux=fx*fx*(3-2*fx), uy=fy*fy*(3-2*fy); return f(ix,iy)+(f(ix+1,iy)-f(ix,iy))*ux+(f(ix,iy+1)-f(ix,iy))*uy+(f(ix,iy)-f(ix+1,iy)-f(ix,iy+1)+f(ix+1,iy+1))*ux*uy; };
const fbm = (x,y) => { let v=0,a=0.5,fr=1; for(let i=0;i<4;i++){v+=a*vn(x*fr,y*fr); fr*=2.03; a*=0.5;} return v; };

const T = {};
T.wall = makePaired(128, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/s, v=y/s, n=fbm(u*5,v*5), mold=fbm(u*2.5+3,v*2.5+1), peel=fbm(u*3+7,v*3+2);
    let b=82+(n-0.5)*45, r=b*0.91, g=b*0.96, bl=b*0.88;
    if(mold>0.54){ const m=(mold-0.54)*1.9; r*=1-m*0.8; g*=1-m*0.65; bl*=1-m*0.8; }
    if(peel>0.6){ const dr=32+n*25; r=dr; g=dr; bl=dr*0.95; }
    const i=(y*s+x)*4; d[i]=r; d[i+1]=g; d[i+2]=bl; d[i+3]=255;
  }
  c.putImageData(im,0,0);
}, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const n=fbm(x/s*8,y/s*8), peel=fbm(x/s*3+7,y/s*3+2), b=128+(n-0.5)*105+(peel>0.6?-60:25);
    const i=(y*s+x)*4; d[i]=d[i+1]=d[i+2]=b; d[i+3]=255;
  }
  c.putImageData(im,0,0);
});
T.wall.map.repeat.set(2,1.5); T.wall.bumpMap.repeat.set(2,1.5);

T.floor = makePaired(128, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/s, v=y/s, pl=Math.floor(u*6), lu=(u*6)%1, gap=lu<0.05||lu>0.95, gr=fbm(u*24+pl*5,v*5);
    let b=42+(gr-0.5)*34+(f(pl,3)-0.5)*16; if(gap)b*=0.2;
    if(fbm(u*6,v*6)>0.62) b+=12;
    const i=(y*s+x)*4; d[i]=b*1.05; d[i+1]=b*0.86; d[i+2]=b*0.67; d[i+3]=255;
  }
  c.putImageData(im,0,0);
}, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const lu=((x/s)*6)%1, gap=lu<0.05||lu>0.95, gr=fbm(x/s*24,y/s*5);
    const b=gap?25:128+(gr-0.5)*95; const i=(y*s+x)*4; d[i]=d[i+1]=d[i+2]=b; d[i+3]=255;
  }
  c.putImageData(im,0,0);
});
T.floor.map.repeat.set(5,5); T.floor.bumpMap.repeat.set(5,5);

T.conc = makePaired(128, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/s, v=y/s, n=fbm(u*5,v*5), mold=fbm(u*2.5+5,v*2.5+2), dr=fbm(u*14,v*1.5+4);
    let b=76+(n-0.5)*34, r=b*0.88, g=b*0.94, bl=b*0.92;
    if(mold>0.54){ const m=(mold-0.54)*1.8; r*=1-m*0.85; g*=1-m*0.68; bl*=1-m*0.85; }
    if(dr>0.58){ const k=1-(dr-0.58)*1.5; r*=k; g*=k; bl*=k; }
    const i=(y*s+x)*4; d[i]=r; d[i+1]=g; d[i+2]=bl; d[i+3]=255;
  }
  c.putImageData(im,0,0);
}, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const b=128+(fbm(x/s*9,y/s*9)-0.5)*110, i=(y*s+x)*4; d[i]=d[i+1]=d[i+2]=b; d[i+3]=255;
  }
  c.putImageData(im,0,0);
});
T.conc.map.repeat.set(2,2); T.conc.bumpMap.repeat.set(2,2);

T.wood = makePaired(128, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/s, v=y/s, gr=fbm(u*5,v*28), n=fbm(u*7+2,v*7+4);
    const b=52+(gr-0.5)*38+(n-0.5)*16;
    const i=(y*s+x)*4; d[i]=b*1.12; d[i+1]=b*0.82; d[i+2]=b*0.58; d[i+3]=255;
  }
  c.putImageData(im,0,0);
}, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const b=128+(fbm(x/s*5,y/s*28)-0.5)*100, i=(y*s+x)*4; d[i]=d[i+1]=d[i+2]=b; d[i+3]=255;
  }
  c.putImageData(im,0,0);
});

T.skin = makePaired(128, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/s, v=y/s, n=fbm(u*6,v*6), vn2=fbm(u*14+4,v*14+8), br=fbm(u*3.2+11,v*3.2+2);
    let r=54+(n-0.5)*36+(br-0.5)*40, g=25+(n-0.5)*18, bl=31+(n-0.5)*22+(br-0.5)*22;
    if(vn2>0.57){ const k=1-(vn2-0.57)*1.8; r*=k; g*=k; bl*=k; }
    const i=(y*s+x)*4; d[i]=r; d[i+1]=g; d[i+2]=bl; d[i+3]=255;
  }
  c.putImageData(im,0,0);
}, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const b=128+(fbm(x/s*8,y/s*8)-0.5)*75, i=(y*s+x)*4; d[i]=d[i+1]=d[i+2]=b; d[i+3]=255;
  }
  c.putImageData(im,0,0);
});

T.cloth = makePaired(128, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/s, v=y/s, wv=Math.sin(u*110)*Math.sin(v*110)*7, n=fbm(u*5,v*5), st=fbm(u*9+3,v*9+1);
    let b=112+(n-0.5)*40+wv, r=b*0.98, g=b*0.96, bl=b*0.9;
    if(st>0.54){ const k=1-(st-0.54)*1.8; r*=k; g*=k; bl*=k; }
    const i=(y*s+x)*4; d[i]=r; d[i+1]=g; d[i+2]=bl; d[i+3]=255;
  }
  c.putImageData(im,0,0);
}, (c,s)=>{
  const im=c.createImageData(s,s), d=im.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const wv=Math.sin((x/s)*110)*Math.sin((y/s)*110)*20, b=128+wv+(fbm(x/s*6,y/s*6)-0.5)*50;
    const i=(y*s+x)*4; d[i]=d[i+1]=d[i+2]=b; d[i+3]=255;
  }
  c.putImageData(im,0,0);
});

const M = G.M = {
  wall: new THREE.MeshStandardMaterial({ map:T.wall.map, bumpMap:T.wall.bumpMap, bumpScale:0.06, roughness:0.93 }),
  floor: new THREE.MeshStandardMaterial({ map:T.floor.map, bumpMap:T.floor.bumpMap, bumpScale:0.05, roughness:0.82 }),
  conc: new THREE.MeshStandardMaterial({ map:T.conc.map, bumpMap:T.conc.bumpMap, bumpScale:0.06, roughness:0.94 }),
  ceil: new THREE.MeshStandardMaterial({ map:T.conc.map, bumpMap:T.conc.bumpMap, bumpScale:0.04, roughness:0.95, color:0x555555 }),
  wood: new THREE.MeshStandardMaterial({ map:T.wood.map, bumpMap:T.wood.bumpMap, bumpScale:0.05, roughness:0.78 }),
  dwood: new THREE.MeshStandardMaterial({ map:T.wood.map, bumpMap:T.wood.bumpMap, bumpScale:0.06, roughness:0.78, color:0x7a6855 }),
  metal: new THREE.MeshStandardMaterial({ color:0x26292c, roughness:0.5, metalness:0.7 }),
  bmetal: new THREE.MeshStandardMaterial({ color:0x181a1c, roughness:0.48, metalness:0.75 }),
  skin: new THREE.MeshStandardMaterial({ map:T.skin.map, bumpMap:T.skin.bumpMap, bumpScale:0.045, roughness:0.85 }),
  cloth: new THREE.MeshStandardMaterial({ map:T.cloth.map, bumpMap:T.cloth.bumpMap, bumpScale:0.05, roughness:0.96 }),
  dark: new THREE.MeshStandardMaterial({ color:0x050102, roughness:1 }),
  eye: new THREE.MeshBasicMaterial({ color:0xe8e6dc }),
  pupil: new THREE.MeshBasicMaterial({ color:0x050505 }),
  teeth: new THREE.MeshStandardMaterial({ color:0x9a8c6e, roughness:0.55 }),
  wax: new THREE.MeshStandardMaterial({ color:0xc8b890, roughness:0.7 }),
  brass: new THREE.MeshStandardMaterial({ color:0x6e5628, metalness:0.8, roughness:0.35 }),
  flame: new THREE.MeshBasicMaterial({ color:0xffaa33 }),
  green: new THREE.MeshBasicMaterial({ color:0x33ff55 }),
  red: new THREE.MeshBasicMaterial({ color:0xff2222 }),
  rug: new THREE.MeshStandardMaterial({ color:0x2a1414, roughness:0.98 })
};

// --- МОДЕЛЬ ДРУНА ---
G.createDrun = function(withBat=false) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  [-1,1].forEach(s => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1,0.06,0.22), M.skin); foot.position.set(s*0.12,0.03,0.05); body.add(foot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.04,0.25,7), M.skin); leg.position.set(s*0.12,0.16,0.02); body.add(leg);
  });
  const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.23,0.35,1.05,12,3,true), M.cloth);
  gown.position.y = 0.68; gown.scale.z = 0.82; body.add(gown);
  for(let i=0;i<14;i++){
    const a=(i/14)*Math.PI*2, st=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.2+Math.random()*0.22,0.02), M.cloth);
    st.position.set(Math.cos(a)*0.32,0.18+Math.random()*0.1,Math.sin(a)*0.26); st.rotation.y=-a; st.rotation.z=(Math.random()-0.5)*0.25; body.add(st);
  }
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.20,0.55,10), M.cloth); chest.position.y=1.28; chest.scale.z=0.72; body.add(chest);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.25,10,8), M.cloth); sh.scale.set(1.15,0.5,0.7); sh.position.y=1.52; body.add(sh);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.085,0.28,8), M.skin); neck.position.y=1.68; body.add(neck);

  const head = new THREE.Group(); head.position.y=1.98; body.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21,18,16), M.skin); skull.scale.set(0.86,1.22,0.94); head.add(skull);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24,0.055,0.1), M.skin); brow.position.set(0,0.09,0.155); head.add(brow);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.24,0.19,0.24), M.skin); jaw.position.set(0,-0.15,0.045); head.add(jaw);
  const chin = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.09,0.14), M.skin); chin.position.set(0,-0.24,0.11); head.add(chin);

  [-0.085,0.085].forEach(xp => {
    const sock = new THREE.Mesh(new THREE.SphereGeometry(0.072,12,12), M.dark); sock.position.set(xp,0.048,0.16); head.add(sock);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056,14,14), M.eye); eye.position.set(xp,0.05,0.188); head.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.019,10,10), M.pupil); pup.position.set(xp,0.05,0.238); head.add(pup);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032,0.095,6), M.dark); nose.rotation.x=Math.PI; nose.position.set(0,-0.025,0.205); head.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.35,0.16,0.14), M.dark); mouth.position.set(0,-0.135,0.15); head.add(mouth);
  for(let i=-4;i<=4;i++){
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.026,0.048,0.025), M.teeth); t1.position.set(i*0.033,-0.072,0.205); t1.rotation.z=i*0.035; head.add(t1);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.024,0.04,0.022), M.teeth); t2.position.set(i*0.032,-0.192,0.2); head.add(t2);
  }
  [-0.195,0.195].forEach(xp => { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045,8,8), M.skin); ear.scale.set(0.38,1.25,0.7); ear.position.set(xp,0,0); head.add(ear); });

  const arms = [];
  [-1,1].forEach(s => {
    const arm = new THREE.Group(); arm.position.set(s*0.27,1.48,0); body.add(arm);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.105,0.3,8), M.cloth); sl.position.y=-0.1; arm.add(sl);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.045,0.42,8), M.skin); up.position.set(s*0.04,-0.34,0.08); up.rotation.x=-0.45; up.rotation.z=s*0.22; arm.add(up);
    const fo = new THREE.Mesh(new THREE.CylinderGeometry(0.043,0.035,0.45,8), M.skin); fo.position.set(s*0.06,-0.44,0.32); fo.rotation.x=-1.15; arm.add(fo);
    const hand = new THREE.Group(); hand.position.set(s*0.08,-0.44,0.54); arm.add(hand);
    hand.add(new THREE.Mesh(new THREE.BoxGeometry(0.115,0.115,0.065), M.skin));
    [-0.58,-0.29,0,0.29,0.58].forEach((ang,idx) => {
      const fg = new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.009,idx===0?0.14:0.2,6), M.skin);
      fg.position.set(Math.sin(ang)*0.075,0.03,0.075); fg.rotation.x=-0.52; fg.rotation.z=ang; hand.add(fg);
      const nl = new THREE.Mesh(new THREE.ConeGeometry(0.011,0.05,5), M.dark);
      nl.position.set(Math.sin(ang)*0.1,0.09,0.14); nl.rotation.x=-0.65; hand.add(nl);
    });
    arms.push(arm);
  });
  if(withBat){
    const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.045,0.85,8), M.wood);
    bat.rotation.x=Math.PI/2.2; bat.rotation.z=0.35; bat.position.set(-0.12,1.15,0.45); body.add(bat);
  }
  root.userData = { body, head, armL:arms[0], armR:arms[1] };
  return root;
};

// --- МЕНЮ ---
function mBox(sc, w,h,d, mat, x,y,z){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z); sc.add(m); return m;
}
G.buildMenuScene = function(){
  const sc = G.menuScene;
  mBox(sc, 14,0.2,18, M.floor, 0,-0.1,2);
  mBox(sc, 2.4,0.02,3.2, M.rug, 0,0.01,3.2);
  mBox(sc, 0.3,4.2,16, M.wall, -3.2,2.1,2);
  mBox(sc, 0.3,4.2,16, M.wall, 4.6,2.1,2);
  mBox(sc, 2.3,4.2,0.35, M.wall, -1.35,2.1,0.2);
  mBox(sc, 2.0,4.2,0.35, M.wall, 1.4,2.1,0.2);
  mBox(sc, 1.5,1.3,0.35, M.wall, 0.1,3.5,0.2);
  mBox(sc, 0.16,2.9,0.42, M.dwood, -0.68,1.45,0.2);
  mBox(sc, 0.16,2.9,0.42, M.dwood, 0.92,1.45,0.2);
  mBox(sc, 1.76,0.18,0.44, M.dwood, 0.12,2.95,0.2);
  mBox(sc, 6,5,0.2, M.conc, 0.1,2.2,-3.6);

  const md = G.createDrun(true);
  md.position.set(0.12,0,1.15); md.scale.set(1.1,1.14,1.1); sc.add(md);
  G.menuDrun = md;

  for(let i=0;i<8;i++) mBox(sc, 2.0,0.18,0.42, M.dwood, 3.0,0.14+i*0.26,5.6-i*0.36);
  for(let i=0;i<6;i++) mBox(sc, 0.07,1.1,0.07, M.dwood, 2.0,0.55+i*0.36,5.8-i*0.55);
  const rail = mBox(sc, 0.1,0.1,3.6, M.dwood, 2.0,1.7,4.3); rail.rotation.x=0.62;

  const sh = mBox(sc, 0.75,0.06,0.3, M.wood, -2.75,2.5,3.4);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.04,0.2,8), M.wax); cd.position.set(-2.7,2.65,3.4); sc.add(cd);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.02,0.07,6), M.flame); fl.position.set(-2.7,2.8,3.4); sc.add(fl);
  const wl = new THREE.PointLight(0xff9933, 1.4, 7); wl.position.set(-2.6,2.8,3.4); sc.add(wl);

  sc.add(new THREE.AmbientLight(0x1c201e, 0.42));
  const kl = new THREE.SpotLight(0xb8c4b0, 2.4, 22, Math.PI/3, 0.7, 1.2);
  kl.position.set(-2.2,3.6,5.5); kl.target.position.set(0.1,1.5,1.2); sc.add(kl, kl.target);
  const rim = new THREE.PointLight(0x99a898, 2.2, 9); rim.position.set(0.2,2.4,-1.8); sc.add(rim);
};

// --- ИГРОВОЙ ДОМ ---
G.colliders = []; G.doors = []; G.hideSpots = []; G.candles = []; G.dimLights = [];
G.addCol = (x,z,w,d,yMin,yMax,opt={}) => {
  G.colliders.push(Object.assign({ minX:x-w/2, maxX:x+w/2, minZ:z-d/2, maxZ:z+d/2, yMin, yMax, los:true, drun:true, door:null }, opt));
};
G.box = (w,h,d,mat,x,y,z,opt={}) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z); m.castShadow = opt.sh!==false; m.receiveShadow = true;
  G.scene.add(m);
  if(!opt.nc) G.addCol(x,z,w,d,y-h/2,y+h/2,{los:opt.los!==false, drun:opt.drun!==false});
  return m;
};
G.getFloorY = (x,z) => {
  if(x>=2.0 && x<=5.4 && z>=4.8 && z<=9.2) return Math.max(0, Math.min(1, (9.0-z)/4.0))*3.2;
  if(z<=5.05 && z>=-6.1 && x>=-8.1 && x<=8.1) return 3.2;
  if(x>=-3.6 && x<=-0.9 && z>=1.8 && z<=6.2) return -Math.max(0, Math.min(1, (6.0-z)/4.0))*2.2;
  if(z<2.05 && z>=-10.1 && x>=-10.1 && x<=8.1) return -2.2;
  return 0;
};

G.buildGameScene = function(){
  const sc = G.scene, B = G.box;
  // Полы/потолки
  B(18.2,0.2,10.2, M.floor, -3,-0.1,7, {nc:1});
  B(18.2,0.2,3.1, M.wall, -3,3.1,3.5, {nc:1});
  B(14.2,0.2,3.0, M.wall, -5,3.1,10.5, {nc:1});
  B(0.8,0.2,4.2, M.wall, 5.6,3.1,7, {nc:1});
  B(16.2,0.2,11.2, M.floor, 0,3.1,-0.5, {nc:1});
  B(16.2,0.2,11.2, M.ceil, 0,6.3,-0.5, {nc:1});
  B(18.2,0.2,12.2, M.floor, -1,-2.3,-4, {nc:1});
  B(18.2,0.2,12.2, M.conc, -1,0.05,-4, {nc:1});

  // 1 этаж стены
  const w1=(w,d,x,z,m=M.wall)=>B(w,3.4,d,m,x,1.6,z);
  w1(0.3,10.2,-12.15,7); w1(0.3,10.2,6.15,7); w1(18.6,0.3,-3,12.15);
  w1(8.5,0.3,-7.75,2); w1(7.0,0.3,2.5,2); w1(0.3,0.3,-3.5,2); w1(1.2,0.3,-1.6,2);
  w1(0.15,4.2,-3.55,4.1,M.dwood); w1(0.15,4.2,-0.95,4.1,M.dwood);
  w1(0.3,4.5,-4,4.25); w1(0.3,3.5,-4,10.25);

  // 2 этаж стены
  const w2=(w,d,x,z)=>B(w,3.2,d, M.wall, x,4.8,z);
  w2(16.4,0.3,0,-6.15); w2(0.3,11.4,-8.15,-0.5); w2(0.3,11.4,8.15,-0.5);
  w2(0.25,4.6,0,-3.7); w2(0.25,4.5,0,2.75);
  G.addCol(-3,5.05,10.2,0.2,3.1,4.2); G.addCol(6.8,5.05,2.6,0.2,3.1,4.2);

  // Подвал стены
  const wb=(w,d,x,z)=>B(w,2.6,d, M.conc, x,-1.15,z);
  wb(18.6,0.35,-1,-10.2); wb(0.35,12.4,-10.2,-4); wb(0.35,12.4,8.2,-4);
  wb(6.7,0.35,-6.85,2); wb(9.2,0.35,3.6,2);

  //

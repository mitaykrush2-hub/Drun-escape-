const $ = id => document.getElementById(id);
let mode = 'menu';
const player = {
  pos: new THREE.Vector3(0, 0, 9.2), yaw: 0, pitch: 0, radius: 0.36,
  crouch: false, sprint: false, stamina: 100,
  hiding: false, hideSpot: null, inv: { key: false, lockpick: false, crowbar: false }, stepT: 0
};
const drunS = {
  pos: new THREE.Vector3(-4, 0, 8), yaw: 0, state: 'PATROL', idx: 0,
  last: new THREE.Vector3(0, 0, 8), searchT: 0, growlCD: 0, teleCD: 12
};
const patrol = [
  new THREE.Vector3(-2,0,9.5), new THREE.Vector3(-8,0,8), new THREE.Vector3(-2.25,0,6.5),
  new THREE.Vector3(-2.25,-2.2,1.5), new THREE.Vector3(-2,-2.2,-6), new THREE.Vector3(4.5,-2.2,-6.5),
  new THREE.Vector3(-2.25,-2.2,1.5), new THREE.Vector3(-2.25,0,6.5), new THREE.Vector3(3.7,0,9.2),
  new THREE.Vector3(3.7,3.2,4.6), new THREE.Vector3(4,3.2,-1), new THREE.Vector3(-3,3.2,-2),
  new THREE.Vector3(3.7,3.2,4.6), new THREE.Vector3(3.7,0,9.2)
];
const items = [];
function spawnItems() {
  const defs = [
    { id:'key', name:'Ключ от двери', col:0xffd700 },
    { id:'lockpick', name:'Отмычка', col:0x66ccff },
    { id:'crowbar', name:'Лом', col:0xff4422 }
  ];
  const pts = [
    new THREE.Vector3(-10,1.05,6.2), new THREE.Vector3(-12.4,0.85,4.9),
    new THREE.Vector3(9.8,0.85,8.7), new THREE.Vector3(11.9,0.85,6.2),
    new THREE.Vector3(8.4,1.25,-11.3), new THREE.Vector3(-10.2,1.05,-10),
    new THREE.Vector3(-2.5,0.95,10.2), new THREE.Vector3(12.6,0.85,1.5)
  ].sort(() => Math.random() - 0.5);
  defs.forEach((d, i) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color:d.col, metalness:0.8, roughness:0.3, emissive:d.col, emissiveIntensity:0.45 });
    if (d.id === 'key') {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,0.18,8), mat); s.rotation.z = Math.PI/2; g.add(s);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.042,0.012,8,12), mat); r.position.x = -0.1; g.add(r);
    } else if (d.id === 'lockpick') {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.02,0.02,0.2), mat));
    } else {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,0.45,8), mat); b.rotation.z = Math.PI/2; g.add(b);
    }
    const gl = new THREE.PointLight(d.col, 0.9, 2.6); g.add(gl);
    g.position.copy(pts[i]); G.scene.add(g);
    items.push({ id:d.id, name:d.name, mesh:g, taken:false });
  });
}
spawnItems();
function resX(nx, z, y, r, forDrun) {
  for (const c of G.colliders) {
    if (forDrun && !c.drun) continue;
    if (c.door && c.door.isOpen) continue;
    if (y + 1.35 < c.yMin || y + 0.15 > c.yMax) continue;
    if (nx + r > c.minX && nx - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
      nx = nx < (c.minX + c.maxX)/2 ? c.minX - r : c.maxX + r;
    }
  }
  return Math.max(-13.9, Math.min(13.9, nx));
}
function resZ(x, nz, y, r, forDrun) {
  for (const c of G.colliders) {
    if (forDrun && !c.drun) continue;
    if (c.door && c.door.isOpen) continue;
    if (y + 1.35 < c.yMin || y + 0.15 > c.yMax) continue;
    if (x + r > c.minX && x - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
      nz = nz < (c.minZ + c.maxZ)/2 ? c.minZ - r : c.maxZ + r;
    }
  }
  return Math.max(-13.9, Math.min(13.9, nz));
}
function hasLOS(from, to) {
  const d = to.clone().sub(from), len = d.length();
  if (len < 0.3) return true;
  const steps = Math.ceil(len / 0.35);
  for (let i = 1; i < steps; i++) {
    const p = from.clone().addScaledVector(d, i / steps);
    for (const c of G.colliders) {
      if (!c.los) continue;
      if (c.door && c.door.isOpen) continue;
      if (p.y < c.yMin || p.y > c.yMax) continue;
      if (p.x > c.minX && p.x < c.maxX && p.z > c.minZ && p.z < c.maxZ) return false;
    }
  }
  return true;
}
const keys = {};
let joyX = 0, joyY = 0, joyId = -1, joyC = { x: 0, y: 0 };
let lookId = -1, lookL = { x: 0, y: 0 };
$('btn-play').onclick = () => {
  if (G.initAudio) G.initAudio();
  $('menu-overlay').style.display = 'none';
  $('hud').style.display = 'block';
  $('mobile-controls').style.display = 'block';
  mode = 'playing';
  player.pos.set(0, G.getFloorY(0, 9.2), 9.2);
  player.yaw = 0; player.pitch = 0;
};
$('btn-help').onclick = () => $('help-modal').style.display = 'flex';
$('btn-close-help').onclick = () => $('help-modal').style.display = 'none';
$('btn-quit').onclick = () => { document.body.innerHTML = '<h2 style="color:#aaa;text-align:center;margin-top:40vh">ВЫХОД...</h2>'; };
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyC') toggleCrouch();
  if (e.code === 'KeyE' || e.code === 'KeyF') interact();
  if (e.code === 'KeyH') hideAct();
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') player.sprint = true;
});
window.addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') player.sprint = false;
});
const jz = $('joy-zone'), jk = $('joy-knob');
jz.addEventListener('touchstart', e => {
  e.preventDefault(); const t = e.changedTouches[0], r = jz.getBoundingClientRect();
  joyC = { x: r.left + r.width/2, y: r.top + r.height/2 }; joyId = t.identifier; joyMove(t);
}, { passive: false });
jz.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === joyId) joyMove(t); }, { passive: false });
['touchend','touchcancel'].forEach(ev => jz.addEventListener(ev, e => {
  e.preventDefault(); joyId = -1; joyX = joyY = 0; jk.style.left = '41px'; jk.style.top = '41px';
}, { passive: false }));
function joyMove(t) {
  let dx = t.clientX - joyC.x, dy = t.clientY - joyC.y, m = 42, d = Math.hypot(dx, dy);
  if (d > m) { dx = dx/d*m; dy = dy/d*m; }
  jk.style.left = (41 + dx) + 'px'; jk.style.top = (41 + dy) + 'px';
  joyX = dx/m; joyY = dy/m;
}
const lz = $('look-zone');
lz.addEventListener('touchstart', e => {
  e.preventDefault(); const t = e.changedTouches[0];
  lookId = t.identifier; lookL = { x: t.clientX, y: t.clientY };
}, { passive: false });
lz.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) if (t.identifier === lookId) {
    const dx = t.clientX - lookL.x, dy = t.clientY - lookL.y;
    lookL = { x: t.clientX, y: t.clientY };
    player.yaw -= dx * 0.0055;
    player.pitch = Math.max(-0.65, Math.min(0.65, player.pitch - dy * 0.0045));
  }
}, { passive: false });
lz.addEventListener('touchend', () => lookId = -1);
$('btn-crouch').addEventListener('touchstart', e => { e.preventDefault(); toggleCrouch(); }, { passive: false });
$('btn-interact').addEventListener('touchstart', e => { e.preventDefault(); interact(); }, { passive: false });
$('btn-hide').addEventListener('touchstart', e => { e.preventDefault(); hideAct(); }, { passive: false });
$('btn-sprint').addEventListener('touchstart', e => { e.preventDefault(); player.sprint = true; }, { passive: false });
$('btn-sprint').addEventListener('touchend', e => { e.preventDefault(); player.sprint = false; }, { passive: false });
function toggleCrouch() {
  if (mode !== 'playing' || player.hiding) return;
  player.crouch = !player.crouch;
  if (player.crouch) player.sprint = false;
  $('state-indicator').textContent = player.crouch ? 'ПРИСЕД' : 'СТОЯ';
  $('state-indicator').style.color = player.crouch ? '#6f6' : '#8cf';
}
function prompt(t, ms = 1600) {
  $('prompt').textContent = t; $('prompt').style.display = 'block';
  setTimeout(() => { if ($('prompt').textContent === t) $('prompt').style.display = 'none'; }, ms);
}
function interact() {
  if (mode !== 'playing') return;
  if (player.hiding) { hideAct(); return; }
  for (const it of items) {
    if (it.taken) continue;
    const d = Math.hypot(player.pos.x - it.mesh.position.x, player.pos.z - it.mesh.position.z);
    if (d < 1.5 && Math.abs(player.pos.y - it.mesh.position.y) < 1.6) {
      it.taken = true; G.scene.remove(it.mesh); player.inv[it.id] = true;
      G.sfx.pickup(); updateInv(); prompt('Подобрано: ' + it.name); return;
    }
  }
  for (const d of G.doors) {
    if (d.locked) continue;
    const dd = Math.hypot(player.pos.x - d.x, player.pos.z - d.z);
    if (dd > 1.7 || Math.abs(player.pos.y - d.yBase) > 1.8) continue;
    if (d.isExit) {
      if (player.inv.key && player.inv.lockpick && player.inv.crowbar) { G.sfx.door(); triggerWin(); }
      else {
        const miss = [];
        if (!player.inv.key) miss.push('Ключ');
        if (!player.inv.lockpick) miss.push('Отмычка');
        if (!player.inv.crowbar) miss.push('Лом');
        prompt('Дверь заперта! Нужно: ' + miss.join(', '), 2200);
      }
      return;
    }
    d.isOpen = !d.isOpen; d.target = d.isOpen ? Math.PI/2 : 0; G.sfx.door(); return;
  }
}
function updateInv() {
  const f = (id, ok) => {
    const el = $(id); el.className = 'item-tag' + (ok ? '' : ' missing');
    el.textContent = (ok ? '✔ ' : '✖ ') + el.textContent.slice(2);
  };
  f('inv-key', player.inv.key); f('inv-lockpick', player.inv.lockpick); f('inv-crowbar', player.inv.crowbar);
}
function hideAct() {
  if (mode !== 'playing') return;
  if (player.hiding) {
    player.hiding = false; player.hideSpot = null; $('hide-overlay').style.display = 'none'; return;
  }
  for (const s of G.hideSpots) {
    const d = Math.hypot(player.pos.x - s.x, player.pos.z - s.z);
    if (d < 2.1 && Math.abs(player.pos.y - (s.camPos.y - 1.2)) < 2.4) {
      const dd = Math.hypot(player.pos.x - drunS.pos.x, player.pos.z - drunS.pos.z);
      const saw = drunS.state === 'CHASE' && dd < 11 && hasLOS(drunS.pos.clone().setY(drunS.pos.y+1.35), player.pos.clone().setY(player.pos.y+1.2));
      s.known = saw; player.hiding = true; player.hideSpot = s;
      player.pos.set(s.x, G.getFloorY(s.x, s.z), s.z);
      $('hide-overlay').style.display = 'block';
      prompt(saw ? 'Он видел, куда ты спрятался! Выходи!' : 'Укрытие: ' + s.name + '. ДЕЙСТВ — выйти', 2200); return;
    }
  }
  prompt('Рядом нет укрытия (кровать/шкаф)');
}

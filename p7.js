function drunTarget(to) {
  const from = drunS.pos, dy = Math.abs(from.y - to.y);
  if (dy < 1.1) return to;
  if (to.y > 2.0) return from.y < 1.0 ? new THREE.Vector3(3.7,0,9.2) : (from.y < 2.2 ? new THREE.Vector3(3.7,3.2,4.6) : to);
  if (to.y < -1.0) return from.y > -0.5 ? new THREE.Vector3(-2.25,0,6.5) : (from.y > -1.8 ? new THREE.Vector3(-2.25,-2.2,1.5) : to);
  if (from.y > 2.0) return new THREE.Vector3(3.7,3.2,4.6);
  if (from.y > 1.0) return new THREE.Vector3(3.7,0,9.2);
  if (from.y < -1.0) return new THREE.Vector3(-2.25,-2.2,1.5);
  return to;
}
function updateDrun(dt) {
  const pP = new THREE.Vector3(player.pos.x, player.pos.y + (player.crouch?0.85:1.4), player.pos.z);
  const dP = new THREE.Vector3(drunS.pos.x, drunS.pos.y + 1.35, drunS.pos.z);
  const dx = player.pos.x - drunS.pos.x, dz = player.pos.z - drunS.pos.z, dy = player.pos.y - drunS.pos.y;
  const d2 = Math.hypot(dx, dz), d3 = Math.hypot(dx, dz, dy);
  const fx = Math.sin(drunS.yaw), fz = Math.cos(drunS.yaw);
  let canSee = false;
  if (!player.hiding && d3 < 11 && Math.abs(dy) < 3.5) {
    const dot = fx * (dx/Math.max(0.001,d2)) + fz * (dz/Math.max(0.001,d2));
    if ((dot > 0.18 || d2 < 2.5) && hasLOS(dP, pP)) canSee = true;
  }
  const mv = Math.abs(joyX) > 0.15 || Math.abs(joyY) > 0.15 || keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'];
  const hr = (!mv || player.hiding) ? 0 : (player.crouch ? 1.5 : (player.sprint ? 11.5 : 5.5));
  const heard = !player.hiding && hr > 0 && d3 < hr;
  const wasCh = drunS.state === 'CHASE';
  if (canSee || heard) {
    drunS.state = 'CHASE'; drunS.last.copy(player.pos); drunS.searchT = 4.2;
    if (!wasCh && canSee) G.sfx.alert();
  } else if (drunS.state === 'CHASE') { drunS.state = 'SEARCH'; drunS.searchT = 3.6; }
  let tgt = null, spd = 1.55;
  if (drunS.state === 'PATROL') {
    drunS.teleCD -= dt;
    tgt = patrol[drunS.idx];
    if (Math.hypot(tgt.x - drunS.pos.x, tgt.z - drunS.pos.z) < 0.9) drunS.idx = (drunS.idx + 1) % patrol.length;
  } else if (drunS.state === 'SEARCH') {
    tgt = drunTarget(drunS.last); spd = 2.0; drunS.searchT -= dt;
    if (drunS.searchT <= 0) drunS.state = 'PATROL';
  } else if (drunS.state === 'CHASE') {
    tgt = drunTarget(player.pos); spd = 3.45;
    if (drunS.growlCD <= 0) { G.sfx.growl(); drunS.growlCD = 2.4; }
  }
  drunS.growlCD = Math.max(0, drunS.growlCD - dt);
  if (tgt) {
    let tx = tgt.x - drunS.pos.x, tz = tgt.z - drunS.pos.z, tl = Math.hypot(tx, tz);
    if (tl > 0.12) {
      tx /= tl; tz /= tl;
      const nx = resX(drunS.pos.x + tx*spd*dt, drunS.pos.z, drunS.pos.y, 0.33, true);
      const nz = resZ(nx, drunS.pos.z + tz*spd*dt, drunS.pos.y, 0.33, true);
      drunS.pos.x = nx; drunS.pos.z = nz;
      for (const d of G.doors) {
        if (d.isOpen || d.locked) continue;
        if (Math.hypot(d.x - drunS.pos.x, d.z - drunS.pos.z) < 1.35 && Math.abs(d.yBase - drunS.pos.y) < 1.2) {
          d.isOpen = true; d.target = Math.PI/2; G.sfx.door();
        }
      }
      const wy = Math.atan2(tx, tz);
      let diff = wy - drunS.yaw;
      while (diff > Math.PI) diff -= Math.PI*2;
      while (diff < -Math.PI) diff += Math.PI*2;
      drunS.yaw += diff * Math.min(1, dt * 5.2);
    }
  }
  const gy = G.getFloorY(drunS.pos.x, drunS.pos.z);
  drunS.pos.y += (gy - drunS.pos.y) * Math.min(1, dt * 7);
  if (player.hiding && player.hideSpot && player.hideSpot.known) {
    if (Math.hypot(player.hideSpot.x - drunS.pos.x, player.hideSpot.z - drunS.pos.z) < 1.35 &&
        Math.abs(player.hideSpot.camPos.y - 1.2 - drunS.pos.y) < 2.2) { triggerJumpscare(); return; }
  }
  G.drun.position.copy(drunS.pos); G.drun.rotation.y = drunS.yaw;
  const t = performance.now()*0.0048, isCh = drunS.state === 'CHASE', wf = isCh?1.65:1.0;
  G.drun.userData.armL.rotation.x = isCh ? -0.75 + Math.sin(t*9)*0.12 : Math.sin(t*wf*4)*0.32;
  G.drun.userData.armR.rotation.x = isCh ? -0.75 + Math.cos(t*9)*0.12 : -Math.sin(t*wf*4)*0.32;
  G.drun.userData.head.rotation.z = Math.sin(t*0.8)*0.09 + (isCh?Math.sin(t*14)*0.04:0);
  G.drun.position.y += Math.abs(Math.sin(t*wf*4))*0.04;
  if (!player.hiding && d3 < 1.35) { triggerJumpscare(); return; }
  $('danger-overlay').style.boxShadow = `inset 0 0 160px rgba(180,0,0,${Math.max(0, 1 - d3/8.5) * 0.6})`;
}
function triggerJumpscare() {
  if (mode !== 'playing') return;
  mode = 'jumpscare'; G.sfx.scream(); $('hide-overlay').style.display = 'none';
  const jn = $('jumpscare-name'); jn.style.display = 'flex';
  setTimeout(() => { jn.style.display = 'none'; $('gameover-screen').style.display = 'flex'; mode = 'gameover'; }, 1700);
}
function triggerWin() {
  mode = 'win'; $('win-screen').style.display = 'flex';
  $('hud').style.display = 'none'; $('mobile-controls').style.display = 'none';
}
let lastT = performance.now();
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now(), dt = Math.min((now - lastT)/1000, 0.05);
  lastT = now;
  if (mode === 'menu') {
    G.menuCamera.position.x = Math.sin(now*0.0006)*0.16;
    G.menuCamera.position.y = 1.55 + Math.sin(now*0.0011)*0.025;
    G.menuCamera.lookAt(0.1, 1.42, 0.5);
    if (G.menuDrun) {
      G.menuDrun.userData.body.position.y = Math.sin(now*0.0018)*0.018;
      G.menuDrun.userData.head.rotation.z = Math.sin(now*0.0009)*0.06;
    }
    G.renderer.render(G.menuScene, G.menuCamera); return;
  }
  if (mode === 'playing') {
    if (!player.hiding) {
      let f = -joyY, r = joyX;
      if (keys['KeyW']||keys['ArrowUp']) f += 1;
      if (keys['KeyS']||keys['ArrowDown']) f -= 1;
      if (keys['KeyD']||keys['ArrowRight']) r += 1;
      if (keys['KeyA']||keys['ArrowLeft']) r -= 1;
      const sp = player.sprint && !player.crouch && player.stamina > 1;
      const spd = player.crouch ? 1.25 : (sp ? 4.3 : 2.75);
      const ml = Math.hypot(f, r);
      if (ml > 0.05) {
        f /= ml; r /= ml;
        const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
        const dx = (-sy*f + cy*r)*spd*dt, dz = (-cy*f - sy*r)*spd*dt;
        player.pos.x = resX(player.pos.x + dx, player.pos.z, player.pos.y, player.radius, false);
        player.pos.z = resZ(player.pos.x, player.pos.z + dz, player.pos.y, player.radius, false);
        if (player.pos.z >= 4.9 && player.pos.z <= 9.1 && player.pos.x > 1.8 && player.pos.x < 5.5) player.pos.x = Math.max(2.15, Math.min(5.25, player.pos.x));
        if (player.pos.z >= 1.9 && player.pos.z <= 6.1 && player.pos.x > -3.8 && player.pos.x < -0.7) player.pos.x = Math.max(-3.45, Math.min(-1.05, player.pos.x));
        player.stepT -= dt;
        if (player.stepT <= 0) { G.sfx.step(player.crouch, sp); player.stepT = player.crouch?0.72:(sp?0.28:0.44); }
        if (sp) player.stamina = Math.max(0, player.stamina - 30*dt);
        else player.stamina = Math.min(100, player.stamina + 14*dt);
      } else player.stamina = Math.min(100, player.stamina + 18*dt);
      $('stamina-fill').style.width = player.stamina + '%';
      const gy = G.getFloorY(player.pos.x, player.pos.z);
      player.pos.y += (gy - player.pos.y) * Math.min(1, dt * 10);
      G.camera.position.set(player.pos.x, player.pos.y + (player.crouch?1.05:1.62), player.pos.z);
    } else if (player.hideSpot) {
      G.camera.position.copy(player.hideSpot.camPos);
    }
    G.camera.rotation.y = player.yaw; G.camera.rotation.x = player.pitch;
    if (!player.hiding) {
      let shown = false;
      for (const it of items) if (!it.taken && Math.hypot(player.pos.x-it.mesh.position.x, player.pos.z-it.mesh.position.z)<1.5 && Math.abs(player.pos.y-it.mesh.position.y)<1.6) {
        prompt('ДЕЙСТВИЕ: подобрать ' + it.name, 600); shown = true; break;
      }
      if (!shown) for (const d of G.doors) if (!d.locked && Math.hypot(player.pos.x-d.x, player.pos.z-d.z)<1.7 && Math.abs(player.pos.y-d.yBase)<1.8) {
        prompt(d.isExit ? 'ДЕЙСТВИЕ: открыть входную дверь' : `ДЕЙСТВИЕ: ${d.isOpen?'закрыть':'открыть'} дверь`, 600); shown = true; break;
      }
      if (!shown) for (const s of G.hideSpots) if (Math.hypot(player.pos.x-s.x, player.pos.z-s.z)<2.1 && Math.abs(player.pos.y-(s.camPos.y-1.2))<2.4) {
        prompt('СПРЯТАТЬСЯ: ' + s.name, 600); shown = true; break;
      }
    }
    G.candles.forEach((c, i) => {
      const fl = 0.82 + 0.18*Math.sin(now*0.017+i*2.3)*Math.cos(now*0.009+i*1.1);
      c.fl.scale.set(0.85+0.25*fl, 0.7+0.5*fl, 0.85+0.25*fl); c.lt.intensity = c.base * fl;
    });
    G.dimLights.forEach((l, i) => {
      l.intensity = 0.42 * (0.68 + 0.32*Math.sin(now*0.013+i*2.1)*Math.cos(now*0.007+i));
    });
    updateDrun(dt);
  }
  for (const d of G.doors) {
    if (Math.abs(d.angle - d.target) > 0.01) {
      d.angle += (d.target - d.angle) * Math.min(1, dt * 7);
      d.group.rotation.y = d.angle;
    }
  }
  G.renderer.render(G.scene, G.camera);
}
G.buildMenuScene();
G.buildGameScene();
animate();

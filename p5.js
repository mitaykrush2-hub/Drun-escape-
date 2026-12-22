G.buildGameScene = function () {
  const sc = G.scene, B = G.box, M = G.M;
  G.buildWalls();
  function mkDoor(x, z, axis, yBase, name, isExit = false, locked = false) {
    const g = new THREE.Group(); g.position.set(x, yBase, z); sc.add(g);
    const wD = isExit ? 1.8 : 1.5, hD = isExit ? 2.5 : 2.3;
    const slab = new THREE.Mesh(axis === 'x' ? new THREE.BoxGeometry(wD, hD, 0.1) : new THREE.BoxGeometry(0.1, hD, wD), M.dwood);
    slab.position.y = hD / 2; slab.castShadow = true; g.add(slab);
    if (isExit) {
      [0.75, 1.75].forEach(by => { const bar = new THREE.Mesh(new THREE.BoxGeometry(wD + 0.1, 0.14, 0.15), M.metal); bar.position.set(0, by, 0.02); g.add(bar); });
      [0.4, 1.25, 2.1].forEach(by => { const p = new THREE.Mesh(new THREE.BoxGeometry(wD - 0.25, 0.45, 0.03), M.wood); p.position.set(0, by, 0.065); g.add(p); });
    }
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), M.brass);
    hnd.position.set(axis === 'x' ? wD * 0.36 : 0.08, 1.1, axis === 'x' ? 0.08 : wD * 0.36); g.add(hnd);
    const col = { minX: x - (axis === 'x' ? wD / 2 : 0.12), maxX: x + (axis === 'x' ? wD / 2 : 0.12), minZ: z - (axis === 'x' ? 0.12 : wD / 2), maxZ: z + (axis === 'x' ? 0.12 : wD / 2), yMin: yBase - 0.1, yMax: yBase + hD + 0.2, los: true, drun: true, door: null };
    const door = { group: g, x, z, yBase, axis, name, isExit, locked, isOpen: false, angle: 0, target: 0, col };
    col.door = door; G.colliders.push(col); G.doors.push(door);
    return door;
  }
  G.exitDoor = mkDoor(1.0, 12.0, 'x', 0, 'Выход', true);
  mkDoor(-4.0, 7.5, 'z', 0, 'Кухня');
  G.heavyDoor = mkDoor(-1.5, -4.5, 'x', -2.2, 'Тяжёлая дверь', true, true);
  function security(x, y, z) {
    const cg = new THREE.Group(); cg.position.set(x, y + 0.45, z); sc.add(cg);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.25, 0.06), M.bmetal); br.position.set(0.2, 0.25, 0); cg.add(br);
    cg.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.24), M.bmetal));
    const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.08, 8), M.metal); ln.rotation.x = Math.PI / 2; ln.position.set(0, -0.02, 0.14); cg.add(ln);
    const rl = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), M.red); rl.position.set(0.06, -0.08, 0.08); cg.add(rl);
    const pb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.07), M.bmetal); pb.position.set(x + 1.05, y + 0.35, z); sc.add(pb);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.02), M.green); gl.position.set(x + 1.05, y + 0.21, z + 0.04); sc.add(gl);
    const pnt = new THREE.PointLight(0x22ff44, 1.8, 4.8); pnt.position.set(x + 1.05, y + 0.2, z + 0.25); sc.add(pnt);
  }
  security(1.0, 1.7, 11.8); security(-1.5, -0.7, -4.3);
  for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12; B(2.8, 0.14, 0.4, M.dwood, 3.7, t * 3.2, 9.0 - t * 4.0, { nc: 1 }); }
  for (let i = 0; i <= 6; i++) { const t = i / 6; B(0.08, 0.95, 0.08, M.dwood, 2.25, t * 3.2 + 0.48, 9.0 - t * 4.0, { nc: 1 }); }
  const ru = B(0.1, 0.1, 4.6, M.dwood, 2.25, 1.85, 7.0, { nc: 1 }); ru.rotation.x = Math.atan2(3.2, 4.0);
  for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12; B(2.3, 0.14, 0.4, M.wood, -2.25, -t * 2.2, 6.0 - t * 4.0, { nc: 1 }); }
  function candle(x, y, z, ry) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.24), M.dwood));
    const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.04, 10), M.brass); h1.position.y = 0.05; g.add(h1);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.14, 6), M.brass); st.position.y = 0.13; g.add(st);
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.18, 8), M.wax); cd.position.y = 0.28; g.add(cd);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.065, 6), M.flame); fl.position.y = 0.41; g.add(fl);
    const lt = new THREE.PointLight(0xff9933, 1.2, 5.5, 1.6); lt.position.set(0, 0.48, 0.05); g.add(lt);
    G.candles.push({ fl, lt, base: 1.2 });
  }
  candle(-3.8, 2.2, 8.5, Math.PI / 2); candle(-3.8, 2.0, 4.5, Math.PI / 2);
  candle(-0.65, 1.75, 11.75, 0); candle(2.65, 1.75, 11.75, 0);
  candle(-2.8, -0.8, -4.3, 0); candle(0, -0.8, -4.3, 0);
  candle(-4, 5.0, 4.7, Math.PI); candle(5, 5.0, 4.7, Math.PI);
  function panel(x, y, z, ry) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.16), M.metal));
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.02), new THREE.MeshStandardMaterial({ color: 0x8a2a2a, roughness: 0.6 })); pl.position.set(0, -0.12, 0.09); g.add(pl);
    const rd = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), M.red); rd.position.set(0, 0.36, 0.09); g.add(rd);
    const lt = new THREE.PointLight(0xff2222, 0.9, 3.5); lt.position.set(0, 0.35, 0.2); g.add(lt);
  }
  panel(5.4, 1.3, 4.6, -Math.PI / 2); panel(-9.5, -1.0, -6.5, Math.PI / 2);
  B(2.2, 0.9, 1.1, M.wood, -10, 0.45, 6); B(2.2, 0.12, 1.3, M.metal, -10, 0.95, 6, { nc: 1 });
  B(1.2, 1.8, 0.9, M.metal, -12.8, 0.9, 4.8, { los: true, drun: true });
  B(1.0, 1.0, 2.2, M.wood, -12.8, 0.5, 9.5, { los: true, drun: true });
  B(2.2, 0.45, 3.2, M.dwood, 9.8, 0.22, 8.5);
  B(2.0, 0.25, 3.0, M.rug, 9.8, 0.55, 8.5, { nc: 1 });
  B(1.4, 2.4, 2.0, M.dwood, 12.4, 1.2, 5.5, { los: true, drun: true });
  B(1.4, 2.3, 1.8, M.dwood, -10.5, 1.15, -11.2, { los: true, drun: true });
  B(1.3, 0.8, 0.8, M.wood, -2.5, 0.4, 10.2);
  B(1.4, 1.1, 1.4, M.wood, 8.5, 0.55, -11.5); B(1.2, 0.9, 1.2, M.wood, 10.2, 0.45, -10.0);
  B(2.1, 0.45, 3.0, M.dwood, 5.6, 3.42, 0.8); B(1.95, 0.22, 2.8, M.rug, 5.6, 3.76, 0.8, { nc: 1 });
  B(1.3, 2.3, 1.8, M.dwood, 7.1, 4.35, -3.5, { los: true, drun: true });
  B(1.1, 2.2, 1.5, M.dwood, -6.8, 4.3, -4.2, { los: true, drun: true });
  B(1.3, 2.2, 1.7, M.dwood, -8.4, -1.1, -8.5, { los: true, drun: true });
  B(1.2, 0.7, 0.8, M.metal, -12.5, 0.35, 1.5, { los: true, drun: true });
  for (let i = 0; i < 4; i++) B(0.22, 0.24, 11.0, M.dwood, -6 + i * 4, 6.1, -0.5, { nc: 1 });
  G.hideSpots.push(
    { name: 'Под кроватью', x: 9.8, z: 8.5, camPos: new THREE.Vector3(9.8, 0.35, 8.5), known: false },
    { name: 'В шкафу (спальня)', x: 12.0, z: 5.5, camPos: new THREE.Vector3(12.1, 1.4, 5.5), known: false },
    { name: 'В шкафу (подвал)', x: -9.9, z: -11.0, camPos: new THREE.Vector3(-10.2, -0.9, -11.0), known: false },
    { name: 'В шкафу (2 этаж)', x: 6.8, z: -3.5, camPos: new THREE.Vector3(7.0, 4.55, -3.5), known: false }
  );
  sc.add(new THREE.AmbientLight(0x1a1e1c, 0.22));
  sc.add(new THREE.HemisphereLight(0x2a3430, 0x0c0a08, 0.16));
  [[0x99aa88, 1, 2.75, 8.5], [0x99aa88, -8, 2.75, 7], [0x889978, 4.5, 5.8, 0.5], [0x778877, -1, -0.5, -6]].forEach(a => {
    const l = new THREE.PointLight(a[0], 0.42, 10, 1.8); l.position.set(a[1], a[2], a[3]); sc.add(l); G.dimLights.push(l);
  });
  const pf = new THREE.SpotLight(0xfff2df, 3.4, 22, Math.PI / 4.6, 0.42, 1.25);
  pf.position.set(0.14, -0.1, 0.06); pf.castShadow = true;
  const ft = new THREE.Object3D(); ft.position.set(0, -0.05, -6);
  G.camera.add(pf, ft); pf.target = ft; G.playerFlash = pf;
  G.drun = G.createDrun(false); G.drun.position.set(-4, 0, 8); sc.add(G.drun);
  const ds = new THREE.SpotLight(0xffddaa, 2.6, 16, Math.PI / 4.2, 0.55, 1.3);
  ds.position.set(0.11, 1.05, 0.65); ds.target.position.set(0.11, 0.6, 5); G.drun.add(ds, ds.target);
};

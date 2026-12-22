G.colliders = []; G.doors = []; G.hideSpots = []; G.candles = []; G.dimLights = [];
G.addCol = (x, z, w, d, yMin, yMax, opt = {}) => {
  G.colliders.push(Object.assign({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, yMin, yMax, los: true, drun: true, door: null }, opt));
};
G.box = (w, h, d, mat, x, y, z, opt = {}) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = opt.sh !== false; m.receiveShadow = true;
  G.scene.add(m);
  if (!opt.nc) G.addCol(x, z, w, d, y - h / 2, y + h / 2, { los: opt.los !== false, drun: opt.drun !== false });
  return m;
};
G.getFloorY = (x, z) => {
  if (x >= 2.0 && x <= 5.4 && z >= 4.8 && z <= 9.2) return Math.max(0, Math.min(1, (9.0 - z) / 4.0)) * 3.2;
  if (z <= 5.05 && z >= -6.1 && x >= -8.1 && x <= 8.1) return 3.2;
  if (x >= -3.6 && x <= -0.9 && z >= 1.8 && z <= 6.2) return -Math.max(0, Math.min(1, (6.0 - z) / 4.0)) * 2.2;
  if (z < 2.05 && z >= -10.1 && x >= -10.1 && x <= 8.1) return -2.2;
  return 0;
};
G.buildWalls = function () {
  const B = G.box, M = G.M;
  B(18.2, 0.2, 10.2, M.floor, -3, -0.1, 7, { nc: 1 });
  B(18.2, 0.2, 3.1, M.wall, -3, 3.1, 3.5, { nc: 1 });
  B(14.2, 0.2, 3.0, M.wall, -5, 3.1, 10.5, { nc: 1 });
  B(0.8, 0.2, 4.2, M.wall, 5.6, 3.1, 7, { nc: 1 });
  B(16.2, 0.2, 11.2, M.floor, 0, 3.1, -0.5, { nc: 1 });
  B(16.2, 0.2, 11.2, M.ceil, 0, 6.3, -0.5, { nc: 1 });
  B(18.2, 0.2, 12.2, M.floor, -1, -2.3, -4, { nc: 1 });
  B(18.2, 0.2, 12.2, M.conc, -1, 0.05, -4, { nc: 1 });
  const w1 = (w, d, x, z, m = M.wall) => B(w, 3.4, d, m, x, 1.6, z);
  w1(0.3, 10.2, -12.15, 7); w1(0.3, 10.2, 6.15, 7); w1(18.6, 0.3, -3, 12.15);
  w1(8.5, 0.3, -7.75, 2); w1(7.0, 0.3, 2.5, 2); w1(0.3, 0.3, -3.5, 2); w1(1.2, 0.3, -1.6, 2);
  w1(0.15, 4.2, -3.55, 4.1, M.dwood); w1(0.15, 4.2, -0.95, 4.1, M.dwood);
  w1(0.3, 4.5, -4, 4.25); w1(0.3, 3.5, -4, 10.25);
  const w2 = (w, d, x, z) => B(w, 3.2, d, M.wall, x, 4.8, z);
  w2(16.4, 0.3, 0, -6.15); w2(0.3, 11.4, -8.15, -0.5); w2(0.3, 11.4, 8.15, -0.5);
  w2(0.25, 4.6, 0, -3.7); w2(0.25, 4.5, 0, 2.75);
  G.addCol(-3, 5.05, 10.2, 0.2, 3.1, 4.2); G.addCol(6.8, 5.05, 2.6, 0.2, 3.1, 4.2);
  const wb = (w, d, x, z) => B(w, 2.6, d, M.conc, x, -1.15, z);
  wb(18.6, 0.35, -1, -10.2); wb(0.35, 12.4, -10.2, -4); wb(0.35, 12.4, 8.2, -4);
  wb(6.7, 0.35, -6.85, 2); wb(9.2, 0.35, 3.6, 2);
};

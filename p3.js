G.createDrun = function (withBat = false) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const M = G.M;
  [-1, 1].forEach(s => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.22), M.skin); foot.position.set(s * 0.12, 0.03, 0.05); body.add(foot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.25, 7), M.skin); leg.position.set(s * 0.12, 0.16, 0.02); body.add(leg);
  });
  const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.35, 1.05, 12, 3, true), M.cloth);
  gown.position.y = 0.68; gown.scale.z = 0.82; body.add(gown);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2 + Math.random() * 0.22, 0.02), M.cloth);
    st.position.set(Math.cos(a) * 0.32, 0.18 + Math.random() * 0.1, Math.sin(a) * 0.26); st.rotation.y = -a; st.rotation.z = (Math.random() - 0.5) * 0.25; body.add(st);
  }
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.55, 10), M.cloth); chest.position.y = 1.28; chest.scale.z = 0.72; body.add(chest);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), M.cloth); sh.scale.set(1.15, 0.5, 0.7); sh.position.y = 1.52; body.add(sh);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.28, 8), M.skin); neck.position.y = 1.68; body.add(neck);
  const head = new THREE.Group(); head.position.y = 1.98; body.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), M.skin); skull.scale.set(0.86, 1.22, 0.94); head.add(skull);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.1), M.skin); brow.position.set(0, 0.09, 0.155); head.add(brow);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.19, 0.24), M.skin); jaw.position.set(0, -0.15, 0.045); head.add(jaw);
  const chin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.14), M.skin); chin.position.set(0, -0.24, 0.11); head.add(chin);
  [-0.085, 0.085].forEach(xp => {
    const sock = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), M.dark); sock.position.set(xp, 0.048, 0.16); head.add(sock);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 14), M.eye); eye.position.set(xp, 0.05, 0.188); head.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), M.pupil); pup.position.set(xp, 0.05, 0.238); head.add(pup);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 6), M.dark); nose.rotation.x = Math.PI; nose.position.set(0, -0.025, 0.205); head.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.14), M.dark); mouth.position.set(0, -0.135, 0.15); head.add(mouth);
  for (let i = -4; i <= 4; i++) {
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.048, 0.025), M.teeth); t1.position.set(i * 0.033, -0.072, 0.205); t1.rotation.z = i * 0.035; head.add(t1);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.04, 0.022), M.teeth); t2.position.set(i * 0.032, -0.192, 0.2); head.add(t2);
  }
  [-0.195, 0.195].forEach(xp => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), M.skin); ear.scale.set(0.38, 1.25, 0.7); ear.position.set(xp, 0, 0); head.add(ear);
  });
  const arms = [];
  [-1, 1].forEach(s => {
    const arm = new THREE.Group(); arm.position.set(s * 0.27, 1.48, 0); body.add(arm);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.3, 8), M.cloth); sl.position.y = -0.1; arm.add(sl);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.42, 8), M.skin); up.position.set(s * 0.04, -0.34, 0.08); up.rotation.x = -0.45; up.rotation.z = s * 0.22; arm.add(up);
    const fo = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.035, 0.45, 8), M.skin); fo.position.set(s * 0.06, -0.44, 0.32); fo.rotation.x = -1.15; arm.add(fo);
    const hand = new THREE.Group(); hand.position.set(s * 0.08, -0.44, 0.54); arm.add(hand);
    hand.add(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.065), M.skin));
    [-0.58, -0.29, 0, 0.29, 0.58].forEach((ang, idx) => {
      const fg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.009, idx === 0 ? 0.14 : 0.2, 6), M.skin);
      fg.position.set(Math.sin(ang) * 0.075, 0.03, 0.075); fg.rotation.x = -0.52; fg.rotation.z = ang; hand.add(fg);
      const nl = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.05, 5), M.dark);
      nl.position.set(Math.sin(ang) * 0.1, 0.09, 0.14); nl.rotation.x = -0.65; hand.add(nl);
    });
    arms.push(arm);
  });
  if (withBat) {
    const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 0.85, 8), M.wood);
    bat.rotation.x = Math.PI / 2.2; bat.rotation.z = 0.35; bat.position.set(-0.12, 1.15, 0.45); body.add(bat);
  }
  root.userData = { body, head, armL: arms[0], armR: arms[1] };
  return root;
};
function mBox(sc, w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); sc.add(m); return m;
}
G.buildMenuScene = function () {
  const sc = G.menuScene, M = G.M;
  mBox(sc, 14, 0.2, 18, M.floor, 0, -0.1, 2);
  mBox(sc, 2.4, 0.02, 3.2, M.rug, 0, 0.01, 3.2);
  mBox(sc, 0.3, 4.2, 16, M.wall, -3.2, 2.1, 2);
  mBox(sc, 0.3, 4.2, 16, M.wall, 4.6, 2.1, 2);
  mBox(sc, 2.3, 4.2, 0.35, M.wall, -1.35, 2.1, 0.2);
  mBox(sc, 2.0, 4.2, 0.35, M.wall, 1.4, 2.1, 0.2);
  mBox(sc, 1.5, 1.3, 0.35, M.wall, 0.1, 3.5, 0.2);
  mBox(sc, 0.16, 2.9, 0.42, M.dwood, -0.68, 1.45, 0.2);
  mBox(sc, 0.16, 2.9, 0.42, M.dwood, 0.92, 1.45, 0.2);
  mBox(sc, 1.76, 0.18, 0.44, M.dwood, 0.12, 2.95, 0.2);
  mBox(sc, 6, 5, 0.2, M.conc, 0.1, 2.2, -3.6);
  const md = G.createDrun(true);
  md.position.set(0.12, 0, 1.15); md.scale.set(1.1, 1.14, 1.1); sc.add(md);
  G.menuDrun = md;
  for (let i = 0; i < 8; i++) mBox(sc, 2.0, 0.18, 0.42, M.dwood, 3.0, 0.14 + i * 0.26, 5.6 - i * 0.36);
  for (let i = 0; i < 6; i++) mBox(sc, 0.07, 1.1, 0.07, M.dwood, 2.0, 0.55 + i * 0.36, 5.8 - i * 0.55);
  const rail = mBox(sc, 0.1, 0.1, 3.6, M.dwood, 2.0, 1.7, 4.3); rail.rotation.x = 0.62;
  mBox(sc, 0.75, 0.06, 0.3, M.wood, -2.75, 2.5, 3.4);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.2, 8), M.wax); cd.position.set(-2.7, 2.65, 3.4); sc.add(cd);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 6), M.flame); fl.position.set(-2.7, 2.8, 3.4); sc.add(fl);
  const wl = new THREE.PointLight(0xff9933, 1.4, 7); wl.position.set(-2.6, 2.8, 3.4); sc.add(wl);
  sc.add(new THREE.AmbientLight(0x1c201e, 0.42));
  const kl = new THREE.SpotLight(0xb8c4b0, 2.4, 22, Math.PI / 3, 0.7, 1.2);
  kl.position.set(-2.2, 3.6, 5.5); kl.target.position.set(0.1, 1.5, 1.2); sc.add(kl, kl.target);
  const rim = new THREE.PointLight(0x99a898, 2.2, 9); rim.position.set(0.2, 2.4, -1.8); sc.add(rim);
};

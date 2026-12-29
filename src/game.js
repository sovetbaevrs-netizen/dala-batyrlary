// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Main Three.js PBR Engine, Living Arenas & Combat Loop
// =============================================================================
(() => {
  const { I18N, HEROES, ARENAS } = window.DALA_DATA;
  const SFX = window.DALA_AUDIO;
  const TEX = window.DALA_TEX;
  const MOD = window.DALA_MODELS;

  const LANGS = ['ru', 'kz', 'en'];
  const GFX_PRESETS = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];

  // Safe persistence
  let save = {};
  try { save = JSON.parse(localStorage.getItem('dala_nextgen_v1') || '{}'); } catch (_) {}
  function autoGfx() {
    const mem = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    if (mem <= 2 || cores <= 2) return 'LOW';
    if (mem <= 4 || cores <= 4) return 'MEDIUM';
    return 'HIGH';
  }

  let heroIdx = Math.max(0, HEROES.findIndex(h => h.id === save.heroId));
  let langIdx = Math.max(0, LANGS.indexOf(save.lang || 'ru'));
  let state = {
    unlockedLvl: save.unlockedLvl || 1,
    selectedLvl: 1,
    coins: save.coins ?? 180,
    xp: save.xp || 0,
    heroUp: save.heroUp || {},
    gfx: save.gfx || autoGfx(),
    screen: 'menu',
    lastReward: 0,
    lastXp: 0,
    zoomClose: false
  };
  SFX.prefs.music = save.music !== false;
  SFX.prefs.sfx = save.sfx !== false;
  SFX.prefs.vibro = save.vibro !== false;

  const heroLv = (id = HEROES[heroIdx].id) => state.heroUp[id] || 1;
  const curHero = () => {
    const b = HEROES[heroIdx], lv = heroLv(b.id) - 1;
    return { ...b, hp: b.hp + lv * 24, dmg: b.dmg + lv * 6, spd: +(b.spd + lv * 0.1).toFixed(2) };
  };
  const curArena = () => ARENAS[Math.max(0, Math.min(ARENAS.length - 1, state.selectedLvl - 1))];
  const arenaName = (a) => LANGS[langIdx] === 'kz' ? a.kz : LANGS[langIdx] === 'en' ? a.en : a.name;
  const t = (k) => I18N[LANGS[langIdx]][k] || k;

  function persist() {
    try {
      localStorage.setItem('dala_nextgen_v1', JSON.stringify({
        heroId: HEROES[heroIdx].id, lang: LANGS[langIdx], unlockedLvl: state.unlockedLvl,
        coins: state.coins, xp: state.xp, heroUp: state.heroUp, gfx: state.gfx,
        music: SFX.prefs.music, sfx: SFX.prefs.sfx, vibro: SFX.prefs.vibro
      }));
    } catch (_) {}
  }

  // Preserved Ad Integration Bridge (AndroidAds native + safe fallback)
  let pendingRew = null, pendingInt = null;
  window.__onAdRewardEarned = () => { if (pendingRew) { const f = pendingRew; pendingRew = null; SFX.resume(); f(); } };
  window.__onAdRewardCancelled = () => { pendingRew = null; SFX.resume(); };
  window.__onInterstitialClosed = () => { if (pendingInt) { const f = pendingInt; pendingInt = null; SFX.resume(); f(); } };
  const Ads = {
    showRewarded(placement, onOk) {
      if (window.AndroidAds && typeof window.AndroidAds.showRewarded === 'function') {
        pendingRew = onOk; SFX.pause(); window.AndroidAds.showRewarded(placement);
      } else {
        onOk?.();
      }
    },
    maybeInterstitial(screen, onDone) {
      if (window.AndroidAds && typeof window.AndroidAds.maybeShowInterstitial === 'function') {
        pendingInt = onDone; SFX.pause(); window.AndroidAds.maybeShowInterstitial(screen);
      } else onDone?.();
    },
    setBanner(vis) { try { window.AndroidAds?.setBannerVisible(vis); } catch (_) {} },
    onRunFinished() { try { window.AndroidAds?.onRunFinished(); } catch (_) {} }
  };

  // ===========================================================================
  //  THREE.JS RENDERER, SCENE, CAMERA & GRAPHICS PRESETS
  // ===========================================================================
  const canvas = document.getElementById('cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.2, 220);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0x89b8ff, 0x5c4624, 0.85);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff3c4, 1.85);
  sunLight.position.set(14, 22, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 70;
  const sCam = 18;
  sunLight.shadow.camera.left = -sCam; sunLight.shadow.camera.right = sCam;
  sunLight.shadow.camera.top = sCam; sunLight.shadow.camera.bottom = -sCam;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight); scene.add(sunLight.target);
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.72);
  rimLight.position.set(-14, 10, -16);
  scene.add(rimLight);

  function applyGfxPreset() {
    const p = state.gfx;
    const dprMax = p === 'ULTRA' ? 2.0 : p === 'HIGH' ? 1.65 : p === 'MEDIUM' ? 1.25 : 0.9;
    renderer.setPixelRatio(Math.min(dprMax, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = p !== 'LOW';
    sunLight.castShadow = p !== 'LOW';
    if (p === 'ULTRA') { sunLight.shadow.mapSize.set(2048, 2048); }
    else if (p === 'HIGH') { sunLight.shadow.mapSize.set(1024, 1024); }
    else { sunLight.shadow.mapSize.set(512, 512); }
    if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
    resize();
    const gEl = document.getElementById('gfxLabel');
    if (gEl) gEl.textContent = p;
  }

  function resize() {
    const w = Math.max(300, window.innerWidth), h = Math.max(320, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 54 : 44;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 160));
  applyGfxPreset();

  // Dynamic sky dome gradient mesh
  let skyMesh = null;
  function buildSkyDome(a) {
    if (skyMesh) { scene.remove(skyMesh); skyMesh.geometry.dispose(); skyMesh.material.dispose(); }
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#' + a.skyT.toString(16).padStart(6, '0'));
    g.addColorStop(0.45, '#' + a.skyM.toString(16).padStart(6, '0'));
    g.addColorStop(0.62, '#' + a.skyB.toString(16).padStart(6, '0'));
    g.addColorStop(1.0, '#' + a.fog.toString(16).padStart(6, '0'));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(120, 20, 14),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
    );
    scene.add(skyMesh);

    // Sun / moon glow disc
    if (scene.userData.sunDisc) { scene.remove(scene.userData.sunDisc); }
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(a.time === 'night' ? 3.2 : 4.6, 16, 12),
      new THREE.MeshBasicMaterial({ color: a.sun, fog: false })
    );
    sunDisc.position.set(22, 26, -68);
    scene.add(sunDisc);
    scene.userData.sunDisc = sunDisc;

    // Update PMREM env map so metallic armor & helmets reflect current arena sky!
    if (scene.environment) scene.environment.dispose();
    scene.environment = TEX.buildEnvMap(renderer, a.skyT, a.skyB, a.hemiGnd);
    scene.fog = new THREE.FogExp2(a.fog, a.time === 'fog' || a.time === 'storm' ? 0.024 : 0.0155);
    hemiLight.color.setHex(a.hemiSky);
    hemiLight.groundColor.setHex(a.hemiGnd);
    hemiLight.intensity = a.time === 'night' ? 0.68 : 0.95;
    sunLight.color.setHex(a.sun);
    sunLight.intensity = a.time === 'night' ? 1.15 : a.time === 'sunset' ? 1.85 : 2.1;
    rimLight.color.setHex(a.time === 'sunset' ? 0xfdba74 : a.time === 'night' ? 0x60a5fa : 0xbae6fd);
  }

  // World groups
  const worldGrp = new THREE.Group(); scene.add(worldGrp);
  const entityGrp = new THREE.Group(); scene.add(entityGrp);
  const vfxGrp = new THREE.Group(); scene.add(vfxGrp);
  const menuGrp = new THREE.Group(); scene.add(menuGrp);

  let animFlags = [], animCampfires = [], animHorses = [], animEagles = [], animWater = null, animWaterfall = null, finishGate = null, grassMesh = null, weatherPts = null;
  let clouds = [];

  function clearGroup(g) {
    while (g.children.length) {
      const ch = g.children[0];
      g.remove(ch);
      ch.traverse(o => {
        if (o.geometry) o.geometry.dispose();
      });
    }
  }

  // Organic multi-ridge sculpted 3D mountains (zero flat triangles!)
  function buildMountainRange(zPos, length, maxH, col, snowCap = false) {
    const segX = 48, segZ = 6;
    const geo = new THREE.PlaneGeometry(length, 22, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const ridge = 1 - Math.min(1, Math.abs(z) / 11);
      const n1 = Math.sin(x * 0.14) * 0.5 + 0.5;
      const n2 = Math.sin(x * 0.37 + z * 0.4) * 0.5 + 0.5;
      const n3 = Math.cos(x * 0.72 - z * 0.25) * 0.5 + 0.5;
      const h = Math.max(0, ridge * ridge * maxH * (0.45 * n1 + 0.35 * n2 + 0.25 * n3));
      pos.setY(i, h);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.94, metalness: 0.02, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(length * 0.38, -0.4, zPos);
    worldGrp.add(mesh);
    if (snowCap) {
      const capGeo = geo.clone();
      const cp = capGeo.attributes.position;
      for (let i = 0; i < cp.count; i++) cp.setY(i, cp.getY(i) - maxH * 0.48);
      capGeo.computeVertexNormals();
      const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, flatShading: true }));
      cap.position.set(length * 0.38, 0.2, zPos);
      worldGrp.add(cap);
    }
  }

  function buildArena(a, length = 54, isMenu = false) {
    clearGroup(worldGrp);
    animFlags = []; animCampfires = []; animHorses = []; animEagles = []; animWater = null; animWaterfall = null; finishGate = null; grassMesh = null; weatherPts = null; clouds = [];

    buildSkyDome(a);
    const totalLen = isMenu ? 60 : length + 44;
    const centerX = isMenu ? 0 : length * 0.45;

    // Ground road (blended PBR texture + bump)
    const roadTex = TEX.getGround(a.road);
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(totalLen, 7.6),
      new THREE.MeshStandardMaterial({ map: roadTex.map, bumpMap: roadTex.bumpMap, bumpScale: 0.09, roughness: 0.92 })
    );
    road.rotation.x = -Math.PI / 2; road.position.set(centerX, 0, 0); road.receiveShadow = true;
    worldGrp.add(road);

    // Surrounding steppe terrain
    const turfTex = TEX.getGround(a.turf);
    [-1, 1].forEach(side => {
      const turf = new THREE.Mesh(
        new THREE.PlaneGeometry(totalLen, 36),
        new THREE.MeshStandardMaterial({ map: turfTex.map, bumpMap: turfTex.bumpMap, bumpScale: 0.08, roughness: 0.95 })
      );
      turf.rotation.x = -Math.PI / 2;
      turf.position.set(centerX, -0.02, side * 21.6);
      turf.receiveShadow = true;
      worldGrp.add(turf);
    });

    // Organic sculpted mountains (2 layered ridges)
    buildMountainRange(-28, totalLen + 30, a.mtnH, a.mtnCol, a.mtnH > 10 || a.time === 'snow');
    buildMountainRange(-18, totalLen + 20, a.mtnH * 0.58, a.mtnCol, a.time === 'snow');

    // Animated lake / river water strip
    if (a.water) {
      const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.85, clearcoat: 0.8 });
      animWater = new THREE.Mesh(new THREE.PlaneGeometry(totalLen, 6.2), waterMat);
      animWater.rotation.x = -Math.PI / 2; animWater.position.set(centerX, 0.05, -7.8);
      worldGrp.add(animWater);
    }

    // Wooden bridge accent on river valleys
    if (a.bridge && !isMenu) {
      const br = new THREE.Group(); br.position.set(length * 0.45, 0.04, 0);
      const wMat = new THREE.MeshStandardMaterial({ map: TEX.getWood('#693b1a'), roughness: 0.82 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 7.6), wMat); deck.receiveShadow = true; br.add(deck);
      [-3.5, 3.5].forEach(rz => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 0.18), wMat); rail.position.set(0, 0.92, rz); br.add(rail);
        [-3.0, 0, 3.0].forEach(rx => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.22), wMat); post.position.set(rx, 0.5, rz); br.add(post);
        });
      });
      worldGrp.add(br);
    }

    // Animated Waterfall cliff on Valley of Waterfalls!
    if (a.waterfall && !isMenu) {
      const wf = new THREE.Mesh(
        new THREE.PlaneGeometry(6.5, 16),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      wf.position.set(length * 0.5, 7.5, -16.5);
      worldGrp.add(wf);
      animWaterfall = wf;
    }

    // GPU-Instanced slender steppe feather grass (ковыль) & spring tulips!
    const gCount = state.gfx === 'LOW' ? 120 : state.gfx === 'MEDIUM' ? 240 : 420;
    const bladeGeo = new THREE.ConeGeometry(0.032, 0.58, 3);
    bladeGeo.translate(0, 0.29, 0);
    const bladeCol = a.turf === 'snow' ? 0xdbeafe : a.turf === 'sand' ? 0xd4a359 : a.turf === 'autumn' ? 0xb45309 : 0x729132;
    grassMesh = new THREE.InstancedMesh(bladeGeo, new THREE.MeshStandardMaterial({ color: bladeCol, roughness: 0.92 }), gCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < gCount; i++) {
      const gx = centerX + (Math.random() - 0.5) * (totalLen - 8);
      const gz = (Math.random() > 0.5 ? 1 : -1) * (4.15 + Math.random() * 6.8);
      dummy.position.set(gx, 0, gz);
      dummy.scale.set(0.7 + Math.random() * 0.6, 0.55 + Math.random() * 0.9, 0.7 + Math.random() * 0.6);
      dummy.rotation.y = Math.random() * Math.PI;
      dummy.rotation.z = (Math.random() - 0.5) * 0.3;
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
    }
    worldGrp.add(grassMesh);

    if (a.flowers) {
      const fGeo = new THREE.SphereGeometry(0.09, 6, 5);
      const fInst = new THREE.InstancedMesh(fGeo, new THREE.MeshBasicMaterial({ color: 0xe11d48 }), 95);
      for (let i = 0; i < 95; i++) {
        dummy.position.set(centerX + (Math.random() - 0.5) * (totalLen - 10), 0.30, (Math.random() > 0.5 ? 1 : -1) * (4.25 + Math.random() * 5.2));
        dummy.scale.set(0.8, 1.3, 0.8); dummy.updateMatrix(); fInst.setMatrixAt(i, dummy.matrix);
      }
      worldGrp.add(fInst);
    }

    // Populate unique living landmarks along the arena
    const startX = isMenu ? -12 : -4;
    const endX = isMenu ? 14 : length + 6;
    const step = isMenu ? 7.8 : 9.2;
    let idx = 0;
    for (let lx = startX; lx < endX; lx += step, idx++) {
      if (isMenu && Math.abs(lx) < 3.6) continue;
      const pType = a.props[idx % a.props.length];
      const pz = -7.6 - (idx % 2) * 2.2;
      if (pType === 'yurt') {
        const y = MOD.createYurt(idx % 3); y.position.set(lx, 0, pz); y.rotation.y = (idx % 2 === 0 ? 0.25 : -0.25); worldGrp.add(y);
      } else if (pType === 'pine' || pType === 'snowpine' || pType === 'tree' || pType === 'autumn') {
        const tr = MOD.createTree(pType); tr.position.set(lx, 0, pz); tr.scale.setScalar(0.95 + (idx % 3) * 0.2); worldGrp.add(tr);
      } else if (pType === 'mazar' || pType === 'palace') {
        const mz = MOD.createMazar(pType === 'palace'); mz.position.set(lx, 0, pz - 1.2); worldGrp.add(mz);
      } else if (pType === 'tower') {
        const tw = MOD.createTower(); tw.position.set(lx, 0, pz - 0.8); worldGrp.add(tw);
      } else if (pType === 'balbal') {
        const bb = MOD.createBalbal(); bb.position.set(lx, 0, -5.6); worldGrp.add(bb);
      } else if (pType === 'flag') {
        const fl = MOD.createFlag(idx % 2 === 0 ? 0x0ea5e9 : 0x991b1b); fl.position.set(lx, 0, -4.6); worldGrp.add(fl); animFlags.push(fl);
      } else if (pType === 'campfire') {
        const cf = MOD.createCampfire(a.time === 'night' && animCampfires.length < 3); cf.position.set(lx, 0, -4.8); worldGrp.add(cf); animCampfires.push(cf);
      } else if (pType === 'horse') {
        const hr = MOD.createHorse([0x6b3f1e, 0x261c17, 0xd4c3a3][idx % 3]); hr.position.set(lx, 0, -5.8); hr.rotation.y = idx % 2 === 0 ? 0.8 : -0.9; worldGrp.add(hr); animHorses.push(hr);
      } else {
        const rk = MOD.createRock(1.2 + (idx % 2) * 0.5, a.mtnCol); rk.position.set(lx, 0, -5.8); worldGrp.add(rk);
      }
    }

    // Soaring golden steppe eagles (бүркіт) circling high overhead!
    for (let i = 0; i < (isMenu ? 2 : 3); i++) {
      const eg = MOD.createEagle();
      eg.position.set(centerX + (i - 1) * 10, 7.5 + i * 1.4, -8 - i * 3);
      eg.userData.phase = i * 2.1;
      eg.userData.baseX = eg.position.x;
      worldGrp.add(eg); animEagles.push(eg);
    }

    // Volumetric soft clouds drifting in sky
    const cMat = new THREE.MeshBasicMaterial({ color: a.time === 'night' ? 0x334155 : 0xffffff, transparent: true, opacity: a.time === 'night' ? 0.25 : 0.65, fog: false });
    for (let i = 0; i < 6; i++) {
      const cg = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + k * 0.35, 10, 8), cMat);
        puff.scale.set(1.5, 0.55, 0.85); puff.position.set((k - 1) * 2.1, (k === 1 ? 0.45 : 0), 0); cg.add(puff);
      }
      cg.position.set(centerX + (i - 2.5) * 14, 13 + (i % 3) * 2.5, -24 - (i % 2) * 8);
      worldGrp.add(cg); clouds.push(cg);
    }

    // Weather particles (snow / rain / dust / petals / leaves / ember / stars)
    if (!window.__softDotTex) {
      const dc = document.createElement('canvas'); dc.width = 32; dc.height = 32;
      const dctx = dc.getContext('2d');
      const dg = dctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      dg.addColorStop(0, 'rgba(255,255,255,1)');
      dg.addColorStop(0.45, 'rgba(255,255,255,0.65)');
      dg.addColorStop(1, 'rgba(255,255,255,0)');
      dctx.fillStyle = dg; dctx.fillRect(0, 0, 32, 32);
      window.__softDotTex = new THREE.CanvasTexture(dc);
    }
    const pCnt = state.gfx === 'LOW' ? 90 : state.gfx === 'MEDIUM' ? 180 : 280;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCnt * 3);
    for (let i = 0; i < pCnt; i++) {
      pPos[i * 3] = centerX + (Math.random() - 0.5) * totalLen * 0.85;
      pPos[i * 3 + 1] = a.weather === 'stars' ? 9 + Math.random() * 18 : Math.random() * 12;
      pPos[i * 3 + 2] = a.weather === 'stars' ? -30 - Math.random() * 25 : (Math.random() - 0.5) * 18;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pCol = a.weather === 'snow' || a.weather === 'stars' ? 0xffffff : a.weather === 'ember' ? 0xfb923c : a.weather === 'petals' ? 0xf9a8d4 : a.weather === 'leaves' ? 0xd97706 : a.weather === 'rain' ? 0xbae6fd : 0xfde68a;
    weatherPts = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: pCol,
      map: window.__softDotTex,
      size: a.weather === 'stars' ? 0.52 : a.weather === 'snow' ? 0.30 : 0.24,
      transparent: true,
      opacity: a.weather === 'stars' ? 0.9 : 0.72,
      depthWrite: false
    }));
    worldGrp.add(weatherPts);

    if (!isMenu) {
      finishGate = MOD.createFinishGate(length);
      worldGrp.add(finishGate);
    }
  }

  // ===========================================================================
  //  CINEMATIC 3D HERO SELECT PEDESTAL
  // ===========================================================================
  let menuRig = null, pedestal = null, menuSpin = 0.25, menuDrag = false, menuLastX = 0, showcaseTimer = 3.5, showcaseAmt = 0;
  function rebuildMenuHero() {
    clearGroup(menuGrp);
    const h = curHero(), lv = heroLv(h.id);
    // Carved stone & gold pedestal with Kazakh ornament band
    pedestal = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.82, 0.34, 24),
      new THREE.MeshStandardMaterial({ map: TEX.getPedestal(), roughness: 0.42, metalness: 0.55 }));
    base.position.y = 0.17; base.receiveShadow = true; base.castShadow = true;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: h.glow, metalness: 0.88, roughness: 0.18, emissive: h.glow, emissiveIntensity: 0.28 }));
    top.position.y = 0.36; top.receiveShadow = true;
    pedestal.add(base, top);
    menuGrp.add(pedestal);

    menuRig = MOD.createBatyrRig(h, lv);
    menuRig.root.position.set(0, 0.40, 0);
    menuRig.root.scale.setScalar(h.height * 1.15);
    menuGrp.add(menuRig.root);
    showcaseTimer = 3.0; showcaseAmt = 0;
  }

  // ===========================================================================
  //  GAMEPLAY STATE (COMBAT, COMBO, BLOCK, DODGE, JUMP, ULT, VFX)
  // ===========================================================================
  let player = null, enemies = [], arrows = [], particles3D = [], floatTexts = [];
  let spawnCd = 0, levelLen = 52, time = 0, camX = 0, shake = 0, hitstop = 0;
  let runCoins = 0, runKills = 0, maxCombo = 0, boss = null, blinkTimer = 3.2;
  const joy = { active: false, id: null, x: 0, y: 0 };
  const keys = {};

  function spawnSpark(x, y, z, col, count = 10, spd = 5) {
    if (state.gfx === 'LOW') count = Math.ceil(count / 2);
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const mat = new THREE.MeshBasicMaterial({ color: col });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
      vfxGrp.add(m);
      particles3D.push({ m, vx: (Math.random() - 0.5) * spd * 1.6, vy: 1.5 + Math.random() * spd, vz: (Math.random() - 0.5) * spd, life: 0.45 + Math.random() * 0.25 });
    }
  }

  function addFloatText(x, y, z, text, color = '#fde047', big = false) {
    floatTexts.push({ x, y, z, text, color, big, life: 0.9 });
  }

  function spawnEnemy(isBoss = false) {
    const lvl = state.selectedLvl, z = (Math.random() - 0.5) * 4.4;
    if (isBoss) {
      const rig = MOD.createEnemyRig('dragon');
      rig.position.set(player.x + 12, 0, 0);
      entityGrp.add(rig);
      boss = { type: 'dragon', rig, x: player.x + 12, z: 0, face: -1, hp: 380 + lvl * 105, maxHp: 380 + lvl * 105, spd: 2.35, dmg: 18 + lvl * 2, atkCd: 0.6, flash: 0, phase: 0, name: lvl === 15 ? 'ҰЛЫ АЙДАҺАР' : 'АЙДАҺАР' };
      enemies.push(boss);
      document.getElementById('bossBar').classList.remove('hidden');
      document.getElementById('bossName').textContent = boss.name;
      return;
    }
    const r = Math.random(), side = Math.random() < 0.24 ? -10 : 12;
    let type = 'zhez', hp = 44 + lvl * 11, spd = 2.65 + lvl * 0.08, dmg = 8 + lvl;
    if (r > 0.78) { type = 'dau'; hp = 110 + lvl * 22; spd = 1.6 + lvl * 0.05; dmg = 16 + lvl; }
    else if (r > 0.52) { type = 'albasty'; hp = 52 + lvl * 11; spd = 2.25 + lvl * 0.07; dmg = 11 + lvl; }
    const rig = MOD.createEnemyRig(type);
    rig.position.set(player.x + side, 0, z);
    entityGrp.add(rig);
    enemies.push({ type, rig, x: player.x + side, z, face: side > 0 ? -1 : 1, hp, maxHp: hp, spd, dmg, atkCd: 0.4, flash: 0, phase: Math.random() * 6 });
  }

  function damageEnemy(e, amt, kb, label = '') {
    e.hp -= amt; e.flash = 0.14;
    e.x += (e.x >= player.x ? 1 : -1) * kb;
    addFloatText(e.x, 2.3, e.z, label || `-${amt}`, label ? '#fde047' : '#fef08a', !!label);
    spawnSpark(e.x, 1.25, e.z, label ? 0xfde047 : 0xfb923c, label ? 14 : 7, 5);
    if (e.hp <= 0) {
      runKills++;
      runCoins += e.type === 'dragon' ? 180 : e.type === 'dau' ? 32 : 14;
      player.ult = Math.min(100, player.ult + (e.type === 'dragon' ? 45 : 15));
      spawnSpark(e.x, 1.2, e.z, e.type === 'dragon' ? 0xef4444 : 0xc084fc, 18, 7);
      entityGrp.remove(e.rig);
    }
  }

  function doAttack() {
    if (!player || state.screen !== 'play' || player.atkCd > 0) return;
    const h = curHero();
    player.combo = (player.combo % 3) + 1;
    if (player.combo > maxCombo) maxCombo = player.combo;
    player.comboTimer = 0.9;
    const fin = player.combo === 3;
    const isCrit = fin || Math.random() < 0.22;
    player.atkCd = fin ? 0.34 : 0.19;
    player.swing = 1.0;
    SFX.slash(fin);

    const cb = document.getElementById('comboBadge');
    cb.textContent = fin ? t('smash') : `x${player.combo}`;
    cb.classList.remove('hidden');

    if (h.weaponType === 'bow') {
      SFX.bow();
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      arrow.rotation.z = Math.PI / 2;
      arrow.position.set(player.x + player.face * 0.9, 1.4, player.z);
      vfxGrp.add(arrow);
      arrows.push({ m: arrow, x: arrow.position.x, z: player.z, vx: player.face * 18, dmg: Math.round(h.dmg * (isCrit ? 1.65 : 1)), crit: isCrit, life: 1.0 });
      return;
    }

    // 3D Glowing Slash Arc
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(0.95, fin ? 1.95 : 1.45, 16, 1, -1.0, 2.0),
      new THREE.MeshBasicMaterial({ color: fin ? 0xfde047 : h.glow, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    arc.position.set(player.x + player.face * 0.9, 1.35 + player.y, player.z);
    arc.rotation.x = -Math.PI / 2 + 0.3;
    arc.rotation.z = player.face > 0 ? 0 : Math.PI;
    vfxGrp.add(arc);
    particles3D.push({ m: arc, vx: 0, vy: 0, vz: 0, life: 0.18, isArc: true });

    let hit = false;
    for (const e of enemies) {
      const dx = e.x - player.x, dz = Math.abs(e.z - player.z);
      if (Math.abs(dx) <= h.range + (e.type === 'dragon' ? 1.5 : 0.6) && dz < 1.8 && dx * player.face >= -0.9) {
        const dmg = Math.round(h.dmg * (fin ? 1.9 : isCrit ? 1.45 : 1));
        damageEnemy(e, dmg, fin ? 1.5 : 0.55, fin ? t('smash') : isCrit ? `${t('crit')} -${dmg}` : '');
        hit = true;
      }
    }
    if (hit) { SFX.hit(fin, isCrit); shake = Math.max(shake, fin ? 0.45 : 0.16); if (fin) hitstop = 0.055; }
  }

  function doJump() { if (player && player.y <= 0.01) { player.vy = 10.2; SFX.jump(); } }
  function doDodge() {
    if (!player || player.dodgeCd > 0 || state.screen !== 'play') return;
    player.dodgeCd = 0.95; player.invuln = 0.42; player.dodgeVel = player.face * 11;
    SFX.dodge(); spawnSpark(player.x, 0.3, player.z, 0xfde68a, 8, 3);
  }
  function doUlt() {
    if (!player || player.ult < 100 || state.screen !== 'play') return;
    player.ult = 0; shake = 0.6; hitstop = 0.08; SFX.ult();
    const h = curHero();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.4, 32),
      new THREE.MeshBasicMaterial({ color: h.glow, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.set(player.x, 0.18, player.z);
    vfxGrp.add(ring);
    particles3D.push({ m: ring, vx: 0, vy: 0, vz: 0, life: 0.45, isWave: true });
    enemies.forEach(e => { if (Math.hypot(e.x - player.x, e.z - player.z) < 7.5) damageEnemy(e, Math.round(h.dmg * 2.9), 2.1, t('ultWord')); });
    spawnSpark(player.x, 1.3, player.z, h.glow, 24, 8);
  }

  function animateBatyrRig(rig, dt, opts) {
    const { moving = false, walk = 0, swing = 0, combo = 1, jump = 0, block = false, showcase = 0 } = opts;
    // Breathing & blink
    const breath = Math.sin(time * 2.4) * 0.028;
    rig.torsoGrp.scale.y = 1 + breath * 0.55;
    blinkTimer -= dt;
    const blink = blinkTimer < 0.12;
    if (blinkTimer < 0) blinkTimer = 2.6 + Math.random() * 2.8;
    rig.eyelids.forEach(l => l.scale.y = blink ? 1.1 : 0.1);

    // Subtle head look-around when idle
    rig.headGrp.rotation.y = moving ? 0 : Math.sin(time * 1.1) * 0.22;
    rig.headGrp.rotation.x = moving ? 0.05 : Math.sin(time * 1.7) * 0.05;

    // Legs & knees (smooth blend!)
    const stride = moving ? Math.sin(walk) * 0.65 : 0;
    const tgtLegL = jump > 0.1 ? -0.6 : stride;
    const tgtLegR = jump > 0.1 ?  0.4 : -stride;
    rig.legL.rotation.x += (tgtLegL - rig.legL.rotation.x) * Math.min(1, dt * 14);
    rig.legR.rotation.x += (tgtLegR - rig.legR.rotation.x) * Math.min(1, dt * 14);
    rig.legL.userData.knee.rotation.x = jump > 0.1 ? 0.9 : Math.max(0, -rig.legL.rotation.x * 0.7);
    rig.legR.userData.knee.rotation.x = jump > 0.1 ? 0.7 : Math.max(0, -rig.legR.rotation.x * 0.7);

    // Arms & combat/showcase pose
    const swingArc = swing > 0 ? Math.sin(swing * Math.PI) * (combo === 3 ? 2.5 : 1.85) : 0;
    let rX = -0.35, rY = 0.0, lX = -0.25;
    if (block) { rX = -1.3; lX = -1.45; }
    else if (swing > 0) { rX = -1.7 + swingArc * 1.05; rY = 0.85 - swingArc * 1.1; }
    else if (showcase > 0) { rX = -1.6 + Math.sin(showcase * Math.PI * 2) * 0.45; rY = 0.5; }
    else if (moving) { rX = -0.35 - stride * 0.5; lX = -0.25 + stride * 0.5; }
    rig.armR.rotation.x += (rX - rig.armR.rotation.x) * Math.min(1, dt * 16);
    rig.armR.rotation.y += (rY - rig.armR.rotation.y) * Math.min(1, dt * 16);
    rig.armL.rotation.x += (lX - rig.armL.rotation.x) * Math.min(1, dt * 14);

    // Cape & horsehair plume wind animation
    rig.capeSegs.forEach((seg, i) => {
      const base = moving ? 0.42 : 0.12;
      seg.rotation.x = (i === 0 ? base : 0.08) + Math.sin(time * (moving ? 9 : 3.2) + i * 0.8) * (moving ? 0.12 : 0.06);
    });
    rig.plumePivot.rotation.x = Math.sin(time * 6.5) * 0.14;
    if (rig.aura) rig.aura.rotation.z += dt * 0.9;
  }

  // ===========================================================================
  //  UI & SCREEN MANAGEMENT
  // ===========================================================================
  function applyLang() {
    document.getElementById('langBtn').textContent = LANGS[langIdx].toUpperCase();
    document.getElementById('tTitle').textContent = t('title');
    document.getElementById('tSubtitle').textContent = t('subtitle');
    document.getElementById('tSpinHint').textContent = t('spinHint');
    document.getElementById('lblDmg').textContent = t('dmg');
    document.getElementById('lblHp').textContent = t('hp');
    document.getElementById('lblSpd').textContent = t('spd');
    document.getElementById('bioBtn').textContent = '📜 ' + t('bio');
    document.getElementById('freeCoinBtn').textContent = t('freeCoins');
    document.getElementById('playBtn').textContent = `⚔️ ${t('fight')} — ${t('levelWord')} ${state.selectedLvl}`;
    document.getElementById('atkLbl').textContent = t('combo');
    document.getElementById('jmpLbl').textContent = t('jump');
    document.getElementById('ddgLbl').textContent = t('dodge');
    document.getElementById('blkLbl').textContent = t('block');
    document.getElementById('ultLbl').textContent = t('ult');
    updateHeroCard();
  }

  function updateHeroCard() {
    const h = curHero(), lv = heroLv(h.id), upCost = 60 + lv * 50;
    document.getElementById('menuCoins').textContent = state.coins;
    document.getElementById('selName').textContent = h.name;
    document.getElementById('selWeapon').textContent = h.weapon;
    document.getElementById('selRarity').textContent = t('rarity')[h.rarity];
    document.getElementById('selRarity').dataset.r = h.rarity;
    document.getElementById('selLvlTag').textContent = `${t('heroLvl')} ${lv}`;
    document.getElementById('stHpN').textContent = h.hp;
    document.getElementById('stDmgN').textContent = h.dmg;
    document.getElementById('stSpdN').textContent = h.spd;
    document.getElementById('stHp').style.width = `${Math.min(100, (h.hp / 300) * 100)}%`;
    document.getElementById('stDmg').style.width = `${Math.min(100, (h.dmg / 72) * 100)}%`;
    document.getElementById('stSpd').style.width = `${Math.min(100, (h.spd / 5.4) * 100)}%`;
    document.getElementById('upgBtn').textContent = `⬆ ${t('upg')} ($${upCost})`;
  }

  function renderLevels() {
    const box = document.getElementById('levelGrid');
    box.innerHTML = ARENAS.map(a => {
      const isBoss = a.id % 3 === 0, locked = a.id > state.unlockedLvl;
      return `<button class="lvl-btn ${isBoss ? 'boss' : ''} ${a.id === state.selectedLvl ? 'active' : ''}" data-l="${a.id}" ${locked ? 'disabled' : ''}>${isBoss ? '🐉' : ''}${a.id}</button>`;
    }).join('');
    box.querySelectorAll('.lvl-btn').forEach(b => b.onclick = () => {
      SFX.ui(); state.selectedLvl = +b.dataset.l;
      buildArena(curArena(), 52, true);
      renderLevels();
      document.getElementById('playBtn').textContent = `⚔️ ${t('fight')} — ${t('levelWord')} ${state.selectedLvl}`;
    });
  }

  function openMenu() {
    state.screen = 'menu';
    clearGroup(entityGrp); clearGroup(vfxGrp);
    enemies = []; arrows = []; particles3D = []; floatTexts = []; boss = null;
    ['gameHud','mapTag','progTrack','joystick','actBar','bossBar','comboBadge','endOverlay'].forEach(i => document.getElementById(i).classList.add('hidden'));
    document.getElementById('menuOverlay').classList.remove('hidden');
    menuGrp.visible = true;
    const isLand = window.innerWidth > window.innerHeight * 1.18;
    const dist = state.zoomClose ? 4.4 : isLand ? 10.6 : 9.2;
    const targetX = isLand ? 2.4 : 0;
    const targetY = state.zoomClose ? 2.15 : isLand ? 1.55 : 1.25;
    camera.position.set(targetX, state.zoomClose ? 2.3 : isLand ? 2.75 : 2.65, dist);
    camera.lookAt(targetX, targetY, 0);
    buildArena(curArena(), 52, true);
    rebuildMenuHero();
    renderLevels();
    applyLang();
    Ads.setBanner(true);
    SFX.playMusic('menu');
  }

  function startLevel(lvl) {
    SFX.ensure(); SFX.ui();
    state.selectedLvl = lvl; state.screen = 'play';
    menuGrp.visible = false;
    clearGroup(entityGrp); clearGroup(vfxGrp);
    enemies = []; arrows = []; particles3D = []; floatTexts = []; boss = null;
    levelLen = 46 + lvl * 5;
    buildArena(curArena(), levelLen, false);

    const h = curHero();
    const rig = MOD.createBatyrRig(h, heroLv(h.id));
    entityGrp.add(rig.root);
    player = { rig, x: 0, y: 0, z: 0, vy: 0, face: 1, hp: h.hp, maxHp: h.hp, atkCd: 0, swing: 0, combo: 0, comboTimer: 0, invuln: 0, dodgeCd: 0, dodgeVel: 0, block: false, ult: 0, walk: 0, moving: false };
    spawnCd = 1.1; runCoins = 0; runKills = 0; maxCombo = 0; camX = 0; shake = 0; hitstop = 0;

    document.getElementById('lvlBadge').textContent = `${t('heroLvl')} ${lvl}`;
    document.getElementById('mapTag').textContent = arenaName(curArena());
    document.getElementById('menuOverlay').classList.add('hidden');
    document.getElementById('endOverlay').classList.add('hidden');
    ['gameHud','mapTag','progTrack','joystick','actBar'].forEach(i => document.getElementById(i).classList.remove('hidden'));
    document.getElementById('bossBar').classList.add('hidden');
    Ads.setBanner(false);
    SFX.playMusic(lvl % 3 === 0 ? 'boss' : 'battle');
    updateHud();
  }

  function finish(win) {
    state.screen = 'end';
    Ads.onRunFinished();
    if (win) SFX.win();
    ['joystick','actBar','comboBadge'].forEach(i => document.getElementById(i).classList.add('hidden'));
    document.getElementById('endOverlay').classList.remove('hidden');
    document.getElementById('endTitle').textContent = win ? t('win') : t('lose');
    const stars = !win ? 0 : player.hp > player.maxHp * 0.65 ? 3 : player.hp > player.maxHp * 0.3 ? 2 : 1;
    document.getElementById('endStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    state.lastReward = win ? (80 + state.selectedLvl * 28 + runCoins) : Math.floor(runCoins / 2);
    state.lastXp = win ? (50 + state.selectedLvl * 15 + runKills * 4) : runKills * 3;
    state.coins += state.lastReward; state.xp += state.lastXp;
    if (win && state.selectedLvl >= state.unlockedLvl && state.unlockedLvl < ARENAS.length) state.unlockedLvl++;
    persist();

    document.getElementById('endStats').innerHTML = `
      <div><span>${t('earned')}</span><b>+$${state.lastReward}</b></div>
      <div><span>${t('xp')}</span><b>+${state.lastXp}</b></div>
      <div><span>${t('kills')}</span><b>${runKills}</b></div>
      <div><span>${t('maxCombo')}</span><b>x${maxCombo}</b></div>
    `;
    const adBtn = document.getElementById('endAdBtn');
    adBtn.textContent = win ? t('x2') : t('revive'); adBtn.disabled = false;
    adBtn.onclick = () => Ads.showRewarded(win ? 'double_reward' : 'revive', () => {
      if (win) { state.coins += state.lastReward; persist(); SFX.levelUp(); adBtn.disabled = true; adBtn.textContent = `✓ +$${state.lastReward}`; }
      else {
        player.hp = player.maxHp; player.invuln = 2.0; state.screen = 'play';
        document.getElementById('endOverlay').classList.add('hidden');
        ['joystick','actBar'].forEach(i => document.getElementById(i).classList.remove('hidden'));
        spawnSpark(player.x, 1.2, player.z, 0x4ade80, 18, 7);
      }
    });
    const nextBtn = document.getElementById('endNextBtn');
    nextBtn.textContent = win && state.selectedLvl < ARENAS.length ? t('next') : t('retry');
    nextBtn.onclick = () => Ads.maybeInterstitial('end', () => startLevel(win && state.selectedLvl < ARENAS.length ? state.selectedLvl + 1 : state.selectedLvl));
    document.getElementById('endMenuBtn').onclick = () => Ads.maybeInterstitial('menu', openMenu);
    Ads.setBanner(true);
  }

  function updateHud() {
    if (!player) return;
    const pct = Math.min(100, Math.max(0, Math.round((player.x / levelLen) * 100)));
    document.getElementById('hpFill').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById('hpTxt').textContent = Math.max(0, Math.round(player.hp));
    document.getElementById('progTxt').textContent = pct + '%';
    document.getElementById('progFill').style.width = pct + '%';
    document.getElementById('coinTxt').textContent = state.coins + runCoins;
    document.getElementById('ultTxt').textContent = player.ult >= 100 ? 'OK!' : `${Math.floor(player.ult)}%`;
    document.getElementById('ultBtn').classList.toggle('ready', player.ult >= 100);
    if (boss && boss.hp > 0) {
      const bp = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
      document.getElementById('bossFill').style.width = bp + '%';
      document.getElementById('bossPct').textContent = bp + '%';
    } else document.getElementById('bossBar').classList.add('hidden');
  }

  // ===========================================================================
  //  MAIN LOOP (Animated World + Physics + 3D Combat + Projected Floating Text)
  // ===========================================================================
  const fLayer = document.getElementById('floatLayer');
  let lastTs = performance.now();

  function animateWorld(dt) {
    animFlags.forEach((f, i) => { f.userData.banner.rotation.y = Math.sin(time * 4.5 + i) * 0.25; });
    animCampfires.forEach((cf, i) => {
      const s = 0.88 + Math.sin(time * 12 + i) * 0.16;
      cf.userData.flame.scale.set(1, s, 1);
      if (cf.userData.light) cf.userData.light.intensity = 2.0 + Math.sin(time * 14 + i) * 0.45;
    });
    animHorses.forEach((hr, i) => {
      hr.userData.neckGrp.rotation.x = Math.sin(time * 1.4 + i) * 0.18;
      hr.userData.tail.rotation.z = Math.sin(time * 3.8 + i) * 0.22;
    });
    animEagles.forEach(eg => {
      const a = time * 0.45 + eg.userData.phase;
      eg.position.x = eg.userData.baseX + Math.cos(a) * 6;
      eg.position.z = -9 + Math.sin(a) * 4;
      eg.rotation.y = -a;
      const fl = Math.sin(time * 5 + eg.userData.phase) * 0.25;
      eg.userData.wL.rotation.z = fl; eg.userData.wR.rotation.z = -fl;
    });
    if (animWater) animWater.position.y = 0.04 + Math.sin(time * 2.2) * 0.03;
    if (animWaterfall) animWaterfall.material.opacity = 0.62 + Math.sin(time * 7) * 0.12;
    if (finishGate && finishGate.userData.portal) finishGate.userData.portal.material.opacity = 0.24 + Math.sin(time * 5) * 0.12;
    clouds.forEach((c, i) => { c.position.x += dt * (0.45 + i * 0.1); if (c.position.x > 60) c.position.x = -20; });
    if (weatherPts) {
      const w = curArena().weather, arr = weatherPts.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        if (w === 'stars') break;
        if (w === 'snow' || w === 'rain' || w === 'leaves' || w === 'petals') {
          arr[i + 1] -= dt * (w === 'rain' ? 11 : w === 'snow' ? 2.2 : 1.5);
          arr[i] += Math.sin(time + i) * dt * 0.6;
          if (arr[i + 1] < 0) arr[i + 1] = 12;
        } else if (w === 'ember') {
          arr[i + 1] += dt * 1.8; if (arr[i + 1] > 11) arr[i + 1] = 0.2;
        } else {
          arr[i] -= dt * (w === 'sand' ? 6.5 : 1.2);
          if (arr[i] < -15) arr[i] = levelLen + 15;
        }
      }
      weatherPts.geometry.attributes.position.needsUpdate = true;
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    time += dt;
    animateWorld(dt);

    if (state.screen === 'menu') {
      if (!menuDrag) menuSpin += dt * 0.42;
      if (menuRig) {
        menuRig.root.rotation.y = menuSpin;
        showcaseTimer -= dt;
        if (showcaseTimer <= 0) { showcaseAmt = 0.9; showcaseTimer = 4.2; }
        if (showcaseAmt > 0) showcaseAmt = Math.max(0, showcaseAmt - dt);
        animateBatyrRig(menuRig, dt, { showcase: showcaseAmt });
      }
      const isLand = window.innerWidth > window.innerHeight * 1.18;
      const dist = state.zoomClose ? 4.4 : isLand ? 10.6 : 9.2;
      const targetX = isLand ? 2.4 : 0;
      const targetY = state.zoomClose ? 2.15 : isLand ? 1.55 : 1.25;
      camera.position.lerp(new THREE.Vector3(targetX, state.zoomClose ? 2.3 : isLand ? 2.75 : 2.65, dist), Math.min(1, dt * 6));
      camera.lookAt(targetX, targetY, 0);
      fLayer.innerHTML = '';
    } else if (state.screen === 'play' && player) {
      if (hitstop > 0) { hitstop -= dt; }
      else {
        const h = curHero();
        let vx = (keys['KeyD']||keys['ArrowRight']?1:0) - (keys['KeyA']||keys['ArrowLeft']?1:0);
        let vz = (keys['KeyS']||keys['ArrowDown']?1:0) - (keys['KeyW']||keys['ArrowUp']?1:0);
        if (joy.active && Math.hypot(joy.x, joy.y) > 0.1) { vx = joy.x; vz = joy.y; }
        if (Math.abs(player.dodgeVel) > 0.2) {
          player.x = Math.max(-2, Math.min(levelLen + 1, player.x + player.dodgeVel * dt));
          player.dodgeVel *= 0.85;
        }
        player.moving = !player.block && Math.hypot(vx, vz) > 0.08;
        if (player.moving) {
          player.x = Math.max(-2, Math.min(levelLen + 1, player.x + vx * h.spd * dt));
          player.z = Math.max(-2.7, Math.min(2.7, player.z + vz * h.spd * 0.78 * dt));
          if (Math.abs(vx) > 0.06) player.face = vx >= 0 ? 1 : -1;
          player.walk += dt * 11;
        }
        if (player.x >= levelLen) { finish(true); }
        if (player.y > 0 || player.vy > 0) { player.vy -= 27 * dt; player.y += player.vy * dt; if (player.y <= 0) { player.y = 0; player.vy = 0; } }
        if (player.atkCd > 0) player.atkCd -= dt;
        if (player.swing > 0) player.swing = Math.max(0, player.swing - dt * 5.2);
        if (player.dodgeCd > 0) player.dodgeCd -= dt;
        if (player.comboTimer > 0) player.comboTimer -= dt; else { player.combo = 0; document.getElementById('comboBadge').classList.add('hidden'); }
        if (player.invuln > 0) player.invuln -= dt;
        if (shake > 0.02) shake *= 0.84; else shake = 0;

        player.rig.root.position.set(player.x, player.y, player.z);
        player.rig.root.rotation.y += ((player.face > 0 ? Math.PI / 2 : -Math.PI / 2) - player.rig.root.rotation.y) * Math.min(1, dt * 14);
        animateBatyrRig(player.rig, dt, { moving: player.moving, walk: player.walk, swing: player.swing, combo: player.combo, jump: player.y, block: player.block });

        // Spawning
        spawnCd -= dt;
        if (spawnCd <= 0 && enemies.length < (state.gfx === 'LOW' ? 5 : 8)) {
          spawnEnemy(false); spawnCd = Math.max(0.7, 1.5 - state.selectedLvl * 0.04);
        }
        if (state.selectedLvl % 3 === 0 && !boss && player.x >= levelLen * 0.72) spawnEnemy(true);

        // Enemies AI
        for (const e of enemies) {
          e.phase += dt * 3.5;
          const dx = player.x - e.x, dz = player.z - e.z, d = Math.hypot(dx, dz) || 1;
          e.face = dx >= 0 ? 1 : -1;
          e.x += (dx / d) * e.spd * dt; e.z += (dz / d) * e.spd * 0.65 * dt;
          e.rig.position.set(e.x, e.type === 'dragon' ? Math.sin(e.phase) * 0.25 : 0, e.z);
          e.rig.rotation.y = e.face > 0 ? Math.PI / 2 : -Math.PI / 2;
          if (e.type === 'dragon') {
            const p = e.rig.userData.parts;
            const fl = Math.sin(time * 7.2) * 0.6;
            if (p?.wingL) p.wingL.rotation.z = fl - 0.1;
            if (p?.wingR) p.wingR.rotation.z = -fl + 0.1;
            if (p?.tail) p.tail.forEach((seg, ti) => { seg.rotation.y = Math.sin(time * 4.5 - ti * 0.55) * 0.18; });
          }
          if (e.flash > 0) e.flash -= dt;
          if (e.atkCd > 0) e.atkCd -= dt;
          const hr = e.type === 'dragon' ? 2.0 : e.type === 'dau' ? 1.2 : 0.9;
          if (Math.abs(dx) < hr && Math.abs(dz) < 1.0 && player.y < 0.85 && e.atkCd <= 0 && player.invuln <= 0) {
            e.atkCd = 0.9;
            if (player.block) {
              const dmg = Math.max(1, Math.round(e.dmg * 0.25));
              player.hp -= dmg; SFX.block(); spawnSpark(player.x + player.face * 0.6, 1.3, player.z, 0xfef08a, 10, 5);
              addFloatText(player.x, 2.5, player.z, t('blocked'), '#7dd3fc', true);
            } else {
              player.hp -= e.dmg; player.invuln = 0.45; shake = 0.35; SFX.hurt();
              spawnSpark(player.x, 1.2, player.z, 0xe11d48, 10, 5);
              if (player.hp <= 0) { updateHud(); finish(false); }
            }
          }
        }
        enemies = enemies.filter(e => e.hp > 0);
        if (boss && boss.hp <= 0) boss = null;

        arrows.forEach(a => {
          a.x += a.vx * dt; a.m.position.x = a.x; a.life -= dt;
          for (const e of enemies) {
            if (Math.abs(e.x - a.x) < 1.05 && Math.abs(e.z - a.z) < 1.4) {
              damageEnemy(e, a.dmg, 0.5, a.crit ? `${t('crit')} -${a.dmg}` : ''); a.life = 0; break;
            }
          }
          if (a.life <= 0) vfxGrp.remove(a.m);
        });
        arrows = arrows.filter(a => a.life > 0);

        particles3D.forEach(p => {
          p.life -= dt;
          if (p.isWave) { p.m.scale.addScalar(dt * 12); p.m.material.opacity = Math.max(0, p.life * 2); }
          else if (p.isArc) { p.m.material.opacity = Math.max(0, p.life * 4.5); }
          else { p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.vy -= 14 * dt; }
          if (p.life <= 0) vfxGrp.remove(p.m);
        });
        particles3D = particles3D.filter(p => p.life > 0);
      }

      camX += ((player.x + player.face * 1.3) - camX) * Math.min(1, dt * 5.2);
      const isLand = window.innerWidth > window.innerHeight * 1.18;
      camera.position.set(camX + (Math.random() - 0.5) * shake, isLand ? 3.8 : 4.6, isLand ? 9.2 : 13.4);
      camera.lookAt(camX, 1.25, -0.45);
      sunLight.position.set(camX + 14, 22, 16);
      sunLight.target.position.set(camX, 0, 0);
      updateHud();

      // Render crisp projected floating damage texts
      let html = '';
      floatTexts.forEach(ft => {
        ft.y += dt * 1.9; ft.life -= dt * 1.2;
        const v = new THREE.Vector3(ft.x, ft.y, ft.z).project(camera);
        if (v.z < 1 && ft.life > 0) {
          const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
          html += `<div class="ftxt ${ft.big ? 'big' : ''}" style="left:${sx}px;top:${sy}px;color:${ft.color};opacity:${Math.min(1, ft.life * 1.5)}">${ft.text}</div>`;
        }
      });
      floatTexts = floatTexts.filter(ft => ft.life > 0);
      fLayer.innerHTML = html;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  // ===========================================================================
  //  UI EVENTS
  // ===========================================================================
  document.getElementById('carPrev').onclick = () => { SFX.ui(); heroIdx = (heroIdx - 1 + HEROES.length) % HEROES.length; persist(); rebuildMenuHero(); updateHeroCard(); };
  document.getElementById('carNext').onclick = () => { SFX.ui(); heroIdx = (heroIdx + 1) % HEROES.length; persist(); rebuildMenuHero(); updateHeroCard(); };
  document.getElementById('zoomBtn').onclick = () => { SFX.ui(); state.zoomClose = !state.zoomClose; };
  document.getElementById('langBtn').onclick = () => { SFX.ui(); langIdx = (langIdx + 1) % LANGS.length; persist(); applyLang(); };
  document.getElementById('playBtn').onclick = () => startLevel(state.selectedLvl);
  document.getElementById('toMenuBtn').onclick = openMenu;
  document.getElementById('upgBtn').onclick = () => {
    const h = curHero(), lv = heroLv(h.id), cost = 60 + lv * 50;
    if (state.coins >= cost) {
      state.coins -= cost; state.heroUp[h.id] = lv + 1; persist(); SFX.levelUp();
      rebuildMenuHero(); updateHeroCard();
    }
  };
  document.getElementById('freeCoinBtn').onclick = () => Ads.showRewarded('free_coins', () => {
    state.coins += 150; persist(); SFX.levelUp(); updateHeroCard();
  });

  // Bio modal
  document.getElementById('bioBtn').onclick = () => {
    const h = curHero(), l = LANGS[langIdx];
    document.getElementById('bioTitle').textContent = h.name;
    document.getElementById('bioText').textContent = h.bio[l] || h.bio.ru;
    document.getElementById('bioNote').textContent = t('noteBio');
    document.getElementById('bioModal').classList.remove('hidden');
  };
  document.getElementById('closeBioBtn').onclick = () => document.getElementById('bioModal').classList.add('hidden');

  // Settings modal (Graphics / Music / SFX / Vibration)
  document.getElementById('setBtn').onclick = () => {
    document.getElementById('setTitle').textContent = t('settings');
    document.getElementById('tGfx').textContent = t('graphics');
    document.getElementById('tMusic').textContent = t('music');
    document.getElementById('tSfx').textContent = t('sfx');
    document.getElementById('tVibro').textContent = t('vibro');
    document.getElementById('chkMusic').checked = SFX.prefs.music;
    document.getElementById('chkSfx').checked = SFX.prefs.sfx;
    document.getElementById('chkVibro').checked = SFX.prefs.vibro;
    document.getElementById('gfxSel').value = state.gfx;
    document.getElementById('setModal').classList.remove('hidden');
  };
  document.getElementById('closeSetBtn').onclick = () => document.getElementById('setModal').classList.add('hidden');
  document.getElementById('gfxSel').onchange = e => { state.gfx = e.target.value; persist(); applyGfxPreset(); if (state.screen === 'menu') buildArena(curArena(), 52, true); };
  document.getElementById('chkMusic').onchange = e => { SFX.prefs.music = e.target.checked; persist(); if (!SFX.prefs.music) SFX.playMusic('none'); else SFX.playMusic(state.screen === 'menu' ? 'menu' : 'battle'); };
  document.getElementById('chkSfx').onchange = e => { SFX.prefs.sfx = e.target.checked; persist(); };
  document.getElementById('chkVibro').onchange = e => { SFX.prefs.vibro = e.target.checked; persist(); };

  // Combat buttons
  document.getElementById('atkBtn').addEventListener('pointerdown', e => { e.preventDefault(); doAttack(); });
  document.getElementById('jmpBtn').addEventListener('pointerdown', e => { e.preventDefault(); doJump(); });
  document.getElementById('ddgBtn').addEventListener('pointerdown', e => { e.preventDefault(); doDodge(); });
  document.getElementById('ultBtn').addEventListener('pointerdown', e => { e.preventDefault(); doUlt(); });
  const blk = document.getElementById('blkBtn');
  blk.addEventListener('pointerdown', e => { e.preventDefault(); if (player) player.block = true; });
  ['pointerup','pointercancel','pointerleave'].forEach(ev => blk.addEventListener(ev, () => { if (player) player.block = false; }));

  // Spin hero by dragging on menu canvas
  canvas.addEventListener('pointerdown', e => { SFX.ensure(); if (state.screen === 'menu') { menuDrag = true; menuLastX = e.clientX; } });
  window.addEventListener('pointermove', e => { if (menuDrag && state.screen === 'menu') { menuSpin += (e.clientX - menuLastX) * 0.014; menuLastX = e.clientX; } });
  window.addEventListener('pointerup', () => { menuDrag = false; });

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (state.screen === 'play') {
      if (e.code === 'Space') doJump();
      if (e.code === 'KeyJ' || e.code === 'Enter') doAttack();
      if (e.code === 'KeyK') doDodge();
      if (e.code === 'ShiftLeft' || e.code === 'KeyL') { if (player) player.block = true; }
      if (e.code === 'KeyE') doUlt();
    }
  });
  window.addEventListener('keyup', e => {
    keys[e.code] = false;
    if (e.code === 'ShiftLeft' || e.code === 'KeyL') { if (player) player.block = false; }
  });

  // Multi-touch safe Joystick
  (() => {
    const base = document.getElementById('joyBase'), knob = document.getElementById('joyKnob'), MAX = 44;
    const move = e => {
      const r = base.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy); if (d > MAX) { dx = dx / d * MAX; dy = dy / d * MAX; }
      joy.x = dx / MAX; joy.y = dy / MAX;
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    };
    const end = e => { if (joy.id !== e.pointerId) return; joy.active = false; joy.id = null; joy.x = 0; joy.y = 0; knob.style.transform = 'translate(-50%, -50%)'; };
    base.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SFX.ensure(); joy.active = true; joy.id = e.pointerId; try { base.setPointerCapture(e.pointerId); } catch (_) {} move(e); });
    base.addEventListener('pointermove', e => { if (joy.active && e.pointerId === joy.id) { e.preventDefault(); move(e); } });
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); base.addEventListener('lostpointercapture', end);
  })();

  openMenu();
  requestAnimationFrame(loop);
})();

// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Real CC0 GLB Action RPG Engine
//  Three.js r147 + GLTFLoader + SkeletonUtils + AnimationMixer + Cinematic Cam
// =============================================================================
(() => {
  const { I18N, HEROES, ENEMIES, ARENAS } = window.DALA_DATA;
  const SFX = window.DALA_AUDIO;
  const AST = window.DALA_ASSETS;

  const LANGS = ['ru', 'kz', 'en'];
  const ENEMY_MAP = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
  const TEX_MAP = {
    road:   'assets/textures/ground_steppe_road.png',
    grass:  'assets/textures/ground_steppe_grass.png',
    sand:   'assets/textures/ground_desert_sand.png',
    snow:   'assets/textures/ground_snow.png',
    autumn: 'assets/textures/ground_autumn.png',
    stone:  'assets/textures/ground_stone.png'
  };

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
    autoAtk: save.autoAtk !== false,
    screen: 'loading',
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
        coins: state.coins, xp: state.xp, heroUp: state.heroUp, gfx: state.gfx, autoAtk: state.autoAtk,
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
      } else onOk?.();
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
  //  THREE.JS RENDERER, LIGHTING & ADAPTIVE QUALITY
  // ===========================================================================
  const canvas = document.getElementById('cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.2, 240);

  const hemiLight = new THREE.HemisphereLight(0x9ec5ff, 0x5d4a2f, 0.9);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.8);
  sunLight.position.set(16, 24, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 85;
  const sc = 22;
  sunLight.shadow.camera.left = -sc; sunLight.shadow.camera.right = sc;
  sunLight.shadow.camera.top = sc; sunLight.shadow.camera.bottom = -sc;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight); scene.add(sunLight.target);
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.7);
  rimLight.position.set(-14, 11, -18);
  scene.add(rimLight);

  function applyGfxPreset() {
    const p = state.gfx;
    const dprMax = p === 'ULTRA' ? 2.0 : p === 'HIGH' ? 1.6 : p === 'MEDIUM' ? 1.25 : 0.95;
    renderer.setPixelRatio(Math.min(dprMax, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = p !== 'LOW';
    sunLight.castShadow = p !== 'LOW';
    const sz = p === 'ULTRA' ? 2048 : p === 'HIGH' ? 1024 : 512;
    sunLight.shadow.mapSize.set(sz, sz);
    if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
    resize();
  }

  function resize() {
    const w = Math.max(300, window.innerWidth), h = Math.max(320, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 52 : 42;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 160));
  applyGfxPreset();

  const worldGrp = new THREE.Group(); scene.add(worldGrp);
  const entityGrp = new THREE.Group(); scene.add(entityGrp);
  const vfxGrp = new THREE.Group(); scene.add(vfxGrp);
  const menuGrp = new THREE.Group(); scene.add(menuGrp);

  const sunset = AST.loadTex('assets/textures/steppe.webp');
  sunset.wrapS = sunset.wrapT = THREE.ClampToEdgeWrapping;
  const softGlowTex = AST.loadTex('assets/particles/soft_glow.png', 1, 1);
  softGlowTex.wrapS = softGlowTex.wrapT = THREE.ClampToEdgeWrapping;

  let sceneToken = 0, menuToken = 0;
  let skyMesh = null, animWater = null, weatherPts = null;
  let animAnimals = [], animTorches = [], animTrees = [], animClouds = [];

  function clearGroup(g) {
    while (g.children.length) {
      const ch = g.children[0];
      g.remove(ch);
      // Do NOT dispose shared cached GLTF geometries/textures; only dispose standalone scene planes/rings
      if (ch.userData && ch.userData.disposable) {
        ch.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (Array.isArray(o.material)) o.material.forEach(m => m.dispose()); else o.material.dispose(); } });
      }
    }
  }

  const PBR_MAP = {
    road:   'assets/textures/pbr/park_dirt',
    grass:  'assets/textures/pbr/leafy_grass',
    sand:   'assets/textures/pbr/sand_02',
    snow:   'assets/textures/pbr/snow_02',
    autumn: 'assets/textures/pbr/park_dirt',
    stone:  'assets/textures/pbr/rocky_terrain_02'
  };

  function buildSkyDome(a) {
    if (skyMesh) { scene.remove(skyMesh); skyMesh.geometry.dispose(); skyMesh.material.dispose(); }
    if (a.time === 'sunset' || a.id === 1) {
      const skyTex = AST.loadTex('assets/textures/pbr/sky_belfast_sunset.jpg', 1, 1, true);
      skyTex.wrapS = skyTex.wrapT = THREE.ClampToEdgeWrapping;
      skyTex.mapping = THREE.EquirectangularReflectionMapping;
      skyMesh = new THREE.Mesh(
        new THREE.SphereGeometry(140, 24, 16),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      );
      scene.add(skyMesh);
    } else {
      const c = document.createElement('canvas'); c.width = 4; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, '#' + a.skyT.toString(16).padStart(6, '0'));
      g.addColorStop(0.46, '#' + a.skyM.toString(16).padStart(6, '0'));
      g.addColorStop(0.64, '#' + a.skyB.toString(16).padStart(6, '0'));
      g.addColorStop(1.0, '#' + a.fog.toString(16).padStart(6, '0'));
      ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      skyMesh = new THREE.Mesh(
        new THREE.SphereGeometry(140, 20, 14),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
      );
      scene.add(skyMesh);
    }

    if (scene.environment) scene.environment.dispose();
    scene.environment = AST.envMapFromSky(renderer, a.skyT, a.skyM, a.fog);
    scene.fog = new THREE.FogExp2(a.fog, a.time === 'fog' ? 0.017 : a.time === 'night' ? 0.011 : 0.0082);

    hemiLight.color.setHex(a.skyM);
    hemiLight.groundColor.setHex(a.time === 'night' ? 0x1e293b : 0x5c462b);
    hemiLight.intensity = a.time === 'night' ? 0.65 : 0.78;
    sunLight.color.setHex(a.sun);
    sunLight.intensity = a.time === 'night' ? 1.15 : a.time === 'sunset' ? 1.65 : 1.75;
    rimLight.color.setHex(a.time === 'sunset' ? 0xfdba74 : a.time === 'night' ? 0x60a5fa : 0xbae6fd);
  }

  // Build real GLB-populated living arena with Poly Haven CC0 photoscanned PBR ground (zero checkerboard!)
  async function buildArena(a, length = 54, isMenu = false) {
    const myTok = ++sceneToken;
    clearGroup(worldGrp);
    animAnimals = []; animTorches = []; animTrees = []; animClouds = []; animWater = null; weatherPts = null;
    buildSkyDome(a);
    const camp = isMenu && a.id === 1;
    scene.background = camp ? sunset : null;
    skyMesh.visible = !camp;
    rimLight.intensity = isMenu ? 1.55 : 0.95;
    if (isMenu) {
      sunLight.position.set(9, 14, 16);
      sunLight.target.position.set(0, 0, 0);
    }
    if (camp) {
      // The painted horizon replaces distant geometry only on the first selection screen.
      hemiLight.color.setHex(0xb7d8e6);
      sunLight.color.setHex(0xffebc9);
      const count = state.gfx === 'LOW' ? 22 : 65;
      const coords = new Float32Array(count * 3);
      for (let i = 0; i < coords.length; i += 3) {
        coords[i] = Math.random() * 12 - 6;
        coords[i + 1] = Math.random() * 5;
        coords[i + 2] = -Math.random() * 4;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(coords, 3));
      weatherPts = new THREE.Points(geometry, new THREE.PointsMaterial({
        map: softGlowTex, color: 0xffdd86, size: .105, opacity: .82,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      weatherPts.frustumCulled = false;
      weatherPts.userData.disposable = true;
      worldGrp.add(weatherPts);
      return;
    }

    const flatRoad = a.id <= 10;
    const totalLen = isMenu ? 68 : length + 46;
    const centerX = isMenu ? 0 : length * 0.45;
    const roadW = flatRoad ? 8.4 : 7.6;

    // Photoscanned PBR ground road (Diffuse + NormalGL + Roughness) — completely level y = 0
    const roadPBR = AST.loadPBRSet(PBR_MAP[a.road] || PBR_MAP.road, Math.round(totalLen / 5.5), 2);
    const roadGeo = new THREE.PlaneGeometry(totalLen, roadW);
    const road = new THREE.Mesh(roadGeo, new THREE.MeshStandardMaterial({
      ...roadPBR, normalScale: new THREE.Vector2(flatRoad ? 0.65 : 0.85, flatRoad ? 0.65 : 0.85), roughness: 1.0, metalness: 0.02
    }));
    road.rotation.x = -Math.PI / 2; road.position.set(centerX, 0, 0); road.receiveShadow = true;
    road.userData.disposable = true;
    worldGrp.add(road);

    // Subtle distance shoulder posts along the flat road (levels 1-10) so forward progress reads crisply
    if (flatRoad && !isMenu) {
      const postMat = new THREE.MeshStandardMaterial({ color: 0x6b4d2e, roughness: 0.85 });
      const capMat = new THREE.MeshStandardMaterial({ color: 0xf4cf67, roughness: 0.35, metalness: 0.65 });
      for (let mx = 8; mx < length; mx += 12) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.85, 8), postMat);
        post.position.set(mx, 0.42, -roadW / 2 - 0.35); post.castShadow = true; post.userData.disposable = true;
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), capMat);
        cap.position.set(mx, 0.92, -roadW / 2 - 0.35); cap.userData.disposable = true;
        worldGrp.add(post, cap);
      }
    }

    // Surrounding steppe terrain — flat near the road shoulder on levels 1-10, gentle hills farther out
    const turfPBR = AST.loadPBRSet(PBR_MAP[a.turf] || PBR_MAP.grass, Math.round(totalLen / 6.0), 6);
    const turfTint = a.turf === 'autumn' ? 0xc27834 : 0xffffff;
    [-1, 1].forEach(side => {
      const geo = new THREE.PlaneGeometry(totalLen, 42, 48, 8);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i), pz = pos.getZ(i);
        const distFromRoad = Math.max(0, (side * pz + (flatRoad ? 12 : 18)) / 38);
        const amp = flatRoad ? 0.25 : 0.45;
        const wave = (Math.sin(px * 0.12) * amp + Math.cos(pz * 0.25 + px * 0.08) * (amp * 0.7)) * distFromRoad;
        pos.setY(i, Math.max(-0.04, flatRoad ? Math.max(0, wave) : wave));
      }
      geo.computeVertexNormals();
      const turf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        ...turfPBR, color: turfTint, normalScale: new THREE.Vector2(0.85, 0.85), roughness: 1.0, metalness: 0.0
      }));
      turf.position.set(centerX, -0.02, side * (roadW / 2 + 20.6));
      turf.receiveShadow = true;
      turf.userData.disposable = true;
      worldGrp.add(turf);
    });

    // Feather the straight road boundaries with a single batch of grass blades.
    if (state.gfx !== 'LOW' && ['grass', 'autumn'].includes(a.turf)) {
      const vertices = [], colors = [];
      const root = new THREE.Color(a.turf === 'autumn' ? 0x714221 : 0x454722);
      const tip = new THREE.Color(a.turf === 'autumn' ? 0xefab50 : 0xbbbd5c);
      let seed = a.id;
      const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (const side of [-1, 1]) {
        for (let i = 0; i < totalLen * 5; i++) {
          const cx = centerX + (random() - .5) * totalLen;
          const z = side * (roadW / 2 - 0.18 + random() * 1.45);
          for (let k = 0; k < 6; k++) {
            const x = cx + random() * .48, h = .09 + random() * .32;
            vertices.push(x-.036,-.055,z, x+.036,-.055,z, x+random()*.29-.08,h,z+.06);
            colors.push(root.r,root.g,root.b, root.r,root.g,root.b, tip.r,tip.g,tip.b);
          }
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const grass = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide}));
      grass.receiveShadow = true;
      grass.userData.disposable = true;
      worldGrp.add(grass);
    }

    // Optional glistening water strip on river/lake arenas
    if (a.water) {
      const wMat = new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.82, clearcoat: 0.85 });
      animWater = new THREE.Mesh(new THREE.PlaneGeometry(totalLen, 7.5), wMat);
      animWater.rotation.x = -Math.PI / 2; animWater.position.set(centerX, 0.06, -9.8);
      animWater.userData.disposable = true;
      worldGrp.add(animWater);
    }

    // Soft glowing circular weather particles (dust / snow / rain / ember / petals / leaves / stars)
    const pCnt = state.gfx === 'LOW' ? 90 : state.gfx === 'MEDIUM' ? 180 : 300;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCnt * 3);
    for (let i = 0; i < pCnt; i++) {
      pPos[i * 3] = centerX + (Math.random() - 0.5) * totalLen * 0.85;
      pPos[i * 3 + 1] = a.weather === 'stars' ? 10 + Math.random() * 18 : Math.random() * 12;
      pPos[i * 3 + 2] = a.weather === 'stars' ? -28 - Math.random() * 24 : (Math.random() - 0.5) * 18;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pCol = a.weather === 'snow' || a.weather === 'stars' ? 0xffffff : a.weather === 'ember' ? 0xfb923c : a.weather === 'petals' ? 0xf9a8d4 : a.weather === 'leaves' ? 0xd97706 : a.weather === 'rain' ? 0xbae6fd : 0xfde68a;
    weatherPts = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: pCol, map: softGlowTex, size: a.weather === 'stars' ? 0.55 : a.weather === 'snow' ? 0.32 : 0.24,
      transparent: true, opacity: a.weather === 'stars' ? 0.92 : 0.72, depthWrite: false
    }));
    weatherPts.userData.disposable = true;
    worldGrp.add(weatherPts);

    // Real GLB horizon mountains & rolling hills
    const mtnNames = a.turf === 'snow' || a.road === 'stone'
      ? ['mountain_A', 'mountain_B', 'mountain_C']
      : ['mountain_A_grass_trees', 'mountain_B_grass_trees', 'mountain_C_grass_trees'];
    const hillNames = ['hills_A_trees', 'hills_B_trees', 'hills_C_trees'];

    const placeTasks = [];
    for (let mx = -22; mx < totalLen - 8; mx += 11) {
      const mName = mtnNames[Math.abs(Math.round(mx)) % mtnNames.length];
      placeTasks.push(AST.createProp(mName, { scale: 6.2 + (Math.abs(mx) % 3) * 1.1, tint: a.time === 'night' ? 0x334155 : null }).then(m => {
        if (myTok !== sceneToken) return;
        m.position.set(centerX - totalLen * 0.42 + mx, -0.35, -28 - (Math.abs(mx) % 4) * 2.5);
        m.rotation.y = (mx * 0.7) % (Math.PI * 2);
        worldGrp.add(m);
      }).catch(() => {}));
    }
    for (let hx = -18; hx < totalLen - 10; hx += 9.5) {
      const hName = hillNames[Math.abs(Math.round(hx)) % hillNames.length];
      placeTasks.push(AST.createProp(hName, { scale: 3.8 + (Math.abs(hx) % 2) * 0.9 }).then(h => {
        if (myTok !== sceneToken) return;
        h.position.set(centerX - totalLen * 0.40 + hx, -0.2, -18 - (Math.abs(hx) % 3) * 1.8);
        h.rotation.y = (hx * 0.4) % (Math.PI * 2);
        worldGrp.add(h);
      }).catch(() => {}));
    }

    // Real GLB midground landmarks (trees, rocks, towers, banners, barrels, crates, torches, chests)
    const startX = isMenu ? -16 : -5;
    const endX = isMenu ? 18 : length + 4;
    const step = isMenu ? 5.8 : (flatRoad ? 7.8 : 6.4);
    let idx = 0;
    for (let lx = startX; lx < endX; lx += step, idx++) {
      if (isMenu && Math.abs(lx) < 4.8) continue;
      const phase = idx;
      const pName = a.props[phase % a.props.length];
      const isBanner = pName.startsWith('banner_');
      const pz = (isBanner ? -8.6 : flatRoad ? -7.2 : -5.6) - (idx % 3) * 1.9;
      const isTree = pName.startsWith('trees_');
      const isTower = pName.startsWith('tower_') || pName.startsWith('wall_');
      const scVal = isTree ? 1.8 + (idx % 3) * 0.35 : isTower ? 1.85 : isBanner ? 0.62 : pName.startsWith('rock_') ? 2.1 + (idx % 2) * 0.7 : 0.95;
      const tint = (a.turf === 'autumn' && isTree) ? 0xd97706 : (a.turf === 'snow' && isTree) ? 0xdbeafe : null;
      placeTasks.push(AST.createProp(pName, { scale: scVal, tint, tintStrength: 0.42 }).then(obj => {
        if (myTok !== sceneToken) return;
        obj.position.set(lx, 0, pz);
        obj.rotation.y = isBanner ? 0 : (((phase * 1.3) % Math.PI) - Math.PI / 2);
        worldGrp.add(obj);
        if (isTree) animTrees.push({ obj, baseZ: obj.rotation.z, phase });
        if (pName === 'torch_lit' && (a.time === 'night' || a.time === 'sunset') && animTorches.length < 4) {
          const lt = new THREE.PointLight(0xffa94d, a.time === 'night' ? 2.8 : 1.5, 11);
          lt.position.set(0, 1.8, 0);
          obj.add(lt);
          animTorches.push(lt);
        }
      }).catch(() => {}));
    }

    // Real GLB drifting clouds
    for (let i = 0; i < 6; i++) {
      const cName = i % 2 === 0 ? 'cloud_big' : 'cloud_small';
      placeTasks.push(AST.createProp(cName, { scale: 2.6 + (i % 3) * 0.6, cast: false, receive: false, ground: false, tint: a.time === 'night' ? 0x334155 : null }).then(cl => {
        if (myTok !== sceneToken) return;
        cl.position.set(centerX + (i - 2.5) * 14, 12.5 + (i % 3) * 2.1, -22 - (i % 2) * 6);
        worldGrp.add(cl);
        animClouds.push(cl);
      }).catch(() => {}));
    }

    // Real animated wildlife: Horse.glb grazing near steppe camp + Stork.glb soaring overhead
    const horseCount = isMenu ? 1 : 2;
    for (let i = 0; i < horseCount; i++) {
      placeTasks.push(AST.createAnimal('Horse', 0.011, i === 0 ? 0x7c4a24 : 0x3f2e24).then(hr => {
        if (myTok !== sceneToken) return;
        hr.root.position.set(isMenu ? -3.6 : 10 + i * 22, 0, -6.2 - i * 1.4);
        hr.root.rotation.y = i % 2 === 0 ? Math.PI * 0.48 : -Math.PI * 0.48;
        worldGrp.add(hr.root);
        animAnimals.push({ ...hr, kind: 'horse', phase: i * 2.2 });
      }).catch(() => {}));
    }
    for (let i = 0; i < (isMenu ? 2 : 3); i++) {
      placeTasks.push(AST.createAnimal('Stork', 0.022).then(bd => {
        if (myTok !== sceneToken) return;
        bd.root.position.set(centerX + (i - 1) * 10, 8.2 + i * 1.3, -10 - i * 2);
        bd.baseX = bd.root.position.x;
        bd.phase = i * 2.1;
        worldGrp.add(bd.root);
        animAnimals.push({ ...bd, kind: 'bird' });
      }).catch(() => {}));
    }

    // Real GLB Finish Gate (twin golden towers + glowing finish portal)
    if (!isMenu) {
      const gateGrp = new THREE.Group();
      gateGrp.position.set(length, 0, 0);
      const portal = new THREE.Mesh(
        new THREE.PlaneGeometry(6.8, 5.2),
        new THREE.MeshBasicMaterial({ color: 0xfde047, map: softGlowTex, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      portal.position.set(0, 2.6, 0);
      portal.rotation.y = Math.PI / 2;
      portal.userData.disposable = true;
      gateGrp.add(portal);
      worldGrp.add(gateGrp);
      placeTasks.push(Promise.all([
        AST.createProp('tower_gold', { scale: 2.2 }),
        AST.createProp('tower_gold', { scale: 2.2 })
      ]).then(([t1, t2]) => {
        if (myTok !== sceneToken) return;
        t1.position.set(0, 0, -4.6); t2.position.set(0, 0, 4.6);
        gateGrp.add(t1, t2);
      }).catch(() => {}));
    }

    await Promise.all(placeTasks);
  }

  // ===========================================================================
  //  CINEMATIC 3D HERO SELECT PEDESTAL
  // ===========================================================================
  let menuRig = null, menuSpin = -.3, menuDrag = false, menuLastX = 0, releaseTime = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('.car-arrows');
  async function rebuildMenuHero() {
    const myTok = ++menuToken;
    clearGroup(menuGrp);
    menuRig = null;
    menuSpin = -.42;
    releaseTime = 0;
    const h = curHero();
    // Carved stone/gold ring pedestal (real GLB pillar base accent + glowing gold ring)
    const pedPBR = AST.loadPBRSet('assets/textures/pbr/rocky_terrain_02', 2, 1);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.82, 0.28, 32),
      new THREE.MeshStandardMaterial({ ...pedPBR, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.75, metalness: 0.25 })
    );
    base.position.y = 0.14; base.receiveShadow = true; base.castShadow = true; base.userData.disposable = true;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.028, 8, 64),
      new THREE.MeshStandardMaterial({ color: h.glow, metalness: 0.9, roughness: 0.2, emissive: h.glow, emissiveIntensity: 0.35 })
    );
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.29; rim.userData.disposable = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.70,1.76,.056,64,1,true),
      new THREE.MeshStandardMaterial({color:0xd89a46, metalness:.64, roughness:.37}));
    band.position.y = .145;
    band.userData.disposable = true;
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(5.8,5.8),
      new THREE.MeshBasicMaterial({map:softGlowTex, color:0x071520, transparent:true, opacity:.88, depthWrite:false}));
    shade.rotation.x = -Math.PI/2;
    shade.position.y = .008;
    shade.userData.disposable = true;
    menuGrp.add(shade, base, band, rim);

    const rig = await AST.createCharacter({ ...h, auraColor: h.glow });
    if (myTok !== menuToken) return;
    rig.root.position.set(0, 0.28, 0);
    menuGrp.add(rig.root);
    menuRig = rig;
    rig.root.rotation.y = menuSpin;
  }

  // ===========================================================================
  //  GAMEPLAY STATE (COMBAT, 20 ENEMY AI TYPES, VFX & CINEMATIC CAMERAS)
  // ===========================================================================
  let player = null, enemies = [], projectiles = [], particles = [], floatTexts = [], pickups = [];
  let spawnCd = 0, levelLen = 52, time = 0, camX = 0, camZ = 10, camY = 4, shake = 0, hitstop = 0;
  let camMode = 'menu', camTimer = 0, critZoom = 0, victoryOrbit = 0;
  let runCoins = 0, runKills = 0, maxCombo = 0, boss = null, bossSpawned = false;
  const joy = { active: false, id: null, x: 0, y: 0 };
  const keys = {};

  function findNearestEnemy(maxDist) {
    if (!player) return null;
    let best = null, bestD = maxDist;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - player.x, (e.z - player.z) * 1.15);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  function spawnHealOrb(x, z) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softGlowTex, color: 0x34d399, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    m.scale.set(0.85, 0.85, 1); m.position.set(x, 0.65, z);
    vfxGrp.add(m);
    pickups.push({ m, x, z, phase: Math.random() * 6, life: 12 });
  }

  function spawnSpark(x, y, z, col, count = 12, spd = 5) {
    if (state.gfx === 'LOW') count = Math.ceil(count / 2);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softGlowTex, color: col, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      const sz = 0.22 + Math.random() * 0.28;
      m.scale.set(sz, sz, 1); m.position.set(x, y, z);
      vfxGrp.add(m);
      particles.push({ m, vx: (Math.random() - 0.5) * spd * 1.8, vy: 1.5 + Math.random() * spd, vz: (Math.random() - 0.5) * spd, life: 0.45 + Math.random() * 0.25, maxLife: 0.65 });
    }
  }

  function spawnDust(x, z) {
    if (state.gfx === 'LOW') return;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTex, color: 0xe7d3b3, transparent: true, opacity: 0.45, depthWrite: false }));
    m.scale.set(0.55, 0.55, 1); m.position.set(x, 0.16, z);
    vfxGrp.add(m);
    particles.push({ m, vx: (Math.random() - 0.5) * 0.8, vy: 0.7, vz: (Math.random() - 0.5) * 0.6, life: 0.42, maxLife: 0.42, grow: 1.4 });
  }

  function addFloatText(x, y, z, text, color = '#fde047', big = false) {
    floatTexts.push({ x, y, z, text, color, big, life: 0.92 });
  }

  async function spawnEnemy(enemyId = null, isBoss = false) {
    const myTok = sceneToken;
    const a = curArena(), lvl = state.selectedLvl;
    const id = enemyId || (isBoss ? (a.boss || 'boss_overlord') : a.enemyPool[Math.floor(Math.random() * a.enemyPool.length)]);
    const spec = ENEMY_MAP[id] || ENEMIES[0];
    const side = isBoss ? 11.5 : (Math.random() < 0.22 ? -9.5 : 11.5);
    const z = isBoss ? 0 : (Math.random() - 0.5) * 4.4;
    const mult = 1 + (lvl - 1) * 0.14;
    const hp = Math.round(spec.hp * mult), dmg = Math.round(spec.dmg * (1 + (lvl - 1) * 0.08));

    const rig = await AST.createCharacter({ ...spec, auraColor: isBoss ? 0xef4444 : spec.category === 'fantasy' ? 0xa855f7 : null });
    if (myTok !== sceneToken || (state.screen !== 'play' && state.screen !== 'intro')) return;
    rig.root.position.set((player?.x || 0) + side, 0, z);
    entityGrp.add(rig.root);
    spawnSpark(rig.root.position.x, 1.0, z, isBoss ? 0xef4444 : 0x38bdf8, isBoss ? 22 : 10, 4);

    const e = {
      spec, rig, isBoss, x: rig.root.position.x, z, face: side > 0 ? -1 : 1,
      hp, maxHp: hp, spd: spec.spd, dmg, atkCd: 0.6, aiCd: 0, telegraph: null,
      state: 'move', stateTimer: 0, flankSign: Math.random() < 0.5 ? 1 : -1,
      phase: Math.random() * 6, dead: false, deathTimer: 0, flash: 0
    };
    enemies.push(e);
    if (isBoss) {
      boss = e; bossSpawned = true;
      document.getElementById('bossBar').classList.remove('hidden');
      document.getElementById('bossName').textContent = spec.name.toUpperCase();
      camMode = 'boss'; camTimer = 1.6;
      addFloatText(e.x, 3.2, e.z, t('bossIncoming'), '#fca5a5', true);
    }
  }

  function damageEnemy(e, amt, kb, label = '') {
    if (e.dead) return;
    // Block AI reduces incoming frontal damage
    if (e.state === 'block' && !label.includes(t('ultWord'))) {
      amt = Math.max(1, Math.round(amt * 0.35));
      label = t('blocked');
    }
    e.hp -= amt; e.flash = 0.14;
    e.rig.flash(true);
    e.x += (e.x >= player.x ? 1 : -1) * kb * (e.isBoss ? 0.25 : 1);
    addFloatText(e.x, 2.35 * (e.spec.scale || 1), e.z, label || `-${amt}`, label ? '#fde047' : '#fef08a', !!label);
    spawnSpark(e.x, 1.25, e.z, label ? 0xfde047 : 0xfb923c, label ? 16 : 8, 5.5);

    if (e.hp <= 0) {
      e.dead = true; e.deathTimer = 0.9;
      if (e.telegraph) { vfxGrp.remove(e.telegraph); e.telegraph = null; }
      e.rig.anim.play(['Death_A', 'Death_B'], { once: true, clamp: true, fade: 0.1 });
      runKills++;
      runCoins += e.spec.coin + state.selectedLvl * 2;
      player.ult = Math.min(100, player.ult + (e.isBoss ? 48 : 16));
      spawnSpark(e.x, 1.1, e.z, e.isBoss ? 0xfde047 : 0xc084fc, e.isBoss ? 28 : 14, 7);
      if (e.isBoss || (player.hp < player.maxHp * 0.78 && (runKills % 4 === 0 || Math.random() < 0.25))) spawnHealOrb(e.x, e.z);
    } else if (e.state !== 'slam' && e.state !== 'block' && !e.isBoss) {
      e.rig.anim.play(['Hit_A', 'Hit_B'], { once: true, fade: 0.08 });
      e.stateTimer = 0.25; e.state = 'hurt';
    }
  }

  function doAttack(isAuto = false) {
    if (!player || state.screen !== 'play' || player.atkCd > 0) return;
    const h = curHero();
    // Smart auto-aim: turn toward nearest threatening enemy so smartphone taps & auto-attacks always connect
    const aim = findNearestEnemy(h.weaponType === 'bow' ? 10.5 : 3.6);
    if (aim && Math.abs(aim.x - player.x) > 0.12) player.face = aim.x >= player.x ? 1 : -1;
    player.combo = (player.combo % 3) + 1;
    if (player.combo > maxCombo) maxCombo = player.combo;
    player.comboTimer = 0.95;
    const fin = player.combo === 3;
    const isCrit = fin || Math.random() < 0.24;
    player.atkCd = fin ? 0.36 : 0.22;
    player.autoCd = time + (fin ? 0.44 : 0.28);
    if (!isAuto) SFX.slash(fin); else SFX.slash(false);

    // Real skeletal attack animation per weapon type & combo step!
    if (h.weaponType === 'bow') {
      player.rig.anim.play(['2H_Ranged_Shoot', '1H_Ranged_Shoot'], { once: true, fade: 0.08, speed: 1.4, force: true });
      SFX.bow();
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.85, 6),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      arrow.rotation.z = player.face > 0 ? -Math.PI / 2 : Math.PI / 2;
      arrow.position.set(player.x + player.face * 0.9, 1.35 + player.y, player.z);
      vfxGrp.add(arrow);
      projectiles.push({ m: arrow, x: arrow.position.x, z: player.z, vx: player.face * 19, dmg: Math.round(h.dmg * (isCrit ? 1.65 : 1)), crit: isCrit, enemyProj: false, life: 1.0 });
      return;
    } else if (h.weaponType === 'dual') {
      player.rig.anim.play(['Dualwield_Melee_Attack_Slice', 'Dualwield_Melee_Attack_Chop'], { once: true, fade: 0.08, speed: 1.35, force: true });
    } else if (h.weaponType === '2h') {
      const clips = [['2H_Melee_Attack_Slice'], ['2H_Melee_Attack_Chop'], ['2H_Melee_Attack_Spin']];
      player.rig.anim.play(clips[player.combo - 1], { once: true, fade: 0.08, speed: fin ? 1.15 : 1.35, force: true });
    } else {
      const clips = [['1H_Melee_Attack_Slice_Horizontal'], ['1H_Melee_Attack_Slice_Diagonal'], ['1H_Melee_Attack_Chop']];
      player.rig.anim.play(clips[player.combo - 1], { once: true, fade: 0.08, speed: fin ? 1.2 : 1.45, force: true });
    }

    const cb = document.getElementById('comboBadge');
    cb.textContent = fin ? t('smash') : `x${player.combo}`;
    cb.classList.remove('hidden');

    // Luminous additive slash trail arc
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(0.95, fin ? 2.1 : 1.55, 22, 1, -1.1, 2.2),
      new THREE.MeshBasicMaterial({ color: fin ? 0xfde047 : h.glow, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    arc.position.set(player.x + player.face * 0.95, 1.25 + player.y, player.z);
    arc.rotation.x = -Math.PI / 2 + 0.25;
    arc.rotation.z = player.face > 0 ? 0 : Math.PI;
    vfxGrp.add(arc);
    particles.push({ m: arc, vx: 0, vy: 0, vz: 0, life: 0.22, maxLife: 0.22, isArc: true });

    let hit = false;
    for (const e of enemies) {
      if (e.dead) continue;
      const dx = e.x - player.x, dz = Math.abs(e.z - player.z);
      if (Math.abs(dx) <= h.range + (e.isBoss ? 1.4 : 0.65) && dz < 2.0 && dx * player.face >= -1.0) {
        const dmg = Math.round(h.dmg * (fin ? 1.95 : isCrit ? 1.45 : 1));
        damageEnemy(e, dmg, fin ? 1.4 : 0.5, fin ? t('smash') : isCrit ? `${t('crit')} -${dmg}` : '');
        hit = true;
      }
    }
    if (hit) {
      SFX.hit(fin, isCrit);
      shake = Math.max(shake, fin ? 0.45 : 0.16);
      if (fin) { hitstop = 0.055; critZoom = 0.26; }
      else if (isCrit) critZoom = 0.14;
    }
  }

  function doJump() {
    if (player && player.y <= 0.01 && state.screen === 'play') {
      player.vy = 10.4; SFX.jump();
      player.rig.anim.play(['Jump_Full_Short', 'Jump_Start'], { once: true, fade: 0.08, speed: 1.2 });
      spawnDust(player.x, player.z);
    }
  }
  function doDodge() {
    if (!player || player.dodgeCd > 0 || state.screen !== 'play') return;
    player.dodgeCd = 0.85; player.invuln = 0.52; player.dodgeVel = player.face * 12.0;
    player.rig.anim.play(['Dodge_Forward', 'Dodge_Backward'], { once: true, fade: 0.06, speed: 1.35 });
    SFX.dodge(); spawnDust(player.x, player.z); spawnSpark(player.x, 0.4, player.z, 0xfde68a, 8, 3);
  }
  function doUlt() {
    if (!player || player.ult < 100 || state.screen !== 'play') return;
    player.poseUntil = time + .58;
    player.ult = 0; shake = 0.65; hitstop = 0.08; critZoom = 0.4; SFX.ult();
    const h = curHero();
    player.rig.anim.play(['2H_Melee_Attack_Spin', 'Spellcast_Long'], { once: true, fade: 0.08, speed: 1.2 });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.5, 40),
      new THREE.MeshBasicMaterial({ color: h.glow, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.set(player.x, 0.15, player.z);
    vfxGrp.add(ring);
    particles.push({ m: ring, vx: 0, vy: 0, vz: 0, life: 0.5, maxLife: 0.5, isWave: true });
    enemies.forEach(e => { if (!e.dead && Math.hypot(e.x - player.x, e.z - player.z) < 7.8) damageEnemy(e, Math.round(h.dmg * 3.0), 2.1, t('ultWord')); });
    spawnSpark(player.x, 1.3, player.z, h.glow, 28, 9);
  }

  // ===========================================================================
  //  UI & SCREEN FLOW
  // ===========================================================================
  function applyLang() {
    document.getElementById('langBtn').textContent = LANGS[langIdx].toUpperCase();
    document.getElementById('tTitle').textContent = t('title');
    document.documentElement.lang = ['ru','kk','en'][langIdx];
    document.getElementById('carPrev').setAttribute('aria-label', ['Предыдущий батыр','Алдыңғы батыр','Previous hero'][langIdx]);
    document.getElementById('carNext').setAttribute('aria-label', ['Следующий батыр','Келесі батыр','Next hero'][langIdx]);
    document.getElementById('setBtn').title = t('settings');
    document.getElementById('zoomBtn').title = ['Масштаб','Масштаб','Zoom'][langIdx];
    document.getElementById('tSpinHint').textContent = t('spinHint');
    document.getElementById('loadTxt').textContent = t('loading');
    document.getElementById('lblDmg').textContent = t('dmg');
    document.getElementById('lblHp').textContent = t('hp');
    document.getElementById('lblSpd').textContent = t('spd');
    document.getElementById('bioBtnText').textContent = t('bio');
    document.getElementById('freeCoinBtnText').textContent = t('freeCoins');
    updateArenaLabel();
    document.getElementById('atkLbl').textContent = t('combo');
    document.getElementById('jmpLbl').textContent = t('jump');
    document.getElementById('ddgLbl').textContent = t('dodge');
    document.getElementById('blkLbl').textContent = t('block');
    document.getElementById('ultLbl').textContent = t('ult');
    updateAutoBtn();
    updateHeroCard();
  }

  function updateAutoBtn() {
    const b = document.getElementById('autoBtn');
    const l = document.getElementById('autoLbl');
    if (b) b.classList.toggle('on', !!state.autoAtk);
    if (l) l.textContent = state.autoAtk ? t('autoOn') : t('autoOff');
  }

  function updateArenaLabel() {
    document.getElementById('playBtnText').textContent = t('fight');
    document.getElementById('arenaName').textContent = arenaName(curArena());
    document.getElementById('arenaLabel').textContent = t('levelWord') + ' ' + state.selectedLvl;
  }

  function updateHeroCard() {
    document.getElementById('heroCount').textContent = String(heroIdx + 1).padStart(2, '0') + ' / ' + HEROES.length;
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
    document.getElementById('upgBtnText').textContent = `${t('upg')} · ${upCost}`;
    document.getElementById('upgBtn').disabled = state.coins < upCost;
  }

  function renderLevels() {
    const box = document.getElementById('levelGrid');
    box.innerHTML = ARENAS.map(a => {
      const isBoss = !!a.boss, locked = a.id > state.unlockedLvl;
      return `<button class="lvl-btn ${isBoss ? 'boss' : ''} ${a.id === state.selectedLvl ? 'active' : ''}" data-l="${a.id}" ${locked ? 'disabled' : ''}>${isBoss ? '♛ ' : ''}${a.id}</button>`;
    }).join('');
    const active = box.querySelector('.active');
    if (active) box.scrollLeft = active.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft - box.clientWidth / 2 + active.offsetWidth / 2;
    box.querySelectorAll('.lvl-btn').forEach(b => b.onclick = () => {
      SFX.ui(); state.selectedLvl = +b.dataset.l;
      buildArena(curArena(), 52, true);
      renderLevels();
      updateArenaLabel();
    });
  }

  // Frame the actual area between the title, hero selectors and stats.
  // A shifted projection keeps the character centred without tilting the camera.
  function snapMenuCam() {
    if (state.screen !== 'menu') return;
    const rect = stage.getBoundingClientRect();
    const w = window.innerWidth, h = window.innerHeight;
    if (!rect.width || !rect.height) return;
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    camera.setViewOffset(w,h, w/2-x, h/2-y, w,h);
    const density = Math.min(rect.height / 3.95, rect.width / 4.45);
    const distance = 9;
    camera.zoom = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov/2)) * distance * density / h;
    const focus = state.zoomClose ? 1.9 : 1.46;
    if (state.zoomClose) camera.zoom *= 1.3;
    camera.position.set(0,focus+1.75,distance);
    camera.lookAt(0,focus,0);
    camera.updateProjectionMatrix();
    const crop = (w / h) / (1672 / 941);
    sunset.repeat.set(Math.min(1,crop), Math.min(1,1/crop));
    sunset.offset.set((1-sunset.repeat.x)*.435, (1-sunset.repeat.y)*.5);
  }
  if (window.ResizeObserver) new ResizeObserver(snapMenuCam).observe(stage);
  window.addEventListener('resize', snapMenuCam);

  function openMenu() {
    state.screen = 'menu'; camMode = 'menu';
    clearGroup(entityGrp); clearGroup(vfxGrp);
    enemies = []; projectiles = []; particles = []; floatTexts = []; pickups = []; boss = null; bossSpawned = false;
    ['gameHud','mapTag','progTrack','joystick','actBar','bossBar','comboBadge','endOverlay'].forEach(i => document.getElementById(i).classList.add('hidden'));
    document.getElementById('menuOverlay').classList.remove('hidden');
    menuGrp.visible = true;
    buildArena(curArena(), 52, true);
    rebuildMenuHero();
    renderLevels();
    applyLang();
    snapMenuCam();
    Ads.setBanner(true);
    SFX.playMusic('menu');
  }

  async function startLevel(lvl) {
    SFX.ensure(); SFX.ui();
    state.selectedLvl = lvl; state.screen = 'intro'; camMode = 'intro'; camTimer = 1.15;
    menuGrp.visible = false;
    menuDrag = false;
    camera.zoom = 1;
    camera.clearViewOffset();
    player = null;
    clearGroup(entityGrp); clearGroup(vfxGrp);
    enemies = []; projectiles = []; particles = []; floatTexts = []; pickups = []; boss = null; bossSpawned = false;
    levelLen = lvl <= 10 ? Math.round(40 + lvl * 4.5) : 46 + lvl * 5;
    document.getElementById('menuOverlay').classList.add('hidden');
    document.getElementById('endOverlay').classList.add('hidden');
    document.getElementById('lvlBadge').textContent = `${t('heroLvl')} ${lvl}`;
    document.getElementById('mapTag').textContent = arenaName(curArena());
    const mb = document.getElementById('muteBtn'); if (mb) mb.classList.toggle('muted', !SFX.prefs.music);
    updateAutoBtn();
    ['gameHud','mapTag','progTrack'].forEach(i => document.getElementById(i).classList.remove('hidden'));
    document.getElementById('bossBar').classList.add('hidden');

    const arenaReady = buildArena(curArena(), levelLen, false);
    const token = sceneToken;
    const h = curHero();
    const [rig] = await Promise.all([AST.createCharacter({ ...h, auraColor: h.glow }), arenaReady]);
    if (token !== sceneToken || state.screen !== 'intro') return;
    entityGrp.add(rig.root);
    player = { rig, x: 0, y: 0, z: 0, vy: 0, face: 1, hp: h.hp, maxHp: h.hp, atkCd: 0, combo: 0, comboTimer: 0, invuln: 0, dodgeCd: 0, dodgeVel: 0, block: false, ult: 0, moving: false, stepTimer: 0 };
    spawnCd = 0.8; runCoins = 0; runKills = 0; maxCombo = 0; camX = 1.4; shake = 0; hitstop = 0;
    const isLand = window.innerWidth > window.innerHeight * 1.18;
    camera.position.set(camX, isLand ? 4.1 : 4.7, isLand ? 10.6 : 13.8);
    camera.lookAt(camX, 1.2, -0.4);
    // Spawn initial 3 diverse foes immediately for instant action!
    const pool = curArena().enemyPool;
    spawnEnemy(pool[0]); spawnEnemy(pool[1 % pool.length]); spawnEnemy(pool[2 % pool.length]);
    Ads.setBanner(false);
    SFX.playMusic(curArena().boss ? 'boss' : 'battle');
    updateHud();
  }

  function finish(win) {
    state.screen = 'end'; camMode = win ? 'victory' : 'menu'; victoryOrbit = 0;
    Ads.onRunFinished();
    if (win) {
      SFX.win();
      player?.rig.anim.play(['Cheer'], { fade: 0.15 });
      spawnSpark(player.x, 1.8, player.z, 0xfde047, 36, 8);
    } else player?.rig.anim.play(['Death_A'], { once: true, clamp: true });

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
        player.hp = player.maxHp; player.invuln = 2.0; state.screen = 'play'; camMode = 'battle';
        player.rig.anim.play(['Idle'], { fade: 0.1 });
        document.getElementById('endOverlay').classList.add('hidden');
        ['joystick','actBar'].forEach(i => document.getElementById(i).classList.remove('hidden'));
        spawnSpark(player.x, 1.2, player.z, 0x4ade80, 20, 7);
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
    document.getElementById('ultBtn').style.setProperty('--charge', Math.floor(player.ult) + '%');
    document.getElementById('ultBtn').classList.toggle('ready', player.ult >= 100);
    if (boss && !boss.dead) {
      const bp = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
      document.getElementById('bossFill').style.width = bp + '%';
      document.getElementById('bossPct').textContent = bp + '%';
    } else document.getElementById('bossBar').classList.add('hidden');
  }

  // ===========================================================================
  //  MAIN SIMULATION LOOP (Living World + GLB AnimationMixers + Enemy AI)
  // ===========================================================================
  const fLayer = document.getElementById('floatLayer');
  let lastTs = performance.now();

  function animateWorld(dt) {
    animTrees.forEach(tr => { tr.obj.rotation.z = tr.baseZ + Math.sin(time * 1.4 + tr.phase) * 0.025; });
    animTorches.forEach((lt, i) => { lt.intensity = (curArena().time === 'night' ? 2.8 : 1.5) + Math.sin(time * 14 + i) * 0.45; });
    animClouds.forEach((c, i) => { c.position.x += dt * (0.45 + i * 0.08); if (c.position.x > 65) c.position.x = -25; });
    animAnimals.forEach(an => {
      if (an.anim) an.anim.update(dt);
      if (an.kind === 'bird') {
        const a = time * 0.42 + an.phase;
        an.root.position.x = an.baseX + Math.cos(a) * 6.5;
        an.root.position.z = -10 + Math.sin(a) * 4.2;
        an.root.rotation.y = -a + Math.PI / 2;
      }
    });
    if (animWater) animWater.position.y = 0.05 + Math.sin(time * 2.1) * 0.03;
    if (weatherPts) {
      const w = curArena().weather, arr = weatherPts.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        if (scene.background === sunset) {
          if (reducedMotion.matches) break;
          arr[i] += (.12 + .07 * Math.sin(time+i)) * dt;
          arr[i+1] += (.10 + .06 * Math.cos(time+i)) * dt;
          if (arr[i] > 6) arr[i] -= 12;
          if (arr[i+1] > 5) arr[i+1] -= 5;
          continue;
        }
        if (w === 'stars') break;
        if (w === 'snow' || w === 'rain' || w === 'leaves' || w === 'petals') {
          arr[i + 1] -= dt * (w === 'rain' ? 11 : w === 'snow' ? 2.1 : 1.4);
          arr[i] += Math.sin(time + i) * dt * 0.5;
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

  function updateEnemyAI(e, dt) {
    if (e.dead) {
      e.rig.anim.update(dt);
      if (e.flash > 0 && (e.flash -= dt) <= 0) e.rig.flash(false);
      e.deathTimer -= dt;
      if (e.deathTimer <= 0) { if (e.telegraph) vfxGrp.remove(e.telegraph); entityGrp.remove(e.rig.root); }
      return;
    }
    e.rig.anim.update(dt);
    if (e.rig.horseAnim) e.rig.horseAnim.update(dt);
    if (e.flash > 0) { e.flash -= dt; if (e.flash <= 0) e.rig.flash(false); }
    if (e.atkCd > 0) e.atkCd -= dt;
    if (e.stateTimer > 0) { e.stateTimer -= dt; if (e.stateTimer <= 0 && e.state !== 'slam') e.state = 'move'; }

    const dx = player.x - e.x, dz = player.z - e.z, dist = Math.hypot(dx, dz) || 1;
    e.face = dx >= 0 ? 1 : -1;
    e.rig.root.rotation.y = e.face > 0 ? Math.PI / 2 : -Math.PI / 2;
    e.rig.root.position.set(e.x, 0, e.z);
    if (e.rig.root.userData.aura) e.rig.root.userData.aura.rotation.z += dt * 0.9;

    if (e.state === 'hurt') return;

    // Ground telegraph heavy slam!
    if (e.state === 'slam') {
      if (e.stateTimer <= 0) {
        if (e.telegraph) { vfxGrp.remove(e.telegraph); e.telegraph = null; }
        e.state = 'move'; e.atkCd = 1.6;
        spawnSpark(e.x, 0.4, e.z, 0xf97316, 18, 6);
        shake = Math.max(shake, 0.35);
        if (dist < (e.isBoss ? 3.2 : 2.3) && player.y < 0.9 && player.invuln <= 0) {
          applyPlayerHit(e.dmg * 1.35);
        }
      }
      return;
    }

    const ai = e.spec.ai;
    let moveX = 0, moveZ = 0;

    if (ai === 'ranged') {
      if (dist < 4.5) { moveX = -dx / dist; moveZ = -dz / dist; }
      else if (dist > 8.0) { moveX = dx / dist; moveZ = dz / dist; }
      if (e.atkCd <= 0 && dist < 10.5) {
        e.atkCd = 2.1; e.poseUntil = time + .5; e.rig.anim.play(['2H_Ranged_Shoot', '1H_Ranged_Shoot'], { once: true, fade: 0.1 });
        const ar = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.78, 6), new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
        ar.rotation.z = e.face > 0 ? -Math.PI / 2 : Math.PI / 2;
        ar.position.set(e.x + e.face * 0.8, 1.3, e.z);
        vfxGrp.add(ar);
        projectiles.push({ m: ar, x: ar.position.x, z: e.z, vx: e.face * 10.5, dmg: e.dmg, enemyProj: true, life: 1.8 });
      }
    } else if (ai === 'block' && dist < 3.2 && player.atkCd > 0.05 && Math.random() < 0.04) {
      e.state = 'block'; e.stateTimer = 0.75; e.rig.anim.play(['Blocking', 'Block'], { fade: 0.1 });
    } else if (ai === 'dodge' && dist < 2.8 && player.atkCd > 0.08 && Math.random() < 0.045) {
      e.x -= e.face * 2.0; e.rig.anim.play(['Dodge_Backward'], { once: true, fade: 0.08 });
      e.state = 'hurt'; e.stateTimer = 0.25;
    } else if ((ai === 'slam' || ai === 'boss') && dist < (e.isBoss ? 3.4 : 2.5) && e.atkCd <= 0 && Math.random() < 0.35) {
      e.state = 'slam'; e.stateTimer = e.isBoss ? 0.85 : 0.95;
      e.rig.anim.play(['2H_Melee_Attack_Chop', '1H_Melee_Attack_Chop'], { once: true, fade: 0.1, speed: 0.75 });
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.3, e.isBoss ? 2.6 : 1.9, 28),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.set(e.x, 0.06, e.z);
      vfxGrp.add(ring); e.telegraph = ring;
      return;
    } else if (ai === 'rally' && e.atkCd <= 0 && enemies.length > 1 && Math.random() < 0.01) {
      e.atkCd = 3.0; e.poseUntil = time + .8; e.rig.anim.play(['Cheer', 'Spellcast_Raise'], { once: true });
      spawnSpark(e.x, 1.4, e.z, 0xfde047, 14, 4);
      enemies.forEach(al => { if (!al.dead && al !== e) al.spd = Math.min(al.spec.spd * 1.25, al.spd + 0.35); });
    } else {
      // Standard chase, flank, or cavalry charge
      const flankOffset = ai === 'flank' ? e.flankSign * (dist > 2.2 ? 1.5 : 0) : 0;
      const tdx = player.x - e.x, tdz = (player.z + flankOffset) - e.z, td = Math.hypot(tdx, tdz) || 1;
      const stopDist = ai === 'charge' ? 0.8 : (e.isBoss ? 2.1 : 1.45);
      if (td > stopDist) { moveX = tdx / td; moveZ = tdz / td; }
      if (dist < (e.isBoss ? 2.5 : 1.75) && e.atkCd <= 0 && player.y < 0.9) {
        e.atkCd = e.isBoss ? 1.05 : 1.2; e.poseUntil = time + .53;
        e.rig.anim.play(['1H_Melee_Attack_Slice_Horizontal', '2H_Melee_Attack_Slice', '1H_Melee_Attack_Chop'], { once: true, fade: 0.08 });
        applyPlayerHit(e.dmg);
      }
    }

    const posing = e.state === 'block' || time < (e.poseUntil || 0);
    if (Math.hypot(moveX, moveZ) > 0.05) {
      e.x += moveX * e.spd * dt;
      e.z = Math.max(-2.7, Math.min(2.7, e.z + moveZ * e.spd * 0.72 * dt));
      if (!posing) e.rig.anim.play(e.spd > 2.9 ? ['Running_A', 'Running_B'] : ['Walking_A', 'Walking_B'], { fade: 0.14 });
    } else if (!posing) {
      e.rig.anim.play(['Idle'], { fade: 0.18 });
    }
  }

  function applyPlayerHit(rawDmg) {
    if (state.screen !== 'play' || !player || player.invuln > 0) return;
    if (player.block) {
      player.hp -= Math.max(1, Math.round(rawDmg * 0.25));
      SFX.block(); spawnSpark(player.x + player.face * 0.6, 1.3, player.z, 0x7dd3fc, 10, 5);
      addFloatText(player.x, 2.3, player.z, t('blocked'), '#7dd3fc', true);
    } else {
      player.hp -= Math.round(rawDmg); player.invuln = 0.45; shake = 0.32; SFX.hurt();
      player.rig.anim.play(['Hit_A'], { once: true, fade: 0.08 });
      spawnSpark(player.x, 1.2, player.z, 0xe11d48, 10, 5);
      if (player.hp <= 0) { updateHud(); finish(false); }
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    time += dt;
    animateWorld(dt);

    if (state.screen === 'menu') {
      if (menuRig) {
        if (!menuDrag && time >= releaseTime && !reducedMotion.matches) {
          const delta = -.42 + .09*Math.sin(time*.8) - menuSpin;
          menuSpin += Math.atan2(Math.sin(delta),Math.cos(delta)) * Math.min(1, dt*3);
        }
        menuRig.root.rotation.y = menuSpin;
        menuRig.anim.update(dt);
      }
      fLayer.innerHTML = '';
    } else if (state.screen === 'intro' && player) {
      camTimer -= dt;
      player.rig.anim.update(dt);
      enemies.forEach(e => { e.rig.anim.update(dt); if (e.rig.horseAnim) e.rig.horseAnim.update(dt); });
      const p = 1 - Math.max(0, camTimer / 1.15);
      const isLand = window.innerWidth > window.innerHeight * 1.18;
      camera.position.set(-4 + p * 5.2, 5.2 - p * (isLand ? 1.7 : 1.1), 13.8 - p * (isLand ? 5.2 : 3.4));
      camera.lookAt(1.8 * p, 1.15, -0.4);
      if (camTimer <= 0) {
        state.screen = 'play'; camMode = 'battle';
        ['joystick','actBar'].forEach(i => document.getElementById(i).classList.remove('hidden'));
      }
    } else if (state.screen === 'play' && player) {
      if (hitstop > 0) hitstop -= dt;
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
          player.stepTimer -= dt;
          if (player.stepTimer <= 0 && player.y <= 0.02) { player.stepTimer = 0.26; spawnDust(player.x, player.z); }
        }
        if (player.x >= levelLen) finish(true);
        if (player.y > 0 || player.vy > 0) { player.vy -= 27 * dt; player.y += player.vy * dt; if (player.y <= 0) { player.y = 0; player.vy = 0; } }
        if (player.atkCd > 0) player.atkCd -= dt;
        if (player.dodgeCd > 0) player.dodgeCd -= dt;
        if (player.comboTimer > 0) player.comboTimer -= dt; else { player.combo = 0; document.getElementById('comboBadge').classList.add('hidden'); }
        if (player.invuln > 0) player.invuln -= dt;
        if (shake > 0.02) shake *= 0.84; else shake = 0;
        if (critZoom > 0) critZoom = Math.max(0, critZoom - dt);

        // Smart mobile Auto-Attack: smoothly engage nearest enemy in weapon reach when not blocking
        if (state.autoAtk && !player.block && player.atkCd <= 0 && time >= (player.autoCd || 0)) {
          const tgt = findNearestEnemy(h.weaponType === 'bow' ? 8.8 : (h.range + 0.35));
          if (tgt) doAttack(true);
        }

        // Bobbing emerald healing orbs (dropped by defeated enemies)
        pickups.forEach(pk => {
          pk.life -= dt; pk.phase += dt * 4;
          pk.m.position.y = 0.6 + Math.sin(pk.phase) * 0.16;
          if (Math.hypot(player.x - pk.x, player.z - pk.z) < 1.5) {
            const heal = Math.round(player.maxHp * 0.18);
            player.hp = Math.min(player.maxHp, player.hp + heal);
            addFloatText(player.x, 2.3, player.z, `+${heal} HP`, '#6ee7b7', true);
            spawnSpark(pk.x, 0.8, pk.z, 0x34d399, 12, 4);
            SFX.levelUp(); pk.life = 0;
          }
          if (pk.life <= 0) vfxGrp.remove(pk.m);
        });
        pickups = pickups.filter(pk => pk.life > 0);

        // Smooth player skeletal animation states
        player.rig.root.position.set(player.x, player.y, player.z);
        player.rig.root.rotation.y += ((player.face > 0 ? Math.PI / 2 : -Math.PI / 2) - player.rig.root.rotation.y) * Math.min(1, dt * 15);
        if (player.rig.root.userData.aura) player.rig.root.userData.aura.rotation.z += dt * 1.1;
        if (player.atkCd <= 0 && Math.abs(player.dodgeVel) < 0.5 && player.y <= 0.02 && time >= (player.poseUntil || 0)) {
          if (player.block) player.rig.anim.play(['Blocking', 'Block'], { fade: 0.1 });
          else if (player.moving) player.rig.anim.play(['Running_A', 'Running_B'], { fade: 0.12 });
          else player.rig.anim.play(['Idle'], { fade: 0.16 });
        }
        player.rig.anim.update(dt);

        // Wave spawning + Boss reveal
        spawnCd -= dt;
        const maxEn = state.gfx === 'LOW' ? 5 : 8;
        if (spawnCd <= 0 && enemies.filter(e => !e.dead).length < maxEn) {
          spawnEnemy(); spawnCd = Math.max(1.1, 2.2 - state.selectedLvl * 0.06);
        }
        if (curArena().boss && !bossSpawned && player.x >= levelLen * 0.68) spawnEnemy(curArena().boss, true);

        for (const e of enemies) updateEnemyAI(e, dt);
        enemies = enemies.filter(e => !(e.dead && e.deathTimer <= 0));
        if (boss && boss.dead) boss = null;

        // Arrows & projectiles
        projectiles.forEach(p => {
          p.x += p.vx * dt; p.m.position.x = p.x; p.life -= dt;
          if (p.enemyProj) {
            if (Math.abs(player.x - p.x) < 0.8 && Math.abs(player.z - p.z) < 1.1 && player.y < 1.0) {
              applyPlayerHit(p.dmg); p.life = 0;
            }
          } else {
            for (const e of enemies) {
              if (!e.dead && Math.abs(e.x - p.x) < 1.1 && Math.abs(e.z - p.z) < 1.4) {
                damageEnemy(e, p.dmg, 0.5, p.crit ? `${t('crit')} -${p.dmg}` : ''); p.life = 0; break;
              }
            }
          }
          if (p.life <= 0) vfxGrp.remove(p.m);
        });
        projectiles = projectiles.filter(p => p.life > 0);
      }

      // Dynamic cinematic combat camera + Boss reveal + Crit zoom
      const isLand = window.innerWidth > window.innerHeight * 1.18;
      if (camMode === 'boss' && boss && !boss.dead) {
        camTimer -= dt;
        camera.position.lerp(new THREE.Vector3(boss.x - 1.5, 3.2, isLand ? 6.5 : 8.5), Math.min(1, dt * 4.5));
        camera.lookAt(boss.x, 1.8, boss.z);
        if (camTimer <= 0) camMode = 'battle';
      } else {
        camX += ((player.x + player.face * 1.4) - camX) * Math.min(1, dt * 5.2);
        const zPull = critZoom > 0 ? -1.4 : 0;
        camZ = (isLand ? 10.6 : 13.8) + zPull;
        camY = isLand ? 4.1 : 4.7;
        camera.position.lerp(new THREE.Vector3(camX + (Math.random() - 0.5) * shake, camY, camZ), Math.min(1, dt * 7));
        camera.lookAt(camX, 1.2, -0.4);
      }
      sunLight.position.set(camX + 16, 24, 18);
      sunLight.target.position.set(camX, 0, 0);
      updateHud();
    } else if (state.screen === 'end' && player) {
      player.rig.anim.update(dt);
      if (camMode === 'victory') {
        victoryOrbit += dt * 0.55;
        camera.position.set(player.x + Math.cos(victoryOrbit) * 5.5, 2.7, player.z + Math.sin(victoryOrbit) * 5.5);
        camera.lookAt(player.x, 1.2, player.z);
      }
    }

    // Update particles & crisp projected floating texts
    particles.forEach(p => {
      p.life -= dt;
      const alpha = Math.max(0, p.life / (p.maxLife || 0.5));
      if (p.isWave) { p.m.scale.addScalar(dt * 12); p.m.material.opacity = alpha; }
      else if (p.isArc) { p.m.material.opacity = alpha; }
      else if (p.grow) { p.m.position.y += p.vy * dt; p.m.scale.addScalar(dt * p.grow); p.m.material.opacity = alpha * 0.5; }
      else { p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.vy -= 14 * dt; p.m.material.opacity = alpha; }
      if (p.life <= 0) vfxGrp.remove(p.m);
    });
    particles = particles.filter(p => p.life > 0);

    if (state.screen === 'play') {
      let html = '';
      floatTexts.forEach(ft => {
        ft.y += dt * 1.9; ft.life -= dt * 1.15;
        const v = new THREE.Vector3(ft.x, ft.y, ft.z).project(camera);
        if (v.z < 1 && ft.life > 0) {
          const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
          html += `<div class="ftxt ${ft.big ? 'big' : ''}" style="left:${sx}px;top:${sy}px;color:${ft.color};opacity:${Math.min(1, ft.life * 1.5)}">${ft.text}</div>`;
        }
      });
      floatTexts = floatTexts.filter(ft => ft.life > 0);
      fLayer.innerHTML = html;
    } else fLayer.innerHTML = '';

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  // ===========================================================================
  //  UI EVENTS & CONTROLS
  // ===========================================================================
  document.getElementById('carPrev').onclick = () => { SFX.ui(); heroIdx = (heroIdx - 1 + HEROES.length) % HEROES.length; persist(); rebuildMenuHero(); updateHeroCard(); };
  document.getElementById('carNext').onclick = () => { SFX.ui(); heroIdx = (heroIdx + 1) % HEROES.length; persist(); rebuildMenuHero(); updateHeroCard(); };
  document.getElementById('zoomBtn').onclick = () => { SFX.ui(); state.zoomClose = !state.zoomClose; snapMenuCam(); };
  document.getElementById('langBtn').onclick = () => { SFX.ui(); langIdx = (langIdx + 1) % LANGS.length; persist(); applyLang(); };
  document.getElementById('playBtn').onclick = () => startLevel(state.selectedLvl);
  document.getElementById('toMenuBtn').onclick = openMenu;
  document.getElementById('upgBtn').onclick = () => {
    const h = curHero(), lv = heroLv(h.id), cost = 60 + lv * 50;
    if (state.coins >= cost) { state.coins -= cost; state.heroUp[h.id] = lv + 1; persist(); SFX.levelUp(); updateHeroCard(); }
  };
  document.getElementById('freeCoinBtn').onclick = () => Ads.showRewarded('free_coins', () => { state.coins += 150; persist(); SFX.levelUp(); updateHeroCard(); });

  document.getElementById('bioBtn').onclick = () => {
    const h = curHero(), l = LANGS[langIdx];
    document.getElementById('bioTitle').textContent = h.name;
    document.getElementById('bioText').textContent = h.bio[l] || h.bio.ru;
    document.getElementById('bioNote').textContent = t('noteBio');
    document.getElementById('bioModal').classList.remove('hidden');
  };
  document.getElementById('closeBioBtn').onclick = () => document.getElementById('bioModal').classList.add('hidden');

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

  document.getElementById('atkBtn').addEventListener('pointerdown', e => { e.preventDefault(); doAttack(false); });
  document.getElementById('autoBtn').addEventListener('pointerdown', e => {
    e.preventDefault(); SFX.ui();
    state.autoAtk = !state.autoAtk; persist(); updateAutoBtn();
  });
  document.getElementById('muteBtn').addEventListener('pointerdown', e => {
    e.preventDefault();
    SFX.prefs.music = !SFX.prefs.music; persist();
    e.currentTarget.classList.toggle('muted', !SFX.prefs.music);
    if (!SFX.prefs.music) SFX.playMusic('none');
    else SFX.playMusic(curArena().boss ? 'boss' : 'battle');
  });
  document.getElementById('jmpBtn').addEventListener('pointerdown', e => { e.preventDefault(); doJump(); });
  document.getElementById('ddgBtn').addEventListener('pointerdown', e => { e.preventDefault(); doDodge(); });
  document.getElementById('ultBtn').addEventListener('pointerdown', e => { e.preventDefault(); doUlt(); });
  const blk = document.getElementById('blkBtn');
  blk.addEventListener('pointerdown', e => { e.preventDefault(); if (player) player.block = true; });
  ['pointerup','pointercancel','pointerleave'].forEach(ev => blk.addEventListener(ev, () => { if (player) player.block = false; }));

  canvas.addEventListener('pointerdown', e => { SFX.ensure(); if (state.screen === 'menu') { menuDrag = true; menuLastX = e.clientX; } });
  window.addEventListener('pointermove', e => { if (menuDrag && state.screen === 'menu') { menuSpin += (e.clientX - menuLastX) * 0.014; menuLastX = e.clientX; } });
  function releaseHero() {
    if (menuDrag) releaseTime = time + 3;
    menuDrag = false;
  }
  window.addEventListener('pointerup', releaseHero);
  window.addEventListener('pointercancel', releaseHero);

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (state.screen === 'play') {
      if (e.code === 'Space') doJump();
      if (e.code === 'KeyJ' || e.code === 'Enter') doAttack(false);
      if (e.code === 'KeyK') doDodge();
      if (e.code === 'ShiftLeft' || e.code === 'KeyL') { if (player) player.block = true; }
      if (e.code === 'KeyE') doUlt();
      if (e.code === 'KeyQ') { state.autoAtk = !state.autoAtk; persist(); updateAutoBtn(); }
    }
  });
  window.addEventListener('keyup', e => {
    keys[e.code] = false;
    if (e.code === 'ShiftLeft' || e.code === 'KeyL') { if (player) player.block = false; }
  });

  (() => {
    const base = document.getElementById('joyBase'), knob = document.getElementById('joyKnob'), MAX = 48;
    const move = e => {
      const r = base.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > MAX) { dx = dx / d * MAX; dy = dy / d * MAX; }
      joy.x = d < 4 ? 0 : dx / MAX;
      joy.y = d < 4 ? 0 : dy / MAX;
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    };
    const end = e => { if (joy.id !== e.pointerId) return; joy.active = false; joy.id = null; joy.x = 0; joy.y = 0; knob.style.transform = 'translate(-50%, -50%)'; };
    base.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SFX.ensure(); joy.active = true; joy.id = e.pointerId; try { base.setPointerCapture(e.pointerId); } catch (_) {} move(e); });
    base.addEventListener('pointermove', e => { if (joy.active && e.pointerId === joy.id) { e.preventDefault(); move(e); } });
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); base.addEventListener('lostpointercapture', end);
  })();

  // Boot: preload Stage 1 critical GLB bundle with live progress bar, then enter 3D Hero Select!
  async function boot() {
    applyLang();
    const fill = document.getElementById('loadFill');
    const h = curHero();
    const critical = [
      h.model,
      'assets/models/heroes/Rogue.glb',
      'assets/models/heroes/Rogue_Hooded.glb',
      'assets/models/environment/mountain_A_grass_trees.glb',
      'assets/models/environment/hills_A_trees.glb',
      'assets/models/environment/trees_A_large.glb',
      'assets/models/environment/rock_single_A.glb',
      'assets/models/animals/Horse.glb',
      'assets/models/animals/Stork.glb'
    ];
    await AST.preloadBatch(critical, p => { if (fill) fill.style.width = `${Math.round(12 + p * 88)}%`; });
    document.getElementById('loadOverlay').classList.add('hidden');
    openMenu();
    requestAnimationFrame(loop);
  }
  boot();
})();

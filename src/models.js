// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Sculpted Smooth PBR 3D Models (Heroes, Monsters, World)
//  Uses LatheGeometry, ExtrudeGeometry (beveled), TubeGeometry & Vertex Sculpting
// =============================================================================
window.DALA_MODELS = (() => {
  const TEX = window.DALA_TEX;

  function toHexStr(c) { return '#' + c.toString(16).padStart(6, '0'); }
  function castShadowAll(obj) {
    obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return obj;
  }

  // Build organic lathe profile from [r, y] points
  function lathe(pts, seg = 18) {
    const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y));
    const g = new THREE.LatheGeometry(vecs, seg);
    g.computeVertexNormals();
    return g;
  }

  // Build curved beveled Kazakh sabre (Қылыш) via ExtrudeGeometry!
  function buildSabreGeo(len = 1.52) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.045);
    shape.quadraticCurveTo(len * 0.55, -0.055, len * 0.92, 0.17);
    shape.lineTo(len, 0.30);
    shape.quadraticCurveTo(len * 0.62, 0.08, 0, 0.045);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.01, bevelSegments: 2 });
    geo.translate(0, 0, -0.016);
    geo.computeVertexNormals();
    return geo;
  }

  // Build crescent Kazakh battle-axe head (Айбалта)
  function buildAxeGeo() {
    const s = new THREE.Shape();
    s.moveTo(0, -0.10);
    s.quadraticCurveTo(0.24, -0.14, 0.42, -0.34);
    s.quadraticCurveTo(0.56, 0.0, 0.42, 0.34);
    s.quadraticCurveTo(0.24, 0.14, 0, 0.10);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 2 });
    g.translate(0, 0, -0.02);
    g.computeVertexNormals();
    return g;
  }

  // Create sculpted weapon mesh by type & rarity level (tier 1..5 adds gold trim & gems!)
  function createWeapon(type, hero, tier = 1) {
    const grp = new THREE.Group();
    const damascus = TEX.getDamascus();
    const steelMat = new THREE.MeshStandardMaterial({
      color: tier >= 4 ? 0xf8fafc : 0xe2e8f0, map: damascus,
      metalness: 0.92, roughness: tier >= 3 ? 0.16 : 0.25
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: tier >= 5 ? 0xffe066 : hero.trim,
      metalness: 0.92, roughness: 0.18,
      emissive: tier >= 4 ? hero.glow : 0x000000, emissiveIntensity: tier >= 5 ? 0.35 : tier >= 4 ? 0.18 : 0
    });
    const woodMat = new THREE.MeshStandardMaterial({ map: TEX.getWood('#5c3416'), roughness: 0.72, metalness: 0.05 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2110, roughness: 0.8 });

    if (type === 'sword' || type === 'shield' || type === 'twin') {
      // Hilt + pommel + S-crossguard + curved damascus sabre
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.26, 10), leatherMat);
      grip.rotation.z = Math.PI / 2; grip.position.x = -0.10; grp.add(grip);
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), goldMat);
      pommel.position.x = -0.24; grp.add(pommel);
      const guard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 12, Math.PI), goldMat);
      guard.rotation.z = -Math.PI / 2; guard.position.x = 0.03; grp.add(guard);
      const blade = new THREE.Mesh(buildSabreGeo(1.48 + tier * 0.04), steelMat);
      blade.position.x = 0.04; grp.add(blade);
      if (tier >= 3) {
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), new THREE.MeshStandardMaterial({ color: hero.glow, emissive: hero.glow, emissiveIntensity: 0.7, roughness: 0.1 }));
        gem.position.set(0.03, 0, 0.045); grp.add(gem);
      }
      grp.rotation.y = -Math.PI / 2;
      grp.rotation.z = 0.18;
    } else if (type === 'spear') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 3.0, 10), woodMat);
      shaft.position.y = 0.55; grp.add(shaft);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.18, 12), goldMat);
      collar.position.y = 2.02; grp.add(collar);
      const tip = new THREE.Mesh(lathe([[0.004, 0], [0.095, 0.10], [0.065, 0.34], [0.004, 0.68]], 8), steelMat);
      tip.position.y = 2.08; grp.add(tip);
      // Fluttering horsetail tassel (шашақ)
      const tuft = new THREE.Mesh(lathe([[0.02, 0], [0.11, -0.15], [0.07, -0.45], [0.01, -0.62]], 10), new THREE.MeshStandardMaterial({ color: hero.plume, roughness: 0.85 }));
      tuft.position.set(0, 1.92, 0.04); grp.add(tuft);
      grp.rotation.x = Math.PI / 2;
    } else if (type === 'mace') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.38, 10), woodMat);
      shaft.position.y = 0.45; grp.add(shaft);
      const head = new THREE.Mesh(lathe([[0.06, -0.18], [0.22, -0.06], [0.24, 0.04], [0.18, 0.16], [0.06, 0.22]], 12), goldMat);
      head.position.y = 1.15; grp.add(head);
      // 6 sculpted flanges / spikes around war mace
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), steelMat);
        fin.position.set(Math.cos(a) * 0.22, 1.15, Math.sin(a) * 0.22);
        fin.rotation.z = -Math.cos(a) * Math.PI / 2;
        fin.rotation.x = Math.sin(a) * Math.PI / 2;
        grp.add(fin);
      }
      const spikeTop = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 8), steelMat);
      spikeTop.position.y = 1.44; grp.add(spikeTop);
      grp.rotation.x = Math.PI / 2;
    } else if (type === 'axe') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.72, 10), woodMat);
      shaft.position.y = 0.56; grp.add(shaft);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.20, 10), goldMat);
      collar.position.y = 1.24; grp.add(collar);
      const blade = new THREE.Mesh(buildAxeGeo(), steelMat);
      blade.position.set(0.02, 1.24, 0); grp.add(blade);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 6), goldMat);
      spike.rotation.z = Math.PI / 2; spike.position.set(-0.14, 1.24, 0); grp.add(spike);
      grp.rotation.x = Math.PI / 2;
    } else if (type === 'bow') {
      // Sculpted recurve composite steppe bow along CatmullRomCurve3!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.78, -0.18),
        new THREE.Vector3(0, -0.58, -0.02),
        new THREE.Vector3(0, -0.26, 0.14),
        new THREE.Vector3(0, 0.0, 0.12),
        new THREE.Vector3(0, 0.26, 0.14),
        new THREE.Vector3(0, 0.58, -0.02),
        new THREE.Vector3(0, 0.78, -0.18)
      ]);
      const limb = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.034, 8, false), woodMat);
      grp.add(limb);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 10), goldMat);
      grip.position.set(0, 0, 0.12); grp.add(grip);
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.56, 4), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      string.position.set(0, 0, -0.18); grp.add(string);
    }

    return castShadowAll(grp);
  }

  // Create ornate Kazakh round bossed shield (Қалқан)
  function createShield(hero, tier = 1) {
    const grp = new THREE.Group();
    const dome = new THREE.Mesh(lathe([[0.005, 0.16], [0.18, 0.13], [0.42, 0.06], [0.50, 0.0]], 20),
      new THREE.MeshStandardMaterial({ color: hero.armor, map: TEX.getLamellar(toHexStr(hero.armor), toHexStr(hero.trim)).map, roughness: 0.42, metalness: 0.5 }));
    dome.rotation.x = Math.PI / 2; grp.add(dome);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.036, 8, 24),
      new THREE.MeshStandardMaterial({ color: hero.trim, metalness: 0.92, roughness: 0.2 }));
    grp.add(rim);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10),
      new THREE.MeshStandardMaterial({ color: tier >= 4 ? 0xffe066 : hero.trim, metalness: 0.95, roughness: 0.16 }));
    boss.position.z = 0.13; boss.scale.set(1, 1, 0.65); grp.add(boss);
    return castShadowAll(grp);
  }

  // ===========================================================================
  //  FULL HIERARCHICAL SMOOTH 3D BATYR RIG (All 10 Heroes Visually Unique!)
  // ===========================================================================
  function createBatyrRig(hero, upgradeLv = 1) {
    const tier = Math.min(5, 1 + Math.floor((upgradeLv - 1) / 2));
    const bulk = hero.bulk || 1;
    const hScale = hero.height || 1;

    const root = new THREE.Group();
    root.scale.setScalar(hScale);

    // PBR Materials
    const lam = TEX.getLamellar(toHexStr(hero.armor), toHexStr(hero.trim));
    const mail = TEX.getChainmail();
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, map: lam.map, bumpMap: lam.bumpMap, bumpScale: 0.05,
      metalness: 0.62, roughness: 0.36
    });
    const mailMat = new THREE.MeshStandardMaterial({
      color: hero.metal, map: mail.map, bumpMap: mail.bumpMap, bumpScale: 0.04,
      metalness: 0.85, roughness: 0.32
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: tier >= 5 ? 0xffe46b : hero.trim, metalness: 0.92, roughness: 0.20,
      emissive: tier >= 4 ? hero.glow : 0x000000, emissiveIntensity: tier >= 5 ? 0.22 : tier >= 4 ? 0.1 : 0
    });
    const clothMat = new THREE.MeshStandardMaterial({ color: hero.cloth, roughness: 0.88, metalness: 0.04 });
    const capeMat = new THREE.MeshStandardMaterial({ color: hero.cape, roughness: 0.82, metalness: 0.05, side: THREE.DoubleSide });
    const skinMat = new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.62, metalness: 0.02 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2110, roughness: 0.72, metalness: 0.08 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.88 });
    const plumeMat = new THREE.MeshStandardMaterial({ color: hero.plume, roughness: 0.78 });
    const metalMat = new THREE.MeshStandardMaterial({ color: hero.metal, metalness: 0.92, roughness: 0.20 });

    // Pelvis pivot (breathing & weight shift)
    const pelvis = new THREE.Group();
    pelvis.position.y = 0.96;
    root.add(pelvis);

    // Legs (smooth muscular thighs, knees, armored greaves, curved Kazakh boots)
    const legL = new THREE.Group(); legL.position.set(-0.18 * bulk, 0, 0);
    const legR = new THREE.Group(); legR.position.set( 0.18 * bulk, 0, 0);
    pelvis.add(legL, legR);
    [legL, legR].forEach(leg => {
      const thigh = new THREE.Mesh(lathe([[0.10, -0.44], [0.145, -0.22], [0.16, 0.0]], 14), clothMat);
      leg.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.44; leg.add(knee);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), trimMat);
      kneeCap.position.z = 0.03; knee.add(kneeCap);
      const shin = new THREE.Mesh(lathe([[0.088, -0.44], [0.118, -0.18], [0.112, 0.0]], 14), mailMat);
      knee.add(shin);
      // Curved steppe boot
      const boot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), leatherMat);
      boot.scale.set(0.95, 0.65, 1.55); boot.position.set(0, -0.45, 0.08);
      knee.add(boot);
      leg.userData.knee = knee;
    });

    // Armored battle-skirt (белдемше)
    const skirt = new THREE.Mesh(lathe([[0.43 * bulk, -0.34], [0.37 * bulk, -0.10], [0.30 * bulk, 0.08]], 16), armorMat);
    skirt.position.y = -0.02; pelvis.add(skirt);
    // Belt (кісе белбеу) + gold buckle
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.32 * bulk, 0.052, 10, 20), leatherMat);
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.06; pelvis.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.07), trimMat);
    buckle.position.set(0, 0.06, 0.34 * bulk); pelvis.add(buckle);

    // Torso pivot
    const torsoGrp = new THREE.Group();
    torsoGrp.position.y = 0.08;
    pelvis.add(torsoGrp);
    const cuirass = new THREE.Mesh(lathe([
      [0.29 * bulk, 0.0], [0.33 * bulk, 0.22], [0.43 * bulk, 0.48], [0.44 * bulk, 0.66], [0.22 * bulk, 0.78]
    ], 18), armorMat);
    torsoGrp.add(cuirass);

    // Chest mirror medallion (шарайна) with gold frame & turquoise inlay
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.055, 20), trimMat);
    mirror.rotation.x = Math.PI / 2 - 0.08; mirror.position.set(0, 0.46, 0.465 * bulk); torsoGrp.add(mirror);
    const mirrorGem = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.062, 16),
      new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.22, metalness: 0.35, emissive: 0x0f766e, emissiveIntensity: 0.35 }));
    mirrorGem.rotation.x = Math.PI / 2 - 0.08; mirrorGem.position.set(0, 0.46, 0.47 * bulk); torsoGrp.add(mirrorGem);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23 * bulk, 0.045, 10, 18), trimMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 0.74; torsoGrp.add(collar);

    // Sculpted layered Pauldrons (wider at higher rarity!)
    const pScale = 1 + (tier - 1) * 0.05;
    [-1, 1].forEach(side => {
      const p = new THREE.Mesh(lathe([[0.24, -0.1], [0.25, 0.02], [0.16, 0.16], [0.02, 0.22]], 14), trimMat);
      p.position.set(side * 0.44 * bulk, 0.60, 0);
      p.rotation.z = -side * 0.42;
      p.scale.setScalar(pScale);
      torsoGrp.add(p);
    });

    // Multi-segment billowing 3D Cape (шапан)
    const capePivot = new THREE.Group();
    capePivot.position.set(0, 0.68, -0.32 * bulk);
    torsoGrp.add(capePivot);
    const capeSegs = [];
    let parentCp = capePivot;
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Group();
      const geo = new THREE.PlaneGeometry(0.66 + i * 0.12, 0.36, 4, 1);
      const mesh = new THREE.Mesh(geo, capeMat);
      mesh.position.y = -0.18;
      seg.add(mesh);
      parentCp.add(seg);
      capeSegs.push(seg);
      if (i < 3) {
        const next = new THREE.Group(); next.position.y = -0.34; seg.add(next); parentCp = next;
      }
    }

    // Neck & Sculpted Individual Face + Helmet (Дулыға)
    const headGrp = new THREE.Group();
    headGrp.position.set(0, 0.78, 0.02);
    torsoGrp.add(headGrp);

    // Chainmail neck aventail (бармица) draping onto shoulders
    const aventail = new THREE.Mesh(lathe([[0.28, -0.12], [0.22, 0.08], [0.20, 0.18]], 16), mailMat);
    aventail.position.set(0, 0.08, -0.05); headGrp.add(aventail);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.125, 0.18, 12), skinMat);
    neck.position.y = 0.08; headGrp.add(neck);

    const jawW = hero.face.jawW || 1;
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
    headMesh.scale.set(0.95 * jawW, 1.12, 0.96); headMesh.position.y = 0.28; headGrp.add(headMesh);

    // Eyes + blinking eyelids
    const eyelids = [];
    [-0.072, 0.072].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.2 }));
      eye.position.set(ex, 0.30, 0.185); headGrp.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), new THREE.MeshStandardMaterial({ color: 0x111827 }));
      pupil.position.set(ex, 0.30, 0.206); headGrp.add(pupil);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.029, 8, 6), skinMat);
      lid.position.set(ex, 0.312, 0.186); lid.scale.set(1.1, 0.1, 1.0); headGrp.add(lid);
      eyelids.push(lid);
      // Expressive brow
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.02 * hero.face.browThick, 0.025), hairMat);
      brow.position.set(ex, 0.345, 0.19); brow.rotation.z = ex > 0 ? -0.14 : 0.14; headGrp.add(brow);
    });
    // Sculpted nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 6), skinMat);
    nose.rotation.x = Math.PI * 0.42; nose.position.set(0, 0.265, 0.215); headGrp.add(nose);

    // Distinct Mustache & Beard per historical batyr
    if (hero.face.mustache) {
      [-0.055, 0.055].forEach(mx => {
        const m = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.018, 0.06, 4, 6) : new THREE.CylinderGeometry(0.016, 0.012, 0.08, 6), hairMat);
        m.rotation.z = mx > 0 ? -1.1 : 1.1; m.position.set(mx, 0.215, 0.195); headGrp.add(m);
      });
    }
    if (hero.face.beard === 'full') {
      const b = new THREE.Mesh(lathe([[0.04, -0.11], [0.14, -0.04], [0.17, 0.06]], 12), hairMat);
      b.position.set(0, 0.16, 0.09); b.scale.set(1.05, 1.0, 0.85); headGrp.add(b);
    } else if (hero.face.beard === 'pointed') {
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 10), hairMat);
      b.rotation.x = Math.PI + 0.2; b.position.set(0, 0.13, 0.14); headGrp.add(b);
    } else if (hero.face.beard === 'short') {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), hairMat);
      b.scale.set(1.15, 0.55, 0.85); b.position.set(0, 0.16, 0.13); headGrp.add(b);
    }

    // Authentic fluted Kazakh pointed helmet (Дулыға)
    const helmH = hero.face.helmStyle === 'tall' ? 1.24 : 1.0;
    const helm = new THREE.Mesh(lathe([
      [0.245, 0.0], [0.252, 0.09], [0.21, 0.22], [0.11, 0.36 * helmH], [0.032, 0.48 * helmH], [0.01, 0.58 * helmH]
    ], 18), metalMat);
    helm.position.y = 0.32; headGrp.add(helm);
    const helmBand = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 8, 20), trimMat);
    helmBand.rotation.x = Math.PI / 2; helmBand.position.y = 0.335; headGrp.add(helmBand);
    // Nose-guard
    const nasal = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.15, 0.025), trimMat);
    nasal.position.set(0, 0.295, 0.245); headGrp.add(nasal);
    if (hero.face.helmStyle === 'wing') {
      [-1, 1].forEach(side => {
        const w = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), trimMat);
        w.position.set(side * 0.25, 0.42, 0); w.rotation.z = -side * 0.55; headGrp.add(w);
      });
    } else if (hero.face.helmStyle === 'fur') {
      const fur = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.055, 8, 18), new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.96 }));
      fur.rotation.x = Math.PI / 2; fur.position.y = 0.33; headGrp.add(fur);
    }
    // Curved horsehair plume (жұқпа)
    const plumePivot = new THREE.Group();
    plumePivot.position.set(0, 0.32 + 0.54 * helmH, 0); headGrp.add(plumePivot);
    const plumeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.14, -0.10), new THREE.Vector3(0, 0.06, -0.28), new THREE.Vector3(0, -0.16, -0.36)
    ]);
    plumePivot.add(new THREE.Mesh(new THREE.TubeGeometry(plumeCurve, 12, 0.042, 8, false), plumeMat));

    // Arms (upper -> elbow -> forearm -> gauntlet -> weapon)
    const armL = new THREE.Group(); armL.position.set(-0.46 * bulk, 0.58, 0);
    const armR = new THREE.Group(); armR.position.set( 0.46 * bulk, 0.58, 0);
    torsoGrp.add(armL, armR);
    [armL, armR].forEach(a => {
      const upper = new THREE.Mesh(lathe([[0.095, -0.34], [0.125, -0.16], [0.12, 0.0]], 12), armorMat);
      a.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -0.34; a.add(elbow);
      const bracer = new THREE.Mesh(lathe([[0.078, -0.32], [0.10, -0.14], [0.10, 0.0]], 12), trimMat);
      elbow.add(bracer);
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), leatherMat);
      fist.position.y = -0.35; elbow.add(fist);
      a.userData.elbow = elbow;
    });

    // Attach hero's unique primary & off-hand weapons
    const mainWep = createWeapon(hero.weaponType, hero, tier);
    if (hero.weaponType === 'bow') {
      mainWep.position.set(0, -0.35, 0.12); armL.userData.elbow.add(mainWep);
      const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.55, 10), leatherMat);
      quiver.position.set(0.24, 0.48, -0.34); quiver.rotation.z = 0.42; torsoGrp.add(quiver);
    } else {
      mainWep.position.set(0, -0.36, 0.08); armR.userData.elbow.add(mainWep);
    }
    if (hero.weaponType === 'shield') {
      const sh = createShield(hero, tier);
      sh.position.set(-0.14, -0.18, 0.18); sh.rotation.y = -0.45; armL.userData.elbow.add(sh);
    } else if (hero.weaponType === 'twin') {
      const off = createWeapon('sword', hero, tier);
      off.position.set(0, -0.36, 0.08); armL.userData.elbow.add(off);
    } else if (hero.id === 'zhanibek') {
      const sh = createShield(hero, tier);
      sh.position.set(-0.14, -0.18, 0.18); sh.rotation.y = -0.45; armL.userData.elbow.add(sh);
    }

    // Subtle rarity ground aura ring on legendary/epic heroes
    let aura = null;
    if (hero.rarity === 'legendary' || hero.rarity === 'epic') {
      aura = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 32),
        new THREE.MeshBasicMaterial({ color: hero.glow, transparent: true, opacity: hero.rarity === 'legendary' ? 0.55 : 0.35, side: THREE.DoubleSide }));
      aura.rotation.x = -Math.PI / 2; aura.position.y = 0.03;
      root.add(aura);
    }

    castShadowAll(root);
    return {
      root, pelvis, torsoGrp, headGrp, legL, legR, armL, armR,
      capeSegs, plumePivot, eyelids, aura, mainWep, tier,
      flash(on) {
        torsoGrp.traverse(m => { if (m.isMesh && m.material && m.material.emissive && m.material.emissiveIntensity !== 0.7) { m.material.emissive.setHex(on ? 0xffe8c2 : (tier >= 4 && m.material === trimMat ? hero.glow : 0x000000)); m.material.emissiveIntensity = on ? 0.65 : (tier >= 5 && m.material === trimMat ? 0.22 : 0); } });
      }
    };
  }

  // ===========================================================================
  //  SMOOTH ANIMATED 3D FOLKLORE MONSTERS & WINGED AYDAHAR DRAGON BOSS
  // ===========================================================================
  function createEnemyRig(type) {
    const root = new THREE.Group();
    const parts = { root, type };

    if (type === 'dragon') {
      const scaleMat = new THREE.MeshStandardMaterial({ color: 0x8a1c1c, map: TEX.getLamellar('#991b1b', '#ea580c').map, roughness: 0.45, metalness: 0.25 });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6, transparent: true, opacity: 0.94, side: THREE.DoubleSide });
      const hornMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.6 });

      const body = new THREE.Group(); body.position.y = 2.15; root.add(body);
      const torso = new THREE.Mesh(lathe([[0.18, -1.4], [0.68, -0.65], [0.92, 0.1], [0.78, 0.85], [0.38, 1.35]], 14), scaleMat);
      torso.rotation.x = Math.PI / 2; body.add(torso);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), bellyMat);
      belly.scale.set(1.0, 0.55, 1.9); belly.position.set(0, -0.42, 0.05); body.add(belly);

      // Articulated flapping bat wings
      const buildWing = (side) => {
        const w = new THREE.Group(); w.position.set(side * 0.65, 0.35, 0.15);
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.quadraticCurveTo(side * 1.1, 1.2, side * 2.5, 0.8);
        s.lineTo(side * 2.1, -0.4);
        s.quadraticCurveTo(side * 1.4, 0.05, side * 1.0, -0.5);
        s.quadraticCurveTo(side * 0.5, -0.1, 0, -0.35);
        const geo = new THREE.ShapeGeometry(s);
        w.add(new THREE.Mesh(geo, wingMat));
        // Bone spar
        const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 2.5, 6), hornMat);
        spar.rotation.z = -side * 1.18; spar.position.set(side * 1.15, 0.48, 0.04); w.add(spar);
        return w;
      };
      parts.wingL = buildWing(-1); parts.wingR = buildWing(1);
      body.add(parts.wingL, parts.wingR);

      // Curved serpentine neck + horned skull + glowing jaw
      const neck = new THREE.Group(); neck.position.set(0, 0.5, 1.15); body.add(neck);
      const neckMesh = new THREE.Mesh(lathe([[0.38, 0], [0.34, 0.55], [0.28, 1.05]], 12), scaleMat);
      neckMesh.rotation.x = 0.45; neck.add(neckMesh);
      const head = new THREE.Group(); head.position.set(0, 0.92, 0.46); neck.add(head);
      const skull = new THREE.Mesh(lathe([[0.34, -0.3], [0.44, 0.05], [0.32, 0.42], [0.16, 0.82], [0.06, 0.98]], 10), scaleMat);
      skull.rotation.x = Math.PI / 2; head.add(skull);
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.72), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0xf97316, emissiveIntensity: 0.45 }));
      jaw.position.set(0, -0.18, 0.42); head.add(jaw);
      [-0.24, 0.24].forEach(hx => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 8), hornMat);
        h.position.set(hx, 0.36, -0.14); h.rotation.x = -0.8; h.rotation.z = hx > 0 ? -0.3 : 0.3; head.add(h);
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
        e.position.set(hx * 0.95, 0.16, 0.28); head.add(e);
      });
      parts.body = body; parts.head = head; parts.jaw = jaw;
      // Whipping tail
      parts.tail = [];
      let tp = body;
      for (let i = 0; i < 5; i++) {
        const tg = new THREE.Group(); tg.position.set(0, i === 0 ? -0.06 : 0, i === 0 ? -1.35 : -0.46);
        const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.32 - i * 0.05, 0.26 - i * 0.045, 0.56, 8), scaleMat);
        tm.rotation.x = Math.PI / 2; tg.add(tm); tp.add(tg); tp = tg; parts.tail.push(tg);
      }
      root.userData.parts = parts;
      return castShadowAll(root);
    }

    if (type === 'dau') {
      const skin = new THREE.MeshStandardMaterial({ color: 0x7c3318, roughness: 0.78 });
      const armor = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.7, metalness: 0.4 });
      const eye = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
      const body = new THREE.Group(); body.position.y = 1.48; root.add(body);
      const torso = new THREE.Mesh(lathe([[0.42, -0.5], [0.58, -0.05], [0.74, 0.35], [0.64, 0.62], [0.34, 0.75]], 14), skin);
      body.add(torso);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 16), armor);
      belt.rotation.x = Math.PI / 2; belt.position.y = -0.25; body.add(belt);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), skin);
      head.position.set(0, 0.94, 0.14); body.add(head);
      [-0.22, 0.22].forEach(hx => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.38, 8), new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.5 }));
        h.position.set(hx, 1.24, 0.10); h.rotation.z = hx > 0 ? -0.5 : 0.5; body.add(h);
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eye);
        e.position.set(hx * 0.55, 0.96, 0.44); body.add(e);
      });
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.95, 10), armor);
      legL.position.set(-0.34, 0.48, 0);
      const legR = legL.clone(); legR.position.x = 0.34;
      root.add(legL, legR);
      const armR = new THREE.Group(); armR.position.set(0.76, 0.36, 0.1);
      armR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.85, 10), skin));
      const club = new THREE.Mesh(lathe([[0.06, 0], [0.09, -0.4], [0.28, -0.95], [0.18, -1.25]], 10), new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }));
      club.position.set(0, -0.25, 0.1); club.rotation.x = 0.8; armR.add(club);
      body.add(armR);
      parts.body = body; parts.legL = legL; parts.legR = legR; parts.armR = armR;
      return castShadowAll(root);
    }

    if (type === 'albasty') {
      const robe = new THREE.MeshStandardMaterial({ color: 0x3b0764, emissive: 0x581c87, emissiveIntensity: 0.35, roughness: 0.65, transparent: true, opacity: 0.9 });
      const core = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0xa855f7, emissiveIntensity: 1.5 });
      const body = new THREE.Group(); body.position.y = 1.35; root.add(body);
      body.add(new THREE.Mesh(lathe([[0.58, -0.75], [0.36, -0.15], [0.28, 0.35], [0.14, 0.62]], 12), robe));
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), core);
      orb.position.set(0, 0.1, 0.18); body.add(orb);
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), robe);
      hood.position.set(0, 0.62, 0.02); body.add(hood);
      [-0.08, 0.08].forEach(ex => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 2 }));
        e.position.set(ex, 0.64, 0.24); body.add(e);
      });
      parts.body = body;
      return root;
    }

    // Жезтырнақ (Copper-Clawed Demoness)
    const skin = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.62 });
    const hair = new THREE.MeshStandardMaterial({ color: 0x101816, roughness: 0.9 });
    const copper = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.95, roughness: 0.22 });
    const eye = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 });
    const body = new THREE.Group(); body.position.y = 0.98; root.add(body);
    body.add(new THREE.Mesh(lathe([[0.22, -0.45], [0.30, 0.05], [0.32, 0.36], [0.18, 0.50]], 12), skin));
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 14), copper);
    sash.rotation.x = Math.PI / 2; sash.position.y = -0.10; body.add(sash);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.58 }));
    head.position.set(0, 0.68, 0.06); body.add(head);
    // Wild dark hair mane
    for (let i = -2; i <= 2; i++) {
      const lock = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.58, 6), hair);
      lock.position.set(i * 0.08, 0.66, -0.14); lock.rotation.x = -0.45; lock.rotation.z = -i * 0.14; body.add(lock);
    }
    [-0.07, 0.07].forEach(ex => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eye);
      e.position.set(ex, 0.70, 0.25); body.add(e);
    });
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.65, 8), skin);
    legL.position.set(-0.16, 0.32, 0);
    const legR = legL.clone(); legR.position.x = 0.16;
    root.add(legL, legR);
    [-1, 1].forEach(side => {
      const arm = new THREE.Group(); arm.position.set(side * 0.35, 0.30, 0.06); arm.rotation.x = -1.1;
      arm.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.45, 8), skin));
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.58, 6), copper);
      claw.rotation.x = Math.PI; claw.position.y = -0.42; arm.add(claw);
      body.add(arm);
    });
    parts.body = body; parts.legL = legL; parts.legR = legR;
    return castShadowAll(root);
  }

  // ===========================================================================
  //  DETAILED KAZAKH YURTS (3 Variants), HORSES, EAGLES, TREES, MAZARS, GATE
  // ===========================================================================
  function createYurt(variant = 0) {
    const grp = new THREE.Group();
    const felt = TEX.getYurtFelt(variant);
    const feltMat = new THREE.MeshStandardMaterial({ map: felt.map, bumpMap: felt.bumpMap, bumpScale: 0.05, roughness: 0.92, metalness: 0.02 });
    const woodMat = new THREE.MeshStandardMaterial({ map: TEX.getWood('#693b1a'), roughness: 0.78 });
    const redMat = new THREE.MeshStandardMaterial({ color: variant === 1 ? 0x0e7490 : 0x991b1b, roughness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4cf67, metalness: 0.85, roughness: 0.25 });

    const wall = new THREE.Mesh(lathe([[2.05, 0], [2.02, 1.25], [1.96, 1.38]], 24), feltMat);
    grp.add(wall);
    const roof = new THREE.Mesh(lathe([[2.06, 0], [1.85, 0.42], [1.34, 0.84], [0.58, 1.12], [0.36, 1.18]], 24), feltMat);
    roof.position.y = 1.34; grp.add(roof);
    const band = new THREE.Mesh(new THREE.TorusGeometry(2.04, 0.065, 8, 28), redMat);
    band.rotation.x = Math.PI / 2; band.position.y = 1.32; grp.add(band);
    // Shanyrak crown with wooden cross lattice
    const shan = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 18), woodMat);
    shan.rotation.x = Math.PI / 2; shan.position.y = 2.52; grp.add(shan);
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.82, 6), woodMat);
      bar.rotation.z = Math.PI / 2; bar.rotation.y = (i / 3) * Math.PI; bar.position.y = 2.52; grp.add(bar);
    }
    // Carved wooden entrance frame & warm glowing doorway
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.26, 0.22), woodMat);
    doorFrame.position.set(0, 0.63, 1.98); grp.add(doorFrame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.06, 0.08),
      new THREE.MeshStandardMaterial({ color: variant === 0 ? 0xf59e0b : 0x5c2d16, emissive: variant === 0 ? 0x92400e : 0x000000, emissiveIntensity: 0.45, roughness: 0.65 }));
    door.position.set(0, 0.56, 2.08); grp.add(door);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.28), goldMat);
    lintel.position.set(0, 1.28, 2.0); grp.add(lintel);
    // Exterior woven carpet & chest
    const rug = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 1.05), redMat);
    rug.position.set(0, 0.02, 2.65); grp.add(rug);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.36), woodMat);
    chest.position.set(1.55, 0.18, 1.95); chest.rotation.y = -0.5; grp.add(chest);

    return castShadowAll(grp);
  }

  function createHorse(coat = 0x6b3f1e) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.72 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.88 });
    const body = new THREE.Mesh(lathe([[0.15, -0.78], [0.36, -0.35], [0.38, 0.32], [0.22, 0.75]], 12), mat);
    body.rotation.x = Math.PI / 2; body.position.y = 0.96; grp.add(body);
    const neckGrp = new THREE.Group(); neckGrp.position.set(0, 1.08, 0.62); grp.add(neckGrp);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.68, 10), mat);
    neck.rotation.x = 0.55; neck.position.set(0, 0.24, 0.18); neckGrp.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 0.46), mat);
    head.position.set(0, 0.48, 0.44); head.rotation.x = 0.4; neckGrp.add(head);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.16), dark);
    mane.position.set(0, 0.36, 0.05); mane.rotation.x = 0.55; neckGrp.add(mane);
    [[-0.18, 0.48], [0.18, 0.48], [-0.18, -0.52], [0.18, -0.52]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.88, 8), mat);
      l.position.set(lx, 0.44, lz); grp.add(l);
    });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.58, 8), dark);
    tail.position.set(0, 0.78, -0.82); tail.rotation.x = -0.35; grp.add(tail);
    grp.userData = { neckGrp, tail };
    return castShadowAll(grp);
  }

  function createEagle() {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.75, side: THREE.DoubleSide });
    grp.add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat));
    const wing = (side) => {
      const w = new THREE.Group();
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.quadraticCurveTo(side * 0.5, 0.25, side * 1.1, 0.05); s.lineTo(side * 0.8, -0.25); s.lineTo(0, -0.15);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.rotation.x = -Math.PI / 2; w.add(m);
      return w;
    };
    const wL = wing(-1), wR = wing(1); grp.add(wL, wR);
    grp.userData = { wL, wR };
    return grp;
  }

  function createTree(kind = 'pine') {
    const grp = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.5, 10), new THREE.MeshStandardMaterial({ map: TEX.getWood('#5c3416'), roughness: 0.9 }));
    trunk.position.y = 0.75; grp.add(trunk);
    if (kind === 'pine' || kind === 'snowpine') {
      const leafCol = kind === 'snowpine' ? [0xe2e8f0, 0xf1f5f9, 0xffffff] : [0x14532d, 0x166534, 0x15803d];
      for (let i = 0; i < 4; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15 - i * 0.22, 1.35 - i * 0.12, 10),
          new THREE.MeshStandardMaterial({ color: leafCol[i % leafCol.length], roughness: 0.85 }));
        cone.position.y = 1.65 + i * 0.72; grp.add(cone);
      }
    } else {
      const cols = kind === 'autumn' ? [0xd97706, 0xb45309, 0xc2410c] : [0x228b22, 0x3a9a3a, 0x4fb840];
      [[0, 2.3, 0, 1.1], [-0.55, 2.0, 0.3, 0.72], [0.55, 2.0, -0.2, 0.78]].forEach(([x, y, z, r], i) => {
        const f = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.88 }));
        f.position.set(x, y, z); grp.add(f);
      });
    }
    return castShadowAll(grp);
  }

  function createMazar(golden = false) {
    const grp = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: golden ? 0xf3d485 : 0xd6d3d1, roughness: 0.65, metalness: golden ? 0.35 : 0.05 });
    const domeMat = new THREE.MeshStandardMaterial({ color: golden ? 0xeab308 : 0x0284c7, metalness: 0.78, roughness: 0.22 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.3, 2.6), stone);
    base.position.y = 1.15; grp.add(base);
    const dome = new THREE.Mesh(lathe([[1.08, 0], [1.34, 0.45], [1.26, 0.92], [0.82, 1.38], [0.28, 1.72], [0.04, 2.05]], 18), domeMat);
    dome.position.y = 2.28; grp.add(dome);
    [-1.35, 1.35].forEach(cx => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 3.2, 12), stone);
      m.position.set(cx, 1.6, 1.25); grp.add(m);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.85, 12), domeMat);
      sp.position.set(cx, 3.6, 1.25); grp.add(sp);
    });
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.5, 0.14), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.9 }));
    arch.position.set(0, 0.75, 1.32); grp.add(arch);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.05), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.5 }));
    lamp.position.set(0, 0.72, 1.38); grp.add(lamp);
    return castShadowAll(grp);
  }

  function createTower() {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ map: TEX.getGround('stone').map, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.38, 4.4, 12), mat);
    body.position.y = 2.2; grp.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.22, 0.45, 12), mat);
    cap.position.y = 4.45; grp.add(cap);
    return castShadowAll(grp);
  }

  function createBalbal() {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x8a847c, roughness: 0.92 });
    const body = new THREE.Mesh(lathe([[0.32, 0], [0.40, 0.8], [0.38, 1.65], [0.22, 1.95]], 10), mat);
    grp.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat);
    head.position.y = 2.15; grp.add(head);
    return castShadowAll(grp);
  }

  function createFlag(color = 0x0ea5e9) {
    const grp = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 4.0, 8), new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.75 }));
    pole.position.y = 2.0; grp.add(pole);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.62, 5, 1), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.75 }));
    banner.position.set(0.58, 3.55, 0); grp.add(banner);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.9, roughness: 0.2 }));
    top.position.y = 4.02; grp.add(top);
    grp.userData.banner = banner;
    return grp;
  }

  function createCampfire(addLight = false) {
    const grp = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x452714, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 6), wood);
      l.rotation.z = Math.PI / 2; l.rotation.y = (i / 4) * Math.PI; l.position.y = 0.06; grp.add(l);
    }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 8), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 }));
    flame.position.y = 0.36; grp.add(flame);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    core.position.y = 0.24; grp.add(core);
    let light = null;
    if (addLight) {
      light = new THREE.PointLight(0xf97316, 2.2, 11);
      light.position.y = 0.9; grp.add(light);
    }
    grp.userData = { flame, light };
    return grp;
  }

  function createRock(scale = 1, col = 0x6b7280) {
    const g = new THREE.IcosahedronGeometry(0.85, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = 0.8 + 0.35 * Math.sin(x * 3.1 + y * 2.4 + z * 4.2);
      pos.setXYZ(i, x * n * scale, y * n * 0.72 * scale, z * n * scale);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 }));
    m.position.y = 0.32 * scale;
    return castShadowAll(m);
  }

  function createFinishGate(x) {
    const grp = new THREE.Group(); grp.position.x = x;
    const wood = new THREE.MeshStandardMaterial({ map: TEX.getWood('#5c2d16'), roughness: 0.65 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xf4cf67, metalness: 0.92, roughness: 0.18, emissive: 0x92400e, emissiveIntensity: 0.35 });
    [-3.1, 3.1].forEach(pz => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 4.6, 12), wood);
      p.position.set(0, 2.3, pz); grp.add(p);
      const cap = new THREE.Mesh(lathe([[0.1, 0], [0.5, 0.25], [0.35, 0.6], [0.05, 0.95]], 12), gold);
      cap.position.set(0, 4.6, pz); grp.add(cap);
    });
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 7.2), gold);
    arch.position.y = 4.35; grp.add(arch);
    const portal = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.9),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
    portal.rotation.y = Math.PI / 2; portal.position.y = 2.0; grp.add(portal);
    grp.userData.portal = portal;
    return castShadowAll(grp);
  }

  return { createBatyrRig, createEnemyRig, createYurt, createHorse, createEagle, createTree, createMazar, createTower, createBalbal, createFlag, createCampfire, createRock, createFinishGate };
})();

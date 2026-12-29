// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Real GLB Asset Loader, Bone-Socket Rigs & AnimationMixer
// =============================================================================
window.DALA_ASSETS = (() => {
  const loader = new THREE.GLTFLoader();
  const texLoader = new THREE.TextureLoader();
  const gltfCache = new Map();
  const texCache = new Map();

  function loadGLTF(url) {
    if (gltfCache.has(url)) return gltfCache.get(url);
    const p = new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, err => reject(err));
    });
    gltfCache.set(url, p);
    return p;
  }

  function loadTex(url, repeatX = 1, repeatY = 1, isColor = true) {
    const key = `${url}|${repeatX}|${repeatY}|${isColor ? 1 : 0}`;
    if (texCache.has(key)) return texCache.get(key);
    const t = texLoader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.encoding = isColor ? THREE.sRGBEncoding : THREE.LinearEncoding;
    texCache.set(key, t);
    return t;
  }

  function loadPBRSet(prefix, repeatX = 1, repeatY = 1) {
    return {
      map: loadTex(`${prefix}_col.jpg`, repeatX, repeatY, true),
      normalMap: loadTex(`${prefix}_nor.jpg`, repeatX, repeatY, false),
      roughnessMap: loadTex(`${prefix}_rough.jpg`, repeatX, repeatY, false)
    };
  }

  function envMapFromSky(renderer, topHex, midHex, gndHex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, '#' + topHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.5, '#' + midHex.toString(16).padStart(6, '0'));
    g.addColorStop(1, '#' + gndHex.toString(16).padStart(6, '0'));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const rt = pmrem.fromEquirectangular(tex).texture;
    tex.dispose(); pmrem.dispose();
    return rt;
  }

  // Safely clone a rigged character using SkeletonUtils so multiple instances animate independently
  function cloneModel(gltf, isSkinned) {
    if (isSkinned && THREE.SkeletonUtils && THREE.SkeletonUtils.clone) {
      return THREE.SkeletonUtils.clone(gltf.scene);
    }
    return gltf.scene.clone(true);
  }

  function prepShadows(root, cast = true, receive = true) {
    root.traverse(o => {
      if (o.isMesh) {
        o.castShadow = cast;
        o.receiveShadow = receive;
        if (o.material) {
          o.material = o.material.clone();
          if (o.material.map) o.material.map.encoding = THREE.sRGBEncoding;
          // Fix any accidental overly dark/shiny exported GLTF defaults
          o.material.roughness = Math.min(0.88, Math.max(0.32, o.material.roughness ?? 0.65));
          o.material.metalness = Math.min(0.65, o.material.metalness ?? 0.12);
        }
      }
    });
  }

  // Apply rich armor/faction visual styling (stone golem, shadow boss, hero palette tint)
  function applyVisualStyle(root, opts = {}) {
    root.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const m = o.material;
      if (opts.stone) {
        m.map = loadTex('assets/textures/ground_stone.png', 2, 2);
        m.color.setHex(0xb8c2cc);
        m.roughness = 0.92; m.metalness = 0.08;
        m.emissive.setHex(0x0ea5e9); m.emissiveIntensity = 0.12;
      } else if (opts.bossMat) {
        m.color.setHex(0x3b1f29);
        m.roughness = 0.36; m.metalness = 0.58;
        m.emissive.setHex(0xef4444); m.emissiveIntensity = 0.22;
      } else if (opts.tint) {
        // Subtle multiplicative tint preserves KayKit hand-painted atlas shading!
        m.color.lerp(new THREE.Color(opts.tint), opts.tintStrength ?? 0.32);
      }
      m.needsUpdate = true;
    });
  }

  // Ground any object so its bottom rests cleanly on y = 0
  function groundToZero(obj) {
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    if (isFinite(box.min.y)) obj.position.y -= box.min.y;
  }

  // Attach a real weapon/shield GLB into the character's actual animated hand bone socket!
  async function attachWeapon(root, boneName, url, rotOffset = [0, 0, 0], posOffset = [0, 0, 0], scale = 1.0) {
    if (!url) return null;
    const isRight = boneName.endsWith('.r') || /right/i.test(boneName);
    const noDot = boneName.replace(/\./g, '');
    const candidates = [
      boneName, noDot, boneName.replace('slot', ''), noDot.replace('slot', ''),
      ...(isRight ? ['mixamorigRightHand', 'RightHand', 'WristR', 'Wrist.R'] : ['mixamorigLeftHand', 'LeftHand', 'WristL', 'Wrist.L'])
    ];
    let bone = null;
    for (const c of candidates) { bone = root.getObjectByName(c); if (bone) break; }
    if (!bone) return null;
    const gltf = await loadGLTF(url);
    const wep = gltf.scene.clone(true);
    prepShadows(wep, true, false);
    wep.scale.setScalar(scale);
    wep.position.set(...posOffset);
    wep.rotation.set(...rotOffset);
    bone.add(wep);
    return wep;
  }

  // Clean AnimationMixer controller with smooth crossFadeTo blending
  function makeAnimator(root, clips) {
    const mixer = new THREE.AnimationMixer(root);
    const actions = new Map();
    let current = null, currentName = '';
    clips.forEach(c => actions.set(c.name, mixer.clipAction(c)));

    function findClip(names) {
      for (const n of names) if (actions.has(n)) return n;
      return clips[0]?.name || null;
    }

    function play(candidates, opts = {}) {
      const list = Array.isArray(candidates) ? candidates : [candidates];
      const name = findClip(list);
      if (!name) return null;
      if (name === currentName && !opts.force) return current;
      const next = actions.get(name);
      const fade = opts.fade ?? 0.16;
      next.reset();
      next.setLoop(opts.once ? THREE.LoopOnce : THREE.LoopRepeat, opts.once ? 1 : Infinity);
      next.clampWhenFinished = !!opts.clamp;
      next.timeScale = opts.speed ?? 1.0;
      next.enabled = true;
      if (current && current !== next) {
        current.fadeOut(fade);
        next.fadeIn(fade);
      }
      next.play();
      current = next;
      currentName = name;
      return next;
    }

    return {
      mixer,
      play,
      get currentName() { return currentName; },
      update(dt) { mixer.update(dt); },
      stopAll() { mixer.stopAllAction(); current = null; currentName = ''; }
    };
  }

  // Spawn a complete real-GLB character (hero or enemy) with animations & bone weapons
  async function createCharacter(spec) {
    const gltf = await loadGLTF(spec.model);
    const wrap = new THREE.Group();
    const model = cloneModel(gltf, true);
    // Hide KayKit's built-in simultaneous weapon/shield meshes so only the chosen GLB weapons appear!
    const BUILTIN_PROPS = new Set([
      '1H_Sword_Offhand', 'Badge_Shield', 'Rectangle_Shield', 'Round_Shield', 'Spike_Shield', '1H_Sword', '2H_Sword',
      '1H_Axe_Offhand', 'Barbarian_Round_Shield', '1H_Axe', '2H_Axe', 'Mug',
      'Spellbook', 'Spellbook_open', '1H_Wand', '2H_Staff',
      'Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Knife', 'Throwable'
    ]);
    model.traverse(o => { if (BUILTIN_PROPS.has(o.name)) o.visible = false; });
    prepShadows(model, true, true);
    applyVisualStyle(model, {
      stone: spec.stone,
      bossMat: spec.bossMat,
      tint: spec.tint,
      tintStrength: spec.category === 'historical' ? 0.36 : 0.28
    });
    model.scale.setScalar(spec.scale || 1.0);
    wrap.add(model);

    // Subtle rarity/boss ring under feet (clean translucent energy halo, NOT a box/prop)
    if (spec.auraColor) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68 * (spec.scale || 1), 0.84 * (spec.scale || 1), 36),
        new THREE.MeshBasicMaterial({ color: spec.auraColor, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      wrap.add(ring);
      wrap.userData.aura = ring;
    }

    // Attach real weapons/shields to real animated hand sockets!
    const wepR = await attachWeapon(model, 'handslot.r', spec.handR, [0, 0, 0], [0, 0, 0], 1.0);
    const wepL = await attachWeapon(model, 'handslot.l', spec.handL, [0, Math.PI, 0], [0, 0, 0], 1.0);

    // Optional real animated Horse.glb mount for mounted steppe rider!
    let horseAnim = null, horseObj = null;
    if (spec.mounted) {
      try {
        const hg = await loadGLTF('assets/models/animals/Horse.glb');
        horseObj = cloneModel(hg, true);
        prepShadows(horseObj, true, true);
        horseObj.scale.setScalar(0.0115);
        horseObj.rotation.y = 0;
        horseObj.position.set(0, 0, 0);
        applyVisualStyle(horseObj, { tint: 0x6b4423, tintStrength: 0.45 });
        wrap.add(horseObj);
        model.position.y = 1.05;
        if (hg.animations?.length) {
          horseAnim = makeAnimator(horseObj, hg.animations);
          horseAnim.play(hg.animations[0].name, { speed: 1.15 });
        }
      } catch (_) {}
    }

    const anim = makeAnimator(model, gltf.animations || []);
    anim.play(['Idle', 'Unarmed_Idle'], { fade: 0.05 });

    // Flash helper for impact feedback
    const origEmissive = [];
    model.traverse(o => {
      if (o.isMesh && o.material && o.material.emissive) {
        origEmissive.push({ m: o.material, c: o.material.emissive.getHex(), i: o.material.emissiveIntensity });
      }
    });

    return {
      root: wrap,
      model,
      anim,
      horseAnim,
      wepR, wepL,
      flash(on) {
        for (const e of origEmissive) {
          e.m.emissive.setHex(on ? 0xffe4b5 : e.c);
          e.m.emissiveIntensity = on ? 0.85 : e.i;
        }
      }
    };
  }

  // Spawn real GLB static environment/building prop, grounded at y = 0
  async function createProp(name, opts = {}) {
    const folder = ['mountain_', 'hills_', 'trees_', 'rock_', 'cloud_'].some(p => name.startsWith(p))
      ? 'assets/models/environment'
      : 'assets/models/buildings';
    const gltf = await loadGLTF(`${folder}/${name}.glb`);
    const obj = gltf.scene.clone(true);
    prepShadows(obj, opts.cast !== false, opts.receive !== false);
    if (opts.tint) applyVisualStyle(obj, { tint: opts.tint, tintStrength: opts.tintStrength ?? 0.3 });
    obj.scale.setScalar(opts.scale || 1.0);
    if (opts.ground !== false) groundToZero(obj);
    return obj;
  }

  // Spawn real animated Horse.glb or Stork.glb wildlife
  async function createAnimal(kind, scale = 1.0, tint = null) {
    const gltf = await loadGLTF(`assets/models/animals/${kind}.glb`);
    const obj = cloneModel(gltf, true);
    prepShadows(obj, true, true);
    if (tint) applyVisualStyle(obj, { tint, tintStrength: 0.4 });
    obj.scale.setScalar(scale);
    const anim = gltf.animations?.length ? makeAnimator(obj, gltf.animations) : null;
    if (anim) anim.play(gltf.animations[0].name, { speed: kind === 'Stork' ? 1.25 : 0.8 });
    return { root: obj, anim };
  }

  // Preload initial critical batch (Kabanbai + Arena 1 enemies + core nature/props)
  async function preloadBatch(urls, onProgress) {
    const unique = [...new Set(urls.filter(Boolean))];
    let done = 0;
    await Promise.all(unique.map(u =>
      loadGLTF(u).catch(err => console.warn('Asset load skipped:', u, err)).finally(() => {
        done++;
        if (onProgress) onProgress(done / unique.length);
      })
    ));
  }

  return {
    loadGLTF, loadTex, loadPBRSet, envMapFromSky,
    createCharacter, createProp, createAnimal, preloadBatch
  };
})();

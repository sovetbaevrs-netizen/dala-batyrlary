// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Procedural GPU PBR Texture & Material Library
//  Generates real Base Color, Bump/Normal & Roughness CanvasTextures offline!
// =============================================================================
window.DALA_TEX = (() => {
  const cache = {};

  function mkCanvas(w = 256, h = 256) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    return [c, c.getContext('2d')];
  }
  function makeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (isColor && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  // Deterministic pseudo-random noise for organic textures
  function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }

  function addNoise(ctx, w, h, amt = 18, baseA = 0.08) {
    for (let i = 0; i < (w * h) / 10; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const v = Math.random() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${v},${v},${v},${(Math.random() * baseA).toFixed(3)})`;
      ctx.fillRect(x, y, 2 + Math.random() * 2, 2 + Math.random() * 2);
    }
  }

  // Kazakh "қошқар мүйіз" (ram's horn) ornament stripe
  function drawOrnamentBand(ctx, w, y, h, bg, fg, accent) {
    ctx.fillStyle = bg; ctx.fillRect(0, y, w, h);
    ctx.fillStyle = accent; ctx.fillRect(0, y, w, 3); ctx.fillRect(0, y + h - 3, w, 3);
    ctx.strokeStyle = fg; ctx.lineWidth = Math.max(2, h * 0.09); ctx.lineCap = 'round';
    const step = h * 1.1;
    for (let x = 0; x < w + step; x += step) {
      const cx = x + step * 0.5, cy = y + h * 0.5, r = h * 0.24;
      ctx.beginPath(); ctx.arc(cx - r * 0.9, cy, r, Math.PI * 0.2, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r * 0.9, cy, r, -Math.PI * 0.85, Math.PI * 0.8); ctx.stroke();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2); ctx.fill();
    }
  }

  function getChainmail() {
    if (cache.mail) return cache.mail;
    const [c, ctx] = mkCanvas(256, 256);
    const [b, bctx] = mkCanvas(256, 256);
    ctx.fillStyle = '#363d48'; ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#181818'; bctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 268; y += 14) {
      for (let x = 0; x < 268; x += 16) {
        const ox = (Math.floor(y / 14) % 2) * 8;
        ctx.strokeStyle = '#9aa6b8'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(x + ox, y, 6.2, 0, Math.PI * 2); ctx.stroke();
        bctx.strokeStyle = '#ededed'; bctx.lineWidth = 3.6;
        bctx.beginPath(); bctx.arc(x + ox, y, 6.2, 0, Math.PI * 2); bctx.stroke();
      }
    }
    return (cache.mail = { map: makeTex(c, 2, 2, true), bumpMap: makeTex(b, 2, 2, false) });
  }

  function getLamellar(hex = '#b67b26', trimHex = '#f4cf67') {
    const key = `lam_${hex}_${trimHex}`;
    if (cache[key]) return cache[key];
    const [c, ctx] = mkCanvas(256, 256);
    const [b, bctx] = mkCanvas(256, 256);
    ctx.fillStyle = '#1d140e'; ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#202020'; bctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 10; row++) {
      const y = row * 26;
      const off = (row % 2) * 16;
      for (let col = -1; col < 10; col++) {
        const x = col * 32 + off;
        const g = ctx.createLinearGradient(x, y, x, y + 24);
        g.addColorStop(0, trimHex); g.addColorStop(0.22, hex); g.addColorStop(1, '#261a12');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(x + 1, y + 1, 29, 23, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = trimHex; ctx.beginPath(); ctx.arc(x + 15, y + 7, 2.1, 0, Math.PI * 2); ctx.fill();
        bctx.fillStyle = '#d4d4d4'; bctx.beginPath(); bctx.roundRect(x + 2, y + 2, 27, 21, 5); bctx.fill();
      }
    }
    return (cache[key] = { map: makeTex(c, 2, 2, true), bumpMap: makeTex(b, 2, 2, false) });
  }

  function getYurtFelt(variant = 0) {
    const key = `yurt_${variant}`;
    if (cache[key]) return cache[key];
    const [c, ctx] = mkCanvas(512, 256);
    const [b, bctx] = mkCanvas(512, 256);
    const bases = ['#ece7dc', '#e7dfcf', '#dfe3e6'];
    ctx.fillStyle = bases[variant % 3]; ctx.fillRect(0, 0, 512, 256);
    bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 256);
    // Subtle wool fiber weave
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(120,100,75,0.06)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, y, 512, 1.5);
      bctx.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.12)';
      bctx.fillRect(0, y, 512, 1.5);
    }
    // Lower woven diamond lattice hint (кереге band)
    const bandColors = [['#8f1d2c', '#f4cf67', '#0e7490'], ['#0f5e6e', '#f4cf67', '#b91c1c'], ['#4c2f1d', '#e5b84b', '#8f1d2c']];
    const bc = bandColors[variant % 3];
    drawOrnamentBand(ctx, 512, 28, 38, bc[0], bc[1], bc[2]);
    drawOrnamentBand(ctx, 512, 185, 32, bc[0], bc[1], '#f4cf67');
    addNoise(ctx, 512, 256, 12, 0.06);
    return (cache[key] = { map: makeTex(c, 2, 1, true), bumpMap: makeTex(b, 2, 1, false) });
  }

  function getWood(base = '#5b361a') {
    const key = `wood_${base}`;
    if (cache[key]) return cache[key];
    const [c, ctx] = mkCanvas(256, 256);
    ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      const a = 0.06 + Math.sin(y * 0.25) * 0.05;
      ctx.fillStyle = `rgba(20,10,5,${a.toFixed(3)})`;
      ctx.fillRect(0, y, 256, 1.5 + Math.random());
    }
    addNoise(ctx, 256, 256, 10, 0.05);
    return (cache[key] = makeTex(c, 1, 2, true));
  }

  function getDamascus() {
    if (cache.damascus) return cache.damascus;
    const [c, ctx] = mkCanvas(256, 128);
    ctx.fillStyle = '#cfd8e3'; ctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 4) {
      ctx.strokeStyle = y % 8 === 0 ? 'rgba(90,105,125,0.35)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 12) {
        const wy = y + Math.sin(x * 0.06 + y * 0.14) * 3.5;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    return (cache.damascus = makeTex(c, 1, 1, true));
  }

  function getGround(kind = 'steppe') {
    const key = `gnd_${kind}`;
    if (cache[key]) return cache[key];
    const [c, ctx] = mkCanvas(512, 512);
    const [b, bctx] = mkCanvas(512, 512);
    const palettes = {
      steppe: ['#566d24', '#6c7c2c', '#8b7a42'],
      alpine: ['#3f5e3e', '#56704e', '#6f7870'],
      meadow: ['#3a7a2c', '#4d9132', '#709c3b'],
      night:  ['#1b2435', '#243047', '#333b50'],
      snow:   ['#dbe5ee', '#eaf0f6', '#b8c8d8'],
      sand:   ['#c78d47', '#d8a156', '#a86f2c'],
      autumn: ['#734822', '#8f5222', '#52341b'],
      royal:  ['#5c3d1e', '#754e24', '#402914'],
      dirt:   ['#7c5b36', '#8f6b41', '#5f4324'],
      stone:  ['#6e7075', '#82848a', '#505257']
    };
    const p = palettes[kind] || palettes.steppe;
    ctx.fillStyle = p[0]; ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#707070'; bctx.fillRect(0, 0, 512, 512);

    // Organic blotches
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * 512, y = Math.random() * 512, r = 10 + Math.random() * 38;
      ctx.fillStyle = p[1 + (i % 2)]; ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.6 + Math.random() * 0.6), Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
      bctx.fillStyle = i % 2 === 0 ? '#9c9c9c' : '#4a4a4a'; bctx.globalAlpha = 0.22;
      bctx.beginPath(); bctx.arc(x, y, r * 0.7, 0, Math.PI * 2); bctx.fill();
    }
    ctx.globalAlpha = 1; bctx.globalAlpha = 1;

    if (kind === 'stone') {
      // Cobblestones
      for (let y = 0; y < 512; y += 36) {
        const off = (Math.floor(y / 36) % 2) * 24;
        for (let x = -24; x < 536; x += 48) {
          ctx.strokeStyle = 'rgba(20,22,26,0.38)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(x + off + 2, y + 2, 44, 32, 8); ctx.stroke();
          bctx.strokeStyle = '#181818'; bctx.lineWidth = 4;
          bctx.beginPath(); bctx.roundRect(x + off + 2, y + 2, 44, 32, 8); bctx.stroke();
        }
      }
    } else if (kind === 'royal') {
      drawOrnamentBand(ctx, 512, 16, 46, '#7f1d1d', '#fde047', '#0e7490');
      drawOrnamentBand(ctx, 512, 450, 46, '#7f1d1d', '#fde047', '#0e7490');
    } else if (kind === 'sand') {
      // Wind-blown dune ripples
      ctx.strokeStyle = 'rgba(255,230,180,0.22)'; ctx.lineWidth = 4;
      for (let y = 0; y < 512; y += 22) {
        ctx.beginPath();
        for (let x = 0; x <= 512; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.025 + y * 0.1) * 5);
        ctx.stroke();
      }
    } else {
      // Fine pebbles & grass blades
      for (let i = 0; i < 650; i++) {
        const x = Math.random() * 512, y = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(x, y, 3, 2);
      }
    }
    return (cache[key] = { map: makeTex(c, 8, 2, true), bumpMap: makeTex(b, 8, 2, false) });
  }

  function getPedestal() {
    if (cache.ped) return cache.ped;
    const [c, ctx] = mkCanvas(512, 128);
    ctx.fillStyle = '#3e352d'; ctx.fillRect(0, 0, 512, 128);
    drawOrnamentBand(ctx, 512, 22, 82, '#1f2937', '#f4cf67', '#0ea5e9');
    return (cache.ped = makeTex(c, 2, 1, true));
  }

  // Procedural sky environment map so metallic helmets/blades actually reflect sky & horizon!
  function buildEnvMap(renderer, skyTopHex, skyBotHex, groundHex) {
    const [c, ctx] = mkCanvas(256, 128);
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#' + skyTopHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.52, '#' + skyBotHex.toString(16).padStart(6, '0'));
    g.addColorStop(0.56, '#' + groundHex.toString(16).padStart(6, '0'));
    g.addColorStop(1, '#121218');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
    // Bright sun hotspot for realistic blade specular glints
    const sg = ctx.createRadialGradient(180, 34, 4, 180, 34, 38);
    sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, 256, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromEquirectangular(tex).texture;
    tex.dispose(); pmrem.dispose();
    return env;
  }

  return { getChainmail, getLamellar, getYurtFelt, getWood, getDamascus, getGround, getPedestal, buildEnvMap, drawOrnamentBand };
})();

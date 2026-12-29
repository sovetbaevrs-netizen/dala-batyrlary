# Licenses & Attribution — ДАЛА БАТЫРЛАРЫ 3D Assets

All 3D models, weapons, props, and environment pieces bundled inside `assets/` are real, locally stored `.glb` binaries with commercially permissive licenses:

## CC0 1.0 Universal (Public Domain — commercial use allowed, no attribution required)
- **KayKit — Adventurers Character Pack 1.0** by Kay Lousberg (`www.kaylousberg.com`)
  - Files: `assets/models/heroes/{Knight,Barbarian,Rogue,Rogue_Hooded,Mage}.glb`
  - Weapons/shields: `assets/models/weapons/{sword_*,axe_*,crossbow_*,arrow,quiver,dagger,staff,shield_*}.glb`
  - Textures: `assets/textures/{knight,barbarian,rogue,mage}_texture.png`
- **KayKit — Skeletons Character Pack 1.0** by Kay Lousberg (`www.kaylousberg.com`)
  - Files: `assets/models/enemies/{Skeleton_Warrior,Skeleton_Rogue,Skeleton_Mage,Skeleton_Minion}.glb`
  - Weapons/shields: `assets/models/weapons/Skeleton_*.glb`
  - Textures: `assets/textures/skeleton_texture.png`
- **KayKit — Medieval Hexagon Pack 1.0** by Kay Lousberg (`www.kaylousberg.com`)
  - Environment: `assets/models/environment/{mountain_*,hills_*,trees_*,rock_single_*,cloud_*}.glb`
  - Buildings: `assets/models/buildings/{tower_*,well,wall_gate,wall_stone,fence_gate}.glb`
- **KayKit — Dungeon Remastered Pack 1.0** by Kay Lousberg (`www.kaylousberg.com`)
  - Props: `assets/models/buildings/{torch_lit,banner_*,barrel_decorated,crates_stacked,chest_gold,pillar_decorated,rubble_large,trophy_gold}.glb`

## Open-source Three.js example models
- **Horse.glb** & **Stork.glb** (`assets/models/animals/`)
  - Author: **Mirada** from the **ro.me** interactive film (`http://www.ro.me`), distributed in the official `mrdoob/three.js` repository (`examples/models/gltf/`).

## CC0 1.0 — Poly Haven (photoscanned PBR textures & sky)
- Source: `https://polyhaven.com/` (CC0 Public Domain, no attribution required; downsampled to 512 px / 1024×512 JPEG for mobile WebGL)
  - `assets/textures/pbr/park_dirt_{col,nor,rough}.jpg`
  - `assets/textures/pbr/leafy_grass_{col,nor,rough}.jpg`
  - `assets/textures/pbr/rocky_terrain_02_{col,nor,rough}.jpg`
  - `assets/textures/pbr/sand_02_{col,nor,rough}.jpg`
  - `assets/textures/pbr/snow_02_{col,nor,rough}.jpg`
  - `assets/textures/pbr/sky_belfast_sunset.jpg`

## Project-owned generated textures & sprites
- `assets/textures/ground_*.png` — seamless painted fallback ground textures generated procedurally for this project.
- `assets/particles/soft_glow.png` — radial particle sprite generated for this project.

## Steppe edition
- `src/batyrs.js` creates original procedural character and weapon meshes on adapted KayKit skeletons. These costumes are artistic interpretations.
- `assets/textures/steppe.webp` is an AI-generated landscape made for this game.

## Historical Note
The stylized fantasy character rigs adapted for historical Kazakh batyrs represent artistic game interpretations, **not** documentary historical portraits. Fantasy enemies (undead warriors, stone golems, bosses) are clearly distinguished from human steppe adversaries.

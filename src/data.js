// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Data: I18N, 10 Batyrs, 20 Enemy Archetypes & 15 Arenas
//  All visible actors/weapons/environment use real CC0 GLB assets in /assets/
// =============================================================================
window.DALA_DATA = (() => {
  const I18N = {
    ru: {
      title: 'ДАЛА БАТЫРЛАРЫ',
      subtitle: 'Степной эпос · 3D Action RPG',
      spinHint: 'Проведите по герою, чтобы повернуть',
      loading: 'Загрузка 3D-миров...',
      fight: 'В БОЙ',
      upg: 'Улучшить',
      freeCoins: '+150 монет',
      bio: 'История',
      dmg: 'СИЛА', hp: 'ОЗ', spd: 'СКОР.',
      combo: 'УДАР', jump: 'ПРЫЖОК', dodge: 'РЫВОК', block: 'БЛОК', ult: 'УЛЬТА',
      autoOn: 'АВТО: ВКЛ', autoOff: 'АВТО: ВЫКЛ',
      win: 'ПОБЕДА!', lose: 'ПОРАЖЕНИЕ',
      next: 'СЛЕДУЮЩАЯ АРЕНА', retry: 'ЕЩЁ РАЗ', menu: 'В МЕНЮ',
      x2: '▶ ×2 НАГРАДА', revive: '▶ ВОСКРЕСНУТЬ',
      levelWord: 'Арена', heroLvl: 'УР.',
      smash: 'СОКРУШЕНИЕ!', crit: 'КРИТ!', blocked: 'БЛОК!', ultWord: 'БУРЯ СТЕПИ!',
      bossIncoming: 'БОСС ИДЁТ!',
      settings: 'Настройки', graphics: 'Графика', music: 'Музыка', sfx: 'Звуки', vibro: 'Вибрация',
      earned: 'Монеты', xp: 'Опыт', kills: 'Врагов', maxCombo: 'Комбо',
      rarity: { common: 'Обычный', rare: 'Редкий', epic: 'Эпический', legendary: 'Легендарный' },
      noteBio: 'Художественные 3D-образы созданы на основе CC0-моделей (KayKit) и не являются документальными портретами.',
      histTag: 'Степной враг', fantTag: 'Фэнтези-враг'
    },
    kz: {
      title: 'ДАЛА БАТЫРЛАРЫ',
      subtitle: 'Дала эпосы · 3D Action RPG',
      spinHint: 'Батырды саусақпен бұрыңыз',
      loading: '3D-әлемдер жүктелуде...',
      fight: 'ШАЙҚАСҚА',
      upg: 'Күшейту',
      freeCoins: '+150 тиын',
      bio: 'Тарих',
      dmg: 'КҮШ', hp: 'ӨМІР', spd: 'ЖЫЛД.',
      combo: 'СОҚҚЫ', jump: 'СЕКІРУ', dodge: 'СЕРПІЛІС', block: 'ҚОРҒАУ', ult: 'УЛЬТА',
      autoOn: 'АВТО: ҚОС.', autoOff: 'АВТО: ӨШІР.',
      win: 'ЖЕҢІС!', lose: 'ЖЕҢІЛІС',
      next: 'КЕЛЕСІ АРЕНА', retry: 'ҚАЙТАЛАУ', menu: 'МӘЗІРГЕ',
      x2: '▶ ×2 СЫЙЛЫҚ', revive: '▶ ҚАЙТА ТІРІЛУ',
      levelWord: 'Арена', heroLvl: 'ДЕҢ.',
      smash: 'ЖОЙҚЫН!', crit: 'КРИТ!', blocked: 'ҚОРҒАУ!', ultWord: 'ДАЛА ДАУЫЛЫ!',
      bossIncoming: 'БАС БАСҚЫНШЫ!',
      settings: 'Баптаулар', graphics: 'Графика', music: 'Музыка', sfx: 'Дыбыс', vibro: 'Діріл',
      earned: 'Тиын', xp: 'Тәжірибе', kills: 'Жаулар', maxCombo: 'Комбо',
      rarity: { common: 'Қарапайым', rare: 'Сирек', epic: 'Эпикалық', legendary: 'Аңыздық' },
      noteBio: '3D бейнелер CC0-модельдер (KayKit) негізіндегі көркем интерпретация.',
      histTag: 'Дала жауы', fantTag: 'Фэнтези жау'
    },
    en: {
      title: 'DALA BATYRLARY',
      subtitle: 'Steppe Epic · 3D Action RPG',
      spinHint: 'Drag the hero to rotate',
      loading: 'Loading 3D assets...',
      fight: 'FIGHT',
      upg: 'Upgrade',
      freeCoins: '+150 coins',
      bio: 'History',
      dmg: 'ATK', hp: 'HP', spd: 'SPD',
      combo: 'STRIKE', jump: 'JUMP', dodge: 'DODGE', block: 'BLOCK', ult: 'ULT',
      autoOn: 'AUTO: ON', autoOff: 'AUTO: OFF',
      win: 'VICTORY!', lose: 'DEFEAT',
      next: 'NEXT ARENA', retry: 'RETRY', menu: 'MENU',
      x2: '▶ ×2 REWARD', revive: '▶ REVIVE',
      levelWord: 'Arena', heroLvl: 'LV.',
      smash: 'SMASH!', crit: 'CRIT!', blocked: 'BLOCK!', ultWord: 'STEPPE STORM!',
      bossIncoming: 'BOSS APPROACHES!',
      settings: 'Settings', graphics: 'Graphics', music: 'Music', sfx: 'SFX', vibro: 'Haptics',
      earned: 'Coins', xp: 'XP', kills: 'Defeated', maxCombo: 'Combo',
      rarity: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },
      noteBio: 'Stylized 3D characters are adapted from CC0 KayKit rigs, not documentary portraits.',
      histTag: 'Steppe Foe', fantTag: 'Fantasy Foe'
    }
  };

  // 10 Historical Kazakh Batyrs mapped to real CC0 rigged GLBs + bone-socket weapons
  const HEROES = [
    {
      id: 'kabanbai', name: 'Қабанбай батыр', rarity: 'legendary', weapon: 'Қылыш', weaponType: '1h',
      model: 'assets/models/heroes/Knight.glb',
      handR: 'assets/models/weapons/sword_2handed_color.glb',
      handL: 'assets/models/weapons/shield_badge.glb',
      tint: 0xfde68a, glow: 0xf4cf67, scale: 1.06,
      hp: 190, dmg: 32, spd: 4.5, range: 2.35,
      bio: {
        ru: 'Қаракерей Қабанбай батыр (Ерасыл Қожақұлұлы, XVIII век) — один из главных полководцев казахского ополчения, участвовавший в ключевых сражениях за свободу степи.',
        kz: 'Қаракерей Қабанбай батыр (Ерасыл Қожақұлұлы, XVIII ғ.) — жоңғар шапқыншылығына қарсы шайқастарда даңқы шыққан ұлы қолбасшы.',
        en: 'Karakerey Kabanbai Batyr (18th c.) — one of the foremost commanders of the Kazakh defense during the major steppe campaigns.'
      }
    },
    {
      id: 'bogenbai', name: 'Бөгенбай батыр', rarity: 'legendary', weapon: 'Ақ семсер', weaponType: '2h',
      model: 'assets/models/heroes/Knight.glb',
      handR: 'assets/models/weapons/sword_2handed.glb',
      handL: null,
      tint: 0xbae6fd, glow: 0x38bdf8, scale: 1.1,
      hp: 205, dmg: 34, spd: 4.2, range: 2.65,
      bio: {
        ru: 'Қанжығалы Бөгенбай батыр (1680–1775) — выдающийся военачальник и дипломат, прославившийся стойкостью в Булантинском и Аныракайском сражениях.',
        kz: 'Қанжығалы Бөгенбай батыр (1680–1775) — Бұланты мен Аңырақай шайқастарында көзге түскен атақты сардар.',
        en: 'Kanzhygaly Bogenbai Batyr (1680–1775) — renowned commander known for leading decisive victories at Bulanty and Anyrakai.'
      }
    },
    {
      id: 'nauryzbai', name: 'Наурызбай батыр', rarity: 'epic', weapon: 'Айбалта', weaponType: '2h',
      model: 'assets/models/heroes/Barbarian.glb',
      handR: 'assets/models/weapons/axe_2handed.glb',
      handL: null,
      tint: 0xfca5a5, glow: 0xef4444, scale: 1.14,
      hp: 225, dmg: 36, spd: 3.95, range: 2.55,
      bio: {
        ru: 'Шапырашты Наурызбай батыр (1706–1781) — богатырь и один из трёх главных военачальников Абылай хана, прославившийся в поединках.',
        kz: 'Шапырашты Наурызбай батыр (1706–1781) — Абылай ханның атақты қолбасшыларының бірі.',
        en: 'Shapyrashty Nauryzbai Batyr (1706–1781) — famed champion and commander under Ablai Khan.'
      }
    },
    {
      id: 'rayymbek', name: 'Райымбек батыр', rarity: 'epic', weapon: 'Қылыш + Қалқан', weaponType: '1h',
      model: 'assets/models/heroes/Knight.glb',
      handR: 'assets/models/weapons/sword_1handed.glb',
      handL: 'assets/models/weapons/shield_round_color.glb',
      tint: 0x99f6e4, glow: 0x14b8a6, scale: 1.04,
      hp: 215, dmg: 29, spd: 4.65, range: 2.25,
      bio: {
        ru: 'Райымбек батыр (1705–1785) — герой освобождения Жетысу, с юных лет возглавлявший отряды защитников степи.',
        kz: 'Райымбек батыр (1705–1785) — Жетісуды азат етуге үлкен үлес қосқан қазақ батыры.',
        en: 'Rayymbek Batyr (1705–1785) — celebrated defender of the Zhetysu region from his youth.'
      }
    },
    {
      id: 'bayan', name: 'Баян батыр', rarity: 'epic', weapon: 'Садақ', weaponType: 'bow',
      model: 'assets/models/heroes/Rogue_Hooded.glb',
      handR: 'assets/models/weapons/crossbow_2handed.glb',
      handL: 'assets/models/weapons/dagger.glb',
      tint: 0x86efac, glow: 0x22c55e, scale: 1.0,
      hp: 155, dmg: 31, spd: 5.0, range: 9.0,
      bio: {
        ru: 'Баян батыр (1710–1757) — воспеваемый в поэме Магжана Жумабаева, известен стремительной храбростью и меткостью.',
        kz: 'Баян батыр (1710–1757) — ерлігі мен мергендігімен танылған батыр.',
        en: 'Bayan Batyr (1710–1757) — celebrated for swift courage and marksmanship in steppe legends.'
      }
    },
    {
      id: 'malaisary', name: 'Малайсары батыр', rarity: 'rare', weapon: 'Қос қылыш', weaponType: 'dual',
      model: 'assets/models/heroes/Rogue.glb',
      handR: 'assets/models/weapons/sword_1handed.glb',
      handL: 'assets/models/weapons/dagger.glb',
      tint: 0xfdba74, glow: 0xf97316, scale: 1.02,
      hp: 175, dmg: 30, spd: 4.95, range: 2.2,
      bio: {
        ru: 'Малайсары батыр (1700–1756) — искусный дипломат и командир, защищавший восточные рубежи Казахского ханства.',
        kz: 'Малайсары батыр (1700–1756) — шешен, дипломат әрі батыр қолбасшы.',
        en: 'Malaisary Batyr (1700–1756) — skilled diplomat and frontline commander guarding the eastern steppe.'
      }
    },
    {
      id: 'olzhabay', name: 'Олжабай батыр', rarity: 'rare', weapon: 'Балта + Қалқан', weaponType: '1h',
      model: 'assets/models/heroes/Barbarian.glb',
      handR: 'assets/models/weapons/axe_1handed.glb',
      handL: 'assets/models/weapons/shield_round_barbarian.glb',
      tint: 0xd8b4fe, glow: 0xa855f7, scale: 1.07,
      hp: 195, dmg: 31, spd: 4.4, range: 2.3,
      bio: {
        ru: 'Олжабай батыр (1709–1785) — один из выдающихся полководцев Сарыарки, символ несгибаемого мужества.',
        kz: 'Олжабай батыр (1709–1785) — Сарыарқа жерін қорғаған ержүрек қолбасшы.',
        en: 'Olzhabay Batyr (1709–1785) — brave commander of the Saryarka plains.'
      }
    },
    {
      id: 'zhanibek', name: 'Жәнібек батыр', rarity: 'rare', weapon: 'Болат қалқан', weaponType: '1h',
      model: 'assets/models/heroes/Knight.glb',
      handR: 'assets/models/weapons/axe_1handed.glb',
      handL: 'assets/models/weapons/shield_square.glb',
      tint: 0x93c5fd, glow: 0x3b82f6, scale: 1.08,
      hp: 220, dmg: 28, spd: 4.3, range: 2.25,
      bio: {
        ru: 'Ер Жәнібек батыр (1714–1792) — знаменитый защитник народа, хранитель боевых традиций степи.',
        kz: 'Ер Жәнібек Бердәулетұлы (1714–1792) — ел қорғаған даңқты батыр.',
        en: 'Er Zhanibek Batyr (1714–1792) — honored steppe protector celebrated across generations.'
      }
    },
    {
      id: 'eset', name: 'Есет батыр', rarity: 'epic', weapon: 'Таяқ + Дуа', weaponType: '1h',
      model: 'assets/models/heroes/Mage.glb',
      handR: 'assets/models/weapons/staff.glb',
      handL: null,
      tint: 0xfcd34d, glow: 0xeab308, scale: 1.05,
      hp: 185, dmg: 35, spd: 4.5, range: 2.6,
      bio: {
        ru: 'Есет Көкіұлы (1667–1749) — полководец и мудрый старейшина Младшего жуза, объединявший роды в тяжёлые годы.',
        kz: 'Есет Көкіұлы (1667–1749) — Кіші жүздің данагөй қолбасшысы, батыр.',
        en: 'Eset Kokiuly (1667–1749) — wise leader and commander uniting the western clans.'
      }
    },
    {
      id: 'shakshak', name: 'Шақшақ Жәнібек', rarity: 'legendary', weapon: 'Алтын қылыш', weaponType: '2h',
      model: 'assets/models/heroes/Knight.glb',
      handR: 'assets/models/weapons/sword_2handed_color.glb',
      handL: 'assets/models/weapons/shield_spikes.glb',
      tint: 0xfde047, glow: 0xf59e0b, scale: 1.09,
      hp: 210, dmg: 35, spd: 4.45, range: 2.55,
      bio: {
        ru: 'Шақшақ Жәнібек Қошқарұлы (1693–1752) — первый қазақ тарханы, выдающийся стратег и дипломат эпохи Абылай хана.',
        kz: 'Шақшақ Жәнібек Қошқарұлы (1693–1752) — тұңғыш қазақ тарханы, даңқты қолбасшы.',
        en: 'Shakshak Zhanibek (1693–1752) — first Kazakh tarkhan, master strategist and diplomat.'
      }
    }
  ];

  // 20 Visually Distinct Enemy Archetypes (Historical Steppe vs Fantasy clearly separated!)
  const ENEMIES = [
    { id: 'steppe_bandit',   name: 'Степной разбойник',     category: 'historical', ai: 'flank',   model: 'assets/models/heroes/Rogue.glb',               handR: 'assets/models/weapons/dagger.glb',              handL: null,                                            tint: 0xc2956e, scale: 0.96, hp: 52,  dmg: 9,  spd: 3.1, coin: 16 },
    { id: 'enemy_swordsman', name: 'Вражеский мечник',      category: 'historical', ai: 'chase',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_1handed.glb',       handL: null,                                            tint: 0xd98a73, scale: 1.0,  hp: 70,  dmg: 11, spd: 2.8, coin: 20 },
    { id: 'enemy_archer',    name: 'Вражеский лучник',      category: 'historical', ai: 'ranged',  model: 'assets/models/heroes/Rogue_Hooded.glb',        handR: 'assets/models/weapons/crossbow_1handed.glb',    handL: null,                                            tint: 0xa7a074, scale: 0.95, hp: 48,  dmg: 10, spd: 2.7, coin: 20 },
    { id: 'spearman',        name: 'Копейщик',              category: 'historical', ai: 'lunge',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_2handed.glb',       handL: null,                                            tint: 0x9ca3af, scale: 1.02, hp: 78,  dmg: 13, spd: 2.6, coin: 22 },
    { id: 'heavy_infantry',  name: 'Тяжёлый пехотинец',     category: 'historical', ai: 'block',   model: 'assets/models/heroes/Barbarian.glb',           handR: 'assets/models/weapons/axe_1handed.glb',         handL: 'assets/models/weapons/shield_round.glb',        tint: 0x9e7c6a, scale: 1.12, hp: 110, dmg: 14, spd: 2.2, coin: 26 },
    { id: 'dual_blades',     name: 'Воин с двумя мечами',   category: 'historical', ai: 'flank',   model: 'assets/models/heroes/Rogue.glb',               handR: 'assets/models/weapons/sword_1handed.glb',       handL: 'assets/models/weapons/dagger.glb',              tint: 0xb91c1c, scale: 1.0,  hp: 72,  dmg: 14, spd: 3.35, coin: 25 },
    { id: 'axeman',          name: 'Воин с топором',        category: 'historical', ai: 'slam',    model: 'assets/models/heroes/Barbarian.glb',           handR: 'assets/models/weapons/axe_2handed.glb',         handL: null,                                            tint: 0x8b5a2b, scale: 1.08, hp: 96,  dmg: 17, spd: 2.4, coin: 26 },
    { id: 'maceman',         name: 'Воин с булавой',        category: 'historical', ai: 'slam',    model: 'assets/models/heroes/Barbarian.glb',           handR: 'assets/models/weapons/axe_1handed.glb',         handL: 'assets/models/weapons/shield_round_barbarian.glb', tint: 0x78716c, scale: 1.09, hp: 102, dmg: 16, spd: 2.35, coin: 26 },
    { id: 'shieldbearer',    name: 'Щитоносец',             category: 'historical', ai: 'block',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_1handed.glb',       handL: 'assets/models/weapons/shield_square.glb',       tint: 0x64748b, scale: 1.06, hp: 120, dmg: 11, spd: 2.15, coin: 28 },
    { id: 'mounted_rider',   name: 'Конный воин',           category: 'historical', ai: 'charge',  model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_2handed.glb',       handL: null,                                            tint: 0xb45309, scale: 0.94, hp: 135, dmg: 18, spd: 4.1, coin: 38, mounted: true },
    { id: 'elite_archer',    name: 'Элитный лучник',        category: 'historical', ai: 'ranged',  model: 'assets/models/heroes/Rogue_Hooded.glb',        handR: 'assets/models/weapons/crossbow_2handed.glb',    handL: null,                                            tint: 0x7c2d12, scale: 1.04, hp: 78,  dmg: 16, spd: 2.9, coin: 30 },
    { id: 'elite_swordsman', name: 'Элитный мечник',        category: 'historical', ai: 'dodge',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_2handed_color.glb', handL: null,                                            tint: 0xbe123c, scale: 1.08, hp: 115, dmg: 18, spd: 3.1, coin: 34 },
    { id: 'armored_heavy',   name: 'Тяжёлый латник',        category: 'historical', ai: 'block',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/axe_2handed.glb',         handL: 'assets/models/weapons/shield_spikes.glb',       tint: 0x475569, scale: 1.18, hp: 165, dmg: 20, spd: 2.0, coin: 40 },
    { id: 'commander',       name: 'Командир отряда',       category: 'historical', ai: 'rally',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_2handed_color.glb', handL: 'assets/models/weapons/shield_badge.glb',        tint: 0xf59e0b, scale: 1.16, hp: 155, dmg: 19, spd: 2.6, coin: 48 },
    { id: 'mtn_bandit',      name: 'Горный разбойник',      category: 'historical', ai: 'flank',   model: 'assets/models/heroes/Barbarian.glb',           handR: 'assets/models/weapons/axe_1handed.glb',         handL: 'assets/models/weapons/dagger.glb',              tint: 0x57534e, scale: 1.03, hp: 88,  dmg: 15, spd: 3.05, coin: 28 },
    { id: 'fort_guard',      name: 'Страж крепости',        category: 'historical', ai: 'block',   model: 'assets/models/heroes/Knight.glb',              handR: 'assets/models/weapons/sword_1handed.glb',       handL: 'assets/models/weapons/shield_spikes.glb',       tint: 0x334155, scale: 1.1,  hp: 130, dmg: 15, spd: 2.3, coin: 32 },
    { id: 'legend_warrior',  name: 'Легендарный воин',      category: 'fantasy',    ai: 'dodge',   model: 'assets/models/enemies/Skeleton_Warrior.glb',   handR: 'assets/models/weapons/Skeleton_Blade.glb',      handL: 'assets/models/weapons/Skeleton_Shield_Large_A.glb', tint: 0xfb7185, scale: 1.15, hp: 190, dmg: 22, spd: 3.0, coin: 55 },
    { id: 'giant',           name: 'Великан',               category: 'fantasy',    ai: 'slam',    model: 'assets/models/enemies/Skeleton_Minion.glb',    handR: 'assets/models/weapons/Skeleton_Axe.glb',        handL: null,                                            tint: 0xd97706, scale: 1.55, hp: 260, dmg: 26, spd: 1.75, coin: 65 },
    { id: 'stone_golem',     name: 'Каменный голем',        category: 'fantasy',    ai: 'slam',    model: 'assets/models/enemies/Skeleton_Warrior.glb',   handR: 'assets/models/weapons/axe_2handed.glb',         handL: 'assets/models/weapons/Skeleton_Shield_Large_B.glb', stone: true, tint: 0x94a3b8, scale: 1.48, hp: 310, dmg: 28, spd: 1.55, coin: 75 },
    { id: 'boss_overlord',   name: 'Владыка теней',         category: 'fantasy',    ai: 'boss',    model: 'assets/models/enemies/Skeleton_Warrior.glb',   handR: 'assets/models/weapons/sword_2handed_color.glb', handL: 'assets/models/weapons/Skeleton_Shield_Large_B.glb', bossMat: true, tint: 0xef4444, scale: 1.82, hp: 620, dmg: 30, spd: 2.35, coin: 220 }
  ];

  // 15 Living Arenas mapped to real hand-painted textures & GLB landmarks
  const ARENAS = [
    { id: 1,  name: 'Великая казахская степь',   kz: 'Ұлы дала',             en: 'Great Kazakh Steppe',   road: 'road',  turf: 'grass',  skyT: 0x1d4ed8, skyM: 0x60a5fa, skyB: 0xfde68a, fog: 0xe6d5b8, sun: 0xfff5d6, time: 'sunset',  weather: 'dust',   props: ['trees_A_large','rock_single_A','banner_blue','barrel_decorated','crates_stacked','torch_lit'], enemyPool: ['steppe_bandit','enemy_swordsman','enemy_archer'] },
    { id: 2,  name: 'Горный перевал Алтая',      kz: 'Алтай асуы',           en: 'Altai Mountain Pass',   road: 'stone', turf: 'grass',  skyT: 0x0f172a, skyM: 0x3b82f6, skyB: 0xe0f2fe, fog: 0x9eb8d6, sun: 0xffffff, time: 'day',     weather: 'dust',   props: ['trees_B_large','rock_single_C','crates_stacked','tower_blue','banner_blue'], enemyPool: ['mtn_bandit','spearman','enemy_archer'] },
    { id: 3,  name: 'Тарбагатайские горы',       kz: 'Тарбағатай тауы',      en: 'Tarbagatai Peaks',      road: 'stone', turf: 'grass',  skyT: 0x3b1d5e, skyM: 0xa21caf, skyB: 0xfdba74, fog: 0x8e6b8a, sun: 0xffedd5, time: 'sunset',  weather: 'ember',  props: ['rock_single_D','trees_B_medium','torch_lit','banner_red','rubble_large'], enemyPool: ['axeman','heavy_infantry','dual_blades'], boss: 'legend_warrior' },
    { id: 4,  name: 'Берег Балхаша',             kz: 'Балқаш жағасы',        en: 'Lake Balkhash Shore',   road: 'sand',  turf: 'grass',  skyT: 0x0284c7, skyM: 0x38bdf8, skyB: 0xfef3c7, fog: 0xbfe3f7, sun: 0xfffbeb, time: 'day',     weather: 'petals', water: true, props: ['trees_A_medium','rock_single_B','well','banner_blue','barrel_decorated'], enemyPool: ['steppe_bandit','spearman','shieldbearer'] },
    { id: 5,  name: 'Долина реки Аягоз',         kz: 'Аягөз өзені',          en: 'Ayagoz River Valley',   road: 'road',  turf: 'grass',  skyT: 0x15803d, skyM: 0x38bdf8, skyB: 0xfef9c3, fog: 0xc5e4d4, sun: 0xffffff, time: 'day',     weather: 'petals', water: true, props: ['trees_A_large','trees_A_medium','fence_gate','well','crates_stacked'], enemyPool: ['enemy_swordsman','mounted_rider','enemy_archer'] },
    { id: 6,  name: 'Ночной аул',                kz: 'Түнгі ауыл',           en: 'Nighttime Aul',         road: 'road',  turf: 'stone',  skyT: 0x050914, skyM: 0x1e293b, skyB: 0x334155, fog: 0x172033, sun: 0xcbd5e1, time: 'night',   weather: 'stars',  props: ['torch_lit','banner_gold','barrel_decorated','crates_stacked','chest_gold','wall_stone'], enemyPool: ['dual_blades','elite_archer','shieldbearer'], boss: 'giant' },
    { id: 7,  name: 'Заснеженный перевал',       kz: 'Қарлы асу',            en: 'Snowy Mountain Pass',   road: 'snow',  turf: 'snow',   skyT: 0x1e3a8a, skyM: 0x60a5fa, skyB: 0xf1f5f9, fog: 0xd8e6f5, sun: 0xe0f2fe, time: 'snow',    weather: 'snow',   props: ['trees_B_large','rock_single_E','tower_blue','torch_lit','banner_blue'], enemyPool: ['mtn_bandit','maceman','elite_swordsman'] },
    { id: 8,  name: 'Пустынный караванный путь', kz: 'Керуен жолы',          en: 'Desert Caravan Road',   road: 'sand',  turf: 'sand',   skyT: 0x9a3412, skyM: 0xea580c, skyB: 0xfde68a, fog: 0xd9a86c, sun: 0xfef3c7, time: 'sunset',  weather: 'sand',   props: ['rock_single_A','rubble_large','barrel_decorated','crates_stacked','chest_gold','banner_gold'], enemyPool: ['steppe_bandit','mounted_rider','elite_archer'] },
    { id: 9,  name: 'Каменная крепость',         kz: 'Тас қамал',            en: 'Stone Fortress',        road: 'stone', turf: 'stone',  skyT: 0x1f2937, skyM: 0x4b5563, skyB: 0x9ca3af, fog: 0x4b5563, sun: 0xe5e7eb, time: 'fog',     weather: 'rain',   props: ['tower_red','wall_stone','wall_gate','torch_lit','banner_red','pillar_decorated'], enemyPool: ['fort_guard','armored_heavy','commander'], boss: 'stone_golem' },
    { id: 10, name: 'Цветущая весенняя степь',   kz: 'Көктемгі дала',        en: 'Spring Blossom Steppe', road: 'road',  turf: 'grass',  skyT: 0x2563eb, skyM: 0x7dd3fc, skyB: 0xfce7f3, fog: 0xdbeafe, sun: 0xfffbeb, time: 'day',     weather: 'petals', props: ['trees_A_large','trees_A_medium','well','banner_gold','trophy_gold'], enemyPool: ['enemy_swordsman','dual_blades','mounted_rider'] },
    { id: 11, name: 'Осенний лес',               kz: 'Күзгі орман',          en: 'Autumn Forest',         road: 'road',  turf: 'autumn', skyT: 0x7c2d12, skyM: 0xd97706, skyB: 0xfde68a, fog: 0xc2935e, sun: 0xffedd5, time: 'sunset',  weather: 'leaves', props: ['trees_A_large','trees_B_medium','rock_single_C','fence_gate','barrel_decorated'], enemyPool: ['mtn_bandit','axeman','elite_archer'] },
    { id: 12, name: 'Горное озеро',              kz: 'Тау көлі',             en: 'Alpine Lake',           road: 'stone', turf: 'grass',  skyT: 0x0369a1, skyM: 0x38bdf8, skyB: 0xe0f2fe, fog: 0xb0d4eb, sun: 0xffffff, time: 'day',     weather: 'dust',   water: true, props: ['trees_B_large','rock_single_B','tower_blue','banner_blue','torch_lit'], enemyPool: ['shieldbearer','elite_swordsman','commander'], boss: 'stone_golem' },
    { id: 13, name: 'Древнее поселение',         kz: 'Көне қоныс',           en: 'Ancient Settlement',    road: 'sand',  turf: 'autumn', skyT: 0x451a03, skyM: 0xb45309, skyB: 0xfef3c7, fog: 0xb68b58, sun: 0xfde68a, time: 'sunset',  weather: 'dust',   props: ['rubble_large','pillar_decorated','wall_stone','chest_gold','torch_lit'], enemyPool: ['fort_guard','armored_heavy','legend_warrior'] },
    { id: 14, name: 'Долина водопадов',          kz: 'Сарқырама алқабы',     en: 'Valley of Waterfalls',  road: 'stone', turf: 'grass',  skyT: 0x0f766e, skyM: 0x2dd4bf, skyB: 0xe0f2fe, fog: 0x99d6d0, sun: 0xffffff, time: 'day',     weather: 'rain',   water: true, props: ['trees_A_large','trees_B_large','rock_single_D','banner_blue','well'], enemyPool: ['elite_swordsman','elite_archer','giant'] },
    { id: 15, name: 'Арена великого хана',       kz: 'Ұлы хан аренасы',      en: 'Great Khan Arena',      road: 'stone', turf: 'sand',   skyT: 0x1e1b4b, skyM: 0x7c2d12, skyB: 0xf59e0b, fog: 0x4a2923, sun: 0xfde047, time: 'sunset',  weather: 'ember',  props: ['tower_gold','pillar_decorated','banner_gold','trophy_gold','torch_lit','chest_gold'], enemyPool: ['commander','armored_heavy','legend_warrior'], boss: 'boss_overlord' }
  ];

  return { I18N, HEROES, ENEMIES, ARENAS };
})();

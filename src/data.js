// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Data: 10 Historical Batyrs, 15 Unique Arenas, I18N
// =============================================================================
window.DALA_DATA = (() => {
  const I18N = {
    ru: {
      title: 'ДАЛА БАТЫРЛАРЫ',
      subtitle: 'Степной эпос · 3D Beat ’em Up',
      spinHint: '⟲ Крути батыра пальцем · ◀ ▶ смена',
      fight: 'В БОЙ',
      levelWord: 'Арена',
      dmg: 'СИЛА',
      hp: 'ОЗ',
      spd: 'СКОР.',
      heroLvl: 'УР.',
      upg: 'Улучшить',
      bio: 'История',
      settings: 'Настройки',
      graphics: 'Графика',
      music: 'Музыка',
      sfx: 'Звуки',
      vibro: 'Вибрация',
      win: 'ПОБЕДА!',
      lose: 'БАТЫР ПАЛ',
      next: 'СЛЕДУЮЩАЯ АРЕНА',
      retry: 'ЕЩЁ РАЗ',
      menu: 'В МЕНЮ',
      x2: '▶ ×2 НАГРАДА',
      revive: '▶ ВТОРОЙ ШАНС',
      freeCoins: '▶ +$150 монет',
      finish: 'АЛТЫН ҚАҚПА',
      combo: 'УДАР',
      jump: 'ПРЫЖОК',
      dodge: 'РЫВОК',
      block: 'БЛОК',
      ult: 'УЛЬТА',
      ultWord: 'АЛҒА!',
      crit: 'КРИТ!',
      blocked: 'БЛОК!',
      smash: 'СОКРУШЕНИЕ!',
      earned: 'Монеты',
      xp: 'Опыт',
      kills: 'Врагов',
      maxCombo: 'Макс. комбо',
      rarity: { common: 'Обычный', uncommon: 'Необычный', rare: 'Редкий', epic: 'Эпический', legendary: 'Легендарный' },
      noteBio: 'Художественный игровой образ, вдохновлённый историческими сведениями.'
    },
    kz: {
      title: 'ДАЛА БАТЫРЛАРЫ',
      subtitle: 'Дала эпосы · 3D Beat ’em Up',
      spinHint: '⟲ Батырды саусақпен бұр · ◀ ▶ ауыстыру',
      fight: 'ҰРЫСҚА',
      levelWord: 'Арена',
      dmg: 'КҮШ',
      hp: 'ӨМІР',
      spd: 'ЖЫЛД.',
      heroLvl: 'ДЕҢ.',
      upg: 'Күшейту',
      bio: 'Тарих',
      settings: 'Баптау',
      graphics: 'Графика',
      music: 'Әуен',
      sfx: 'Дыбыс',
      vibro: 'Діріл',
      win: 'ЖЕҢІС!',
      lose: 'БАТЫР ҚҰЛАДЫ',
      next: 'КЕЛЕСІ АРЕНА',
      retry: 'ҚАЙТАЛАУ',
      menu: 'МӘЗІР',
      x2: '▶ ×2 СЫЙАҚЫ',
      revive: '▶ ЕКІНШІ МҮМКІНДІК',
      freeCoins: '▶ +$150 тиын',
      finish: 'АЛТЫН ҚАҚПА',
      combo: 'СОҚҚЫ',
      jump: 'СЕКІРУ',
      dodge: 'ЖАЛТАРУ',
      block: 'ҚОРҒАН',
      ult: 'ҚУАТ',
      ultWord: 'АЛҒА!',
      crit: 'КҮШТІ!',
      blocked: 'ҚАЙТАРДЫ!',
      smash: 'ҚИРАТУ!',
      earned: 'Тиын',
      xp: 'Тәжірибе',
      kills: 'Жау',
      maxCombo: 'Макс. комбо',
      rarity: { common: 'Қарапайым', uncommon: 'Ерекше', rare: 'Сирек', epic: 'Эпикалық', legendary: 'Аңыз' },
      noteBio: 'Тарихи деректерге сүйенген көркем ойын бейнесі.'
    },
    en: {
      title: 'DALA BATYRLARY',
      subtitle: 'Steppe Epic · 3D Beat ’em Up',
      spinHint: '⟲ Drag to spin · ◀ ▶ switch hero',
      fight: 'FIGHT',
      levelWord: 'Arena',
      dmg: 'ATK',
      hp: 'HP',
      spd: 'SPD',
      heroLvl: 'LV.',
      upg: 'Upgrade',
      bio: 'Lore',
      settings: 'Settings',
      graphics: 'Graphics',
      music: 'Music',
      sfx: 'SFX',
      vibro: 'Haptics',
      win: 'VICTORY!',
      lose: 'BATYR FELL',
      next: 'NEXT ARENA',
      retry: 'RETRY',
      menu: 'MENU',
      x2: '▶ ×2 REWARD',
      revive: '▶ REVIVE',
      freeCoins: '▶ +$150 coins',
      finish: 'GOLDEN GATE',
      combo: 'STRIKE',
      jump: 'JUMP',
      dodge: 'DODGE',
      block: 'BLOCK',
      ult: 'ULT',
      ultWord: 'FORWARD!',
      crit: 'CRIT!',
      blocked: 'BLOCKED!',
      smash: 'SMASH!',
      earned: 'Coins',
      xp: 'XP',
      kills: 'Defeated',
      maxCombo: 'Max Combo',
      rarity: { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },
      noteBio: 'Artistic game interpretation inspired by historical records.'
    }
  };

  // Verified historical context summarized accurately without fabricated portraits
  const HEROES = [
    {
      id: 'kabanbay', name: 'Қабанбай батыр', weapon: 'Қылыш', weaponType: 'sword', rarity: 'legendary',
      armor: 0xb67b26, armor2: 0x5c3614, trim: 0xf4cf67, cloth: 0x4b1d12, cape: 0x991b1b, skin: 0xdca57a, metal: 0xcbd5e1, plume: 0xdc2626, glow: 0xfbbf24,
      hp: 175, dmg: 30, spd: 4.0, range: 2.55, bulk: 1.08, height: 1.04,
      face: { beard: 'full', mustache: true, browThick: 1.25, jawW: 1.06, helmStyle: 'spire' },
      bio: {
        ru: 'Қаракерей Қабанбай батыр (Ерасыл Қожағұлұлы, ок. 1692–1770) — один из главных полководцев казахского ополчения XVIII века, прозванный «Дарабоз». Участвовал в Аңырақайском и Булантинском сражениях.',
        kz: 'Қаракерей Қабанбай батыр (Ерасыл Қожағұлұлы, шамамен 1692–1770) — XVIII ғасырдағы жоңғар шапқыншылығына қарсы күрескен әйгілі қолбасшы, «Дарабоз» атанған.',
        en: 'Karakerey Kabanbay Batyr (c. 1692–1770), known as "Daraboz", was one of the foremost commanders of Kazakh forces in the 18th century, active in the Anyrakay and Bulanty battles.'
      }
    },
    {
      id: 'bogenbay', name: 'Бөгенбай батыр', weapon: 'Найза', weaponType: 'spear', rarity: 'legendary',
      armor: 0x1e5c8a, armor2: 0x0f2f4a, trim: 0xe2eef8, cloth: 0x172554, cape: 0x1d4ed8, skin: 0xd8a277, metal: 0xdbe5ef, plume: 0x38bdf8, glow: 0x38bdf8,
      hp: 165, dmg: 28, spd: 4.15, range: 3.35, bulk: 1.02, height: 1.07,
      face: { beard: 'pointed', mustache: true, browThick: 1.15, jawW: 0.96, helmStyle: 'tall' },
      bio: {
        ru: 'Қанжығалы Бөгенбай батыр (1680–1775) — выдающийся военачальник и дипломат, возглавивший объединённое войско трёх жузов на курултае в Ордабасы (1726).',
        kz: 'Қанжығалы Бөгенбай батыр (1680–1775) — үш жүздің біріккен қолын басқарған даңқты қолбасшы және дипломат, Ордабасы құрылтайының басты тұлғаларының бірі.',
        en: 'Kanzhygaly Bogenbay Batyr (1680–1775) was a renowned commander and diplomat who led the united forces of the Three Zhuzes following the Ordabasy kurultai of 1726.'
      }
    },
    {
      id: 'nauryzbay', name: 'Наурызбай батыр', weapon: 'Шоқпар', weaponType: 'mace', rarity: 'epic',
      armor: 0x8f1d2c, armor2: 0x450b14, trim: 0xf4be4f, cloth: 0x33080f, cape: 0x881337, skin: 0xd2976b, metal: 0x9aa6b5, plume: 0xf59e0b, glow: 0xf43f5e,
      hp: 205, dmg: 40, spd: 3.65, range: 2.35, bulk: 1.22, height: 1.08,
      face: { beard: 'short', mustache: true, browThick: 1.35, jawW: 1.12, helmStyle: 'ridged' },
      bio: {
        ru: 'Шапырашты Наурызбай батыр (1706–1781) — прославленный батыр Старшего жуза, соратник Абылай хана. Известен отвагой в поединках-жекпе-жек.',
        kz: 'Шапырашты Наурызбай батыр (1706–1781) — Ұлы жүздің атақты батыры, Абылай ханның сенімді серігі, жекпе-жектегі ерлігімен танылған.',
        en: 'Shapyrashty Nauryzbay Batyr (1706–1781) was a celebrated Senior Zhuz warrior and close ally of Ablai Khan, famous for his courage in single combat.'
      }
    },
    {
      id: 'rayimbek', name: 'Райымбек батыр', weapon: 'Қылыш + Қалқан', weaponType: 'shield', rarity: 'legendary',
      armor: 0x1e6b43, armor2: 0x0d3621, trim: 0xf4d15e, cloth: 0x113621, cape: 0x15803d, skin: 0xdeb086, metal: 0xe2e8f0, plume: 0xfde047, glow: 0x2dd4bf,
      hp: 170, dmg: 26, spd: 4.45, range: 2.35, bulk: 1.0, height: 1.02,
      face: { beard: 'none', mustache: true, browThick: 1.05, jawW: 0.98, helmStyle: 'wing' },
      bio: {
        ru: 'Райымбек Түкеұлы (1705–1785) — знаменитый полководец и почитаемый в народе герой Жетысу, участвовавший в освобождении земель от джунгарских отрядов.',
        kz: 'Райымбек Түкеұлы (1705–1785) — Жетісу өлкесін азат етуге үлес қосқан атақты қолбасшы, ел есінде ерекше құрметпен сақталған батыр.',
        en: 'Rayimbek Tukeuly (1705–1785) was a celebrated commander of Zhetysu who played a key role in liberating steppe territories during the 18th century.'
      }
    },
    {
      id: 'malaysary', name: 'Малайсары батыр', weapon: 'Қос қылыш', weaponType: 'twin', rarity: 'epic',
      armor: 0x0f766e, armor2: 0x063d39, trim: 0xf4c95d, cloth: 0x093332, cape: 0x0d9488, skin: 0xdda87e, metal: 0xd9e3eb, plume: 0x5eead4, glow: 0x14b8a6,
      hp: 158, dmg: 32, spd: 4.6, range: 2.45, bulk: 1.0, height: 1.02,
      face: { beard: 'short', mustache: true, browThick: 1.1, jawW: 0.97, helmStyle: 'spire' },
      bio: {
        ru: 'Малайсары Тоқтауылұлы (1700–1756) — видный батыр и дипломат XVIII века, носивший титул тархана и участвовавший в переговорах с соседними государствами.',
        kz: 'Малайсары Тоқтауылұлы (1700–1756) — XVIII ғасырдағы көрнекті батыр, тархан әрі дипломат, ел арасында ақылгөй билігімен белгілі.',
        en: 'Malaysary Toktauyluly (1700–1756) was a prominent 18th-century warrior and diplomat awarded the title of tarkhan for his military and diplomatic service.'
      }
    },
    {
      id: 'olzhabay', name: 'Олжабай батыр', weapon: 'Айбалта', weaponType: 'axe', rarity: 'rare',
      armor: 0x3730a3, armor2: 0x1e1b4b, trim: 0xc9d6e8, cloth: 0x17143b, cape: 0x4338ca, skin: 0xd59f74, metal: 0xcbd5e1, plume: 0x818cf8, glow: 0x6366f1,
      hp: 172, dmg: 34, spd: 3.9, range: 2.5, bulk: 1.1, height: 1.05,
      face: { beard: 'full', mustache: true, browThick: 1.2, jawW: 1.05, helmStyle: 'ridged' },
      bio: {
        ru: 'Олжабай Толыбайұлы (1709–1785) — прославленный батыр Среднего жуза, командующий в походах по защите Сарыарки и предгорий Баянаула.',
        kz: 'Олжабай Толыбайұлы (1709–1785) — Орта жүздің атақты батыры, Сарыарқа мен Баянауыл өңірін қорғау жорықтарының қолбасшысы.',
        en: 'Olzhabay Tolybayuly (1709–1785) was a noted Middle Zhuz commander who defended the Saryarka steppe and the Bayanaul region.'
      }
    },
    {
      id: 'bayan', name: 'Баян батыр', weapon: 'Садақ', weaponType: 'bow', rarity: 'epic',
      armor: 0x6b21a8, armor2: 0x361057, trim: 0xf0c9fc, cloth: 0x260940, cape: 0x7e22ce, skin: 0xe0b289, metal: 0xdde5ef, plume: 0xe879f9, glow: 0xc084fc,
      hp: 142, dmg: 28, spd: 4.55, range: 9.5, bulk: 0.94, height: 1.0,
      face: { beard: 'none', mustache: true, browThick: 0.98, jawW: 0.92, helmStyle: 'fur' },
      bio: {
        ru: 'Баян Қасаболатұлы (1710–1757) — один из самых известных и отважных воинов XVIII века, воспетый в поэмах и народных преданиях о борьбе с джунгарами.',
        kz: 'Баян Қасаболатұлы (1710–1757) — XVIII ғасырдағы аса айбынды батырлардың бірі, халық жырларында ерлігі ерекше дәріптелген.',
        en: 'Bayan Kasabolatuly (1710–1757) was one of the most celebrated warriors of the 18th century, honored in Kazakh oral epics and poetry.'
      }
    },
    {
      id: 'zhanibek', name: 'Жәнібек батыр', weapon: 'Найза + Қалқан', weaponType: 'spear', rarity: 'rare',
      armor: 0x9a5b13, armor2: 0x4d2b07, trim: 0xe8c47a, cloth: 0x3c2107, cape: 0xb45309, skin: 0xd9a377, metal: 0xcfd6de, plume: 0xfbbf24, glow: 0xf59e0b,
      hp: 162, dmg: 27, spd: 4.1, range: 3.15, bulk: 1.04, height: 1.03,
      face: { beard: 'pointed', mustache: true, browThick: 1.15, jawW: 1.0, helmStyle: 'spire' },
      bio: {
        ru: 'Ер Жәнібек Бердәулетұлы (1714–1792) — известный батыр и би, внёсший значительный вклад в защиту восточных рубежей Казахского ханства.',
        kz: 'Ер Жәнібек Бердәулетұлы (1714–1792) — Қазақ хандығының шығыс шекарасын қорғауда үлкен еңбек сіңірген әйгілі батыр әрі би.',
        en: 'Er Zhanibek Berdauletuly (1714–1792) was a respected batyr and bi known for defending the eastern frontiers of the Kazakh Khanate.'
      }
    },
    {
      id: 'eset', name: 'Есет батыр', weapon: 'Айбалта', weaponType: 'axe', rarity: 'epic',
      armor: 0x334155, armor2: 0x111827, trim: 0xeab308, cloth: 0x0f172a, cape: 0x475569, skin: 0xd39a70, metal: 0x94a3b8, plume: 0xeab308, glow: 0xeab308,
      hp: 185, dmg: 35, spd: 3.85, range: 2.55, bulk: 1.16, height: 1.06,
      face: { beard: 'full', mustache: true, browThick: 1.3, jawW: 1.1, helmStyle: 'tall' },
      bio: {
        ru: 'Есет Көкіұлы (1667–1749) — знаменитый тархан и батыр Младшего жуза (род Тама), один из организаторов обороны западных границ степи.',
        kz: 'Есет Көкіұлы (1667–1749) — Кіші жүздің даңқты батыры, тархан, батыс өңірлерді қорғау жорықтарын ұйымдастырушылардың бірі.',
        en: 'Eset Kokiuly (1667–1749) was a famed Junior Zhuz tarkhan and military leader who helped organize the defense of the western steppe.'
      }
    },
    {
      id: 'shakshak_zhanibek', name: 'Шақшақ Жәнібек', weapon: 'Қылыш', weaponType: 'sword', rarity: 'legendary',
      armor: 0x1d4ed8, armor2: 0x102a72, trim: 0xfde047, cloth: 0x172554, cape: 0xb91c1c, skin: 0xdeb084, metal: 0xe2e8f0, plume: 0xfde047, glow: 0xfde047,
      hp: 182, dmg: 33, spd: 4.15, range: 2.6, bulk: 1.08, height: 1.06,
      face: { beard: 'full', mustache: true, browThick: 1.2, jawW: 1.05, helmStyle: 'wing' },
      bio: {
        ru: 'Шақшақ Жәнібек Қошқарұлы (1693–1752) — первый среди казахов обладатель почётного титула тархан, выдающийся полководец и советник Абулхаир хана.',
        kz: 'Шақшақ Жәнібек Қошқарұлы (1693–1752) — қазақтан шыққан алғашқы тархандардың бірі, ірі қолбасшы және Әбілқайыр ханның кеңесшісі.',
        en: 'Shakshak Zhanibek Koshkaruly (1693–1752) was one of the first Kazakhs granted the title of tarkhan, serving as a senior commander and advisor to Abulkhair Khan.'
      }
    }
  ];

  // 15 Visually Distinct 3D Battle Arenas (distinct props, terrain, water, bridge, waterfall, fortress, lighting & weather!)
  const ARENAS = [
    { id: 1,  name: '1. Великая казахская степь', kz: '1. Ұлы Дала',          en: '1. Great Kazakh Steppe',  skyT: 0x1e3f8a, skyM: 0xc8612b, skyB: 0xf9cb6d, fog: 0xdba05c, sun: 0xfff3c4, hemiSky: 0x89b8ff, hemiGnd: 0x6b5122, road: 'dirt',  turf: 'steppe',  props: ['yurt', 'horse', 'flag', 'campfire'], weather: 'dust',    mtnH: 7.5,  mtnCol: 0x5c4f74, time: 'sunset',  water: false, bridge: false, waterfall: false, flowers: false },
    { id: 2,  name: '2. Горный перевал Алтая',   kz: '2. Алтай асуы',        en: '2. Altai Mountain Pass',  skyT: 0x164e8c, skyM: 0x4ea1d3, skyB: 0xdcf0fb, fog: 0xb7d9eb, sun: 0xffffff, hemiSky: 0xb8e0ff, hemiGnd: 0x415946, road: 'stone', turf: 'alpine',  props: ['pine', 'rock', 'flag'],               weather: 'dust',    mtnH: 13.5, mtnCol: 0x607080, time: 'morning', water: false, bridge: false, waterfall: false, flowers: false },
    { id: 3,  name: '3. Тарбагатайские горы',    kz: '3. Тарбағатай',        en: '3. Tarbagatai Peaks',     skyT: 0x26598f, skyM: 0x7ab0d4, skyB: 0xe6d8c3, fog: 0xc8c2b4, sun: 0xfff7dc, hemiSky: 0xc4ddf0, hemiGnd: 0x5e533e, road: 'stone', turf: 'steppe',  props: ['rock', 'balbal', 'pine', 'flag'],     weather: 'dust',    mtnH: 12.0, mtnCol: 0x6c655c, time: 'day',     water: false, bridge: false, waterfall: false, flowers: false },
    { id: 4,  name: '4. Берег Балхаша',          kz: '4. Балқаш жағасы',     en: '4. Lake Balkhash Shore',  skyT: 0x0b639a, skyM: 0x35a7d6, skyB: 0xc8f4f9, fog: 0x93d9e6, sun: 0xfffbe0, hemiSky: 0x9be7ff, hemiGnd: 0x7a6a42, road: 'sand',  turf: 'sand',    props: ['reed', 'rock', 'yurt'],               weather: 'dust',    mtnH: 6.2,  mtnCol: 0x507d94, time: 'day',     water: true,  bridge: false, waterfall: false, flowers: false },
    { id: 5,  name: '5. Долина реки Аягоз',      kz: '5. Аягөз өзені',       en: '5. Ayagoz River Valley',  skyT: 0x1b5e91, skyM: 0x5cb3d1, skyB: 0xdff6d6, fog: 0xb6d9c7, sun: 0xfff5c0, hemiSky: 0xb6e8f2, hemiGnd: 0x3a642c, road: 'dirt',  turf: 'meadow',  props: ['tree', 'reed', 'yurt', 'flag'],       weather: 'leaves',  mtnH: 8.2,  mtnCol: 0x566f68, time: 'day',     water: true,  bridge: true,  waterfall: false, flowers: true  },
    { id: 6,  name: '6. Ночной аул',             kz: '6. Түнгі ауыл',        en: '6. Night Aul',            skyT: 0x050816, skyM: 0x152242, skyB: 0x2b3e68, fog: 0x182542, sun: 0xe6eeff, hemiSky: 0x506ca8, hemiGnd: 0x1d2536, road: 'dirt',  turf: 'night',   props: ['yurt', 'campfire', 'horse', 'flag'],  weather: 'stars',   mtnH: 8.0,  mtnCol: 0x1f2b47, time: 'night',   water: false, bridge: false, waterfall: false, flowers: false },
    { id: 7,  name: '7. Заснеженный перевал',    kz: '7. Қарлы асу',         en: '7. Snowy Pass',           skyT: 0x4b5e73, skyM: 0x8699ad, skyB: 0xe3ebf2, fog: 0xc9d7e3, sun: 0xffffff, hemiSky: 0xdbeafe, hemiGnd: 0x8aa0b5, road: 'snow',  turf: 'snow',    props: ['snowpine', 'rock', 'flag'],           weather: 'snow',    mtnH: 14.5, mtnCol: 0x90a3b8, time: 'snow',    water: false, bridge: false, waterfall: false, flowers: false },
    { id: 8,  name: '8. Пустынный караванный путь', kz: '8. Құмды керуен жолы', en: '8. Desert Caravan Road', skyT: 0x8f3a12, skyM: 0xc96b2c, skyB: 0xf6cf95, fog: 0xdca165, sun: 0xfff0b3, hemiSky: 0xffc68a, hemiGnd: 0x8a5221, road: 'sand',  turf: 'sand',    props: ['dune', 'obelisk', 'campfire'],        weather: 'sand',    mtnH: 5.5,  mtnCol: 0xa45e2b, time: 'storm',   water: false, bridge: false, waterfall: false, flowers: false },
    { id: 9,  name: '9. Каменная крепость',      kz: '9. Тас қамал',         en: '9. Stone Fortress',       skyT: 0x263242, skyM: 0x5c6f82, skyB: 0xc2b29b, fog: 0x8b867f, sun: 0xffe4b8, hemiSky: 0x99aec4, hemiGnd: 0x4f4b44, road: 'stone', turf: 'alpine',  props: ['tower', 'flag', 'campfire'],          weather: 'dust',    mtnH: 9.5,  mtnCol: 0x4b5563, time: 'fog',     water: false, bridge: false, waterfall: false, flowers: false },
    { id: 10, name: '10. Цветущая весенняя степь', kz: '10. Көктемгі дала',   en: '10. Blooming Spring Steppe', skyT: 0x1668b3, skyM: 0x5cb3e8, skyB: 0xdff5f0, fog: 0xbce6e2, sun: 0xfff9cc, hemiSky: 0xbce8ff, hemiGnd: 0x4b7d2b, road: 'dirt', turf: 'meadow', props: ['yurt', 'horse', 'tree'],              weather: 'petals',  mtnH: 7.0,  mtnCol: 0x5d827e, time: 'morning', water: false, bridge: false, waterfall: false, flowers: true  },
    { id: 11, name: '11. Осенний лес',           kz: '11. Күзгі орман',      en: '11. Autumn Forest',       skyT: 0x463a52, skyM: 0xb05b32, skyB: 0xf4bc7a, fog: 0xd1945c, sun: 0xffe8a3, hemiSky: 0xffc68f, hemiGnd: 0x6b3a1c, road: 'dirt',  turf: 'autumn',  props: ['autumn', 'rock', 'campfire'],         weather: 'leaves',  mtnH: 8.8,  mtnCol: 0x734a36, time: 'sunset',  water: false, bridge: false, waterfall: false, flowers: false },
    { id: 12, name: '12. Горное озеро',          kz: '12. Көлсай көлі',      en: '12. Mountain Lake',       skyT: 0x0f3b5c, skyM: 0x2e7d94, skyB: 0xb9e3df, fog: 0x8cc2be, sun: 0xf2ffff, hemiSky: 0x9de0e0, hemiGnd: 0x264d42, road: 'stone', turf: 'alpine',  props: ['pine', 'reed', 'rock'],               weather: 'rain',    mtnH: 13.0, mtnCol: 0x3f6166, time: 'fog',     water: true,  bridge: true,  waterfall: false, flowers: false },
    { id: 13, name: '13. Древнее поселение',     kz: '13. Көне шаһар',       en: '13. Ancient Settlement',  skyT: 0x161233, skyM: 0x3b2c68, skyB: 0x8c5694, fog: 0x563e75, sun: 0xeef2ff, hemiSky: 0x8c7bc2, hemiGnd: 0x3c2e4f, road: 'stone', turf: 'night',   props: ['mazar', 'balbal', 'campfire'],        weather: 'stars',   mtnH: 8.5,  mtnCol: 0x342654, time: 'night',   water: false, bridge: false, waterfall: false, flowers: false },
    { id: 14, name: '14. Долина водопадов',      kz: '14. Сарқырама алқабы', en: '14. Waterfall Valley',    skyT: 0x0d5b7d, skyM: 0x3f9cb8, skyB: 0xcff5ef, fog: 0x9cd6d9, sun: 0xfffce8, hemiSky: 0xb0f0f0, hemiGnd: 0x2d5e43, road: 'stone', turf: 'meadow',  props: ['pine', 'rock', 'reed'],               weather: 'rain',    mtnH: 12.5, mtnCol: 0x3f6a73, time: 'day',     water: true,  bridge: true,  waterfall: true,  flowers: true  },
    { id: 15, name: '15. Арена великого хана',   kz: '15. Ұлы хан ордасы',   en: '15. Great Khan Arena',    skyT: 0x2d1007, skyM: 0x8a3a0d, skyB: 0xf4b942, fog: 0xb06e24, sun: 0xfff3b0, hemiSky: 0xffdf80, hemiGnd: 0x5c3610, road: 'royal', turf: 'royal',   props: ['palace', 'tower', 'flag', 'campfire'], weather: 'ember',  mtnH: 10.0, mtnCol: 0x6b3a12, time: 'sunset',  water: false, bridge: false, waterfall: false, flowers: false }
  ];

  return { I18N, HEROES, ARENAS };
})();

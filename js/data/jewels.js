(function () {
  window.POE2 = window.POE2 || {};

  window.POE2.JEWELS = [
    // Rare Jewels
    {
      id: 'rare_ruby_slam',
      nameRu: 'Багровый рубин Слэмов',
      nameEn: 'Crimson Ruby (Slam & Armour)',
      rarity: 'rare',
      color: '#d9534f',
      radius: 0,
      stats: ['+16% к урону ближнего боя', '+18% к Броне', '+15% к накоплению оглушения', '+20 к максимуму Здоровья'],
      mods: { dpsPct: 16, armourPct: 18, life: 20 }
    },
    {
      id: 'rare_ruby_fire',
      nameRu: 'Пылающий рубин Огня',
      nameEn: 'Crimson Ruby (Fire & Ignite)',
      rarity: 'rare',
      color: '#d9534f',
      radius: 0,
      stats: ['+18% к урону огнём', '+15% к силе поджога', '+12% к области действия', '+2% к макс. сопротивлению огню'],
      mods: { dpsPct: 18, maxFireRes: 2, life: 15 }
    },
    {
      id: 'rare_emerald_lightning',
      nameRu: 'Грозовой изумруд Снарядов',
      nameEn: 'Viridian Emerald (Bow / Xbow)',
      rarity: 'rare',
      color: '#4da66b',
      radius: 0,
      stats: ['+16% к урону снарядами', '+6% к скорости атаки', '+18% к Уклонению', '+15% к шансу Шока'],
      mods: { dpsPct: 22, evasionPct: 18 }
    },
    {
      id: 'rare_emerald_crit',
      nameRu: 'Смертоносный изумруд Крита',
      nameEn: 'Viridian Emerald (Crit & Poison)',
      rarity: 'rare',
      color: '#4da66b',
      radius: 0,
      stats: ['+18% к шансу критического удара', '+20% к критическому урону', '+14% к урону ядом и кровотечением'],
      mods: { critChance: 18, dpsPct: 18 }
    },
    {
      id: 'rare_sapphire_caster',
      nameRu: 'Тайный сапфир Архимага',
      nameEn: 'Cobalt Sapphire (Mana & Spell)',
      rarity: 'rare',
      color: '#4a8fd4',
      radius: 0,
      stats: ['+16% к урону чарами', '+15% к максимуму Маны', '+18% к регенерации маны', '+15% к Энергощиту'],
      mods: { dpsPct: 16, manaPct: 15, esPct: 15 }
    },
    {
      id: 'rare_sapphire_minion',
      nameRu: 'Некротический сапфир Призыва',
      nameEn: 'Cobalt Sapphire (Minion & ES)',
      rarity: 'rare',
      color: '#4a8fd4',
      radius: 0,
      stats: ['+18% к урону миньонов', '+18% к максимуму Энергощита', '+10 к Духу (Spirit)', '+12% ко всем стихийным резистам'],
      mods: { dpsPct: 18, esPct: 18, spirit: 10, allRes: 12 }
    },

    // Unique PoE 2 Radius Jewels
    {
      id: 'against_the_darkness_spirit',
      nameRu: 'Против Тьмы (Дух + Молния)',
      nameEn: 'Against the Darkness (Spirit & Lightning)',
      rarity: 'unique',
      color: '#e8c468',
      radius: 1500,
      stats: [
        'Большой радиус (1500)',
        '+10 к Духу за каждый выделенный Значимый узел в радиусе',
        '+4% доп. урона молнией за каждый Значимый узел в радиусе'
      ],
      mods: { spirit: 15 },
      perNotableInRadius: { spirit: 10, dpsPct: 5 }
    },
    {
      id: 'against_the_darkness_fire',
      nameRu: 'Против Тьмы (Здоровье + Огонь)',
      nameEn: 'Against the Darkness (Life & Fire)',
      rarity: 'unique',
      color: '#e8c468',
      radius: 1500,
      stats: [
        'Большой радиус (1500)',
        '+3% к максимуму Здоровья за каждый Значимый узел в радиусе',
        '+4% доп. урона огнём за каждый Значимый узел в радиусе'
      ],
      mods: { life: 25 },
      perNotableInRadius: { lifePct: 3, dpsPct: 5 }
    },
    {
      id: 'time_lost_ruby',
      nameRu: 'Потерянный во времени Рубин',
      nameEn: 'Time-Lost Ruby',
      rarity: 'unique',
      color: '#e8c468',
      radius: 1000,
      stats: [
        'Средний радиус (1000)',
        '+4% к Броне и +2% к урону атак за каждый малый узел в радиусе',
        '+15 к Силе'
      ],
      mods: { str: 15 },
      perSmallInRadius: { armourPct: 4, dpsPct: 2 }
    },
    {
      id: 'time_lost_emerald',
      nameRu: 'Потерянный во времени Изумруд',
      nameEn: 'Time-Lost Emerald',
      rarity: 'unique',
      color: '#e8c468',
      radius: 1000,
      stats: [
        'Средний радиус (1000)',
        '+4% к Уклонению и +3% к шансу крита за каждый малый узел в радиусе',
        '+15 к Ловкости'
      ],
      mods: { dex: 15 },
      perSmallInRadius: { evasionPct: 4, critChance: 3 }
    },
    {
      id: 'time_lost_sapphire',
      nameRu: 'Потерянный во времени Сапфир',
      nameEn: 'Time-Lost Sapphire',
      rarity: 'unique',
      color: '#e8c468',
      radius: 1000,
      stats: [
        'Средний радиус (1000)',
        '+3% к Энергощиту и +2% к Мане за каждый малый узел в радиусе',
        '+15 к Интеллекту'
      ],
      mods: { int: 15 },
      perSmallInRadius: { esPct: 3, manaPct: 2 }
    },
    {
      id: 'controlled_metamorphosis',
      nameRu: 'Контролируемая метаморфоза',
      nameEn: 'Controlled Metamorphosis',
      rarity: 'unique',
      color: '#c46bff',
      radius: 1500,
      stats: [
        'Большой радиус (1500)',
        '+10% ко всем стихийным сопротивлениям',
        '+6% к урону за каждый Значимый узел в радиусе'
      ],
      mods: { allRes: 10, chaosRes: 10 },
      perNotableInRadius: { dpsPct: 6 }
    }
  ];

  window.POE2.JewelLookup = {};
  window.POE2.JEWELS.forEach((j) => {
    window.POE2.JewelLookup[j.id] = j;
  });
})();

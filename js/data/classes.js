(function () {
  window.POE2 = window.POE2 || {};

  function makeAscTree(ascId, notables) {
    // 6-node symmetric mini-tree: root -> 4 major notables (2 branches of 2, or 1 root + 2 minor + 4 notables)
    // We use 7 nodes total: 1 start (0 cost), 2 small travel (cost 1 each? In PoE2 1st ascendancy trial gives 2 pts: small + notable)
    // Even cleaner: 8 points total in PoE2: 4 trials x 2 points = 8 points (4 small travel nodes + 4 major notables).
    // Let's provide a clear 8-node Ascendancy tree: start (free), 4 small nodes (1 pt each) leading to 4 major notables (1 pt each) = 8 pts max!
    const [n1, n2, n3, n4] = notables;
    return {
      nodes: [
        { id: `${ascId}_start`, nameRu: 'Сердце Восхождения', nameEn: 'Ascendancy Origin', type: 'start', x: 150, y: 188, desc: 'Начальная точка подкласса.' },
        { id: `${ascId}_m1`, nameRu: 'Малый узел I', nameEn: 'Minor Node', type: 'minor', x: 75, y: 145, desc: '+10% к основному урону и +5% к скорости' },
        { id: `${ascId}_n1`, nameRu: n1.nameRu, nameEn: n1.nameEn, type: 'notable', x: 52, y: 92, desc: n1.desc, mods: n1.mods || {} },
        { id: `${ascId}_m2`, nameRu: 'Малый узел II', nameEn: 'Minor Node', type: 'minor', x: 52, y: 45, desc: '+12% к защитным показателям' },
        { id: `${ascId}_n2`, nameRu: n2.nameRu, nameEn: n2.nameEn, type: 'notable', x: 108, y: 32, desc: n2.desc, mods: n2.mods || {} },
        { id: `${ascId}_m3`, nameRu: 'Малый узел III', nameEn: 'Minor Node', type: 'minor', x: 225, y: 145, desc: '+10% к скорости атаки/сотворения и выживаемости' },
        { id: `${ascId}_n3`, nameRu: n3.nameRu, nameEn: n3.nameEn, type: 'notable', x: 248, y: 92, desc: n3.desc, mods: n3.mods || {} },
        { id: `${ascId}_m4`, nameRu: 'Малый узел IV', nameEn: 'Minor Node', type: 'minor', x: 248, y: 45, desc: '+15% к критическому или стихийному эффекту' },
        { id: `${ascId}_n4`, nameRu: n4.nameRu, nameEn: n4.nameEn, type: 'notable', x: 192, y: 32, desc: n4.desc, mods: n4.mods || {} }
      ],
      edges: [
        [`${ascId}_start`, `${ascId}_m1`],
        [`${ascId}_m1`, `${ascId}_n1`],
        [`${ascId}_n1`, `${ascId}_m2`],
        [`${ascId}_m2`, `${ascId}_n2`],
        [`${ascId}_start`, `${ascId}_m3`],
        [`${ascId}_m3`, `${ascId}_n3`],
        [`${ascId}_n3`, `${ascId}_m4`],
        [`${ascId}_m4`, `${ascId}_n4`]
      ]
    };
  }

  window.POE2.CLASSES = [
    {
      id: 'warrior',
      nameRu: 'Воин',
      nameEn: 'Warrior',
      primaryAttr: 'str',
      attrsLabel: 'Сила',
      attrs: { str: 24, dex: 10, int: 10 },
      weaponFocus: 'Двуручные булавы, щиты, слэмы и оглушение',
      baseLife: 620,
      baseMana: 180,
      baseEs: 0,
      baseSpirit: 100,
      startNodeId: '47175',
      realName: 'Warrior',
      bgFile: 'background-warrior.webp',
      angleDeg: 150,
      color: '#d9534f',
      lore: 'Несокрушимый боец ближнего боя, сокрушающий землю тяжёлыми ударами и броней.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M8 6h16v10c0 6-8 11-8 11s-8-5-8-11V6z" fill="#3a1919" stroke="#d9534f" stroke-width="2"/><path d="M16 9v14M11 14h10" stroke="#e8c468" stroke-width="2"/></svg>',
      ascendancies: [
        {
          id: 'titan',
          nameRu: 'Титан',
          nameEn: 'Titan',
          summary: 'Колоссальная мощь слэмов, усиление малых пассивных умений и сокрушительное оглушение.',
          tree: makeAscTree('titan', [
            { nameRu: 'Мощь земли', nameEn: 'Earthbreaker', desc: '25% шанс вызвать повторный удар слэма (Aftershock).', mods: { dpsPct: 22 } },
            { nameRu: 'Наследие предков', nameEn: 'Ancestral Empowerment', desc: 'Каждый второй слэм усилен (Ancestrally Boosted): +40% области и урона.', mods: { dpsPct: 28 } },
            { nameRu: 'Сокрушительные удары', nameEn: 'Crushing Impacts', desc: 'Удары наносят сокрушительное оглушение и +50% урона по оглушённым.', mods: { dpsPct: 18 } },
            { nameRu: 'Исполинская кровь', nameEn: 'Hulking Form', desc: '+50% к эффекту всех малых пассивных умений на древе.', mods: { life: 120, armourPct: 30 } }
          ])
        },
        {
          id: 'warbringer',
          nameRu: 'Вестник войны',
          nameEn: 'Warbringer',
          summary: 'Боевые кличи без перезарядки, тотемы предков и разрушение брони врагов.',
          tree: makeAscTree('warbringer', [
            { nameRu: 'Глас войны', nameEn: "Warcaller's Bellow", desc: 'Боевые кличи взрывают трупы и не имеют перезарядки.', mods: { dpsPct: 18 } },
            { nameRu: 'Духи предков', nameEn: 'Answered Call', desc: 'Призыв древних духов при установке тотемов.', mods: { dpsPct: 20 } },
            { nameRu: 'Слом брони', nameEn: 'Anvil’s Weight', desc: 'Удары полностью разрушают броню цели при оглушении.', mods: { dpsPct: 25 } },
            { nameRu: 'Оплот черепахи', nameEn: 'Turtle Charm', desc: 'Шанс блока увеличен, +35% к броне от щита.', mods: { armourPct: 45, life: 90 } }
          ])
        },
        {
          id: 'smith_of_kitava',
          nameRu: 'Кузнец Китавы',
          nameEn: 'Smith of Kitava',
          summary: 'Закалка собственного доспеха на огнестойкость и огненные удары кузни.',
          tree: makeAscTree('smith_of_kitava', [
            { nameRu: 'Живая кузня', nameEn: 'Living Weapon', desc: 'Наносит дополнительный урон огнём от максимальной брони.', mods: { dpsPct: 24 } },
            { nameRu: 'Закалённый доспех', nameEn: 'Tempered Plate', desc: '+5% к макс. сопротивлению огню и конвертация физ. урона в огонь.', mods: { armourPct: 40, life: 110 } },
            { nameRu: 'Пылающий горн', nameEn: 'Coal Stoker', desc: '50% сопротивлений огню применяются также к холоду и молнии.', mods: { life: 80 } },
            { nameRu: 'Молот Китавы', nameEn: 'Forged in Flame', desc: 'Огненные слэмы оставляют горящую землю и пробивают 20% резиста.', mods: { dpsPct: 26 } }
          ])
        }
      ]
    },
    {
      id: 'mercenary',
      nameRu: 'Наёмник',
      nameEn: 'Mercenary',
      primaryAttr: 'str_dex',
      attrsLabel: 'Сила / Ловкость',
      attrs: { str: 18, dex: 18, int: 10 },
      weaponFocus: 'Арбалеты, тактические гранаты и стихийные болты',
      baseLife: 560,
      baseMana: 210,
      baseEs: 0,
      baseSpirit: 100,
      startNodeId: '50986',
      realName: 'Mercenary',
      bgFile: 'background-mercenary.webp',
      angleDeg: 90,
      color: '#d98236',
      lore: 'Мастер арбалета и пороховых гранат, меняющий тип боеприпасов под любую угрозу.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="10" fill="#2d1f14" stroke="#d98236" stroke-width="2"/><path d="M8 16h16M16 8v16" stroke="#e8c468" stroke-width="1.6"/></svg>',
      ascendancies: [
        {
          id: 'witchhunter',
          nameRu: 'Охотник на ведьм',
          nameEn: 'Witchhunter',
          summary: 'Оберег от магии (Sorcery Ward), взрывная зачистка и быстрая казнь боссов.',
          tree: makeAscTree('witchhunter', [
            { nameRu: 'Безжалостность', nameEn: 'Pitiless Killer', desc: 'Добивание врагов ниже 10% здоровья (уникальных — ниже 5%).', mods: { dpsPct: 18 } },
            { nameRu: 'Истребление', nameEn: 'Zealous Inquisition', desc: '10% шанс взорвать убитого врага на 100% его здоровья.', mods: { dpsPct: 22 } },
            { nameRu: 'Магический барьер', nameEn: 'Sorcery Ward', desc: 'Щит, поглощающий стихийный урон вместо здоровья.', mods: { armourPct: 20, evasionPct: 20, life: 70 } },
            { nameRu: 'Концентрация огня', nameEn: 'Concentrate Fire', desc: '+30% урона по врагам с полным или высоким показателем концентрации.', mods: { dpsPct: 26 } }
          ])
        },
        {
          id: 'gemling_legionnaire',
          nameRu: 'Легионер самоцветов',
          nameEn: 'Gemling Legionnaire',
          summary: '+3 слота умений, удвоение бонусов атрибутов к камням и +14% качества камней.',
          tree: makeAscTree('gemling_legionnaire', [
            { nameRu: 'Кристальная адаптация', nameEn: 'Adaptive Capability', desc: 'Требования камней удовлетворяются наивысшим атрибутом.', mods: { str: 20, dex: 20, int: 20 } },
            { nameRu: 'Кристальное мастерство', nameEn: 'Gem Studded', desc: '+14% к качеству всех активных камней умений.', mods: { dpsPct: 24 } },
            { nameRu: 'Встроенная эффективность', nameEn: 'Integrated Efficiency', desc: '+3 дополнительных слота камней и снижение затрат маны на 20%.', mods: { mana: 90, dpsPct: 16 } },
            { nameRu: 'Улучшенный метаболизм', nameEn: 'Enhanced Effectiveness', desc: 'Удвоенные бонусы от силы, ловкости и интеллекта.', mods: { life: 110, evasionPct: 20 } }
          ])
        },
        {
          id: 'tactician',
          nameRu: 'Тактик',
          nameEn: 'Tactician',
          summary: 'Подавление (Pin), шквал знамён и снижение резервации Духа для ауры.',
          tree: makeAscTree('tactician', [
            { nameRu: 'Оглушающий залп', nameEn: 'Suppressing Fire', desc: 'Снаряды накладывают Пригвождение (Pin), обездвиживая врагов.', mods: { dpsPct: 18 } },
            { nameRu: 'Полировка ствола', nameEn: 'Polish That Gear', desc: 'Ускорение перезарядки гранат и арбалета на 25%.', mods: { dpsPct: 22 } },
            { nameRu: 'Полевой командир', nameEn: 'A Solid Plan', desc: 'На 50% меньше резервации Духа постоянными аурами.', mods: { spirit: 40 } },
            { nameRu: 'Прикрытие с воздуха', nameEn: 'Artillery Support', desc: 'Шквалы стрел и тотемы получают +30% скорости.', mods: { dpsPct: 22 } }
          ])
        }
      ]
    },
    {
      id: 'ranger',
      nameRu: 'Охотница',
      nameEn: 'Ranger',
      primaryAttr: 'dex',
      attrsLabel: 'Ловкость',
      attrs: { str: 10, dex: 24, int: 10 },
      weaponFocus: 'Луки, цепные молнии, яды и молниеносное уклонение',
      baseLife: 510,
      baseMana: 220,
      baseEs: 0,
      baseSpirit: 100,
      startNodeId: '50459',
      realName: 'Ranger',
      bgFile: 'background-ranger.webp',
      angleDeg: 30,
      color: '#4da66b',
      lore: 'Стремительная лучница, осыпающая поле боя градом стрел и ловушками молнии.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M9 24C9 14 15 8 23 7M9 24L23 7M19 7h4v4" fill="none" stroke="#4da66b" stroke-width="2.2"/></svg>',
      ascendancies: [
        {
          id: 'deadeye',
          nameRu: 'Снайпер',
          nameEn: 'Deadeye',
          summary: 'Попутный ветер (Tailwind), дополнительные снаряды и сокрушительный урон на дистанции.',
          tree: makeAscTree('deadeye', [
            { nameRu: 'Попутный ветер', nameEn: 'Gathering Winds', desc: 'Даёт заряды Попутного ветра (+скорость передвижения, атаки и уклонения).', mods: { evasionPct: 35, dpsPct: 18 } },
            { nameRu: 'Бесконечный колчан', nameEn: 'Endless Munitions', desc: 'Умения выпускают +1 дополнительный снаряд.', mods: { dpsPct: 32 } },
            { nameRu: 'Дальний выстрел', nameEn: 'Far Shot', desc: 'До +30% больше урона снарядами по мере удаления от цели.', mods: { dpsPct: 24 } },
            { nameRu: 'Точка опоры', nameEn: 'Wind Ward', desc: 'Снижает получаемый урон на 3% за каждый заряд Попутного ветра.', mods: { life: 80, evasionPct: 25 } }
          ])
        },
        {
          id: 'pathfinder',
          nameRu: 'Следопыт',
          nameEn: 'Pathfinder',
          summary: 'Удвоенные стаки яда, кислотные флаконы и иммунитет к замедлениям.',
          tree: makeAscTree('pathfinder', [
            { nameRu: 'Заразные токсины', nameEn: 'Contagious Contamination', desc: 'Убитые отравленные враги распространяют сильнейший яд вокруг.', mods: { dpsPct: 22 } },
            { nameRu: 'Неудержимый бег', nameEn: 'Relentless Pursuit', desc: 'Иммунитет к замедлениям при атаке на ходу.', mods: { evasionPct: 30 } },
            { nameRu: 'Переполнение ядом', nameEn: 'Overwhelming Toxicity', desc: 'Удваивает максимум зарядов яда на цели.', mods: { dpsPct: 34 } },
            { nameRu: 'Алхимическая стойкость', nameEn: 'Enduring Elixirs', desc: 'Флаконы здоровья продолжают лечить даже при полном HP.', mods: { life: 100 } }
          ])
        }
      ]
    },
    {
      id: 'huntress',
      nameRu: 'Копейщица',
      nameEn: 'Huntress',
      primaryAttr: 'dex',
      attrsLabel: 'Ловкость',
      attrs: { str: 12, dex: 22, int: 10 },
      weaponFocus: 'Копьё и баклер, парирование, метание копья и кровотечение',
      baseLife: 530,
      baseMana: 205,
      baseEs: 0,
      baseSpirit: 100,
      startNodeId: '50459',
      realName: 'Huntress',
      bgFile: 'background-huntress.webp',
      angleDeg: 30,
      color: '#63b884',
      lore: 'Искусная воительница Азмери, совмещающая парирование баклером и молниеносные броски копья.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M6 26L25 7M19 6l7 1-1 7" fill="none" stroke="#63b884" stroke-width="2.2"/><circle cx="11" cy="21" r="4" fill="#1b3022" stroke="#e8c468" stroke-width="1.5"/></svg>',
      ascendancies: [
        {
          id: 'amazon',
          nameRu: 'Амазонка',
          nameEn: 'Amazon',
          summary: 'Преобразование меткости в шанс крита, выявление уязвимостей боссов и усиление стихий.',
          tree: makeAscTree('amazon', [
            { nameRu: 'Критическая точность', nameEn: 'Critical Strike', desc: 'Избыточная меткость добавляется к базовому шансу критического удара.', mods: { critChance: 35, dpsPct: 24 } },
            { nameRu: 'Охота на уязвимость', nameEn: 'Predatory Instinct', desc: 'Подсвечивает слабые места редких врагов и боссов (+40% урона).', mods: { dpsPct: 28 } },
            { nameRu: 'Стихийная настойка', nameEn: 'Elemental Infusion', desc: 'Расходует заряды ярости/бешенства для стихийных взрывов.', mods: { dpsPct: 22 } },
            { nameRu: 'Защита джунглей', nameEn: 'Azmeri Brew', desc: 'Флаконы восстанавливают также энергощит и уклонение.', mods: { evasionPct: 35, life: 80 } }
          ])
        },
        {
          id: 'ritualist',
          nameRu: 'Ритуалистка',
          nameEn: 'Ritualist',
          summary: 'Третий слот кольца, жертвенная кровь и кража модификаторов редких монстров.',
          tree: makeAscTree('ritualist', [
            { nameRu: 'Неосквернённая плоть', nameEn: 'Unfurled Finger', desc: 'Позволяет носить 3-е кольцо и усиливает эффекты колец на 25%.', mods: { life: 90, dpsPct: 20 } },
            { nameRu: 'Ритуал крови', nameEn: 'Blood Boil', desc: 'Кровоточащие враги взрываются с порчей крови при смерти.', mods: { dpsPct: 26 } },
            { nameRu: 'Тёмное жертвоприношение', nameEn: 'Ritual Sacrifice', desc: 'Поглощает свойства убитых редких монстров на 20 секунд.', mods: { dpsPct: 24, evasionPct: 25 } },
            { nameRu: 'Мистический амулет', nameEn: 'Mystic Attunement', desc: '+25% к эффективности амулета и оберегов (Charms).', mods: { spirit: 25, life: 70 } }
          ])
        },
        {
          id: 'spirit_walker',
          nameRu: 'Духовный странник',
          nameEn: 'Spirit Walker',
          summary: 'Два верных спутника, стихийные вихри и динамичная синергия копий и зверей Азмери.',
          tree: makeAscTree('spirit_walker', [
            { nameRu: 'Зов Азмери', nameEn: 'Azmeri Companion', desc: 'Усиливает урон и выживаемость спутников на 40%.', mods: { spirit: 30, dpsPct: 20 } },
            { nameRu: 'Мастерство вихря', nameEn: 'Whirling Gale', desc: 'Вихрь (Twister) поглощает стихии с земли и наносит +30% больше урона.', mods: { dpsPct: 28 } },
            { nameRu: 'Отскок и ярость', nameEn: 'Agile Disengage', desc: 'Отскок (Disengage) даёт заряды Бешенства и ускоряет атаку.', mods: { evasionPct: 35, dpsPct: 18 } },
            { nameRu: 'Единство стаи', nameEn: 'Pack Synergy', desc: 'Вы и ваши спутники получаете +25% к скорости атаки и криту.', mods: { critChance: 25, dpsPct: 24 } }
          ])
        }
      ]
    },
    {
      id: 'monk',
      nameRu: 'Монах',
      nameEn: 'Monk',
      primaryAttr: 'dex_int',
      attrsLabel: 'Ловкость / Инт.',
      attrs: { str: 10, dex: 18, int: 18 },
      weaponFocus: 'Боевые посохи, стихийные комбо, колокол и уклонение + щит',
      baseLife: 500,
      baseMana: 240,
      baseEs: 120,
      baseSpirit: 100,
      startNodeId: '44683',
      realName: 'Monk',
      bgFile: 'background-monk.webp',
      angleDeg: 330,
      color: '#48b0c7',
      lore: 'Мастер боевого посоха, превращающий импульс движений в удары грома и льда.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="10" fill="#13252a" stroke="#48b0c7" stroke-width="2"/><path d="M16 6a10 10 0 0 1 0 20a5 5 0 0 1 0-10a5 5 0 0 0 0-10z" fill="#48b0c7" opacity="0.45"/></svg>',
      ascendancies: [
        {
          id: 'invoker',
          nameRu: 'Заклинатель',
          nameEn: 'Invoker',
          summary: 'Дух от уклонения и энергощита брони, игнор стихийного сопротивления на критах и аватар бури.',
          tree: makeAscTree('invoker', [
            { nameRu: 'Душа ветра', nameEn: 'Lead me through Grace', desc: '+1 к максимуму Духа за каждые 15 уклонения или 6 ЭЩ на броне.', mods: { spirit: 60 } },
            { nameRu: 'Ярость стихий', nameEn: 'Sunder my Enemies', desc: 'Критические удары игнорируют стихийные сопротивления врагов.', mods: { dpsPct: 32, critChance: 25 } },
            { nameRu: 'Вестник бурь', nameEn: '...and Protect me from Harm', desc: 'Уклонение также даёт снижение физического урона как броня.', mods: { evasionPct: 35, armourPct: 35 } },
            { nameRu: 'Освобождённый аватар', nameEn: 'Unbound Avatar', desc: 'Накапливает ярость стихий для активации формы Аватара (+40% урона стихиями).', mods: { dpsPct: 26 } }
          ])
        },
        {
          id: 'martial_artist',
          nameRu: 'Мастер боевых искусств',
          nameEn: 'Martial Artist',
          summary: 'Сокрушительный безоружный стиль (Way of the Stonefist), комбо-заряды и ураганная скорость атак.',
          tree: makeAscTree('martial_artist', [
            { nameRu: 'Путь каменного кулака', nameEn: 'Way of the Stonefist', desc: 'Усиливает безоружные атаки (Hollow Palm) на +35% физ. и стихийного урона.', mods: { dpsPct: 32 } },
            { nameRu: 'Безупречный поток', nameEn: 'Flowing Momentum', desc: 'Каждая третья атака даёт Заряд энергии и восстанавливает ЭЩ.', mods: { es: 120, dpsPct: 20 } },
            { nameRu: 'Шквал ладоней', nameEn: 'Palm Tempest', desc: '+25% больше скорости атаки без оружия и с боевым посохом.', mods: { dpsPct: 24, evasionPct: 30 } },
            { nameRu: 'Громовой резонанс', nameEn: 'Thunderous Cadence', desc: 'Заряды энергии усиливают критический урон на 50%.', mods: { critChance: 30, dpsPct: 26 } }
          ])
        },
        {
          id: 'acolyte_of_chayula',
          nameRu: 'Апостол Чаюлы',
          nameEn: 'Acolyte of Chayula',
          summary: 'Урон хаосом, похищение энергощита и тьма вместо Духа.',
          tree: makeAscTree('acolyte_of_chayula', [
            { nameRu: 'Реальность разлома', nameEn: 'Waking Dream', desc: 'Призывает пламя Чаюлы в бою для урона хаосом и восстановления маны.', mods: { dpsPct: 22 } },
            { nameRu: 'Похищение пустоты', nameEn: 'Consuming Questions', desc: 'Похищение маны также мгновенно восполняет Энергощит.', mods: { es: 150, mana: 80 } },
            { nameRu: 'Тёмный обет', nameEn: 'Embrace the Darkness', desc: 'Создаёт щит Тьмы, поглощающий входящий урон до 1000 ед.', mods: { es: 180 } },
            { nameRu: 'Дар Хаоса', nameEn: 'Chayula’s Gift', desc: 'Добавляет до 35% урона в виде экстра-урона хаосом.', mods: { dpsPct: 30 } }
          ])
        }
      ]
    },
    {
      id: 'sorceress',
      nameRu: 'Чародейка',
      nameEn: 'Sorceress',
      primaryAttr: 'int',
      attrsLabel: 'Интеллект',
      attrs: { str: 10, dex: 10, int: 24 },
      weaponFocus: 'Заклинания молнии, холода и огня, срабатывание при статусах',
      baseLife: 450,
      baseMana: 340,
      baseEs: 180,
      baseSpirit: 100,
      startNodeId: '54447',
      realName: 'Sorceress',
      bgFile: 'background-sorceress.webp',
      angleDeg: 270,
      color: '#4a8fd4',
      lore: 'Повелительница чистой стихийной магии, обращающая врагов в пепел и ледяные статуи.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><polygon points="16,4 26,16 16,28 6,16" fill="#132236" stroke="#4a8fd4" stroke-width="2"/><circle cx="16" cy="16" r="4" fill="#89c4ff"/></svg>',
      ascendancies: [
        {
          id: 'stormweaver',
          nameRu: 'Ткачиха бурь',
          nameEn: 'Stormweaver',
          summary: 'Двойной Шок, регенерация маны и стихийные бури при критах.',
          tree: makeAscTree('stormweaver', [
            { nameRu: 'Постоянный ветер', nameEn: 'Constant Gale', desc: 'Постоянный Arcane Surge (+20% скорости сотворения и реген маны).', mods: { mana: 120, dpsPct: 20 } },
            { nameRu: 'Сердце грозы', nameEn: 'Strike Twice', desc: 'Позволяет наложить два заряда Шока на одну цель.', mods: { dpsPct: 32 } },
            { nameRu: 'Стихийный шторм', nameEn: 'Tempest Caller', desc: 'Криты заклинаниями вызывают стихийный шторм по области.', mods: { dpsPct: 24, critChance: 25 } },
            { nameRu: 'Сила потока', nameEn: 'Force of Will', desc: '+1% к эффекту Arcane Surge за каждые 15 макс. маны.', mods: { mana: 150, dpsPct: 18 } }
          ])
        },
        {
          id: 'chronomancer',
          nameRu: 'Хрономант',
          nameEn: 'Chronomancer',
          summary: 'Замедление времени, сброс кулдаунов (Time Snap) и возврат в прошлую точку.',
          tree: makeAscTree('chronomancer', [
            { nameRu: 'Искажение времени', nameEn: 'Apex of the Moment', desc: 'Враги поблизости замедлены на 20% в пространстве времени.', mods: { es: 110 } },
            { nameRu: 'Мгновенный откат', nameEn: 'Now and Again', desc: '33% шанс не уйти на перезарядку при использовании умения.', mods: { dpsPct: 24 } },
            { nameRu: 'Остановка времени', nameEn: 'Time Freeze', desc: 'Умение замораживает всех врагов и боссов на экране.', mods: { dpsPct: 18 } },
            { nameRu: 'Зыбучие пески', nameEn: 'Quicksand Hourglass', desc: 'Каждые 12 сек даёт +50% скорости сотворения на 4 секунды.', mods: { dpsPct: 26 } }
          ])
        },
        {
          id: 'disciple_of_varashta',
          nameRu: 'Ученица Варашты',
          nameEn: 'Disciple of Varashta',
          summary: 'Призыв джиннов-защитников и мистические печати стихий.',
          tree: makeAscTree('disciple_of_varashta', [
            { nameRu: 'Печать Джинна', nameEn: 'Djinn’s Command', desc: 'Призывает верного джинна, усиливающего заклинания огня и молнии.', mods: { dpsPct: 22 } },
            { nameRu: 'Барьер Варашты', nameEn: 'Sacred Ward', desc: 'Увеличивает энергощит и его задержку перезарядки на 35%.', mods: { es: 180 } },
            { nameRu: 'Песчаная буря', nameEn: 'Sands of Time', desc: 'Заклинания накладывают ослепление и ослабление стихий.', mods: { dpsPct: 20 } },
            { nameRu: 'Древний обет', nameEn: 'Varashta’s Blessing', desc: '+25% к урону от всех срабатываний (Trigger) заклинаний.', mods: { dpsPct: 26 } }
          ])
        }
      ]
    },
    {
      id: 'witch',
      nameRu: 'Ведьма',
      nameEn: 'Witch',
      primaryAttr: 'int',
      attrsLabel: 'Интеллект',
      attrs: { str: 10, dex: 12, int: 22 },
      weaponFocus: 'Армия нежити, адское пламя, проклятия и магия крови/хаоса',
      baseLife: 470,
      baseMana: 310,
      baseEs: 160,
      baseSpirit: 120,
      startNodeId: '54447',
      realName: 'Witch',
      bgFile: 'background-witch.webp',
      angleDeg: 270,
      color: '#9b5de5',
      lore: 'Повелительница нежити и оккультных проклятий, жертвующая плотью ради запретной силы.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="10" fill="#23132b" stroke="#9b5de5" stroke-width="2"/><path d="M12 19c1.5-3 6.5-3 8 0M13 13h2M17 13h2" stroke="#e8c468" stroke-width="1.8" stroke-linecap="round"/></svg>',
      ascendancies: [
        {
          id: 'infernalist',
          nameRu: 'Инферналист',
          nameEn: 'Infernalist',
          summary: 'Адская Гончая, преобразование жизни в Дух и форма Демона.',
          tree: makeAscTree('infernalist', [
            { nameRu: 'Верная Адская Гончая', nameEn: 'Loyal Hellhound', desc: 'Призывает бессмертную гончую, принимающую 20% вашего урона.', mods: { life: 80, dpsPct: 18 } },
            { nameRu: 'Договор Бейдат', nameEn: "Beidat's Will", desc: 'Резервирует 25% макс. здоровья, давая +1 Духа за каждые 25 здоровья.', mods: { spirit: 75 } },
            { nameRu: 'Инфернальное пламя', nameEn: 'Bringer of Flame', desc: 'Весь урон поджигает врагов; миньоны наносят +30% огнём.', mods: { dpsPct: 26 } },
            { nameRu: 'Пиромантический пакт', nameEn: 'Pyromantic Pact', desc: 'Заменяет ману на Адский жар (Infernal Flame).', mods: { dpsPct: 28, es: 120 } }
          ])
        },
        {
          id: 'blood_mage',
          nameRu: 'Маг крови',
          nameEn: 'Blood Mage',
          summary: 'Заклинания за счёт жизни, кровавые сферы сверхлечения и 15% базового крита заклинаний.',
          tree: makeAscTree('blood_mage', [
            { nameRu: 'Оптимизация крови', nameEn: 'Sanguimancy', desc: 'Убитые враги оставляют кровавые сферы, поднимающие ХП выше максимума.', mods: { life: 160 } },
            { nameRu: 'Жизнеотвод', nameEn: 'Vitality Siphon', desc: '10% от урона заклинаниями похищается в здоровье.', mods: { life: 100 } },
            { nameRu: 'Багровый покров', nameEn: 'Crimson Power', desc: 'Даёт здоровье в объёме энергощита с нательного доспеха.', mods: { life: 180 } },
            { nameRu: 'Раскалывающая кровь', nameEn: 'Gore Spike', desc: '+1% к критическому множителю за каждые 40 макс. здоровья.', mods: { critChance: 35, dpsPct: 30 } }
          ])
        },
        {
          id: 'lich',
          nameRu: 'Лич',
          nameEn: 'Lich',
          summary: 'Филактерия нечестивой силы, взрывы проклятых врагов и бессмертный энергощит.',
          tree: makeAscTree('lich', [
            { nameRu: 'Нечестивая сила', nameEn: 'Unholy Might', desc: 'Даёт Нечестивую мощь вам и вашим союзникам (30% доп. урона хаосом).', mods: { dpsPct: 28 } },
            { nameRu: 'Разрыв души', nameEn: 'Rupture the Soul', desc: 'Проклятые враги при смерти взрываются на 25% их здоровья хаосом.', mods: { dpsPct: 24 } },
            { nameRu: 'Вечная жизнь', nameEn: 'Eternal Life', desc: 'Ваше здоровье не может измениться, пока у вас есть энергощит.', mods: { es: 200 } },
            { nameRu: 'Цена власти', nameEn: 'Price of Power', desc: 'Жертвует частью маны для усиления DoT и эффектов хаоса на 35%.', mods: { dpsPct: 26, mana: 90 } }
          ])
        }
      ]
    },
    {
      id: 'druid',
      nameRu: 'Друид',
      nameEn: 'Druid',
      primaryAttr: 'str_int',
      attrsLabel: 'Сила / Инт.',
      attrs: { str: 18, dex: 10, int: 18 },
      weaponFocus: 'Облик зверя (Медведь/Волк), вулканы, торнадо и магия природы',
      baseLife: 570,
      baseMana: 250,
      baseEs: 100,
      baseSpirit: 100,
      startNodeId: '61525',
      realName: 'Druid',
      bgFile: 'background-druid.webp',
      angleDeg: 210,
      color: '#c79a48',
      lore: 'Хранитель первобытных стихий, обращающийся в свирепого медведя и призывающий вулканы.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 5c4 5 7 9 7 14a7 7 0 1 1-14 0c0-5 3-9 7-14z" fill="#2a2113" stroke="#c79a48" stroke-width="2"/><path d="M16 12v11M12 17l4-3 4 3" stroke="#e8c468" stroke-width="1.6"/></svg>',
      ascendancies: [
        {
          id: 'shaman',
          nameRu: 'Шаман',
          nameEn: 'Shaman',
          summary: 'Ярость для заклинаний, извержения вулкана и усиление форм зверя.',
          tree: makeAscTree('shaman', [
            { nameRu: 'Первобытная ярость', nameEn: 'Furious Wellspring', desc: 'Регенерирует ярость (Rage) постоянно и усиливает заклинания за каждую единицу.', mods: { dpsPct: 26 } },
            { nameRu: 'Магматическая связь', nameEn: 'Molten Bond', desc: 'Атаки в облике зверя провоцируют дополнительные выбросы Вулкана.', mods: { dpsPct: 24 } },
            { nameRu: 'Мудрость предков', nameEn: 'Wisdom of the Maji', desc: '+40 к максимуму Духа и улучшенный эффект рун/идолов.', mods: { spirit: 40, life: 90 } },
            { nameRu: 'Гнев бури', nameEn: 'Bringer of the Apocalypse', desc: 'Наносит 25% доп. урона всеми стихиями при смене облика.', mods: { dpsPct: 28 } }
          ])
        },
        {
          id: 'oracle',
          nameRu: 'Оракул',
          nameEn: 'Oracle',
          summary: 'Предвидение критических ударов, схождение путей и усиление магии бурь.',
          tree: makeAscTree('oracle', [
            { nameRu: 'Неизбежный рок', nameEn: 'Inevitable Fate', desc: 'Заклинания повторяются на предсказанных целях через 1.5 сек.', mods: { dpsPct: 26 } },
            { nameRu: 'Незримые пути', nameEn: 'The Unseen Path', desc: 'Открывает доступ к скрытым узлам силы рядом с ключевыми пассивками.', mods: { mana: 110, es: 120 } },
            { nameRu: 'Око бури', nameEn: 'Eye of the Storm', desc: '+30% к области действия и длительности Торнадо и Бурь.', mods: { dpsPct: 22 } },
            { nameRu: 'Пророческий удар', nameEn: 'Fated Critical', desc: 'Гарантированный крит каждые 4 секунды и +45% крит. урона.', mods: { critChance: 30, dpsPct: 24 } }
          ])
        }
      ]
    },
    {
      id: 'duelist',
      nameRu: 'Дуэлянт',
      nameEn: 'Duelist',
      primaryAttr: 'str_dex',
      attrsLabel: 'Сила / Ловкость',
      attrs: { str: 18, dex: 18, int: 10 },
      weaponFocus: 'Мечи, топоры, парное оружие, парирование и кровотечение',
      baseLife: 560,
      baseMana: 200,
      baseEs: 0,
      baseSpirit: 100,
      startNodeId: '50986',
      realName: 'Duelist',
      bgFile: 'background-duelist.webp',
      angleDeg: 90,
      color: '#e07b42',
      lore: 'Искусный фехтовальщик и боец арены, сочетающий стремительные серии ударов мечами с безупречным блоком и контратаками.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M7 25L25 7M10 7l15 15M8 21l3 3" fill="none" stroke="#e07b42" stroke-width="2.2" stroke-linecap="round"/></svg>',
      ascendancies: [
        {
          id: 'master_at_arms',
          nameRu: 'Мастер оружия',
          nameEn: 'Master at Arms',
          summary: 'Мастерство смены оружия и артефактов, вихревые серии атак и сокрушительное кровотечение.',
          tree: makeAscTree('master_at_arms', [
            { nameRu: 'Воинское мастерство', nameEn: 'Weapon Mastery', desc: 'Усиливает урон и скорость атак мечами и топорами.', mods: { dpsPct: 24 } },
            { nameRu: 'Вихрь клинков', nameEn: 'Tempest of Steel', desc: 'Повышает скорость передвижения во время атак и шанс кровотечения.', mods: { dpsPct: 26 } },
            { nameRu: 'Стойка дуэлянта', nameEn: 'Arena Stance', desc: 'Даёт уклонение и броню при постоянном движении в бою.', mods: { armourPct: 30, evasionPct: 30 } },
            { nameRu: 'Смертельный выпад', nameEn: 'Fatal Flourish', desc: 'Каждый четвёртый удар наносит критический урон и глубокое кровотечение.', mods: { critChance: 30, dpsPct: 25 } }
          ])
        },
        {
          id: 'knight',
          nameRu: 'Рыцарь',
          nameEn: 'Knight',
          summary: 'Безупречная защита щитом, ответные удары после блока и стойкость в гуще врагов.',
          tree: makeAscTree('knight', [
            { nameRu: 'Бастион чести', nameEn: 'Honorary Bulwark', desc: '+15% к шансу блока и +35% брони от щита.', mods: { armourPct: 40, life: 90 } },
            { nameRu: 'Ответный удар', nameEn: 'Counterstrike', desc: 'Успешный блок вызывает мгновенный усиленный удар по врагу.', mods: { dpsPct: 24 } },
            { nameRu: 'Рыцарский натиск', nameEn: 'Vanguard Charge', desc: 'Увеличивает физический урон и оглушение в ближнем бою.', mods: { dpsPct: 22 } },
            { nameRu: 'Несокрушимый обет', nameEn: 'Unbreakable Vow', desc: 'Снижает входящий урон по заблокированным целям на 30%.', mods: { life: 120, armourPct: 30 } }
          ])
        }
      ]
    },
    {
      id: 'shadow',
      nameRu: 'Тень',
      nameEn: 'Shadow',
      primaryAttr: 'dex_int',
      attrsLabel: 'Ловкость / Инт.',
      attrs: { str: 10, dex: 18, int: 18 },
      weaponFocus: 'Кинжалы, когти, ловушки, критические удары и скрытность',
      baseLife: 490,
      baseMana: 235,
      baseEs: 125,
      baseSpirit: 100,
      startNodeId: '44683',
      realName: 'Shadow',
      bgFile: 'background-shadow.webp',
      angleDeg: 330,
      color: '#6b7de0',
      lore: 'Неуловимый убийца из теней, поражающий врагов смертельными критами, ядами и скрытыми ловушками.',
      iconSvg: '<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 4l6 12-6 12-6-12z" fill="#1b1c30" stroke="#6b7de0" stroke-width="2"/><circle cx="16" cy="16" r="2.5" fill="#e8c468"/></svg>',
      ascendancies: [
        {
          id: 'assassin',
          nameRu: 'Ассасин',
          nameEn: 'Assassin',
          summary: 'Максимальный шанс и множитель крита, смертельные яды и мгновенная казнь элиты.',
          tree: makeAscTree('assassin', [
            { nameRu: 'Удар из тени', nameEn: 'Ambush and Assassinate', desc: '+40% к критическому урону по целям с полным или низким здоровьем.', mods: { critChance: 35, dpsPct: 24 } },
            { nameRu: 'Ядовитая тень', nameEn: 'Noxious Strike', desc: 'Критические удары накладывают усиленный яд и отнимают сопротивление.', mods: { dpsPct: 28 } },
            { nameRu: 'Неуловимость', nameEn: 'Mistwalker', desc: 'Даёт Призрачную пелену при критах, повышая уклонение и скорость.', mods: { evasionPct: 35 } },
            { nameRu: 'Смертельный удар', nameEn: 'Deadly Infusion', desc: 'Повышает базовый шанс критического удара кинжалов и когтей.', mods: { critChance: 30, dpsPct: 25 } }
          ])
        },
        {
          id: 'infiltrator',
          nameRu: 'Лазутчик',
          nameEn: 'Infiltrator',
          summary: 'Мастер ловушек, мин и стихийной диверсии с высоким энергощитом и уклонением.',
          tree: makeAscTree('infiltrator', [
            { nameRu: 'Мастер диверсий', nameEn: 'Sabotage Network', desc: 'Ускоряет перезарядку и установку ловушек на 30%.', mods: { dpsPct: 22 } },
            { nameRu: 'Цепная детонация', nameEn: 'Chain Reaction', desc: 'Срабатывание одной ловушки мгновенно активирует соседние.', mods: { dpsPct: 28 } },
            { nameRu: 'Призрачный покров', nameEn: 'Born in the Shadows', desc: 'Ослепляет врагов вокруг и увеличивает Энергощит и Уклонение.', mods: { es: 140, evasionPct: 30 } },
            { nameRu: 'Стихийный подрыв', nameEn: 'Explosives Expert', desc: 'Ловушки пробивают стихийные сопротивления врагов.', mods: { dpsPct: 26, critChance: 20 } }
          ])
        }
      ]
    }
  ];
})();

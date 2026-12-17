(function () {
  window.POE2 = window.POE2 || {};

  function polar(angleDeg, radius) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: Math.round(Math.cos(rad) * radius),
      y: Math.round(Math.sin(rad) * radius)
    };
  }

  const nodes = [];
  const edges = [];

  function addNode(def) {
    const pos = def.x !== undefined ? { x: def.x, y: def.y } : polar(def.angle, def.radius);
    nodes.push({
      id: def.id,
      type: def.type || 'small',
      attr: def.attr || 'neutral',
      sector: def.sector || 'neutral',
      nameRu: def.nameRu,
      nameEn: def.nameEn,
      desc: def.desc || '',
      mods: def.mods || {},
      x: pos.x,
      y: pos.y
    });
  }

  function addEdge(a, b) {
    edges.push([a, b]);
  }

  // Center emblem reference node (non-allocatable decorative hub, or central Jewel)
  // Sectors at 60 deg intervals:
  // int: 270, dex_int: 330, dex: 30, str_dex: 90, str: 150, str_int: 210
  const SECTORS = [
    { id: 'int', angle: 270, attr: 'int', originNameRu: 'Исток Интеллекта', originNameEn: 'Intelligence Start', desc: 'Старт Чародейки и Ведьмы (+10 Интеллекта, +20 Маны)', mods: { int: 10, mana: 20 } },
    { id: 'dex_int', angle: 330, attr: 'dex_int', originNameRu: 'Исток Ловкости и Инт.', originNameEn: 'Dex/Int Start', desc: 'Старт Монаха (+6 Ловкости, +6 Интеллекта)', mods: { dex: 6, int: 6 } },
    { id: 'dex', angle: 30, attr: 'dex', originNameRu: 'Исток Ловкости', originNameEn: 'Dexterity Start', desc: 'Старт Охотницы и Копейщицы (+10 Ловкости)', mods: { dex: 10 } },
    { id: 'str_dex', angle: 90, attr: 'str_dex', originNameRu: 'Исток Силы и Ловк.', originNameEn: 'Str/Dex Start', desc: 'Старт Наёмника (+6 Силы, +6 Ловкости)', mods: { str: 6, dex: 6 } },
    { id: 'str', angle: 150, attr: 'str', originNameRu: 'Исток Силы', originNameEn: 'Strength Start', desc: 'Старт Воина (+10 Силы, +20 Здоровья)', mods: { str: 10, life: 20 } },
    { id: 'str_int', angle: 210, attr: 'str_int', originNameRu: 'Исток Силы и Инт.', originNameEn: 'Str/Int Start', desc: 'Старт Друида (+6 Силы, +6 Интеллекта)', mods: { str: 6, int: 6 } }
  ];

  // 1. Origins + Inner Ring Highway (r = 215)
  SECTORS.forEach((sec) => {
    addNode({
      id: `origin_${sec.id}`,
      type: 'origin',
      attr: sec.attr,
      sector: sec.id,
      angle: sec.angle,
      radius: 215,
      nameRu: sec.originNameRu,
      nameEn: sec.originNameEn,
      desc: sec.desc,
      mods: sec.mods
    });
  });

  // Connect adjacent origins along inner highway via 2 travel nodes each (at +20° and +40°)
  for (let i = 0; i < SECTORS.length; i++) {
    const a = SECTORS[i];
    const b = SECTORS[(i + 1) % SECTORS.length];
    const t1 = `ring_in_${a.id}_1`;
    const t2 = `ring_in_${a.id}_2`;
    addNode({
      id: t1,
      type: 'travel',
      attr: a.attr,
      sector: a.id,
      angle: a.angle + 20,
      radius: 228,
      nameRu: 'Путь характеристик',
      nameEn: 'Attribute Highway',
      desc: '+5 к основному атрибуту сектора',
      mods: a.id.includes('str') ? { str: 5, life: 10 } : a.id.includes('dex') ? { dex: 5, evasionPct: 4 } : { int: 5, mana: 12 }
    });
    addNode({
      id: t2,
      type: 'travel',
      attr: b.attr,
      sector: b.id,
      angle: a.angle + 40,
      radius: 228,
      nameRu: 'Путь характеристик',
      nameEn: 'Attribute Highway',
      desc: '+5 к основному атрибуту сектора',
      mods: b.id.includes('str') ? { str: 5, life: 10 } : b.id.includes('dex') ? { dex: 5, evasionPct: 4 } : { int: 5, mana: 12 }
    });
    addEdge(`origin_${a.id}`, t1);
    addEdge(t1, t2);
    addEdge(t2, `origin_${b.id}`);
  }

  // 2. Mid-Ring Jewel Sockets & Highway Bridges (r = 460 at +30° offsets)
  for (let i = 0; i < SECTORS.length; i++) {
    const a = SECTORS[i];
    const b = SECTORS[(i + 1) % SECTORS.length];
    const midAngle = a.angle + 30;
    const bridgeId = `mid_bridge_${a.id}`;
    const jewelId = `jewel_${a.id}_${b.id}`;
    addNode({
      id: bridgeId,
      type: 'travel',
      attr: 'neutral',
      sector: a.id,
      angle: midAngle,
      radius: 345,
      nameRu: 'Перекрёсток путей',
      nameEn: 'Crossroads Attribute',
      desc: '+8 к Силе, Ловкости или Интеллекту, +12 к Здоровью',
      mods: { str: 4, dex: 4, int: 4, life: 12 }
    });
    addNode({
      id: jewelId,
      type: 'jewel',
      attr: 'neutral',
      sector: a.id,
      angle: midAngle,
      radius: 475,
      nameRu: 'Гнездо самоцвета',
      nameEn: 'Jewel Socket',
      desc: 'Позволяет вставить редкий или уникальный Самоцвет с мощными бонусами.',
      mods: { dpsPct: 10, life: 25 }
    });
    addEdge(`ring_in_${a.id}_1`, bridgeId);
    addEdge(`ring_in_${a.id}_2`, bridgeId);
    addEdge(bridgeId, jewelId);
  }

  // 3. Sector-Specific Deep Branches (3 branches per sector: left -16°, center 0°, right +16°)
  const SECTOR_BRANCHES = {
    str: {
      baseAngle: 150,
      attr: 'str',
      branches: [
        {
          id: 'str_slam',
          offset: -17,
          steps: [
            { id: 'str_slam_1', type: 'small', r: 325, nameRu: 'Мощь в руках', nameEn: 'Brute Strength', desc: '+12% к урону ближнего боя', mods: { dpsPct: 8, str: 5 } },
            { id: 'str_slam_2', type: 'notable', r: 445, nameRu: 'Сокрушительный удар', nameEn: 'Crushing Blows', desc: '+25% к урону слэмов и +30% накопления оглушения', mods: { dpsPct: 18, str: 10 } },
            { id: 'str_slam_3', type: 'small', r: 575, nameRu: 'Размах двуручника', nameEn: 'Two-Hand Reach', desc: '+15% к области слэмов', mods: { dpsPct: 10 } },
            { id: 'str_slam_4', type: 'notable', r: 700, nameRu: 'Титаническая мощь', nameEn: 'Titanic Might', desc: '+35% к урону двуручного оружия, +35 к Здоровью', mods: { dpsPct: 24, life: 35, str: 15 } }
          ],
          keystone: { id: 'ks_giants_blood', r: 855, nameRu: 'Кровь великана', nameEn: "Giant's Blood", desc: 'Позволяет носить двуручные булавы и топоры в ОДНОЙ руке (вместе со щитом или вторым двуручником), но утраивает требования к Силе.', mods: { dpsPct: 28, str: 20 } }
        },
        {
          id: 'str_life',
          offset: 0,
          steps: [
            { id: 'str_life_1', type: 'small', r: 325, nameRu: 'Закалка плоти', nameEn: 'Hardened Flesh', desc: '+25 к максимуму Здоровья, +10% к броне', mods: { life: 25, armourPct: 10 } },
            { id: 'str_life_2', type: 'notable', r: 455, nameRu: 'Несокрушимый бастион', nameEn: 'Juggernaut Bastion', desc: '+60 к Здоровью, +35% к броне, +1% регенерации', mods: { life: 60, armourPct: 35 } },
            { id: 'str_life_3', type: 'small', r: 585, nameRu: 'Живая сталь', nameEn: 'Living Steel', desc: '+20% к броне от щита и доспеха', mods: { armourPct: 20, life: 20 } },
            { id: 'str_life_4', type: 'notable', r: 710, nameRu: 'Колоссальная стойкость', nameEn: 'Colossal Capacity', desc: '+90 к Здоровью, +15% к шансу блока щитом', mods: { life: 90, armourPct: 25 } }
          ],
          keystone: { id: 'ks_blood_magic', r: 855, nameRu: 'Магия крови', nameEn: 'Blood Magic', desc: 'Убирает ману: все умения тратят Здоровье. +15% к максимуму Здоровья.', mods: { life: 140 } }
        },
        {
          id: 'str_fire',
          offset: 17,
          steps: [
            { id: 'str_fire_1', type: 'small', r: 325, nameRu: 'Жар горнила', nameEn: 'Forge Heat', desc: '+12% к урону огнём и атакам', mods: { dpsPct: 9, str: 5 } },
            { id: 'str_fire_2', type: 'notable', r: 445, nameRu: 'Сердце магмы', nameEn: 'Heart of Flame', desc: '+28% к урону огнём, +20% к силе поджога', mods: { dpsPct: 18 } },
            { id: 'str_fire_3', type: 'small', r: 575, nameRu: 'Раскалённый удар', nameEn: 'Molten Strike', desc: '+14% к пробитию сопротивления огню', mods: { dpsPct: 10 } },
            { id: 'str_fire_4', type: 'notable', r: 700, nameRu: 'Огненная буря кузни', nameEn: 'Vulcan Fury', desc: '+30% к урону огнём и слэмами, +30 к Здоровью', mods: { dpsPct: 22, life: 30 } }
          ],
          keystone: { id: 'ks_resolute_technique', r: 855, nameRu: 'Непреклонный дух', nameEn: 'Resolute Technique', desc: 'Ваши атаки никогда не промахиваются, но не могут наносить критические удары.', mods: { dpsPct: 18 } }
        }
      ]
    },

    str_dex: {
      baseAngle: 90,
      attr: 'str_dex',
      branches: [
        {
          id: 'sd_grenade',
          offset: -17,
          steps: [
            { id: 'sd_gren_1', type: 'small', r: 325, nameRu: 'Пороховой заряд', nameEn: 'Black Powder', desc: '+12% к урону по области и гранатам', mods: { dpsPct: 9, str: 5 } },
            { id: 'sd_gren_2', type: 'notable', r: 445, nameRu: 'Опытный гренадёр', nameEn: 'Master Grenadier', desc: '+1 дополнительный снаряд гранат, +25% урона по области', mods: { dpsPct: 20 } },
            { id: 'sd_gren_3', type: 'small', r: 575, nameRu: 'Быстрый запал', nameEn: 'Short Fuse', desc: '+15% к скорости детонации и перезарядки гранат', mods: { dpsPct: 11 } },
            { id: 'sd_gren_4', type: 'notable', r: 700, nameRu: 'Взрывная тактика', nameEn: 'Cluster Bomb', desc: '+30% к урону взрывами и огнём, +25 к Здоровью', mods: { dpsPct: 24, life: 25 } }
          ],
          keystone: { id: 'ks_avatar_of_fire', r: 855, nameRu: 'Аватар огня', nameEn: 'Avatar of Fire', desc: '75% всего физического, холодного и молниевого урона конвертируется в Огонь.', mods: { dpsPct: 24 } }
        },
        {
          id: 'sd_crossbow',
          offset: 0,
          steps: [
            { id: 'sd_xbow_1', type: 'small', r: 325, nameRu: 'Быстрая перезарядка', nameEn: 'Quick Reload', desc: '+12% к скорости перезарядки арбалета', mods: { dpsPct: 9, dex: 5 } },
            { id: 'sd_xbow_2', type: 'notable', r: 455, nameRu: 'Мастерство арбалета', nameEn: 'Crossbow Finesse', desc: '+25% к урону снарядами, +20% к скорости перезарядки', mods: { dpsPct: 20, dex: 10 } },
            { id: 'sd_xbow_3', type: 'small', r: 585, nameRu: 'Сдвоенный болт', nameEn: 'Twin Bolts', desc: '+12% к скорости атаки и пробитию брони', mods: { dpsPct: 11 } },
            { id: 'sd_xbow_4', type: 'notable', r: 710, nameRu: 'Гальванический темп', nameEn: 'Ballistic Precision', desc: '+30% урона арбалетом, +15% шанса крита', mods: { dpsPct: 22, critChance: 15 } }
          ],
          keystone: { id: 'ks_iron_reflexes', r: 855, nameRu: 'Стальные рефлексы', nameEn: 'Iron Reflexes', desc: 'Преобразует всё Уклонение в чистую Броню для максимальной защиты от физ. ударов.', mods: { armourPct: 45, life: 40 } }
        },
        {
          id: 'sd_defense',
          offset: 17,
          steps: [
            { id: 'sd_def_1', type: 'small', r: 325, nameRu: 'Тактический манёвр', nameEn: 'Tactical Stance', desc: '+15% к броне и уклонению', mods: { armourPct: 12, evasionPct: 12 } },
            { id: 'sd_def_2', type: 'notable', r: 445, nameRu: 'Наёмничий панцирь', nameEn: 'Mercenary Resilience', desc: '+45 к Здоровью, +30% к броне и уклонению', mods: { life: 45, armourPct: 28, evasionPct: 28 } },
            { id: 'sd_def_3', type: 'small', r: 575, nameRu: 'Пригвождение', nameEn: 'Pinning Shot', desc: '+15% к длительности пригвождения и оглушения', mods: { dpsPct: 10 } },
            { id: 'sd_def_4', type: 'notable', r: 700, nameRu: 'Охотник на чудовищ', nameEn: 'Bounty Hunter', desc: '+30% к урону по редким врагам и боссам', mods: { dpsPct: 24, life: 30 } }
          ],
          keystone: { id: 'ks_point_blank', r: 855, nameRu: 'Выстрел в упор', nameEn: 'Point Blank', desc: 'Снаряды наносят до +30% больше урона на ближней дистанции.', mods: { dpsPct: 22 } }
        }
      ]
    },

    dex: {
      baseAngle: 30,
      attr: 'dex',
      branches: [
        {
          id: 'dex_lightning',
          offset: -17,
          steps: [
            { id: 'dex_lt_1', type: 'small', r: 325, nameRu: 'Быстрая тетива', nameEn: 'Swift Draw', desc: '+10% к скорости атаки, +5 к Ловкости', mods: { dpsPct: 9, dex: 5 } },
            { id: 'dex_lt_2', type: 'notable', r: 445, nameRu: 'Смертоносный громоотвод', nameEn: 'Lightning Rod Mastery', desc: '+28% к урону молнией и снарядами, +20% шанс Шока', mods: { dpsPct: 22 } },
            { id: 'dex_lt_3', type: 'small', r: 575, nameRu: 'Наэлектризованный наконечник', nameEn: 'Static Tips', desc: '+12% к пробитию сопротивления молнии', mods: { dpsPct: 12 } },
            { id: 'dex_lt_4', type: 'notable', r: 700, nameRu: 'Вольтаический шквал', nameEn: 'Voltaic Surge', desc: '+32% к урону атак молнии, +20% к шансу крита', mods: { dpsPct: 24, critChance: 20 } }
          ],
          keystone: { id: 'ks_acrobatics', r: 855, nameRu: 'Акробатика', nameEn: 'Acrobatics', desc: 'Позволяет уклоняться от ВСЕХ ударов, включая заклинания и АоЕ, за счёт -50% базового уклонения.', mods: { evasionPct: 30, life: 30 } }
        },
        {
          id: 'dex_crit',
          offset: 0,
          steps: [
            { id: 'dex_cr_1', type: 'small', r: 325, nameRu: 'Орлиный глаз', nameEn: 'Eagle Eye', desc: '+15% к меткости и крит. шансу', mods: { critChance: 15, dex: 5 } },
            { id: 'dex_cr_2', type: 'notable', r: 455, nameRu: 'Смертельная точность', nameEn: 'Deadly Precision', desc: '+35% к шансу крита, +25% к критическому урону', mods: { critChance: 35, dpsPct: 18 } },
            { id: 'dex_cr_3', type: 'small', r: 585, nameRu: 'Танец копья и лука', nameEn: 'Agile Strike', desc: '+12% к скорости атаки и передвижения', mods: { dpsPct: 10, evasionPct: 12 } },
            { id: 'dex_cr_4', type: 'notable', r: 710, nameRu: 'Танец ветров', nameEn: 'Tailwind Mastery', desc: '+45 к уклонению%, +25% урона снарядами, +35 к Здоровью', mods: { evasionPct: 45, dpsPct: 22, life: 35 } }
          ],
          keystone: { id: 'ks_far_sight', r: 855, nameRu: 'Соколиная меткость', nameEn: 'Falcon Technique', desc: '+1% к скорости атаки за каждые 150 уклонения и +15% шанса крита.', mods: { dpsPct: 24, critChance: 15 } }
        },
        {
          id: 'dex_poison',
          offset: 17,
          steps: [
            { id: 'dex_ps_1', type: 'small', r: 325, nameRu: 'Отравленное лезвие', nameEn: 'Venom Tipped', desc: '+14% к урону ядом и кровотечением', mods: { dpsPct: 10, dex: 5 } },
            { id: 'dex_ps_2', type: 'notable', r: 445, nameRu: 'Глубокие токсины', nameEn: 'Toxic Strikes', desc: '+30% к урону ядом и кровотечением, +1 стак яда', mods: { dpsPct: 22 } },
            { id: 'dex_ps_3', type: 'small', r: 575, nameRu: 'Поток крови', nameEn: 'Arterial Flow', desc: '+18% к скорости нанесения DoT', mods: { dpsPct: 12 } },
            { id: 'dex_ps_4', type: 'notable', r: 700, nameRu: 'Чумная жатва', nameEn: 'Plague Harvester', desc: '+34% к длительности и урону яда/кровотечения, +30 к Здоровью', mods: { dpsPct: 25, life: 30 } }
          ],
          keystone: { id: 'ks_crimson_assault', r: 855, nameRu: 'Багровый натиск', nameEn: 'Crimson Assault', desc: 'Кровотечение накладывает стаки Порченой крови и усиливает урон по боссам.', mods: { dpsPct: 26 } }
        }
      ]
    },

    dex_int: {
      baseAngle: 330,
      attr: 'dex_int',
      branches: [
        {
          id: 'di_staff',
          offset: -17,
          steps: [
            { id: 'di_st_1', type: 'small', r: 325, nameRu: 'Лёгкость посоха', nameEn: 'Staff Flow', desc: '+12% к урону боевым посохом', mods: { dpsPct: 10, dex: 5 } },
            { id: 'di_st_2', type: 'notable', r: 445, nameRu: 'Мастерство боевого посоха', nameEn: 'Quarterstaff Mastery', desc: '+28% урона боевым посохом, +16% скорости атаки', mods: { dpsPct: 22 } },
            { id: 'di_st_3', type: 'small', r: 575, nameRu: 'Вихрь ударов', nameEn: 'Whirling Combo', desc: '+20% к шансу критического удара', mods: { critChance: 20 } },
            { id: 'di_st_4', type: 'notable', r: 700, nameRu: 'Молниеносное мерцание', nameEn: 'Flicker Focus', desc: '+30% к урону холодом и молнией, +25% к крит. урону', mods: { dpsPct: 24, critChance: 15 } }
          ],
          keystone: { id: 'ks_resonance', r: 855, nameRu: 'Резонанс стихий', nameEn: 'Resonance', desc: 'Заряды Ярости, Выносливости и Энергии преобразуются для активации комбо-умений.', mods: { dpsPct: 26 } }
        },
        {
          id: 'di_es_ev',
          offset: 0,
          steps: [
            { id: 'di_ee_1', type: 'small', r: 325, nameRu: 'Гармония тени', nameEn: 'Shadow Harmony', desc: '+15% к уклонению и энергощиту', mods: { evasionPct: 15, es: 35 } },
            { id: 'di_ee_2', type: 'notable', r: 455, nameRu: 'Покров тумана', nameEn: 'Subterfuge Mask', desc: '+2 к уклонению за каждый 1 ЭЩ на шлеме; +80 ЭЩ', mods: { es: 80, evasionPct: 35 } },
            { id: 'di_ee_3', type: 'small', r: 585, nameRu: 'Душевный покой', nameEn: 'Inner Calm', desc: '+12 к Духу, +25 к Энергощиту', mods: { spirit: 12, es: 25 } },
            { id: 'di_ee_4', type: 'notable', r: 710, nameRu: 'Призрачная грация', nameEn: 'Spectral Ward', desc: '+100 ЭЩ, +40% уклонения, быстрая перезарядка ЭЩ', mods: { es: 100, evasionPct: 40 } }
          ],
          keystone: { id: 'ks_chaos_inoculation', r: 855, nameRu: 'Иммунитет к хаосу (CI)', nameEn: 'Chaos Inoculation', desc: 'Полный иммунитет к урону Хаосом и яду; ваше максимальное Здоровье становится 1.', mods: { es: 220 } }
        },
        {
          id: 'di_chaos',
          offset: 17,
          steps: [
            { id: 'di_ch_1', type: 'small', r: 325, nameRu: 'Касание пустоты', nameEn: 'Void Touch', desc: '+12% к урону хаосом и стихиями', mods: { dpsPct: 10, int: 5 } },
            { id: 'di_ch_2', type: 'notable', r: 445, nameRu: 'Похититель эссенции', nameEn: 'Essence Siphon', desc: '+25% к похищению маны и ЭЩ, +22% урона', mods: { dpsPct: 18, es: 40, mana: 40 } },
            { id: 'di_ch_3', type: 'small', r: 575, nameRu: 'Тёмная концентрация', nameEn: 'Dark Focus', desc: '+15% к скорости атаки и сотворения', mods: { dpsPct: 12 } },
            { id: 'di_ch_4', type: 'notable', r: 700, nameRu: 'Гармония разлома', nameEn: 'Chayula’s Insight', desc: '+30% экстра-урона хаосом и стихиями', mods: { dpsPct: 24, es: 50 } }
          ],
          keystone: { id: 'ks_eternal_youth', r: 855, nameRu: 'Вечная молодость', nameEn: 'Eternal Youth', desc: 'Флаконы здоровья мгновенно восстанавливают ваш Энергощит вместо Здоровья.', mods: { es: 110 } }
        }
      ]
    },

    int: {
      baseAngle: 270,
      attr: 'int',
      branches: [
        {
          id: 'int_lightning',
          offset: -17,
          steps: [
            { id: 'int_lt_1', type: 'small', r: 325, nameRu: 'Искра разума', nameEn: 'Spark of Genius', desc: '+12% к урону чарами и молнией', mods: { dpsPct: 10, int: 5 } },
            { id: 'int_lt_2', type: 'notable', r: 445, nameRu: 'Чистая сила бури', nameEn: 'Pure Power', desc: '+2% к урону молнией за каждые 10 Интеллекта', mods: { dpsPct: 22, int: 15 } },
            { id: 'int_lt_3', type: 'small', r: 575, nameRu: 'Поток маны', nameEn: 'Mana Flows', desc: '+45 к макс. Мане, +25% регенерации маны', mods: { mana: 45 } },
            { id: 'int_lt_4', type: 'notable', r: 700, nameRu: 'Сырое разрушение', nameEn: 'Raw Destruction', desc: '+35% к урону чарами и +20% к скорости сотворения', mods: { dpsPct: 26, mana: 40 } }
          ],
          keystone: { id: 'ks_eldritch_battery', r: 855, nameRu: 'Потусторонняя батарея (EB)', nameEn: 'Eldritch Battery', desc: 'Конвертирует весь ваш Энергощит в Ману — идеально в связке с Архимагом и MoM.', mods: { mana: 180 } }
        },
        {
          id: 'int_mana_es',
          offset: 0,
          steps: [
            { id: 'int_me_1', type: 'small', r: 325, nameRu: 'Тайный резерв', nameEn: 'Arcane Reserve', desc: '+40 к мане и +40 к Энергощиту', mods: { mana: 40, es: 40 } },
            { id: 'int_me_2', type: 'notable', r: 455, nameRu: 'Ледяное сердце', nameEn: 'Frost & Arcane Focus', desc: '+90 ЭЩ, +60 к Мане, +25% к урону холодом', mods: { es: 90, mana: 60, dpsPct: 16 } },
            { id: 'int_me_3', type: 'small', r: 585, nameRu: 'Волшебная эрудиция', nameEn: 'Arcane Studies', desc: '+15% к скорости сотворения и регенерации маны', mods: { dpsPct: 10, mana: 35 } },
            { id: 'int_me_4', type: 'notable', r: 710, nameRu: 'Власть стихий', nameEn: 'Lightning Quick', desc: '+30% к урону стихиями, +20% к критическому шансу чар', mods: { dpsPct: 24, critChance: 20 } }
          ],
          keystone: { id: 'ks_mind_over_matter', r: 855, nameRu: 'Разум превыше материи (MoM)', nameEn: 'Mind Over Matter', desc: 'Весь входящий урон сперва вычитается из Маны вместо Здоровья.', mods: { mana: 150 } }
        },
        {
          id: 'int_minion_chaos',
          offset: 17,
          steps: [
            { id: 'int_mc_1', type: 'small', r: 325, nameRu: 'Тёмный призыв', nameEn: 'Dark Summoning', desc: '+14% к урону миньонов и хаоса', mods: { dpsPct: 10, int: 5 } },
            { id: 'int_mc_2', type: 'notable', r: 445, nameRu: 'Повелитель ужасов', nameEn: 'Lord of Horrors', desc: '-12% к стоимости резервации Духа миньонами, +28% урона миньонов', mods: { spirit: 24, dpsPct: 20 } },
            { id: 'int_mc_3', type: 'small', r: 575, nameRu: 'Оккультная порча', nameEn: 'Occult Decay', desc: '+18% к урону хаосом и проклятиям', mods: { dpsPct: 12 } },
            { id: 'int_mc_4', type: 'notable', r: 700, nameRu: 'Некромантический фокус', nameEn: 'Necromantic Focus', desc: '+35% урона миньонов и DoT хаосом, +70 к ЭЩ', mods: { dpsPct: 25, es: 70 } }
          ],
          keystone: { id: 'ks_pain_attunement', r: 855, nameRu: 'Обострение боли', nameEn: 'Pain Attunement', desc: '+30% больше критического урона чарами при низком уровне здоровья.', mods: { dpsPct: 25, critChance: 15 } }
        }
      ]
    },

    str_int: {
      baseAngle: 210,
      attr: 'str_int',
      branches: [
        {
          id: 'si_primal',
          offset: -17,
          steps: [
            { id: 'si_pr_1', type: 'small', r: 325, nameRu: 'Кровь зверя', nameEn: 'Feral Blood', desc: '+12% к урону в облике зверя и по площади', mods: { dpsPct: 10, str: 5 } },
            { id: 'si_pr_2', type: 'notable', r: 445, nameRu: 'Первобытная ярость', nameEn: 'Primal Fury', desc: '+30% к урону в форме медведя/волка, +15 к макс. Ярости', mods: { dpsPct: 22, life: 30 } },
            { id: 'si_pr_3', type: 'small', r: 575, nameRu: 'Магматическая кора', nameEn: 'Molten Bark', desc: '+20% к броне и урону огнём', mods: { armourPct: 20, dpsPct: 10 } },
            { id: 'si_pr_4', type: 'notable', r: 700, nameRu: 'Гнев Вулкана', nameEn: 'Eruption Mastery', desc: '+34% к урону природными чарами и слэмами', mods: { dpsPct: 25, life: 35 } }
          ],
          keystone: { id: 'ks_ancestral_bond', r: 855, nameRu: 'Узы предков', nameEn: 'Ancestral Bond', desc: '+1 к максимуму тотемов и знамён, позволяя создавать двойные поля урона.', mods: { dpsPct: 24, life: 30 } }
        },
        {
          id: 'si_hybrid',
          offset: 0,
          steps: [
            { id: 'si_hy_1', type: 'small', r: 325, nameRu: 'Равновесие стихий', nameEn: 'Natural Balance', desc: '+25 к Здоровью, +25 к ЭЩ', mods: { life: 25, es: 25 } },
            { id: 'si_hy_2', type: 'notable', r: 455, nameRu: 'Сердце рощи', nameEn: 'Heart of the Grove', desc: '+55 к Здоровью, +55 к ЭЩ, +15 к Духу', mods: { life: 55, es: 55, spirit: 15 } },
            { id: 'si_hy_3', type: 'small', r: 585, nameRu: 'Пробуждённый дух', nameEn: 'Awakened Spirit', desc: '+15% к длительности умений и скорости сотворения', mods: { dpsPct: 11, mana: 30 } },
            { id: 'si_hy_4', type: 'notable', r: 710, nameRu: 'Гнев природы', nameEn: "Nature's Wrath", desc: '+30% к урону всех стихий, +20% к крит. шансу', mods: { dpsPct: 24, critChance: 20 } }
          ],
          keystone: { id: 'ks_zealots_oath', r: 855, nameRu: 'Обет фанатика', nameEn: "Zealot's Oath", desc: 'Избыточная регенерация Здоровья восполняет ваш Энергощит.', mods: { es: 120, life: 40 } }
        },
        {
          id: 'si_storm',
          offset: 17,
          steps: [
            { id: 'si_st_1', type: 'small', r: 325, nameRu: 'Дуновение ветра', nameEn: 'Storm Whisper', desc: '+12% к урону заклинаниями бури', mods: { dpsPct: 10, int: 5 } },
            { id: 'si_st_2', type: 'notable', r: 445, nameRu: 'Око торнадо', nameEn: 'Gale Conduit', desc: '+28% к области и урону Торнадо и Бурь', mods: { dpsPct: 20, mana: 40 } },
            { id: 'si_st_3', type: 'small', r: 575, nameRu: 'Грозовой прорыв', nameEn: 'Tempest Surge', desc: '+15% к шансу крита и эффекту Шока', mods: { critChance: 15, dpsPct: 10 } },
            { id: 'si_st_4', type: 'notable', r: 700, nameRu: 'Буревестник', nameEn: 'Stormbringer', desc: '+32% к урону молнией и холодом, +50 к ЭЩ', mods: { dpsPct: 24, es: 50 } }
          ],
          keystone: { id: 'ks_glancing_blows', r: 855, nameRu: 'Скользящие удары', nameEn: 'Glancing Blows', desc: 'Удваивает шанс блока; заблокированные удары наносят 50% урона.', mods: { armourPct: 35, life: 50 } }
        }
      ]
    }
  };

  Object.entries(SECTOR_BRANCHES).forEach(([secId, cfg]) => {
    const originId = `origin_${secId}`;
    cfg.branches.forEach((branch) => {
      const ang = cfg.baseAngle + branch.offset;
      let prevId = originId;
      branch.steps.forEach((st) => {
        addNode({
          id: st.id,
          type: st.type,
          attr: cfg.attr,
          sector: secId,
          angle: ang,
          radius: st.r,
          nameRu: st.nameRu,
          nameEn: st.nameEn,
          desc: st.desc,
          mods: st.mods
        });
        addEdge(prevId, st.id);
        prevId = st.id;
      });
      if (branch.keystone) {
        addNode({
          id: branch.keystone.id,
          type: 'keystone',
          attr: cfg.attr,
          sector: secId,
          angle: ang,
          radius: branch.keystone.r,
          nameRu: branch.keystone.nameRu,
          nameEn: branch.keystone.nameEn,
          desc: branch.keystone.desc,
          mods: branch.keystone.mods
        });
        addEdge(prevId, branch.keystone.id);
      }
    });

    // Cross-links between branch step 2s (mid notable ring) & step 4s for rich flexible routing!
    const b0 = cfg.branches[0].steps;
    const b1 = cfg.branches[1].steps;
    const b2 = cfg.branches[2].steps;
    addEdge(b0[1].id, b1[1].id);
    addEdge(b1[1].id, b2[1].id);
    addEdge(b0[3].id, b1[3].id);
    addEdge(b1[3].id, b2[3].id);
  });

  // Connect adjacent Jewel sockets to neighboring outer branches so cross-sector builds have multiple paths!
  const SECTOR_ORDER = ['int', 'dex_int', 'dex', 'str_dex', 'str', 'str_int'];
  for (let i = 0; i < SECTOR_ORDER.length; i++) {
    const a = SECTOR_ORDER[i];
    const b = SECTOR_ORDER[(i + 1) % SECTOR_ORDER.length];
    const jewelId = `jewel_${a}_${b}`;
    const lastBranchA = SECTOR_BRANCHES[a].branches[2].steps[1].id;
    const firstBranchB = SECTOR_BRANCHES[b].branches[0].steps[1].id;
    addEdge(jewelId, lastBranchA);
    addEdge(jewelId, firstBranchB);
  }

  // Build Lookup & Graph Utilities
  const nodeMap = {};
  nodes.forEach((n) => {
    nodeMap[n.id] = n;
  });

  const adjacency = {};
  nodes.forEach((n) => {
    adjacency[n.id] = [];
  });
  edges.forEach(([a, b]) => {
    if (adjacency[a] && adjacency[b]) {
      if (!adjacency[a].includes(b)) adjacency[a].push(b);
      if (!adjacency[b].includes(a)) adjacency[b].push(a);
    }
  });

  window.POE2.PASSIVE_TREE = {
    nodes,
    edges,
    nodeMap,
    adjacency,
    bounds: { minX: -1020, maxX: 1020, minY: -1020, maxY: 1020 },
    maxPassives: 123,
    maxAscendancy: 8
  };

  window.POE2.TreeUtils = {
    findShortestPath(originId, targetId, allocatedSet) {
      if (allocatedSet.has(targetId)) return [];
      const queue = [];
      const visited = new Set();
      const parent = {};

      // Start BFS from all currently allocated nodes (or originId if none)
      const seeds = allocatedSet.size > 0 ? Array.from(allocatedSet) : [originId];
      seeds.forEach((id) => {
        visited.add(id);
        queue.push(id);
      });

      while (queue.length > 0) {
        const curr = queue.shift();
        if (curr === targetId) {
          const path = [];
          let step = targetId;
          while (step && !allocatedSet.has(step)) {
            path.unshift(step);
            step = parent[step];
          }
          return path;
        }
        const neighbors = adjacency[curr] || [];
        for (let i = 0; i < neighbors.length; i++) {
          const nb = neighbors[i];
          if (!visited.has(nb)) {
            visited.add(nb);
            parent[nb] = curr;
            queue.push(nb);
          }
        }
      }
      return [];
    },

    pruneDisconnected(allocatedArray, originId) {
      const set = new Set(allocatedArray);
      if (!set.has(originId)) set.add(originId);
      const reachable = new Set([originId]);
      const queue = [originId];
      while (queue.length > 0) {
        const curr = queue.shift();
        const neighbors = adjacency[curr] || [];
        for (let i = 0; i < neighbors.length; i++) {
          const nb = neighbors[i];
          if (set.has(nb) && !reachable.has(nb)) {
            reachable.add(nb);
            queue.push(nb);
          }
        }
      }
      return allocatedArray.filter((id) => reachable.has(id));
    },

    computeBuildStats(classObj, allocatedNodeIds, ascendancyObj, allocatedAscIds, skillsConfig, stage) {
      const gearSpiritByStage = stage === 'endgame' ? 80 : stage === 'cruel' ? 30 : 0;
      const totals = {
        str: classObj ? classObj.attrs.str : 15,
        dex: classObj ? classObj.attrs.dex : 15,
        int: classObj ? classObj.attrs.int : 15,
        life: classObj ? classObj.baseLife : 500,
        mana: classObj ? classObj.baseMana : 200,
        es: classObj ? classObj.baseEs : 0,
        spiritMax: (classObj ? classObj.baseSpirit : 100) + gearSpiritByStage,
        spiritUsed: 0,
        armourPct: 100,
        evasionPct: 100,
        dpsPct: 100,
        critChance: 5,
        keystones: []
      };

      const seenNodes = new Set(allocatedNodeIds || []);
      seenNodes.forEach((id) => {
        const n = nodeMap[id];
        if (!n) return;
        if (n.type === 'keystone') totals.keystones.push(n);
        const m = n.mods || {};
        if (m.str) totals.str += m.str;
        if (m.dex) totals.dex += m.dex;
        if (m.int) totals.int += m.int;
        if (m.life) totals.life += m.life;
        if (m.mana) totals.mana += m.mana;
        if (m.es) totals.es += m.es;
        if (m.spirit) totals.spiritMax += m.spirit;
        if (m.armourPct) totals.armourPct += m.armourPct;
        if (m.evasionPct) totals.evasionPct += m.evasionPct;
        if (m.dpsPct) totals.dpsPct += m.dpsPct;
        if (m.critChance) totals.critChance += m.critChance;
      });

      if (ascendancyObj && ascendancyObj.tree) {
        const ascSet = new Set(allocatedAscIds || []);
        ascendancyObj.tree.nodes.forEach((an) => {
          if (!ascSet.has(an.id) || !an.mods) return;
          const m = an.mods;
          if (m.str) totals.str += m.str;
          if (m.dex) totals.dex += m.dex;
          if (m.int) totals.int += m.int;
          if (m.life) totals.life += m.life;
          if (m.mana) totals.mana += m.mana;
          if (m.es) totals.es += m.es;
          if (m.spirit) totals.spiritMax += m.spirit;
          if (m.armourPct) totals.armourPct += m.armourPct;
          if (m.evasionPct) totals.evasionPct += m.evasionPct;
          if (m.dpsPct) totals.dpsPct += m.dpsPct;
          if (m.critChance) totals.critChance += m.critChance;
        });
      }

      // Attribute scaling (PoE2: STR -> +2 Life, INT -> +2 Mana, DEX -> Accuracy)
      totals.life += totals.str * 2;
      totals.mana += totals.int * 2;

      // Keystone mechanical adjustments
      if (seenNodes.has('ks_eldritch_battery')) {
        totals.mana += totals.es;
        totals.es = 0;
      }
      if (seenNodes.has('ks_chaos_inoculation')) {
        totals.life = 1;
        totals.es = Math.round(totals.es * 1.35 + 450);
      }
      if (seenNodes.has('ks_blood_magic')) {
        totals.life = Math.round(totals.life * 1.15);
        totals.mana = 0;
      }

      // Spirit calculation from equipped Spirit Gems & supports
      const gemLookup = window.POE2.GemLookup || {};
      const spiritGems = (skillsConfig && skillsConfig.spiritGems) || [];
      spiritGems.forEach((sg) => {
        const gem = gemLookup[sg.gemId];
        if (gem && gem.spiritCost) {
          totals.spiritUsed += gem.spiritCost;
        }
        (sg.supports || []).forEach((supId) => {
          if (supId === 'precision' || supId === 'clarity') totals.spiritUsed += 10;
          if (supId === 'cannibalism') totals.spiritUsed += 15;
          if (supId === 'vitality') totals.spiritUsed += 20;
        });
      });

      const baseArmour = Math.round((totals.str * 12 + 420) * (totals.armourPct / 100));
      const baseEvasion = Math.round((totals.dex * 14 + 380) * (totals.evasionPct / 100));
      let finalArmour = baseArmour;
      let finalEvasion = baseEvasion;
      if (seenNodes.has('ks_iron_reflexes')) {
        finalArmour += finalEvasion;
        finalEvasion = 0;
      }
      if (seenNodes.has('ks_acrobatics')) {
        finalEvasion = Math.round(finalEvasion * 0.5);
      }

      const activeCount = ((skillsConfig && skillsConfig.active) || []).length;
      const avgSupportLinks = activeCount > 0
        ? (skillsConfig.active.reduce((acc, s) => acc + (s.supports ? s.supports.length : 0), 0) / activeCount)
        : 3;

      const stageMultiplier = 1 + Math.max(0, (allocatedNodeIds || []).length) * 0.085;
      const linkMultiplier = 1 + avgSupportLinks * 0.28;
      const critFactor = seenNodes.has('ks_resolute_technique')
        ? 1.15
        : 1 + (Math.min(85, totals.critChance) / 100) * 0.9;
      const estDps = Math.round(1850 * (totals.dpsPct / 100) * stageMultiplier * linkMultiplier * critFactor);

      return {
        str: totals.str,
        dex: totals.dex,
        int: totals.int,
        life: Math.round(totals.life * 2.35), // scaled to endgame-readable PoE2 character sheet
        mana: Math.round(totals.mana * 1.65),
        es: Math.round(totals.es * 3.1),
        spiritMax: totals.spiritMax,
        spiritUsed: totals.spiritUsed,
        armour: finalArmour,
        evasion: finalEvasion,
        critChance: seenNodes.has('ks_resolute_technique') ? 0 : Math.min(95, totals.critChance),
        estDps,
        keystones: totals.keystones
      };
    }
  };
})();

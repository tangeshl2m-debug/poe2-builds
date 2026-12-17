(function () {
  window.POE2 = window.POE2 || {};

  window.POE2.GEMS = {
    active: [
      // Warrior / STR
      { id: 'rolling_slam', nameRu: 'Крутящий удар', nameEn: 'Rolling Slam', attr: 'str', tags: ['Слэм', 'Булава', 'Оглушение'], desc: 'Двойной прыжок с ударом булавой по дуге; второй удар наносит тяжёлое оглушение.' },
      { id: 'sunder', nameRu: 'Раскол', nameEn: 'Sunder', attr: 'str', tags: ['Слэм', 'АоЕ', 'Шок-волна'], desc: 'Волна трещин в земле, наносящая критический урон оглушённым и сломанным целям.' },
      { id: 'hammer_of_gods', nameRu: 'Молот богов', nameEn: 'Hammer of the Gods', attr: 'str', tags: ['Слэм', 'Кулдаун', 'Босс'], desc: 'Призывает гигантский небесный молот с колоссальным разовым уроном.' },
      { id: 'earthquake', nameRu: 'Землетрясение', nameEn: 'Earthquake', attr: 'str', tags: ['Слэм', 'Задержка', 'АоЕ'], desc: 'Раскалывает землю и вызывает мощнейший афтершок через 1.5 сек.' },
      { id: 'stampede', nameRu: 'Натиск', nameEn: 'Stampede', attr: 'str', tags: ['Передвижение', 'Слэм'], desc: 'Прорыв сквозь толпу врагов с серией сотрясающих ударов и финальным слэмом.' },
      { id: 'shield_wall', nameRu: 'Стена щитов', nameEn: 'Shield Wall', attr: 'str', tags: ['Щит', 'Оборона', 'Взрыв'], desc: 'Возводит каменную стену, взрывающуюся при ударе боевым кличем или слэмом.' },
      { id: 'seismic_cry', nameRu: 'Сейсмический клич', nameEn: 'Seismic Cry', attr: 'str', tags: ['Клич', 'Усиление'], desc: 'Усиливает следующий слэм и гарантирует афтершок при тяжёлом оглушении.' },
      { id: 'infernal_cry', nameRu: 'Клич преисподней', nameEn: 'Infernal Cry', attr: 'str', tags: ['Клич', 'Огонь'], desc: 'Усиливает атаки уроном огня и взрывает подожжённых врагов при гибели.' },
      { id: 'molten_blast', nameRu: 'Магмовый взрыв', nameEn: 'Molten Blast', attr: 'str', tags: ['Огонь', 'Булава', 'Снаряд'], desc: 'Выпускает залп расплавленных снарядов с разлётом при попадании.' },
      { id: 'boneshatter', nameRu: 'Дробление костей', nameEn: 'Boneshatter', attr: 'str', tags: ['Удар', 'Взрыв'], desc: 'Взрывает врагов, готовых к оглушению, в мощной ударной волне.' },

      // Mercenary / STR-DEX
      { id: 'galvanic_shards', nameRu: 'Электризующие снаряды', nameEn: 'Galvanic Shards', attr: 'dex', tags: ['Арбалет', 'Молния', 'Зачистка'], desc: 'Стреляет дробовым веером заряженных осколков с цепным разрядом по толпе.' },
      { id: 'shockburst_rounds', nameRu: 'Электровспышечные осколки', nameEn: 'Shockburst Rounds', attr: 'dex', tags: ['Арбалет', 'Молния', 'Босс'], desc: 'Скорострельные болты, создающие мощные импульсы по наэлектризованным целям.' },
      { id: 'explosive_grenade', nameRu: 'Взрывная граната', nameEn: 'Explosive Grenade', attr: 'str', tags: ['Граната', 'Огонь', 'АоЕ'], desc: 'Бросает отскакивающую гранату с огромным огненным взрывом и поджогом.' },
      { id: 'gas_grenade', nameRu: 'Газовая граната', nameEn: 'Gas Grenade', attr: 'dex', tags: ['Граната', 'Яд', 'Взрыв'], desc: 'Создаёт ядовитое облако; мгновенно детонирует от любого огненного эффекта!' },
      { id: 'oil_grenade', nameRu: 'Масляная граната', nameEn: 'Oil Grenade', attr: 'str', tags: ['Граната', 'Огонь', 'Срез'], desc: 'Обливает врагов нефтью, замедляя их и накладывая Восприимчивость к огню.' },
      { id: 'rapid_shot', nameRu: 'Быстрый выстрел', nameEn: 'Rapid Shot', attr: 'str', tags: ['Арбалет', 'Огонь'], desc: 'Непрерывный шквал огненных болтов с накоплением жара.' },
      { id: 'high_velocity_rounds', nameRu: 'Высокоскоростные снаряды', nameEn: 'High Velocity Rounds', attr: 'str', tags: ['Арбалет', 'Физ'], desc: 'Поглощает сломанную броню цели для сокрушительного критического выстрела.' },

      // Ranger / Huntress / DEX
      { id: 'lightning_arrow', nameRu: 'Стрела молнии', nameEn: 'Lightning Arrow', attr: 'dex', tags: ['Лук', 'Молния', 'Зачистка'], desc: 'Поражает врага и бьёт цепными разрядами молнии по ближайшим целям.' },
      { id: 'lightning_rod', nameRu: 'Громоотвод', nameEn: 'Lightning Rod', attr: 'dex', tags: ['Лук', 'Молния', 'Босс'], desc: 'Втыкает стрелы-стержни в землю; каждый разряд рядом вызывает цепной взрыв.' },
      { id: 'poisonburst_arrow', nameRu: 'Ядовитая взрывная стрела', nameEn: 'Poisonburst Arrow', attr: 'dex', tags: ['Лук', 'Яд'], desc: 'Взрывается облаком токсинов при попадании, накладывая сильный яд.' },
      { id: 'gas_arrow', nameRu: 'Газовая стрела', nameEn: 'Gas Arrow', attr: 'dex', tags: ['Лук', 'Яд', 'АоЕ'], desc: 'Создаёт большое облако ядовитого газа, разъедающего врагов и их броню.' },
      { id: 'voltaic_mark', nameRu: 'Громовая метка', nameEn: 'Voltaic Mark', attr: 'dex', tags: ['Метка', 'Молния'], desc: 'Усиливает Шок на цели и вызывает удар молнии при её гибели.' },
      { id: 'lightning_spear', nameRu: 'Копьё молнии', nameEn: 'Lightning Spear', attr: 'dex', tags: ['Копьё', 'Молния', 'Снаряд'], desc: 'Метает заряженное копьё, выпускающее дуги молний при попадании.' },
      { id: 'storm_lance', nameRu: 'Штормовое копьё', nameEn: 'Storm Lance', attr: 'dex', tags: ['Копьё', 'Молния', 'Босс'], desc: 'Оставляет вибрирующее копьё в земле, периодически бьющее током по боссу.' },
      { id: 'rake', nameRu: 'Выпад', nameEn: 'Rake', attr: 'dex', tags: ['Копьё', 'Кровотечение'], desc: 'Рывок вперёд с широким взмахом копья, накладывающий глубокое кровотечение.' },
      { id: 'blood_hunt', nameRu: 'Кровавая охота', nameEn: 'Blood Hunt', attr: 'dex', tags: ['Копьё', 'Кровотечение', 'Босс'], desc: 'Сокрушительный выпад, поглощающий потерю крови врага ради взрывного урона.' },
      { id: 'parry', nameRu: 'Парирование', nameEn: 'Parry', attr: 'dex', tags: ['Баклер', 'Защита'], desc: 'Отражает удар врага баклером и открывает его для контратаки.' },

      // Monk / DEX-INT
      { id: 'ice_strike', nameRu: 'Ледяной удар', nameEn: 'Ice Strike', attr: 'dex', tags: ['Посох', 'Холод', 'Комбо'], desc: 'Молниеносная серия из трёх ударов посохом, замораживающая противников.' },
      { id: 'tempest_flurry', nameRu: 'Шквал бури', nameEn: 'Tempest Flurry', attr: 'dex', tags: ['Посох', 'Молния', 'Комбо'], desc: 'Быстрая атака молниями с финальным разрядом по площади.' },
      { id: 'tempest_bell', nameRu: 'Колокол бури', nameEn: 'Tempest Bell', attr: 'dex', tags: ['Посох', 'Комбо', 'Босс'], desc: 'Устанавливает колокол, звенящий стихийными ударными волнами от каждого удара.' },
      { id: 'charged_staff', nameRu: 'Заряженный посох', nameEn: 'Charged Staff', attr: 'dex', tags: ['Посох', 'Молния', 'Бафф'], desc: 'Расходует заряды энергии, выпуская ударные волны молнии с каждой атакой.' },
      { id: 'shattering_palm', nameRu: 'Раскалывающая длань', nameEn: 'Shattering Palm', attr: 'dex', tags: ['Рывок', 'Холод'], desc: 'Рывок к цели с ледяной печатью, взрывающейся осколками льда.' },
      { id: 'hand_of_chayula', nameRu: 'Длань Чаюлы', nameEn: 'Hand of Chayula', attr: 'int', tags: ['Рывок', 'Проклятие'], desc: 'Мгновенный телепорт-удар к врагу, автоматически накладывающий проклятия и метки.' },

      // Sorceress & Witch / INT
      { id: 'spark', nameRu: 'Искра', nameEn: 'Spark', attr: 'int', tags: ['Чары', 'Молния', 'Снаряд'], desc: 'Выпускает рой рикошетящих искр, заполняющих всю арену.' },
      { id: 'flame_wall', nameRu: 'Стена пламени', nameEn: 'Flame Wall', attr: 'int', tags: ['Чары', 'Огонь', 'Усиление'], desc: 'Любые снаряды, пролетевшие сквозь стену, получают мощный урон огнём.' },
      { id: 'orb_of_storms', nameRu: 'Сфера бурь', nameEn: 'Orb of Storms', attr: 'int', tags: ['Чары', 'Молния'], desc: 'Бьёт врагов током каждый раз, когда вы творите чары молнии внутри сферы.' },
      { id: 'conductivity', nameRu: 'Проводимость', nameEn: 'Conductivity', attr: 'int', tags: ['Проклятие', 'Молния'], desc: 'Значительно снижает сопротивление молнии у проклятых врагов.' },
      { id: 'frostbolt', nameRu: 'Морозный шар', nameEn: 'Frostbolt', attr: 'int', tags: ['Чары', 'Холод', 'Снаряд'], desc: 'Медленная сфера холода, охлаждающая врагов на пути.' },
      { id: 'comet', nameRu: 'Комета', nameEn: 'Comet', attr: 'int', tags: ['Чары', 'Холод', 'Босс'], desc: 'Призывает массивный ледяной метеор с огромным уроном и заморозкой.' },
      { id: 'frost_wall', nameRu: 'Стена льда', nameEn: 'Frost Wall', attr: 'int', tags: ['Чары', 'Холод'], desc: 'Кристаллы льда, блокирующие врагов и взрывающиеся при разрушении.' },
      { id: 'hypothermia', nameRu: 'Обморожение', nameEn: 'Hypothermia', attr: 'int', tags: ['Проклятие', 'Холод'], desc: 'Снижает сопротивление холоду у целей в зоне проклятия.' },
      { id: 'skeletal_arsonist', nameRu: 'Скелет-поджигатель', nameEn: 'Skeletal Arsonist', attr: 'int', tags: ['Миньон', 'Огонь'], desc: 'Призывает скелетов с огненными бомбами, умеющих взрывать раненых союзников.' },
      { id: 'skeletal_sniper', nameRu: 'Скелет-снайпер', nameEn: 'Skeletal Sniper', attr: 'int', tags: ['Миньон', 'Яд'], desc: 'Дальнобойные скелеты-лучники с ядовитыми облаками.' },
      { id: 'pain_offering', nameRu: 'Подношение боли', nameEn: 'Pain Offering', attr: 'int', tags: ['Миньон', 'Бафф'], desc: 'Жертвует скелетом, давая всем миньонам огромный бонус к скорости и урону.' },
      { id: 'flammability', nameRu: 'Горючесть', nameEn: 'Flammability', attr: 'int', tags: ['Проклятие', 'Огонь'], desc: 'Снижает сопротивление огню и повышает шанс поджога.' },
      { id: 'essence_drain', nameRu: 'Похищение сущности', nameEn: 'Essence Drain', attr: 'int', tags: ['Чары', 'Хаос', 'DoT'], desc: 'Сфера хаоса с сильным периодическим уроном и лечением заклинателя.' },
      { id: 'contagion', nameRu: 'Инфекция', nameEn: 'Contagion', attr: 'int', tags: ['Чары', 'Хаос', 'Зачистка'], desc: 'Переносит все эффекты хаоса (включая Похищение сущности) на соседних врагов при смерти.' },
      { id: 'dark_effigy', nameRu: 'Тёмное чучело', nameEn: 'Dark Effigy', attr: 'int', tags: ['Тотем', 'Хаос', 'Босс'], desc: 'Тотем, обстреливающий врагов снарядами хаоса за каждый наложенный DoT.' },
      { id: 'despair', nameRu: 'Отчаяние', nameEn: 'Despair', attr: 'int', tags: ['Проклятие', 'Хаос'], desc: 'Снижает сопротивление хаосу у проклятых противников.' },

      // Druid / STR-INT
      { id: 'volcano', nameRu: 'Вулкан', nameEn: 'Volcano', attr: 'str', tags: ['Природа', 'Огонь', 'Земля'], desc: 'Поднимает жерло вулкана, извергающее потоки магмы при слэмах рядом.' },
      { id: 'maul_bear', nameRu: 'Трёпка', nameEn: 'Maul', attr: 'str', tags: ['Облик медведя', 'Ярость'], desc: 'Размашистый удар когтями в облике медведя, накапливающий Ярость (Rage).' },
      { id: 'furious_slam', nameRu: 'Яростный удар', nameEn: 'Furious Slam', attr: 'str', tags: ['Облик медведя', 'Слэм'], desc: 'Мощнейший удар лапами медведя по земле, поглощающий Ярость для АоЕ.' },
      { id: 'tornado', nameRu: 'Торнадо', nameEn: 'Tornado', attr: 'int', tags: ['Природа', 'Стихии', 'АоЕ'], desc: 'Призывает вихрь, впитывающий эффекты бури, холода или огня вокруг.' },
      { id: 'lightning_storm', nameRu: 'Гроза', nameEn: 'Lightning Storm', attr: 'int', tags: ['Природа', 'Молния'], desc: 'Накрывает арену серией разрядов молнии с высоким шансом крита.' },

      // Duelist & Shadow
      { id: 'whirling_slash', nameRu: 'Вихревой удар', nameEn: 'Whirling Slash', attr: 'dex', tags: ['Меч', 'Вихрь', 'Передвижение'], desc: 'Создаёт вращающийся вихрь клинков вокруг персонажа, растущий с каждым ударом.' },
      { id: 'blade_flurry', nameRu: 'Порыв клинков', nameEn: 'Blade Flurry', attr: 'dex', tags: ['Меч', 'Кинжал', 'Поддержание'], desc: 'Молниеносная серия выпадов с финальным сокрушительным взрывом на 6-й стадии.' },
      { id: 'riposte', nameRu: 'Ответный выпад', nameEn: 'Riposte', attr: 'str', tags: ['Щит', 'Меч', 'Контратака'], desc: 'Мгновенная контратака после успешного блока, наносящая огромный физический урон.' },
      { id: 'ambush_strike', nameRu: 'Засада', nameEn: 'Ambush Strike', attr: 'dex', tags: ['Кинжал', 'Крит', 'Яд'], desc: 'Мгновенный телепорт за спину врага с гарантированным критическим ударом.' },
      { id: 'venom_gyre', nameRu: 'Круг яда', nameEn: 'Venom Gyre', attr: 'dex', tags: ['Коготь', 'Кинжал', 'Снаряд'], desc: 'Бросает возвращающиеся отравленные клинки, которые можно выпустить веером в босса.' },
      { id: 'lightning_trap', nameRu: 'Ловушка молний', nameEn: 'Lightning Trap', attr: 'int', tags: ['Ловушка', 'Молния', 'Снаряд'], desc: 'Бросает ловушку, выпускающую кольцо пронзающих снарядов молнии при срабатывании.' },
      { id: 'bear_trap', nameRu: 'Медвежий капкан', nameEn: 'Bear Trap', attr: 'dex', tags: ['Ловушка', 'Физика', 'Босс'], desc: 'Обездвиживает босса и увеличивает весь входящий урон по нему на 25%.' },

      // Additional Meta & Signature PoE 2 Gems
      { id: 'ancestral_totem', nameRu: 'Тотем-воин предков', nameEn: 'Ancestral Warrior Totem', attr: 'str', tags: ['Тотем', 'Булава', 'Слэм'], desc: 'Призывает тотем воина предков, использующий вставленные слэмы по области.' },
      { id: 'permafrost_bolts', nameRu: 'Болты вечной мерзлоты', nameEn: 'Permafrost Bolts', attr: 'dex', tags: ['Арбалет', 'Холод', 'Заморозка'], desc: 'Выпускает веер ледяных болтов, мгновенно замораживающих врагов.' },
      { id: 'fragmentation_rounds', nameRu: 'Осколочные снаряды', nameEn: 'Fragmentation Rounds', attr: 'str', tags: ['Арбалет', 'Взрыв', 'Физика'], desc: 'Раскалывает замороженных врагов с колоссальным взрывным уроном по области.' },
      { id: 'artillery_ballista', nameRu: 'Артиллерийская баллиста', nameEn: 'Artillery Ballista', attr: 'str', tags: ['Тотем', 'Огонь', 'Пригвождение'], desc: 'Устанавливает баллисту, обстреливающую врагов разрывными болтами с неба.' },
      { id: 'magnetic_salvo', nameRu: 'Магнетический залп', nameEn: 'Magnetic Salvo', attr: 'dex', tags: ['Лук', 'Молния', 'Босс'], desc: 'Выпускает самонаводящиеся разряды из воткнутых в землю Громоотводов.' },
      { id: 'twister', nameRu: 'Смерч', nameEn: 'Twister', attr: 'dex', tags: ['Копьё', 'Стихии', 'Снаряд'], desc: 'Запускает рикошетящие вихри, впитывающие лёд, огонь или молнию на пути.' },
      { id: 'explosive_spear', nameRu: 'Взрывное копьё', nameEn: 'Explosive Spear', attr: 'dex', tags: ['Копьё', 'Огонь', 'АоЕ'], desc: 'Метает копьё, взрывающееся огненной волной и оставляющее горящую землю.' },
      { id: 'falling_thunder', nameRu: 'Раскаты грома', nameEn: 'Falling Thunder', attr: 'dex', tags: ['Посох', 'Молния', 'Босс'], desc: 'Поглощает заряды энергии ради обрушения мощнейших цепных молний.' },
      { id: 'ember_fusillade', nameRu: 'Янтарный шквал', nameEn: 'Ember Fusillade', attr: 'int', tags: ['Чары', 'Огонь', 'Снаряд'], desc: 'Призывает парящие огненные угли, которые залпом летят в ближайших врагов.' },
      { id: 'cyclone', nameRu: 'Вихрь', nameEn: 'Cyclone', attr: 'dex', tags: ['Меч', 'Топор', 'Поддержание'], desc: 'Вращение с оружием в движении, наносящее серию быстрых ударов вокруг.' },
      { id: 'eviscerate', nameRu: 'Потрошение', nameEn: 'Eviscerate', attr: 'str', tags: ['Меч', 'Кровотечение', 'Босс'], desc: 'Двойной рубящий удар с огромным множителем кровотечения после блока или атаки.' }
    ],

    spirit: [
      { id: 'herald_of_ash', nameRu: 'Вестник пепла', nameEn: 'Herald of Ash', attr: 'str', spiritCost: 30, tags: ['Дух', 'Огонь'], desc: 'Избыточный урон от убийства взрывает соседних врагов поджогом.' },
      { id: 'scavenged_plating', nameRu: 'Переработанная броня', nameEn: 'Scavenged Plating', attr: 'str', spiritCost: 30, tags: ['Дух', 'Броня'], desc: 'Даёт стаки дополнительной брони при разрушении брони врагов.' },
      { id: 'time_of_need', nameRu: 'Час нужды', nameEn: 'Time of Need', attr: 'str', spiritCost: 30, tags: ['Дух', 'Лечение'], desc: 'Периодически исцеляет и снимает проклятия/состояния с персонажа.' },
      { id: 'herald_of_thunder', nameRu: 'Вестник грома', nameEn: 'Herald of Thunder', attr: 'dex', spiritCost: 30, tags: ['Дух', 'Молния'], desc: 'Убийство наэлектризованных врагов вызывает удары молнии с неба.' },
      { id: 'herald_of_ice', nameRu: 'Вестник льда', nameEn: 'Herald of Ice', attr: 'dex', spiritCost: 30, tags: ['Дух', 'Холод'], desc: 'Замороженные враги разлетаются ледяным взрывом при гибели.' },
      { id: 'wind_dancer', nameRu: 'Танцующий с ветром', nameEn: 'Wind Dancer', attr: 'dex', spiritCost: 30, tags: ['Дух', 'Уклонение'], desc: 'Накапливает заряды уклонения и отбрасывает врагов взрывом ветра при получении удара.' },
      { id: 'combat_frenzy', nameRu: 'Боевое бешенство', nameEn: 'Combat Frenzy', attr: 'dex', spiritCost: 30, tags: ['Дух', 'Заряды'], desc: 'Даёт заряды Ярости (Frenzy) при заморозке, электрошоке или пригвождении врага.' },
      { id: 'ghost_dance', nameRu: 'Призрачный танец', nameEn: 'Ghost Dance', attr: 'int', spiritCost: 30, tags: ['Дух', 'ЭЩ'], desc: 'Восстанавливает энергощит за счёт части вашего уклонения при получении удара.' },
      { id: 'archmage', nameRu: 'Архимаг', nameEn: 'Archmage', attr: 'int', spiritCost: 100, tags: ['Дух', 'Мана', 'Молния'], desc: 'Добавляет колоссальный урон молнией за каждые 100 максимальной маны, увеличивая цену чар.' },
      { id: 'grim_feast', nameRu: 'Мрачный пир', nameEn: 'Grim Feast', attr: 'int', spiritCost: 30, tags: ['Дух', 'ЭЩ'], desc: 'Убитые враги оставляют остатки душ, восстанавливая и переполняя энергощит до x2.' },
      { id: 'cast_on_freeze', nameRu: 'Сотворение чар при заморозке', nameEn: 'Cast on Freeze', attr: 'int', spiritCost: 60, tags: ['Дух', 'Триггер'], desc: 'Автоматически творит вставленные чары (например, Комету) при заморозке врагов.' },
      { id: 'cast_on_shock', nameRu: 'Сотворение чар при шоке', nameEn: 'Cast on Shock', attr: 'int', spiritCost: 60, tags: ['Дух', 'Триггер'], desc: 'Накапливает энергию при наложении Шока для авто-каста мощных чар.' },
      { id: 'raging_spirits', nameRu: 'Неистовые духи', nameEn: 'Raging Spirits', attr: 'int', spiritCost: 30, tags: ['Дух', 'Миньон'], desc: 'Огненные чары призывают рой пылающих черепов, атакующих ближайших врагов.' },
      { id: 'withering_presence', nameRu: 'Истощающее присутствие', nameEn: 'Withering Presence', attr: 'int', spiritCost: 30, tags: ['Дух', 'Хаос'], desc: 'Постоянно накладывает Увядание (Wither) на врагов в радиусе ауры (+урон хаосом).' },
      { id: 'blasphemy', nameRu: 'Богохульство', nameEn: 'Blasphemy', attr: 'int', spiritCost: 60, tags: ['Дух', 'Аура', 'Проклятие'], desc: 'Превращает вставленные проклятия в постоянную ауру вокруг персонажа.' },
      { id: 'cast_on_crit', nameRu: 'Сотворение чар при критическом попадании', nameEn: 'Cast on Critical', attr: 'int', spiritCost: 60, tags: ['Дух', 'Триггер'], desc: 'Автоматически творит вставленные чары при нанесении критических ударов.' }
    ],

    support: [
      { id: 'martial_tempo', nameRu: 'Быстрые атаки', nameEn: 'Martial Tempo', attr: 'dex', desc: '+25% больше скорости атаки.' },
      { id: 'heft', nameRu: 'Тяжесть', nameEn: 'Heft', attr: 'str', desc: '+30% больше максимального физического урона.' },
      { id: 'brutality', nameRu: 'Жестокость', nameEn: 'Brutality', attr: 'str', desc: '+35% больше физического урона (умение не наносит стихийный/хаос урон).' },
      { id: 'fist_of_war', nameRu: 'Кулак войны', nameEn: 'Fist of War', attr: 'str', desc: 'Усиливает слэм каждые 6 сек: +40% области и +35% больше урона.' },
      { id: 'aftershock', nameRu: 'Остаточная волна', nameEn: 'Aftershock', attr: 'str', desc: '35% шанс повторного срабатывания слэма через мгновение.' },
      { id: 'overpower', nameRu: 'Оглушение', nameEn: 'Overpower', attr: 'str', desc: '+50% больше накопления оглушения.' },
      { id: 'rage_sup', nameRu: 'Свирепость', nameEn: 'Rage', attr: 'str', desc: 'Удары ближнего боя генерируют заряды Ярости.' },
      { id: 'fire_infusion', nameRu: 'Власть огня', nameEn: 'Fire Infusion', attr: 'str', desc: '+25% экстра-урона огнём и усиленный поджог.' },
      { id: 'lightning_infusion', nameRu: 'Власть молний', nameEn: 'Lightning Infusion', attr: 'dex', desc: '+25% экстра-урона молнией.' },
      { id: 'cold_infusion', nameRu: 'Власть холода', nameEn: 'Cold Infusion', attr: 'int', desc: '+25% экстра-урона холодом.' },
      { id: 'primal_armament', nameRu: 'Стихийное оружие', nameEn: 'Primal Armament', attr: 'dex', desc: '+25% больше стихийного урона от оружия.' },
      { id: 'scattershot', nameRu: 'Залповый огонь', nameEn: 'Scattershot', attr: 'dex', desc: '+2 дополнительных снаряда, чуть меньше скорости атаки.' },
      { id: 'fork', nameRu: 'Разветвление', nameEn: 'Fork', attr: 'dex', desc: 'Снаряды делятся надвое при первом попадании.' },
      { id: 'chain', nameRu: 'Цепь', nameEn: 'Chain', attr: 'dex', desc: 'Снаряды рикошетят по +2 дополнительным целям.' },
      { id: 'pierce', nameRu: 'Пронзание', nameEn: 'Pierce', attr: 'dex', desc: 'Снаряды пробивают +2 цели насквозь.' },
      { id: 'close_combat', nameRu: 'Бой вплотную', nameEn: 'Close Combat', attr: 'dex', desc: 'До +30% больше урона в упор.' },
      { id: 'deadly_poison', nameRu: 'Смертельный яд', nameEn: 'Deadly Poison', attr: 'dex', desc: '+35% больше урона от яда, накладываемого умением.' },
      { id: 'bursting_plague', nameRu: 'Вспышка чумы', nameEn: 'Bursting Plague', attr: 'dex', desc: 'Отравленные враги взрываются чумой при смерти.' },
      { id: 'corrosion', nameRu: 'Коррозия', nameEn: 'Corrosion', attr: 'dex', desc: 'Яд разрушает броню цели пропорционально урону.' },
      { id: 'ambush', nameRu: 'Засада', nameEn: 'Ambush', attr: 'dex', desc: '+100% к шансу критического удара по целям с полным здоровьем.' },
      { id: 'supercritical', nameRu: 'Сверхкритический удар', nameEn: 'Supercritical', attr: 'int', desc: '+100% к бонусу критического урона, -20% к шансу крита.' },
      { id: 'innervate', nameRu: 'Возбуждение', nameEn: 'Innervate', attr: 'dex', desc: 'Убийство наэлектризованных врагов даёт плоский урон молнией.' },
      { id: 'electrocute', nameRu: 'Электризация', nameEn: 'Electrocute', attr: 'dex', desc: 'Урон молнией оглушает (Electrocute) врагов на 5 секунд.' },
      { id: 'biting_frost', nameRu: 'Кусачий мороз', nameEn: 'Biting Frost', attr: 'int', desc: 'Поглощает заморозку для +50% больше урона.' },
      { id: 'glaciation', nameRu: 'Заморозка', nameEn: 'Glaciation', attr: 'int', desc: '+50% к накоплению заморозки.' },
      { id: 'concentrated_effect', nameRu: 'Средоточие', nameEn: 'Concentrated Effect', attr: 'int', desc: '+40% больше урона по области, -30% радиус.' },
      { id: 'magnified_effect', nameRu: 'Увеличенная область', nameEn: 'Magnified Effect', attr: 'int', desc: '+40% к области действия умения.' },
      { id: 'arcane_tempo', nameRu: 'Быстрое сотворение', nameEn: 'Arcane Tempo', attr: 'int', desc: '+25% больше скорости сотворения чар.' },
      { id: 'controlled_destruction', nameRu: 'Контролируемое разрушение', nameEn: 'Controlled Destruction', attr: 'int', desc: '+30% больше урона чарами, умение не наносит критов.' },
      { id: 'considered_casting', nameRu: 'Вдумчивое сотворение', nameEn: 'Considered Casting', attr: 'int', desc: '+35% больше урона чарами, -15% скорости сотворения.' },
      { id: 'inspiration', nameRu: 'Эффективность', nameEn: 'Inspiration', attr: 'int', desc: 'Снижает затраты маны на умение на 40%.' },
      { id: 'spell_echo', nameRu: 'Эхо магии', nameEn: 'Spell Echo', attr: 'int', desc: 'Повторяет сотворение чар с +30% областью и уроном на втором касте.' },
      { id: 'persistence', nameRu: 'Продление', nameEn: 'Persistence', attr: 'int', desc: '+40% к длительности эффектов и статусов умения.' },
      { id: 'fast_forward', nameRu: 'Сокращение длительности', nameEn: 'Fast Forward', attr: 'int', desc: 'Эффекты с задержкой срабатывают на 30% быстрее.' },
      { id: 'minion_mastery', nameRu: 'Мастерство приспешников', nameEn: 'Minion Mastery', attr: 'int', desc: '+1 к уровню всех камней миньонов в связке.' },
      { id: 'feeding_frenzy', nameRu: 'Голодное остервенение', nameEn: 'Feeding Frenzy', attr: 'int', desc: 'Миньоны получают +25% скорости атаки и +30% больше урона.' },
      { id: 'fire_mastery', nameRu: 'Мастерство огня', nameEn: 'Fire Mastery', attr: 'str', desc: '+1 к уровню умений огня в связке.' },
      { id: 'lightning_mastery', nameRu: 'Мастерство молнии', nameEn: 'Lightning Mastery', attr: 'int', desc: '+1 к уровню умений молнии в связке.' },
      { id: 'cold_mastery', nameRu: 'Мастерство холода', nameEn: 'Cold Mastery', attr: 'int', desc: '+1 к уровню умений холода в связке.' },
      { id: 'chaos_mastery', nameRu: 'Мастерство хаоса', nameEn: 'Chaos Mastery', attr: 'int', desc: '+1 к уровню умений хаоса в связке.' },
      { id: 'swift_affliction', nameRu: 'Стремительный недуг', nameEn: 'Swift Affliction', attr: 'int', desc: '+30% больше периодического урона, -20% длительности.' },
      { id: 'precision', nameRu: 'Точность', nameEn: 'Precision', attr: 'dex', desc: 'Даёт меткость (+100) за счёт +10 к резервации Духа.' },
      { id: 'clarity', nameRu: 'Ясность ума', nameEn: 'Clarity', attr: 'int', desc: '+30% регенерации маны (+10 к резервации Духа).' },
      { id: 'vitality', nameRu: 'Живучесть', nameEn: 'Vitality', attr: 'str', desc: 'Восстанавливает 1% здоровья в секунду (+20 Духа).' },
      { id: 'cannibalism', nameRu: 'Каннибализм', nameEn: 'Cannibalism', attr: 'str', desc: 'Восстанавливает 4% здоровья при убийстве (+15 Духа).' },
      { id: 'ingenuity', nameRu: 'Ускорение перезарядки', nameEn: 'Ingenuity', attr: 'int', desc: '+30% к скорости перезарядки умения (кулдаун).' }
    ]
  };

  function pickGemIcon(g, cat) {
    const tags = (g.tags || []).join(' ').toLowerCase();
    const id = g.id.toLowerCase();
    if (id.includes('grenade') || tags.includes('граната')) return 'Art/2DArt/SkillIcons/ExplosiveGrenade.png';
    if (tags.includes('клич') || id.includes('cry')) return 'Art/2DArt/SkillIcons/passives/WarCryEffect.png';
    if (tags.includes('щит') || tags.includes('баклер') || id.includes('parry') || id.includes('riposte')) return 'Art/2DArt/SkillIcons/passives/shieldblock.png';
    if (tags.includes('арбалет')) return 'Art/2DArt/SkillIcons/passives/CrossbowNotable.png';
    if (tags.includes('лук')) return 'Art/2DArt/SkillIcons/passives/BowDamage.png';
    if (tags.includes('копьё') || id.includes('spear') || id.includes('lance')) return 'Art/2DArt/SkillIcons/passives/SpearsNotable1.png';
    if (tags.includes('посох') || id.includes('bell') || id.includes('flurry')) return 'Art/2DArt/SkillIcons/passives/DexterityDamagestaffNotable1.png';
    if (tags.includes('миньон') || id.includes('skeletal') || id.includes('pain_offering') || id.includes('raging_spirits')) return 'Art/2DArt/SkillIcons/passives/miniondamageBlue.png';
    if (tags.includes('ловушка') || id.includes('trap')) return 'Art/2DArt/SkillIcons/passives/Trap.png';
    if (tags.includes('тотем')) return 'Art/2DArt/SkillIcons/passives/totemmax.png';
    if (tags.includes('проклятие') || id.includes('despair') || id.includes('conductivity') || id.includes('flammability') || id.includes('hypothermia')) return 'Art/2DArt/SkillIcons/passives/CurseEffectNotable.png';
    if (tags.includes('кровотечение') || id.includes('rake') || id.includes('blood')) return 'Art/2DArt/SkillIcons/passives/FasterBleeding2.png';
    if (tags.includes('меч') || id.includes('whirling') || id.includes('blade')) return 'Art/2DArt/SkillIcons/passives/damagesword.png';
    if (tags.includes('кинжал') || tags.includes('коготь') || id.includes('ambush') || id.includes('venom')) return 'Art/2DArt/SkillIcons/passives/criticaldaggerint.png';
    if (tags.includes('булава') || tags.includes('слэм') || tags.includes('оглушение')) return 'Art/2DArt/SkillIcons/passives/macedmg.png';
    if (tags.includes('молния') || id.includes('spark') || id.includes('storm') || id.includes('lightning') || id.includes('shock') || id.includes('electrocute') || id.includes('innervate')) return 'Art/2DArt/SkillIcons/passives/lightningint.png';
    if (tags.includes('холод') || id.includes('frost') || id.includes('ice') || id.includes('comet') || id.includes('cold') || id.includes('glaciation')) return 'Art/2DArt/SkillIcons/passives/colddamage.png';
    if (tags.includes('огонь') || id.includes('fire') || id.includes('flame') || id.includes('volcano') || id.includes('ash') || id.includes('molten')) return 'Art/2DArt/SkillIcons/passives/firedamage.png';
    if (tags.includes('хаос') || tags.includes('яд') || id.includes('chaos') || id.includes('poison') || id.includes('wither') || id.includes('essence') || id.includes('contagion') || id.includes('plague')) return 'Art/2DArt/SkillIcons/passives/ChaosDamage.png';
    if (id.includes('chain') || id.includes('fork') || id.includes('pierce') || id.includes('scatter')) return 'Art/2DArt/SkillIcons/passives/ChainingProjectiles.png';
    if (id.includes('crit') || id.includes('ambush')) return 'Art/2DArt/SkillIcons/passives/criticalstrikechance.png';
    if (id.includes('mana') || id.includes('clarity') || id.includes('inspiration') || id.includes('arcane')) return 'Art/2DArt/SkillIcons/passives/manaregeneration.png';
    if (id.includes('vitality') || id.includes('cannibalism') || id.includes('need')) return 'Art/2DArt/SkillIcons/passives/lifepercentage.png';
    if (id.includes('wind') || id.includes('frenzy') || id.includes('evasion')) return 'Art/2DArt/SkillIcons/passives/EvasionNode.png';
    if (id.includes('ghost') || id.includes('grim') || id.includes('archmage')) return 'Art/2DArt/SkillIcons/passives/energyshield.png';
    if (cat === 'spirit') return 'Art/2DArt/SkillIcons/passives/heroicspirit.png';
    if (g.attr === 'str') return 'Art/2DArt/SkillIcons/passives/macedmg.png';
    if (g.attr === 'dex') return 'Art/2DArt/SkillIcons/passives/BowDamage.png';
    return 'Art/2DArt/SkillIcons/passives/lightningint.png';
  }

  window.POE2.GemLookup = {};
  ['active', 'spirit', 'support'].forEach((cat) => {
    window.POE2.GEMS[cat].forEach((g) => {
      g.type = cat;
      g.icon = g.icon || pickGemIcon(g, cat);
      g.iconImg = g.iconImg || `assets/skills/${g.id}.webp`;
      if (cat === 'active' && !g.baseMana) {
        g.baseMana = g.tags && g.tags.includes('Чары') ? 16 : 12;
      }
      window.POE2.GemLookup[g.id] = g;
    });
  });

  window.POE2.GemUtils = {
    getRequiredAttr(level) {
      const lv = Math.max(1, Math.min(20, Number(level || 20)));
      // PoE 2 lvl 1..20 gem attribute scaling (~14 at lv1 up to ~151 at lv20)
      return Math.round(12 + (lv - 1) * 7.3);
    },
    getManaCost(gem, level, supports) {
      if (!gem || gem.type !== 'active') return 0;
      const lv = Math.max(1, Math.min(20, Number(level || 20)));
      const base = (gem.baseMana || 12) * (1 + (lv - 1) * 0.14);
      const sups = supports || [];
      let mult = 1;
      sups.forEach((sid) => {
        if (sid === 'inspiration') mult *= 0.6;
        else mult *= 1.18;
      });
      return Math.max(4, Math.round(base * mult));
    }
  };
})();

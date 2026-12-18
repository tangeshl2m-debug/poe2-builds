(function () {
  window.POE2 = window.POE2 || {};

  window.POE2.BUILDS = [
    // =========================================================
    // 1. WARRIOR — TITAN
    // =========================================================
    {
      id: 'warrior_titan_hammer',
      classId: 'warrior',
      ascendancyId: 'titan',
      title: 'Молот Богов и Разлом',
      subtitle: 'Слэмы двуручной булавой, оглушение и Giant’s Blood',
      tier: 'S',
      tags: ['Босс-киллер', 'Эндгейм', 'Танк'],
      description: 'Сокрушительный билд на Титане с использованием «Крови великана» (Giant’s Blood): вы держите гигантскую двуручную булаву и тяжёлый щит одновременно, уничтожая боссов одним падением Молота Богов.',
      ascendancyOrder: ['titan_n1', 'titan_n2', 'titan_n3', 'titan_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3 (Ур. 1–45)',
          levelRange: 'Ур. 1–45',
          nodes: [
            'origin_str', 'str_slam_1', 'str_slam_2', 'str_life_1', 'str_life_2', 'str_slam_3'
          ],
          pointers: [
            { step: 1, nodeId: 'origin_str', title: 'Старт Воина', note: 'Берём урон слэмами и базовую Силу с первого уровня.' },
            { step: 2, nodeId: 'str_slam_2', title: 'Сокрушительный удар', note: 'Первый ключевой узел: +25% урона слэмов и быстрое оглушение боссов.' },
            { step: 3, nodeId: 'str_life_2', title: 'Несокрушимый бастион', note: 'Обеспечивает броню и здоровье для комфортного прохождения 2–3 акта.' }
          ]
        },
        cruel: {
          label: 'Жестокий (Ур. 46–68)',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_str', 'str_slam_1', 'str_slam_2', 'str_life_1', 'str_life_2',
            'str_slam_3', 'str_slam_4', 'ks_giants_blood', 'str_life_3', 'str_life_4'
          ],
          pointers: [
            { step: 4, nodeId: 'str_slam_4', title: 'Титаническая мощь', note: 'Подготовка к ключевому умению: огромный прирост урона двуручек.' },
            { step: 5, nodeId: 'ks_giants_blood', title: 'Ключевое: Giant’s Blood', note: 'Главный перелом билда! Надеваем 2H-булаву в одну руку и берём щит в другую.' }
          ]
        },
        endgame: {
          label: 'Эндгейм (Ур. 69–95)',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_str', 'str_slam_1', 'str_slam_2', 'str_life_1', 'str_life_2',
            'str_slam_3', 'str_slam_4', 'ks_giants_blood', 'str_life_3', 'str_life_4',
            'str_fire_1', 'str_fire_2', 'ks_resolute_technique', 'str_fire_3', 'str_fire_4',
            'ring_in_str_1', 'ring_in_str_2', 'mid_bridge_str', 'jewel_str_str_int',
            'ring_in_str_dex_2', 'ring_in_str_dex_1', 'mid_bridge_str_dex', 'jewel_str_dex_str'
          ],
          pointers: [
            { step: 6, nodeId: 'ks_resolute_technique', title: '100% Меткость (Resolute Technique)', note: 'Убираем промахи без вложений в Ловкость — каждый слэм попадает гарантированно.' },
            { step: 7, nodeId: 'jewel_str_dex_str', title: 'Гнездо самоцвета на АоЕ/Урон', note: 'Вставляем самоцвет с уроном от оглушения и максимумом здоровья.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'hammer_of_gods', role: 'Босс-убийца', weaponSet: 'I', supports: ['fist_of_war', 'heft', 'aftershock', 'fire_infusion', 'brutality'] },
          { gemId: 'sunder', role: 'Основная зачистка', weaponSet: 'I', supports: ['magnified_effect', 'fist_of_war', 'martial_tempo', 'heft', 'aftershock'] },
          { gemId: 'rolling_slam', role: 'Накопление оглушения', weaponSet: 'I', supports: ['overpower', 'martial_tempo', 'aftershock', 'rage_sup'] },
          { gemId: 'seismic_cry', role: 'Боевой клич', weaponSet: 'I+II', supports: ['ingenuity', 'persistence', 'magnified_effect'] },
          { gemId: 'boneshatter', role: 'Взрыв толпы', weaponSet: 'I', supports: ['magnified_effect', 'heft', 'brutality'] }
        ],
        spiritGems: [
          { gemId: 'scavenged_plating', supports: ['vitality'] },
          { gemId: 'time_of_need', supports: ['cannibalism'] },
          { gemId: 'herald_of_ash', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Крутящий удар (Rolling Slam)', detail: 'Влетаем в пачку монстров, доводим шкалу оглушения до готовности.' },
          { step: 2, skill: 'Дробление костей (Boneshatter)', detail: 'Моментально взрываем всю группу ударной волной.' },
          { step: 3, skill: 'Раскол (Sunder)', detail: 'Добиваем выживших редких монстров по линии разлома.' }
        ],
        boss: [
          { step: 1, skill: 'Сейсмический клич (Seismic Cry)', detail: 'Усиливаем следующий слэм гарантированным афтершоком.' },
          { step: 2, skill: 'Крутящий удар -> Оглушение', detail: 'Опрокидываем босса в тяжёлое оглушение (Heavy Stun).' },
          { step: 3, skill: 'Молот богов (Hammer of the Gods)', detail: 'Сбрасываем небесный молот под всеми усилениями — сносит 50–100% HP босса.' }
        ]
      },
      gear: [
        { slot: 'Оружие (1-я рука)', item: 'Культовый молот (двуручная булава)', affixes: ['+% Физический урон (180%+)', '+Плоский физ. урон', '+Уровень всех умений ближнего боя'] },
        { slot: 'Вторая рука', item: 'Каменный ростовой щит', affixes: ['+1200+ Брони', '+Шанс блока (35%+)', '+Макс. здоровье и Резисты'] },
        { slot: 'Шлем', item: 'Большой шлем зачинщика', affixes: ['+Макс. здоровье', '+Сила (40+)', '+Сопротивления стихиям'] },
        { slot: 'Доспех', item: 'Нагрудник ваал (тяжёлая броня)', affixes: ['+1500+ Брони', '+Макс. здоровье (130+)', '+Сила и Снижение физ. урона'] },
        { slot: 'Перчатки', item: 'Рукавицы титана', affixes: ['+Плоский физ. урон к атакам', '+Скорость атаки', '+Макс. здоровье'] },
        { slot: 'Сапоги', item: 'Железные поножи', affixes: ['+25–30% Скорость передвижения', '+Макс. здоровье', '+Два стихийных резиста'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила (45+)', '+Макс. здоровье', '+Заряды оберегов'] },
        { slot: 'Амулет', item: 'Солнечный амулет / Амулет с янтарём', affixes: ['+Дух (35+)', '+Уровень умений ближнего боя', '+Сила и Здоровье'] },
        { slot: 'Кольца', item: 'Железное кольцо / Кольцо с рубином', affixes: ['+Плоский физ. урон', '+Макс. здоровье', '+Недостающие резисты (огонь/молния/хаос)'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Мгновенное восстановление HP', 'Иммунитет к оглушению и заморозке'] }
      ],
      pros: ['Невероятный разовый урон по пинакл-боссам', 'Очень высокая живучесть (блок + броня + 4к+ HP)', 'Простая сборка экипировки на старте лиги'],
      cons: ['Медленная анимация слэмов до набора скорости атаки', 'Высокие требования к Силе из-за Giant’s Blood (нужно 400+ STR)'],
      levelingNotes: 'До 52 уровня используйте обычную двуручную булаву без Giant’s Blood. Как только наберёте ~320 Силы на вещах и дереве, берите ключевой талант Giant’s Blood и добавляйте щит.'
    },

    // =========================================================
    // 2. WARRIOR — SMITH OF KITAVA
    // =========================================================
    {
      id: 'warrior_smith_fire',
      classId: 'warrior',
      ascendancyId: 'smith_of_kitava',
      title: 'Огненная Кузня и Стена Щитов',
      subtitle: 'Конвертация в огонь, Аватар Огня и неуязвимая броня',
      tier: 'A',
      tags: ['Старт лиги', 'Танк', 'Огонь'],
      description: 'Кузнец Китавы превращает свою броню в источник стихийной защиты и пылающих взрывов. Вы возводите Стену Щитов и подрываете её огненными слэмами и кличем.',
      ascendancyOrder: ['smith_of_kitava_n1', 'smith_of_kitava_n2', 'smith_of_kitava_n3', 'smith_of_kitava_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_str', 'str_fire_1', 'str_fire_2', 'str_life_1', 'str_life_2'],
          pointers: [
            { step: 1, nodeId: 'str_fire_2', title: 'Сердце магмы', note: 'Даёт мощный прирост урона огнём и поджога уже в первом акте.' },
            { step: 2, nodeId: 'str_life_2', title: 'Несокрушимый бастион', note: 'Броня здесь напрямую усиливает урон восхождения Живая кузня.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_str', 'str_fire_1', 'str_fire_2', 'str_life_1', 'str_life_2',
            'str_fire_3', 'str_fire_4', 'ring_in_str_dex_2', 'ring_in_str_dex_1',
            'origin_str_dex', 'sd_gren_1', 'sd_gren_2'
          ],
          pointers: [
            { step: 3, nodeId: 'str_fire_4', title: 'Огненная буря кузни', note: 'Усиливает огненные слэмы и выживаемость.' },
            { step: 4, nodeId: 'origin_str_dex', title: 'Переход к Наёмнику', note: 'Идём по нижнему кольцу к сектору Силы/Ловкости за Аватаром Огня.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_str', 'str_fire_1', 'str_fire_2', 'str_life_1', 'str_life_2',
            'str_fire_3', 'str_fire_4', 'str_life_3', 'str_life_4',
            'ring_in_str_dex_2', 'ring_in_str_dex_1', 'origin_str_dex',
            'sd_gren_1', 'sd_gren_2', 'sd_gren_3', 'sd_gren_4', 'ks_avatar_of_fire',
            'mid_bridge_str_dex', 'jewel_str_dex_str'
          ],
          pointers: [
            { step: 5, nodeId: 'ks_avatar_of_fire', title: 'Аватар огня (Avatar of Fire)', note: 'Переводит 75% физического урона слэмов в чистый Огонь для синергии с пробитием резистов.' },
            { step: 6, nodeId: 'jewel_str_dex_str', title: 'Гнездо самоцвета', note: 'Увеличиваем регенерацию и урон по области.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'molten_blast', role: 'Зачистка огнём', weaponSet: 'I', supports: ['fire_infusion', 'scattershot', 'martial_tempo', 'magnified_effect'] },
          { gemId: 'shield_wall', role: 'Стена + Бёрст', weaponSet: 'I', supports: ['concentrated_effect', 'fire_infusion', 'aftershock', 'heft'] },
          { gemId: 'infernal_cry', role: 'Подрыв и бафф', weaponSet: 'I', supports: ['magnified_effect', 'persistence', 'ingenuity'] },
          { gemId: 'earthquake', role: 'Дот и АоЕ', weaponSet: 'I', supports: ['fast_forward', 'fist_of_war', 'fire_mastery'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_ash', supports: ['magnified_effect'] },
          { gemId: 'scavenged_plating', supports: ['vitality'] },
          { gemId: 'time_of_need', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Магмовый взрыв (Molten Blast)', detail: 'Разбрасывает магму веером, поджигая пачки врагов.' },
          { step: 2, skill: 'Вестник пепла (авто)', detail: 'Цепные огненные взрывы добивают всю группу.' }
        ],
        boss: [
          { step: 1, skill: 'Стена щитов (Shield Wall)', detail: 'Ставим стену прямо перед боссом.' },
          { step: 2, skill: 'Клич преисподней -> Землетрясение', detail: 'Разрушаем стену с огромным огненным взрывом и поджогом.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Кузнечный молоток (урон огнём)', affixes: ['+% Физический урон', '+Добавленный урон огнём', '+Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Каменный ростовой щит', affixes: ['+Макс. броня', '+Шанс блока', '+Сопротивление огню'] },
        { slot: 'Шлем', item: 'Большой шлем зачинщика', affixes: ['+Здоровье', '+Резист к огню (сверх капа)', '+Броня'] },
        { slot: 'Доспех', item: 'Нагрудник ваал (Закалённый доспех)', affixes: ['+2000+ Брони', '+Макс. здоровье', '+Регенерация HP'] },
        { slot: 'Перчатки', item: 'Рукавицы титана', affixes: ['+Урон огнём к атакам', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Железные поножи', affixes: ['+25%+ Скорость бега', '+Броня', '+Здоровье'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Резист к огню', '+Здоровье'] },
        { slot: 'Амулет', item: 'Амулет с янтарём', affixes: ['+Уровень умений огня/атак', '+Дух', '+Броня%'] },
        { slot: 'Кольца', item: 'Кольца с рубином', affixes: ['+Урон огнём к атакам', '+Здоровье', '+Резист хаосу'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Оберег с рубином', affixes: ['Снятие горения/кровотечения', 'Макс. заряды флакона'] }
      ],
      pros: ['Сверхлёгкий набор 90% сопротивлений стихиям через восхождение', 'Очень дешёвый старт без зависимости от уников', 'Безопасная игра со щитом'],
      cons: ['Урон по одиночным целям ниже, чем у Титана с Giant’s Blood'],
      levelingNotes: 'Поддерживайте максимальное сопротивление огню на шмоте — пассивка «Пылающий горн» автоматически распространит половину этого бонуса на холод и молнию.'
    },

    // =========================================================
    // 3. MERCENARY — WITCHHUNTER
    // =========================================================
    {
      id: 'merc_witchhunter_galvanic',
      classId: 'mercenary',
      ascendancyId: 'witchhunter',
      title: 'Гальванический Шквал',
      subtitle: 'Арбалет молнии: молниеносная зачистка и Электровспышечные осколки по боссам',
      tier: 'S',
      tags: ['Быстрый фарм', 'Старт лиги', 'Молния'],
      description: 'Классический скоростной арбалетчик: Электризующие снаряды стирают экраны монстров цепными разрядами, а Электровспышечные осколки плавят боссов под двойной концентрацией урона.',
      ascendancyOrder: ['witchhunter_n1', 'witchhunter_n2', 'witchhunter_n3', 'witchhunter_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_str_dex', 'sd_xbow_1', 'sd_xbow_2', 'sd_def_1', 'sd_def_2'],
          pointers: [
            { step: 1, nodeId: 'sd_xbow_2', title: 'Мастерство арбалета', note: 'Критически важная скорость перезарядки болтов на старте.' },
            { step: 2, nodeId: 'sd_def_2', title: 'Наёмничий панцирь', note: 'Синергия брони и уклонения для Sorcery Ward.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_str_dex', 'sd_xbow_1', 'sd_xbow_2', 'sd_xbow_3', 'sd_xbow_4',
            'sd_def_1', 'sd_def_2', 'ring_in_dex_2', 'ring_in_dex_1', 'origin_dex',
            'dex_lt_1', 'dex_lt_2'
          ],
          pointers: [
            { step: 3, nodeId: 'sd_xbow_4', title: 'Гальванический темп', note: 'Повышает шанс крита и урон арбалета.' },
            { step: 4, nodeId: 'dex_lt_2', title: 'Сектор Охотницы: Молния', note: 'Забираем усиление Шока и урона молнией в соседнем секторе.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_str_dex', 'sd_xbow_1', 'sd_xbow_2', 'sd_xbow_3', 'sd_xbow_4', 'ks_iron_reflexes',
            'sd_def_1', 'sd_def_2', 'sd_def_3', 'sd_def_4', 'ks_point_blank',
            'ring_in_dex_2', 'ring_in_dex_1', 'origin_dex', 'dex_lt_1', 'dex_lt_2',
            'dex_lt_3', 'dex_lt_4', 'mid_bridge_dex', 'jewel_dex_str_dex'
          ],
          pointers: [
            { step: 5, nodeId: 'ks_point_blank', title: 'Выстрел в упор (Point Blank)', note: '+30% больше урона по боссам в ближней-средней дистанции.' },
            { step: 6, nodeId: 'dex_lt_4', title: 'Вольтаический шквал', note: 'Финальный буст молниевого урона и критов в эндгейме.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'galvanic_shards', role: 'Зачистка карт', weaponSet: 'I', supports: ['martial_tempo', 'primal_armament', 'lightning_infusion', 'fork', 'innervate'] },
          { gemId: 'shockburst_rounds', role: 'Урон по боссу', weaponSet: 'I', supports: ['martial_tempo', 'concentrated_effect', 'electrocute', 'lightning_infusion', 'close_combat'] },
          { gemId: 'voltaic_mark', role: 'Метка на босса', weaponSet: 'I', supports: ['persistence', 'electrocute'] },
          { gemId: 'high_velocity_rounds', role: 'Добивание', weaponSet: 'I', supports: ['heft', 'ambush'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_thunder', supports: ['innervate', 'electrocute'] },
          { gemId: 'wind_dancer', supports: ['precision'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Электризующие снаряды (Galvanic Shards)', detail: 'Один-два выстрела разрывают всю пачку с цепями молнии и взрывами Охотника на ведьм.' }
        ],
        boss: [
          { step: 1, skill: 'Громовая метка (Voltaic Mark)', detail: 'Накладываем метку и вешаем Шок Электризующими снарядами.' },
          { step: 2, skill: 'Электровспышечные осколки (Shockburst Rounds)', detail: 'Переключаем магазин и выпускаем ураганный огонь по шокированному боссу.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Парный самострел / Самострел бомбардира', affixes: ['+Высокий плоский урон молнией', '+% Физический урон', '+Скорость атаки и Перезарядка'] },
        { slot: 'Вторая рука', item: 'Двуручный самострел (слот занят)', affixes: ['—'] },
        { slot: 'Шлем', item: 'Большой шлем элиты (Броня / Уклонение)', affixes: ['+Здоровье', '+Меткость', '+Сопротивления'] },
        { slot: 'Доспех', item: 'Рыцарский доспех (Броня / Уклонение)', affixes: ['+Броня и Уклонение (для Sorcery Ward)', '+Здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Длань мудрости и деяния (уник) / редкие', affixes: ['+Плоский урон молнией', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Кольчужные сабатоны', affixes: ['+30% Скорость передвижения', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Практичный ремень / Тяжёлый ремень', affixes: ['+Здоровье', '+Сила', '+Резисты'] },
        { slot: 'Амулет', item: 'Солнечный амулет', affixes: ['+Уровень умений снарядов', '+Дух', '+Шанс крита'] },
        { slot: 'Кольца', item: 'Кольцо с топазом / Кольцо Разлома', affixes: ['+Урон молнией к атакам', '+Здоровье', '+Резист к хаосу'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Иммунитет к заморозке', 'Восстановление маны при ударе'] }
      ],
      pros: ['Невероятно приятный геймплей как шутер с дробовиком и пулемётом', 'Взрывы трупов зачищают карты за секунды', 'Sorcery Ward надёжно спасает от стихийных ваншотов'],
      cons: ['Требует регулярного обновления арбалета по ходу прокачки', 'Между сменой болтов есть короткая пауза перезарядки'],
      levelingNotes: 'Вставляйте Эффективность (Inspiration) или держите флакон маны под Электровспышечные осколки — они быстро тратят ману из-за высокой скорострельности.'
    },

    // =========================================================
    // 4. MERCENARY — GEMLING LEGIONNAIRE
    // =========================================================
    {
      id: 'merc_gemling_grenades',
      classId: 'mercenary',
      ascendancyId: 'gemling_legionnaire',
      title: 'Взрывные Гранаты и Газ',
      subtitle: 'Ковровая бомбардировка: Газовая + Взрывная гранаты с детонацией',
      tier: 'S',
      tags: ['Эндгейм', 'Универсал', 'Огонь'],
      description: 'Легионер самоцветов получает +14% к качеству всех камней и удвоенные бонусы статов. Забрасывайте арену газовыми и масляными гранатами, мгновенно детонируя их огненным взрывом.',
      ascendancyOrder: ['gemling_legionnaire_n1', 'gemling_legionnaire_n2', 'gemling_legionnaire_n3', 'gemling_legionnaire_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_str_dex', 'sd_gren_1', 'sd_gren_2', 'sd_gren_3'],
          pointers: [
            { step: 1, nodeId: 'sd_gren_2', title: 'Опытный гренадёр', note: '+1 дополнительная граната с каждого броска — сразу удваивает зону поражения!' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_str_dex', 'sd_gren_1', 'sd_gren_2', 'sd_gren_3', 'sd_gren_4',
            'ks_avatar_of_fire', 'sd_def_1', 'sd_def_2', 'mid_bridge_str_dex', 'jewel_str_dex_str'
          ],
          pointers: [
            { step: 2, nodeId: 'sd_gren_4', title: 'Взрывная тактика', note: 'Усиливает огненный урон и взрывы.' },
            { step: 3, nodeId: 'ks_avatar_of_fire', title: 'Аватар огня', note: 'Конвертирует весь физический взрыв гранат в мощный Огонь.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_str_dex', 'sd_gren_1', 'sd_gren_2', 'sd_gren_3', 'sd_gren_4',
            'ks_avatar_of_fire', 'sd_def_1', 'sd_def_2', 'mid_bridge_str_dex', 'jewel_str_dex_str',
            'ring_in_str_dex_2', 'ring_in_str_dex_1', 'origin_str', 'str_fire_1', 'str_fire_2',
            'str_fire_3', 'str_fire_4', 'str_life_2', 'str_life_4'
          ],
          pointers: [
            { step: 4, nodeId: 'str_fire_2', title: 'Сердце магмы', note: 'Через нижнюю ветку Воина добираем максимум огненного урона.' },
            { step: 5, nodeId: 'str_life_4', title: 'Колоссальная стойкость', note: '4500+ здоровья за счёт удвоенного бонуса Силы у Легионера.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'gas_grenade', role: 'Детонация по АоЕ', weaponSet: 'I', supports: ['scattershot', 'magnified_effect', 'fire_infusion', 'fast_forward'] },
          { gemId: 'explosive_grenade', role: 'Главный детонатор', weaponSet: 'I', supports: ['scattershot', 'concentrated_effect', 'fire_mastery', 'heft'] },
          { gemId: 'oil_grenade', role: 'Срез резистов босса', weaponSet: 'I', supports: ['persistence', 'magnified_effect', 'ingenuity'] },
          { gemId: 'rapid_shot', role: 'Триггер огня', weaponSet: 'I', supports: ['martial_tempo', 'fire_infusion'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_ash', supports: ['magnified_effect'] },
          { gemId: 'time_of_need', supports: ['vitality'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Газовая граната (Gas Grenade)', detail: 'Покрывает толпу зелёным газом.' },
          { step: 2, skill: 'Взрывная граната (Explosive Grenade)', detail: 'Поджигает и взрывает все облака газа одним цепным хлопком.' }
        ],
        boss: [
          { step: 1, skill: 'Масляная граната (Oil Grenade)', detail: 'Замедляет босса и режет сопротивление огню.' },
          { step: 2, skill: 'Спам Газовой + Взрывной гранат', detail: 'Непрерывная серия из 6+ взрывов каждую секунду.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Самострел бомбардира (+1 граната)', affixes: ['+% Физический урон', '+Плоский огонь', '+Уровень умений снарядов'] },
        { slot: 'Вторая рука', item: 'Двуручный самострел (слот занят)', affixes: ['—'] },
        { slot: 'Шлем', item: 'Светлая скорбь (уникальный капюшон)', affixes: ['Авто-поджог ближайших врагов (взрывает Газ сразу!)', '+Здоровье', '+Резисты'] },
        { slot: 'Доспех', item: 'Рыцарский доспех (Броня / Уклонение)', affixes: ['+Макс. здоровье', '+Сила', '+Броня'] },
        { slot: 'Перчатки', item: 'Рукавицы титана', affixes: ['+Скорость атаки', '+Плоский огонь', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Кольчужные сабатоны', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Эффект флаконов'] },
        { slot: 'Амулет', item: 'Амулет с янтарём', affixes: ['+Уровень умений снарядов', '+Дух', '+Здоровье'] },
        { slot: 'Кольца', item: 'Кольца с рубином', affixes: ['+Урон огнём к атакам', '+Здоровье', '+Сила'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Анти-оглушение', 'Быстрое восполнение зарядов'] }
      ],
      pros: ['Огромное здоровье за счёт Легионера самоцветов', 'С шлемом Radiant Grief газовая граната взрывается мгновенно без второй кнопки', 'Отличный баланс зачистки и урона по боссам'],
      cons: ['Много визуального шума от взрывов на экране', 'Задержка детонации без ускорения запала'],
      levelingNotes: 'Обязательно попробуйте уникальный шлем Radiant Grief — он поджигает врагов вокруг, мгновенно детонируя Газовые гранаты!'
    },

    // =========================================================
    // 5. RANGER — DEADEYE
    // =========================================================
    {
      id: 'ranger_deadeye_lightning',
      classId: 'ranger',
      ascendancyId: 'deadeye',
      title: 'Грозовая Стрела и Громоотвод',
      subtitle: 'Абсолютный король зачистки карт и скорости передвижения',
      tier: 'S',
      tags: ['Быстрый фарм', 'Старт лиги', 'Молния'],
      description: 'Классический билд Охотницы: Стрела молнии расщепляет толпы монстров на бегу под зарядами Попутного ветра, а связка с Громоотводом уничтожает боссов за пару секунд.',
      ascendancyOrder: ['deadeye_n1', 'deadeye_n2', 'deadeye_n3', 'deadeye_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_dex', 'dex_lt_1', 'dex_lt_2', 'dex_cr_1', 'dex_cr_2'],
          pointers: [
            { step: 1, nodeId: 'dex_lt_2', title: 'Смертоносный громоотвод', note: 'Ключевой буст урона молнией в первых актах.' },
            { step: 2, nodeId: 'dex_cr_2', title: 'Смертельная точность', note: 'Добавляет криты и меткость для стабильного урона.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_dex', 'dex_lt_1', 'dex_lt_2', 'dex_lt_3', 'dex_lt_4',
            'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4', 'ks_far_sight'
          ],
          pointers: [
            { step: 3, nodeId: 'dex_lt_4', title: 'Вольтаический шквал', note: 'Огромный урон атак молнии и шанс крита.' },
            { step: 4, nodeId: 'ks_far_sight', title: 'Соколиная меткость', note: 'Превращает высокое Уклонение Охотницы в скорость атаки!' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_dex', 'dex_lt_1', 'dex_lt_2', 'dex_lt_3', 'dex_lt_4', 'ks_acrobatics',
            'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4', 'ks_far_sight',
            'ring_in_dex_int_2', 'ring_in_dex_int_1', 'mid_bridge_dex_int', 'jewel_dex_int_dex',
            'origin_dex_int', 'di_ee_1', 'di_ee_2'
          ],
          pointers: [
            { step: 5, nodeId: 'ks_acrobatics', title: 'Акробатика (опц. для Т15+)', note: 'Позволяет уклоняться даже от заклинаний и слэмов боссов.' },
            { step: 6, nodeId: 'di_ee_2', title: 'Покров тумана (Монах)', note: 'Переход к ветке Монаха даёт тысячи уклонения и энергощита от шлема.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'lightning_arrow', role: 'Основная зачистка', weaponSet: 'I', supports: ['martial_tempo', 'primal_armament', 'lightning_infusion', 'chain', 'innervate'] },
          { gemId: 'lightning_rod', role: 'Стержни по боссу', weaponSet: 'I', supports: ['scattershot', 'concentrated_effect', 'electrocute', 'close_combat'] },
          { gemId: 'voltaic_mark', role: 'Метка + Шок', weaponSet: 'I', supports: ['persistence', 'inspiration'] },
          { gemId: 'orb_of_storms', role: 'Усиление разрядов', weaponSet: 'II', supports: ['magnified_effect', 'arcane_tempo'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_thunder', supports: ['innervate'] },
          { gemId: 'wind_dancer', supports: ['precision'] },
          { gemId: 'ghost_dance', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Стрела молнии (Lightning Arrow)', detail: 'Один выстрел в толпу активирует цепи молний и Вестник грома.' }
        ],
        boss: [
          { step: 1, skill: 'Громоотвод (Lightning Rod)', detail: 'Засеваем землю под боссом 6–8 стержнями-громоотводами.' },
          { step: 2, skill: 'Громовая метка -> Стрела молнии', detail: 'Стреляем по стержням: каждый выстрел вызывает каскад цепных взрывов.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Спаренный лук (+1 стрела в базе)', affixes: ['+% Физический урон', '+Плоский урон молнией', '+Скорость атаки и Крит'] },
        { slot: 'Вторая рука', item: 'Колчан пронзающих стрел', affixes: ['+Урон луком %', '+Скорость атаки', '+Уровень умений снарядов (+2)'] },
        { slot: 'Шлем', item: 'Обруч с чётками (высокий ЭЩ для Покрова тумана)', affixes: ['+300+ Энергощита', '+Здоровье', '+Резисты'] },
        { slot: 'Доспех', item: 'Царица леса (уник) / Куртка следопыта', affixes: ['+1400+ Уклонения', '+Дух (40+)', '+Макс. здоровье'] },
        { slot: 'Перчатки', item: 'Замшевые наручи', affixes: ['+Скорость атаки', '+Плоский урон молнией', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Сыромятные сапоги', affixes: ['+30–35% Скорость передвижения', '+Уклонение', '+Здоровье'] },
        { slot: 'Пояс', item: 'Охотник за головами (уник) / Практичный ремень', affixes: ['+Макс. здоровье', '+Резисты', '+Ловкость'] },
        { slot: 'Амулет', item: 'Солнечный амулет / Амулет с нефритом', affixes: ['+Уровень умений снарядов', '+Дух', '+Шанс крита'] },
        { slot: 'Кольца', item: 'Кольца с топазом / Разлома', affixes: ['+Плоский урон молнией к атакам', '+Здоровье', '+Мана за убийство'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Восполнение маны при убийстве', 'Анти-заморозка'] }
      ],
      pros: ['Высочайшая скорость зачистки карт в PoE 2', 'Мгновенное уничтожение боссов через Громоотвод', 'Очень комфортная мобильность на Попутном ветре'],
      cons: ['Хрупкая против тяжёлых физ. ударов, пока не собрано высокое Уклонение + ЭЩ'],
      levelingNotes: 'Ищите лук с базой Dualstring Bow (стреляет +1 стрелой) и колчан с "+к уровню умений снарядов" — это даёт больше всего урона.'
    },

    // =========================================================
    // 6. RANGER — PATHFINDER
    // =========================================================
    {
      id: 'ranger_pathfinder_poison',
      classId: 'ranger',
      ascendancyId: 'pathfinder',
      title: 'Ядовитый Шквал и Облако',
      subtitle: 'Удвоенные стаки яда, Газовая стрела и мобильность без замедлений',
      tier: 'A',
      tags: ['Урон по времени', 'Старт лиги', 'Яд'],
      description: 'Следопыт игнорирует замедление при стрельбе на бегу и накладывает вдвое больше стаков яда, превращая арены в смертоносный зелёный туман.',
      ascendancyOrder: ['pathfinder_n1', 'pathfinder_n2', 'pathfinder_n3', 'pathfinder_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_dex', 'dex_ps_1', 'dex_ps_2', 'dex_cr_1', 'dex_cr_2'],
          pointers: [
            { step: 1, nodeId: 'dex_ps_2', title: 'Глубокие токсины', note: '+1 стак яда и +30% урона ядом с первых глав.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_dex', 'dex_ps_1', 'dex_ps_2', 'dex_ps_3', 'dex_ps_4',
            'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4'
          ],
          pointers: [
            { step: 2, nodeId: 'dex_ps_4', title: 'Чумная жатва', note: 'Максимизирует длительность и силу яда.' },
            { step: 3, nodeId: 'dex_cr_4', title: 'Танец ветров', note: 'Уклонение и скорость бега для кайтинга.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_dex', 'dex_ps_1', 'dex_ps_2', 'dex_ps_3', 'dex_ps_4', 'ks_crimson_assault',
            'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4', 'ks_far_sight',
            'ring_in_dex_1', 'ring_in_dex_2', 'mid_bridge_dex', 'jewel_dex_str_dex',
            'sd_gren_2', 'sd_xbow_2', 'sd_def_2', 'sd_def_3', 'sd_def_4'
          ],
          pointers: [
            { step: 4, nodeId: 'ks_far_sight', title: 'Соколиная меткость', note: 'Ускоряет наложение всех стаков яда за пару секунд.' },
            { step: 5, nodeId: 'jewel_dex_str_dex', title: 'Гнездо самоцвета', note: 'Самоцвет на урон ядом и скорость атаки.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'gas_arrow', role: 'Облако яда + Броня', weaponSet: 'I', supports: ['magnified_effect', 'deadly_poison', 'corrosion', 'persistence'] },
          { gemId: 'poisonburst_arrow', role: 'Прямой урон ядом', weaponSet: 'I', supports: ['scattershot', 'deadly_poison', 'bursting_plague', 'martial_tempo'] },
          { gemId: 'despair', role: 'Проклятие (срез хаоса)', weaponSet: 'II', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'withering_presence', supports: ['persistence'] },
          { gemId: 'wind_dancer', supports: ['cannibalism'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Ядовитая взрывная стрела (Poisonburst Arrow)', detail: 'Один выстрел вешает чуму: первый погибший враг заражает и взрывает всю толпу.' }
        ],
        boss: [
          { step: 1, skill: 'Отчаяние + Газовая стрела', detail: 'Окутываем босса облаком газа, разъедающим его броню.' },
          { step: 2, skill: 'Ядовитая взрывная стрела', detail: 'Набиваем 10–12 стаков яда и свободно уклоняемся от атак босса.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Лук культиста (высокий физ/хаос урон)', affixes: ['+% Физический урон', '+Плоский урон хаосом/физой', '+Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Колчан жестоких стрел', affixes: ['+Урон луком', '+Уровень умений снарядов', '+Урон хаосом/ядом'] },
        { slot: 'Шлем', item: 'Капюшон ловчего', affixes: ['+Здоровье', '+Уклонение', '+Резисты'] },
        { slot: 'Доспех', item: 'Куртка следопыта', affixes: ['+1300+ Уклонения', '+Макс. здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Укус змеи (уникальные наручи)', affixes: ['+Плоский физ. урон', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Ядоброды (уникальные поножи)', affixes: ['+30% Скорость бега', '+Здоровье', '+Резист к хаосу'] },
        { slot: 'Пояс', item: 'Практичный ремень', affixes: ['+Здоровье', '+Восстановление флаконов', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с нефритом', affixes: ['+Уровень умений снарядов', '+Длительность яда', '+Дух'] },
        { slot: 'Кольца', item: 'Сердце Мина (уник) / Кольцо с аметистом', affixes: ['+Экстра урон хаосом', '+Здоровье', '+Физ. урон'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Оберег противоядия', affixes: ['Непрерывное лечение при полном HP', 'Защита от кровотечения'] }
      ],
      pros: ['Непрерывный урон по боссу во время бега и уклонений', 'Лечение флаконами не сбивается на полном здоровье', 'Высочайшая подвижность на карте'],
      cons: ['Потолок разового урона ниже, чем у критового Снайпера'],
      levelingNotes: 'Связка «Газовая стрела + Коррозия» полностью снимает броню босса за 2 секунды, резко повышая урон ядом.'
    },

    // =========================================================
    // 7. HUNTRESS — AMAZON
    // =========================================================
    {
      id: 'huntress_amazon_spear',
      classId: 'huntress',
      ascendancyId: 'amazon',
      title: 'Молниеносное Копьё Амазонки',
      subtitle: 'Криты от меткости, метание копья и Штормовое копьё по боссам',
      tier: 'S',
      tags: ['Быстрый фарм', 'Эндгейм', 'Молния'],
      description: 'Амазонка конвертирует избыточную меткость в критический удар. Копьё молнии зачищает весь экран, а Штормовое копьё пробивает уязвимые точки боссов.',
      ascendancyOrder: ['amazon_n1', 'amazon_n2', 'amazon_n3', 'amazon_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_dex', 'dex_cr_1', 'dex_cr_2', 'dex_lt_1', 'dex_lt_2'],
          pointers: [
            { step: 1, nodeId: 'dex_cr_2', title: 'Смертельная точность', note: 'Меткость + криты дают Амазонке двойной прирост урона.' },
            { step: 2, nodeId: 'dex_lt_2', title: 'Смертоносный громоотвод', note: 'Усиливает молнию Копья молнии и Штормового копья.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_dex', 'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4',
            'dex_lt_1', 'dex_lt_2', 'dex_lt_3', 'dex_lt_4'
          ],
          pointers: [
            { step: 3, nodeId: 'dex_cr_4', title: 'Танец ветров', note: 'Максимальный комфорт передвижения и уклонения.' },
            { step: 4, nodeId: 'dex_lt_4', title: 'Вольтаический шквал', note: 'Кап крит-шанса и пробитие молнии.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_dex', 'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4', 'ks_far_sight',
            'dex_lt_1', 'dex_lt_2', 'dex_lt_3', 'dex_lt_4', 'ks_acrobatics',
            'ring_in_dex_int_2', 'ring_in_dex_int_1', 'mid_bridge_dex_int', 'jewel_dex_int_dex',
            'origin_dex_int', 'di_st_1', 'di_st_2', 'di_st_3'
          ],
          pointers: [
            { step: 5, nodeId: 'ks_far_sight', title: 'Соколиная меткость', note: 'Огромный прирост скорости атаки от уклонения.' },
            { step: 6, nodeId: 'di_st_3', title: 'Вихрь ударов (Монах)', note: 'Добавляет финальные 20% крита и скорости.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'lightning_spear', role: 'Зачистка карты', weaponSet: 'I', supports: ['martial_tempo', 'fork', 'primal_armament', 'lightning_infusion', 'ambush'] },
          { gemId: 'storm_lance', role: 'Босс-убийца', weaponSet: 'I', supports: ['concentrated_effect', 'electrocute', 'supercritical', 'close_combat', 'lightning_infusion'] },
          { gemId: 'parry', role: 'Защита и контратака', weaponSet: 'I', supports: ['overpower'] },
          { gemId: 'voltaic_mark', role: 'Метка по боссу', weaponSet: 'I', supports: ['persistence'] }
        ],
        spiritGems: [
          { gemId: 'combat_frenzy', supports: ['precision'] },
          { gemId: 'herald_of_thunder', supports: ['innervate'] },
          { gemId: 'wind_dancer', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Копьё молнии (Lightning Spear)', detail: 'Метаем копьё с зарядом безумия от Combat Frenzy — молния накрывает весь экран.' }
        ],
        boss: [
          { step: 1, skill: 'Громовая метка -> Штормовое копьё', detail: 'Бросаем 3 копья в упор под босса: они бьют током и пробивают его слабую точку.' },
          { step: 2, skill: 'Парирование (Parry)', detail: 'Отражаем удар босса баклером для мгновенного контратакующего крита.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Копьё из морского стекла (высокий базовый крит)', affixes: ['+Высокая меткость (450+)', '+Плоский урон молнией/физой', '+Шанс крита и Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Украшенный баклер', affixes: ['+Уклонение', '+Шанс блока/парирования', '+Здоровье и Резисты'] },
        { slot: 'Шлем', item: 'Ухмыляющаяся маска (Уклонение / ЭЩ)', affixes: ['+Меткость', '+ЭЩ/Уклонение', '+Здоровье'] },
        { slot: 'Доспех', item: 'Куртка следопыта', affixes: ['+Уклонение', '+Здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Обмотки из муслина (Уклонение / ЭЩ)', affixes: ['+Меткость', '+Скорость атаки', '+Крит. урон'] },
        { slot: 'Сапоги', item: 'Сыромятные сапоги', affixes: ['+30% Скорость бега', '+Уклонение', '+Здоровье'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Практичный ремень', affixes: ['+Усиление колец', '+Здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Солнечный амулет / Амулет с нефритом', affixes: ['+Уровень умений снарядов/ближнего боя', '+Дух', '+Меткость'] },
        { slot: 'Кольца', item: 'Кольцо с топазом / Кольцо Разлома', affixes: ['+Меткость (400+)', '+Урон молнией', '+Здоровье'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Каменный оберег', affixes: ['Иммунитет к оглушению', 'Восстановление маны'] }
      ],
      pros: ['Исключительно высокий шанс крита (80–95%) за счёт меткости', 'Стильный гибридный бой: можно метать копьё издали и парировать вблизи', 'Топовый фармер эндгейм-карт'],
      cons: ['Меткость на оружии и кольцах обязательна для разгона урона'],
      levelingNotes: 'Подключите «Боевое бешенство» (Combat Frenzy) и «Электризация» — так у вас всегда будут заряды Frenzy для усиленных бросков Копья молнии.'
    },

    // =========================================================
    // 8. HUNTRESS — RITUALIST
    // =========================================================
    {
      id: 'huntress_ritualist_bleed',
      classId: 'huntress',
      ascendancyId: 'ritualist',
      title: 'Кровавая Жатва и Выпад',
      subtitle: 'Глубокое кровотечение, рывок Выпад и взрывной урон Кровавой охотой',
      tier: 'A',
      tags: ['Босс-киллер', 'Ближний бой', 'Кровотечение'],
      description: 'Ритуалистка носит три кольца и поглощает силы редких врагов. Вы рассекаете противников копьём в рывке, а затем казните боссов Кровавой охотой.',
      ascendancyOrder: ['ritualist_n1', 'ritualist_n2', 'ritualist_n3', 'ritualist_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_dex', 'dex_ps_1', 'dex_ps_2', 'dex_cr_1', 'dex_cr_2'],
          pointers: [
            { step: 1, nodeId: 'dex_ps_2', title: 'Глубокие токсины', note: 'Даёт +30% к урону кровотечением и ядом на старте.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_dex', 'dex_ps_1', 'dex_ps_2', 'dex_ps_3', 'dex_ps_4',
            'ks_crimson_assault', 'dex_cr_1', 'dex_cr_2'
          ],
          pointers: [
            { step: 2, nodeId: 'ks_crimson_assault', title: 'Багровый натиск', note: 'Позволяет накладывать Порченую кровь и усиливает кровотечение по боссам.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_dex', 'dex_ps_1', 'dex_ps_2', 'dex_ps_3', 'dex_ps_4', 'ks_crimson_assault',
            'dex_cr_1', 'dex_cr_2', 'dex_cr_3', 'dex_cr_4',
            'ring_in_dex_1', 'ring_in_dex_2', 'mid_bridge_dex', 'jewel_dex_str_dex',
            'sd_gren_2', 'sd_xbow_2', 'sd_def_2', 'sd_def_3', 'sd_def_4', 'ks_point_blank'
          ],
          pointers: [
            { step: 3, nodeId: 'sd_def_4', title: 'Охотник на чудовищ', note: '+30% урона по боссам и редким врагам — идеально сочетается с кражей аур Ритуалистки.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'rake', role: 'Рывок + Кровотечение', weaponSet: 'I', supports: ['brutality', 'martial_tempo', 'heft', 'close_combat'] },
          { gemId: 'blood_hunt', role: 'Взрыв босса', weaponSet: 'I', supports: ['concentrated_effect', 'brutality', 'heft', 'supercritical'] },
          { gemId: 'parry', role: 'Контратака', weaponSet: 'I', supports: ['overpower'] }
        ],
        spiritGems: [
          { gemId: 'wind_dancer', supports: ['cannibalism'] },
          { gemId: 'time_of_need', supports: ['vitality'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Выпад (Rake)', detail: 'Пролетаем сквозь группу врагов; «Ритуал крови» взрывает кровоточащих монстров.' }
        ],
        boss: [
          { step: 1, skill: 'Выпад (Rake)', detail: 'Накладываем максимально сильное кровотечение в рывке.' },
          { step: 2, skill: 'Кровавая охота (Blood Hunt)', detail: 'Поглощаем кровотечение ради массивного разового урона.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Копьё со стальным наконечником', affixes: ['+% Физический урон (170%+)', '+Плоский физ. урон', '+Скорость атаки и Крит'] },
        { slot: 'Вторая рука', item: 'Украшенный баклер', affixes: ['+Уклонение', '+Здоровье', '+Резисты'] },
        { slot: 'Шлем', item: 'Капюшон ловчего', affixes: ['+Здоровье', '+Уклонение', '+Меткость'] },
        { slot: 'Доспех', item: 'Рыцарский доспех', affixes: ['+Здоровье', '+Дух', '+Уклонение'] },
        { slot: 'Перчатки', item: 'Замшевые наручи', affixes: ['+Плоский физ. урон', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Сыромятные сапоги', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с нефритом', affixes: ['+Уровень умений ближнего боя', '+Дух', '+Эффективность амулета'] },
        { slot: 'Кольца (x3!)', item: 'Три кольца Ритуалистки (Железные / Разлома)', affixes: ['+Плоский физ. урон на всех 3 кольцах', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Восстановление HP', 'Иммунитет к оглушению'] }
      ],
      pros: ['3 слота колец дают колоссальное количество плоского урона и резистов', 'Кража модификаторов редких врагов делает вас машиной на картах', 'Высокая подвижность'],
      cons: ['Ближний бой требует внимательного тайминга уклонений на боссах'],
      levelingNotes: 'Пользуйтесь уникальной фишкой Ритуалистки — надевайте 3 кольца как можно раньше, чтобы легко закрыть все сопротивления и добавить плоский физ. урон.'
    },

    // =========================================================
    // 9. MONK — INVOKER
    // =========================================================
    {
      id: 'monk_invoker_ice_bell',
      classId: 'monk',
      ascendancyId: 'invoker',
      title: 'Ледяной Удар и Колокол Бури',
      subtitle: 'Заморозка экранов, игнор резистов на критах и взрывной Колокол по боссу',
      tier: 'S',
      tags: ['Старт лиги', 'Босс-киллер', 'Холод'],
      description: 'Один из самых популярных билдов PoE 2: Ледяной удар замораживает целые толпы, Вестник льда + Вестник грома вызывают цепные взрывы, а Колокол бури стирает босса за 3 секунды.',
      ascendancyOrder: ['invoker_n1', 'invoker_n2', 'invoker_n3', 'invoker_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_dex_int', 'di_st_1', 'di_st_2', 'di_ee_1', 'di_ee_2'],
          pointers: [
            { step: 1, nodeId: 'di_st_2', title: 'Мастерство боевого посоха', note: 'Огромный буст скорости атаки и урона посохом.' },
            { step: 2, nodeId: 'di_ee_2', title: 'Покров тумана', note: 'Шлем с ЭЩ даёт уйму уклонения, а восхождение «Душа ветра» превращает это в Дух!' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_dex_int', 'di_st_1', 'di_st_2', 'di_st_3', 'di_st_4',
            'di_ee_1', 'di_ee_2', 'di_ee_3', 'di_ee_4'
          ],
          pointers: [
            { step: 3, nodeId: 'di_st_4', title: 'Молниеносное мерцание', note: 'Усиливает урон холодом, молнией и крит-множитель.' },
            { step: 4, nodeId: 'di_ee_4', title: 'Призрачная грация', note: 'Максимизирует гибридную защиту ЭЩ + Уклонение.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_dex_int', 'di_st_1', 'di_st_2', 'di_st_3', 'di_st_4', 'ks_resonance',
            'di_ee_1', 'di_ee_2', 'di_ee_3', 'di_ee_4', 'ks_chaos_inoculation',
            'ring_in_dex_int_1', 'ring_in_dex_int_2', 'mid_bridge_dex_int', 'jewel_dex_int_dex',
            'ring_in_int_2', 'ring_in_int_1', 'mid_bridge_int', 'jewel_int_dex_int'
          ],
          pointers: [
            { step: 5, nodeId: 'ks_resonance', title: 'Резонанс стихий', note: 'Генерирует Заряды энергии (Power Charges) от заморозок для Заряженного посоха.' },
            { step: 6, nodeId: 'ks_chaos_inoculation', title: 'Переход в CI (Эндгейм)', note: 'На 80+ уровне с 4000+ ЭЩ можно взять CI для полного иммунитета к хаосу и яду.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'ice_strike', role: 'Основная атака', weaponSet: 'I', supports: ['martial_tempo', 'primal_armament', 'cold_infusion', 'glaciation', 'close_combat'] },
          { gemId: 'tempest_bell', role: 'Колокол по боссу', weaponSet: 'I', supports: ['concentrated_effect', 'overpower', 'rage_sup', 'heft'] },
          { gemId: 'charged_staff', role: 'Бафф волн молнии', weaponSet: 'I', supports: ['persistence', 'lightning_infusion', 'innervate'] },
          { gemId: 'shattering_palm', role: 'Рывок к пачке', weaponSet: 'I', supports: ['glaciation', 'magnified_effect'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_ice', supports: ['glaciation', 'magnified_effect'] },
          { gemId: 'herald_of_thunder', supports: ['innervate'] },
          { gemId: 'combat_frenzy', supports: [] },
          { gemId: 'grim_feast', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Раскалывающая длань -> Ледяной удар', detail: 'Врываемся в толпу, замораживаем, и оба Вестника (Льда + Грома) взрывают весь экран.' }
        ],
        boss: [
          { step: 1, skill: 'Заряженный посох (Charged Staff)', detail: 'Активируем бафф на 20+ секунд за счёт зарядов.' },
          { step: 2, skill: 'Колокол бури (Tempest Bell)', detail: 'Ставим колокол прямо в босса и бьём Ледяным ударом одновременно по боссу и колоколу!' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Искрящийся боевой посох', affixes: ['+% Физический урон', '+Плоский урон холодом/физой', '+Шанс крита (11%+) и Скорость'] },
        { slot: 'Вторая рука', item: 'Двуручный боевой посох (слот занят)', affixes: ['—'] },
        { slot: 'Шлем', item: 'Обруч с чётками (350+ ЭЩ)', affixes: ['+Макс. Энергощит', '+Шанс крита', '+Резисты'] },
        { slot: 'Доспех', item: 'Вощёный плащ (для Души ветра!)', affixes: ['+1000+ Уклонения и 350+ ЭЩ', '+Резисты', '+Дух'] },
        { slot: 'Перчатки', item: 'Длань мудрости и деяния (уник) / редкие', affixes: ['+Плоский урон холодом/молнией', '+Скорость атаки', '+ЭЩ'] },
        { slot: 'Сапоги', item: 'Потёртые ботинки (Уклонение / ЭЩ)', affixes: ['+30% Скорость передвижения', '+Энергощит', '+Резисты'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Тонкий ремень', affixes: ['+Энергощит', '+Сила/Инт', '+Резисты'] },
        { slot: 'Амулет', item: 'Солнечный амулет / Амулет с лазуритом', affixes: ['+% Энергощит', '+Уровень умений ближнего боя', '+Шанс крита'] },
        { slot: 'Кольца', item: 'Кольцо с сапфиром / Кольцо с топазом', affixes: ['+Плоский урон холодом/молнией', '+ЭЩ/Мана', '+Резисты'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Анти-заморозка', 'Восстановление маны'] }
      ],
      pros: ['Огромный бесплатный Дух от брони позволяет держать 4 ауры сразу', 'Заморозка боссов и толп делает игру крайне безопасной', 'Игнорирование резистов на критах'],
      cons: ['Зависит от хорошего боевого посоха с высоким базовым шансом крита'],
      levelingNotes: 'Обязательно берите нательный доспех с высоким суммарным Уклонением и ЭЩ — пассивка «Душа ветра» даст вам +80–120 дополнительного Духа бесплатно.'
    },

    // =========================================================
    // 10. MONK — ACOLYTE OF CHAYULA
    // =========================================================
    {
      id: 'monk_chayula_chaos',
      classId: 'monk',
      ascendancyId: 'acolyte_of_chayula',
      title: 'Шквал Хаоса и Покров Тьмы',
      subtitle: 'Экстра-урон хаосом, бесконечное похищение ЭЩ и Иммунитет к Хаосу',
      tier: 'A',
      tags: ['Эндгейм', 'Ближний бой', 'Хаос'],
      description: 'Апостол Чаюлы заменяет Дух защитным покровом Тьмы, собирает пламя разлома на арене и мгновенно восполняет огромный Энергощит через похищение маны.',
      ascendancyOrder: ['acolyte_of_chayula_n1', 'acolyte_of_chayula_n2', 'acolyte_of_chayula_n3', 'acolyte_of_chayula_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_dex_int', 'di_ch_1', 'di_ch_2', 'di_st_1', 'di_st_2'],
          pointers: [
            { step: 1, nodeId: 'di_ch_2', title: 'Похититель эссенции', note: 'Обеспечивает лич маны и ЭЩ — основа выживания Чаюлы.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_dex_int', 'di_ch_1', 'di_ch_2', 'di_ch_3', 'di_ch_4',
            'di_st_1', 'di_st_2', 'di_ee_1', 'di_ee_2'
          ],
          pointers: [
            { step: 2, nodeId: 'di_ch_4', title: 'Гармония разлома', note: 'Мощный буст хаос-урона и энергощита.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_dex_int', 'di_ch_1', 'di_ch_2', 'di_ch_3', 'di_ch_4', 'ks_eternal_youth',
            'di_ee_1', 'di_ee_2', 'di_ee_3', 'di_ee_4', 'ks_chaos_inoculation',
            'di_st_1', 'di_st_2', 'di_st_3', 'di_st_4'
          ],
          pointers: [
            { step: 3, nodeId: 'ks_chaos_inoculation', title: 'Иммунитет к хаосу (CI)', note: 'С 5000+ ЭЩ и похищением ЭЩ вы практически бессмертны.' },
            { step: 4, nodeId: 'ks_eternal_youth', title: 'Вечная молодость', note: 'Флаконы здоровья мгновенно хилят ваш Энергощит.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'tempest_flurry', role: 'Шквал ударов', weaponSet: 'I', supports: ['martial_tempo', 'close_combat', 'ambush', 'chaos_mastery'] },
          { gemId: 'hand_of_chayula', role: 'Телепорт + Проклятия', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] },
          { gemId: 'despair', role: 'Внутрь Длани Чаюлы', weaponSet: 'I', supports: ['persistence'] },
          { gemId: 'tempest_bell', role: 'Усиление урона', weaponSet: 'I', supports: ['concentrated_effect', 'rage_sup', 'heft'] }
        ],
        spiritGems: [
          { gemId: 'withering_presence', supports: [] },
          { gemId: 'grim_feast', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Длань Чаюлы (Hand of Chayula)', detail: 'Мгновенно прыгаете в пачку с авто-проклятием Отчаяние.' },
          { step: 2, skill: 'Шквал бури (Tempest Flurry)', detail: 'Добиваете врагов уроном хаоса и молнии.' }
        ],
        boss: [
          { step: 1, skill: 'Длань Чаюлы -> Колокол', detail: 'Вешаем проклятие, ставим колокол и бьём Шквалом.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Готический боевой посох', affixes: ['+% Физический урон', '+Похищение маны', '+Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Двуручный боевой посох (слот занят)', affixes: ['—'] },
        { slot: 'Шлем', item: 'Обруч с чётками (400+ ЭЩ)', affixes: ['+Энергощит', '+Интеллект', '+Резисты'] },
        { slot: 'Доспех', item: 'Вощёный плащ (Уклонение / ЭЩ)', affixes: ['+700+ ЭЩ', '+Уклонение', '+Резисты'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки (ЭЩ)', affixes: ['+Похищение маны', '+Скорость атаки', '+ЭЩ'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки (ЭЩ)', affixes: ['+30% Скорость бега', '+Энергощит', '+Интеллект'] },
        { slot: 'Пояс', item: 'Тонкий ремень', affixes: ['+Энергощит', '+Сила/Ловкость'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+% Макс. Энергощит', '+Уровень умений ближнего боя'] },
        { slot: 'Кольца', item: 'Сердце Мина (уник) / Кольцо с аметистом', affixes: ['+Экстра-урон хаосом', '+Похищение маны', '+ЭЩ'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни (для Вечной молодости)', affixes: ['Мгновенное восстановление'] }
      ],
      pros: ['Полный иммунитет к хаосу (CI) и огромный пул ЭЩ', 'Моментальное похищение ЭЩ с каждого удара'],
      cons: ['Потеря Духа при взятии пассивки Embrace the Darkness ограничивает ауры'],
      levelingNotes: 'Не берите Embrace the Darkness слишком рано — пока качаетесь, используйте обычные ауры Духа, а к эндгейму переходите на тьму и CI.'
    },

    // =========================================================
    // 11. SORCERESS — STORMWEAVER
    // =========================================================
    {
      id: 'sorc_stormweaver_archmage',
      classId: 'sorceress',
      ascendancyId: 'stormweaver',
      title: 'Архимаг Искры (Archmage Spark)',
      subtitle: 'Мета-билд эндгейма: вся защита и урон от 6000+ Маны',
      tier: 'S',
      tags: ['Эндгейм', 'Босс-киллер', 'Молния'],
      description: 'Сильнейший кастер эндгейма PoE 2. Комбинация «Архимаг + Потусторонняя батарея + Разум превыше материи» превращает ваш Энергощит и Ману в гигантский пул здоровья и урона Искрой.',
      ascendancyOrder: ['stormweaver_n1', 'stormweaver_n2', 'stormweaver_n3', 'stormweaver_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_int', 'int_lt_1', 'int_lt_2', 'int_me_1', 'int_me_2'],
          pointers: [
            { step: 1, nodeId: 'int_lt_2', title: 'Чистая сила бури', note: 'Масштабирует урон молнии от вашего Интеллекта.' },
            { step: 2, nodeId: 'int_me_2', title: 'Тайный резерв и фокус', note: 'Даёт ману и ЭЩ для выживания в актах.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_int', 'int_lt_1', 'int_lt_2', 'int_lt_3', 'int_lt_4',
            'int_me_1', 'int_me_2', 'int_me_3', 'int_me_4'
          ],
          pointers: [
            { step: 3, nodeId: 'int_lt_3', title: 'Поток маны', note: 'Критический реген маны перед включением Архимага.' },
            { step: 4, nodeId: 'int_lt_4', title: 'Сырое разрушение', note: '+35% урона чарами и +20% скорости каста.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_int', 'int_lt_1', 'int_lt_2', 'int_lt_3', 'int_lt_4', 'ks_eldritch_battery',
            'int_me_1', 'int_me_2', 'int_me_3', 'int_me_4', 'ks_mind_over_matter',
            'ring_in_int_1', 'ring_in_int_2', 'mid_bridge_int', 'jewel_int_dex_int',
            'ring_in_str_int_2', 'ring_in_str_int_1', 'mid_bridge_str_int', 'jewel_str_int_int'
          ],
          pointers: [
            { step: 5, nodeId: 'ks_eldritch_battery', title: 'Потусторонняя батарея (EB)', note: 'Весь Энергощит переходит в Ману — взрывает урон от Архимага!' },
            { step: 6, nodeId: 'ks_mind_over_matter', title: 'Разум превыше материи (MoM)', note: 'Теперь 5000–7000 Маны работают как ваше основное здоровье.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'spark', role: 'Заполнение арены', weaponSet: 'I', supports: ['arcane_tempo', 'pierce', 'spell_echo', 'considered_casting', 'inspiration'] },
          { gemId: 'flame_wall', role: 'Бафф снарядов огнём', weaponSet: 'I', supports: ['persistence', 'magnified_effect'] },
          { gemId: 'orb_of_storms', role: 'Доп. разряды по боссу', weaponSet: 'I', supports: ['lightning_mastery', 'chain', 'arcane_tempo'] },
          { gemId: 'conductivity', role: 'Проклятие (срез молнии)', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'archmage', supports: ['lightning_mastery', 'clarity'] },
          { gemId: 'cast_on_shock', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Стена пламени -> Искра (Spark)', detail: 'Ставим стену и зажимаем Искру — рой снарядов рикошетит от всех стен и чистит экран.' }
        ],
        boss: [
          { step: 1, skill: 'Проводимость + Сфера бурь + Стена пламени', detail: 'Выставляем весь сетап усилений прямо под боссом.' },
          { step: 2, skill: 'Искра (Spark)', detail: 'Два стака Шока от Ткачихи бурь + Архимаг сжигают босса за секунды.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Переливающий жезл', affixes: ['+4–5 к уровню чар молнии', '+Макс. мана (150+)', '+% Урон молнией и Скорость каста'] },
        { slot: 'Вторая рука', item: 'Кристальный фокус', affixes: ['+Энергощит (конвертится в Ману!)', '+Макс. мана', '+Уровень всех чар'] },
        { slot: 'Шлем', item: 'Обруч с чётками', affixes: ['+350+ Энергощита', '+Макс. мана (120+)', '+Регенерация маны'] },
        { slot: 'Доспех', item: 'Нечестивое облачение (ЭЩ)', affixes: ['+700+ Энергощита', '+Дух (40+)', '+Макс. мана'] },
        { slot: 'Перчатки', item: 'Поток Китоко (уник) / редкие', affixes: ['Электрошок от урона молнией (или +Мана/Реген)', '+Интеллект'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Макс. мана', '+Энергощит'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Тонкий ремень', affixes: ['+Макс. мана', '+Регенерация маны', '+Резисты'] },
        { slot: 'Амулет', item: 'Вечный взор (уник) / Амулет с лазуритом', affixes: ['+Уровень чар (+3)', '+Дух', '+% Регенерации маны'] },
        { slot: 'Кольца', item: 'Осколки снов (уник) / Кольцо с сапфиром', affixes: ['+% Макс. маны', '+Регенерация маны (60%+)', '+Интеллект'] },
        { slot: 'Флаконы и Обереги', item: 'Тающая круговерть (уник) + Тающий оберег', affixes: ['Восстановление маны', 'Защита от заморозки'] }
      ],
      pros: ['Сверхмощный АоЕ-клир в узких коридорах и на открытых картах', 'Не нужно целиться — Искры сами находят врагов', 'Огромный эффективный пул здоровья (EHP) за счёт MoM'],
      cons: ['Очень дорогие топ-предметы на Ману и +уровень чар', 'Требует высокой регенерации маны'],
      levelingNotes: 'До получения камня Архимага (поздние акты) играйте через Искру + Стену пламени + Сферу бурь — этого достаточно для прохождения всей кампании.'
    },

    // =========================================================
    // 12. SORCERESS — CHRONOMANCER
    // =========================================================
    {
      id: 'sorc_chronomancer_comet',
      classId: 'sorceress',
      ascendancyId: 'chronomancer',
      title: 'Ледяная Комета и Петля Времени',
      subtitle: 'Остановка времени на боссах и град автоматических Комет при заморозке',
      tier: 'A',
      tags: ['Контроль', 'Босс-киллер', 'Холод'],
      description: 'Хрономант полностью замораживает экран с помощью Остановки времени и заваливает врагов ледяными Кометами через Сотворение чар при заморозке и мгновенный сброс перезарядок.',
      ascendancyOrder: ['chronomancer_n1', 'chronomancer_n2', 'chronomancer_n3', 'chronomancer_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_int', 'int_me_1', 'int_me_2', 'int_lt_1', 'int_lt_2'],
          pointers: [
            { step: 1, nodeId: 'int_me_2', title: 'Ледяное сердце', note: '+90 ЭЩ и +25% к урону холодом для комфортного старта.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_int', 'int_me_1', 'int_me_2', 'int_me_3', 'int_me_4',
            'int_lt_1', 'int_lt_2', 'int_lt_3', 'int_lt_4'
          ],
          pointers: [
            { step: 2, nodeId: 'int_me_4', title: 'Власть стихий', note: 'Повышает шанс крита чарами холода.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_int', 'int_me_1', 'int_me_2', 'int_me_3', 'int_me_4', 'ks_mind_over_matter',
            'int_lt_1', 'int_lt_2', 'int_lt_3', 'int_lt_4',
            'ring_in_int_1', 'ring_in_int_2', 'mid_bridge_int', 'jewel_int_dex_int',
            'origin_dex_int', 'di_ee_1', 'di_ee_2'
          ],
          pointers: [
            { step: 3, nodeId: 'ks_mind_over_matter', title: 'Разум превыше материи', note: 'Вторая линия защиты поверх Энергощита.' },
            { step: 4, nodeId: 'di_ee_2', title: 'Покров тумана', note: 'Дополнительный ЭЩ и уклонение.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'frostbolt', role: 'Заморозка толпы', weaponSet: 'I', supports: ['scattershot', 'glaciation', 'arcane_tempo', 'pierce'] },
          { gemId: 'comet', role: 'Главный бёрст', weaponSet: 'I', supports: ['concentrated_effect', 'cold_mastery', 'spell_echo', 'considered_casting', 'biting_frost'] },
          { gemId: 'frost_wall', role: 'Барьер и взрыв', weaponSet: 'I', supports: ['magnified_effect', 'glaciation'] },
          { gemId: 'hypothermia', role: 'Проклятие холода', weaponSet: 'I', supports: ['persistence', 'magnified_effect'] }
        ],
        spiritGems: [
          { gemId: 'cast_on_freeze', supports: ['cold_mastery', 'clarity'] },
          { gemId: 'grim_feast', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Морозный шар (Frostbolt)', detail: 'Моментально замораживает монстров, вызывая каскад авто-Комет.' }
        ],
        boss: [
          { step: 1, skill: 'Остановка времени (Time Freeze)', detail: 'Останавливаем босса на месте на несколько секунд.' },
          { step: 2, skill: 'Обморожение -> Стена льда -> Комета', detail: 'Сбрасываем 2–3 Кометы подряд без откатов благодаря восхождению.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Звенящий посох (или Жезл + Фокус)', affixes: ['+Уровень чар холода', '+Урон холодом %', '+Скорость сотворения'] },
        { slot: 'Вторая рука', item: 'Кристальный фокус (на 2-м наборе)', affixes: ['+Энергощит', '+Шанс крита чар', '+Мана'] },
        { slot: 'Шлем', item: 'Обруч с чётками', affixes: ['+Энергощит', '+Интеллект', '+Резисты'] },
        { slot: 'Доспех', item: 'Нечестивое облачение (ЭЩ)', affixes: ['+600+ ЭЩ', '+Дух (40+ для Cast on Freeze)', '+Резисты'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки', affixes: ['+Интеллект', '+Мана', '+Резисты'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Энергощит', '+Мана'] },
        { slot: 'Пояс', item: 'Тонкий ремень', affixes: ['+Энергощит', '+Мана', '+Сила'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+Дух (для Cast on Freeze)', '+Уровень чар', '+Скорость каста'] },
        { slot: 'Кольца', item: 'Кольца с сапфиром', affixes: ['+Урон холодом %', '+Скорость каста', '+Мана и Реген'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы маны и жизни + Тающий оберег', affixes: ['Регенерация маны', 'Защита от оглушения'] }
      ],
      pros: ['Лучший контроль боссов в игре: они буквально не могут двигаться', 'Зрелищные метеоритные дожди из Комет', 'Безопасная дистанционная игра'],
      cons: ['Задержка падения Кометы требует привычки при движении врагов'],
      levelingNotes: 'Подключите к Cast on Freeze ещё одну копию Кометы или Стену льда, как только получите 60+ Духа.'
    },

    // =========================================================
    // 13. WITCH — INFERNALIST
    // =========================================================
    {
      id: 'witch_infernalist_minions',
      classId: 'witch',
      ascendancyId: 'infernalist',
      title: 'Армия Поджигателей и Огненные Духи',
      subtitle: 'Топ-1 саммонер: 10+ Скелетов-поджигателей, Адская Гончая и Неистовые духи',
      tier: 'S',
      tags: ['Старт лиги', 'Универсал', 'Миньоны'],
      description: 'Идеальный билд для спокойного прохождения всего контента. Восхождение Инферналист конвертирует здоровье в огромный запас Духа, позволяя призвать целую армию Скелетов-поджигателей и Адскую Гончую.',
      ascendancyOrder: ['infernalist_n1', 'infernalist_n2', 'infernalist_n3', 'infernalist_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_int', 'int_mc_1', 'int_mc_2', 'int_me_1', 'int_me_2'],
          pointers: [
            { step: 1, nodeId: 'int_mc_2', title: 'Повелитель ужасов', note: 'Снижает стоимость Духа на призыв скелетов — позволяет взять больше миньонов!' },
            { step: 2, nodeId: 'int_me_2', title: 'Энергощит на старте', note: 'Даёт +90 ЭЩ для компенсации резервации здоровья по договору Бейдат.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_int', 'int_mc_1', 'int_mc_2', 'int_mc_3', 'int_mc_4',
            'int_me_1', 'int_me_2', 'int_me_3', 'ring_in_int_1', 'ring_in_int_2',
            'mid_bridge_int', 'jewel_int_dex_int'
          ],
          pointers: [
            { step: 3, nodeId: 'int_mc_4', title: 'Некромантический фокус', note: '+35% урона миньонов и +70 ЭЩ.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_int', 'int_mc_1', 'int_mc_2', 'int_mc_3', 'int_mc_4', 'ks_pain_attunement',
            'int_me_1', 'int_me_2', 'int_me_3', 'int_me_4',
            'ring_in_int_1', 'ring_in_int_2', 'mid_bridge_int', 'jewel_int_dex_int',
            'ring_in_str_int_2', 'ring_in_str_int_1', 'origin_str_int', 'si_hy_1', 'si_hy_2',
            'ks_zealots_oath', 'si_hy_3', 'si_hy_4'
          ],
          pointers: [
            { step: 4, nodeId: 'si_hy_2', title: 'Сердце рощи (Друид)', note: '+15 Духа и +55 ХП/ЭЩ — прямое усиление армии и договора Бейдат.' },
            { step: 5, nodeId: 'ks_zealots_oath', title: 'Обет фанатика', note: 'Регенерация здоровья от банок и пассивок восстанавливает ваш Энергощит.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'skeletal_arsonist', role: 'Основная армия', weaponSet: 'I', supports: ['scattershot', 'feeding_frenzy', 'minion_mastery', 'fire_infusion', 'magnified_effect'] },
          { gemId: 'flame_wall', role: 'Спавн Неистовых духов', weaponSet: 'I', supports: ['persistence', 'magnified_effect'] },
          { gemId: 'pain_offering', role: 'Бафф ярости миньонов', weaponSet: 'I', supports: ['persistence', 'minion_mastery'] },
          { gemId: 'flammability', role: 'Проклятие огня', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'raging_spirits', supports: ['feeding_frenzy', 'fire_infusion', 'martial_tempo'] },
          { gemId: 'grim_feast', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Стена пламени (Flame Wall)', detail: 'Кастуем 1–2 стены: Неистовые духи вылетают вперёд, а Скелеты-поджигатели сжигают экран бомбами.' }
        ],
        boss: [
          { step: 1, skill: 'Горючесть + Подношение боли', detail: 'Режем сопротивление огню босса и жертвуем 1 скелета ради +35% скорости армии.' },
          { step: 2, skill: 'Стена пламени', detail: 'Поддерживаем 10 активных огненных черепов рядом с боссом.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Гремящий скипетр', affixes: ['+140+ Духа (встроенный + %)', '+3–4 к уровню всех миньонов', '+Союзники наносят % урона'] },
        { slot: 'Вторая рука', item: 'Траншейный звон (уник) / Фокус', affixes: ['+Уровень миньонов / Блок', '+Энергощит', '+Макс. здоровье'] },
        { slot: 'Шлем', item: 'Обруч с чётками (+2 к уровню миньонов)', affixes: ['+2 к уровню умений призыва', '+Макс. ЭЩ', '+Макс. здоровье'] },
        { slot: 'Доспех', item: 'Нечестивое облачение (ЭЩ)', affixes: ['+Дух (50+)', '+500+ ЭЩ', '+Макс. здоровье (для Духа)'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки', affixes: ['+Макс. здоровье', '+ЭЩ', '+Резисты'] },
        { slot: 'Сапоги', item: 'Кости Уллра (уникальные сандалии)', affixes: ['Снижение резерва Духа миньонами (-20%)', '+Скорость бега', '+ЭЩ'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Макс. здоровье', '+ЭЩ', '+Резисты'] },
        { slot: 'Амулет', item: 'Солнечный амулет', affixes: ['+Дух (45+)', '+3 к уровню миньонов', '+% Энергощит'] },
        { slot: 'Кольца', item: 'Игра Вентора (уник) / Кольцо с аметистом', affixes: ['+Макс. здоровье', '+Резисты стихий и хаоса', '+Раритетность'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Каменный оберег', affixes: ['Защита от оглушения', 'Лечение миньонов'] }
      ],
      pros: ['Миньоны зачищают экран, пока вы безопасно собираете лут и уклоняетесь', 'Один из лучших стартеров лиги с минимальными требованиями', 'Огромный запас Духа (350–500+)'],
      cons: ['Скелеты иногда застревают в узких дверных проёмах на картах'],
      levelingNotes: 'В Скелетах-поджигателях обязательно ставьте камень «Залповый огонь» (Scattershot) — они будут кидать по 3 огненных бомбы вместо 1!'
    },

    // =========================================================
    // 14. WITCH — LICH
    // =========================================================
    {
      id: 'witch_lich_ed_contagion',
      classId: 'witch',
      ascendancyId: 'lich',
      title: 'Похищение Сущности и Инфекция',
      subtitle: 'Цепная эпидемия хаоса, Тёмное чучело и бессмертный энергощит Лича',
      tier: 'A',
      tags: ['Урон по времени', 'Быстрый фарм', 'Хаос'],
      description: 'Классика Path of Exile в новом исполнении PoE 2: Инфекция переносит смертельное Похищение сущности от монстра к монстру цепной реакцией, а Лич взрывает проклятых врагов.',
      ascendancyOrder: ['lich_n1', 'lich_n2', 'lich_n3', 'lich_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_int', 'int_mc_1', 'int_mc_2', 'int_mc_3', 'int_me_1'],
          pointers: [
            { step: 1, nodeId: 'int_mc_3', title: 'Оккультная порча', note: '+18% к урону хаосом и проклятиям с ранних уровней.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_int', 'int_mc_1', 'int_mc_2', 'int_mc_3', 'int_mc_4',
            'int_me_1', 'int_me_2', 'int_me_3'
          ],
          pointers: [
            { step: 2, nodeId: 'int_mc_4', title: 'Некромантический фокус', note: '+35% периодического урона хаосом и +70 ЭЩ.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_int', 'int_mc_1', 'int_mc_2', 'int_mc_3', 'int_mc_4', 'ks_pain_attunement',
            'int_me_1', 'int_me_2', 'int_me_3', 'int_me_4',
            'ring_in_int_1', 'ring_in_int_2', 'mid_bridge_int', 'jewel_int_dex_int',
            'origin_dex_int', 'di_ch_1', 'di_ch_2', 'di_ee_1', 'di_ee_2', 'di_ee_3', 'di_ee_4', 'ks_chaos_inoculation'
          ],
          pointers: [
            { step: 3, nodeId: 'di_ch_2', title: 'Похититель эссенции (Монах)', note: 'Усиливает урон хаосом и даёт ЭЩ.' },
            { step: 4, nodeId: 'ks_chaos_inoculation', title: 'Иммунитет к хаосу (CI)', note: 'В сочетании с восхождением «Вечная жизнь» делает полоску HP абсолютно нерушимой.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'essence_drain', role: 'Главный DoT хаоса', weaponSet: 'I', supports: ['swift_affliction', 'chaos_mastery', 'controlled_destruction', 'considered_casting', 'chain'] },
          { gemId: 'contagion', role: 'Распространение DoT', weaponSet: 'I', supports: ['magnified_effect', 'persistence', 'arcane_tempo'] },
          { gemId: 'dark_effigy', role: 'Тотем по боссу', weaponSet: 'I', supports: ['martial_tempo', 'chaos_mastery', 'swift_affliction'] },
          { gemId: 'despair', role: 'Проклятие хаоса', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'withering_presence', supports: ['persistence'] },
          { gemId: 'blasphemy', supports: [] },
          { gemId: 'grim_feast', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Инфекция -> Похищение сущности', detail: 'Кидаем два заклинания в ближайшего моба — вся волна врагов вымирает по цепочке сама.' }
        ],
        boss: [
          { step: 1, skill: 'Отчаяние + Тёмное чучело (Dark Effigy)', detail: 'Ставим тотем, который обстреливает босса за каждый наложенный DoT.' },
          { step: 2, skill: 'Похищение сущности + Инфекция', detail: 'Поддерживаем оба дебаффа и двигаемся по арене.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Увядший жезл', affixes: ['+4 к уровню чар хаоса', '+% Урон хаосом / чарами', '+Скорость сотворения'] },
        { slot: 'Вторая рука', item: 'Кристальный фокус', affixes: ['+Энергощит (300+)', '+Уровень всех чар', '+Урон хаосом'] },
        { slot: 'Шлем', item: 'Обруч с чётками', affixes: ['+350+ Энергощита', '+Интеллект', '+Резисты'] },
        { slot: 'Доспех', item: 'Нечестивое облачение (ЭЩ)', affixes: ['+750+ ЭЩ', '+Дух (40+)', '+Резисты'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки', affixes: ['+Энергощит', '+Скорость сотворения', '+Резисты'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Энергощит', '+Мана'] },
        { slot: 'Пояс', item: 'Тонкий ремень', affixes: ['+Энергощит', '+Интеллект', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+3 к уровню чар хаоса', '+% Энергощит', '+Дух'] },
        { slot: 'Кольца', item: 'Кольца с аметистом', affixes: ['+% Урон хаосом', '+Скорость каста', '+Энергощит'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон маны + Каменный оберег', affixes: ['Защита от оглушения и заморозки'] }
      ],
      pros: ['Эффект домино: один каст способен зачистить несколько экранов монстров', 'Безопасный DoT-геймплей с 8000+ Энергощита', 'Не зависит от критических ударов'],
      cons: ['Двухкнопочный стиль зачистки (Инфекция + Похищение сущности)'],
      levelingNotes: 'Подключите Богохульство (Blasphemy) с Отчаянием, чтобы враги проклинались автоматически и взрывались от способности Лича «Разрыв души».'
    },

    // =========================================================
    // 15. DRUID — SHAMAN
    // =========================================================
    {
      id: 'druid_shaman_volcano_bear',
      classId: 'druid',
      ascendancyId: 'shaman',
      title: 'Вулкан и Гнев Медведя',
      subtitle: 'Трансформация в Медведя + извержение Вулкана от каждого слэма',
      tier: 'S',
      tags: ['Гибрид', 'Ближний бой', 'Огонь'],
      description: 'Фирменный гибридный билд Друида в облике Медведя. Вы призываете Вулкан, превращаетесь в медведя и провоцируете огненные извержения Яростным ударом под постоянной Яростью Шамана.',
      ascendancyOrder: ['shaman_n1', 'shaman_n2', 'shaman_n3', 'shaman_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_str_int', 'si_pr_1', 'si_pr_2', 'si_hy_1', 'si_hy_2'],
          pointers: [
            { step: 1, nodeId: 'si_pr_2', title: 'Первобытная ярость', note: 'Даёт урон в форме медведя и повышает кап Ярости.' },
            { step: 2, nodeId: 'si_hy_2', title: 'Сердце рощи', note: '+55 ХП, +55 ЭЩ и +15 Духа для гибридной защиты.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_str_int', 'si_pr_1', 'si_pr_2', 'si_pr_3', 'si_pr_4',
            'si_hy_1', 'si_hy_2', 'ring_in_str_2', 'ring_in_str_1', 'origin_str',
            'str_fire_1', 'str_fire_2'
          ],
          pointers: [
            { step: 3, nodeId: 'si_pr_4', title: 'Гнев Вулкана', note: 'Сильно поднимает урон природными чарами и слэмами.' },
            { step: 4, nodeId: 'str_fire_2', title: 'Сердце магмы (Воин)', note: 'Прямой переход к ветке огня Воина для усиления Вулкана.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_str_int', 'si_pr_1', 'si_pr_2', 'si_pr_3', 'si_pr_4', 'ks_ancestral_bond',
            'si_hy_1', 'si_hy_2', 'si_hy_3', 'si_hy_4',
            'ring_in_str_2', 'ring_in_str_1', 'mid_bridge_str', 'jewel_str_str_int',
            'origin_str', 'str_fire_1', 'str_fire_2', 'str_fire_3', 'str_fire_4', 'str_life_2'
          ],
          pointers: [
            { step: 5, nodeId: 'str_fire_4', title: 'Огненная буря кузни', note: 'Вулкан и огненные слэмы медведя пробивают резисты.' },
            { step: 6, nodeId: 'jewel_str_str_int', title: 'Самоцвет Ярости/Огня', note: 'Усиливаем урон по области и здоровье.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'furious_slam', role: 'Главный слэм Медведя', weaponSet: 'I', supports: ['fist_of_war', 'aftershock', 'fire_infusion', 'heft', 'rage_sup'] },
          { gemId: 'maul_bear', role: 'Набор ярости', weaponSet: 'I', supports: ['martial_tempo', 'overpower', 'rage_sup'] },
          { gemId: 'volcano', role: 'Магматический дождь', weaponSet: 'II', supports: ['magnified_effect', 'fire_mastery', 'persistence', 'controlled_destruction'] },
          { gemId: 'flammability', role: 'Проклятие огня', weaponSet: 'II', supports: ['persistence', 'magnified_effect'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_ash', supports: ['magnified_effect'] },
          { gemId: 'scavenged_plating', supports: ['vitality'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Яростный удар (Furious Slam)', detail: 'Один мощный удар лапами в толпу зачищает всю группу за счёт Ярости и Вестника пепла.' }
        ],
        boss: [
          { step: 1, skill: 'Вулкан + Горючесть (Оружейный набор II)', detail: 'Поднимаем Вулкан под боссом.' },
          { step: 2, skill: 'Трёпка -> Яростный удар (Набор I)', detail: 'Каждый слэм медведя заставляет Вулкан извергать десятки магматических снарядов прямо в цель!' }
        ]
      },
      gear: [
        { slot: 'Оружие I', item: 'Первобытный талисман (форма Медведя)', affixes: ['+% Физический урон', '+Плоский урон огнём/физой', '+Уровень умений формы'] },
        { slot: 'Оружие II', item: 'Пирофитовый посох (для Вулкана)', affixes: ['+Уровень чар огня', '+% Урон огнём', '+Скорость каста'] },
        { slot: 'Шлем', item: 'Корона мученика (Броня / ЭЩ)', affixes: ['+Здоровье', '+ЭЩ и Броня', '+Резисты'] },
        { slot: 'Доспех', item: 'Жертвенная мантия (Броня / ЭЩ)', affixes: ['+Броня и ЭЩ', '+Макс. здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Двухслойные перчатки', affixes: ['+Плоский урон к атакам', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Ватные сапоги', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с янтарём / Солнечный амулет', affixes: ['+Дух', '+Уровень умений огня/природы', '+Здоровье'] },
        { slot: 'Кольца', item: 'Кольца с рубином', affixes: ['+Урон огнём', '+Здоровье', '+Интеллект/Сила'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Иммунитет к оглушению', 'Лечение'] }
      ],
      pros: ['Синергия двух наборов оружия (автоматическая смена формы при нажатии скила!)', 'Огромный урон по большим боссам от Вулкана + слэмов', 'Высокая плотность (броня + ХП + ЭЩ)'],
      cons: ['Нужно следить за двумя предметами оружия для наборов I и II'],
      levelingNotes: 'Настройте смену оружейных наборов в меню умений: Вулкан привяжите ко 2-му набору (посох чар), а скилы Медведя — к 1-му.'
    },

    // =========================================================
    // 16. DRUID — ORACLE
    // =========================================================
    {
      id: 'druid_oracle_tornado',
      classId: 'druid',
      ascendancyId: 'oracle',
      title: 'Штормовой Торнадо Оракула',
      subtitle: 'Критические штормы, двойные повторы заклинаний и вихри стихий',
      tier: 'A',
      tags: ['Эндгейм', 'Стихии', 'Крит'],
      description: 'Оракул предсказывает судьбу врагов, дублируя заклинания и вызывая гарантированные критические разряды Грозового шторма, питающие гигантские стихийные Торнадо.',
      ascendancyOrder: ['oracle_n1', 'oracle_n2', 'oracle_n3', 'oracle_n4'],
      stages: {
        acts: {
          label: 'Акты 1–3',
          levelRange: 'Ур. 1–45',
          nodes: ['origin_str_int', 'si_st_1', 'si_st_2', 'si_hy_1', 'si_hy_2'],
          pointers: [
            { step: 1, nodeId: 'si_st_2', title: 'Око торнадо', note: 'Увеличивает область и урон Торнадо и Шторма в первых актах.' }
          ]
        },
        cruel: {
          label: 'Жестокий',
          levelRange: 'Ур. 46–68',
          nodes: [
            'origin_str_int', 'si_st_1', 'si_st_2', 'si_st_3', 'si_st_4',
            'si_hy_1', 'si_hy_2', 'si_hy_3', 'si_hy_4'
          ],
          pointers: [
            { step: 2, nodeId: 'si_st_4', title: 'Буревестник', note: 'Мощный крит-урон молнией и холодом + ЭЩ.' },
            { step: 3, nodeId: 'si_hy_4', title: 'Гнев природы', note: 'Усиливает все три стихии, впитанные в Торнадо.' }
          ]
        },
        endgame: {
          label: 'Эндгейм',
          levelRange: 'Ур. 69–95',
          nodes: [
            'origin_str_int', 'si_st_1', 'si_st_2', 'si_st_3', 'si_st_4', 'ks_glancing_blows',
            'si_hy_1', 'si_hy_2', 'si_hy_3', 'si_hy_4', 'ks_zealots_oath',
            'ring_in_str_int_1', 'ring_in_str_int_2', 'mid_bridge_str_int', 'jewel_str_int_int',
            'origin_int', 'int_lt_1', 'int_lt_2', 'int_lt_3', 'int_lt_4'
          ],
          pointers: [
            { step: 4, nodeId: 'ks_zealots_oath', title: 'Обет фанатика', note: 'Поддерживает высокий Энергощит в затяжных боях.' },
            { step: 5, nodeId: 'int_lt_4', title: 'Сырое разрушение (Чародейка)', note: 'Добираем скорость каста и урон чар в верхнем секторе.' }
          ]
        }
      },
      skills: {
        active: [
          { gemId: 'tornado', role: 'Подвижное АоЕ', weaponSet: 'I', supports: ['magnified_effect', 'persistence', 'arcane_tempo', 'supercritical'] },
          { gemId: 'lightning_storm', role: 'Зарядка Торнадо + Боссы', weaponSet: 'I', supports: ['concentrated_effect', 'lightning_mastery', 'spell_echo', 'considered_casting'] },
          { gemId: 'conductivity', role: 'Проклятие молнии', weaponSet: 'I', supports: ['persistence', 'magnified_effect'] }
        ],
        spiritGems: [
          { gemId: 'cast_on_shock', supports: ['clarity'] },
          { gemId: 'grim_feast', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Торнадо -> Гроза', detail: 'Запускаем Торнадо и накрываем его Грозой — вихрь впитывает молнию и сносит всё на своём пути.' }
        ],
        boss: [
          { step: 1, skill: 'Проводимость -> Торнадо -> Гроза', detail: 'Оракул дублирует заклинания на боссе, вызывая шквал гарантированных критов.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Звенящий посох / Переливающий жезл', affixes: ['+Уровень чар молнии/природы', '+Шанс крита чар', '+Скорость каста'] },
        { slot: 'Вторая рука', item: 'Гербовый щит знамения (набор II)', affixes: ['+Энергощит', '+Шанс блока', '+Мана'] },
        { slot: 'Шлем', item: 'Корона мученика (Броня / ЭЩ)', affixes: ['+Энергощит', '+Шанс крита', '+Резисты'] },
        { slot: 'Доспех', item: 'Нечестивое облачение (ЭЩ)', affixes: ['+500+ ЭЩ', '+Дух (60+ для Cast on Shock)', '+Здоровье'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки', affixes: ['+Мана', '+Регенерация маны', '+ЭЩ'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Энергощит', '+Резисты'] },
        { slot: 'Пояс', item: 'Тонкий ремень', affixes: ['+Энергощит', '+Здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+Дух', '+Уровень чар', '+Крит. урон'] },
        { slot: 'Кольца', item: 'Кольца с топазом / сапфиром', affixes: ['+Скорость сотворения', '+Урон молнией %', '+Мана'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы маны и жизни + Тающий оберег', affixes: ['Защита от заморозки', 'Быстрый мана-реген'] }
      ],
      pros: ['Необычная механика предсказания и дублирования чар', 'Торнадо продолжают наносить урон, пока вы уворачиваетесь', 'Высокие криты без больших вложений'],
      cons: ['Эффективность зависит от правильного совмещения Торнадо и Шторма'],
      levelingNotes: 'Подбирайте в пассивках длительность и область действия — чем дольше живёт Торнадо, тем больше штормов он успеет впитать.'
    },

    // =========================================================
    // 17. DUELIST — MASTER AT ARMS
    // =========================================================
    {
      id: 'duelist_master_whirlwind',
      classId: 'duelist',
      ascendancyId: 'master_at_arms',
      title: 'Вихревой Удар и Кровотечение',
      subtitle: 'Скоростной мечник с вихрем клинков, кровотечением и шквалом выпадов',
      tier: 'S',
      tags: ['Быстрый фарм', 'Ближний бой', 'Кровотечение'],
      description: 'Динамичный билд Дуэлянта: Вихревой удар наращивает ураганный радиус при движении, а Порыв клинков и Багровый натиск разрывают боссов глубоким кровотечением.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'whirling_slash', role: 'Зачистка карт', weaponSet: 'I', supports: ['martial_tempo', 'magnified_effect', 'brutality', 'heft', 'rage_sup'] },
          { gemId: 'blade_flurry', role: 'Урон по боссу', weaponSet: 'I', supports: ['concentrated_effect', 'martial_tempo', 'brutality', 'supercritical', 'close_combat'] },
          { gemId: 'rake', role: 'Мобильность + Кровоток', weaponSet: 'I', supports: ['heft', 'overpower'] }
        ],
        spiritGems: [
          { gemId: 'wind_dancer', supports: ['cannibalism'] },
          { gemId: 'herald_of_ash', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Вихревой удар (Whirling Slash)', detail: 'Кружим по пачкам монстров с максимальной скоростью атаки и областью.' }
        ],
        boss: [
          { step: 1, skill: 'Выпад -> Порыв клинков', detail: 'Накладываем глубокое кровотечение и взрываем 6 стадий Порыва клинков.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Парные Пиратские тесаки (мечи)', affixes: ['+% Физический урон', '+Плоский физ. урон', '+Скорость атаки и Крит'] },
        { slot: 'Вторая рука', item: 'Пиратский тесак (парное оружие)', affixes: ['+% Физический урон', '+Скорость атаки', '+Шанс крита'] },
        { slot: 'Шлем', item: 'Большой шлем элиты (Броня / Уклонение)', affixes: ['+Здоровье', '+Меткость', '+Резисты'] },
        { slot: 'Доспех', item: 'Рыцарский доспех (Броня / Уклонение)', affixes: ['+Здоровье', '+Уклонение и Броня', '+Дух'] },
        { slot: 'Перчатки', item: 'Пластинчатые перчатки', affixes: ['+Скорость атаки', '+Плоский физ. урон', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Кольчужные сабатоны', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с нефритом / янтарём', affixes: ['+Уровень умений ближнего боя', '+Дух', '+Шанс крита'] },
        { slot: 'Кольца', item: 'Железные кольца', affixes: ['+Плоский физ. урон', '+Похищение здоровья/маны', '+Здоровье'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Мгновенное лечение', 'Иммунитет к оглушению'] }
      ],
      pros: ['Очень быстрый темп игры и плавная зачистка в движении', 'Сильный урон по боссам через кровотечение и криты'],
      cons: ['Зависит от хороших физических клинков'],
      levelingNotes: 'Держите в приоритете скорость атаки и плоский физический урон на мечах и кольцах.'
    },

    // =========================================================
    // 18. DUELIST — KNIGHT
    // =========================================================
    {
      id: 'duelist_knight_parry',
      classId: 'duelist',
      ascendancyId: 'knight',
      title: 'Рыцарский Бастион и Контратака',
      subtitle: 'Высокий блок щитом, Скользящие удары и сокрушительный Ответный выпад',
      tier: 'A',
      tags: ['Танк', 'Ближний бой', 'Босс-киллер'],
      description: 'Надёжный дуэлянт-щитовик: вы провоцируете удары боссов, отражаете их щитом и наказываете мощнейшим Ответным выпадом с кровотечением и оглушением.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'riposte', role: 'Контратака от блока', weaponSet: 'I', supports: ['brutality', 'heft', 'close_combat', 'supercritical'] },
          { gemId: 'blade_flurry', role: 'Основная атака', weaponSet: 'I', supports: ['martial_tempo', 'brutality', 'rage_sup', 'heft'] },
          { gemId: 'parry', role: 'Активное парирование', weaponSet: 'I', supports: ['overpower'] }
        ],
        spiritGems: [
          { gemId: 'scavenged_plating', supports: ['vitality'] },
          { gemId: 'time_of_need', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Порыв клинков -> Ответный выпад', detail: 'Любой заблокированный удар автоматически открывает окно для мощного Ответного выпада.' }
        ],
        boss: [
          { step: 1, skill: 'Парирование -> Ответный выпад', detail: 'Ловим атаку босса на щит и наносим сокрушительный контрудар.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Пиратский тесак (одноручный меч)', affixes: ['+% Физический урон', '+Плоский физ. урон', '+Уровень умений ближнего боя'] },
        { slot: 'Вторая рука', item: 'Гербовый щит знамения', affixes: ['+Шанс блока (35%+)', '+Броня', '+Макс. здоровье'] },
        { slot: 'Шлем', item: 'Большой шлем зачинщика', affixes: ['+Броня', '+Здоровье', '+Резисты'] },
        { slot: 'Доспех', item: 'Нагрудник ваал', affixes: ['+1400+ Брони', '+Макс. здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Рукавицы титана', affixes: ['+Плоский физ. урон', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Железные поножи', affixes: ['+25–30% Скорость бега', '+Броня', '+Здоровье'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с янтарём', affixes: ['+Шанс блока', '+Уровень умений ближнего боя', '+Дух'] },
        { slot: 'Кольца', item: 'Железные кольца', affixes: ['+Плоский физ. урон', '+Здоровье', '+Резист к хаосу'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Восстановление HP', 'Анти-оглушение'] }
      ],
      pros: ['Очень высокая выживаемость за счёт блока и брони', 'Простой и безопасный фарм сложных боссов'],
      cons: ['Зачистка чуть медленнее, чем у парного Вихря'],
      levelingNotes: 'Поддерживайте максимальный шанс блока на щите и используйте «Скользящие удары» после набора 1000+ брони.'
    },

    // =========================================================
    // 19. SHADOW — ASSASSIN
    // =========================================================
    {
      id: 'shadow_assassin_crit',
      classId: 'shadow',
      ascendancyId: 'assassin',
      title: 'Критический Удар из Тени',
      subtitle: '90%+ шанс крита кинжалами, Засада и Круг яда',
      tier: 'S',
      tags: ['Быстрый фарм', 'Босс-киллер', 'Яд'],
      description: 'Смертоносный Ассасин Тени: Круг яда покрывает арену возвращающимися клинками, а Засада мгновенно телепортирует за спину босса с сокрушительным критом и ядом.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'venom_gyre', role: 'Зачистка клинками', weaponSet: 'I', supports: ['martial_tempo', 'fork', 'deadly_poison', 'bursting_plague', 'ambush'] },
          { gemId: 'ambush_strike', role: 'Телепорт + Крит по боссу', weaponSet: 'I', supports: ['supercritical', 'deadly_poison', 'close_combat', 'chaos_mastery'] },
          { gemId: 'despair', role: 'Проклятие хаоса', weaponSet: 'II', supports: ['persistence'] }
        ],
        spiritGems: [
          { gemId: 'withering_presence', supports: [] },
          { gemId: 'ghost_dance', supports: [] },
          { gemId: 'wind_dancer', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Круг яда (Venom Gyre)', detail: 'Метаем клинки, они возвращаются и отравляют целые пачки врагов с цепной чумой.' }
        ],
        boss: [
          { step: 1, skill: 'Отчаяние -> Засада', detail: 'Телепортируемся к боссу, выпуская накопленные клинки и накладывая критический яд.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Кинжал императора', affixes: ['+Шанс крита (10%+)', '+Плоский урон хаосом/физой', '+Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Имперский коготь', affixes: ['+Крит. множитель', '+Уклонение', '+Здоровье'] },
        { slot: 'Шлем', item: 'Ухмыляющаяся маска (Уклонение / ЭЩ)', affixes: ['+Энергощит и Уклонение', '+Шанс крита', '+Резисты'] },
        { slot: 'Доспех', item: 'Вощёный плащ (Уклонение / ЭЩ)', affixes: ['+Уклонение + ЭЩ', '+Макс. здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Обмотки из муслина', affixes: ['+Скорость атаки', '+Крит. урон', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Потёртые ботинки', affixes: ['+30% Скорость бега', '+Уклонение', '+Резисты'] },
        { slot: 'Пояс', item: 'Практичный ремень', affixes: ['+Здоровье', '+Резист к хаосу', '+Ловкость'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом / нефритом', affixes: ['+Шанс крита и Множитель', '+Дух', '+Уровень умений'] },
        { slot: 'Кольца', item: 'Кольца с аметистом', affixes: ['+Плоский урон хаосом', '+Меткость', '+Здоровье'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Анти-заморозка', 'Восстановление маны'] }
      ],
      pros: ['Огромный критический урон и высокая мобильность', 'Отлично скейлится в эндгейме через крит и яд'],
      cons: ['Хрупкость без хорошего уклонения и Призрачного танца'],
      levelingNotes: 'Держите включёнными «Призрачный танец» и «Танцующего с ветром» — это даст двойную страховку в ближнем бою.'
    },

    // =========================================================
    // 20. SHADOW — INFILTRATOR
    // =========================================================
    {
      id: 'shadow_infiltrator_traps',
      classId: 'shadow',
      ascendancyId: 'infiltrator',
      title: 'Диверсант Ловушек Молний',
      subtitle: 'Цепные Ловушки молний, Медвежий капкан на боссах и Иммунитет к хаосу',
      tier: 'A',
      tags: ['Эндгейм', 'Босс-киллер', 'Молния'],
      description: 'Лазутчик засыпает арену Ловушками молний с цепной детонацией, фиксирует боссов Медвежьим капканом и защищается высоким Энергощитом под Иммунитетом к хаосу.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'lightning_trap', role: 'Зачистка и урон', weaponSet: 'I', supports: ['scattershot', 'chain', 'lightning_infusion', 'lightning_mastery', 'supercritical'] },
          { gemId: 'bear_trap', role: 'Фиксация босса (+25% урона)', weaponSet: 'I', supports: ['persistence', 'ingenuity'] },
          { gemId: 'conductivity', role: 'Проклятие молнии', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'grim_feast', supports: [] },
          { gemId: 'ghost_dance', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Ловушка молний (Lightning Trap)', detail: 'Бросаем пачку из 3 ловушек — цепная детонация накрывает экран молниями.' }
        ],
        boss: [
          { step: 1, skill: 'Медвежий капкан + Проводимость', detail: 'Обездвиживаем босса и режем сопротивление молнии.' },
          { step: 2, skill: 'Спам Ловушки молний', detail: 'Укладываем ковёр ловушек под ноги босса во время его появления.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Переливающий жезл', affixes: ['+Уровень чар молнии', '+Шанс крита чар', '+% Урон молнией'] },
        { slot: 'Вторая рука', item: 'Кристальный фокус (300+ ЭЩ)', affixes: ['+300+ Энергощита', '+Уровень чар', '+Мана'] },
        { slot: 'Шлем', item: 'Обруч с чётками', affixes: ['+350+ Энергощита', '+Шанс крита', '+Резисты'] },
        { slot: 'Доспех', item: 'Вощёный плащ (Уклонение / ЭЩ)', affixes: ['+600+ ЭЩ', '+Уклонение', '+Дух'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки', affixes: ['+Скорость броска ловушек', '+ЭЩ', '+Резисты'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Энергощит', '+Мана'] },
        { slot: 'Пояс', item: 'Тонкий ремень', affixes: ['+Энергощит', '+Регенерация маны', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+Уровень чар', '+Дух', '+Крит. урон'] },
        { slot: 'Кольца', item: 'Кольца с топазом', affixes: ['+Урон молнией %', '+Энергощит', '+Мана'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы маны и жизни + Тающий оберег', affixes: ['Защита от заморозки', 'Быстрый мана-реген'] }
      ],
      pros: ['Безопасная игра из-за угла через ловушки', 'Можно заранее заминировать босса до начала фазы', 'Высокий Энергощит с CI'],
      cons: ['Задержка срабатывания ловушек требует привычки на быстрых картах'],
      levelingNotes: 'Подключите «Залповый огонь» (Scattershot) к Ловушке молний как можно раньше — бросок сразу нескольких ловушек кардинально ускоряет зачистку.'
    },

    // =========================================================
    // 21–30. 10 AUTHOR SIGNATURE BUILDS (S+ EFFICIENCY)
    // =========================================================

    // 21. WARRIOR — WARBRINGER (Авторский S+)
    {
      id: 'warrior_warbringer_totem_cry',
      classId: 'warrior',
      ascendancyId: 'warbringer',
      title: 'Рёв Предков и Взрыв Брони',
      subtitle: 'Авторский S+: Тотем-воин предков + бесконечные боевые кличи + слом брони ниже нуля',
      tier: 'S+',
      tags: ['Авторский', 'Босс-киллер', 'Танк'],
      description: 'Идеальный гибрид выживаемости и урона Воина: Тотемы-воины предков автоматически вколачивают Слэмы, Вестник войны ломает броню врагов ниже нуля, а Сейсмический клич без отката взрывает трупы.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'ancestral_totem', role: 'Основной урон тотемами', weaponSet: 'I', supports: ['fist_of_war', 'aftershock', 'heft', 'brutality', 'martial_tempo'] },
          { gemId: 'seismic_cry', role: 'Спам-клич без КД (взрыв трупов)', weaponSet: 'I', supports: ['magnified_effect', 'overpower', 'ingenuity'] },
          { gemId: 'hammer_of_gods', role: 'Финишер по боссу', weaponSet: 'I', supports: ['concentrated_effect', 'heft', 'fist_of_war'] }
        ],
        spiritGems: [
          { gemId: 'scavenged_plating', supports: ['vitality'] },
          { gemId: 'time_of_need', supports: ['cannibalism'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Сейсмический клич (Seismic Cry)', detail: 'Вестник войны убирает откат: первый убитый враг взрывает всю толпу.' },
          { step: 2, skill: 'Тотем-воин предков (Ancestral Warrior Totem)', detail: 'Добивает редких монстров, пока вы двигаетесь дальше.' }
        ],
        boss: [
          { step: 1, skill: 'Тотем-воин предков x2 -> Сейсмический клич', detail: 'Слом брони опускается в минус, а тотемы непрерывно оглушают босса.' },
          { step: 2, skill: 'Молот богов', detail: 'Сбрасываем под 0-броню босса для ваншота фазы.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Массивный молот (+6–7 к уровню умений)', affixes: ['+Уровень умений ближнего боя (обязательно для тотема!)', '+% Физ. урон', '+Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Каменный ростовой щит', affixes: ['+Шанс блока (35%+)', '+Броня', '+Здоровье'] },
        { slot: 'Шлем', item: 'Большой шлем зачинщика', affixes: ['+Макс. здоровье', '+Броня', '+Резисты'] },
        { slot: 'Доспех', item: 'Нагрудник ваал', affixes: ['+1800+ Брони', '+Макс. здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Рукавицы титана', affixes: ['+Скорость атаки', '+Плоский физ. урон', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Железные поножи', affixes: ['+30% Скорость бега', '+Броня', '+Здоровье'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с янтарём', affixes: ['+3 к уровню умений ближнего боя', '+Дух', '+Броня%'] },
        { slot: 'Кольца', item: 'Железное кольцо / Кольцо с аметистом', affixes: ['+Плоский физ. урон', '+Здоровье', '+Резист к хаосу'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Мгновенное лечение', 'Иммунитет к оглушению'] }
      ],
      pros: ['Безопаснейший геймплей: тотемы бьют, пока вы уворачиваетесь', 'Слом брони в минус даёт огромный буст урона', 'Уверенно проходит весь пинакл-контент без зеркальных вещей'],
      cons: ['Тотемы потребляют заметное количество маны при частой перестановке'],
      levelingNotes: 'Урон Тотема предков сильнее всего растёт от «+уровень умений ближнего боя» на оружии и амулете.'
    },

    // 22. MERCENARY — TACTICIAN (Авторский S+)
    {
      id: 'merc_tactician_pin_artillery',
      classId: 'mercenary',
      ascendancyId: 'tactician',
      title: 'Осадный Шквал и Ледяной Залп',
      subtitle: 'Авторский S+: Тотальная заморозка + Пригвождение + Артиллерийская баллиста',
      tier: 'S+',
      tags: ['Авторский', 'Старт лиги', 'Контроль'],
      description: 'Идеальный тактический контроль: Болты вечной мерзлоты и Пригвождение (Pin) полностью парализуют врагов, Осколочные снаряды взрывают замороженные цели, а экономия 50% Духа у Тактика позволяет включить больше аур.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'permafrost_bolts', role: 'Заморозка пачек', weaponSet: 'I', supports: ['martial_tempo', 'glaciation', 'cold_infusion', 'fork', 'pierce'] },
          { gemId: 'fragmentation_rounds', role: 'Взрыв заморозки', weaponSet: 'I', supports: ['biting_frost', 'heft', 'brutality', 'close_combat', 'concentrated_effect'] },
          { gemId: 'artillery_ballista', role: 'Огневая поддержка (Pin)', weaponSet: 'I', supports: ['scattershot', 'martial_tempo', 'fire_infusion'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_ice', supports: ['glaciation', 'magnified_effect'] },
          { gemId: 'combat_frenzy', supports: ['precision'] },
          { gemId: 'scavenged_plating', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Болты вечной мерзлоты', detail: 'Замораживаем толпу — Вестник льда + Осколочные снаряды разрывают экран.' }
        ],
        boss: [
          { step: 1, skill: 'Артиллерийская баллиста x2', detail: 'Пригвождает босса к месту и наносит постоянный урон.' },
          { step: 2, skill: 'Болты мерзлоты -> Осколочные снаряды', detail: 'Замораживаем босса и раскалываем с +50% урона от Кусачего мороза.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Осадный самострел', affixes: ['+% Физический урон', '+Плоский урон холодом/физой', '+Скорость перезарядки'] },
        { slot: 'Вторая рука', item: 'Двуручный самострел (слот занят)', affixes: ['—'] },
        { slot: 'Шлем', item: 'Большой шлем элиты (Броня / Уклонение)', affixes: ['+Здоровье', '+Меткость', '+Резисты'] },
        { slot: 'Доспех', item: 'Рыцарский доспех (Броня / Уклонение)', affixes: ['+Броня и Уклонение', '+Здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Пластинчатые перчатки', affixes: ['+Скорость атаки', '+Плоский физ. урон', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Кольчужные сабатоны', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Солнечный амулет', affixes: ['+Уровень умений снарядов', '+Дух', '+Здоровье'] },
        { slot: 'Кольца', item: 'Кольцо с сапфиром / Железное кольцо', affixes: ['+Плоский урон холодом/физой', '+Здоровье', '+Мана за убийство'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Анти-заморозка', 'Восстановление маны'] }
      ],
      pros: ['Монстры не успевают добежать: заморозка + Pin полностью выключают врагов', 'Снижение резервации Духа на 50% экономит кучу Духа', 'Лёгкий переход от старта до Т15+ карт'],
      cons: ['Требует переключения между двумя магазинами арбалета на боссах'],
      levelingNotes: 'Подключите «Кусачий мороз» (Biting Frost) в Осколочные снаряды — вы будете наносить x1.5 урона каждый раз, когда раскалываете замороженную цель.'
    },

    // 23. RANGER — DEADEYE (Авторский S+)
    {
      id: 'ranger_deadeye_arcane_barrage',
      classId: 'ranger',
      ascendancyId: 'deadeye',
      title: 'Тайный Арсенал и Магнетический Залп',
      subtitle: 'Авторский S+: Лук + Жезл (Arcane Archery) — двойной скейл молнии и самонаводящиеся залпы',
      tier: 'S+',
      tags: ['Авторский', 'Быстрый фарм', 'Босс-киллер'],
      description: 'Изобретательный гибридный билд на основе ключевого таланта «Тайная стрельба» (Arcane Archery): вы держите Лук и Жезл одновременно, усиливая Магнетический залп и Стрелу молнии с максимальной скоростью Снайпера.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'lightning_arrow', role: 'Зачистка карт', weaponSet: 'I', supports: ['martial_tempo', 'chain', 'lightning_infusion', 'primal_armament', 'innervate'] },
          { gemId: 'lightning_rod', role: 'Стержни на арене', weaponSet: 'I', supports: ['scattershot', 'electrocute', 'lightning_infusion'] },
          { gemId: 'magnetic_salvo', role: 'Самонаводящийся залп по боссу', weaponSet: 'I', supports: ['concentrated_effect', 'supercritical', 'close_combat', 'lightning_mastery'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_thunder', supports: ['innervate'] },
          { gemId: 'wind_dancer', supports: ['precision'] },
          { gemId: 'combat_frenzy', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Стрела молнии -> Вестник грома', detail: 'Чистит экран с цепями на максимальной скорости бега.' }
        ],
        boss: [
          { step: 1, skill: 'Громоотвод x2 -> Магнетический залп', detail: 'Втыкаем стержни под босса и взрываем их залпом самонаводящихся ракет молнии.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Спаренный лук (+1 стрела)', affixes: ['+Плоский урон молнией', '+% Физ. урон', '+Скорость атаки и Крит'] },
        { slot: 'Вторая рука', item: 'Переливающий жезл (через Arcane Archery!)', affixes: ['+% Урон молнией', '+Шанс крита', '+Скорость/Мана'] },
        { slot: 'Шлем', item: 'Ухмыляющаяся маска (Уклонение / ЭЩ)', affixes: ['+Здоровье', '+Меткость', '+Уклонение'] },
        { slot: 'Доспех', item: 'Куртка следопыта', affixes: ['+1400+ Уклонения', '+Дух (45+)', '+Здоровье'] },
        { slot: 'Перчатки', item: 'Длань мудрости и деяния (уник) / редкие', affixes: ['+Плоский урон молнией', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Сыромятные сапоги', affixes: ['+35% Скорость бега', '+Уклонение', '+Здоровье'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Практичный ремень', affixes: ['+Усиление колец', '+Здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Солнечный амулет', affixes: ['+Уровень умений снарядов', '+Дух', '+Крит. урон'] },
        { slot: 'Кольца', item: 'Кольца с топазом / Разлома', affixes: ['+Плоский урон молнией к атакам', '+Здоровье', '+Резисты'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Тающий оберег', affixes: ['+30% усиление флаконов от Оазиса', 'Анти-заморозка'] }
      ],
      pros: ['Магнетический залп гарантированно попадает по подвижным боссам', 'Очень высокая скорость фарма с Попутным ветром', 'Усиленное лечение банками через Оазис'],
      cons: ['Нельзя использовать колчан, пока в руке жезл (нужен мощный жезл на урон молнии)'],
      levelingNotes: 'До взятия Arcane Archery бегайте с обычным колчаном — меняйте его на сильный Жезл молнии только в конце кампании.'
    },

    // 24. HUNTRESS — SPIRIT WALKER (Авторский S+)
    {
      id: 'huntress_spiritwalker_twister',
      classId: 'huntress',
      ascendancyId: 'spirit_walker',
      title: 'Смерч Азмери и Стая Духов',
      subtitle: 'Авторский S+: Двойные спутники (Trusted Kinship) + Стихийные Смерчи и Взрывное копьё',
      tier: 'S+',
      tags: ['Авторский', 'Гибрид', 'Быстрый фарм'],
      description: 'Уникальный синергичный билд Копейщицы-Странника: вы призываете сразу двух разных зверей-спутников через «Верное родство», поджигаете землю Взрывным копьём и запускаете десятки стихийных Смерчей.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'twister', role: 'Рикошетящие вихри', weaponSet: 'I', supports: ['scattershot', 'fork', 'persistence', 'martial_tempo', 'primal_armament'] },
          { gemId: 'explosive_spear', role: 'Подпитка огнём + АоЕ', weaponSet: 'I', supports: ['fire_infusion', 'magnified_effect', 'concentrated_effect', 'heft'] },
          { gemId: 'parry', role: 'Контратака', weaponSet: 'I', supports: ['overpower'] }
        ],
        spiritGems: [
          { gemId: 'combat_frenzy', supports: ['precision'] },
          { gemId: 'wind_dancer', supports: ['cannibalism'] },
          { gemId: 'herald_of_ash', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Взрывное копьё -> Смерч (Twister)', detail: 'Смерчи впитывают горящую землю и разлетаются огненными торнадо по всему коридору.' }
        ],
        boss: [
          { step: 1, skill: 'Взрывное копьё -> спам Смерчей', detail: 'Спутники Азмери отвлекают босса и баффают крит, пока смерчи кружат вокруг цели.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Крылатое копьё', affixes: ['+% Физический урон', '+Плоский стихийный урон', '+Скорость атаки и Крит'] },
        { slot: 'Вторая рука', item: 'Украшенный баклер', affixes: ['+Уклонение', '+Шанс блока', '+Здоровье'] },
        { slot: 'Шлем', item: 'Капюшон ловчего', affixes: ['+Здоровье', '+Уклонение', '+Резисты'] },
        { slot: 'Доспех', item: 'Куртка следопыта (+Дух для 2 спутников)', affixes: ['+Дух (50+)', '+1200+ Уклонения', '+Здоровье'] },
        { slot: 'Перчатки', item: 'Замшевые наручи', affixes: ['+Скорость атаки', '+Плоский урон огнём/молнией', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Сыромятные сапоги', affixes: ['+30% Скорость бега', '+Уклонение', '+Здоровье'] },
        { slot: 'Пояс', item: 'Практичный ремень', affixes: ['+Здоровье', '+Заряды оберегов', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с нефритом', affixes: ['+Дух (40+)', '+Уровень умений снарядов', '+Шанс крита'] },
        { slot: 'Кольца', item: 'Кольца с рубином / топазом', affixes: ['+Плоский урон к атакам', '+Здоровье', '+Резисты'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Анти-оглушение', 'Лечение'] }
      ],
      pros: ['Невероятно динамичный стиль с двумя спутниками и роем смерчей', 'Отличная зачистка закрытых карт за счёт рикошетов Смерча', 'Высокое уклонение и скользящий блок'],
      cons: ['Спутники требуют запаса Духа на броне и амулете'],
      levelingNotes: 'Взрывное копьё создаёт огненную зону, а Смерч, пролетая над ней, получает экстра-урон огнём — всегда бросайте их в паре.'
    },

    // 25. MONK — MARTIAL ARTIST (Авторский S+)
    {
      id: 'monk_martial_hollow_palm',
      classId: 'monk',
      ascendancyId: 'martial_artist',
      title: 'Пустая Ладонь и Каменный Кулак',
      subtitle: 'Авторский S+: Безоружный стиль (Hollow Palm) — скорость от Уклонения и крит от ЭЩ',
      tier: 'S+',
      tags: ['Авторский', 'Ближний бой', 'Быстрый фарм'],
      description: 'Идеальный рукопашный Монах без оружия: «Техника пустой ладони» превращает Уклонение вашей брони в сумасшедшую скорость атаки, а Энергощит — в базовый шанс крита для Раскатов грома и Колокола бури.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'tempest_flurry', role: 'Ураганная серия ударов', weaponSet: 'I', supports: ['martial_tempo', 'lightning_infusion', 'close_combat', 'ambush', 'innervate'] },
          { gemId: 'falling_thunder', role: 'Разряд зарядами (АоЕ + Босс)', weaponSet: 'I', supports: ['concentrated_effect', 'supercritical', 'primal_armament', 'electrocute'] },
          { gemId: 'tempest_bell', role: 'Ударный Колокол', weaponSet: 'I', supports: ['concentrated_effect', 'rage_sup', 'heft'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_thunder', supports: ['innervate'] },
          { gemId: 'combat_frenzy', supports: [] },
          { gemId: 'ghost_dance', supports: [] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Шквал бури -> Раскаты грома', detail: 'Набиваем заряды за долю секунды и сносим экран цепной молнией.' }
        ],
        boss: [
          { step: 1, skill: 'Колокол бури -> Шквал бури', detail: 'Безоружные удары бьют по 8–12 раз в секунду, превращая Колокол в пулемёт волн.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'ПУСТО (требуется для Пустой ладони!)', affixes: ['Слот должен быть пустым!'] },
        { slot: 'Вторая рука', item: 'ПУСТО (требуется для Пустой ладони!)', affixes: ['Слот должен быть пустым!'] },
        { slot: 'Шлем', item: 'Ухмыляющаяся маска (450+ ЭЩ)', affixes: ['+Макс. Энергощит (дает базовый крит!)', '+Уклонение', '+Резисты'] },
        { slot: 'Доспех', item: 'Вощёный плащ (Уклонение / ЭЩ)', affixes: ['+1400+ Уклонения и 400+ ЭЩ', '+Дух', '+Резисты'] },
        { slot: 'Перчатки', item: 'Обмотки из муслина (Уклонение / ЭЩ)', affixes: ['+Плоский урон молнией/физой', '+Скорость атаки', '+ЭЩ'] },
        { slot: 'Сапоги', item: 'Потёртые ботинки (Уклонение / ЭЩ)', affixes: ['+30% Скорость бега', '+Энергощит и Уклонение', '+Резисты'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Тонкий ремень', affixes: ['+Усиление колец', '+Энергощит', '+Резисты'] },
        { slot: 'Амулет', item: 'Астраментис (уник) / Амулет с лазуритом', affixes: ['+Уровень умений ближнего боя', '+% Энергощит', '+Дух'] },
        { slot: 'Кольца', item: 'Кольцо с топазом / Кольцо Разлома', affixes: ['+Высокий плоский урон молнией и физой к атакам', '+ЭЩ/Мана'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Восстановление маны', 'Анти-заморозка'] }
      ],
      pros: ['Не нужно искать дорогой боевой посох — урон скейлится от уровня камня и брони!', 'Сумасшедшая скорость атаки от Уклонения', 'Огромный базовый крит от Энергощита'],
      cons: ['Оба слота рук должны быть свободны, поэтому меньше слотов под статы с оружия'],
      levelingNotes: 'Пока качаетесь в 1–2 акте, берите обычный боевой посох; как только откроете Hollow Palm Technique и наденете броню с ЭЩ/Уклонением — снимайте оружие!'
    },

    // 26. SORCERESS — DISCIPLE OF VARASHTA (Авторский S+)
    {
      id: 'sorc_varashta_djinn_comet',
      classId: 'sorceress',
      ascendancyId: 'disciple_of_varashta',
      title: 'Песчаный Джинн и Чёрное Пламя',
      subtitle: 'Авторский S+: Завет чёрного пламени (100% Огонь в Хаос) + Янтарный шквал и Джинны Варашты',
      tier: 'S+',
      tags: ['Авторский', 'Хаос', 'Эндгейм'],
      description: 'Нестандартная и невероятно мощная сборка Чародейки: «Завет чёрного пламени» полностью переводит огненные чары и поджоги в чистый урон Хаосом, который усиливается печатями Джиннов и проклятием Отчаяние.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'ember_fusillade', role: 'Залп чёрного пламени', weaponSet: 'I', supports: ['arcane_tempo', 'scattershot', 'chaos_mastery', 'considered_casting', 'spell_echo'] },
          { gemId: 'flame_wall', role: 'Усиление углей', weaponSet: 'I', supports: ['persistence', 'magnified_effect'] },
          { gemId: 'despair', role: 'Проклятие (срез хаоса)', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'withering_presence', supports: ['persistence'] },
          { gemId: 'grim_feast', supports: ['clarity'] },
          { gemId: 'raging_spirits', supports: ['feeding_frenzy'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Стена пламени -> Янтарный шквал', detail: 'Рой парящих углей чёрного пламени самонаводится на врагов и поджигает их уроном хаоса.' }
        ],
        boss: [
          { step: 1, skill: 'Отчаяние + Стена пламени', detail: 'Режем сопротивление хаосу и накладываем Увядание аурой.' },
          { step: 2, skill: 'Янтарный шквал + Джинн Варашты', detail: 'Сильнейший хаос-поджог плавит босса без страха перед огненными резистами.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Увядший жезл (чары хаоса/огня)', affixes: ['+4–5 к уровню чар', '+% Урон хаосом / чарами', '+Скорость каста'] },
        { slot: 'Вторая рука', item: 'Кристальный фокус (350+ ЭЩ)', affixes: ['+Энергощит', '+Уровень чар', '+Мана'] },
        { slot: 'Шлем', item: 'Обруч с чётками', affixes: ['+350+ ЭЩ', '+Интеллект', '+Резисты'] },
        { slot: 'Доспех', item: 'Нечестивое облачение (ЭЩ)', affixes: ['+700+ ЭЩ', '+Дух (40+)', '+Резисты'] },
        { slot: 'Перчатки', item: 'Тёмные перчатки', affixes: ['+Энергощит', '+Скорость каста', '+Резисты'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Энергощит', '+Мана'] },
        { slot: 'Пояс', item: 'Тонкий ремень', affixes: ['+Энергощит', '+Мана', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+3 к уровню чар', '+% Энергощит', '+Дух'] },
        { slot: 'Кольца', item: 'Кольца с аметистом / рубином', affixes: ['+% Урон хаосом', '+Скорость сотворения', '+ЭЩ'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы маны и жизни + Каменный оберег', affixes: ['Анти-оглушение', 'Регенерация маны'] }
      ],
      pros: ['Игнорирует монстров с высоким сопротивлением огню за счёт конвертации в Хаос', 'Барьер Варашты + Мрачный пир дают огромную плотность ЭЩ', 'Самонаводящиеся угли очень удобны на картах'],
      cons: ['Пока не взят Завет чёрного пламени, используйте проклятие Горючесть вместо Отчаяния'],
      levelingNotes: 'До середины кампании играйте обычными огненными чарами, а при взятии Blackflame Covenant переключайте проклятие на Отчаяние (Despair).'
    },

    // 27. WITCH — BLOOD MAGE (Авторский S+)
    {
      id: 'witch_bloodmage_crimson_spark',
      classId: 'witch',
      ascendancyId: 'blood_mage',
      title: 'Багровая Искра и Бесконечная Кровь',
      subtitle: 'Авторский S+: 15% базовый крит чар + Сверхлечение до 7000+ ХП + Cast on Crit Комета',
      tier: 'S+',
      tags: ['Авторский', 'Эндгейм', 'Босс-киллер'],
      description: 'Апогей скейлинга Мага крови: базовая вероятность крита чар поднимается до 15%, крит-множитель растёт от максимума здоровья, а критическая Искра мгновенно обрушивает на боссов Кометы через Cast on Crit.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'spark', role: 'Критический спам-кристалл', weaponSet: 'I', supports: ['arcane_tempo', 'pierce', 'supercritical', 'spell_echo', 'inspiration'] },
          { gemId: 'comet', role: 'Внутрь Cast on Crit', weaponSet: 'I', supports: ['concentrated_effect', 'cold_mastery', 'biting_frost'] },
          { gemId: 'conductivity', role: 'Проклятие молнии', weaponSet: 'I', supports: ['magnified_effect', 'persistence'] }
        ],
        spiritGems: [
          { gemId: 'cast_on_crit', supports: ['clarity'] },
          { gemId: 'grim_feast', supports: ['vitality'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Искра (Spark)', detail: 'Каждый крит Искры подбирает кровавые сферы (удвоение HP) и запускает авто-Кометы.' }
        ],
        boss: [
          { step: 1, skill: 'Проводимость -> Искра', detail: 'При 80%+ шансе крита Cast on Crit сбрасывает 2–3 Кометы каждую секунду прямо на босса.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Переливающий жезл (крит чар)', affixes: ['+4–5 к уровню чар молнии', '+100%+ Шанс крита чар', '+Скорость каста'] },
        { slot: 'Вторая рука', item: 'Кристальный фокус (крит + ХП/ЭЩ)', affixes: ['+Макс. здоровье / ЭЩ', '+Шанс крита чар', '+Уровень чар'] },
        { slot: 'Шлем', item: 'Обруч с чётками', affixes: ['+Макс. здоровье', '+ЭЩ (конвертится в ХП!)', '+Шанс крита'] },
        { slot: 'Доспех', item: 'Сердце Каома (уник) / высокий ЭЩ', affixes: ['+1000 к здоровью (или 800+ ЭЩ под Crimson Power!)', '+Дух (60+)', '+Здоровье'] },
        { slot: 'Перчатки', item: 'Виртуозность Малигаро (уник)', affixes: ['+Крит. урон 250%', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Сапоги', item: 'Шёлковые тапочки', affixes: ['+30% Скорость бега', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Находчивость (уник) / Тяжёлый ремень', affixes: ['+Макс. здоровье', '+Сила', '+Резисты'] },
        { slot: 'Амулет', item: 'Алый амулет', affixes: ['+3 к уровню всех чар', '+Дух', '+Макс. здоровье'] },
        { slot: 'Кольца', item: 'Кольцо Разлома / Кольцо с сапфиром', affixes: ['+Скорость сотворения', '+Макс. здоровье', '+Мана/Реген'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Защита от оглушения', 'Моментальное лечение'] }
      ],
      pros: ['Огромный пул здоровья (6000–8000 HP со сверхлечением) без проблем с хаосом', 'Постоянный похититель жизни от чар (Vitality Siphon)', 'Бешеный ДПС в эндгейме за счёт скейла крита от ХП'],
      cons: ['Первые 2 испытания Восхождения даются тяжелее, пока не взято похищение ХП'],
      levelingNotes: 'В 1–2 акте не берите первую пассивку Мага крови раньше времени — подождите, пока откроете сразу 2-е очко (Vitality Siphon) для похищения здоровья!'
    },

    // 28. DRUID — SHAMAN (Авторский S+)
    {
      id: 'druid_shaman_lord_of_wilds',
      classId: 'druid',
      ascendancyId: 'shaman',
      title: 'Повелитель Дебрей и Магма-Шторм',
      subtitle: 'Авторский S+: Талисман + Скипетр одновременно (Lord of the Wilds) + Wildsurge бури',
      tier: 'S+',
      tags: ['Авторский', 'Гибрид', 'Босс-киллер'],
      description: 'Идеальный Друид-гибрид: ключевой талант «Повелитель дебрей» разрешает держать Скипетр прямо вместе с Талисманом зверя, давая Дух и ауры для бурь Wildsurge, а каждый слэм Медведя взрывает Вулкан.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'furious_slam', role: 'Сокрушитель Медведя', weaponSet: 'I', supports: ['fist_of_war', 'aftershock', 'fire_infusion', 'heft', 'rage_sup'] },
          { gemId: 'volcano', role: 'Вулкан (+50% от Wildsurge!)', weaponSet: 'I', supports: ['magnified_effect', 'fire_mastery', 'concentrated_effect', 'persistence'] },
          { gemId: 'lightning_storm', role: 'Гроза', weaponSet: 'I', supports: ['lightning_mastery', 'supercritical', 'arcane_tempo'] }
        ],
        spiritGems: [
          { gemId: 'herald_of_ash', supports: ['magnified_effect'] },
          { gemId: 'scavenged_plating', supports: ['vitality'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Яростный удар (Furious Slam)', detail: 'Разносит пачки в облике медведя под постоянной регенерацией Ярости.' }
        ],
        boss: [
          { step: 1, skill: 'Вулкан + Гроза', detail: 'Выставляем усиленные на +50% урона штормы (Wildsurge) прямо под боссом.' },
          { step: 2, skill: 'Яростный удар', detail: 'Провоцирует выбросы магмы из Вулкана с каждым ударом лап.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Первобытный талисман', affixes: ['+% Физ. урон', '+Плоский огонь/физа', '+Уровень умений формы/природы'] },
        { slot: 'Вторая рука', item: 'Гремящий скипетр (через Lord of the Wilds!)', affixes: ['+140+ Духа', '+% Урон союзников/стихий', '+Мана и Интеллект'] },
        { slot: 'Шлем', item: 'Корона мученика (Броня / ЭЩ)', affixes: ['+Здоровье', '+ЭЩ и Броня', '+Резисты'] },
        { slot: 'Доспех', item: 'Жертвенная мантия (Броня / ЭЩ)', affixes: ['+Броня и ЭЩ', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Перчатки', item: 'Двухслойные перчатки', affixes: ['+Плоский урон к атакам', '+Скорость атаки', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Ватные сапоги', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с янтарём', affixes: ['+Уровень умений природы/огня', '+Дух', '+Здоровье'] },
        { slot: 'Кольца', item: 'Кольца с рубином', affixes: ['+Урон огнём', '+Здоровье', '+Сила/Инт'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Анти-оглушение', 'Лечение'] }
      ],
      pros: ['Не нужно свапать оружие: Талисман и Скипетр активны всегда одновременно', '+50% больше урона природными чарами за полцены маны', 'Огромная плотность и урон по боссам'],
      cons: ['Требует хорошего редкого Скипетра с высоким Духом, чтобы покрыть штраф 50% less Spirit'],
      levelingNotes: 'Подберите Скипетр на 150+ Духа перед тем как брать Lord of the Wilds.'
    },

    // 29. DUELIST — MASTER AT ARMS (Авторский S+)
    {
      id: 'duelist_master_cyclone_crit',
      classId: 'duelist',
      ascendancyId: 'master_at_arms',
      title: 'Стальной Вихрь и Жатва Крови',
      subtitle: 'Авторский S+: Непрерывный Вихрь с Vaal Pact + Потрошение (Eviscerate) с усиленным кровотоком',
      tier: 'S+',
      tags: ['Авторский', 'Быстрый фарм', 'Ближний бой'],
      description: 'Идеальный Дуэлянт формата «Крутись и побеждай»: Вихрь зачищает карты без единой остановки под мгновенным отжором от Соглашения с ваал, а Потрошение накладывает усиленное кровотечение Багровым натиском.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'cyclone', role: 'Непрерывная зачистка', weaponSet: 'I', supports: ['martial_tempo', 'magnified_effect', 'brutality', 'heft', 'rage_sup'] },
          { gemId: 'eviscerate', role: 'Казнь босса кровотоком', weaponSet: 'I', supports: ['concentrated_effect', 'brutality', 'heft', 'supercritical', 'close_combat'] },
          { gemId: 'whirling_slash', role: 'Рывок и усиление', weaponSet: 'I', supports: ['martial_tempo', 'overpower'] }
        ],
        spiritGems: [
          { gemId: 'wind_dancer', supports: ['cannibalism'] },
          { gemId: 'scavenged_plating', supports: ['vitality'] }
        ]
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Вихрь (Cyclone)', detail: 'Зажимаем одну кнопку и ведём курсор сквозь всю карту — все монстры падают в движении.' }
        ],
        boss: [
          { step: 1, skill: 'Вихрь -> Потрошение (Eviscerate)', detail: 'Набираем стаки Ярости Вихрём и бьём усиленным Потрошением под Багровым натиском.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Изысканный клинок (двуручный меч)', affixes: ['+% Физический урон (180%+)', '+Плоский физ. урон', '+Скорость атаки и Крит'] },
        { slot: 'Вторая рука', item: 'Двуручный меч (слот занят)', affixes: ['—'] },
        { slot: 'Шлем', item: 'Большой шлем элиты (Броня / Уклонение)', affixes: ['+Макс. здоровье', '+Меткость', '+Резисты'] },
        { slot: 'Доспех', item: 'Рыцарский доспех (Броня / Уклонение)', affixes: ['+1400+ Брони/Уклонения', '+Макс. здоровье', '+Дух'] },
        { slot: 'Перчатки', item: 'Пластинчатые перчатки', affixes: ['+Похищение здоровья (Life Leech)', '+Скорость атаки', '+Плоский физ. урон'] },
        { slot: 'Сапоги', item: 'Кольчужные сабатоны', affixes: ['+30% Скорость бега', '+Здоровье', '+Резисты'] },
        { slot: 'Пояс', item: 'Тяжёлый ремень', affixes: ['+Сила', '+Макс. здоровье', '+Резисты'] },
        { slot: 'Амулет', item: 'Амулет с нефритом / янтарём', affixes: ['+Уровень умений ближнего боя', '+Крит. урон', '+Дух'] },
        { slot: 'Кольца', item: 'Железное кольцо / Кольцо Разлома', affixes: ['+Плоский физ. урон', '+Похищение здоровья/маны', '+Здоровье'] },
        { slot: 'Флаконы и Обереги', item: 'Совершенный флакон жизни + Каменный оберег', affixes: ['Анти-оглушение', 'Усиление отжора'] }
      ],
      pros: ['Непрерывный отжор HP от каждого удара через Vaal Pact', 'Комфортная 1-кнопочная зачистка карт на ходу', 'Мощный кровоток по пинакл-боссам'],
      cons: ['С Vaal Pact флаконы здоровья не лечат — весь отхил идёт через похищение в бою'],
      levelingNotes: 'Обязательно найдите свойство «Похищение здоровья от физических атак» (Life Leech) на перчатках или кольце, прежде чем брать Vaal Pact!'
    },

    // 30. SHADOW — INFILTRATOR (Авторский S+)
    {
      id: 'shadow_infiltrator_nightguard',
      classId: 'shadow',
      ascendancyId: 'infiltrator',
      title: 'Повелитель Теней и Ночной Барьер',
      subtitle: 'Авторский S+: Щит Nightguard (Embrace the Night) + Порыв клинков и Засада',
      tier: 'S+',
      tags: ['Авторский', 'Босс-киллер', 'Ближний бой'],
      description: 'Идеальный гибрид скорости и живучести Тени: «Объятия ночи» создают поглощающий щит Nightguard (1000+ ед.), «Остановка сердца» режет урон по времени на 50%, а Порыв клинков под критами сбривает боссов за секунды.',
      ascendancyOrder: [],
      stages: {
        acts: { label: 'Акты 1–3', levelRange: 'Ур. 1–45', nodes: [], pointers: [] },
        cruel: { label: 'Жестокий', levelRange: 'Ур. 46–68', nodes: [], pointers: [] },
        endgame: { label: 'Эндгейм', levelRange: 'Ур. 69–95', nodes: [], pointers: [] }
      },
      skills: {
        active: [
          { gemId: 'blade_flurry', role: 'Основная атака (6 стадий)', weaponSet: 'I', supports: ['martial_tempo', 'supercritical', 'ambush', 'close_combat', 'deadly_poison'] },
          { gemId: 'ambush_strike', role: 'Мгновенный блинк + Крит', weaponSet: 'I', supports: ['supercritical', 'chaos_mastery', 'bursting_plague'] },
          { gemId: 'venom_gyre', role: 'Дальняя зачистка', weaponSet: 'I', supports: ['fork', 'martial_tempo', 'deadly_poison'] }
        ],
        spiritGems: []
      },
      rotation: {
        clear: [
          { step: 1, skill: 'Круг яда -> Засада', detail: 'Мгновенно прыгаем между пачками, взрывая отравленных врагов.' }
        ],
        boss: [
          { step: 1, skill: 'Засада -> Порыв клинков', detail: 'Ловим крит-окно и заряжаем все 6 стадий Порыва клинков под прикрытием щита Nightguard.' }
        ]
      },
      gear: [
        { slot: 'Оружие', item: 'Кинжал императора (крит + хаос)', affixes: ['+Шанс крита (10%+)', '+Плоский урон хаосом/физой', '+Скорость атаки'] },
        { slot: 'Вторая рука', item: 'Второй Кинжал императора', affixes: ['+Крит. множитель', '+Скорость атаки', '+Похищение маны'] },
        { slot: 'Шлем', item: 'Ухмыляющаяся маска (Уклонение / ЭЩ)', affixes: ['+Энергощит и Уклонение', '+Шанс крита', '+Резисты'] },
        { slot: 'Доспех', item: 'Вощёный плащ (Уклонение / ЭЩ)', affixes: ['+Уклонение и ЭЩ', '+Макс. здоровье', '+Резисты (Дух не нужен!)'] },
        { slot: 'Перчатки', item: 'Обмотки из муслина', affixes: ['+Скорость атаки', '+Крит. урон', '+Здоровье'] },
        { slot: 'Сапоги', item: 'Потёртые ботинки', affixes: ['+30% Скорость бега', '+Уклонение', '+Резисты'] },
        { slot: 'Пояс', item: 'Практичный ремень', affixes: ['+Здоровье', '+Резист к хаосу', '+Ловкость'] },
        { slot: 'Амулет', item: 'Амулет с лазуритом', affixes: ['+Шанс крита и Множитель', '+Уровень умений ближнего боя', '+Здоровье'] },
        { slot: 'Кольца', item: 'Кольца с аметистом', affixes: ['+Плоский урон хаосом/физой', '+Меткость', '+Здоровье'] },
        { slot: 'Флаконы и Обереги', item: 'Флаконы жизни и маны + Тающий оберег', affixes: ['Анти-заморозка', 'Восстановление маны'] }
      ],
      pros: ['Не нужно искать Дух на вещах — Embrace the Night даёт щит Nightguard без Духа', 'Режет DoT-урон на 50% за счёт Heartstopper', 'Огромный крит-урон по одиночным целям'],
      cons: ['Требует понимания позиционирования при поддержании Шквала клинков'],
      levelingNotes: 'До взятия Embrace the Night используйте обычные ауры Духа (Призрачный танец и Танцующий с ветром), затем смело меняйте шмот на чистый урон и ЭЩ/Уклонение.'
    }
  ];

  // Hydrate all 30 builds with verified real PoE 2 (1.0) connected paths, Ascendancy allocations & default jewels
  const realPaths = window.POE2.REAL_BUILD_PATHS || {};
  window.POE2.BUILDS.forEach((b) => {
    const rp = realPaths[b.id];
    if (!rp) return;
    if (rp.stages) {
      ['acts', 'cruel', 'endgame'].forEach((sk) => {
        if (rp.stages[sk] && b.stages[sk]) {
          b.stages[sk].nodes = rp.stages[sk].nodes.slice();
          b.stages[sk].pointers = rp.stages[sk].pointers.slice();
        }
      });
    }
    if (Array.isArray(rp.ascAllocated)) {
      b.ascAllocated = rp.ascAllocated.slice();
    }
    if (Array.isArray(rp.ascOrder)) {
      b.ascendancyOrder = rp.ascOrder.slice();
    }
    if (rp.defaultJewels && typeof rp.defaultJewels === 'object') {
      b.defaultJewels = { ...rp.defaultJewels };
    }
  });
})();

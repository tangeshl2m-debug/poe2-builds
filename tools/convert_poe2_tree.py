import json
import math
import os
import re
from collections import deque
from parse_lua import LuaParser, LUA_PATH

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "data"))

CLASS_START_MAP = {
    'warrior': ('Warrior', '47175'),
    'mercenary': ('Mercenary', '50986'),
    'duelist': ('Duelist', '50986'),
    'ranger': ('Ranger', '50459'),
    'huntress': ('Huntress', '50459'),
    'monk': ('Monk', '44683'),
    'shadow': ('Shadow', '44683'),
    'sorceress': ('Sorceress', '54447'),
    'witch': ('Witch', '54447'),
    'druid': ('Druid', '61525'),
}

# Build definitions: target Keystones (exact names) + keyword rules for Notables per stage
BUILD_SPECS = {
    'warrior_titan_hammer': {
        'classId': 'warrior',
        'ascReal': 'Titan',
        'acts': {
            'keywords': ['slam', 'two handed', 'mace', 'stun', 'armour', 'life'],
            'count': 3,
            'max_dist': 4500,
            'pointers_ru': [
                ('Старт Воина и урон булавами', 'От старта Воина идём в ближайшие кластеры на урон двуручным оружием и оглушение.'),
                ('Броня и максимум здоровья', 'Добираем узлы брони и здоровья, чтобы уверенно танковать боссов 1–3 актов.'),
                ('Мощь слэмов', 'Берём значимые пассивки на урон слэмов и область поражения.')
            ]
        },
        'cruel': {
            'keystones': ["Giant's Blood"],
            'keywords': ['slam', 'two handed', 'aftershock', 'stun', 'armour'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ("Кровь великана (Giant's Blood)", 'Главный ключевой талант Титана: позволяет держать двуручную булаву в одной руке и тяжёлый щит во второй!')
            ]
        },
        'endgame': {
            'keystones': ['Resolute Technique'],
            'keywords': ['stun', 'block', 'armour', 'life', 'attack damage'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Непреклонный дух (Resolute Technique)', 'Гарантированное 100% попадание ударами без вложений в Меткость.')
            ]
        }
    },
    'warrior_smith_fire': {
        'classId': 'warrior',
        'ascReal': 'Smith of Kitava',
        'acts': {
            'keywords': ['fire', 'armour', 'ignite', 'slam', 'life'],
            'count': 3,
            'max_dist': 4800,
            'pointers_ru': [
                ('Огонь и броня кузни', 'Забираем ранние узлы на урон огнём и броню — Кузнец Китавы масштабирует урон от брони.'),
                ('Щит и живучесть', 'Укрепляем защиту щитом и сопротивлениями.')
            ]
        },
        'cruel': {
            'keystones': ['Avatar of Fire'],
            'keywords': ['fire', 'block', 'shield', 'armour'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Аватар огня (Avatar of Fire)', 'Конвертирует 75% физического урона слэмов в чистый Огонь.')
            ]
        },
        'endgame': {
            'keystones': ['Unwavering Stance'],
            'keywords': ['fire penetration', 'ignite', 'maximum fire', 'armour'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Незыблемая стойка (Unwavering Stance)', 'Полный иммунитет к оглушению в эндгейме и максимальная броня.')
            ]
        }
    },
    'merc_witchhunter_galvanic': {
        'classId': 'mercenary',
        'ascReal': 'Witchhunter',
        'acts': {
            'keywords': ['crossbow', 'reload', 'projectile', 'attack speed', 'evasion'],
            'count': 3,
            'max_dist': 5000,
            'pointers_ru': [
                ('Мастерство арбалета и перезарядка', 'Снижаем задержку перезарядки болтов и разгоняем урон снарядами.'),
                ('Защита Наёмника', 'Добираем уклонение и броню для работы Sorcery Ward.')
            ]
        },
        'cruel': {
            'keystones': [],
            'keywords': ['lightning', 'shock', 'crossbow', 'projectile', 'elemental'],
            'count': 4,
            'max_dist': 8500,
            'pointers_ru': [
                ('Шок и урон молнией', 'Усиливаем Гальванические осколки и Шоковые патроны.')
            ]
        },
        'endgame': {
            'keystones': ['Iron Reflexes'],
            'keywords': ['critical', 'lightning', 'penetration', 'armour'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Стальные рефлексы (Iron Reflexes)', 'Переводим всё уклонение в броню для надёжной защиты на картах Т15+.')
            ]
        }
    },
    'merc_gemling_grenades': {
        'classId': 'mercenary',
        'ascReal': 'Gemling Legionnaire',
        'acts': {
            'keywords': ['grenade', 'area', 'fire', 'cooldown', 'projectile'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Гренадер и область поражения', 'Берём дополнительные снаряды гранат и скорость их перезарядки.'),
                ('Урон по области', 'Увеличиваем радиус детонации газовых и разрывных гранат.')
            ]
        },
        'cruel': {
            'keystones': ['Avatar of Fire'],
            'keywords': ['fire', 'ignite', 'area', 'armour'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Аватар огня (Avatar of Fire)', 'Максимизируем огненный урон при взрыве газовых облаков.')
            ]
        },
        'endgame': {
            'keystones': [],
            'keywords': ['attribute', 'life', 'fire', 'area', 'crossbow'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Скейл атрибутов и эндгейм-урон', 'Раскрываем пассивки Легионера самоцветов на удвоение бонусов характеристик.')
            ]
        }
    },
    'duelist_master_whirlwind': {
        'classId': 'duelist',
        'ascReal': 'Master at Arms',
        'acts': {
            'keywords': ['sword', 'axe', 'attack speed', 'melee', 'physical', 'bleed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Скорость клинка Дуэлянта', 'Берём узлы на скорость атаки и физический урон ближнего боя.'),
                ('Мобильность и уклонение', 'Защита от атак в движении через уклонение и броню.')
            ]
        },
        'cruel': {
            'keystones': ['Crimson Assault'],
            'keywords': ['bleed', 'critical', 'sword', 'attack'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Багровый натиск (Crimson Assault)', 'Мощные стаки кровотечения и взрывной урон в ближнем бою.')
            ]
        },
        'endgame': {
            'keystones': ['Unwavering Stance'],
            'keywords': ['leech', 'critical', 'melee', 'armour', 'evasion'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Незыблемая стойка (Unwavering Stance)', 'Не позволяет прервать вихрь атак оглушением на боссах.')
            ]
        }
    },
    'duelist_knight_parry': {
        'classId': 'duelist',
        'ascReal': 'Knight',
        'acts': {
            'keywords': ['block', 'shield', 'armour', 'melee', 'life'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Стойка Рыцаря и щит', 'Повышаем шанс блока и броню со старта Дуэлянта.'),
                ('Физический урон', 'Усиливаем удары одноручным оружием и контратаки.')
            ]
        },
        'cruel': {
            'keystones': ['Glancing Blows'],
            'keywords': ['block', 'armour', 'stun', 'melee'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Скользящие удары (Glancing Blows)', 'Удваиваем шанс блока ради постоянного срабатывания контратак.')
            ]
        },
        'endgame': {
            'keystones': ['Resolute Technique'],
            'keywords': ['armour', 'block', 'life', 'physical'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Непреклонный дух (Resolute Technique)', 'Стабильные попадания без промахов в плотном бою.')
            ]
        }
    },
    'ranger_deadeye_lightning': {
        'classId': 'ranger',
        'ascReal': 'Deadeye',
        'acts': {
            'keywords': ['bow', 'projectile', 'lightning', 'attack speed', 'evasion'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Быстрая тетива и снаряды', 'Разгоняем скорость атаки луком, скорость бега и урон снарядами.'),
                ('Уклонение Охотницы', 'Ранняя защита через уклонение и скорость передвижения.')
            ]
        },
        'cruel': {
            'keystones': [],
            'keywords': ['lightning', 'shock', 'critical', 'bow', 'quiver'],
            'count': 4,
            'max_dist': 8500,
            'pointers_ru': [
                ('Мастерство Громоотвода и критов', 'Усиливаем цепные разряды и бонусы колчана.')
            ]
        },
        'endgame': {
            'keystones': ['Glancing Blows'],
            'keywords': ['critical', 'evasion', 'lightning', 'projectile'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Скользящие удары (Glancing Blows)', 'Усиливает уклонение и защиту на эндгейм-картах Т15+.')
            ]
        }
    },
    'ranger_pathfinder_poison': {
        'classId': 'ranger',
        'ascReal': 'Pathfinder',
        'acts': {
            'keywords': ['poison', 'chaos', 'ailment', 'bow', 'flask'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Токсичные наконечники и яд', 'Берём стаки яда, длительность отравления и бонусы к флаконам.'),
                ('Скорость и уклонение', 'Комфортный кайтинг без потери темпа.')
            ]
        },
        'cruel': {
            'keystones': [],
            'keywords': ['poison', 'chaos', 'damaging ailment', 'flask', 'evasion'],
            'count': 4,
            'max_dist': 8500,
            'pointers_ru': [
                ('Чумная жатва и коррозия', 'Усиливаем урон ядом и срез брони врагов.')
            ]
        },
        'endgame': {
            'keystones': ['Oasis'],
            'keywords': ['poison', 'chaos', 'evasion', 'movement'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Оазис (Oasis) / Эндгейм-токсины', 'Максимизируем регенерацию от флаконов и силу яда.')
            ]
        }
    },
    'huntress_amazon_spear': {
        'classId': 'huntress',
        'ascReal': 'Amazon',
        'acts': {
            'keywords': ['spear', 'accuracy', 'critical', 'lightning', 'attack speed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Точность Амазонки и копьё', 'Берём меткость и крит — восхождение превращает избыточную меткость в крит-шанс!'),
                ('Стихийный урон копья', 'Усиливаем Копьё молнии и Штормовую пику.')
            ]
        },
        'cruel': {
            'keystones': [],
            'keywords': ['critical', 'lightning', 'accuracy', 'spear', 'evasion'],
            'count': 4,
            'max_dist': 8500,
            'pointers_ru': [
                ('Критический удар и молния', 'Выводим шанс крита к 80%+ через кластеры меткости.')
            ]
        },
        'endgame': {
            'keystones': ['Arcane Archery'],
            'keywords': ['critical', 'shock', 'evasion', 'projectile'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Тайная стрельба / Финал Амазонки', 'Максимизирует стихийный урон и криты копья и снарядов.')
            ]
        }
    },
    'huntress_ritualist_bleed': {
        'classId': 'huntress',
        'ascReal': 'Ritualist',
        'acts': {
            'keywords': ['bleed', 'spear', 'physical', 'melee', 'evasion'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Рассечение и кровотечение', 'Набираем силу кровотечения и физ. урон копьём со старта.'),
                ('Баклер и уклонение', 'Безопасная игра на ближней дистанции.')
            ]
        },
        'cruel': {
            'keystones': ['Crimson Assault'],
            'keywords': ['bleed', 'aggravate', 'physical', 'spear'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Багровый натиск (Crimson Assault)', 'Ускоряет тики кровотечения и усиливает Кровавую охоту.')
            ]
        },
        'endgame': {
            'keystones': ['Iron Reflexes'],
            'keywords': ['bleed', 'critical', 'ailment', 'life'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Усиление кровотечения и защита', 'Максимум физического DoT и выживаемости в эндгейме.')
            ]
        }
    },
    'monk_invoker_ice_bell': {
        'classId': 'monk',
        'ascReal': 'Invoker',
        'acts': {
            'keywords': ['quarterstaff', 'cold', 'freeze', 'attack speed', 'evasion', 'energy shield'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Мастерство боевого посоха', 'Ускоряем серию Ледяного удара и усиливаем заморозку.'),
                ('ЭЩ и уклонение Монаха', 'База для восхождения «Душа ветра» (даёт бесплатный Дух).')
            ]
        },
        'cruel': {
            'keystones': ['Resonance'],
            'keywords': ['critical', 'cold', 'lightning', 'elemental', 'energy shield'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Резонанс (Resonance)', 'Превращает заряды безумия в Заряды энергии для Заряженного посоха!')
            ]
        },
        'endgame': {
            'keystones': ['Chaos Inoculation'],
            'keywords': ['energy shield', 'critical', 'evasion', 'spirit'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Иммунитет к хаосу (Chaos Inoculation)', 'Переход в полный Энергощит в эндгейме с иммунитетом к хаосу и яду.')
            ]
        }
    },
    'monk_chayula_chaos': {
        'classId': 'monk',
        'ascReal': 'Acolyte of Chayula',
        'acts': {
            'keywords': ['chaos', 'quarterstaff', 'energy shield', 'mana', 'attack speed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Путь Чаюлы и посох', 'Собираем урон хаосом, энергощит и похищение маны.'),
                ('Гибридная защита', 'Наращиваем пул Энергощита и уклонения.')
            ]
        },
        'cruel': {
            'keystones': ['Eternal Youth'],
            'keywords': ['chaos', 'energy shield', 'leech', 'attack'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Вечная молодость (Eternal Youth)', 'Позволяет флаконам мгновенно восстанавливать Энергощит.')
            ]
        },
        'endgame': {
            'keystones': ['Chaos Inoculation'],
            'keywords': ['chaos', 'energy shield', 'evasion', 'critical'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Иммунитет к хаосу (Chaos Inoculation)', 'Вкупе с покровом Тьмы даёт огромную выживаемость.')
            ]
        }
    },
    'shadow_assassin_crit': {
        'classId': 'shadow',
        'ascReal': 'Assassin',
        'acts': {
            'keywords': ['critical', 'dagger', 'claw', 'poison', 'evasion', 'attack speed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Критический удар Тени', 'Со старта забираем шанс и множитель критического удара.'),
                ('Смертельные токсины', 'Усиливаем отравленные клинки и уклонение.')
            ]
        },
        'cruel': {
            'keystones': ['Heartstopper'],
            'keywords': ['critical', 'chaos', 'evasion', 'energy shield'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Остановка сердца / Крит-урон', 'Максимизируем крит-мультипликатор и живучесть Тени.')
            ]
        },
        'endgame': {
            'keystones': ['Embrace the Night'],
            'keywords': ['critical', 'poison', 'evasion', 'attack'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Объятия ночи (Embrace the Night)', 'Мощный защитный барьер Тени для эндгейма.')
            ]
        }
    },
    'shadow_infiltrator_traps': {
        'classId': 'shadow',
        'ascReal': 'Infiltrator',
        'acts': {
            'keywords': ['trap', 'mine', 'lightning', 'cold', 'energy shield', 'spell'],
            'count': 3,
            'max_dist': 5400,
            'pointers_ru': [
                ('Мастерство ловушек и мин', 'Берём скорость броска ловушек и урон по области.'),
                ('Энергощит и уклонение', 'Безопасная дистанционная игра.')
            ]
        },
        'cruel': {
            'keystones': ['Chaos Inoculation'],
            'keywords': ['trap', 'critical', 'energy shield', 'elemental'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Иммунитет к хаосу (CI)', 'Стабильный пул Энергощита для эндгейма.')
            ]
        },
        'endgame': {
            'keystones': [],
            'keywords': ['trap', 'critical', 'mana', 'energy shield'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Взрывные ловушки эндгейма', 'Добиваем кап крит-шанса и перезарядку ловушек.')
            ]
        }
    },
    'sorc_stormweaver_archmage': {
        'classId': 'sorceress',
        'ascReal': 'Stormweaver',
        'acts': {
            'keywords': ['lightning', 'spell', 'cast speed', 'mana', 'energy shield'],
            'count': 3,
            'max_dist': 5000,
            'pointers_ru': [
                ('Молния и скорость сотворения', 'С самого старта берём урон чарами, молнией и максимум маны.'),
                ('Регенерация маны', 'Готовим мана-пул к включению Архимага.')
            ]
        },
        'cruel': {
            'keystones': ['Eldritch Battery'],
            'keywords': ['mana', 'lightning', 'shock', 'cast speed'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Потусторонняя батарея (Eldritch Battery)', 'Конвертирует весь ваш Энергощит в Ману — резко взрывает урон Искры от Архимага!')
            ]
        },
        'endgame': {
            'keystones': ['Mind Over Matter'],
            'keywords': ['mana', 'intelligence', 'lightning', 'critical'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Разум превыше материи (Mind Over Matter)', 'Теперь огромная полоска Маны (5000+) принимает весь урон вместо здоровья!')
            ]
        }
    },
    'sorc_chronomancer_comet': {
        'classId': 'sorceress',
        'ascReal': 'Chronomancer',
        'acts': {
            'keywords': ['cold', 'freeze', 'spell', 'cast speed', 'energy shield'],
            'count': 3,
            'max_dist': 5000,
            'pointers_ru': [
                ('Магия холода и заморозка', 'Собираем шанс заморозки и урон чарами холода.'),
                ('Энергощит и мана', 'Комфортный кастинг в кампании.')
            ]
        },
        'cruel': {
            'keystones': ['Mind Over Matter'],
            'keywords': ['cold', 'critical', 'area', 'cooldown', 'mana'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Разум превыше материи (MoM)', 'Двойная защита через Ману и Энергощит.')
            ]
        },
        'endgame': {
            'keystones': ['Pain Attunement'],
            'keywords': ['cold', 'critical', 'energy shield', 'cast speed'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Обострение боли / Бёрст Кометы', 'Огромный критический урон падающих Комет.')
            ]
        }
    },
    'witch_infernalist_minions': {
        'classId': 'witch',
        'ascReal': 'Infernalist',
        'acts': {
            'keywords': ['minion', 'spirit', 'revive', 'energy shield', 'fire'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Армия миньонов со старта', 'Берём урон, здоровье и скорость воскрешения миньонов.'),
                ('Энергощит для договора Бейдат', 'Компенсируем резервацию здоровья большим ЭЩ.')
            ]
        },
        'cruel': {
            'keystones': ['Zealot\'s Oath', 'Necromantic Talisman'],
            'keywords': ['minion', 'fire', 'energy shield', 'spirit'],
            'count': 3,
            'max_dist': 9000,
            'pointers_ru': [
                ('Некромантический талисман / Обет фанатика', 'Усиливаем армию скелетов и регенерацию ЭЩ.')
            ]
        },
        'endgame': {
            'keystones': ['Pain Attunement'],
            'keywords': ['minion', 'energy shield', 'curse', 'fire'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Усиление армии в эндгейме', 'Добираем все оставшиеся кластеры миньонов и энергощита.')
            ]
        }
    },
    'witch_lich_ed_contagion': {
        'classId': 'witch',
        'ascReal': 'Lich',
        'acts': {
            'keywords': ['chaos', 'curse', 'spell', 'energy shield', 'duration'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Урон хаосом и проклятия', 'Качаем Похищение сущности, Инфекцию и длительность эффектов.'),
                ('Слой Энергощита', 'Основа защиты бессмертного Лича.')
            ]
        },
        'cruel': {
            'keystones': ['Whispers of Doom'],
            'keywords': ['chaos', 'curse', 'energy shield', 'cast speed'],
            'count': 3,
            'max_dist': 9000,
            'pointers_ru': [
                ('Шёпот рока (Whispers of Doom)', 'Позволяет накладывать дополнительное проклятие для взрывов Лича!')
            ]
        },
        'endgame': {
            'keystones': ['Chaos Inoculation'],
            'keywords': ['chaos', 'energy shield', 'wither', 'spell'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Иммунитет к хаосу (Chaos Inoculation)', 'Вкупе с пассивкой Лича «Вечная жизнь» даёт неуязвимость пока есть ЭЩ.')
            ]
        }
    },
    'druid_shaman_volcano_bear': {
        'classId': 'druid',
        'ascReal': 'Shaman',
        'acts': {
            'keywords': ['shapeshift', 'rage', 'fire', 'slam', 'armour', 'life'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Облик зверя и Ярость', 'Собираем бонусы к трансформации, Ярости (Rage) и слэмам.'),
                ('Здоровье и броня', 'Плотная гибридная защита Друида.')
            ]
        },
        'cruel': {
            'keystones': ['Primal Hunger'],
            'keywords': ['fire', 'area', 'rage', 'spell', 'armour'],
            'count': 3,
            'max_dist': 11000,
            'pointers_ru': [
                ('Первобытный голод (Primal Hunger)', 'Удваивает максимум Ярости для сокрушительных атак Медведя.')
            ]
        },
        'endgame': {
            'keystones': ['Zealot\'s Oath'],
            'keywords': ['fire', 'elemental', 'energy shield', 'armour'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Обет фанатика (Zealot\'s Oath)', 'Регенерация здоровья поддерживает ваш Энергощит в гуще боя.')
            ]
        }
    },
    'druid_oracle_tornado': {
        'classId': 'druid',
        'ascReal': 'Oracle',
        'acts': {
            'keywords': ['spell', 'lightning', 'elemental', 'area', 'energy shield', 'mana'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Магия бурь и область', 'Качаем Торнадо, Грозовой шторм и радиус заклинаний.'),
                ('ЭЩ и мана Оракула', 'Увеличиваем запас маны и щита.')
            ]
        },
        'cruel': {
            'keystones': ['Wildsurge Incantation'],
            'keywords': ['critical', 'lightning', 'cold', 'cast speed'],
            'count': 3,
            'max_dist': 9500,
            'pointers_ru': [
                ('Заклинание дикого всплеска (Wildsurge)', '+50% больше урона заклинаниями бури и растений за полцены маны!')
            ]
        },
        'endgame': {
            'keystones': ['Zealot\'s Oath'],
            'keywords': ['critical', 'spell', 'energy shield', 'mana'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Обет фанатика (Zealot\'s Oath)', 'Максимальная стойкость через регенерацию ЭЩ в эндгейме.')
            ]
        }
    },

    # =========================================================
    # 10 AUTHOR SIGNATURE BUILDS (S+ EFFICIENCY, 1 PER CLASS)
    # =========================================================
    'warrior_warbringer_totem_cry': {
        'classId': 'warrior',
        'ascReal': 'Warbringer',
        'defaultJewelId': 'against_the_darkness_fire',
        'acts': {
            'keywords': ['totem', 'warcry', 'armour', 'slam', 'life'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Рёв Предков и слом брони', 'Забираем ранние узлы боевых кличей, тотемов и брони для старта.'),
                ('Живучесть Вестника войны', 'База здоровья и блока для комфортного прохождения кампании.')
            ]
        },
        'cruel': {
            'keystones': ['Unwavering Stance'],
            'keywords': ['totem', 'warcry', 'block', 'armour'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Незыблемая стойка (Unwavering Stance)', 'Невозможность микростана во время спама кличей и тотемов.')
            ]
        },
        'endgame': {
            'keystones': ['Resolute Technique'],
            'keywords': ['totem', 'slam', 'stun', 'life'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Непреклонный дух (Resolute Technique)', '100% попадание для Тотемов предков и сокрушительного слэма.')
            ]
        }
    },
    'merc_tactician_pin_artillery': {
        'classId': 'mercenary',
        'ascReal': 'Tactician',
        'defaultJewelId': 'time_lost_ruby',
        'acts': {
            'keywords': ['crossbow', 'reload', 'pin', 'projectile', 'totem'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Тактика и перезарядка', 'Ускоряем перезарядку арбалета и наложение Пригвождения (Pin).'),
                ('Поддержка баллист', 'Усиливаем Артиллерийскую баллисту и снаряды.')
            ]
        },
        'cruel': {
            'keystones': ['Trarthan Ingenuity'],
            'keywords': ['cold', 'elemental', 'projectile', 'armour'],
            'count': 3,
            'max_dist': 9200,
            'pointers_ru': [
                ('Трартанская изобретательность', 'Расширяет тактическую связку гранат и болтов вечной мерзлоты.')
            ]
        },
        'endgame': {
            'keystones': ['Iron Reflexes'],
            'keywords': ['critical', 'projectile', 'armour', 'life'],
            'count': 4,
            'max_dist': 11500,
            'pointers_ru': [
                ('Стальные рефлексы (Iron Reflexes)', 'Превращает уклонение в мощную броню, позволяя стоять под обстрелом.')
            ]
        }
    },
    'ranger_deadeye_arcane_barrage': {
        'classId': 'ranger',
        'ascReal': 'Deadeye',
        'defaultJewelId': 'against_the_darkness_spirit',
        'acts': {
            'keywords': ['bow', 'projectile', 'lightning', 'attack speed', 'movement'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Быстрая тетива Снайпера', 'Собираем скорость атаки, бега и урон снарядами на старте.'),
                ('Молния в стрелах', 'Ранние кластеры молнии для Стрелы молнии.')
            ]
        },
        'cruel': {
            'keystones': ['Arcane Archery'],
            'keywords': ['lightning', 'shock', 'critical', 'bow'],
            'count': 4,
            'max_dist': 8500,
            'pointers_ru': [
                ('Тайная стрельба (Arcane Archery)', 'Позволяет носить Жезл (Wand) вместе с Луком для гибридного разгона молнии!')
            ]
        },
        'endgame': {
            'keystones': ['Oasis'],
            'keywords': ['critical', 'evasion', 'lightning', 'projectile'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Оазис (Oasis) + Магнитный залп', 'Мощнейшее восстановление от флаконов и максимальный урон по боссам.')
            ]
        }
    },
    'huntress_spiritwalker_twister': {
        'classId': 'huntress',
        'ascReal': 'Spirit Walker',
        'defaultJewelId': 'time_lost_emerald',
        'acts': {
            'keywords': ['spear', 'companion', 'elemental', 'attack speed', 'evasion'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Стихийное копьё и спутники', 'Усиливаем урон копья, стихий и прирученных зверей Азмери.'),
                ('Скорость и уклонение', 'Плавный темп в первых трёх актах.')
            ]
        },
        'cruel': {
            'keystones': ['Trusted Kinship'],
            'keywords': ['companion', 'projectile', 'fire', 'lightning'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Верное родство (Trusted Kinship)', 'Два разных спутника одновременно + снижение их резерва Духа на 30%!')
            ]
        },
        'endgame': {
            'keystones': ['Glancing Blows'],
            'keywords': ['critical', 'evasion', 'projectile', 'spear'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Скользящие удары (Glancing Blows)', 'Двойная живучесть в плотном бою на картах Т15+.')
            ]
        }
    },
    'monk_martial_hollow_palm': {
        'classId': 'monk',
        'ascReal': 'Martial Artist',
        'defaultJewelId': 'against_the_darkness_spirit',
        'acts': {
            'keywords': ['quarterstaff', 'unarmed', 'evasion', 'energy shield', 'attack speed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Школа каменного кулака', 'Собираем уклонение, ЭЩ и скорость атак — база для безоружного стиля.'),
                ('Энергощит и криты', 'Готовимся к переходу в Пустую ладонь.')
            ]
        },
        'cruel': {
            'keystones': ['Hollow Palm Technique'],
            'keywords': ['critical', 'lightning', 'evasion', 'energy shield'],
            'count': 3,
            'max_dist': 8500,
            'pointers_ru': [
                ('Техника пустой ладони (Hollow Palm)', 'Сражаемся голыми руками: скорость атаки растёт от Уклонения, а шанс крита — от ЭЩ!')
            ]
        },
        'endgame': {
            'keystones': ['Resonance'],
            'keywords': ['critical', 'lightning', 'energy shield', 'charge'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Резонанс (Resonance)', 'Бесконечные Заряды энергии для ультимативного Нисходящего грома!')
            ]
        }
    },
    'sorc_varashta_djinn_comet': {
        'classId': 'sorceress',
        'ascReal': 'Disciple of Varashta',
        'defaultJewelId': 'time_lost_sapphire',
        'acts': {
            'keywords': ['fire', 'spell', 'cast speed', 'energy shield', 'ignite'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Печать Джинна и чары огня', 'Собираем урон огненными чарами, скорость сотворения и ЭЩ.'),
                ('Пробитие и поджог', 'Усиливаем Залп углей и силу горения.')
            ]
        },
        'cruel': {
            'keystones': ['Blackflame Covenant'],
            'keywords': ['chaos', 'ignite', 'energy shield', 'cast speed'],
            'count': 3,
            'max_dist': 9200,
            'pointers_ru': [
                ('Завет чёрного пламени (Blackflame)', '100% урона огненных чар превращается в Хаос — враги горят фиолетовым пламенем!')
            ]
        },
        'endgame': {
            'keystones': ['Indomitable Will'],
            'keywords': ['mana', 'energy shield', 'critical', 'spell'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Несгибаемая воля (Indomitable Will)', 'Высокий порог оглушения от Маны и максимальный Энергощит.')
            ]
        }
    },
    'witch_bloodmage_crimson_spark': {
        'classId': 'witch',
        'ascReal': 'Blood Mage',
        'defaultJewelId': 'against_the_darkness_spirit',
        'acts': {
            'keywords': ['critical', 'spell', 'cast speed', 'life', 'lightning'],
            'count': 3,
            'max_dist': 5400,
            'pointers_ru': [
                ('Багровая искра со старта', 'Берём шанс/множитель крита чар и скорость каста под 15% базового крита Мага крови!'),
                ('Здоровье и урон', 'Наращиваем пул жизни для Сверхлечения сферами крови.')
            ]
        },
        'cruel': {
            'keystones': ['Whispers of Doom'],
            'keywords': ['critical', 'lightning', 'curse', 'cast speed'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Шёпот рока (Whispers of Doom)', 'Двойное проклятие для мгновенного сжигания резистов босса.')
            ]
        },
        'endgame': {
            'keystones': ['Pain Attunement'],
            'keywords': ['critical', 'lightning', 'energy shield', 'spell'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Обострение боли (Pain Attunement)', '+50% к критическому урону — Кометы с Cast on Crit бьют миллионами.')
            ]
        }
    },
    'druid_shaman_lord_of_wilds': {
        'classId': 'druid',
        'ascReal': 'Shaman',
        'defaultJewelId': 'against_the_darkness_fire',
        'acts': {
            'keywords': ['shapeshift', 'fire', 'rage', 'storm', 'armour'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Первобытная мощь Шамана', 'Комбинируем урон формы Медведя, Ярость и стихийные бури.'),
                ('Защита и Дух', 'Наращиваем броню и ЭЩ для ближнего боя.')
            ]
        },
        'cruel': {
            'keystones': ['Lord of the Wilds'],
            'keywords': ['minion', 'fire', 'armour', 'rage'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Повелитель дебрей (Lord of the Wilds)', 'Уникальная комбинация: держим Скипетр прямо вместе с Талисманом зверя!')
            ]
        },
        'endgame': {
            'keystones': ['Wildsurge Incantation'],
            'keywords': ['spell', 'elemental', 'critical', 'area'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Заклинание дикого всплеска', '+50% больше урона Штормами и Вулканом за полцены маны.')
            ]
        }
    },
    'duelist_master_cyclone_crit': {
        'classId': 'duelist',
        'ascReal': 'Master at Arms',
        'defaultJewelId': 'time_lost_ruby',
        'acts': {
            'keywords': ['sword', 'axe', 'attack speed', 'melee', 'leech', 'bleed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Стальной вихрь Дуэлянта', 'Качаем скорость атаки, радиус ближнего боя и физический урон.'),
                ('Выживание в гуще', 'Броня, уклонение и похищение здоровья.')
            ]
        },
        'cruel': {
            'keystones': ['Vaal Pact'],
            'keywords': ['leech', 'critical', 'physical', 'melee'],
            'count': 3,
            'max_dist': 9200,
            'pointers_ru': [
                ('Соглашение с ваал (Vaal Pact)', '+50% больше похищения здоровья при непрерывном Циклоне!')
            ]
        },
        'endgame': {
            'keystones': ['Crimson Assault'],
            'keywords': ['bleed', 'critical', 'sword', 'life'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Багровый натиск (Crimson Assault)', 'Усиленное кровотечение превращает Потрошение (Eviscerate) в казнь боссов.')
            ]
        }
    },
    'shadow_infiltrator_nightguard': {
        'classId': 'shadow',
        'ascReal': 'Infiltrator',
        'defaultJewelId': 'controlled_metamorphosis',
        'acts': {
            'keywords': ['critical', 'dagger', 'energy shield', 'evasion', 'attack speed'],
            'count': 3,
            'max_dist': 5200,
            'pointers_ru': [
                ('Кинжалы и теневой крит', 'Разгоняем шанс крита и скорость атаки для Шквала клинков.'),
                ('ЭЩ и уклонение', 'Надёжная многослойная защита Лазутчика.')
            ]
        },
        'cruel': {
            'keystones': ['Embrace the Night'],
            'keywords': ['energy shield', 'evasion', 'critical', 'chaos'],
            'count': 3,
            'max_dist': 10500,
            'pointers_ru': [
                ('Объятия ночи (Embrace the Night)', 'Мощный обновляемый щит Nightguard вместо Духа, поглощающий входящие удары.')
            ]
        },
        'endgame': {
            'keystones': ['Heartstopper'],
            'keywords': ['critical', 'evasion', 'energy shield', 'poison'],
            'count': 4,
            'max_dist': 10500,
            'pointers_ru': [
                ('Остановка сердца (Heartstopper)', 'Резко снижает входящий периодический урон в боях с пинакл-боссами.')
            ]
        }
    }
}


def compute_node_positions(data):
    groups = data['groups']
    orbit_radii = data['constants']['orbitRadii']
    orbit_angles = data['constants']['orbitAnglesByOrbit']
    nodes = data['nodes']

    positions = {}
    for nid, nd in nodes.items():
        grp_id = nd.get('group')
        if grp_id is None:
            continue
        if isinstance(groups, list):
            idx = int(grp_id) - 1
            grp = groups[idx] if 0 <= idx < len(groups) else None
        else:
            grp = groups.get(grp_id) or groups.get(str(grp_id))
        if not grp:
            continue
        o = nd.get('orbit', 0)
        oidx = nd.get('orbitIndex', 0)
        radius = orbit_radii[o] if o < len(orbit_radii) else 0
        angles_list = orbit_angles[o] if o < len(orbit_angles) else [0]
        angle = angles_list[oidx] if oidx < len(angles_list) else 0
        x = round(grp['x'] + math.sin(angle) * radius, 1)
        y = round(grp['y'] - math.cos(angle) * radius, 1)
        positions[str(nid)] = (x, y)
    return positions


def bfs_shortest(adj, start_set, target_id):
    if target_id in start_set:
        return []
    q = deque(start_set)
    seen = set(start_set)
    parent = {}
    while q:
        cur = q.popleft()
        if cur == target_id:
            path = []
            p = target_id
            while p not in start_set:
                path.append(p)
                p = parent[p]
            path.reverse()
            return path
        for nb in adj.get(cur, ()):
            if nb not in seen:
                seen.add(nb)
                parent[nb] = cur
                q.append(nb)
    return None


def score_node(nd, keywords, origin_pos, node_pos, max_dist):
    dist = math.hypot(node_pos[0] - origin_pos[0], node_pos[1] - origin_pos[1])
    if dist > max_dist:
        return -9999
    text = (nd.get('n', '') + ' ' + ' '.join(nd.get('s', []))).lower()
    hits = sum(3 for kw in keywords if kw in text)
    if hits == 0:
        return -9999
    # prefer closer nodes slightly so paths stay compact & realistic
    return hits * 10 - (dist / 1000.0)


def main():
    print("Parsing tree_1_0.lua...")
    txt = open(LUA_PATH, encoding='utf-8').read()
    data = LuaParser(txt).parse_root()
    positions = compute_node_positions(data)
    raw_nodes = data['nodes']

    # PoB2 1.0.1 removed `spriteCoords` (replaced with `ddsCoords`) and switched icons to `.dds`.
    # When absent, reuse existing local `assets/tree/*.webp` sprite coordinates from poe2RealTree.js.
    sc = data.get('spriteCoords')
    existing_sprites = None
    if not sc:
        existing_tree_path = os.path.join(OUT_DIR, 'poe2RealTree.js')
        with open(existing_tree_path, 'r', encoding='utf-8') as ef:
            rt_txt = ef.read()
        m = re.search(r'window\.POE2\.REAL_TREE\s*=\s*(\{.*\});\s*\}\)\(\);', rt_txt, re.S)
        if not m:
            raise RuntimeError(f"Could not parse existing sprites from {existing_tree_path}")
        existing_sprites = json.loads(m.group(1)).get('sprites', {})
        available_skills = set(existing_sprites.get('skills', {}).keys())
    else:
        available_skills = set(sc.get('skills.webp', {}).keys())

    def icon_basename(p):
        return p.replace('\\', '/').split('/')[-1].rsplit('.', 1)[0].lower()

    skill_by_base = {icon_basename(k): k for k in available_skills}

    def resolve_icon(p):
        if not p:
            return ''
        if p in available_skills:
            return p
        return skill_by_base.get(icon_basename(p), p)

    # Classify nodes and build bidirectional main-tree & ascendancy-tree adjacencies
    main_adj = {}
    asc_adj = {}
    node_export = {}
    used_skill_icons = set()

    def node_type_code(nd):
        if nd.get('isOnlyImage'):
            return 8
        if nd.get('classesStart'):
            return 4
        if nd.get('isAscendancyStart'):
            return 5
        if nd.get('ascendancyName'):
            return 7 if nd.get('isNotable') else 6
        if nd.get('isKeystone'):
            return 2
        if nd.get('isJewelSocket') or nd.get('containJewelSocket'):
            return 3
        if nd.get('isNotable'):
            return 1
        return 0

    for nid_raw, nd in raw_nodes.items():
        sid = str(nid_raw)
        if sid not in positions:
            continue
        # Skip floating PoB2 1.0.1 quest-bonus icons with no tree connections
        if not nd.get('connections') and 'bonusicons/' in (nd.get('icon') or '').lower():
            continue
        x, y = positions[sid]
        tcode = node_type_code(nd)
        icon = resolve_icon(nd.get('icon', ''))
        if icon:
            used_skill_icons.add(icon)

        # Normalize options for switchable nodes
        opts_out = None
        if nd.get('options') and isinstance(nd['options'], dict):
            opts_out = {}
            for k, v in nd['options'].items():
                if isinstance(v, dict):
                    o_icon = resolve_icon(v.get('icon', ''))
                    if o_icon:
                        used_skill_icons.add(o_icon)
                    opts_out[str(k)] = {
                        'n': v.get('name', nd.get('name', '')),
                        'i': o_icon,
                        's': v.get('stats', [])
                    }

        conns = []
        for c in nd.get('connections', []):
            cid = str(c['id'])
            if cid in positions:
                conns.append([cid, int(c.get('orbit', 0))])

        entry = {
            'x': x,
            'y': y,
            'n': nd.get('name', ''),
            't': tcode,
            'i': icon,
            's': nd.get('stats', [])
        }
        if nd.get('ascendancyName'):
            entry['a'] = nd['ascendancyName']
        if nd.get('flavourText'):
            entry['f'] = nd['flavourText']
        if nd.get('nodeOverlay'):
            entry['ov'] = nd['nodeOverlay']
        if opts_out:
            entry['o'] = opts_out
        if conns:
            entry['c'] = conns

        node_export[sid] = entry

    # Build clean symmetric adjacency lists
    for sid, entry in node_export.items():
        is_asc = 'a' in entry
        if entry['t'] == 8:
            continue
        target_adj = asc_adj if is_asc else main_adj
        target_adj.setdefault(sid, [])
        for cid, _orb in entry.get('c', []):
            other = node_export.get(cid)
            if not other or other['t'] == 8:
                continue
            other_is_asc = 'a' in other
            if is_asc != other_is_asc:
                continue
            if is_asc and other.get('a') != entry.get('a'):
                continue
            if cid not in target_adj[sid]:
                target_adj[sid].append(cid)
            target_adj.setdefault(cid, [])
            if sid not in target_adj[cid]:
                target_adj[cid].append(sid)

    # Compute bounds
    xs = [e['x'] for e in node_export.values()]
    ys = [e['y'] for e in node_export.values()]
    bounds = {
        'minX': math.floor(min(xs)) - 800,
        'maxX': math.ceil(max(xs)) + 800,
        'minY': math.floor(min(ys)) - 800,
        'maxY': math.ceil(max(ys)) + 800,
    }

    # Find ascendancy start nodes
    asc_start_by_name = {}
    for sid, entry in node_export.items():
        if entry['t'] == 5 and 'a' in entry:
            asc_start_by_name[entry['a']] = sid

    # Build class metadata map
    raw_classes_by_name = {c['name']: c for c in data['classes']}
    classes_out = {}
    for cid_lower, (real_name, start_nid) in CLASS_START_MAP.items():
        rc = raw_classes_by_name[real_name]
        bg_info = rc.get('background', {})
        ascs_out = []
        for asc in rc.get('ascendancies', []):
            aname = asc['name']
            if aname == 'Abyssal Lich':
                # Shares Lich wheel with switchable option
                pass
            abg = asc.get('background', {})
            astart = asc_start_by_name.get(aname) or asc_start_by_name.get('Lich')
            # Compute center of this ascendancy's nodes for camera focus
            anodes = [e for e in node_export.values() if e.get('a') == aname]
            if anodes:
                cx = round(sum(e['x'] for e in anodes) / len(anodes), 1)
                cy = round(sum(e['y'] for e in anodes) / len(anodes), 1)
            else:
                cx = abg.get('x', 0)
                cy = abg.get('y', 0)
            ascs_out.append({
                'name': aname,
                'id': asc.get('id', aname),
                'startNodeId': astart,
                'bgImage': abg.get('image', ''),
                'bgX': abg.get('x', cx),
                'bgY': abg.get('y', cy),
                'bgW': abg.get('width', 1500),
                'bgH': abg.get('height', 1500),
                'cx': cx,
                'cy': cy
            })
        classes_out[cid_lower] = {
            'realName': real_name,
            'startNodeId': start_nid,
            'bgImage': bg_info.get('image', ''),
            'bgW': bg_info.get('width', 1500),
            'bgH': bg_info.get('height', 1500),
            'activeW': bg_info.get('active', {}).get('width', 2000),
            'bgOuterW': bg_info.get('bg', {}).get('width', 2000),
            'ascendancies': ascs_out
        }

    # Extract sprites cleanly (reuse existing webp atlas coordinates when PoB2 1.0.1 omits spriteCoords)
    if sc:
        skills_sprites = {}
        for k, v in sc.get('skills.webp', {}).items():
            if k in used_skill_icons:
                skills_sprites[k] = [v['x'], v['y'], v['w'], v['h']]

        frames_sprites = {}
        for k, v in sc.get('frame.webp', {}).items():
            frames_sprites[k] = [v['x'], v['y'], v['w'], v['h']]

        group_bg_sprites = {}
        for k, v in sc.get('group-background.webp', {}).items():
            group_bg_sprites[k] = [v['x'], v['y'], v['w'], v['h']]

        class_bg_sprites = {}
        for fname, sub in sc.items():
            if fname.startswith('background-') and fname.endswith('.webp'):
                class_bg_sprites[fname] = {
                    k: [v['x'], v['y'], v['w'], v['h']] for k, v in sub.items()
                }
    else:
        skills_sprites = {k: v for k, v in existing_sprites.get('skills', {}).items() if k in used_skill_icons}
        frames_sprites = existing_sprites.get('frames', {})
        group_bg_sprites = existing_sprites.get('groupBg', {})
        class_bg_sprites = existing_sprites.get('classBgs', {})

    real_tree_obj = {
        'bounds': bounds,
        'orbitRadii': data['constants']['orbitRadii'],
        'classes': classes_out,
        'sprites': {
            'skills': skills_sprites,
            'frames': frames_sprites,
            'groupBg': group_bg_sprites,
            'classBgs': class_bg_sprites
        },
        'nodes': node_export
    }

    # Generate verified connected build paths for all 20 builds
    real_build_paths = {}
    keystone_by_name = {
        e['n']: sid for sid, e in node_export.items() if e['t'] == 2
    }

    for build_id, spec in BUILD_SPECS.items():
        cls_meta = classes_out[spec['classId']]
        start_id = cls_meta['startNodeId']
        origin_pos = (node_export[start_id]['x'], node_export[start_id]['y'])

        # Exclude other class starts from traversal so paths feel natural
        forbidden_starts = {
            c['startNodeId'] for k, c in classes_out.items() if c['startNodeId'] != start_id
        }

        def safe_bfs(alloc_set, target_id):
            if target_id in alloc_set:
                return []
            q = deque(alloc_set)
            seen = set(alloc_set) | forbidden_starts
            parent = {}
            while q:
                cur = q.popleft()
                if cur == target_id:
                    path = []
                    p = target_id
                    while p not in alloc_set:
                        path.append(p)
                        p = parent[p]
                    path.reverse()
                    return path
                for nb in main_adj.get(cur, ()):
                    if nb not in seen:
                        seen.add(nb)
                        parent[nb] = cur
                        q.append(nb)
            return None

        alloc_list = [start_id]
        alloc_set = {start_id}
        stages_out = {}

        for stage_key in ('acts', 'cruel', 'endgame'):
            st_cfg = spec[stage_key]
            stage_pointers = []
            step_num = 1 if stage_key == 'acts' else (len(stages_out['acts']['pointers']) + 1 if stage_key == 'cruel' else len(stages_out['acts']['pointers']) + len(stages_out['cruel']['pointers']) + 1)

            if stage_key == 'acts':
                # Pointer 1 near class start
                pass

            # First route any explicit Keystones
            for kname in st_cfg.get('keystones', []):
                kid = keystone_by_name.get(kname)
                if not kid:
                    print(f"WARNING: Keystone not found: {kname} for {build_id}")
                    continue
                p = safe_bfs(alloc_set, kid)
                if p is not None and len(alloc_list) + len(p) <= 110:
                    for nid in p:
                        alloc_list.append(nid)
                        alloc_set.add(nid)
                    ru_title, ru_note = st_cfg['pointers_ru'][0]
                    stage_pointers.append({
                        'step': step_num,
                        'nodeId': kid,
                        'title': ru_title,
                        'note': ru_note
                    })
                    step_num += 1

            # Pick top matching Notables greedily using actual BFS hop distance from alloc_set
            chosen_notables = []
            max_stage_points = 26 if stage_key == 'acts' else (56 if stage_key == 'cruel' else 92)
            for _ in range(st_cfg['count']):
                if len(alloc_list) - 1 >= max_stage_points:
                    break
                # Compute hop distances from current alloc_set
                q = deque([(nid, 0) for nid in alloc_set])
                hop_dist = {nid: 0 for nid in alloc_set}
                seen = set(alloc_set) | forbidden_starts
                while q:
                    cur, d = q.popleft()
                    if d >= 28:
                        continue
                    for nb in main_adj.get(cur, ()):
                        if nb not in seen:
                            seen.add(nb)
                            hop_dist[nb] = d + 1
                            q.append((nb, d + 1))

                best_sid = None
                best_score = -9999
                for sid, hd in hop_dist.items():
                    if hd == 0 or sid in alloc_set:
                        continue
                    e = node_export[sid]
                    if e['t'] != 1:
                        continue
                    sc_val = score_node(e, st_cfg['keywords'], origin_pos, (e['x'], e['y']), st_cfg['max_dist'])
                    if sc_val <= -9000:
                        continue
                    adj_score = sc_val - hd * 1.9
                    if adj_score > best_score and len(alloc_list) + hd <= max_stage_points + 4:
                        best_score = adj_score
                        best_sid = sid

                if not best_sid:
                    break
                p = safe_bfs(alloc_set, best_sid)
                if not p:
                    break
                for nid in p:
                    alloc_list.append(nid)
                    alloc_set.add(nid)
                chosen_notables.append(best_sid)

            # Attach pointers to chosen notables if we didn't already use them on keystones
            if not stage_pointers and chosen_notables:
                for idx_p, (ru_title, ru_note) in enumerate(st_cfg['pointers_ru']):
                    nid = chosen_notables[min(idx_p, len(chosen_notables) - 1)]
                    stage_pointers.append({
                        'step': step_num,
                        'nodeId': nid,
                        'title': ru_title,
                        'note': ru_note
                    })
                    step_num += 1
            elif chosen_notables and len(st_cfg['pointers_ru']) > len(stage_pointers):
                for idx_p in range(len(stage_pointers), len(st_cfg['pointers_ru'])):
                    ru_title, ru_note = st_cfg['pointers_ru'][idx_p]
                    nid = chosen_notables[min(idx_p - len(stage_pointers), len(chosen_notables) - 1)]
                    stage_pointers.append({
                        'step': step_num,
                        'nodeId': nid,
                        'title': ru_title,
                        'note': ru_note
                    })
                    step_num += 1

            # Verify full connectivity from start_id
            vis = {start_id}
            dq = deque([start_id])
            while dq:
                c = dq.popleft()
                for nb in main_adj.get(c, ()):
                    if nb in alloc_set and nb not in vis:
                        vis.add(nb)
                        dq.append(nb)
            assert len(vis) == len(alloc_set), f"Disconnected nodes in {build_id}.{stage_key}!"

            stages_out[stage_key] = {
                'nodes': list(alloc_list),
                'pointers': stage_pointers
            }

        # Real Ascendancy 8-point path: prioritize shortest path to Ascendancy Notables (t==7)
        asc_name = spec['ascReal']
        asc_start = asc_start_by_name[asc_name]
        asc_alloc = [asc_start]
        asc_set = {asc_start}
        asc_notables = []
        asc_notable_ids = [
            sid for sid, e in node_export.items()
            if e.get('a') == asc_name and e['t'] == 7
        ]
        for _ in range(4):
            if len(asc_alloc) >= 9:
                break
            best_p = None
            best_nid = None
            for nid in asc_notable_ids:
                if nid in asc_set:
                    continue
                p = bfs_shortest(asc_adj, asc_set, nid)
                if p and len(asc_alloc) + len(p) <= 9:
                    if best_p is None or len(p) < len(best_p):
                        best_p = p
                        best_nid = nid
            if not best_p:
                break
            for xid in best_p:
                if xid not in asc_set:
                    asc_alloc.append(xid)
                    asc_set.add(xid)
            asc_notables.append(best_nid)
        # Fill remaining points up to 8 with nearest Ascendancy nodes if any
        if len(asc_alloc) < 9:
            dq = deque([asc_start])
            visited_asc = {asc_start}
            while dq and len(asc_alloc) < 9:
                cur = dq.popleft()
                for nb in asc_adj.get(cur, ()):
                    if nb not in visited_asc:
                        visited_asc.add(nb)
                        dq.append(nb)
                        p = bfs_shortest(asc_adj, asc_set, nb)
                        if p and len(asc_alloc) + len(p) <= 9:
                            for xid in p:
                                if xid not in asc_set:
                                    asc_alloc.append(xid)
                                    asc_set.add(xid)
                                    if node_export[xid]['t'] == 7 and xid not in asc_notables:
                                        asc_notables.append(xid)

        # For signature S+ builds with a defaultJewelId, route to closest Jewel Socket if reachable within 8 hops
        default_jewels = {}
        if spec.get('defaultJewelId'):
            endgame_nodes = stages_out['endgame']['nodes']
            endgame_set = set(endgame_nodes)
            already_sock = next((nid for nid in endgame_nodes if node_export[nid]['t'] == 3), None)
            if not already_sock:
                q = deque([(nid, 0) for nid in endgame_set])
                seen = set(endgame_set) | forbidden_starts
                best_sock = None
                while q:
                    cur, d = q.popleft()
                    if d > 8:
                        break
                    if node_export[cur]['t'] == 3:
                        best_sock = cur
                        break
                    for nb in main_adj.get(cur, ()):
                        if nb not in seen:
                            seen.add(nb)
                            q.append((nb, d + 1))
                if best_sock:
                    p_sock = safe_bfs(endgame_set, best_sock)
                    if p_sock and len(endgame_nodes) + len(p_sock) <= 115:
                        endgame_nodes.extend(p_sock)
                        already_sock = best_sock
            if already_sock:
                default_jewels[already_sock] = spec['defaultJewelId']

        real_build_paths[build_id] = {
            'stages': stages_out,
            'ascAllocated': asc_alloc,
            'ascOrder': asc_notables[:4],
            'defaultJewels': default_jewels
        }
        print(
            f"  {build_id}: acts={len(stages_out['acts']['nodes'])-1}pt, "
            f"cruel={len(stages_out['cruel']['nodes'])-1}pt, "
            f"endgame={len(stages_out['endgame']['nodes'])-1}pt, "
            f"asc={len(asc_alloc)-1}pt ({len(asc_notables[:4])} notables)"
        )

    os.makedirs(OUT_DIR, exist_ok=True)
    p1 = os.path.join(OUT_DIR, 'poe2RealTree.js')
    with open(p1, 'w', encoding='utf-8') as f:
        f.write('(function () {\n  window.POE2 = window.POE2 || {};\n  window.POE2.REAL_TREE = ')
        json.dump(real_tree_obj, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n})();\n')

    p2 = os.path.join(OUT_DIR, 'realBuildPaths.js')
    with open(p2, 'w', encoding='utf-8') as f:
        f.write('(function () {\n  window.POE2 = window.POE2 || {};\n  window.POE2.REAL_BUILD_PATHS = ')
        json.dump(real_build_paths, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n})();\n')

    print(f"Wrote {p1} ({os.path.getsize(p1)//1024} KB) and {p2} ({os.path.getsize(p2)//1024} KB)")


if __name__ == '__main__':
    main()

(function () {
  window.POE2 = window.POE2 || {};

  const KEYSTONE_RU = {
    "Giant's Blood": 'Кровь великана',
    'Resolute Technique': 'Непреклонный дух',
    'Blood Magic': 'Магия крови',
    'Avatar of Fire': 'Аватар огня',
    'Unwavering Stance': 'Незыблемая стойка',
    'Iron Reflexes': 'Стальные рефлексы',
    'Eldritch Battery': 'Потусторонняя батарея',
    'Mind Over Matter': 'Разум превыше материи',
    'Chaos Inoculation': 'Иммунитет к хаосу',
    'Pain Attunement': 'Обострение боли',
    "Zealot's Oath": 'Обет фанатика',
    'Ancestral Bond': 'Узы предков',
    'Glancing Blows': 'Скользящие удары',
    'Crimson Assault': 'Багровый натиск',
    'Eternal Youth': 'Вечная молодость',
    'Resonance': 'Резонанс',
    'Hollow Palm Technique': 'Техника пустой ладони',
    'Whispers of Doom': 'Шёпот рока',
    'Elemental Equilibrium': 'Стихийное равновесие',
    'Lord of the Wilds': 'Повелитель дебрей',
    'Primal Hunger': 'Первобытный голод',
    'Wildsurge Incantation': 'Заклинание дикого всплеска',
    'Necromantic Talisman': 'Некромантический талисман',
    'Blackflame Covenant': 'Завет чёрного пламени',
    'Withering Disintegration': 'Иссушающий распад',
    'Embrace the Night': 'Объятия ночи',
    'Heartstopper': 'Остановка сердца',
    'Arcane Archery': 'Тайная стрельба',
    'Oasis': 'Оазис',
    'Bulwark': 'Оплот',
    'Vaal Pact': 'Соглашение с ваал',
    'Conduit': 'Проводник',
    'Indomitable Will': 'Несгибаемая воля',
    'Scarred Faith': 'Шрамированная вера',
    'Trarthan Ingenuity': 'Трартанская изобретательность',
    'Emergency Aid': 'Экстренная помощь',
    'Trusted Kinship': 'Верное родство',
    'Ritual Cadence': 'Ритуальный ритм'
  };

  const TERM_PAIRS = [
    ['Strength and Dexterity', 'Силе и Ловкости'],
    ['Strength and Intelligence', 'Силе и Интеллекту'],
    ['Dexterity and Intelligence', 'Ловкости и Интеллекту'],
    ['all Attributes', 'всем характеристикам'],
    ['Strength', 'Силе'],
    ['Dexterity', 'Ловкости'],
    ['Intelligence', 'Интеллекту'],
    ['maximum Life', 'максимуму Здоровья'],
    ['maximum Mana', 'максимуму Маны'],
    ['maximum Energy Shield', 'максимуму Энергощита'],
    ['Energy Shield', 'Энергощиту'],
    ['Armour and Evasion Rating', 'Броне и Уклонению'],
    ['Armour', 'Броне'],
    ['Evasion Rating', 'Уклонению'],
    ['Spirit', 'Духу'],
    ['Fire Resistance', 'сопротивлению огню'],
    ['Cold Resistance', 'сопротивлению холоду'],
    ['Lightning Resistance', 'сопротивлению молнии'],
    ['Chaos Resistance', 'сопротивлению хаосу'],
    ['all Elemental Resistances', 'сопротивлению всем стихиям'],
    ['Critical Hit Chance', 'шансу критического удара'],
    ['Critical Damage Bonus', 'бонусу критического урона'],
    ['Attack Speed', 'скорости атаки'],
    ['Cast Speed', 'скорости сотворения чар'],
    ['Movement Speed', 'скорости передвижения'],
    ['Reload Speed', 'скорости перезарядки'],
    ['Area of Effect', 'области действия'],
    ['Stun Buildup', 'накоплению оглушения'],
    ['Freeze Buildup', 'накоплению заморозки'],
    ['Shock Chance', 'шансу Шока'],
    ['Chance to Block', 'шансу блока'],
    ['Block chance', 'шансу блока'],
    ['Physical Damage', 'физическому урону'],
    ['Fire Damage', 'урону огнём'],
    ['Cold Damage', 'урону холодом'],
    ['Lightning Damage', 'урону молнией'],
    ['Chaos Damage', 'урону хаосом'],
    ['Elemental Damage', 'стихийному урону'],
    ['Spell Damage', 'урону чарами'],
    ['Attack Damage', 'урону атаками'],
    ['Melee Damage', 'урону в ближнем бою'],
    ['Projectile Damage', 'урону снарядами'],
    ['Minion Damage', 'урону миньонов'],
    ['Bleeding Damage', 'урону кровотечением'],
    ['Poison Damage', 'урону ядом'],
    ['Ignite Magnitude', 'силе поджога'],
    ['Crossbow Damage', 'урону арбалетов'],
    ['Bow Damage', 'урону луков'],
    ['Quarterstaff Damage', 'урону боевых посохов'],
    ['Spear Damage', 'урону копий'],
    ['Mace Damage', 'урону булав'],
    ['Trap Damage', 'урону ловушек'],
    ['Mana Regeneration Rate', 'скорости регенерации маны'],
    ['Life Regeneration Rate', 'скорости регенерации здоровья'],
    ['Energy Shield Recharge Rate', 'скорости перезарядки энергощита'],
    ['Accuracy Rating', 'меткости'],
    ['Damage', 'урону']
  ];

  function translateTerm(term) {
    for (let i = 0; i < TERM_PAIRS.length; i++) {
      if (TERM_PAIRS[i][0].toLowerCase() === term.toLowerCase()) {
        return TERM_PAIRS[i][1];
      }
    }
    let out = term;
    TERM_PAIRS.forEach(([en, ru]) => {
      out = out.replace(new RegExp(en, 'gi'), ru);
    });
    return out;
  }

  function translateStat(enLine) {
    if (!enLine) return '';
    let m;

    if ((m = enLine.match(/^\+(\d+(?:\.\d+)?)\s+to\s+(.+)$/i))) {
      return `+${m[1]} к ${translateTerm(m[2])}`;
    }
    if ((m = enLine.match(/^(\d+(?:\.\d+)?)%\s+increased\s+(.+)$/i))) {
      return `+${m[1]}% к ${translateTerm(m[2])}`;
    }
    if ((m = enLine.match(/^(\d+(?:\.\d+)?)%\s+more\s+(.+)$/i))) {
      return `${m[1]}% больше: ${translateTerm(m[2])}`;
    }
    if ((m = enLine.match(/^(\d+(?:\.\d+)?)%\s+reduced\s+(.+)$/i))) {
      return `-${m[1]}% к ${translateTerm(m[2])}`;
    }
    if ((m = enLine.match(/^(\d+(?:\.\d+)?)%\s+less\s+(.+)$/i))) {
      return `${m[1]}% меньше: ${translateTerm(m[2])}`;
    }
    if ((m = enLine.match(/^Damage Penetrates\s+(\d+)%\s+(.+)$/i))) {
      return `Урон пробивает ${m[1]}% (${translateTerm(m[2])})`;
    }
    if ((m = enLine.match(/^Regenerate\s+([\d.]+)%\s+of\s+maximum\s+(Life|Mana)\s+per\s+second$/i))) {
      return `Регенерация ${m[1]}% макс. ${m[2].toLowerCase() === 'life' ? 'Здоровья' : 'Маны'} в сек.`;
    }
    if (/^Maximum Life is 1$/i.test(enLine)) return 'Максимум Здоровья равен 1';
    if (/^Immune to Chaos Damage and Bleeding$/i.test(enLine)) return 'Иммунитет к урону Хаосом и кровотечению';
    if (/^Converts all Evasion Rating to Armour$/i.test(enLine)) return 'Преобразует всё Уклонение в Броню';
    if (/^All Damage is taken from Mana before Life$/i.test(enLine)) return 'Весь урон сперва вычитается из Маны вместо Здоровья';
    if (/^Convert 100% of maximum Energy Shield to maximum Mana$/i.test(enLine)) return '100% макс. Энергощита переходит в макс. Ману';
    if (/^Never deal Critical Hits$/i.test(enLine)) return 'Вы никогда не наносите критические удары';
    if (/^Accuracy Rating is Doubled$/i.test(enLine)) return 'Меткость удвоена';
    if (/^You have no Mana$/i.test(enLine)) return 'У вас нет Маны (умения тратят Здоровье)';
    if (/^Skill Mana Costs Converted to Life Costs$/i.test(enLine)) return 'Затраты маны преобразованы в затраты Здоровья';
    if (/^You can wield Two-Handed Axes, Maces and Swords in one hand$/i.test(enLine)) return 'Можно держать двуручные топоры, булавы и мечи в ОДНОЙ руке';
    if (/^75% of Damage Converted to Fire Damage$/i.test(enLine)) return '75% всего урона конвертируется в Огонь';
    if (/^Deal no Non-Fire Damage$/i.test(enLine)) return 'Вы не наносите урон не от Огня';

    return enLine;
  }

  window.POE2.I18n = {
    KEYSTONE_RU,

    translateStat,

    getNodeText(node, classRealName, lang) {
      const resolved = window.POE2.TreeUtils.resolveNodeDisplay(node, classRealName);
      if (lang !== 'ru') {
        return {
          name: resolved.name,
          subName: '',
          stats: resolved.stats,
          flavour: node.f || ''
        };
      }
      const ruName = KEYSTONE_RU[resolved.name] || '';
      const displayName = ruName ? `${ruName}` : resolved.name;
      const subName = ruName ? resolved.name : '';
      return {
        name: displayName,
        subName,
        stats: (resolved.stats || []).map(translateStat),
        flavour: node.f || ''
      };
    },

    matchesNodeQuery(node, classRealName, query) {
      if (!query) return false;
      const q = query.trim().toLowerCase();
      if (!q) return false;
      const resolved = window.POE2.TreeUtils.resolveNodeDisplay(node, classRealName);
      const ruName = (KEYSTONE_RU[resolved.name] || '').toLowerCase();
      if (resolved.name.toLowerCase().includes(q) || ruName.includes(q)) return true;
      for (let i = 0; i < (resolved.stats || []).length; i++) {
        const s = resolved.stats[i];
        if (s.toLowerCase().includes(q) || translateStat(s).toLowerCase().includes(q)) return true;
      }
      return false;
    }
  };
})();

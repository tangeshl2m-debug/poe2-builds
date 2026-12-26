import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const gearDir = path.join(rootDir, 'assets', 'gear');
const outPath = path.join(rootDir, 'js', 'data', 'poe2ItemsDb.js');

const GITHUB_API_HEADERS = {
  'User-Agent': 'exile-forge-poe2-items-sync',
  'Accept': 'application/vnd.github+json',
};

const TRADE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ExileForge/3.7',
  'Accept': 'application/json',
};

const EXCLUDED_BASE_FILES = new Set([
  'coin.lua',
  'soulcore.lua',
  'jewel.lua',
  'graft.lua',
  'currency.lua',
  'map.lua',
  'waystone.lua',
  'relic.lua',
]);

const EXCLUDED_UNIQUE_FILES = new Set([
  'jewel.lua',
  'relic.lua',
  'soulcore.lua',
  'map.lua',
  'graft.lua',
]);

const SLOT_CLASS_RU = {
  'Bow': 'Луки',
  'Crossbow': 'Арбалеты',
  'One Hand Mace': 'Одноручные булавы',
  'Two Hand Mace': 'Двуручные булавы',
  'One Hand Sword': 'Одноручные мечи',
  'Two Hand Sword': 'Двуручные мечи',
  'One Hand Axe': 'Одноручные топоры',
  'Two Hand Axe': 'Двуручные топоры',
  'Spear': 'Копья',
  'Quarterstaff': 'Боевые посохи',
  'Staff': 'Посохи',
  'Wand': 'Жезлы',
  'Sceptre': 'Скипетры',
  'Dagger': 'Кинжалы',
  'Claw': 'Когти',
  'Flail': 'Цепы',
  'Talisman': 'Талисманы',
  'Trap': 'Ловушки',
  'Quiver': 'Колчаны',
  'Shield': 'Щиты',
  'Tower Shield': 'Башенные щиты',
  'Crest Shield': 'Гербовые щиты',
  'Targe': 'Тарчи',
  'Buckler': 'Баклеры',
  'Focus': 'Фокусы',
  'Helmet': 'Шлемы',
  'Body Armour': 'Доспехи',
  'Gloves': 'Перчатки',
  'Boots': 'Сапоги',
  'Belt': 'Пояса',
  'Amulet': 'Амулеты',
  'Ring': 'Кольца',
  'Flask': 'Флаконы',
  'Charm': 'Обереги',
};

function mapClassToSlot(itemClassEn, itemNameEn = '') {
  const cls = String(itemClassEn || '').trim();
  const nm = String(itemNameEn || '').toLowerCase();
  if (
    cls === 'Quiver' ||
    cls === 'Shield' ||
    cls === 'Tower Shield' ||
    cls === 'Crest Shield' ||
    cls === 'Targe' ||
    cls === 'Buckler' ||
    cls === 'Focus'
  ) return 'offhand';
  if (cls === 'Helmet') return 'helmet';
  if (cls === 'Body Armour') return 'body';
  if (cls === 'Gloves') return 'gloves';
  if (cls === 'Boots') return 'boots';
  if (cls === 'Belt') return 'belt';
  if (cls === 'Amulet') return 'amulet';
  if (cls === 'Ring') return 'ring';
  if (cls === 'Charm') return 'charm';
  if (cls === 'Flask') {
    if (nm.includes('mana')) return 'manaFlask';
    return 'lifeFlask';
  }
  if (
    cls.includes('Bow') ||
    cls.includes('Mace') ||
    cls.includes('Sword') ||
    cls.includes('Axe') ||
    cls === 'Spear' ||
    cls === 'Quarterstaff' ||
    cls === 'Staff' ||
    cls === 'Wand' ||
    cls === 'Sceptre' ||
    cls === 'Dagger' ||
    cls === 'Claw' ||
    cls === 'Flail' ||
    cls === 'Talisman'
  ) {
    return 'weapon';
  }
  return null;
}

function getArmourVariantPrefix(armourObj) {
  const ar = Number(armourObj?.ArmourBase || 0) > 0;
  const ev = Number(armourObj?.EvasionBase || 0) > 0;
  const es = Number(armourObj?.EnergyShieldBase || 0) > 0;
  if (ar && ev) return 'armour_ev';
  if (ar && es) return 'armour_es';
  if (ev && es) return 'ev_es';
  if (es) return 'es';
  if (ev) return 'evasion';
  return 'armour';
}

function pickFallbackIcon(itemClassEn, slotType, armourObj, nameEn, availableFiles) {
  const lower = String(nameEn || '').toLowerCase();
  const safe = (f) => (availableFiles.has(f) ? `assets/gear/${f}` : 'assets/gear/cultist_greathammer.webp');

  const classMap = {
    'Bow': 'dualstring_bow.webp',
    'Crossbow': 'dyad_crossbow.webp',
    'Two Hand Mace': 'cultist_greathammer.webp',
    'One Hand Mace': 'smithing_hammer.webp',
    'Two Hand Sword': 'two_hand_sword.webp',
    'One Hand Sword': 'one_hand_sword.webp',
    'Two Hand Axe': 'cultist_greathammer.webp',
    'One Hand Axe': 'smithing_hammer.webp',
    'Spear': 'seaglass_spear.webp',
    'Quarterstaff': 'gothic_quarterstaff.webp',
    'Staff': 'chiming_staff.webp',
    'Wand': 'siphoning_wand.webp',
    'Sceptre': 'rattling_sceptre.webp',
    'Dagger': 'dagger.webp',
    'Claw': 'claw.webp',
    'Flail': 'smithing_hammer.webp',
    'Talisman': 'beast_talisman.webp',
    'Quiver': 'penetrating_quiver.webp',
    'Shield': lower.includes('crest') ? 'crest_shield.webp' : 'tower_shield.webp',
    'Tower Shield': 'tower_shield.webp',
    'Crest Shield': 'crest_shield.webp',
    'Targe': 'buckler.webp',
    'Buckler': 'buckler.webp',
    'Focus': 'crystal_focus.webp',
    'Belt': lower.includes('utility') ? 'utility_belt.webp' : lower.includes('fine') ? 'fine_belt.webp' : 'heavy_belt.webp',
    'Amulet': lower.includes('jade')
      ? 'jade_amulet.webp'
      : lower.includes('amber')
        ? 'amber_amulet.webp'
        : lower.includes('lapis')
          ? 'lapis_amulet.webp'
          : lower.includes('solar')
            ? 'solar_amulet.webp'
            : 'crimson_amulet.webp',
    'Ring': lower.includes('amethyst')
      ? 'amethyst_ring.webp'
      : lower.includes('sapphire')
        ? 'sapphire_ring.webp'
        : lower.includes('ruby')
          ? 'ruby_ring.webp'
          : lower.includes('topaz')
            ? 'topaz_ring.webp'
            : lower.includes('breach')
              ? 'breach_ring.webp'
              : 'iron_ring.webp',
    'Charm': lower.includes('ruby')
      ? 'ruby_charm.webp'
      : lower.includes('thawing') || lower.includes('freeze')
        ? 'thawing_charm.webp'
        : lower.includes('antidote') || lower.includes('poison')
          ? 'antidote_charm.webp'
          : lower.includes('golden') || lower.includes('gold')
            ? 'golden_charm.webp'
            : lower.includes('silver')
              ? 'silver_charm.webp'
              : lower.includes('staunch') || lower.includes('bleed')
                ? 'staunching_charm.webp'
                : 'stone_charm.webp',
  };

  if (classMap[itemClassEn]) return safe(classMap[itemClassEn]);
  if (slotType === 'lifeFlask') return safe('ultimate_life_flask.webp');
  if (slotType === 'manaFlask') return safe('ultimate_mana_flask.webp');

  if (slotType === 'helmet' || slotType === 'body' || slotType === 'gloves' || slotType === 'boots') {
    const pref = getArmourVariantPrefix(armourObj);
    const suffix = slotType === 'helmet' ? (pref === 'es' ? 'circlet' : 'helm') : slotType;
    const candidate = `${pref}_${suffix}.webp`;
    if (availableFiles.has(candidate)) return `assets/gear/${candidate}`;
    return safe(slotType === 'helmet' ? 'armour_helm.webp' : `armour_${slotType}.webp`);
  }

  return safe('cultist_greathammer.webp');
}

function loadExistingGearIcons() {
  const byNameEn = new Map();
  const byBaseEn = new Map();
  try {
    const code = fs.readFileSync(path.join(rootDir, 'js', 'data', 'gearCatalog.js'), 'utf8');
    const winStub = { POE2: { BUILDS: [] } };
    vm.runInNewContext(code, { window: winStub, console });
    const items = winStub.POE2.GEAR_ITEMS || {};
    for (const it of Object.values(items)) {
      if (!it || !it.iconImg) continue;
      const diskFile = path.join(rootDir, it.iconImg.replace(/\//g, path.sep));
      if (!fs.existsSync(diskFile)) continue;
      if (it.nameEn) byNameEn.set(it.nameEn.toLowerCase(), it.iconImg);
      if (it.baseEn) byBaseEn.set(it.baseEn.toLowerCase(), it.iconImg);
    }
  } catch (err) {
    console.warn('Warning: could not read existing gearCatalog icons:', err.message);
  }
  return { byNameEn, byBaseEn };
}

function slugifyId(prefix, str, usedIds) {
  const base = `${prefix}_${String(str || 'item')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')}`;
  let id = base || `${prefix}_item`;
  let n = 2;
  while (usedIds.has(id)) {
    id = `${base}_${n++}`;
  }
  usedIds.add(id);
  return id;
}

function parseLuaKVNumber(block, key) {
  const re = new RegExp(`\\b${key}\\s*=\\s*(-?\\d+(?:\\.\\d+)?)`);
  const m = block.match(re);
  return m ? Number(m[1]) : null;
}

function parseLuaString(block, key) {
  const re = new RegExp(`\\b${key}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`);
  const m = block.match(re);
  return m ? m[1].replace(/\\"/g, '"').replace(/\\n/g, ' ') : '';
}

function parseLuaSubTable(block, key) {
  const re = new RegExp(`\\b${key}\\s*=\\s*\\{([^}]*)\\}`);
  const m = block.match(re);
  return m ? m[1] : '';
}

function parseBaseLuaFile(content) {
  const results = [];
  const parts = content.split(/itemBases\["[^"]+"\]\s*=\s*\{/);
  for (let i = 1; i < parts.length; i++) {
    const chunk = parts[i];
    if (/\bhidden\s*=\s*true\b/.test(chunk)) continue;
    const nameEn = parseLuaString(chunk, 'name');
    const typeEn = parseLuaString(chunk, 'type');
    if (!nameEn || !typeEn) continue;

    const tagsBlock = parseLuaSubTable(chunk, 'tags');
    const isTwoHand = /\btwo_hand_weapon\s*=\s*true\b|\btwohand\s*=\s*true\b/.test(tagsBlock);
    const socketLimit = parseLuaKVNumber(chunk, 'socketLimit') || 0;
    const implicitEn = parseLuaString(chunk, 'implicit');

    const weaponBlock = parseLuaSubTable(chunk, 'weapon');
    const weapon = weaponBlock
      ? {
          PhysicalMin: parseLuaKVNumber(weaponBlock, 'PhysicalMin'),
          PhysicalMax: parseLuaKVNumber(weaponBlock, 'PhysicalMax'),
          CritChanceBase: parseLuaKVNumber(weaponBlock, 'CritChanceBase'),
          AttackRateBase: parseLuaKVNumber(weaponBlock, 'AttackRateBase'),
          Range: parseLuaKVNumber(weaponBlock, 'Range'),
        }
      : null;

    const armourBlock = parseLuaSubTable(chunk, 'armour');
    const armour = armourBlock
      ? {
          ArmourBase: parseLuaKVNumber(armourBlock, 'ArmourBase'),
          EvasionBase: parseLuaKVNumber(armourBlock, 'EvasionBase'),
          EnergyShieldBase: parseLuaKVNumber(armourBlock, 'EnergyShieldBase'),
          BlockChance: parseLuaKVNumber(armourBlock, 'BlockChance'),
          MovementPenalty: parseLuaKVNumber(armourBlock, 'MovementPenalty'),
        }
      : null;

    const reqBlock = parseLuaSubTable(chunk, 'req');
    const req = {
      level: parseLuaKVNumber(reqBlock, 'level') || 0,
      str: parseLuaKVNumber(reqBlock, 'str') || 0,
      dex: parseLuaKVNumber(reqBlock, 'dex') || 0,
      int: parseLuaKVNumber(reqBlock, 'int') || 0,
    };

    const statsRu = [];
    if (weapon) {
      if (weapon.PhysicalMin !== null && weapon.PhysicalMax !== null) {
        statsRu.push({ label: 'Физический урон', value: `${weapon.PhysicalMin}–${weapon.PhysicalMax}` });
      }
      if (weapon.CritChanceBase !== null) {
        statsRu.push({ label: 'Шанс крит. удара', value: `${weapon.CritChanceBase.toFixed(2)}%` });
      }
      if (weapon.AttackRateBase !== null) {
        statsRu.push({ label: 'Атак в секунду', value: `${weapon.AttackRateBase.toFixed(2)}` });
      }
    }
    if (armour) {
      if (armour.ArmourBase) statsRu.push({ label: 'Броня', value: `${armour.ArmourBase}` });
      if (armour.EvasionBase) statsRu.push({ label: 'Уклонение', value: `${armour.EvasionBase}` });
      if (armour.EnergyShieldBase) statsRu.push({ label: 'Энергощит', value: `${armour.EnergyShieldBase}` });
      if (armour.BlockChance) statsRu.push({ label: 'Шанс блока', value: `${armour.BlockChance}%` });
    }

    results.push({
      nameEn,
      itemClassEn: typeEn,
      twoHanded: isTwoHand || typeEn.startsWith('Two Hand') || ['Bow', 'Crossbow', 'Quarterstaff', 'Staff', 'Talisman'].includes(typeEn),
      socketLimit,
      implicitEn: implicitEn || null,
      armour,
      req,
      statsRu,
    });
  }
  return results;
}

function cleanModLine(rawLine, selectedVersion, latestVariant) {
  let line = String(rawLine || '').trim();
  if (!line) return null;

  // Check {version:...} filter
  const verMatch = line.match(/^\{version:([^}]+)\}/);
  if (verMatch && selectedVersion) {
    const allowed = verMatch[1].split(',').map((s) => s.trim());
    if (!allowed.includes(String(selectedVersion))) return null;
  }

  // Check {variant:...} filter (keep latest variant when multiple exist)
  const varMatch = line.match(/\{variant:([^}]+)\}/);
  if (varMatch && latestVariant) {
    const allowed = varMatch[1].split(',').map((s) => s.trim());
    if (!allowed.includes(String(latestVariant))) return null;
  }

  // Strip brace directives
  line = line.replace(/\{[^}]*\}/g, '').trim();
  if (!line) return null;
  return line;
}

function parseUniqueLuaFile(content) {
  const results = [];
  const blockRe = /\[\[([\s\S]*?)\]\]/g;
  let match;
  while ((match = blockRe.exec(content)) !== null) {
    const rawLines = match[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (rawLines.length < 2) continue;

    const nameEn = rawLines[0];
    const baseEn = rawLines[1];
    if (!nameEn || !baseEn || nameEn.startsWith('--')) continue;

    let selectedVersion = null;
    let maxVariant = 0;
    let implicitsCount = 0;
    let reqLevel = null;

    const bodyLines = [];
    for (let i = 2; i < rawLines.length; i++) {
      const l = rawLines[i];
      if (l.startsWith('Selected Version:')) {
        selectedVersion = l.split(':')[1]?.trim() || null;
        continue;
      }
      if (l.startsWith('Implicits:')) {
        implicitsCount = parseInt(l.split(':')[1]?.trim() || '0', 10) || 0;
        continue;
      }
      if (l.startsWith('Requires Level') || l.startsWith('LevelReq:')) {
        const m = l.match(/(\d+)/);
        if (m) reqLevel = Number(m[1]);
        continue;
      }
      if (/^(Version:|Variant:|League:|Source:|Has Alt Variant:|Limited to:|Radius:)/.test(l)) {
        if (l.startsWith('Variant:')) maxVariant++;
        continue;
      }
      bodyLines.push(l);
    }

    const latestVariant = maxVariant > 0 ? maxVariant : null;
    const cleaned = [];
    for (const bl of bodyLines) {
      const c = cleanModLine(bl, selectedVersion, latestVariant);
      if (c) cleaned.push(c);
    }

    const uniqueMods = cleaned.slice(implicitsCount).slice(0, 8);
    const implicitEn = implicitsCount > 0 && cleaned[0] ? cleaned[0] : null;

    results.push({
      nameEn,
      baseEn,
      reqLevel,
      implicitEn,
      modsEn: uniqueMods,
    });
  }
  return results;
}

async function fetchWithRetry(url, headers, timeoutMs = 20000, maxAttempts = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
  }
  throw lastErr;
}

async function fetchJson(url, headers, timeoutMs = 20000) {
  const res = await fetchWithRetry(url, headers, timeoutMs);
  return res.json();
}

async function fetchText(url, headers, timeoutMs = 20000) {
  const res = await fetchWithRetry(url, headers, timeoutMs);
  return res.text();
}

async function loadTradeLocalizationMaps() {
  const enToRuBase = new Map();
  const enToRuUnique = new Map();
  try {
    const [enData, ruData] = await Promise.all([
      fetchJson('https://www.pathofexile.com/api/trade2/data/items', TRADE_HEADERS),
      fetchJson('https://ru.pathofexile.com/api/trade2/data/items', TRADE_HEADERS),
    ]);
    const enCats = enData?.result || [];
    const ruCats = ruData?.result || [];
    const ruCatById = new Map(ruCats.map((c) => [c.id, c]));

    for (const enCat of enCats) {
      const ruCat = ruCatById.get(enCat.id);
      if (!ruCat || !Array.isArray(enCat.entries) || !Array.isArray(ruCat.entries)) continue;
      if (enCat.id === 'gem') continue; // handled separately

      const sig = (e) => `${e && e.flags && e.flags.unique ? 'U' : 'B'}|${(e && e.disc) || ''}`;
      let ei = 0;
      let ri = 0;
      while (ei < enCat.entries.length && ri < ruCat.entries.length) {
        let ee = enCat.entries[ei];
        let re = ruCat.entries[ri];
        if (sig(ee) !== sig(re)) {
          // Try small lookahead alignment when EN and RU category lengths differ by 1-3 items
          let aligned = false;
          if (ruCat.entries.length > enCat.entries.length) {
            for (let k = 1; k <= 3 && ri + k < ruCat.entries.length; k++) {
              if (sig(ee) === sig(ruCat.entries[ri + k])) {
                ri += k;
                re = ruCat.entries[ri];
                aligned = true;
                break;
              }
            }
          } else {
            for (let k = 1; k <= 3 && ei + k < enCat.entries.length; k++) {
              if (sig(enCat.entries[ei + k]) === sig(re)) {
                ei += k;
                ee = enCat.entries[ei];
                aligned = true;
                break;
              }
            }
          }
          if (!aligned) break;
        }
        if (ee && re) {
          if (ee.name && re.name && !enToRuUnique.has(ee.name.toLowerCase())) {
            enToRuUnique.set(ee.name.toLowerCase(), re.name);
          }
          if (ee.type && re.type && !enToRuBase.has(ee.type.toLowerCase())) {
            enToRuBase.set(ee.type.toLowerCase(), re.type);
          }
        }
        ei++;
        ri++;
      }
    }
    console.log(`Trade2 localization loaded: ${enToRuBase.size} bases, ${enToRuUnique.size} uniques`);
  } catch (err) {
    console.warn(`Warning: Trade2 RU localization unavailable (${err.message}); falling back to EN names.`);
  }
  return { enToRuBase, enToRuUnique };
}

function formatReqAttrRu(req) {
  if (!req) return '';
  const parts = [];
  if (req.str) parts.push(`Сила ${req.str}`);
  if (req.dex) parts.push(`Ловк. ${req.dex}`);
  if (req.int) parts.push(`Инт. ${req.int}`);
  return parts.join(', ');
}

async function main() {
  const availableFiles = new Set(fs.readdirSync(gearDir).filter((f) => f.endsWith('.webp')));
  const existingIcons = loadExistingGearIcons();
  const { enToRuBase, enToRuUnique } = await loadTradeLocalizationMaps();

  const [basesList, uniquesList] = await Promise.all([
    fetchJson('https://api.github.com/repos/PathOfBuildingCommunity/PathOfBuilding-PoE2/contents/src/Data/Bases?ref=dev', GITHUB_API_HEADERS),
    fetchJson('https://api.github.com/repos/PathOfBuildingCommunity/PathOfBuilding-PoE2/contents/src/Data/Uniques?ref=dev', GITHUB_API_HEADERS),
  ]);

  const baseFiles = (Array.isArray(basesList) ? basesList : []).filter(
    (f) => f.type === 'file' && f.name.endsWith('.lua') && !EXCLUDED_BASE_FILES.has(f.name.toLowerCase())
  );
  const uniqueFiles = (Array.isArray(uniquesList) ? uniquesList : []).filter(
    (f) => f.type === 'file' && f.name.endsWith('.lua') && !EXCLUDED_UNIQUE_FILES.has(f.name.toLowerCase())
  );

  const usedIds = new Set();
  const baseByNameEn = new Map();
  const items = [];
  let ruTranslatedCount = 0;

  // Fetch & parse all base Lua files
  const baseContents = await Promise.all(
    baseFiles.map(async (f) => ({
      name: f.name,
      text: await fetchText(f.download_url, GITHUB_API_HEADERS),
    }))
  );

  let basesCount = 0;
  for (const bf of baseContents) {
    const parsedBases = parseBaseLuaFile(bf.text);
    for (const b of parsedBases) {
      const slotType = mapClassToSlot(b.itemClassEn, b.nameEn);
      if (!slotType) continue;
      if (baseByNameEn.has(b.nameEn.toLowerCase())) continue;

      const ruName = enToRuBase.get(b.nameEn.toLowerCase()) || null;
      if (ruName) ruTranslatedCount++;
      const iconImg =
        existingIcons.byBaseEn.get(b.nameEn.toLowerCase()) ||
        existingIcons.byNameEn.get(b.nameEn.toLowerCase()) ||
        pickFallbackIcon(b.itemClassEn, slotType, b.armour, b.nameEn, availableFiles);

      const entry = {
        id: slugifyId('db_b', b.nameEn, usedIds),
        r: 'base',
        s: slotType,
        cEn: b.itemClassEn,
        cRu: SLOT_CLASS_RU[b.itemClassEn] || b.itemClassEn,
        nEn: b.nameEn,
        nRu: ruName || b.nameEn,
        bEn: b.nameEn,
        bRu: ruName || b.nameEn,
        th: b.twoHanded ? 1 : 0,
        lv: b.req.level || 0,
        rq: formatReqAttrRu(b.req),
        sk: Math.min(4, b.socketLimit || 0),
        ic: iconImg,
        im: b.implicitEn || '',
        st: b.statsRu,
        m: [],
      };
      baseByNameEn.set(b.nameEn.toLowerCase(), entry);
      items.push(entry);
      basesCount++;
    }
  }

  // Fetch & parse all unique Lua files
  const uniqueContents = await Promise.all(
    uniqueFiles.map(async (f) => ({
      name: f.name,
      text: await fetchText(f.download_url, GITHUB_API_HEADERS),
    }))
  );

  const seenUniques = new Set();
  let uniquesCount = 0;
  for (const uf of uniqueContents) {
    const parsedUniques = parseUniqueLuaFile(uf.text);
    for (const u of parsedUniques) {
      const key = `${u.nameEn.toLowerCase()}|${u.baseEn.toLowerCase()}`;
      if (seenUniques.has(key)) continue;
      seenUniques.add(key);

      const base = baseByNameEn.get(u.baseEn.toLowerCase());
      if (!base) continue;

      const ruUnique = enToRuUnique.get(u.nameEn.toLowerCase()) || null;
      if (ruUnique) ruTranslatedCount++;
      const ruBase = base.bRu || enToRuBase.get(u.baseEn.toLowerCase()) || u.baseEn;

      const iconImg =
        existingIcons.byNameEn.get(u.nameEn.toLowerCase()) ||
        base.ic;

      items.push({
        id: slugifyId('db_u', u.nameEn, usedIds),
        r: 'unique',
        s: base.s,
        cEn: base.cEn,
        cRu: base.cRu,
        nEn: u.nameEn,
        nRu: ruUnique || u.nameEn,
        bEn: u.baseEn,
        bRu: ruBase,
        th: base.th,
        lv: u.reqLevel || base.lv || 0,
        rq: base.rq || '',
        sk: base.sk || 0,
        ic: iconImg,
        im: u.implicitEn || base.im || '',
        st: base.st || [],
        m: u.modsEn || [],
      });
      uniquesCount++;
    }
  }

  const meta = {
    source: 'PathOfBuildingCommunity/PathOfBuilding-PoE2 (dev) + PoE 2 Trade API (RU/EN)',
    updatedAt: new Date().toISOString().slice(0, 10),
    basesCount,
    uniquesCount,
    totalCount: items.length,
    ruTranslatedCount,
  };

  const fileContent = `/* Auto-generated by tools/sync_poe2_items.mjs — do not edit manually */
(function () {
  window.POE2 = window.POE2 || {};
  const meta = ${JSON.stringify(meta)};
  const raw = ${JSON.stringify(items)};
  const byId = Object.create(null);
  const bySlot = Object.create(null);
  const byNameEn = Object.create(null);
  const fullItems = raw.map(function (it) {
    const obj = {
      id: it.id,
      rarity: it.r === 'unique' ? 'unique' : 'rare',
      isBase: it.r !== 'unique',
      slotType: it.s,
      twoHanded: Boolean(it.th),
      itemClassEn: it.cEn,
      itemClassRu: it.cRu,
      nameEn: it.nEn,
      nameRu: it.nRu,
      baseEn: it.bEn,
      baseRu: it.bRu,
      reqLevel: it.lv,
      reqAttrRu: it.rq,
      reqAttrEn: it.rq,
      sockets: it.sk,
      iconImg: it.ic,
      implicitRu: it.im || null,
      implicitEn: it.im || null,
      baseStatsRu: it.st || [],
      uniqueModsRu: it.m || [],
      uniqueModsEn: it.m || []
    };
    byId[obj.id] = obj;
    if (!bySlot[obj.slotType]) bySlot[obj.slotType] = [];
    bySlot[obj.slotType].push(obj);
    const nameKey = obj.nameEn.toLowerCase();
    if (!byNameEn[nameKey]) byNameEn[nameKey] = obj;
    return obj;
  });
  window.POE2.ITEMS_DB = { meta, items: fullItems, byId, bySlot, byNameEn };
})();
`;

  fs.writeFileSync(outPath, fileContent, 'utf8');
  console.log(
    `SYNC_ITEMS_OK: total=${items.length} bases=${basesCount} uniques=${uniquesCount} ruTranslated=${ruTranslatedCount} sizeKB=${Math.round(Buffer.byteLength(fileContent, 'utf8') / 1024)}`
  );
}

main().catch((err) => {
  console.error('SYNC_ITEMS_FAILED:', err);
  process.exit(1);
});

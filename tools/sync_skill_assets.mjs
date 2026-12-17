import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const gemsPath = path.join(rootDir, 'js', 'data', 'gems.js');
const outDir = path.join(rootDir, 'assets', 'skills');
const manifestOut = process.argv[2] || null;

const HEADERS = { 'User-Agent': 'Mozilla/5.0' };

const sandbox = { window: { POE2: {} } };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(gemsPath, 'utf8'), sandbox);
const GEMS = sandbox.window.POE2.GEMS;

// Verified overrides for renamed, special, or PoE 1 fallback gems
const OVERRIDES = {
  galvanic_shards: {
    nameRu: 'Электризующие снаряды',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/rapidshotstormblast.webp',
    source: 'poe2db:Galvanic_Rounds',
  },
  shockburst_rounds: {
    nameRu: 'Электровспышечные осколки',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/burstshotstormblast.webp',
    source: 'poe2db:Shockburst_Shards',
  },
  parry: {
    nameRu: 'Парирование',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/huntressbucklerparry.webp',
    source: 'poe2db:Parry',
  },
  conductivity: {
    nameRu: 'Проводимость',
    iconUrl: 'https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/4K/Conductivity.webp',
    source: 'poe2db:Conductivity',
  },
  hypothermia: {
    nameRu: 'Обморожение',
    iconUrl: 'https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/4K/Frostbite.webp',
    source: 'poe2db:Hypothermia',
  },
  flammability: {
    nameRu: 'Горючесть',
    iconUrl: 'https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/4K/Flammability.webp',
    source: 'poe2db:Flammability',
  },
  maul_bear: {
    nameRu: 'Трёпка',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/druidbearmaul.webp',
    source: 'poe2db:Maul',
  },
  lightning_storm: {
    nameRu: 'Гроза',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/lightningstormskill.webp',
    source: 'poe2db:Thunderstorm',
  },
  blade_flurry: {
    nameRu: 'Порыв клинков',
    iconUrl: 'https://cdn.poedb.tw/image/Art/2DArt/SkillIcons/ChargedAttack.webp',
    source: 'poedb:Blade_Flurry',
  },
  riposte: {
    nameRu: 'Ответный выпад',
    iconUrl: 'https://cdn.poedb.tw/image/Art/2DArt/SkillIcons/Riposte.webp',
    source: 'poedb:Riposte',
  },
  ambush_strike: {
    nameRu: 'Засада',
    iconUrl: 'https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/AmbushIcon.webp',
    source: 'poe2db:Ambush',
  },
  venom_gyre: {
    nameRu: 'Круг яда',
    iconUrl: 'https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/SnappingAdder.webp',
    source: 'poe2db:Venom_Gyre',
  },
  lightning_trap: {
    nameRu: 'Ловушка молний',
    iconUrl: 'https://cdn.poedb.tw/image/Art/2DArt/SkillIcons/LightningProjectileTrap.webp',
    source: 'poedb:Lightning_Trap',
  },
  bear_trap: {
    nameRu: 'Медвежий капкан',
    iconUrl: 'https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/beartrap.webp',
    source: 'poe2db/poedb:Bear_Trap',
  },
  cast_on_freeze: {
    nameRu: 'Сотворение чар при заморозке',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/castonfreezeskill.webp',
    source: 'poe2db:Cast_on_Freeze',
  },
  cast_on_shock: {
    nameRu: 'Сотворение чар при шоке',
    iconUrl: 'https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/castonshockskill.webp',
    source: 'poe2db:Cast_on_Shock',
  },
};

const SUPPORT_SLUGS = {
  martial_tempo: ['Rapid_Attacks_I', 'Rapid_Attacks_II', 'Martial_Tempo'],
  arcane_tempo: ['Rapid_Casting_I', 'Rapid_Casting_II', 'Arcane_Tempo'],
  magnified_effect: ['Magnified_Area_I', 'Magnified_Area_II', 'Magnified_Effect'],
  concentrated_effect: ['Concentrated_Area', 'Concentrated_Effect'],
  primal_armament: ['Elemental_Armament_I', 'Elemental_Armament_II', 'Primal_Armament'],
  scattershot: ['Multishot_I', 'Multishot_II', 'Scattershot'],
  fire_infusion: ['Fire_Attunement', 'Fire_Infusion'],
  lightning_infusion: ['Lightning_Attunement', 'Lightning_Infusion'],
  cold_infusion: ['Cold_Attunement', 'Cold_Infusion'],
  persistence: ['Prolonged_Duration_I', 'Prolonged_Duration_II', 'Persistence'],
  fast_forward: ['Compressed_Duration_I', 'Compressed_Duration_II', 'Fast_Forward'],
  ingenuity: ['Cooldown_Recovery_I', 'Cooldown_Recovery_II', 'Ingenuity'],
  inspiration: ['Efficiency_I', 'Efficiency_II', 'Inspiration'],
  glaciation: ['Freeze', 'Glaciation'],
  overpower: ['Stun_I', 'Stun_II', 'Overpower', 'Overpower_I', 'Overpower_II'],
};

function isPassiveIcon(url) {
  return !url || url.toLowerCase().includes('/passives/');
}

function cleanSupportRu(nameRu) {
  return String(nameRu || '')
    .replace(/\s+(?:I|II|III)$/, '')
    .trim();
}

async function parseListingPage(url) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${r.status}`);
  }
  const html = await r.text();
  const map = new Map();
  const bySlug = new Map();
  const re =
    /<a href="([^"]+)"[^>]*><img[^>]+src="([^"]+)"[^>]*><\/a><\/div><figcaption[^>]*><a[^>]+href="\/ru\/([^"]+)"[^>]*>([^<]+)<\/a>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const slug = m[3].trim();
    const icon = m[2].trim();
    const nameRu = m[4].trim();
    const key = slug.replace(/_/g, ' ').toLowerCase();
    const entry = { slug, nameRu, icon };
    if (!map.has(key)) map.set(key, entry);
    if (!bySlug.has(slug.toLowerCase())) bySlug.set(slug.toLowerCase(), entry);
  }
  return { map, bySlug };
}

async function probeDirectPage(base, slug) {
  const url = `${base}/ru/${slug}`;
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) return null;
  const html = await r.text();
  const rawTitle = (html.match(/<title>([^<]+)<\/title>/i)?.[1] || '').trim();
  const title = rawTitle.replace(/\s*-\s*PoE2?DB.*$/i, '').trim();
  if (!title || /404|not found/i.test(title)) return null;
  // Prefer authentic skill/support icon over /passives/
  const allSkillIcons = [
    ...new Set(
      html.match(
        /https?:\/\/cdn\.poe2?db\.tw\/image\/(?:art\/2dart\/skillicons|Art\/2DArt\/SkillIcons)\/[^"'\s>]+/gi
      ) || []
    ),
  ];
  const icon = allSkillIcons.find((u) => !isPassiveIcon(u)) || null;
  if (!icon) return null;
  const looksRussian = /[а-яё]/i.test(title);
  return { nameRu: looksRussian ? title : null, icon, source: `${base}:${slug}` };
}

function isValidWebp(buf) {
  if (!buf || buf.length < 16) return false;
  return (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

async function downloadIcon(url, destPath) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) {
    throw new Error(`HTTP ${r.status} downloading ${url}`);
  }
  const arr = new Uint8Array(await r.arrayBuffer());
  const buf = Buffer.from(arr);
  if (!isValidWebp(buf)) {
    throw new Error(`Invalid WebP header from ${url} (len=${buf.length})`);
  }
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function resolveGem(gem, cat, listings) {
  const { sk, sp, sup, all } = listings;
  if (OVERRIDES[gem.id]) {
    return { ...OVERRIDES[gem.id], oldRu: gem.nameRu };
  }

  const key = gem.nameEn.toLowerCase();
  const primary = cat === 'active' ? sk : cat === 'spirit' ? sp : sup;
  let hit = primary.map.get(key) || all.map.get(key);
  if (hit && !isPassiveIcon(hit.icon)) {
    return {
      nameRu: cat === 'support' ? cleanSupportRu(hit.nameRu) : hit.nameRu,
      iconUrl: hit.icon,
      source: `poe2db_listing:${hit.slug}`,
      oldRu: gem.nameRu,
    };
  }

  // Try tiered / renamed support candidates in listing
  const baseSlug = gem.nameEn.replace(/\s+/g, '_');
  const candidates = [];
  if (SUPPORT_SLUGS[gem.id]) candidates.push(...SUPPORT_SLUGS[gem.id]);
  candidates.push(`${baseSlug}_I`, `${baseSlug}_II`, `${baseSlug}_III`, baseSlug);

  for (const slug of candidates) {
    const lHit = sup.bySlug.get(slug.toLowerCase()) || all.bySlug.get(slug.toLowerCase());
    if (lHit && !isPassiveIcon(lHit.icon)) {
      return {
        nameRu: cat === 'support' ? cleanSupportRu(lHit.nameRu) : lHit.nameRu,
        iconUrl: lHit.icon,
        source: `poe2db_listing:${lHit.slug}`,
        oldRu: gem.nameRu,
      };
    }
  }

  // Direct probe on poe2db.tw then poedb.tw
  for (const slug of candidates) {
    const p2 = await probeDirectPage('https://poe2db.tw', slug);
    if (p2) {
      return {
        nameRu: p2.nameRu ? (cat === 'support' ? cleanSupportRu(p2.nameRu) : p2.nameRu) : gem.nameRu,
        iconUrl: p2.icon,
        source: p2.source,
        oldRu: gem.nameRu,
      };
    }
  }
  for (const slug of [baseSlug, ...(SUPPORT_SLUGS[gem.id] || [])]) {
    const p1 = await probeDirectPage('https://poedb.tw', slug);
    if (p1) {
      return {
        nameRu: p1.nameRu ? (cat === 'support' ? cleanSupportRu(p1.nameRu) : p1.nameRu) : gem.nameRu,
        iconUrl: p1.icon,
        source: p1.source,
        oldRu: gem.nameRu,
      };
    }
  }

  return null;
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const [sk, sp, sup] = await Promise.all([
    parseListingPage('https://poe2db.tw/ru/Skill_Gems'),
    parseListingPage('https://poe2db.tw/ru/Spirit_Gems'),
    parseListingPage('https://poe2db.tw/ru/Support_Gems'),
  ]);
  const all = {
    map: new Map([...sup.map, ...sp.map, ...sk.map]),
    bySlug: new Map([...sup.bySlug, ...sp.bySlug, ...sk.bySlug]),
  };
  const listings = { sk, sp, sup, all };

  const manifest = [];
  const unresolved = [];

  for (const cat of ['active', 'spirit', 'support']) {
    for (const gem of GEMS[cat]) {
      const resolved = await resolveGem(gem, cat, listings);
      if (!resolved || isPassiveIcon(resolved.iconUrl)) {
        unresolved.push({ id: gem.id, category: cat, nameEn: gem.nameEn, oldRu: gem.nameRu });
        continue;
      }
      const destRel = `assets/skills/${gem.id}.webp`;
      const destAbs = path.join(rootDir, destRel);
      const bytes = await downloadIcon(resolved.iconUrl, destAbs);
      manifest.push({
        id: gem.id,
        category: cat,
        nameEn: gem.nameEn,
        oldRu: gem.nameRu,
        newRu: resolved.nameRu,
        iconImg: destRel,
        iconUrl: resolved.iconUrl,
        source: resolved.source,
        bytes,
      });
    }
  }

  if (manifestOut) {
    fs.mkdirSync(path.dirname(manifestOut), { recursive: true });
    fs.writeFileSync(manifestOut, JSON.stringify({ manifest, unresolved }, null, 2), 'utf8');
  }

  const byCat = { active: 0, spirit: 0, support: 0 };
  for (const m of manifest) byCat[m.category]++;
  console.log(
    `Resolved: active ${byCat.active}/${GEMS.active.length}, spirit ${byCat.spirit}/${GEMS.spirit.length}, support ${byCat.support}/${GEMS.support.length}, unresolved ${unresolved.length}`
  );
  if (unresolved.length) {
    console.log('UNRESOLVED:', JSON.stringify(unresolved, null, 2));
  }
  const changed = manifest.filter((m) => m.oldRu !== m.newRu);
  console.log(`Russian name changes (${changed.length}):`);
  for (const c of changed) {
    console.log(`  [${c.category}] ${c.id} (${c.nameEn}): "${c.oldRu}" => "${c.newRu}" [${c.source}]`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

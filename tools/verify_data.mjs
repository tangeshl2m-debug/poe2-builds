import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const DATA_FILES = [
  'js/data/classes.js',
  'js/data/gems.js',
  'js/data/poe2RealTree.js',
  'js/data/realBuildPaths.js',
  'js/data/treeI18n.js',
  'js/data/jewels.js',
  'js/data/passiveTree.js',
  'js/data/poe2ItemsDb.js',
  'js/data/gearCatalog.js',
  'js/data/builds.js',
  'js/config/supabaseConfig.js',
  'js/engine/shareCodec.js',
  'js/engine/communityService.js',
  'js/engine/i18n.js',
  'js/engine/state.js',
  'js/engine/studioStore.js',
];

const storageMap = new Map();
const windowStub = {
  POE2: {},
  location: { hash: '' },
};
const sandbox = {
  window: windowStub,
  localStorage: {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k),
  },
  console,
  TextEncoder,
  TextDecoder,
  Uint8Array,
  JSON,
  Math,
  Date,
  Set,
  Map,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Error,
  RegExp,
  Promise,
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const relPath of DATA_FILES) {
  const fullPath = path.join(rootDir, relPath);
  const code = fs.readFileSync(fullPath, 'utf8');
  vm.runInContext(code, sandbox, { filename: relPath });
}

const {
  CLASSES = [],
  BUILDS = [],
  GEMS = {},
  GemLookup = {},
  PASSIVE_TREE = {},
  GEAR_ITEMS = {},
  CLASS_DEFAULT_GEAR = {},
  BUILD_LOADOUTS = {},
} = windowStub.POE2;
const nodeMap = PASSIVE_TREE.nodeMap || {};
const errors = [];

if (CLASSES.length !== 10) {
  errors.push(`Expected 10 classes, got ${CLASSES.length}`);
}

const classById = new Map(CLASSES.map((c) => [c.id, c]));

for (const b of BUILDS) {
  const cls = classById.get(b.classId);
  if (!cls) {
    errors.push(`Build ${b.id}: unknown classId "${b.classId}"`);
    continue;
  }
  const asc = (cls.ascendancies || []).find((a) => a.id === b.ascendancyId);
  if (!asc) {
    errors.push(`Build ${b.id}: unknown ascendancyId "${b.ascendancyId}" for class "${b.classId}"`);
  }

  for (const stageKey of ['acts', 'cruel', 'endgame']) {
    const stageNodes = b.stages?.[stageKey]?.nodes;
    if (!Array.isArray(stageNodes) || stageNodes.length === 0) {
      errors.push(`Build ${b.id}: empty or missing stages.${stageKey}.nodes`);
      continue;
    }
    for (const nid of stageNodes) {
      if (!nodeMap[String(nid)]) {
        errors.push(`Build ${b.id}: stages.${stageKey}.nodes has unknown nodeId "${nid}"`);
        break;
      }
    }
  }

  if (!Array.isArray(b.ascAllocated) || b.ascAllocated.length === 0) {
    errors.push(`Build ${b.id}: missing ascAllocated`);
  } else {
    for (const aid of b.ascAllocated) {
      const node = nodeMap[String(aid)];
      if (!node) {
        errors.push(`Build ${b.id}: unknown asc nodeId "${aid}"`);
        break;
      }
    }
  }

  for (const entry of b.skills?.active || []) {
    if (!GemLookup[entry.gemId]) {
      errors.push(`Build ${b.id}: unknown active gemId "${entry.gemId}"`);
    }
    for (const supId of entry.supports || []) {
      if (!GemLookup[supId]) {
        errors.push(`Build ${b.id}: unknown support gemId "${supId}"`);
      }
    }
  }

  for (const entry of b.skills?.spiritGems || []) {
    if (!GemLookup[entry.gemId]) {
      errors.push(`Build ${b.id}: unknown spirit gemId "${entry.gemId}"`);
    }
    for (const supId of entry.supports || []) {
      if (!GemLookup[supId]) {
        errors.push(`Build ${b.id}: unknown spirit support gemId "${supId}"`);
      }
    }
  }
}

let validIcons = 0;
for (const cat of ['active', 'spirit', 'support']) {
  for (const g of GEMS[cat] || []) {
    if (!g.nameRu || !g.nameEn) {
      errors.push(`Gem ${cat}/${g.id}: missing nameRu or nameEn`);
    }
    if (!g.iconImg || !g.iconImg.startsWith('assets/skills/')) {
      errors.push(`Gem ${cat}/${g.id}: invalid iconImg "${g.iconImg}"`);
      continue;
    }
    const iconAbs = path.join(rootDir, g.iconImg);
    if (!fs.existsSync(iconAbs)) {
      errors.push(`Gem ${cat}/${g.id}: missing icon file "${g.iconImg}"`);
      continue;
    }
    const buf = fs.readFileSync(iconAbs);
    const isWebp =
      buf.length > 100 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isWebp) {
      errors.push(`Gem ${cat}/${g.id}: invalid or corrupt WebP "${g.iconImg}" (${buf.length} bytes)`);
      continue;
    }
    validIcons++;
  }
}

const authorBuilds = BUILDS.filter((b) => b.tier === 'S+').length;
const totalGems = Object.keys(GemLookup).length;

let validGearIcons = 0;
const gearEntries = Object.values(GEAR_ITEMS);
for (const item of gearEntries) {
  if (!item.nameRu || !item.nameEn || !item.itemClassRu) {
    errors.push(`GearItem ${item.id}: missing nameRu, nameEn, or itemClassRu`);
  }
  if (!item.iconImg || !item.iconImg.startsWith('assets/gear/')) {
    errors.push(`GearItem ${item.id}: invalid iconImg "${item.iconImg}"`);
    continue;
  }
  const iconAbs = path.join(rootDir, item.iconImg);
  if (!fs.existsSync(iconAbs)) {
    errors.push(`GearItem ${item.id}: missing icon file "${item.iconImg}"`);
    continue;
  }
  const buf = fs.readFileSync(iconAbs);
  const isWebp =
    buf.length > 100 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';
  if (!isWebp) {
    errors.push(`GearItem ${item.id}: invalid or corrupt WebP "${item.iconImg}" (${buf.length} bytes)`);
    continue;
  }
  validGearIcons++;
}

function validateLoadout(label, loadout) {
  if (!loadout) {
    errors.push(`${label}: missing loadout`);
    return;
  }
  const slotKeys = ['weapon', 'offhand', 'helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring1', 'ring2', 'lifeFlask', 'manaFlask'];
  for (const sk of slotKeys) {
    if (!(sk in loadout)) {
      errors.push(`${label}: missing slot "${sk}"`);
      continue;
    }
    const val = loadout[sk];
    if (val !== null && val !== '__two_handed__' && !GEAR_ITEMS[val]) {
      errors.push(`${label}: slot "${sk}" references unknown itemId "${val}"`);
    }
  }
  if (loadout.weapon2 && !GEAR_ITEMS[loadout.weapon2]) {
    errors.push(`${label}: weapon2 references unknown itemId "${loadout.weapon2}"`);
  }
  if (loadout.offhand2 && loadout.offhand2 !== '__two_handed__' && !GEAR_ITEMS[loadout.offhand2]) {
    errors.push(`${label}: offhand2 references unknown itemId "${loadout.offhand2}"`);
  }
  if (loadout.ring3 && !GEAR_ITEMS[loadout.ring3]) {
    errors.push(`${label}: ring3 references unknown itemId "${loadout.ring3}"`);
  }
  if (!Array.isArray(loadout.charms) || loadout.charms.length < 3) {
    errors.push(`${label}: charms must have at least 3 entries`);
  } else {
    for (const cid of loadout.charms) {
      if (!GEAR_ITEMS[cid]) {
        errors.push(`${label}: unknown charm itemId "${cid}"`);
      }
    }
  }
}

for (const cls of CLASSES) {
  validateLoadout(`ClassDefault ${cls.id}`, CLASS_DEFAULT_GEAR[cls.id]);
}
for (const b of BUILDS) {
  validateLoadout(`BuildLoadout ${b.id}`, BUILD_LOADOUTS[b.id]);
}

const GearCatalog = windowStub.POE2.GearCatalog;
const fallbacks = GearCatalog.UNIQUE_FALLBACKS || {};
let tierChecks = 0;

for (const b of BUILDS) {
  const fakeStateBase = {
    sourceBuildId: b.id,
    classId: b.classId,
    ascendancyId: b.ascendancyId,
    gear: b.gear,
  };
  for (const tierKey of ['budget', 'mid', 'endgame']) {
    const resolved = GearCatalog.resolveBuildEquipment({ ...fakeStateBase, gearTier: tierKey }, 1);
    tierChecks++;
    const slots = resolved.slots || {};
    const expectedLockedCharms = tierKey === 'budget' ? 2 : tierKey === 'mid' ? 1 : 0;
    const actualLockedCharms = ['charm1', 'charm2', 'charm3'].filter((ck) => slots[ck]?.isLocked).length;
    if (actualLockedCharms !== expectedLockedCharms) {
      errors.push(`Tier ${b.id}/${tierKey}: expected ${expectedLockedCharms} locked charms, got ${actualLockedCharms}`);
    }
    for (const [sk, sd] of Object.entries(slots)) {
      if (!sd.isLocked && !sd.isEmpty && sd.item) {
        if (!GEAR_ITEMS[sd.item.id]) {
          errors.push(`Tier ${b.id}/${tierKey}/${sk}: unknown resolved item "${sd.item.id}"`);
        }
        const rule = fallbacks[sd.item.id];
        if (rule) {
          if (tierKey === 'budget' && (rule.minTier === 'mid' || rule.minTier === 'endgame')) {
            errors.push(`Tier ${b.id}/budget/${sk}: item "${sd.item.id}" has minTier=${rule.minTier} and should be downgraded`);
          }
          if (tierKey === 'mid' && rule.minTier === 'endgame') {
            errors.push(`Tier ${b.id}/mid/${sk}: item "${sd.item.id}" has minTier=endgame and should be downgraded`);
          }
        }
      }
    }
  }
  const cmpRows = GearCatalog.resolveAllTiersComparison({ ...fakeStateBase, gearTier: 'endgame' }, 1);
  if (!Array.isArray(cmpRows) || cmpRows.length < 15) {
    errors.push(`Roadmap ${b.id}: expected >=15 rows, got ${cmpRows?.length}`);
  }
}

// Check CommunityService & Custom Build State
const { CommunityService, Store } = sandbox.window.POE2;
if (!CommunityService || typeof CommunityService.getMode !== 'function') {
  errors.push('CommunityService missing or invalid');
} else {
  const defaultCfg = CommunityService.getConfig();
  if (CommunityService.getMode() !== 'supabase' || !defaultCfg.url.startsWith('https://') || defaultCfg.anonKey.length <= 10) {
    errors.push(`Expected configured Supabase mode by default, got '${CommunityService.getMode()}'`);
  }
  const savedSupabaseCfg = sandbox.window.POE2.SUPABASE_CONFIG;
  sandbox.window.POE2.SUPABASE_CONFIG = { url: '', anonKey: '' };
  if (CommunityService.getMode() !== 'local') {
    errors.push(`Expected fallback mode 'local' when config cleared, got '${CommunityService.getMode()}'`);
  }
  await CommunityService.init();
  const regRes = await CommunityService.signUp('verify@exileforge.test', 'secret123', 'TestExile');
  if (!regRes?.user?.id || regRes.user.email !== 'verify@exileforge.test') {
    errors.push('CommunityService.signUp local fallback failed');
  }
  Store.startBlankCustomBuild('ranger', 'deadeye', 'Test Blank Ranger', 'community');

  // Verify I18n module preserves getNodeText and switches RU <-> EN
  const I18n = sandbox.window.POE2.I18n;
  if (!I18n || typeof I18n.t !== 'function' || typeof I18n.getNodeText !== 'function') {
    errors.push('I18n missing t() or lost treeI18n getNodeText()');
  } else {
    const ruTab = I18n.t('tab.classes');
    Store.toggleLang();
    const enTab = I18n.t('tab.classes');
    if (ruTab === enTab || storageMap.get('poe2_forge_lang_v1') !== 'en') {
      errors.push(`I18n toggle failed: ru="${ruTab}", en="${enTab}", stored="${storageMap.get('poe2_forge_lang_v1')}"`);
    }
    Store.toggleLang();
  }
  const blankSt = Store.getState();
  if (
    blankSt.allocatedNodes.length !== 1 ||
    blankSt.skills.active.length !== 0 ||
    !Array.isArray(blankSt.skills.spiritGems) ||
    !Array.isArray(blankSt.rotation?.clear) ||
    !Array.isArray(blankSt.rotation?.boss)
  ) {
    errors.push('Store.startBlankCustomBuild did not reset nodes/skills/rotation cleanly');
  }

  // Verify full PoE 2 Items DB
  const itemsDb = sandbox.window.POE2.ITEMS_DB;
  if (!itemsDb || !Array.isArray(itemsDb.items) || itemsDb.items.length < 500) {
    errors.push(`Expected ITEMS_DB with >=500 items, got ${itemsDb?.items?.length || 0}`);
  } else {
    let missingDbIcons = 0;
    for (const it of itemsDb.items) {
      const fp = path.join(rootDir, String(it.iconImg || '').replace(/\//g, path.sep));
      if (!it.iconImg || !fs.existsSync(fp)) missingDbIcons++;
    }
    if (missingDbIcons > 0) errors.push(`ITEMS_DB has ${missingDbIcons} items with missing local iconImg`);

    const anyUnique = itemsDb.items.find((x) => x.rarity === 'unique' && x.slotType === 'helmet');
    if (!anyUnique) {
      errors.push('ITEMS_DB missing unique helmet sample');
    } else {
      Store.setSlotItem('helmet', anyUnique.id, 'endgame');
      const eq = GearCatalog.resolveBuildEquipment(Store.getState(), 1, 'endgame', false);
      if (eq.slots.helmet?.item?.id !== anyUnique.id) {
        errors.push('Store.setSlotItem did not apply ITEMS_DB unique to resolved helmet slot');
      }
    }
  }

  // Verify custom guide persistence through export/import payload
  Store.setGuideContent({
    pros: ['Плюс 1'],
    cons: ['Минус 1'],
    levelingNotes: 'Гайд по прокачке тест',
    rotation: {
      clear: [{ step: 1, skill: 'Lightning Arrow', detail: 'Clear packs' }],
      boss: [{ step: 1, skill: 'Lightning Rod', detail: 'Drop rods' }],
    },
  });
  const exported = Store.exportBuildPayload();
  Store.startBlankCustomBuild('warrior', 'titan', 'Reset', 'community');
  Store.importBuildPayload(exported);
  if (
    Store.getState().levelingNotes !== 'Гайд по прокачке тест' ||
    Store.getState().pros[0] !== 'Плюс 1' ||
    Store.getState().rotation.clear[0]?.skill !== 'Lightning Arrow'
  ) {
    errors.push('Custom guide/rotation did not survive exportBuildPayload -> importBuildPayload');
  }

  Store.startBlankCustomBuild('ranger', 'deadeye', 'Test Blank Ranger', 'community');

  // Verify StudioStore is 100% isolated from main Store
  const StudioStore = sandbox.window.POE2.StudioStore;
  if (!StudioStore || typeof StudioStore.resetBlank !== 'function') {
    errors.push('StudioStore missing or invalid');
  } else {
    Store.loadCuratedBuild(BUILDS[0].id);
    const mainTitleBefore = Store.getState().title;
    const mainNodesBefore = Store.getState().allocatedNodes.length;
    const mainSkillsBefore = Store.getState().skills.active.length;

    StudioStore.resetBlank('monk', 'invoker');
    StudioStore.setMeta({ title: 'Isolated Draft Test' });
    StudioStore.setActiveGem(-1, GEMS.active[0].id);
    StudioStore.addSpiritGem(GEMS.spirit[0].id);
    const dbHelmet = sandbox.window.POE2.ITEMS_DB.items.find((x) => x.rarity === 'unique' && x.slotType === 'helmet');
    StudioStore.setSlotItem('helmet', dbHelmet.id, 'endgame');
    StudioStore.setGuideContent({ pros: ['Studio Pro'], levelingNotes: 'Studio Note' });

    const studioEq = GearCatalog.resolveBuildEquipment(StudioStore.getState(), 1, 'endgame', false);
    if (studioEq.slots.helmet?.item?.id !== dbHelmet.id || !studioEq.slots.weapon?.isEmpty || !studioEq.slots.body?.isEmpty) {
      errors.push('StudioStore blank equipment did not isolate user-picked helmet from empty default slots');
    }

    if (
      Store.getState().title !== mainTitleBefore ||
      Store.getState().allocatedNodes.length !== mainNodesBefore ||
      Store.getState().skills.active.length !== mainSkillsBefore ||
      Store.getState().blankEquipment !== false
    ) {
      errors.push('StudioStore mutation leaked into main Store');
    }

    // Verify saveExternalBuild saves without mutating active build
    const savedExt = Store.saveExternalBuild(StudioStore.exportBuildPayload());
    if (!savedExt || Store.getState().title !== mainTitleBefore) {
      errors.push('Store.saveExternalBuild mutated main active build');
    }
    Store.deleteSavedBuild(savedExt.id);
    StudioStore.resetBlank('warrior', 'titan');
  }

  const pub = await CommunityService.publishBuild({
    title: 'Smoke Test Build',
    subtitle: 'Deadeye Check',
    description: 'Testing publish pipeline',
    classId: 'ranger',
    ascendancyId: 'deadeye',
    tags: ['Авторский'],
    isPublic: true,
    payload: Store.exportBuildPayload(),
  });
  if (!pub?.id || pub.likesCount !== 0) {
    errors.push('CommunityService.publishBuild failed in local mode');
  }
  const liked = await CommunityService.toggleLike(pub.id);
  if (!liked.liked || liked.likesCount !== 1) {
    errors.push('CommunityService.toggleLike failed in local mode');
  }
  await CommunityService.deleteBuild(pub.id);
  await CommunityService.signOut();
  sandbox.window.POE2.SUPABASE_CONFIG = savedSupabaseCfg;
}

console.log(
  `Classes: ${CLASSES.length} Builds: ${BUILDS.length} AuthorBuilds: ${authorBuilds} Gems: ${totalGems} Icons: ${validIcons} GearItems: ${gearEntries.length} GearIcons: ${validGearIcons} ItemsDB: ${sandbox.window.POE2.ITEMS_DB?.items?.length || 0} TierChecks: ${tierChecks} Errors: ${errors.length}`
);
if (errors.length > 0) {
  for (const err of errors) console.error('ERROR:', err);
  process.exit(1);
}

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
  'js/data/builds.js',
  'js/engine/shareCodec.js',
  'js/engine/state.js',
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

const { CLASSES = [], BUILDS = [], GEMS = {}, GemLookup = {}, PASSIVE_TREE = {} } = windowStub.POE2;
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

console.log(
  `Classes: ${CLASSES.length} Builds: ${BUILDS.length} AuthorBuilds: ${authorBuilds} Gems: ${totalGems} Icons: ${validIcons} Errors: ${errors.length}`
);
if (errors.length > 0) {
  for (const err of errors) console.error('ERROR:', err);
  process.exit(1);
}

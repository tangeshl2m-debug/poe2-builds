(function () {
  window.POE2 = window.POE2 || {};

  const realTree = window.POE2.REAL_TREE;
  const nodeMap = realTree ? realTree.nodes : {};
  const nodes = [];
  const mainAdjacency = {};
  const ascAdjacency = {};
  const edges = [];
  const seenEdges = new Set();

  Object.entries(nodeMap).forEach(([id, n]) => {
    const sid = String(id);
    n.id = sid;
    nodes.push(n);

    const isAsc = Boolean(n.a);
    const isOnlyImage = n.t === 8;

    if (!isOnlyImage) {
      if (isAsc) {
        if (!ascAdjacency[sid]) ascAdjacency[sid] = [];
      } else {
        if (!mainAdjacency[sid]) mainAdjacency[sid] = [];
      }
    }

    (n.c || []).forEach((conn) => {
      const cid = String(conn[0]);
      const orbit = Number(conn[1] || 0);
      const other = nodeMap[cid];
      if (!other) return;

      // Deduplicated edge key for rendering
      const eKey = sid < cid ? `${sid}_${cid}` : `${cid}_${sid}`;
      if (!seenEdges.has(eKey)) {
        seenEdges.add(eKey);
        edges.push([sid, cid, orbit]);
      }

      if (isOnlyImage || other.t === 8) return;
      const otherIsAsc = Boolean(other.a);
      if (isAsc !== otherIsAsc) return;
      if (isAsc && other.a !== n.a) return;

      const adj = isAsc ? ascAdjacency : mainAdjacency;
      if (!adj[sid]) adj[sid] = [];
      if (!adj[cid]) adj[cid] = [];
      if (!adj[sid].includes(cid)) adj[sid].push(cid);
      if (!adj[cid].includes(sid)) adj[cid].push(sid);
    });
  });

  window.POE2.PASSIVE_TREE = {
    nodes,
    edges,
    nodeMap,
    adjacency: mainAdjacency,
    mainAdjacency,
    ascAdjacency,
    orbitRadii: realTree ? realTree.orbitRadii : [],
    classes: realTree ? realTree.classes : {},
    sprites: realTree ? realTree.sprites : {},
    bounds: realTree ? realTree.bounds : { minX: -15000, maxX: 15000, minY: -15000, maxY: 15000 },
    maxPassives: 123,
    maxAscendancy: 8
  };

  function parseStatLine(line, totals) {
    if (!line) return;
    let m;

    // Attributes
    if ((m = line.match(/\+(\d+)\s+to\s+Strength/i))) totals.str += Number(m[1]);
    if ((m = line.match(/\+(\d+)\s+to\s+Dexterity/i))) totals.dex += Number(m[1]);
    if ((m = line.match(/\+(\d+)\s+to\s+Intelligence/i))) totals.int += Number(m[1]);
    if ((m = line.match(/\+(\d+)\s+to\s+all Attributes/i))) {
      const v = Number(m[1]);
      totals.str += v; totals.dex += v; totals.int += v;
    }
    if ((m = line.match(/\+(\d+)\s+to\s+Strength and Dexterity/i))) {
      const v = Number(m[1]);
      totals.str += v; totals.dex += v;
    }
    if ((m = line.match(/\+(\d+)\s+to\s+Strength and Intelligence/i))) {
      const v = Number(m[1]);
      totals.str += v; totals.int += v;
    }
    if ((m = line.match(/\+(\d+)\s+to\s+Dexterity and Intelligence/i))) {
      const v = Number(m[1]);
      totals.dex += v; totals.int += v;
    }

    // Flat & % Life / Mana / ES / Spirit
    if ((m = line.match(/\+(\d+)\s+to\s+maximum Life/i))) totals.life += Number(m[1]);
    if ((m = line.match(/(\d+)%\s+increased maximum Life/i))) totals.lifePct += Number(m[1]);
    if ((m = line.match(/\+(\d+)\s+to\s+maximum Mana/i))) totals.mana += Number(m[1]);
    if ((m = line.match(/(\d+)%\s+increased maximum Mana/i))) totals.manaPct += Number(m[1]);
    if ((m = line.match(/\+(\d+)\s+to\s+maximum Energy Shield/i))) totals.es += Number(m[1]);
    if ((m = line.match(/(\d+)%\s+increased maximum Energy Shield/i))) totals.esPct += Number(m[1]);
    if ((m = line.match(/\+(\d+)\s+to\s+Spirit/i))) totals.spiritMax += Number(m[1]);

    // Defences
    if ((m = line.match(/(\d+)%\s+increased Armour/i))) totals.armourPct += Number(m[1]);
    if ((m = line.match(/(\d+)%\s+increased Evasion Rating/i))) totals.evasionPct += Number(m[1]);
    if ((m = line.match(/(\d+)%\s+increased Armour and Evasion/i))) {
      const v = Number(m[1]);
      totals.armourPct += v; totals.evasionPct += v;
    }

    // Damage & Critical
    if ((m = line.match(/(\d+)%\s+increased Critical (?:Hit )?Chance/i))) totals.critChance += Number(m[1]);
    if ((m = line.match(/(\d+)%\s+increased (?:[\w\s]*?)Damage/i))) {
      totals.dpsPct += Math.min(45, Number(m[1]));
    }
    if ((m = line.match(/(\d+)%\s+increased (?:Attack|Spell|Cast) Speed/i))) {
      totals.dpsPct += Math.round(Number(m[1]) * 1.15);
    }
  }

  window.POE2.TreeUtils = {
    resolveNodeDisplay(node, classRealName) {
      if (!node) return { name: '', icon: '', stats: [] };
      if (node.o && classRealName && node.o[classRealName]) {
        const opt = node.o[classRealName];
        return {
          name: opt.n || node.n,
          icon: opt.i || node.i,
          stats: opt.s && opt.s.length ? opt.s : (node.s || [])
        };
      }
      return {
        name: node.n || '',
        icon: node.i || '',
        stats: node.s || []
      };
    },

    findShortestPath(originId, targetId, allocatedSet, mode = 'main', ascRealName = null) {
      const sidOrigin = String(originId);
      const sidTarget = String(targetId);
      if (allocatedSet.has(sidTarget)) return [];

      const adj = mode === 'asc' ? ascAdjacency : mainAdjacency;
      const targetNode = nodeMap[sidTarget];
      if (!targetNode || targetNode.t === 8) return [];
      if (mode === 'asc' && ascRealName && targetNode.a !== ascRealName) return [];
      if (mode === 'main' && targetNode.a) return [];

      // Prevent crossing through other class starts on main tree
      const otherStarts = new Set();
      if (mode === 'main') {
        Object.values(window.POE2.PASSIVE_TREE.classes).forEach((c) => {
          if (String(c.startNodeId) !== sidOrigin) otherStarts.add(String(c.startNodeId));
        });
      }

      const queue = [];
      const visited = new Set(otherStarts);
      const parent = {};

      const seeds = allocatedSet.size > 0 ? Array.from(allocatedSet).map(String) : [sidOrigin];
      seeds.forEach((id) => {
        visited.add(id);
        queue.push(id);
      });

      while (queue.length > 0) {
        const curr = queue.shift();
        if (curr === sidTarget) {
          const path = [];
          let step = sidTarget;
          while (step && !allocatedSet.has(step)) {
            path.unshift(step);
            step = parent[step];
          }
          return path;
        }
        const neighbors = adj[curr] || [];
        for (let i = 0; i < neighbors.length; i++) {
          const nb = neighbors[i];
          if (!visited.has(nb)) {
            if (mode === 'asc' && ascRealName && nodeMap[nb]?.a !== ascRealName) continue;
            visited.add(nb);
            parent[nb] = curr;
            queue.push(nb);
          }
        }
      }
      return [];
    },

    pruneDisconnected(allocatedArray, originId, mode = 'main') {
      const sidOrigin = String(originId);
      const adj = mode === 'asc' ? ascAdjacency : mainAdjacency;
      const set = new Set((allocatedArray || []).map(String));
      if (!set.has(sidOrigin)) set.add(sidOrigin);

      const reachable = new Set([sidOrigin]);
      const queue = [sidOrigin];
      while (queue.length > 0) {
        const curr = queue.shift();
        const neighbors = adj[curr] || [];
        for (let i = 0; i < neighbors.length; i++) {
          const nb = neighbors[i];
          if (set.has(nb) && !reachable.has(nb)) {
            reachable.add(nb);
            queue.push(nb);
          }
        }
      }
      return Array.from(set).filter((id) => reachable.has(id));
    },

    getNodesInRadius(socketId, radius) {
      const sock = nodeMap[String(socketId)];
      if (!sock || !radius) return [];
      const res = [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.t === 8 || n.a || n.id === sock.id) continue;
        const d = Math.hypot(n.x - sock.x, n.y - sock.y);
        if (d <= radius) res.push(n);
      }
      return res;
    },

    getDefaultGearProfile(classObj, tier) {
      const t = tier || 'mid';
      const mult = t === 'budget' ? 0.6 : t === 'endgame' ? 1.35 : 1.0;
      const p = classObj ? classObj.primaryAttr : 'str';
      const isStr = p.includes('str');
      const isDex = p.includes('dex');
      const isInt = p.includes('int');

      return {
        life: Math.round((isInt && !isStr ? 420 : 680) * mult),
        es: Math.round((isInt ? 780 : isDex ? 240 : 60) * mult),
        mana: Math.round((isInt ? 480 : 120) * mult),
        armour: Math.round((isStr ? 1850 : 320) * mult),
        evasion: Math.round((isDex ? 1750 : 280) * mult),
        spirit: Math.round((t === 'budget' ? 30 : t === 'endgame' ? 95 : 65)),
        str: Math.round((isStr ? 75 : 25) * mult),
        dex: Math.round((isDex ? 75 : 25) * mult),
        int: Math.round((isInt ? 75 : 25) * mult),
        fireRes: Math.round((t === 'budget' ? 95 : t === 'endgame' ? 142 : 125)),
        coldRes: Math.round((t === 'budget' ? 90 : t === 'endgame' ? 140 : 122)),
        lightRes: Math.round((t === 'budget' ? 88 : t === 'endgame' ? 138 : 120)),
        chaosRes: Math.round((t === 'budget' ? 35 : t === 'endgame' ? 115 : 85)),
        blockChance: isStr ? Math.round(28 * Math.min(1.2, mult)) : 0,
        weaponDpsPct: Math.round(100 * mult)
      };
    },

    computeBuildStats(classObj, allocatedNodeIds, ascendancyObj, allocatedAscIds, skillsConfig, stage, extraCfg) {
      const cfg = extraCfg || {};
      const weaponSet = cfg.weaponSetMode === 'set2' ? (cfg.weaponSet2Nodes || []) : (cfg.weaponSet1Nodes || []);
      const gear = cfg.gearStats || this.getDefaultGearProfile(classObj, cfg.gearTier || (stage === 'acts' ? 'budget' : stage === 'cruel' ? 'mid' : 'endgame'));

      const totals = {
        str: (classObj ? classObj.attrs.str : 15) + (gear.str || 0),
        dex: (classObj ? classObj.attrs.dex : 15) + (gear.dex || 0),
        int: (classObj ? classObj.attrs.int : 15) + (gear.int || 0),
        life: (classObj ? classObj.baseLife : 500) + (gear.life || 0),
        lifePct: 100,
        mana: (classObj ? classObj.baseMana : 200) + (gear.mana || 0),
        manaPct: 100,
        es: (classObj ? classObj.baseEs : 0) + (gear.es || 0),
        esPct: 100,
        spiritMax: (classObj ? classObj.baseSpirit : 100) + (gear.spirit || 0),
        spiritUsed: 0,
        armourFlat: gear.armour || 0,
        evasionFlat: gear.evasion || 0,
        armourPct: 100,
        evasionPct: 100,
        dpsPct: 100 + (gear.weaponDpsPct || 0),
        critChance: 5,
        fireRes: (gear.fireRes || 0) - 60, // PoE 2 endgame -60% penalty
        coldRes: (gear.coldRes || 0) - 60,
        lightRes: (gear.lightRes || 0) - 60,
        chaosRes: (gear.chaosRes || 0) - 60,
        maxFireRes: 75,
        maxColdRes: 75,
        maxLightRes: 75,
        maxChaosRes: 75,
        blockChance: gear.blockChance || 0,
        keystones: []
      };

      const classRealName = classObj ? classObj.realName : '';
      const mainAndSet = new Set([...(allocatedNodeIds || []), ...weaponSet].map(String));
      const seenAll = new Set([...mainAndSet, ...(allocatedAscIds || [])].map(String));
      const keystoneNames = new Set();

      seenAll.forEach((id) => {
        const n = nodeMap[id];
        if (!n) return;
        const resolved = this.resolveNodeDisplay(n, classRealName);
        if (n.t === 2) {
          totals.keystones.push(n);
          keystoneNames.add(n.n);
        }
        (resolved.stats || []).forEach((line) => {
          parseStatLine(line, totals);
          let m;
          if ((m = line.match(/\+(\d+)%\s+to\s+Fire Resistance/i))) totals.fireRes += Number(m[1]);
          if ((m = line.match(/\+(\d+)%\s+to\s+Cold Resistance/i))) totals.coldRes += Number(m[1]);
          if ((m = line.match(/\+(\d+)%\s+to\s+Lightning Resistance/i))) totals.lightRes += Number(m[1]);
          if ((m = line.match(/\+(\d+)%\s+to\s+Chaos Resistance/i))) totals.chaosRes += Number(m[1]);
          if ((m = line.match(/\+(\d+)%\s+to\s+all Elemental Resistances/i))) {
            const v = Number(m[1]);
            totals.fireRes += v; totals.coldRes += v; totals.lightRes += v;
          }
          if ((m = line.match(/(\d+)%\s+increased Block chance/i))) totals.blockChance += Number(m[1]) * 0.4;
        });
      });

      // Smith of Kitava fire res synergy
      if (ascendancyObj && ascendancyObj.id === 'smith_of_kitava') {
        totals.maxFireRes = 85;
        totals.fireRes += 25;
      }

      // Apply Socketed Jewels & Radius Effects
      const jewelsMap = cfg.jewels || {};
      const jewelLookup = window.POE2.JewelLookup || {};
      Object.entries(jewelsMap).forEach(([sockId, jewelId]) => {
        if (!mainAndSet.has(String(sockId))) return;
        const jw = jewelLookup[jewelId];
        if (!jw) return;
        const jm = jw.mods || {};
        if (jm.str) totals.str += jm.str;
        if (jm.dex) totals.dex += jm.dex;
        if (jm.int) totals.int += jm.int;
        if (jm.life) totals.life += jm.life;
        if (jm.lifePct) totals.lifePct += jm.lifePct;
        if (jm.manaPct) totals.manaPct += jm.manaPct;
        if (jm.esPct) totals.esPct += jm.esPct;
        if (jm.spirit) totals.spiritMax += jm.spirit;
        if (jm.armourPct) totals.armourPct += jm.armourPct;
        if (jm.evasionPct) totals.evasionPct += jm.evasionPct;
        if (jm.dpsPct) totals.dpsPct += jm.dpsPct;
        if (jm.critChance) totals.critChance += jm.critChance;
        if (jm.maxFireRes) totals.maxFireRes += jm.maxFireRes;
        if (jm.allRes) { totals.fireRes += jm.allRes; totals.coldRes += jm.allRes; totals.lightRes += jm.allRes; }
        if (jm.chaosRes) totals.chaosRes += jm.chaosRes;

        if (jw.radius > 0) {
          const inRad = this.getNodesInRadius(sockId, jw.radius);
          let notablesCount = 0;
          let smallCount = 0;
          inRad.forEach((rn) => {
            if (!mainAndSet.has(rn.id)) return;
            if (rn.t === 1) notablesCount++;
            else if (rn.t === 0) smallCount++;
          });
          if (jw.perNotableInRadius && notablesCount > 0) {
            const p = jw.perNotableInRadius;
            if (p.spirit) totals.spiritMax += p.spirit * notablesCount;
            if (p.dpsPct) totals.dpsPct += p.dpsPct * notablesCount;
            if (p.lifePct) totals.lifePct += p.lifePct * notablesCount;
          }
          if (jw.perSmallInRadius && smallCount > 0) {
            const p = jw.perSmallInRadius;
            if (p.armourPct) totals.armourPct += p.armourPct * smallCount;
            if (p.evasionPct) totals.evasionPct += p.evasionPct * smallCount;
            if (p.dpsPct) totals.dpsPct += p.dpsPct * smallCount;
            if (p.critChance) totals.critChance += p.critChance * smallCount;
            if (p.esPct) totals.esPct += p.esPct * smallCount;
            if (p.manaPct) totals.manaPct += p.manaPct * smallCount;
          }
        }
      });

      // Attribute scaling (PoE2: STR -> +2 Life, INT -> +2 Mana)
      totals.life += totals.str * 2;
      totals.mana += totals.int * 2;

      let finalLife = Math.round(totals.life * (totals.lifePct / 100));
      let finalMana = Math.round(totals.mana * (totals.manaPct / 100));
      let finalEs = Math.round(totals.es * (totals.esPct / 100));

      if (keystoneNames.has('Eldritch Battery')) {
        finalMana += finalEs;
        finalEs = 0;
      }
      if (keystoneNames.has('Chaos Inoculation')) {
        finalLife = 1;
        finalEs = Math.round(finalEs * 1.35 + 480);
        totals.chaosRes = 100;
      }
      if (keystoneNames.has('Blood Magic')) {
        finalLife = Math.round(finalLife * 1.15);
        finalMana = 0;
      }

      const gemLookup = window.POE2.GemLookup || {};
      const spiritGems = (skillsConfig && skillsConfig.spiritGems) || [];
      spiritGems.forEach((sg) => {
        const gem = gemLookup[sg.gemId];
        if (gem && gem.spiritCost) totals.spiritUsed += gem.spiritCost;
        (sg.supports || []).forEach((supId) => {
          if (supId === 'precision' || supId === 'clarity') totals.spiritUsed += 10;
          if (supId === 'cannibalism') totals.spiritUsed += 15;
          if (supId === 'vitality') totals.spiritUsed += 20;
        });
      });

      const baseArmour = Math.round((totals.str * 6 + totals.armourFlat) * (totals.armourPct / 100));
      const baseEvasion = Math.round((totals.dex * 6 + totals.evasionFlat) * (totals.evasionPct / 100));
      let finalArmour = baseArmour;
      let finalEvasion = baseEvasion;
      if (keystoneNames.has('Iron Reflexes')) {
        finalArmour += finalEvasion;
        finalEvasion = 0;
      }

      const activeSkills = (skillsConfig && skillsConfig.active) || [];
      const activeCount = activeSkills.length;
      const avgSupportLinks = activeCount > 0
        ? (activeSkills.reduce((acc, s) => acc + (s.supports ? s.supports.length : 0), 0) / activeCount)
        : 3;
      const mainSkill = activeSkills[0] || {};
      const gemLvlFactor = 1 + (Math.max(1, Number(mainSkill.level || 20)) - 1) * 0.045;
      const gemQualFactor = 1 + (Number(mainSkill.quality || 20)) * 0.008;

      const ptCount = Math.max(0, mainAndSet.size - 1);
      const stageMultiplier = 1 + ptCount * 0.045;
      const linkMultiplier = 1 + avgSupportLinks * 0.28;
      const critFactor = keystoneNames.has('Resolute Technique')
        ? 1.15
        : 1 + (Math.min(85, totals.critChance) / 100) * 0.9;
      const estDps = Math.round(1150 * (totals.dpsPct / 100) * stageMultiplier * linkMultiplier * critFactor * gemLvlFactor * gemQualFactor);

      // Resistances & EHP calculation
      const fireEff = Math.min(totals.maxFireRes, totals.fireRes);
      const coldEff = Math.min(totals.maxColdRes, totals.coldRes);
      const lightEff = Math.min(totals.maxLightRes, totals.lightRes);
      const chaosEff = keystoneNames.has('Chaos Inoculation') ? 100 : Math.min(totals.maxChaosRes, totals.chaosRes);

      const physMit = Math.min(0.75, finalArmour / (finalArmour + 6500));
      const evaChance = Math.min(0.75, finalEvasion / (finalEvasion + 5200));
      const blockFactor = 1 / (1 - Math.min(0.65, totals.blockChance / 100) * 0.7);
      const rawPool = finalLife + finalEs + (keystoneNames.has('Mind Over Matter') ? finalMana : 0);
      const avgEleMit = Math.max(0.25, 1 - ((fireEff + coldEff + lightEff) / 3) / 100);
      const ehp = Math.round((rawPool / Math.max(0.2, avgEleMit * (1 - physMit * 0.45))) * (1 + evaChance * 0.5) * blockFactor);

      return {
        str: totals.str,
        dex: totals.dex,
        int: totals.int,
        life: Math.round(finalLife * 1.45),
        mana: Math.round(finalMana * 1.35),
        es: Math.round(finalEs * 1.55),
        spiritMax: totals.spiritMax,
        spiritUsed: totals.spiritUsed,
        armour: finalArmour,
        evasion: finalEvasion,
        critChance: keystoneNames.has('Resolute Technique') ? 0 : Math.min(95, totals.critChance),
        estDps,
        ehp,
        fireRes: Math.round(totals.fireRes),
        coldRes: Math.round(totals.coldRes),
        lightRes: Math.round(totals.lightRes),
        chaosRes: Math.round(totals.chaosRes),
        fireEff: Math.round(fireEff),
        coldEff: Math.round(coldEff),
        lightEff: Math.round(lightEff),
        chaosEff: Math.round(chaosEff),
        maxFireRes: totals.maxFireRes,
        physMitPct: Math.round(physMit * 100),
        evaPct: Math.round(evaChance * 100),
        blockChance: Math.min(75, Math.round(totals.blockChance)),
        keystones: totals.keystones
      };
    }
  };
})();

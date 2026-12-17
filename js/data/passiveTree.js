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

    computeBuildStats(classObj, allocatedNodeIds, ascendancyObj, allocatedAscIds, skillsConfig, stage) {
      const gearSpiritByStage = stage === 'endgame' ? 80 : stage === 'cruel' ? 30 : 0;
      const totals = {
        str: classObj ? classObj.attrs.str : 15,
        dex: classObj ? classObj.attrs.dex : 15,
        int: classObj ? classObj.attrs.int : 15,
        life: classObj ? classObj.baseLife : 500,
        lifePct: 100,
        mana: classObj ? classObj.baseMana : 200,
        manaPct: 100,
        es: classObj ? classObj.baseEs : 0,
        esPct: 100,
        spiritMax: (classObj ? classObj.baseSpirit : 100) + gearSpiritByStage,
        spiritUsed: 0,
        armourPct: 100,
        evasionPct: 100,
        dpsPct: 100,
        critChance: 5,
        keystones: []
      };

      const classRealName = classObj ? classObj.realName : '';
      const seenAll = new Set([...(allocatedNodeIds || []), ...(allocatedAscIds || [])].map(String));
      const keystoneNames = new Set();

      seenAll.forEach((id) => {
        const n = nodeMap[id];
        if (!n) return;
        const resolved = this.resolveNodeDisplay(n, classRealName);
        if (n.t === 2) {
          totals.keystones.push(n);
          keystoneNames.add(n.n);
        }
        (resolved.stats || []).forEach((line) => parseStatLine(line, totals));
      });

      // Attribute scaling (PoE2: STR -> +2 Life, INT -> +2 Mana)
      totals.life += totals.str * 2;
      totals.mana += totals.int * 2;

      totals.life = Math.round(totals.life * (totals.lifePct / 100));
      totals.mana = Math.round(totals.mana * (totals.manaPct / 100));
      totals.es = Math.round((totals.es + (totals.esPct > 100 ? 180 : 0)) * (totals.esPct / 100));

      // Real PoE 2 Keystone mechanical adjustments
      if (keystoneNames.has('Eldritch Battery')) {
        totals.mana += totals.es;
        totals.es = 0;
      }
      if (keystoneNames.has('Chaos Inoculation')) {
        totals.life = 1;
        totals.es = Math.round(totals.es * 1.35 + 480);
      }
      if (keystoneNames.has('Blood Magic')) {
        totals.life = Math.round(totals.life * 1.15);
        totals.mana = 0;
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

      const baseArmour = Math.round((totals.str * 11 + 400) * (totals.armourPct / 100));
      const baseEvasion = Math.round((totals.dex * 13 + 380) * (totals.evasionPct / 100));
      let finalArmour = baseArmour;
      let finalEvasion = baseEvasion;
      if (keystoneNames.has('Iron Reflexes')) {
        finalArmour += finalEvasion;
        finalEvasion = 0;
      }

      const activeCount = ((skillsConfig && skillsConfig.active) || []).length;
      const avgSupportLinks = activeCount > 0
        ? (skillsConfig.active.reduce((acc, s) => acc + (s.supports ? s.supports.length : 0), 0) / activeCount)
        : 3;

      const ptCount = Math.max(0, (allocatedNodeIds || []).length - 1);
      const stageMultiplier = 1 + ptCount * 0.048;
      const linkMultiplier = 1 + avgSupportLinks * 0.28;
      const critFactor = keystoneNames.has('Resolute Technique')
        ? 1.15
        : 1 + (Math.min(85, totals.critChance) / 100) * 0.9;
      const estDps = Math.round(1650 * (totals.dpsPct / 100) * stageMultiplier * linkMultiplier * critFactor);

      return {
        str: totals.str,
        dex: totals.dex,
        int: totals.int,
        life: Math.round(totals.life * 2.2),
        mana: Math.round(totals.mana * 1.5),
        es: Math.round(totals.es * 2.6),
        spiritMax: totals.spiritMax,
        spiritUsed: totals.spiritUsed,
        armour: finalArmour,
        evasion: finalEvasion,
        critChance: keystoneNames.has('Resolute Technique') ? 0 : Math.min(95, totals.critChance),
        estDps,
        keystones: totals.keystones
      };
    }
  };
})();

(function () {
  window.POE2 = window.POE2 || {};

  const STORAGE_KEY = 'poe2_forge_saved_builds_v1';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getClassById(id) {
    return window.POE2.CLASSES.find((c) => c.id === id) || window.POE2.CLASSES[0];
  }

  function getAscendancyById(classObj, ascId) {
    return classObj.ascendancies.find((a) => a.id === ascId) || classObj.ascendancies[0];
  }

  function expandAscAllocation(ascObj, notableOrder) {
    if (!ascObj || !ascObj.tree) return [];
    const ids = new Set([`${ascObj.id}_start`]);
    const adj = {};
    ascObj.tree.nodes.forEach((n) => { adj[n.id] = []; });
    ascObj.tree.edges.forEach(([a, b]) => {
      if (adj[a]) adj[a].push(b);
      if (adj[b]) adj[b].push(a);
    });
    // BFS from start to each notable in notableOrder
    (notableOrder || []).forEach((targetId) => {
      if (!adj[targetId] || ids.has(targetId)) return;
      const q = Array.from(ids);
      const seen = new Set(q);
      const parent = {};
      while (q.length) {
        const cur = q.shift();
        if (cur === targetId) {
          let p = targetId;
          while (p && !ids.has(p)) {
            ids.add(p);
            p = parent[p];
          }
          break;
        }
        (adj[cur] || []).forEach((nb) => {
          if (!seen.has(nb)) {
            seen.add(nb);
            parent[nb] = cur;
            q.push(nb);
          }
        });
      }
    });
    return Array.from(ids);
  }

  function loadSavedBuilds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSavedBuilds(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn('Could not save builds to localStorage:', e);
    }
  }

  function buildInitialState() {
    const firstBuild = window.POE2.BUILDS[0];
    const cls = getClassById(firstBuild.classId);
    const asc = getAscendancyById(cls, firstBuild.ascendancyId);
    return {
      activeTab: 'classes',
      selectedClassFilter: 'all',
      selectedTagFilter: 'all',
      mode: 'curated', // 'curated' | 'custom'
      sourceBuildId: firstBuild.id,
      customBuildId: null,
      stage: 'endgame', // 'acts' | 'cruel' | 'endgame'
      title: firstBuild.title,
      classId: cls.id,
      ascendancyId: asc.id,
      allocatedNodes: deepClone(firstBuild.stages.endgame.nodes),
      allocatedAscNodes: expandAscAllocation(asc, firstBuild.ascendancyOrder),
      ascendancyOrder: deepClone(firstBuild.ascendancyOrder),
      skills: deepClone(firstBuild.skills),
      rotation: deepClone(firstBuild.rotation),
      gear: deepClone(firstBuild.gear),
      pros: deepClone(firstBuild.pros),
      cons: deepClone(firstBuild.cons),
      levelingNotes: firstBuild.levelingNotes,
      stagesSnapshot: deepClone(firstBuild.stages),
      savedBuilds: loadSavedBuilds(),
      // Tree UI options
      treeOptions: {
        showArrows: true,
        showPointers: true,
        showAscDrawer: false,
        tourIndex: 0,
        searchQuery: ''
      }
    };
  }

  const state = buildInitialState();
  const listeners = new Set();

  function notify(reason) {
    listeners.forEach((fn) => fn(state, reason));
  }

  const Store = {
    getState() {
      return state;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    getCurrentClass() {
      return getClassById(state.classId);
    },

    getCurrentAscendancy() {
      return getAscendancyById(this.getCurrentClass(), state.ascendancyId);
    },

    getCurrentSourceBuild() {
      return window.POE2.BUILDS.find((b) => b.id === state.sourceBuildId) || window.POE2.BUILDS[0];
    },

    getComputedStats() {
      const cls = this.getCurrentClass();
      const asc = this.getCurrentAscendancy();
      return window.POE2.TreeUtils.computeBuildStats(
        cls,
        state.allocatedNodes,
        asc,
        state.allocatedAscNodes,
        state.skills,
        state.stage
      );
    },

    getActivePointers() {
      const st = state.stagesSnapshot && state.stagesSnapshot[state.stage];
      return st && Array.isArray(st.pointers) ? st.pointers : [];
    },

    setActiveTab(tab) {
      state.activeTab = tab;
      notify('tab');
    },

    setClassFilter(classId) {
      state.selectedClassFilter = classId;
      notify('filter');
    },

    setTagFilter(tag) {
      state.selectedTagFilter = tag;
      notify('filter');
    },

    loadCuratedBuild(buildId, switchTab) {
      const b = window.POE2.BUILDS.find((item) => item.id === buildId);
      if (!b) return;
      const cls = getClassById(b.classId);
      const asc = getAscendancyById(cls, b.ascendancyId);

      state.mode = 'curated';
      state.sourceBuildId = b.id;
      state.customBuildId = null;
      state.stage = 'endgame';
      state.title = b.title;
      state.classId = cls.id;
      state.ascendancyId = asc.id;
      state.stagesSnapshot = deepClone(b.stages);
      state.allocatedNodes = deepClone(b.stages.endgame.nodes);
      state.ascendancyOrder = deepClone(b.ascendancyOrder);
      state.allocatedAscNodes = expandAscAllocation(asc, b.ascendancyOrder);
      state.skills = deepClone(b.skills);
      state.rotation = deepClone(b.rotation);
      state.gear = deepClone(b.gear);
      state.pros = deepClone(b.pros);
      state.cons = deepClone(b.cons);
      state.levelingNotes = b.levelingNotes;
      state.treeOptions.tourIndex = 0;

      if (switchTab) state.activeTab = switchTab;
      notify('buildLoaded');
    },

    setStage(stageKey) {
      if (!['acts', 'cruel', 'endgame'].includes(stageKey)) return;
      state.stage = stageKey;
      state.treeOptions.tourIndex = 0;
      if (state.mode === 'curated' && state.stagesSnapshot[stageKey]) {
        state.allocatedNodes = deepClone(state.stagesSnapshot[stageKey].nodes);
      }
      notify('stageChanged');
    },

    cloneToCustom(newTitle) {
      state.mode = 'custom';
      state.customBuildId = 'custom_' + Date.now();
      state.title = newTitle || `${state.title} (Свой)`;
      notify('cloned');
    },

    ensureCustomMode() {
      if (state.mode !== 'custom') {
        state.mode = 'custom';
        state.customBuildId = 'custom_' + Date.now();
        if (!state.title.includes('(Свой)')) {
          state.title = `${state.title} (Свой)`;
        }
      }
    },

    setBuildTitle(title) {
      this.ensureCustomMode();
      state.title = title.trim() || 'Мой билд PoE 2';
      notify('metaChanged');
    },

    switchClass(classId) {
      const cls = getClassById(classId);
      const firstAsc = cls.ascendancies[0];
      // If user picks class from sidebar while in curated mode, load first curated build of that class or switch cleanly
      if (state.mode === 'curated') {
        const match = window.POE2.BUILDS.find((b) => b.classId === cls.id);
        if (match) {
          this.loadCuratedBuild(match.id);
          return;
        }
      }
      this.ensureCustomMode();
      state.classId = cls.id;
      state.ascendancyId = firstAsc.id;
      state.allocatedNodes = [cls.startNodeId];
      state.allocatedAscNodes = [`${firstAsc.id}_start`];
      state.ascendancyOrder = [];
      notify('classChanged');
    },

    switchAscendancy(ascId) {
      const cls = this.getCurrentClass();
      const asc = getAscendancyById(cls, ascId);
      if (state.mode === 'curated') {
        const match = window.POE2.BUILDS.find((b) => b.classId === cls.id && b.ascendancyId === asc.id);
        if (match) {
          this.loadCuratedBuild(match.id);
          return;
        }
      }
      this.ensureCustomMode();
      state.ascendancyId = asc.id;
      state.allocatedAscNodes = [`${asc.id}_start`];
      state.ascendancyOrder = [];
      notify('ascChanged');
    },

    togglePassiveNode(nodeId) {
      const cls = this.getCurrentClass();
      const originId = cls.startNodeId;
      const node = window.POE2.PASSIVE_TREE.nodeMap[nodeId];
      if (!node) return;
      if (nodeId === originId) return; // origin is locked

      this.ensureCustomMode();
      const set = new Set(state.allocatedNodes);

      if (set.has(nodeId)) {
        set.delete(nodeId);
        state.allocatedNodes = window.POE2.TreeUtils.pruneDisconnected(Array.from(set), originId);
      } else {
        const path = window.POE2.TreeUtils.findShortestPath(originId, nodeId, set);
        if (path.length > 0) {
          const maxNodes = window.POE2.PASSIVE_TREE.maxPassives + 1; // +1 for origin
          if (set.size + path.length > maxNodes) {
            window.POE2.showToast(`Достигнут лимит очков (${window.POE2.PASSIVE_TREE.maxPassives}). Сбросьте лишние узлы.`);
            return;
          }
          path.forEach((id) => set.add(id));
          state.allocatedNodes = Array.from(set);
        }
      }
      notify('treeChanged');
    },

    toggleAscendancyNode(ascNodeId) {
      const asc = this.getCurrentAscendancy();
      if (!asc || !asc.tree) return;
      const startId = `${asc.id}_start`;
      if (ascNodeId === startId) return;

      this.ensureCustomMode();
      const set = new Set(state.allocatedAscNodes);
      const adj = {};
      asc.tree.nodes.forEach((n) => { adj[n.id] = []; });
      asc.tree.edges.forEach(([a, b]) => {
        adj[a].push(b);
        adj[b].push(a);
      });

      if (set.has(ascNodeId)) {
        set.delete(ascNodeId);
        // prune disconnected from startId
        const keep = new Set([startId]);
        const q = [startId];
        while (q.length) {
          const c = q.shift();
          (adj[c] || []).forEach((nb) => {
            if (set.has(nb) && !keep.has(nb)) {
              keep.add(nb);
              q.push(nb);
            }
          });
        }
        state.allocatedAscNodes = Array.from(keep);
      } else {
        // BFS from allocated to target
        const q = Array.from(set);
        const seen = new Set(q);
        const parent = {};
        while (q.length) {
          const c = q.shift();
          if (c === ascNodeId) {
            const path = [];
            let p = ascNodeId;
            while (p && !set.has(p)) {
              path.unshift(p);
              p = parent[p];
            }
            const usedPts = Math.max(0, set.size - 1);
            if (usedPts + path.length > 8) {
              window.POE2.showToast('Максимум 8 очков Восхождения.');
              return;
            }
            path.forEach((id) => set.add(id));
            state.allocatedAscNodes = Array.from(set);
            break;
          }
          (adj[c] || []).forEach((nb) => {
            if (!seen.has(nb)) {
              seen.add(nb);
              parent[nb] = c;
              q.push(nb);
            }
          });
        }
      }
      notify('ascChanged');
    },

    resetTreeToOrigin() {
      const cls = this.getCurrentClass();
      this.ensureCustomMode();
      state.allocatedNodes = [cls.startNodeId];
      notify('treeChanged');
    },

    resetCurrentBuild() {
      if (state.mode === 'curated') {
        this.loadCuratedBuild(state.sourceBuildId);
      } else if (state.sourceBuildId) {
        this.loadCuratedBuild(state.sourceBuildId);
      }
    },

    // Skills Editing
    setActiveGem(index, gemId) {
      this.ensureCustomMode();
      if (index === -1) {
        state.skills.active.push({ gemId, role: 'Доп. умение', weaponSet: 'I', supports: [] });
      } else if (state.skills.active[index]) {
        state.skills.active[index].gemId = gemId;
      }
      notify('skillsChanged');
    },

    removeActiveSkill(index) {
      this.ensureCustomMode();
      state.skills.active.splice(index, 1);
      notify('skillsChanged');
    },

    setSupportGem(skillCategory, skillIdx, supIdx, supGemId) {
      this.ensureCustomMode();
      const list = skillCategory === 'spirit' ? state.skills.spiritGems : state.skills.active;
      const entry = list[skillIdx];
      if (!entry) return;
      if (!supGemId) {
        if (supIdx < entry.supports.length) entry.supports.splice(supIdx, 1);
      } else if (supIdx >= entry.supports.length) {
        if (entry.supports.length < 5 && !entry.supports.includes(supGemId)) {
          entry.supports.push(supGemId);
        }
      } else {
        entry.supports[supIdx] = supGemId;
      }
      notify('skillsChanged');
    },

    addSpiritGem(gemId) {
      this.ensureCustomMode();
      if (!state.skills.spiritGems.some((s) => s.gemId === gemId)) {
        state.skills.spiritGems.push({ gemId, supports: [] });
      }
      notify('skillsChanged');
    },

    removeSpiritGem(index) {
      this.ensureCustomMode();
      state.skills.spiritGems.splice(index, 1);
      notify('skillsChanged');
    },

    // Tree HUD Options
    setTreeOption(key, value) {
      state.treeOptions[key] = value;
      notify('treeOptions');
    },

    // Persistence
    saveCurrentBuild(customName) {
      const name = (customName || state.title || 'Мой билд').trim();
      this.ensureCustomMode();
      state.title = name;
      const id = state.customBuildId || ('custom_' + Date.now());
      state.customBuildId = id;

      const snapshot = {
        id,
        title: name,
        classId: state.classId,
        ascendancyId: state.ascendancyId,
        sourceBuildId: state.sourceBuildId,
        stage: state.stage,
        allocatedNodes: deepClone(state.allocatedNodes),
        allocatedAscNodes: deepClone(state.allocatedAscNodes),
        ascendancyOrder: deepClone(state.ascendancyOrder),
        skills: deepClone(state.skills),
        rotation: deepClone(state.rotation),
        gear: deepClone(state.gear),
        pros: deepClone(state.pros),
        cons: deepClone(state.cons),
        levelingNotes: state.levelingNotes,
        stagesSnapshot: deepClone(state.stagesSnapshot),
        updatedAt: Date.now()
      };

      const existingIdx = state.savedBuilds.findIndex((b) => b.id === id);
      if (existingIdx >= 0) state.savedBuilds[existingIdx] = snapshot;
      else state.savedBuilds.unshift(snapshot);

      persistSavedBuilds(state.savedBuilds);
      notify('savedBuilds');
    },

    loadSavedBuild(id) {
      const saved = state.savedBuilds.find((b) => b.id === id);
      if (!saved) return;
      state.mode = 'custom';
      state.customBuildId = saved.id;
      state.sourceBuildId = saved.sourceBuildId || window.POE2.BUILDS[0].id;
      state.title = saved.title;
      state.classId = saved.classId;
      state.ascendancyId = saved.ascendancyId;
      state.stage = saved.stage || 'endgame';
      state.allocatedNodes = deepClone(saved.allocatedNodes);
      state.allocatedAscNodes = deepClone(saved.allocatedAscNodes);
      state.ascendancyOrder = deepClone(saved.ascendancyOrder || []);
      state.skills = deepClone(saved.skills);
      state.rotation = deepClone(saved.rotation);
      state.gear = deepClone(saved.gear);
      state.pros = deepClone(saved.pros || []);
      state.cons = deepClone(saved.cons || []);
      state.levelingNotes = saved.levelingNotes || '';
      state.stagesSnapshot = deepClone(saved.stagesSnapshot || {});
      notify('buildLoaded');
    },

    deleteSavedBuild(id) {
      state.savedBuilds = state.savedBuilds.filter((b) => b.id !== id);
      if (state.customBuildId === id) {
        state.customBuildId = null;
      }
      persistSavedBuilds(state.savedBuilds);
      notify('savedBuilds');
    },

    exportBuildPayload() {
      return {
        format: 'exile-forge-poe2-v1',
        title: state.title,
        classId: state.classId,
        ascendancyId: state.ascendancyId,
        sourceBuildId: state.sourceBuildId,
        stage: state.stage,
        allocatedNodes: state.allocatedNodes,
        allocatedAscNodes: state.allocatedAscNodes,
        skills: state.skills
      };
    },

    importBuildPayload(rawObj) {
      if (!rawObj || typeof rawObj !== 'object' || !rawObj.classId) {
        throw new Error('Некорректный формат билда');
      }
      const cls = getClassById(rawObj.classId);
      const asc = getAscendancyById(cls, rawObj.ascendancyId);
      const baseBuild = window.POE2.BUILDS.find((b) => b.id === rawObj.sourceBuildId)
        || window.POE2.BUILDS.find((b) => b.classId === cls.id)
        || window.POE2.BUILDS[0];

      state.mode = 'custom';
      state.customBuildId = 'custom_' + Date.now();
      state.sourceBuildId = baseBuild.id;
      state.title = String(rawObj.title || 'Импортированный билд').slice(0, 64);
      state.classId = cls.id;
      state.ascendancyId = asc.id;
      state.stage = rawObj.stage || 'endgame';
      const validNodes = (rawObj.allocatedNodes || [cls.startNodeId]).filter((id) => window.POE2.PASSIVE_TREE.nodeMap[id]);
      state.allocatedNodes = window.POE2.TreeUtils.pruneDisconnected(validNodes, cls.startNodeId);
      state.allocatedAscNodes = Array.isArray(rawObj.allocatedAscNodes) ? rawObj.allocatedAscNodes : [`${asc.id}_start`];
      if (rawObj.skills && Array.isArray(rawObj.skills.active)) {
        state.skills = deepClone(rawObj.skills);
      }
      state.stagesSnapshot = deepClone(baseBuild.stages);
      state.gear = deepClone(baseBuild.gear);
      state.rotation = deepClone(baseBuild.rotation);
      notify('buildLoaded');
    }
  };

  window.POE2.Store = Store;
})();

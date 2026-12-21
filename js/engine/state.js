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

  function getRealAscStartId(classObj, ascObj) {
    const clsMeta = window.POE2.PASSIVE_TREE?.classes?.[classObj.id];
    const ascMeta = clsMeta?.ascendancies?.find((a) => a.name === ascObj.nameEn);
    return ascMeta ? String(ascMeta.startNodeId) : `${ascObj.id}_start`;
  }

  function getBuildAscAllocation(cls, asc, buildObj) {
    if (buildObj && Array.isArray(buildObj.ascAllocated) && buildObj.ascAllocated.length) {
      return buildObj.ascAllocated.map(String);
    }
    return [getRealAscStartId(cls, asc)];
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
      lang: (window.POE2.I18n && window.POE2.I18n.getStoredLang)
        ? window.POE2.I18n.getStoredLang()
        : (typeof localStorage !== 'undefined' && localStorage.getItem('poe2_forge_lang_v1') === 'en' ? 'en' : 'ru'),
      selectedClassFilter: 'all',
      selectedTagFilter: 'all',
      mode: 'curated', // 'curated' | 'custom'
      blankEquipment: false,
      sourceBuildId: firstBuild.id,
      customBuildId: null,
      editingCommunityId: null,
      stage: 'endgame', // 'acts' | 'cruel' | 'endgame'
      title: firstBuild.title,
      subtitle: firstBuild.subtitle || '',
      description: firstBuild.levelingNotes || '',
      tags: deepClone(firstBuild.tags || []),
      authorName: '',
      classId: cls.id,
      ascendancyId: asc.id,
      allocatedNodes: deepClone(firstBuild.stages.endgame.nodes).map(String),
      weaponSetMode: 'main', // 'main' | 'set1' | 'set2'
      weaponSet1Nodes: [],
      weaponSet2Nodes: [],
      jewels: deepClone(firstBuild.defaultJewels || {}),
      gearTier: 'endgame',
      gearStats: window.POE2.TreeUtils.getDefaultGearProfile(cls, 'endgame'),
      customEquipment: { budget: {}, mid: {}, endgame: {} },
      allocatedAscNodes: getBuildAscAllocation(cls, asc, firstBuild),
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
        state.stage,
        {
          weaponSetMode: state.weaponSetMode,
          weaponSet1Nodes: state.weaponSet1Nodes,
          weaponSet2Nodes: state.weaponSet2Nodes,
          jewels: state.jewels,
          gearTier: state.gearTier,
          gearStats: state.gearStats
        }
      );
    },

    getActivePointers() {
      const snap = state.stagesSnapshot || {};
      const order = state.stage === 'acts'
        ? ['acts']
        : state.stage === 'cruel'
          ? ['acts', 'cruel']
          : ['acts', 'cruel', 'endgame'];
      const combined = [];
      order.forEach((k) => {
        if (snap[k] && Array.isArray(snap[k].pointers)) {
          snap[k].pointers.forEach((p) => combined.push(p));
        }
      });
      return combined;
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
      state.blankEquipment = false;
      state.sourceBuildId = b.id;
      state.customBuildId = null;
      state.editingCommunityId = null;
      state.stage = 'endgame';
      state.title = b.title;
      state.subtitle = b.subtitle || '';
      state.description = b.levelingNotes || '';
      state.tags = deepClone(b.tags || []);
      state.authorName = '';
      state.classId = cls.id;
      state.ascendancyId = asc.id;
      state.stagesSnapshot = deepClone(b.stages);
      state.allocatedNodes = deepClone(b.stages.endgame.nodes).map(String);
      state.weaponSetMode = 'main';
      state.weaponSet1Nodes = [];
      state.weaponSet2Nodes = [];
      state.jewels = deepClone(b.defaultJewels || {});
      state.gearTier = 'endgame';
      state.gearStats = window.POE2.TreeUtils.getDefaultGearProfile(cls, 'endgame');
      state.customEquipment = { budget: {}, mid: {}, endgame: {} };
      state.ascendancyOrder = deepClone(b.ascendancyOrder || []);
      state.allocatedAscNodes = getBuildAscAllocation(cls, asc, b);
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
      const tierMap = { acts: 'budget', cruel: 'mid', endgame: 'endgame' };
      state.gearTier = tierMap[stageKey];
      state.gearStats = window.POE2.TreeUtils.getDefaultGearProfile(this.getCurrentClass(), state.gearTier);
      if (state.mode === 'curated' && state.stagesSnapshot[stageKey]) {
        state.allocatedNodes = deepClone(state.stagesSnapshot[stageKey].nodes).map(String);
      }
      notify('stageChanged');
    },

    toggleLang() {
      state.lang = state.lang === 'ru' ? 'en' : 'ru';
      if (window.POE2.I18n && window.POE2.I18n.setStoredLang) {
        window.POE2.I18n.setStoredLang(state.lang);
      } else {
        try {
          if (typeof localStorage !== 'undefined') localStorage.setItem('poe2_forge_lang_v1', state.lang);
        } catch (_) {}
      }
      notify('langChanged');
    },

    setWeaponSetMode(mode) {
      if (['main', 'set1', 'set2'].includes(mode)) {
        state.weaponSetMode = mode;
        notify('treeChanged');
      }
    },

    setJewel(socketId, jewelId) {
      const sid = String(socketId);
      this.ensureCustomMode();
      if (!jewelId) delete state.jewels[sid];
      else state.jewels[sid] = jewelId;
      notify('treeChanged');
    },

    setGearTier(tier) {
      if (!['budget', 'mid', 'endgame'].includes(tier)) return;
      state.gearTier = tier;
      state.gearStats = window.POE2.TreeUtils.getDefaultGearProfile(this.getCurrentClass(), tier);
      notify('gearChanged');
    },

    updateGearStat(key, value) {
      this.ensureCustomMode();
      state.gearStats[key] = Number(value) || 0;
      notify('gearChanged');
    },

    setSlotItem(slotKey, itemId, tierKey) {
      const tKey = ['budget', 'mid', 'endgame'].includes(tierKey) ? tierKey : (state.gearTier || 'endgame');
      this.ensureCustomMode();
      if (!state.customEquipment || typeof state.customEquipment !== 'object') {
        state.customEquipment = { budget: {}, mid: {}, endgame: {} };
      }
      if (!state.customEquipment[tKey]) state.customEquipment[tKey] = {};
      if (itemId === null || itemId === undefined) {
        delete state.customEquipment[tKey][slotKey];
      } else {
        state.customEquipment[tKey][slotKey] = { itemId: String(itemId) };
      }
      notify('gearChanged');
    },

    setGuideContent(patch) {
      if (!patch || typeof patch !== 'object') return;
      this.ensureCustomMode();
      if (Array.isArray(patch.pros)) state.pros = patch.pros.map((s) => String(s).trim()).filter(Boolean);
      if (Array.isArray(patch.cons)) state.cons = patch.cons.map((s) => String(s).trim()).filter(Boolean);
      if (patch.levelingNotes !== undefined) state.levelingNotes = String(patch.levelingNotes);
      if (patch.rotation && typeof patch.rotation === 'object') {
        state.rotation = {
          clear: Array.isArray(patch.rotation.clear) ? deepClone(patch.rotation.clear) : ((state.rotation && state.rotation.clear) || []),
          boss: Array.isArray(patch.rotation.boss) ? deepClone(patch.rotation.boss) : ((state.rotation && state.rotation.boss) || []),
        };
      }
      notify('guideChanged');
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
      state.allocatedNodes = [String(cls.startNodeId)];
      state.allocatedAscNodes = [getRealAscStartId(cls, firstAsc)];
      state.ascendancyOrder = [];
      const classMatch = window.POE2.BUILDS.find((b) => b.classId === cls.id);
      if (classMatch && Array.isArray(classMatch.gear)) {
        state.gear = deepClone(classMatch.gear);
      }
      state.gearStats = window.POE2.TreeUtils.getDefaultGearProfile(cls, state.gearTier);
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
      state.allocatedAscNodes = [getRealAscStartId(cls, asc)];
      state.ascendancyOrder = [];
      notify('ascChanged');
    },

    togglePassiveNode(nodeId) {
      const cls = this.getCurrentClass();
      const originId = String(cls.startNodeId);
      const sid = String(nodeId);
      const node = window.POE2.PASSIVE_TREE.nodeMap[sid];
      if (!node || node.t === 8 || node.a) return;
      if (sid === originId) return; // origin is locked

      this.ensureCustomMode();
      const wsMode = state.weaponSetMode;

      if (wsMode === 'set1' || wsMode === 'set2') {
        const wsKey = wsMode === 'set1' ? 'weaponSet1Nodes' : 'weaponSet2Nodes';
        const mainSet = new Set(state.allocatedNodes.map(String));
        if (mainSet.has(sid)) {
          window.POE2.showToast('Этот узел уже выделен как основной.');
          return;
        }
        const wsSet = new Set((state[wsKey] || []).map(String));
        const combined = new Set([...mainSet, ...wsSet]);

        if (wsSet.has(sid)) {
          wsSet.delete(sid);
          const prunedCombined = new Set(window.POE2.TreeUtils.pruneDisconnected([...mainSet, ...wsSet], originId, 'main'));
          state[wsKey] = Array.from(wsSet).filter((id) => prunedCombined.has(id));
        } else {
          const path = window.POE2.TreeUtils.findShortestPath(originId, sid, combined, 'main');
          if (path.length > 0) {
            if (wsSet.size + path.length > 24) {
              window.POE2.showToast('Лимит очков для набора оружия: 24.');
              return;
            }
            path.forEach((id) => {
              if (!mainSet.has(id)) wsSet.add(String(id));
            });
            state[wsKey] = Array.from(wsSet);
          }
        }
        notify('treeChanged');
        return;
      }

      const set = new Set(state.allocatedNodes.map(String));
      if (set.has(sid)) {
        set.delete(sid);
        state.allocatedNodes = window.POE2.TreeUtils.pruneDisconnected(Array.from(set), originId, 'main');
        // Prune weapon sets if disconnected
        const mainNow = new Set(state.allocatedNodes);
        const p1 = new Set(window.POE2.TreeUtils.pruneDisconnected([...mainNow, ...state.weaponSet1Nodes], originId, 'main'));
        state.weaponSet1Nodes = state.weaponSet1Nodes.filter((id) => p1.has(id) && !mainNow.has(id));
        const p2 = new Set(window.POE2.TreeUtils.pruneDisconnected([...mainNow, ...state.weaponSet2Nodes], originId, 'main'));
        state.weaponSet2Nodes = state.weaponSet2Nodes.filter((id) => p2.has(id) && !mainNow.has(id));
      } else {
        const path = window.POE2.TreeUtils.findShortestPath(originId, sid, set, 'main');
        if (path.length > 0) {
          const maxNodes = window.POE2.PASSIVE_TREE.maxPassives + 1;
          if (set.size + path.length > maxNodes) {
            window.POE2.showToast(`Достигнут лимит очков (${window.POE2.PASSIVE_TREE.maxPassives}). Сбросьте лишние узлы.`);
            return;
          }
          path.forEach((id) => set.add(String(id)));
          state.allocatedNodes = Array.from(set);
        }
      }
      notify('treeChanged');
    },

    toggleAscendancyNode(ascNodeId) {
      const cls = this.getCurrentClass();
      const asc = this.getCurrentAscendancy();
      const startId = getRealAscStartId(cls, asc);
      const sid = String(ascNodeId);
      const node = window.POE2.PASSIVE_TREE.nodeMap[sid];
      if (!node || sid === startId || node.a !== asc.nameEn) return;

      this.ensureCustomMode();
      const set = new Set(state.allocatedAscNodes.map(String));
      if (!set.has(startId)) set.add(startId);

      if (set.has(sid)) {
        set.delete(sid);
        state.allocatedAscNodes = window.POE2.TreeUtils.pruneDisconnected(Array.from(set), startId, 'asc');
      } else {
        const path = window.POE2.TreeUtils.findShortestPath(startId, sid, set, 'asc', asc.nameEn);
        if (path.length > 0) {
          const usedPts = Math.max(0, set.size - 1);
          if (usedPts + path.length > 8) {
            window.POE2.showToast('Максимум 8 очков Восхождения.');
            return;
          }
          path.forEach((id) => set.add(String(id)));
          state.allocatedAscNodes = Array.from(set);
        }
      }
      notify('ascChanged');
    },

    resetTreeToOrigin() {
      const cls = this.getCurrentClass();
      this.ensureCustomMode();
      state.allocatedNodes = [String(cls.startNodeId)];
      state.weaponSet1Nodes = [];
      state.weaponSet2Nodes = [];
      state.jewels = {};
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
        state.skills.active.push({ gemId, role: 'Доп. умение', weaponSet: 'I', level: 20, quality: 20, supports: [] });
      } else if (state.skills.active[index]) {
        state.skills.active[index].gemId = gemId;
      }
      notify('skillsChanged');
    },

    updateActiveSkillMeta(index, patch) {
      this.ensureCustomMode();
      if (state.skills.active[index]) {
        Object.assign(state.skills.active[index], patch);
        notify('skillsChanged');
      }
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
        blankEquipment: Boolean(state.blankEquipment),
        customEquipment: deepClone(state.customEquipment || { budget: {}, mid: {}, endgame: {} }),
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
      state.blankEquipment = Boolean(saved.blankEquipment);
      state.customEquipment = saved.customEquipment && typeof saved.customEquipment === 'object'
        ? deepClone(saved.customEquipment)
        : { budget: {}, mid: {}, endgame: {} };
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

    saveExternalBuild(payload) {
      if (!payload || typeof payload !== 'object') return null;
      const cls = getClassById(payload.classId);
      const asc = getAscendancyById(cls, payload.ascendancyId);
      const name = String(payload.title || (cls.nameRu + ' — Свой билд')).trim();
      const id = 'studio_' + Date.now();
      const snapshot = {
        id,
        title: name,
        blankEquipment: Boolean(payload.blankEquipment),
        classId: cls.id,
        ascendancyId: asc.id,
        sourceBuildId: payload.sourceBuildId || null,
        stage: payload.stage || 'endgame',
        allocatedNodes: deepClone(payload.allocatedNodes || [cls.startNodeId]),
        allocatedAscNodes: deepClone(payload.allocatedAscNodes || [getRealAscStartId(cls, asc)]),
        ascendancyOrder: [],
        skills: payload.skills ? deepClone(payload.skills) : { active: [], spiritGems: [] },
        rotation: payload.rotation ? deepClone(payload.rotation) : { clear: [], boss: [] },
        gear: [],
        customEquipment: payload.customEquipment ? deepClone(payload.customEquipment) : { budget: {}, mid: {}, endgame: {} },
        pros: Array.isArray(payload.pros) ? deepClone(payload.pros) : [],
        cons: Array.isArray(payload.cons) ? deepClone(payload.cons) : [],
        levelingNotes: payload.levelingNotes || '',
        stagesSnapshot: {},
        updatedAt: Date.now()
      };
      state.savedBuilds.unshift(snapshot);
      persistSavedBuilds(state.savedBuilds);
      notify('savedBuilds');
      return snapshot;
    },

    exportBuildPayload() {
      return {
        format: 'exile-forge-poe2-v1',
        blankEquipment: Boolean(state.blankEquipment),
        title: state.title,
        subtitle: state.subtitle || '',
        description: state.description || '',
        tags: Array.isArray(state.tags) ? state.tags.slice() : [],
        authorName: state.authorName || '',
        classId: state.classId,
        ascendancyId: state.ascendancyId,
        sourceBuildId: state.sourceBuildId,
        stage: state.stage,
        allocatedNodes: state.allocatedNodes,
        weaponSet1Nodes: state.weaponSet1Nodes,
        weaponSet2Nodes: state.weaponSet2Nodes,
        jewels: state.jewels,
        gearTier: state.gearTier,
        gearStats: state.gearStats,
        customEquipment: state.customEquipment || { budget: {}, mid: {}, endgame: {} },
        allocatedAscNodes: state.allocatedAscNodes,
        skills: state.skills,
        rotation: state.rotation,
        pros: state.pros,
        cons: state.cons,
        levelingNotes: state.levelingNotes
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
      state.blankEquipment = Boolean(rawObj.blankEquipment);
      state.customBuildId = 'custom_' + Date.now();
      state.editingCommunityId = rawObj.editingCommunityId || null;
      state.sourceBuildId = baseBuild.id;
      state.title = String(rawObj.title || 'Импортированный билд').slice(0, 120);
      state.subtitle = String(rawObj.subtitle || '').slice(0, 180);
      state.description = String(rawObj.description || '').slice(0, 4000);
      state.tags = Array.isArray(rawObj.tags) ? rawObj.tags.map(String) : [];
      state.authorName = String(rawObj.authorName || '');
      state.classId = cls.id;
      state.ascendancyId = asc.id;
      state.stage = rawObj.stage || 'endgame';
      const validNodes = (rawObj.allocatedNodes || [cls.startNodeId]).map(String).filter((id) => window.POE2.PASSIVE_TREE.nodeMap[id]);
      state.allocatedNodes = window.POE2.TreeUtils.pruneDisconnected(validNodes, cls.startNodeId, 'main');
      state.weaponSet1Nodes = Array.isArray(rawObj.weaponSet1Nodes) ? rawObj.weaponSet1Nodes.map(String) : [];
      state.weaponSet2Nodes = Array.isArray(rawObj.weaponSet2Nodes) ? rawObj.weaponSet2Nodes.map(String) : [];
      state.jewels = rawObj.jewels && typeof rawObj.jewels === 'object' ? deepClone(rawObj.jewels) : {};
      state.gearTier = rawObj.gearTier || 'endgame';
      state.gearStats = rawObj.gearStats ? deepClone(rawObj.gearStats) : window.POE2.TreeUtils.getDefaultGearProfile(cls, state.gearTier);
      state.customEquipment = rawObj.customEquipment && typeof rawObj.customEquipment === 'object'
        ? deepClone(rawObj.customEquipment)
        : { budget: {}, mid: {}, endgame: {} };
      state.allocatedAscNodes = Array.isArray(rawObj.allocatedAscNodes) ? rawObj.allocatedAscNodes.map(String) : [getRealAscStartId(cls, asc)];
      if (rawObj.skills && Array.isArray(rawObj.skills.active)) {
        state.skills = {
          active: deepClone(rawObj.skills.active),
          spiritGems: Array.isArray(rawObj.skills.spiritGems) ? deepClone(rawObj.skills.spiritGems) : [],
        };
      } else {
        state.skills = deepClone(baseBuild.skills);
      }
      state.stagesSnapshot = deepClone(baseBuild.stages);
      state.gear = deepClone(baseBuild.gear);
      if (rawObj.rotation && (Array.isArray(rawObj.rotation.clear) || Array.isArray(rawObj.rotation.boss))) {
        state.rotation = {
          clear: Array.isArray(rawObj.rotation.clear) ? deepClone(rawObj.rotation.clear) : [],
          boss: Array.isArray(rawObj.rotation.boss) ? deepClone(rawObj.rotation.boss) : [],
        };
      } else {
        state.rotation = deepClone(baseBuild.rotation);
      }
      state.pros = Array.isArray(rawObj.pros) ? deepClone(rawObj.pros) : deepClone(baseBuild.pros || []);
      state.cons = Array.isArray(rawObj.cons) ? deepClone(rawObj.cons) : deepClone(baseBuild.cons || []);
      state.levelingNotes = rawObj.levelingNotes !== undefined ? String(rawObj.levelingNotes) : (baseBuild.levelingNotes || '');
      notify('buildLoaded');
    },

    setCustomMeta(fields) {
      if (!fields || typeof fields !== 'object') return;
      this.ensureCustomMode();
      if (fields.title !== undefined) state.title = String(fields.title).slice(0, 120);
      if (fields.subtitle !== undefined) state.subtitle = String(fields.subtitle).slice(0, 180);
      if (fields.description !== undefined) state.description = String(fields.description).slice(0, 4000);
      if (fields.tags !== undefined && Array.isArray(fields.tags)) {
        state.tags = fields.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6);
      }
      if (fields.editingCommunityId !== undefined) {
        state.editingCommunityId = fields.editingCommunityId || null;
      }
      notify('metaChanged');
    },

    startBlankCustomBuild(classId, ascId, customTitle, switchTab) {
      const cls = getClassById(classId);
      const asc = getAscendancyById(cls, ascId);
      const classFallback = window.POE2.BUILDS.find((b) => b.classId === cls.id) || window.POE2.BUILDS[0];

      state.mode = 'custom';
      state.blankEquipment = true;
      state.customBuildId = 'custom_' + Date.now();
      state.editingCommunityId = null;
      state.sourceBuildId = classFallback.id;
      state.stage = 'endgame';
      state.title = String(customTitle || ('Мой билд — ' + cls.nameRu)).slice(0, 120);
      state.subtitle = asc.nameRu + ' · Пользовательская сборка';
      state.description = '';
      state.tags = ['Авторский'];
      state.authorName = '';
      state.classId = cls.id;
      state.ascendancyId = asc.id;
      state.allocatedNodes = [String(cls.startNodeId)];
      state.weaponSetMode = 'main';
      state.weaponSet1Nodes = [];
      state.weaponSet2Nodes = [];
      state.jewels = {};
      state.gearTier = 'endgame';
      state.gearStats = window.POE2.TreeUtils.getDefaultGearProfile(cls, 'endgame');
      state.customEquipment = { budget: {}, mid: {}, endgame: {} };
      state.allocatedAscNodes = [getRealAscStartId(cls, asc)];
      state.ascendancyOrder = [];
      state.skills = {
        active: [],
        spiritGems: []
      };
      state.stagesSnapshot = deepClone(classFallback.stages);
      state.gear = deepClone(classFallback.gear);
      state.rotation = { clear: [], boss: [] };
      state.pros = [];
      state.cons = [];
      state.levelingNotes = '';
      state.treeOptions.tourIndex = 0;

      if (switchTab) state.activeTab = switchTab;
      notify('buildLoaded');
    },

    loadCommunityBuild(record, switchTab) {
      if (!record || !record.payload) return;
      const merged = Object.assign({}, record.payload, {
        title: record.title || record.payload.title,
        subtitle: record.subtitle || record.payload.subtitle || '',
        description: record.description || record.payload.description || '',
        tags: Array.isArray(record.tags) ? record.tags : (record.payload.tags || []),
        authorName: record.authorName || record.payload.authorName || '',
        editingCommunityId: record.id
      });
      this.importBuildPayload(merged);
      if (switchTab) {
        state.activeTab = switchTab;
        notify('tab');
      }
    },

    importPoB2State(parsed) {
      this.importBuildPayload({
        title: parsed.title,
        classId: parsed.classId,
        ascendancyId: parsed.ascendancyId,
        allocatedNodes: parsed.allocatedNodes,
        allocatedAscNodes: parsed.allocatedAscNodes,
        skills: parsed.skills
      });
    },

    async loadFromShareHash() {
      if (!window.location.hash || !window.location.hash.startsWith('#build=')) return false;
      try {
        const obj = await window.POE2.ShareCodec.decodeShareHash(window.location.hash);
        if (obj && obj.classId) {
          this.importBuildPayload(obj);
          window.POE2.showToast(`Билд «${obj.title || 'По ссылке'}» загружен!`);
          return true;
        }
      } catch (err) {
        console.warn('Share hash decode error:', err);
      }
      return false;
    },

    async loadFromCommunityHash() {
      if (!window.location.hash || !window.location.hash.startsWith('#community=')) return false;
      const id = decodeURIComponent(window.location.hash.slice('#community='.length)).trim();
      if (!id || !window.POE2.CommunityService) return false;
      try {
        const rec = await window.POE2.CommunityService.getBuildById(id);
        if (rec) {
          this.loadCommunityBuild(rec, 'community');
          window.POE2.showToast(`Билд сообщества «${rec.title}» открыт!`);
          return true;
        }
      } catch (err) {
        console.warn('Community hash load error:', err);
      }
      return false;
    }
  };

  window.POE2.Store = Store;
})();

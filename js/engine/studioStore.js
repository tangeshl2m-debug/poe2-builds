(function () {
  'use strict';

  window.POE2 = window.POE2 || {};

  const DRAFT_STORAGE_KEY = 'poe2_forge_studio_draft_v1';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getClassById(classId) {
    return (window.POE2.CLASSES || []).find((c) => c.id === classId) || window.POE2.CLASSES[0];
  }

  function getAscendancyById(cls, ascId) {
    return (cls.ascendancies || []).find((a) => a.id === ascId) || cls.ascendancies[0];
  }

  function getRealAscStartId(cls, asc) {
    const key = `${cls.id}::${asc.id}`;
    const map = (window.POE2.PASSIVE_TREE && window.POE2.PASSIVE_TREE.ascStarts) || {};
    return String(map[key] || cls.startNodeId);
  }

  function buildBlankState(classId, ascId) {
    const cls = getClassById(classId || 'warrior');
    const asc = getAscendancyById(cls, ascId);
    return {
      mode: 'custom',
      blankEquipment: true,
      sourceBuildId: null,
      customBuildId: null,
      editingCommunityId: null,
      isPublic: true,
      stage: 'endgame',
      title: '',
      subtitle: '',
      description: '',
      tags: ['Авторский'],
      authorName: '',
      classId: cls.id,
      ascendancyId: asc.id,
      allocatedNodes: [String(cls.startNodeId)],
      weaponSetMode: 'main',
      weaponSet1Nodes: [],
      weaponSet2Nodes: [],
      jewels: {},
      gearTier: 'endgame',
      gearStats: window.POE2.TreeUtils.getDefaultGearProfile(cls, 'endgame'),
      customEquipment: { budget: {}, mid: {}, endgame: {} },
      allocatedAscNodes: [getRealAscStartId(cls, asc)],
      ascendancyOrder: [],
      skills: {
        active: [],
        spiritGems: []
      },
      rotation: { clear: [], boss: [] },
      gear: [],
      pros: [],
      cons: [],
      levelingNotes: '',
      stagesSnapshot: {},
      treeOptions: {
        showArrows: true,
        showPointers: false,
        showAscDrawer: false,
        tourIndex: 0,
        searchQuery: ''
      }
    };
  }

  function loadDraft() {
    try {
      if (typeof localStorage === 'undefined') return buildBlankState();
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return buildBlankState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.classId) return buildBlankState();
      const base = buildBlankState(parsed.classId, parsed.ascendancyId);
      const merged = Object.assign(base, parsed);
      merged.blankEquipment = parsed.blankEquipment !== undefined ? Boolean(parsed.blankEquipment) : true;
      merged.skills = parsed.skills && Array.isArray(parsed.skills.active)
        ? {
            active: parsed.skills.active,
            spiritGems: Array.isArray(parsed.skills.spiritGems) ? parsed.skills.spiritGems : []
          }
        : { active: [], spiritGems: [] };
      merged.rotation = parsed.rotation && typeof parsed.rotation === 'object'
        ? {
            clear: Array.isArray(parsed.rotation.clear) ? parsed.rotation.clear : [],
            boss: Array.isArray(parsed.rotation.boss) ? parsed.rotation.boss : []
          }
        : { clear: [], boss: [] };
      merged.customEquipment = parsed.customEquipment && typeof parsed.customEquipment === 'object'
        ? {
            budget: parsed.customEquipment.budget || {},
            mid: parsed.customEquipment.mid || {},
            endgame: parsed.customEquipment.endgame || {}
          }
        : { budget: {}, mid: {}, endgame: {} };
      merged.treeOptions = Object.assign(base.treeOptions, parsed.treeOptions || {});
      return merged;
    } catch (_) {
      return buildBlankState();
    }
  }

  function persistDraft() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  let state = loadDraft();
  const listeners = new Set();

  function notify(reason) {
    persistDraft();
    listeners.forEach((fn) => {
      try {
        fn(StudioStore.getState(), reason);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('StudioStore listener error:', err);
        }
      }
    });
  }

  const StudioStore = {
    DRAFT_STORAGE_KEY,

    getState() {
      const lang = (window.POE2.Store && window.POE2.Store.getState && window.POE2.Store.getState().lang) || 'ru';
      state.lang = lang;
      return state;
    },

    subscribe(fn) {
      if (typeof fn === 'function') listeners.add(fn);
      return () => listeners.delete(fn);
    },

    getCurrentClass() {
      return getClassById(state.classId);
    },

    getCurrentAscendancy() {
      return getAscendancyById(this.getCurrentClass(), state.ascendancyId);
    },

    getActivePointers() {
      return [];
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

    resetBlank(classId, ascId) {
      state = buildBlankState(classId || state.classId, ascId || undefined);
      notify('resetBlank');
    },

    importFromMainStore() {
      if (!window.POE2.Store) return;
      const mainPayload = window.POE2.Store.exportBuildPayload();
      this.loadPayload(Object.assign({}, mainPayload, {
        blankEquipment: false,
        editingCommunityId: null,
        isPublic: state.isPublic !== false
      }));
    },

    loadCommunityBuild(rec) {
      if (!rec || !rec.payload) return;
      const merged = Object.assign({}, rec.payload, {
        title: rec.title || rec.payload.title || '',
        subtitle: rec.subtitle || rec.payload.subtitle || '',
        description: rec.description || rec.payload.description || '',
        tags: Array.isArray(rec.tags) ? rec.tags : (rec.payload.tags || []),
        authorName: rec.authorName || rec.payload.authorName || '',
        isPublic: rec.isPublic !== undefined ? Boolean(rec.isPublic) : true,
        editingCommunityId: rec.id || null
      });
      this.loadPayload(merged);
    },

    loadPayload(rawObj) {
      if (!rawObj || typeof rawObj !== 'object' || !rawObj.classId) return;
      const cls = getClassById(rawObj.classId);
      const asc = getAscendancyById(cls, rawObj.ascendancyId);
      const next = buildBlankState(cls.id, asc.id);

      next.blankEquipment = Boolean(rawObj.blankEquipment);
      next.sourceBuildId = rawObj.sourceBuildId || null;
      next.editingCommunityId = rawObj.editingCommunityId || null;
      next.isPublic = rawObj.isPublic !== undefined ? Boolean(rawObj.isPublic) : true;
      next.title = String(rawObj.title || '').slice(0, 120);
      next.subtitle = String(rawObj.subtitle || '').slice(0, 180);
      next.description = String(rawObj.description || '').slice(0, 4000);
      next.tags = Array.isArray(rawObj.tags) ? rawObj.tags.map(String).slice(0, 6) : ['Авторский'];
      next.authorName = String(rawObj.authorName || '');
      next.stage = rawObj.stage || 'endgame';

      const validNodes = (Array.isArray(rawObj.allocatedNodes) ? rawObj.allocatedNodes : [cls.startNodeId])
        .map(String)
        .filter((id) => window.POE2.PASSIVE_TREE.nodeMap[id]);
      next.allocatedNodes = window.POE2.TreeUtils.pruneDisconnected(validNodes, cls.startNodeId, 'main');
      if (!next.allocatedNodes.length) next.allocatedNodes = [String(cls.startNodeId)];

      next.weaponSet1Nodes = Array.isArray(rawObj.weaponSet1Nodes) ? rawObj.weaponSet1Nodes.map(String) : [];
      next.weaponSet2Nodes = Array.isArray(rawObj.weaponSet2Nodes) ? rawObj.weaponSet2Nodes.map(String) : [];
      next.jewels = rawObj.jewels && typeof rawObj.jewels === 'object' ? deepClone(rawObj.jewels) : {};
      next.gearTier = rawObj.gearTier || 'endgame';
      next.gearStats = rawObj.gearStats ? deepClone(rawObj.gearStats) : window.POE2.TreeUtils.getDefaultGearProfile(cls, next.gearTier);
      next.customEquipment = rawObj.customEquipment && typeof rawObj.customEquipment === 'object'
        ? {
            budget: deepClone(rawObj.customEquipment.budget || {}),
            mid: deepClone(rawObj.customEquipment.mid || {}),
            endgame: deepClone(rawObj.customEquipment.endgame || {})
          }
        : { budget: {}, mid: {}, endgame: {} };
      next.allocatedAscNodes = Array.isArray(rawObj.allocatedAscNodes) && rawObj.allocatedAscNodes.length
        ? rawObj.allocatedAscNodes.map(String)
        : [getRealAscStartId(cls, asc)];
      next.skills = rawObj.skills && Array.isArray(rawObj.skills.active)
        ? {
            active: deepClone(rawObj.skills.active),
            spiritGems: Array.isArray(rawObj.skills.spiritGems) ? deepClone(rawObj.skills.spiritGems) : []
          }
        : { active: [], spiritGems: [] };
      next.rotation = rawObj.rotation && typeof rawObj.rotation === 'object'
        ? {
            clear: Array.isArray(rawObj.rotation.clear) ? deepClone(rawObj.rotation.clear) : [],
            boss: Array.isArray(rawObj.rotation.boss) ? deepClone(rawObj.rotation.boss) : []
          }
        : { clear: [], boss: [] };
      next.pros = Array.isArray(rawObj.pros) ? deepClone(rawObj.pros) : [];
      next.cons = Array.isArray(rawObj.cons) ? deepClone(rawObj.cons) : [];
      next.levelingNotes = rawObj.levelingNotes !== undefined ? String(rawObj.levelingNotes) : '';

      state = next;
      notify('buildLoaded');
    },

    exportBuildPayload() {
      return {
        format: 'exile-forge-poe2-v1',
        blankEquipment: Boolean(state.blankEquipment),
        title: state.title || (this.getCurrentClass().nameRu + ' — Свой билд'),
        subtitle: state.subtitle || '',
        description: state.description || '',
        tags: Array.isArray(state.tags) ? state.tags.slice() : [],
        authorName: state.authorName || '',
        classId: state.classId,
        ascendancyId: state.ascendancyId,
        sourceBuildId: state.blankEquipment ? null : state.sourceBuildId,
        stage: state.stage,
        allocatedNodes: deepClone(state.allocatedNodes),
        weaponSet1Nodes: deepClone(state.weaponSet1Nodes),
        weaponSet2Nodes: deepClone(state.weaponSet2Nodes),
        jewels: deepClone(state.jewels),
        gearTier: state.gearTier,
        gearStats: deepClone(state.gearStats),
        customEquipment: deepClone(state.customEquipment),
        allocatedAscNodes: deepClone(state.allocatedAscNodes),
        skills: deepClone(state.skills),
        rotation: deepClone(state.rotation),
        pros: deepClone(state.pros),
        cons: deepClone(state.cons),
        levelingNotes: state.levelingNotes || ''
      };
    },

    setMeta(patch) {
      if (!patch || typeof patch !== 'object') return;
      if (patch.title !== undefined) state.title = String(patch.title).slice(0, 120);
      if (patch.subtitle !== undefined) state.subtitle = String(patch.subtitle).slice(0, 180);
      if (patch.description !== undefined) state.description = String(patch.description).slice(0, 4000);
      if (patch.tags !== undefined && Array.isArray(patch.tags)) {
        state.tags = patch.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6);
      }
      if (patch.isPublic !== undefined) state.isPublic = Boolean(patch.isPublic);
      if (patch.editingCommunityId !== undefined) state.editingCommunityId = patch.editingCommunityId || null;
      notify('metaChanged');
    },

    switchClass(classId) {
      const cls = getClassById(classId);
      const firstAsc = cls.ascendancies[0];
      state.classId = cls.id;
      state.ascendancyId = firstAsc.id;
      state.allocatedNodes = [String(cls.startNodeId)];
      state.weaponSet1Nodes = [];
      state.weaponSet2Nodes = [];
      state.jewels = {};
      state.allocatedAscNodes = [getRealAscStartId(cls, firstAsc)];
      state.ascendancyOrder = [];
      state.gearStats = window.POE2.TreeUtils.getDefaultGearProfile(cls, state.gearTier);
      notify('classChanged');
    },

    switchAscendancy(ascId) {
      const cls = this.getCurrentClass();
      const asc = getAscendancyById(cls, ascId);
      state.ascendancyId = asc.id;
      state.allocatedAscNodes = [getRealAscStartId(cls, asc)];
      state.ascendancyOrder = [];
      notify('ascChanged');
    },

    setWeaponSetMode(mode) {
      if (['main', 'set1', 'set2'].includes(mode)) {
        state.weaponSetMode = mode;
        notify('treeChanged');
      }
    },

    setJewel(socketId, jewelId) {
      const sid = String(socketId);
      if (!jewelId) delete state.jewels[sid];
      else state.jewels[sid] = jewelId;
      notify('treeChanged');
    },

    setTreeOption(key, value) {
      state.treeOptions[key] = value;
      notify('treeOptions');
    },

    resetTreeToOrigin() {
      const cls = this.getCurrentClass();
      const asc = this.getCurrentAscendancy();
      state.allocatedNodes = [String(cls.startNodeId)];
      state.weaponSet1Nodes = [];
      state.weaponSet2Nodes = [];
      state.jewels = {};
      state.allocatedAscNodes = [getRealAscStartId(cls, asc)];
      state.ascendancyOrder = [];
      notify('treeChanged');
    },

    togglePassiveNode(nodeId) {
      const cls = this.getCurrentClass();
      const originId = String(cls.startNodeId);
      const sid = String(nodeId);
      const node = window.POE2.PASSIVE_TREE.nodeMap[sid];
      if (!node || node.t === 8 || node.a) return;
      if (sid === originId) return;

      const wsMode = state.weaponSetMode;
      if (wsMode === 'set1' || wsMode === 'set2') {
        const wsKey = wsMode === 'set1' ? 'weaponSet1Nodes' : 'weaponSet2Nodes';
        const mainSet = new Set(state.allocatedNodes.map(String));
        if (mainSet.has(sid)) {
          if (window.POE2.showToast) window.POE2.showToast('Этот узел уже выделен как основной.');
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
              if (window.POE2.showToast) window.POE2.showToast('Лимит очков для набора оружия: 24.');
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
            if (window.POE2.showToast) window.POE2.showToast(`Достигнут лимит очков (${window.POE2.PASSIVE_TREE.maxPassives}).`);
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
            if (window.POE2.showToast) window.POE2.showToast('Максимум 8 очков Восхождения.');
            return;
          }
          path.forEach((id) => set.add(String(id)));
          state.allocatedAscNodes = Array.from(set);
        }
      }
      notify('ascChanged');
    },

    // Skills Editing
    setActiveGem(index, gemId) {
      if (index === -1) {
        state.skills.active.push({ gemId, role: 'Умение', weaponSet: 'I', level: 20, quality: 20, supports: [] });
      } else if (state.skills.active[index]) {
        state.skills.active[index].gemId = gemId;
      }
      notify('skillsChanged');
    },

    updateActiveSkillMeta(index, patch) {
      if (state.skills.active[index]) {
        Object.assign(state.skills.active[index], patch);
        notify('skillsChanged');
      }
    },

    removeActiveSkill(index) {
      state.skills.active.splice(index, 1);
      notify('skillsChanged');
    },

    setSupportGem(skillCategory, skillIdx, supIdx, supGemId) {
      const list = skillCategory === 'spirit' ? state.skills.spiritGems : state.skills.active;
      const entry = list[skillIdx];
      if (!entry) return;
      if (!Array.isArray(entry.supports)) entry.supports = [];
      if (!supGemId) {
        if (supIdx < entry.supports.length) entry.supports.splice(supIdx, 1);
      } else if (supIdx >= entry.supports.length) {
        if (entry.supports.length < (skillCategory === 'spirit' ? 3 : 5) && !entry.supports.includes(supGemId)) {
          entry.supports.push(supGemId);
        }
      } else {
        entry.supports[supIdx] = supGemId;
      }
      notify('skillsChanged');
    },

    addSpiritGem(gemId) {
      if (!state.skills.spiritGems.some((s) => s.gemId === gemId)) {
        state.skills.spiritGems.push({ gemId, supports: [] });
      }
      notify('skillsChanged');
    },

    removeSpiritGem(index) {
      state.skills.spiritGems.splice(index, 1);
      notify('skillsChanged');
    },

    // Equipment Editing
    setGearTier(tier) {
      if (!['budget', 'mid', 'endgame'].includes(tier)) return;
      state.gearTier = tier;
      notify('gearChanged');
    },

    setSlotItem(slotKey, itemId, tierKey) {
      const tKey = ['budget', 'mid', 'endgame'].includes(tierKey) ? tierKey : (state.gearTier || 'endgame');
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

    // Guide & Rotation Editing
    setGuideContent(patch) {
      if (!patch || typeof patch !== 'object') return;
      if (Array.isArray(patch.pros)) state.pros = patch.pros.map((s) => String(s).trim()).filter(Boolean);
      if (Array.isArray(patch.cons)) state.cons = patch.cons.map((s) => String(s).trim()).filter(Boolean);
      if (patch.levelingNotes !== undefined) state.levelingNotes = String(patch.levelingNotes);
      if (patch.rotation && typeof patch.rotation === 'object') {
        state.rotation = {
          clear: Array.isArray(patch.rotation.clear) ? deepClone(patch.rotation.clear) : ((state.rotation && state.rotation.clear) || []),
          boss: Array.isArray(patch.rotation.boss) ? deepClone(patch.rotation.boss) : ((state.rotation && state.rotation.boss) || [])
        };
      }
      notify('guideChanged');
    }
  };

  window.POE2.StudioStore = StudioStore;
})();

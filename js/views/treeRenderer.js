(function () {
  window.POE2 = window.POE2 || {};

  const STAGE_COLORS = {
    acts: '#e8c468',
    cruel: '#d98236',
    endgame: '#d94b4b',
    custom: '#4ec9a0'
  };

  // Shared Sprite Atlas Cache
  const atlasCache = {
    skills: null,
    frame: null,
    groupBg: null,
    classBgs: {}
  };

  let redrawCallbacks = new Set();
  let rafScheduled = false;

  function scheduleAllRedraws() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      redrawCallbacks.forEach((fn) => fn());
    });
  }

  function loadImage(src, onDone) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (onDone) onDone(img);
      scheduleAllRedraws();
    };
    img.src = src;
    return img;
  }

  function ensureCoreAtlases() {
    if (!atlasCache.skills) atlasCache.skills = loadImage('assets/tree/skills.webp');
    if (!atlasCache.frame) atlasCache.frame = loadImage('assets/tree/frame.webp');
    if (!atlasCache.groupBg) atlasCache.groupBg = loadImage('assets/tree/group-background.webp');
  }

  function getClassBgImage(bgFile) {
    if (!bgFile) return null;
    if (!atlasCache.classBgs[bgFile]) {
      atlasCache.classBgs[bgFile] = loadImage(`assets/tree/${bgFile}`);
    }
    return atlasCache.classBgs[bgFile];
  }

  // Camera state in world coordinates (~ -15000..15000)
  const cam = {
    x: 0,
    y: 0,
    scale: 0.085,
    initializedForBuild: null
  };

  // Interaction transient state
  let hoveredNodeId = null;
  let hoveredPathIds = new Set();
  let tooltipEl = null;

  function ensureTooltip() {
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.className = 'tree-tooltip';
      tooltipEl.hidden = true;
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function makeIconCropHtml(iconPath) {
    const sp = window.POE2.PASSIVE_TREE.sprites.skills[iconPath];
    const img = atlasCache.skills;
    if (!sp || !img || !img.complete || !img.naturalWidth) return '';
    const [sx, sy, sw, sh] = sp;
    const size = 40;
    const scaleX = size / sw;
    const scaleY = size / sh;
    const bgW = Math.round(img.naturalWidth * scaleX);
    const bgH = Math.round(img.naturalHeight * scaleY);
    const posX = -Math.round(sx * scaleX);
    const posY = -Math.round(sy * scaleY);
    return `<div style="width:${size}px;height:${size}px;border-radius:50%;border:1.5px solid #c8a25a;flex-shrink:0;background-image:url('assets/tree/skills.webp');background-size:${bgW}px ${bgH}px;background-position:${posX}px ${posY}px;background-repeat:no-repeat;"></div>`;
  }

  function showTooltip(node, evt, stageLabel, classRealName, pathCost, isAlloc) {
    const tip = ensureTooltip();
    const resolved = window.POE2.TreeUtils.resolveNodeDisplay(node, classRealName);
    const typeNames = {
      0: 'Малое умение',
      1: 'Значимое умение (Notable)',
      2: 'Ключевой талант (Keystone)',
      3: 'Гнездо самоцвета (Jewel Socket)',
      4: 'Старт класса',
      5: 'Старт Восхождения',
      6: 'Умение Восхождения',
      7: 'Значимое умение Восхождения'
    };

    const iconHtml = makeIconCropHtml(resolved.icon);
    const statsHtml = (resolved.stats || [])
      .map((line) => `<div>• ${escapeHtml(line)}</div>`)
      .join('');
    const flavourHtml = node.f
      ? `<div style="margin-top:6px;font-style:italic;color:#c8a25a;font-size:11px;">${escapeHtml(node.f)}</div>`
      : '';

    let hintText = '';
    if (node.t === 4 || node.t === 5) {
      hintText = 'Начальная точка дерева';
    } else if (isAlloc) {
      hintText = 'Клик: убрать узел (и отрезанные ветки)';
    } else if (pathCost > 0) {
      hintText = `Клик: проложить путь (+${pathCost} очк.)`;
    } else {
      hintText = 'Клик: добавить узел';
    }

    tip.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
        ${iconHtml}
        <div>
          <div class="tree-tooltip__type">${escapeHtml(node.a ? `${node.a} · ${typeNames[node.t]}` : typeNames[node.t])}${stageLabel ? ' · ' + escapeHtml(stageLabel) : ''}</div>
          <div class="tree-tooltip__name">${escapeHtml(resolved.name || 'Узел')}</div>
        </div>
      </div>
      ${statsHtml ? `<div class="tree-tooltip__mods">${statsHtml}</div>` : '<div class="text-muted">Узел соединения</div>'}
      ${flavourHtml}
      <div class="tree-tooltip__hint">${escapeHtml(hintText)}</div>
    `;
    tip.hidden = false;
    positionTooltip(evt);
  }

  function positionTooltip(evt) {
    if (!tooltipEl || tooltipEl.hidden) return;
    const pad = 16;
    const rect = tooltipEl.getBoundingClientRect();
    let left = evt.clientX + pad;
    let top = evt.clientY + pad;
    if (left + rect.width > window.innerWidth - 10) left = evt.clientX - rect.width - pad;
    if (top + rect.height > window.innerHeight - 10) top = evt.clientY - rect.height - pad;
    tooltipEl.style.left = `${Math.max(8, left)}px`;
    tooltipEl.style.top = `${Math.max(8, top)}px`;
  }

  function getNodeStageMap(state) {
    const map = {};
    const snap = state.stagesSnapshot || {};
    if (snap.endgame && snap.endgame.nodes) snap.endgame.nodes.forEach((id) => { map[String(id)] = 'endgame'; });
    if (snap.cruel && snap.cruel.nodes) snap.cruel.nodes.forEach((id) => { map[String(id)] = 'cruel'; });
    if (snap.acts && snap.acts.nodes) snap.acts.nodes.forEach((id) => { map[String(id)] = 'acts'; });
    return map;
  }

  function computeDirectedRouteEdges(allocatedOrder, originId, adjacency) {
    const set = new Set((allocatedOrder || []).map(String));
    const sidOrigin = String(originId);
    if (!set.has(sidOrigin)) return [];
    const visited = new Set([sidOrigin]);
    const queue = [sidOrigin];
    const dirEdges = [];
    const orderIndex = {};
    (allocatedOrder || []).forEach((id, idx) => { orderIndex[String(id)] = idx; });

    while (queue.length > 0) {
      const curr = queue.shift();
      const neighbors = (adjacency[curr] || [])
        .filter((nb) => set.has(nb) && !visited.has(nb))
        .sort((a, b) => (orderIndex[a] ?? 99999) - (orderIndex[b] ?? 99999));

      neighbors.forEach((nb) => {
        visited.add(nb);
        dirEdges.push([curr, nb]);
        queue.push(nb);
      });
    }
    return dirEdges;
  }

  function getNodeGeometry(node) {
    // Half-widths in PoE2 world coordinates from GetNodeTargetSize
    switch (node.t) {
      case 0: return { iconR: 37, frameR: 54 };
      case 1: return { iconR: 54, frameR: 80 };
      case 2: return { iconR: 82, frameR: 120 };
      case 3: return { iconR: 46, frameR: 76 };
      case 4: return { iconR: 60, frameR: 115 };
      case 5: return { iconR: 34, frameR: 50 };
      case 6: return { iconR: 37, frameR: 78 };
      case 7: return { iconR: 54, frameR: 98 };
      default: return { iconR: 37, frameR: 54 };
    }
  }

  function getFrameKey(node, isAlloc, isHovered) {
    if (node.ov) {
      if (isAlloc && node.ov.alloc) return node.ov.alloc;
      if (isHovered && node.ov.path) return node.ov.path;
      if (node.ov.unalloc) return node.ov.unalloc;
    }
    switch (node.t) {
      case 0: return isAlloc ? 'PSSkillFrameActive' : (isHovered ? 'PSSkillFrameHighlighted' : 'PSSkillFrame');
      case 1: return isAlloc ? 'NotableFrameAllocated' : (isHovered ? 'NotableFrameCanAllocate' : 'NotableFrameUnallocated');
      case 2: return isAlloc ? 'KeystoneFrameAllocated' : (isHovered ? 'KeystoneFrameCanAllocate' : 'KeystoneFrameUnallocated');
      case 3: return isAlloc ? 'JewelFrameAllocated' : (isHovered ? 'JewelFrameCanAllocate' : 'JewelFrameUnallocated');
      case 5: return 'AscendancyMiddle';
      case 6: return isAlloc ? 'AscendancyFrameNormalAllocated' : (isHovered ? 'AscendancyFrameNormalCanAllocate' : 'AscendancyFrameNormalUnallocated');
      case 7: return isAlloc ? 'AscendancyFrameNotableAllocated' : (isHovered ? 'AscendancyFrameNotableCanAllocate' : 'AscendancyFrameNotableUnallocated');
      default: return 'PSSkillFrame';
    }
  }

  function computeOrbitalArc(n1, n2, orbit, orbitRadii) {
    const absOrbit = Math.abs(orbit);
    const r = orbitRadii[absOrbit];
    if (!r || absOrbit === 0) return null;
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0.1 || dist >= r * 2) return null;

    const perp = Math.sqrt(Math.max(0, r * r - (dist * dist) / 4)) * (orbit > 0 ? 1 : -1);
    const cx = n1.x + dx / 2 + perp * (dy / dist);
    const cy = n1.y + dy / 2 - perp * (dx / dist);

    const a1 = Math.atan2(n1.y - cy, n1.x - cx);
    const a2 = Math.atan2(n2.y - cy, n2.x - cx);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    return {
      cx, cy, r, a1, a2,
      anticlockwise: diff < 0,
      midAngle: a1 + diff * 0.68,
      tangentAngle: a1 + diff * 0.68 + (diff < 0 ? -Math.PI / 2 : Math.PI / 2)
    };
  }

  function drawEdgeSegment(ctx, n1, n2, orbit, orbitRadii) {
    const arc = computeOrbitalArc(n1, n2, orbit, orbitRadii);
    ctx.beginPath();
    if (arc) {
      ctx.arc(arc.cx, arc.cy, arc.r, arc.a1, arc.a2, arc.anticlockwise);
    } else {
      ctx.moveTo(n1.x, n1.y);
      ctx.lineTo(n2.x, n2.y);
    }
    ctx.stroke();
  }

  function drawArrowhead(ctx, x, y, angle, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.75, -size * 0.62);
    ctx.lineTo(-size * 0.45, 0);
    ctx.lineTo(-size * 0.75, size * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderCanvasScene(canvas) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    const store = window.POE2.Store;
    const state = store.getState();
    const tree = window.POE2.PASSIVE_TREE;
    const cls = store.getCurrentClass();
    const asc = store.getCurrentAscendancy();
    const clsMeta = tree.classes[cls.id] || {};
    const activeAscRealName = asc.nameEn;

    const visibleAscNames = new Set((clsMeta.ascendancies || []).map((a) => a.name));
    if (visibleAscNames.has('Lich')) visibleAscNames.add('Abyssal Lich');

    const allocMainSet = new Set((state.allocatedNodes || []).map(String));
    const allocAscSet = new Set((state.allocatedAscNodes || []).map(String));
    const allocAllSet = new Set([...allocMainSet, ...allocAscSet]);
    const stageMap = getNodeStageMap(state);

    const pointers = store.getActivePointers();
    const activePointer = pointers[state.treeOptions.tourIndex] || null;
    const query = (state.treeOptions.searchQuery || '').trim().toLowerCase();

    const bgImg = getClassBgImage(cls.bgFile);
    const skillsImg = atlasCache.skills;
    const frameImg = atlasCache.frame;
    const groupBgImg = atlasCache.groupBg;

    // 1. Background Clear
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0b0908';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle radial ambient behind tree
    const grad = ctx.createRadialGradient(
      rect.width / 2, rect.height / 2, 20,
      rect.width / 2, rect.height / 2, Math.max(rect.width, rect.height) * 0.68
    );
    grad.addColorStop(0, 'rgba(42, 32, 22, 0.42)');
    grad.addColorStop(1, 'rgba(11, 9, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Enter World Transform
    ctx.translate(rect.width / 2, rect.height / 2);
    ctx.scale(cam.scale, cam.scale);
    ctx.translate(-cam.x, -cam.y);

    // Viewport world culling bounds
    const halfW = (rect.width / 2) / cam.scale + 500;
    const halfH = (rect.height / 2) / cam.scale + 500;
    const minVX = cam.x - halfW;
    const maxVX = cam.x + halfW;
    const minVY = cam.y - halfH;
    const maxVY = cam.y + halfH;

    // 2. Center Group Background + Class Background + Ascendancy Wheel Backgrounds
    if (groupBgImg && groupBgImg.complete && groupBgImg.naturalWidth) {
      const sp = tree.sprites.groupBg['BGTree'];
      if (sp) {
        ctx.save();
        ctx.globalAlpha = 0.7;
        const size = (clsMeta.bgOuterW || 2000) * 2;
        ctx.drawImage(groupBgImg, sp[0], sp[1], sp[2], sp[3], -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    }

    if (bgImg && bgImg.complete && bgImg.naturalWidth && cls.bgFile) {
      const spMap = tree.sprites.classBgs[cls.bgFile] || {};
      // Class0 center art
      const sp0 = spMap[clsMeta.bgImage];
      if (sp0) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        const w = (clsMeta.bgW || 1500) * 2;
        const h = (clsMeta.bgH || 1500) * 2;
        ctx.drawImage(bgImg, sp0[0], sp0[1], sp0[2], sp0[3], -w / 2, -h / 2, w, h);
        ctx.restore();
      }
      // Class Ascendancy wheels along outer rim
      (clsMeta.ascendancies || []).forEach((am) => {
        const spA = spMap[am.bgImage];
        if (!spA) return;
        const isCurrentAsc = am.name === activeAscRealName;
        if (!state.treeOptions.showAscDrawer && !isCurrentAsc) return;
        ctx.save();
        ctx.globalAlpha = isCurrentAsc ? 0.92 : 0.35;
        const w = (am.bgW || 1500) * 2;
        const h = (am.bgH || 1500) * 2;
        ctx.drawImage(bgImg, spA[0], spA[1], spA[2], spA[3], am.bgX - w / 2, am.bgY - h / 2, w, h);
        ctx.restore();
      });
    }

    // 3. Mastery Cluster Center Artwork (onlyImage nodes, t === 8)
    if (skillsImg && skillsImg.complete && skillsImg.naturalWidth && cam.scale > 0.045) {
      ctx.save();
      ctx.globalAlpha = 0.24;
      for (let i = 0; i < tree.nodes.length; i++) {
        const n = tree.nodes[i];
        if (n.t !== 8) continue;
        if (n.x < minVX || n.x > maxVX || n.y < minVY || n.y > maxVY) continue;
        const sp = tree.sprites.skills[n.i];
        if (!sp) continue;
        const r = 165;
        ctx.drawImage(skillsImg, sp[0], sp[1], sp[2], sp[3], n.x - r, n.y - r, r * 2, r * 2);
      }
      ctx.restore();
    }

    // 4. Edges Layer (Curved Orbital Arcs + Straight Lines)
    const edgeOrbMap = {};
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(10, 1.4 / cam.scale);
    ctx.strokeStyle = '#3b3127';

    for (let i = 0; i < tree.edges.length; i++) {
      const [idA, idB, orb] = tree.edges[i];
      const nA = tree.nodeMap[idA];
      const nB = tree.nodeMap[idB];
      if (!nA || !nB || nA.t === 8 || nB.t === 8) continue;
      if (nA.a && !visibleAscNames.has(nA.a)) continue;
      if (nB.a && !visibleAscNames.has(nB.a)) continue;
      if (nA.a && nA.a !== activeAscRealName && !state.treeOptions.showAscDrawer) continue;

      const key = idA < idB ? `${idA}_${idB}` : `${idB}_${idA}`;
      edgeOrbMap[key] = { orb, from: idA };

      if ((nA.x < minVX && nB.x < minVX) || (nA.x > maxVX && nB.x > maxVX) ||
          (nA.y < minVY && nB.y < minVY) || (nA.y > maxVY && nB.y > maxVY)) continue;

      const bothAlloc = allocAllSet.has(idA) && allocAllSet.has(idB);
      if (bothAlloc) continue; // drawn in glowing pass below

      drawEdgeSegment(ctx, nA, nB, orb, tree.orbitRadii);
    }

    // Hover BFS Preview Edges
    if (hoveredNodeId && hoveredPathIds.size > 0) {
      ctx.save();
      ctx.strokeStyle = '#7de0ff';
      ctx.lineWidth = Math.max(16, 2.5 / cam.scale);
      ctx.setLineDash([28, 18]);
      const pathArr = Array.from(hoveredPathIds);
      const allPreview = new Set([...allocAllSet, ...pathArr]);
      for (let i = 0; i < tree.edges.length; i++) {
        const [idA, idB, orb] = tree.edges[i];
        if (allPreview.has(idA) && allPreview.has(idB) && !(allocAllSet.has(idA) && allocAllSet.has(idB))) {
          drawEdgeSegment(ctx, tree.nodeMap[idA], tree.nodeMap[idB], orb, tree.orbitRadii);
        }
      }
      ctx.restore();
    }

    // Allocated Directed Route Edges + Optional Flow Arrows
    const mainDirEdges = computeDirectedRouteEdges(state.allocatedNodes, cls.startNodeId, tree.mainAdjacency);
    const ascStartId = clsMeta.ascendancies?.find((a) => a.name === activeAscRealName)?.startNodeId;
    const ascDirEdges = ascStartId
      ? computeDirectedRouteEdges(state.allocatedAscNodes, ascStartId, tree.ascAdjacency)
      : [];

    const allDirEdges = [...mainDirEdges, ...ascDirEdges];
    allDirEdges.forEach(([fromId, toId]) => {
      const nA = tree.nodeMap[fromId];
      const nB = tree.nodeMap[toId];
      if (!nA || !nB) return;
      const st = nA.a ? 'acts' : (stageMap[toId] || 'custom');
      const color = STAGE_COLORS[st] || '#4ec9a0';

      const key = fromId < toId ? `${fromId}_${toId}` : `${toId}_${fromId}`;
      const info = edgeOrbMap[key];
      const rawOrb = info ? info.orb : 0;
      const orb = info && info.from === fromId ? rawOrb : -rawOrb;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(18, 2.8 / cam.scale);
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      drawEdgeSegment(ctx, nA, nB, orb, tree.orbitRadii);
      ctx.restore();

      if (state.treeOptions.showArrows && cam.scale >= 0.04) {
        const arc = computeOrbitalArc(nA, nB, orb, tree.orbitRadii);
        if (arc) {
          const ax = arc.cx + Math.cos(arc.midAngle) * arc.r;
          const ay = arc.cy + Math.sin(arc.midAngle) * arc.r;
          drawArrowhead(ctx, ax, ay, arc.tangentAngle, Math.max(26, 5 / cam.scale), color);
        } else {
          const ax = nA.x + (nB.x - nA.x) * 0.65;
          const ay = nA.y + (nB.y - nA.y) * 0.65;
          const ang = Math.atan2(nB.y - nA.y, nB.x - nA.x);
          drawArrowhead(ctx, ax, ay, ang, Math.max(26, 5 / cam.scale), color);
        }
      }
    });

    // 5. Passive Nodes Layer (Original Icons + Original Frames)
    const iconsReady = skillsImg && skillsImg.complete && skillsImg.naturalWidth;
    const framesReady = frameImg && frameImg.complete && frameImg.naturalWidth;

    for (let i = 0; i < tree.nodes.length; i++) {
      const n = tree.nodes[i];
      if (n.t === 8) continue;
      if (n.a && !visibleAscNames.has(n.a)) continue;
      if (n.a && n.a !== activeAscRealName && !state.treeOptions.showAscDrawer) continue;
      if (n.x < minVX || n.x > maxVX || n.y < minVY || n.y > maxVY) continue;

      const isAlloc = allocAllSet.has(n.id);
      const isHovered = n.id === hoveredNodeId || hoveredPathIds.has(n.id);
      const isOrigin = n.id === String(cls.startNodeId);
      const geom = getNodeGeometry(n);
      const resolved = window.POE2.TreeUtils.resolveNodeDisplay(n, cls.realName);

      const isMatch = query && (
        resolved.name.toLowerCase().includes(query) ||
        resolved.stats.some((s) => s.toLowerCase().includes(query))
      );
      const isActiveTour = activePointer && String(activePointer.nodeId) === n.id;

      // Stage halo for allocated nodes
      if (isAlloc || isOrigin || isMatch || isActiveTour) {
        const st = isOrigin ? 'acts' : (n.a ? 'acts' : (stageMap[n.id] || 'custom'));
        ctx.save();
        ctx.beginPath();
        ctx.arc(n.x, n.y, geom.frameR + 12, 0, Math.PI * 2);
        ctx.strokeStyle = isActiveTour ? '#ffffff' : (isMatch ? '#4ec9a0' : (STAGE_COLORS[st] || '#e8c468'));
        ctx.lineWidth = isActiveTour || isMatch ? Math.max(14, 2.5 / cam.scale) : Math.max(8, 1.4 / cam.scale);
        ctx.stroke();
        ctx.restore();
      }

      // Draw circular-clipped original icon from skills.webp
      if (iconsReady && resolved.icon && n.t !== 3 && n.t !== 4 && n.t !== 5) {
        const sp = tree.sprites.skills[resolved.icon];
        if (sp) {
          ctx.save();
          ctx.globalAlpha = isAlloc ? 1.0 : (isHovered ? 0.85 : 0.45);
          ctx.beginPath();
          ctx.arc(n.x, n.y, geom.iconR, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            skillsImg,
            sp[0], sp[1], sp[2], sp[3],
            n.x - geom.iconR, n.y - geom.iconR, geom.iconR * 2, geom.iconR * 2
          );
          ctx.restore();
        }
      }

      // Draw original frame overlay from frame.webp
      if (framesReady) {
        const fKey = getFrameKey(n, isAlloc, isHovered);
        const fSp = tree.sprites.frames[fKey];
        if (fSp) {
          ctx.save();
          if (!isAlloc && !isHovered && n.t === 0) ctx.globalAlpha = 0.82;
          ctx.drawImage(
            frameImg,
            fSp[0], fSp[1], fSp[2], fSp[3],
            n.x - geom.frameR, n.y - geom.frameR, geom.frameR * 2, geom.frameR * 2
          );
          ctx.restore();
        }
      }

      if (isOrigin) {
        ctx.save();
        ctx.fillStyle = '#f5efe2';
        ctx.font = `700 ${Math.round(Math.max(40, 12 / cam.scale))}px Cinzel, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('СТАРТ', n.x, n.y + geom.frameR + Math.max(44, 14 / cam.scale));
        ctx.restore();
      }

      // Keystone & Allocated Notable Labels when zoomed in enough
      if (cam.scale >= 0.082 && (n.t === 2 || (isAlloc && (n.t === 1 || n.t === 7)) || isMatch)) {
        ctx.save();
        const fontSize = Math.round(Math.max(36, 11.5 / cam.scale));
        ctx.font = `${n.t === 2 ? '700' : '600'} ${fontSize}px ${n.t === 2 ? 'Cinzel, serif' : 'Inter, sans-serif'}`;
        ctx.textAlign = 'center';
        const ly = n.y + geom.frameR + fontSize * 1.1;
        ctx.fillStyle = 'rgba(11, 9, 8, 0.82)';
        const tw = ctx.measureText(resolved.name).width;
        ctx.fillRect(n.x - tw / 2 - 14, ly - fontSize * 0.85, tw + 28, fontSize * 1.2);
        ctx.fillStyle = isAlloc ? '#f5efe2' : '#b7ab97';
        ctx.fillText(resolved.name, n.x, ly);
        ctx.restore();
      }
    }

    // 6. Numbered Milestone Pointer Callout Badges (screen-consistent scale!)
    if (state.treeOptions.showPointers && pointers.length > 0) {
      pointers.forEach((p, idx) => {
        const node = tree.nodeMap[String(p.nodeId)];
        if (!node) return;
        const isCurrent = activePointer && String(activePointer.nodeId) === String(p.nodeId);
        const dist = Math.hypot(node.x, node.y) || 1;
        const ux = node.x / dist;
        const uy = node.y / dist;
        const offsetWorld = Math.max(240, 56 / cam.scale);
        const lx = node.x + ux * offsetWorld;
        const ly = node.y + uy * offsetWorld;

        // Leader dashed line
        ctx.save();
        ctx.strokeStyle = isCurrent ? '#ffffff' : '#e8c468';
        ctx.lineWidth = Math.max(8, 1.8 / cam.scale);
        ctx.setLineDash([Math.max(18, 4 / cam.scale), Math.max(14, 3 / cam.scale)]);
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.restore();

        // Draw crisp screen-space pill via temporary inverse scale
        ctx.save();
        ctx.translate(lx, ly);
        ctx.scale(1 / cam.scale, 1 / cam.scale);

        const labelText = p.title.length > 26 ? p.title.slice(0, 25) + '…' : p.title;
        ctx.font = '600 11.5px Inter, sans-serif';
        const textW = ctx.measureText(labelText).width;
        const pillW = textW + 38;
        const pillH = 26;
        const rx = ux >= 0 ? 0 : -pillW;
        const ry = -pillH / 2;

        ctx.fillStyle = isCurrent ? '#661c1d' : 'rgba(18, 15, 12, 0.94)';
        ctx.strokeStyle = isCurrent ? '#f5efe2' : '#c8a25a';
        ctx.lineWidth = isCurrent ? 2 : 1.3;
        ctx.beginPath();
        ctx.roundRect(rx, ry, pillW, pillH, 4);
        ctx.fill();
        ctx.stroke();

        // Number circle
        ctx.fillStyle = '#e8c468';
        ctx.beginPath();
        ctx.arc(rx + 14, 0, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#120e0b';
        ctx.font = '700 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), rx + 14, 0.5);

        ctx.fillStyle = '#f5efe2';
        ctx.font = '600 11.5px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(labelText, rx + 28, 0.5);

        ctx.restore();
      });
    }
  }

  function screenToWorld(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      wx: (sx - rect.width / 2) / cam.scale + cam.x,
      wy: (sy - rect.height / 2) / cam.scale + cam.y
    };
  }

  function hitTestNode(wx, wy, state, clsMeta, activeAscRealName) {
    const tree = window.POE2.PASSIVE_TREE;
    const visibleAscNames = new Set((clsMeta.ascendancies || []).map((a) => a.name));
    if (visibleAscNames.has('Lich')) visibleAscNames.add('Abyssal Lich');

    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < tree.nodes.length; i++) {
      const n = tree.nodes[i];
      if (n.t === 8) continue;
      if (n.a && !visibleAscNames.has(n.a)) continue;
      if (n.a && n.a !== activeAscRealName && !state.treeOptions.showAscDrawer) continue;

      const geom = getNodeGeometry(n);
      const hitR = geom.frameR + 18;
      const d = Math.hypot(wx - n.x, wy - n.y);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  }

  window.POE2.TreeView = {
    render(container) {
      ensureCoreAtlases();

      const store = window.POE2.Store;
      const state = store.getState();
      const tree = window.POE2.PASSIVE_TREE;
      const cls = store.getCurrentClass();
      const asc = store.getCurrentAscendancy();
      const clsMeta = tree.classes[cls.id] || {};
      const pointers = store.getActivePointers();
      getClassBgImage(cls.bgFile);

      const buildSig = `${state.sourceBuildId || state.customBuildId}_${state.classId}_${state.stage}`;
      if (cam.initializedForBuild !== buildSig) {
        cam.initializedForBuild = buildSig;
        this.fitToAllocated(container, false);
      }

      const tourIdx = Math.min(Math.max(0, state.treeOptions.tourIndex), Math.max(0, pointers.length - 1));
      const activePointer = pointers[tourIdx] || null;
      const ascMeta = (clsMeta.ascendancies || []).find((a) => a.name === asc.nameEn);

      container.innerHTML = `
        <div class="tree-workspace">
          <!-- Top Tree HUD -->
          <div class="tree-hud-top">
            <div class="tree-hud-group">
              <input id="tree-search" type="search" class="tree-search-input" placeholder="Поиск (напр. Giant's Blood, Life)..." value="${escapeHtml(state.treeOptions.searchQuery)}" />
              <button type="button" id="btn-toggle-arrows" class="toggle-chip ${state.treeOptions.showArrows ? 'is-active' : ''}">
                ➜ Стрелки маршрута
              </button>
              <button type="button" id="btn-toggle-pointers" class="toggle-chip ${state.treeOptions.showPointers ? 'is-active' : ''}">
                ✦ Указатели этапов
              </button>
              <button type="button" id="btn-toggle-asc" class="toggle-chip ${state.treeOptions.showAscDrawer ? 'is-active' : ''}">
                ♛ Восхождение (${Math.max(0, (state.allocatedAscNodes || []).length - 1)}/8)
              </button>
            </div>

            <div class="tree-hud-group">
              <button type="button" id="btn-zoom-in" class="btn btn--sm" title="Приблизить">+</button>
              <button type="button" id="btn-zoom-out" class="btn btn--sm" title="Отдалить">−</button>
              <button type="button" id="btn-fit-build" class="btn btn--sm btn--secondary">Вместить билд</button>
              <button type="button" id="btn-center-class" class="btn btn--sm">Старт класса</button>
              <button type="button" id="btn-focus-asc" class="btn btn--sm">Колесо Восх.</button>
              <button type="button" id="btn-clear-tree" class="btn btn--sm btn--danger-ghost">Очистить</button>
            </div>
          </div>

          <!-- Real Ascendancy Summary & Order Drawer -->
          <div id="asc-drawer" class="asc-drawer" ${state.treeOptions.showAscDrawer ? '' : 'hidden'}>
            <div class="asc-drawer__header">
              <div>
                <div style="font-size:11px;color:var(--gold-etched);">Восхождение PoE 2</div>
                <strong style="font-family:var(--font-display);font-size:15px;">${escapeHtml(asc.nameRu)} (${escapeHtml(asc.nameEn)})</strong>
              </div>
              <button type="button" id="btn-close-asc" class="icon-btn" style="width:26px;height:26px;">✕</button>
            </div>
            <p style="font-size:11.5px;color:var(--muted-ash);margin-bottom:8px;">${escapeHtml(asc.summary)}</p>
            <button type="button" id="btn-fly-to-asc" class="btn btn--secondary btn--sm" style="width:100%;margin-bottom:10px;">
              Перелететь к колесу Восхождения на древе
            </button>
            <div class="asc-order-list">
              <div style="font-size:11px;color:var(--gold-etched);font-weight:600;margin-bottom:4px;">Порядок взятия по испытаниям (1 → 4):</div>
              ${(state.ascendancyOrder || []).map((id, i) => {
                const an = tree.nodeMap[String(id)];
                if (!an) return '';
                return `
                  <div style="padding:5px 7px;background:var(--bg-input);border:1px solid var(--border-iron);border-radius:4px;cursor:pointer;" data-fly-node="${an.id}">
                    <div><strong class="text-gold">${i + 1}. ${escapeHtml(an.n)}</strong></div>
                    <div class="text-muted" style="font-size:11px;">${escapeHtml((an.s || [])[0] || '')}</div>
                  </div>
                `;
              }).join('') || '<div class="text-muted">Откройте колесо Восхождения на древе и кликайте узлы.</div>'}
            </div>
          </div>

          <!-- High-DPI Canvas -->
          <canvas id="passive-tree-canvas" class="tree-svg" aria-label="Оригинальное древо пассивных умений Path of Exile 2"></canvas>

          <!-- Bottom Legend & Guided Route Tour -->
          <div class="tree-hud-bottom">
            <div class="tree-legend">
              <span class="legend-item"><i class="legend-dot" style="background:#e8c468;"></i> Акты 1–3</span>
              <span class="legend-item"><i class="legend-dot" style="background:#d98236;"></i> Жестокий</span>
              <span class="legend-item"><i class="legend-dot" style="background:#d94b4b;"></i> Эндгейм</span>
              <span class="legend-item"><i class="legend-dot" style="background:#4ec9a0;"></i> Свой узел</span>
            </div>

            ${activePointer ? `
              <div class="tour-card">
                <div class="tour-card__header">
                  <span class="tour-card__step-badge">Указатель ${tourIdx + 1} из ${pointers.length}</span>
                  <span class="text-muted" style="font-size:11.5px;">Этап: ${escapeHtml(state.stagesSnapshot[state.stage]?.label || '')}</span>
                </div>
                <div class="tour-card__title">${escapeHtml(activePointer.title)}</div>
                <div class="tour-card__note">${escapeHtml(activePointer.note)}</div>
                <div class="tour-card__controls">
                  <button type="button" id="btn-tour-prev" class="btn btn--sm" ${tourIdx === 0 ? 'disabled' : ''}>◀ Назад</button>
                  <button type="button" id="btn-tour-focus" class="btn btn--sm btn--secondary">Показать узел</button>
                  <button type="button" id="btn-tour-next" class="btn btn--sm btn--primary" ${tourIdx >= pointers.length - 1 ? 'disabled' : ''}>Далее ▶</button>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      const canvas = container.querySelector('#passive-tree-canvas');
      redrawCallbacks.clear();
      redrawCallbacks.add(() => renderCanvasScene(canvas));

      renderCanvasScene(canvas);
      this.bindInteractions(container, canvas, pointers, activePointer, cls, asc, clsMeta, ascMeta);
    },

    fitToAllocated(container, doDraw = true) {
      const state = window.POE2.Store.getState();
      const tree = window.POE2.PASSIVE_TREE;
      const pts = (state.allocatedNodes || [])
        .map((id) => tree.nodeMap[String(id)])
        .filter(Boolean);
      if (pts.length === 0) {
        cam.x = 0; cam.y = 0; cam.scale = 0.06;
        if (doDraw) renderCanvasScene(container.querySelector('#passive-tree-canvas'));
        return;
      }
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      pts.forEach((p) => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      });
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2 - 260;
      const spanW = Math.max(3600, maxX - minX + 2600);
      const spanH = Math.max(3600, maxY - minY + 2600);
      const host = container.querySelector('.tree-workspace') || container;
      const vw = host.clientWidth || 1050;
      const vh = host.clientHeight || 700;
      cam.x = cx;
      cam.y = cy;
      cam.scale = Math.max(0.038, Math.min(0.22, Math.min(vw / spanW, vh / spanH)));
      if (doDraw) renderCanvasScene(container.querySelector('#passive-tree-canvas'));
    },

    panToNode(canvas, node, zoomLevel = 0.22) {
      if (!canvas || !node) return;
      cam.x = node.x;
      cam.y = node.y;
      cam.scale = Math.max(cam.scale, zoomLevel);
      renderCanvasScene(canvas);
    },

    bindInteractions(container, canvas, pointers, activePointer, cls, asc, clsMeta, ascMeta) {
      const store = window.POE2.Store;
      const tree = window.POE2.PASSIVE_TREE;
      const stageMap = getNodeStageMap(store.getState());

      let dragging = false;
      let movedDist = 0;
      let startClientX = 0;
      let startClientY = 0;
      let startCamX = 0;
      let startCamY = 0;

      canvas.addEventListener('mousedown', (evt) => {
        if (evt.button !== 0) return;
        dragging = true;
        movedDist = 0;
        startClientX = evt.clientX;
        startClientY = evt.clientY;
        startCamX = cam.x;
        startCamY = cam.y;
        canvas.classList.add('is-panning');
      });

      window.addEventListener('mousemove', (evt) => {
        if (dragging) {
          const dx = evt.clientX - startClientX;
          const dy = evt.clientY - startClientY;
          movedDist = Math.hypot(dx, dy);
          cam.x = startCamX - dx / cam.scale;
          cam.y = startCamY - dy / cam.scale;
          renderCanvasScene(canvas);
        }
      });

      window.addEventListener('mouseup', () => {
        if (dragging) {
          dragging = false;
          canvas.classList.remove('is-panning');
        }
      });

      canvas.addEventListener('mousemove', (evt) => {
        if (dragging) {
          hideTooltip();
          return;
        }
        const { wx, wy } = screenToWorld(canvas, evt.clientX, evt.clientY);
        const state = store.getState();
        const hit = hitTestNode(wx, wy, state, clsMeta, asc.nameEn);
        const nextId = hit ? hit.id : null;

        if (nextId !== hoveredNodeId) {
          hoveredNodeId = nextId;
          hoveredPathIds.clear();
          if (hit) {
            const isAscNode = Boolean(hit.a);
            const allocSet = new Set((isAscNode ? state.allocatedAscNodes : state.allocatedNodes).map(String));
            if (!allocSet.has(hit.id)) {
              const origin = isAscNode ? (ascMeta ? ascMeta.startNodeId : hit.id) : cls.startNodeId;
              const p = window.POE2.TreeUtils.findShortestPath(
                origin, hit.id, allocSet, isAscNode ? 'asc' : 'main', asc.nameEn
              );
              p.forEach((id) => hoveredPathIds.add(id));
            }
          }
          renderCanvasScene(canvas);
        }

        if (hit) {
          canvas.style.cursor = 'pointer';
          const isAscNode = Boolean(hit.a);
          const allocSet = new Set((isAscNode ? state.allocatedAscNodes : state.allocatedNodes).map(String));
          const isAlloc = allocSet.has(hit.id);
          const st = stageMap[hit.id];
          const stName = st === 'acts' ? 'Акты 1–3' : st === 'cruel' ? 'Жестокий' : st === 'endgame' ? 'Эндгейм' : '';
          showTooltip(hit, evt, stName, cls.realName, hoveredPathIds.size, isAlloc);
        } else {
          canvas.style.cursor = dragging ? 'grabbing' : 'grab';
          hideTooltip();
        }
      });

      canvas.addEventListener('mouseleave', () => {
        hoveredNodeId = null;
        hoveredPathIds.clear();
        hideTooltip();
        renderCanvasScene(canvas);
      });

      canvas.addEventListener('click', (evt) => {
        if (movedDist > 5) return; // ignore pan release
        const { wx, wy } = screenToWorld(canvas, evt.clientX, evt.clientY);
        const hit = hitTestNode(wx, wy, store.getState(), clsMeta, asc.nameEn);
        if (!hit) return;
        if (hit.a) {
          store.toggleAscendancyNode(hit.id);
        } else {
          store.togglePassiveNode(hit.id);
        }
      });

      canvas.addEventListener('wheel', (evt) => {
        evt.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const mx = evt.clientX - rect.left;
        const my = evt.clientY - rect.top;
        const beforeX = (mx - rect.width / 2) / cam.scale + cam.x;
        const beforeY = (my - rect.height / 2) / cam.scale + cam.y;

        const factor = evt.deltaY < 0 ? 1.16 : 0.86;
        cam.scale = Math.max(0.032, Math.min(0.48, cam.scale * factor));

        cam.x = beforeX - (mx - rect.width / 2) / cam.scale;
        cam.y = beforeY - (my - rect.height / 2) / cam.scale;
        renderCanvasScene(canvas);
      }, { passive: false });

      // Search Input
      const searchInput = container.querySelector('#tree-search');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          const val = e.target.value;
          store.getState().treeOptions.searchQuery = val;
          renderCanvasScene(canvas);
        });
        searchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            const q = e.target.value.trim().toLowerCase();
            if (!q) return;
            const found = tree.nodes.find((n) => {
              if (n.t === 8) return false;
              const r = window.POE2.TreeUtils.resolveNodeDisplay(n, cls.realName);
              return r.name.toLowerCase().includes(q) || r.stats.some((s) => s.toLowerCase().includes(q));
            });
            if (found) this.panToNode(canvas, found, 0.2);
          }
        });
      }

      // HUD Toggles
      container.querySelector('#btn-toggle-arrows')?.addEventListener('click', () => {
        store.setTreeOption('showArrows', !store.getState().treeOptions.showArrows);
      });
      container.querySelector('#btn-toggle-pointers')?.addEventListener('click', () => {
        store.setTreeOption('showPointers', !store.getState().treeOptions.showPointers);
      });
      container.querySelector('#btn-toggle-asc')?.addEventListener('click', () => {
        store.setTreeOption('showAscDrawer', !store.getState().treeOptions.showAscDrawer);
      });
      container.querySelector('#btn-close-asc')?.addEventListener('click', () => {
        store.setTreeOption('showAscDrawer', false);
      });

      // Zoom / Camera Controls
      container.querySelector('#btn-zoom-in')?.addEventListener('click', () => {
        cam.scale = Math.min(0.48, cam.scale * 1.25);
        renderCanvasScene(canvas);
      });
      container.querySelector('#btn-zoom-out')?.addEventListener('click', () => {
        cam.scale = Math.max(0.032, cam.scale / 1.25);
        renderCanvasScene(canvas);
      });
      container.querySelector('#btn-fit-build')?.addEventListener('click', () => {
        this.fitToAllocated(container, true);
      });
      container.querySelector('#btn-center-class')?.addEventListener('click', () => {
        const origin = tree.nodeMap[String(cls.startNodeId)];
        this.panToNode(canvas, origin, 0.16);
      });
      const flyToAsc = () => {
        if (!ascMeta) return;
        cam.x = ascMeta.cx;
        cam.y = ascMeta.cy;
        cam.scale = 0.24;
        renderCanvasScene(canvas);
      };
      container.querySelector('#btn-focus-asc')?.addEventListener('click', flyToAsc);
      container.querySelector('#btn-fly-to-asc')?.addEventListener('click', flyToAsc);

      container.querySelectorAll('[data-fly-node]').forEach((el) => {
        el.addEventListener('click', () => {
          const target = tree.nodeMap[String(el.getAttribute('data-fly-node'))];
          if (target) this.panToNode(canvas, target, 0.26);
        });
      });

      container.querySelector('#btn-clear-tree')?.addEventListener('click', () => {
        store.resetTreeToOrigin();
      });

      // Guided Tour Controls
      container.querySelector('#btn-tour-prev')?.addEventListener('click', () => {
        const nextIdx = Math.max(0, store.getState().treeOptions.tourIndex - 1);
        store.setTreeOption('tourIndex', nextIdx);
        const target = pointers[nextIdx] && tree.nodeMap[String(pointers[nextIdx].nodeId)];
        if (target) this.panToNode(canvas, target, 0.2);
      });
      container.querySelector('#btn-tour-next')?.addEventListener('click', () => {
        const nextIdx = Math.min(pointers.length - 1, store.getState().treeOptions.tourIndex + 1);
        store.setTreeOption('tourIndex', nextIdx);
        const target = pointers[nextIdx] && tree.nodeMap[String(pointers[nextIdx].nodeId)];
        if (target) this.panToNode(canvas, target, 0.2);
      });
      container.querySelector('#btn-tour-focus')?.addEventListener('click', () => {
        if (activePointer && tree.nodeMap[String(activePointer.nodeId)]) {
          this.panToNode(canvas, tree.nodeMap[String(activePointer.nodeId)], 0.22);
        }
      });
    }
  };
})();

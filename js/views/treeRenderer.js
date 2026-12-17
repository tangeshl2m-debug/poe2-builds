(function () {
  window.POE2 = window.POE2 || {};

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ATTR_COLORS = {
    str: '#d9534f',
    dex: '#4da66b',
    int: '#4a8fd4',
    str_dex: '#d98236',
    dex_int: '#48b0c7',
    str_int: '#c79a48',
    neutral: '#b8a88a'
  };

  function el(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Camera state persists across renders
  const cam = {
    x: 0,
    y: 0,
    scale: 0.72,
    initializedForBuild: null
  };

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

  function showTooltip(node, evt, stageLabel) {
    const tip = ensureTooltip();
    const typeNames = {
      origin: 'Исток класса',
      travel: 'Путь характеристик',
      small: 'Малое пассивное умение',
      notable: 'Значимое умение (Notable)',
      keystone: 'Ключевой талант (Keystone)',
      jewel: 'Гнездо самоцвета (Jewel Socket)'
    };
    const mods = node.mods || {};
    const modLines = [];
    if (mods.str) modLines.push(`+${mods.str} к Силе`);
    if (mods.dex) modLines.push(`+${mods.dex} к Ловкости`);
    if (mods.int) modLines.push(`+${mods.int} к Интеллекту`);
    if (mods.life) modLines.push(`+${mods.life} к базовому Здоровью`);
    if (mods.mana) modLines.push(`+${mods.mana} к базовой Мане`);
    if (mods.es) modLines.push(`+${mods.es} к базовому Энергощиту`);
    if (mods.spirit) modLines.push(`+${mods.spirit} к Духу (Spirit)`);
    if (mods.dpsPct) modLines.push(`+${mods.dpsPct}% к урону`);
    if (mods.critChance) modLines.push(`+${mods.critChance}% к шансу крита`);
    if (mods.armourPct) modLines.push(`+${mods.armourPct}% к Броне`);
    if (mods.evasionPct) modLines.push(`+${mods.evasionPct}% к Уклонению`);

    tip.innerHTML = `
      <div class="tree-tooltip__type">${typeNames[node.type] || 'Узел'} ${stageLabel ? '· ' + stageLabel : ''}</div>
      <div class="tree-tooltip__name">${node.nameRu}</div>
      <div class="tree-tooltip__en">${node.nameEn}</div>
      <div style="margin-bottom:6px;color:#e6dcc8;">${node.desc}</div>
      ${modLines.length ? `<div class="tree-tooltip__mods">${modLines.map((l) => `<div>• ${l}</div>`).join('')}</div>` : ''}
      <div class="tree-tooltip__hint">Клик: добавить/убрать узел (путь строится автоматически)</div>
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

  function computeDirectedRouteEdges(allocatedOrder, originId, adjacency) {
    // Reconstruct ordered spanning tree edges from originId along allocated nodes
    const set = new Set(allocatedOrder);
    if (!set.has(originId)) return [];
    const visited = new Set([originId]);
    const queue = [originId];
    const dirEdges = [];
    // Sort neighbors by their index in allocatedOrder so route follows the curated build progression!
    const orderIndex = {};
    allocatedOrder.forEach((id, idx) => { orderIndex[id] = idx; });

    while (queue.length > 0) {
      const curr = queue.shift();
      const neighbors = (adjacency[curr] || [])
        .filter((nb) => set.has(nb) && !visited.has(nb))
        .sort((a, b) => (orderIndex[a] ?? 9999) - (orderIndex[b] ?? 9999));

      neighbors.forEach((nb) => {
        visited.add(nb);
        dirEdges.push([curr, nb]);
        queue.push(nb);
      });
    }
    return dirEdges;
  }

  function getNodeStageMap(state) {
    const map = {};
    const snap = state.stagesSnapshot || {};
    if (snap.endgame && snap.endgame.nodes) snap.endgame.nodes.forEach((id) => { map[id] = 'endgame'; });
    if (snap.cruel && snap.cruel.nodes) snap.cruel.nodes.forEach((id) => { map[id] = 'cruel'; });
    if (snap.acts && snap.acts.nodes) snap.acts.nodes.forEach((id) => { map[id] = 'acts'; });
    return map;
  }

  function renderAscendancySvg(svg, ascObj, state) {
    svg.innerHTML = '';
    if (!ascObj || !ascObj.tree) return;
    const allocSet = new Set(state.allocatedAscNodes);
    const nodeMap = {};
    ascObj.tree.nodes.forEach((n) => { nodeMap[n.id] = n; });

    const defs = el('defs');
    const marker = el('marker', {
      id: 'asc-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5',
      markerWidth: '5', markerHeight: '5', orient: 'auto-start-reverse'
    });
    marker.appendChild(el('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#e8c468' }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    ascObj.tree.edges.forEach(([a, b]) => {
      const na = nodeMap[a];
      const nb = nodeMap[b];
      if (!na || !nb) return;
      const active = allocSet.has(a) && allocSet.has(b);
      svg.appendChild(el('line', {
        x1: na.x, y1: na.y, x2: nb.x, y2: nb.y,
        stroke: active ? '#e8c468' : '#3a3028',
        'stroke-width': active ? 2.5 : 1.5,
        'marker-end': active ? 'url(#asc-arrow)' : ''
      }));
    });

    const orderMap = {};
    (state.ascendancyOrder || []).forEach((id, i) => { orderMap[id] = i + 1; });

    ascObj.tree.nodes.forEach((n) => {
      const isAlloc = allocSet.has(n.id);
      const r = n.type === 'start' ? 10 : n.type === 'notable' ? 13 : 8;
      const g = el('g', { style: 'cursor:pointer' });
      g.appendChild(el('circle', {
        cx: n.x, cy: n.y, r,
        fill: isAlloc ? (n.type === 'notable' ? '#7b2223' : '#423320') : '#171310',
        stroke: isAlloc ? '#e8c468' : '#574a3e',
        'stroke-width': n.type === 'notable' ? 2.2 : 1.4
      }));

      if (orderMap[n.id]) {
        g.appendChild(el('circle', {
          cx: n.x + 11, cy: n.y - 10, r: 7,
          fill: '#e8c468', stroke: '#120e0b', 'stroke-width': 1.2
        }));
        const txt = el('text', {
          x: n.x + 11, y: n.y - 6.5,
          'text-anchor': 'middle', fill: '#120e0b',
          'font-size': '9.5', 'font-weight': '700'
        }, String(orderMap[n.id]));
        g.appendChild(txt);
      }

      if (n.type === 'notable') {
        const label = el('text', {
          x: n.x, y: n.y + 24,
          'text-anchor': 'middle', fill: isAlloc ? '#f5efe2' : '#9a8f7e',
          'font-size': '9.5', 'font-weight': isAlloc ? '600' : '400'
        }, n.nameRu.length > 18 ? n.nameRu.slice(0, 17) + '…' : n.nameRu);
        g.appendChild(label);
      }

      g.addEventListener('click', () => {
        window.POE2.Store.toggleAscendancyNode(n.id);
      });
      g.addEventListener('mouseenter', (evt) => showTooltip(n, evt, 'Восхождение'));
      g.addEventListener('mousemove', positionTooltip);
      g.addEventListener('mouseleave', hideTooltip);
      svg.appendChild(g);
    });
  }

  window.POE2.TreeView = {
    render(container) {
      const store = window.POE2.Store;
      const state = store.getState();
      const tree = window.POE2.PASSIVE_TREE;
      const cls = store.getCurrentClass();
      const asc = store.getCurrentAscendancy();
      const pointers = store.getActivePointers();

      // Center camera on class origin when loading a new build
      const buildSig = `${state.sourceBuildId || state.customBuildId}_${state.classId}_${state.stage}`;
      if (cam.initializedForBuild !== buildSig) {
        cam.initializedForBuild = buildSig;
        this.fitToAllocated(container, false);
      }

      const tourIdx = Math.min(Math.max(0, state.treeOptions.tourIndex), Math.max(0, pointers.length - 1));
      const activePointer = pointers[tourIdx] || null;

      container.innerHTML = `
        <div class="tree-workspace">
          <!-- Top Tree HUD -->
          <div class="tree-hud-top">
            <div class="tree-hud-group">
              <input id="tree-search" type="search" class="tree-search-input" placeholder="Поиск пассивки (напр. Giant's Blood)..." value="${state.treeOptions.searchQuery.replace(/"/g, '&quot;')}" />
              <button type="button" id="btn-toggle-arrows" class="toggle-chip ${state.treeOptions.showArrows ? 'is-active' : ''}">
                ➜ Стрелки маршрута
              </button>
              <button type="button" id="btn-toggle-pointers" class="toggle-chip ${state.treeOptions.showPointers ? 'is-active' : ''}">
                ✦ Указатели этапов
              </button>
              <button type="button" id="btn-toggle-asc" class="toggle-chip ${state.treeOptions.showAscDrawer ? 'is-active' : ''}">
                ♛ Древо Восхождения (${Math.max(0, state.allocatedAscNodes.length - 1)}/8)
              </button>
            </div>

            <div class="tree-hud-group">
              <button type="button" id="btn-zoom-in" class="btn btn--sm" title="Приблизить">+</button>
              <button type="button" id="btn-zoom-out" class="btn btn--sm" title="Отдалить">−</button>
              <button type="button" id="btn-fit-build" class="btn btn--sm btn--secondary">Вместить билд</button>
              <button type="button" id="btn-center-class" class="btn btn--sm">Старт класса</button>
              <button type="button" id="btn-clear-tree" class="btn btn--sm btn--danger-ghost">Очистить</button>
            </div>
          </div>

          <!-- Ascendancy Mini-Tree Drawer -->
          <div id="asc-drawer" class="asc-drawer" ${state.treeOptions.showAscDrawer ? '' : 'hidden'}>
            <div class="asc-drawer__header">
              <div>
                <div style="font-size:11px;color:var(--gold-etched);">Восхождение</div>
                <strong style="font-family:var(--font-display);font-size:15px;">${asc.nameRu} (${asc.nameEn})</strong>
              </div>
              <button type="button" id="btn-close-asc" class="icon-btn" style="width:26px;height:26px;">✕</button>
            </div>
            <p style="font-size:11.5px;color:var(--muted-ash);margin-bottom:8px;">${asc.summary}</p>
            <svg id="asc-mini-svg" class="asc-svg" viewBox="0 0 300 215"></svg>
            <div class="asc-order-list">
              <div style="font-size:11px;color:var(--gold-etched);font-weight:600;">Порядок взятия по испытаниям (1 → 4):</div>
              ${(state.ascendancyOrder || []).map((id, i) => {
                const an = asc.tree.nodes.find((x) => x.id === id);
                return an ? `<div><strong class="text-gold">${i + 1}.</strong> ${an.nameRu} <span class="text-muted">(${an.nameEn})</span></div>` : '';
              }).join('') || '<div class="text-muted">Кликайте по узлам схемы выше для распределения до 8 очков.</div>'}
            </div>
          </div>

          <!-- Interactive SVG Tree -->
          <svg id="passive-tree-svg" class="tree-svg" aria-label="Интерактивное древо пассивных умений PoE 2"></svg>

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
                  <span class="text-muted" style="font-size:11.5px;">Этап: ${state.stagesSnapshot[state.stage]?.label || ''}</span>
                </div>
                <div class="tour-card__title">${activePointer.title}</div>
                <div class="tour-card__note">${activePointer.note}</div>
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

      const svg = container.querySelector('#passive-tree-svg');
      const ascSvg = container.querySelector('#asc-mini-svg');
      if (state.treeOptions.showAscDrawer && ascSvg) {
        renderAscendancySvg(ascSvg, asc, state);
      }

      this.drawSvgTree(svg, container, state, tree, cls, pointers, activePointer);
      this.bindInteractions(container, svg, pointers, activePointer, cls);
    },

    fitToAllocated(container, doRender = true) {
      const state = window.POE2.Store.getState();
      const tree = window.POE2.PASSIVE_TREE;
      const pts = (state.allocatedNodes || [])
        .map((id) => tree.nodeMap[id])
        .filter(Boolean);
      if (pts.length === 0) {
        cam.x = 0; cam.y = 0; cam.scale = 0.55;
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
      const cy = (minY + maxY) / 2 - 20;
      const spanW = Math.max(460, maxX - minX + 420);
      const spanH = Math.max(460, maxY - minY + 460);
      const host = container.querySelector('.tree-workspace') || container;
      const vw = host.clientWidth || 1000;
      const vh = host.clientHeight || 680;
      cam.x = cx;
      cam.y = cy;
      cam.scale = Math.max(0.4, Math.min(1.15, Math.min(vw / spanW, vh / spanH)));
      if (doRender) this.updateViewportTransform(container.querySelector('#passive-tree-svg'));
    },

    panToNode(svg, node) {
      if (!svg || !node) return;
      cam.x = node.x;
      cam.y = node.y;
      cam.scale = Math.max(cam.scale, 1.05);
      this.updateViewportTransform(svg);
    },

    updateViewportTransform(svg) {
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const w = rect.width || 1000;
      const h = rect.height || 680;
      const vw = w / cam.scale;
      const vh = h / cam.scale;
      svg.setAttribute('viewBox', `${cam.x - vw / 2} ${cam.y - vh / 2} ${vw} ${vh}`);
    },

    drawSvgTree(svg, container, state, tree, cls, pointers, activePointer) {
      svg.innerHTML = '';
      this.updateViewportTransform(svg);

      const allocSet = new Set(state.allocatedNodes);
      const stageMap = getNodeStageMap(state);
      const query = state.treeOptions.searchQuery.trim().toLowerCase();

      // Defs for arrow markers and glow filters
      const defs = el('defs');
      const mkGold = el('marker', { id: 'arrow-gold', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '5.5', markerHeight: '5.5', orient: 'auto-start-reverse' });
      mkGold.appendChild(el('path', { d: 'M 0 1.5 L 9 5 L 0 8.5 z', fill: '#e8c468' }));
      const mkAmber = el('marker', { id: 'arrow-amber', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '5.5', markerHeight: '5.5', orient: 'auto-start-reverse' });
      mkAmber.appendChild(el('path', { d: 'M 0 1.5 L 9 5 L 0 8.5 z', fill: '#d98236' }));
      const mkCrimson = el('marker', { id: 'arrow-crimson', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '5.5', markerHeight: '5.5', orient: 'auto-start-reverse' });
      mkCrimson.appendChild(el('path', { d: 'M 0 1.5 L 9 5 L 0 8.5 z', fill: '#d94b4b' }));
      const mkTeal = el('marker', { id: 'arrow-teal', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '5.5', markerHeight: '5.5', orient: 'auto-start-reverse' });
      mkTeal.appendChild(el('path', { d: 'M 0 1.5 L 9 5 L 0 8.5 z', fill: '#4ec9a0' }));
      defs.appendChild(mkGold);
      defs.appendChild(mkAmber);
      defs.appendChild(mkCrimson);
      defs.appendChild(mkTeal);
      svg.appendChild(defs);

      // Decorative Backdrop Rings & Sector Labels
      const bgGroup = el('g', { opacity: '0.55' });
      [215, 455, 705, 855].forEach((r) => {
        bgGroup.appendChild(el('circle', {
          cx: 0, cy: 0, r, fill: 'none', stroke: '#2c241d',
          'stroke-width': r === 215 ? 2 : 1, 'stroke-dasharray': r === 855 ? '6 8' : ''
        }));
      });
      // Center Wraeclast Compass Emblem
      bgGroup.appendChild(el('circle', { cx: 0, cy: 0, r: 92, fill: '#14100d', stroke: '#52422e', 'stroke-width': 2 }));
      bgGroup.appendChild(el('polygon', { points: '0,-68 58,34 -58,34', fill: 'none', stroke: '#6e5636', 'stroke-width': 1.5 }));
      bgGroup.appendChild(el('polygon', { points: '0,68 58,-34 -58,-34', fill: 'none', stroke: '#6e5636', 'stroke-width': 1.5 }));
      bgGroup.appendChild(el('text', { x: 0, y: 5, 'text-anchor': 'middle', fill: '#c8a25a', 'font-family': 'Cinzel, serif', 'font-size': '18', 'font-weight': '700' }, 'PoE 2'));

      // Sector headers around perimeter
      const sectorTitles = [
        { label: 'ИНТЕЛЛЕКТ · Чародейка / Ведьма', ang: 270, col: '#4a8fd4' },
        { label: 'ЛОВК / ИНТ · Монах', ang: 330, col: '#48b0c7' },
        { label: 'ЛОВКОСТЬ · Охотница / Копейщица', ang: 30, col: '#4da66b' },
        { label: 'СИЛА / ЛОВК · Наёмник', ang: 90, col: '#d98236' },
        { label: 'СИЛА · Воин', ang: 150, col: '#d9534f' },
        { label: 'СИЛА / ИНТ · Друид', ang: 210, col: '#c79a48' }
      ];
      sectorTitles.forEach((st) => {
        const rad = (st.ang * Math.PI) / 180;
        const x = Math.cos(rad) * 950;
        const y = Math.sin(rad) * 950;
        bgGroup.appendChild(el('text', {
          x, y, 'text-anchor': 'middle', fill: st.col,
          'font-size': '14', 'font-weight': '700', opacity: '0.85'
        }, st.label));
      });
      svg.appendChild(bgGroup);

      // Base Inactive Edges
      const edgesGroup = el('g');
      tree.edges.forEach(([a, b]) => {
        const na = tree.nodeMap[a];
        const nb = tree.nodeMap[b];
        if (!na || !nb) return;
        const bothAlloc = allocSet.has(a) && allocSet.has(b);
        edgesGroup.appendChild(el('line', {
          x1: na.x, y1: na.y, x2: nb.x, y2: nb.y,
          stroke: bothAlloc ? 'rgba(200,162,90,0.45)' : '#2b241d',
          'stroke-width': bothAlloc ? 4 : 2
        }));
      });
      svg.appendChild(edgesGroup);

      // Directed Route Arrows Layer
      if (state.treeOptions.showArrows) {
        const routeGroup = el('g');
        const dirEdges = computeDirectedRouteEdges(state.allocatedNodes, cls.startNodeId, tree.adjacency);
        dirEdges.forEach(([fromId, toId]) => {
          const a = tree.nodeMap[fromId];
          const b = tree.nodeMap[toId];
          if (!a || !b) return;
          const st = stageMap[toId];
          let color = '#4ec9a0';
          let marker = 'url(#arrow-teal)';
          if (st === 'acts') { color = '#e8c468'; marker = 'url(#arrow-gold)'; }
          else if (st === 'cruel') { color = '#d98236'; marker = 'url(#arrow-amber)'; }
          else if (st === 'endgame') { color = '#d94b4b'; marker = 'url(#arrow-crimson)'; }

          // Shorten line end slightly so arrowhead touches edge of target node cleanly
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const targetRadius = b.type === 'keystone' ? 25 : b.type === 'notable' ? 19 : 13;
          const ex = b.x - (dx / len) * targetRadius;
          const ey = b.y - (dy / len) * targetRadius;

          routeGroup.appendChild(el('line', {
            x1: a.x, y1: a.y, x2: ex, y2: ey,
            stroke: color,
            'stroke-width': 3.5,
            'class': 'route-edge-flow',
            'marker-end': marker
          }));
        });
        svg.appendChild(routeGroup);
      }

      // Nodes Layer
      const nodesGroup = el('g');
      const pointerByNode = {};
      pointers.forEach((p, idx) => {
        pointerByNode[p.nodeId] = { ...p, idx: idx + 1 };
      });

      tree.nodes.forEach((node) => {
        const isAlloc = allocSet.has(node.id);
        const isOrigin = node.id === cls.startNodeId;
        const st = stageMap[node.id];
        const isMatch = query && (
          node.nameRu.toLowerCase().includes(query) ||
          node.nameEn.toLowerCase().includes(query) ||
          node.desc.toLowerCase().includes(query)
        );
        const isActiveTourNode = activePointer && activePointer.nodeId === node.id;

        const r = node.type === 'keystone' ? 22
          : node.type === 'origin' ? 20
          : node.type === 'notable' ? 15
          : node.type === 'jewel' ? 14
          : 9.5;

        let strokeColor = ATTR_COLORS[node.attr] || '#7c6e5d';
        let fillColor = '#171310';
        if (isAlloc) {
          if (st === 'acts') { strokeColor = '#e8c468'; fillColor = '#4d3a15'; }
          else if (st === 'cruel') { strokeColor = '#d98236'; fillColor = '#4c2810'; }
          else if (st === 'endgame') { strokeColor = '#d94b4b'; fillColor = '#4c1618'; }
          else { strokeColor = '#4ec9a0'; fillColor = '#143d30'; }
        }

        const g = el('g', { style: 'cursor:pointer' });

        if (isMatch || isActiveTourNode) {
          g.appendChild(el('circle', {
            cx: node.x, cy: node.y, r: r + 10,
            fill: 'none',
            stroke: isActiveTourNode ? '#f5efe2' : '#4ec9a0',
            'stroke-width': 2.5,
            'stroke-dasharray': '4 3'
          }));
        }

        if (node.type === 'jewel') {
          g.appendChild(el('polygon', {
            points: `${node.x},${node.y - r} ${node.x + r},${node.y} ${node.x},${node.y + r} ${node.x - r},${node.y}`,
            fill: fillColor, stroke: strokeColor, 'stroke-width': isAlloc ? 3 : 1.8
          }));
        } else {
          g.appendChild(el('circle', {
            cx: node.x, cy: node.y, r,
            fill: fillColor,
            stroke: isOrigin ? '#f5efe2' : strokeColor,
            'stroke-width': isAlloc || node.type === 'keystone' ? 3 : 1.6
          }));
        }

        if (node.type === 'keystone' || node.type === 'origin') {
          g.appendChild(el('circle', {
            cx: node.x, cy: node.y, r: r - 5,
            fill: 'none', stroke: strokeColor, 'stroke-width': 1, opacity: '0.65'
          }));
        }

        // Labels for Keystones & Allocated Notables
        if (node.type === 'keystone' || (node.type === 'notable' && (isAlloc || isMatch))) {
          g.appendChild(el('text', {
            x: node.x, y: node.y + r + 15,
            'text-anchor': 'middle',
            fill: isAlloc ? '#f5efe2' : '#a89c8a',
            'font-size': node.type === 'keystone' ? '12.5' : '11',
            'font-weight': isAlloc ? '700' : '500',
            'font-family': node.type === 'keystone' ? 'Cinzel, serif' : 'Inter, sans-serif'
          }, node.nameRu));
        }

        if (isOrigin) {
          g.appendChild(el('text', {
            x: node.x, y: node.y + 4,
            'text-anchor': 'middle', fill: '#f5efe2',
            'font-size': '10', 'font-weight': '700'
          }, 'СТАРТ'));
        }

        g.addEventListener('click', (evt) => {
          evt.stopPropagation();
          store.togglePassiveNode(node.id);
        });
        g.addEventListener('mouseenter', (evt) => {
          const stName = st === 'acts' ? 'Акты 1–3' : st === 'cruel' ? 'Жестокий' : st === 'endgame' ? 'Эндгейм' : '';
          showTooltip(node, evt, stName);
        });
        g.addEventListener('mousemove', positionTooltip);
        g.addEventListener('mouseleave', hideTooltip);

        nodesGroup.appendChild(g);
      });
      svg.appendChild(nodesGroup);

      // Milestone Pointers & Callout Schematics Layer
      if (state.treeOptions.showPointers && pointers.length > 0) {
        const ptrGroup = el('g');
        pointers.forEach((p, idx) => {
          const node = tree.nodeMap[p.nodeId];
          if (!node) return;
          const isCurrent = activePointer && activePointer.nodeId === p.nodeId;
          const dist = Math.hypot(node.x, node.y) || 1;
          const ux = node.x / dist;
          const uy = node.y / dist;
          const lx = node.x + ux * 68;
          const ly = node.y + uy * 68;

          // Callout leader line
          ptrGroup.appendChild(el('line', {
            x1: node.x, y1: node.y, x2: lx, y2: ly,
            stroke: isCurrent ? '#f5efe2' : '#e8c468',
            'stroke-width': isCurrent ? 2.2 : 1.5,
            'stroke-dasharray': '3 3'
          }));

          // Floating callout pill
          const boxW = Math.min(200, p.title.length * 7.2 + 34);
          const boxX = ux >= 0 ? lx : lx - boxW;
          const boxY = ly - 14;
          const gPtr = el('g', { style: 'cursor:pointer' });

          gPtr.appendChild(el('rect', {
            x: boxX, y: boxY, width: boxW, height: 26, rx: 4,
            fill: isCurrent ? '#661c1d' : 'rgba(20, 16, 13, 0.94)',
            stroke: isCurrent ? '#f5efe2' : '#c8a25a',
            'stroke-width': isCurrent ? 2 : 1.3
          }));

          // Number badge circle
          gPtr.appendChild(el('circle', {
            cx: boxX + 14, cy: boxY + 13, r: 9,
            fill: '#e8c468'
          }));
          gPtr.appendChild(el('text', {
            x: boxX + 14, y: boxY + 17,
            'text-anchor': 'middle', fill: '#120e0b',
            'font-size': '11', 'font-weight': '700'
          }, String(idx + 1)));

          gPtr.appendChild(el('text', {
            x: boxX + 28, y: boxY + 17,
            fill: '#f5efe2', 'font-size': '11', 'font-weight': '600'
          }, p.title.length > 23 ? p.title.slice(0, 22) + '…' : p.title));

          gPtr.addEventListener('click', (evt) => {
            evt.stopPropagation();
            store.setTreeOption('tourIndex', idx);
            this.panToNode(svg, node);
          });

          ptrGroup.appendChild(gPtr);
        });
        svg.appendChild(ptrGroup);
      }
    },

    bindInteractions(container, svg, pointers, activePointer, cls) {
      const store = window.POE2.Store;
      const tree = window.POE2.PASSIVE_TREE;

      // Pan & Zoom
      let dragging = false;
      let startClientX = 0;
      let startClientY = 0;
      let startCamX = 0;
      let startCamY = 0;

      svg.addEventListener('mousedown', (evt) => {
        if (evt.button !== 0) return;
        dragging = true;
        startClientX = evt.clientX;
        startClientY = evt.clientY;
        startCamX = cam.x;
        startCamY = cam.y;
        svg.classList.add('is-panning');
      });

      window.addEventListener('mousemove', (evt) => {
        if (!dragging) return;
        const dx = (evt.clientX - startClientX) / cam.scale;
        const dy = (evt.clientY - startClientY) / cam.scale;
        cam.x = startCamX - dx;
        cam.y = startCamY - dy;
        this.updateViewportTransform(svg);
      });

      window.addEventListener('mouseup', () => {
        if (dragging) {
          dragging = false;
          svg.classList.remove('is-panning');
        }
      });

      svg.addEventListener('wheel', (evt) => {
        evt.preventDefault();
        const factor = evt.deltaY < 0 ? 1.14 : 0.88;
        cam.scale = Math.max(0.35, Math.min(2.4, cam.scale * factor));
        this.updateViewportTransform(svg);
      }, { passive: false });

      // Search Input
      const searchInput = container.querySelector('#tree-search');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          const val = e.target.value;
          store.getState().treeOptions.searchQuery = val;
          // Redraw without losing input focus
          const state = store.getState();
          const ptrs = store.getActivePointers();
          const actPtr = ptrs[state.treeOptions.tourIndex] || null;
          this.drawSvgTree(svg, container, state, tree, cls, ptrs, actPtr);
          const q = val.trim().toLowerCase();
          if (q.length >= 3) {
            const found = tree.nodes.find((n) => n.nameRu.toLowerCase().includes(q) || n.nameEn.toLowerCase().includes(q));
            if (found) this.panToNode(svg, found);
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

      // Zoom / Fit Controls
      container.querySelector('#btn-zoom-in')?.addEventListener('click', () => {
        cam.scale = Math.min(2.4, cam.scale * 1.2);
        this.updateViewportTransform(svg);
      });
      container.querySelector('#btn-zoom-out')?.addEventListener('click', () => {
        cam.scale = Math.max(0.35, cam.scale / 1.2);
        this.updateViewportTransform(svg);
      });
      container.querySelector('#btn-fit-build')?.addEventListener('click', () => {
        this.fitToAllocated(container, true);
      });
      container.querySelector('#btn-center-class')?.addEventListener('click', () => {
        const origin = tree.nodeMap[cls.startNodeId];
        this.panToNode(svg, origin);
      });
      container.querySelector('#btn-clear-tree')?.addEventListener('click', () => {
        store.resetTreeToOrigin();
      });

      // Guided Tour Controls
      container.querySelector('#btn-tour-prev')?.addEventListener('click', () => {
        const nextIdx = Math.max(0, store.getState().treeOptions.tourIndex - 1);
        store.setTreeOption('tourIndex', nextIdx);
        const target = pointers[nextIdx] && tree.nodeMap[pointers[nextIdx].nodeId];
        if (target) this.panToNode(svg, target);
      });
      container.querySelector('#btn-tour-next')?.addEventListener('click', () => {
        const nextIdx = Math.min(pointers.length - 1, store.getState().treeOptions.tourIndex + 1);
        store.setTreeOption('tourIndex', nextIdx);
        const target = pointers[nextIdx] && tree.nodeMap[pointers[nextIdx].nodeId];
        if (target) this.panToNode(svg, target);
      });
      container.querySelector('#btn-tour-focus')?.addEventListener('click', () => {
        if (activePointer && tree.nodeMap[activePointer.nodeId]) {
          this.panToNode(svg, tree.nodeMap[activePointer.nodeId]);
        }
      });
    }
  };
})();

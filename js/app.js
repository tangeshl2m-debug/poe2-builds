(function () {
  window.POE2 = window.POE2 || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.POE2.showToast = function (msg) {
    const root = document.getElementById('toast-container');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  };

  window.POE2.openModal = function (title, bodyHtml, onReady) {
    const root = document.getElementById('modal-root');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    root.hidden = false;
    if (onReady) onReady(bodyEl);
  };

  const DONATION_URL = 'https://www.donationalerts.com/r/tangeshalfi';

  function openDonateModal() {
    const i18n = window.POE2.I18n;
    const t = (k, v) => (i18n ? i18n.t(k, v) : k);
    const html = `
      <div class="donate-modal">
        <div class="donate-modal__hero">
          <span class="donate-modal__badge">${escapeHtml(t('donate.badge'))}</span>
          <h3>${escapeHtml(t('donate.heading'))}</h3>
          <p>${escapeHtml(t('donate.desc'))}</p>
        </div>

        <a id="donate-open-link" class="btn btn--donate btn--donate-lg" href="${DONATION_URL}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(t('donate.cta'))}
        </a>

        <div class="donate-modal__methods">${escapeHtml(t('donate.methods'))}</div>

        <div class="donate-modal__link-block">
          <label class="field-label" for="donate-url-input">${escapeHtml(t('donate.copyLabel'))}</label>
          <div class="donate-modal__link-row">
            <input id="donate-url-input" type="text" class="input-field" readonly value="${DONATION_URL}" />
            <button id="donate-copy-btn" type="button" class="btn btn--secondary">${escapeHtml(t('donate.copyBtn'))}</button>
          </div>
        </div>

        <div class="donate-modal__note">${escapeHtml(t('donate.note'))}</div>
      </div>
    `;

    window.POE2.openModal(t('donate.title'), html, (body) => {
      const inputEl = body.querySelector('#donate-url-input');
      const copyBtn = body.querySelector('#donate-copy-btn');
      copyBtn?.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(DONATION_URL)
            .then(() => window.POE2.showToast(t('donate.copiedToast')))
            .catch(() => {
              inputEl?.select();
              try { document.execCommand('copy'); } catch (_) {}
              window.POE2.showToast(t('donate.copiedToast'));
            });
        } else {
          inputEl?.select();
          try { document.execCommand('copy'); } catch (_) {}
          window.POE2.showToast(t('donate.copiedToast'));
        }
      });
    });
  }

  window.POE2.openDonateModal = openDonateModal;

  window.POE2.closeModal = function () {
    const root = document.getElementById('modal-root');
    if (root) root.hidden = true;
  };

  function renderHeaderAndSidebar() {
    const store = window.POE2.Store;
    const state = store.getState();
    const cls = store.getCurrentClass();
    const asc = store.getCurrentAscendancy();
    const stats = store.getComputedStats();

    // Apply static i18n DOM labels (header, sidebar, tabs)
    const i18n = window.POE2.I18n;
    const t = (k, v) => (i18n ? i18n.t(k, v) : k);
    const fmt = (n) => (i18n ? i18n.formatNumber(n) : Number(n || 0).toLocaleString('ru-RU'));
    const isEn = state.lang === 'en';
    if (i18n && i18n.applyStaticDom) i18n.applyStaticDom();

    // Header build pill & badge
    const pill = document.getElementById('header-build-pill');
    if (pill) {
      const cName = isEn ? cls.nameEn : cls.nameRu;
      const aName = isEn ? asc.nameEn : asc.nameRu;
      pill.innerHTML = `<strong>${escapeHtml(cName)} (${escapeHtml(aName)})</strong> <span class="text-muted">·</span> <span>${escapeHtml(state.title)}</span>`;
    }
    const modeBadge = document.getElementById('header-mode-badge');
    if (modeBadge) {
      modeBadge.className = `mode-badge ${state.mode === 'custom' ? 'mode-badge--custom' : 'mode-badge--curated'}`;
      modeBadge.textContent = state.mode === 'custom' ? t('header.mode.custom') : t('header.mode.curated');
    }
    const authBtn = document.getElementById('btn-auth-account');
    if (authBtn && window.POE2.CommunityService) {
      const user = window.POE2.CommunityService.getUser();
      authBtn.textContent = user ? `● ${user.displayName}` : t('header.account');
      authBtn.classList.toggle('is-signed-in', Boolean(user));
      authBtn.title = user
        ? (isEn ? `Signed in as ${user.displayName} (${user.email})` : `Вы вошли как ${user.displayName} (${user.email})`)
        : t('header.account.title');
    }

    // Sidebar Class Crest & Selects
    const crestBox = document.getElementById('sidebar-class-crest');
    if (crestBox) crestBox.innerHTML = cls.iconSvg;

    const clsSelect = document.getElementById('sidebar-class-select');
    if (clsSelect) {
      clsSelect.innerHTML = window.POE2.CLASSES.map((c) => {
        const lbl = isEn ? `${c.nameEn} (${c.nameRu})` : `${c.nameRu} (${c.nameEn})`;
        return `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHtml(lbl)}</option>`;
      }).join('');
    }

    const ascSelect = document.getElementById('sidebar-asc-select');
    if (ascSelect) {
      ascSelect.innerHTML = cls.ascendancies.map((a) => {
        const lbl = isEn ? `${a.nameEn} (${a.nameRu})` : `${a.nameRu} (${a.nameEn})`;
        return `<option value="${a.id}" ${a.id === asc.id ? 'selected' : ''}>${escapeHtml(lbl)}</option>`;
      }).join('');
    }

    const buildSelect = document.getElementById('sidebar-build-select');
    if (buildSelect) {
      const state = window.POE2.Store.getState();
      const allBuilds = window.POE2.BUILDS || [];
      const classBuilds = allBuilds.filter((b) => b.classId === cls.id);
      const otherBuilds = allBuilds.filter((b) => b.classId !== cls.id);
      const savedList = state.savedBuilds || [];

      let currentVal = '';
      if (state.mode === 'curated' && state.sourceBuildId) {
        currentVal = `curated:${state.sourceBuildId}`;
      } else if (state.customBuildId && savedList.some((sb) => sb.id === state.customBuildId)) {
        currentVal = `saved:${state.customBuildId}`;
      } else {
        currentVal = '__custom__';
      }

      const optsHtml = [];
      if (currentVal === '__custom__') {
        optsHtml.push(`<option value="__custom__" selected>${escapeHtml(t('sidebar.customPrefix'))} ${escapeHtml(state.title)}</option>`);
      }
      if (classBuilds.length) {
        optsHtml.push(`<optgroup label="${escapeHtml(t('sidebar.optgroup.class'))} ${escapeHtml(isEn ? cls.nameEn : cls.nameRu)}">`);
        classBuilds.forEach((b) => {
          const val = `curated:${b.id}`;
          const a = cls.ascendancies.find((x) => x.id === b.ascendancyId);
          optsHtml.push(`<option value="${val}" ${currentVal === val ? 'selected' : ''}>${escapeHtml(b.title)} (${a ? escapeHtml(isEn ? a.nameEn : a.nameRu) : ''})</option>`);
        });
        optsHtml.push('</optgroup>');
      }
      if (savedList.length) {
        optsHtml.push(`<optgroup label="${escapeHtml(t('sidebar.optgroup.saved'))}">`);
        savedList.forEach((sb) => {
          const val = `saved:${sb.id}`;
          const c = window.POE2.CLASSES.find((x) => x.id === sb.classId);
          optsHtml.push(`<option value="${val}" ${currentVal === val ? 'selected' : ''}>${escapeHtml(sb.title)} (${c ? escapeHtml(isEn ? c.nameEn : c.nameRu) : ''})</option>`);
        });
        optsHtml.push('</optgroup>');
      }
      if (otherBuilds.length) {
        optsHtml.push(`<optgroup label="${escapeHtml(t('sidebar.optgroup.other'))}">`);
        otherBuilds.forEach((b) => {
          const val = `curated:${b.id}`;
          const c = window.POE2.CLASSES.find((x) => x.id === b.classId);
          optsHtml.push(`<option value="${val}" ${currentVal === val ? 'selected' : ''}>${c ? escapeHtml(isEn ? c.nameEn : c.nameRu) + ': ' : ''}${escapeHtml(b.title)}</option>`);
        });
        optsHtml.push('</optgroup>');
      }
      buildSelect.innerHTML = optsHtml.join('');
    }

    const nameInput = document.getElementById('sidebar-build-name');
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = state.title;
    }

    // Stage pills
    document.querySelectorAll('#stage-pills .stage-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-stage') === state.stage);
    });
    const stObj = state.stagesSnapshot && state.stagesSnapshot[state.stage];
    const stLbl = document.getElementById('sidebar-stage-level');
    if (stLbl) {
      const rawLv = stObj ? stObj.levelRange : (isEn ? 'Lv. 85+' : 'Ур. 85+');
      stLbl.textContent = isEn ? String(rawLv).replace(/Ур\./g, 'Lv.') : rawLv;
    }

    // Points & Resource Meters
    const passivePoints = Math.max(0, state.allocatedNodes.length - 1);
    const maxPassives = window.POE2.PASSIVE_TREE.maxPassives;
    const ascPoints = Math.max(0, state.allocatedAscNodes.length - 1);

    document.getElementById('sidebar-points-badge').textContent = `${passivePoints} / ${maxPassives}`;
    document.getElementById('stat-passives-count').textContent = `${passivePoints} / ${maxPassives}`;
    document.getElementById('meter-passives').style.width = `${Math.min(100, (passivePoints / maxPassives) * 100)}%`;

    document.getElementById('stat-asc-count').textContent = `${ascPoints} / 8`;
    document.getElementById('meter-asc').style.width = `${Math.min(100, (ascPoints / 8) * 100)}%`;

    const spiritEl = document.getElementById('stat-spirit-count');
    const spiritMeter = document.getElementById('meter-spirit');
    spiritEl.textContent = `${stats.spiritUsed} / ${stats.spiritMax}`;
    spiritMeter.style.width = `${Math.min(100, (stats.spiritUsed / Math.max(1, stats.spiritMax)) * 100)}%`;
    spiritMeter.classList.toggle('meter-fill--over', stats.spiritUsed > stats.spiritMax);

    // Attributes & Combat Ledger
    document.getElementById('stat-str').textContent = stats.str;
    document.getElementById('stat-dex').textContent = stats.dex;
    document.getElementById('stat-int').textContent = stats.int;
    document.getElementById('stat-life').textContent = fmt(stats.life);
    document.getElementById('stat-es').textContent = fmt(stats.es);
    document.getElementById('stat-mana').textContent = fmt(stats.mana);
    document.getElementById('stat-def').textContent = `${fmt(stats.armour)} / ${fmt(stats.evasion)}`;
    document.getElementById('stat-crit').textContent = `+${stats.critChance}%`;
    const resEl = document.getElementById('stat-res');
    if (resEl) resEl.textContent = `${stats.fireEff}/${stats.coldEff}/${stats.lightEff}/${stats.chaosEff}`;
    const ehpEl = document.getElementById('stat-ehp');
    if (ehpEl) ehpEl.textContent = fmt(stats.ehp);
    document.getElementById('stat-dps').textContent = fmt(stats.estDps);

    const langBtn = document.getElementById('btn-toggle-lang');
    if (langBtn) {
      langBtn.textContent = t('header.lang.btn');
    }

    const ksBox = document.getElementById('stat-keystones-list');
    if (ksBox) {
      ksBox.innerHTML = stats.keystones.length
        ? stats.keystones.map((k) => `<span class="keystone-chip" title="${escapeHtml(k.n || k.nameEn)}">${escapeHtml(isEn ? (k.nameEn || k.n) : (k.n || k.nameRu))}</span>`).join('')
        : `<span class="text-muted" style="font-size:11.5px;">${escapeHtml(t('sidebar.keystones.empty'))}</span>`;
    }

    // Saved Builds List
    const savedList = document.getElementById('saved-builds-list');
    document.getElementById('saved-builds-count').textContent = String(state.savedBuilds.length);
    if (savedList) {
      savedList.innerHTML = state.savedBuilds.length === 0
        ? `<div class="text-muted" style="font-size:12px;">${escapeHtml(t('sidebar.saved.empty'))}</div>`
        : state.savedBuilds.map((sb) => {
            const c = window.POE2.CLASSES.find((x) => x.id === sb.classId);
            const active = state.customBuildId === sb.id;
            return `
              <div class="saved-build-item ${active ? 'is-active' : ''}">
                <div class="saved-build-item__info" data-load-saved="${sb.id}">
                  <div class="saved-build-item__title">${escapeHtml(sb.title)}</div>
                  <div class="saved-build-item__meta">${c ? escapeHtml(isEn ? c.nameEn : c.nameRu) : ''} · ${Math.max(0, (sb.allocatedNodes || []).length - 1)} ${escapeHtml(t('sidebar.saved.passives'))}</div>
                </div>
                <button type="button" class="icon-btn" style="width:24px;height:24px;font-size:11px;" data-delete-saved="${sb.id}" title="${escapeHtml(t('common.delete'))}">✕</button>
              </div>
            `;
          }).join('');

      savedList.querySelectorAll('[data-load-saved]').forEach((el) => {
        el.addEventListener('click', () => store.loadSavedBuild(el.getAttribute('data-load-saved')));
      });
      savedList.querySelectorAll('[data-delete-saved]').forEach((el) => {
        el.addEventListener('click', () => store.deleteSavedBuild(el.getAttribute('data-delete-saved')));
      });
    }
  }

  function renderActiveTabView() {
    const state = window.POE2.Store.getState();
    const tab = state.activeTab;

    document.querySelectorAll('.stage-tab').forEach((btn) => {
      const isAct = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    const viewMap = {
      classes: { el: document.getElementById('view-classes'), renderer: window.POE2.ClassBuildsView },
      tree: { el: document.getElementById('view-tree'), renderer: window.POE2.TreeView },
      skills: { el: document.getElementById('view-skills'), renderer: window.POE2.SkillsView },
      guide: { el: document.getElementById('view-guide'), renderer: window.POE2.GearGuideView },
      community: { el: document.getElementById('view-community'), renderer: window.POE2.CommunityView }
    };

    Object.entries(viewMap).forEach(([key, cfg]) => {
      if (!cfg.el) return;
      const active = key === tab;
      cfg.el.classList.toggle('is-active', active);
      if (active && cfg.renderer) {
        cfg.renderer.render(cfg.el);
      }
    });
  }

  async function copyShareUrlToClipboard(quietToast) {
    const store = window.POE2.Store;
    const hash = await window.POE2.ShareCodec.encodeShareHash(store.exportBuildPayload());
    const url = `${window.location.origin}${window.location.pathname}#build=${hash}`;
    window.history.replaceState(null, '', `#build=${hash}`);
    if (!quietToast) {
      try {
        await navigator.clipboard.writeText(url);
        window.POE2.showToast(window.POE2.I18n.t('toast.shareCopied'));
      } catch {
        window.POE2.showToast(window.POE2.I18n.t('toast.shareUpdated'));
      }
    }
    return url;
  }

  function computeBuildSummaryForCompare(entry) {
    const cls = window.POE2.CLASSES.find((c) => c.id === entry.classId) || window.POE2.CLASSES[0];
    const asc = cls.ascendancies.find((a) => a.id === entry.ascendancyId) || cls.ascendancies[0];
    const nodes = entry.stages ? entry.stages.endgame.nodes : (entry.allocatedNodes || []);
    const ascNodes = entry.ascAllocated || entry.allocatedAscNodes || [];
    const stats = window.POE2.TreeUtils.computeBuildStats(
      cls,
      nodes,
      asc,
      ascNodes,
      entry.skills,
      'endgame',
      { jewels: entry.jewels || {}, gearTier: 'endgame', gearStats: entry.gearStats }
    );
    const mainGem = entry.skills?.active?.[0] && window.POE2.GemLookup[entry.skills.active[0].gemId];
    const lang = window.POE2.Store?.getState?.().lang || 'ru';
    const isEn = lang === 'en';
    return {
      title: entry.title,
      classLabel: `${isEn ? cls.nameEn : cls.nameRu} (${isEn ? asc.nameEn : asc.nameRu})`,
      points: Math.max(0, nodes.length - 1),
      mainSkill: mainGem ? (lang === 'en' ? mainGem.nameEn : mainGem.nameRu) : '—',
      stats
    };
  }

  function openCompareModal() {
    const store = window.POE2.Store;
    const state = store.getState();
    const allChoices = [
      { id: '__current__', label: `[Текущий] ${state.title}`, obj: { ...store.exportBuildPayload(), title: state.title } },
      ...window.POE2.BUILDS.map((b) => ({ id: b.id, label: `${b.title} (${b.tier}-тир)`, obj: b })),
      ...state.savedBuilds.map((sb) => ({ id: sb.id, label: `[Мой] ${sb.title}`, obj: sb }))
    ];

    const defaultB = window.POE2.BUILDS.find((b) => b.id !== state.sourceBuildId)?.id || window.POE2.BUILDS[0].id;

    const html = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <label class="field-label">Билд A</label>
          <select id="cmp-select-a" class="select-input">
            ${allChoices.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="field-label">Билд B</label>
          <select id="cmp-select-b" class="select-input">
            ${allChoices.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === defaultB ? 'selected' : ''}>${escapeHtml(c.label)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="cmp-result-wrap"></div>
    `;

    window.POE2.openModal(window.POE2.I18n.t('compare.title'), html, (body) => {
      const selA = body.querySelector('#cmp-select-a');
      const selB = body.querySelector('#cmp-select-b');
      const wrap = body.querySelector('#cmp-result-wrap');

      function renderTable() {
        const i18n = window.POE2.I18n;
        const isEn = i18n.getLang() === 'en';
        const fmt = (n) => i18n.formatNumber(n);
        const itemA = allChoices.find((x) => x.id === selA.value) || allChoices[0];
        const itemB = allChoices.find((x) => x.id === selB.value) || allChoices[1];
        const A = computeBuildSummaryForCompare(itemA.obj);
        const B = computeBuildSummaryForCompare(itemB.obj);

        const rows = [
          [isEn ? 'Class & Ascendancy' : 'Класс и восхождение', A.classLabel, B.classLabel, null],
          [i18n.t('classes.mainSkill'), A.mainSkill, B.mainSkill, null],
          [i18n.t('sidebar.passives'), A.points, B.points, A.points - B.points],
          [i18n.t('sidebar.stat.dps'), fmt(A.stats.estDps), fmt(B.stats.estDps), A.stats.estDps - B.stats.estDps],
          [i18n.t('sidebar.stat.ehp'), fmt(A.stats.ehp), fmt(B.stats.ehp), A.stats.ehp - B.stats.ehp],
          [isEn ? 'Life / ES' : 'Здоровье / ЭЩ', `${A.stats.life} / ${A.stats.es}`, `${B.stats.life} / ${B.stats.es}`, (A.stats.life + A.stats.es) - (B.stats.life + B.stats.es)],
          [i18n.t('sidebar.stat.mana'), A.stats.mana, B.stats.mana, A.stats.mana - B.stats.mana],
          [isEn ? 'Spirit (Used / Max)' : 'Дух (Исп. / Макс)', `${A.stats.spiritUsed}/${A.stats.spiritMax}`, `${B.stats.spiritUsed}/${B.stats.spiritMax}`, A.stats.spiritMax - B.stats.spiritMax],
          [i18n.t('sidebar.stat.crit'), `+${A.stats.critChance}%`, `+${B.stats.critChance}%`, A.stats.critChance - B.stats.critChance]
        ];

        wrap.innerHTML = `
          <table class="compare-table">
            <thead>
              <tr>
                <th>${escapeHtml(i18n.t('compare.metric'))}</th>
                <th>${escapeHtml(A.title)}</th>
                <th>${escapeHtml(B.title)}</th>
                <th>${isEn ? 'Diff (A − B)' : 'Разница (A − B)'}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(([lbl, va, vb, diff]) => {
                let diffHtml = '—';
                if (typeof diff === 'number') {
                  const col = diff > 0 ? '#6cd495' : diff < 0 ? '#ff8a8a' : 'var(--muted-ash)';
                  const sign = diff > 0 ? '+' : '';
                  diffHtml = `<strong class="tabular" style="color:${col};">${sign}${diff.toLocaleString('ru-RU')}</strong>`;
                }
                return `<tr><td>${escapeHtml(lbl)}</td><td class="tabular">${escapeHtml(String(va))}</td><td class="tabular">${escapeHtml(String(vb))}</td><td>${diffHtml}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        `;
      }

      renderTable();
      selA.addEventListener('change', renderTable);
      selB.addEventListener('change', renderTable);
    });
  }

  function openExportImportModal() {
    const store = window.POE2.Store;
    const cls = store.getCurrentClass();
    const asc = store.getCurrentAscendancy();
    const jsonStr = JSON.stringify(store.exportBuildPayload(), null, 2);

    const html = `
      <div class="modal-tabs">
        <button type="button" class="filter-pill is-active" data-io-tab="pob2">Path of Building 2 (PoB2)</button>
        <button type="button" class="filter-pill" data-io-tab="link">Ссылка (#build)</button>
        <button type="button" class="filter-pill" data-io-tab="json">JSON</button>
      </div>

      <div id="io-panel-pob2" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label class="field-label">Экспорт кода для Path of Building 2</label>
          <textarea id="export-pob2-area" class="textarea-input" rows="4" readonly style="font-family:monospace;font-size:11.5px;">Генерация кода PoB2...</textarea>
          <div style="margin-top:6px;">
            <button type="button" id="btn-copy-pob2" class="btn btn--secondary btn--sm">Копировать код PoB2</button>
          </div>
        </div>
        <hr style="border:none;border-top:1px solid var(--border-iron);width:100%;" />
        <div>
          <label class="field-label">Импорт кода из Path of Building 2 (вставьте Base64-строку)</label>
          <textarea id="import-pob2-area" class="textarea-input" rows="4" placeholder="eNr..." style="font-family:monospace;font-size:11.5px;"></textarea>
          <div style="margin-top:8px;display:flex;justify-content:flex-end;">
            <button type="button" id="btn-run-pob2-import" class="btn btn--primary">Импортировать из PoB2</button>
          </div>
        </div>
      </div>

      <div id="io-panel-link" hidden style="display:none;flex-direction:column;gap:10px;">
        <label class="field-label">Прямая ссылка на текущий билд (можно отправить друзьям)</label>
        <textarea id="export-link-area" class="textarea-input" rows="4" readonly style="font-family:monospace;font-size:11.5px;">Формирование ссылки...</textarea>
        <div>
          <button type="button" id="btn-copy-link-modal" class="btn btn--primary btn--sm">Копировать ссылку</button>
        </div>
      </div>

      <div id="io-panel-json" hidden style="display:none;flex-direction:column;gap:12px;">
        <div>
          <label class="field-label">Экспорт текущего билда (JSON)</label>
          <textarea id="export-json-area" class="textarea-input" rows="6" readonly style="font-family:monospace;font-size:11.5px;">${escapeHtml(jsonStr)}</textarea>
          <div style="margin-top:6px;">
            <button type="button" id="btn-copy-export" class="btn btn--secondary btn--sm">Копировать JSON</button>
          </div>
        </div>
        <hr style="border:none;border-top:1px solid var(--border-iron);width:100%;" />
        <div>
          <label class="field-label">Импорт JSON билда</label>
          <textarea id="import-json-area" class="textarea-input" rows="5" placeholder='{"format":"exile-forge-poe2-v1", ...}' style="font-family:monospace;font-size:11.5px;"></textarea>
          <div style="margin-top:8px;display:flex;justify-content:flex-end;">
            <button type="button" id="btn-run-import" class="btn btn--primary">Импортировать JSON</button>
          </div>
        </div>
      </div>
    `;

    window.POE2.openModal('Поделиться, PoB2 и JSON', html, async (body) => {
      // Tab switching
      body.querySelectorAll('[data-io-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          const target = tabBtn.getAttribute('data-io-tab');
          body.querySelectorAll('[data-io-tab]').forEach((b) => b.classList.toggle('is-active', b === tabBtn));
          ['pob2', 'link', 'json'].forEach((k) => {
            const p = body.querySelector(`#io-panel-${k}`);
            if (p) {
              p.hidden = k !== target;
              p.style.display = k === target ? 'flex' : 'none';
            }
          });
        });
      });

      // Populate Share Link & PoB2 Export asynchronously
      try {
        const url = await copyShareUrlToClipboard(true);
        const linkArea = body.querySelector('#export-link-area');
        if (linkArea) linkArea.value = url;
      } catch (e) {
        console.warn(e);
      }

      try {
        const pobCode = await window.POE2.ShareCodec.exportPoB2Code(store.getState(), cls, asc);
        const pobArea = body.querySelector('#export-pob2-area');
        if (pobArea) pobArea.value = pobCode;
      } catch (e) {
        const pobArea = body.querySelector('#export-pob2-area');
        if (pobArea) pobArea.value = 'Ошибка генерации: ' + e.message;
      }

      body.querySelector('#btn-copy-pob2')?.addEventListener('click', async () => {
        const v = body.querySelector('#export-pob2-area').value;
        await navigator.clipboard.writeText(v).catch(() => {});
        window.POE2.showToast('Код Path of Building 2 скопирован!');
      });

      body.querySelector('#btn-run-pob2-import')?.addEventListener('click', async () => {
        const raw = body.querySelector('#import-pob2-area').value.trim();
        if (!raw) return;
        try {
          const parsed = await window.POE2.ShareCodec.importPoB2Code(raw);
          store.importPoB2State(parsed);
          window.POE2.closeModal();
          window.POE2.showToast(`Билд из PoB2 импортирован (${parsed.allocatedNodes.length - 1} пасс.)!`);
        } catch (err) {
          window.POE2.showToast('Ошибка импорта PoB2: ' + err.message);
        }
      });

      body.querySelector('#btn-copy-link-modal')?.addEventListener('click', async () => {
        const v = body.querySelector('#export-link-area').value;
        await navigator.clipboard.writeText(v).catch(() => {});
        window.POE2.showToast('Ссылка скопирована!');
      });

      body.querySelector('#btn-copy-export')?.addEventListener('click', async () => {
        const area = body.querySelector('#export-json-area');
        await navigator.clipboard.writeText(area.value).catch(() => { area.select(); document.execCommand('copy'); });
        window.POE2.showToast('JSON билда скопирован!');
      });

      body.querySelector('#btn-run-import')?.addEventListener('click', () => {
        const raw = body.querySelector('#import-json-area').value.trim();
        if (!raw) return;
        try {
          store.importBuildPayload(JSON.parse(raw));
          window.POE2.closeModal();
          window.POE2.showToast('Билд успешно импортирован!');
        } catch (err) {
          window.POE2.showToast('Ошибка импорта: ' + err.message);
        }
      });
    });
  }

  async function init() {
    const store = window.POE2.Store;

    // Bind static UI controls
    document.querySelectorAll('.stage-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setActiveTab(btn.getAttribute('data-tab'));
      });
    });

    document.getElementById('sidebar-class-select')?.addEventListener('change', (e) => {
      store.switchClass(e.target.value);
    });

    document.getElementById('sidebar-asc-select')?.addEventListener('change', (e) => {
      store.switchAscendancy(e.target.value);
    });

    document.getElementById('sidebar-build-select')?.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val.startsWith('curated:')) {
        store.loadCuratedBuild(val.slice('curated:'.length));
      } else if (val.startsWith('saved:')) {
        store.loadSavedBuild(val.slice('saved:'.length));
      }
    });

    function cycleCuratedBuild(delta) {
      const builds = window.POE2.BUILDS || [];
      if (!builds.length) return;
      const curId = store.getState().sourceBuildId;
      const idx = Math.max(0, builds.findIndex((b) => b.id === curId));
      const nextIdx = (idx + delta + builds.length) % builds.length;
      store.loadCuratedBuild(builds[nextIdx].id);
    }

    document.getElementById('btn-prev-build')?.addEventListener('click', () => cycleCuratedBuild(-1));
    document.getElementById('btn-next-build')?.addEventListener('click', () => cycleCuratedBuild(1));

    document.getElementById('sidebar-build-name')?.addEventListener('change', (e) => {
      store.setBuildTitle(e.target.value);
    });

    document.querySelectorAll('#stage-pills .stage-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setStage(btn.getAttribute('data-stage'));
      });
    });

    document.getElementById('btn-clone-build')?.addEventListener('click', () => {
      store.cloneToCustom();
      window.POE2.showToast(window.POE2.I18n.t('toast.cloned'));
    });

    document.getElementById('btn-save-build')?.addEventListener('click', () => {
      const currentName = store.getState().title;
      store.saveCurrentBuild(currentName);
      window.POE2.showToast(window.POE2.I18n.t('toast.saved', { title: store.getState().title }));
    });

    document.getElementById('btn-donate')?.addEventListener('click', openDonateModal);

    document.getElementById('btn-auth-account')?.addEventListener('click', () => {
      const service = window.POE2.CommunityService;
      const user = service ? service.getUser() : null;
      if (user) {
        store.setActiveTab('community');
      } else if (window.POE2.CommunityView) {
        window.POE2.CommunityView.openAuthModal('signin');
      }
    });

    document.getElementById('btn-toggle-lang')?.addEventListener('click', () => {
      store.toggleLang();
    });
    document.getElementById('btn-share-url')?.addEventListener('click', () => {
      copyShareUrlToClipboard(false);
    });
    document.getElementById('btn-compare-builds')?.addEventListener('click', openCompareModal);
    document.getElementById('btn-export-import')?.addEventListener('click', openExportImportModal);

    document.getElementById('btn-reset-build')?.addEventListener('click', () => {
      store.resetCurrentBuild();
      window.POE2.showToast(window.POE2.I18n.t('toast.reset'));
    });

    document.getElementById('btn-toggle-sidebar')?.addEventListener('click', () => {
      document.getElementById('character-sidebar')?.classList.toggle('is-open');
    });

    document.getElementById('modal-close')?.addEventListener('click', window.POE2.closeModal);
    document.getElementById('modal-root')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-root') window.POE2.closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') window.POE2.closeModal();
    });

    // Subscribe to Store & CommunityService changes
    store.subscribe(() => {
      renderHeaderAndSidebar();
      renderActiveTabView();
    });

    if (window.POE2.StudioStore) {
      window.POE2.StudioStore.subscribe(() => {
        if (store.getState().activeTab === 'community') {
          const el = document.getElementById('view-community');
          if (el && window.POE2.CommunityView) window.POE2.CommunityView.render(el, store);
        }
      });
    }

    if (window.POE2.CommunityService) {
      window.POE2.CommunityService.subscribe(() => {
        if (window.POE2.CommunityView) window.POE2.CommunityView.markDirty();
        renderHeaderAndSidebar();
        if (store.getState().activeTab === 'community') {
          renderActiveTabView();
        }
      });
    }

    // Initial Render + Community Init + check #build= / #community= hashes
    renderHeaderAndSidebar();
    renderActiveTabView();
    if (window.POE2.CommunityService) {
      await window.POE2.CommunityService.init();
    }
    if (window.location.hash && window.location.hash.startsWith('#build=')) {
      await store.loadFromShareHash();
    } else if (window.location.hash && window.location.hash.startsWith('#community=')) {
      await store.loadFromCommunityHash();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

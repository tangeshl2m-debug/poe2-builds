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

    // Header build pill & badge
    const pill = document.getElementById('header-build-pill');
    if (pill) {
      pill.innerHTML = `<strong>${escapeHtml(cls.nameRu)} (${escapeHtml(asc.nameRu)})</strong> <span class="text-muted">·</span> <span>${escapeHtml(state.title)}</span>`;
    }
    const modeBadge = document.getElementById('header-mode-badge');
    if (modeBadge) {
      modeBadge.className = `mode-badge ${state.mode === 'custom' ? 'mode-badge--custom' : 'mode-badge--curated'}`;
      modeBadge.textContent = state.mode === 'custom' ? 'Свой билд' : 'Встроенный гайд';
    }

    // Sidebar Class Crest & Selects
    const crestBox = document.getElementById('sidebar-class-crest');
    if (crestBox) crestBox.innerHTML = cls.iconSvg;

    const clsSelect = document.getElementById('sidebar-class-select');
    if (clsSelect) {
      clsSelect.innerHTML = window.POE2.CLASSES.map((c) =>
        `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHtml(c.nameRu)} (${escapeHtml(c.nameEn)})</option>`
      ).join('');
    }

    const ascSelect = document.getElementById('sidebar-asc-select');
    if (ascSelect) {
      ascSelect.innerHTML = cls.ascendancies.map((a) =>
        `<option value="${a.id}" ${a.id === asc.id ? 'selected' : ''}>${escapeHtml(a.nameRu)} (${escapeHtml(a.nameEn)})</option>`
      ).join('');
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
    if (stLbl) stLbl.textContent = stObj ? stObj.levelRange : 'Ур. 85+';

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
    document.getElementById('stat-life').textContent = stats.life.toLocaleString('ru-RU');
    document.getElementById('stat-es').textContent = stats.es.toLocaleString('ru-RU');
    document.getElementById('stat-mana').textContent = stats.mana.toLocaleString('ru-RU');
    document.getElementById('stat-def').textContent = `${stats.armour.toLocaleString('ru-RU')} / ${stats.evasion.toLocaleString('ru-RU')}`;
    document.getElementById('stat-crit').textContent = `+${stats.critChance}%`;
    document.getElementById('stat-dps').textContent = stats.estDps.toLocaleString('ru-RU');

    const ksBox = document.getElementById('stat-keystones-list');
    if (ksBox) {
      ksBox.innerHTML = stats.keystones.length
        ? stats.keystones.map((k) => `<span class="keystone-chip" title="${escapeHtml(k.n || k.nameEn)}">${escapeHtml(k.n || k.nameRu)}</span>`).join('')
        : '<span class="text-muted" style="font-size:11.5px;">Ключевые таланты (Keystones) пока не выбраны</span>';
    }

    // Saved Builds List
    const savedList = document.getElementById('saved-builds-list');
    document.getElementById('saved-builds-count').textContent = String(state.savedBuilds.length);
    if (savedList) {
      savedList.innerHTML = state.savedBuilds.length === 0
        ? '<div class="text-muted" style="font-size:12px;">Нет сохранённых билдов. Нажмите «Сохранить» сверху.</div>'
        : state.savedBuilds.map((sb) => {
            const c = window.POE2.CLASSES.find((x) => x.id === sb.classId);
            const active = state.customBuildId === sb.id;
            return `
              <div class="saved-build-item ${active ? 'is-active' : ''}">
                <div class="saved-build-item__info" data-load-saved="${sb.id}">
                  <div class="saved-build-item__title">${escapeHtml(sb.title)}</div>
                  <div class="saved-build-item__meta">${c ? escapeHtml(c.nameRu) : ''} · ${Math.max(0, (sb.allocatedNodes || []).length - 1)} пасс.</div>
                </div>
                <button type="button" class="icon-btn" style="width:24px;height:24px;font-size:11px;" data-delete-saved="${sb.id}" title="Удалить">✕</button>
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
      guide: { el: document.getElementById('view-guide'), renderer: window.POE2.GearGuideView }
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

  function openExportImportModal() {
    const store = window.POE2.Store;
    const jsonStr = JSON.stringify(store.exportBuildPayload(), null, 2);

    const html = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label class="field-label">Экспорт текущего билда (JSON — скопируйте и сохраните)</label>
          <textarea id="export-json-area" class="textarea-input" rows="8" readonly style="font-family:monospace;font-size:11.5px;">${escapeHtml(jsonStr)}</textarea>
          <div style="margin-top:6px;display:flex;gap:8px;">
            <button type="button" id="btn-copy-export" class="btn btn--secondary btn--sm">Копировать JSON</button>
          </div>
        </div>
        <hr style="border:none;border-top:1px solid var(--border-iron);width:100%;" />
        <div>
          <label class="field-label">Импорт билда (вставьте JSON сюда)</label>
          <textarea id="import-json-area" class="textarea-input" rows="6" placeholder='{"format":"exile-forge-poe2-v1", ...}' style="font-family:monospace;font-size:11.5px;"></textarea>
          <div style="margin-top:8px;display:flex;justify-content:flex-end;">
            <button type="button" id="btn-run-import" class="btn btn--primary">Импортировать билд</button>
          </div>
        </div>
      </div>
    `;

    window.POE2.openModal('Экспорт и импорт билда', html, (body) => {
      body.querySelector('#btn-copy-export')?.addEventListener('click', async () => {
        const area = body.querySelector('#export-json-area');
        try {
          await navigator.clipboard.writeText(area.value);
          window.POE2.showToast('JSON билда скопирован в буфер обмена!');
        } catch {
          area.select();
          document.execCommand('copy');
          window.POE2.showToast('JSON выделен и скопирован.');
        }
      });

      body.querySelector('#btn-run-import')?.addEventListener('click', () => {
        const raw = body.querySelector('#import-json-area').value.trim();
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          store.importBuildPayload(parsed);
          window.POE2.closeModal();
          window.POE2.showToast('Билд успешно импортирован!');
        } catch (err) {
          window.POE2.showToast('Ошибка импорта: ' + err.message);
        }
      });
    });
  }

  function init() {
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
      window.POE2.showToast('Билд клонирован! Теперь вы можете свободно менять любые пассивки и камни.');
    });

    document.getElementById('btn-save-build')?.addEventListener('click', () => {
      const currentName = store.getState().title;
      store.saveCurrentBuild(currentName);
      window.POE2.showToast(`Билд «${store.getState().title}» сохранён в список «Мои билды».`);
    });

    document.getElementById('btn-export-import')?.addEventListener('click', openExportImportModal);

    document.getElementById('btn-reset-build')?.addEventListener('click', () => {
      store.resetCurrentBuild();
      window.POE2.showToast('Изменения сброшены к исходному встроенному гайду.');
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

    // Subscribe to Store changes
    store.subscribe(() => {
      renderHeaderAndSidebar();
      renderActiveTabView();
    });

    // Initial Render
    renderHeaderAndSidebar();
    renderActiveTabView();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

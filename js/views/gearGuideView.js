(function () {
  window.POE2 = window.POE2 || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderResBar(label, rawVal, effVal, cap, color) {
    const isCapped = effVal >= cap;
    const pct = Math.max(0, Math.min(100, Math.round((effVal / cap) * 100)));
    return `
      <div class="res-bar-item">
        <div class="res-bar-item__row">
          <span>${escapeHtml(label)}</span>
          <strong class="tabular" style="color:${isCapped ? color : '#ff8a8a'};">
            ${effVal}% <span class="text-muted" style="font-weight:400;font-size:11px;">(всего ${rawVal}%)</span> ${isCapped ? '✓' : '⚠'}
          </strong>
        </div>
        <div class="meter-track">
          <div class="meter-fill" style="width:${pct}%;background:${isCapped ? color : '#d94b4b'};"></div>
        </div>
      </div>
    `;
  }

  window.POE2.GearGuideView = {
    render(container) {
      const store = window.POE2.Store;
      const state = store.getState();
      const cls = store.getCurrentClass();
      const asc = store.getCurrentAscendancy();
      const stats = store.getComputedStats();
      const gs = state.gearStats || {};
      const gear = state.gear || [];
      const pros = state.pros || [];
      const cons = state.cons || [];
      const stages = state.stagesSnapshot || {};

      const gearFields = [
        { key: 'life', label: 'Здоровье со шмота' },
        { key: 'es', label: 'Энергощит со шмота' },
        { key: 'mana', label: 'Мана со шмота' },
        { key: 'spirit', label: 'Дух (Spirit)' },
        { key: 'armour', label: 'Броня со шмота' },
        { key: 'evasion', label: 'Уклонение со шмота' },
        { key: 'weaponDpsPct', label: 'Бонус урона оружия %' },
        { key: 'blockChance', label: 'Шанс блока щитом %' },
        { key: 'fireRes', label: 'Резист огня (сырой %)' },
        { key: 'coldRes', label: 'Резист холода (сырой %)' },
        { key: 'lightRes', label: 'Резист молнии (сырой %)' },
        { key: 'chaosRes', label: 'Резист хаоса (сырой %)' }
      ];

      const gearHtml = gear.map((g) => `
        <div class="gear-slot-card">
          <div class="gear-slot-card__slot">${escapeHtml(g.slot)}</div>
          <div class="gear-slot-card__item">${escapeHtml(g.item)}</div>
          <ul class="gear-slot-card__affixes">
            ${(g.affixes || []).map((af) => `<li>${escapeHtml(af)}</li>`).join('')}
          </ul>
        </div>
      `).join('');

      const stageCards = ['acts', 'cruel', 'endgame'].map((key) => {
        const st = stages[key];
        if (!st) return '';
        return `
          <div class="gear-slot-card">
            <div class="gear-slot-card__slot">${escapeHtml(st.label)} (${Math.max(0, st.nodes.length - 1)} пассивок)</div>
            <ul class="gear-slot-card__affixes mt-8">
              ${(st.pointers || []).map((p) => `<li><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.note)}</li>`).join('')}
            </ul>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Калькулятор экипировки, резистов и EHP</h1>
            <p>${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)} — проверьте кап сопротивлений (с учётом штрафа -60% в эндгейме), эффективное здоровье (EHP) и целевые базы предметов.</p>
          </div>
          <div class="filter-pills">
            <button type="button" class="filter-pill ${state.gearTier === 'budget' ? 'is-active' : ''}" data-gear-tier="budget">Бюджет (Старт)</button>
            <button type="button" class="filter-pill ${state.gearTier === 'mid' ? 'is-active' : ''}" data-gear-tier="mid">Средний (Т10)</button>
            <button type="button" class="filter-pill ${state.gearTier === 'endgame' ? 'is-active' : ''}" data-gear-tier="endgame">Топ Эндгейм</button>
          </div>
        </div>

        <!-- EHP & Resistances Calculator Dashboard -->
        <div class="ehp-dashboard">
          <div class="dossier-section">
            <div class="section-heading">
              <span>Сопротивления (Эндгейм -60%)</span>
              <span class="points-counter">Кап ${stats.maxFireRes}%</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:9px;">
              ${renderResBar('Огонь (Fire)', stats.fireRes, stats.fireEff, stats.maxFireRes, '#e06d53')}
              ${renderResBar('Холод (Cold)', stats.coldRes, stats.coldEff, 75, '#68b4e8')}
              ${renderResBar('Молния (Lightning)', stats.lightRes, stats.lightEff, 75, '#e8c468')}
              ${renderResBar('Хаос (Chaos)', stats.chaosRes, stats.chaosEff, 75, '#b678e8')}
            </div>
          </div>

          <div class="dossier-section">
            <div class="section-heading">
              <span>Выживаемость и EHP</span>
              <span class="points-counter text-gold">Итог</span>
            </div>
            <div class="ehp-big-grid">
              <div class="ehp-metric">
                <span class="text-muted">Эффективное ХП (EHP)</span>
                <strong class="tabular text-gold">${stats.ehp.toLocaleString('ru-RU')}</strong>
              </div>
              <div class="ehp-metric">
                <span class="text-muted">Поглощение физ. (Броня)</span>
                <strong class="tabular">${stats.physMitPct}%</strong>
              </div>
              <div class="ehp-metric">
                <span class="text-muted">Шанс уклонения</span>
                <strong class="tabular">${stats.evaPct}%</strong>
              </div>
              <div class="ehp-metric">
                <span class="text-muted">Блок щитом</span>
                <strong class="tabular">${stats.blockChance}%</strong>
              </div>
            </div>
          </div>

          <div class="dossier-section" style="grid-column: 1 / -1;">
            <div class="section-heading">
              <span>Ручная подгонка статов с вещей (для точного расчёта)</span>
              <span class="points-counter">Обновляет EHP и DPS мгновенно</span>
            </div>
            <div class="gear-calc-inputs">
              ${gearFields.map((f) => `
                <label class="gear-calc-field">
                  <span>${escapeHtml(f.label)}</span>
                  <input type="number" class="text-input tabular" value="${gs[f.key] ?? 0}" data-gear-input="${f.key}" />
                </label>
              `).join('')}
            </div>
          </div>
        </div>

        <h2 style="font-size:17px;margin-bottom:10px;">Приоритеты экипировки (10 слотов)</h2>
        <div class="gear-grid">${gearHtml}</div>

        <h2 style="font-size:17px;margin-bottom:10px;">План прогрессии по этапам (Акты → Жестокий → Эндгейм)</h2>
        <div class="gear-grid" style="grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));">${stageCards}</div>

        <div class="guide-columns">
          <div class="guide-box">
            <h3 style="font-size:15px;color:var(--dex);">Сильные стороны билда</h3>
            <ul class="guide-list">
              ${pros.map((p) => `<li>${escapeHtml(p)}</li>`).join('') || '<li>Универсальная сборка</li>'}
            </ul>
          </div>

          <div class="guide-box">
            <h3 style="font-size:15px;color:#f08a8a;">Слабые стороны и нюансы</h3>
            <ul class="guide-list">
              ${cons.map((c) => `<li>${escapeHtml(c)}</li>`).join('') || '<li>Зависит от базового оружия</li>'}
            </ul>
          </div>

          <div class="guide-box">
            <h3 style="font-size:15px;color:var(--gold-bright);">Совет по прокачке и старт-игре</h3>
            <p style="margin-top:10px;font-size:13px;line-height:1.55;">${escapeHtml(state.levelingNotes || 'Следуйте указателям на древе пассивных умений по этапам.')}</p>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-gear-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setGearTier(btn.getAttribute('data-gear-tier'));
        });
      });

      container.querySelectorAll('[data-gear-input]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          store.updateGearStat(inp.getAttribute('data-gear-input'), e.target.value);
        });
      });
    }
  };
})();

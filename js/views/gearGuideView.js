(function () {
  window.POE2 = window.POE2 || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.POE2.GearGuideView = {
    render(container) {
      const store = window.POE2.Store;
      const state = store.getState();
      const cls = store.getCurrentClass();
      const asc = store.getCurrentAscendancy();
      const gear = state.gear || [];
      const pros = state.pros || [];
      const cons = state.cons || [];
      const stages = state.stagesSnapshot || {};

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
            <div class="gear-slot-card__slot">${escapeHtml(st.label)} (${st.nodes.length - 1} пассивок)</div>
            <ul class="gear-slot-card__affixes mt-8">
              ${(st.pointers || []).map((p) => `<li><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.note)}</li>`).join('')}
            </ul>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Снаряжение и руководство по прокачке</h1>
            <p>${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)} — целевые базы предметов, приоритетные характеристики и поэтапные советы для кампании и атласа карт.</p>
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
    }
  };
})();

(function () {
  window.POE2 = window.POE2 || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.POE2.ClassBuildsView = {
    render(container) {
      const i18n = window.POE2.I18n;
      const t = (k, v) => (i18n ? i18n.t(k, v) : k);
      const state = window.POE2.Store.getState();
      const classes = window.POE2.CLASSES;
      const builds = window.POE2.BUILDS;
      const isEn = state.lang === 'en';

      const selectedCls = state.selectedClassFilter;
      const selectedTag = state.selectedTagFilter;

      const allTags = ['all', 'Авторский', 'Старт лиги', 'Эндгейм', 'Босс-киллер', 'Быстрый фарм', 'Урон по времени', 'Танк'];

      const filteredBuilds = builds.filter((b) => {
        if (selectedCls !== 'all' && b.classId !== selectedCls) return false;
        if (selectedTag !== 'all' && !b.tags.includes(selectedTag)) return false;
        return true;
      });

      const classCardsHtml = [
        `<button type="button" class="class-card ${selectedCls === 'all' ? 'is-selected' : ''}" data-class-filter="all">
          <div class="class-card__top">
            <span class="class-card__name">${escapeHtml(t('classes.all'))}</span>
            <span class="tag-chip">${escapeHtml(t('classes.buildsCount', { n: builds.length }))}</span>
          </div>
          <div class="class-card__en">${escapeHtml(t('classes.allTen'))}</div>
          <div class="class-card__asc">${escapeHtml(t('classes.fullCatalog'))}</div>
        </button>`
      ].concat(
        classes.map((cls) => {
          const isSel = selectedCls === cls.id;
          const ascNames = cls.ascendancies.map((a) => (isEn ? a.nameEn : a.nameRu)).join(' · ');
          const count = builds.filter((b) => b.classId === cls.id).length;
          const primaryName = isEn ? cls.nameEn : cls.nameRu;
          const secondaryName = isEn ? cls.nameRu : cls.nameEn;
          return `
            <button type="button" class="class-card ${isSel ? 'is-selected' : ''}" data-class-filter="${cls.id}">
              <div class="class-card__top">
                <div style="display:flex;align-items:center;gap:8px;">
                  ${cls.iconSvg}
                  <div>
                    <div class="class-card__name">${escapeHtml(primaryName)}</div>
                    <div class="class-card__en">${escapeHtml(secondaryName)} · ${escapeHtml(cls.attrsLabel)}</div>
                  </div>
                </div>
                <span class="tag-chip">${count}</span>
              </div>
              <div class="class-card__asc">${escapeHtml(ascNames)}</div>
            </button>
          `;
        })
      ).join('');

      const filterPillsHtml = allTags.map((tag) => {
        const label = tag === 'all' ? t('classes.allStyles') : (i18n ? i18n.tagLabel(tag) : tag);
        return `<button type="button" class="filter-pill ${selectedTag === tag ? 'is-active' : ''}" data-tag-filter="${escapeHtml(tag)}">${escapeHtml(label)}</button>`;
      }).join('');

      const buildsHtml = filteredBuilds.length === 0
        ? `<div class="dossier-section"><p class="text-muted">${escapeHtml(t('classes.empty'))}</p></div>`
        : filteredBuilds.map((b) => {
            const cls = classes.find((c) => c.id === b.classId);
            const asc = cls.ascendancies.find((a) => a.id === b.ascendancyId);
            const isCurrent = state.sourceBuildId === b.id && state.mode === 'curated';
            const mainSkill = b.skills.active[0] && window.POE2.GemLookup[b.skills.active[0].gemId];
            const nodeCount = b.stages.endgame.nodes.length - 1;
            const keystones = b.stages.endgame.nodes
              .map((nid) => window.POE2.PASSIVE_TREE.nodeMap[String(nid)])
              .filter((n) => n && n.t === 2)
              .map((n) => (isEn ? (n.n || n.nameEn || n.nameRu) : (n.n || n.nameRu)));

            const tierClass = b.tier === 'S+' ? 'Splus' : b.tier;
            const tierLabel = b.tier === 'S+' ? t('classes.tierAuthor') : t('classes.tier', { t: b.tier });
            const clsLine = isEn
              ? `${cls.nameEn} · ${asc.nameEn}`
              : `${cls.nameRu} · ${asc.nameRu} (${asc.nameEn})`;

            return `
              <article class="build-card ${isCurrent ? 'is-current' : ''}">
                <div>
                  <div class="build-card__head">
                    <div>
                      <div class="build-card__class-line">${escapeHtml(clsLine)}</div>
                      <h3 class="build-card__title">${escapeHtml(b.title)}</h3>
                    </div>
                    <span class="tier-badge tier-badge--${tierClass}">${escapeHtml(tierLabel)}</span>
                  </div>
                  <p class="build-card__desc mt-8">${escapeHtml(b.description)}</p>
                </div>

                <div>
                  <div class="build-card__tags">
                    ${b.tags.map((tg) => `<span class="tag-chip">${escapeHtml(i18n ? i18n.tagLabel(tg) : tg)}</span>`).join('')}
                  </div>

                  <div class="build-card__meta-box mt-10">
                    <div>
                      <span>${escapeHtml(t('classes.mainSkill'))}</span>
                      ${mainSkill
                        ? `<div class="build-card__skill-val">${window.POE2.renderGemIcon ? window.POE2.renderGemIcon(mainSkill, 20) : ''}<strong>${escapeHtml(isEn ? mainSkill.nameEn : mainSkill.nameRu)}</strong></div>`
                        : '<strong>—</strong>'}
                    </div>
                    <div>
                      <span>${escapeHtml(t('classes.passivesEnd'))}</span>
                      <strong class="tabular">${escapeHtml(t('classes.points', { n: nodeCount }))}</strong>
                    </div>
                    <div>
                      <span>${escapeHtml(t('classes.keystones'))}</span>
                      <strong>${keystones.length ? escapeHtml(keystones.join(', ')) : escapeHtml(t('classes.noKeystones'))}</strong>
                    </div>
                  </div>

                  <div class="build-card__actions mt-10">
                    <button type="button" class="btn btn--primary btn--sm" data-load-build="${b.id}" data-target-tab="tree">
                      ${escapeHtml(t('classes.openTree'))}
                    </button>
                    <button type="button" class="btn btn--secondary btn--sm" data-load-build="${b.id}" data-target-tab="skills">
                      ${escapeHtml(t('classes.skills'))}
                    </button>
                    <button type="button" class="btn btn--ghost btn--sm" data-load-build="${b.id}" data-target-tab="guide">
                      ${escapeHtml(t('classes.gearGuide'))}
                    </button>
                  </div>
                </div>
              </article>
            `;
          }).join('');

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>${escapeHtml(t('classes.title'))}</h1>
            <p>${escapeHtml(t('classes.subtitle'))}</p>
          </div>
        </div>

        <div class="class-strip">${classCardsHtml}</div>

        <div class="filter-bar">
          <div class="filter-pills">${filterPillsHtml}</div>
          <span class="text-muted">${escapeHtml(t('classes.found'))} <strong class="text-gold tabular">${filteredBuilds.length}</strong></span>
        </div>

        <div class="builds-grid">${buildsHtml}</div>
      `;

      // Bind events
      container.querySelectorAll('[data-class-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.POE2.Store.setClassFilter(btn.getAttribute('data-class-filter'));
        });
      });

      container.querySelectorAll('[data-tag-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.POE2.Store.setTagFilter(btn.getAttribute('data-tag-filter'));
        });
      });

      container.querySelectorAll('[data-load-build]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const bid = btn.getAttribute('data-load-build');
          const tab = btn.getAttribute('data-target-tab');
          window.POE2.Store.loadCuratedBuild(bid, tab);
        });
      });
    }
  };
})();

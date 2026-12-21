(function () {
  window.POE2 = window.POE2 || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let skillsImgDimensions = { w: 0, h: 0 };
  (function preloadDim() {
    const im = new Image();
    im.onload = () => {
      skillsImgDimensions = { w: im.naturalWidth, h: im.naturalHeight };
    };
    im.src = 'assets/tree/skills.webp';
  })();

  function renderGemIcon(gem, size = 32) {
    if (gem && gem.iconImg) {
      const typeCls = gem.type || 'active';
      const attrCls = gem.attr || 'int';
      return `<span class="gem-icon-frame gem-icon-frame--${typeCls} gem-icon-frame--${attrCls}" style="width:${size}px;height:${size}px;"><img class="gem-icon-img" src="${escapeHtml(gem.iconImg)}" alt="${escapeHtml(gem.nameRu)}" decoding="async" /></span>`;
    }
    const sprites = window.POE2.PASSIVE_TREE?.sprites?.skills || {};
    const sp = gem && gem.icon ? sprites[gem.icon] : null;
    if (!sp || !skillsImgDimensions.w) {
      return `<span class="gem-orb gem-orb--${gem ? gem.attr : 'int'}"></span>`;
    }
    const [sx, sy, sw, sh] = sp;
    const scaleX = size / sw;
    const scaleY = size / sh;
    const bgW = Math.round(skillsImgDimensions.w * scaleX);
    const bgH = Math.round(skillsImgDimensions.h * scaleY);
    const posX = -Math.round(sx * scaleX);
    const posY = -Math.round(sy * scaleY);
    const borderCol = gem.attr === 'str' ? '#d9534f' : gem.attr === 'dex' ? '#4da66b' : '#4a8fd4';
    return `<span class="gem-sprite-icon" style="width:${size}px;height:${size}px;border-color:${borderCol};background-image:url('assets/tree/skills.webp');background-size:${bgW}px ${bgH}px;background-position:${posX}px ${posY}px;"></span>`;
  }

  window.POE2.renderGemIcon = renderGemIcon;

  function renderGemButton(gem, attrs) {
    if (!gem) return '';
    const lang = window.POE2.Store?.getState?.().lang || 'ru';
    const primaryName = lang === 'en' ? gem.nameEn : gem.nameRu;
    const secondaryName = lang === 'en' ? gem.nameRu : gem.nameEn;
    const iconSize = attrs.isMain ? 34 : 28;
    return `
      <button type="button" class="gem-node ${attrs.isMain ? 'gem-node--active' : ''}" ${attrs.dataAttrs || ''} title="${escapeHtml(gem.desc)}">
        ${renderGemIcon(gem, iconSize)}
        <span class="gem-node__text">
          <span class="gem-node__ru">${escapeHtml(primaryName)}</span>
          <span class="gem-node__en">${escapeHtml(secondaryName)}${gem.spiritCost ? ` · ${gem.spiritCost} Духа` : ''}</span>
        </span>
      </button>
    `;
  }

  window.POE2.SkillsView = {
    render(container) {
      const i18n = window.POE2.I18n;
      const t = (k, v) => (i18n ? i18n.t(k, v) : k);
      const store = window.POE2.Store;
      const state = store.getState();
      const isEn = state.lang === 'en';
      const stats = store.getComputedStats();
      const lookup = window.POE2.GemLookup;
      const gemUtils = window.POE2.GemUtils;

      const spiritPct = Math.min(100, Math.round((stats.spiritUsed / Math.max(1, stats.spiritMax)) * 100));
      const spiritOver = stats.spiritUsed > stats.spiritMax;

      const attrLabel = isEn ? { str: 'Str', dex: 'Dex', int: 'Int' } : { str: 'Сила', dex: 'Ловк.', int: 'Инт.' };

      const activeHtml = state.skills.active.map((slot, idx) => {
        const mainGem = lookup[slot.gemId];
        const supports = slot.supports || [];
        const lv = slot.level || 20;
        const qual = slot.quality !== undefined ? slot.quality : 20;

        const reqVal = gemUtils ? gemUtils.getRequiredAttr(lv) : 151;
        const charAttrVal = mainGem ? stats[mainGem.attr] : 999;
        const reqMet = charAttrVal >= reqVal;
        const manaCost = gemUtils && mainGem ? gemUtils.getManaCost(mainGem, lv, supports) : 0;

        const supportNodes = [];
        for (let i = 0; i < 5; i++) {
          const supId = supports[i];
          const supGem = supId ? lookup[supId] : null;
          if (supGem) {
            supportNodes.push(`
              <div class="gem-socket-wrap">
                <span class="gem-link-bar"></span>
                ${renderGemButton(supGem, {
                  isMain: false,
                  dataAttrs: `data-pick-support="active" data-skill-idx="${idx}" data-sup-idx="${i}"`
                })}
              </div>
            `);
          } else if (i === supports.length) {
            supportNodes.push(`
              <div class="gem-socket-wrap">
                <span class="gem-link-bar"></span>
                <button type="button" class="gem-node gem-node--empty" data-pick-support="active" data-skill-idx="${idx}" data-sup-idx="${i}">
                  <span>${escapeHtml(t('skills.addSupport'))}</span>
                </button>
              </div>
            `);
          }
        }

        return `
          <div class="skill-link-row">
            <div class="skill-link-row__top">
              <div class="skill-link-row__title">
                <span class="tag-chip" style="color:var(--gold-bright);border-color:var(--gold-dim);">${escapeHtml(slot.role || (isEn ? 'Skill' : 'Умение'))}</span>
                <span class="tag-chip">${escapeHtml(t('skills.weapon'))} ${escapeHtml(slot.weaponSet || 'I')}</span>
                ${mainGem ? `<span class="tag-chip" style="color:${reqMet ? '#6cd495' : '#ff8a8a'};border-color:${reqMet ? 'rgba(77,166,107,0.4)' : 'rgba(217,75,75,0.45)'};">
                  ${attrLabel[mainGem.attr] || (isEn ? 'Attr.' : 'Атр.')}: ${reqVal} ${reqMet ? '✓' : '⚠'}
                </span>` : ''}
                <span class="tag-chip" style="color:var(--mana);">${escapeHtml(t('skills.mana'))} ${manaCost}</span>
                ${mainGem && mainGem.tags ? mainGem.tags.map((tg) => `<span class="tag-chip">${escapeHtml(tg)}</span>`).join('') : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <label class="text-muted" style="font-size:11.5px;">${escapeHtml(t('skills.lv'))}
                  <input type="number" min="1" max="20" value="${lv}" class="gem-mini-input" data-skill-lv="${idx}" />
                </label>
                <label class="text-muted" style="font-size:11.5px;">${escapeHtml(t('skills.qual'))}%
                  <input type="number" min="0" max="20" value="${qual}" class="gem-mini-input" data-skill-qual="${idx}" />
                </label>
                <button type="button" class="btn btn--sm btn--danger-ghost" data-remove-active="${idx}">${escapeHtml(t('common.delete'))}</button>
              </div>
            </div>
            <div class="gem-sockets-chain">
              ${renderGemButton(mainGem, {
                isMain: true,
                dataAttrs: `data-pick-active="${idx}"`
              })}
              ${supportNodes.join('')}
            </div>
            ${mainGem ? `<div class="text-muted" style="font-size:12px;">${escapeHtml(mainGem.desc)}</div>` : ''}
          </div>
        `;
      }).join('');

      const spiritHtml = state.skills.spiritGems.map((slot, idx) => {
        const sGem = lookup[slot.gemId];
        const supports = slot.supports || [];
        const supportNodes = [];
        for (let i = 0; i < 3; i++) {
          const supId = supports[i];
          const supGem = supId ? lookup[supId] : null;
          if (supGem) {
            supportNodes.push(`
              <div class="gem-socket-wrap">
                <span class="gem-link-bar"></span>
                ${renderGemButton(supGem, {
                  isMain: false,
                  dataAttrs: `data-pick-support="spirit" data-skill-idx="${idx}" data-sup-idx="${i}"`
                })}
              </div>
            `);
          } else if (i === supports.length) {
            supportNodes.push(`
              <div class="gem-socket-wrap">
                <span class="gem-link-bar"></span>
                <button type="button" class="gem-node gem-node--empty" data-pick-support="spirit" data-skill-idx="${idx}" data-sup-idx="${i}">
                  <span>${escapeHtml(t('skills.addSupport'))}</span>
                </button>
              </div>
            `);
          }
        }
        return `
          <div class="skill-link-row">
            <div class="skill-link-row__top">
              <div class="skill-link-row__title">
                <span class="tag-chip" style="color:var(--spirit);border-color:rgba(226,192,104,0.4);">${escapeHtml(t('skills.auraBadge'))}</span>
              </div>
              <button type="button" class="btn btn--sm btn--danger-ghost" data-remove-spirit="${idx}">${escapeHtml(t('skills.remove'))}</button>
            </div>
            <div class="gem-sockets-chain">
              ${renderGemButton(sGem, { isMain: true, dataAttrs: '' })}
              ${supportNodes.join('')}
            </div>
            ${sGem ? `<div class="text-muted" style="font-size:12px;">${escapeHtml(sGem.desc)}</div>` : ''}
          </div>
        `;
      }).join('');

      const rotClear = (state.rotation && state.rotation.clear) || [];
      const rotBoss = (state.rotation && state.rotation.boss) || [];

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>${escapeHtml(t('skills.title'))}</h1>
            <p>${escapeHtml(t('skills.subtitle'))}</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="btn-add-active-skill" class="btn btn--primary">${escapeHtml(t('skills.addActive'))}</button>
            <button type="button" id="btn-add-spirit-gem" class="btn btn--secondary">${escapeHtml(t('skills.addSpirit'))}</button>
          </div>
        </div>

        <div class="spirit-banner">
          <div>
            <div style="font-size:12px;color:var(--gold-etched);font-weight:600;">${escapeHtml(t('skills.spiritTitle'))}</div>
            <strong class="tabular" style="font-size:18px;color:${spiritOver ? '#ff7c7c' : 'var(--spirit)'};">
              ${stats.spiritUsed} / ${stats.spiritMax} ${escapeHtml(t('skills.spiritUnit'))}
            </strong>
            ${spiritOver ? `<div style="font-size:12px;color:#ff8a8a;">${escapeHtml(t('skills.spiritOver'))}</div>` : ''}
          </div>
          <div class="spirit-banner__meter">
            <div class="meter-track" style="height:10px;">
              <div class="meter-fill meter-fill--spirit ${spiritOver ? 'meter-fill--over' : ''}" style="width:${spiritPct}%;"></div>
            </div>
          </div>
        </div>

        <h2 style="font-size:17px;margin-bottom:10px;">${escapeHtml(t('skills.activeSection'))}</h2>
        <div class="skills-list">${activeHtml || `<p class="text-muted">${escapeHtml(t('skills.activeEmpty'))}</p>`}</div>

        <h2 style="font-size:17px;margin-bottom:10px;">${escapeHtml(t('skills.spiritSection'))}</h2>
        <div class="skills-list">${spiritHtml || `<p class="text-muted">${escapeHtml(t('skills.spiritEmpty'))}</p>`}</div>

        <h2 style="font-size:17px;margin-bottom:10px;">${escapeHtml(t('skills.rotationSection'))}</h2>
        <div class="rotation-grid">
          <div class="rotation-card">
            <h3 style="font-size:15px;color:var(--gold-bright);">${escapeHtml(t('skills.rotClear'))}</h3>
            <div class="rotation-flow">
              ${rotClear.map((r) => `
                <div class="rotation-step">
                  <span class="rotation-step__num">${r.step}</span>
                  <div>
                    <strong>${escapeHtml(r.skill)}</strong>
                    <div class="text-muted" style="font-size:12.5px;">${escapeHtml(r.detail)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="rotation-card">
            <h3 style="font-size:15px;color:#f08a8a;">${escapeHtml(t('skills.rotBoss'))}</h3>
            <div class="rotation-flow">
              ${rotBoss.map((r) => `
                <div class="rotation-step" style="border-left-color:var(--crimson-bright);">
                  <span class="rotation-step__num">${r.step}</span>
                  <div>
                    <strong>${escapeHtml(r.skill)}</strong>
                    <div class="text-muted" style="font-size:12.5px;">${escapeHtml(r.detail)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      // Bind interactions
      container.querySelector('#btn-add-active-skill')?.addEventListener('click', () => {
        this.openGemPicker('active', -1, null);
      });
      container.querySelector('#btn-add-spirit-gem')?.addEventListener('click', () => {
        this.openGemPicker('spirit', -1, null);
      });

      container.querySelectorAll('[data-pick-active]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.openGemPicker('active', Number(btn.getAttribute('data-pick-active')), null);
        });
      });

      container.querySelectorAll('[data-pick-support]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.openGemPicker('support', Number(btn.getAttribute('data-skill-idx')), {
            cat: btn.getAttribute('data-pick-support'),
            supIdx: Number(btn.getAttribute('data-sup-idx'))
          });
        });
      });

      container.querySelectorAll('[data-skill-lv]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const v = Math.max(1, Math.min(20, Number(e.target.value) || 20));
          store.updateActiveSkillMeta(Number(inp.getAttribute('data-skill-lv')), { level: v });
        });
      });

      container.querySelectorAll('[data-skill-qual]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const v = Math.max(0, Math.min(20, Number(e.target.value) || 0));
          store.updateActiveSkillMeta(Number(inp.getAttribute('data-skill-qual')), { quality: v });
        });
      });

      container.querySelectorAll('[data-remove-active]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.removeActiveSkill(Number(btn.getAttribute('data-remove-active')));
        });
      });

      container.querySelectorAll('[data-remove-spirit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.removeSpiritGem(Number(btn.getAttribute('data-remove-spirit')));
        });
      });
    },

    openGemPicker(category, skillIdx, supMeta, targetStore) {
      const i18n = window.POE2.I18n;
      const t = (k, v) => (i18n ? i18n.t(k, v) : k);
      const store = targetStore || window.POE2.Store;
      const list = window.POE2.GEMS[category] || [];
      const titles = {
        active: t('skills.picker.active'),
        spirit: t('skills.picker.spirit'),
        support: t('skills.picker.support')
      };

      const bodyHtml = `
        <div style="display:flex;gap:8px;align-items:center;">
          <input id="gem-picker-search" type="search" class="text-input" placeholder="${escapeHtml(t('skills.picker.search'))}" />
          ${category === 'support' && supMeta ? `<button type="button" id="btn-clear-socket" class="btn btn--danger-ghost">${escapeHtml(t('skills.picker.clear'))}</button>` : ''}
        </div>
        <div id="gem-picker-grid" class="gem-picker-grid"></div>
      `;

      window.POE2.openModal(titles[category] || t('skills.picker.active'), bodyHtml, (modalBody) => {
        const grid = modalBody.querySelector('#gem-picker-grid');
        const search = modalBody.querySelector('#gem-picker-search');

        function renderList(q) {
          const query = (q || '').trim().toLowerCase();
          const filtered = list.filter((g) =>
            !query ||
            g.nameRu.toLowerCase().includes(query) ||
            g.nameEn.toLowerCase().includes(query) ||
            g.desc.toLowerCase().includes(query)
          );
          const lang = store.getState().lang || 'ru';
          grid.innerHTML = filtered.map((g) => {
            const primaryName = lang === 'en' ? g.nameEn : g.nameRu;
            const secondaryName = lang === 'en' ? g.nameRu : g.nameEn;
            return `
            <button type="button" class="gem-pick-item" data-gem-id="${g.id}">
              <div style="display:flex;align-items:center;gap:8px;">
                ${renderGemIcon(g, 34)}
                <div>
                  <strong style="font-size:13px;">${escapeHtml(primaryName)}</strong>
                  <div style="font-size:11px;color:var(--muted-ash);">${escapeHtml(secondaryName)}${g.spiritCost ? ` · ${g.spiritCost} Духа` : ''}</div>
                </div>
              </div>
              <div style="font-size:11.5px;color:var(--parchment-ink);opacity:0.88;">${escapeHtml(g.desc)}</div>
            </button>
          `;
          }).join('');

          grid.querySelectorAll('[data-gem-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const gid = btn.getAttribute('data-gem-id');
              if (category === 'active') store.setActiveGem(skillIdx, gid);
              else if (category === 'spirit') store.addSpiritGem(gid);
              else if (category === 'support' && supMeta) store.setSupportGem(supMeta.cat, skillIdx, supMeta.supIdx, gid);
              window.POE2.closeModal();
            });
          });
        }

        renderList('');
        search?.addEventListener('input', (e) => renderList(e.target.value));
        search?.focus();

        modalBody.querySelector('#btn-clear-socket')?.addEventListener('click', () => {
          store.setSupportGem(supMeta.cat, skillIdx, supMeta.supIdx, null);
          window.POE2.closeModal();
        });
      });
    }
  };
})();

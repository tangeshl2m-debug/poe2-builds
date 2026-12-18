(function () {
  window.POE2 = window.POE2 || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let viewState = {
    selectedSlotKey: 'weapon',
    weaponSet: 1,
    lastBuildKey: '',
  };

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

  function getItemPrimaryTitle(item, lang) {
    if (!item) return '';
    if (lang === 'en') {
      return item.rarity === 'rare' && item.rareTitleEn ? item.rareTitleEn : item.nameEn;
    }
    return item.rarity === 'rare' && item.rareTitleRu ? item.rareTitleRu : item.nameRu;
  }

  function getItemBaseTitle(item, lang) {
    if (!item) return '';
    return lang === 'en' ? (item.baseEn || item.nameEn) : (item.baseRu || item.nameRu);
  }

  function renderRuneSockets(count, isLarge) {
    if (!count || count <= 0) return '';
    const dots = [];
    for (let i = 0; i < count; i++) {
      dots.push(`<span class="poe2-rune-socket ${isLarge ? 'poe2-rune-socket--lg' : ''}" title="Гнездо руны / сердцевины духа"></span>`);
    }
    return `<span class="poe2-slot__sockets">${dots.join('')}</span>`;
  }

  function renderPaperdollSlot(slotData, isSelected, lang, sizeClass) {
    if (!slotData) return '';
    const item = slotData.item;
    const rarity = slotData.isTwoHandGhost
      ? 'ghost'
      : slotData.isEmpty || !item
        ? 'empty'
        : (item.rarity || 'rare');
    const shortLabels = {
      weapon: 'Оружие',
      offhand: slotData.isTwoHandGhost ? '2H занято' : '2-я рука',
      helmet: 'Шлем',
      body: 'Доспех',
      gloves: 'Перчатки',
      boots: 'Сапоги',
      belt: 'Пояс',
      amulet: 'Амулет',
      ring1: 'Кольцо',
      ring2: 'Кольцо',
      ring3: 'Кольцо III',
      lifeFlask: 'Фл. жизни',
      manaFlask: 'Фл. маны',
      charm1: 'Оберег I',
      charm2: 'Оберег II',
      charm3: 'Оберег III',
    };
    const titleTip = slotData.isEmpty
      ? `${slotData.slotLabelRu}: Пусто`
      : `${slotData.slotLabelRu}: ${getItemPrimaryTitle(item, lang)} (${getItemBaseTitle(item, lang)})`;

    const imgHtml = item
      ? `<img class="poe2-slot__img" src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(getItemBaseTitle(item, lang))}" decoding="async" />`
      : `<span class="poe2-slot__empty-mark">${slotData.slotKey === 'weapon' || slotData.slotKey === 'offhand' ? 'Пусто' : '—'}</span>`;

    const socketsHtml = item && !slotData.isTwoHandGhost && !slotData.isEmpty
      ? renderRuneSockets(item.sockets, false)
      : '';

    return `
      <button
        type="button"
        class="poe2-slot poe2-slot--${sizeClass} poe2-slot--${rarity} ${isSelected ? 'is-selected' : ''}"
        data-equip-slot="${escapeHtml(slotData.slotKey)}"
        title="${escapeHtml(titleTip)}"
        aria-label="${escapeHtml(titleTip)}"
      >
        ${socketsHtml}
        <span class="poe2-slot__art">${imgHtml}</span>
        <span class="poe2-slot__label">${escapeHtml(shortLabels[slotData.slotKey] || slotData.slotLabelRu)}</span>
      </button>
    `;
  }

  function renderItemTooltip(slotData, lang) {
    if (!slotData) return '';
    const tierMeta = slotData.tierMeta || { ilvl: 82, quality: 20, labelRu: 'Топ Эндгейм (Т15+)' };

    if (slotData.isEmpty || !slotData.item) {
      return `
        <div class="poe2-tooltip poe2-tooltip--empty">
          <div class="poe2-tooltip__header poe2-tooltip__header--empty">
            <div class="poe2-tooltip__title">${escapeHtml(slotData.slotLabelRu)} — Пустой слот</div>
          </div>
          <div class="poe2-tooltip__body">
            <div class="poe2-tooltip__empty-msg">${escapeHtml(slotData.emptyReason || 'Слот свободен.')}</div>
            ${(slotData.affixes || []).length ? `
              <div class="poe2-tooltip__sep"></div>
              <div class="poe2-tooltip__mods">
                ${slotData.affixes.map((af) => `<div>${escapeHtml(af)}</div>`).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    const item = slotData.item;
    const rarity = slotData.isTwoHandGhost ? 'rare' : (item.rarity || 'rare');
    const primaryTitle = getItemPrimaryTitle(item, lang);
    const baseTitle = getItemBaseTitle(item, lang);
    const showTwoLines = primaryTitle !== baseTitle;
    const itemClass = lang === 'en' ? (item.itemClassEn || item.itemClassRu) : item.itemClassRu;
    const implicitText = lang === 'en' ? (item.implicitEn || item.implicitRu) : item.implicitRu;
    const runeText = lang === 'en' ? (item.runeEn || item.runeRu) : item.runeRu;
    const reqAttr = lang === 'en' ? (item.reqAttrEn || item.reqAttrRu) : item.reqAttrRu;
    const slotLabel = lang === 'en' ? slotData.slotLabelEn : slotData.slotLabelRu;

    const statsRows = [];
    if (itemClass) {
      statsRows.push(`<div class="poe2-tooltip__prop poe2-tooltip__prop--class">${escapeHtml(itemClass)}</div>`);
    }
    if (item.slotType !== 'amulet' && item.slotType !== 'ring' && item.slotType !== 'belt' && item.slotType !== 'charm') {
      statsRows.push(`<div class="poe2-tooltip__prop">Качество: <span class="poe2-val--magic">+${tierMeta.quality}%</span></div>`);
    }
    (slotData.scaledStats || []).forEach((st) => {
      statsRows.push(`<div class="poe2-tooltip__prop">${escapeHtml(st.label)}: <span class="poe2-val--white">${escapeHtml(st.value)}</span></div>`);
    });

    const reqParts = [];
    if (item.reqLevel) reqParts.push(`Уровень <span class="poe2-val--white">${item.reqLevel}</span>`);
    if (reqAttr && reqAttr !== '—') reqParts.push(`<span class="poe2-val--white">${escapeHtml(reqAttr)}</span>`);

    return `
      <div class="poe2-tooltip poe2-tooltip--${rarity}">
        <div class="poe2-tooltip__header poe2-tooltip__header--${rarity}">
          <div class="poe2-tooltip__slot-tag">${escapeHtml(slotLabel)}${slotData.isTwoHandGhost ? ' · Занято 2H оружием' : ''}</div>
          <div class="poe2-tooltip__title">${escapeHtml(primaryTitle)}</div>
          ${showTwoLines ? `<div class="poe2-tooltip__subtitle">${escapeHtml(baseTitle)}</div>` : ''}
        </div>

        <div class="poe2-tooltip__body">
          <div class="poe2-tooltip__art-row">
            <div class="poe2-tooltip__art-frame poe2-tooltip__art-frame--${rarity}">
              <img src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(baseTitle)}" decoding="async" />
              ${renderRuneSockets(item.sockets, true)}
            </div>
            <div class="poe2-tooltip__quick-meta">
              <div class="poe2-tooltip__tier-chip">${escapeHtml(tierMeta.labelRu)}</div>
              <div>Уровень предмета: <span class="poe2-val--white">${tierMeta.ilvl}</span></div>
              ${runeText ? `<div class="poe2-tooltip__rune"><strong>Гнёзда (${item.sockets}):</strong> ${escapeHtml(runeText)}</div>` : ''}
            </div>
          </div>

          <div class="poe2-tooltip__sep"></div>
          <div class="poe2-tooltip__props">
            ${statsRows.join('')}
          </div>

          ${reqParts.length ? `
            <div class="poe2-tooltip__sep"></div>
            <div class="poe2-tooltip__req">Требуется ${reqParts.join(', ')}</div>
          ` : ''}

          ${implicitText ? `
            <div class="poe2-tooltip__sep"></div>
            <div class="poe2-tooltip__implicit">${escapeHtml(implicitText)}</div>
          ` : ''}

          ${(slotData.affixes || []).length ? `
            <div class="poe2-tooltip__sep"></div>
            <div class="poe2-tooltip__mods">
              ${slotData.affixes.map((af) => `<div>${escapeHtml(af)}</div>`).join('')}
            </div>
          ` : ''}

          ${item.flavorRu ? `
            <div class="poe2-tooltip__sep"></div>
            <div class="poe2-tooltip__flavor">${escapeHtml(item.flavorRu)}</div>
          ` : ''}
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
      const lang = state.lang || 'ru';

      const buildKey = `${state.sourceBuildId || ''}:${state.classId}:${state.ascendancyId}`;
      if (viewState.lastBuildKey !== buildKey) {
        viewState.lastBuildKey = buildKey;
        viewState.selectedSlotKey = 'weapon';
        viewState.weaponSet = 1;
      }

      const catalog = window.POE2.GearCatalog;
      const equipment = catalog
        ? catalog.resolveBuildEquipment(state, viewState.weaponSet)
        : { slots: {}, hasWeaponSet2: false, weaponSet: 1, tier: { ilvl: 82, labelRu: 'Топ Эндгейм' } };

      const slots = equipment.slots || {};
      if (!slots[viewState.selectedSlotKey]) {
        viewState.selectedSlotKey = 'weapon';
      }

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

      const gearHtml = gear.map((g, idx) => {
        const meta = catalog ? catalog.getGearEntryMeta(g, idx, state, viewState.weaponSet) : null;
        const item = meta ? meta.item : null;
        const slotKey = meta ? meta.slotKey : 'weapon';
        const rarity = meta?.slotData?.isTwoHandGhost
          ? 'ghost'
          : meta?.slotData?.isEmpty || !item
            ? 'empty'
            : (item.rarity || 'rare');
        const classLabel = item ? (lang === 'en' ? item.itemClassEn : item.itemClassRu) : '';
        const baseLabel = item ? getItemBaseTitle(item, lang) : '';
        const isSel = viewState.selectedSlotKey === slotKey;

        return `
          <div class="gear-slot-card gear-slot-card--interactive ${isSel ? 'is-selected' : ''}" data-card-slot="${escapeHtml(slotKey)}">
            <div class="gear-slot-card__top">
              <div class="gear-slot-card__thumb gear-slot-card__thumb--${rarity}">
                ${item ? `<img src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(baseLabel)}" decoding="async" />` : '<span>—</span>'}
              </div>
              <div class="gear-slot-card__head-text">
                <div class="gear-slot-card__slot">${escapeHtml(g.slot)}</div>
                <div class="gear-slot-card__item gear-slot-card__item--${rarity}">${escapeHtml(g.item)}</div>
                ${classLabel ? `<div class="gear-slot-card__base">${escapeHtml(classLabel)} · ${escapeHtml(baseLabel)}</div>` : ''}
              </div>
            </div>
            <ul class="gear-slot-card__affixes">
              ${(g.affixes || []).map((af) => `<li>${escapeHtml(af)}</li>`).join('')}
            </ul>
          </div>
        `;
      }).join('');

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

      const selSlot = slots[viewState.selectedSlotKey] || slots.weapon;
      const bgStyle = cls.bgFile ? `background-image:url('assets/tree/${escapeHtml(cls.bgFile)}');` : '';

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Снаряжение (RU), резисты и EHP</h1>
            <p>${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)} — инвентарь снаряжения в стиле русской локализации Path of Exile 2, осмотр предметов и расчёт выживаемости.</p>
          </div>
          <div class="filter-pills">
            <button type="button" class="filter-pill ${state.gearTier === 'budget' ? 'is-active' : ''}" data-gear-tier="budget">Бюджет (Старт)</button>
            <button type="button" class="filter-pill ${state.gearTier === 'mid' ? 'is-active' : ''}" data-gear-tier="mid">Средний (Т10)</button>
            <button type="button" class="filter-pill ${state.gearTier === 'endgame' ? 'is-active' : ''}" data-gear-tier="endgame">Топ Эндгейм</button>
          </div>
        </div>

        <!-- Authentic PoE 2 Visual Equipment Paper-Doll & Item Inspector -->
        <section class="poe2-equip-showcase" aria-label="Окно снаряжения Path of Exile 2">
          <div class="poe2-paperdoll-panel">
            <div class="poe2-paperdoll-panel__bg" style="${bgStyle}"></div>
            <div class="poe2-paperdoll-panel__inner">
              <div class="poe2-paperdoll-header">
                <div class="poe2-paperdoll-identity">
                  <span class="poe2-paperdoll-crest">${cls.iconSvg}</span>
                  <div>
                    <div class="poe2-paperdoll-class">${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)}</div>
                    <div class="poe2-paperdoll-sub">Инвентарь персонажа · ур. предм. ${equipment.tier.ilvl}</div>
                  </div>
                </div>
                <div class="poe2-weapon-switch" role="group" aria-label="Набор оружия">
                  <button type="button" class="poe2-ws-btn ${equipment.weaponSet === 1 ? 'is-active' : ''}" data-weapon-set="1">Набор I</button>
                  <button type="button" class="poe2-ws-btn ${equipment.weaponSet === 2 ? 'is-active' : ''}" data-weapon-set="2" ${equipment.hasWeaponSet2 ? '' : 'title="Основной набор (нет альтернативного оружия)"'}>Набор II</button>
                </div>
              </div>

              <div class="poe2-paperdoll-grid ${slots.ring3 ? 'has-ring3' : ''}">
                <div class="poe2-col-left">
                  ${renderPaperdollSlot(slots.weapon, viewState.selectedSlotKey === 'weapon', lang, 'weapon')}
                  ${renderPaperdollSlot(slots.gloves, viewState.selectedSlotKey === 'gloves', lang, 'armor2x2')}
                </div>

                <div class="poe2-col-midleft">
                  ${slots.ring3 ? renderPaperdollSlot(slots.ring3, viewState.selectedSlotKey === 'ring3', lang, 'jewel1x1') : '<span class="poe2-jewel-spacer" aria-hidden="true"></span>'}
                  ${renderPaperdollSlot(slots.ring1, viewState.selectedSlotKey === 'ring1', lang, 'jewel1x1')}
                </div>

                <div class="poe2-col-center">
                  ${renderPaperdollSlot(slots.helmet, viewState.selectedSlotKey === 'helmet', lang, 'helmet')}
                  ${renderPaperdollSlot(slots.body, viewState.selectedSlotKey === 'body', lang, 'body')}
                  ${renderPaperdollSlot(slots.belt, viewState.selectedSlotKey === 'belt', lang, 'belt')}
                </div>

                <div class="poe2-col-midright">
                  ${renderPaperdollSlot(slots.amulet, viewState.selectedSlotKey === 'amulet', lang, 'jewel1x1')}
                  ${renderPaperdollSlot(slots.ring2, viewState.selectedSlotKey === 'ring2', lang, 'jewel1x1')}
                </div>

                <div class="poe2-col-right">
                  ${renderPaperdollSlot(slots.offhand, viewState.selectedSlotKey === 'offhand', lang, 'weapon')}
                  ${renderPaperdollSlot(slots.boots, viewState.selectedSlotKey === 'boots', lang, 'armor2x2')}
                </div>
              </div>

              <div class="poe2-flask-charm-bar">
                ${renderPaperdollSlot(slots.lifeFlask, viewState.selectedSlotKey === 'lifeFlask', lang, 'flask')}
                <div class="poe2-charms-cluster">
                  <div class="poe2-charms-row">
                    ${renderPaperdollSlot(slots.charm1, viewState.selectedSlotKey === 'charm1', lang, 'charm')}
                    ${renderPaperdollSlot(slots.charm2, viewState.selectedSlotKey === 'charm2', lang, 'charm')}
                    ${renderPaperdollSlot(slots.charm3, viewState.selectedSlotKey === 'charm3', lang, 'charm')}
                  </div>
                  <div class="poe2-charms-caption">Обереги пояса (авто-защита)</div>
                </div>
                ${renderPaperdollSlot(slots.manaFlask, viewState.selectedSlotKey === 'manaFlask', lang, 'flask')}
              </div>
            </div>
          </div>

          <div class="poe2-item-inspector">
            <div id="poe2-inspector-body">
              ${renderItemTooltip(selSlot, lang)}
            </div>
            <div class="poe2-inspector-hint">Наведите или нажмите на любой слот слева, чтобы осмотреть предмет в русской локализации PoE 2.</div>
          </div>
        </section>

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

      const inspectorBody = container.querySelector('#poe2-inspector-body');
      const paperdollGrid = container.querySelector('.poe2-paperdoll-panel');

      function selectAndShowSlot(slotKey, pinSelection) {
        if (!slots[slotKey]) return;
        if (pinSelection) {
          viewState.selectedSlotKey = slotKey;
        }
        if (inspectorBody) {
          inspectorBody.innerHTML = renderItemTooltip(slots[slotKey], lang);
        }
        container.querySelectorAll('[data-equip-slot]').forEach((el) => {
          el.classList.toggle('is-selected', el.getAttribute('data-equip-slot') === slotKey);
        });
        container.querySelectorAll('[data-card-slot]').forEach((el) => {
          el.classList.toggle('is-selected', el.getAttribute('data-card-slot') === slotKey);
        });
      }

      container.querySelectorAll('[data-equip-slot]').forEach((btn) => {
        const key = btn.getAttribute('data-equip-slot');
        btn.addEventListener('mouseenter', () => selectAndShowSlot(key, false));
        btn.addEventListener('click', () => selectAndShowSlot(key, true));
      });

      paperdollGrid?.addEventListener('mouseleave', () => {
        selectAndShowSlot(viewState.selectedSlotKey, false);
      });

      container.querySelectorAll('[data-card-slot]').forEach((card) => {
        card.addEventListener('click', () => {
          const key = card.getAttribute('data-card-slot');
          selectAndShowSlot(key, true);
          container.querySelector('.poe2-equip-showcase')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });

      container.querySelectorAll('[data-weapon-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextSet = Number(btn.getAttribute('data-weapon-set')) === 2 ? 2 : 1;
          if (nextSet === 2 && !equipment.hasWeaponSet2) {
            window.POE2.showToast('У этого билда используется только основной набор оружия I.');
            return;
          }
          viewState.weaponSet = nextSet;
          this.render(container);
        });
      });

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

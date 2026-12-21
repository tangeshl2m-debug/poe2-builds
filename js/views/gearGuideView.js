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

  function getSlotCompactName(slotData, lang) {
    if (!slotData) return '—';
    if (slotData.isLocked) return `Закрыто (${slotData.lockBadgeRu || 'Этап'})`;
    if (slotData.isTwoHandGhost) return 'Занято (2H)';
    if (slotData.isEmpty || !slotData.item) return 'Пусто';
    if (slotData.item.rarity === 'unique') {
      return lang === 'en' ? slotData.item.nameEn : slotData.item.nameRu;
    }
    return getItemBaseTitle(slotData.item, lang);
  }

  function getSlotRarity(slotData) {
    if (!slotData) return 'empty';
    if (slotData.isLocked) return 'locked';
    if (slotData.isTwoHandGhost) return 'ghost';
    if (slotData.isEmpty || !slotData.item) return 'empty';
    return slotData.item.rarity || 'rare';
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
    const rarity = getSlotRarity(slotData);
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
      ring3: slotData.isLocked ? 'Восх.' : 'Кольцо III',
      lifeFlask: 'Фл. жизни',
      manaFlask: 'Фл. маны',
      charm1: 'Оберег I',
      charm2: slotData.isLocked ? (slotData.lockBadgeRu || 'Т10') : 'Оберег II',
      charm3: slotData.isLocked ? (slotData.lockBadgeRu || 'Т15+') : 'Оберег III',
    };

    const titleTip = slotData.isLocked
      ? `${slotData.slotLabelRu}: ${slotData.emptyReason}`
      : slotData.isEmpty
        ? `${slotData.slotLabelRu}: Пусто`
        : `${slotData.slotLabelRu}: ${getItemPrimaryTitle(item, lang)} (${getItemBaseTitle(item, lang)})`;

    let artHtml = '';
    if (slotData.isLocked) {
      artHtml = `<span class="poe2-slot__lock-mark" aria-hidden="true">🔒</span>`;
    } else if (item) {
      artHtml = `<img class="poe2-slot__img" src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(getItemBaseTitle(item, lang))}" decoding="async" />`;
    } else {
      artHtml = `<span class="poe2-slot__empty-mark">${slotData.slotKey === 'weapon' || slotData.slotKey === 'offhand' ? 'Пусто' : '—'}</span>`;
    }

    const socketsHtml = item && !slotData.isTwoHandGhost && !slotData.isEmpty && !slotData.isLocked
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
        <span class="poe2-slot__art">${artHtml}</span>
        <span class="poe2-slot__label">${escapeHtml(shortLabels[slotData.slotKey] || slotData.slotLabelRu)}</span>
      </button>
    `;
  }

  function renderTooltipProgression(slotData, lang) {
    const prog = slotData.stageProgression;
    if (!prog) return '';
    const activeKey = (slotData.tierMeta && slotData.tierMeta.key) || 'endgame';
    const stages = [
      { key: 'budget', label: 'Бюджет' },
      { key: 'mid', label: 'Средний' },
      { key: 'endgame', label: 'Топ' },
    ];
    return `
      <div class="poe2-tooltip__sep"></div>
      <div class="poe2-tooltip__prog-title">Прогрессия слота по этапам</div>
      <div class="poe2-tooltip__progression">
        ${stages.map((st) => {
          const entry = prog[st.key];
          const r = getSlotRarity(entry);
          const name = getSlotCompactName(entry, lang);
          return `
            <button type="button" class="poe2-prog-step ${st.key === activeKey ? 'is-active' : ''}" data-prog-tier="${st.key}">
              <span class="poe2-prog-step__stage">${st.label}</span>
              <span class="poe2-prog-step__name poe2-prog-step__name--${r}">${escapeHtml(name)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderItemTooltip(slotData, lang) {
    if (!slotData) return '';
    const tierMeta = slotData.tierMeta || { key: 'endgame', ilvl: 82, quality: 20, labelRu: 'Топ Эндгейм (Т15+)' };

    if (slotData.isLocked) {
      return `
        <div class="poe2-tooltip poe2-tooltip--empty">
          <div class="poe2-tooltip__header poe2-tooltip__header--empty">
            <div class="poe2-tooltip__slot-tag">${escapeHtml(tierMeta.titleRu || tierMeta.labelRu)}</div>
            <div class="poe2-tooltip__title">${escapeHtml(slotData.slotLabelRu)} — Ячейка закрыта</div>
          </div>
          <div class="poe2-tooltip__body">
            <div class="poe2-tooltip__empty-msg">🔒 ${escapeHtml(slotData.emptyReason)}</div>
            ${renderTooltipProgression(slotData, lang)}
          </div>
        </div>
      `;
    }

    if (slotData.isEmpty || !slotData.item) {
      return `
        <div class="poe2-tooltip poe2-tooltip--empty">
          <div class="poe2-tooltip__header poe2-tooltip__header--empty">
            <div class="poe2-tooltip__slot-tag">${escapeHtml(tierMeta.titleRu || tierMeta.labelRu)}</div>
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
            ${renderTooltipProgression(slotData, lang)}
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
    if (item.reqLevel) {
      const scaledReq = tierMeta.key === 'budget' ? Math.min(item.reqLevel, 48) : item.reqLevel;
      reqParts.push(`Уровень <span class="poe2-val--white">${scaledReq}</span>`);
    }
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

          ${renderTooltipProgression(slotData, lang)}

          ${!slotData.isLocked && !slotData.isTwoHandGhost ? `
            <div class="poe2-tooltip__actions">
              <button type="button" class="btn btn--secondary btn--sm" data-open-item-picker="${escapeHtml(slotData.slotKey)}" data-picker-tier="${escapeHtml(tierMeta.key || 'endgame')}">
                ⇄ Выбрать предмет из всей базы PoE 2
              </button>
              ${slotData.isCustom ? `
                <button type="button" class="btn btn--ghost btn--sm" data-reset-slot-item="${escapeHtml(slotData.slotKey)}" data-picker-tier="${escapeHtml(tierMeta.key || 'endgame')}">
                  По умолчанию
                </button>
              ` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderRoadmapCell(slotData, tierKey, activeTierKey, slotKey, lang) {
    const isActCol = tierKey === activeTierKey;
    const rarity = getSlotRarity(slotData);
    const item = slotData && slotData.item;
    const title = getSlotCompactName(slotData, lang);
    const hint = slotData && slotData.affixes && slotData.affixes[0] ? slotData.affixes[0] : '';

    let iconHtml = '<span class="poe2-roadmap-empty">—</span>';
    if (slotData && slotData.isLocked) {
      iconHtml = '<span class="poe2-roadmap-lock">🔒</span>';
    } else if (item) {
      iconHtml = `<img src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(title)}" decoding="async" />`;
    }

    return `
      <td class="${isActCol ? 'is-active-col' : ''}">
        <button
          type="button"
          class="poe2-roadmap-cell ${isActCol ? 'is-active-col' : ''}"
          data-roadmap-tier="${tierKey}"
          data-roadmap-slot="${escapeHtml(slotKey)}"
          title="Выбрать этап «${tierKey}» и осмотреть предмет"
        >
          <span class="poe2-roadmap-thumb poe2-roadmap-thumb--${rarity}">${iconHtml}</span>
          <span class="poe2-roadmap-text">
            <span class="poe2-roadmap-name poe2-roadmap-name--${rarity}">${escapeHtml(title)}</span>
            ${hint ? `<span class="poe2-roadmap-hint">${escapeHtml(hint)}</span>` : ''}
          </span>
        </button>
      </td>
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
        : { slots: {}, hasWeaponSet2: false, weaponSet: 1, tier: { key: 'endgame', ilvl: 82, titleRu: 'Топ Эндгейм (BiS)', labelRu: 'Топ Эндгейм' } };

      const slots = equipment.slots || {};
      if (!slots[viewState.selectedSlotKey]) {
        viewState.selectedSlotKey = 'weapon';
      }

      const activeTierKey = state.gearTier || 'endgame';
      const tierMetaMap = (catalog && catalog.TIER_META) || {};
      const activeTierMeta = equipment.tier || tierMetaMap[activeTierKey] || {};
      const roadmapRows = catalog ? catalog.resolveAllTiersComparison(state, viewState.weaponSet) : [];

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
        const slotData = meta ? meta.slotData : null;
        const item = meta ? meta.item : null;
        const slotKey = meta ? meta.slotKey : 'weapon';
        const rarity = getSlotRarity(slotData);
        const classLabel = item ? (lang === 'en' ? item.itemClassEn : item.itemClassRu) : '';
        const baseLabel = getSlotCompactName(slotData, lang);
        const displayTitle = slotData
          ? (slotData.isEmpty || slotData.isTwoHandGhost || slotData.isLocked
            ? baseLabel
            : (item.rarity === 'unique' ? getItemPrimaryTitle(item, lang) : `${getItemPrimaryTitle(item, lang)} (${baseLabel})`))
          : g.item;
        const affixes = (slotData && slotData.affixes && slotData.affixes.length) ? slotData.affixes : (g.affixes || []);
        const isSel = viewState.selectedSlotKey === slotKey;

        return `
          <div class="gear-slot-card gear-slot-card--interactive ${isSel ? 'is-selected' : ''}" data-card-slot="${escapeHtml(slotKey)}">
            <div class="gear-slot-card__top">
              <div class="gear-slot-card__thumb gear-slot-card__thumb--${rarity}">
                ${item ? `<img src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(baseLabel)}" decoding="async" />` : `<span>${slotData?.isLocked ? '🔒' : '—'}</span>`}
              </div>
              <div class="gear-slot-card__head-text">
                <div class="gear-slot-card__slot">${escapeHtml(g.slot)}</div>
                <div class="gear-slot-card__item gear-slot-card__item--${rarity}">${escapeHtml(displayTitle)}</div>
                ${classLabel ? `<div class="gear-slot-card__base">${escapeHtml(classLabel)} · ${escapeHtml(baseLabel)}</div>` : ''}
              </div>
            </div>
            <ul class="gear-slot-card__affixes">
              ${affixes.map((af) => `<li>${escapeHtml(af)}</li>`).join('')}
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

      const tierCardsHtml = ['budget', 'mid', 'endgame'].map((tKey) => {
        const tm = tierMetaMap[tKey];
        if (!tm) return '';
        const isAct = activeTierKey === tKey;
        return `
          <button type="button" class="poe2-tier-tab poe2-tier-tab--${tKey} ${isAct ? 'is-active' : ''}" data-gear-tier="${tKey}">
            <div class="poe2-tier-tab__head">
              <span class="poe2-tier-tab__title">${escapeHtml(tm.titleRu)}</span>
              <span class="poe2-tier-tab__stage">${escapeHtml(tm.stageRu)}</span>
            </div>
            <div class="poe2-tier-tab__meta">${escapeHtml(tm.budgetRu)}</div>
          </button>
        `;
      }).join('');

      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>Снаряжение (RU), этапы одевания и EHP</h1>
            <p>${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)} — выберите этап прогрессии («Бюджет», «Средний» или «Топ Эндгейм»), чтобы увидеть, что именно надевать на каждом этапе.</p>
          </div>
        </div>

        <!-- 3-Category Equipment Progression Selector -->
        <section class="poe2-tier-selector" aria-label="Категории экипировки по этапам игры">
          <div class="poe2-tier-tabs">
            ${tierCardsHtml}
          </div>
          <div class="poe2-tier-banner">
            <span class="poe2-tier-banner__badge">${escapeHtml(activeTierMeta.titleRu || '')}</span>
            <span class="poe2-tier-banner__desc">${escapeHtml(activeTierMeta.descRu || '')}</span>
            ${equipment.tierNoteRu ? `<div class="poe2-tier-banner__note"><strong>Ключевой переход билда:</strong> ${escapeHtml(equipment.tierNoteRu)}</div>` : ''}
          </div>
        </section>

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
                    <div class="poe2-paperdoll-sub">${escapeHtml(activeTierMeta.titleRu || '')} · ур. предм. ${equipment.tier.ilvl} · обереги ${equipment.tier.charmSlots || 3}/3</div>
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
                  <div class="poe2-charms-caption">Обереги пояса (${equipment.tier.charmSlots || 3} из 3 активны)</div>
                </div>
                ${renderPaperdollSlot(slots.manaFlask, viewState.selectedSlotKey === 'manaFlask', lang, 'flask')}
              </div>
            </div>
          </div>

          <div class="poe2-item-inspector">
            <div id="poe2-inspector-body">
              ${renderItemTooltip(selSlot, lang)}
            </div>
            <div class="poe2-inspector-hint">Наведите или нажмите на любой слот слева, чтобы осмотреть предмет этапа «${escapeHtml(activeTierMeta.titleRu || '')}».</div>
          </div>
        </section>

        <!-- 3-Stage Equipment Roadmap Comparison Table -->
        <section class="poe2-tier-roadmap" aria-label="Сравнение экипировки по этапам">
          <div class="section-heading" style="margin-bottom:12px;">
            <span>Что надевать на каждом этапе: Бюджет → Средний → Топ Эндгейм</span>
            <span class="points-counter">Нажмите на ячейку для осмотра</span>
          </div>
          <div class="poe2-roadmap-scroll">
            <table class="poe2-roadmap-table">
              <thead>
                <tr>
                  <th>Слот</th>
                  <th class="${activeTierKey === 'budget' ? 'is-active-col' : ''}">Бюджет (Старт) · Акты 1–3</th>
                  <th class="${activeTierKey === 'mid' ? 'is-active-col' : ''}">Средний (Т10) · Карты Т1–Т10</th>
                  <th class="${activeTierKey === 'endgame' ? 'is-active-col' : ''}">Топ Эндгейм (BiS) · Т15+</th>
                </tr>
              </thead>
              <tbody>
                ${roadmapRows.map((row) => `
                  <tr>
                    <td class="poe2-roadmap-slot">${escapeHtml(row.slotLabelRu)}</td>
                    ${renderRoadmapCell(row.budget, 'budget', activeTierKey, row.slotKey, lang)}
                    ${renderRoadmapCell(row.mid, 'mid', activeTierKey, row.slotKey, lang)}
                    ${renderRoadmapCell(row.endgame, 'endgame', activeTierKey, row.slotKey, lang)}
                  </tr>
                `).join('')}
              </tbody>
            </table>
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

        <h2 style="font-size:17px;margin-bottom:10px;">Приоритеты экипировки — ${escapeHtml(activeTierMeta.titleRu || '')} (10 слотов)</h2>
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

      function bindProgressionButtons() {
        container.querySelectorAll('[data-prog-tier]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextTier = btn.getAttribute('data-prog-tier');
            if (nextTier && nextTier !== state.gearTier) {
              store.setGearTier(nextTier);
            }
          });
        });
        container.querySelectorAll('[data-open-item-picker]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const sKey = btn.getAttribute('data-open-item-picker');
            const tKey = btn.getAttribute('data-picker-tier') || state.gearTier || 'endgame';
            window.POE2.GearGuideView.openItemPicker(sKey, tKey);
          });
        });
        container.querySelectorAll('[data-reset-slot-item]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const sKey = btn.getAttribute('data-reset-slot-item');
            const tKey = btn.getAttribute('data-picker-tier') || state.gearTier || 'endgame';
            store.setSlotItem(sKey, null, tKey);
            window.POE2.showToast('Слот возвращён к предмету по умолчанию');
          });
        });
      }

      function selectAndShowSlot(slotKey, pinSelection) {
        if (!slots[slotKey]) return;
        if (pinSelection) {
          viewState.selectedSlotKey = slotKey;
        }
        if (inspectorBody) {
          inspectorBody.innerHTML = renderItemTooltip(slots[slotKey], lang);
          bindProgressionButtons();
        }
        container.querySelectorAll('[data-equip-slot]').forEach((el) => {
          el.classList.toggle('is-selected', el.getAttribute('data-equip-slot') === slotKey);
        });
        container.querySelectorAll('[data-card-slot]').forEach((el) => {
          el.classList.toggle('is-selected', el.getAttribute('data-card-slot') === slotKey);
        });
      }

      bindProgressionButtons();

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

      container.querySelectorAll('[data-roadmap-slot]').forEach((cellBtn) => {
        cellBtn.addEventListener('click', () => {
          const tKey = cellBtn.getAttribute('data-roadmap-tier');
          const sKey = cellBtn.getAttribute('data-roadmap-slot');
          if (sKey) viewState.selectedSlotKey = sKey;
          if (tKey && tKey !== state.gearTier) {
            store.setGearTier(tKey);
          } else if (sKey) {
            selectAndShowSlot(sKey, true);
          }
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
    },

    openItemPicker(slotKey, tierKey) {
      const store = window.POE2.Store;
      const catalog = window.POE2.GearCatalog;
      const dbMeta = (window.POE2.ITEMS_DB && window.POE2.ITEMS_DB.meta) || null;
      const tKey = ['budget', 'mid', 'endgame'].includes(tierKey) ? tierKey : (store.getState().gearTier || 'endgame');
      const tierLabel = (catalog.TIER_META[tKey] && catalog.TIER_META[tKey].titleRu) || tKey;
      const slotLabel = (catalog.SLOT_META[slotKey] && catalog.SLOT_META[slotKey].labelRu) || slotKey;

      const allItems = catalog.getAllItemsForSlot(slotKey);
      const classOptions = Array.from(new Set(allItems.map((it) => it.itemClassRu || it.itemClassEn).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ru'));

      const bodyHtml = `
        <div class="item-picker-modal">
          <div class="item-picker-meta">
            <span>Слот: <strong>${escapeHtml(slotLabel)}</strong> · Этап: <strong>${escapeHtml(tierLabel)}</strong></span>
            ${dbMeta ? `<span class="tag-chip">База PoE 2: ${dbMeta.totalCount} предм. (${escapeHtml(dbMeta.updatedAt)})</span>` : ''}
          </div>
          <div class="item-picker-controls">
            <input id="item-picker-search" type="search" class="input-field" placeholder="Поиск по названию (RU / EN) или моду…" />
            <select id="item-picker-rarity" class="input-field input-field--sm">
              <option value="all">Все (${allItems.length})</option>
              <option value="unique">Уникальные (${allItems.filter((x) => x.rarity === 'unique').length})</option>
              <option value="base">Базы (${allItems.filter((x) => x.rarity !== 'unique').length})</option>
            </select>
            <select id="item-picker-class" class="input-field input-field--sm">
              <option value="all">Все типы</option>
              ${classOptions.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div id="item-picker-count" class="muted-note"></div>
          <div id="item-picker-list" class="item-picker-list"></div>
          <div class="item-picker-footer">
            <button type="button" class="btn btn--ghost btn--sm" id="item-picker-default">По умолчанию</button>
            <button type="button" class="btn btn--danger-ghost btn--sm" id="item-picker-clear">Очистить слот</button>
          </div>
        </div>
      `;

      window.POE2.openModal(`Выбор предмета — ${slotLabel}`, bodyHtml, (modalBody) => {
        const searchEl = modalBody.querySelector('#item-picker-search');
        const rarityEl = modalBody.querySelector('#item-picker-rarity');
        const classEl = modalBody.querySelector('#item-picker-class');
        const countEl = modalBody.querySelector('#item-picker-count');
        const listEl = modalBody.querySelector('#item-picker-list');

        function renderList() {
          const q = (searchEl.value || '').trim().toLowerCase();
          const rar = rarityEl.value;
          const clsVal = classEl.value;

          const matched = allItems.filter((it) => {
            if (rar === 'unique' && it.rarity !== 'unique') return false;
            if (rar === 'base' && it.rarity === 'unique') return false;
            if (clsVal !== 'all' && (it.itemClassRu || it.itemClassEn) !== clsVal) return false;
            if (!q) return true;
            const hay = `${it.nameRu || ''} ${it.nameEn || ''} ${it.baseRu || ''} ${it.baseEn || ''} ${it.itemClassRu || ''} ${it.implicitRu || ''} ${(it.uniqueModsRu || []).join(' ')}`.toLowerCase();
            return hay.includes(q);
          });

          const shown = matched.slice(0, 80);
          countEl.textContent = matched.length > shown.length
            ? `Показано ${shown.length} из ${matched.length} — уточните поиск`
            : `Найдено: ${matched.length}`;

          if (!shown.length) {
            listEl.innerHTML = `<div class="empty-state">Ничего не найдено по запросу.</div>`;
            return;
          }

          listEl.innerHTML = shown.map((it) => {
            const isUnique = it.rarity === 'unique';
            const modsPreview = isUnique && Array.isArray(it.uniqueModsRu) && it.uniqueModsRu.length
              ? it.uniqueModsRu.slice(0, 2).join(' · ')
              : (it.implicitRu || '');
            return `
              <button type="button" class="item-picker-row ${isUnique ? 'is-unique' : ''}" data-pick-item-id="${escapeHtml(it.id)}">
                <span class="item-picker-thumb ${isUnique ? 'is-unique' : ''}">
                  <img src="${escapeHtml(it.iconImg)}" alt="${escapeHtml(it.nameRu || it.nameEn)}" loading="lazy" />
                </span>
                <span class="item-picker-info">
                  <span class="item-picker-title">
                    <strong>${escapeHtml(it.nameRu || it.nameEn)}</strong>
                    ${it.nameEn && it.nameRu !== it.nameEn ? `<span class="item-picker-en">${escapeHtml(it.nameEn)}</span>` : ''}
                    ${it.twoHanded ? `<span class="tag-chip">2H</span>` : ''}
                    ${isUnique ? `<span class="tag-chip tag-chip--unique">Уник</span>` : ''}
                  </span>
                  <span class="item-picker-sub">
                    ${escapeHtml(it.itemClassRu || it.itemClassEn || '')}${it.baseRu && isUnique ? ` · ${escapeHtml(it.baseRu)}` : ''}${it.reqLevel ? ` · Ур. ${it.reqLevel}` : ''}
                  </span>
                  ${modsPreview ? `<span class="item-picker-mod">${escapeHtml(modsPreview)}</span>` : ''}
                </span>
              </button>
            `;
          }).join('');

          listEl.querySelectorAll('[data-pick-item-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = btn.getAttribute('data-pick-item-id');
              store.setSlotItem(slotKey, id, tKey);
              window.POE2.closeModal();
              const picked = catalog.resolveItemById(id);
              if (picked) {
                window.POE2.showToast(`Экипировано: «${picked.nameRu || picked.nameEn}» (${tierLabel})`);
              }
            });
          });
        }

        searchEl.addEventListener('input', renderList);
        rarityEl.addEventListener('change', renderList);
        classEl.addEventListener('change', renderList);
        modalBody.querySelector('#item-picker-default')?.addEventListener('click', () => {
          store.setSlotItem(slotKey, null, tKey);
          window.POE2.closeModal();
          window.POE2.showToast('Слот возвращён к предмету по умолчанию');
        });
        modalBody.querySelector('#item-picker-clear')?.addEventListener('click', () => {
          store.setSlotItem(slotKey, '__empty__', tKey);
          window.POE2.closeModal();
          window.POE2.showToast('Слот очищен');
        });

        renderList();
        searchEl.focus();
      });
    }
  };
})();

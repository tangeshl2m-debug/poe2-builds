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
    const i18n = window.POE2.I18n;
    const tr = (k, v) => (i18n ? i18n.t(k, v) : k);
    const isEn = lang === 'en';
    const shortLabels = {
      weapon: tr('gear.slot.weapon'),
      offhand: slotData.isTwoHandGhost ? tr('gear.slot.offhand2h') : tr('gear.slot.offhand'),
      helmet: tr('gear.slot.helmet'),
      body: tr('gear.slot.body'),
      gloves: tr('gear.slot.gloves'),
      boots: tr('gear.slot.boots'),
      belt: tr('gear.slot.belt'),
      amulet: tr('gear.slot.amulet'),
      ring1: tr('gear.slot.ring1'),
      ring2: tr('gear.slot.ring2'),
      ring3: slotData.isLocked ? (isEn ? 'Asc.' : 'Восх.') : tr('gear.slot.ring3'),
      lifeFlask: tr('gear.slot.lifeFlask'),
      manaFlask: tr('gear.slot.manaFlask'),
      charm1: tr('gear.slot.charm1'),
      charm2: slotData.isLocked ? (slotData.lockBadgeRu || 'T10') : tr('gear.slot.charm2'),
      charm3: slotData.isLocked ? (slotData.lockBadgeRu || 'T15+') : tr('gear.slot.charm3'),
    };

    const titleTip = slotData.isLocked
      ? `${isEn ? (slotData.slotLabelEn || slotData.slotLabelRu) : slotData.slotLabelRu}: ${slotData.emptyReason}`
      : slotData.isEmpty
        ? `${isEn ? (slotData.slotLabelEn || slotData.slotLabelRu) : slotData.slotLabelRu}: ${isEn ? 'Empty' : 'Пусто'}`
        : `${isEn ? (slotData.slotLabelEn || slotData.slotLabelRu) : slotData.slotLabelRu}: ${getItemPrimaryTitle(item, lang)} (${getItemBaseTitle(item, lang)})`;

    let artHtml = '';
    if (slotData.isLocked) {
      artHtml = `<span class="poe2-slot__lock-mark" aria-hidden="true">🔒</span>`;
    } else if (item) {
      artHtml = `<img class="poe2-slot__img" src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(getItemBaseTitle(item, lang))}" decoding="async" />`;
    } else {
      artHtml = `<span class="poe2-slot__empty-mark">${slotData.slotKey === 'weapon' || slotData.slotKey === 'offhand' ? (isEn ? 'Empty' : 'Пусто') : '—'}</span>`;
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
    const isEn = lang === 'en';
    const stages = [
      { key: 'budget', label: isEn ? 'Budget' : 'Бюджет' },
      { key: 'mid', label: isEn ? 'Midgame' : 'Средний' },
      { key: 'endgame', label: isEn ? 'Top' : 'Топ' },
    ];
    return `
      <div class="poe2-tooltip__sep"></div>
      <div class="poe2-tooltip__prog-title">${isEn ? 'Slot Progression' : 'Прогрессия слота по этапам'}</div>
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
      const i18nEmpty = window.POE2.I18n;
      const tEmpty = (k, v) => (i18nEmpty ? i18nEmpty.t(k, v) : k);
      const emptySlotLabel = lang === 'en' ? (slotData.slotLabelEn || slotData.slotLabelRu) : slotData.slotLabelRu;
      const emptyTierTitle = lang === 'en' ? tEmpty('gear.tier.' + (tierMeta.key || 'endgame')) : (tierMeta.titleRu || tierMeta.labelRu);
      return `
        <div class="poe2-tooltip poe2-tooltip--empty">
          <div class="poe2-tooltip__header poe2-tooltip__header--empty">
            <div class="poe2-tooltip__slot-tag">${escapeHtml(emptyTierTitle)}</div>
            <div class="poe2-tooltip__title">${escapeHtml(emptySlotLabel)} — ${lang === 'en' ? 'Empty Slot' : 'Пустой слот'}</div>
          </div>
          <div class="poe2-tooltip__body">
            <div class="poe2-tooltip__empty-msg">${escapeHtml(slotData.emptyReason || (lang === 'en' ? 'Slot is empty.' : 'Слот свободен.'))}</div>
            ${(slotData.affixes || []).length ? `
              <div class="poe2-tooltip__sep"></div>
              <div class="poe2-tooltip__mods">
                ${slotData.affixes.map((af) => `<div>${escapeHtml(af)}</div>`).join('')}
              </div>
            ` : ''}
            ${renderTooltipProgression(slotData, lang)}
            ${!slotData.isLocked && !slotData.isTwoHandGhost ? `
              <div class="poe2-tooltip__actions">
                <button type="button" class="btn btn--secondary btn--sm" data-open-item-picker="${escapeHtml(slotData.slotKey)}" data-picker-tier="${escapeHtml(tierMeta.key || 'endgame')}">
                  ${escapeHtml(tEmpty('gear.pickFromDb'))}
                </button>
                ${slotData.isCustom ? `
                  <button type="button" class="btn btn--ghost btn--sm" data-reset-slot-item="${escapeHtml(slotData.slotKey)}" data-picker-tier="${escapeHtml(tierMeta.key || 'endgame')}">
                    ${escapeHtml(tEmpty('common.default'))}
                  </button>
                ` : ''}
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

    const i18nTip = window.POE2.I18n;
    const tTip = (k, v) => (i18nTip ? i18nTip.t(k, v) : k);
    const statsRows = [];
    if (itemClass) {
      statsRows.push(`<div class="poe2-tooltip__prop poe2-tooltip__prop--class">${escapeHtml(itemClass)}</div>`);
    }
    if (item.slotType !== 'amulet' && item.slotType !== 'ring' && item.slotType !== 'belt' && item.slotType !== 'charm') {
      statsRows.push(`<div class="poe2-tooltip__prop">${escapeHtml(tTip('gear.quality'))}: <span class="poe2-val--magic">+${tierMeta.quality}%</span></div>`);
    }
    (slotData.scaledStats || []).forEach((st) => {
      const sLbl = i18nTip ? i18nTip.translateStatLabel(st.label) : st.label;
      statsRows.push(`<div class="poe2-tooltip__prop">${escapeHtml(sLbl)}: <span class="poe2-val--white">${escapeHtml(st.value)}</span></div>`);
    });

    const reqParts = [];
    if (item.reqLevel) {
      const scaledReq = tierMeta.key === 'budget' ? Math.min(item.reqLevel, 48) : item.reqLevel;
      reqParts.push(`${escapeHtml(tTip('gear.levelWord'))} <span class="poe2-val--white">${scaledReq}</span>`);
    }
    if (reqAttr && reqAttr !== '—') reqParts.push(`<span class="poe2-val--white">${escapeHtml(reqAttr)}</span>`);

    return `
      <div class="poe2-tooltip poe2-tooltip--${rarity}">
        <div class="poe2-tooltip__header poe2-tooltip__header--${rarity}">
          <div class="poe2-tooltip__slot-tag">${escapeHtml(slotLabel)}${slotData.isTwoHandGhost ? (lang === 'en' ? ' · 2H Occupied' : ' · Занято 2H оружием') : ''}</div>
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
              <div class="poe2-tooltip__tier-chip">${escapeHtml(lang === 'en' ? tTip('gear.tier.' + (tierMeta.key || 'endgame')) : tierMeta.labelRu)}</div>
              <div>${escapeHtml(tTip('gear.itemLevel'))}: <span class="poe2-val--white">${tierMeta.ilvl}</span></div>
              ${runeText ? `<div class="poe2-tooltip__rune"><strong>${escapeHtml(tTip('gear.sockets', { n: item.sockets }))}:</strong> ${escapeHtml(runeText)}</div>` : ''}
            </div>
          </div>

          <div class="poe2-tooltip__sep"></div>
          <div class="poe2-tooltip__props">
            ${statsRows.join('')}
          </div>

          ${reqParts.length ? `
            <div class="poe2-tooltip__sep"></div>
            <div class="poe2-tooltip__req">${escapeHtml(tTip('gear.requires'))} ${reqParts.join(', ')}</div>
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
                ${escapeHtml(tTip('gear.pickFromDb'))}
              </button>
              ${slotData.isCustom ? `
                <button type="button" class="btn btn--ghost btn--sm" data-reset-slot-item="${escapeHtml(slotData.slotKey)}" data-picker-tier="${escapeHtml(tierMeta.key || 'endgame')}">
                  ${escapeHtml(tTip('common.default'))}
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

      const i18n = window.POE2.I18n;
      const t = (k, v) => (i18n ? i18n.t(k, v) : k);
      const isEn = lang === 'en';
      const gearFields = isEn ? [
        { key: 'life', label: 'Life from gear' },
        { key: 'es', label: 'Energy Shield from gear' },
        { key: 'mana', label: 'Mana from gear' },
        { key: 'spirit', label: 'Spirit' },
        { key: 'armour', label: 'Armour from gear' },
        { key: 'evasion', label: 'Evasion from gear' },
        { key: 'weaponDpsPct', label: 'Weapon damage bonus %' },
        { key: 'blockChance', label: 'Shield block chance %' },
        { key: 'fireRes', label: 'Fire res (raw %)' },
        { key: 'coldRes', label: 'Cold res (raw %)' },
        { key: 'lightRes', label: 'Lightning res (raw %)' },
        { key: 'chaosRes', label: 'Chaos res (raw %)' }
      ] : [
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
            <div class="gear-slot-card__slot">${escapeHtml(isEn ? (key === 'acts' ? 'Acts 1–3' : key === 'cruel' ? 'Cruel' : 'Endgame') : st.label)} (${Math.max(0, st.nodes.length - 1)} ${isEn ? 'pts' : 'пассивок'})</div>
            <ul class="gear-slot-card__affixes mt-8">
              ${(st.pointers || []).map((p) => `<li><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.note)}</li>`).join('')}
            </ul>
          </div>
        `;
      }).join('');

      const selSlot = slots[viewState.selectedSlotKey] || slots.weapon;
      const bgStyle = cls.bgFile ? `background-image:url('assets/tree/${escapeHtml(cls.bgFile)}');` : '';

      const enTierLabels = {
        budget: { title: 'Budget (Starter)', stage: 'Acts 1–3 · Lv. 1–60', meta: 'Rare gear · 1 charm', desc: 'Affordable starter gear for campaign progression and early mapping.' },
        mid: { title: 'Midgame (T10)', stage: 'Maps T1–T10 · Lv. 65–82', meta: 'Core uniques + T2 rares · 2 charms', desc: 'Balanced upgrade package for atlas progression and resistances.' },
        endgame: { title: 'Top Endgame (BiS)', stage: 'Maps T15+ & Bosses · Lv. 85+', meta: 'Pinnacle uniques (BiS) + T1 rares · 3 charms', desc: 'Final T15+ and pinnacle boss setup with Breach Rings and max gem levels.' },
      };
      const tierCardsHtml = ['budget', 'mid', 'endgame'].map((tKey) => {
        const tm = tierMetaMap[tKey];
        if (!tm) return '';
        const isAct = activeTierKey === tKey;
        const et = isEn ? enTierLabels[tKey] : null;
        return `
          <button type="button" class="poe2-tier-tab poe2-tier-tab--${tKey} ${isAct ? 'is-active' : ''}" data-gear-tier="${tKey}">
            <div class="poe2-tier-tab__head">
              <span class="poe2-tier-tab__title">${escapeHtml(et ? et.title : tm.titleRu)}</span>
              <span class="poe2-tier-tab__stage">${escapeHtml(et ? et.stage : tm.stageRu)}</span>
            </div>
            <div class="poe2-tier-tab__meta">${escapeHtml(et ? et.meta : tm.budgetRu)}</div>
          </button>
        `;
      }).join('');

      const tierDisplayTitle = isEn ? t('gear.tier.' + activeTierKey) : (activeTierMeta.titleRu || '');
      const tierDescText = isEn ? ((enTierLabels[activeTierKey] && enTierLabels[activeTierKey].desc) || '') : (activeTierMeta.descRu || '');
      container.innerHTML = `
        <div class="view-header">
          <div>
            <h1>${escapeHtml(t('gear.title'))}</h1>
            <p>${escapeHtml(t('gear.subtitle', { cls: isEn ? cls.nameEn : cls.nameRu, asc: isEn ? asc.nameEn : asc.nameRu }))}</p>
          </div>
        </div>

        <!-- 3-Category Equipment Progression Selector -->
        <section class="poe2-tier-selector" aria-label="Equipment tiers">
          <div class="poe2-tier-tabs">
            ${tierCardsHtml}
          </div>
          <div class="poe2-tier-banner">
            <span class="poe2-tier-banner__badge">${escapeHtml(tierDisplayTitle)}</span>
            <span class="poe2-tier-banner__desc">${escapeHtml(tierDescText)}</span>
            ${equipment.tierNoteRu ? `<div class="poe2-tier-banner__note"><strong>${escapeHtml(t('gear.keyTransition'))}</strong> ${escapeHtml(equipment.tierNoteRu)}</div>` : ''}
          </div>
        </section>

        <!-- Authentic PoE 2 Visual Equipment Paper-Doll & Item Inspector -->
        <section class="poe2-equip-showcase" aria-label="Path of Exile 2 Equipment">
          <div class="poe2-paperdoll-panel">
            <div class="poe2-paperdoll-panel__bg" style="${bgStyle}"></div>
            <div class="poe2-paperdoll-panel__inner">
              <div class="poe2-paperdoll-header">
                <div class="poe2-paperdoll-identity">
                  <span class="poe2-paperdoll-crest">${cls.iconSvg}</span>
                  <div>
                    <div class="poe2-paperdoll-class">${escapeHtml(isEn ? cls.nameEn : cls.nameRu)} · ${escapeHtml(isEn ? asc.nameEn : asc.nameRu)}</div>
                    <div class="poe2-paperdoll-sub">${escapeHtml(tierDisplayTitle)} · ${escapeHtml(t('gear.ilvl'))} ${equipment.tier.ilvl} · ${escapeHtml(t('gear.charmsLabel'))} ${equipment.tier.charmSlots || 3}/3</div>
                  </div>
                </div>
                <div class="poe2-weapon-switch" role="group" aria-label="Weapon Set">
                  <button type="button" class="poe2-ws-btn ${equipment.weaponSet === 1 ? 'is-active' : ''}" data-weapon-set="1">${escapeHtml(t('gear.ws1'))}</button>
                  <button type="button" class="poe2-ws-btn ${equipment.weaponSet === 2 ? 'is-active' : ''}" data-weapon-set="2">${escapeHtml(t('gear.ws2'))}</button>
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
                  <div class="poe2-charms-caption">${escapeHtml(t('gear.charmsCaption', { n: equipment.tier.charmSlots || 3 }))}</div>
                </div>
                ${renderPaperdollSlot(slots.manaFlask, viewState.selectedSlotKey === 'manaFlask', lang, 'flask')}
              </div>
            </div>
          </div>

          <div class="poe2-item-inspector">
            <div id="poe2-inspector-body">
              ${renderItemTooltip(selSlot, lang)}
            </div>
            <div class="poe2-inspector-hint">${escapeHtml(t('gear.inspectorHint', { tier: tierDisplayTitle }))}</div>
          </div>
        </section>

        <!-- 3-Stage Equipment Roadmap Comparison Table -->
        <section class="poe2-tier-roadmap" aria-label="Equipment roadmap">
          <div class="section-heading" style="margin-bottom:12px;">
            <span>${escapeHtml(t('gear.roadmapTitle'))}</span>
            <span class="points-counter">${escapeHtml(t('gear.roadmapHint'))}</span>
          </div>
          <div class="poe2-roadmap-scroll">
            <table class="poe2-roadmap-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('gear.col.slot'))}</th>
                  <th class="${activeTierKey === 'budget' ? 'is-active-col' : ''}">${escapeHtml(t('gear.col.budget'))}</th>
                  <th class="${activeTierKey === 'mid' ? 'is-active-col' : ''}">${escapeHtml(t('gear.col.mid'))}</th>
                  <th class="${activeTierKey === 'endgame' ? 'is-active-col' : ''}">${escapeHtml(t('gear.col.endgame'))}</th>
                </tr>
              </thead>
              <tbody>
                ${roadmapRows.map((row) => `
                  <tr>
                    <td class="poe2-roadmap-slot">${escapeHtml(isEn ? (row.slotLabelEn || row.slotLabelRu) : row.slotLabelRu)}</td>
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
              <span>${escapeHtml(t('gear.resTitle'))}</span>
              <span class="points-counter">${escapeHtml(t('gear.resCap', { cap: stats.maxFireRes }))}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:9px;">
              ${renderResBar(t('gear.resFire'), stats.fireRes, stats.fireEff, stats.maxFireRes, '#e06d53')}
              ${renderResBar(t('gear.resCold'), stats.coldRes, stats.coldEff, 75, '#68b4e8')}
              ${renderResBar(t('gear.resLight'), stats.lightRes, stats.lightEff, 75, '#e8c468')}
              ${renderResBar(t('gear.resChaos'), stats.chaosRes, stats.chaosEff, 75, '#b678e8')}
            </div>
          </div>

          <div class="dossier-section">
            <div class="section-heading">
              <span>${escapeHtml(t('gear.survTitle'))}</span>
              <span class="points-counter text-gold">${escapeHtml(t('gear.survTotal'))}</span>
            </div>
            <div class="ehp-big-grid">
              <div class="ehp-metric">
                <span class="text-muted">${escapeHtml(t('gear.ehp'))}</span>
                <strong class="tabular text-gold">${i18n ? i18n.formatNumber(stats.ehp) : stats.ehp}</strong>
              </div>
              <div class="ehp-metric">
                <span class="text-muted">${escapeHtml(t('gear.physMit'))}</span>
                <strong class="tabular">${stats.physMitPct}%</strong>
              </div>
              <div class="ehp-metric">
                <span class="text-muted">${escapeHtml(t('gear.evaChance'))}</span>
                <strong class="tabular">${stats.evaPct}%</strong>
              </div>
              <div class="ehp-metric">
                <span class="text-muted">${escapeHtml(t('gear.blockChance'))}</span>
                <strong class="tabular">${stats.blockChance}%</strong>
              </div>
            </div>
          </div>

          <div class="dossier-section" style="grid-column: 1 / -1;">
            <div class="section-heading">
              <span>${escapeHtml(t('gear.manualTitle'))}</span>
              <span class="points-counter">${escapeHtml(t('gear.manualHint'))}</span>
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

        <h2 style="font-size:17px;margin-bottom:10px;">${escapeHtml(t('gear.prioritiesTitle', { tier: tierDisplayTitle }))}</h2>
        <div class="gear-grid">${gearHtml}</div>

        <h2 style="font-size:17px;margin-bottom:10px;">${escapeHtml(t('gear.progressionTitle'))}</h2>
        <div class="gear-grid" style="grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));">${stageCards}</div>

        <div class="guide-columns">
          <div class="guide-box">
            <h3 style="font-size:15px;color:var(--dex);">${escapeHtml(t('gear.pros'))}</h3>
            <ul class="guide-list">
              ${pros.map((p) => `<li>${escapeHtml(p)}</li>`).join('') || `<li>${isEn ? 'Flexible build' : 'Универсальная сборка'}</li>`}
            </ul>
          </div>

          <div class="guide-box">
            <h3 style="font-size:15px;color:#f08a8a;">${escapeHtml(t('gear.cons'))}</h3>
            <ul class="guide-list">
              ${cons.map((c) => `<li>${escapeHtml(c)}</li>`).join('') || `<li>${isEn ? 'Depends on weapon base' : 'Зависит от базового оружия'}</li>`}
            </ul>
          </div>

          <div class="guide-box">
            <h3 style="font-size:15px;color:var(--gold-bright);">${escapeHtml(t('gear.leveling'))}</h3>
            <p style="margin-top:10px;font-size:13px;line-height:1.55;">${escapeHtml(state.levelingNotes || (isEn ? 'Follow the route pointers on the passive tree.' : 'Следуйте указателям на древе пассивных умений по этапам.'))}</p>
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

    mountPaperdollShowcase(hostEl, targetStore, opts = {}) {
      if (!hostEl || !targetStore) return;
      const state = targetStore.getState();
      const cls = targetStore.getCurrentClass();
      const asc = targetStore.getCurrentAscendancy();
      const catalog = window.POE2.GearCatalog;
      const i18n = window.POE2.I18n;
      const t = (k, v) => (i18n ? i18n.t(k, v) : k);
      const lang = (window.POE2.Store && window.POE2.Store.getState().lang) || state.lang || 'ru';
      const isEn = lang === 'en';
      const activeTierKey = ['budget', 'mid', 'endgame'].includes(opts.tierKey) ? opts.tierKey : (state.gearTier || 'endgame');
      const requestedWs = Number(opts.weaponSet) === 2 ? 2 : 1;
      const equipment = catalog.resolveBuildEquipment(state, requestedWs, activeTierKey, false);
      const slots = equipment.slots;
      const activeWs = equipment.weaponSet;
      let selectedSlotKey = (opts.selectedSlotKey && slots[opts.selectedSlotKey]) ? opts.selectedSlotKey : 'weapon';
      const selSlot = slots[selectedSlotKey] || slots.weapon;
      const tierDisplayTitle = isEn ? t('gear.tier.' + activeTierKey) : ((equipment.tier && equipment.tier.titleRu) || activeTierKey);
      const activeCharmsCount = [slots.charm1, slots.charm2, slots.charm3].filter((c) => c && !c.isLocked).length;
      const bgStyle = cls && cls.bgFile ? `background-image:url('assets/tree/${escapeHtml(cls.bgFile)}');` : '';

      const resolveActualSlotKey = (sk) => (activeWs === 2 && (sk === 'weapon' || sk === 'offhand') ? `${sk}2` : sk);

      hostEl.innerHTML = `
        <section class="poe2-equip-showcase" aria-label="Path of Exile 2 Equipment">
          <div class="poe2-paperdoll-panel">
            <div class="poe2-paperdoll-panel__bg" style="${bgStyle}"></div>
            <div class="poe2-paperdoll-panel__inner">
              <div class="poe2-paperdoll-header">
                <div class="poe2-paperdoll-identity">
                  <span class="poe2-paperdoll-crest">${cls ? cls.iconSvg : ''}</span>
                  <div>
                    <div class="poe2-paperdoll-class">${escapeHtml(isEn ? cls.nameEn : cls.nameRu)} · ${escapeHtml(isEn ? asc.nameEn : asc.nameRu)}</div>
                    <div class="poe2-paperdoll-sub">${escapeHtml(tierDisplayTitle)} · ${escapeHtml(t('gear.ilvl'))} ${equipment.tier.ilvl} · ${escapeHtml(t('gear.charmsLabel'))} ${activeCharmsCount}/3</div>
                  </div>
                </div>
                <div class="poe2-weapon-switch" role="group" aria-label="Weapon Set">
                  <button type="button" class="poe2-ws-btn ${activeWs === 1 ? 'is-active' : ''}" data-weapon-set="1">${escapeHtml(t('gear.ws1'))}</button>
                  <button type="button" class="poe2-ws-btn ${activeWs === 2 ? 'is-active' : ''}" data-weapon-set="2">${escapeHtml(t('gear.ws2'))}</button>
                </div>
              </div>

              <div class="poe2-paperdoll-grid ${slots.ring3 ? 'has-ring3' : ''}">
                <div class="poe2-col-left">
                  ${renderPaperdollSlot(slots.weapon, selectedSlotKey === 'weapon', lang, 'weapon')}
                  ${renderPaperdollSlot(slots.gloves, selectedSlotKey === 'gloves', lang, 'armor2x2')}
                </div>

                <div class="poe2-col-midleft">
                  ${slots.ring3 ? renderPaperdollSlot(slots.ring3, selectedSlotKey === 'ring3', lang, 'jewel1x1') : '<span class="poe2-jewel-spacer" aria-hidden="true"></span>'}
                  ${renderPaperdollSlot(slots.ring1, selectedSlotKey === 'ring1', lang, 'jewel1x1')}
                </div>

                <div class="poe2-col-center">
                  ${renderPaperdollSlot(slots.helmet, selectedSlotKey === 'helmet', lang, 'helmet')}
                  ${renderPaperdollSlot(slots.body, selectedSlotKey === 'body', lang, 'body')}
                  ${renderPaperdollSlot(slots.belt, selectedSlotKey === 'belt', lang, 'belt')}
                </div>

                <div class="poe2-col-midright">
                  ${renderPaperdollSlot(slots.amulet, selectedSlotKey === 'amulet', lang, 'jewel1x1')}
                  ${renderPaperdollSlot(slots.ring2, selectedSlotKey === 'ring2', lang, 'jewel1x1')}
                </div>

                <div class="poe2-col-right">
                  ${renderPaperdollSlot(slots.offhand, selectedSlotKey === 'offhand', lang, 'weapon')}
                  ${renderPaperdollSlot(slots.boots, selectedSlotKey === 'boots', lang, 'armor2x2')}
                </div>
              </div>

              <div class="poe2-flask-charm-bar">
                ${renderPaperdollSlot(slots.lifeFlask, selectedSlotKey === 'lifeFlask', lang, 'flask')}
                <div class="poe2-charms-cluster">
                  <div class="poe2-charms-row">
                    ${renderPaperdollSlot(slots.charm1, selectedSlotKey === 'charm1', lang, 'charm')}
                    ${renderPaperdollSlot(slots.charm2, selectedSlotKey === 'charm2', lang, 'charm')}
                    ${renderPaperdollSlot(slots.charm3, selectedSlotKey === 'charm3', lang, 'charm')}
                  </div>
                  <div class="poe2-charms-caption">${escapeHtml(t('gear.charmsCaption', { n: activeCharmsCount }))}</div>
                </div>
                ${renderPaperdollSlot(slots.manaFlask, selectedSlotKey === 'manaFlask', lang, 'flask')}
              </div>
            </div>
          </div>

          <div class="poe2-item-inspector">
            <div class="poe2-inspector-body-host">
              ${renderItemTooltip(selSlot, lang)}
            </div>
            <div class="poe2-inspector-hint">${escapeHtml(t('gear.inspectorHint', { tier: tierDisplayTitle }))}</div>
          </div>
        </section>
      `;

      const inspectorBody = hostEl.querySelector('.poe2-inspector-body-host');
      const paperdollPanel = hostEl.querySelector('.poe2-paperdoll-panel');

      function bindTooltipActions() {
        hostEl.querySelectorAll('[data-open-item-picker]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const sk = btn.getAttribute('data-open-item-picker');
            const tk = btn.getAttribute('data-picker-tier') || activeTierKey;
            window.POE2.GearGuideView.openItemPicker(resolveActualSlotKey(sk), tk, targetStore);
          });
        });
        hostEl.querySelectorAll('[data-reset-slot-item]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const sk = btn.getAttribute('data-reset-slot-item');
            const tk = btn.getAttribute('data-picker-tier') || activeTierKey;
            targetStore.setSlotItem(resolveActualSlotKey(sk), null, tk);
            window.POE2.showToast(isEn ? 'Slot cleared to default' : 'Слот сброшен');
          });
        });
      }

      function previewSlot(slotKey, pin) {
        if (!slots[slotKey]) return;
        if (pin) {
          selectedSlotKey = slotKey;
          if (typeof opts.onSelectSlot === 'function') opts.onSelectSlot(slotKey);
        }
        if (inspectorBody) {
          inspectorBody.innerHTML = renderItemTooltip(slots[slotKey], lang);
          bindTooltipActions();
        }
        hostEl.querySelectorAll('[data-equip-slot]').forEach((el) => {
          el.classList.toggle('is-selected', el.getAttribute('data-equip-slot') === slotKey);
        });
      }

      bindTooltipActions();

      hostEl.querySelectorAll('[data-equip-slot]').forEach((btn) => {
        const key = btn.getAttribute('data-equip-slot');
        btn.addEventListener('mouseenter', () => previewSlot(key, false));
        btn.addEventListener('click', () => {
          const sd = slots[key];
          if (!sd) return;
          const wasSelected = selectedSlotKey === key;
          previewSlot(key, true);
          if (!sd.isLocked && !sd.isTwoHandGhost && (sd.isEmpty || wasSelected)) {
            window.POE2.GearGuideView.openItemPicker(resolveActualSlotKey(key), activeTierKey, targetStore);
          }
        });
      });

      paperdollPanel?.addEventListener('mouseleave', () => {
        previewSlot(selectedSlotKey, false);
      });

      hostEl.querySelectorAll('[data-weapon-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextWs = Number(btn.getAttribute('data-weapon-set')) === 2 ? 2 : 1;
          if (nextWs === 2 && !equipment.hasWeaponSet2) {
            window.POE2.showToast(isEn ? 'This build uses only Weapon Set I.' : 'У этого билда используется только основной набор оружия I.');
            return;
          }
          if (typeof opts.onWeaponSetChange === 'function') {
            opts.onWeaponSetChange(nextWs);
          }
        });
      });
    },

    openItemPicker(slotKey, tierKey, targetStore) {
      const i18n = window.POE2.I18n;
      const t = (k, v) => (i18n ? i18n.t(k, v) : k);
      const store = targetStore || window.POE2.Store;
      const isBlankMode = Boolean(store.getState().blankEquipment);
      const isEn = store.getState().lang === 'en';
      const catalog = window.POE2.GearCatalog;
      const dbMeta = (window.POE2.ITEMS_DB && window.POE2.ITEMS_DB.meta) || null;
      const tKey = ['budget', 'mid', 'endgame'].includes(tierKey) ? tierKey : (store.getState().gearTier || 'endgame');
      const tierLabel = isEn ? t('gear.tier.' + tKey) : ((catalog.TIER_META[tKey] && catalog.TIER_META[tKey].titleRu) || tKey);
      const slotMeta = catalog.SLOT_META[slotKey] || {};
      const slotLabel = isEn ? (slotMeta.labelEn || slotMeta.labelRu || slotKey) : (slotMeta.labelRu || slotKey);

      const allItems = catalog.getAllItemsForSlot(slotKey);
      const classOptions = Array.from(new Set(allItems.map((it) => (isEn ? (it.itemClassEn || it.itemClassRu) : (it.itemClassRu || it.itemClassEn))).filter(Boolean))).sort((a, b) => a.localeCompare(b, isEn ? 'en' : 'ru'));

      const bodyHtml = `
        <div class="item-picker-modal">
          <div class="item-picker-meta">
            <span>${escapeHtml(t('gear.pickerSlot'))}: <strong>${escapeHtml(slotLabel)}</strong> · ${escapeHtml(t('gear.pickerTier'))}: <strong>${escapeHtml(tierLabel)}</strong></span>
            ${dbMeta ? `<span class="tag-chip">${escapeHtml(t('gear.pickerDbBadge', { n: dbMeta.totalCount, date: dbMeta.updatedAt }))}</span>` : ''}
          </div>
          <div class="item-picker-controls">
            <input id="item-picker-search" type="search" class="input-field" placeholder="${escapeHtml(t('gear.pickerSearch'))}" />
            <select id="item-picker-rarity" class="input-field input-field--sm">
              <option value="all">${escapeHtml(t('gear.pickerAll', { n: allItems.length }))}</option>
              <option value="unique">${escapeHtml(t('gear.pickerUnique', { n: allItems.filter((x) => x.rarity === 'unique').length }))}</option>
              <option value="base">${escapeHtml(t('gear.pickerBase', { n: allItems.filter((x) => x.rarity !== 'unique').length }))}</option>
            </select>
            <select id="item-picker-class" class="input-field input-field--sm">
              <option value="all">${escapeHtml(t('gear.pickerAllTypes'))}</option>
              ${classOptions.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div id="item-picker-count" class="muted-note"></div>
          <div id="item-picker-list" class="item-picker-list"></div>
          <div class="item-picker-footer">
            ${!isBlankMode ? `<button type="button" class="btn btn--ghost btn--sm" id="item-picker-default">${escapeHtml(t('common.default'))}</button>` : ''}
            <button type="button" class="btn btn--danger-ghost btn--sm" id="item-picker-clear">${escapeHtml(t('common.clearSlot'))}</button>
          </div>
        </div>
      `;

      window.POE2.openModal(t('gear.pickerTitle', { slot: slotLabel }), bodyHtml, (modalBody) => {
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
            const clsName = isEn ? (it.itemClassEn || it.itemClassRu) : (it.itemClassRu || it.itemClassEn);
            if (clsVal !== 'all' && clsName !== clsVal) return false;
            if (!q) return true;
            const hay = `${it.nameRu || ''} ${it.nameEn || ''} ${it.baseRu || ''} ${it.baseEn || ''} ${it.itemClassRu || ''} ${it.itemClassEn || ''} ${it.implicitRu || ''} ${(it.uniqueModsRu || []).join(' ')}`.toLowerCase();
            return hay.includes(q);
          });

          const shown = matched.slice(0, 80);
          countEl.textContent = matched.length > shown.length
            ? t('gear.pickerShown', { shown: shown.length, total: matched.length })
            : t('gear.pickerFound', { n: matched.length });

          if (!shown.length) {
            listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('gear.pickerEmpty'))}</div>`;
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

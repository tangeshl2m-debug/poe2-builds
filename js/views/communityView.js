(function () {
  'use strict';

  window.POE2 = window.POE2 || {};

  const AVAILABLE_TAGS = [
    'Авторский',
    'Лёгкий старт',
    'Боссы',
    'Карты',
    'Эндгейм',
    'Дешёвый',
    'Хардкор',
    'Танк'
  ];

  const viewState = {
    studioTab: 'basic', // 'basic' | 'skills' | 'gear' | 'guide'
    studioGearTier: 'endgame', // 'budget' | 'mid' | 'endgame'
    studioIsPublic: true,
    feedScope: 'all', // 'all' | 'mine' | 'saved'
    classFilter: 'all',
    searchQuery: '',
    sortBy: 'newest', // 'newest' | 'likes'
    builds: [],
    loading: false,
    loadedOnce: false,
    dirty: true,
    error: '',
    lastShareUrl: ''
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('ru-RU');
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (_) {
      return '';
    }
  }

  function getClassMeta(classId) {
    return (window.POE2.CLASSES || []).find((c) => c.id === classId) || (window.POE2.CLASSES || [])[0];
  }

  function getAscMeta(cls, ascId) {
    if (!cls || !Array.isArray(cls.ascendancies)) return { id: '', nameRu: '', nameEn: '' };
    return cls.ascendancies.find((a) => a.id === ascId) || cls.ascendancies[0];
  }

  async function copyTextSafe(text) {
    try {
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  async function refreshBuilds(force) {
    const service = window.POE2.CommunityService;
    if (!service) return;
    if (viewState.loading && !force) return;

    viewState.loading = true;
    viewState.error = '';
    try {
      viewState.builds = await service.listBuilds({ includeMyDrafts: true });
      viewState.loadedOnce = true;
      viewState.dirty = false;
    } catch (err) {
      viewState.error = err && err.message ? err.message : 'Не удалось загрузить билды';
    } finally {
      viewState.loading = false;
    }
  }

  function openAuthModal(initialTab) {
    const service = window.POE2.CommunityService;
    let activeAuthTab = initialTab || 'signin';

    const renderBody = () => {
      const isCloud = service && service.getMode() === 'supabase';
      const modeLabel = isCloud ? 'Supabase Cloud Auth' : 'Локальный профиль браузера';
      const modeHint = isCloud
        ? 'Регистрация и вход через ваш подключённый проект Supabase (подтверждение по почте, облачное хранение).'
        : 'Бэкенд Supabase ещё не подключён — аккаунт и билды сохраняются локально в браузере. Для облачной базы нажмите «Настроить Supabase».';

      return `
        <div class="auth-modal">
          <div class="auth-mode-banner">
            <div>
              <strong>${isEnMode() ? 'Mode:' : 'Режим:'} ${escapeHtml(modeLabel)}</strong>
              <p class="muted-note">${escapeHtml(modeHint)}</p>
            </div>
            <button type="button" class="btn btn--ghost btn--sm" id="auth-open-supa-cfg">${escapeHtml(tr('community.setupSupa'))}</button>
          </div>

          <div class="auth-tabs" role="tablist">
            <button type="button" class="auth-tab ${activeAuthTab === 'signin' ? 'is-active' : ''}" data-auth-tab="signin">${escapeHtml(tr('community.authTabIn'))}</button>
            <button type="button" class="auth-tab ${activeAuthTab === 'signup' ? 'is-active' : ''}" data-auth-tab="signup">${escapeHtml(tr('community.authTabUp'))}</button>
            <button type="button" class="auth-tab ${activeAuthTab === 'reset' ? 'is-active' : ''}" data-auth-tab="reset">${escapeHtml(tr('community.authTabReset'))}</button>
          </div>

          <div id="auth-feedback" class="auth-feedback" hidden></div>

          <form id="auth-form" class="auth-form" novalidate>
            <div class="form-field">
              <label for="auth-email">${escapeHtml(tr('community.emailLabel'))}</label>
              <input id="auth-email" type="email" class="input-field" placeholder="exile@example.com" autocomplete="email" required />
            </div>

            ${activeAuthTab === 'signup' ? `
              <div class="form-field">
                <label for="auth-nickname">${escapeHtml(tr('community.nickLabel'))}</label>
                <input id="auth-nickname" type="text" class="input-field" placeholder="DeadeyePro" maxlength="40" required />
              </div>
            ` : ''}

            ${activeAuthTab !== 'reset' ? `
              <div class="form-field">
                <label for="auth-password">${escapeHtml(tr('community.passLabel'))} ${activeAuthTab === 'signup' ? escapeHtml(tr('community.passHint')) : ''}</label>
                <input id="auth-password" type="password" class="input-field" placeholder="••••••" autocomplete="${activeAuthTab === 'signup' ? 'new-password' : 'current-password'}" required />
              </div>
            ` : ''}

            ${activeAuthTab === 'signup' ? `
              <div class="form-field">
                <label for="auth-password-confirm">${escapeHtml(tr('community.passConfirm'))}</label>
                <input id="auth-password-confirm" type="password" class="input-field" placeholder="••••••" autocomplete="new-password" required />
              </div>
            ` : ''}

            <div class="auth-form__actions">
              <button type="submit" class="btn btn--primary" id="auth-submit-btn">
                ${escapeHtml(activeAuthTab === 'signin' ? tr('community.submitIn') : activeAuthTab === 'signup' ? tr('community.submitUp') : tr('community.submitReset'))}
              </button>
              <button type="button" class="btn btn--ghost" id="auth-cancel-btn">${escapeHtml(tr('common.cancel'))}</button>
            </div>
          </form>
        </div>
      `;
    };

    const mountEvents = (bodyEl) => {
      bodyEl.querySelectorAll('[data-auth-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeAuthTab = btn.dataset.authTab;
          bodyEl.innerHTML = renderBody();
          mountEvents(bodyEl);
        });
      });

      const supaBtn = bodyEl.querySelector('#auth-open-supa-cfg');
      if (supaBtn) {
        supaBtn.addEventListener('click', () => openSupabaseConfigModal());
      }

      const cancelBtn = bodyEl.querySelector('#auth-cancel-btn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => window.POE2.closeModal());
      }

      const form = bodyEl.querySelector('#auth-form');
      const feedback = bodyEl.querySelector('#auth-feedback');
      const submitBtn = bodyEl.querySelector('#auth-submit-btn');

      const showFeedback = (msg, isSuccess) => {
        feedback.hidden = false;
        feedback.className = 'auth-feedback ' + (isSuccess ? 'is-success' : 'is-error');
        feedback.textContent = msg;
      };

      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const email = (bodyEl.querySelector('#auth-email') || {}).value || '';
          const password = (bodyEl.querySelector('#auth-password') || {}).value || '';
          const passwordConfirm = (bodyEl.querySelector('#auth-password-confirm') || {}).value || '';
          const nickname = (bodyEl.querySelector('#auth-nickname') || {}).value || '';

          if (activeAuthTab === 'signup' && password !== passwordConfirm) {
            showFeedback('Пароли не совпадают', false);
            return;
          }

          submitBtn.disabled = true;
          try {
            if (activeAuthTab === 'signin') {
              const user = await service.signIn(email, password);
              window.POE2.closeModal();
              window.POE2.showToast(`Добро пожаловать, ${user.displayName}!`);
            } else if (activeAuthTab === 'signup') {
              const res = await service.signUp(email, password, nickname);
              if (res.needsEmailConfirmation) {
                showFeedback('Аккаунт создан! Подтвердите почту по ссылке из письма, затем войдите.', true);
              } else {
                window.POE2.closeModal();
                window.POE2.showToast(`Регистрация успешна! Вы вошли как ${res.user.displayName}`);
              }
            } else {
              const res = await service.resetPassword(email);
              showFeedback(res.message, true);
            }
          } catch (err) {
            showFeedback(err && err.message ? err.message : 'Ошибка авторизации', false);
          } finally {
            submitBtn.disabled = false;
          }
        });
      }
    };

    window.POE2.openModal('Аккаунт игрока (Email)', renderBody(), mountEvents);
  }

  function openSupabaseConfigModal() {
    const service = window.POE2.CommunityService;
    const cfg = service ? service.getConfig() : { url: '', anonKey: '', hasOverride: false };

    const bodyHtml = `
      <div class="supa-config-modal">
        <p class="muted-note">
          Чтобы делиться билдами с другими игроками через общую облачную базу и отправлять реальные письма подтверждения,
          подключите бесплатный проект <strong>Supabase</strong>:
        </p>
        <ol class="supa-steps">
          <li>Создайте проект на <code>supabase.com</code> и откройте <strong>SQL Editor</strong>.</li>
          <li>Выполните SQL-скрипт из файла <code>supabase/schema.sql</code> в этом репозитории.</li>
          <li>В <strong>Project Settings → API</strong> скопируйте <strong>Project URL</strong> и <strong>anon public</strong> ключ.</li>
          <li>Вставьте их ниже (или в <code>js/config/supabaseConfig.js</code> перед деплоем).</li>
        </ol>

        <div id="supa-feedback" class="auth-feedback" hidden></div>

        <form id="supa-config-form" class="auth-form">
          <div class="form-field">
            <label for="supa-url">Supabase Project URL</label>
            <input id="supa-url" type="url" class="input-field" value="${escapeHtml(cfg.url)}" placeholder="https://xxxxxxxxxxxx.supabase.co" required />
          </div>
          <div class="form-field">
            <label for="supa-key">Anon Public Key</label>
            <textarea id="supa-key" class="input-field" rows="3" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." required>${escapeHtml(cfg.anonKey)}</textarea>
          </div>
          <div class="auth-form__actions">
            <button type="submit" class="btn btn--primary" id="supa-save-btn">Сохранить и подключить</button>
            <button type="button" class="btn btn--ghost" id="supa-reset-btn">Локальный режим</button>
            <button type="button" class="btn btn--ghost" id="supa-close-btn">Закрыть</button>
          </div>
        </form>
      </div>
    `;

    window.POE2.openModal('Подключение Supabase (Облако)', bodyHtml, (bodyEl) => {
      const form = bodyEl.querySelector('#supa-config-form');
      const feedback = bodyEl.querySelector('#supa-feedback');
      const showMsg = (msg, ok) => {
        feedback.hidden = false;
        feedback.className = 'auth-feedback ' + (ok ? 'is-success' : 'is-error');
        feedback.textContent = msg;
      };

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = bodyEl.querySelector('#supa-url').value;
        const key = bodyEl.querySelector('#supa-key').value;
        try {
          await service.saveRuntimeConfig(url, key);
          viewState.dirty = true;
          window.POE2.closeModal();
          window.POE2.showToast('Supabase подключён! Теперь можно войти или зарегистрироваться по email');
        } catch (err) {
          showMsg(err && err.message ? err.message : 'Ошибка конфигурации', false);
        }
      });

      bodyEl.querySelector('#supa-reset-btn').addEventListener('click', async () => {
        await service.clearRuntimeConfig();
        viewState.dirty = true;
        window.POE2.closeModal();
        window.POE2.showToast('Переключено в локальный режим браузера');
      });

      bodyEl.querySelector('#supa-close-btn').addEventListener('click', () => window.POE2.closeModal());
    });
  }

  function tr(key, vars) {
    return window.POE2.I18n ? window.POE2.I18n.t(key, vars) : key;
  }

  function isEnMode() {
    return window.POE2.Store && window.POE2.Store.getState && window.POE2.Store.getState().lang === 'en';
  }

  function renderTopBar(user, mode) {
    const isCloud = mode === 'supabase';
    return `
      <div class="community-topbar">
        <div class="community-account">
          ${user ? `
            <div class="community-avatar" aria-hidden="true">${escapeHtml((user.displayName || user.email || '?').charAt(0).toUpperCase())}</div>
            <div class="community-account__info">
              <div class="community-account__name">${escapeHtml(user.displayName)}</div>
              <div class="community-account__email">${escapeHtml(user.email)}</div>
            </div>
            <button type="button" class="btn btn--ghost btn--sm" id="cb-btn-signout">${escapeHtml(tr('community.signOut'))}</button>
          ` : `
            <div class="community-account__info">
              <div class="community-account__name">${escapeHtml(tr('community.guest'))}</div>
              <div class="community-account__email">${escapeHtml(tr('community.guestDesc'))}</div>
            </div>
            <button type="button" class="btn btn--primary btn--sm" id="cb-btn-signin">${escapeHtml(tr('community.signInEmail'))}</button>
            <button type="button" class="btn btn--secondary btn--sm" id="cb-btn-signup">${escapeHtml(tr('community.register'))}</button>
          `}
        </div>

        <div class="community-backend">
          <span class="backend-pill ${isCloud ? 'is-cloud' : 'is-local'}" title="${isCloud ? 'Supabase Cloud' : 'LocalStorage'}">
            <span class="backend-dot"></span>
            ${escapeHtml(isCloud ? tr('community.modeCloud') : tr('community.modeLocal'))}
          </span>
          <button type="button" class="btn btn--ghost btn--sm" id="cb-btn-supa-cfg">${escapeHtml(tr('community.setupSupa'))}</button>
          <button type="button" class="btn btn--ghost btn--sm" id="cb-btn-refresh">${escapeHtml(tr('common.refresh'))}</button>
        </div>
      </div>
    `;
  }

  function formatRotationLines(list) {
    if (!Array.isArray(list)) return '';
    return list.map((r) => {
      if (typeof r === 'string') return r;
      return `${r.skill || 'Шаг'}: ${r.detail || ''}`.trim();
    }).join('\n');
  }

  function parseRotationLines(text) {
    return String(text || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, i) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          return {
            step: i + 1,
            skill: line.slice(0, idx).trim(),
            detail: line.slice(idx + 1).trim()
          };
        }
        return { step: i + 1, skill: line, detail: '' };
      });
  }

  function renderStudioBasicTab(state, cls, classes, activeTags) {
    const en = isEnMode();
    const i18n = window.POE2.I18n;
    return `
      <div class="form-row">
        <div class="form-field form-field--grow">
          <label for="cb-title">${escapeHtml(tr('community.titleLabel'))}</label>
          <input id="cb-title" type="text" class="input-field" maxlength="120" value="${escapeHtml(state.title)}" placeholder="${en ? 'e.g. Lightning Arrow Deadeye' : 'Например: Грозовой Охотник через Молнию'}" />
        </div>
        <div class="form-field form-field--grow">
          <label for="cb-subtitle">${escapeHtml(tr('community.subtitleLabel'))}</label>
          <input id="cb-subtitle" type="text" class="input-field" maxlength="180" value="${escapeHtml(state.subtitle || '')}" placeholder="${en ? 'e.g. Fast map clear' : 'Например: Lightning Arrow · Быстрая зачистка карт'}" />
        </div>
      </div>

      <div class="form-row">
        <div class="form-field">
          <label for="cb-class">${escapeHtml(tr('community.classLabel'))}</label>
          <select id="cb-class" class="input-field">
            ${classes.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === state.classId ? 'selected' : ''}>${escapeHtml(en ? `${c.nameEn} (${c.nameRu})` : `${c.nameRu} (${c.nameEn})`)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label for="cb-asc">${escapeHtml(tr('community.ascLabel'))}</label>
          <select id="cb-asc" class="input-field">
            ${(cls.ascendancies || []).map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === state.ascendancyId ? 'selected' : ''}>${escapeHtml(en ? a.nameEn : a.nameRu)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="form-field">
        <label>${escapeHtml(tr('community.tagsLabel'))}</label>
        <div class="tag-toggle-list" id="cb-tags-list">
          ${AVAILABLE_TAGS.map((tag) => {
            const active = activeTags.includes(tag);
            const label = i18n ? i18n.tagLabel(tag) : tag;
            return `<button type="button" class="tag-toggle-chip ${active ? 'is-selected' : ''}" data-studio-tag="${escapeHtml(tag)}">${escapeHtml(label)}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="form-field">
        <label for="cb-description">${escapeHtml(tr('community.descLabel'))}</label>
        <textarea id="cb-description" class="input-field" rows="3" maxlength="4000" placeholder="Главная идея сборки, стиль игры и ключевые особенности...">${escapeHtml(state.description || '')}</textarea>
      </div>
    `;
  }

  function renderStudioSkillsTab(state, stats, gemLookup) {
    const activeSkills = (state.skills && Array.isArray(state.skills.active)) ? state.skills.active : [];
    const spiritGems = (state.skills && Array.isArray(state.skills.spiritGems)) ? state.skills.spiritGems : [];
    const renderIcon = window.POE2.renderGemIcon || (() => '');

    const activeCards = activeSkills.map((slot, idx) => {
      const mainGem = gemLookup[slot.gemId];
      const supports = Array.isArray(slot.supports) ? slot.supports : [];
      const supButtons = [];
      for (let i = 0; i < 5; i++) {
        const supId = supports[i];
        const supGem = supId ? gemLookup[supId] : null;
        if (supGem) {
          supButtons.push(`
            <button type="button" class="studio-sup-chip" data-studio-pick-support="active" data-skill-idx="${idx}" data-sup-idx="${i}" title="${escapeHtml(supGem.nameEn)}">
              ${renderIcon(supGem, 20)}
              <span>${escapeHtml(supGem.nameRu)}</span>
            </button>
          `);
        } else if (i === supports.length) {
          supButtons.push(`
            <button type="button" class="studio-sup-chip is-empty" data-studio-pick-support="active" data-skill-idx="${idx}" data-sup-idx="${i}">
              + Поддержка
            </button>
          `);
        }
      }
      return `
        <div class="studio-skill-card">
          <div class="studio-skill-card__head">
            <button type="button" class="studio-skill-main" data-studio-pick-active="${idx}">
              ${mainGem ? renderIcon(mainGem, 28) : ''}
              <span>
                <strong>${escapeHtml(mainGem ? mainGem.nameRu : 'Выберите скил')}</strong>
                <small>${escapeHtml(mainGem ? mainGem.nameEn : '')}</small>
              </span>
            </button>
            <div class="studio-skill-controls">
              <input type="text" class="input-field input-field--sm studio-role-input" data-studio-role="${idx}" value="${escapeHtml(slot.role || 'Умение')}" placeholder="Роль" />
              <select class="input-field input-field--sm" data-studio-ws="${idx}">
                <option value="I" ${(slot.weaponSet || 'I') === 'I' ? 'selected' : ''}>I</option>
                <option value="II" ${slot.weaponSet === 'II' ? 'selected' : ''}>II</option>
              </select>
              <button type="button" class="btn btn--danger-ghost btn--sm" data-studio-remove-active="${idx}">✕</button>
            </div>
          </div>
          <div class="studio-sup-row">${supButtons.join('')}</div>
        </div>
      `;
    }).join('');

    const spiritCards = spiritGems.map((slot, idx) => {
      const sGem = gemLookup[slot.gemId];
      const supports = Array.isArray(slot.supports) ? slot.supports : [];
      const supButtons = [];
      for (let i = 0; i < 3; i++) {
        const supId = supports[i];
        const supGem = supId ? gemLookup[supId] : null;
        if (supGem) {
          supButtons.push(`
            <button type="button" class="studio-sup-chip" data-studio-pick-support="spirit" data-skill-idx="${idx}" data-sup-idx="${i}">
              ${renderIcon(supGem, 20)}
              <span>${escapeHtml(supGem.nameRu)}</span>
            </button>
          `);
        } else if (i === supports.length) {
          supButtons.push(`
            <button type="button" class="studio-sup-chip is-empty" data-studio-pick-support="spirit" data-skill-idx="${idx}" data-sup-idx="${i}">
              + Поддержка
            </button>
          `);
        }
      }
      return `
        <div class="studio-skill-card studio-skill-card--spirit">
          <div class="studio-skill-card__head">
            <div class="studio-skill-main">
              ${sGem ? renderIcon(sGem, 26) : ''}
              <span>
                <strong>${escapeHtml(sGem ? sGem.nameRu : slot.gemId)}</strong>
                <small>${sGem && sGem.spiritCost ? `${sGem.spiritCost} Духа` : 'Аура / триггер'}</small>
              </span>
            </div>
            <button type="button" class="btn btn--danger-ghost btn--sm" data-studio-remove-spirit="${idx}">✕</button>
          </div>
          <div class="studio-sup-row">${supButtons.join('')}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="studio-skills-editor">
        <div class="studio-skills-toolbar">
          <span class="tag-chip">Дух: <strong>${stats.spiritUsed} / ${stats.spiritMax}</strong></span>
          <div class="studio-skills-toolbar__btns">
            <button type="button" class="btn btn--primary btn--sm" id="studio-btn-add-active">+ Добавить скил</button>
            <button type="button" class="btn btn--secondary btn--sm" id="studio-btn-add-spirit">+ Камень Духа</button>
          </div>
        </div>
        <div class="studio-skills-list">
          ${activeCards || '<div class="empty-state">Активных скилов пока нет. Нажмите «+ Добавить скил», чтобы собрать первую связку.</div>'}
        </div>
        ${spiritCards ? `<div class="studio-subhead">Ауры и камни Духа</div><div class="studio-skills-list">${spiritCards}</div>` : ''}
      </div>
    `;
  }

  function renderStudioGearTab(state) {
    const catalog = window.POE2.GearCatalog;
    const dbMeta = (window.POE2.ITEMS_DB && window.POE2.ITEMS_DB.meta) || null;
    const tKey = viewState.studioGearTier || state.gearTier || 'endgame';
    const resolved = catalog.resolveBuildEquipment(state, 1, tKey, false);
    const slotOrder = ['weapon', 'offhand', 'helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring1', 'ring2'];
    if (resolved.slots.ring3) slotOrder.push('ring3');
    slotOrder.push('lifeFlask', 'manaFlask', 'charm1', 'charm2', 'charm3');
    const en = isEnMode();

    const equippedCount = slotOrder.filter((sk) => {
      const sd = resolved.slots[sk];
      return sd && !sd.isEmpty && !sd.isLocked && !sd.isTwoHandGhost && sd.item;
    }).length;

    const slotCards = slotOrder.map((sk) => {
      const sd = resolved.slots[sk];
      if (!sd) return '';
      const item = sd.item;
      const isUnique = item && item.rarity === 'unique';
      const isEmptySlot = sd.isEmpty && !sd.isLocked && !sd.isTwoHandGhost;
      const title = sd.isLocked
        ? (en ? `Locked (${sd.lockBadgeRu || 'tier'})` : `Закрыто (${sd.lockBadgeRu || 'этап'})`)
        : sd.isTwoHandGhost
          ? (en ? 'Occupied (2H)' : 'Занято (2H оружие)')
          : isEmptySlot || !item
            ? tr('community.emptySlotHint')
            : (en ? (item.nameEn || item.nameRu) : (item.nameRu || item.nameEn));
      const sub = sd.isLocked
        ? (en ? 'Unlocks later' : 'Откроется позже')
        : sd.isTwoHandGhost
          ? (item ? (en ? (item.nameEn || item.nameRu) : (item.nameRu || item.nameEn)) : (en ? 'Two-Handed' : 'Двуручное'))
          : item
            ? (en ? (item.itemClassEn || item.itemClassRu || '') : (item.itemClassRu || item.itemClassEn || ''))
            : (en ? 'Pick from full PoE 2 DB' : 'Любой предмет из базы');
      return `
        <button type="button" class="studio-gear-slot ${isUnique ? 'is-unique' : ''} ${sd.isCustom ? 'is-custom' : ''} ${isEmptySlot ? 'is-empty-slot' : ''}" data-studio-pick-gear="${escapeHtml(sk)}" ${sd.isLocked || sd.isTwoHandGhost ? 'disabled' : ''}>
          <span class="studio-gear-slot__thumb">
            ${sd.isLocked ? '🔒' : item ? `<img src="${escapeHtml(item.iconImg)}" alt="${escapeHtml(title)}" loading="lazy" />` : '＋'}
          </span>
          <span class="studio-gear-slot__text">
            <span class="studio-gear-slot__label">${escapeHtml(en ? (sd.slotLabelEn || sd.slotLabelRu) : sd.slotLabelRu)}${sd.isCustom ? (en ? ' · Custom' : ' · Свой') : ''}</span>
            <strong class="studio-gear-slot__name">${escapeHtml(title)}</strong>
            <span class="studio-gear-slot__sub">${escapeHtml(sub)}</span>
          </span>
        </button>
      `;
    }).join('');

    return `
      <div class="studio-gear-editor">
        <div class="studio-gear-toolbar">
          <div class="feed-scope-tabs">
            <button type="button" class="filter-pill ${tKey === 'budget' ? 'is-active' : ''}" data-studio-gear-tier="budget">${escapeHtml(tr('gear.tier.budget'))}</button>
            <button type="button" class="filter-pill ${tKey === 'mid' ? 'is-active' : ''}" data-studio-gear-tier="mid">${escapeHtml(tr('gear.tier.mid'))}</button>
            <button type="button" class="filter-pill ${tKey === 'endgame' ? 'is-active' : ''}" data-studio-gear-tier="endgame">${escapeHtml(tr('gear.tier.endgame'))}</button>
            <span class="tag-chip">${equippedCount} / ${slotOrder.length}</span>
          </div>
          ${dbMeta ? `<span class="tag-chip" title="PathOfBuilding-PoE2 + PoE 2 Trade API">${en ? 'PoE 2 DB:' : 'База PoE 2:'} <strong>${dbMeta.totalCount}</strong> (${dbMeta.uniquesCount} ${en ? 'uniques' : 'уников'} · ${escapeHtml(dbMeta.updatedAt)})</span>` : ''}
        </div>
        <div class="studio-gear-grid">${slotCards}</div>
      </div>
    `;
  }

  function renderStudioGuideTab(state) {
    const rotClearText = formatRotationLines(state.rotation && state.rotation.clear);
    const rotBossText = formatRotationLines(state.rotation && state.rotation.boss);
    const prosText = Array.isArray(state.pros) ? state.pros.join('\n') : '';
    const consText = Array.isArray(state.cons) ? state.cons.join('\n') : '';

    return `
      <div class="studio-guide-editor">
        <div class="form-row">
          <div class="form-field">
            <label for="cb-rot-clear">${escapeHtml(tr('community.rotClearLabel'))}</label>
            <textarea id="cb-rot-clear" class="input-field" rows="4" placeholder="Lightning Arrow: ...">${escapeHtml(rotClearText)}</textarea>
          </div>
          <div class="form-field">
            <label for="cb-rot-boss">${escapeHtml(tr('community.rotBossLabel'))}</label>
            <textarea id="cb-rot-boss" class="input-field" rows="4" placeholder="Lightning Rod: ...">${escapeHtml(rotBossText)}</textarea>
          </div>
        </div>
        <div class="form-row">
          <div class="form-field">
            <label for="cb-pros">${escapeHtml(tr('community.prosLabel'))}</label>
            <textarea id="cb-pros" class="input-field" rows="3">${escapeHtml(prosText)}</textarea>
          </div>
          <div class="form-field">
            <label for="cb-cons">${escapeHtml(tr('community.consLabel'))}</label>
            <textarea id="cb-cons" class="input-field" rows="3">${escapeHtml(consText)}</textarea>
          </div>
        </div>
        <div class="form-field">
          <label for="cb-leveling">${escapeHtml(tr('community.levelingLabel'))}</label>
          <textarea id="cb-leveling" class="input-field" rows="4">${escapeHtml(state.levelingNotes || '')}</textarea>
        </div>
        <div>
          <button type="button" class="btn btn--secondary btn--sm" id="cb-btn-apply-guide">${escapeHtml(tr('community.applyGuide'))}</button>
        </div>
      </div>
    `;
  }

  function renderStudio(state, stats, cls, asc, user) {
    const classes = window.POE2.CLASSES || [];
    const activeTags = Array.isArray(state.tags) ? state.tags : [];
    const activeSkills = (state.skills && Array.isArray(state.skills.active)) ? state.skills.active : [];
    const spiritGems = (state.skills && Array.isArray(state.skills.spiritGems)) ? state.skills.spiritGems : [];
    const gemLookup = window.POE2.GemLookup || {};
    const isEditingExisting = Boolean(state.editingCommunityId);
    const tab = viewState.studioTab || 'basic';

    const customGearCount = ['budget', 'mid', 'endgame'].reduce((acc, tk) => {
      const m = state.customEquipment && state.customEquipment[tk];
      return acc + (m ? Object.keys(m).length : 0);
    }, 0);

    const skillPills = activeSkills.slice(0, 4).map((slot) => {
      const g = gemLookup[slot.gemId];
      if (!g) return '';
      return `<span class="studio-skill-chip">${escapeHtml(isEnMode() ? (g.nameEn || g.nameRu) : g.nameRu)}</span>`;
    }).join('');

    let tabBody = '';
    if (tab === 'tree') tabBody = `<div id="studio-tree-host" class="studio-tree-host"></div>`;
    else if (tab === 'skills') tabBody = renderStudioSkillsTab(state, stats, gemLookup);
    else if (tab === 'gear') tabBody = renderStudioGearTab(state);
    else if (tab === 'guide') tabBody = renderStudioGuideTab(state);
    else tabBody = renderStudioBasicTab(state, cls, classes, activeTags);

    const en = isEnMode();
    return `
      <section class="builder-studio" aria-label="${escapeHtml(tr('community.studioTitle'))}">
        <div class="builder-studio__header">
          <div>
            <h2>${escapeHtml(tr('community.studioTitle'))}</h2>
            <p>${escapeHtml(tr('community.studioIsolatedNote'))}</p>
          </div>
          <div class="builder-studio__quick">
            <button type="button" class="btn btn--secondary btn--sm" id="cb-btn-new-blank">${escapeHtml(tr('community.newBlank'))}</button>
            <button type="button" class="btn btn--ghost btn--sm" id="cb-btn-import-current">${escapeHtml(tr('community.importCurrent'))}</button>
            ${isEditingExisting ? `<button type="button" class="btn btn--ghost btn--sm" id="cb-btn-detach-edit">${escapeHtml(tr('community.saveAsNew'))}</button>` : ''}
          </div>
        </div>

        ${isEditingExisting ? `
          <div class="studio-edit-notice">
            <span>${en ? 'Editing community build' : 'Редактируется публикация сообщества'} (ID: <code>${escapeHtml(state.editingCommunityId.slice(0, 14))}…</code>).</span>
          </div>
        ` : ''}

        <div class="studio-subtabs" role="tablist">
          <button type="button" class="filter-pill ${tab === 'basic' ? 'is-active' : ''}" data-studio-tab="basic">${escapeHtml(tr('community.tab.basic'))}</button>
          <button type="button" class="filter-pill ${tab === 'tree' ? 'is-active' : ''}" data-studio-tab="tree">${escapeHtml(tr('community.tab.tree'))} (${Math.max(0, state.allocatedNodes.length - 1)})</button>
          <button type="button" class="filter-pill ${tab === 'skills' ? 'is-active' : ''}" data-studio-tab="skills">${escapeHtml(tr('community.tab.skills'))} (${activeSkills.length}${spiritGems.length ? `+${spiritGems.length}` : ''})</button>
          <button type="button" class="filter-pill ${tab === 'gear' ? 'is-active' : ''}" data-studio-tab="gear">${escapeHtml(tr('community.tab.gear'))}${customGearCount ? ` · ${customGearCount}` : ''}</button>
          <button type="button" class="filter-pill ${tab === 'guide' ? 'is-active' : ''}" data-studio-tab="guide">${escapeHtml(tr('community.tab.guide'))}</button>
        </div>

        <div class="builder-studio__grid ${tab === 'tree' ? 'builder-studio__grid--wide' : ''}">
          <div class="builder-studio__form">
            ${tabBody}

            <label class="checkbox-row">
              <input id="cb-public" type="checkbox" ${viewState.studioIsPublic ? 'checked' : ''} />
              <span>${escapeHtml(tr('community.publicCheck'))}</span>
            </label>

            <div class="studio-actions">
              <button type="button" class="btn btn--primary" id="cb-btn-publish">
                ${escapeHtml(isEditingExisting ? tr('community.saveChanges') : (user ? tr('community.publish') : tr('community.loginAndPublish')))}
              </button>
              <button type="button" class="btn btn--secondary" id="cb-btn-copy-share">${escapeHtml(tr('community.copyShare'))}</button>
              <button type="button" class="btn btn--ghost" id="cb-btn-save-local">${escapeHtml(tr('community.saveBrowser'))}</button>
            </div>

            ${viewState.lastShareUrl ? `
              <div class="share-url-preview">
                <label for="cb-last-share-url">${escapeHtml(tr('community.sharePreview'))}</label>
                <input id="cb-last-share-url" type="text" class="input-field" readonly value="${escapeHtml(viewState.lastShareUrl)}" />
              </div>
            ` : ''}
          </div>

          <aside class="builder-studio__summary">
            <div class="studio-class-card">
              <span class="class-crest" aria-hidden="true">${cls.iconSvg || ''}</span>
              <div>
                <div class="studio-class-card__title">${escapeHtml(en ? cls.nameEn : cls.nameRu)}</div>
                <div class="studio-class-card__asc">${escapeHtml(en ? asc.nameEn : asc.nameRu)}</div>
              </div>
            </div>

            <div class="studio-stats-grid">
              <div class="studio-stat">
                <span>${escapeHtml(tr('community.statNodes'))}</span>
                <strong>${state.allocatedNodes.length}</strong>
              </div>
              <div class="studio-stat">
                <span>${escapeHtml(tr('community.statSkills'))}</span>
                <strong>${activeSkills.length}</strong>
              </div>
              <div class="studio-stat">
                <span>EHP</span>
                <strong>${formatNumber(stats.ehp)}</strong>
              </div>
              <div class="studio-stat">
                <span>${escapeHtml(tr('community.statDps'))}</span>
                <strong>${formatNumber(stats.dps)}</strong>
              </div>
            </div>

            ${skillPills ? `<div class="studio-skills-preview">${skillPills}</div>` : `<p class="muted-note">${isEnMode() ? 'No active gems selected yet — add them in Skills & Links.' : 'Пока нет выбранных активных камней — добавьте их на вкладке «Скилы и связки».'}</p>`}

            <div class="studio-jump-links">
              <button type="button" class="btn btn--ghost btn--sm" data-jump-tab="tree">${escapeHtml(tr('community.jumpTree'))}</button>
              <button type="button" class="btn btn--ghost btn--sm" data-jump-tab="skills">${escapeHtml(tr('community.jumpSkills'))}</button>
              <button type="button" class="btn btn--ghost btn--sm" data-jump-tab="guide">${escapeHtml(tr('community.jumpGuide'))}</button>
            </div>
          </aside>
        </div>
      </section>
    `;
  }

  function renderCommunityCard(b, currentUser) {
    const cls = getClassMeta(b.classId);
    const asc = getAscMeta(cls, b.ascendancyId);
    const isOwner = Boolean(currentUser && b.authorId === currentUser.id);
    const nodesCount = b.payload && Array.isArray(b.payload.allocatedNodes) ? b.payload.allocatedNodes.length : 0;
    const skillsCount = b.payload && b.payload.skills && Array.isArray(b.payload.skills.active) ? b.payload.skills.active.length : 0;
    const tagsHtml = (b.tags || []).slice(0, 4).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');

    return `
      <article class="build-card community-card" data-community-id="${escapeHtml(b.id)}">
        <div class="build-card__top">
          <div class="build-card__class">
            <span class="class-crest class-crest--sm" aria-hidden="true">${cls.iconSvg || ''}</span>
            <span>${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)}</span>
          </div>
          <div class="community-card__badges">
            ${!b.isPublic ? `<span class="badge badge--draft">Черновик</span>` : ''}
            <button type="button" class="like-btn ${b.likedByMe ? 'is-liked' : ''}" data-action="like" data-id="${escapeHtml(b.id)}" title="Поблагодарить автора">
              ♥ <span>${formatNumber(b.likesCount)}</span>
            </button>
          </div>
        </div>

        <h3 class="build-card__title">${escapeHtml(b.title)}</h3>
        ${b.subtitle ? `<p class="build-card__subtitle">${escapeHtml(b.subtitle)}</p>` : ''}

        <div class="community-card__meta">
          <span>Автор: <strong>${escapeHtml(b.authorName)}</strong></span>
          <span>${formatDate(b.createdAt)}</span>
        </div>

        ${b.description ? `<p class="community-card__desc">${escapeHtml(b.description.slice(0, 160))}${b.description.length > 160 ? '…' : ''}</p>` : ''}

        <div class="build-card__tags">
          ${tagsHtml}
          <span class="tag-chip">Узлов: ${nodesCount}</span>
          <span class="tag-chip">Скилов: ${skillsCount}</span>
        </div>

        <div class="community-card__actions">
          <button type="button" class="btn btn--primary btn--sm" data-action="open-tree" data-id="${escapeHtml(b.id)}">Открыть билд</button>
          <button type="button" class="btn btn--secondary btn--sm" data-action="share" data-id="${escapeHtml(b.id)}">Поделиться</button>
          ${isOwner ? `
            <button type="button" class="btn btn--ghost btn--sm" data-action="edit" data-id="${escapeHtml(b.id)}">Редакт.</button>
            <button type="button" class="btn btn--danger-ghost btn--sm" data-action="delete" data-id="${escapeHtml(b.id)}">Удалить</button>
          ` : ''}
        </div>
      </article>
    `;
  }

  function renderSavedCard(saved) {
    const cls = getClassMeta(saved.classId);
    const asc = getAscMeta(cls, saved.ascendancyId);
    return `
      <article class="build-card community-card">
        <div class="build-card__top">
          <div class="build-card__class">
            <span class="class-crest class-crest--sm" aria-hidden="true">${cls.iconSvg || ''}</span>
            <span>${escapeHtml(cls.nameRu)} · ${escapeHtml(asc.nameRu)}</span>
          </div>
          <span class="badge">Локально</span>
        </div>
        <h3 class="build-card__title">${escapeHtml(saved.title)}</h3>
        <div class="community-card__meta">
          <span>Сохранён: ${formatDate(saved.updatedAt)}</span>
          <span>Узлов: ${(saved.allocatedNodes || []).length}</span>
        </div>
        <div class="community-card__actions">
          <button type="button" class="btn btn--primary btn--sm" data-saved-action="load" data-id="${escapeHtml(saved.id)}">Загрузить</button>
          <button type="button" class="btn btn--secondary btn--sm" data-saved-action="studio" data-id="${escapeHtml(saved.id)}">В студию</button>
          <button type="button" class="btn btn--danger-ghost btn--sm" data-saved-action="delete" data-id="${escapeHtml(saved.id)}">Удалить</button>
        </div>
      </article>
    `;
  }

  function renderFeed(state, user) {
    const classes = window.POE2.CLASSES || [];
    const q = viewState.searchQuery.trim().toLowerCase();

    let listHtml = '';
    if (viewState.feedScope === 'saved') {
      const savedList = (state.savedBuilds || []).filter((b) => {
        if (viewState.classFilter !== 'all' && b.classId !== viewState.classFilter) return false;
        if (q && !String(b.title || '').toLowerCase().includes(q)) return false;
        return true;
      });
      listHtml = savedList.length
        ? `<div class="builds-grid">${savedList.map(renderSavedCard).join('')}</div>`
        : `<div class="empty-state">Нет сохранённых билдов. Нажмите «Сохранить в браузере» в студии или «Сохранить» в верхней панели.</div>`;
    } else {
      let filtered = viewState.builds.slice();
      if (viewState.feedScope === 'mine') {
        filtered = user ? filtered.filter((b) => b.authorId === user.id) : [];
      } else {
        filtered = filtered.filter((b) => b.isPublic || (user && b.authorId === user.id));
      }
      if (viewState.classFilter !== 'all') {
        filtered = filtered.filter((b) => b.classId === viewState.classFilter);
      }
      if (q) {
        filtered = filtered.filter((b) =>
          (b.title || '').toLowerCase().includes(q)
          || (b.subtitle || '').toLowerCase().includes(q)
          || (b.authorName || '').toLowerCase().includes(q)
        );
      }
      if (viewState.sortBy === 'likes') {
        filtered.sort((a, b) => (b.likesCount - a.likesCount) || (new Date(b.createdAt) - new Date(a.createdAt)));
      } else {
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      if (viewState.error) {
        listHtml = `<div class="empty-state">${escapeHtml(viewState.error)}</div>`;
      } else if (viewState.loading && !viewState.loadedOnce) {
        listHtml = `<div class="empty-state">${isEnMode() ? 'Loading community builds…' : 'Загрузка ленты билдов…'}</div>`;
      } else if (viewState.feedScope === 'mine' && !user) {
        listHtml = `<div class="empty-state">${isEnMode() ? 'Sign in by email to view your published builds and drafts.' : 'Войдите по email, чтобы видеть свои опубликованные билды и черновики.'}</div>`;
      } else if (!filtered.length) {
        listHtml = `<div class="empty-state">${isEnMode() ? 'No builds here yet. Create yours in the studio above and click Publish Build!' : 'Здесь пока нет подходящих билдов. Создайте свой в конструкторе выше и нажмите «Опубликовать билд»!'}</div>`;
      } else {
        listHtml = `<div class="builds-grid">${filtered.map((b) => renderCommunityCard(b, user)).join('')}</div>`;
      }
    }

    return `
      <section class="community-feed" aria-label="Лента пользовательских билдов">
        <div class="community-feed__toolbar">
          <div class="feed-scope-tabs" role="tablist">
            <button type="button" class="filter-pill ${viewState.feedScope === 'all' ? 'is-active' : ''}" data-feed-scope="all">${escapeHtml(tr('community.scope.all', { n: viewState.builds.filter((b) => b.isPublic).length }))}</button>
            <button type="button" class="filter-pill ${viewState.feedScope === 'mine' ? 'is-active' : ''}" data-feed-scope="mine">${escapeHtml(tr('community.scope.mine', { n: user ? viewState.builds.filter((b) => b.authorId === user.id).length : 0 }))}</button>
            <button type="button" class="filter-pill ${viewState.feedScope === 'saved' ? 'is-active' : ''}" data-feed-scope="saved">${escapeHtml(tr('community.scope.saved', { n: (state.savedBuilds || []).length }))}</button>
          </div>

          <div class="feed-filters">
            <input id="community-search" type="search" class="input-field input-field--sm" value="${escapeHtml(viewState.searchQuery)}" placeholder="${escapeHtml(tr('community.searchPh'))}" />
            <select id="community-class-filter" class="input-field input-field--sm">
              <option value="all" ${viewState.classFilter === 'all' ? 'selected' : ''}>${escapeHtml(tr('common.allClasses'))}</option>
              ${classes.map((c) => `<option value="${escapeHtml(c.id)}" ${viewState.classFilter === c.id ? 'selected' : ''}>${escapeHtml(isEnMode() ? c.nameEn : c.nameRu)}</option>`).join('')}
            </select>
            <select id="community-sort" class="input-field input-field--sm">
              <option value="newest" ${viewState.sortBy === 'newest' ? 'selected' : ''}>${escapeHtml(tr('community.sortNewest'))}</option>
              <option value="likes" ${viewState.sortBy === 'likes' ? 'selected' : ''}>${escapeHtml(tr('community.sortLikes'))}</option>
            </select>
          </div>
        </div>

        ${listHtml}
      </section>
    `;
  }

  function syncDraftFormToStore(container, studioStore) {
    const cur = studioStore.getState();

    // Sync Basic tab fields if mounted
    const titleEl = container.querySelector('#cb-title');
    const subEl = container.querySelector('#cb-subtitle');
    const descEl = container.querySelector('#cb-description');
    if (titleEl && subEl && descEl) {
      const selectedTags = [];
      container.querySelectorAll('[data-studio-tag].is-selected').forEach((btn) => {
        selectedTags.push(btn.dataset.studioTag);
      });
      const nextTitle = titleEl.value.trim();
      const nextSub = subEl.value.trim();
      const nextDesc = descEl.value;
      if (
        nextTitle !== cur.title
        || nextSub !== (cur.subtitle || '')
        || nextDesc !== (cur.description || '')
        || JSON.stringify(selectedTags) !== JSON.stringify(cur.tags || [])
      ) {
        studioStore.setMeta({
          title: nextTitle,
          subtitle: nextSub,
          description: nextDesc,
          tags: selectedTags
        });
      }
    }

    // Sync Public checkbox if mounted
    const pubEl = container.querySelector('#cb-public');
    if (pubEl) viewState.studioIsPublic = Boolean(pubEl.checked);

    // Sync Guide tab fields if mounted
    const rotClearEl = container.querySelector('#cb-rot-clear');
    const rotBossEl = container.querySelector('#cb-rot-boss');
    const prosEl = container.querySelector('#cb-pros');
    const consEl = container.querySelector('#cb-cons');
    const levEl = container.querySelector('#cb-leveling');
    if (rotClearEl && rotBossEl && prosEl && consEl && levEl) {
      const nextClear = parseRotationLines(rotClearEl.value);
      const nextBoss = parseRotationLines(rotBossEl.value);
      const nextPros = prosEl.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const nextCons = consEl.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const nextLev = levEl.value;
      const curClear = (cur.rotation && cur.rotation.clear) || [];
      const curBoss = (cur.rotation && cur.rotation.boss) || [];
      if (
        JSON.stringify(nextClear) !== JSON.stringify(curClear)
        || JSON.stringify(nextBoss) !== JSON.stringify(curBoss)
        || JSON.stringify(nextPros) !== JSON.stringify(cur.pros || [])
        || JSON.stringify(nextCons) !== JSON.stringify(cur.cons || [])
        || nextLev !== (cur.levelingNotes || '')
      ) {
        studioStore.setGuideContent({
          rotation: { clear: nextClear, boss: nextBoss },
          pros: nextPros,
          cons: nextCons,
          levelingNotes: nextLev
        });
      }
    }
  }

  window.POE2.CommunityView = {
    openAuthModal,
    openSupabaseConfigModal,
    markDirty() {
      viewState.dirty = true;
    },

    render(container, storeArg) {
      const mainStore = storeArg || window.POE2.Store;
      const studioStore = window.POE2.StudioStore || mainStore;
      const service = window.POE2.CommunityService;
      const mainState = mainStore.getState();
      const studioState = studioStore.getState();
      const user = service ? service.getUser() : null;
      const mode = service ? service.getMode() : 'local';
      const cls = studioStore.getCurrentClass();
      const asc = studioStore.getCurrentAscendancy();
      const stats = studioStore.getComputedStats();

      if (service && (!viewState.loadedOnce || viewState.dirty) && !viewState.loading) {
        refreshBuilds(false).then(() => {
          if (mainStore.getState().activeTab === 'community') {
            window.POE2.CommunityView.render(container, mainStore);
          }
        });
      }

      container.innerHTML = `
        <div class="community-page">
          ${renderTopBar(user, mode)}
          ${renderStudio(studioState, stats, cls, asc, user)}
          ${renderFeed(mainState, user)}
        </div>
      `;

      // Mount embedded isolated Passive Tree if Tree sub-tab is active
      if (viewState.studioTab === 'tree') {
        const treeHost = container.querySelector('#studio-tree-host');
        if (treeHost && window.POE2.TreeView) {
          window.POE2.TreeView.render(treeHost, studioStore);
        }
      }

      // Top bar events
      const signInBtn = container.querySelector('#cb-btn-signin');
      if (signInBtn) signInBtn.addEventListener('click', () => openAuthModal('signin'));

      const signUpBtn = container.querySelector('#cb-btn-signup');
      if (signUpBtn) signUpBtn.addEventListener('click', () => openAuthModal('signup'));

      const signOutBtn = container.querySelector('#cb-btn-signout');
      if (signOutBtn) {
        signOutBtn.addEventListener('click', async () => {
          await service.signOut();
          viewState.dirty = true;
          window.POE2.showToast('Вы вышли из аккаунта');
        });
      }

      const supaBtn = container.querySelector('#cb-btn-supa-cfg');
      if (supaBtn) supaBtn.addEventListener('click', () => openSupabaseConfigModal());

      const refreshBtn = container.querySelector('#cb-btn-refresh');
      if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
          await refreshBuilds(true);
          window.POE2.CommunityView.render(container, store);
          window.POE2.showToast('Лента обновлена');
        });
      }

      // Studio sub-tab switcher
      container.querySelectorAll('[data-studio-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncDraftFormToStore(container, studioStore);
          viewState.studioTab = btn.dataset.studioTab;
          window.POE2.CommunityView.render(container, mainStore);
        });
      });

      const pubCheckbox = container.querySelector('#cb-public');
      if (pubCheckbox) {
        pubCheckbox.addEventListener('change', () => {
          viewState.studioIsPublic = Boolean(pubCheckbox.checked);
          studioStore.setMeta({ isPublic: Boolean(pubCheckbox.checked) });
        });
      }

      // Studio Skills & Links controls (isolated to studioStore)
      container.querySelector('#studio-btn-add-active')?.addEventListener('click', () => {
        window.POE2.SkillsView.openGemPicker('active', -1, null, studioStore);
      });
      container.querySelector('#studio-btn-add-spirit')?.addEventListener('click', () => {
        window.POE2.SkillsView.openGemPicker('spirit', -1, null, studioStore);
      });
      container.querySelectorAll('[data-studio-pick-active]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.POE2.SkillsView.openGemPicker('active', Number(btn.getAttribute('data-studio-pick-active')), null, studioStore);
        });
      });
      container.querySelectorAll('[data-studio-pick-support]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.POE2.SkillsView.openGemPicker('support', Number(btn.getAttribute('data-skill-idx')), {
            cat: btn.getAttribute('data-studio-pick-support'),
            supIdx: Number(btn.getAttribute('data-sup-idx'))
          }, studioStore);
        });
      });
      container.querySelectorAll('[data-studio-role]').forEach((inp) => {
        inp.addEventListener('change', () => {
          studioStore.updateActiveSkillMeta(Number(inp.getAttribute('data-studio-role')), { role: inp.value.trim() || 'Умение' });
        });
      });
      container.querySelectorAll('[data-studio-ws]').forEach((sel) => {
        sel.addEventListener('change', () => {
          studioStore.updateActiveSkillMeta(Number(sel.getAttribute('data-studio-ws')), { weaponSet: sel.value });
        });
      });
      container.querySelectorAll('[data-studio-remove-active]').forEach((btn) => {
        btn.addEventListener('click', () => {
          studioStore.removeActiveSkill(Number(btn.getAttribute('data-studio-remove-active')));
        });
      });
      container.querySelectorAll('[data-studio-remove-spirit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          studioStore.removeSpiritGem(Number(btn.getAttribute('data-studio-remove-spirit')));
        });
      });

      // Studio Gear controls (isolated to studioStore)
      container.querySelectorAll('[data-studio-gear-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewState.studioGearTier = btn.getAttribute('data-studio-gear-tier');
          window.POE2.CommunityView.render(container, mainStore);
        });
      });
      container.querySelectorAll('[data-studio-pick-gear]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sk = btn.getAttribute('data-studio-pick-gear');
          window.POE2.GearGuideView.openItemPicker(sk, viewState.studioGearTier || 'endgame', studioStore);
        });
      });

      // Studio Guide apply button (isolated to studioStore)
      container.querySelector('#cb-btn-apply-guide')?.addEventListener('click', () => {
        syncDraftFormToStore(container, studioStore);
        window.POE2.showToast(isEnMode() ? 'Guide & rotation saved to studio draft!' : 'Гайд и ротация сохранены в черновике конструктора!');
      });

      // Studio events (isolated to studioStore)
      const classSelect = container.querySelector('#cb-class');
      if (classSelect) {
        classSelect.addEventListener('change', () => {
          const titleVal = (container.querySelector('#cb-title') || {}).value || '';
          const subVal = (container.querySelector('#cb-subtitle') || {}).value || '';
          const descVal = (container.querySelector('#cb-description') || {}).value || '';
          studioStore.switchClass(classSelect.value);
          studioStore.setMeta({
            title: titleVal,
            subtitle: subVal,
            description: descVal
          });
        });
      }

      const ascSelect = container.querySelector('#cb-asc');
      if (ascSelect) {
        ascSelect.addEventListener('change', () => {
          syncDraftFormToStore(container, studioStore);
          studioStore.switchAscendancy(ascSelect.value);
        });
      }

      container.querySelectorAll('[data-studio-tag]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const selected = container.querySelectorAll('[data-studio-tag].is-selected').length;
          if (!chip.classList.contains('is-selected') && selected >= 6) {
            window.POE2.showToast('Можно выбрать не более 6 тегов');
            return;
          }
          chip.classList.toggle('is-selected');
        });
      });

      const newBlankBtn = container.querySelector('#cb-btn-new-blank');
      if (newBlankBtn) {
        newBlankBtn.addEventListener('click', () => {
          const chosenClass = (container.querySelector('#cb-class') || {}).value || studioState.classId;
          const chosenAsc = (container.querySelector('#cb-asc') || {}).value || studioState.ascendancyId;
          studioStore.resetBlank(chosenClass, chosenAsc);
          window.POE2.showToast(isEnMode() ? 'Fresh blank studio draft created (main planner untouched).' : 'Создан чистый черновик — основной билд не затронут!');
        });
      }

      container.querySelector('#cb-btn-import-current')?.addEventListener('click', () => {
        studioStore.importFromMainStore();
        window.POE2.showToast(isEnMode() ? 'Current planner build copied into studio draft.' : 'Текущий билд скопирован в черновик конструктора!');
      });

      const detachBtn = container.querySelector('#cb-btn-detach-edit');
      if (detachBtn) {
        detachBtn.addEventListener('click', () => {
          studioStore.setMeta({ editingCommunityId: null });
          window.POE2.showToast('При публикации будет создан новый билд');
        });
      }

      const publishBtn = container.querySelector('#cb-btn-publish');
      if (publishBtn) {
        publishBtn.addEventListener('click', async () => {
          syncDraftFormToStore(container, studioStore);
          if (!service.getUser()) {
            openAuthModal('signup');
            return;
          }
          const cur = studioStore.getState();
          const titleVal = (cur.title || '').trim();
          const subVal = (cur.subtitle || '').trim();
          const descVal = (cur.description || '').trim();
          const isPublic = Boolean(viewState.studioIsPublic);
          const selectedTags = Array.isArray(cur.tags) ? cur.tags.slice() : [];

          if (titleVal.length < 2) {
            window.POE2.showToast('Введите название билда (минимум 2 символа)');
            return;
          }

          publishBtn.disabled = true;
          try {
            const payload = studioStore.exportBuildPayload();
            const saved = await service.publishBuild({
              id: cur.editingCommunityId || null,
              title: titleVal,
              subtitle: subVal,
              description: descVal,
              classId: cur.classId,
              ascendancyId: cur.ascendancyId,
              tags: selectedTags,
              isPublic,
              payload
            });
            studioStore.setMeta({ editingCommunityId: saved.id });
            await refreshBuilds(true);
            window.POE2.CommunityView.render(container, mainStore);
            window.POE2.showToast(isPublic ? `Билд «${saved.title}» опубликован!` : `Черновик «${saved.title}» сохранён`);
          } catch (err) {
            window.POE2.showToast(err && err.message ? err.message : 'Ошибка публикации');
          } finally {
            publishBtn.disabled = false;
          }
        });
      }

      const copyShareBtn = container.querySelector('#cb-btn-copy-share');
      if (copyShareBtn) {
        copyShareBtn.addEventListener('click', async () => {
          syncDraftFormToStore(container, studioStore);
          const hash = await window.POE2.ShareCodec.encodeShareHash(studioStore.exportBuildPayload());
          const fullHash = '#build=' + hash;
          const url = window.location.origin + window.location.pathname + fullHash;
          viewState.lastShareUrl = url;
          window.history.replaceState(null, '', fullHash);
          const copied = await copyTextSafe(url);
          window.POE2.CommunityView.render(container, mainStore);
          window.POE2.showToast(copied ? 'Ссылка на билд скопирована! Можно отправлять друзьям' : 'Ссылка сформирована ниже');
        });
      }

      const saveLocalBtn = container.querySelector('#cb-btn-save-local');
      if (saveLocalBtn) {
        saveLocalBtn.addEventListener('click', () => {
          syncDraftFormToStore(container, studioStore);
          const saved = mainStore.saveExternalBuild(studioStore.exportBuildPayload());
          if (saved) window.POE2.showToast(`Сохранено в браузере: «${saved.title}»`);
        });
      }

      container.querySelectorAll('[data-jump-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncDraftFormToStore(container, studioStore);
          viewState.studioTab = btn.dataset.jumpTab === 'guide' ? 'gear' : btn.dataset.jumpTab;
          window.POE2.CommunityView.render(container, mainStore);
        });
      });

      // Feed filters
      container.querySelectorAll('[data-feed-scope]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewState.feedScope = btn.dataset.feedScope;
          window.POE2.CommunityView.render(container, store);
        });
      });

      const searchEl = container.querySelector('#community-search');
      if (searchEl) {
        searchEl.addEventListener('input', () => {
          viewState.searchQuery = searchEl.value;
          const activePos = searchEl.selectionStart || 0;
          window.POE2.CommunityView.render(container, store);
          const restored = container.querySelector('#community-search');
          if (restored) {
            restored.focus();
            restored.setSelectionRange(activePos, activePos);
          }
        });
      }

      const feedClassEl = container.querySelector('#community-class-filter');
      if (feedClassEl) {
        feedClassEl.addEventListener('change', () => {
          viewState.classFilter = feedClassEl.value;
          window.POE2.CommunityView.render(container, store);
        });
      }

      const sortEl = container.querySelector('#community-sort');
      if (sortEl) {
        sortEl.addEventListener('change', () => {
          viewState.sortBy = sortEl.value;
          window.POE2.CommunityView.render(container, store);
        });
      }

      // Community card actions
      container.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const action = btn.dataset.action;
          const id = btn.dataset.id;
          const rec = viewState.builds.find((b) => b.id === id);
          if (!rec) return;

          if (action === 'open-tree') {
            mainStore.loadCommunityBuild(rec, 'tree');
            window.POE2.showToast(`Открыт билд «${rec.title}»`);
          } else if (action === 'edit') {
            studioStore.loadCommunityBuild(rec);
            window.POE2.CommunityView.render(container, mainStore);
            window.POE2.showToast(`Загружен в студию: «${rec.title}»`);
          } else if (action === 'like') {
            if (!service.getUser()) {
              openAuthModal('signin');
              return;
            }
            try {
              const res = await service.toggleLike(rec.id);
              rec.likedByMe = res.liked;
              rec.likesCount = res.likesCount;
              window.POE2.CommunityView.render(container, mainStore);
            } catch (err) {
              window.POE2.showToast(err && err.message ? err.message : 'Ошибка оценки');
            }
          } else if (action === 'share') {
            let url = '';
            if (service.getMode() === 'supabase' && rec.isPublic) {
              url = window.location.origin + window.location.pathname + '#community=' + encodeURIComponent(rec.id);
            } else {
              const hash = await window.POE2.ShareCodec.encodeShareHash(rec.payload);
              url = window.location.origin + window.location.pathname + '#build=' + hash;
            }
            viewState.lastShareUrl = url;
            const copied = await copyTextSafe(url);
            window.POE2.CommunityView.render(container, mainStore);
            window.POE2.showToast(copied ? 'Ссылка на билд скопирована!' : 'Ссылка готова в поле предпросмотра');
          } else if (action === 'delete') {
            try {
              await service.deleteBuild(rec.id);
              if (studioStore.getState().editingCommunityId === rec.id) {
                studioStore.setMeta({ editingCommunityId: null });
              }
              await refreshBuilds(true);
              window.POE2.CommunityView.render(container, mainStore);
              window.POE2.showToast(`Билд «${rec.title}» удалён`);
            } catch (err) {
              window.POE2.showToast(err && err.message ? err.message : 'Ошибка удаления');
            }
          }
        });
      });

      // Saved local builds actions
      container.querySelectorAll('[data-saved-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.savedAction;
          const id = btn.dataset.id;
          const savedRec = (mainStore.getState().savedBuilds || []).find((sb) => sb.id === id);
          if (act === 'load') {
            mainStore.loadSavedBuild(id);
            mainStore.setActiveTab('tree');
            window.POE2.showToast('Сохранённый билд загружен');
          } else if (act === 'studio' && savedRec) {
            studioStore.loadPayload(savedRec);
            window.POE2.CommunityView.render(container, mainStore);
            window.POE2.showToast('Загружен в изолированный конструктор');
          } else if (act === 'delete') {
            mainStore.deleteSavedBuild(id);
            window.POE2.showToast('Локальное сохранение удалено');
          }
        });
      });
    }
  };
})();

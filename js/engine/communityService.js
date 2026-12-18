(function (global) {
  'use strict';

  global.POE2 = global.POE2 || {};

  const OVERRIDE_KEY = 'poe2_forge_supabase_override_v1';
  const SUPABASE_SESSION_KEY = 'poe2_forge_supabase_session_v1';
  const LOCAL_USERS_KEY = 'poe2_forge_local_users_v1';
  const LOCAL_SESSION_KEY = 'poe2_forge_local_session_v1';
  const LOCAL_BUILDS_KEY = 'poe2_forge_local_community_builds_v1';
  const LOCAL_LIKES_KEY = 'poe2_forge_local_build_likes_v1';

  const listeners = new Set();
  let currentUser = null;
  let initialized = false;

  function readStorage(key, fallback) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      if (typeof localStorage === 'undefined') return;
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function emitChange(event) {
    listeners.forEach((fn) => {
      try {
        fn(currentUser, event);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('CommunityService listener error:', err);
        }
      }
    });
  }

  function normalizeUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  function getConfig() {
    const base = global.POE2.SUPABASE_CONFIG || {};
    const override = readStorage(OVERRIDE_KEY, null);
    const url = normalizeUrl(override && override.url ? override.url : base.url);
    const anonKey = String(override && override.anonKey ? override.anonKey : base.anonKey || '').trim();
    return {
      url,
      anonKey,
      hasOverride: Boolean(override && (override.url || override.anonKey))
    };
  }

  function getMode() {
    const cfg = getConfig();
    return cfg.url && cfg.anonKey ? 'supabase' : 'local';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function generateUuid() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  async function hashPassword(password, salt) {
    const input = String(salt || 'poe2-forge') + '::' + String(password || '');
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const data = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Fallback FNV-1a mix for environments without Web Crypto subtle
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 = Math.imul(h2 ^ ch, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  function translateError(message) {
    const raw = String(message || '').trim();
    const lower = raw.toLowerCase();
    if (!raw) return 'Неизвестная ошибка сервиса';
    if (lower.includes('invalid login credentials')) return 'Неверный email или пароль';
    if (lower.includes('user already registered') || lower.includes('already been registered')) {
      return 'Пользователь с таким email уже зарегистрирован';
    }
    if (lower.includes('email not confirmed')) {
      return 'Email ещё не подтверждён — проверьте почту и перейдите по ссылке из письма';
    }
    if (lower.includes('password should be at least')) {
      return 'Пароль должен содержать не менее 6 символов';
    }
    if (lower.includes('rate limit') || lower.includes('too many requests')) {
      return 'Слишком много запросов. Подождите немного и попробуйте снова';
    }
    if (lower.includes('row-level security') || lower.includes('permission denied')) {
      return 'Недостаточно прав для этого действия. Войдите в аккаунт';
    }
    if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
      return 'Не удалось связаться с сервером Supabase. Проверьте URL, ключ и сеть';
    }
    return raw;
  }

  function normalizeSupabaseUser(rawUser) {
    if (!rawUser || !rawUser.id) return null;
    const meta = rawUser.user_metadata || {};
    const email = rawUser.email || '';
    const displayName = String(meta.display_name || meta.full_name || email.split('@')[0] || 'Изгнанник').trim();
    return {
      id: rawUser.id,
      email,
      displayName
    };
  }

  function normalizeBuildRecord(row, likedSet) {
    if (!row) return null;
    const payload = typeof row.payload === 'string' ? JSON.parse(row.payload) : (row.payload || {});
    return {
      id: row.id,
      authorId: row.author_id || row.authorId || '',
      authorName: row.author_name || row.authorName || payload.authorName || 'Изгнанник',
      title: row.title || payload.title || 'Без названия',
      subtitle: row.subtitle || payload.subtitle || '',
      description: row.description || payload.description || '',
      classId: row.class_id || row.classId || payload.classId || 'ranger',
      ascendancyId: row.ascendancy_id || row.ascendancyId || payload.ascendancyId || '',
      tags: Array.isArray(row.tags) ? row.tags : (Array.isArray(payload.tags) ? payload.tags : []),
      isPublic: row.is_public !== undefined ? Boolean(row.is_public) : (row.isPublic !== undefined ? Boolean(row.isPublic) : true),
      payload,
      likesCount: Number(row.likes_count !== undefined ? row.likes_count : (row.likesCount || 0)),
      likedByMe: likedSet ? likedSet.has(row.id) : Boolean(row.likedByMe),
      createdAt: row.created_at || row.createdAt || new Date().toISOString(),
      updatedAt: row.updated_at || row.updatedAt || row.created_at || row.createdAt || new Date().toISOString()
    };
  }

  // ---- Supabase HTTP helpers ----

  async function supabaseRequest(path, options) {
    if (typeof fetch !== 'function') {
      throw new Error('Fetch API недоступен в текущей среде');
    }
    const cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) {
      throw new Error('Supabase не настроен');
    }
    const opts = options || {};
    const headers = Object.assign(
      {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json'
      },
      opts.headers || {}
    );
    if (opts.token) {
      headers.Authorization = 'Bearer ' + opts.token;
    } else if (!headers.Authorization && cfg.anonKey.startsWith('eyJ')) {
      headers.Authorization = 'Bearer ' + cfg.anonKey;
    }

    let res;
    try {
      res = await fetch(cfg.url + path, {
        method: opts.method || 'GET',
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
      });
    } catch (err) {
      throw new Error(translateError(err && err.message ? err.message : 'Failed to fetch'));
    }

    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (_) {
        data = text;
      }
    }

    if (!res.ok) {
      const msg = (data && (data.msg || data.error_description || data.message || data.error)) || ('HTTP ' + res.status);
      const err = new Error(translateError(msg));
      err.status = res.status;
      err.raw = data;
      throw err;
    }

    return data;
  }

  async function getValidSupabaseToken() {
    const session = readStorage(SUPABASE_SESSION_KEY, null);
    if (!session || !session.access_token) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (session.expires_at && session.expires_at - nowSec < 60 && session.refresh_token) {
      try {
        const refreshed = await supabaseRequest('/auth/v1/token?grant_type=refresh_token', {
          method: 'POST',
          body: { refresh_token: session.refresh_token }
        });
        saveSupabaseSession(refreshed);
        return refreshed.access_token;
      } catch (_) {
        writeStorage(SUPABASE_SESSION_KEY, null);
        currentUser = null;
        emitChange('sessionExpired');
        return null;
      }
    }

    return session.access_token;
  }

  function saveSupabaseSession(authData) {
    if (!authData || !authData.access_token) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresIn = Number(authData.expires_in || 3600);
    const user = normalizeSupabaseUser(authData.user);
    const session = {
      access_token: authData.access_token,
      refresh_token: authData.refresh_token || '',
      expires_at: authData.expires_at || (nowSec + expiresIn),
      user
    };
    writeStorage(SUPABASE_SESSION_KEY, session);
    currentUser = user;
    return session;
  }

  // ---- Local Fallback Implementation ----

  function localLoadLikesSet() {
    if (!currentUser) return new Set();
    const likesMap = readStorage(LOCAL_LIKES_KEY, {});
    const set = new Set();
    Object.keys(likesMap).forEach((buildId) => {
      const users = likesMap[buildId];
      if (Array.isArray(users) && users.includes(currentUser.id)) {
        set.add(buildId);
      }
    });
    return set;
  }

  function localNormalizeAll(rawBuilds) {
    const likesMap = readStorage(LOCAL_LIKES_KEY, {});
    const likedSet = localLoadLikesSet();
    return (Array.isArray(rawBuilds) ? rawBuilds : []).map((row) => {
      const likeArr = Array.isArray(likesMap[row.id]) ? likesMap[row.id] : [];
      const merged = Object.assign({}, row, {
        likes_count: likeArr.length
      });
      return normalizeBuildRecord(merged, likedSet);
    });
  }

  // ---- Public API ----

  const CommunityService = {
    getMode,
    getConfig,

    async saveRuntimeConfig(url, anonKey) {
      const cleanUrl = normalizeUrl(url);
      const cleanKey = String(anonKey || '').trim();
      if (!cleanUrl || !cleanKey) {
        throw new Error('Укажите оба поля: Supabase Project URL и anon public key');
      }
      if (!/^https?:\/\//i.test(cleanUrl)) {
        throw new Error('Project URL должен начинаться с https://');
      }
      writeStorage(OVERRIDE_KEY, { url: cleanUrl, anonKey: cleanKey });
      writeStorage(SUPABASE_SESSION_KEY, null);
      currentUser = null;
      initialized = false;
      await CommunityService.init();
      emitChange('configChanged');
      return getConfig();
    },

    async clearRuntimeConfig() {
      writeStorage(OVERRIDE_KEY, null);
      writeStorage(SUPABASE_SESSION_KEY, null);
      currentUser = null;
      initialized = false;
      await CommunityService.init();
      emitChange('configChanged');
      return getConfig();
    },

    async init() {
      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        if (token) {
          try {
            const rawUser = await supabaseRequest('/auth/v1/user', { method: 'GET', token });
            currentUser = normalizeSupabaseUser(rawUser);
            const session = readStorage(SUPABASE_SESSION_KEY, null);
            if (session && currentUser) {
              session.user = currentUser;
              writeStorage(SUPABASE_SESSION_KEY, session);
            }
          } catch (_) {
            const session = readStorage(SUPABASE_SESSION_KEY, null);
            currentUser = session && session.user ? session.user : null;
          }
        } else {
          currentUser = null;
        }
      } else {
        const localSession = readStorage(LOCAL_SESSION_KEY, null);
        currentUser = localSession && localSession.user ? localSession.user : null;
      }
      initialized = true;
      emitChange('init');
      return currentUser;
    },

    getUser() {
      return currentUser;
    },

    isInitialized() {
      return initialized;
    },

    subscribe(fn) {
      if (typeof fn === 'function') listeners.add(fn);
      return () => listeners.delete(fn);
    },

    async signUp(email, password, displayName) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPass = String(password || '');
      const cleanName = String(displayName || '').trim() || cleanEmail.split('@')[0] || 'Изгнанник';

      if (!isValidEmail(cleanEmail)) {
        throw new Error('Введите корректный адрес электронной почты');
      }
      if (cleanPass.length < 6) {
        throw new Error('Пароль должен содержать минимум 6 символов');
      }
      if (cleanName.length < 2) {
        throw new Error('Укажите никнейм автора (минимум 2 символа)');
      }

      if (getMode() === 'supabase') {
        const res = await supabaseRequest('/auth/v1/signup', {
          method: 'POST',
          body: {
            email: cleanEmail,
            password: cleanPass,
            data: { display_name: cleanName }
          }
        });
        if (res && res.access_token) {
          saveSupabaseSession(res);
          emitChange('authSignedIn');
          return { user: currentUser, needsEmailConfirmation: false };
        }
        return {
          user: normalizeSupabaseUser(res && res.user),
          needsEmailConfirmation: true
        };
      }

      // Local mode
      const users = readStorage(LOCAL_USERS_KEY, []);
      if (users.some((u) => u.email === cleanEmail)) {
        throw new Error('Пользователь с таким email уже зарегистрирован');
      }
      const id = 'local_' + generateUuid();
      const passwordHash = await hashPassword(cleanPass, cleanEmail);
      const newUserRecord = {
        id,
        email: cleanEmail,
        displayName: cleanName,
        passwordHash,
        createdAt: new Date().toISOString()
      };
      users.push(newUserRecord);
      writeStorage(LOCAL_USERS_KEY, users);

      currentUser = { id, email: cleanEmail, displayName: cleanName };
      writeStorage(LOCAL_SESSION_KEY, { user: currentUser, signedInAt: new Date().toISOString() });
      emitChange('authSignedIn');
      return { user: currentUser, needsEmailConfirmation: false };
    },

    async signIn(email, password) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPass = String(password || '');

      if (!isValidEmail(cleanEmail)) {
        throw new Error('Введите корректный адрес электронной почты');
      }
      if (!cleanPass) {
        throw new Error('Введите пароль');
      }

      if (getMode() === 'supabase') {
        const res = await supabaseRequest('/auth/v1/token?grant_type=password', {
          method: 'POST',
          body: { email: cleanEmail, password: cleanPass }
        });
        saveSupabaseSession(res);
        emitChange('authSignedIn');
        return currentUser;
      }

      // Local mode
      const users = readStorage(LOCAL_USERS_KEY, []);
      const found = users.find((u) => u.email === cleanEmail);
      if (!found) {
        throw new Error('Неверный email или пароль');
      }
      const passwordHash = await hashPassword(cleanPass, cleanEmail);
      if (found.passwordHash !== passwordHash) {
        throw new Error('Неверный email или пароль');
      }
      currentUser = { id: found.id, email: found.email, displayName: found.displayName };
      writeStorage(LOCAL_SESSION_KEY, { user: currentUser, signedInAt: new Date().toISOString() });
      emitChange('authSignedIn');
      return currentUser;
    },

    async resetPassword(email) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        throw new Error('Введите корректный email для сброса пароля');
      }

      if (getMode() === 'supabase') {
        const body = { email: cleanEmail };
        if (typeof window !== 'undefined' && window.location && /^https?:/i.test(window.location.protocol)) {
          body.redirect_to = window.location.origin + window.location.pathname;
        }
        await supabaseRequest('/auth/v1/recover', {
          method: 'POST',
          body
        });
        return {
          ok: true,
          localMode: false,
          message: 'Письмо со ссылкой для сброса пароля отправлено на ' + cleanEmail
        };
      }

      return {
        ok: true,
        localMode: true,
        message: 'В локальном режиме почтовый сервер не используется. Подключите Supabase в настройках для восстановления по email.'
      };
    },

    async signOut() {
      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        if (token) {
          try {
            await supabaseRequest('/auth/v1/logout', { method: 'POST', token });
          } catch (_) {
            // ignore logout transport error
          }
        }
        writeStorage(SUPABASE_SESSION_KEY, null);
      } else {
        writeStorage(LOCAL_SESSION_KEY, null);
      }
      currentUser = null;
      emitChange('authSignedOut');
    },

    async listBuilds(opts) {
      const options = opts || {};
      const includeMyDrafts = options.includeMyDrafts !== false;

      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        let query = '/rest/v1/community_builds?select=*&order=created_at.desc&limit=100';
        if (!includeMyDrafts || !currentUser) {
          query += '&is_public=eq.true';
        } else {
          query += '&or=(is_public.eq.true,author_id.eq.' + encodeURIComponent(currentUser.id) + ')';
        }
        const rows = await supabaseRequest(query, { method: 'GET', token });
        const likedSet = new Set();
        if (token && currentUser) {
          try {
            const likeRows = await supabaseRequest(
              '/rest/v1/build_likes?select=build_id&user_id=eq.' + encodeURIComponent(currentUser.id),
              { method: 'GET', token }
            );
            (Array.isArray(likeRows) ? likeRows : []).forEach((r) => likedSet.add(r.build_id));
          } catch (_) {
            // non-fatal
          }
        }
        return (Array.isArray(rows) ? rows : []).map((r) => normalizeBuildRecord(r, likedSet));
      }

      const raw = readStorage(LOCAL_BUILDS_KEY, []);
      const all = localNormalizeAll(raw);
      return all
        .filter((b) => b.isPublic || (includeMyDrafts && currentUser && b.authorId === currentUser.id))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    async getBuildById(id) {
      const cleanId = String(id || '').trim();
      if (!cleanId) return null;

      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        const rows = await supabaseRequest(
          '/rest/v1/community_builds?select=*&id=eq.' + encodeURIComponent(cleanId) + '&limit=1',
          { method: 'GET', token }
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) return null;
        const likedSet = new Set();
        if (token && currentUser) {
          try {
            const likeRows = await supabaseRequest(
              '/rest/v1/build_likes?select=build_id&build_id=eq.' + encodeURIComponent(cleanId) + '&user_id=eq.' + encodeURIComponent(currentUser.id),
              { method: 'GET', token }
            );
            (Array.isArray(likeRows) ? likeRows : []).forEach((r) => likedSet.add(r.build_id));
          } catch (_) {
            // non-fatal
          }
        }
        return normalizeBuildRecord(row, likedSet);
      }

      const raw = readStorage(LOCAL_BUILDS_KEY, []);
      const all = localNormalizeAll(raw);
      return all.find((b) => b.id === cleanId) || null;
    },

    async publishBuild(record) {
      if (!currentUser) {
        throw new Error('Для публикации билда войдите по email');
      }
      const cleanTitle = String(record && record.title ? record.title : '').trim();
      if (cleanTitle.length < 2) {
        throw new Error('Укажите название билда (минимум 2 символа)');
      }
      const cleanSubtitle = String(record.subtitle || '').trim().slice(0, 180);
      const cleanDescription = String(record.description || '').trim().slice(0, 4000);
      const cleanTags = Array.isArray(record.tags)
        ? Array.from(new Set(record.tags.map((t) => String(t).trim()).filter(Boolean))).slice(0, 6)
        : [];
      const isPublic = record.isPublic !== false;
      const payload = Object.assign({}, record.payload || {}, {
        title: cleanTitle,
        subtitle: cleanSubtitle,
        description: cleanDescription,
        tags: cleanTags,
        authorName: currentUser.displayName
      });

      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        if (!token) throw new Error('Сессия истекла — войдите снова');

        const body = {
          author_id: currentUser.id,
          author_name: currentUser.displayName,
          title: cleanTitle,
          subtitle: cleanSubtitle,
          description: cleanDescription,
          class_id: record.classId || payload.classId || 'ranger',
          ascendancy_id: record.ascendancyId || payload.ascendancyId || '',
          tags: cleanTags,
          is_public: isPublic,
          payload
        };

        let rows;
        if (record.id) {
          rows = await supabaseRequest(
            '/rest/v1/community_builds?id=eq.' + encodeURIComponent(record.id) + '&author_id=eq.' + encodeURIComponent(currentUser.id),
            {
              method: 'PATCH',
              token,
              headers: { Prefer: 'return=representation' },
              body
            }
          );
        } else {
          rows = await supabaseRequest('/rest/v1/community_builds', {
            method: 'POST',
            token,
            headers: { Prefer: 'return=representation' },
            body
          });
        }

        const saved = Array.isArray(rows) ? rows[0] : rows;
        emitChange('buildsChanged');
        return normalizeBuildRecord(saved, new Set());
      }

      // Local mode
      const now = new Date().toISOString();
      const raw = readStorage(LOCAL_BUILDS_KEY, []);
      let savedRow = null;

      if (record.id) {
        const idx = raw.findIndex((b) => b.id === record.id);
        if (idx >= 0) {
          if (raw[idx].author_id !== currentUser.id) {
            throw new Error('Вы можете редактировать только свои билды');
          }
          savedRow = Object.assign({}, raw[idx], {
            author_name: currentUser.displayName,
            title: cleanTitle,
            subtitle: cleanSubtitle,
            description: cleanDescription,
            class_id: record.classId || payload.classId || 'ranger',
            ascendancy_id: record.ascendancyId || payload.ascendancyId || '',
            tags: cleanTags,
            is_public: isPublic,
            payload,
            updated_at: now
          });
          raw[idx] = savedRow;
        }
      }

      if (!savedRow) {
        savedRow = {
          id: 'cb_' + generateUuid(),
          author_id: currentUser.id,
          author_name: currentUser.displayName,
          title: cleanTitle,
          subtitle: cleanSubtitle,
          description: cleanDescription,
          class_id: record.classId || payload.classId || 'ranger',
          ascendancy_id: record.ascendancyId || payload.ascendancyId || '',
          tags: cleanTags,
          is_public: isPublic,
          payload,
          likes_count: 0,
          created_at: now,
          updated_at: now
        };
        raw.unshift(savedRow);
      }

      writeStorage(LOCAL_BUILDS_KEY, raw);
      emitChange('buildsChanged');
      return normalizeBuildRecord(savedRow, localLoadLikesSet());
    },

    async deleteBuild(id) {
      if (!currentUser) {
        throw new Error('Для удаления билда войдите по email');
      }
      const cleanId = String(id || '').trim();
      if (!cleanId) return;

      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        if (!token) throw new Error('Сессия истекла — войдите снова');
        await supabaseRequest(
          '/rest/v1/community_builds?id=eq.' + encodeURIComponent(cleanId) + '&author_id=eq.' + encodeURIComponent(currentUser.id),
          { method: 'DELETE', token }
        );
        emitChange('buildsChanged');
        return;
      }

      const raw = readStorage(LOCAL_BUILDS_KEY, []);
      const target = raw.find((b) => b.id === cleanId);
      if (!target) return;
      if (target.author_id !== currentUser.id) {
        throw new Error('Удалить билд может только его автор');
      }
      const next = raw.filter((b) => b.id !== cleanId);
      writeStorage(LOCAL_BUILDS_KEY, next);
      const likesMap = readStorage(LOCAL_LIKES_KEY, {});
      if (likesMap[cleanId]) {
        delete likesMap[cleanId];
        writeStorage(LOCAL_LIKES_KEY, likesMap);
      }
      emitChange('buildsChanged');
    },

    async toggleLike(buildId) {
      if (!currentUser) {
        throw new Error('Войдите по email, чтобы оценивать билды');
      }
      const cleanId = String(buildId || '').trim();
      if (!cleanId) throw new Error('Некорректный ID билда');

      if (getMode() === 'supabase') {
        const token = await getValidSupabaseToken();
        if (!token) throw new Error('Сессия истекла — войдите снова');
        const res = await supabaseRequest('/rest/v1/rpc/toggle_build_like', {
          method: 'POST',
          token,
          body: { p_build_id: cleanId }
        });
        const row = Array.isArray(res) ? res[0] : res;
        emitChange('likesChanged');
        return {
          liked: Boolean(row && row.liked),
          likesCount: Number(row && row.likes_count !== undefined ? row.likes_count : 0)
        };
      }

      const raw = readStorage(LOCAL_BUILDS_KEY, []);
      const target = raw.find((b) => b.id === cleanId);
      if (!target) {
        throw new Error('Билд не найден');
      }
      const likesMap = readStorage(LOCAL_LIKES_KEY, {});
      const list = Array.isArray(likesMap[cleanId]) ? likesMap[cleanId].slice() : [];
      const idx = list.indexOf(currentUser.id);
      let liked;
      if (idx >= 0) {
        list.splice(idx, 1);
        liked = false;
      } else {
        list.push(currentUser.id);
        liked = true;
      }
      likesMap[cleanId] = list;
      writeStorage(LOCAL_LIKES_KEY, likesMap);

      target.likes_count = list.length;
      writeStorage(LOCAL_BUILDS_KEY, raw);
      emitChange('likesChanged');
      return { liked, likesCount: list.length };
    }
  };

  global.POE2.CommunityService = CommunityService;
})(window);

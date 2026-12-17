(function () {
  window.POE2 = window.POE2 || {};

  function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    let b64 = str.trim().replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function compressBytes(bytes, format) {
    if (typeof CompressionStream === 'undefined') return null;
    const cs = new CompressionStream(format);
    const writer = cs.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function decompressBytes(bytes, format) {
    if (typeof DecompressionStream === 'undefined') return null;
    const ds = new DecompressionStream(format);
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.POE2.ShareCodec = {
    async encodeShareHash(payload) {
      const jsonStr = JSON.stringify(payload);
      const rawBytes = new TextEncoder().encode(jsonStr);
      try {
        const comp = await compressBytes(rawBytes, 'deflate-raw');
        if (comp) return 'z1_' + bytesToBase64Url(comp);
      } catch (e) {
        console.warn('deflate-raw fallback:', e);
      }
      return 'j1_' + bytesToBase64Url(rawBytes);
    },

    async decodeShareHash(hashValue) {
      const clean = (hashValue || '').replace(/^#build=/, '').trim();
      if (!clean) return null;
      if (clean.startsWith('z1_')) {
        const comp = base64UrlToBytes(clean.slice(3));
        const raw = await decompressBytes(comp, 'deflate-raw');
        if (!raw) throw new Error('Браузер не поддерживает распаковку сжатой ссылки.');
        return JSON.parse(new TextDecoder().decode(raw));
      }
      if (clean.startsWith('j1_')) {
        const raw = base64UrlToBytes(clean.slice(3));
        return JSON.parse(new TextDecoder().decode(raw));
      }
      const raw = base64UrlToBytes(clean);
      return JSON.parse(new TextDecoder().decode(raw));
    },

    async importPoB2Code(codeStr) {
      const clean = (codeStr || '').replace(/\s+/g, '');
      if (!clean) throw new Error('Пустой код Path of Building.');
      const compBytes = base64UrlToBytes(clean);

      let xmlBytes = null;
      try {
        xmlBytes = await decompressBytes(compBytes, 'deflate');
      } catch {
        // Some PoB exports may use raw deflate without zlib header
        xmlBytes = await decompressBytes(compBytes, 'deflate-raw');
      }
      if (!xmlBytes) throw new Error('Не удалось распаковать код PoB2.');
      const xmlText = new TextDecoder().decode(xmlBytes);

      const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
      if (doc.querySelector('parsererror')) {
        throw new Error('Некорректный XML внутри кода Path of Building.');
      }

      const buildEl = doc.querySelector('Build');
      const specEl = doc.querySelector('Tree > Spec') || doc.querySelector('Spec');
      const className = (buildEl?.getAttribute('className') || '').trim();
      const ascName = (buildEl?.getAttribute('ascendClassName') || '').trim();

      const clsObj = window.POE2.CLASSES.find(
        (c) => c.nameEn.toLowerCase() === className.toLowerCase() || c.realName?.toLowerCase() === className.toLowerCase()
      ) || window.POE2.CLASSES[0];

      const ascObj = clsObj.ascendancies.find(
        (a) => a.nameEn.toLowerCase() === ascName.toLowerCase()
      ) || clsObj.ascendancies[0];

      const nodesAttr = specEl?.getAttribute('nodes') || '';
      const rawIds = nodesAttr.split(',').map((s) => s.trim()).filter(Boolean);
      const nodeMap = window.POE2.PASSIVE_TREE.nodeMap;

      const mainNodes = [String(clsObj.startNodeId)];
      const ascNodes = [];
      const clsMeta = window.POE2.PASSIVE_TREE.classes[clsObj.id];
      const ascMeta = clsMeta?.ascendancies?.find((a) => a.name === ascObj.nameEn);
      if (ascMeta) ascNodes.push(String(ascMeta.startNodeId));

      rawIds.forEach((id) => {
        const n = nodeMap[id];
        if (!n) return;
        if (n.a) {
          if (!ascNodes.includes(id)) ascNodes.push(id);
        } else if (!mainNodes.includes(id)) {
          mainNodes.push(id);
        }
      });

      // Match Gems by English nameSpec
      const gemByName = {};
      Object.values(window.POE2.GemLookup).forEach((g) => {
        gemByName[g.nameEn.toLowerCase()] = g;
      });

      const activeSkills = [];
      const spiritGems = [];
      doc.querySelectorAll('Skills > Skill, SkillSet > Skill').forEach((skEl) => {
        const gems = Array.from(skEl.querySelectorAll('Gem'));
        if (!gems.length) return;
        const firstSpec = (gems[0].getAttribute('nameSpec') || '').toLowerCase();
        const matchedFirst = gemByName[firstSpec];
        if (!matchedFirst) return;

        const sups = [];
        for (let i = 1; i < gems.length && sups.length < 5; i++) {
          const spName = (gems[i].getAttribute('nameSpec') || '').toLowerCase();
          const mSup = gemByName[spName];
          if (mSup && mSup.type === 'support' && !sups.includes(mSup.id)) {
            sups.push(mSup.id);
          }
        }

        if (matchedFirst.type === 'spirit') {
          spiritGems.push({ gemId: matchedFirst.id, supports: sups.slice(0, 3) });
        } else if (matchedFirst.type === 'active') {
          const lvl = Number(gems[0].getAttribute('level') || 20);
          const qual = Number(gems[0].getAttribute('quality') || 20);
          activeSkills.push({
            gemId: matchedFirst.id,
            role: skEl.getAttribute('label') || 'Умение из PoB2',
            weaponSet: 'I',
            level: Number.isFinite(lvl) ? Math.max(1, Math.min(20, lvl)) : 20,
            quality: Number.isFinite(qual) ? Math.max(0, Math.min(20, qual)) : 20,
            supports: sups
          });
        }
      });

      return {
        title: `Импорт PoB2: ${clsObj.nameRu} (${ascObj.nameRu})`,
        classId: clsObj.id,
        ascendancyId: ascObj.id,
        allocatedNodes: mainNodes,
        allocatedAscNodes: ascNodes,
        skills: activeSkills.length || spiritGems.length ? { active: activeSkills, spiritGems } : null
      };
    },

    async exportPoB2Code(state, clsObj, ascObj) {
      const allNodes = Array.from(new Set([
        ...(state.allocatedNodes || []),
        ...(state.allocatedAscNodes || [])
      ])).join(',');

      const lookup = window.POE2.GemLookup || {};
      const skillEls = [];
      (state.skills?.active || []).forEach((s) => {
        const g = lookup[s.gemId];
        if (!g) return;
        const gemsXml = [`<Gem nameSpec="${escapeXml(g.nameEn)}" level="${s.level || 20}" quality="${s.quality || 20}" enabled="true"/>`]
          .concat((s.supports || []).map((sid) => {
            const sg = lookup[sid];
            return sg ? `<Gem nameSpec="${escapeXml(sg.nameEn)}" level="20" quality="20" enabled="true"/>` : '';
          })).join('');
        skillEls.push(`<Skill enabled="true" label="${escapeXml(s.role || '')}">${gemsXml}</Skill>`);
      });
      (state.skills?.spiritGems || []).forEach((s) => {
        const g = lookup[s.gemId];
        if (!g) return;
        const gemsXml = [`<Gem nameSpec="${escapeXml(g.nameEn)}" level="20" quality="20" enabled="true"/>`]
          .concat((s.supports || []).map((sid) => {
            const sg = lookup[sid];
            return sg ? `<Gem nameSpec="${escapeXml(sg.nameEn)}" level="20" quality="20" enabled="true"/>` : '';
          })).join('');
        skillEls.push(`<Skill enabled="true">${gemsXml}</Skill>`);
      });

      const xml =
        `<?xml version="1.0" encoding="UTF-8"?>` +
        `<PathOfBuilding>` +
        `<Build level="90" targetVersion="0_1" className="${escapeXml(clsObj.realName || clsObj.nameEn)}" ascendClassName="${escapeXml(ascObj.nameEn)}"/>` +
        `<Tree activeSpec="1"><Spec treeVersion="1_0" nodes="${escapeXml(allNodes)}"/></Tree>` +
        `<Skills>${skillEls.join('')}</Skills>` +
        `</PathOfBuilding>`;

      const rawBytes = new TextEncoder().encode(xml);
      const comp = await compressBytes(rawBytes, 'deflate');
      if (!comp) throw new Error('Ваш браузер не поддерживает сжатие PoB2.');
      return bytesToBase64Url(comp);
    }
  };
})();

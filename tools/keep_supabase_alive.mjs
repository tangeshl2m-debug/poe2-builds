import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(REPO_ROOT, 'js', 'config', 'supabaseConfig.js');
const SITE_URL = 'https://poe2-exile-forge.pages.dev/';
const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 5000;
const REQUEST_TIMEOUT_MS = 15000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadSupabaseConfig() {
  let fileConfig = {};
  if (fs.existsSync(CONFIG_PATH)) {
    const code = fs.readFileSync(CONFIG_PATH, 'utf8');
    const sandbox = { window: {} };
    sandbox.window = sandbox;
    vm.runInNewContext(code, sandbox, { filename: CONFIG_PATH });
    fileConfig = (sandbox.POE2 && sandbox.POE2.SUPABASE_CONFIG) || {};
  }

  const url = String(process.env.SUPABASE_URL || fileConfig.url || '').trim().replace(/\/+$/, '');
  const anonKey = String(process.env.SUPABASE_ANON_KEY || fileConfig.anonKey || '').trim();

  if (!url || !anonKey) {
    console.error('Error: Supabase url or anonKey is missing (checked env and js/config/supabaseConfig.js).');
    process.exit(1);
  }

  return { url, anonKey };
}

function buildHeaders(anonKey) {
  const headers = {
    apikey: anonKey,
    Accept: 'application/json',
    'User-Agent': 'ExileForge-KeepAlive/1.0'
  };
  // Never send sb_publishable_... keys as Bearer JWTs
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

async function pingSupabase(url, anonKey) {
  const endpoint = `${url}/rest/v1/community_builds?select=id&limit=1`;
  const host = new URL(url).host;
  const headers = buildHeaders(anonKey);

  let lastError = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const startedAt = Date.now();
    try {
      const res = await fetch(endpoint, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      const elapsedMs = Date.now() - startedAt;

      if (res.status === 200) {
        const body = await res.json();
        if (!Array.isArray(body)) {
          throw new Error(`Expected JSON array response, got ${typeof body}`);
        }
        console.log(
          `[${new Date().toISOString()}] OK | host=${host} | status=${res.status} | rows=${body.length} | latency=${elapsedMs}ms | attempt=${attempt}`
        );
        return;
      }

      const errText = await res.text().catch(() => '');
      lastError = new Error(`HTTP ${res.status} from ${host} (${elapsedMs}ms): ${errText.slice(0, 300)}`);

      if (res.status >= 500 && attempt < MAX_ATTEMPTS) {
        console.warn(`[${new Date().toISOString()}] Retryable ${lastError.message}; retrying in ${RETRY_DELAY_MS}ms...`);
        await sleep(RETRY_DELAY_MS);
        continue;
      }

      throw lastError;
    } catch (err) {
      const elapsedMs = Date.now() - startedAt;
      lastError = err;
      const isHttpClientError = /^HTTP 4\d\d /.test(err && err.message ? err.message : '');
      if (!isHttpClientError && attempt < MAX_ATTEMPTS) {
        console.warn(
          `[${new Date().toISOString()}] Attempt ${attempt}/${MAX_ATTEMPTS} failed (${elapsedMs}ms): ${err.message}; retrying in ${RETRY_DELAY_MS}ms...`
        );
        await sleep(RETRY_DELAY_MS);
        continue;
      }
      break;
    }
  }

  console.error(`[${new Date().toISOString()}] FAILED after ${MAX_ATTEMPTS} attempt(s): ${lastError ? lastError.message : 'Unknown error'}`);
  process.exit(1);
}

async function checkSiteHead() {
  const startedAt = Date.now();
  try {
    const res = await fetch(SITE_URL, {
      method: 'HEAD',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
    const elapsedMs = Date.now() - startedAt;
    console.log(`[${new Date().toISOString()}] Site HEAD | url=${SITE_URL} | status=${res.status} | latency=${elapsedMs}ms`);
  } catch (err) {
    console.warn(`[${new Date().toISOString()}] Site HEAD warning (non-fatal): ${err.message}`);
  }
}

async function main() {
  const { url, anonKey } = loadSupabaseConfig();
  await pingSupabase(url, anonKey);
  await checkSiteHead();
}

main();

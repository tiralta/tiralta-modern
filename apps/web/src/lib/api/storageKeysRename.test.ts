// AC-91: localStorage marker + locale storage keys velora -> tiralta, with one-release dual-read.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { LOCALE_REGISTRY } from "../../i18n/registry";

function fakeWindow(initial: Record<string, string>) {
  const store = new Map(Object.entries(initial));
  (globalThis as any).window = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
    dispatchEvent: () => true,
    location: { origin: "http://localhost" },
  };
  (globalThis as any).CustomEvent ??= class { constructor(public type: string, public init?: unknown) {} };
  return store;
}

async function freshClient() {
  return (await import(`./client?${Math.random()}`)) as typeof import("./client");
}

test("registry: new names primary, legacy names kept for read", () => {
  assert.equal(LOCALE_REGISTRY.storageKey, "tiralta.locale");
  assert.equal(LOCALE_REGISTRY.cookieKey, "tiralta_locale");
  assert.equal(LOCALE_REGISTRY.legacyStorageKey, "velora.locale");
  assert.equal(LOCALE_REGISTRY.legacyCookieKey, "velora_locale");
});

test("refresh marker: legacy veloraHasRefresh still triggers session restore (no forced logout)", async () => {
  fakeWindow({ veloraHasRefresh: "1" });
  let calls = 0;
  (globalThis as any).fetch = async () => { calls++; return new Response("{}", { status: 401, headers: { "content-type": "application/json" } }); };
  const c = await freshClient();
  await c.ready().catch(() => null);
  assert.equal(calls, 1);
});

test("refresh marker: new tiraltaHasRefresh triggers restore; none -> no refresh call", async () => {
  fakeWindow({ tiraltaHasRefresh: "1" });
  let calls = 0;
  (globalThis as any).fetch = async () => { calls++; return new Response("{}", { status: 401, headers: { "content-type": "application/json" } }); };
  await (await freshClient()).ready().catch(() => null);
  assert.equal(calls, 1);
  fakeWindow({});
  calls = 0;
  assert.equal(await (await freshClient()).ready(), null);
  assert.equal(calls, 0);
});

test("refresh marker: setSession writes only the new key; clearAuth removes both", async () => {
  const store = fakeWindow({ veloraHasRefresh: "1" });
  const c = await freshClient();
  c.setSession({ accessToken: "t" } as never);
  assert.equal(store.get("tiraltaHasRefresh"), "1");
  c.clearAuth();
  assert.equal(store.has("tiraltaHasRefresh"), false);
  assert.equal(store.has("veloraHasRefresh"), false);
});

test("no velora storage/cookie names are WRITTEN outside the allowed legacy-read sites", () => {
  const roots = [resolve(process.cwd(), "src"), resolve(process.cwd(), "../../web/src")];
  const allowed = /registry\.ts$|I18nProvider\.tsx$|client\.ts$|storageKeysRename\.test\.ts$/;
  const bad: string[] = [];
  const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const n = e.name; if (n === "node_modules" || n === ".next") continue; const p = join(d, n); if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(n) && !allowed.test(p) && /velora_locale|velora\.locale|veloraHasRefresh/.test(readFileSync(p, "utf8"))) bad.push(p); } };
  for (const r of roots) { try { walk(r); } catch {} }
  assert.deepEqual(bad, []);
});

test("pre-paint script literals match LOCALE_REGISTRY keys", () => {
  const src = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../../../../web/src/i18n/I18nProvider.tsx"), "utf8");
  for (const [v, k] of [["S", LOCALE_REGISTRY.storageKey], ["S2", LOCALE_REGISTRY.legacyStorageKey], ["C", LOCALE_REGISTRY.cookieKey], ["C2", LOCALE_REGISTRY.legacyCookieKey]]) {
    assert.ok(src.includes(`${v}='${k}'`), `${v} literal must equal registry ${k}`);
  }
});

import { createSeedState } from "@/lib/demo/seed";

const STORAGE_KEY = "secretsanta.sorted.v1";

let state = null;
let version = 0;
const listeners = new Set();

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked — the session still works in memory */
  }
}

function read() {
  if (state) return state;
  if (typeof window === "undefined") {
    state = createSeedState();
    return state;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    state = raw ? { ...createSeedState(), ...JSON.parse(raw) } : createSeedState();
  } catch {
    state = createSeedState();
  }
  return state;
}

export function getState() {
  return read();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getVersion() {
  return version;
}

export function update(mutator) {
  const current = read();
  const next = mutator(current);
  state = { ...current, ...(next || {}) };
  version += 1;
  persist();
  listeners.forEach((listener) => listener());
  return state;
}

export function resetDemo() {
  state = createSeedState();
  version += 1;
  persist();
  listeners.forEach((listener) => listener());
}

export function makeId(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function inviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}
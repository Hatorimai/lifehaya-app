// 遊び方の数字を集める（アクセス解析）。Web 版と同じ受け口（nazohako.pages.dev/api/ev → Cloudflare D1）に送る。
// 名前・メール・自由入力・端末の ID は送らない。送るのは、ランダムな番号と、ゲームの中の出来事と数字だけ。
// 「記録」タブで止められる（止めると、ためていた分も消す）。
// 開発中（__DEV__）と Web 版のアプリは送らない（テストの数字を本番に混ぜない）。
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions, PixelRatio, Platform } from 'react-native';
import * as L from './logic';

const ENDPOINT = 'https://nazohako.pages.dev/api/ev';
const VERSION = 'app-1.0.0';
const K = { aid: 'lifehaya:aid', q: 'lifehaya:inc:q', on: 'lifehaya:inc:track' };
const MAX_Q = 400, BATCH = 60, EVERY = 20000;

const rid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
let on = true, aid = '', sid = rid(), seq = 0, ctxSent = false, sending = false;
let queue: object[] = [];
const t0 = Date.now();
const sendOk = () => on && !__DEV__ && Platform.OS !== 'web';

export async function initTrack() {
  try {
    const [a, q, o] = await Promise.all([AsyncStorage.getItem(K.aid), AsyncStorage.getItem(K.q), AsyncStorage.getItem(K.on)]);
    on = o !== '0';
    aid = a || rid();
    if (!a) AsyncStorage.setItem(K.aid, aid).catch(() => {});
    const parsed = q ? JSON.parse(q) : [];
    if (Array.isArray(parsed) && on) queue = parsed.concat(queue);
  } catch { aid = aid || rid(); }
  setInterval(() => { flush(); }, EVERY);
}

export const trackEnabled = () => on;
export function setTrackEnabled(v: boolean) {
  on = v;
  AsyncStorage.setItem(K.on, v ? '1' : '0').catch(() => {});
  if (!v) { queue = []; AsyncStorage.removeItem(K.q).catch(() => {}); }
}

type Data = Record<string, number | string | boolean>;
export function track(name: string, s: L.State | null, d: Data = {}) {
  if (!on) return;
  const clean: Record<string, number | string> = {};
  for (const [k, v] of Object.entries(d)) {
    if (typeof v === 'number' && Number.isFinite(v)) clean[k] = Math.round(v * 1000) / 1000;
    else if (typeof v === 'boolean') clean[k] = v ? 1 : 0;
    else if (typeof v === 'string') clean[k] = v.slice(0, 60);
  }
  const e: Record<string, unknown> = { n: name, t: Date.now() - t0, q: seq++, d: clean };
  if (s) { e.age = Math.round(L.age(s) * 10) / 10; e.worth = Math.round(L.netWorth(s)); }
  queue.push(e);
  if (queue.length > MAX_Q) queue.splice(0, queue.length - MAX_Q);
  AsyncStorage.setItem(K.q, JSON.stringify(queue)).catch(() => {});
}

// 操作の前と後を比べて、起きたことを記録する（画面の各ボタンに記録を書かずに済む）。
export type Snap = { rank: number; qual: number; offer: boolean; ups: Record<string, number>; biz: Record<string, number>; alloc: L.Alloc; done: boolean; taps: number };
export const snap = (s: L.State): Snap => ({ rank: s.rank, qual: s.qual, offer: !!s.offer, ups: { ...s.ups }, biz: { ...s.biz }, alloc: { ...s.alloc }, done: !!s.done, taps: s.taps });
export function diff(b: Snap, s: L.State) {
  if (s.qual > b.qual) track('qual', s, { q: s.qual });
  if (!b.offer && s.offer) track('offer', s, { rank: s.rank });
  if (s.rank > b.rank) track('promo_accept', s, { rank: s.rank });
  else if (b.offer && !s.offer) track('promo_decline', s, { rank: s.rank });
  for (const u of L.UPGRADES) if (L.lv(s.ups, u.id) > L.lv(b.ups, u.id)) track('buy_up', s, { id: u.id, lv: L.lv(s.ups, u.id) });
  for (const z of L.BIZ) if (L.lv(s.biz, z.id) > L.lv(b.biz, z.id)) track('buy_biz', s, { id: z.id, lv: L.lv(s.biz, z.id) });
  for (const k of Object.keys(s.alloc) as (keyof L.Alloc)[]) if (s.alloc[k] !== b.alloc[k]) track('alloc', s, { key: k, v: s.alloc[k], ...s.alloc });
  if (s.taps > b.taps && s.taps % 25 === 0) track('tap25', s, { taps: s.taps });
  if (!b.done && s.done) track('life_end', s, { reason: s.done.reason, points: s.done.points, grade: L.lifeGrade(s).total, happy: L.avgHappy(s), rank: s.rank, qual: s.qual, lives: s.lives });
}

function context() {
  const w = Dimensions.get('window');
  let lang = '', tz = 0;
  try { lang = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 12); } catch { /* 読めない */ }
  tz = -new Date().getTimezoneOffset();
  return { v: VERSION, schema: 1, app: 1, os: Platform.OS, osv: String(Platform.Version).slice(0, 12), vw: Math.round(w.width), vh: Math.round(w.height), dpr: PixelRatio.get(), lang, tz, path: 'app' };
}

export async function flush() {
  if (!sendOk() || sending || !queue.length || !aid) return false;
  const part = queue.slice(0, BATCH);
  const body = JSON.stringify({ aid, sid, ctx: ctxSent ? undefined : context(), ev: part });
  sending = true;
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
    if (res.ok || res.status === 204) {
      ctxSent = true;
      queue.splice(0, part.length);
      if (queue.length) AsyncStorage.setItem(K.q, JSON.stringify(queue)).catch(() => {}); else AsyncStorage.removeItem(K.q).catch(() => {});
      return true;
    }
  } catch { /* 通信なし：端末に残して次に送る */ } finally { sending = false; }
  return false;
}

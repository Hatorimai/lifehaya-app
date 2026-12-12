// ライフ早回し（インクリメンタル版）の計算。React・画面・保存に触れない純粋な処理。
// お金はすべて「万円」。1 回の tick = 1 週。数字はゲーム用に単純化している（バランスはあとで詰める）。

export const START_AGE = 22;
export const END_AGE = 80;
export const WEEKS_PER_YEAR = 52;
export const DAYS_WORK = 5;

export type Alloc = { sleep: number; work: number; study: number; side: number };
export type Offer = { rank: number; weeksLeft: number };
export type Choice = { label: string; effect: (s: State) => string };
export type Event = { id: string; title: string; text: string; choices: Choice[] };

export type State = {
  v: 1;
  week: number;
  cash: number;
  fund: number;
  saveRate: number;     // 余ったお金のうち積立に回す割合
  alloc: Alloc;         // 1 日の時間（残りが自由時間）
  studyXp: number;      // 勉強した時間の合計
  qual: number;         // 取った資格の数
  sideXp: number;       // 副業した時間の合計
  rank: number;         // 仕事の段（0 から）
  rankSince: number;    // その段になった週
  nextOfferAt: number;  // 断ったあと、次に話が来る週
  offer: Offer | null;
  ups: Record<string, number>;   // 買ったもの（暮らしの道具）
  biz: Record<string, number>;   // 持っている事業
  health: number;
  happy: number;
  heir: number;         // 前の人生から受け継いだ「経験」
  lives: number;
  best: number;         // これまでの最高の総資産
  happySum: number;     // しあわせの合計（平均を出す）
  earned: number;       // 生涯の稼ぎ
  taps: number;
  log: { week: number; text: string }[];
  eventAt: number;
  done: null | { reason: 'age' | 'health'; points: number };
  opened: string[];     // 開いた（使えるようになった）道具・事業の id
  savedAt: number;      // 最後に保存した時刻（離れていた時間を出す）
};

// ── 仕事の段（職業名は決めない。どの道でも通じる呼び方）──
export const RANKS = [
  { name: '見習い', mult: 1 },
  { name: '一人前', mult: 1.15 },
  { name: '中堅', mult: 1.3 },
  { name: 'リーダー', mult: 1.5 },
  { name: 'マネージャー', mult: 1.75 },
  { name: '責任者', mult: 2.05 },
  { name: '経営陣', mult: 2.4 },
];

// ── 暮らしの道具（お金で時間や伸びを買う。買うほど高くなる）──
export const UPGRADES = [
  { id: 'helper', name: '時短家電', desc: '家事 -20分/日', base: 15, grow: 2.2, max: 4 },
  { id: 'course', name: '講座・スクール', desc: '勉強の進み +25%', base: 20, grow: 1.9, max: 6 },
  { id: 'pc', name: 'いいパソコン', desc: '副業の稼ぎ +20%', base: 25, grow: 1.9, max: 8 },
  { id: 'gym', name: 'ジム通い', desc: '健康の回復 +30%', base: 12, grow: 2.0, max: 4 },
  { id: 'house', name: 'いい部屋に住む', desc: 'しあわせ +4・家賃 +2万/月', base: 30, grow: 2.4, max: 4 },
];

// ── 自分の事業（持っているだけで毎週お金が入る。副業の経験で開く）──
export const BIZ = [
  { id: 'blog', name: 'ブログ・発信', base: 8, grow: 1.15, income: 0.06, needSide: 0 },
  { id: 'shop', name: 'ネットショップ', base: 60, grow: 1.15, income: 0.5, needSide: 200 },
  { id: 'app', name: 'アプリ開発', base: 350, grow: 1.16, income: 3, needSide: 800 },
  { id: 'rent', name: '部屋を貸す', base: 1800, grow: 1.17, income: 14, needSide: 2000 },
  { id: 'company', name: '小さな会社', base: 9000, grow: 1.18, income: 70, needSide: 5000 },
];

export const QUALS = ['基本の資格', '実務の資格', '専門の資格', '上級の資格', '難関の資格', '最難関の資格', '博士級', '第一人者'];

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export function newGame(heir = 0, lives = 0, best = 0): State {
  return {
    v: 1, week: 0, cash: 30 + heir * 5, fund: 0, saveRate: 0.2,
    alloc: { sleep: 7, work: 8, study: 1, side: 0 },
    studyXp: 0, qual: 0, sideXp: 0,
    rank: 0, rankSince: 0, nextOfferAt: 0, offer: null,
    ups: {}, biz: {},
    health: 90, happy: 60, heir, lives, best,
    happySum: 0, earned: 0, taps: 0,
    log: [{ week: 0, text: lives ? `${lives + 1} 回目の人生がはじまった（経験 ${heir}）` : '22歳、ひとり暮らしの部屋からスタート' }],
    eventAt: 20, done: null, opened: ['helper'], savedAt: 0,
  };
}

export const age = (s: State) => START_AGE + s.week / WEEKS_PER_YEAR;
export const ageText = (s: State) => {
  const m = Math.floor((s.week % WEEKS_PER_YEAR) / (WEEKS_PER_YEAR / 12));
  return `${Math.floor(age(s))}歳 ${m}か月`;
};
export const netWorth = (s: State) => s.cash + s.fund;
export const lv = (o: Record<string, number>, id: string) => o[id] || 0;

export const houseworkHours = (s: State) => Math.max(0, 2 - lv(s.ups, 'helper') / 3);
export const freeHours = (s: State, a: Alloc = s.alloc) =>
  24 - a.sleep - a.work - a.study - a.side - houseworkHours(s);

export const LIMITS = { sleep: [4, 10], work: [0, 14], study: [0, 8], side: [0, 8] } as const;
export function canSet(s: State, key: keyof Alloc, value: number) {
  const [lo, hi] = LIMITS[key];
  if (value < lo || value > hi) return false;
  return freeHours(s, { ...s.alloc, [key]: value }) >= 0;
}

// 時給（万円）
export const qualMult = (q: number) => 1 + 0.08 * q;
export const heirMult = (s: State) => 1 + 0.05 * s.heir;
export function wage(s: State, rank = s.rank, qual = s.qual) {
  return 0.13 * RANKS[rank].mult * qualMult(qual) * heirMult(s);
}
const overtimeOf = (a: Alloc) => Math.max(0, a.work - 8);
export function workIncome(s: State, a: Alloc = s.alloc) {
  const base = Math.min(a.work, 8), ot = overtimeOf(a);
  return (base + ot * 1.25) * wage(s) * DAYS_WORK;
}
export const sideLevel = (s: State) => Math.floor(Math.sqrt(s.sideXp / 50));
export function sideRate(s: State) {
  return 0.04 * (1 + 0.2 * lv(s.ups, 'pc')) * (1 + 0.25 * sideLevel(s)) * heirMult(s);
}
export const sideIncome = (s: State, a: Alloc = s.alloc) => a.side * 7 * sideRate(s);
export const bizIncome = (s: State) => BIZ.reduce((n, b) => n + lv(s.biz, b.id) * b.income, 0) * heirMult(s);
export function costs(s: State) {
  const rent = 7 + 2 * lv(s.ups, 'house');
  const living = 9 + (age(s) > 30 ? 2 : 0);
  const medical = Math.max(0, 40 - s.health) * 0.3;   // 体をこわすと医療費がかさむ（月）
  return ((rent + living + medical) * 12) / WEEKS_PER_YEAR;
}
export function weekNet(s: State, a: Alloc = s.alloc) {
  return workIncome(s, a) + sideIncome(s, a) + bizIncome(s) - costs(s);
}

// 次の資格までの勉強時間
export const qualNeed = (q: number) => Math.round(250 * 1.55 ** q);
export const studyRate = (s: State) => 1 + 0.25 * lv(s.ups, 'course');

// 健康・しあわせが向かう先（ここへ少しずつ近づく）
export function healthTarget(s: State, a: Alloc = s.alloc) {
  let t = 85;
  t -= Math.max(0, 7 - a.sleep) * 14;
  t -= overtimeOf(a) * 6;
  t -= Math.max(0, age(s) - 50) * 0.8;
  t += lv(s.ups, 'gym') * 3;
  return clamp(t, 5, 100);
}
export function happyTarget(s: State, a: Alloc = s.alloc) {
  const free = freeHours(s, a);
  let t = 35 + free * 5;
  t -= overtimeOf(a) * 4;
  t -= Math.max(0, s.rank - 2) * 2;               // 責任の重さ
  t += lv(s.ups, 'house') * 4;
  t += Math.min(10, bizIncome(s) * 2);            // 自分で稼げている手応え
  t -= Math.max(0, 60 - s.health) * 0.5;
  return clamp(t, 0, 100);
}

// 時間を 1 時間動かしたときの変化（トレードオフを見せる）
export function previewDelta(s: State, key: keyof Alloc, d: number) {
  const a = { ...s.alloc, [key]: s.alloc[key] + d };
  return {
    money: weekNet(s, a) - weekNet(s),
    happy: happyTarget(s, a) - happyTarget(s),
    health: healthTarget(s, a) - healthTarget(s),
  };
}

export const upCost = (s: State, id: string) => {
  const u = UPGRADES.find(x => x.id === id)!;
  return Math.round(u.base * u.grow ** lv(s.ups, id));
};
export const bizCost = (s: State, id: string) => {
  const b = BIZ.find(x => x.id === id)!;
  return Math.round(b.base * b.grow ** lv(s.biz, id));
};

function addLog(s: State, text: string) {
  s.log.unshift({ week: s.week, text });
  if (s.log.length > 60) s.log.length = 60;
}

export function buyUp(s: State, id: string) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u || !isOpen(s, id) || lv(s.ups, id) >= u.max) return false;
  const c = upCost(s, id);
  if (s.cash < c) return false;
  s.cash -= c;
  s.ups[id] = lv(s.ups, id) + 1;
  if (!canSet(s, 'sleep', s.alloc.sleep)) s.alloc.side = Math.max(0, s.alloc.side - 1);
  addLog(s, `${u.name}を手に入れた（${u.desc}）`);
  return true;
}
export function buyBiz(s: State, id: string) {
  const b = BIZ.find(x => x.id === id);
  if (!b || !isOpen(s, id)) return false;
  const c = bizCost(s, id);
  if (s.cash < c) return false;
  s.cash -= c;
  s.biz[id] = lv(s.biz, id) + 1;
  if (s.biz[id] === 1) addLog(s, `${b.name}をはじめた`);
  return true;
}

// ── 開いていく道具と事業（最初から全部は見せない）──
// 条件を満たすと開き、一度開いたら閉じない。hint は開く前に見せる手がかり。
export const UNLOCKS: Record<string, { hint: string; test: (s: State) => boolean }> = {
  helper: { hint: '最初から', test: () => true },
  course: { hint: '勉強を続けて、最初の資格に合格する', test: s => s.qual >= 1 },
  gym: { hint: '健康が 70 を切る、または 25 歳になる', test: s => s.health < 70 || age(s) >= 25 },
  pc: { hint: '副業を少しでもやってみる', test: s => s.sideXp >= 30 },
  house: { hint: '総資産が 300 万円をこえる', test: s => netWorth(s) >= 300 },
  blog: { hint: '副業を少しでもやってみる', test: s => s.sideXp >= 30 },
  shop: { hint: '副業の経験 200 時間', test: s => s.sideXp >= 200 },
  app: { hint: '副業の経験 800 時間', test: s => s.sideXp >= 800 },
  rent: { hint: '副業の経験 2,000 時間', test: s => s.sideXp >= 2000 },
  company: { hint: '副業の経験 5,000 時間', test: s => s.sideXp >= 5000 },
};
export const isOpen = (s: State, id: string) => s.opened.includes(id);
const openName = (id: string) => UPGRADES.find(u => u.id === id)?.name || BIZ.find(b => b.id === id)?.name || id;
// 新しく開いたものを返す（記録とお知らせ用）
export function checkOpen(s: State) {
  const fresh: string[] = [];
  for (const [id, u] of Object.entries(UNLOCKS)) if (!s.opened.includes(id) && u.test(s)) { s.opened.push(id); fresh.push(id); }
  for (const id of fresh) if (s.week > 0) addLog(s, `「${openName(id)}」が選べるようになった`);
  return fresh.map(openName);
}

// 昇進の条件：段ごとに年数と資格が要る
export const promoYears = (rank: number) => 2 + rank * 1.5;
export const promoQual = (rank: number) => Math.ceil(rank * 0.75);
export function promoReady(s: State) {
  if (s.rank >= RANKS.length - 1 || s.offer || s.week < s.nextOfferAt) return false;
  const years = (s.week - s.rankSince) / WEEKS_PER_YEAR;
  return years >= promoYears(s.rank) && s.qual >= promoQual(s.rank) && s.alloc.work >= 6;
}
export function acceptOffer(s: State) {
  if (!s.offer) return;
  s.rank = s.offer.rank;
  s.rankSince = s.week;
  s.offer = null;
  addLog(s, `昇進して「${RANKS[s.rank].name}」になった（時給 ×${RANKS[s.rank].mult}）`);
}
export function declineOffer(s: State) {
  if (!s.offer) return;
  s.offer = null;
  s.nextOfferAt = s.week + WEEKS_PER_YEAR;
  addLog(s, '昇進の話を断った。いまの働き方を続ける');
}

// 画面のボタン「がんばる」：少しだけ稼ぎ、少しだけ疲れる
export function tap(s: State) {
  const gain = wage(s) * 0.5;
  s.cash += gain;
  s.earned += gain;
  s.taps += 1;
  s.health = clamp(s.health - 0.02, 0, 100);
  return gain;
}

// ── ときどき起きる出来事 ──
export const EVENTS: Event[] = [
  {
    id: 'trip', title: '友だちから旅行の誘い', text: '3 日間の旅行。お金はかかるけど、いい思い出になりそう。',
    choices: [
      { label: '行く（-8万円）', effect: s => { s.cash -= 8; s.happy = clamp(s.happy + 12, 0, 100); return 'しあわせ +12'; } },
      { label: 'やめておく', effect: () => 'お金は守った' },
    ],
  },
  {
    id: 'sick', title: '風邪をひいた', text: '無理して働くか、休むか。',
    choices: [
      { label: 'しっかり休む', effect: s => { s.health = clamp(s.health + 8, 0, 100); s.cash -= 2; return '健康 +8・-2万円'; } },
      { label: '無理して出る', effect: s => { s.health = clamp(s.health - 10, 0, 100); s.cash += wage(s) * 16; return '健康 -10・少し稼いだ'; } },
    ],
  },
  {
    id: 'seminar', title: '週末の勉強会', text: '参加費はかかるが、資格の勉強が進む。',
    choices: [
      { label: '参加する（-3万円）', effect: s => { s.cash -= 3; s.studyXp += 40; return '勉強 +40 時間ぶん'; } },
      { label: '休日を楽しむ', effect: s => { s.happy = clamp(s.happy + 4, 0, 100); return 'しあわせ +4'; } },
    ],
  },
  {
    id: 'crash', title: '株価が大きく下がった', text: '積立のお金が減っている。どうする？',
    choices: [
      { label: '続ける', effect: s => { s.fund *= 0.8; s.log.unshift({ week: s.week, text: '暴落でも積立を続けた' }); return '積立 -20%（いずれ戻りやすい）'; } },
      { label: '全部売る', effect: s => { s.fund *= 0.8; s.cash += s.fund; s.fund = 0; return '積立を現金にした'; } },
    ],
  },
  {
    id: 'gig', title: '知り合いから副業の依頼', text: '週末を使えば、まとまったお金になる。',
    choices: [
      { label: '受ける', effect: s => { const g = 10 + sideLevel(s) * 5; s.cash += g; s.sideXp += 30; s.happy = clamp(s.happy - 4, 0, 100); return `+${g}万円・しあわせ -4`; } },
      { label: '断る', effect: () => '週末は休んだ' },
    ],
  },
  {
    id: 'bonus', title: 'ボーナスが出た', text: '何に使う？',
    choices: [
      { label: '積立に回す', effect: s => { const b = wage(s) * 160; s.fund += b; return `積立 +${Math.round(b)}万円`; } },
      { label: 'ごほうびに使う', effect: s => { s.happy = clamp(s.happy + 10, 0, 100); return 'しあわせ +10'; } },
    ],
  },
];

export function pickEvent(s: State, r = Math.random()) {
  return EVENTS[Math.floor(r * EVENTS.length) % EVENTS.length];
}

// 1 週すすめる。起きたこと（資格・昇進の話・出来事）を返す。
export function step(s: State, r: () => number = Math.random) {
  if (s.done) return { event: null as Event | null, opened: [] as string[] };
  const a = s.alloc;
  s.week += 1;

  // 稼ぎと出費
  const income = workIncome(s) + sideIncome(s) + bizIncome(s);
  s.earned += income;
  const net = income - costs(s);
  if (net > 0) {
    s.fund += net * s.saveRate;
    s.cash += net * (1 - s.saveRate);
  } else {
    s.cash += net;
  }
  if (s.cash < 0) {           // 足りない分は積立を崩す
    s.fund += s.cash;
    s.cash = 0;
    if (s.fund < 0) { s.happy = clamp(s.happy - 1, 0, 100); s.fund = 0; }
  }
  // 積立の動き（年 5% 前後、ゆらぎあり）
  s.fund *= 1 + 0.05 / WEEKS_PER_YEAR + (r() - 0.5) * 0.02;

  // 勉強・副業
  s.studyXp += a.study * 7 * studyRate(s);
  if (s.qual < QUALS.length && s.studyXp >= qualNeed(s.qual)) {
    s.studyXp -= qualNeed(s.qual);
    s.qual += 1;
    addLog(s, `「${QUALS[s.qual - 1]}」に合格！ 時給 +8%`);
  }
  const before = sideLevel(s);
  s.sideXp += a.side * 7;
  if (sideLevel(s) > before) addLog(s, `副業の腕が上がった（Lv ${sideLevel(s)}）`);

  // 健康・しあわせ
  const hr = 0.06 * (s.health < healthTarget(s) ? 1 + 0.3 * lv(s.ups, 'gym') : 1);
  s.health += (healthTarget(s) - s.health) * hr;
  s.happy += (happyTarget(s) - s.happy) * 0.08;
  s.happySum += s.happy;

  // 昇進の話
  if (promoReady(s)) {
    s.offer = { rank: s.rank + 1, weeksLeft: 8 };
  } else if (s.offer && --s.offer.weeksLeft <= 0) {
    declineOffer(s);
  }

  s.best = Math.max(s.best, netWorth(s));
  const opened = checkOpen(s);

  // 終わり
  if (age(s) >= END_AGE || s.health <= 1) {
    const reason = s.health <= 1 ? 'health' : 'age';
    s.done = { reason, points: lifePoints(s) };
    addLog(s, reason === 'age' ? '80歳。人生をやり切った' : '体をこわしてしまった');
    return { event: null, opened };
  }

  // 出来事
  let event: Event | null = null;
  if (s.week >= s.eventAt) {
    event = pickEvent(s, r());
    s.eventAt = s.week + 26 + Math.floor(r() * 30);
  }
  return { event, opened };
}

export const avgHappy = (s: State) => (s.week ? s.happySum / s.week : s.happy);

// ── 人生の総合評価（お金だけで決めない）──
// 4 つを 25 点ずつ：お金・しあわせ・健康・仕事と学び。合計 100 点で S〜D。
export function lifeGrade(s: State) {
  const nw = Math.max(0, netWorth(s));
  const parts = [
    { key: 'お金', pts: Math.min(25, Math.round(25 * Math.log10(1 + nw / 100) / Math.log10(1 + 100000 / 100))) },
    { key: 'しあわせ', pts: Math.min(25, Math.max(0, Math.round((avgHappy(s) - 30) / 50 * 25))) },
    { key: '健康', pts: s.done?.reason === 'health' ? 0 : Math.min(25, Math.max(0, Math.round(s.health / 4))) },
    { key: '仕事と学び', pts: Math.min(25, Math.round((s.rank / (RANKS.length - 1)) * 13 + (s.qual / QUALS.length) * 12)) },
  ];
  const total = parts.reduce((n, p) => n + p.pts, 0);
  const grade = total >= 85 ? 'S' : total >= 70 ? 'A' : total >= 55 ? 'B' : total >= 40 ? 'C' : 'D';
  return { total, grade, parts };
}

// ── 離れていた間（アプリを閉じていた間）──
// 1 分 = 1 週で進める。最大 1 年（52 週）。出来事は起きない。昇進の話が来たらそこで止める（決めるのはあなた）。
export const AWAY_MAX_WEEKS = 52;
export function awayWeeks(savedAt: number, now: number) {
  if (!savedAt || now <= savedAt) return 0;
  return Math.min(AWAY_MAX_WEEKS, Math.floor((now - savedAt) / 60000));
}
export type AwaySummary = { weeks: number; worth: number; earned: number; health: number; happy: number; qual: number; opened: string[]; offer: boolean; done: boolean };
export function runAway(s: State, weeks: number, r: () => number = Math.random): AwaySummary | null {
  if (weeks <= 0 || s.done) return null;
  const b = { worth: netWorth(s), earned: s.earned, health: s.health, happy: s.happy, qual: s.qual, eventAt: s.eventAt };
  const opened: string[] = [];
  let n = 0;
  for (; n < weeks && !s.done; n++) {
    s.eventAt = s.week + 9999;                 // 留守の間は出来事なし
    const res = step(s, r);
    opened.push(...res.opened);
    if (s.offer) { n++; break; }
  }
  s.eventAt = Math.max(b.eventAt, s.week + 4);
  return {
    weeks: n, worth: netWorth(s) - b.worth, earned: s.earned - b.earned,
    health: s.health - b.health, happy: s.happy - b.happy, qual: s.qual - b.qual,
    opened, offer: !!s.offer, done: !!s.done,
  };
}
// 次の人生に持っていける「経験」
export function lifePoints(s: State) {
  return Math.floor(Math.sqrt(Math.max(0, netWorth(s)) / 1000) + avgHappy(s) / 5 + s.qual + s.rank);
}
export function nextLife(s: State) {
  const pts = s.done?.points ?? lifePoints(s);
  return newGame(s.heir + pts, s.lives + 1, s.best);
}

// 保存したものを読むとき、足りない項目をうめる（壊さない）
export function normalize(raw: unknown): State | null {
  if (!raw || typeof raw !== 'object' || (raw as State).v !== 1) return null;
  const base = newGame();
  const s = { ...base, ...(raw as State) };
  s.alloc = { ...base.alloc, ...s.alloc };
  s.ups = s.ups || {};
  s.biz = s.biz || {};
  s.log = Array.isArray(s.log) ? s.log : [];
  // 前の版のデータ：もう持っている物は開いたことにする
  s.opened = Array.isArray(s.opened) ? s.opened : [...Object.keys(s.ups), ...Object.keys(s.biz)];
  s.savedAt = typeof s.savedAt === 'number' ? s.savedAt : 0;
  return s;
}

export function money(n: number) {
  const a = Math.abs(n), sign = n < 0 ? '-' : '';
  if (a >= 10000) return `${sign}${(a / 10000).toFixed(a >= 100000 ? 0 : 2)}億円`;
  if (a >= 100) return `${sign}${Math.round(a).toLocaleString()}万円`;
  if (a >= 1) return `${sign}${a.toFixed(1)}万円`;
  return `${sign}${Math.round(a * 10000).toLocaleString()}円`;
}

// 次の資格に受かると、65 歳までにどれだけ稼ぎが増えるか（時間の投資の見える化）
export function qualLifetimeGain(s: State) {
  if (s.qual >= QUALS.length) return 0;
  const now = Math.min(s.alloc.work, 8) * wage(s) * DAYS_WORK;
  const next = Math.min(s.alloc.work, 8) * wage(s, s.rank, s.qual + 1) * DAYS_WORK;
  const weeksLeft = Math.max(0, (65 - age(s)) * WEEKS_PER_YEAR);
  return (next - now) * weeksLeft;
}
// 次の資格まであと何週か（いまの勉強時間のまま）
export function weeksToQual(s: State) {
  const per = s.alloc.study * 7 * studyRate(s);
  if (s.qual >= QUALS.length || per <= 0) return Infinity;
  return Math.ceil((qualNeed(s.qual) - s.studyXp) / per);
}

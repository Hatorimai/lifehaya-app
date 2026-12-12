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
  // 人生の節目
  married: boolean;
  kids: number[];       // 生まれた週
  owned: boolean;       // 持ち家
  loanWeeks: number;    // ローンの残り週
  loanPay: number;      // ローンの返済（月・万円）
  care: null | { until: number; mode: 'self' | 'pay' };
  retired: boolean;
  indep: boolean;       // 会社をやめて独立した
  ms: Record<string, number>;   // 節目ごとの「次に起きてよい週」（済んだものは大きな数）
  // 目標・家計・記録
  goal: string | null;
  living: number;       // 0 節約 / 1 ふつう / 2 ゆとり
  insured: boolean;
  saveGoal: string | null;
  goalFund: number;
  spent: number;        // 生涯の出費
  hrs: { work: number; study: number; side: number; free: number; family: number };
  ach: string[];
  achAll: string[];     // これまでの人生で取った実績（持ち越す）
  years: YearRow[];
  yr: { earned: number; spent: number; happySum: number; worth: number; weeks: number };
};
export type YearRow = { age: number; earned: number; spent: number; happy: number; health: number; worth: number };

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
  { id: 'mentor', name: 'メンター', desc: '勉強と副業の伸び +20%（2 回目の人生から）', base: 40, grow: 2.2, max: 3 },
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
    married: false, kids: [], owned: false, loanWeeks: 0, loanPay: 0, care: null, retired: false, indep: false, ms: {},
    goal: null, living: 1, insured: false, saveGoal: null, goalFund: 0, spent: 0,
    hrs: { work: 0, study: 0, side: 0, free: 0, family: 0 }, ach: [], achAll: [], years: [],
    yr: { earned: 0, spent: 0, happySum: 0, worth: 30 + heir * 5, weeks: 0 },
  };
}

export const age = (s: State) => START_AGE + s.week / WEEKS_PER_YEAR;
export const ageText = (s: State) => {
  const m = Math.floor((s.week % WEEKS_PER_YEAR) / (WEEKS_PER_YEAR / 12));
  return `${Math.floor(age(s))}歳 ${m}か月`;
};
export const netWorth = (s: State) => s.cash + s.fund + s.goalFund;
export const lv = (o: Record<string, number>, id: string) => o[id] || 0;

export const houseworkHours = (s: State) => Math.max(0, 2 - lv(s.ups, 'helper') / 3) + (s.care?.mode === 'self' ? 2 : 0) + (kidsUnder(s, 6) ? 1 : 0);
export const kidAge = (s: State, born: number) => (s.week - born) / WEEKS_PER_YEAR;
export const kidsHome = (s: State) => s.kids.filter(b => kidAge(s, b) < 22).length;
const kidsUnder = (s: State, a: number) => s.kids.some(b => kidAge(s, b) < a);
export const freeHours = (s: State, a: Alloc = s.alloc) =>
  24 - a.sleep - a.work - a.study - a.side - houseworkHours(s);

export const LIMITS = { sleep: [4, 10], work: [0, 14], study: [0, 8], side: [0, 8] } as const;
export function canSet(s: State, key: keyof Alloc, value: number) {
  const [lo, hi] = LIMITS[key];
  if (value < lo || value > hi) return false;
  if (key === 'work' && s.retired && value > 0) return false;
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
  if (s.retired) return pension(s);
  if (s.indep) return a.work * freelanceRate(s) * DAYS_WORK;    // 独立：残業代はないが単価が高い
  const base = Math.min(a.work, 8), ot = overtimeOf(a);
  return (base + ot * 1.25) * wage(s) * DAYS_WORK;
}
// 引退後の年金（月 12 万円 + 段ごとに少し）
export const pension = (s: State) => ((12 + s.rank * 1.5) * 12) / WEEKS_PER_YEAR;
// 独立したときの時給：副業の腕しだい
export const freelanceRate = (s: State) => Math.max(wage(s) * 1.05, sideRate(s) * 2.4);
export const sideLevel = (s: State) => Math.floor(Math.sqrt(s.sideXp / 50));
export function sideRate(s: State) {
  return 0.04 * (1 + 0.2 * lv(s.ups, 'pc') + 0.2 * lv(s.ups, 'mentor')) * (1 + 0.25 * sideLevel(s)) * heirMult(s);
}
export const sideIncome = (s: State, a: Alloc = s.alloc) => a.side * 7 * sideRate(s);
export const bizIncome = (s: State) => BIZ.reduce((n, b) => n + lv(s.biz, b.id) * b.income, 0) * heirMult(s);
// 家計の内訳（月・万円）。見直しは「暮らしの水準」と「保険」で。
export const LIVING = [{ name: '節約', cost: 7, happy: -4 }, { name: 'ふつう', cost: 9, happy: 0 }, { name: 'ゆとり', cost: 13, happy: 4 }];
export function costParts(s: State) {
  const fam = (s.married ? 1 : 0) + kidsHome(s);
  const parts = [
    { key: '家賃', v: s.owned ? 0 : 7 + 2 * lv(s.ups, 'house') + fam * 1.5 },
    { key: 'ローン', v: s.loanWeeks > 0 ? s.loanPay : 0 },
    { key: '生活費', v: LIVING[s.living].cost + (age(s) > 30 ? 2 : 0) + (s.married ? 5 : 0) + kidsHome(s) * 3 },
    { key: '子どもの学び', v: s.kids.filter(b => { const a = kidAge(s, b); return a >= 6 && a < 22; }).length * 2.5 },
    { key: '保険', v: s.insured ? 1 + fam * 0.5 : 0 },
    { key: '介護', v: s.care?.mode === 'pay' ? 8 : 0 },
    { key: '医療', v: Math.max(0, 40 - s.health) * 0.3 * (s.insured ? 0.4 : 1) },   // 体をこわすと医療費がかさむ。保険で軽くなる
  ];
  return parts;
}
export function costs(s: State) {
  return (costParts(s).reduce((n, p) => n + p.v, 0) * 12) / WEEKS_PER_YEAR;
}
export function weekNet(s: State, a: Alloc = s.alloc) {
  return workIncome(s, a) + sideIncome(s, a) + bizIncome(s) - costs(s);
}

// 次の資格までの勉強時間
export const qualNeed = (q: number) => Math.round(250 * 1.55 ** q);
export const studyRate = (s: State) => 1 + 0.25 * lv(s.ups, 'course') + 0.2 * lv(s.ups, 'mentor');

// 健康・しあわせが向かう先（ここへ少しずつ近づく）
export function healthTarget(s: State, a: Alloc = s.alloc) {
  let t = 85;
  t -= Math.max(0, 7 - a.sleep) * 14;
  t -= overtimeOf(a) * 6;
  t -= Math.max(0, age(s) - 50) * 0.8;
  t += lv(s.ups, 'gym') * 3;
  if (s.care?.mode === 'self') t -= 6;
  if (s.retired) t += 3;
  return clamp(t, 5, 100);
}
export function happyTarget(s: State, a: Alloc = s.alloc) {
  const free = freeHours(s, a);
  let t = 35 + Math.min(free, 6) * 5 + Math.max(0, free - 6) * 1.5;   // 自由時間は 6 時間をこえると効きが弱まる
  t -= overtimeOf(a) * 4;
  t -= Math.max(0, s.rank - 2) * 2;               // 責任の重さ
  t += lv(s.ups, 'house') * 4;
  t += Math.min(10, bizIncome(s) * 2);            // 自分で稼げている手応え
  t -= Math.max(0, 60 - s.health) * 0.5;
  // 家族：いるとしあわせが増えるが、一緒に過ごす時間が要る
  const famNeed = (s.married ? 1 : 0) + kidsHome(s);
  t += (s.married ? 6 : 0) + Math.min(3, kidsHome(s)) * 4 - Math.max(0, famNeed - free) * 4;
  t += (s.owned ? 5 : 0) + LIVING[s.living].happy + (s.retired ? 5 : 0) + (s.indep ? 3 : 0);
  if (s.care) t -= s.care.mode === 'self' ? 5 : 1;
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
  company: { hint: '副業の経験 5,000 時間（独立していれば 3,000 時間）', test: s => s.sideXp >= (s.indep ? 3000 : 5000) },
  mentor: { hint: '2 回目の人生から', test: s => s.lives >= 1 },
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
export type StepResult = { event: Event | null; opened: string[]; ach: string[]; year: YearRow | null };
export function step(s: State, r: () => number = Math.random, quiet = false): StepResult {
  if (s.done) return { event: null, opened: [], ach: [], year: null };
  const a = s.alloc;
  s.week += 1;

  // 稼ぎと出費
  const income = workIncome(s) + sideIncome(s) + bizIncome(s);
  const cost = costs(s);
  s.earned += income; s.spent += cost;
  s.yr.earned += income; s.yr.spent += cost;
  if (s.loanWeeks > 0 && --s.loanWeeks === 0) addLog(s, '家のローンを払い終えた！');
  if (s.care && s.week >= s.care.until) { s.care = null; addLog(s, '親の介護がひと段落した'); }
  const net = income - cost;
  if (net > 0) {
    const toGoal = s.saveGoal ? net * 0.15 : 0;
    s.goalFund += toGoal;
    s.fund += (net - toGoal) * s.saveRate;
    s.cash += (net - toGoal) * (1 - s.saveRate);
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
  s.yr.happySum += s.happy; s.yr.weeks += 1;
  // 頑張りの記録：1 週の時間を足していく
  const fam = (s.married ? 1 : 0) + kidsHome(s);
  const free = Math.max(0, freeHours(s));
  s.hrs.work += a.work * DAYS_WORK; s.hrs.study += a.study * 7; s.hrs.side += a.side * 7;
  s.hrs.family += Math.min(free, fam) * 7; s.hrs.free += Math.max(0, free - fam) * 7;
  const sg = SAVE_GOALS.find(g => g.id === s.saveGoal);
  if (sg && s.goalFund >= sg.cost) { s.goalFund -= sg.cost; s.cash += s.goalFund; s.goalFund = 0; s.saveGoal = null; sg.done(s); addLog(s, `ためたお金で「${sg.name}」を実現した！`); }

  // 昇進の話（独立・引退したら来ない）
  if (!s.indep && !s.retired && promoReady(s)) {
    s.offer = { rank: s.rank + 1, weeksLeft: 8 };
  } else if (s.offer && --s.offer.weeksLeft <= 0) {
    declineOffer(s);
  }

  s.best = Math.max(s.best, netWorth(s));
  const opened = checkOpen(s);
  const ach = checkAch(s);
  // 誕生日：1 年のふりかえり
  let year: YearRow | null = null;
  if (s.week % WEEKS_PER_YEAR === 0) {
    year = { age: Math.round(age(s)) - 1, earned: s.yr.earned, spent: s.yr.spent, happy: s.yr.weeks ? s.yr.happySum / s.yr.weeks : s.happy, health: s.health, worth: netWorth(s) - s.yr.worth };
    s.years.unshift(year); if (s.years.length > 60) s.years.length = 60;
    s.yr = { earned: 0, spent: 0, happySum: 0, worth: netWorth(s), weeks: 0 };
  }

  // 終わり
  if (age(s) >= END_AGE || s.health <= 1) {
    const reason = s.health <= 1 ? 'health' : 'age';
    s.done = { reason, points: 0 };
    s.done.points = lifePoints(s);
    addLog(s, reason === 'age' ? '80歳。人生をやり切った' : '体をこわしてしまった');
    return { event: null, opened, ach, year };
  }
  if (quiet) return { event: null, opened, ach, year };

  // 人生の節目が先。なければ、ときどきの出来事
  let event: Event | null = milestone(s, r);
  if (!event && s.week >= s.eventAt) {
    event = pickEvent(s, r());
    s.eventAt = s.week + 26 + Math.floor(r() * 30);
  }
  return { event, opened, ach, year };
}

// ── 人生の節目：結婚・子ども・家・親の介護・引退 ──
const DONE_MS = 1e9;
const later = (s: State, id: string, years: number) => { s.ms[id] = s.week + Math.round(years * WEEKS_PER_YEAR); };
const ready = (s: State, id: string) => s.week >= (s.ms[id] || 0);
export const housePrice = (s: State) => Math.round(3000 + 600 * Math.min(3, lv(s.ups, 'house')) + 300 * kidsHome(s));
export function milestone(s: State, r: () => number): Event | null {
  const g = age(s), roll = r();
  if (!s.married && g >= 26 && g < 42 && s.happy >= 45 && ready(s, 'marry') && roll < 1 / 40) {
    return { id: 'marry', title: '大切な人ができた', text: '一緒に暮らそうと話している。家族が増えると、しあわせも出費も、一緒に過ごす時間も増える。', choices: [
      { label: '結婚する（式 -30万円）', effect: x => { x.married = true; x.cash -= 30; x.happy = clamp(x.happy + 10, 0, 100); x.ms.marry = DONE_MS; addLog(x, '結婚した'); return 'しあわせ +10・生活費が増える'; } },
      { label: '今はまだ', effect: x => { later(x, 'marry', 3); return '自分の時間を大事にした'; } },
    ] };
  }
  if (s.married && s.kids.length < 3 && g >= 27 && g < 44 && ready(s, 'kid') && roll < 1 / 45) {
    const n = s.kids.length;
    return { id: 'kid', title: n ? 'もう 1 人、家族を迎える？' : '子どもを迎える？', text: '小さいうちは家のことに時間がかかり、育つまで生活費と学びのお金がかかる。でも毎日がにぎやかになる。', choices: [
      { label: '迎える', effect: x => { x.kids.push(x.week); x.happy = clamp(x.happy + 8, 0, 100); later(x, 'kid', 2); addLog(x, `${x.kids.length} 人目の子どもが生まれた`); return 'しあわせ +8・家族の時間が必要に'; } },
      { label: '今はまだ', effect: x => { later(x, 'kid', 2); return 'いまの暮らしを続ける'; } },
    ] };
  }
  const price = housePrice(s);
  if (!s.owned && g >= 30 && g < 56 && netWorth(s) >= price * 0.2 && ready(s, 'house') && roll < 1 / 50) {
    const down = Math.round(price * 0.2), pay = Math.round(((price - down) * 1.25) / (35 * 12) * 10) / 10;
    return { id: 'buyhouse', title: '家を買う？', text: `${money(price)}の家。頭金 ${money(down)}、残りは 35 年ローン（月 ${pay} 万円）。家賃がなくなり、しあわせが上がる。`, choices: [
      { label: '買う', effect: x => { let d = down; const c = Math.min(x.cash, d); x.cash -= c; d -= c; x.fund -= d; x.owned = true; x.loanWeeks = 35 * WEEKS_PER_YEAR; x.loanPay = pay; x.ms.house = DONE_MS; addLog(x, '家を買った'); return '持ち家に・毎月ローン'; } },
      { label: '賃貸のまま', effect: x => { later(x, 'house', 5); return '身軽なまま'; } },
    ] };
  }
  if (!s.care && g >= 48 && g < 63 && ready(s, 'care') && roll < 1 / 70) {
    return { id: 'care', title: '親の介護が必要になった', text: 'これから 5 年ほど。自分で看るか、お金を払って頼むか。', choices: [
      { label: '自分で看る', effect: x => { x.care = { until: x.week + 5 * WEEKS_PER_YEAR, mode: 'self' }; x.ms.care = DONE_MS; addLog(x, '親の介護をはじめた（自分で）'); return '家のことに 1 日 2 時間・健康としあわせが少し下がる'; } },
      { label: 'お金で頼む（月 8 万円）', effect: x => { x.care = { until: x.week + 5 * WEEKS_PER_YEAR, mode: 'pay' }; x.ms.care = DONE_MS; addLog(x, '親の介護をはじめた（プロに頼む）'); return '毎月 8 万円'; } },
    ] };
  }
  if (!s.retired && g >= 60 && ready(s, 'retire')) {
    return { id: 'retire', title: g >= 70 ? 'そろそろ仕事を終える？' : '引退する？', text: `引退すると働く時間は 0 に。年金（月 ${(12 + s.rank * 1.5).toFixed(1)} 万円）と、たくわえで暮らす。自由な時間としあわせが増える。`, choices: [
      { label: '引退する', effect: x => { x.retired = true; x.alloc.work = 0; x.offer = null; x.ms.retire = DONE_MS; addLog(x, '仕事を引退した'); return '自由な時間が増えた'; } },
      { label: 'まだ働く', effect: x => { later(x, 'retire', 5); return 'もう少しがんばる'; } },
    ] };
  }
  return null;
}

// ── 副業 → 独立 ──
export const INDEP_SIDE_XP = 1250;     // 副業 Lv 5
export const canIndep = (s: State) => !s.indep && !s.retired && s.sideXp >= INDEP_SIDE_XP;
export function goIndep(s: State) {
  if (!canIndep(s)) return false;
  s.indep = true; s.offer = null;
  addLog(s, '会社をやめて独立した（フリーランス）');
  return true;
}

// ── 自分で選ぶ目標 ──
export const GOALS = [
  { id: 'rich', name: 'お金持ちになる', desc: '80 歳で総資産 1 億円', check: (s: State) => netWorth(s) >= 10000, now: (s: State) => `いま ${money(netWorth(s))}` },
  { id: 'family', name: '家族としあわせに', desc: '結婚して子どもを育て、平均しあわせ 60 以上', check: (s: State) => s.married && s.kids.length > 0 && avgHappy(s) >= 60, now: (s: State) => `${s.married ? '結婚 ✓' : '結婚 −'}・子ども ${s.kids.length}・しあわせ ${avgHappy(s).toFixed(0)}` },
  { id: 'expert', name: '専門家になる', desc: '資格を 6 つ取る', check: (s: State) => s.qual >= 6, now: (s: State) => `資格 ${s.qual}/6` },
  { id: 'boss', name: '自分の会社を持つ', desc: '「小さな会社」を持つ', check: (s: State) => lv(s.biz, 'company') > 0, now: (s: State) => `副業の経験 ${Math.floor(s.sideXp)} 時間` },
  { id: 'career', name: '会社で上まで行く', desc: '「経営陣」になる', check: (s: State) => s.rank >= RANKS.length - 1, now: (s: State) => `いま ${RANKS[s.rank].name}` },
  { id: 'healthy', name: '元気に長生き', desc: '80 歳で健康 70 以上', check: (s: State) => age(s) >= END_AGE && s.health >= 70, now: (s: State) => `健康 ${s.health.toFixed(0)}` },
];
export const goalOf = (s: State) => GOALS.find(g => g.id === s.goal) || null;
export function setGoal(s: State, id: string) {
  const g = GOALS.find(x => x.id === id); if (!g) return false;
  s.goal = id; addLog(s, `目標：「${g.name}」（${g.desc}）`);
  return true;
}

// ── 目的の貯金（大きな買い物）──
export const SAVE_GOALS = [
  { id: 'trip', name: '大きな旅行', cost: 60, desc: 'しあわせ +15', done: (s: State) => { s.happy = clamp(s.happy + 15, 0, 100); } },
  { id: 'car', name: '車', cost: 250, desc: '家族の時間が楽に（しあわせ +6）', done: (s: State) => { s.ups.car = 1; s.happy = clamp(s.happy + 6, 0, 100); } },
  { id: 'reform', name: '家のリフォーム', cost: 500, desc: '部屋が 1 段よくなる', done: (s: State) => { s.ups.house = Math.min(4, lv(s.ups, 'house') + 1); } },
];
export function setSaveGoal(s: State, id: string | null) {
  if (id && !SAVE_GOALS.some(g => g.id === id)) return false;
  if (!id) { s.cash += s.goalFund; s.goalFund = 0; }
  s.saveGoal = id;
  return true;
}

// ── 実績（頑張りの記録）──
export const ACH: { id: string; name: string; test: (s: State) => boolean }[] = [
  { id: 'q1', name: 'はじめての合格', test: s => s.qual >= 1 },
  { id: 'q4', name: '資格 4 つ', test: s => s.qual >= 4 },
  { id: 'q8', name: '第一人者', test: s => s.qual >= QUALS.length },
  { id: 'r3', name: 'リーダーになった', test: s => s.rank >= 3 },
  { id: 'r6', name: '経営陣', test: s => s.rank >= 6 },
  { id: 'side', name: '副業で稼げる腕', test: s => sideLevel(s) >= 4 },
  { id: 'indep', name: '独立した', test: s => s.indep },
  { id: 'biz', name: 'はじめての事業', test: s => Object.keys(s.biz).length > 0 },
  { id: 'company', name: '社長', test: s => lv(s.biz, 'company') > 0 },
  { id: 'm1000', name: '総資産 1,000 万円', test: s => netWorth(s) >= 1000 },
  { id: 'm1oku', name: '総資産 1 億円', test: s => netWorth(s) >= 10000 },
  { id: 'married', name: '結婚した', test: s => s.married },
  { id: 'parent', name: '親になった', test: s => s.kids.length > 0 },
  { id: 'home', name: 'マイホーム', test: s => s.owned },
  { id: 'loan', name: 'ローン完済', test: s => s.owned && s.loanWeeks === 0 },
  { id: 'happy80', name: 'しあわせ 80', test: s => s.happy >= 80 },
  { id: 'study1000', name: '勉強 1,000 時間', test: s => s.hrs.study >= 1000 },
  { id: 'family5000', name: '家族の時間 5,000 時間', test: s => s.hrs.family >= 5000 },
  { id: 'retired', name: 'ゆっくり引退', test: s => s.retired },
  { id: 'age80', name: '80 歳まで生き切った', test: s => age(s) >= END_AGE },
];
export function checkAch(s: State) {
  const got: string[] = [];
  for (const a of ACH) if (!s.ach.includes(a.id) && a.test(s)) {
    s.ach.push(a.id); got.push(a.name);
    if (!s.achAll.includes(a.id)) s.achAll.push(a.id);
    if (s.week > 0) addLog(s, `実績「${a.name}」`);
  }
  return got;
}
// 何を頑張った人生か：いちばん時間を使ったもの
export function lifeTitle(s: State) {
  const h = s.hrs;
  const list: [string, number][] = [['仕事に打ち込んだ人生', h.work], ['学び続けた人生', h.study * 1.6], ['自分の力で稼いだ人生', h.side * 1.6], ['家族と過ごした人生', h.family * 1.4], ['自分の時間を楽しんだ人生', h.free]];
  return list.sort((a, b) => b[1] - a[1])[0][0];
}

export const avgHappy = (s: State) => (s.week ? s.happySum / s.week : s.happy);

// ── 人生の総合評価（お金だけで決めない）──
// 総資産 35・しあわせ 35・頑張りの記録（実績と目標）30。合計 100 点で S〜D。
export function lifeGrade(s: State) {
  const nw = Math.max(0, netWorth(s));
  const goal = goalOf(s);
  const parts = [
    { key: '総資産', max: 35, pts: Math.min(35, Math.round(35 * Math.log10(1 + nw / 100) / Math.log10(1 + 100000 / 100))) },
    { key: 'しあわせ', max: 35, pts: Math.min(35, Math.max(0, Math.round((avgHappy(s) - 30) / 50 * 35 - (s.done?.reason === 'health' ? 10 : 0)))) },
    { key: '頑張りの記録', max: 30, pts: Math.min(30, Math.round((s.ach.length / ACH.length) * 20) + (goal && goal.check(s) ? 10 : 0)) },
  ];
  const total = parts.reduce((n, p) => n + p.pts, 0);
  const grade = total >= 85 ? 'S' : total >= 70 ? 'A' : total >= 55 ? 'B' : total >= 40 ? 'C' : 'D';
  return { total, grade, parts };
}

// ── 離れていた間（アプリを閉じていた間）──
// 1 分 = 1 週で進める。最大 8 時間ぶん（480 週）。出来事・節目は起きない。昇進の話が来たらそこで止める（決めるのはあなた）。
export const AWAY_MAX_WEEKS = 480;
export function awayWeeks(savedAt: number, now: number) {
  if (!savedAt || now <= savedAt) return 0;
  return Math.min(AWAY_MAX_WEEKS, Math.floor((now - savedAt) / 60000));
}
export type AwaySummary = { weeks: number; worth: number; earned: number; health: number; happy: number; qual: number; opened: string[]; offer: boolean; done: boolean };
export function runAway(s: State, weeks: number, r: () => number = Math.random): AwaySummary | null {
  if (weeks <= 0 || s.done) return null;
  const b = { worth: netWorth(s), earned: s.earned, health: s.health, happy: s.happy, qual: s.qual, eventAt: s.eventAt, ach: s.ach.length };
  const opened: string[] = [];
  let n = 0;
  for (; n < weeks && !s.done; n++) {
    const res = step(s, r, true);
    opened.push(...res.opened, ...res.ach.map(a => `実績「${a}」`));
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
  const g = goalOf(s);
  return Math.floor(Math.sqrt(Math.max(0, netWorth(s)) / 1000) + avgHappy(s) / 5 + s.qual + s.rank + s.ach.length / 2 + (g && g.check(s) ? 5 : 0));
}
export function nextLife(s: State) {
  const pts = s.done?.points ?? lifePoints(s);
  const n = newGame(s.heir + pts, s.lives + 1, s.best);
  // 持ち越し：前の人生で開いた道具・事業は最初から開いている。実績の記録も残る
  n.opened = Array.from(new Set([...n.opened, ...s.opened]));
  n.achAll = s.achAll.slice();
  return n;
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
  s.kids = Array.isArray(s.kids) ? s.kids : [];
  s.ms = s.ms && typeof s.ms === 'object' ? s.ms : {};
  s.hrs = { ...base.hrs, ...(s.hrs || {}) };
  s.ach = Array.isArray(s.ach) ? s.ach : [];
  s.achAll = Array.isArray(s.achAll) ? s.achAll : [...s.ach];
  s.years = Array.isArray(s.years) ? s.years : [];
  s.yr = s.yr ? { ...base.yr, ...s.yr } : { ...base.yr, worth: s.cash + s.fund };
  if (typeof s.living !== 'number' || !LIVING[s.living]) s.living = 1;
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

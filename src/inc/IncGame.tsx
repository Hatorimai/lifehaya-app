// ライフ早回し（インクリメンタル版）の画面。計算は ./logic.ts、ここは見せ方と操作だけ。
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as L from './logic';
import RoomView from './RoomView';
import * as T from './track';

const SAVE_KEY = 'lifehaya:inc:v1';
const C = {
  bg: '#fbf6ee', card: '#ffffff', ink: '#3b2f25', sub: '#8a7a6a', line: '#ece2d3',
  green: '#4f8a5b', red: '#c8644a', blue: '#4a7fb0', gold: '#d9a441', teal: '#3f7f7a',
  sleep: '#8fa8c8', work: '#d9a441', study: '#6aa57a', side: '#c98a5a', free: '#e8dcc8', house: '#cbbfae',
};
const SPEEDS = [0, 1.7, 5, 14];       // 0 = 止める。1 秒あたりの週（ふつうの速さで 1 回の人生 約 30 分）
const TABS = ['ホーム', '時間', '仕事', '成長', '記録'] as const;
type Tab = (typeof TABS)[number];

const haptic = (kind: 'light' | 'medium' | 'success' = 'light') => {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};
const sign = (n: number, unit = '') => `${n >= 0 ? '+' : ''}${unit === '万' ? L.money(n) : n.toFixed(0)}`;

export default function IncGame() {
  const sRef = useRef<L.State>(L.newGame());
  const [, setTick] = useState(0);
  const redraw = useCallback(() => setTick(t => t + 1), []);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>('ホーム');
  const [speed, setSpeed] = useState(1);
  const [event, setEvent] = useState<L.Event | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [away, setAway] = useState<L.AwaySummary | null>(null);
  const [year, setYear] = useState<L.YearRow | null>(null);
  const s = sRef.current;

  // 読み込み・保存
  useEffect(() => {
    AsyncStorage.getItem(SAVE_KEY)
      .then(raw => {
        const v = raw ? L.normalize(JSON.parse(raw)) : null;
        if (!v) return;
        sRef.current = v;
        const sum = L.runAway(v, L.awayWeeks(v.savedAt, Date.now()));
        if (sum && sum.weeks > 0) { setAway(sum); T.track('away', v, { weeks: sum.weeks, worth: sum.worth }); }
      })
      .catch(() => {})
      .finally(() => {
        setLoaded(true); redraw();
        T.initTrack().then(() => T.track('open', sRef.current, { lives: sRef.current.lives, heir: sRef.current.heir }));
      });
  }, [redraw]);
  const save = useCallback(() => { sRef.current.savedAt = Date.now(); AsyncStorage.setItem(SAVE_KEY, JSON.stringify(sRef.current)).catch(() => {}); }, []);
  useEffect(() => {
    const sub = AppState.addEventListener('change', st => { if (st !== 'active') { save(); T.track('leave', sRef.current); T.flush(); } });
    return () => sub.remove();
  }, [save]);

  // 時間を進める
  const needGoal = loaded && !s.goal && !s.done && !away;
  const paused = !loaded || !!event || !!away || needGoal || !!s.done || speed === 0;
  useEffect(() => {
    if (!year) return;
    const id = setTimeout(() => setYear(null), 5000);
    return () => clearTimeout(id);
  }, [year]);
  useEffect(() => {
    if (paused) return;
    const perSec = SPEEDS[speed];
    const id = setInterval(() => {
      const st = sRef.current;
      const beforeQual = st.qual, beforeRank = st.rank, hadOffer = !!st.offer, b = T.snap(st);
      const { event: ev, opened, ach, year } = L.step(st);
      if (ach.length) { haptic('success'); setToast(`実績「${ach.join('」「')}」`); for (const a of ach) T.track('ach', st, { name: a }); }
      if (year) { setYear(year); T.track('year', st, { earned: year.earned, spent: year.spent, happy: year.happy, worth: year.worth }); }
      T.diff(b, st);
      if (opened.length) { haptic('success'); setToast(`新しく「${opened.join('」「')}」が選べるようになった！ 成長タブへ`); for (const o of opened) T.track('unlock', st, { name: o }); }
      if (ev) T.track('event', st, { id: ev.id });
      if (st.week % 260 === 0) T.track('year5', st, { rank: st.rank, qual: st.qual, health: Math.round(st.health), happy: Math.round(st.happy), net: L.weekNet(st), speed });
      if (st.qual > beforeQual) { haptic('success'); setToast(`合格！「${L.QUALS[st.qual - 1]}」`); }
      if (!hadOffer && st.offer) { haptic('medium'); setToast('昇進の話が来た！ 仕事タブで決めよう'); }
      if (st.rank > beforeRank) haptic('success');
      if (ev) { setEvent(ev); haptic('medium'); }
      if (st.week % 8 === 0 || ev || st.done) save();
      redraw();
    }, 1000 / perSec);
    return () => clearInterval(id);
  }, [paused, speed, redraw, save]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const act = (fn: (st: L.State) => unknown, kind: 'light' | 'medium' | 'success' = 'light') => {
    const b = T.snap(sRef.current);
    const ok = fn(sRef.current);
    T.diff(b, sRef.current);
    if (ok !== false) haptic(kind);
    save();
    redraw();
  };

  if (!loaded) return <View style={[st.fill, { backgroundColor: C.bg }]} />;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[st.fill, { backgroundColor: C.bg }]}>
      <Header s={s} speed={speed} setSpeed={setSpeed} />
      <View style={st.fill}>
        {tab === 'ホーム' && <Home s={s} act={act} goto={setTab} year={year} />}
        {tab === '時間' && <TimeTab s={s} act={act} />}
        {tab === '仕事' && <WorkTab s={s} act={act} />}
        {tab === '成長' && <GrowTab s={s} act={act} />}
        {tab === '記録' && <LogTab s={s} reset={() => { T.track('reset', sRef.current); sRef.current = L.newGame(); save(); redraw(); }} />}
      </View>
      <View style={st.tabs}>
        {TABS.map(t => (
          <Pressable key={t} onPress={() => { setTab(t); haptic(); T.track('tab', sRef.current, { tab: TABS.indexOf(t) }); }} style={[st.tab, tab === t && st.tabOn]} accessibilityRole="tab">
            <Text style={[st.tabText, tab === t && { color: C.teal }]}>{t}</Text>
            {t === '仕事' && s.offer ? <View style={st.dot} /> : null}
          </Pressable>
        ))}
      </View>
      {toast ? <View style={st.toast} pointerEvents="none"><Text style={st.toastText}>{toast}</Text></View> : null}
      <EventModal event={event} onPick={c => { T.track('event_pick', sRef.current, { id: event?.id || '', choice: event ? event.choices.indexOf(c) : -1 }); const msg = c.effect(sRef.current); setEvent(null); setToast(msg); save(); redraw(); }} />
      <GoalModal visible={needGoal} s={s} onPick={id => { act(st2 => L.setGoal(st2, id), 'success'); T.track('goal', sRef.current, { id }); }} />
      <AwayModal sum={away} onClose={() => { setAway(null); save(); haptic(); }} />
      <DoneModal s={s} onNext={() => { sRef.current = L.nextLife(sRef.current); T.track('next_life', sRef.current, { lives: sRef.current.lives, heir: sRef.current.heir }); save(); setTab('ホーム'); redraw(); haptic('success'); }} />
    </SafeAreaView>
  );
}

function Header({ s, speed, setSpeed }: { s: L.State; speed: number; setSpeed: (n: number) => void }) {
  const lifePct = (L.age(s) - L.START_AGE) / (L.END_AGE - L.START_AGE);
  return (
    <View style={st.header}>
      <View style={st.row}>
        <Text style={st.age}>{L.ageText(s)}</Text>
        <View style={st.speeds}>
          {SPEEDS.map((v, i) => (
            <Pressable key={i} onPress={() => { setSpeed(i); haptic(); }} style={[st.speed, speed === i && st.speedOn]} accessibilityLabel={i === 0 ? '止める' : `${v}倍`}>
              <Text style={[st.speedText, speed === i && { color: '#fff' }]}>{i === 0 ? 'Ⅱ' : '▶'.repeat(i)}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={st.lifeBar}><View style={[st.lifeFill, { width: `${lifePct * 100}%` }]} /></View>
    </View>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={st.row}><Text style={st.small}>{label}</Text><Text style={st.smallBold}>{Math.round(value)}</Text></View>
      <View style={st.meter}><View style={[st.meterFill, { width: `${value}%`, backgroundColor: color }]} /></View>
    </View>
  );
}

function DayBar({ s, compact = false }: { s: L.State; compact?: boolean }) {
  const a = s.alloc, hw = L.houseworkHours(s), free = Math.max(0, L.freeHours(s));
  const parts = [
    { k: '睡眠', h: a.sleep, c: C.sleep }, { k: '仕事', h: a.work, c: C.work }, { k: '勉強', h: a.study, c: C.study },
    { k: '副業', h: a.side, c: C.side }, { k: '家事', h: hw, c: C.house }, { k: '自由', h: free, c: C.free },
  ];
  return (
    <View>
      <View style={st.dayBar}>
        {parts.filter(p => p.h > 0).map(p => <View key={p.k} style={{ flex: p.h, backgroundColor: p.c }} />)}
      </View>
      {compact ? null : <View style={[st.row, { flexWrap: 'wrap', gap: 8, marginTop: 6 }]}>
        {parts.map(p => (
          <View key={p.k} style={[st.row, { gap: 4 }]}>
            <View style={[st.chip, { backgroundColor: p.c }]} />
            <Text style={st.small}>{p.k} {Number(p.h.toFixed(1))}h</Text>
          </View>
        ))}
      </View>}
    </View>
  );
}

function TapButton({ s, act }: { s: L.State; act: (fn: (st: L.State) => unknown) => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const [pops, setPops] = useState<{ id: number; text: string; y: Animated.Value }[]>([]);
  const onPress = () => {
    let gain = 0;
    act(st => { gain = L.tap(st); });
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.93, duration: 60, useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
    const y = new Animated.Value(0), id = Date.now() + Math.random();
    setPops(p => [...p.slice(-5), { id, text: `+${L.money(gain)}`, y }]);
    Animated.timing(y, { toValue: -60, duration: 700, useNativeDriver: Platform.OS !== 'web' }).start(() => setPops(p => p.filter(x => x.id !== id)));
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable onPress={onPress} style={st.tapBtn} accessibilityRole="button" accessibilityLabel="がんばる">
          <Text style={st.tapText}>がんばる</Text>
          <Text style={st.tapSub}>タップで +{L.money(L.wage(s) * 0.5)}</Text>
        </Pressable>
      </Animated.View>
      {pops.map(p => (
        <Animated.Text key={p.id} style={[st.pop, { transform: [{ translateY: p.y }], opacity: p.y.interpolate({ inputRange: [-60, 0], outputRange: [0, 1] }) }]}>{p.text}</Animated.Text>
      ))}
    </View>
  );
}

function roomTier(s: L.State) {
  const nw = L.netWorth(s);
  const wealth = nw > 10000 ? 3 : nw > 3000 ? 2 : nw > 500 ? 1 : 0;
  return Math.max(wealth, Math.min(3, L.lv(s.ups, 'house')));
}

function Home({ s, act, goto, year }: { s: L.State; act: (fn: (st: L.State) => unknown) => void; goto: (t: Tab) => void; year: L.YearRow | null }) {
  const goal = L.goalOf(s);
  const kidAges = s.kids.map(b => Math.floor(L.kidAge(s, b)));
  const family = useMemo(() => ({ married: s.married, kids: kidAges, owned: s.owned }), [s.married, kidAges.join(','), s.owned]);
  const places = useMemo(
    () => ({ office: s.alloc.work > 0 && !s.retired && !s.indep, cafe: s.alloc.study + s.alloc.side > 0 || s.indep, shop: L.lv(s.biz, 'shop') + L.lv(s.biz, 'company') > 0 }),
    [s.alloc.work, s.alloc.study, s.alloc.side, s.retired, s.indep, s.biz.shop, s.biz.company],
  );
  const net = L.weekNet(s);
  const a = s.alloc;
  const time = useMemo(
    () => {
      const free = Math.max(0, L.freeHours(s)), fam = Math.min(free, (s.married ? 1 : 0) + L.kidsHome(s));
      return { sleep: a.sleep, study: a.study, side: a.side, exercise: L.lv(s.ups, 'gym') * 0.5, play: free - fam, family: fam };
    },
    [a.sleep, a.study, a.side, s.ups.gym, s.ups.helper, s.married, s.kids.length],
  );
  return (
    <View style={[st.fill, { paddingHorizontal: 14, gap: 10 }]}>
      <View style={[st.card, { paddingVertical: 10 }]}>
        <View style={st.row}>
          <View>
            <Text style={st.small}>総資産</Text>
            <Text style={st.big}>{L.money(L.netWorth(s))}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[st.smallBold, { color: net >= 0 ? C.green : C.red }]}>週 {sign(net, '万')}</Text>
            {L.bizIncome(s) > 0 ? <Text style={st.tiny}>事業 +{L.money(L.bizIncome(s))}/週</Text> : null}
            <Text style={st.tiny}>{L.RANKS[s.rank].name}・資格 {s.qual}</Text>
          </View>
        </View>
        <View style={[st.row, { gap: 14, marginTop: 6 }]}>
          <Meter label="健康" value={s.health} color={C.green} />
          <Meter label="しあわせ" value={s.happy} color={C.gold} />
        </View>
      </View>
      <View style={st.stage}>
        <RoomView
          age={L.age(s)}
          tier={roomTier(s)}
          working={a.work > 0 && !s.retired}
          time={time}
          family={family}
          places={places}
          dom={{ style: { flex: 1 }, scrollEnabled: false, bounces: false }}
        />
        {year ? (
          <View style={st.yearCard} pointerEvents="none">
            <Text style={st.smallBold}>{year.age + 1}歳になった！ この 1 年</Text>
            <Text style={st.tiny}>稼ぎ {L.money(year.earned)}・出費 {L.money(year.spent)}・資産 {sign(year.worth, '万')}</Text>
            <Text style={st.tiny}>しあわせ平均 {year.happy.toFixed(0)}・健康 {year.health.toFixed(0)}</Text>
          </View>
        ) : null}
        {goal && !year && !s.offer ? (
          <Pressable style={st.goalChip} onPress={() => goto('記録')}>
            <Text style={st.tiny}>目標：{goal.name}{goal.check(s) ? ' ✓' : ''}　{goal.now(s)}</Text>
          </Pressable>
        ) : null}
        {s.offer ? (
          <Pressable style={st.offerBanner} onPress={() => goto('仕事')}>
            <Text style={[st.smallBold, { color: '#fff' }]}>昇進の話が来ている →「{L.RANKS[s.offer.rank].name}」</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={[st.row, { gap: 10, marginBottom: 8 }]}>
        <Pressable style={[st.card, { flex: 1, paddingVertical: 10 }]} onPress={() => goto('時間')}>
          <View style={st.row}><Text style={st.smallBold}>1日の使い方</Text><Text style={st.link}>変える ›</Text></View>
          <DayBar s={s} compact />
          <Text style={[st.tiny, { marginTop: 6 }]} numberOfLines={1}>{s.log[0]?.text}</Text>
        </Pressable>
        <TapButton s={s} act={act} />
      </View>
    </View>
  );
}

const ALLOC_ROWS: { key: keyof L.Alloc; name: string; color: string; note: string }[] = [
  { key: 'sleep', name: '睡眠', color: C.sleep, note: '7時間より短いと、健康が下がっていく' },
  { key: 'work', name: '仕事', color: C.work, note: '8時間を超えると残業（1.25倍）。体と気持ちが削られる' },
  { key: 'study', name: '勉強', color: C.study, note: '資格が取れると時給が上がる。いまは自由時間が減る' },
  { key: 'side', name: '副業', color: C.side, note: '稼げて、腕が上がると自分の事業が開ける' },
];

function Delta({ v, unit }: { v: number; unit: string }) {
  if (Math.abs(v) < 0.05) return <Text style={st.tiny}>{unit} ±0</Text>;
  return <Text style={[st.tiny, { color: v > 0 ? C.green : C.red }]}>{unit} {unit === 'お金' ? `${sign(v, '万')}/週` : `${v > 0 ? '+' : ''}${v.toFixed(0)}`}</Text>;
}

function TimeTab({ s, act }: { s: L.State; act: (fn: (st: L.State) => unknown) => void }) {
  const free = L.freeHours(s);
  const set = (key: keyof L.Alloc, d: number) =>
    act(st => (L.canSet(st, key, st.alloc[key] + d) ? ((st.alloc[key] += d), true) : false));
  return (
    <ScrollView contentContainerStyle={st.pad}>
      <View style={st.card}>
        <Text style={st.h2}>1日は24時間</Text>
        <Text style={st.small}>何かに時間を足すと、自由時間が減る。自由時間はしあわせのもと。</Text>
        <View style={{ height: 8 }} />
        <DayBar s={s} />
        <Text style={[st.smallBold, { marginTop: 8 }]}>自由時間 {free.toFixed(1)} 時間（家事 {L.houseworkHours(s).toFixed(1)} 時間）</Text>
      </View>
      {ALLOC_ROWS.map(r => {
        const up = L.previewDelta(s, r.key, 1);
        const canUp = L.canSet(s, r.key, s.alloc[r.key] + 1), canDown = L.canSet(s, r.key, s.alloc[r.key] - 1);
        return (
          <View key={r.key} style={st.card}>
            <View style={st.row}>
              <View style={[st.row, { gap: 8 }]}>
                <View style={[st.chip, { backgroundColor: r.color, width: 14, height: 14 }]} />
                <Text style={st.h2}>{r.name}</Text>
              </View>
              <View style={[st.row, { gap: 10 }]}>
                <Pressable disabled={!canDown} onPress={() => set(r.key, -1)} style={[st.step, !canDown && st.off]} accessibilityLabel={`${r.name}を1時間減らす`}><Text style={st.stepText}>−</Text></Pressable>
                <Text style={st.hours}>{s.alloc[r.key]}h</Text>
                <Pressable disabled={!canUp} onPress={() => set(r.key, 1)} style={[st.step, !canUp && st.off]} accessibilityLabel={`${r.name}を1時間増やす`}><Text style={st.stepText}>＋</Text></Pressable>
              </View>
            </View>
            <Text style={st.tiny}>{r.note}</Text>
            <View style={[st.row, { justifyContent: 'flex-start', gap: 12, marginTop: 4 }]}>
              <Text style={st.tiny}>+1時間すると →</Text>
              <Delta v={up.money} unit="お金" />
              <Delta v={up.happy} unit="しあわせ" />
              <Delta v={up.health} unit="健康" />
            </View>
            {r.key === 'study' ? <StudyInvest s={s} /> : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

function StudyInvest({ s }: { s: L.State }) {
  if (s.qual >= L.QUALS.length) return <Text style={st.tiny}>資格はすべて取った</Text>;
  const w = L.weeksToQual(s), gain = L.qualLifetimeGain(s);
  return (
    <View style={st.invest}>
      <Text style={st.tinyBold}>時間の投資：次は「{L.QUALS[s.qual]}」</Text>
      <Text style={st.tiny}>{Number.isFinite(w) ? `このままだと あと約 ${w} 週（${(w / 52).toFixed(1)} 年）` : '勉強時間が 0 なので進まない'}</Text>
      <Text style={[st.tiny, { color: C.green }]}>合格すると 65 歳までに 約 +{L.money(gain)}</Text>
    </View>
  );
}

function Progress({ value, color = C.teal }: { value: number; color?: string }) {
  return <View style={st.meter}><View style={[st.meterFill, { width: `${Math.min(100, value * 100)}%`, backgroundColor: color }]} /></View>;
}

function WorkTab({ s, act }: { s: L.State; act: (fn: (st: L.State) => unknown, k?: 'light' | 'medium' | 'success') => void }) {
  const years = (s.week - s.rankSince) / L.WEEKS_PER_YEAR;
  const top = s.rank >= L.RANKS.length - 1;
  const sideLv = L.sideLevel(s), nextSide = 50 * (sideLv + 1) ** 2, prevSide = 50 * sideLv ** 2;
  return (
    <ScrollView contentContainerStyle={st.pad}>
      {s.offer ? (
        <View style={[st.card, { borderColor: C.gold, borderWidth: 2 }]}>
          <Text style={st.h2}>昇進の話</Text>
          <Text style={st.small}>「{L.RANKS[s.offer.rank].name}」になると、時給 ×{L.RANKS[s.offer.rank].mult}。そのぶん責任が重くなり、しあわせが少し下がりやすい。</Text>
          <Text style={st.tiny}>返事の期限まで あと {s.offer.weeksLeft} 週（断っても、1年後にまた話が来る）</Text>
          <View style={[st.row, { gap: 10, marginTop: 10 }]}>
            <Pressable style={[st.btn, { backgroundColor: C.teal, flex: 1 }]} onPress={() => act(L.acceptOffer, 'success')}><Text style={st.btnText}>受ける</Text></Pressable>
            <Pressable style={[st.btn, { backgroundColor: C.line, flex: 1 }]} onPress={() => act(L.declineOffer)}><Text style={[st.btnText, { color: C.ink }]}>断る</Text></Pressable>
          </View>
        </View>
      ) : null}
      {s.retired ? (
        <View style={st.card}>
          <Text style={st.h2}>引退しました</Text>
          <Text style={st.small}>年金 {L.money(L.pension(s))}/週。事業と積立も続きます。</Text>
        </View>
      ) : s.indep ? (
        <View style={st.card}>
          <Text style={st.h2}>独立して働いている</Text>
          <Text style={st.small}>時給 {L.money(L.freelanceRate(s))}（副業の腕しだい・残業代はない・昇進はない）</Text>
          <Text style={st.small}>仕事の稼ぎ {L.money(L.workIncome(s))}/週</Text>
          <Text style={st.tiny}>「小さな会社」は副業の経験 3,000 時間で開く</Text>
        </View>
      ) : (
        <View style={[st.card, !L.canIndep(s) && { opacity: 0.7 }]}>
          <Text style={st.h2}>独立する</Text>
          <Text style={st.small}>会社をやめて、副業の腕で働く。いまなら時給 {L.money(L.freelanceRate(s))}（会社の時給 {L.money(L.wage(s))}）。昇進はなくなるが、自由が増える。</Text>
          {L.canIndep(s) ? (
            <Pressable style={[st.btn, { backgroundColor: C.side, marginTop: 8 }]} onPress={() => act(L.goIndep, 'success')}><Text style={st.btnText}>独立する</Text></Pressable>
          ) : <Text style={st.tiny}>副業の経験 {L.INDEP_SIDE_XP.toLocaleString()} 時間で選べる（いま {Math.floor(s.sideXp)}）</Text>}
        </View>
      )}
      <View style={st.card}>
        <Text style={st.h2}>{s.indep || s.retired ? '会社にいたときの仕事' : 'いまの仕事'}</Text>
        <Text style={st.big2}>{L.RANKS[s.rank].name}</Text>
        <Text style={st.small}>時給 {L.money(L.wage(s))}（段 ×{L.RANKS[s.rank].mult}・資格 ×{L.qualMult(s.qual).toFixed(2)}{s.heir ? `・経験 ×${L.heirMult(s).toFixed(2)}` : ''}）</Text>
        <Text style={st.small}>仕事の稼ぎ {L.money(L.workIncome(s))}/週</Text>
        <View style={{ marginTop: 10 }}>
          {L.RANKS.map((r, i) => (
            <View key={r.name} style={[st.row, st.ladder, i === s.rank && st.ladderOn]}>
              <Text style={[st.small, i <= s.rank && { color: C.ink, fontWeight: '700' }]}>{i < s.rank ? '✓ ' : i === s.rank ? '● ' : '　'}{r.name}</Text>
              <Text style={st.tiny}>×{r.mult}</Text>
            </View>
          ))}
        </View>
        {!top ? (
          <View style={st.invest}>
            <Text style={st.tinyBold}>次の昇進の話が来る条件</Text>
            <Text style={st.tiny}>{years >= L.promoYears(s.rank) ? '✓' : '・'} いまの段で {L.promoYears(s.rank)} 年（いま {years.toFixed(1)} 年）</Text>
            <Text style={st.tiny}>{s.qual >= L.promoQual(s.rank) ? '✓' : '・'} 資格 {L.promoQual(s.rank)} つ（いま {s.qual}）</Text>
            <Text style={st.tiny}>{s.alloc.work >= 6 ? '✓' : '・'} 仕事 6 時間/日 以上</Text>
          </View>
        ) : null}
      </View>
      <View style={st.card}>
        <Text style={st.h2}>資格</Text>
        <Text style={st.small}>取った資格 {s.qual} / {L.QUALS.length}（1つごとに時給 +8%）</Text>
        {s.qual < L.QUALS.length ? (
          <>
            <Text style={[st.tiny, { marginTop: 6 }]}>次：{L.QUALS[s.qual]}（{Math.floor(s.studyXp)} / {L.qualNeed(s.qual)} 時間）</Text>
            <Progress value={s.studyXp / L.qualNeed(s.qual)} color={C.study} />
          </>
        ) : null}
      </View>
      <View style={st.card}>
        <Text style={st.h2}>副業の腕</Text>
        <Text style={st.small}>Lv {sideLv}・時給 {L.money(L.sideRate(s))}・稼ぎ {L.money(L.sideIncome(s))}/週</Text>
        <Text style={[st.tiny, { marginTop: 6 }]}>次の Lv まで（{Math.floor(s.sideXp)} / {nextSide} 時間）</Text>
        <Progress value={(s.sideXp - prevSide) / (nextSide - prevSide)} color={C.side} />
        <Text style={st.tiny}>副業の時間が積み上がると、成長タブで自分の事業を始められる</Text>
      </View>
    </ScrollView>
  );
}

function GrowTab({ s, act }: { s: L.State; act: (fn: (st: L.State) => unknown, k?: 'light' | 'medium' | 'success') => void }) {
  return (
    <ScrollView contentContainerStyle={st.pad}>
      <Text style={st.section}>暮らしの道具（お金で時間と伸びを買う）</Text>
      {L.UPGRADES.map(u => {
        const open = L.isOpen(s, u.id), n = L.lv(s.ups, u.id), max = n >= u.max, cost = L.upCost(s, u.id), can = open && !max && s.cash >= cost;
        return (
          <View key={u.id} style={[st.card, st.row, !open && { opacity: 0.55 }]}>
            <View style={{ flex: 1 }}>
              <Text style={st.h3}>{open ? u.name : '？？？'} {open ? <Text style={st.tiny}>Lv {n}/{u.max}</Text> : null}</Text>
              <Text style={st.tiny}>{open ? u.desc : `開く条件：${L.UNLOCKS[u.id].hint}`}</Text>
            </View>
            <Pressable disabled={!can} onPress={() => act(st2 => L.buyUp(st2, u.id), 'medium')} style={[st.buy, !can && st.off]}>
              <Text style={st.buyText}>{!open ? 'まだ' : max ? '最大' : L.money(cost)}</Text>
            </Pressable>
          </View>
        );
      })}
      <Text style={st.section}>自分の事業（持つほど毎週お金が入る）</Text>
      {L.BIZ.map(b => {
        const n = L.lv(s.biz, b.id), open = L.isOpen(s, b.id), cost = L.bizCost(s, b.id), can = open && s.cash >= cost;
        return (
          <View key={b.id} style={[st.card, st.row, !open && { opacity: 0.55 }]}>
            <View style={{ flex: 1 }}>
              <Text style={st.h3}>{open ? b.name : '？？？'} {open ? <Text style={st.tiny}>×{n}</Text> : null}</Text>
              <Text style={st.tiny}>{open ? `1つで +${L.money(b.income)}/週（いま +${L.money(n * b.income)}/週）` : `開く条件：${L.UNLOCKS[b.id].hint}（いま ${Math.floor(s.sideXp)} 時間）`}</Text>
            </View>
            <Pressable disabled={!can} onPress={() => act(st2 => L.buyBiz(st2, b.id), 'medium')} style={[st.buy, !can && st.off]}>
              <Text style={st.buyText}>{open ? L.money(cost) : 'まだ'}</Text>
            </Pressable>
          </View>
        );
      })}
      <Budget s={s} act={act} />
      <Text style={st.section}>積立（余ったお金のうち、投資に回す割合）</Text>
      <View style={[st.card, st.row, { gap: 8 }]}>
        {[0, 0.2, 0.5, 0.8].map(r => (
          <Pressable key={r} onPress={() => act(st2 => { st2.saveRate = r; })} style={[st.seg, s.saveRate === r && st.segOn]}>
            <Text style={[st.small, s.saveRate === r && { color: '#fff', fontWeight: '700' }]}>{r * 100}%</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[st.tiny, { marginHorizontal: 4 }]}>積立は年 5% くらいで増えるが、ときどき大きく下がる。現金が足りなくなると積立から崩す。</Text>
    </ScrollView>
  );
}

function LogTab({ s, reset }: { s: L.State; reset: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <ScrollView contentContainerStyle={st.pad}>
      <View style={st.card}>
        <Text style={st.h2}>この人生</Text>
        <Text style={st.small}>{s.lives + 1} 回目の人生・受け継いだ経験 {s.heir}（稼ぎ ×{L.heirMult(s).toFixed(2)}）</Text>
        <Text style={st.small}>生涯の稼ぎ {L.money(s.earned)}・平均しあわせ {L.avgHappy(s).toFixed(0)}・がんばった回数 {s.taps}</Text>
        {s.best > 0 ? <Text style={st.small}>これまでの最高の総資産 {L.money(s.best)}</Text> : null}
      </View>
      <GoalCard s={s} />
      <View style={st.card}>
        <Text style={st.h2}>実績 {s.ach.length}/{L.ACH.length}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {L.ACH.map(a => {
            const got = s.ach.includes(a.id), ever = s.achAll.includes(a.id);
            return <Text key={a.id} style={[st.achChip, got ? st.chipOn : ever ? null : { opacity: 0.45 }]}>{got ? '★ ' : ever ? '☆ ' : ''}{got || ever ? a.name : '？？？'}</Text>;
          })}
        </View>
        <Text style={[st.tiny, { marginTop: 6 }]}>★ この人生で取った ☆ 前の人生で取った</Text>
      </View>
      {s.years.length ? (
        <View style={st.card}>
          <Text style={st.h2}>1 年ごとのふりかえり</Text>
          {s.years.slice(0, 12).map(y => (
            <Text key={y.age} style={st.logLine}>{y.age}歳　稼ぎ {L.money(y.earned)}・出費 {L.money(y.spent)}・資産 {sign(y.worth, '万')}・しあわせ {y.happy.toFixed(0)}</Text>
          ))}
        </View>
      ) : null}
      <View style={st.card}>
        <Text style={st.h2}>年表</Text>
        {s.log.map((l, i) => (
          <Text key={i} style={st.logLine}>{Math.floor(L.START_AGE + l.week / L.WEEKS_PER_YEAR)}歳　{l.text}</Text>
        ))}
      </View>
      <TrackSwitch />
      <Pressable style={[st.card, st.row]} onPress={() => router.push('/classic')}>
        <Text style={st.small}>前の版（部屋のライフ早回し）を開く</Text><Text style={st.link}>›</Text>
      </Pressable>
      <Pressable style={[st.btn, { backgroundColor: confirm ? C.red : C.line, marginTop: 8 }]} onPress={() => (confirm ? (reset(), setConfirm(false)) : setConfirm(true))}>
        <Text style={[st.btnText, !confirm && { color: C.ink }]}>{confirm ? '本当に最初からやり直す（経験も消える）' : '最初からやり直す'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function TrackSwitch() {
  const [v, setV] = useState(T.trackEnabled());
  return (
    <Pressable style={[st.card, st.row]} accessibilityRole="switch" accessibilityState={{ checked: v }} onPress={() => { T.setTrackEnabled(!v); setV(!v); haptic(); }}>
      <View style={{ flex: 1 }}>
        <Text style={st.small}>遊び方の数字を送る：{v ? 'オン' : 'オフ'}</Text>
        <Text style={[st.small, { fontSize: 11 }]}>ゲームの中の出来事と数字だけ（名前・連絡先は送りません）。改善に使います</Text>
      </View>
      <Text style={st.link}>{v ? '止める' : '送る'}</Text>
    </Pressable>
  );
}

function EventModal({ event, onPick }: { event: L.Event | null; onPick: (c: L.Choice) => void }) {
  return (
    <Modal visible={!!event} transparent animationType="fade">
      <View style={st.shade}>
        {event ? (
          <View style={st.sheet}>
            <Text style={st.h2}>{event.title}</Text>
            <Text style={[st.small, { marginVertical: 8 }]}>{event.text}</Text>
            {event.choices.map(c => (
              <Pressable key={c.label} style={[st.btn, { backgroundColor: C.teal, marginTop: 8 }]} onPress={() => { haptic(); onPick(c); }}>
                <Text style={st.btnText}>{c.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

function GoalCard({ s }: { s: L.State }) {
  const g = L.goalOf(s);
  if (!g) return null;
  return (
    <View style={st.card}>
      <Text style={st.h2}>この人生の目標</Text>
      <Text style={st.h3}>{g.name}{g.check(s) ? '　✓ 達成' : ''}</Text>
      <Text style={st.small}>{g.desc}</Text>
      <Text style={st.tiny}>{g.now(s)}</Text>
    </View>
  );
}

function GoalModal({ visible, s, onPick }: { visible: boolean; s: L.State; onPick: (id: string) => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={st.shade}>
        <View style={st.sheet}>
          <Text style={st.h2}>どんな人生にする？</Text>
          <Text style={[st.small, { marginVertical: 6 }]}>目標を 1 つ選ぼう。80 歳で達成できたか見る（{s.lives + 1} 回目の人生）。</Text>
          {L.GOALS.map(g => (
            <Pressable key={g.id} style={[st.card, { marginTop: 6, paddingVertical: 10, backgroundColor: C.bg }]} onPress={() => { haptic(); onPick(g.id); }} accessibilityLabel={`目標 ${g.name}`}>
              <Text style={st.h3}>{g.name}</Text>
              <Text style={st.tiny}>{g.desc}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

function Budget({ s, act }: { s: L.State; act: (fn: (st: L.State) => unknown, k?: 'light' | 'medium' | 'success') => void }) {
  const parts = L.costParts(s).filter(p => p.v > 0.05);
  const total = parts.reduce((n, p) => n + p.v, 0);
  const sg = L.SAVE_GOALS.find(g => g.id === s.saveGoal);
  return (
    <>
      <Text style={st.section}>家計（毎月の出費の内訳と見直し）</Text>
      <View style={st.card}>
        <View style={st.row}><Text style={st.h3}>毎月の出費</Text><Text style={st.h3}>{L.money(total)}</Text></View>
        {parts.map(p => (
          <View key={p.key} style={{ marginTop: 4 }}>
            <View style={st.row}><Text style={st.tiny}>{p.key}</Text><Text style={st.tiny}>{L.money(p.v)}</Text></View>
            <Progress value={p.v / Math.max(1, total)} color={C.house} />
          </View>
        ))}
        <Text style={[st.smallBold, { marginTop: 10 }]}>暮らしの水準</Text>
        <View style={[st.row, { gap: 8, marginTop: 4 }]}>
          {L.LIVING.map((l, i) => (
            <Pressable key={l.name} onPress={() => act(st2 => { st2.living = i; })} style={[st.seg, s.living === i && st.segOn]} accessibilityLabel={`暮らしの水準 ${l.name}`}>
              <Text style={[st.segText, s.living === i && { color: '#fff' }]}>{l.name}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={st.tiny}>節約は出費 -2万/月・しあわせ -4、ゆとりは出費 +4万/月・しあわせ +4</Text>
        <Pressable style={[st.row, { marginTop: 10 }]} onPress={() => act(st2 => { st2.insured = !st2.insured; })} accessibilityRole="switch" accessibilityState={{ checked: s.insured }}>
          <View style={{ flex: 1 }}>
            <Text style={st.smallBold}>保険：{s.insured ? '入っている' : '入っていない'}</Text>
            <Text style={st.tiny}>毎月少し払うと、体をこわしたときの医療費が 6 割へる</Text>
          </View>
          <Text style={st.link}>{s.insured ? 'やめる' : '入る'}</Text>
        </Pressable>
      </View>
      <View style={st.card}>
        <Text style={st.h3}>目的の貯金（余ったお金の 15% をためる）</Text>
        {sg ? (
          <>
            <Text style={st.small}>「{sg.name}」まで {L.money(s.goalFund)} / {L.money(sg.cost)}（{sg.desc}）</Text>
            <Progress value={s.goalFund / sg.cost} color={C.gold} />
            <Pressable onPress={() => act(st2 => L.setSaveGoal(st2, null))}><Text style={[st.link, { marginTop: 6 }]}>やめる（ためた分は手元に戻る）</Text></Pressable>
          </>
        ) : L.SAVE_GOALS.map(g => (
          <Pressable key={g.id} style={[st.row, { marginTop: 6 }]} onPress={() => act(st2 => L.setSaveGoal(st2, g.id))}>
            <Text style={st.small}>{g.name}（{L.money(g.cost)}）：{g.desc}</Text><Text style={st.link}>ためる</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

function GradeCard({ s }: { s: L.State }) {
  const g = L.lifeGrade(s);
  return (
    <View style={[st.card, { marginTop: 10, backgroundColor: C.bg }]} accessibilityLabel={`総合評価 ${g.grade}`}>
      <View style={st.row}>
        <Text style={st.h3}>人生の総合評価</Text>
        <Text style={{ fontSize: 34, fontWeight: '900', color: C.teal }}>{g.grade}<Text style={st.small}>  {g.total}/100</Text></Text>
      </View>
      {g.parts.map(p => (
        <View key={p.key} style={{ marginTop: 4 }}>
          <View style={st.row}><Text style={st.tiny}>{p.key}</Text><Text style={st.tiny}>{p.pts}/{p.max}</Text></View>
          <Progress value={p.pts / p.max} color={C.gold} />
        </View>
      ))}
    </View>
  );
}

function AwayModal({ sum, onClose }: { sum: L.AwaySummary | null; onClose: () => void }) {
  return (
    <Modal visible={!!sum} transparent animationType="fade">
      <View style={st.shade}>
        {sum ? (
          <View style={st.sheet}>
            <Text style={st.h2}>離れていた間に</Text>
            <Text style={[st.small, { marginTop: 4 }]}>{sum.weeks >= 52 ? `${Math.floor(sum.weeks / 52)} 年 ${sum.weeks % 52} 週` : `${sum.weeks} 週`}すすんだ（1 分 = 1 週・最大 8 時間ぶん）</Text>
            <Text style={[st.big2, { marginTop: 10, color: sum.worth >= 0 ? C.green : C.red }]}>総資産 {sign(sum.worth, '万')}</Text>
            <Text style={st.small}>稼ぎ {L.money(sum.earned)}・健康 {sign(sum.health)}・しあわせ {sign(sum.happy)}</Text>
            {sum.qual > 0 ? <Text style={st.small}>資格に {sum.qual} つ合格</Text> : null}
            {sum.opened.length ? <Text style={st.small}>新しく：{sum.opened.join('・')}</Text> : null}
            {sum.offer ? <Text style={[st.small, { color: C.gold, fontWeight: '800' }]}>昇進の話が来ています（仕事タブで決めよう）</Text> : null}
            {sum.done ? <Text style={[st.small, { color: C.red }]}>この人生が終わりました</Text> : null}
            <Pressable style={[st.btn, { backgroundColor: C.teal, marginTop: 14 }]} onPress={onClose}>
              <Text style={st.btnText}>つづける</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

function DoneModal({ s, onNext }: { s: L.State; onNext: () => void }) {
  const d = s.done;
  return (
    <Modal visible={!!d} transparent animationType="slide">
      <View style={st.shade}>
        {d ? (
          <View style={st.sheet}>
            <Text style={st.h2}>{d.reason === 'age' ? '人生をやり切った' : '体をこわしてしまった'}</Text>
            <Text style={[st.small, { marginTop: 6 }]}>{Math.floor(L.age(s))}歳・総資産 {L.money(L.netWorth(s))}</Text>
            <Text style={st.small}>平均しあわせ {L.avgHappy(s).toFixed(0)}・資格 {s.qual}・{L.RANKS[s.rank].name}</Text>
            <Text style={[st.h3, { marginTop: 6 }]}>{L.lifeTitle(s)}</Text>
            {L.goalOf(s) ? <Text style={st.small}>目標「{L.goalOf(s)!.name}」：{L.goalOf(s)!.check(s) ? '達成！' : 'あと少し'}</Text> : null}
            <Text style={st.tiny}>実績 {s.ach.length}/{L.ACH.length}</Text>
            <GradeCard s={s} />
            <Text style={[st.big2, { marginTop: 10 }]}>経験 +{d.points}</Text>
            <Text style={st.tiny}>次の人生は、稼ぎが ×{(1 + 0.05 * (s.heir + d.points)).toFixed(2)} から始まる。お金だけでなく、しあわせ・資格・仕事の段も経験になる。</Text>
            <Pressable style={[st.btn, { backgroundColor: C.teal, marginTop: 14 }]} onPress={onNext}>
              <Text style={st.btnText}>次の人生へ</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  fill: { flex: 1 },
  stage: { flex: 1, borderRadius: 22, overflow: 'hidden', backgroundColor: '#cfe8f5' },
  yearCard: { position: 'absolute', top: 10, left: 10, right: 10, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 14, padding: 10 },
  goalChip: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  achChip: { fontSize: 12, color: C.sub, backgroundColor: C.bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' },
  chipOn: { color: C.ink, backgroundColor: '#f6e7c4', fontWeight: '700' },
  offerBanner: { position: 'absolute', top: 10, left: 10, right: 10, backgroundColor: C.gold, borderRadius: 14, padding: 10, alignItems: 'center' },
  pad: { padding: 14, paddingBottom: 30, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  header: { paddingHorizontal: 14, paddingTop: 6, paddingBottom: 8 },
  age: { fontSize: 22, fontWeight: '800', color: C.ink },
  speeds: { flexDirection: 'row', gap: 4 },
  speed: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: C.line },
  speedOn: { backgroundColor: C.teal },
  speedText: { fontSize: 11, color: C.ink, fontWeight: '700' },
  lifeBar: { height: 5, borderRadius: 3, backgroundColor: C.line, marginTop: 8, overflow: 'hidden' },
  lifeFill: { height: '100%', backgroundColor: C.teal },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 14, shadowColor: '#7a5a3a', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  big: { fontSize: 30, fontWeight: '900', color: C.ink, marginVertical: 2 },
  big2: { fontSize: 26, fontWeight: '900', color: C.ink, marginVertical: 4 },
  h2: { fontSize: 17, fontWeight: '800', color: C.ink },
  h3: { fontSize: 15, fontWeight: '800', color: C.ink },
  small: { fontSize: 13, color: C.sub },
  smallBold: { fontSize: 13, color: C.ink, fontWeight: '700' },
  tiny: { fontSize: 11.5, color: C.sub, marginTop: 2 },
  tinyBold: { fontSize: 12, color: C.ink, fontWeight: '700' },
  link: { fontSize: 13, color: C.teal, fontWeight: '700' },
  section: { fontSize: 13, color: C.sub, fontWeight: '700', marginTop: 6, marginHorizontal: 4 },
  meter: { height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden', marginTop: 4 },
  meterFill: { height: '100%', borderRadius: 4 },
  dayBar: { flexDirection: 'row', height: 18, borderRadius: 9, overflow: 'hidden', marginTop: 8 },
  chip: { width: 10, height: 10, borderRadius: 3 },
  tapBtn: { width: 112, height: 112, borderRadius: 56, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', shadowColor: '#a0702a', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4, borderWidth: 6, borderColor: '#f2d28a' },
  tapText: { fontSize: 20, fontWeight: '900', color: '#fff' },
  tapSub: { fontSize: 10, color: '#fff8e6', marginTop: 4 },
  pop: { position: 'absolute', top: 10, fontSize: 18, fontWeight: '900', color: C.green },
  step: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.teal, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: -2 },
  hours: { fontSize: 20, fontWeight: '900', color: C.ink, minWidth: 40, textAlign: 'center' },
  off: { opacity: 0.3 },
  invest: { backgroundColor: '#f4f0e6', borderRadius: 12, padding: 10, marginTop: 8 },
  ladder: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 8 },
  ladderOn: { backgroundColor: '#e6f0ee' },
  btn: { borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  buy: { backgroundColor: C.teal, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, minWidth: 86, alignItems: 'center' },
  buyText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  seg: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: C.line, alignItems: 'center' },
  segOn: { backgroundColor: C.teal },
  segText: { fontSize: 13, fontWeight: '700', color: C.ink },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.card, paddingHorizontal: 6, paddingTop: 6 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12 },
  tabOn: { backgroundColor: '#e6f0ee' },
  tabText: { fontSize: 13, fontWeight: '800', color: C.sub },
  dot: { position: 'absolute', top: 6, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: C.red },
  toast: { position: 'absolute', top: 70, left: 20, right: 20, backgroundColor: C.ink, borderRadius: 14, padding: 12, alignItems: 'center' },
  toastText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  shade: { flex: 1, backgroundColor: 'rgba(40,30,20,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40 },
  logLine: { fontSize: 12.5, color: C.ink, marginTop: 4 },
});

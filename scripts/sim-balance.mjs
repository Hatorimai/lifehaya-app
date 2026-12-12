// ゲームのバランスを、画面なしで一生ぶん回して確かめる。
// 使い方: node scripts/sim-balance.mjs   （Node 22 以上。src/inc/logic.ts をそのまま読む）
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const L = await import(pathToFileURL(resolve('src/inc/logic.ts')).href);

function run(name, alloc, auto) {
  const s = L.newGame(); Object.assign(s.alloc, alloc);
  let r = 1; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  const rows = [];
  while (!s.done) {
    const { event } = L.step(s, rnd);
    if (event) event.choices[0].effect(s);
    if (s.offer) L.acceptOffer(s);
    if (auto) { for (const u of L.UPGRADES) L.buyUp(s, u.id); for (const b of [...L.BIZ].reverse()) while (L.buyBiz(s, b.id)); }
    if (s.week % 520 === 0) rows.push(`  ${Math.floor(L.age(s))}歳 ${L.money(L.netWorth(s))} 健康${s.health.toFixed(0)} しあわせ${s.happy.toFixed(0)} 段${s.rank} 資格${s.qual} 週${L.weekNet(s).toFixed(1)}万`);
  }
  const g = L.lifeGrade(s);
  console.log(`${name}: ${s.done.reason} 経験+${s.done.points} 平均しあわせ${L.avgHappy(s).toFixed(0)} 総合${g.grade}(${g.total}) ${g.parts.map(p => p.key + p.pts).join(" ")} 開いた${s.opened.length}`);
  console.log(rows.join('\n'));
}
run('ふつう', {}, false);
run('勉強と副業に投資', { study: 2, side: 2 }, true);
run('働きすぎ', { sleep: 5, work: 12 }, false);

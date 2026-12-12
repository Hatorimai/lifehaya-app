// Web 版を iPhone サイズで開き、全タブを通す（エラーが出たら exit 1）。
// 先に: CI=1 npx expo start --web --port 8091   （8000 と 8081 は使わない）
// 実行: node scripts/smoke-web.cjs [画面写真の保存先]
//   Playwright はこのリポジトリに入れていない。入っている別の場所の node_modules を NODE_PATH で指す。
const { chromium, devices } = require('playwright');
const URL = process.env.SMOKE_URL || 'http://localhost:8091/';
const out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 180000 });
  const goal = p.getByLabel('目標 家族としあわせに');
  await goal.waitFor({ timeout: 60000 });
  await p.screenshot({ path: `${out}/goal.png` });
  await goal.click();
  await p.getByLabel('がんばる').waitFor({ timeout: 60000 });
  await p.getByLabel('止める').click();
  await p.waitForTimeout(4000);
  await p.screenshot({ path: `${out}/home.png` });
  await p.waitForTimeout(5000);
  await p.screenshot({ path: `${out}/home-out.png` });
  await p.getByLabel('がんばる').click();
  for (const tab of ['時間', '仕事', '成長', '記録', 'ホーム']) {
    await p.getByRole('tab', { name: tab }).click();
    await p.screenshot({ path: `${out}/tab-${tab}.png` });
  }
  await p.getByRole('tab', { name: '時間' }).click();
  await p.getByLabel('勉強を1時間増やす').click();
  console.log('errors:', errs.length, errs.slice(0, 5));
  await b.close();
  process.exit(errs.some(e => e.startsWith('pageerror')) ? 1 : 0);
})().catch(e => { console.error(String(e).slice(0, 800)); process.exit(1); });

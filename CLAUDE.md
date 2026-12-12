# ライフ早回し（アプリ版）

Expo（React Native）のアプリ。今は Web 版のゲーム（src/game/life/、元は Hatorimai/nazohako- の src/life/）を DOM コンポーネント（src/game/LifeGame.tsx、'use dom'）でそのまま中で動かしている。これから画面ごとにネイティブへ置き換える（Expo 公式スキル expo-web-to-native の進め方）。

- 返事は日本語。
- 作るときは Expo 公式スキル（expo-overview から）に従う。新しいスキルやプラグインを入れる前は skill-safety-check で点検する。
- お金のかかる操作（EAS の有料プラン、Apple・Google の登録、課金の設定）はしない。ユーザーが決める。
- ストアへの提出・公開は、ユーザーの ok のあと。
- ゲームの計算（logic.js・events.js）は DOM に触れない純粋な処理のまま保つ。
- 確かめ方：npm run web で Web として動かし、Playwright で通しを回す。iPhone では Expo Go。

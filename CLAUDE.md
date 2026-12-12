# ライフ早回し（アプリ版）

Expo（React Native）のアプリ。今は Web 版のゲーム（src/game/life/、元は Hatorimai/nazohako- の src/life/）を DOM コンポーネント（src/game/LifeGame.tsx、'use dom'）でそのまま中で動かしている。これから画面ごとにネイティブへ置き換える（Expo 公式スキル expo-web-to-native の進め方）。

- 返事は日本語。
- 作るときは Expo 公式スキル（expo-overview から）に従う。新しいスキルやプラグインを入れる前は skill-safety-check で点検する。
- お金のかかる操作（EAS の有料プラン、Apple・Google の登録、課金の設定）はしない。ユーザーが決める。
- ストアへの提出・公開は、ユーザーの ok のあと。
- ゲームの計算（logic.js・events.js）は DOM に触れない純粋な処理のまま保つ。
- 確かめ方：npm run web で Web として動かし、Playwright で通しを回す。iPhone では Expo Go。
- iPhone で見せる（EAS Update・Expo Go）：`npm run update:preview -- --message "<何を変えたか>"` で preview に上げる。開く URL は exp://u.expo.dev/b19a2f62-9025-4ae5-b345-85c2d6aa952e?runtime-version=exposdk%3A58.0.0&channel-name=preview（Safari で開く）。Expo Go で開くため runtimeVersion は "exposdk:58.0.0" に固定（SDK を上げたら合わせて変える。開発ビルドに移るときは policy に戻す）。PC と Expo Go の両方で hatorimai にログインしていること。
- 作り方の流れ（確かめ方・iPhone への届け方・3D・はまったところ）は `.claude/skills/expo-app-flow/SKILL.md`。新しいアプリをこの形で始めるときもこれに従う。

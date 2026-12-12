# ライフ早回し（アプリ版・試作）

Web 版（https://nazohako.pages.dev/life.html）を Expo でアプリにしたもの。

## iPhone で試す（PC で 1 回だけ準備）
1. PC に Node.js（LTS）を入れる。
2. このリポジトリを clone して、フォルダで `npm install`。
3. `npx expo start` を実行すると QR コードが出る。
4. iPhone に App Store から「Expo Go」を入れ、カメラで QR を読む（PC と iPhone は同じ Wi-Fi に）。
   同じ Wi-Fi にできないときは `npx expo start --tunnel`。

## 手元で Web として動かす
`npm run web`

## 構成
- src/app/index.tsx：画面いっぱいにゲームを出す
- src/game/LifeGame.tsx：Web 版を中で動かす（'use dom'）
- src/game/life/：ゲーム本体（Web 版の写し）

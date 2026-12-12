---
name: expo-app-flow
description: Expo（React Native）でスマホアプリやゲームを作り、PC だけで確かめて、iPhone の Expo Go に EAS Update で届けるまでの決まった流れ。新しい画面・機能・ゲームの仕組みを足すとき、3D（three.js）を使うとき、iPhone で見てもらうとき、新しいアプリをこの形で始めるときに使う。
---

# Expo アプリの作り方（ライフ早回しで固めた流れ）

2026-12 にライフ早回し（lifehaya-app）を作りながら決めたやり方。ユーザーは手作業を最初の 1 回だけにして、あとは Claude が PC で全部やる、が前提。

## 全体の流れ

1. ブランチを切る：`claude/<内容>`（main には直接入れない）
2. 計算と画面を分けて作る（下の「作りの決まり」）
3. 型チェック：`npx tsc --noEmit`
4. 計算だけ回す：`node scripts/sim-balance.mjs`（一生ぶんを 3 通りの時間の使い方で。数字の伸び方を見る）
5. Web で通す：`CI=1 npx expo start --web --port 8091` を裏で動かし、`node scripts/smoke-web.cjs <保存先>` で全タブを iPhone サイズで通す。エラー 0 と画面写真を自分の目で確認する
6. commit → `npm run update:preview -- --message "<何を変えたか>"` → push
7. ユーザーに「Expo Go を完全に閉じて開き直す（切り替わらなければもう 1 回）」と伝え、スクショで感想をもらう
8. main へは PR を作り、ユーザーの ok のあとに `gh pr merge <番号> --squash --match-head-commit <その SHA>`

## iPhone への届け方（EAS Update・preview）

- 開く URL：`exp://u.expo.dev/<projectId>?runtime-version=exposdk%3A58.0.0&channel-name=preview`（Safari から開く。1 回開けば Expo Go の履歴から開ける）
- 前提：PC（`npx expo whoami`）と iPhone の Expo Go が同じアカウントでログインしていること。どちらかがログアウトだと「signed in」「403 requires authentication」のエラーになる
- Expo Go で開くため `app.json` の `runtimeVersion` は `"exposdk:<SDK>.0.0"` に固定する。SDK を上げたら合わせて変える。ストア用のビルドに移るときは policy（appVersion か fingerprint）に戻す
- preview はアカウント内の試作置き場（一般公開ではない）。上げたらすぐ反映、ユーザーは開き直すだけ

## 作りの決まり

- 計算（`src/inc/logic.ts` のような純粋な処理）は React・画面・保存に触れない。ここだけで `sim-balance` が回せるようにする
- 保存は AsyncStorage。読むときは `normalize()` で足りない項目をうめ、古いデータを壊さない
- 画面はネイティブ部品（View・Pressable・Animated）。押したら `expo-haptics` で振動、数字は Animated で飛ばす。これがアプリらしい手触りのもと
- 押せる部品には `accessibilityLabel` / `accessibilityRole` を付ける（Playwright が押せる・読み上げにも効く）
- 数字のバランスは「枠組みを作り切ってから詰める」（ユーザーの方針）。仮の数字だと必ず伝える

## 3D（three.js を webview で：A 方式）

- `'use dom'` のファイル（例 `src/inc/RoomView.tsx`）で `<canvas>` を作り、three.js の場面を動かす。props で状態を渡し、`useEffect` で場面に伝える
- DOM コンポーネントの外枠は `position: 'absolute', inset: 0`。`fixed` にすると Web 版で画面全体をおおってしまう
- webview の中では `env(safe-area-inset-*)` が 0 になる。時計・ホームバーの分は外側の `SafeAreaView` でよける
- 見た目の質：`ACESFilmicToneMapping`、影 2048＋`radius`、暖色の主光と寒色の補助光、canvas で描いた模様（木の床など）、窓の光、ほこりの粒、ジオラマの下のふわっとした影、背景は透かして CSS のグラデーション
- あとでオリジナルの 3D モデル（GLB）に差し替えられるように、物ごとに作る関数を分けておく。GLB は three.js の GLTFLoader で読む。他人の素材はライセンスを確かめてから
- ネイティブ描画（B：React Three Fiber＋expo-gl）は、操作（回す・ピンチ）や速さが必要になったら検討する

## はまったところ

- `CI=1` で起動した Expo はファイルの変更を見ない。直したら止めて `--clear` を付けて起動し直す
- 自分で起動したサーバーは自分で止める：`netstat -ano | grep :8091` で PID を出し、コマンドラインが lifehaya-app のものか確かめてから `taskkill`
- 8000（ユーザーの実環境）と 8081（Expo の既定）は確認に使わない。Web の確認は 8091
- ngrok トンネルはつながらなかった。Expo のトンネルは Expo ログインが必要。いまは EAS Update で回線に関係なく届けるので、トンネルは要らない
- DOM コンポーネントの中身が画面の一部に縮むときは、外側の要素に `width: 100%` を付ける

## してはいけないこと

- お金がかかる操作（EAS の有料プラン、Apple Developer 登録、課金の設定）。ユーザーが決める
- ストアへの提出・公開、main へのマージは、ユーザーの ok のあと（ok はその SHA に対して）
- パスワード入力（`npx expo login` はユーザーが自分で打つ）

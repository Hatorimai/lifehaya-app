# Claude でのモバイルアプリ・ゲーム開発: トレンド、ワークフロー、個人開発の実例（2026-12-13 時点の調査メモ）

注: 調査は Web 検索と記事本文の取得、合わせて約 17 回。見つかった資料は 2026 年 3〜11 月のものが中心で、2026 年 12 月に出た資料は見つからなかった。2025 年の情報にはその旨を書いている。

## 1. 2026 年のトレンドと、Claude 向きのスタック

### 要点
Claude Code と組み合わせたモバイル開発の道具立てで、公式に最もそろっているのは Expo（React Native）。公式 Claude Code プラグイン、Skills、MCP サーバー、EAS がある。ゲームでは Godot・Unity 向けに有志の MCP サーバーがあり、Web 技術（WebSocket、three.js 系と推測）で作った事例もある。AI と vibe coding のおかげで新規アプリの公開数は急増したが、収益は既存アプリに集中している。

### 出典つきの事実
- Expo は公式の Claude Code プラグイン `expo@claude-plugins-official` を出している。セットアップは `npx create-expo-app@latest`、`claude plugin install expo@claude-plugins-official`（プロジェクト単位なら `--scope project`）、`claude` で起動して `/mcp` で Expo アカウントにログイン、の順。プラグインを入れると Expo Skills と Expo MCP Server が入る — [Expo docs: Claude](https://docs.expo.dev/agents/claude.md)
- Claude Code、Codex、Cursor、Devin、Grok Build には公式の Expo プラグインがある — [Expo docs: agents](https://docs.expo.dev/agents.md)（検索結果の要約から。本文は未確認）
- Expo MCP Server でできること: 最新の Expo ドキュメントの参照、EAS と Expo CLI のログ読み取り（ビルド失敗の診断など）、EAS のデプロイ手順の操作。SDK 54 以降でローカルの dev server を MCP 付きで動かすと、スクリーンショット、UI 操作の自動化、DevTools も使える — [Expo docs: MCP](https://docs.expo.dev/eas/ai/mcp.md)、[Expo blog: Become an AI-native developer with the Expo MCP server](https://expo.dev/blog/become-an-ai-native-developer-with-the-expo-mcp-server)
- Expo MCP は 2026-05-26 から無料プランでも使える。それまでは EAS の有料プランが必要だった — [Expo changelog](https://expo.dev/changelog/the-expo-mcp-server-is-now-available-on-the-free-plan.md)
- 2026-08-13 に Expo MCP が Claude のコネクタディレクトリに載り、Claude アプリからも使えるようになった — [Expo changelog: Connect Expo in Claude](https://expo.dev/changelog/connect-expo-in-claude.md)
- EAS Build と Workflows を操作する MCP ツールも追加された — [Expo changelog: MCP tools for EAS Build and Workflows](https://expo.dev/changelog/mcp-build-and-workflows)
- Expo の考え: iOS と Android を 1 つのネイティブアプリで出し、Skills と MCP で最新 API を参照し、EAS で build / update / submit するなら Expo が向く。画面の共有が少ない場合や、組織として別々のスタックが求められる場合は、iOS と Android を別々にネイティブで作るほうがよい。「Expo Agent」という別製品はなく、Expo は既存のエージェント向けに Skills・MCP・llms.txt を提供する立場 — [Expo blog: How to build mobile apps with AI (2026-07-13)](https://expo.dev/blog/how-to-build-mobile-apps-with-ai-the-three-tools-that-actually-matter)
- Godot 向け MCP の例:
  - Coding-Solo/godot-mcp（Godot 4.4+。シーン作成、ノード追加、スプライト読み込みなど）。導入は `claude mcp add godot -- npx @coding-solo/godot-mcp` — [godot-mcp](https://docsearch.algolia.com/mcp/docs/repo/coding-solo/godot-mcp)
  - IvanMurzak/Godot-MCP（Unity-MCP の Godot 版で、バックエンドも共通） — [README](https://raw.githubusercontent.com/IvanMurzak/Godot-MCP/main/README.md)
  - Godot MCP Enhanced（QA ゲートと決定的なテスト実行が付く。比較ページは 2026 年 6 月付け） — [README](https://cdn.jsdelivr.net/npm/godot-mcp-enhanced@0.36.0/README.en.md)
  - ツール数などの数字は各プロジェクトの自己申告。
- 市場の数字（RevenueCat State of Subscription Apps 2026、2026 年 3 月公開、11.5 万超のアプリ、160 億ドル分のデータ）:
  - サブスクアプリの新規公開は 2022 年の月約 2,000 件から月約 15,000 件へ約 7 倍。RevenueCat はこの増加を AI 支援開発と vibe coding によるものと解釈している。
  - サブスクアプリの 27.1% が AI 機能付き。
  - 総収益の 69% は 2020 年より前に出たアプリのもの。2025 年以降に出たアプリは 3%。
  - [RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/)、[TechCrunch 2026-03-10](https://techcrunch.com/2026/03/10/ai-powered-apps-struggle-with-long-term-retention-new-report-shows/)
- AI 機能付きアプリの数字: 試用から有料への転換率 8.5%（AI なし 5.6%）、1 年目の LTV 中央値 $30.16（$21.37）、年間継続率 21.1%（30.7%）、返金率 4.2%（3.5%）。カッコ内は AI 機能なしのアプリ — [RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/)、[PPC Land](https://ppc.land/ai-apps-earn-41-more-per-user-but-churn-30-faster-revenuecat-finds/)
- RevenueCat にはゲーム部門の版もある — [SOSA 2026 Gaming](https://www.revenuecat.com/state-of-subscription-apps-2026-gaming)（本文は未取得）

### 推論
- Claude Code で「早く出す」なら、公式に統合されている Expo（React Native）+ EAS が最も手間が少ないと考えられる。カジュアルゲームなら、React Native の上に軽いゲームを載せる形が現実的（Zen Ten Match は React Native、Supabase、RevenueCat、AdMob で作られた）。
- 物理演算や 2D/3D が本格的なゲームなら Godot + MCP が候補。ただし公式の統合ではなく有志のツールなので、安定性は未確認。

### 未確認
- Flutter、SwiftUI、Capacitor（PWA を包む方式）と Claude の相性について、2026 年の一次資料や公式ガイドは見つからなかった。
- Unity の公式 AI / MCP の 2026 年の状況は、今回の検索では出てこなかった。
- スタックごとの利用率を定量的に比べたデータは見つからなかった。
- Anthropic 自身が出しているモバイル・ゲーム開発向けガイドは見つからなかった（未検索の可能性あり）。

## 2. うまくいくワークフロー

### 要点
Expo の推奨は 3 点。(1) Skills（必要なときだけ読み込まれるので文脈を食わない）、(2) MCP（ビルド、ログ、シミュレータ操作。定義が最初に読み込まれるので文脈を食う。必要なものだけ入れる）、(3) 文脈の管理（1 つの会話で 1 つの成果、使うのは文脈の約半分まで、計画・構成・実装・バグ修正でスレッドを分ける）。実例では、Claude Code のセッションを複数並行で走らせ、機能ごとに新しいセッションを使う方法が報告されている。

### 出典つきの事実
- Skills は `SKILL.md` を中心にしたフォルダで、最初に読み込まれるのは短い説明だけ。expo.dev/skills と expo/skills リポジトリから入れられる。作業前に `npx expo-doctor` で依存関係のずれを確認し、必要なら `expo-mcp` を入れてシミュレータでのスクリーンショット、タップ、ログ読み取りをエージェントに任せる — [Expo blog 2026-07-13](https://expo.dev/blog/how-to-build-mobile-apps-with-ai-the-three-tools-that-actually-matter)
- Claude Code v2.1.277 以降は `AGENTS.md` を直接読める。プラグインを `.claude/settings.json` で有効にした場合も、開発者ごとにインストールが必要 — [Expo docs: Claude](https://docs.expo.dev/agents/claude.md)
- プロンプト例として、TestFlight のフィードバック表示やスクリーンショットでの UI 確認が挙がっている — 同上
- Cursor Vibe Jam 2026 の優勝作（カピバラの配達ゲーム）の開発者 leo（@leocooout、iOS 歴 9 年）の進め方 — [Wccftech 2026-07-13](https://wccftech.com/ios-developer-made-capybara-game-using-vibe-coding-and-won-25000/)
  - 期間は約 2 週間。コードの 100%（188 超のコミット、約 27,000 行）とロゴ、テクスチャ、3D モデルを AI が作った。
  - 3D の街は AI 生成がうまくいかず、エディタで作った。
  - Claude Code のセッションを 2〜3 本並行で走らせ、それぞれ別の部分を担当させた。新機能は新しいセッション、バグ修正は長く続けた 1 本のセッションで扱った。
  - マルチプレイは Cloudflare 上の WebSocket。
  - Max 5x から 20x へ $100 上げてプランを変えた。
- Zen Ten Match（Marc Fienberg）の構成: Claude Code、React Native、Supabase、RevenueCat、AdMob、Wikimedia Commons（素材）、Freesound（音） — [mobilegamer.biz 2026-11-17](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)
- Goblin Card RPG（Yevhen Melnychenko）の構成: Claude Code、PixelLab（ピクセルアート）、ElevenLabs（音声） — 同上
- Tennis Tycoon の開発者は、動く試作品から製品として出せる状態にするまでが最も大変だったと述べている — [mobilegamer.biz 2026-08-04](https://mobilegamer.biz/retired-tennis-pro-iain-atkinson-made-debut-game-tennis-tycoon-entirely-with-claude-code/)
- 2025 年 6 月の Zenn 記事（Claude Code で作ったアプリのリリース体験）: 実装よりも、スクリーンショットの選定と文字入れ、App Store Connect への説明文・キーワード・プライバシーポリシー URL の手入力、多言語分の素材、アイコン作成が手間だった。説明文は Claude に要件定義から作らせた — [Zenn（2025-06）](https://zenn.dev/ness98981010/articles/2025-06-10-claude-code-app-release-reality)

### 推論
- Claude Code + Expo プラグイン + EAS Build / Submit で、実装からストア提出までの多くを任せられる。一方、ストア素材（スクショ、説明文、アイコン）は依然としてボトルネックで、別に自動化を考えたほうがよい。

### 未確認
- App Store Connect MCP、RevenueCat MCP、Figma や Blender の MCP を実際にモバイルゲーム制作で使った報告は、今回は確認できなかった。RevenueCat MCP があるかどうかも未確認。
- Maestro などの自動テストと Claude Code を組み合わせた事例は見つからなかった。

## 3. Claude で作って収益が出た個人開発の実例

### 要点
「Claude Code で作ったゲームはストアに大量に出ているが、意味のある収益はほとんど出ていない」というのが、2026-11-17 の業界メディアの結論。数字が確認できる成功例は少ない。大きな数字の多くは本人の申告で、第三者は検証していない。

### 出典つきの事実
mobilegamer.biz「Are the new wave of solo AI game-makers making any money? No, not really」（Neil Long、2026-11-17）より — [記事](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)
- 38-0-0（サッカーのドラフトゲーム、Deniz Sancar、Claude で制作）: 英国 App Store のチャートで首位。約 30 万 iOS、70 万超 Android のダウンロード。収益は非公開。本人は専業で食べていけると言うが、マーケティング会社 Virlo も経営しており、集客の力が大きいとみられる。
- Tennis Tycoon（Iain Atkinson、Claude）: 総売上は約 $3k、トークン代に数千ドル。有料 $2.99 と任意の課金で、広告やタイマー課金はない。
- Sprout: Cozy Idle Garden（Claude）: 10/28 時点で 121 ダウンロード、約 $6。
- Zen Ten Match（Claude Code）: 公開 3 週間で 74 人、広告収益約 $3。
- Goblin Card RPG（Claude Code、5 か月）: 1 か月で iOS 約 650、Android 約 70 のインストール。広告で月 $50 程度の見込み。
- Calc Quest（Flutter）: 2.5 万人超のプレイヤー（自己申告）、IAP と AdMob で約 $120。
- Dusk Climber: AI に約 $1,500 かけ、1,000 ダウンロード、収益なし。
- HotShot: Fireball Pool: 収益 £0。
- Fallmatch: Google の広告に約 $500 かけて約 1,600 インストール。
- Endless Racing: Dingo Dasher（Claude、2 週間未満）: 大きな収益なし。

ほかの事例:
- Cursor Vibe Jam 2026 優勝（カピバラの配達ゲーム）: 賞金 $25,000。販売収益ではない。ストアでの収益の記載はない — [Wccftech 2026-07-13](https://wccftech.com/ios-developer-made-capybara-game-using-vibe-coding-and-won-25000/)、[Mac Observer](https://www.macobserver.com/news/ios-developer-wins-25000-after-building-entire-game-with-claude-code-in-two-weeks/)（本文は 403 で取得できず）
- iPhone と Apple Watch のアプリで 28 日に $3.7K: 検索結果の見出しのみ。ページは 410 で消えていて確認できない — [aiproductivity.ai](https://aiproductivity.ai/news/claude-code-iphone-apple-watch-app-3700-revenue/)
- Mac アプリで $20K MRR: 検索結果の見出しのみ。サイトにつながらず確認できない — [pulse.bot](https://www.pulse.bot/entrepreneurship/blogs/he-built-a-20k-mrr-mac-app-with-claude-code-663604dd-fccf-4295-9122-d4d814d6b9ba/)
- 日本の例。なまいきくん（@1namaiki）の「Claude Code で 3 か月 1,000 万円」: 本人の X 投稿が根拠で、内訳、プロダクトの内容、根拠は書かれていない。Claude Design でデザインも自前で作ったとされる。記事は 2026-04-22 更新 — [hashout.jp](https://hashout.jp/ai/141/)
- 非エンジニアが AI だけでテキストのローグライク RPG「DUNG: Azure Flame」（約 15,000 行、約 2 週間）を作り、初めての売上は $2 — [DEV Community](https://dev.to/yurukusa/i-made-2-a-non-engineers-first-game-sale-built-entirely-with-ai-3i11)（記事タイトルと検索の要約から）
- Steam の個人開発で初週 $1.3M の事例は、生成 AI を使っているが Claude Code とは書かれていない。モバイルでもない — [GamesRadar](https://gamesradar.com/games/roguelike/a-solo-developers-first-game-made-usd1-3-million-on-steam-in-a-week-despite-gen-ai-use)

### 推論
- 収益が出た例（38-0-0）は、集客の手段（マーケティング会社）を持っていた点が大きいとみられる。作る速さより集客が勝負を決めている。
- 有料買い切り、IAP、広告のどれでも、小さなカジュアルゲームの典型的な成果は数ドル〜数千ドル。年内に収益化するという目標には、集客の計画が欠かせない。

### 未確認
- 「月数十万円以上」と第三者が検証した Claude 製モバイルゲームは見つからなかった。
- 38-0-0 の収益額は非公開。

## 4. よくある落とし穴

### 要点
Apple は 2026 年 6 月に 4.3（スパム）を厳しくし、よそと区別のつかないアプリの提出を禁じた。3 月には vibe coding 系アプリ（Replit、Vibecode）の更新を止めた。4.3 で却下されても具体的な理由が示されないという開発者の声が多い。ほかに、トークン代、試作品から製品にするまでの壁、ストア素材の作業量が落とし穴になる。

### 出典つきの事実
- 2026-06-09 の週の App Store 審査ガイドライン改定 — [MacRumors 2026-06-09](https://macrumors.com/2026/06/09/app-store-guidelines-low-quality-apps/)、[9to5Mac](https://9to5mac.com/2026/06/09/apple-tightens-app-review-guidelines/)
  - 4.3(b) に「Don't submit apps that are indistinguishable from what's already widely available」が加わった。
  - 出会い系、懐中電灯、効果音、壁紙、単純なタイマー、占いの新規アプリは、意味のある違いや改善がなければ受け付けない。
  - 更新や改善がなく利用者もつかない既存アプリは削除されることがある。
  - 低品質なアプリを繰り返し出すと、Developer Program から除名されることがある。
- 2026 年 3 月、Apple は Replit、Vibecode などの更新を止めた。理由は 2.5.2（審査後に機能が変わるアプリ）と DPLA 3.3.1(B)。Vibecode には Apple 向けアプリを作る機能の削除を求めた例もある。AI アプリビルダー「Anything」は 2026-03-30 に削除された — [MacRumors 2026-03-18](https://www.macrumors.com/2026/03/18/apple-blocks-updates-for-vibe-coding-apps/)、[9to5Mac](https://9to5mac.com/2026/03/18/apple-pushing-back-on-vibe-coding-iphone-apps-developers-say/)、[The Next Web](https://thenextweb.com/news/vibe-coding-apple-app-store-surge-crackdown)
  - これは「アプリを作る」アプリへの規制で、Claude Code で作った普通のアプリが対象ではない。
- 4.3(a) スパムでの却下は一般的な文面だけで、具体的な理由が示されないという開発者の報告が複数ある（個々の体験談） — [Apple Developer Forums 858203](https://developer.apple.com/forums/thread/858203)、[836743](https://developer.apple.com/forums/thread/836743)、[838619](https://developer.apple.com/forums/thread/838619)
- Apple の却下例に挙がる要因: 第三者から買ったテンプレートのコード、複数アカウントでの似たアプリの提出 — [MacRumors roundup](https://www.macrumors.com/roundup/app-store-review-guidelines/)（検索の要約から）
- 「却下の 28% がスパム」という説には根拠がない、という 2026 年 9 月のブログがある（筆者は未検証） — [DEV Community](https://dev.to/russel_dsouza_bd584a3cb2a/why-your-ai-built-app-wont-pass-app-store-review-in-2026-and-7-fixes-that-work-38oc)
- コスト:
  - Tennis Tycoon は売上約 $3k に対し、トークン代が数千ドル — [mobilegamer.biz](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)
  - 日本では、複数プラットフォーム向けのアプリ開発で従量課金が約 5 万円かかった例 — [Zenn](https://zenn.dev/ekusiadadus/articles/claude_code_mobile_web_extension)（検索の要約から）
  - Claude Code の利用料が月 100 万円を超えたという連載 — [窓の杜](https://forest.watch.impress.co.jp/docs/serial/aistream/2110370.html)
- AI 機能付きアプリは継続率が低く（年間 21.1%）、返金率が高い — [RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/)

### 推論
- 量産されがちなジャンル（単純なタイマー、占い、効果音、よくある間違い探し）は 4.3(b) に引っかかりやすい。独自の仕組みや題材が要る。
- コストは定額の Max プランに収めれば読みやすい。API の従量課金は危ない。

### 未確認
- Claude で作ったアプリに特有の却下率の統計はない。
- セキュリティの事故（鍵の埋め込みなど）で、Claude 製のモバイルアプリに関する具体的な報告は見つからなかった。

## 5. 日本語の情報源（Zenn、Qiita、note）

### 要点
Claude Code での個人開発の手順やリリース体験の記事は多い。一方、アプリやゲームの売上を具体的な数字で検証できる日本語記事は少なく、大きな数字は本人の X 投稿などの自己申告。

### 出典つきの事実
- 2025 年 6 月の Zenn 記事: Claude Code で作ったアプリを App Store に出したときの手間（スクショ、多言語、App Store Connect への手入力） — [Zenn](https://zenn.dev/ness98981010/articles/2025-06-10-claude-code-app-release-reality)
- 週末に小さな Web アプリを公開し、CLAUDE.md で開発を続けながら収益につなげる、という記事。「収益化は SaaS から始めない」と書いている — [claudecode-lab](https://claudecode-lab.com/blog/claude-code-personal-development/)
- 「なまいきくん 3 か月 1,000 万円」（自己申告） — [hashout.jp](https://hashout.jp/ai/141/)
- 広告色の強い「稼ぐ方法」の記事（数字は一般的な目安） — [侍エンジニア](https://generative-ai.sejuku.net/?p=312671)
- Zenn の段階的な収益化ロードマップ（最初の 2 週間は収益ゼロの前提で、実績の額はない） — [Zenn](https://zenn.dev/th19930828/articles/10-ai-20260314)

### 未確認
- Qiita と note は直接検索しきれていない。note の 2026 年の収益報告は検索に出てこなかった。

# モバイル放置（incremental / idle / tycoon）ゲームの人気・収益の理由と、個人開発 2 週間で作るオリジナル作品の設計ブリーフ

調査日: 2026-12-13。WebSearch / WebFetch で約 15 回の検索・取得。古いデータには年を付けた。既存ゲームは仕組みの参考に限り、名前・絵・レベルは借りない前提。

## Q1. 2025–2026 年に伸びている／売れている放置・tycoon 系と、その共通点

### Takeaway
2026 年に放置ジャンルで売上の大きいタイトルは Idle RPG（MapleStory: Idle RPG）。一方、純粋な tycoon 放置の 2025–2026 年の世界売上ランキングは公開ソースで確認できなかった。ハイブリッドカジュアル上位は 2026 年に「コンベア／flow」系パズルが占めており、"number goes up" と見て気持ちいい自動処理の組み合わせが流行している。"Needle Tycoon" という名前のモバイルゲームは確認できず、似た題材（干し草から針を探す工場型の放置）の PC / Switch / Web 作品が複数見つかった。

### Cited Findings
- MapleStory: Idle RPG（Nexon）はリリース 3 か月で月 4,700 万ドルの売上ピーク、2026 年 3 月に 3,700 万ドル。2026 年 4 月時点で Idle RPG ジャンルの売上 1 位とされる — [WebSearch 要約（gamigion / PocketGamer.biz 系）](https://www.gamigion.com/?p=32348)（要約経由のため数字は二次情報）
- 2026 年上半期の RPG ジャンルで MapleStory: Idle RPG は世界 2 位（1 位との差は約 150 万ドル）。累計売上は 1 年足らずで 3.5 億ドル超。出典は AppMagic の推計（ストア売上のみで、広告と Web ショップは含まない） — [PocketGamer.biz H1 2026 genre analysis](https://www.pocketgamer.biz/h1-2026-genre-analysis-strategy-stumbles-rpgs-fall-and-puzzle-revenue-ramps-up/)
- 同じ記事は放置／tycoon にはまったく触れていない。2026 年上半期の Simulation 首位は Roblox（モバイル世界 8.069 億ドル） — [PocketGamer.biz H1 2026](https://www.pocketgamer.biz/h1-2026-genre-analysis-strategy-stumbles-rpgs-fall-and-puzzle-revenue-ramps-up/)
- AppMagic の 2026 年 Q3 Hybridcasual Puzzles: 1 位は Pixel Flow!（IAP 推計 3,130 万ドル）。上位 10 本のうち 6 本が「flow」またはコンベア型 — [AppMagic Top 10 Hybridcasual Puzzles Q3 2026](https://appmagic.rocks/blog/Hybridcasual-Puzzles-Q32026)
- AppMagic H1 2026: カジュアルの IAP 売上は 49 億ドルで、シェアは 44% 超 — [AppMagic Casual Games Report H1 2026](https://appmagic.rocks/blog/casual-report-H12026)
- 古いデータ（2022 年 1〜4 月）: idle tycoon の上位は Idle Lumber Empire（IAP 純収益 1,030 万ドル）や Idle Miner（同 560 万ドル） — [AppMagic Monetization Report 2025 などの検索結果要約](https://appmagic.rocks/files/img-blog/EN_Monetization_Report_2025.pdf)（2022 年の数字）
- 2025 年の Idle Miner Tycoon は米国 iOS で週売上が最高約 5.6 万ドル（2025 年 Q3）。国・プラットフォーム・週ごとの断片なので年間合計は出せない — [Sensor Tower Q3 2025 US iOS idler](https://sensortower.com/blog/2025-q3-ios-top-5-idler%20games-revenue-us-602ae7fb241bc16eb874f8e1)
- "Needle Tycoon" という名前は見つからなかった。似た題材の作品: Find The Needle（Steam の Early Access。干し草を処理する工場ラインを組んで針を探す incremental。現在 5 ステージ）、Needle In A Haystack 2026（Switch。藁をコンベアに流すとお金が増える工場ホール型の放置）、Needle Rush（Web の放置クリッカー。1,000 万本の藁から 1 本の針を探す） — [Steam](https://store.steampowered.com/app/5160800/)、[Nintendo](https://www.nintendo.com/en-ca/store/products/needle-in-a-haystack-2026-switch/)、[Playgama](https://playgama.com/game/needle-rush)
- Arcade Idle（キャラクターを動かして資源を運び、店や施設を自動化する）はハイブリッドカジュアルの一ジャンルとして確立した。一部では純収益の 20% が IAP — [ironSource LevelUp（検索結果の要約。本文は 403 で読めず）](https://medium.com/ironsource-levelup/arcade-idle-creating-the-new-hybridcasual-genre-10d7f9dac21f)

### Inferences
- 売れている作品に共通するのは次の 3 点。(1) 物が流れる・自動で処理される様子を眺める快感（コンベア / flow / 工場）、(2) 1 つの大きな数（お金・戦闘力）が指数的に増える、(3) 放置中の進行（offline）と戻ったときの報酬。
- 「1 つの巨大な目標物から少しずつ価値を取り出す」題材（干し草の山と針）は複数の小規模作品で使われていて、個人開発でも映える。ただし同じ題材は避け、仕組みだけを参考にする。
- 2026 年の大型ヒットは IP 付きの Idle RPG で、個人開発が勝負できる領域ではない。個人開発は「見ていて気持ちいい自動化ジオラマ × 1 つの数」の方が勝ち目がある（推論）。

### Gaps
- 2025–2026 年の idle tycoon 世界売上ランキングとダウンロードランキングは無料ソースで確認できなかった（AppMagic / Sensor Tower の有料データが必要）。
- 日本の App Store / Google Play の放置ジャンルの順位推移は未確認。
- ironSource の Arcade Idle 記事は本文が取得できず（403）、日付も未確認。

## Q2. 1 つの数（single main number）の構造が効く理由と、増え方の数学

### Takeaway
放置ゲームの核心は「コストは指数で増え、生産は線形〜多項式で増える」ことの緊張関係。マイルストーンでの倍率、prestige（リセットと永続倍率）、新しい generator がこれを周期的に崩す。主通貨を 1 つにしておけば、この曲線を 1 本のグラフで調整でき、プレイヤーにも「次に何を買うか」がはっきり分かる。

### Cited Findings
- 次のコスト = base × rate^owned。総生産 = (base 生産 × 所持数) × 倍率 — [Game Developer: The Math of Idle Games Part I（Kongregate, Anthony Pecorella）](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)
- n 個まとめ買いのコスト = b × r^k (r^n − 1)/(r − 1)。買える最大数 = floor(log_r(c(r − 1)/(b·r^k) + 1)) — [同 Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)
- 例（AdVenture Capitalist のレモネード屋）: 成長率 1.07、基本コスト約 4、基本生産 1.67/秒。25 個と 50 個で ×2 が重なる。10 個時点で次のコストは約 7.87、生産は約 16.7/秒 — [同 Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)（注: 依頼文の「1.07–1.15」のうち 1.15 はこの記事にはない）
- 指数は最終的にどんな多項式にも勝つので、balance は「その交差を遅らせる」作業になる。prestige は進行の大半をリセットする代わりに永続倍率を与え、次の周回でコスト曲線のより先まで行けるようにする — [同 Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)
- 新しい generator が常に勝つと古いものが無意味になる。generator ごとに倍率の閾値をずらし、時期ごとに優先順位が入れ替わるようにすると、プレイヤーは優先順位を見抜くこと自体を楽しむ — [同 Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)
- 主通貨（例: Clicker Heroes の DPS → gold）を 1 つ挟むと、交換レートを時間とともに変えて主通貨の伸びを調整できる — [同 Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)
- Part II は代わりの成長モデルと generator の relevancy、Part III は prestige のループとパターンを扱う — [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii)、[Part III](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii)、[GDC Europe 2016 "Quest for Progress"（スプレッドシート付き）](https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507)

### Inferences
- 2 週間の制作なら、主数は 1 つ（例: 生産量 = お金）、generator は 5〜8 種、成長率は 1.07〜1.15 の範囲で generator ごとに変える、マイルストーン ×2 を 10 / 25 / 50 / 100 個に置く、prestige は 1 層だけ、という構成が Part I の式だけで実装・調整できる（推論。1.15 側の根拠は Kongregate 記事外の通説で、未確認）。
- 複数メーター（空腹・体力・満足度など）は、プレイヤーが判断する軸と開発の調整軸を同時に増やす。1 つの数なら、どの調整も 1 本の曲線で検証でき、ジオラマの見た目の変化と数の増加を直結できる（推論）。

### Gaps
- 「単一通貨の方がリテンションが高い」ことを直接比べた定量研究は見つからなかった。上の理由は設計論からの推論。
- Part II / III の本文は今回取得していない（検索結果の説明のみ）。

## Q3. 放置ゲームの収益化パターンとベンチマーク（リワード広告・IAP・ARPDAU・D1/D7）

### Takeaway
放置ゲームはリワード広告との相性が特によく、2024–2025 年のデータでは 1 ユーザーあたり平均 73.2 本のリワード動画が見られている。最も効く置き場所は「戻ってきたときのオフライン収益 ×2」。IAP は広告削除・スターターパック・永続倍率が定番。ただし、放置ジャンル単独の 2025–2026 年 D1 / D7 / ARPDAU は公開ソースで確認できなかった。

### Cited Findings
- Idle ゲームは 1 ユーザーあたり平均 73.2 本のリワード動画を見る（Merge 3 は 101.5 本）。リワード動画は Merge と Idle で特に効く。頻度と体験のバランスを誤ると retention が落ちる。データは Appodeal、米国 Android、2024 年 6 月〜2025 年 1 月、カジュアル 1 万本超 — [App Developer Magazine: Mobile Casual Benchmarks Report 2025](https://appdevelopermagazine.com/mobile-casual-benchmarks-report-2025/)
- 古いデータ（GameAnalytics、2020 年 12 月記事）: 放置の stickiness（DAU/MAU）は 18%（ハイパーカジュアルは 10.5%）、1 日 5.3 セッション、平均約 8 分、ARPDAU はハイパーカジュアルの約 9 倍。上位 10% の D1 は 45.55%、上位 25% は 39.40% — [WN Hub（GameAnalytics 調査の紹介）](https://wnhub.io/news/marketing/item-3203)
- 全ジャンル（2025 年）: D1 中央値は約 22%、上位 10% は約 40%、D7 中央値は 4% 弱。2025 年は D1 / D7 がさらに下がった — [GameDevReports: GameAnalytics 2025](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks)、[GameAnalytics Mobile retention benchmarks 2026（PDF）](https://investgame.net/wp-content/uploads/2026/01/2026-01-20-Mobile_retention_benchmarks_2026.pdf)、[Gamigion 2026 report summary](https://www.gamigion.com/2026-mobile-pc-gaming-benchmarks-report-by-gameanalytics/)（数字は検索要約経由。PDF 本文は未取得）
- 「戻ってきた画面」でオフライン収益を見せ、広告で 2 倍・3 倍にする置き場所は、放置で最も転換率が高い場所の一つ。プレイヤーは取り残した進行を嫌う。ボタンには「コイン 2 倍」のように報酬を明示する — [CrazyGames: Monetizing midcore idle / rewarded ads deep dive](https://docs.crazygames.com/resources/monetizing-midcore-idle/)、[rewarded ads deep dive](https://docs.crazygames.com/resources/rewarded-ads-deep-dive/)
- 段階化の例: 広告でオフライン収益 2 倍、有料通貨で 3 倍 — [Mind Studios: idle clicker design and monetization（検索要約）](https://themindstudios.com/blog/idle-clicker-game-design-and-monetization)
- オフライン収益には上限を設け、上限で止まることで「取り損ね」を感じさせ、戻る理由を作る — [同（検索要約）](https://themindstudios.com/blog/idle-clicker-game-design-and-monetization)
- 購入できるアイテムを広告報酬にするのは避ける。IAP を食い、経済にアイテムが増えすぎる — [Unity Ads best practices](https://docs.unity3d.com/Packages/com.unity.ads@3.6/manual/MonetizationResourcesBestPracticesAds.html)
- リワード広告のある作品では、広告が IAP 売上を食う可能性がある — [AppsFlyer monetization report](https://www.appsflyer.com/resources/reports/app-marketing-monetization-report-2/)
- 収益構成の目安: ハイパーカジュアルは広告 85–95%、ミッドコアは IAP 60–80%、ハイブリッドカジュアルはほぼ半々 — [AppSamurai monetization playbook（検索要約）](https://playbook.appsamurai.com/monetization-playbook)
- Arcade Idle の一部は純収益の 20% が IAP — [ironSource LevelUp（検索要約）](https://medium.com/ironsource-levelup/arcade-idle-creating-the-new-hybridcasual-genre-10d7f9dac21f)
- リワード広告を見ずに報酬だけ得られる「スキップチケット」を IAP にする例（2025 年 Q1、パズル） — [AppMagic Hybridcasual Q1 2025](https://appmagic.rocks/blog/hybridcasual-q1-2025)
- ベンダー系ブログ（is.com）はセッションあたりリワード広告約 9.7 本としているが、目安程度に扱う — [is.com](https://is.com/?p=58444)
- 広告収益 = インプレッション数 × eCPM — [Unity 用語集（日本語）](https://unity.com/ja/glossary/ad-revenue)

### Inferences
- 個人開発の最小構成: リワード広告 3 箇所（戻り画面のオフライン ×2、一定時間の生産 ×2 ブースト、時間スキップ＝数時間分の即時収益）と、IAP 2 つ（広告削除＋リワード自動受け取り、永続 ×2 倍率）。スターターパックは 3 つ目の候補。インタースティシャルは入れないか、ごく控えめにする（推論。Appodeal が頻度過多による retention 低下を警告しているため）。
- 「広告削除」を買っても報酬は受け取れるようにすれば（スキップチケットの考え方）、熱心な層の IAP 転換と広告収益が食い合いにくい（推論）。
- 目標の目安: D1 は全ジャンル中央値の約 22% を超え、放置上位 25% の約 39% を目指す（2020 年の数字なので参考程度）。

### Gaps
- 放置ジャンル単独の 2025–2026 年の ARPDAU 絶対値、D7 / D30、広告と IAP の収益比率は、無料で読めるソースでは見つからなかった（GameAnalytics の PDF 本文、Liftoff、Sensor Tower の有料レポートなら載っている可能性）。
- 日本の eCPM（リワード）の 2026 年水準は未調査。

## Q4. セッション設計（最初の 5 分・juice・クエスト・イベント）

### Takeaway
放置の 1 セッションは短い（約 6〜8 分）が、回数は多い（1 日 5 回以上）。「戻ってきたら報酬」「短い目標を連続させる」設計が要。最初の 5 分の具体的な数値基準は信頼できるソースで確認できなかった。

### Cited Findings
- 放置は 1 日 5.3 セッション、平均約 8 分。上位 10% は 5.82 セッション、平均 7 分（2020 年） — [WN Hub / GameAnalytics](https://wnhub.io/news/marketing/item-3203)
- 休止明けの最初の起動でボーナスを出すことで、報酬サイクルを強める — [is.com（検索要約）](https://is.com/?p=58444)
- 置き場所の最適解は作品ごとに違うので、試して比べる — [CrazyGames rewarded ads deep dive](https://docs.crazygames.com/resources/rewarded-ads-deep-dive/)
- 一定の購入数でまとめて倍率が付くと購入の山ができる（数が跳ねる瞬間） — [Game Developer Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)

### Inferences
- 最初の 5 分（推論・設計案）: 0〜30 秒でタップ 1 回目から数字が弾ける、1 分以内に最初の自動化（manager 相当）、3 分以内に最初のマイルストーン ×2 とジオラマの見た目の変化、5 分で「次の解放」を予告する。チュートリアル文は 1 画面 1 行。
- juice: 数字のポップ（数字が上に浮かぶ）、購入時の触覚フィードバック（Expo Haptics）、桁が上がるときの演出（K→M→B）、ジオラマのオブジェクトが増えて見た目が変わること。1 つの数が増えるたびに画面上の「物」も増えるようにすると、単一の数の弱点（抽象的で飽きやすい）を補える。
- クエスト / contract: 「X を 25 個にする」「Y 秒で Z 稼ぐ」のような短い目標を常に 1〜3 個表示する。イベントは初版では入れない。

### Gaps
- オンボーディング（最初の 5 分・D1 との関係）を数値で示した 2025–2026 年の資料は見つからなかった。Adjust / GameAnalytics の "how to make an idle game" 記事は取得が 429 で失敗した（[Adjust](https://www.adjust.com/blog/how-to-make-an-idle-game)）。
- 触覚フィードバックや数字演出の効果を定量化した資料は未確認。

## Q5. 1〜2 週間の個人開発で作れる範囲と、受け入れられる最小機能

### Takeaway
放置ゲームは Part I の数式だけで経済が組めて、コンテンツ量（レベル・ステージ）より曲線の調整が肝なので、短期の個人開発に向く。ただし個人アプリの収益は月 5 万円程度が「現実的な目標」とされ、集客が最大の壁になる。

### Cited Findings
- 個人のアプリ開発で月 5 万円程度は現実的に目指せるが、競合の多さと集客リソースの不足で収益化の壁は高い。広告と課金のハイブリッドが有効 — [マネーフォワード](https://biz.moneyforward.com/tax_return/basic/81242/)
- 個人開発の事例: リリース後 2 週間で少しずつダウンロードされ、収益が出始めた（アプリ全般で、放置ゲームではない） — [Zenn](https://zenn.dev/non777non/articles/c540ad2ed58753)
- 大量のコンテンツを持たない小規模な放置作品（Steam の Early Access で 5 ステージ、Web の放置クリッカーなど）も公開・販売されている — [Steam Find The Needle](https://store.steampowered.com/app/5160800/)、[Playgama Needle Rush](https://playgama.com/game/needle-rush)
- 広告ブロックや広告が読み込めない環境でも、ゲームは動くようにする — [CrazyGames](https://docs.crazygames.com/resources/rewarded-ads-deep-dive/)

### Inferences
- 最小機能（推論）: 主数 1 つ、generator 5〜8 種、マイルストーン倍率、manager（自動化）、オフライン収益（上限付き）＋戻り画面、prestige 1 層、短い目標 1〜3 個、リワード広告 3 箇所、IAP 2 つ、保存（AsyncStorage など）、ジオラマ 1 枚（generator ごとに建物が増える・動く）、効果音と触覚。
- 後回し: イベント、ランキング、クラウド保存、複数マップ、ガチャ。
- Expo / React Native ＋ three.js のアイソメトリック・ジオラマの注意点（推論）: 描画は 1 シーン・低ポリ・インスタンス描画にして、数字 UI は React Native 側に置く（3D 側にテキストを描かない）と、スマホでも軽く作りやすい。

### Gaps
- 2 週間で出した放置ゲームの実際の DL 数・収益を公開した 2025–2026 年の事例（日本語）は見つからなかった。
- ストア審査で「機能が少なすぎる」と却下された放置ゲームの事例は未調査。

## Q6. 日本市場（放置ゲーム 人気 2026、日本のプレイヤーの好み）

### Takeaway
2026 年の日本の「放置ゲーム」おすすめ記事の上位は、キャラクター収集型の放置 RPG（メメントモリ、放置少女、杖と剣の伝説）が中心。一方、投票型ランキングには「癒しのクラゲ育成ゲーム」のような癒し系の育成・眺め系も入っている。日本のスマホ利用者は毎日遊ぶ人が多く、パズルやコマンド RPG を好み、ガチャの負担には懸念が強い。

### Cited Findings
- スマートログ（2026 年 5 月 18 日）のおすすめ: 1 位 杖と剣の伝説、2 位 放置少女、3 位 メメントモリ — [スマートログ](https://smartlog.jp/183724)
- AppMedia の放置ゲームランキング 1 位はメメントモリ（美しい絵と音楽が評価） — [AppMedia](https://appmedia.jp/?p=76843613)
- ランキング.net（2026 年 6 月 13 日更新、ユーザー投票）: 放置少女、癒しのクラゲ育成ゲームなど — [ランキング.net](https://ranking.net/rankings/best-houchi-game-apps)
- クロス・マーケティング（2025 年 6〜7 月、15〜69 歳 1,145 人）: スマホゲームを毎日遊ぶ人は 67% で 5 年間変わらず。人気ジャンルはパズル、位置情報、コマンド RPG（「放置」は分類にない） — [クロス・マーケティング](https://www.cross-m.co.jp/report/20250729game)
- レポートオーシャン（2026 年 4 月、1,250 人）: スマホ中心・無料志向。課金・ガチャの費用負担や確率の不透明さへの懸念が根強い — [GameBusiness.jp](https://www.gamebusiness.jp/article/2026/04/07/26631.html)
- 国内でモバイルゲームに 1 万円以上課金する人は約 10% — [AUTOMATON（2025 年 3 月）](https://automaton-media.com/articles/reportjp/20250301-330166/)

### Inferences
- 個人開発がキャラクター収集型の放置 RPG に挑むのは無理がある。日本では「癒し・眺める・育てる」系の放置にも投票が集まるので、ジオラマが育っていく様子を眺める作品は日本のプレイヤーに合う（推論）。
- ガチャへの懸念が強く無料志向なので、ガチャなし、リワード広告は任意、IAP は「広告削除」「永続 2 倍」のような分かりやすい買い切りにする方が受け入れられやすい（推論）。

### Gaps
- ファミ通 App / 4Gamer / ゲームエイジによる、放置ゲームに絞った 2025–2026 年のユーザー調査は見つからなかった。
- 日本の App Store / Google Play の放置カテゴリの売上順位（2026 年 12 月時点）は未確認。
- 日本向けのリワード広告 eCPM と、放置ゲームの IAP 転換率は未確認。

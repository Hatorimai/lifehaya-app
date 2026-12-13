# 今日 Apple 登録、12月18日までに審査へ出す

**結論:** 2026年12月31日までに iPhone 版のサルベージ放置ゲームを App Store で公開し、初めての売上を出すことはできる。ただし、実際にお金が口座に入るのは 2027年1〜2月になる。今日（12/13・日）のうちに Apple Developer Program（個人・年 99 USD）に登録する。12/17〜18 に審査へ出す。そのためには、5日ほどで作れる中身（数字 1 本・乗組員による自動化・深さごとの財宝・オフライン収益）に絞る必要がある。Google Play は、新しい個人アカウントだと「12人以上のテスターで 14日間のクローズドテスト」と最大 7日の審査が要る。そのため年内の一般公開は構造的に無理で、2027年1月になる。年内に確実に一般公開できるのは、Cloudflare Pages の Web 版と iOS 版の 2つ。収益化の形は「iOS は買い切りのアプリ内課金 1つ」「Web 版は投げ銭」にし、リワード広告（AdMob）は 2027年1月の更新で入れる。広告はストア公開後でないと審査を通らず、少額だと入金が何か月も先になる。Claude で作った個人のゲームは、出しても数ドル〜数千ドルしか稼げない例が大半だ。最初の目標は「売上 1件を出し、手続き・税・入金の流れを一度通すこと」に置くのが現実的だ。

## 年内に公開まで行けるのは iOS と Web だけ

いちばん大きな危険は、作る速さではなく Apple の登録待ちだ。個人の登録は **年 99 USD（日本の解説記事では 12,980円）** で、D-U-N-S 番号は要らない。2段階認証の Apple Account と、身分証どおりの本名が必要になる。App Store の販売者名には **本名がそのまま表示される**（[Apple: Enroll](https://developer.apple.com/programs/enroll/)、[RJC](https://www.r-jc.jp/news-blog/8269/apple-developer-program%E3%81%A8%E3%81%AF%E7%99%BB%E9%8C%B2%E6%96%B9%E6%B3%95%E8%B2%BB%E7%94%A8%E5%80%8B%E4%BA%BA%E3%81%A8%E7%B5%84%E7%B9%94%E3%81%AE%E9%81%95%E3%81%84/)）。2026年の日本の体験談には、Web から登録して約 3分で承認された例がある（[Zenn](https://zenn.dev/kakikou/articles/59d9d47ec3dca5)）。一方で「身分証確認中」のまま 4日止まり、サポートに連絡したその日に通った例もある（[note](https://note.com/sh0gy0muj0/n/n871119c6fc66)）。フォーラムには 2週間以上「Pending」のままという報告もある（[forum 827099](https://developer.apple.com/forums/thread/827099)）。2営業日たっても状態が変わらなければ、すぐにサポートへ連絡する。登録が 2週間止まれば、iOS の年内公開は消える。

審査そのものは速く、**50% が 24時間以内、90% が 48時間以内** に終わる（[Apple: App Review](https://developer.apple.com/distribute/app-review/)）。問題は年末だ。Apple は 2024年に「12/20〜26 は審査が遅れることがある」と告知した（[MacRumors 2024](https://www.macrumors.com/2024/12/02/app-store-review-times-holidays/)）。2026年の告知は、12/13 の時点ではまだ出ていない（[Apple Developer News](https://developer.apple.com/news/)）。12/17〜18 に出せば、1回却下されても 12/20 前後に出し直せる。承認後の公開は年末の遅れの影響を受けないので、12/24〜31 のどこで公開してもよい。

Google Play は登録料 **25 USD（一度だけ）**、本人確認に約 3営業日かかる（[Google Play ヘルプ 13628312](https://support.google.com/googleplay/android-developer/answer/13628312)）。2023/11/13 以降に作った個人アカウントは、**12人以上が 14日間続けて参加するクローズドテスト** を終えてから本番を申請する。その審査は「通常 7日以内」とされている（[Google: App testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)）。最短でも 12/16 にテストを始めて 12/30 に申請、公開は 2027年1月になる。法人アカウントにすれば D-U-N-S に最大 28〜30日かかるので、これも間に合わない（[Android developer verification FAQ](https://developer.android.com/developer-verification/guides/faq)）。また、課金する個人の販売者は **住所が Google Play 上に公開される**（[Google Play ヘルプ 13634081](https://support.google.com/googleplay/android-developer/answer/13634081?hl=en)）。日本在住の個人には大きなプライバシー上の問題なので、Android の課金は住所の扱いを決めてからにする。

ビルドは Windows のままで足りる。Expo の無料プランは月に iOS 15回・Android 15回までビルドでき、混雑時は 90分以上待つことがあり、1回のビルドは 45分で打ち切られる（[Expo pricing](https://expo.dev/pricing)）。`eas submit` は Windows から使え、証明書・プロビジョニングプロファイル・App Store Connect API キーも EAS が作る。ただし、先に App Store Connect でアプリの記録を作り、`ascAppId` を用意しておく必要がある（[Expo docs: Submit to the Apple App Store](https://docs.expo.dev/submit/ios/)）。iOS のビルドは 3〜5回分の待ち時間を日程に入れておく。

### 年内の日程表

| 日付（2026） | iOS | Web（Cloudflare Pages） | Android | 判断・リスク |
|---|---|---|---|---|
| 12/13（日） | Apple Developer に Web から本名で登録・支払い。bundleIdentifier を決める | プライバシーポリシーとサポートの 2ページを公開（審査に URL が必要） | 必要なら 25 USD で個人登録し、本人確認を始める | 登録の承認待ちが最大の危険 |
| 12/13〜16 | 試作（下の「5日版」）。Expo Go から development build へ移る | 試作を Web 版でも出し、友人に触ってもらう | 承認後にクローズドテストの枠を作り、テスターを 15〜20人集める | — |
| 12/14〜16 | 承認後: Paid Apps Agreement・税務フォーム・口座を登録。App Store Connect にアプリの記録と課金アイテムを作る | — | — | 契約が有効になるまでの日数は未確認 |
| 12/16〜17 | `eas build -p ios` → TestFlight（社内テスト）で iPhone 実機を確認 | — | 14日の数え始め | ビルド待ち 90分以上の可能性 |
| **12/17〜18** | **審査へ提出**（`eas submit -p ios`。公開は手動を選ぶ） | Web 版を公開し、投げ銭リンクを付ける | — | 一般公開できる日 |
| 12/18〜22 | 結果待ち。却下なら直して再提出 | 遊んだ人の反応を見て数値を直す | — | 年末の遅れ（2024年は 12/20〜26）の前に 1往復 |
| 12/23〜31 | 承認されたら公開。最初の売上 1件を目指す | 告知（SNS など） | 12/30〜31 に本番を申請 | 更新版の審査は遅れやすい |
| 2027/1月 | v1.1: リワード広告・2段目の解放 | — | 本番公開（審査は最大 7日程度） | AdMob の審査は公開後 |
| 2027/1〜2月 | 12月分の売上が入金 | — | — | 金額は Apple のレポートで確認 |
| 2027/2〜3月 | 確定申告または住民税の申告 | — | — | 下の「税」節 |

登録が 12/16 までに通らない場合は、提出を 12/21〜22 まで遅らせ、年末の遅れを受け入れる（案 B）。12/20 を過ぎても通らない場合は、年内は Web 版だけを公開・収益化し、iOS は 1月に回す（案 C）。

## 「2週間版」は年内には入らない。5日版で出して更新で育てる

依頼のとおり、2週間で作る最小範囲は決められる。ただし、12/17〜18 に提出するなら、提出前に使えるのは実質 4〜5日だ。そこで、最初の提出版（5日版）と、12月下旬から 1月の更新で足す分に分ける。分けても成り立つのは、放置ゲームの面白さがステージの量より「数式と曲線の調整」で決まるからだ。基本の式は、次に買うときの値段が「基本コスト × 成長率^所持数」、生産量が「基本生産 × 所持数 × 倍率」の 2本だけ。AdVenture Capitalist のレモネード屋は成長率 1.07 で、25個目と 50個目で生産が ×2 になる（[Game Developer: The Math of Idle Games Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)）。値段は指数で増え、生産は直線〜多項式でしか増えないので、いずれ値段が追い越す。倍率の節目、新しい生産源、プレステージ（周回リセット）は、その追い越しを先へずらすための仕組みだ（同記事）。数字を 1本にすると、調整がこのグラフ 1枚で済み、遊ぶ人にも「次に何を買えばいいか」が分かる。「ライフ早回し」で指標が複数あって放置にしにくかった点は、この方針で解決する。

テーマの「沈没船サルベージ × 海賊 × 海」は、この式にそのまま当てはまる。数字は「財宝の価値（金貨）」1本にする。生産源は 5〜8種類で、それぞれが潜る深さの段階になる。浅瀬の素潜り → 潜水鐘 → 浅い沈船 → 深海の沈船 → 古代船のように、深い段ほど値段も生産も上がる。値段の伸び（成長率）は段ごとに 1.07〜1.15 の範囲で変える。なお 1.15 側は Kongregate の記事には出てこない通説なので、自分で調整して確かめる（未確認）。クルーを雇うと段ごとのタップが要らなくなる（自動化）。所持数が 10・25・50・100 に達するたびに ×2。「船を育てて行ける海域を広げる」はプレステージの役に置く。今の海域の財宝を売り払って船を大きくすると、次の海域では永続的に倍率がかかる。古い段が無意味にならないように倍率の節目を段ごとにずらすと、優先順位を読むこと自体が楽しみになる（[Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)）。港の博物館経営（入場料）は 2段目として 1月以降に回す。財宝を飾ると入場料という別の収入が入る形は、Part III が扱うプレステージの重ね方の応用として設計できる（[Part III](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii)）。

| 範囲 | 中身 | 時期 |
|---|---|---|
| 5日版（審査に出すもの） | 金貨 1本、深さの段 5つ、所持数による倍率、クルー（自動化）、オフライン収益（上限あり）と戻ったときの画面、保存（AsyncStorage）、低ポリの海と船の 3D 1シーン、効果音・振動、設定画面、課金アイテム 1つ | 12/13〜17 |
| 2週間版の残り | 段を 8つに、海域を広げるプレステージ 1層、短い目標を 1〜3個表示、数字の桁が上がるときの演出 | 12/19〜31 の更新か 1月 |
| 後回し | 港の博物館（2段目）、イベント、ランキング、クラウド保存、ガチャ | 2027年 |

見た目では、数字が増えるたびに画面上の「物」も増えるようにする。たとえば潜水夫やクレーン、引き上げた財宝の山だ。1本の数字だけだと抽象的で飽きやすいので、それを補う。2026年のハイブリッドカジュアルで売れているのも、物が流れ・自動で処理される様子を眺める「flow／コンベア」型で、Q3 の上位 10本のうち 6本がこの型だった（[AppMagic Q3 2026](https://appmagic.rocks/blog/Hybridcasual-Puzzles-Q32026)）。three.js 側は 1シーン・低ポリにし、同じ物はインスタンス描画でまとめる。数字の表示は React Native 側に置き、3D の中に文字を描かない。こうするとスマホでも軽い（推論）。最初の 5分の流れも決めておく。30秒以内に最初のタップで数字が弾け、1分以内に最初のクルーを雇い、3分以内に最初の ×2 と見た目の変化があり、5分で次の海域を予告する。放置ゲームの 1回の遊び時間は短く（約 8分）、1日に 5回ほど開かれる（2020年のデータ、[WN Hub / GameAnalytics](https://wnhub.io/news/marketing/item-3203)）。だから「戻ったら貯まっている」画面がいちばん大事になる。

審査で特に気をつけるのは 4.3（スパム）だ。Apple は 2026年6月、4.3(b) に「すでに広く出回っているものと区別がつかないアプリは出さない」を加えた（[MacRumors 2026-06-09](https://macrumors.com/2026/06/09/app-store-guidelines-low-quality-apps/)）。4.3 で却下されても具体的な理由は示されにくい（[Apple Developer Forums 858203](https://developer.apple.com/forums/thread/858203)）。オリジナルの題材・名前・絵、進行の仕組み、保存、設定がそろっていて、仮の文言や Web ページを包んだだけの作りがなければ、この危険は下がる。課金のある審査を軽くするため、`ios.supportsTablet: false` にして iPad 用スクリーンショットを不要にする。ログインも付けない（推論。ガイドライン本文は提出前に確認）。「既存作との違い」は審査対策であると同時に宣伝の材料にもなる。ユーザーが挙げた Idle Pirate Tycoon（船団の自動化だけで引き上げはない）や、Treasure Diving・Sea Explorer（操作して遊ぶ型）との違いは、今回の調査ノートでは確かめていない。提出前に App Store で同じ題材の放置ゲームを検索し、名前の重なりも含めて確認する。

## 収益は「iOS の買い切り課金 1つ + Web の投げ銭」から始め、広告は 1月に入れる

年内の目標は、売上の金額ではなく **「売上が発生すること」** に置く。どの方法を選んでも、入金は 2027年になるからだ。AdMob は Expo でも `react-native-google-mobile-ads` の config plugin で入れられるが、Expo Go では動かず development build が要る（[react-native-google-mobile-ads](https://docs.page/invertase/react-native-google-mobile-ads/installation/expo)）。さらに AdMob の審査は **ストアで公開済みのアプリしか通らない**。Android は Play で一般公開している必要があり、審査は通常 2〜3日かかる（[AdMob Help 10564477](https://support.google.com/admob/answer/10564477?hl=en)）。年末の公開直後にこの手続きを重ねると、日程も審査用のプライバシー表示（広告 ID の扱いや ATT）も重くなる。広告は 1月の v1.1 に回すのが筋だ。

iOS v1.0 には、非消耗型（一度買えば終わり）の課金アイテムを 1つだけ載せる。中身は「船長の特権：永続 ×2」のような、分かりやすい買い切りにする。日本のプレイヤーは無料で遊ぶ人が多く、ガチャの費用や確率の分かりにくさへの不安が強い（[GameBusiness.jp](https://www.gamebusiness.jp/article/2026/04/07/26631.html)）。課金するなら、ガチャではない単純な買い切りが合う。手数料は、2025/12/18 のスマホ新法の全面施行後、Small Business Program 会員なら **App Store 手数料 10% + Apple の課金処理 5% = 実質 15%** になる（[Apple Newsroom](https://www.apple.com/hk/en/newsroom/2025/12/apple-announces-changes-to-ios-in-japan)）。外部の Web 決済に誘導すると 1〜2ポイント安くなるが、返金やサポートを自分で受け持つことになるので、少額のうちは割に合わない。課金を売るには Paid Apps Agreement、税務フォーム、口座の登録がそろっていることが前提だ。課金アイテムもアプリと一緒に審査される。契約が有効になるまでの日数は確認できなかった。登録が承認されたらすぐに済ませる。提出までに間に合わなければ、v1.0 は無料で出し、課金は更新で足す。

1月に入れるリワード広告は 3か所にする。戻ったときの画面の「オフライン収益 ×2」、一定時間の「生産 ×2」、数時間分を即座にもらえる「時間スキップ」だ。放置ゲームでは 1人あたり平均 73.2本のリワード動画が見られている（2024年6月〜2025年1月、米国 Android、[App Developer Magazine / Appodeal](https://appdevelopermagazine.com/mobile-casual-benchmarks-report-2025/)）。中でも「戻ってきた画面での 2倍」がもっとも見られやすい場所とされる（[CrazyGames](https://docs.crazygames.com/resources/rewarded-ads-deep-dive/)）。課金アイテムと同じものを広告の報酬にすると課金を食うので、分けておく（[Unity Ads best practices](https://docs.unity3d.com/Packages/com.unity.ads@3.6/manual/MonetizationResourcesBestPracticesAds.html)）。インタースティシャル（全画面広告）は入れない。2つ目の課金アイテムは、1月に「広告なしで報酬だけもらえる」形で足す。広告を消しても報酬は残すので、熱心なプレイヤーの課金と広告収益が食い合いにくい（推論）。Web 版も AdSense の HTML5 ゲーム用 API（`adBreak()`）でリワード広告を出せる。ただしサイト審査に数日〜4週間かかる（[AdSense Help 9959170](https://support.google.com/adsense/answer/9959170?hl=en)、[Google Developers](https://developers.google.com/adsense/platforms/direct/approvals?hl=ja)）。年内の Web 版は投げ銭リンクだけにする。投げ銭サービスの手数料と、日本での入金条件は未確認だ。

金額の見込みは低めに置く。2026年11月の業界記事が追った Claude 製の個人ゲームは、Sprout: Cozy Idle Garden が 121ダウンロードで約 6 USD、Zen Ten Match が 3週間で 74人・広告約 3 USD、Tennis Tycoon は売上約 3k USD に対して AI のトークン代が数千ドルだった（[mobilegamer.biz 2026-11-17](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)）。ゲーム課金の公開 1年後の月収は **中央値 56 USD**、ダウンロードから有料への転換率の中央値は 1.0% だ（[RevenueCat SOSA 2026 Gaming](https://www.revenuecat.com/state-of-subscription-apps-2026-gaming)）。収益を分けるのは作る速さより集客で、売れた例（38-0-0）の開発者はマーケティング会社も経営していた（[mobilegamer.biz](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)）。年内は、身近な人と SNS で数十人に遊んでもらい、売上 1件と継続率の数字を取ることを成果とする。

## Claude Code の使い方: Expo 公式プラグインで、文脈を小さく保つ

Claude Code で作るなら、道具がいちばんそろっているのは Expo だ。公式プラグイン `expo@claude-plugins-official` を入れると Expo Skills と Expo MCP Server が入り、`/mcp` で Expo アカウントにログインする（[Expo docs: Claude](https://docs.expo.dev/agents/claude.md)）。MCP からは、最新ドキュメントの参照、EAS のビルドログの読み取り、ローカルの開発サーバーでのスクリーンショットや UI 操作ができる（[Expo docs: MCP](https://docs.expo.dev/eas/ai/mcp.md)）。2026/5/26 から無料プランでも使える（[Expo changelog](https://expo.dev/changelog/the-expo-mcp-server-is-now-available-on-the-free-plan.md)）。Expo が勧める進め方は 3つだ。1つの会話では 1つの成果だけを扱う。文脈は半分程度までしか使わない。計画・構成・実装・バグ修正でスレッドを分ける。作業の前には `npx expo-doctor` で依存関係のずれを確かめる（[Expo blog 2026-07-13](https://expo.dev/blog/how-to-build-mobile-apps-with-ai-the-three-tools-that-actually-matter)）。Cursor Vibe Jam 2026 で優勝した 3D ゲームの開発者も、約 2週間、Claude Code のセッションを 2〜3本並行で走らせた。新機能は新しいセッションで、バグ修正は長く続けた 1本で扱った。3D の街は AI に作らせるとうまくいかず、エディタで作った（[Wccftech](https://wccftech.com/ios-developer-made-capybara-game-using-vibe-coding-and-won-25000/)）。この開発の分け方としては、経済の数式（純粋なロジック）、3D の海と船、UI と保存、ストア素材の 4本のセッションを分ける。数式は DOM や描画に触れない関数にしてテストを付け、曲線の調整を Claude に繰り返し任せる。

詰まりやすいのは実装の後だ。2025年のリリース体験記では、スクリーンショットの選定と文字入れ、App Store Connect への説明文・キーワード・プライバシーポリシー URL の入力、アイコン作成に手間がかかったと書かれている（[Zenn 2025-06](https://zenn.dev/ness98981010/articles/2025-06-10-claude-code-app-release-reality)）。Tennis Tycoon の開発者も「動く試作品から製品にするまで」がいちばん大変だったと述べている（[mobilegamer.biz 2026-08-04](https://mobilegamer.biz/retired-tennis-pro-iain-atkinson-made-debut-game-tennis-tycoon-entirely-with-claude-code/)）。12/16 には、説明文（日英）、キーワード、年齢区分の回答、App Privacy の回答、スクリーンショットを Claude に下書きさせておく。年齢区分の質問には、2026年11月に告知された新しい項目が加わっている可能性がある（[Apple Developer News](https://developer.apple.com/news/)）。費用の面では、AI の利用料は従量課金の API ではなく定額プランに収める。トークン代が売上を上回った例があるからだ（[mobilegamer.biz](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)）。

## 入金は 2027年。税は令和8年分の新しい控除で考える

Apple の支払いは、取引が完了した fiscal month（Apple の会計上の月）の最終日から **45日以内** だ。条件は、Paid Apps Agreement・口座・税務フォームがそろっていること（[Apple: Overview of receiving payments](https://developer.apple.com/help/app-store-connect/getting-paid/overview-of-receiving-payments/)）。日本の円口座の最低支払額は **0.02 USD** なので、事実上の下限はない（[Apple: Minimum payment threshold](https://developer.apple.com/help/app-store-connect/reference/minimum-payment-threshold/)）。12月の売上は 2027年1月下旬〜2月中旬ごろに入る見込みだが、12月の fiscal month が何日に終わるかは確認できていない。税務フォームを出した後は、日本の住所を自分で変えられない（[App Store Connect ヘルプ](https://developer.apple.com/jp/help/app-store-connect/manage-tax-information/provide-tax-information/)）。Google Play は月の売上を翌月 15日ごろに支払い、最低額は 1 USD 相当（[Play Console Help 137997](https://support.google.com/googleplay/android-developer/answer/137997?hl=en)）。AdMob・AdSense は、円での支払い基準額が ¥8,000（AdSense で確認）。毎月 3日に前月分が確定し、21〜26日に支払われる。住所確認の PIN が届くまでに普通郵便で約 3週間かかる（[AdSense 基準額](https://support.google.com/adsense/answer/1709871?hl=ja)、[支払いスケジュール](https://support.google.com/adsense/answer/7164703?hl=ja)、[AdMob PIN](https://support.google.com/admob/answer/2772302?hl=ja)）。広告の初入金は、少額なら 2027年の春以降になってもおかしくない。

税では、2026年分（令和8年分）から控除が大きく変わった。合計所得 132万円以下の人の基礎控除は **104万円** になる（[国税庁 No.1199](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1199.htm)）。給与のないアプリ収入だけなら、所得（売上 − 経費）が 104万円以下で所得税はかからない。給与を 1か所から受けている人は、給与以外の所得が 20万円以下なら確定申告は要らない（[国税庁 No.1900](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1900.htm)）。ただし住民税にはこの「20万円以下なら不要」の特例がないので、市区町村への申告が別に要る（[さいたま市](https://www.city.saitama.lg.jp/001/153/004/002/001/002/p094059.html)）。いつの収入として数えるかは、原則は発生主義だ。12月の売上は、入金が 2027年でも 2026年分になる。業務の雑所得で前々年の業務収入が 300万円以下なら、入金した年で数える現金主義も選べる。一度決めたら毎年同じ基準を使う（[国税庁 基本通達](https://www.nta.go.jp/law/tsutatsu/kihon/shotoku/05/01.htm)）。19〜22歳で親の扶養に入っている学生の場合、合計所得が 62万円を超えると、親の控除が「特定親族特別控除」へ段階的に移って減り始め、123万円を超えるとなくなる（[国税庁 No.1177](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1177.htm)）。初年度の数千円〜数万円なら、どの線にも届かない。それでも、売上・経費（Apple の年会費、AI の利用料）・入金の記録は 12月から付けておく。これは一般的な制度の整理で、個別の税務助言ではない。

## 未確認のまま進む点

次の点は、今回の調査では確かめられていない。いずれも、その作業の前に公式ページで確認する。

| 項目 | なぜ重要か | いつ確認するか |
|---|---|---|
| Apple 個人登録の承認日数（公式の目安はなし）、日本で使える身分証 | 日程全体の起点 | 12/13〜15 |
| 2026年の Apple 年末審査の告知 | 提出期限の根拠 | 12/15〜20 に Developer News |
| Paid Apps Agreement・税・口座が有効になるまでの日数、日本の開発者への米国源泉徴収の扱い | 年内に課金を売れるか | 登録承認の直後 |
| Apple の 12月 fiscal month の終了日 | 入金日の見込み | [fiscal calendar](https://developer.apple.com/help/app-store-connect/reference/fiscal-calendar/) |
| iPhone スクリーンショットの必須サイズ（6.9インチ 1320×2868 とされる） | 提出に必要 | 素材を作る前 |
| ガイドライン 2.1・4.2・4.3 の本文、輸出コンプライアンスの設定 | 却下を避ける | 提出前 |
| Expo SDK 58 でのストア要件（Xcode・Android の target API） | ビルドが通るか | 最初の EAS ビルド |
| Google のクローズドテスト版の審査の有無と日数、組織アカウントの免除 | Android の 1月公開 | Play 登録後 |
| AdMob の円の支払い基準額、日本のリワード eCPM の 2026年水準 | 1月以降の収益見込み | v1.1 の前 |
| 投げ銭サービス（Ko-fi・Stripe など）・itch.io の手数料と日本への入金 | Web 版の収益 | Web 公開の前 |
| 既存作（Idle Pirate Tycoon、Treasure Diving、Sea Explorer）の中身、同じ題材の放置作、名前の重なり | 4.3 対策と宣伝文 | 12/14 ごろ |
| アトーチャ号とメル・フィッシャーの史実、実在の名前を作中で使ってよいか | 題材として使う場合 | 文言を書く前（架空の船名にするのが安全） |
| 令和8年分の住民税の基礎控除・非課税の限度、社会保険上の扶養の基準 | 学生の場合の影響 | 2027年2月の申告前 |

## 結論

このゲームの勝負は、作る速さではない。登録・契約・審査・入金という、自分の手の外にある 4つの待ち時間をどれだけ早く走らせ始めるかだ。だから今日やるべきなのはコードを書くことより、Apple の登録とプライバシーポリシーのページ公開であり、作る中身は 5日で出せる形まで削る。数字 1本の経済は、5日版でも 2週間版でも博物館の 2段目でも同じ式の上に積み上がる。今回の単純化は、あとで捨てる妥協ではなく土台になる。

年内に得られるいちばん大きなものは、金額ではなく「一度すべてを通した経験」だ。売上が 1件立ち、App Store のレポートに数字が出て、2027年の入金と申告まで流れを通せば、2本目以降は待ち時間の少ない状態から始められる。1月にはリワード広告と Android と博物館を足す。そこで初めて、継続率と課金率の実測値で「このテーマを伸ばすか、次を作るか」を判断できる。

# 放置系ライフシム（Expo / 個人開発 / 日本）の収益化手段の比較（調査日 2026-12-13）

注意: 下の数値は出典ごとに期間が違う。古いデータには【旧】と書いた。各項目の出典 URL を付けた。

## 1. 広告（AdMob × Expo、形式、審査、同意、eCPM、ARPDAU）

### Takeaway
Expo でも `react-native-google-mobile-ads` の config plugin で入れられる。ただし Expo Go では動かず、development build / EAS Build が必要。AdMob は「ストアで公開済み」のアプリしか審査（app readiness）を通らず、それまでは配信が制限される。日本の eCPM はリワード・インタースティシャルで数ドル〜十数ドル。100〜1,000 DAU の規模では月に数百円〜数千円程度と推定される（推定の根拠は下の Inferences を参照）。

### Cited Findings
- 設定の追加先は `app.json` / `app.config.*` の `expo.plugins` に入れる `react-native-google-mobile-ads` の項目。オプションのキーは `androidAppId`、`iosAppId`、`skAdNetworkItems`、`userTrackingUsageDescription`（ATT の説明文）。ネイティブコードを含むため Expo Go では動かない。`expo-dev-client` か EAS Build の development build を使い、設定を変えるたびに `npx expo prebuild` するかビルドし直す — [react-native-google-mobile-ads Expo installation](https://docs.page/invertase/react-native-google-mobile-ads/installation/expo)
- SDK の初期化（`mobileAds().initialize()`）の前に同意（UMP）を取ることが推奨されている — [react-native-google-mobile-ads docs](https://docs.page/invertase/react-native-google-mobile-ads)
- AdMob の app readiness: アプリが公開済みで、対応ストアに掲載され、AdMob とリンクされていることが条件。Android は Play で一般公開している必要があり、非公開アプリはリンクできない。審査中は配信が制限されることがあり、審査は通常 2〜3 日（もっとかかる場合もある）。新規アカウントは支払い情報の確認が必要で、通常 24 時間以内、まれに最大 2 週間かかる — [AdMob Help: app readiness](https://support.google.com/admob/answer/10564477?hl=en)
- AdMob の支払いは月単位。翌月初めに収益が確定し、残高が基準額を超えていれば毎月 21 日頃に支払われる。基準額は通貨ごとに決まっている — [AdMob Help 2772140](https://support.google.com/admob/answer/2772140)、[通貨別の基準額表 2772208](https://support.google.com/admob/answer/2772208?hl=zh-Hant)
- eCPM（米国）: リワード動画は iOS $24.39 / Android $30.25（Tenjin×CAS、2024 年 Q2）【旧】、Appodeal では iOS 約 $17.3 / Android 約 $13.2（2024 年 10〜12 月）【旧】。バナーは $0.5〜1.5 — [Playio eCPM benchmarks 2026](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026)
- eCPM（日本）: Android インタースティシャル約 $11.35、Android バナー約 $0.86（Tenjin×CAS、2024 年 Q2）【旧】。iOS は 2025 年 Q3→Q4 にインタースティシャル −34.72%、リワード −3.56%（Bidlogic）。APAC（日本を含む）のリワードは iOS 約 $7.5 / Android 約 $8.2（Appodeal、2024 年末）【旧】 — [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026)
- 世界のリワード動画は概ね $8〜18（Playwire、2025 年 9 月） — [Playwire](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect)
- 2025 年上期の地域別 eCPM は、欧州・北米がリワード $12.24、インタースティシャル $10.27 で首位。Japan & Korea はその下 — [TopOn 2025 H1 report (PDF)](https://mores.toponad.com/reports/TopOn%20Global%20Mobile%20Games%20Monetization%20Report%20_%202025%20H1.pdf)
- ARPDAU: 放置ゲームの ARPDAU はハイパーカジュアルの約 9 倍（GameAnalytics、2018〜2019 年データ）【旧】 — [Game World Observer](https://gameworldobserver.com/2020/12/22/gameanalytics-names-benchmark-engagement-metrics-idle-games)。ハイパーカジュアルは約 $0.03〜0.08、ハイブリッドカジュアルは約 $0.15〜0.50（方法は非公開） — [Playio ARPDAU](https://blog.playio.co/arpdau-benchmarks-mobile-games)
- Playio の試算例: リワード 1 日 3 回 × eCPM $12 で、リワード広告の ARPDAU は約 $0.036 — [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026)
- 個人開発の実例: iOS アプリ 12 本を AdMob で収益化した開発者の 2026 年 2 月の収益は約 $0.91、3 月初めは約 $0.19/日（非ゲーム中心） — [portfolio-site-ab3.pages.dev](https://portfolio-site-ab3.pages.dev/blog/admob-reality)
- 放置 RPG『Bounty Bash』（4 人規模のスタジオ）の継続率は D1 46%、D7 20%、D28 7.5% — [AUTOMATON](https://automaton-media.com/articles/newsjp/20260703-453240/)

### Inferences
- 広告 ARPDAU を $0.02〜0.05 と置くと、100 DAU で $2〜5/日 = $60〜150/月、1,000 DAU で $600〜1,500/月。ただし Playio の試算は米国並みの eCPM が前提。日本の iOS は ATT の同意率が低く eCPM が下がるので、実際はこの下側から半分程度と見るのが安全。
- 広告で最初の 1 円が入るまでには、ストア公開、AdMob の審査（2〜3 日）、アカウント確認、月末の確定、翌月 21 日の支払いという順番を待つ。12 月中旬に始めると、実際の入金は早くても 2027 年 1〜2 月で、基準額に届かなければさらに先になる。
- 放置ゲームと最も相性がよいのはリワード広告（ブースト、オフライン報酬 2 倍など）。インタースティシャルは離脱を招きやすく、バナーは単価が低い。

### Gaps
- AdMob の日本円の支払い基準額（8,000 円とよく言われる）は公式表で確認できなかった。
- 日本単独・AdMob 単独のリワード eCPM の 2025〜2026 年の値は見つからなかった。
- 放置ゲームの ARPDAU の 2025〜2026 年の値（GameAnalytics）は見つからなかった。
- UMP / ATT の詳しい手順（Consent ページ）は未取得。

## 2. アプリ内課金・サブスク（RevenueCat、典型的な IAP、転換率）

### Takeaway
RevenueCat は月の追跡収益（MTR）が $2.5K 未満なら無料なので、個人開発者は実質無料で使える。ゲームカテゴリの課金転換率は全カテゴリで最も低く（D35 の download→paid 中央値 1.0%）、1 年後の月収の中央値は $56 にとどまる。

### Cited Findings
- RevenueCat Pro は MTR $2.5K 未満の月は無料、$2.5K 以上で MTR の 1% — [RevenueCat Pricing](https://www.revenuecat.com/pricing/)
- SOSA 2026 のゲームカテゴリ: download→paid（D35）中央値 1.0%（上位 25% は 2.3% 超）、download→trial 4.4%、trial→paid 25.0%、インストールあたり収益は D14 $0.08 / D60 $0.14、支払者 1 人あたり累計収益は 1 か月 $8.41 / 1 年 $11.22、公開 1 年後の月収は中央値 $56（上位 10% は $4,554）。$1K/月に達したアプリは 2 年以内で 20.0%。サブスク契約者の 82% が週額プランを選ぶ — [RevenueCat SOSA 2026 Gaming](https://www.revenuecat.com/state-of-subscription-apps-2026-gaming)
- 全体では、hard paywall の D35 trial→paid は 10.7%（2025 年は 12.1%）、freemium は 2.1% — [RevenueCat blog: benchmarks 2026](https://revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)
- ゲームの収益モデル: サブスクのみ 40.5%、消耗型を併用 27.5%、サブスク・買い切り・消耗型の 3 つすべて 9.6% — [RevenueCat SOSA 2026 Gaming](https://www.revenuecat.com/state-of-subscription-apps-2026-gaming)
- 日本のスマホ新法については RevenueCat が日本語で解説している — [RevenueCat JP blog](https://www.revenuecat.com/jp/blog/engineering/new-smartphone-law)

### Inferences
- 100〜1,000 DAU では、転換率 1% 前後だと月の購入者は数人〜数十人。「広告削除」（買い切り数百円）とスターターパックが、最も実装が軽く効果が出やすい組み合わせ。放置ゲームでサブスクを主力にするのは、上の数字から見て分が悪い。
- IAP の入金: Apple・Google ともに月次の支払いで、口座登録と税務情報（日本の開発者は W-8BEN など）の手続きがあるため、広告と同じく最初の入金は翌月以降になる。

### Gaps
- 放置ゲームの典型 IAP（広告削除・スターターパック・時間スキップ）ごとの転換率は、出典付きの値が見つからなかった。
- RevenueCat の Expo 統合（`react-native-purchases` は development build が必要）は公式ドキュメントで未確認。

## 3. 買い切り（有料アプリ）

### Takeaway
2026 年の有料アプリ市場や日本の価格帯について、信頼できる出典は見つからなかった。

### Cited Findings
- （直接の出典なし）参考: スマホ新法でストア外配布する場合も、Apple は有料アプリを含めて 5% の Core Technology Commission を取る — [Apple Newsroom](https://www.apple.com/hk/en/newsroom/2025/12/apple-announces-changes-to-ios-in-japan)

### Inferences
- 無名の個人作品を有料にすると、ダウンロード数そのものが大きく減ると一般に言われる（出典なし。報告書では推測として扱うこと）。

### Gaps
- 日本の有料ゲームアプリの価格帯の分布と、2026 年の有料アプリの割合は未調査（出典が見つからなかった）。

## 4. ストア手数料と スマホ新法（モバイルソフトウェア競争促進法）

### Takeaway
スマホ新法は 2025 年 12 月 18 日に全面施行された。Apple は日本の App Store 手数料を改め、Small Business Program の会員は手数料 10% + IAP 処理手数料 5% = 実質 15%、外部の Web 決済へのリンクは 10% になった。Google は 2026 年 9 月 30 日から日本に新しい手数料体系を適用している。外部 Web 決済にすると手数料は数ポイント下がるが、Stripe などの決済手数料と実装の手間が増えるため、小さな売上の個人開発者には得になりにくい。

### Cited Findings
- Apple（2025 年 12 月 17 日、iOS 26.2 から）: App Store 手数料は大半の開発者が 10%（Small Business Program などの会員、サブスク 2 年目以降を含む）、それ以外は 21%。Apple の IAP で決済すると追加で 5%。リンク先の Web 決済には store services commission として 15%（Small Business Program 会員などは 10%）。ストア外配布は Core Technology Commission 5%。外部決済の取引は Apple が返金できない。Kids カテゴリと 13 歳未満が使えるアプリは外部リンク不可 — [Apple Newsroom](https://www.apple.com/hk/en/newsroom/2025/12/apple-announces-changes-to-ios-in-japan)
- ITmedia による比較（施行日 2025 年 12 月 18 日）: Apple は基本 30%→26%、サードパーティ決済 21%、外部誘導 15%、小規模は 10〜15%。Google は Play 決済が原則 30% のまま、サードパーティ決済 26%（ゲームにも解禁）、外部誘導は原則 20%（年間総収入 100 万ドル以内などは 10%） — [ITmedia](https://www.itmedia.co.jp/news/article/2512/18/1251218081/)、[ITmedia（Google Play の変更点）](https://www.itmedia.co.jp/news/article/2512/18/1251218050/)
- Google Play の新体系（日本は 2026 年 9 月 30 日から）: 自動更新サブスクは 10% + 決済手数料 5%。その他の取引は、新規インストールが 20% + 5%、既存インストールが 25% + 5%（外部 Web リンクは 20%）。Play Games Level Up などのプログラム参加者は、新規 15% + 5%、既存 20% + 5%（外部リンクは 15%）。日本以外の残りの市場では、従来どおり年 100 万ドルまで 15%（登録が必要） — [Google Play Console Help 112622](https://support.google.com/googleplay/android-developer/answer/112622?hl=en)
- 一創のコラムにも、Google Play の手数料体系が 2026 年 9 月 30 日に改められたとある（日付の記載に一部矛盾がある） — [issoh.co.jp](https://www.issoh.co.jp/md/column/10347)

### Inferences
- 個人開発者が Apple の IAP を使う場合の実質手数料は 15%（10% + 5%）で、以前の Small Business Program の 15% と変わらない。外部 Web 決済（10%）+ Stripe（約 3.6%）にしても差は 1〜2 ポイントほどで、返金対応やサポートを自分で負う分を考えると、小さな売上では割に合わない。
- Google Play の日本の新体系では、一般の個人開発者のゲーム内 IAP は 20〜25% + 5% と読め、以前の 15% より高くなる可能性がある。Play Games Level Up に参加できれば 15% + 5%。数値は表の読み取りに曖昧さがあるため、Play Console で確認が必要。

### Gaps
- 公正取引委員会（JFTC）の一次資料は未取得。
- Google の日本の新体系で、年 100 万ドル以下の開発者に特別な低率があるかどうかは確認できなかった（ITmedia は外部誘導 10% と報道、ヘルプには明記なし）。出典の間で矛盾がある。
- Play Games Level Up の参加条件は未確認。

## 5. Web 版（Cloudflare Pages）の収益化

### Takeaway
Web 版はストア審査が要らないので、仕組みの準備は最も早い。AdSense には HTML5 ゲーム用の H5 Games Ads（Ad Placement API。インタースティシャルとリワード）がある。ただし AdSense のサイト審査は数日〜数週間かかり、独自コンテンツの量で落ちることがある。ポータル（Poki / CrazyGames / GameDistribution）は分配率が公開されておらず、支払い基準額は €100 前後という報告がある。

### Cited Findings
- AdSense H5 Games Ads: ブラウザや WebView で動く HTML5 ゲーム向けで、Ad Placement API（`adBreak()`）を使う。インタースティシャルとリワードに対応し、通常の AdSense と同じコードを使える。インタースティシャルは自然な区切りでのみ表示でき、ページを開く前、別の全画面広告の直後、プレイ中の連続表示は禁止 — [AdSense Help 9959170](https://support.google.com/adsense/answer/9959170?hl=en)
- AdSense の承認は通常数日、2〜4 週間かかる場合がある（プラットフォーム経由の承認フローの説明） — [Google Developers: AdSense approvals](https://developers.google.com/adsense/platforms/direct/approvals?hl=ja)。審査基準は非公開で、独自で有用なコンテンツが必要 — [AdSense Help 7299563](https://support.google.com/adsense/answer/7299563?hl=ja)、[お名前.com コラム](https://www.onamae.com/column/adsense/1/)
- Poki / CrazyGames / GameDistribution は共通の分配率を公開しておらず、条件はゲームごとの交渉になる。GameDistribution は開発者契約上 33%（net）・支払い基準 €100 という報告と、50/50 という報告がある。CrazyGames は €100 から月次で Tipalti 経由で支払うという報告がある（どれも第三者の記事で、Playgama は競合事業者） — [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)、[multigamedev](https://multigamedev.blogspot.com/2025/11/html5-game-publishing-platforms-and-monetization.html)
- Poki は「State of Web Gaming 2026」を公開している（2026 年 6 月 25 日） — [Poki blog](https://poki.com/blog/state-of-web-gaming-report-2026)

### Inferences
- 最初の 1 円の速さで比べると、寄付（Ko-fi / Stripe Payment Links）は審査がほぼなく、ユーザーが払った時点で発生するので最速。ただし手数料と入金の条件は未確認（Gaps 参照）。
- 広告ではポータル（CrazyGames など）に載せる方が、自前ドメインで AdSense の審査を通すより集客と収益の両面で現実的な可能性がある。ただし独占条件と、日本語のみのゲームが受け入れられるかは要確認。

### Gaps
- Ko-fi / Buy Me a Coffee / itch.io / Stripe の手数料、日本からの入金時期は未調査（出典なし）。
- CrazyGames の開発者サイトは取得に失敗した（DNS エラー）。
- AdSense H5 Games の申請条件（記事は未取得）。

## 6. 最速の「最初の 1 円」と、100〜1,000 DAU での長期の最適解

### Takeaway
最速は Web 版の寄付やポータル経由だが、どれも少額。モバイルでは「リワード広告（AdMob）+ 広告削除 IAP（RevenueCat、無料枠内）」が標準で、実装の手間と収益の釣り合いが最もよい。それでも 100〜1,000 DAU では月数千円〜数万円の見込みで、年内（12 月中）の入金はどの方法でも難しい（推論）。

### Cited Findings
- AdMob の入金までの順番: ストア公開 → 審査 2〜3 日 → 月次で確定 → 21 日頃に支払い — [AdMob Help 10564477](https://support.google.com/admob/answer/10564477?hl=en)、[AdMob Help 2772140](https://support.google.com/admob/answer/2772140)
- ゲームの課金は 1 年後の月収の中央値が $56 — [RevenueCat SOSA 2026 Gaming](https://www.revenuecat.com/state-of-subscription-apps-2026-gaming)
- 個人の AdMob 実例は 1 日 $0.19 程度 — [portfolio-site-ab3.pages.dev](https://portfolio-site-ab3.pages.dev/blog/admob-reality)

### Inferences
- 「売上の発生」と「入金」は分けて考える。2026 年 12 月中に「売上が発生する」ことは、Web の寄付や IAP（審査を通れば）なら可能。「入金」はどの方法も 2027 年 1 月以降になる見込み。
- ストア審査（iOS は通常 1〜2 日。出典未確認）と AdMob の審査を年末年始の前に済ませるなら、12 月中旬の時点で急ぐ必要がある。

### Gaps
- Apple / Google の審査日数と支払いサイクルの公式の値は今回取得していない。
- 日本の個人開発の放置ゲームで、DAU と収益を両方公開した実例は見つからなかった。

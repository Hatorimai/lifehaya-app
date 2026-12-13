# 支払い（入金）時期・口座/税務設定・日本の税金（日本在住の個人・学生のアプリ/ゲーム初収益、2026-12-13 時点）

注意: 一般的な制度の整理であり、個人の税務助言ではない。年分の表記: 「令和8年分（2026年分）」の所得は 2027年2〜3月に申告する。

## 1. Apple（App Store Connect）: 契約・口座・税務フォーム・入金時期

### Takeaway
Apple は「取引が完了した fiscal month の最終日から 45 日以内」に、Paid Apps Agreement・口座・税務フォームがそろっている場合だけ支払う。日本の JPY 口座の最低支払額は 0.02 USD で、事実上しきい値はない。2026年12月の売上が実際に入金されるのは 2027年1〜2月になる。

### Cited Findings
- 支払いは、要件を満たしていれば、取引が完了した fiscal month の最終日から 45 日以内。direct deposit/EFT で、通貨ごとに fiscal month あたり 1 回にまとめて支払われる。銀行手数料が差し引かれることがある — [Apple: Overview of receiving payments](https://developer.apple.com/help/app-store-connect/getting-paid/overview-of-receiving-payments/)
- 支払いの前提は、Paid Apps Agreement が有効であること、口座情報があること、国・地域ごとの月次インボイス要件を満たすこと。支払先は登録済みの主口座 1 つだけ（分割不可）。口座通貨へは支払日（または最大3営業日前）のスポットレートで換算される — [同上](https://developer.apple.com/help/app-store-connect/getting-paid/overview-of-receiving-payments/)
- 収益（proceeds）と支払いは、App Store Connect の「Payments and Financial Reports」で確認する。前の fiscal month の財務レポートは、当月 fiscal month の最初の金曜日までに出る — [同上](https://developer.apple.com/help/app-store-connect/getting-paid/overview-of-receiving-payments/)
- 最低支払額は、日本（JPN）・JPY 口座で 0.02 USD。表にない組み合わせは 40 USD — [Apple: Minimum payment threshold](https://developer.apple.com/help/app-store-connect/reference/minimum-payment-threshold/)
- 税務フォームは Paid Apps Agreement に署名した後に提出する。米国外の居住者には W-8BEN 等が必要になることがあり、質問に答える形で適切なフォームが案内される。操作できるのは Account Holder / Admin / Finance の役割。提出後は日本の住所情報を App Store Connect 上で変更できない（訂正はサポートへ連絡） — [App Store Connect ヘルプ: 税務情報の提供](https://developer.apple.com/jp/help/app-store-connect/manage-tax-information/provide-tax-information/)
- 日本の消費税のプラットフォーム課税（2025-04-01 から）: Apple（日本での指定事業者は iTunes株式会社）が特定プラットフォーム事業者に指定された。「日本以外の地域に拠点を置くデベロッパ」が日本の App Store で売る有料アプリ・アプリ内課金について、Apple が購入時に消費税 10% を徴収・納付する — [Apple Developer ニュース（日本語）](https://developer.apple.com/jp/news/?id=bdl07n0d)
- プラットフォーム課税は、国外事業者がデジタルプラットフォームを通じて消費者向けに行う電気通信利用役務の提供について、特定プラットフォーム事業者を提供者とみなす制度 — [国税庁 No.6568](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6568.htm)

### Inferences
- 日本在住の個人開発者は「国外事業者」ではないので、プラットフォーム課税の対象外と読める。日本のユーザーへの売上の消費税は、本人の納税義務の問題として残る（ただし免税事業者なら納税なし。後述）。Apple のページは日本拠点の扱いを明記していない。
- 「年内収益化」の実態: 2026年12月の fiscal month に完了した取引は、その fiscal month 末から 45 日以内に入金され、2027年1月下旬〜2月中旬ごろになる見込み。12月中に入金まで済ませるには、11月 fiscal month 以前の売上が必要で、それでも入金が 12月中に間に合うかは fiscal calendar しだい（下の Gaps）。
- Paid Apps Agreement・口座・税務フォームの手続き（審査待ちを含む）が終わるまで、有料アプリ・IAP は販売できない、または支払いが止まる。リリースの前に済ませるのが安全。

### Gaps
- Apple fiscal calendar 2026/2027 の各月の正確な日付は取得できなかった（ページへの fetch が ECONNRESET で失敗）。12月 fiscal month の終了日は https://developer.apple.com/help/app-store-connect/reference/fiscal-calendar/ で直接確認が必要。
- 日米租税条約で米国源泉徴収 0% になるかは、Apple の公式資料では確認できなかった（日本の開発者の日本の店頭売上は米国源泉の対象外と一般に言われるが、未確認）。
- 日本拠点の開発者への Apple の適格請求書（インボイス）の扱いは未確認。

## 2. Google Play: 支払い時期・最低額

### Takeaway
ある月の 1 日から月末までの売上は、翌月 15 日ごろに支払われる。現地通貨での最低支払額は US$1 相当。12月の売上は 2027年1月15日ごろ以降の入金になる。

### Cited Findings
- 1 日から月末までに処理・返金・チャージバックされた注文は、翌月 15 日ごろに支払われる。着金まで銀行側でさらに数日かかることがある。週末・銀行休業日には送金しない — [Google Play Console Help: Payout timing](https://support.google.com/googleplay/android-developer/answer/137997?hl=en)
- 最低支払額は、現地通貨で受け取る場合 US$1 相当、USD 電信送金なら US$100。購入後 2 時間はキャンセルの猶予がある — [同上](https://support.google.com/googleplay/android-developer/answer/137997?hl=en)
- W-8BEN は租税条約の恩典（源泉徴収の軽減）を申し立てるときに使われる、との一般的な説明（Google お支払いセンター） — [Google Payments Center ヘルプ](https://support.google.com/paymentscenter/answer/10349995?hl=ja)

### Inferences
- 11月中の売上なら 12月15日ごろに入金されるので、「2026年中に入金まで済む」には遅くとも 11月中に売上が要る。12月の売上は 2026年分の「発生」でも、入金は 2027年になる。

### Gaps
- Google Play の日本向け消費税（プラットフォーム課税の指定状況）や JPY 固有の最低額は、今回のソースでは確認できなかった。

## 3. AdMob / AdSense: 基準額・PIN・支払いスケジュール

### Takeaway
AdSense（Web 版の広告）の JPY アカウントでは支払い基準額が ¥8,000。月初 3 日に前月分が確定し、20 日までに基準額へ達していれば 21〜26 日に処理される。住所確認の PIN は収益が約 $10 相当になると郵送され、届くまで約 3 週間かかる。初収益が少額だと、入金は 2027年以降になる可能性が高い。

### Cited Findings
- AdSense の JPY での基準額: 支払い ¥8,000、支払い方法を選べるようになる額 ¥1,000、キャンセル ¥1,000、税務情報は「なし」。身元確認の基準額は $0（広告掲載の前に必要）、住所確認は $10 相当 — [AdSense ヘルプ: 基準額](https://support.google.com/adsense/answer/1709871?hl=ja)
- スケジュール: 毎月 3 日に前月の収益が確定する。20 日が支払情報の変更・保留解除の締め切りで、基準額に達していなければ翌月へ繰り越す。21〜26 日に支払いを処理する。銀行振込（EFT）は支払い発生から 7 営業日目までに送金される — [AdSense ヘルプ: お支払いスケジュール](https://support.google.com/adsense/answer/7164703?hl=ja)
- AdMob の PIN: 確認の基準額に達すると、6 桁の PIN が追跡番号なしの普通郵便で届く（通常約 3 週間）。入力するまで支払われない。発行から 4 か月以内に入力しないと広告配信が止まる。再発行は最大 3 回 — [AdMob ヘルプ: 住所確認（PIN）](https://support.google.com/admob/answer/2772302?hl=ja)
- AdMob ヘルプでは、確認の基準額は地域によって異なると説明されている（円額の記載なし） — [AdMob ヘルプ](https://support.google.com/admob/answer/3198657?hl=ja)

### Inferences
- AdMob は AdSense と同じ Google の支払いの仕組み（お支払いプロファイル）を使い、基準額やスケジュールも同じと考えられる（AdMob 単体の円額は今回確認できていない）。
- 例: 2026年12月に広告収益が出ても、確定は 2027年1月3日、支払いは基準額 ¥8,000 に達した月の 21〜26 日になる。少額なら数か月繰り越される。PIN の郵送に約 3 週間かかるので、12月中の入金は事実上不可能。

### Gaps
- AdMob 固有の JPY 支払い基準額を AdMob ヘルプで直接確認できなかった（AdSense では ¥8,000 を確認済み）。

## 4. 他のプラットフォーム（itch.io・Ko-fi・Stripe）

### Takeaway
itch.io は「Direct to you」（PayPal/Stripe へ即時）と「itch.io が集めて後で支払う」の 2 方式。後者は取引から 7 日後に出金を申請でき、その後にレビューがある。2025年には大きな遅延の報告があった。

### Cited Findings
- 2 つの方式: Direct to you は PayPal/Stripe へ即時に支払われ、税務処理は自分で行う。Collected by itch.io は残高に貯まり、PayPal か Payoneer で支払われる。取引から 7 日後に出金を申請できる — [itch.io Docs: Payments](https://itch.io/docs/creators/payments)
- 2025年9月、「100日以上支払い待ち」との報告が出て、運営がサポートを強化した — [AUTOMATON](https://automaton-media.com/articles/newsjp/itchio-20250926-359364)
- 販売者アカウント・支払い・税務インタビューの更新告知 — [itch.io updates](https://itch.io/updates/updates-to-itchio-seller-accounts-payouts-tax-interview)

### Inferences
- 年内の入金を確実にしたいなら、itch.io の「Collected」方式は遅延リスクが大きい。Direct to you（PayPal）なら早いが、日本からの PayPal 受け取りの条件は要確認。

### Gaps
- Ko-fi と Stripe（日本）の入金サイクル（Stripe Japan は一般に週次や月次の自動入金で、初回は数日〜1週間超の待機があると言われる）は、今回は一次ソースを確認できなかった。

## 5. 日本の所得税・住民税（2026年分＝令和8年分）

### Takeaway
令和8年分は大きく改正された（令和8年12月1日施行、令和8年分から適用）。合計所得金額 132万円以下の人の基礎控除は 104万円。アプリ収益だけの学生なら、所得（売上−経費）が 104万円以下で所得税はかからない。給与をもらっている人は、給与以外の所得 20万円以下なら確定申告は不要だが、住民税の申告は必要。

### Cited Findings
- 基礎控除（合計所得金額 132万円以下）: 令和6年分以前 48万円 → 令和7年分 95万円 → 令和8・9年分 104万円 → 令和10年分以後 99万円。令和8年分の改正規定は令和8年12月1日施行 — [国税庁 No.1199 基礎控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1199.htm)（中間の所得帯は抽出時に表がくずれたため、原表で確認が必要）
- 令和8年度税制改正: 基礎控除の本則を 58万→62万円へ（物価連動）。特例は、給与収入 200万円相当までの人で 37万円を 5万円引き上げ、対象を給与収入 475万円相当まで拡大。給与所得控除の最低保障額は 65万→69万円にしたうえで、さらに 5万円引き上げ。「所得税の負担開始水準」（基礎控除＋給与所得控除）は 178万円以上。令和8年分から適用し、源泉徴収側は年末調整で対応する。特例は令和8・9年の時限措置 — [財務省『ファイナンス』2026年4月号 特集](https://www.mof.go.jp/public_relations/finance/202604/202604c.html)
- 確定申告が必要な人: 給与を 1 か所から受けていて、給与・退職所得以外の所得の合計が 20万円を超える人など。確定申告で還付を受ける人はこの限りではない — [国税庁 No.1900](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1900.htm)
- 住民税には「20万円以下なら申告不要」の特例がない。副業の所得が 20万円以下でも、市区町村へ住民税の申告が必要（翌年 3月15日ごろまで） — [freee](https://www.freee.co.jp/personal-business/guide/articles/8924/)、[さいたま市](https://www.city.saitama.lg.jp/001/153/004/002/001/002/p094059.html)
- 収入の計上時期: 原則は発生主義（12月分を未収金で計上し、翌年の入金で消し込む）。業務に係る雑所得で、前々年の業務収入が 300万円以下なら入金ベース（現金主義）でもよい（所得税法 67条2項、申告書に記載が必要）。広告収入は、ASP が報酬を確定させた日を基準にする実務が多い — [税理士ドットコム Q&A](https://www.zeiri4.com/c_5/q_170245/)、[国税庁 基本通達 第2款（所得金額の計算の通則）](https://www.nta.go.jp/law/tsutatsu/kihon/shotoku/05/01.htm)

### Inferences
- 「2026年分の収益」とは、発生主義では 2026年12月31日までに確定した売上（Apple・Google の 12月分を含む）。入金が 2027年でも 2026年分になる。現金主義を選べば（初年度で前々年の収入が 0 なら要件を満たす）2027年の入金分は 2027年分になる。どちらかに決めて毎年同じ基準を使うこと。
- アプリ収益だけ（給与なし）の学生: 所得 104万円以下なら所得税は 0。ただし住民税は基礎控除（43万円と言われる）と非課税限度額が別に決まるので、所得税が 0 でも住民税の申告が必要になったり、住民税がかかったりすることがある（未確認、下の Gaps）。
- 初収益が数千円〜数万円規模なら、雑所得（業務）として扱うのが一般的。事業所得として認められるには、継続性・規模・帳簿などが必要とされる。開業届・青色申告（最大 65万円控除）は事業所得が前提で、少額の初年度では効果が小さい（一般論。今回は一次ソースを取れていない）。
- 消費税: 日本在住の個人は、基準期間（前々年）の課税売上高が 1,000万円以下なら原則として免税事業者。インボイス登録は任意で、登録すると課税事業者になる（国税庁 No.6501 等の一般ルール。今回は取得していない）。

### Gaps
- 令和8年分で、基礎控除の 132万円超の所得帯ごとの金額、給与所得控除の最低保障額の確定値（74万円かどうか）は、ページ抽出の都合で確定できなかった。国税庁の令和8年分特設ページ（https://www.nta.go.jp/users/gensen/2025kiso/index.htm ）が ECONNRESET で取得できなかった。
- 住民税の令和9年度分（2026年所得）の基礎控除・非課税限度額が改正されたかは未確認。
- 勤労学生控除（給与等以外の所得 10万円以下などの要件）がアプリ収益とどう関係するかは未確認。
- 雑所得と事業所得の区分、開業届、青色申告、消費税の免税事業者の基準について、一次ソース（国税庁）を今回の調査では取得していない。

## 6. 親の扶養への影響（特定親族特別控除）

### Takeaway
令和8年分から、19〜22歳の子の合計所得金額が 123万円以下なら、親は「特定親族特別控除」（段階的に 63万〜3万円）を受けられる。62万円以下なら、従来どおり扶養控除（特定扶養親族）の対象と読める。

### Cited Findings
- 要件: 年齢 19歳以上 23歳未満。合計所得金額 123万円以下（給与のみなら給与収入 197万円以下。令和7年分は 188万円以下）。生計を一にし、控除対象扶養親族に当たらないこと — [国税庁 No.1177 特定親族特別控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1177.htm)
- 控除額は子の合計所得金額で決まる: 62万超85万以下 63万円、85〜90万 61万、90〜95万 51万、95〜100万 41万、100〜105万 31万、105〜110万 21万、110〜115万 11万、115〜120万 6万、120〜123万 3万円 — [同上](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1177.htm)
- 令和8年12月1日に施行され、令和8年分以後の所得税に適用される — [同上](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1177.htm)

### Inferences
- 表が「62万円超」から始まるので、令和8年分の扶養親族の所得要件は合計所得金額 62万円以下（令和7年分は 58万円）と読める。アプリの所得（売上−経費）が 62万円を超えると親の控除が減り始め、123万円を超えると無くなる。
- 判定に使うのは「収入」ではなく合計所得金額（給与所得や雑所得の合計）。発生主義か現金主義かで 2026年分の所得が変わり、親の控除にも響く。
- 社会保険の扶養（健康保険の年収 130万円の基準など）は税とは別の基準で、今回は調べていない。

### Gaps
- 令和8年分の扶養親族の所得要件（62万円）を明示した国税庁の資料は、今回直接取得できていない（推論）。
- 住民税での特定親族特別控除の扱い（令和9年度分）は未確認。

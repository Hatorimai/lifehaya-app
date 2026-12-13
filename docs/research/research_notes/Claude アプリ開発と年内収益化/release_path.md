# Fastest realistic path to publish an Expo (SDK 58) game on App Store and Google Play before 2026-12-31 (solo developer in Japan, starting 2026-12-13, no Apple Developer account yet)

Researched 2026-12-13. A note marks any fact older than 2026. Day counts start from Day 0 = Sun 2026-12-13.

## Q1. Apple Developer Program enrollment for an individual in Japan

### Takeaway
An individual pays USD 99/year (shown in Japan as 12,980円 incl. tax), with no D-U-N-S number. Approval often takes minutes to about 2 business days, but some 2026 forum reports describe enrollments stuck in "Pending" for days or weeks. Enroll today. If the status has not changed within about 2 business days, contact Apple Developer Support right away.

### Cited Findings
- Fee: USD 99 per membership year, shown in local currency at enrollment. Fee waivers apply only to nonprofits, educational institutions and government bodies. — [Apple: Enroll](https://developer.apple.com/programs/enroll/)
- JPY price: 12,980円 (incl. tax), per Japanese guides. This is not confirmed on an Apple page in this research. — [RJC](https://www.r-jc.jp/news-blog/8269/apple-developer-program%E3%81%A8%E3%81%AF%E7%99%BB%E9%8C%B2%E6%96%B9%E6%B3%95%E8%B2%BB%E7%94%A8%E5%80%8B%E4%BA%BA%E3%81%A8%E7%B5%84%E7%B9%94%E3%81%AE%E9%81%95%E3%81%84/), [appdev-room](https://appdev-room.com/swift-apple-developer-program)
- Individual requirements:
  - An Apple Account with two-factor authentication.
  - Legal age of majority.
  - Legal first and last name. An alias, nickname or company name delays approval.
  - Sole proprietors enroll as individuals.
  - Apple verifies legal name, email, phone and address; P.O. boxes are not accepted.
  - The legal name is shown as the seller name on the App Store.
  - Source: [Apple: Enroll](https://developer.apple.com/programs/enroll/)
- D-U-N-S applies to organizations only. An organization also needs a legal entity, a domain email and a public website. — [Apple: Enroll](https://developer.apple.com/programs/enroll/)
- Verification of legal identity is currently required. Developers in "select regions" can enroll or verify through the Apple Developer app on iPhone. No full country list or Japan document list was found. — [Apple: Identity verification](https://developer.apple.com/support/identity-verification), [Apple: Apple Developer app account help](https://developer.apple.com/support/app-account), [Apple JP: identity verification](https://developer.apple.com/jp/support/identity-verification/)
- Japanese developer reports (2026):
  - Web enrollment reportedly approved in about 3 minutes with no ID upload for some people, while some web users were still asked for ID. — [Zenn: Webから登録しろ](https://zenn.dev/kakikou/articles/59d9d47ec3dca5)
  - Another account: stuck 4 days at "身分証確認中" after payment, then approved the same day after contacting support. — [note: 身分証確認中4日間放置](https://note.com/sh0gy0muj0/n/n871119c6fc66)
  - Another enrollment was very inefficient; a 34-day case was an organization enrollment. — [substack: uminoai](https://uminoai.substack.com/p/apple-developer-program)
- Apple Developer Forums (2026) have threads about enrollments "Pending for 4 days after payment" and "Pending 2+ weeks, no response". These are anecdotes. — [forum 829581](https://developer.apple.com/forums/thread/829581), [forum 827099](https://developer.apple.com/forums/thread/827099), [forum 842127 (ID rejected, retry disabled)](https://developer.apple.com/forums/thread/842127)
- One article says Apple's stated target is "within 48 hours". This is second-hand; no Apple page confirmed it. — [search summary of Japanese articles; see RJC / appdev-room above]

### Inferences
- Best case: approved on Day 0–2. Realistic: Day 1–4. Worst case: more than 2 weeks, which would kill the iOS 2026 goal. The enrollment is the largest single risk on the iOS path.
- Use the real legal name exactly as on the ID, in romaji matching the ID, to avoid manual review. The seller name on the App Store will be the user's real name, which is a privacy consideration.
- Enrolling as an organization is not viable before 2026-12-31 because of D-U-N-S lead times (see Q4).

### Gaps
- The official JPY price on Apple's own Japanese page was not fetched.
- Which Japanese ID documents the Apple Developer app accepts (My Number card, driver's licence, passport) was not found. The Apple help page fetch failed with ECONNRESET.
- No official Apple SLA for individual approval time was found.

## Q2. App Store review time, holiday schedule and TestFlight

### Takeaway
Apple reviews at least 50% of submissions in under 24 hours and 90% in under 48 hours. Since 2021 App Store Connect has stayed open over the holidays, but Apple warns that reviews may take longer around Christmas: Dec 20–26 in 2024, Dec 23–27 in 2021. No 2026 or 2025 holiday notice was found as of 2026-12-13. Target submission by about Dec 17–18, so a rejection and resubmission still fits before Dec 20.

### Cited Findings
- Review speed: at least 50% in under 24 hours, 90% in under 48 hours. Incomplete submissions may be delayed. Expedited review can be requested for a critical bug fix or a time-sensitive event. — [Apple: App Review](https://developer.apple.com/distribute/app-review/)
- Holiday pattern:
  - 2024 (older): Apple said reviews may take longer Dec 20–26 and asked for early submissions. — [MacRumors 2024-12-02](https://www.macrumors.com/2024/12/02/app-store-review-times-holidays/)
  - 2021 (older): submissions accepted through the holidays; slower reviews Nov 24–28 and Dec 23–27. — [MacRumors 2021-11-08](https://www.macrumors.com/2021/11/08/app-store-connect-open-this-holiday-season/)
  - Before 2021 (older): App Store Connect closed to new apps and updates Dec 23–27 Pacific Time. — [MacRumors 2020](https://www.macrumors.com/2020/11/23/app-store-connect-shut-down-december/)
- The Apple Developer News list for Nov–Dec 2026 showed no holiday notice as of 2026-12-13. Recent items: Dec 3 App Store Awards; Nov 17 tax and price updates; Nov 2 "Upcoming: New age rating content descriptors in App Store Connect". — [Apple Developer News](https://developer.apple.com/news/)
- TestFlight external testing review: not covered on the App Review page. — [Apple: App Review](https://developer.apple.com/distribute/app-review/)

### Inferences
- Japan is 16–17 hours ahead of Pacific time, so Apple's "Dec 23" starts on the evening of Dec 23 or Dec 24 JST.
- Schedule: submit by Day 4–5 (Dec 17–18). Expect a decision around Dec 18–20 and leave Dec 20–22 for one rejection cycle.
- Use "manual release" or immediate release after approval. A release on Dec 24–31 is fine once approved; only the review is slow over the holidays.
- TestFlight internal testing (up to 100 team users) usually needs no review. External testing needs a beta review, but it is not needed for the goal. This is common knowledge, not verified here; see Gaps.

### Gaps
- No 2025 or 2026 official holiday notice was found. Re-check developer.apple.com/news around Dec 15–20.
- Current TestFlight external beta review time was not found.

## Q3. Required App Store items and guideline risks for a simple incremental game

### Takeaway
A new submission needs:
- a privacy policy URL
- App Privacy ("nutrition") labels
- the age-rating questionnaire, which has new content descriptors announced Nov 2026
- 6.9-inch iPhone screenshots (or 6.5-inch), plus iPad screenshots if iPad is supported
- export compliance
- support URL, description, keywords and category
- for paid apps or in-app purchases, the Paid Apps Agreement with tax and bank info

The main rejection risks for a simple clicker or idle game are 4.2 minimum functionality, 4.3 spam (template or clone feel) and 2.1 completeness (crashes, placeholders, broken links).

### Cited Findings
- Apple has announced "Upcoming: New age rating content descriptors in App Store Connect" (2026-11-02), so the age-rating questionnaire may have new questions. — [Apple Developer News](https://developer.apple.com/news/)
- Screenshot specifications are on Apple's help page. Third-party 2026 guides cite 6.9-inch at 1320 x 2868 portrait as the main required iPhone size, but this was not verified on Apple's page because the fetch failed. — [Apple: Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications), [Adalo 2026 guide](https://studio.adalo.com/blog/app-store-screenshot-sizes-2026)
- Incomplete submissions may be delayed or fail review. — [Apple: App Review](https://developer.apple.com/distribute/app-review/)

### Inferences
- To keep the scope small:
  - Set `ios.supportsTablet: false` so no iPad screenshots are needed.
  - Do not add login, which avoids the account-deletion requirement (it applies only to apps that support account creation) and "Sign in with Apple" questions.
  - Declare no non-exempt encryption by setting `ios.config.usesNonExemptEncryption: false` (Expo config) or `ITSAppUsesNonExemptEncryption=false`, which skips the export-compliance prompt per build.
- Ads change several answers:
  - AdMob or other ad SDKs change the App Privacy labels (identifiers, usage data) and require ATT if tracking.
  - AdMob also needs its own account approval.
  - The fastest path is a free app without ads first, or with a simple tip-jar in-app purchase.
- An in-app purchase needs the Paid Apps Agreement plus Japanese tax and bank details in App Store Connect, and the in-app purchase is reviewed with the app.
- To lower 4.2 and 4.3 risk:
  - Show original art and a name, a progression system, save data and settings.
  - No web-view wrapper and no placeholder text.
  - Include working privacy and support URLs; GitHub Pages or Vercel is enough.

### Gaps
- The exact required screenshot sizes were not confirmed on Apple's page (fetch failed).
- Not verified this session: export compliance, the account-deletion guideline (5.1.1(v)), and the exact text of guidelines 4.2, 4.3 and 2.1. They are listed from general knowledge, so re-check them against https://developer.apple.com/app-store/review/guidelines/.
- The time to activate the Paid Apps Agreement (tax and bank) in Japan was not found.

## Q4. Google Play: cost, identity verification, and the 12-tester / 14-day closed-test rule

### Takeaway
Google Play costs a one-time USD 25. Identity verification takes about 3 business days. A personal account created after 2023-11-13 must run a closed test with at least 12 testers opted in continuously for 14 days, then apply for production; that review "usually takes seven days or less". From Dec 13 the earliest production date is about Dec 30 plus up to 7 days of review, so a public Google Play launch is very unlikely before 2026-12-31 and realistically lands in early-to-mid January 2027. An organization account needs a D-U-N-S number, which takes up to 28–30 days, so it is also impossible in time.

### Cited Findings
- Fee and verification:
  - USD 25 one-time registration fee, non-refundable if verification fails. — [Google: Required info to create a developer account](https://support.google.com/googleplay/android-developer/answer/13628312)
  - Identity verification may take about 3 business days. — same source, plus [Google: Play Console help 6112435](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)
- The closed-test rule (current Google help page, fetched 2026-12-13):
  - Personal accounts created after 2023-11-13 must have "a minimum of 12 testers who have been opted in continuously for at least 14 days". Those 12 must still be opted in when applying.
  - A tester who opts out and back in restarts their own 14 days.
  - Apply via Dashboard > "Apply for production", which has three questionnaire sections.
  - "Review usually takes seven days or less, but can occasionally take longer." Google may ask for more testing if engagement is insufficient.
  - The page does not mention an organization exemption.
  - Source: [Google: App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- The tester count was previously 20; the 12 figure appears in all 2025–2026 sources. — [Android Authority](https://www.androidauthority.com/google-play-app-testing-requirement-3510580), [extendsclass 2026](https://extendsclass.com/blog/google-plays-closed-testing-requirement-what-developers-need-to-know-in-2026)
- Third-party sources (not confirmed by Google) say organization accounts are exempt. — [Choicely](https://www.choicely.com/blog/google-play-12-tester-rule)
- Third-party sources disagree on what happens when the tester count drops below 12: the clock "stalls" or "resets". — [dev.to: reset clock 3 times](https://dev.to/tizoc_araujo_3cd9fb67191f/i-reset-my-google-play-14-day-clock-3-times-heres-what-i-learned-e5k), [dev.to: rejected after 14 days](https://dev.to/testerscommunity/google-play-rejected-my-app-after-14-days-of-testing-here-is-what-i-did-wrong-3c21)
- Third-party estimates put a first launch on a new personal account at about 3 weeks. — [Choicely](https://www.choicely.com/blog/google-play-12-tester-rule)
- D-U-N-S for organization accounts takes up to 30 days (Play help) or up to 28 days (Android developer verification FAQ, updated 2026-06-18). — [Google Play help 13628312](https://support.google.com/googleplay/android-developer/answer/13628312), [Android developer verification FAQ](https://developer.android.com/developer-verification/guides/faq)
- Separately, Android "developer verification" (ID-verified developers for sideloaded apps) is rolling out; Google's FAQ says to prepare for the global rollout in 2027. — [Android developer verification FAQ](https://developer.android.com/developer-verification/guides/faq), [Early access](https://developer.android.com/developer-verification/guides/early-access)
- Public contact information:
  - The developer name is public.
  - Merchant accounts (paid apps or in-app purchases) must show their full address on Google Play, taken from the payments profile.
  - Store-listing email, phone and website are shown on the listing.
  - Source: [Google: Developer account info / 13634081](https://support.google.com/googleplay/android-developer/answer/13634081?hl=en)
  - Press coverage of the address-display rule (older, 2025): [Android Authority](https://androidauthority.com/google-forcing-developers-publish-addresses-online-3739622)

### Inferences
- Best-case Google timeline:

| Day | Date | Step |
|---|---|---|
| 0 | Dec 13 | Register and pay USD 25 |
| 1–3 | Dec 14–16 | Identity verified |
| 3 | Dec 16 | Upload an AAB (EAS) to a closed track. 12 or more testers (aim for 15–20 as a buffer) opt in via Google Groups or email list. The closed-track release itself needs review, assumed approved the same or next day |
| 17–18 | Dec 30–31 | 14 days complete. Apply for production |
| | Jan 2027 | Production approved (up to about 7 days). A new app's first production release may also take extra review time |

- The result: no public Google Play release in 2026. The realistic goal for 2026 is the closed test running, the store listing drafted, and production in January.
- Monetizing on Google Play as a personal merchant account exposes the home address publicly. That is a privacy blocker for a Japan-resident individual, unless they use a virtual office address in the payments profile; that option was not verified. A free ad-supported app (AdMob) is not a "merchant account" in this sense; the merchant rule ties to Google Payments selling.
- Internal testing (up to 100 testers) is available almost immediately after verification and needs no review. It is useful for QA, but it does not count toward the 12/14 rule; only closed testing counts. Not verified.

### Gaps
- Whether organization accounts are officially exempt is not stated on Google's page.
- Whether closed-track releases need review, and how long it takes in Dec 2026, was not found.
- Whether Google slows review over the holidays was not found.

## Q5. Expo tooling (EAS Build/Submit free tier, iOS without a Mac, credentials, runtimeVersion)

### Takeaway
The Expo free plan gives 15 Android and 15 iOS cloud builds per month at low priority, with waits that can exceed 90 minutes at peak and a 45-minute build timeout. Expo Submit is included and runs on Windows. iOS builds and submissions need no Mac: EAS creates and stores the distribution certificate and provisioning profile, and it can generate an App Store Connect API key. The App Store Connect app record and ascAppId must exist first.

### Cited Findings
- Free plan:
  - up to 15 Android and 15 iOS builds per month
  - low priority, with waits that "can exceed 90 minutes at peak times"
  - 45-minute build timeout
  - Expo Submit included for both stores
  - Paid plans: Starter USD 19/month and Production USD 199/month, plus usage. The pricing page now calls the services "Expo Build" and "Expo Submit".
  - Source: [Expo pricing](https://expo.dev/pricing)
- iOS submit:
  - Requires a paid Apple Developer account and `ios.bundleIdentifier`.
  - Needs the app's `ascAppId` from App Store Connect, so the app record must already exist.
  - Works on macOS, Linux or Windows; a Mac is needed only for a manual fallback.
  - `eas credentials --platform ios` can create an App Store Connect team API key (Account Holder or Admin only).
  - The first `eas submit` prompts for the Apple ID. After upload, the build is submitted for review in App Store Connect.
  - Source: [Expo docs: Submit to the Apple App Store](https://docs.expo.dev/submit/ios/)

### Inferences
- Moving from Expo Go to a standalone build:
  - Add `eas.json` (`eas build:configure`) and set a unique `ios.bundleIdentifier` and `android.package`; these cannot change after the first upload.
  - Set `version`, plus `ios.buildNumber` and `android.versionCode`, or use `appVersionSource: remote` with `autoIncrement`.
  - Install `expo-updates` only if OTA updates are wanted. `runtimeVersion` (e.g. policy `appVersion`) matters only with EAS Update; the minimum path can skip it.
  - Remove any native modules that are not supported in a standalone build.
  - These points come from Expo docs knowledge; the app-versions doc fetch failed this session. See [Expo app versions](https://docs.expo.dev/build-reference/app-versions/).
- Free-tier queue time (90 minutes or more) is acceptable, but budget about 3–5 iOS builds. If a build-fix loop happens late, a one-month Starter plan (USD 19) buys priority. This is optional and the user's decision.
- Google Play's first upload: the first AAB must be uploaded manually in Play Console, or the Play API service account needs the app to exist first. Expo's Android submit docs describe this; not fetched this session.

### Gaps
- Not fetched: Expo's `runtimeVersion` and app-versions page (fetch failed), and the Android first-submission steps.
- Whether SDK 58 has any special store requirement (e.g., minimum Xcode or iOS SDK on EAS images, Android target API level for Play in 2026) was not checked.

## Q6. Faster alternatives (web, PWA, itch.io and similar)

### Takeaway
If a store cannot make it, the fastest way to be public and earn before 2026-12-31 is to export the Expo game for the web (`npx expo export -p web`) and publish it the same day: as a PWA on Vercel or Netlify, on itch.io with pay-what-you-want or donations, or on Japanese portals. iOS has a real chance before Dec 31 if Apple enrollment clears within about 2 business days. Google Play public release slips to January for structural reasons.

### Cited Findings
- No sources were fetched this session for itch.io, the Unity/Japan web portals, or Japan's smartphone software competition act (alternative app marketplaces in Japan from Dec 2025, which still require Apple notarization and a developer account).

### Inferences
- Recommended plan from Day 0 (Dec 13):

| Day | Date | iOS | Android | Web |
|---|---|---|---|---|
| 0 | Dec 13 | Enroll in the Apple Developer Program on the web or the Apple Developer app, with legal name; pay 12,980円 | Create the Google Play personal account; pay USD 25; start identity verification | — |
| 0–2 | Dec 13–15 | Prepare: privacy policy page, support page, icon (1024 px), screenshots, description in Japanese and English, age rating answers, and an app with no login and no ads to minimise privacy labels | Same assets, plus Play feature graphic and Data Safety form | Web build plus PWA deploy, and an itch.io page with "name your own price". The web release can be live on Day 0–1 |
| 1–3 | Dec 14–16 | Once enrollment is approved: create the App Store Connect app record, `eas build -p ios --profile production`, `eas submit -p ios`, submit for review | Once verified: closed-test track, recruit 15–20 testers (friends, classmates, communities), opt-in links | — |
| 3–7 | Dec 16–20 | Review (90% within 48 hours); fix and resubmit if rejected | 14-day clock running | — |
| ~7–10 | Dec 20–23 | Release on the App Store. Risk window: slow reviews around Dec 20–27 (2024 pattern) | — | — |
| 17–18 | Dec 30–31 | — | Apply for production; approval up to about 7 days, so production in Jan 2027 | — |

- Revenue before the year ends is realistic only through the web (itch.io donations or sales, ads on the web) or through a paid or in-app-purchase iOS app. Apple pays out monthly with a lag, so cash is not received in 2026 even if sales happen. Not verified here.

### Gaps
- itch.io payout and Japan tax-interview details were not researched.
- Apple payout timing and the minimum payment threshold were not researched.
- The status of alternative iOS marketplaces in Japan was not researched this session.

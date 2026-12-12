// life.html の本文（自分たちの固定の文。人の入力は入らない）
export const MARKUP = `
<div id="app">
  <section id="stage">
    <canvas id="town"></canvas>
    <header id="top">
      <div class="status">
        <div class="age"><b id="age">22</b>歳<span id="month">0</span>か月</div>
        <div class="meters">
          <span title="しあわせ"><i class="dot happy"></i><span class="bar"><i id="happyBar"></i></span></span>
          <span title="からだ"><i class="dot health"></i><span class="bar"><i id="healthBar"></i></span></span>
        </div>
        <div id="clock">
          <button id="gear" class="pill" aria-label="設定">⚙</button>
          <button id="pause" class="pill" aria-label="止める">❚❚</button>
          <button id="fast" class="pill">×1</button>
        </div>
      </div>
      <div class="money">
        <small>総資産</small>
        <b id="worth">30万円</b>
        <span id="flow" class="up"></span>
      </div>
      <div class="pay">
        <div class="payHead"><span id="payLabel">給料日まで</span><b id="payAmt"></b></div>
        <span class="bar pbar"><i id="payBar"></i></span>
      </div>
    </header>
    <div id="doing" hidden></div>
    <div id="toast" hidden></div>
  </section>

  <section id="sheet" hidden>
    <div class="grid">
      <div><small>現金</small><b id="cash"></b></div>
      <div><small>投資</small><b id="fund"></b></div>
      <div><small>借金・ローン</small><b id="debt"></b></div>
    </div>
    <div id="tabBody"></div>
  </section>

  <nav class="tabs" id="tabs">
    <button data-tab="home" class="on"><span class="ic">⌂</span>ホーム</button>
    <button data-tab="time"><span class="ic">◷</span>時間</button>
    <button data-tab="money"><span class="ic">¥</span>家計</button>
    <button data-tab="work"><span class="ic">↑</span>仕事</button>
  </nav>
  <div id="card" hidden></div>
</div>

<div id="title" class="overlay">
  <div class="sheet">
    <p class="kicker">お金の人生シミュレーション</p>
    <h1>ライフ早回し</h1>
    <p class="lead">時間はひとりでに進む。<br>稼ぐ力と事業を育て、<br>お金を選んで 80 年を生きる。</p>
    <p class="small">人生の長さ</p>
    <div class="seg" id="lenSeg"></div>
    <div class="col">
      <button id="start" class="btn main">はじめる</button>
      <button id="resume" class="btn lite" hidden>つづきから</button>
    </div>
    <p id="records" class="small"></p>
    <button id="gear2" class="btn lite">設定・ホーム画面に追加</button>
    <p class="note">数字はゲーム用に単純化しています。実際のお金の判断は、公的な情報で確かめてください。</p>
  </div>
</div>

<div id="end" class="overlay" hidden></div>
<div id="settings" class="overlay" hidden></div>
<div id="coach" hidden></div>

`;

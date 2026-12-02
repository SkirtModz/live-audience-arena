<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Void Sweep — FPS</title>
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <div id="game"></div>
  <div class="vignette"></div>

  <header class="topbar">
    <div class="brand">VOID <span>SWEEP</span></div>
    <div class="sector">SECTOR 09 · CONTAINMENT BREACH</div>
  </header>

  <section class="mission">
    <div class="mission-title">
      COMMUNITY PURGE <span>1,000,000 TARGETS</span>
    </div>
    <div class="counts">
      <b id="removed">0</b><span>/ 1,000,000</span>
      <strong id="percent">0.00%</strong>
    </div>
    <div class="progress"><i id="progress"></i></div>
  </section>

  <div class="crosshair"></div>

  <aside class="tool">
    <div class="tool-mark">⌁</div>
    <div><small>FIELD TOOL</small><b>AEGIS PURIFIER</b></div>
  </aside>

  <aside class="live-panel">
    <h2>LIVE IMPACT <span>READY</span></h2>
    <div class="stats">
      <div>VIEWERS<b id="viewers">0</b></div>
      <div>LIKES<b id="likes">0</b></div>
      <div>GIFTS<b id="gifts">0</b></div>
    </div>
    <div class="activity-title">RECENT ACTIVITY</div>
    <div id="feed"></div>
  </aside>

  <div id="screen" class="screen">
    <div class="screen-card">
      <div class="sigil">✳</div>
      <h1>THE BLIGHT IS SPREADING</h1>
      <p>Enter the containment facility and clear the corruption.</p>
      <button id="start">ENTER SECTOR</button>
      <small>WASD MOVE · MOUSE AIM · LEFT CLICK PURGE · SHIFT SPRINT</small>
    </div>
  </div>

  <script type="module" src="/src/main.js"></script>
</body>
</html>

// ===== パック開封の演出 =====
// パックが落ちてきて揺れ、中身のいちばん高いレア度に合わせて光る（金色＝SSR以上確定、虹色＝UR確定）。
// めくったカードが SSR / UR なら、紙吹雪と光で盛り上げる。
// 「動きを減らす」設定の端末や、スキップを押したときは演出を省く。

const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function wait(ms, signal) {
  return new Promise((resolve) => {
    if (signal && signal.skipped) return resolve();
    const timer = setTimeout(resolve, ms);
    if (signal) signal.onSkip.push(() => { clearTimeout(timer); resolve(); });
  });
}

function bestRarity(cards) {
  return cards.reduce((best, c) => (RARITIES.indexOf(c.rarity) > RARITIES.indexOf(best) ? c.rarity : best), "C");
}

// パックを開ける演出。終わる（またはスキップされる）と解決する
async function playPackOpening(cards, packName) {
  if (reduceMotion || cards.length === 0) return;
  const best = bestRarity(cards);
  const signal = { skipped: false, onSkip: [] };

  const stage = document.createElement("div");
  stage.className = "stage";
  stage.setAttribute("role", "dialog");
  stage.setAttribute("aria-label", "パックを開けています");

  const pack = document.createElement("button");
  pack.type = "button";
  pack.className = "stage-pack";
  pack.setAttribute("aria-label", "パックを開ける");
  const title = document.createElement("span");
  title.className = "stage-pack-title";
  title.textContent = packName;
  const sub = document.createElement("span");
  sub.className = "stage-pack-sub";
  sub.textContent = `TRAVEL CARDS × ${cards.length}`;
  pack.append(title, sub);

  const text = document.createElement("p");
  text.className = "stage-text";
  text.setAttribute("aria-live", "polite");

  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "stage-skip";
  skip.textContent = "スキップ ▶▶";

  const flash = document.createElement("div");
  flash.className = "stage-flash";

  stage.append(pack, text, skip, flash);
  document.body.appendChild(stage);
  skip.focus();

  const doSkip = () => {
    if (signal.skipped) return;
    signal.skipped = true;
    signal.onSkip.forEach((fn) => fn());
  };
  skip.addEventListener("click", doSkip);
  // パックを押すと、揺れを飛ばしてすぐ開ける
  let openNow = null;
  pack.addEventListener("click", () => { if (openNow) openNow(); });

  try {
    // 1. パックが落ちてくる
    pack.classList.add("drop");
    await wait(600, signal);

    // 2. 揺れる（押すと早送り）
    pack.classList.add("shake");
    text.textContent = "パックを押して開けよう！";
    await Promise.race([
      wait(1200, signal),
      new Promise((resolve) => { openNow = resolve; }),
    ]);
    openNow = null;
    pack.classList.remove("shake");

    // 3. 光る：中身のレア度をほのめかす
    if (best === "UR") {
      pack.classList.add("glow-rainbow");
      text.innerHTML = '<span class="stage-big rainbow-text">虹色に光った！！</span><span class="stage-big">UR 確定！！</span>';
      await wait(1800, signal);
    } else if (best === "SSR") {
      pack.classList.add("glow-gold");
      text.innerHTML = '<span class="stage-big gold-text">金色に光った…！</span><span class="stage-big">SSR 以上確定！</span>';
      await wait(1500, signal);
    } else {
      pack.classList.add("glow-white");
      text.textContent = "";
      await wait(400, signal);
    }

    // 4. 破れて、フラッシュ
    pack.classList.add("tear");
    flash.classList.add("on");
    await wait(450, signal);
  } finally {
    stage.classList.add("fade");
    setTimeout(() => stage.remove(), 250);
  }
}

// ----- 紙吹雪と光 -----
function confetti(count, colors) {
  if (reduceMotion) return;
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    piece.style.animationDuration = `${1.6 + Math.random() * 1.2}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3200);
}

function screenFlash(kind) {
  if (reduceMotion) return;
  const f = document.createElement("div");
  f.className = `screen-flash ${kind}`;
  f.setAttribute("aria-hidden", "true");
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 900);
}

// カードがめくられたときの盛り上げ（script.js の flipCard から呼ぶ）
function celebrateCard(rarity, button) {
  if (rarity === "UR") {
    screenFlash("rainbow");
    confetti(70, ["#ff6b6b", "#ffd166", "#06d6a0", "#4dabf7", "#b197fc", "#ffffff"]);
    button.classList.add("burst");
  } else if (rarity === "SSR") {
    screenFlash("gold");
    confetti(40, ["#ffd166", "#e0a100", "#fff3c4", "#ffffff"]);
    button.classList.add("burst");
  }
}

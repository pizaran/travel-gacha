// ===== パック開封の演出 =====
// パックが落ちてきて揺れ、中身のいちばん高いレア度に合わせて光る（紫＝SR以上確定、金色＝SSR以上確定、虹色＝UR確定）。
// ときどき光の色が途中で変わる「昇格演出」が起きる（白→金、金→虹）。
// めくったカードはレア度ごとに音と光で盛り上げる。効果音は sound.js。
// 「動きを減らす」設定の端末や、スキップを押したときは演出を省く。

const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function sfx(name) {
  if (typeof Sound !== "undefined") Sound.play(name);
}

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
async function playPackOpening(cards, packName, packType) {
  if (cards.length === 0) return;
  if (reduceMotion) {
    sfx("tear");
    return;
  }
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

  // 使ったパックの種類で、背景・パックの色・舞うもの・音を変える
  const packTheme = PACK_THEMES[packType] || null;
  if (packTheme) {
    stage.classList.add("themed", `pack-${packType}`);
    stage.style.background = packTheme.stage;
    pack.style.background = packTheme.pack;
    const mark = document.createElement("span");
    mark.className = "stage-pack-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = packTheme.mark;
    pack.prepend(mark);
    const ambient = document.createElement("div");
    ambient.className = `region-fx in-stage motion-${packTheme.particle.motion}`;
    ambient.setAttribute("aria-hidden", "true");
    addParticles(ambient, packTheme.particle, packTheme.particle.motion === "pour" ? 40 : 26);
    stage.appendChild(ambient);
  }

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
    await wait(480, signal);
    if (!signal.skipped) sfx("drop");
    if (packTheme && !signal.skipped) setTimeout(() => { if (!signal.skipped) sfx(packTheme.sound); }, 150);
    await wait(120, signal);

    // 2. 揺れる（押すと早送り）
    pack.classList.add("shake");
    text.textContent = "パックを押して開けよう！";
    const shakeSound = setInterval(() => { if (!signal.skipped) sfx("shake"); }, 600);
    if (!signal.skipped) sfx("shake");
    await Promise.race([
      wait(1200, signal),
      new Promise((resolve) => { openNow = resolve; }),
    ]);
    clearInterval(shakeSound);
    openNow = null;
    pack.classList.remove("shake");

    // 2.5 通常パックに当たり（SSR・UR）が入っているときだけの確定演出。
    //     どの地方の当たりか分からないよう、地方に関係なく同じ演出にする
    if (!packTheme && (best === "SSR" || best === "UR") && !signal.skipped) {
      text.textContent = "";
      stage.classList.add("blackout");
      sfx("heartbeat");
      await wait(1150, signal);
      stage.classList.remove("blackout");
      const rays = document.createElement("div");
      rays.className = `stage-rays rays-${best}`;
      rays.setAttribute("aria-hidden", "true");
      const stars = document.createElement("div");
      stars.className = "region-fx in-stage motion-twinkle";
      stars.setAttribute("aria-hidden", "true");
      addParticles(stars, {
        shape: "dot",
        motion: "twinkle",
        colors: best === "UR" ? ["#ff6b6b", "#ffd166", "#06d6a0", "#4dabf7", "#b197fc", "#ffffff"] : ["#ffd166", "#fff3c4", "#ffffff"],
      }, 30);
      const cutin = document.createElement("div");
      cutin.className = `stage-cutin cutin-${best}`;
      cutin.setAttribute("aria-hidden", "true");
      cutin.textContent = "★ 確定演出 ★";
      stage.prepend(rays, stars);
      stage.appendChild(cutin);
      stage.classList.add("themed");
      sfx("kakutei");
      await wait(1300, signal);
    }

    // 3. 光る：中身のレア度をほのめかす。ときどき途中で色が変わる（昇格演出）
    const promote = Math.random() < 0.5;
    const glow = async (kind, html, ms, sound) => {
      pack.classList.remove("glow-white", "glow-purple", "glow-gold", "glow-rainbow");
      void pack.offsetWidth;
      pack.classList.add(`glow-${kind}`);
      text.innerHTML = html;
      if (!signal.skipped) sfx(sound);
      await wait(ms, signal);
    };
    const tease = async (html) => {
      text.innerHTML = html;
      pack.classList.add("tremble");
      await wait(700, signal);
      pack.classList.remove("tremble");
      if (!signal.skipped) sfx("upgrade");
    };
    if (best === "UR") {
      if (promote) {
        await glow("gold", '<span class="stage-big gold-text">金色に光った…！</span>', 1000, "glowGold");
        await tease('<span class="stage-big">……まだ光る！？</span>');
      }
      stage.classList.add("quake");
      await glow("rainbow", '<span class="stage-big rainbow-text">虹色に光った！！</span><span class="stage-big">UR 確定！！</span>', 1800, "glowRainbow");
      stage.classList.remove("quake");
    } else if (best === "SSR") {
      if (promote) {
        await glow("white", "", 500, "glowWhite");
        await tease('<span class="stage-big">……ん！？</span>');
      }
      await glow("gold", '<span class="stage-big gold-text">金色に光った…！</span><span class="stage-big">SSR 以上確定！</span>', 1500, "glowGold");
    } else if (best === "SR") {
      await glow("purple", '<span class="stage-big purple-text">紫に光った！</span><span class="stage-big">SR 以上確定</span>', 1000, "revealSR");
    } else {
      await glow("white", "", 400, "glowWhite");
    }

    // 4. 破れて、フラッシュ
    if (!signal.skipped) sfx("tear");
    pack.classList.add("tear");
    flash.classList.add("on");
    await wait(450, signal);
  } finally {
    if (signal.skipped) sfx("tear");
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

// 舞うもの（雪・花びら・湯けむりなど）を layer にばらまく
function addParticles(layer, particle, count) {
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = `region-piece shape-${particle.shape}`;
    piece.style.left = `${Math.random() * 100}%`;
    if (particle.motion === "twinkle") piece.style.top = `${Math.random() * 90}%`;
    piece.style.color = particle.colors[i % particle.colors.length];
    piece.style.setProperty("--size", `${0.7 + Math.random() * 0.8}`);
    piece.style.setProperty("--drift", `${Math.round(Math.random() * 120 - 60)}px`);
    piece.style.animationDelay = `${Math.random() * (particle.spread || 0.9)}s`;
    piece.style.animationDuration = `${(particle.speed || 1) * (2 + Math.random() * 1.4)}s`;
    layer.appendChild(piece);
  }
}

// ----- パックの種類ごとの開封演出（地方は関係なく、使ったパックで変わる） -----
const PACK_THEMES = {
  shrine: {
    mark: "⛩️",
    stage: "radial-gradient(circle at 50% 40%, #8a1c1c, #240606 72%)",
    pack: "linear-gradient(160deg, #e63946, #9d0208)",
    particle: { shape: "petal", motion: "fall", colors: ["#ffffff", "#ffd6d6", "#e63946"] },
    sound: "bell",
  },
  temple: {
    mark: "🔔",
    stage: "radial-gradient(circle at 50% 40%, #4b3a1a, #140f06 72%)",
    pack: "linear-gradient(160deg, #b08d3c, #5c4410)",
    particle: { shape: "steam", motion: "rise", colors: ["rgba(230,220,200,0.45)", "rgba(255,240,210,0.35)"] },
    sound: "gong",
  },
  castle: {
    mark: "🏯",
    stage: "radial-gradient(circle at 50% 40%, #2b2b3a, #0b0b12 72%)",
    pack: "linear-gradient(160deg, #3a3a4a, #12121a)",
    particle: { shape: "spark", motion: "rise", colors: ["#ffd166", "#e0a100", "#fff3c4"] },
    sound: "taiko",
  },
  onsen: {
    mark: "♨️",
    stage: "radial-gradient(circle at 50% 40%, #1f5a5a, #061818 72%)",
    pack: "linear-gradient(160deg, #ff8a5c, #c8553d)",
    particle: { shape: "steam", motion: "rise", colors: ["rgba(255,255,255,0.6)", "rgba(230,245,245,0.5)"] },
    sound: "splash",
  },
  waterfall: {
    mark: "💧",
    stage: "linear-gradient(to bottom, #0b3d4f, #04161d 75%)",
    pack: "linear-gradient(160deg, #3aa6c9, #155e75)",
    particle: { shape: "stream", motion: "pour", colors: ["rgba(190,235,255,0.8)", "rgba(255,255,255,0.7)"], speed: 0.35, spread: 0.6 },
    sound: "waterfall",
  },
};

// ----- 地方ごとの当たり演出（SSR・UR のカードをめくったときだけ） -----
// 舞うもの（particle）、画面の色（tint）、出てくる景色（scene）、音階（scale）を地方ごとに変える。
// 音階は ド からの半音の数。和風・琉球などの音階で、その土地らしい響きにする。
const REGION_THEMES = {
  hokkaido: {
    label: "北海道の雪景色",
    tint: "radial-gradient(circle at 50% 40%, rgba(225, 240, 255, 0.85), rgba(150, 190, 235, 0.35) 60%, rgba(120, 160, 220, 0) 85%)",
    particle: { shape: "snow", motion: "fall", colors: ["#ffffff", "#e3f2ff", "#cfe6ff"] },
    scale: [0, 2, 4, 7, 9], // 明るいオルゴールの音
    sound: { type: "sine", step: 0.1 },
  },
  tohoku: {
    label: "東北の夏祭り",
    tint: "radial-gradient(circle at 50% 60%, rgba(255, 120, 60, 0.7), rgba(180, 20, 20, 0.35) 60%, rgba(120, 0, 0, 0) 85%)",
    particle: { shape: "spark", motion: "rise", colors: ["#ffd166", "#ff6b3d", "#ffb703", "#ffffff"] },
    scale: [0, 3, 5, 7, 10], // 民謡の音階
    sound: { type: "square", step: 0.1, vol: 0.14 },
  },
  kanto: {
    label: "関東のきらめく夜景",
    tint: "linear-gradient(to bottom, rgba(20, 30, 80, 0.75), rgba(60, 40, 120, 0.45) 60%, rgba(255, 200, 120, 0.25))",
    particle: { shape: "dot", motion: "twinkle", colors: ["#fff6c8", "#ffd166", "#ffffff", "#9fd3ff"] },
    scale: [0, 4, 7, 11, 14], // 都会っぽいおしゃれな和音
    sound: { type: "triangle", step: 0.09 },
  },
  chubu: {
    label: "中部の富士山と朝焼け",
    tint: "linear-gradient(to top, rgba(255, 140, 90, 0.75), rgba(255, 200, 140, 0.45) 45%, rgba(150, 190, 255, 0.2))",
    scene: "fuji",
    particle: { shape: "leaf", motion: "fall", colors: ["#e85d3b", "#f4a261", "#e9c46a"] },
    scale: [0, 2, 5, 7, 9], // 和風の明るい音階
    sound: { type: "triangle", step: 0.12 },
  },
  kinki: {
    label: "近畿の桜",
    tint: "radial-gradient(circle at 50% 45%, rgba(255, 220, 235, 0.85), rgba(255, 170, 200, 0.4) 60%, rgba(255, 150, 190, 0) 85%)",
    particle: { shape: "petal", motion: "fall", colors: ["#ffc8dd", "#ffafcc", "#ffe5ec", "#ffffff"] },
    scale: [0, 1, 5, 7, 8], // 都節（みやこぶし）の音階。お琴のような響き
    sound: { type: "triangle", step: 0.13 },
  },
  setouchi: {
    label: "瀬戸内の夕日",
    tint: "linear-gradient(to top, rgba(40, 90, 160, 0.6), rgba(255, 140, 60, 0.6) 45%, rgba(255, 200, 120, 0.3))",
    scene: "sun",
    particle: { shape: "dot", motion: "twinkle", colors: ["#ffe08a", "#ffffff", "#ffb347"] },
    scale: [0, 2, 5, 7, 9],
    sound: { type: "sine", step: 0.12 },
  },
  kyushu: {
    label: "九州の湯けむり",
    tint: "radial-gradient(circle at 50% 70%, rgba(255, 255, 255, 0.8), rgba(200, 220, 210, 0.4) 55%, rgba(160, 200, 180, 0) 85%)",
    particle: { shape: "steam", motion: "rise", colors: ["rgba(255,255,255,0.85)", "rgba(240,245,245,0.7)"] },
    scale: [0, 2, 4, 7, 9],
    sound: { type: "triangle", step: 0.11 },
  },
  okinawa: {
    label: "沖縄の青い海",
    tint: "linear-gradient(to top, rgba(0, 150, 200, 0.75), rgba(64, 200, 220, 0.45) 50%, rgba(255, 255, 255, 0.2))",
    particle: { shape: "flower", motion: "fall", colors: ["#ff4d6d", "#ff8fab", "#ffd166"] },
    scale: [0, 4, 5, 7, 11], // 琉球音階
    sound: { type: "triangle", step: 0.11 },
  },
};

const PREF_THEME = {
  北海道: "hokkaido",
  青森県: "tohoku", 岩手県: "tohoku", 宮城県: "tohoku", 秋田県: "tohoku", 山形県: "tohoku", 福島県: "tohoku",
  茨城県: "kanto", 栃木県: "kanto", 群馬県: "kanto", 埼玉県: "kanto", 千葉県: "kanto", 東京都: "kanto", 神奈川県: "kanto",
  新潟県: "chubu", 富山県: "chubu", 石川県: "chubu", 福井県: "chubu", 山梨県: "chubu", 長野県: "chubu", 岐阜県: "chubu", 静岡県: "chubu", 愛知県: "chubu",
  三重県: "kinki", 滋賀県: "kinki", 京都府: "kinki", 大阪府: "kinki", 兵庫県: "kinki", 奈良県: "kinki", 和歌山県: "kinki",
  鳥取県: "setouchi", 島根県: "setouchi", 岡山県: "setouchi", 広島県: "setouchi", 山口県: "setouchi",
  徳島県: "setouchi", 香川県: "setouchi", 愛媛県: "setouchi", 高知県: "setouchi",
  福岡県: "kyushu", 佐賀県: "kyushu", 長崎県: "kyushu", 熊本県: "kyushu", 大分県: "kyushu", 宮崎県: "kyushu", 鹿児島県: "kyushu",
  沖縄県: "okinawa",
};

function themeOf(place) {
  return place && place.pref ? REGION_THEMES[PREF_THEME[place.pref]] || null : null;
}

function regionEffect(theme, rarity, place) {
  if (typeof Sound !== "undefined") Sound.melody(theme.scale, { ...theme.sound, start: 0.55 });
  if (reduceMotion) return;
  const layer = document.createElement("div");
  layer.className = `region-fx motion-${theme.particle.motion}`;
  layer.setAttribute("aria-hidden", "true");

  const tint = document.createElement("div");
  tint.className = "region-tint";
  tint.style.background = theme.tint;
  layer.appendChild(tint);

  if (theme.scene) {
    const scene = document.createElement("div");
    scene.className = `region-scene scene-${theme.scene}`;
    layer.appendChild(scene);
  }

  addParticles(layer, theme.particle, rarity === "UR" ? 60 : 36);

  const banner = document.createElement("div");
  banner.className = `region-banner rarity-${rarity}`;
  const big = document.createElement("span");
  big.className = "region-banner-label";
  big.textContent = theme.label;
  const small = document.createElement("span");
  small.className = "region-banner-place";
  small.textContent = `${rarity}「${typeof displayName === "function" ? displayName(place) : place.name}」`;
  banner.append(big, small);
  layer.appendChild(banner);

  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3800);
}

// カードがめくられたときの盛り上げ（script.js の flipCard から呼ぶ）
function celebrateCard(rarity, button, place) {
  sfx(`reveal${rarity}`);
  // 当たり（SSR・UR）は、その場所の地方に合わせた演出にする
  const theme = rarity === "UR" || rarity === "SSR" ? themeOf(place) : null;
  if (theme) {
    button.classList.add("burst");
    regionEffect(theme, rarity, place);
    if (rarity === "UR" && !reduceMotion) {
      const main = document.querySelector("main");
      if (main) {
        main.classList.add("quake");
        setTimeout(() => main.classList.remove("quake"), 600);
      }
    }
    return;
  }
  if (rarity === "UR") {
    screenFlash("rainbow");
    confetti(70, ["#ff6b6b", "#ffd166", "#06d6a0", "#4dabf7", "#b197fc", "#ffffff"]);
    button.classList.add("burst");
    if (!reduceMotion) {
      const main = document.querySelector("main");
      if (main) {
        main.classList.add("quake");
        setTimeout(() => main.classList.remove("quake"), 600);
      }
    }
  } else if (rarity === "SSR") {
    screenFlash("gold");
    confetti(40, ["#ffd166", "#e0a100", "#fff3c4", "#ffffff"]);
    button.classList.add("burst");
  } else if (rarity === "SR") {
    button.classList.add("burst", "shimmer");
  }
}

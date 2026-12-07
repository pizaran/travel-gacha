// ===== 効果音 =====
// 音のファイルは使わず、ブラウザの Web Audio API でその場で音を作る（著作権の心配がなく、読み込みも速い）。
// 右上のボタンで音のオン・オフを切り替えられ、選んだ設定はこの端末に保存される。

const Sound = (() => {
  const KEY = "travelGachaSound";
  let ctx = null;
  let master = null;
  let enabled = true;
  try {
    enabled = localStorage.getItem(KEY) !== "off";
  } catch (e) {
    enabled = true;
  }

  // ブラウザは、画面を押した後でないと音を出せない。最初に押されたときに準備する
  function audio() {
    if (!enabled) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // 1つの音（音の高さ、始まる時刻、長さ、波の形、音量）
  function tone(freq, start, dur, type = "sine", vol = 0.5, slideTo = null) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + start;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // ザッという雑音（紙が破れる音、着地の音）
  function noise(start, dur, vol = 0.4, from = 3000, to = 800, filterType = "bandpass") {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + start;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buffer = a.createBuffer(1, len, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buffer;
    const filter = a.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + dur);
    const gain = a.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(master);
    src.start(t);
  }

  // ドレミの音の高さ（C4=ド を基準に半音いくつ上か）
  const note = (semi) => 261.63 * Math.pow(2, semi / 12);

  const SOUNDS = {
    // ボタンを押した
    tap() { tone(880, 0, 0.06, "triangle", 0.25); },
    // パックが落ちてきて着地
    drop() {
      tone(160, 0, 0.25, "sine", 0.7, 60);
      noise(0, 0.15, 0.25, 600, 150, "lowpass");
    },
    // パックが揺れる（カタカタ）
    shake() {
      for (let i = 0; i < 6; i++) tone(i % 2 ? 300 : 360, i * 0.09, 0.05, "square", 0.08);
    },
    // 白く光る
    glowWhite() { tone(note(19), 0, 0.3, "sine", 0.25); },
    // 金色に光る（キラキラ）
    glowGold() {
      [12, 16, 19, 24, 28].forEach((s, i) => tone(note(s + 12), i * 0.07, 0.5, "triangle", 0.3));
      tone(note(0), 0, 1.0, "sawtooth", 0.08);
    },
    // 虹色に光る（上がっていく音＋和音）
    glowRainbow() {
      for (let i = 0; i < 12; i++) tone(note(i * 2 + 12), i * 0.06, 0.35, "triangle", 0.25);
      [0, 4, 7, 12].forEach((s) => tone(note(s + 12), 0.75, 1.2, "sawtooth", 0.09));
    },
    // 光の色が変わる（昇格）
    upgrade() {
      tone(note(7), 0, 0.12, "square", 0.2);
      tone(note(12), 0.12, 0.12, "square", 0.2);
      tone(note(19), 0.24, 0.4, "square", 0.22);
    },
    // パックが破れる
    tear() {
      noise(0, 0.35, 0.5, 6000, 900);
      tone(1200, 0.05, 0.25, "sine", 0.15, 2400);
    },
    // カードをめくる
    flip() { noise(0, 0.12, 0.3, 2500, 5000, "highpass"); },
    // めくったカードのレア度ごとの音
    revealC() { tone(note(12), 0, 0.15, "triangle", 0.25); },
    revealR() {
      tone(note(12), 0, 0.12, "triangle", 0.3);
      tone(note(19), 0.1, 0.2, "triangle", 0.3);
    },
    revealSR() {
      [12, 16, 19, 24].forEach((s, i) => tone(note(s), i * 0.07, 0.3, "triangle", 0.3));
    },
    revealSSR() {
      [12, 16, 19].forEach((s, i) => tone(note(s), i * 0.09, 0.18, "square", 0.18));
      [12, 16, 19, 24].forEach((s) => tone(note(s), 0.3, 0.9, "sawtooth", 0.08));
      [31, 36].forEach((s, i) => tone(note(s), 0.3 + i * 0.1, 0.5, "sine", 0.15));
    },
    revealUR() {
      [12, 16, 19, 24, 28, 31].forEach((s, i) => tone(note(s), i * 0.08, 0.2, "square", 0.18));
      [12, 16, 19, 24].forEach((s) => tone(note(s), 0.55, 1.6, "sawtooth", 0.09));
      for (let i = 0; i < 8; i++) tone(note(36 + (i % 4) * 2), 0.6 + i * 0.09, 0.3, "sine", 0.12);
      noise(0.5, 0.6, 0.15, 8000, 3000, "highpass");
    },
    // 新しく手に入れた
    newCard() {
      tone(note(24), 0, 0.1, "sine", 0.2);
      tone(note(28), 0.08, 0.2, "sine", 0.2);
    },
    // 確定演出：ドクン…ドクン（心臓の音）
    heartbeat() {
      [0, 0.18, 0.75, 0.93].forEach((t, i) => tone(i % 2 ? 55 : 65, t, 0.22, "sine", 0.9, 40));
    },
    // 確定演出：ジャーン！（カットインが入る音）
    kakutei() {
      noise(0, 0.5, 0.25, 800, 8000, "bandpass");
      [0, 4, 7, 12, 16].forEach((x) => tone(note(x + 12), 0.25, 1.1, "sawtooth", 0.08));
      [24, 28, 31, 36].forEach((x, i) => tone(note(x), 0.25 + i * 0.06, 0.6, "square", 0.08));
    },
    // ----- パックの種類ごとの音 -----
    // 神社：鈴のシャンシャン
    bell() {
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 9; i++) tone(2200 + Math.random() * 1800, r * 0.45 + i * 0.03, 0.35, "sine", 0.1);
      }
    },
    // 寺：ゴーンという鐘
    gong() {
      [98, 196, 262, 330, 523].forEach((f, i) => tone(f, 0, 2.6 - i * 0.3, "sine", [0.55, 0.3, 0.18, 0.12, 0.06][i]));
    },
    // 城：ドン、ドン、ドドン（太鼓）
    taiko() {
      [0, 0.35, 0.7, 0.85].forEach((t) => {
        tone(110, t, 0.35, "sine", 0.8, 45);
        noise(t, 0.12, 0.3, 400, 100, "lowpass");
      });
    },
    // 温泉：ぽちゃん
    splash() {
      tone(500, 0, 0.18, "sine", 0.5, 1300);
      noise(0.02, 0.25, 0.15, 3000, 1200);
      tone(700, 0.3, 0.12, "sine", 0.25, 1500);
    },
    // 滝：ザーッという水の音
    waterfall() {
      noise(0, 1.8, 0.35, 1800, 700, "lowpass");
      noise(0, 1.8, 0.12, 5000, 3000, "highpass");
    },
    // 1回ガチャ：ルーレットのカチッ
    tick() { tone(1400, 0, 0.03, "square", 0.12); },
    // 1回ガチャ：結果が決まった
    result() {
      [12, 16, 19, 24].forEach((s, i) => tone(note(s), i * 0.08, 0.25, "triangle", 0.3));
      tone(note(24), 0.32, 0.6, "triangle", 0.3);
    },
  };

  // 地方の音階でメロディを鳴らす（scale は ド からの半音の数の並び）
  function melody(scale, opts = {}) {
    if (!enabled) return;
    const { type = "triangle", step = 0.11, start = 0, vol = 0.22, octave = 12 } = opts;
    try {
      // 音階を2オクターブ上がって、最後に主音を長く鳴らす
      const notes = [...scale, ...scale.map((x) => x + 12)].map((x) => x + octave);
      notes.forEach((x, i) => tone(note(x), start + i * step, step * 2.2, type, vol));
      const end = start + notes.length * step;
      [0, 12, 24].forEach((x) => tone(note(x + octave), end, 1.1, type, vol * 0.8));
    } catch (e) {
      // 音が出せない端末でも、アプリは止めない
    }
  }

  function play(name) {
    if (!enabled || !SOUNDS[name]) return;
    try {
      SOUNDS[name]();
    } catch (e) {
      // 音が出せない端末でも、アプリは止めない
    }
  }

  function setEnabled(on) {
    enabled = on;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch (e) {
      // 保存できなくても、この画面の間は設定が効く
    }
    if (on) play("tap");
  }

  return { play, melody, setEnabled, isEnabled: () => enabled };
})();

// 音のオン・オフのボタン
(() => {
  const button = document.getElementById("soundToggle");
  if (!button) return;
  const render = () => {
    const on = Sound.isEnabled();
    button.textContent = on ? "🔊" : "🔇";
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", on ? "効果音：オン（押すとオフ）" : "効果音：オフ（押すとオン）");
    button.title = on ? "効果音：オン" : "効果音：オフ";
  };
  button.addEventListener("click", () => {
    Sound.setEnabled(!Sound.isEnabled());
    render();
  });
  render();
})();

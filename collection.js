// ===== コレクション：引いたカードを保存し、現地で撮った写真をカードの絵にする =====
// カードの情報は localStorage、写真は容量が大きいので IndexedDB に保存する（どちらもこのブラウザの中だけ）。

const COLLECTION_KEY = "travel-gacha-collection-v1";
const CHECKIN_RADIUS_KM = { curated: 5, nearby: 0.5 }; // 「現地にいる」とみなす距離
const PHOTO_MAX_SIDE = 900; // 保存する写真の長い辺（px）。容量を抑えるために縮小する

// ----- カードの保存（localStorage） -----
function cardKey(place) {
  // 近場ガチャの場所は名前が重なることがあるので、位置も入れる
  if (place.sources) {
    const [lat, lng] = getLatLng(place);
    return `n:${place.name}@${lat.toFixed(4)},${lng.toFixed(4)}`;
  }
  return `c:${place.name}`;
}

function loadCollection() {
  try {
    const data = JSON.parse(localStorage.getItem(COLLECTION_KEY) || "{}");
    return data && typeof data === "object" ? data : {};
  } catch (e) {
    return {};
  }
}

function saveCollection(data) {
  try {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

let collection = loadCollection();

// 厳選リストのカードは、今の行き先データ（観光地名・市町村・位置）を使う
function destinationOf(c) {
  return c.type === "curated" ? destinations.find((d) => d.name === c.name) : null;
}

function entryTitle(c) {
  const d = destinationOf(c);
  return d ? displayName(d) : c.name;
}

function entryPlaceLabel(c) {
  if (c.type === "nearby") return `📍 近場・${c.category}`;
  const d = destinationOf(c);
  return `📍 ${c.pref}${d && d.muni ? d.muni : ""}`;
}

// 位置が新しくなった行き先は、コレクションの記録の位置も合わせる（現地確認に使うため）
Object.values(collection).forEach((c) => {
  const d = destinationOf(c);
  if (d && typeof d.lat === "number") {
    c.lat = d.lat;
    c.lng = d.lng;
  }
});

// カードを1枚コレクションに入れる。初めてなら "new"、レア度が上がったら "up"、それ以外は null を返す
function addToCollection(place, rarity) {
  const key = cardKey(place);
  const now = new Date().toISOString();
  const existing = collection[key];
  let result = null;
  if (existing) {
    existing.count += 1;
    existing.lastAt = now;
    // 拡張パックで、持っているカードより高いレア度が出たら上げる
    if (RARITIES.indexOf(rarity) > RARITIES.indexOf(existing.rarity)) {
      existing.rarity = rarity;
      result = "up";
    }
  } else {
    result = "new";
    const [lat, lng] = getLatLng(place);
    collection[key] = {
      key,
      type: place.sources ? "nearby" : "curated",
      name: place.name,
      pref: place.pref || "",
      category: place.category || "",
      wikiTitle: place.wikiTitle || place.wiki || null,
      rarity,
      lat,
      lng,
      count: 1,
      firstAt: now,
      lastAt: now,
      photoAt: null,
      photoCount: 0,
      coverId: null,
    };
  }
  saveCollection(collection);
  updateCollectionCount();
  return result;
}

// ----- 写真アルバムの保存（IndexedDB） -----
// album ストア：1枚ごとに { id, key（カード）, blob, takenAt, memo } を保存する。
// photos ストア：前のバージョン（1カード1枚）の写真。最初に開いたときにアルバムへ移す。
let photoDbPromise = null;

function openPhotoDb() {
  if (!photoDbPromise) {
    photoDbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("このブラウザでは写真を保存できません"));
        return;
      }
      const req = indexedDB.open("travel-gacha", 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos");
        if (!db.objectStoreNames.contains("album")) {
          const album = db.createObjectStore("album", { keyPath: "id", autoIncrement: true });
          album.createIndex("byKey", "key");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return photoDbPromise;
}

// ストアに対して1つの処理をして、結果を返す
async function dbRun(storeName, mode, action) {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const req = action(tx.objectStore(storeName));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

const albumAdd = (record) => dbRun("album", "readwrite", (s) => s.add(record));
const albumGet = (id) => dbRun("album", "readonly", (s) => s.get(id));
const albumPut = (record) => dbRun("album", "readwrite", (s) => s.put(record));
const albumDelete = (id) => dbRun("album", "readwrite", (s) => s.delete(id));

// そのカードの写真（古い順）
async function albumList(key) {
  const list = await dbRun("album", "readonly", (s) => s.index("byKey").getAll(key));
  return (list || []).sort((a, b) => a.takenAt.localeCompare(b.takenAt));
}

// 前のバージョンで保存した写真を、アルバムに移す（1回だけ）
async function migrateOldPhotos() {
  try {
    const keys = await dbRun("photos", "readonly", (s) => s.getAllKeys());
    for (const key of keys || []) {
      const blob = await dbRun("photos", "readonly", (s) => s.get(key));
      const c = collection[key];
      if (blob && c) {
        const takenAt = c.photoAt || new Date().toISOString();
        const id = await albumAdd({ key, blob, takenAt, memo: "" });
        c.coverId = id;
        c.photoCount = (c.photoCount || 0) + 1;
        c.photoAt = takenAt;
      }
      await dbRun("photos", "readwrite", (s) => s.delete(key));
    }
    if (keys && keys.length) saveCollection(collection);
  } catch (e) {
    console.error(e);
  }
}

// 写真の表示用URLは写真ごとに使い回す
const photoUrlCache = {};

async function getPhotoUrlById(id) {
  if (id == null) return null;
  if (photoUrlCache[id]) return photoUrlCache[id];
  const record = await albumGet(id).catch(() => null);
  if (!record) return null;
  photoUrlCache[id] = URL.createObjectURL(record.blob);
  return photoUrlCache[id];
}

function forgetPhotoUrl(id) {
  if (photoUrlCache[id]) URL.revokeObjectURL(photoUrlCache[id]);
  delete photoUrlCache[id];
}

// カードの表紙（カードの絵）の写真
async function getPhotoUrl(key) {
  const c = collection[key];
  if (!c || c.coverId == null) return null;
  return getPhotoUrlById(c.coverId);
}

// 写真を縮小して JPEG にする（撮影場所などの写真の付加情報もこのとき消える）
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("画像を読み込めませんでした"));
      image.src = url;
    });
    const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("画像を変換できませんでした"))), "image/jpeg", 0.82);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ----- 現地にいるかの確認 -----
// テストモード（TEST_LOCATION）のときは、その場所にいることにする
function getPositionForCheckin() {
  if (typeof TEST_LOCATION !== "undefined" && TEST_LOCATION) {
    return Promise.resolve({ lat: TEST_LOCATION.lat, lng: TEST_LOCATION.lng, test: true });
  }
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("このブラウザでは位置情報を使えません"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, test: false }),
      (err) => reject(new Error(err.code === err.PERMISSION_DENIED
        ? "位置情報の利用が許可されていません（ブラウザの設定で許可できます）"
        : "現在地を取得できませんでした。もう一度試してください")),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  });
}

// ----- Wikipedia の写真（まだ自分の写真がないカードに小さく出す） -----
// 各場所の Wikipedia 記事の代表写真（Wikimedia Commons）を使う。地図やロゴは使わない。
const THUMB_CACHE_KEY = "travel-gacha-thumbs-v1";
// 記事の代表写真が地図・ロゴなどだった場所は、別の記事の写真を使う
const PICTURE_TITLE_OVERRIDE = {
  "お台場": "台場 (東京都港区)",
  "鳴門": "鳴門の渦潮",
  "熱海": "熱海サンビーチ",
  "鹿児島": "鹿児島市",
  "石垣島": "川平湾",
  "高尾山": "高尾山薬王院",
  "西表島": "ピナイサーラの滝",
  "積丹半島": "神威岬",
  "層雲峡": "層雲峡温泉",
};
const SKIP_IMAGE = /\.svg$|map|location|locator|logo/i;

let thumbCache = (() => {
  try {
    return JSON.parse(localStorage.getItem(THUMB_CACHE_KEY) || "{}") || {};
  } catch (e) {
    return {};
  }
})();

function saveThumbCache() {
  try {
    localStorage.setItem(THUMB_CACHE_KEY, JSON.stringify(thumbCache));
  } catch (e) { /* 保存できなくても動作は続ける */ }
}

// カード（コレクションの記録、または行き先）の写真用の記事名
function pictureTitle(item) {
  if (PICTURE_TITLE_OVERRIDE[item.name]) return PICTURE_TITLE_OVERRIDE[item.name];
  const spot = typeof SPOT_INFO !== "undefined" && !item.sources ? SPOT_INFO[item.name] : null;
  if (spot && spot.article) return spot.article;
  if (item.wikiTitle) return item.wikiTitle;
  if (item.wiki) return item.wiki;
  const p = typeof POPULARITY !== "undefined" ? POPULARITY[item.name] : null;
  return p ? p.wiki : null;
}

// Wikimedia の画像URLだけを使う（それ以外のURLは使わない）
function safeImageUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !/(^|\.)wikimedia\.org$/.test(u.hostname)) return null;
    return u.href.replace(/"/g, "%22");
  } catch (e) {
    return null;
  }
}

// 記事名 → { url, file } をまとめて取る（50件ずつ。結果はブラウザに覚えておく）
// 同じ記事を同時に何度も取りに行かないよう、取得中のものは待ち合わせる
const pendingThumbs = {};

async function fetchThumbBatch(batch) {
  const params = new URLSearchParams({
    action: "query", prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "330",
    redirects: "1", titles: batch.join("|"), format: "json", origin: "*",
  });
  try {
    const data = await fetchJson(`https://ja.wikipedia.org/w/api.php?${params}`);
    const q = data.query || {};
    const back = {};
    (q.normalized || []).forEach((n) => { back[n.to] = n.from; });
    (q.redirects || []).forEach((r) => { back[r.to] = back[r.from] || r.from; });
    batch.forEach((t) => { thumbCache[t] = null; });
    Object.values(q.pages || {}).forEach((page) => {
      const original = back[page.title] || page.title;
      const url = page.thumbnail ? safeImageUrl(page.thumbnail.source) : null;
      const usable = url && page.pageimage && !SKIP_IMAGE.test(page.pageimage);
      thumbCache[original] = usable ? { url, file: page.pageimage } : null;
    });
    saveThumbCache();
  } catch (e) {
    console.error(e); // つながらないときは写真なしで表示する（覚えないので次回また試す）
  } finally {
    batch.forEach((t) => { delete pendingThumbs[t]; });
  }
}

async function ensureThumbs(titles) {
  const wanted = [...new Set(titles.filter((t) => t && !(t in thumbCache)))];
  const todo = wanted.filter((t) => !pendingThumbs[t]);
  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50);
    const promise = fetchThumbBatch(batch);
    batch.forEach((t) => { pendingThumbs[t] = promise; });
  }
  await Promise.all(wanted.map((t) => pendingThumbs[t]).filter(Boolean));
}

async function getThumb(title) {
  if (!title) return null;
  await ensureThumbs([title]);
  return thumbCache[title] || null;
}

// 写真の作者とライセンス（Wikimedia Commons）
const creditCache = {};
async function getPhotoCredit(file) {
  if (creditCache[file]) return creditCache[file];
  const params = new URLSearchParams({
    action: "query", prop: "imageinfo", iiprop: "extmetadata|url",
    iiextmetadatafilter: "Artist|LicenseShortName", titles: `File:${file}`, format: "json", origin: "*",
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  const page = Object.values((data.query && data.query.pages) || {})[0] || {};
  const info = (page.imageinfo || [])[0] || {};
  const meta = info.extmetadata || {};
  // 作者名は HTML で来るので、文字だけを取り出す
  const tmp = document.createElement("div");
  tmp.innerHTML = (meta.Artist && meta.Artist.value) || "";
  const credit = {
    artist: tmp.textContent.trim() || "不明",
    license: (meta.LicenseShortName && meta.LicenseShortName.value) || "ライセンス不明",
    page: info.descriptionurl || `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
  };
  creditCache[file] = credit;
  return credit;
}

// カードに絵をのせる：自分の写真があればそれを、なければ Wikipedia の写真をカード全体に出す
// 自分の写真のカードには「訪問済み」の印を付ける
async function applyCardArt(face, key, item) {
  const old = face.querySelector(".card-pic");
  if (old) old.remove(); // 前の版（写真を上半分に出していたとき）の名残を消す
  face.classList.remove("has-pic");
  setVisitedMark(face, false);

  const own = await getPhotoUrl(key);
  if (own) {
    await applyPhotoToFace(face, key);
    face.dataset.art = "own";
    setVisitedMark(face, true);
    return { type: "own" };
  }
  const thumb = await getThumb(pictureTitle(item));
  if (!thumb) {
    face.classList.remove("has-photo");
    face.style.backgroundImage = "";
    face.dataset.art = "";
    return null;
  }
  face.style.backgroundImage =
    `linear-gradient(to top, rgba(0,0,0,0.82), rgba(0,0,0,0.25) 55%, rgba(0,0,0,0) 75%), url("${thumb.url}")`;
  face.classList.add("has-photo");
  face.dataset.art = "wiki";
  return { type: "wiki", file: thumb.file };
}

function setVisitedMark(face, on) {
  let mark = face.querySelector(".card-visited");
  if (!on) {
    if (mark) mark.remove();
    return;
  }
  if (!mark) {
    mark = document.createElement("span");
    mark.className = "card-visited";
    mark.textContent = "📷 訪問済み";
    face.appendChild(mark);
  }
}

// パックを開けたとき、5枚分の写真を先にまとめて取っておく（script.js から呼ぶ）
function prefetchCardArt(places) {
  ensureThumbs(places.map(pictureTitle));
}

// ----- カードの見た目に写真をのせる -----
async function applyPhotoToFace(face, key) {
  const url = await getPhotoUrl(key);
  face.classList.toggle("has-photo", !!url);
  face.style.backgroundImage = url ? `linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0) 60%), url("${url}")` : "";
}

// パックでカードがめくられたときに呼ばれる（script.js の flipCard から）
function onCardRevealed(button, card) {
  const result = addToCollection(card.place, card.rarity);
  if (result) {
    const badge = document.createElement("span");
    badge.className = result === "up" ? "card-new card-up" : "card-new";
    badge.textContent = result === "up" ? "レア度UP!" : "NEW";
    button.querySelector(".card-front").appendChild(badge);
  }
  applyCardArt(button.querySelector(".card-front"), cardKey(card.place), card.place);
}

// ===== 画面：ガチャ / コレクションの切り替え =====
const tabGacha = document.getElementById("tabGacha");
const tabCollection = document.getElementById("tabCollection");
const gachaView = document.getElementById("gachaView");
const collectionView = document.getElementById("collectionView");
const collectionCount = document.getElementById("collectionCount");
const collectionSummary = document.getElementById("collectionSummary");
const collectionFilter = document.getElementById("collectionFilter");
const collectionGrid = document.getElementById("collectionGrid");
const collectionEmpty = document.getElementById("collectionEmpty");

function showTab(name) {
  const isCollection = name === "collection";
  gachaView.classList.toggle("hidden", isCollection);
  collectionView.classList.toggle("hidden", !isCollection);
  tabGacha.classList.toggle("active", !isCollection);
  tabCollection.classList.toggle("active", isCollection);
  tabGacha.setAttribute("aria-selected", String(!isCollection));
  tabCollection.setAttribute("aria-selected", String(isCollection));
  if (isCollection) renderCollection();
}

function updateCollectionCount() {
  collectionCount.textContent = Object.keys(collection).length;
}

// 絞り込みの選択肢（写真あり・近場・都道府県ごとの達成数）
function updateCollectionFilter() {
  const current = collectionFilter.value || "all";
  const cards = Object.values(collection);
  const curatedTotal = (pref) => destinations.filter((d) => d.pref === pref).length;
  const owned = (pref) => cards.filter((c) => c.type === "curated" && c.pref === pref).length;
  let html = '<option value="all">すべてのカード</option>' +
    '<option value="photo">写真を撮ったカード</option>' +
    '<option value="nophoto">まだ写真がないカード</option>' +
    '<option value="nearby">近場ガチャのカード</option>';
  html += Object.keys(PREF_AREA).map((area) =>
    `<optgroup label="${area === "中部" ? "中部・北陸" : area}">` +
    PREF_AREA[area].map((pref) => `<option value="pref:${pref}">${pref}（${owned(pref)}/${curatedTotal(pref)}）</option>`).join("") +
    "</optgroup>"
  ).join("");
  collectionFilter.innerHTML = html;
  collectionFilter.value = [...collectionFilter.options].some((o) => o.value === current) ? current : "all";
}

function filteredCards() {
  const f = collectionFilter.value;
  const order = (c) => -RARITIES.indexOf(c.rarity);
  return Object.values(collection)
    .filter((c) => {
      if (f === "photo") return (c.photoCount || 0) > 0;
      if (f === "nophoto") return !c.photoCount;
      if (f === "nearby") return c.type === "nearby";
      if (f.startsWith("pref:")) return c.type === "curated" && c.pref === f.slice(5);
      return true;
    })
    .sort((a, b) => order(a) - order(b) || a.pref.localeCompare(b.pref, "ja") || a.name.localeCompare(b.name, "ja"));
}

function renderCollection() {
  updateCollectionFilter();
  const cards = Object.values(collection);
  const curatedOwned = cards.filter((c) => c.type === "curated").length;
  const photos = cards.reduce((sum, c) => sum + (c.photoCount || 0), 0);
  const prefsDone = Object.values(PREF_AREA).flat().filter((pref) => {
    const total = destinations.filter((d) => d.pref === pref).length;
    return total > 0 && cards.filter((c) => c.type === "curated" && c.pref === pref).length >= total;
  }).length;
  collectionSummary.textContent =
    `厳選リスト ${curatedOwned}/${destinations.length}枚・近場 ${cards.length - curatedOwned}枚・写真 ${photos}枚（${cards.filter((c) => c.photoCount).length}か所）・コンプリートした都道府県 ${prefsDone}/47`;

  const list = filteredCards();
  ensureThumbs(list.filter((c) => !c.coverId).map(pictureTitle)); // 写真をまとめて取りに行く
  collectionGrid.innerHTML = "";
  collectionEmpty.classList.toggle("hidden", list.length > 0);
  collectionEmpty.textContent = cards.length === 0
    ? "まだカードがありません。ガチャでパックを開けて、カードを集めよう！"
    : "この条件のカードはありません";
  list.forEach((c) => collectionGrid.appendChild(createCollectionCard(c)));
}

// コレクション画面のカード（表向き）
function createCollectionCard(c) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `card flipped rarity-${c.rarity}`;
  button.setAttribute("aria-label", `${c.rarity} ${c.name}${c.photoCount ? `（写真${c.photoCount}枚）` : ""}`);
  const inner = document.createElement("span");
  inner.className = "card-inner";
  const front = document.createElement("span");
  front.className = "card-face card-front collection-front";
  const badge = document.createElement("span");
  badge.className = "card-rarity";
  badge.textContent = c.rarity;
  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = entryTitle(c);
  const place = document.createElement("span");
  place.className = "card-place";
  place.textContent = entryPlaceLabel(c);
  front.append(badge, name, place);
  if (c.count > 1) {
    const count = document.createElement("span");
    count.className = "card-count";
    count.textContent = `×${c.count}`;
    front.appendChild(count);
  }
  if (c.photoCount) {
    const photos = document.createElement("span");
    photos.className = "card-photos";
    photos.textContent = `📷${c.photoCount}`;
    front.appendChild(photos);
  }
  inner.appendChild(front);
  button.appendChild(inner);
  applyCardArt(front, c.key, c);
  button.addEventListener("click", () => openCardDialog(c.key, button));
  return button;
}

// ===== カードの詳細ダイアログ（現地確認・写真アルバム） =====
const dialog = document.getElementById("cardDialog");
const dialogCard = document.getElementById("dialogCard");
const dialogTitle = document.getElementById("dialogTitle");
const dialogInfo = document.getElementById("dialogInfo");
const photoCredit = document.getElementById("photoCredit");
const dialogStatus = document.getElementById("dialogStatus");
const checkinButton = document.getElementById("checkinButton");
const photoLabel = document.getElementById("photoLabel");
const photoInput = document.getElementById("photoInput");
const albumTitle = document.getElementById("albumTitle");
const albumGrid = document.getElementById("albumGrid");
const albumEmpty = document.getElementById("albumEmpty");
const albumSection = document.getElementById("albumSection");
const viewer = document.getElementById("photoViewer");
const viewerImg = document.getElementById("viewerImg");
const viewerDate = document.getElementById("viewerDate");
const viewerCover = document.getElementById("viewerCover");
const viewerMemo = document.getElementById("viewerMemo");
const saveMemoButton = document.getElementById("saveMemo");
const setCoverButton = document.getElementById("setCover");
const deleteViewerButton = document.getElementById("deleteViewerPhoto");
const confirmDelete = document.getElementById("confirmDelete");
const confirmDeleteYes = document.getElementById("confirmDeleteYes");
const confirmDeleteNo = document.getElementById("confirmDeleteNo");
const closeViewerButton = document.getElementById("closeViewer");
const dialogClose = document.getElementById("dialogClose");

const CHECKIN_VALID_MS = 3 * 60 * 60 * 1000; // 現地確認は3時間有効
let dialogKey = null;
let dialogOpener = null;
let checkin = { key: null, at: 0 }; // 現地にいると確認できたカード（このカードだけ写真を追加できる）
let viewerRecord = null;

function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function formatDateTime(iso) {
  const d = new Date(iso);
  return `${formatDate(iso)} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function setStatus(text, kind = "") {
  dialogStatus.textContent = text;
  dialogStatus.className = `dialog-status ${kind}`;
}

function isCheckedIn(key) {
  return checkin.key === key && Date.now() - checkin.at < CHECKIN_VALID_MS;
}

function radiusText(c) {
  const r = CHECKIN_RADIUS_KM[c.type];
  return r < 1 ? `${r * 1000}m` : `${r}km`;
}

async function renderDialogCard(c) {
  dialogCard.className = `dialog-card card-front rarity-${c.rarity}`;
  dialogCard.innerHTML = "";
  const badge = document.createElement("span");
  badge.className = "card-rarity";
  badge.textContent = `${c.rarity}・${RARITY_NAMES[c.rarity]}`;
  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = entryTitle(c);
  const place = document.createElement("span");
  place.className = "card-place";
  place.textContent = entryPlaceLabel(c);
  dialogCard.append(badge, name, place);
  const art = await applyCardArt(dialogCard, c.key, c);
  renderPhotoCredit(art);
}

// カードの絵が Wikimedia の写真なら、作者とライセンスを表示する
async function renderPhotoCredit(art) {
  photoCredit.textContent = "";
  photoCredit.classList.add("hidden");
  if (!art || art.type !== "wiki") return;
  const key = dialogKey;
  try {
    const credit = await getPhotoCredit(art.file);
    if (key !== dialogKey) return;
    const link = document.createElement("a");
    link.href = credit.page;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = `${credit.artist} / ${credit.license}`;
    photoCredit.append("カードの写真：", link, "（Wikimedia Commons）。現地で写真を撮ると、自分の写真に変わります");
    photoCredit.classList.remove("hidden");
  } catch (e) {
    console.error(e);
  }
}

function renderDialogInfo(c) {
  const where = c.type === "nearby" ? `${c.category}（近場ガチャ）` : c.pref;
  dialogInfo.textContent = `${where}｜はじめて引いた日：${formatDate(c.firstAt)}｜引いた回数：${c.count}回` +
    (c.photoAt ? `｜最後に写真を撮った日：${formatDate(c.photoAt)}` : "");
}

// アルバム（サムネイルの一覧）
async function renderAlbum(key) {
  const list = await albumList(key).catch(() => []);
  if (dialogKey !== key) return;
  const c = collection[key];
  albumTitle.textContent = `旅のアルバム（${list.length}枚）`;
  albumGrid.innerHTML = "";
  albumEmpty.classList.toggle("hidden", list.length > 0);
  albumEmpty.textContent = `まだ写真がありません。${radiusText(c)}以内に行って「現地にいるか確認する」を押すと、写真を追加できます。`;
  for (const record of list) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "album-thumb";
    const isCover = c.coverId === record.id;
    button.setAttribute("aria-label", `${formatDateTime(record.takenAt)}の写真${isCover ? "（カードの絵）" : ""}`);
    const img = document.createElement("img");
    img.alt = "";
    img.src = await getPhotoUrlById(record.id);
    button.appendChild(img);
    if (isCover) {
      const mark = document.createElement("span");
      mark.className = "album-cover-mark";
      mark.textContent = "カードの絵";
      button.appendChild(mark);
    }
    button.addEventListener("click", () => openViewer(record));
    albumGrid.appendChild(button);
  }
}

function updateShootButton(key) {
  const can = isCheckedIn(key);
  photoLabel.classList.toggle("hidden", !can);
}

function openCardDialog(key, opener) {
  const c = collection[key];
  if (!c) return;
  dialogKey = key;
  if (opener) dialogOpener = opener;
  dialogTitle.textContent = entryTitle(c);
  renderDialogInfo(c);
  renderDialogCard(c);
  closeViewer();
  updateShootButton(key);
  setStatus(isCheckedIn(key)
    ? "現地にいることを確認済みです。写真をどんどん追加しよう！"
    : `この場所の近く（${radiusText(c)}以内）に行くと、写真をアルバムに追加できます。`);
  renderAlbum(key);
  dialog.classList.remove("hidden");
  dialogClose.focus();
}

function closeCardDialog() {
  dialog.classList.add("hidden");
  dialogKey = null;
  viewerRecord = null;
  if (dialogOpener && document.body.contains(dialogOpener)) dialogOpener.focus();
}

async function checkIn() {
  const c = collection[dialogKey];
  if (!c) return;
  checkinButton.disabled = true;
  setStatus("現在地を確認しています…");
  try {
    const pos = await getPositionForCheckin();
    const km = distanceKm(pos.lat, pos.lng, c.lat, c.lng);
    const kmText = km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
    const testNote = pos.test ? "（テスト用の現在地で確認）" : "";
    if (km <= CHECKIN_RADIUS_KM[c.type]) {
      checkin = { key: dialogKey, at: Date.now() };
      updateShootButton(dialogKey);
      setStatus(`現地に到着！（${kmText}）写真をアルバムに追加しよう${testNote}`, "ok");
    } else {
      setStatus(`まだ遠いみたい（約${kmText}はなれています）。現地に行ってからもう一度押してね${testNote}`, "ng");
    }
  } catch (e) {
    setStatus(e.message, "ng");
  } finally {
    checkinButton.disabled = false;
  }
}

// 写真を追加する（複数枚まとめて選んでもOK）
async function onPhotoChosen() {
  const files = [...(photoInput.files || [])];
  photoInput.value = "";
  const key = dialogKey;
  if (!files.length || !key) return;
  if (!isCheckedIn(key)) {
    setStatus("現地確認の有効期限が切れました。もう一度「現地にいるか確認する」を押してください", "ng");
    updateShootButton(key);
    return;
  }
  const images = files.filter((f) => f.type.startsWith("image/"));
  if (!images.length) {
    setStatus("画像のファイルを選んでください", "ng");
    return;
  }
  setStatus(`写真を保存しています…（${images.length}枚）`);
  try {
    // ブラウザがデータを勝手に消さないようにお願いする（対応しているブラウザだけ）
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const c = collection[key];
    for (const file of images) {
      const blob = await shrinkPhoto(file);
      const takenAt = new Date().toISOString();
      const id = await albumAdd({ key, blob, takenAt, memo: "" });
      c.photoCount = (c.photoCount || 0) + 1;
      c.photoAt = takenAt;
      if (c.coverId == null) c.coverId = id; // 最初の写真はカードの絵にする
    }
    saveCollection(collection);
    renderDialogInfo(c);
    renderDialogCard(c);
    await renderAlbum(key);
    setStatus(`アルバムに${images.length}枚追加しました！`, "ok");
    refreshCollectionIfOpen();
  } catch (e) {
    console.error(e);
    setStatus(`写真を保存できませんでした（${e.message}）`, "ng");
  }
}

// ----- 写真を1枚大きく見る -----
async function openViewer(record) {
  viewerRecord = record;
  const c = collection[dialogKey];
  viewerImg.src = await getPhotoUrlById(record.id);
  viewerImg.alt = `${c.name}で撮った写真`;
  viewerDate.textContent = `${formatDateTime(record.takenAt)}に撮影`;
  viewerMemo.value = record.memo || "";
  const isCover = c.coverId === record.id;
  viewerCover.classList.toggle("hidden", !isCover);
  setCoverButton.classList.toggle("hidden", isCover);
  confirmDelete.classList.add("hidden");
  albumSection.classList.add("hidden");
  viewer.classList.remove("hidden");
  closeViewerButton.focus();
}

function closeViewer() {
  viewer.classList.add("hidden");
  albumSection.classList.remove("hidden");
  viewerRecord = null;
}

async function saveMemo() {
  if (!viewerRecord) return;
  viewerRecord.memo = viewerMemo.value.slice(0, 200);
  try {
    await albumPut(viewerRecord);
    setStatus("メモを保存しました", "ok");
  } catch (e) {
    setStatus("メモを保存できませんでした", "ng");
  }
}

async function setCover() {
  if (!viewerRecord) return;
  const c = collection[dialogKey];
  c.coverId = viewerRecord.id;
  saveCollection(collection);
  renderDialogCard(c);
  viewerCover.classList.remove("hidden");
  setCoverButton.classList.add("hidden");
  setStatus("この写真をカードの絵にしました", "ok");
  renderAlbum(dialogKey);
  refreshCollectionIfOpen();
}

async function deleteViewerPhoto() {
  if (!viewerRecord) return;
  const key = dialogKey;
  const c = collection[key];
  const id = viewerRecord.id;
  try {
    await albumDelete(id);
  } catch (e) {
    console.error(e);
    setStatus("写真を消せませんでした", "ng");
    return;
  }
  forgetPhotoUrl(id);
  const rest = await albumList(key).catch(() => []);
  c.photoCount = rest.length;
  c.photoAt = rest.length ? rest[rest.length - 1].takenAt : null;
  // カードの絵だった写真を消したら、いちばん新しい写真を代わりにする
  if (c.coverId === id) c.coverId = rest.length ? rest[rest.length - 1].id : null;
  saveCollection(collection);
  closeViewer();
  renderDialogInfo(c);
  renderDialogCard(c);
  await renderAlbum(key);
  setStatus("写真を消しました");
  refreshCollectionIfOpen();
}

function refreshCollectionIfOpen() {
  if (!collectionView.classList.contains("hidden")) renderCollection();
}

tabGacha.addEventListener("click", () => showTab("gacha"));
tabCollection.addEventListener("click", () => showTab("collection"));
collectionFilter.addEventListener("change", renderCollection);
checkinButton.addEventListener("click", checkIn);
photoInput.addEventListener("change", onPhotoChosen);
saveMemoButton.addEventListener("click", saveMemo);
setCoverButton.addEventListener("click", setCover);
deleteViewerButton.addEventListener("click", () => confirmDelete.classList.remove("hidden"));
confirmDeleteNo.addEventListener("click", () => confirmDelete.classList.add("hidden"));
confirmDeleteYes.addEventListener("click", deleteViewerPhoto);
closeViewerButton.addEventListener("click", closeViewer);
dialogClose.addEventListener("click", closeCardDialog);
dialog.addEventListener("click", (e) => { if (e.target === dialog) closeCardDialog(); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || dialog.classList.contains("hidden")) return;
  if (!viewer.classList.contains("hidden")) closeViewer();
  else closeCardDialog();
});

updateCollectionCount();
migrateOldPhotos();

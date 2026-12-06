// ===== 近場ガチャ用：Wikipedia と OpenStreetMap から周辺の場所を集める =====
// どちらも無料・APIキー不要。サーバーに負担をかけないよう、結果は script.js 側でキャッシュする。

// Wikipedia の記事名から、観光地らしいものだけを残すためのルール
// ① 観光地ではなさそうなキーワードを含むものは外す
const NEARBY_EXCLUDE = /(駅|線$|鉄道|道路|国道|県道|府道|インターチェンジ|ジャンクション|出入口|交差点|トンネル|学校|高校|幼稚園|保育園|大学|病院|郵便局|役所|役場|警察署|消防署|交通局|営業所|駐屯地|団地|マンション|テラス|ビル$|ホテル|株式会社|工業|工場|変電所|浄水場|処理場|丁目|事務所|支店|連盟|協会|の戦い|事件|大会|図書館|町$|村$|市$|区$|郡$|川$)/;
// ② 観光地によくある言葉を含むものだけを残す（寺・神社・公園・博物館・史跡など）
const NEARBY_INCLUDE = /(寺|神社|社$|宮|院$|城|公園|庭園|園$|池$|滝|山$|峠|峡|渓|湖|浜|岬|島$|温泉|館|美術|博物|資料|記念|展望|タワー|ミュージアム|跡|古墳|遺跡|住宅|文庫|酒造|商店街|空港|橋$|塔|堂$)/;

// OpenStreetMap のタグを日本語の種類名にする（上から順に判定）
const OSM_CATEGORIES = [
  { test: (t) => t.tourism === "museum", label: "博物館・資料館" },
  { test: (t) => t.tourism === "gallery", label: "美術館・ギャラリー" },
  { test: (t) => t.tourism === "theme_park", label: "テーマパーク" },
  { test: (t) => t.tourism === "zoo", label: "動物園" },
  { test: (t) => t.tourism === "aquarium", label: "水族館" },
  { test: (t) => t.tourism === "viewpoint", label: "展望スポット" },
  { test: (t) => t.historic === "castle", label: "城・城跡" },
  { test: (t) => !!t.historic, label: "史跡" },
  { test: (t) => t.natural === "hot_spring", label: "温泉" },
  { test: (t) => t.leisure === "garden", label: "庭園" },
  { test: (t) => t.leisure === "park", label: "公園" },
  { test: (t) => t.amenity === "place_of_worship", label: "寺社" },
  { test: (t) => t.tourism === "attraction", label: "観光名所" },
];

function osmCategory(tags) {
  const found = OSM_CATEGORIES.find((c) => c.test(tags));
  return found ? found.label : "スポット";
}

// タイムアウト付きの fetch（つながらないときに待たされ続けないように）
async function fetchJson(url, options = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`${url} → ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// ----- Wikipedia：座標の周辺にある記事を探す（半径は最大10km） -----
async function fetchWikipediaPlaces(lat, lng, radiusKm) {
  const params = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lng}`,
    gsradius: String(Math.min(radiusKm * 1000, 10000)),
    gslimit: "100",
    gsnamespace: "0",
    format: "json",
    origin: "*", // ブラウザから呼ぶために必要
  });
  const data = await fetchJson(`https://ja.wikipedia.org/w/api.php?${params}`);
  const list = (data.query && data.query.geosearch) || [];
  // 「妙宣寺 (伊丹市)」のような記事名は、かっこの前だけで判定・表示する
  const baseName = (title) => title.replace(/\s*\(.*\)$/, "");
  return list
    .filter((p) => !NEARBY_EXCLUDE.test(baseName(p.title)) && NEARBY_INCLUDE.test(baseName(p.title)))
    .map((p) => ({
      name: baseName(p.title),
      lat: p.lat,
      lng: p.lon,
      category: "名所・施設",
      wikiTitle: p.title,
      osmUrl: null,
      sources: ["Wikipedia"],
    }));
}

// ----- OpenStreetMap（Overpass API）：種類を指定して周辺の場所を探す -----
async function fetchOsmPlaces(lat, lng, radiusKm) {
  const r = Math.round(radiusKm * 1000);
  const around = `(around:${r},${lat},${lng})`;
  // 公園・寺社・史跡は数が多いので、Wikidata に登録されている有名なものだけにする
  const query = `
    [out:json][timeout:25];
    (
      nwr${around}[tourism~"^(attraction|viewpoint|museum|gallery|theme_park|zoo|aquarium)$"][name];
      nwr${around}[historic=castle][name];
      nwr${around}[historic][name][wikidata];
      nwr${around}[leisure~"^(park|garden)$"][name][wikidata];
      nwr${around}[amenity=place_of_worship][name][wikidata];
      nwr${around}[natural=hot_spring][name];
    );
    out center tags 300;`;
  // メインのサーバーが混んでいるときは、予備のサーバーに切り替える
  const servers = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  let data = null;
  let lastError = null;
  for (const url of servers) {
    try {
      data = await fetchJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
      }, 30000);
      break;
    } catch (e) {
      lastError = e;
    }
  }
  if (!data) throw lastError;

  return (data.elements || [])
    .map((el) => {
      const tags = el.tags || {};
      const pos = el.center || el; // way / relation は中心座標が center に入る
      const wiki = tags.wikipedia || "";
      return {
        name: tags["name:ja"] || tags.name,
        lat: pos.lat,
        lng: pos.lon,
        category: osmCategory(tags),
        wikiTitle: wiki.startsWith("ja:") ? wiki.slice(3) : null,
        osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
        sources: ["OpenStreetMap"],
      };
    })
    .filter((p) => p.name && typeof p.lat === "number" && typeof p.lng === "number");
}

// ----- 2つの結果をまとめる（同じ場所は1つにする） -----
function mergePlaces(osmPlaces, wikiPlaces) {
  const merged = [...osmPlaces];
  for (const w of wikiPlaces) {
    const same = merged.find((o) =>
      o.wikiTitle === w.wikiTitle ||
      o.name === w.name ||
      (distanceKm(o.lat, o.lng, w.lat, w.lng) < 0.3 && (o.name.includes(w.name) || w.name.includes(o.name)))
    );
    if (same) {
      if (!same.sources.includes("Wikipedia")) same.sources.push("Wikipedia");
      if (!same.wikiTitle) same.wikiTitle = w.wikiTitle;
    } else {
      merged.push(w);
    }
  }
  // OpenStreetMap 側の中でも同じ名前が重なることがあるので、名前で重複を消す
  const seen = new Set();
  return merged.filter((p) => (seen.has(p.name) ? false : seen.add(p.name)));
}

// 周辺の場所を両方から集める。片方が失敗しても、もう片方の結果で続ける
async function fetchNearbyPlaces(lat, lng, radiusKm) {
  const [osm, wiki] = await Promise.allSettled([
    fetchOsmPlaces(lat, lng, radiusKm),
    fetchWikipediaPlaces(lat, lng, radiusKm),
  ]);
  if (osm.status === "rejected") console.error(osm.reason);
  if (wiki.status === "rejected") console.error(wiki.reason);
  if (osm.status === "rejected" && wiki.status === "rejected") {
    throw new Error("Wikipedia と OpenStreetMap の両方につながりませんでした");
  }
  const places = mergePlaces(
    osm.status === "fulfilled" ? osm.value : [],
    wiki.status === "fulfilled" ? wiki.value : []
  );
  return {
    places,
    failed: [osm.status === "rejected" ? "OpenStreetMap" : null, wiki.status === "rejected" ? "Wikipedia" : null]
      .filter(Boolean),
  };
}

// ----- Wikipedia：記事の冒頭の説明文を取る -----
async function fetchWikiSummary(title) {
  const data = await fetchJson(
    "https://ja.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title)
  );
  return {
    extract: data.extract || "",
    url: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) ||
      "https://ja.wikipedia.org/wiki/" + encodeURIComponent(title),
  };
}

// ----- Wikipedia：記事の閲覧数（直近60日の合計）をまとめて取る -----
// 1回に50件まで。戻り値は { 記事名: 閲覧数 }
async function fetchPageviews(titles) {
  const result = {};
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const params = new URLSearchParams({
      action: "query",
      prop: "pageviews",
      pvipdays: "60",
      redirects: "1",
      titles: batch.join("|"),
      format: "json",
      origin: "*",
    });
    const data = await fetchJson(`https://ja.wikipedia.org/w/api.php?${params}`);
    const query = data.query || {};
    // 記事名の書き換え（表記ゆれ・転送）を元の名前に戻せるようにしておく
    const back = {};
    (query.normalized || []).forEach((n) => { back[n.to] = n.from; });
    (query.redirects || []).forEach((r) => { back[r.to] = back[r.from] || r.from; });
    Object.values(query.pages || {}).forEach((page) => {
      const total = Object.values(page.pageviews || {}).reduce((sum, v) => sum + (v || 0), 0);
      result[back[page.title] || page.title] = total;
    });
  }
  return result;
}

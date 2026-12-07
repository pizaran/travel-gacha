// ===== 行き先データ =====
// budget: 1 = 〜1万円, 2 = 1〜3万円, 3 = 3万円〜（大阪出発・1人あたりのざっくりした目安）
// stay: "day" = 日帰り向き, "stay" = 泊まり向き, "both" = どちらでもOK
const destinations = [
  // 近畿
  { name: "京都・嵐山", pref: "京都府", area: "近畿", budget: 1, stay: "day",
    comment: "竹林の道と渡月橋。電車ですぐ行ける定番スポット。", spots: ["竹林の小径", "渡月橋", "天龍寺"] },
  { name: "奈良公園", pref: "奈良県", area: "近畿", budget: 1, stay: "day",
    comment: "鹿と大仏に会いに行こう。", spots: ["東大寺", "春日大社", "ならまち"] },
  { name: "神戸", pref: "兵庫県", area: "近畿", budget: 1, stay: "day",
    comment: "港町の夜景と食べ歩きが楽しい。", spots: ["北野異人館街", "南京町", "メリケンパーク"] },
  { name: "姫路", pref: "兵庫県", area: "近畿", budget: 1, stay: "day",
    comment: "白くて美しい姫路城は一度は見ておきたい。", spots: ["姫路城", "好古園"] },
  { name: "近江八幡・琵琶湖", pref: "滋賀県", area: "近畿", budget: 1, stay: "day",
    comment: "水郷の町並みと日本一大きな湖。", spots: ["八幡堀", "琵琶湖", "ラコリーナ近江八幡"] },
  { name: "有馬温泉", pref: "兵庫県", area: "近畿", budget: 2, stay: "both",
    comment: "大阪から近い名湯。日帰り入浴もできる。", spots: ["金の湯", "銀の湯", "湯本坂"] },
  { name: "白浜", pref: "和歌山県", area: "近畿", budget: 2, stay: "both",
    comment: "白い砂浜とパンダと温泉。", spots: ["白良浜", "アドベンチャーワールド", "三段壁"] },
  { name: "伊勢", pref: "三重県", area: "近畿", budget: 2, stay: "both",
    comment: "お伊勢参りとおかげ横丁の食べ歩き。", spots: ["伊勢神宮", "おかげ横丁", "夫婦岩"] },
  { name: "天橋立", pref: "京都府", area: "近畿", budget: 2, stay: "both",
    comment: "股のぞきで見る日本三景。", spots: ["天橋立ビューランド", "伊根の舟屋"] },
  { name: "高野山", pref: "和歌山県", area: "近畿", budget: 2, stay: "both",
    comment: "山の上の宗教都市。宿坊に泊まる体験も。", spots: ["奥之院", "壇上伽藍", "金剛峯寺"] },
  { name: "城崎温泉", pref: "兵庫県", area: "近畿", budget: 2, stay: "stay",
    comment: "浴衣で外湯めぐり。冬はカニも。", spots: ["外湯めぐり", "城崎ロープウェイ"] },
  { name: "USJ", pref: "大阪府", area: "近畿", budget: 2, stay: "day",
    comment: "1日中遊び尽くそう。", spots: ["スーパー・ニンテンドー・ワールド", "ハリー・ポッターエリア", "ミニオン・パーク"] },

    { name: "大阪城", pref: "大阪府", area: "近畿", budget: 1, stay: "day",
    comment: "天守閣と広い公園。ふらっと行ける近場の定番。", spots: ["大阪城天守閣", "西の丸庭園", "ミライザ大阪城"] },
  { name: "道頓堀・なんば", pref: "大阪府", area: "近畿", budget: 1, stay: "day",
    comment: "グリコの看板の前で、たこ焼き食べ歩き。", spots: ["道頓堀", "黒門市場", "なんばグランド花月"] },
  { name: "万博記念公園", pref: "大阪府", area: "近畿", budget: 1, stay: "day",
    comment: "太陽の塔と広い芝生でのんびり。", spots: ["太陽の塔", "EXPOCITY", "日本庭園"] },
  { name: "箕面大滝", pref: "大阪府", area: "近畿", budget: 1, stay: "day",
    comment: "山道を歩いて滝へ。秋の紅葉ともみじの天ぷらが名物。", spots: ["箕面大滝", "滝道", "もみじの天ぷら"] },
  { name: "伊丹スカイパーク", pref: "兵庫県", area: "近畿", budget: 1, stay: "day",
    comment: "目の前で飛行機が離着陸する迫力の公園。", spots: ["展望デッキ", "滑走路沿いの遊歩道"] },
  { name: "宝塚", pref: "兵庫県", area: "近畿", budget: 1, stay: "day",
    comment: "歌劇と手塚治虫の街。", spots: ["宝塚大劇場", "手塚治虫記念館", "花のみち"] },
  { name: "京都・清水寺と祇園", pref: "京都府", area: "近畿", budget: 1, stay: "day",
    comment: "清水の舞台から、祇園の町並みまで歩こう。", spots: ["清水寺", "二年坂・三年坂", "祇園・花見小路"] },
  { name: "伏見稲荷", pref: "京都府", area: "近畿", budget: 1, stay: "day",
    comment: "どこまでも続く千本鳥居。", spots: ["千本鳥居", "稲荷山", "参道の食べ歩き"] },
  { name: "宇治", pref: "京都府", area: "近畿", budget: 1, stay: "day",
    comment: "10円玉の平等院と抹茶スイーツ。", spots: ["平等院", "宇治橋", "抹茶スイーツ"] },
  { name: "明石", pref: "兵庫県", area: "近畿", budget: 1, stay: "day",
    comment: "明石焼きと海峡の大橋。", spots: ["明石海峡大橋", "魚の棚商店街", "明石焼き"] },
  { name: "和歌山城", pref: "和歌山県", area: "近畿", budget: 1, stay: "day",
    comment: "お城と和歌山ラーメン。", spots: ["和歌山城", "和歌山ラーメン", "和歌山マリーナシティ"] },
  { name: "淡路島", pref: "兵庫県", area: "近畿", budget: 2, stay: "both",
    comment: "橋を渡ってドライブ。玉ねぎと海の島。", spots: ["明石海峡大橋", "淡路夢舞台", "ニジゲンノモリ"] },
  { name: "吉野山", pref: "奈良県", area: "近畿", budget: 2, stay: "both",
    comment: "春は山全体が桜色に。", spots: ["金峯山寺", "吉野の千本桜", "柿の葉寿司"] },
  { name: "竹田城跡", pref: "兵庫県", area: "近畿", budget: 2, stay: "both",
    comment: "雲海に浮かぶ「天空の城」。", spots: ["竹田城跡", "立雲峡（雲海の展望地）"] },
  { name: "長島", pref: "三重県", area: "近畿", budget: 2, stay: "both",
    comment: "絶叫マシンとアウトレットと温泉。", spots: ["ナガシマスパーランド", "ジャズドリーム長島", "なばなの里"] },

// 中部・北陸
  { name: "名古屋", pref: "愛知県", area: "中部", budget: 2, stay: "both",
    comment: "名古屋めしを食べ尽くす旅。", spots: ["名古屋城", "大須商店街", "レゴランド"] },
  { name: "金沢", pref: "石川県", area: "中部", budget: 2, stay: "stay",
    comment: "古い町並みと海鮮の街。", spots: ["兼六園", "ひがし茶屋街", "近江町市場"] },
  { name: "飛騨高山", pref: "岐阜県", area: "中部", budget: 2, stay: "stay",
    comment: "小京都の町並みと飛騨牛。", spots: ["古い町並", "宮川朝市", "飛騨牛にぎり"] },
  { name: "白川郷", pref: "岐阜県", area: "中部", budget: 2, stay: "stay",
    comment: "合掌造りの集落は冬の雪景色が特に人気。", spots: ["荻町集落", "城山天守閣展望台"] },
  { name: "富士山・河口湖", pref: "山梨県", area: "中部", budget: 3, stay: "stay",
    comment: "湖越しの富士山を見に行こう。", spots: ["河口湖", "新倉山浅間公園", "富士急ハイランド"] },

    { name: "福井・恐竜博物館", pref: "福井県", area: "中部", budget: 2, stay: "both",
    comment: "本物の化石と動く恐竜に会える。", spots: ["福井県立恐竜博物館", "東尋坊", "永平寺"] },
  { name: "松本", pref: "長野県", area: "中部", budget: 2, stay: "stay",
    comment: "黒いお城と山の景色。", spots: ["松本城", "中町通り", "信州そば"] },
  { name: "上高地", pref: "長野県", area: "中部", budget: 3, stay: "stay",
    comment: "北アルプスのふもとで自然散策。", spots: ["河童橋", "大正池", "明神池"] },
  { name: "立山黒部", pref: "富山県", area: "中部", budget: 3, stay: "stay",
    comment: "春は雪の大谷、夏は巨大ダム。", spots: ["黒部ダム", "室堂", "雪の大谷"] },
  { name: "熱海", pref: "静岡県", area: "中部", budget: 3, stay: "stay",
    comment: "海の見える温泉街でのんびり。", spots: ["熱海サンビーチ", "熱海城", "来宮神社"] },

// 中国・四国
  { name: "倉敷・岡山", pref: "岡山県", area: "中国・四国", budget: 2, stay: "both",
    comment: "白壁の美観地区をのんびり散歩。", spots: ["倉敷美観地区", "後楽園", "岡山城"] },
  { name: "香川うどん巡り", pref: "香川県", area: "中国・四国", budget: 2, stay: "both",
    comment: "何杯食べられるか挑戦しよう。", spots: ["うどん店はしご", "金刀比羅宮", "父母ヶ浜"] },
  { name: "直島", pref: "香川県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "島全体がアートの島。", spots: ["地中美術館", "黄かぼちゃ", "ベネッセハウス"] },
  { name: "広島・宮島", pref: "広島県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "海に浮かぶ鳥居とお好み焼き。", spots: ["厳島神社", "原爆ドーム", "お好み村"] },
  { name: "道後温泉", pref: "愛媛県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "日本最古級といわれる温泉街。", spots: ["道後温泉本館", "松山城", "坊っちゃん列車"] },
  { name: "鳥取砂丘", pref: "鳥取県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "日本とは思えない砂の景色。", spots: ["鳥取砂丘", "砂の美術館", "浦富海岸"] },

    { name: "鳴門", pref: "徳島県", area: "中国・四国", budget: 2, stay: "both",
    comment: "船の上から渦潮を見よう。", spots: ["鳴門の渦潮", "大塚国際美術館", "渦の道"] },
  { name: "尾道", pref: "広島県", area: "中国・四国", budget: 2, stay: "both",
    comment: "坂と猫の町。しまなみ海道の入口。", spots: ["千光寺", "猫の細道", "しまなみ海道"] },
  { name: "出雲大社", pref: "島根県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "縁結びの神様と出雲そば。", spots: ["出雲大社", "稲佐の浜", "出雲そば"] },
  { name: "祖谷・大歩危", pref: "徳島県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "スリル満点のかずら橋と渓谷。", spots: ["祖谷のかずら橋", "大歩危峡の遊覧船"] },
  { name: "高知", pref: "高知県", area: "中国・四国", budget: 2, stay: "stay",
    comment: "カツオのたたきと桂浜。", spots: ["桂浜", "ひろめ市場", "高知城"] },

// 関東
  { name: "東京", pref: "東京都", area: "関東", budget: 3, stay: "stay",
    comment: "定番から最新スポットまでなんでもある。", spots: ["浅草", "渋谷", "東京タワー"] },
  { name: "鎌倉", pref: "神奈川県", area: "関東", budget: 3, stay: "stay",
    comment: "古都と海を一度に楽しめる。", spots: ["鶴岡八幡宮", "鎌倉大仏", "江ノ島"] },
  { name: "日光", pref: "栃木県", area: "関東", budget: 3, stay: "stay",
    comment: "豪華な東照宮と自然の絶景。", spots: ["日光東照宮", "華厳の滝", "中禅寺湖"] },

    { name: "横浜", pref: "神奈川県", area: "関東", budget: 3, stay: "stay",
    comment: "港の夜景と中華街。", spots: ["みなとみらい", "横浜中華街", "赤レンガ倉庫"] },
  { name: "箱根", pref: "神奈川県", area: "関東", budget: 3, stay: "stay",
    comment: "温泉と大涌谷の黒たまご。", spots: ["大涌谷", "芦ノ湖", "箱根湯本"] },
  { name: "軽井沢", pref: "長野県", area: "関東", budget: 3, stay: "stay",
    comment: "涼しい高原の避暑地とアウトレット。", spots: ["旧軽井沢銀座", "軽井沢・プリンスショッピングプラザ", "白糸の滝"] },

// 九州・沖縄
  { name: "福岡", pref: "福岡県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "屋台でラーメンと明太子。", spots: ["中洲の屋台", "太宰府天満宮", "博多駅周辺"] },
  { name: "別府", pref: "大分県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "湯けむりの街で地獄めぐり。", spots: ["別府地獄めぐり", "鉄輪温泉"] },
  { name: "長崎", pref: "長崎県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "異国情緒あふれる坂の街と夜景。", spots: ["グラバー園", "稲佐山", "中華街"] },
  { name: "沖縄", pref: "沖縄県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "青い海でとにかくのんびり。", spots: ["美ら海水族館", "国際通り", "古宇利島"] },

    { name: "由布院", pref: "大分県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "おしゃれな温泉街と金鱗湖。", spots: ["金鱗湖", "湯の坪街道", "由布岳"] },
  { name: "熊本", pref: "熊本県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "お城と馬刺しと阿蘇の大自然。", spots: ["熊本城", "阿蘇山", "くまモンスクエア"] },
  { name: "鹿児島", pref: "鹿児島県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "目の前に桜島。黒豚としろくま。", spots: ["桜島", "仙巌園", "天文館"] },
  { name: "屋久島", pref: "鹿児島県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "樹齢数千年の杉に会いに行く島。", spots: ["縄文杉", "白谷雲水峡", "ヤクスギランド"] },
  { name: "石垣島", pref: "沖縄県", area: "九州・沖縄", budget: 3, stay: "stay",
    comment: "透き通る海でシュノーケリング。", spots: ["川平湾", "竹富島", "石垣牛"] },

// 北海道・東北
  { name: "札幌・小樽", pref: "北海道", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "海鮮・ラーメン・スイーツの食い倒れ旅。", spots: ["小樽運河", "大通公園", "すすきの"] },
  { name: "仙台・松島", pref: "宮城県", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "牛タンと日本三景の松島。", spots: ["松島", "牛タン通り", "瑞鳳殿"] },
  { name: "函館", pref: "北海道", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "100万ドルの夜景と朝市の海鮮丼。", spots: ["函館山", "函館朝市", "五稜郭"] },
  { name: "富良野・美瑛", pref: "北海道", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "夏はラベンダー畑、冬は一面の雪原。", spots: ["ファーム富田", "青い池", "四季彩の丘"] },
  { name: "青森・弘前", pref: "青森県", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "ねぶたと弘前城の桜、りんご。", spots: ["ねぶたの家 ワ・ラッセ", "弘前城", "奥入瀬渓流"] },
  { name: "角館", pref: "秋田県", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "武家屋敷が残る「みちのくの小京都」。", spots: ["武家屋敷通り", "桧木内川堤の桜", "田沢湖"] },
  { name: "銀山温泉", pref: "山形県", area: "北海道・東北", budget: 3, stay: "stay",
    comment: "ガス灯がともる大正ロマンの温泉街。", spots: ["銀山温泉街", "白銀の滝"] },
];

// ===== 行き先の位置（緯度・経度、だいたいの中心地点） =====
const coords = {
  "京都・嵐山": [35.0094, 135.6668], "奈良公園": [34.6851, 135.8430], "神戸": [34.6901, 135.1955],
  "姫路": [34.8394, 134.6939], "近江八幡・琵琶湖": [35.1283, 136.0977], "有馬温泉": [34.7975, 135.2477],
  "白浜": [33.6781, 135.3481], "伊勢": [34.4550, 136.7256], "天橋立": [35.5697, 135.1914],
  "高野山": [34.2130, 135.5850], "城崎温泉": [35.6251, 134.8070], "USJ": [34.6654, 135.4323],
  "名古屋": [35.1709, 136.8815], "金沢": [36.5613, 136.6562], "飛騨高山": [36.1461, 137.2522],
  "白川郷": [36.2577, 136.9060], "富士山・河口湖": [35.5170, 138.7514], "倉敷・岡山": [34.5953, 133.7717],
  "香川うどん巡り": [34.3428, 134.0466], "直島": [34.4600, 133.9950], "広島・宮島": [34.3853, 132.4553],
  "道後温泉": [33.8520, 132.7863], "鳥取砂丘": [35.5413, 134.2286], "東京": [35.6812, 139.7671],
  "鎌倉": [35.3192, 139.5467], "日光": [36.7580, 139.5986], "福岡": [33.5902, 130.4207],
  "別府": [33.2846, 131.4914], "長崎": [32.7503, 129.8779], "沖縄": [26.2124, 127.6809],
  "札幌・小樽": [43.0687, 141.3508], "仙台・松島": [38.2601, 140.8822],
  "大阪城": [34.6873, 135.5259], "道頓堀・なんば": [34.6687, 135.5013], "万博記念公園": [34.8093, 135.5323],
  "箕面大滝": [34.8536, 135.4716], "伊丹スカイパーク": [34.7870, 135.4280], "宝塚": [34.8090, 135.3400],
  "京都・清水寺と祇園": [34.9949, 135.7850], "伏見稲荷": [34.9671, 135.7727], "宇治": [34.8893, 135.8077],
  "明石": [34.6493, 134.9929], "和歌山城": [34.2272, 135.1713], "淡路島": [34.3600, 134.8400],
  "吉野山": [34.3667, 135.8600], "竹田城跡": [35.3006, 134.8289], "長島": [35.0300, 136.7330],
  "福井・恐竜博物館": [36.0820, 136.5070], "松本": [36.2380, 137.9690], "上高地": [36.2530, 137.6370],
  "立山黒部": [36.5770, 137.6000], "熱海": [35.0960, 139.0730], "鳴門": [34.2380, 134.6400],
  "尾道": [34.4090, 133.2050], "出雲大社": [35.4020, 132.6850], "祖谷・大歩危": [33.8750, 133.7790],
  "高知": [33.5590, 133.5310], "横浜": [35.4540, 139.6380], "箱根": [35.2330, 139.1070],
  "軽井沢": [36.3480, 138.6370], "由布院": [33.2630, 131.3570], "熊本": [32.8030, 130.7080],
  "鹿児島": [31.5840, 130.5420], "屋久島": [30.3580, 130.5280], "石垣島": [24.3400, 124.1560],
  "函館": [41.7690, 140.7290], "富良野・美瑛": [43.5880, 142.4670], "青森・弘前": [40.6030, 140.4640],
  "角館": [39.5960, 140.5620], "銀山温泉": [38.5700, 140.5300],
};

// ===== 2地点間の距離（km）を計算する（ハバーサインの公式） =====
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // 地球の半径（km）
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// ===== 移動手段 =====
// 現在地がないときは大阪（梅田）を出発地として計算する
const OSAKA = { lat: 34.7025, lng: 135.4959 };

// 新幹線を使うのが現実的な行き先と、フェリーで行ける行き先
const shinkansenPlaces = ["名古屋", "金沢", "倉敷・岡山", "広島・宮島", "東京", "鎌倉", "日光",
  "福岡", "別府", "長崎", "仙台・松島", "尾道", "熱海", "横浜", "箱根", "軽井沢", "熊本", "鹿児島",
  "青森・弘前", "角館", "銀山温泉", "函館"];
const ferryPlaces = ["直島", "別府", "札幌・小樽", "屋久島"];
const islandPlaces = ["沖縄", "屋久島", "石垣島"]; // 陸路では行けない場所

// speed: 平均の速さ(km/h)、wait: 待ち時間など(分)、ok: その手段で行けるか
const transports = [
  { key: "walk", label: "徒歩", speed: 4, wait: 0, ok: (d, km) => km <= 5 },
  { key: "bicycle", label: "自転車", speed: 15, wait: 0, ok: (d, km) => km <= 30 },
  { key: "train", label: "電車", speed: 45, wait: 15, ok: (d, km) => !isIsland(d) && km <= 400 },
  { key: "shinkansen", label: "新幹線", speed: 250, wait: 40,
    ok: (d, km) => (shinkansenPlaces.includes(d.name) || !!d.s) && km >= 100 },
  { key: "bus", label: "高速バス", speed: 60, wait: 20, ok: (d, km) => !isIsland(d) && km >= 50 },
  { key: "car", label: "車", speed: 65, wait: 0, ok: (d, km) => !isIsland(d) },
  { key: "motorbike", label: "バイク", speed: 65, wait: 0, ok: (d, km) => !isIsland(d) },
  { key: "plane", label: "飛行機", speed: 700, wait: 150, ok: (d, km) => km >= 400 && !d.noPlane },
  { key: "ferry", label: "フェリー", speed: null, wait: 0, ok: (d, km) => ferryPlaces.includes(d.name) || !!d.ferry },
];

function isIsland(d) {
  return islandPlaces.includes(d.name) || !!d.island;
}

// ===== 追加の行き先（places.js）を、足りない情報を補ってリストに入れる =====
const PREF_AREA = {
  "北海道・東北": ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県"],
  "関東": ["茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県"],
  "中部": ["新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県"],
  "近畿": ["三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県"],
  "中国・四国": ["鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県"],
  "九州・沖縄": ["福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"],
};

function areaOfPref(pref) {
  return Object.keys(PREF_AREA).find((area) => PREF_AREA[area].includes(pref));
}

// 大阪からの直線距離で、予算と日帰り/泊まりのだいたいを決める
function fillDefaults(p) {
  const km = distanceKm(OSAKA.lat, OSAKA.lng, p.lat, p.lng);
  let budget = 3;
  let stay = "stay";
  if (km < 60) { budget = 1; stay = "day"; }
  else if (km < 150) { budget = 2; stay = "both"; }
  else if (km < 300) { budget = 2; stay = "stay"; }
  if (p.island && budget < 3 && km >= 150) budget = 3;
  return { area: areaOfPref(p.pref), budget, stay, ...p };
}

if (typeof EXTRA_PLACES !== "undefined") {
  destinations.push(...EXTRA_PLACES.map(fillDefaults));
}

// 地方は都道府県から決め直す（最初に手で書いた行き先とずれないように。例：軽井沢は長野県なので中部）
destinations.forEach((d) => { d.area = areaOfPref(d.pref); });

// ===== カードに出す観光地名と市町村（spots.js） =====
// 例：「姫路」→ 姫路城（📍 兵庫県姫路市）。位置も、わかる場合はその観光地の位置にする
destinations.forEach((d) => {
  const s = typeof SPOT_INFO !== "undefined" ? SPOT_INFO[d.name] : null;
  if (!s) return;
  d.title = s.title;
  d.muni = s.muni || "";
  d.spotArticle = s.article;
  if (typeof s.lat === "number" && typeof s.lng === "number") {
    d.lat = s.lat;
    d.lng = s.lng;
  }
});

// カードや結果に出す名前（観光地名）
function displayName(d) {
  return d.title || d.name;
}

// ===== 人気度（Wikipedia の閲覧数）から、県ごとのレア度を決める =====
// 同じ県の中で閲覧数が多い順に並べ、上位から C → R → SR → SSR → UR と割り当てる（穴場ほどレア）
const RARITIES = ["C", "R", "SR", "SSR", "UR"];

// 閲覧数の多い順のリストに、順位の割合でレア度を付ける
function assignRarityByViews(list) {
  const sorted = [...list].sort((a, b) => b.views - a.views);
  sorted.forEach((d, i) => {
    d.rarity = RARITIES[Math.floor((i * RARITIES.length) / sorted.length)];
  });
}

destinations.forEach((d) => {
  const p = typeof POPULARITY !== "undefined" ? POPULARITY[d.name] : null;
  d.wiki = p ? p.wiki : null;
  d.views = p ? p.views : 0;
});
Object.values(PREF_AREA).flat().forEach((pref) => {
  assignRarityByViews(destinations.filter((d) => d.pref === pref));
});

// 行き先の緯度・経度（近場ガチャの場所は自分で lat/lng を持っている）
function getLatLng(d) {
  return d.lat != null ? [d.lat, d.lng] : coords[d.name];
}

// 出発地から行き先までの距離（現在地がなければ大阪から）
function getTripDistance(d) {
  const from = userPosition || OSAKA;
  const [lat, lng] = getLatLng(d);
  return distanceKm(from.lat, from.lng, lat, lng);
}

// 道なりの距離の目安（道は直線よりくねっているので1.3倍する）
const ROAD_FACTOR = 1.3;
function roadKm(km) {
  return km * ROAD_FACTOR;
}

// 所要時間の目安（分）。フェリーは半日として扱う
function estimateMinutes(t, km) {
  if (t.speed === null) return 12 * 60;
  return (roadKm(km) / t.speed) * 60 + t.wait;
}

// 選んだ手段（なければ全部）の中で、行ける手段のいちばん短い所要時間（分）
function fastestMinutes(d) {
  const km = getTripDistance(d);
  const selected = getSelectedTransports();
  const usable = (selected.length > 0 ? selected : transports).filter((t) => t.ok(d, km));
  if (usable.length === 0) return null;
  return Math.min(...usable.map((t) => estimateMinutes(t, km)));
}

// 分を「約○時間○分」の文字にする
function formatMinutes(minutes) {
  if (minutes < 60) return `約${Math.max(5, Math.round(minutes / 5) * 5)}分`;
  const rounded = Math.round(minutes / 10) * 10;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m === 0 ? `約${h}時間` : `約${h}時間${m}分`;
}

// 本物の道のりを使える移動手段（新幹線・飛行機・フェリーは道路と関係ないので目安のまま）
const ROAD_BASED = ["walk", "bicycle", "train", "bus", "car", "motorbike"];

// 所要時間を文字にする。real があれば Googleマップの結果を使う
// real = { roadKm: 道のり(km), driveMin: 車での所要時間(分) }
function routeTime(t, km, real) {
  if (t.speed === null) return "約半日〜1晩";
  if (real && (t.key === "car" || t.key === "motorbike")) return formatMinutes(real.driveMin);
  if (real && ROAD_BASED.includes(t.key)) return formatMinutes((real.roadKm / t.speed) * 60 + t.wait);
  return formatMinutes(estimateMinutes(t, km));
}

// ===== Googleマップ（Routes API）で本物の道のりを取得する =====
const API_KEY = (window.APP_CONFIG && window.APP_CONFIG.googleMapsApiKey) || "";

async function fetchRealRoute(from, to) {
  const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": API_KEY,
      "X-Goog-FieldMask": "routes.distanceMeters,routes.duration",
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_UNAWARE", // 渋滞を考えない一番安いプラン
      languageCode: "ja-JP",
    }),
  });
  if (!res.ok) throw new Error(`Routes API error: ${res.status}`);
  const data = await res.json();
  const route = data.routes && data.routes[0];
  if (!route) return null; // 車で行けない場所（沖縄など）
  return {
    roadKm: route.distanceMeters / 1000,
    driveMin: parseInt(route.duration, 10) / 60, // "1234s" → 秒 → 分
  };
}

// 選ばれている移動手段のリスト
function getSelectedTransports() {
  return transports.filter((t) => document.getElementById(`tr-${t.key}`).checked);
}

// ===== 画面の部品を取得 =====
const areaSelect = document.getElementById("area");
const prefSelect = document.getElementById("pref");
const budgetInput = document.getElementById("budget");
const staySelect = document.getElementById("stay");
const spinButton = document.getElementById("spinButton");
const resultBox = document.getElementById("result");
const resultName = document.getElementById("resultName");
const resultDetail = document.getElementById("resultDetail");
const resultInfo = document.getElementById("resultInfo");
const resultComment = document.getElementById("resultComment");
const resultSpots = document.getElementById("resultSpots");
const message = document.getElementById("message");
const locationButton = document.getElementById("locationButton");
const locationStatus = document.getElementById("locationStatus");
const durationHoursInput = document.getElementById("durationHours");
const durationMinutesInput = document.getElementById("durationMinutes");
const transportList = document.getElementById("transportList");
const routeTitle = document.getElementById("routeTitle");
const resultRoutes = document.getElementById("resultRoutes");
const routeNote = document.getElementById("routeNote");
const radiusSelect = document.getElementById("radius");
const spotsTitle = document.getElementById("spotsTitle");
const modeInputs = document.querySelectorAll('input[name="mode"]');

let summaryRequestId = 0; // Wikipedia の説明文の取得でも、古い結果で上書きしないための番号
let nearbyCache = { key: "", places: [], failed: [] }; // 近場ガチャの検索結果（同じ場所・範囲なら使い回す）

function getMode() {
  return document.querySelector('input[name="mode"]:checked').value;
}

// ガチャの種類に合わせて、使う入力欄を切り替える
// ===== 拡張パック（ジャンル別） =====
// 通常パックは絞り込みの条件に合う行き先から、拡張パックはそのジャンル（genres.js）の行き先だけから引く
const EXPANSION_PACKS = Object.entries(typeof GENRES !== "undefined" ? GENRES : {}).map(([id, g]) => ({
  id,
  name: `${g.name}拡張パック`,
  genre: g.name,
  places: new Set(g.places),
}));

// ジャンルの中で閲覧数が少ない（穴場）ほどレアにする。元の行き先は変えずにコピーで持つ
const expansionCache = {};
function expansionPlaces(exp) {
  if (!expansionCache[exp.id]) {
    const list = destinations.filter((d) => exp.places.has(d.name)).map((d) => ({ ...d }));
    assignRarityByViews(list);
    expansionCache[exp.id] = list;
  }
  return expansionCache[exp.id];
}

function getPackType() {
  const checked = document.querySelector('input[name="packType"]:checked');
  return checked ? checked.value : "normal";
}

function currentExpansion() {
  return getMode() === "curated" ? EXPANSION_PACKS.find((p) => p.id === getPackType()) || null : null;
}

function currentPackName() {
  if (getMode() === "nearby") return "近場パック";
  const exp = currentExpansion();
  return exp ? exp.name : "通常パック";
}

function renderPackTypes() {
  const list = document.getElementById("packTypeList");
  const chip = (value, label, checked) =>
    `<label class="chip"><input type="radio" name="packType" value="${value}"${checked ? " checked" : ""}><span>${label}</span></label>`;
  list.innerHTML = chip("normal", "通常パック", true) + EXPANSION_PACKS.map((p) => {
    const n = expansionPlaces(p).length;
    return chip(p.id, `${p.name}（${n}か所）`, false);
  }).join("");
  list.querySelectorAll("input").forEach((input) => input.addEventListener("change", updateModeUI));
}

function updateModeUI() {
  const nearby = getMode() === "nearby";
  const exp = currentExpansion();
  document.querySelectorAll(".curated-only").forEach((el) => el.classList.toggle("hidden", nearby));
  document.querySelectorAll(".nearby-only").forEach((el) => el.classList.toggle("hidden", !nearby));
  // 拡張パックのときは、絞り込みの条件を使わないので隠す
  document.querySelectorAll(".normal-filter").forEach((el) => {
    if (exp) el.classList.add("hidden");
    else if (!(nearby && el.classList.contains("curated-only"))) el.classList.remove("hidden");
  });
  const note = document.getElementById("expansionNote");
  note.classList.toggle("hidden", !exp);
  note.textContent = exp ? `全国の${exp.genre}だけが出るパックです（絞り込みの条件は使いません）。レア度は${exp.genre}の中での穴場度で、持っているカードより高いレア度が出たらレア度UP！` : "";
  packButton.textContent = `🎁 ${currentPackName()}を開ける（5枚）`;
  message.textContent = "";
}

let routeRequestId = 0; // 連続でガチャを回したとき、古い結果で上書きしないための番号

// 移動手段のチェックボックスを作る
transportList.innerHTML = transports.map((t) =>
  `<label class="chip"><input type="checkbox" id="tr-${t.key}"><span>${t.label}</span></label>`
).join("");

let userPosition = null; // 現在地 { lat, lng }

const budgetLabels = { 1: "〜1万円", 2: "1〜3万円", 3: "3万円〜" };
const stayLabels = { day: "日帰り向き", stay: "泊まり向き", both: "日帰り・泊まりどちらも" };

let lastResult = null; // 同じ行き先が2回連続で出ないようにする

// ===== 入力された予算・所要時間を読み取る =====
// 空欄なら null（指定なし）。マイナスや数字でないものは間違いとして扱う
function readNumber(input) {
  const text = input.value.trim();
  if (text === "") return null;
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0) return NaN;
  return value;
}

// 予算の上限（円）
function getMaxBudget() {
  return readNumber(budgetInput);
}

// 所要時間の上限（分）。時間と分の両方が空欄なら null
function getMaxMinutes() {
  const h = readNumber(durationHoursInput);
  const m = readNumber(durationMinutesInput);
  if (h === null && m === null) return null;
  if (Number.isNaN(h) || Number.isNaN(m)) return NaN;
  return (h || 0) * 60 + (m || 0);
}

// 入力が正しいか確認して、間違っていればメッセージを返す
function validateInputs() {
  const budgetBad = Number.isNaN(getMaxBudget());
  const minutes = getMaxMinutes();
  const durationBad = Number.isNaN(minutes);
  budgetInput.classList.toggle("input-error", budgetBad);
  durationHoursInput.classList.toggle("input-error", durationBad);
  durationMinutesInput.classList.toggle("input-error", durationBad);
  if (budgetBad) return "予算は0以上の数字で入力してください（例：20000）";
  if (durationBad) return "所要時間は0以上の数字で入力してください（例：2時間30分）";
  if (minutes === 0) return "所要時間は1分以上にしてください";
  return null;
}

// 予算の段階（1: 〜1万円, 2: 1〜3万円, 3: 3万円〜）の最低額。入力した上限より安く始まるものを残す
const BUDGET_MIN = { 1: 0, 2: 10000, 3: 30000 };

// ===== 条件に合う行き先だけを取り出す =====
function getCandidates() {
  const maxMinutes = getMaxMinutes();
  // 選んだ移動手段のどれか1つで行けて、所要時間が上限以内ならOK
  const durationOk = (d) => {
    const minutes = fastestMinutes(d);
    return minutes !== null && (maxMinutes === null || minutes <= maxMinutes);
  };

  if (getMode() === "nearby") {
    return nearbyCache.places.filter(durationOk);
  }

  const exp = currentExpansion();
  if (exp) return expansionPlaces(exp);

  const area = areaSelect.value;
  const pref = prefSelect.value;
  const maxBudget = getMaxBudget();
  const stay = staySelect.value;

  return destinations.filter((d) => {
    const areaOk = area === "all" || d.area === area;
    const prefOk = pref === "all" || d.pref === pref;
    const budgetOk = maxBudget === null || BUDGET_MIN[d.budget] < maxBudget || (d.budget === 1 && maxBudget >= 0);
    const stayOk = stay === "all" || d.stay === stay || d.stay === "both";
    return areaOk && prefOk && budgetOk && stayOk && durationOk(d);
  });
}

// ===== テスト用の現在地 =====
// null 以外にすると、本物の位置情報の代わりにこの場所を現在地として使う
// 本物の現在地に戻すときは TEST_LOCATION = null; にする
const TEST_LOCATION = null;
// テストするときの例：const TEST_LOCATION = { name: "北伊丹駅（テスト）", lat: 34.8014, lng: 135.4193 };

// ===== 現在地を取得する =====
function useCurrentLocation() {
  if (TEST_LOCATION) {
    userPosition = { lat: TEST_LOCATION.lat, lng: TEST_LOCATION.lng };
    locationButton.textContent = "📍 現在地を更新";
    locationStatus.textContent = `${TEST_LOCATION.name}を現在地にしています`;
    return;
  }

  if (!navigator.geolocation) {
    locationStatus.textContent = "このブラウザでは現在地を使えません";
    return;
  }

  locationButton.disabled = true;
  locationStatus.textContent = "現在地を取得しています…";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userPosition = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      locationButton.disabled = false;
      locationButton.textContent = "📍 現在地を更新";
      locationStatus.textContent = "現在地を取得しました。現在地からの時間で計算します";
    },
    (err) => {
      locationButton.disabled = false;
      if (err.code === err.PERMISSION_DENIED) {
        locationStatus.textContent = "位置情報の利用が許可されませんでした（ブラウザの設定で許可できます）";
      } else {
        locationStatus.textContent = "現在地を取得できませんでした。もう一度試してください";
      }
    },
    { timeout: 10000 }
  );
}

// ===== 配列からランダムに1つ選ぶ =====
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// ===== 結果を表示する =====
function showResult(d) {
  resultName.textContent = `🎉 ${displayName(d)}`;
  renderInfo(d, null);
  resultSpots.innerHTML = "";

  if (d.sources) {
    // 近場ガチャ：説明は Wikipedia から、リンクを並べる
    spotsTitle.textContent = "リンク";
    resultComment.textContent = d.wikiTitle ? "Wikipediaの説明を読み込んでいます…" : "説明文はありません（OpenStreetMapの情報です）";
    const [lat, lng] = getLatLng(d);
    addLink("Googleマップで見る", `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
    if (d.wikiTitle) addLink("Wikipediaの記事", "https://ja.wikipedia.org/wiki/" + encodeURIComponent(d.wikiTitle));
    if (d.osmUrl) addLink("OpenStreetMapで見る", d.osmUrl);
    if (d.wikiTitle) loadSummary(d);
  } else {
    spotsTitle.textContent = "おすすめスポット";
    resultComment.textContent = d.comment;
    d.spots.forEach((spot) => {
      const li = document.createElement("li");
      li.textContent = spot;
      resultSpots.appendChild(li);
    });
  }

  // まず目安で表示して、APIキーがあればGoogleマップの結果で上書きする
  renderRoutes(d, null);
  if (API_KEY) {
    loadRealRoute(d);
  } else {
    routeNote.textContent = "道のり・所要時間は、直線距離をもとにしたざっくりした目安です（乗り換え・渋滞などで変わります）";
  }

  resultDetail.classList.remove("hidden");
  resultName.classList.remove("pop");
  void resultName.offsetWidth; // アニメーションをもう一度動かすためのリセット
  resultName.classList.add("pop");
}

// 都道府県・予算・道のりの行
function renderInfo(d, real) {
  const from = userPosition ? "現在地" : "大阪";
  const km = real ? real.roadKm : roadKm(getTripDistance(d));
  const source = real ? "（Googleマップ）" : "";
  const kmText = km < 10 ? km.toFixed(1) : Math.round(km / 10) * 10;
  const distText = `${from}から道のり約${kmText}km${source}`;
  if (d.sources) {
    resultInfo.textContent = `${d.category}｜${distText}｜出典：${d.sources.join("・")}`;
  } else {
    const viewsText = d.views ? `｜人気度：Wikipedia閲覧 年間約${formatViews(d.views)}回（${d.pref}で${d.rarity}）` : "";
    resultInfo.textContent = `${d.pref}｜予算 ${budgetLabels[d.budget]}｜${stayLabels[d.stay]}｜${distText}${viewsText}`;
  }
}

// 閲覧数を「1.2万」のように短くする
function formatViews(n) {
  return n >= 10000 ? `${(n / 10000).toFixed(1)}万` : n.toLocaleString("ja-JP");
}

// リンクを1行追加する（文字は textContent で入れる）
function addLink(text, url) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = text;
  li.appendChild(a);
  resultSpots.appendChild(li);
}

// Wikipedia の冒頭文を取ってきて、一言紹介にする
async function loadSummary(d) {
  const myId = ++summaryRequestId;
  try {
    const { extract } = await fetchWikiSummary(d.wikiTitle);
    if (myId !== summaryRequestId) return;
    const text = extract.length > 140 ? extract.slice(0, 140) + "…" : extract;
    resultComment.textContent = text || "Wikipediaに説明文がありませんでした";
  } catch (e) {
    if (myId !== summaryRequestId) return;
    console.error(e);
    resultComment.textContent = "Wikipediaの説明を読み込めませんでした";
  }
}

// 近場ガチャの場所を集める（同じ現在地・範囲なら前回の結果を使う）
async function ensureNearbyPlaces() {
  const radius = Number(radiusSelect.value);
  const key = `${userPosition.lat.toFixed(3)},${userPosition.lng.toFixed(3)},${radius}`;
  if (nearbyCache.key === key) return;
  const result = await fetchNearbyPlaces(userPosition.lat, userPosition.lng, radius);
  // 範囲の外のもの（各サービスの範囲の数え方の違い）を外す
  const places = result.places.filter((p) =>
    distanceKm(userPosition.lat, userPosition.lng, p.lat, p.lng) <= radius
  );
  nearbyCache = { key, places, failed: result.failed };

  // 見つかった場所の Wikipedia 閲覧数を取って、その中でレア度を付ける（取れなければ簡単なルールのまま）
  try {
    const views = await fetchPageviews(places.filter((p) => p.wikiTitle).map((p) => p.wikiTitle));
    places.forEach((p) => { p.views = p.wikiTitle ? (views[p.wikiTitle] || 0) : 0; });
    assignRarityByViews(places);
  } catch (e) {
    console.error(e);
  }
}

// 行き方の一覧（選んだ手段があればその中から、なければ使える手段すべて）
function renderRoutes(d, real) {
  const km = getTripDistance(d);
  const selected = getSelectedTransports();
  const candidates = selected.length > 0 ? selected : transports;
  const routes = candidates.filter((t) => t.ok(d, km));
  routeTitle.textContent = userPosition ? "行き方の目安（現在地から）" : "行き方の目安（大阪から）";
  resultRoutes.innerHTML = "";
  routes.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = `${t.label}：${routeTime(t, km, real)}`;
    resultRoutes.appendChild(li);
  });
}

// Googleマップの道のりを取りに行き、取れたら表示を更新する
async function loadRealRoute(d) {
  const myId = ++routeRequestId;
  routeNote.textContent = "Googleマップで道のりを計算しています…";
  const from = userPosition || OSAKA;
  const [lat, lng] = getLatLng(d);

  try {
    const real = await fetchRealRoute(from, { lat, lng });
    if (myId !== routeRequestId) return; // その間に次のガチャが回された
    if (real) {
      renderInfo(d, real);
      renderRoutes(d, real);
      routeNote.textContent = "車・バイクはGoogleマップのルート（渋滞なし）、徒歩・自転車・電車・高速バスはその道のりからの目安です。新幹線・飛行機・フェリーは直線距離からの目安です";
    } else {
      routeNote.textContent = "車で行けるルートがないため、直線距離からの目安で表示しています";
    }
  } catch (e) {
    if (myId !== routeRequestId) return;
    console.error(e);
    routeNote.textContent = "Googleマップにつながらなかったため、直線距離からの目安で表示しています";
  }
}

// ===== ガチャを回す =====
// ===== ガチャを回す前の準備（入力チェック・近場の場所集め）。候補のリストを返す。だめなら null =====
async function prepareCandidates(button) {
  message.textContent = "";

  const inputError = currentExpansion() ? null : validateInputs();
  if (inputError) {
    resultBox.classList.add("hidden");
    message.textContent = inputError;
    return null;
  }

  if (getMode() === "nearby") {
    if (!userPosition) {
      resultBox.classList.add("hidden");
      message.textContent = "近場ガチャは現在地が必要です。先に「📍 現在地を使う」を押してください。";
      return null;
    }
    const originalText = button.textContent;
    setButtonsDisabled(true);
    button.textContent = "周辺の場所を探しています…";
    try {
      await ensureNearbyPlaces();
    } catch (e) {
      console.error(e);
      resultBox.classList.add("hidden");
      message.textContent = "WikipediaとOpenStreetMapにつながりませんでした。時間をおいて試してください。";
      return null;
    } finally {
      setButtonsDisabled(false);
      button.textContent = originalText;
    }
    if (nearbyCache.failed.length > 0) {
      message.textContent = `${nearbyCache.failed.join("・")}につながらなかったため、もう一方の結果だけで回しています`;
    }
  }

  const candidates = getCandidates();
  if (candidates.length === 0) {
    resultBox.classList.add("hidden");
    message.textContent = getMode() === "nearby"
      ? "周辺に条件に合う場所が見つかりませんでした。範囲を広げるか、移動手段・時間の条件をゆるめてみてください。"
      : "条件に合う行き先がありません。条件をゆるめてみてください。";
    return null;
  }
  return candidates;
}

function setButtonsDisabled(disabled) {
  spinButton.disabled = disabled;
  packButton.disabled = disabled;
}

// ===== 1回だけ回す =====
async function spin() {
  const candidates = await prepareCandidates(spinButton);
  if (!candidates) return;

  // 最終的な結果を先に決めておく（前回と同じにならないように）
  let final = pickRandom(candidates);
  if (candidates.length > 1) {
    while (final === lastResult) {
      final = pickRandom(candidates);
    }
  }
  lastResult = final;

  // 演出：行き先の名前を高速で切り替える
  setButtonsDisabled(true);
  resultBox.classList.remove("hidden");
  resultDetail.classList.add("hidden");

  // だんだん遅くなるルーレット（カチッ、カチッ…と音が鳴る）
  let count = 0;
  const totalSteps = 22;
  resultName.classList.remove("result-pop");
  const step = () => {
    resultName.textContent = displayName(pickRandom(candidates));
    if (typeof Sound !== "undefined") Sound.play("tick");
    count++;
    if (count >= totalSteps) {
      showResult(final);
      void resultName.offsetWidth;
      resultName.classList.add("result-pop");
      if (typeof Sound !== "undefined") Sound.play("result");
      setButtonsDisabled(false);
      spinButton.textContent = "もう1回だけ回す";
      return;
    }
    // 最後の数回はゆっくり
    const left = totalSteps - count;
    setTimeout(step, left > 6 ? 70 : 70 + (6 - left) * 55);
  };
  step();
}

// ===== レア度 =====
// 厳選リスト：県の中で Wikipedia の閲覧数が少ない（穴場の）場所ほどレア
// 近場ガチャ：見つかった場所の中で、閲覧数が少ない場所ほどレア（記事がない場所はいちばんの穴場）
const RARITY_WEIGHTS = { C: 55, R: 28, SR: 12, SSR: 4, UR: 1 }; // 出やすさ（合計100）
const RARITY_NAMES = { C: "コモン", R: "レア", SR: "スーパーレア", SSR: "ダブルスーパーレア", UR: "ウルトラレア" };

function rarityOf(d) {
  if (d.rarity) return d.rarity;
  // 閲覧数がまだ取れていない近場の場所は、記事があるかどうかだけで決める
  return d.wikiTitle ? "R" : "SR";
}

// 重みにしたがってレア度を1つ決める（minRarity 以上だけから選ぶ）
function rollRarity(minRarity = "C") {
  const allowed = RARITIES.slice(RARITIES.indexOf(minRarity));
  const total = allowed.reduce((sum, r) => sum + RARITY_WEIGHTS[r], 0);
  let n = Math.random() * total;
  for (const r of allowed) {
    n -= RARITY_WEIGHTS[r];
    if (n < 0) return r;
  }
  return allowed[allowed.length - 1];
}

// ===== パックを開ける（5枚） =====
const PACK_SIZE = 5;
const packSection = document.getElementById("pack");
const packCards = document.getElementById("packCards");
const revealAllButton = document.getElementById("revealAll");
const packSummary = document.getElementById("packSummary");
const packButton = document.getElementById("packButton");
let currentPack = [];

function drawPack(candidates) {
  // レア度ごとに候補を分けておく
  const pools = {};
  RARITIES.forEach((r) => { pools[r] = []; });
  candidates.forEach((d) => pools[rarityOf(d)].push(d));

  const used = new Set();
  const cards = [];
  for (let i = 0; i < Math.min(PACK_SIZE, candidates.length); i++) {
    // 最後の1枚は R 以上が確定
    const wanted = rollRarity(i === PACK_SIZE - 1 ? "R" : "C");
    // そのレア度の候補がなければ、近いレア度（まず下、次に上）から探す
    const index = RARITIES.indexOf(wanted);
    const order = [wanted, ...RARITIES.slice(0, index).reverse(), ...RARITIES.slice(index + 1)];
    for (const r of order) {
      const left = pools[r].filter((d) => !used.has(d));
      if (left.length > 0) {
        const d = pickRandom(left);
        used.add(d);
        cards.push({ place: d, rarity: r });
        break;
      }
    }
  }
  return cards;
}

// カードに出す場所の名前（例：📍 兵庫県、近場は 📍 近場・公園）
function cardPlaceLabel(d) {
  if (d.sources) return `📍 近場・${d.category}`;
  return `📍 ${d.pref}${d.muni || ""}`;
}

function cardSubtitle(d) {
  const km = getTripDistance(d);
  const kmText = km < 10 ? km.toFixed(1) : Math.round(km);
  const from = userPosition ? "現在地" : "大阪";
  return `${from}から約${kmText}km`;
}

// カード1枚分の部品を作る（文字は textContent で入れる）
function createCard(card, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `card rarity-${card.rarity}`;
  button.setAttribute("aria-label", `${index + 1}枚目のカードをめくる`);

  const inner = document.createElement("span");
  inner.className = "card-inner";

  const back = document.createElement("span");
  back.className = "card-face card-back";
  back.innerHTML = '<span class="card-back-mark">?</span><span class="card-back-text">TRAVEL TICKET</span>';

  const front = document.createElement("span");
  front.className = "card-face card-front";
  const badge = document.createElement("span");
  badge.className = "card-rarity";
  badge.textContent = card.rarity;
  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = displayName(card.place);
  const place = document.createElement("span");
  place.className = "card-place";
  place.textContent = cardPlaceLabel(card.place);
  const sub = document.createElement("span");
  sub.className = "card-sub";
  sub.textContent = cardSubtitle(card.place);
  const stamp = document.createElement("span");
  stamp.className = "card-stamp";
  stamp.textContent = RARITY_NAMES[card.rarity];
  front.append(badge, name, place, sub, stamp);

  inner.append(back, front);
  button.appendChild(inner);

  button.addEventListener("click", () => {
    if (!button.classList.contains("flipped")) {
      flipCard(button, card);
    } else {
      showResult(card.place);
      resultBox.classList.remove("hidden");
      resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  return button;
}

function flipCard(button, card) {
  if (button.classList.contains("flipped")) return;
  button.classList.add("flipped");
  if (typeof Sound !== "undefined") Sound.play("flip");
  // めくったカードはコレクションに入る（collection.js）
  if (typeof onCardRevealed === "function") onCardRevealed(button, card);
  // SSR・UR は紙吹雪で盛り上げる（UR はゆっくりめくれるので、めくれたころに）
  if (typeof celebrateCard === "function") {
    setTimeout(() => celebrateCard(card.rarity, button, card.place), card.rarity === "UR" ? 900 : 300);
  }
  button.setAttribute("aria-label", `${card.rarity} ${card.place.name}（押すと詳しく見る）`);
  updatePackSummary();
}

function updatePackSummary() {
  const flipped = packCards.querySelectorAll(".card.flipped").length;
  revealAllButton.classList.toggle("hidden", flipped === currentPack.length);
  if (flipped < currentPack.length) {
    packSummary.textContent = `カードを押してめくろう（${flipped}/${currentPack.length}）`;
    return;
  }
  const best = currentPack.reduce((a, c) => (RARITIES.indexOf(c.rarity) > RARITIES.indexOf(a.rarity) ? c : a));
  const great = RARITIES.indexOf(best.rarity) >= RARITIES.indexOf("SSR");
  packSummary.textContent = great
    ? `${best.rarity}「${best.place.name}」が出た！ カードを押すと詳しく見られます`
    : "全部めくりました。カードを押すと詳しく見られます";
}

async function openPack() {
  const candidates = await prepareCandidates(packButton);
  if (!candidates) return;

  currentPack = drawPack(candidates);
  if (typeof prefetchCardArt === "function") prefetchCardArt(currentPack.map((c) => c.place));
  // 開封の演出（光り方でレア度をほのめかす）
  setButtonsDisabled(true);
  packSection.classList.add("hidden");
  try {
    if (typeof playPackOpening === "function") await playPackOpening(currentPack, currentPackName(), currentExpansion() ? currentExpansion().id : null);
  } finally {
    setButtonsDisabled(false);
  }
  packCards.innerHTML = "";
  currentPack.forEach((card, i) => packCards.appendChild(createCard(card, i)));
  resultBox.classList.add("hidden");
  packSection.classList.remove("hidden");
  packSection.classList.remove("opening");
  void packSection.offsetWidth; // 開ける演出をもう一度動かすためのリセット
  packSection.classList.add("opening");
  if (candidates.length < PACK_SIZE) {
    message.textContent = `条件に合う行き先が${candidates.length}か所しかないため、${candidates.length}枚のパックです`;
  }
  updatePackSummary();
  packButton.textContent = `🎁 もう1パック開ける（${currentPackName()}）`;
  packSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

// 全部めくる（1枚ずつ少しずらしてめくる）
revealAllButton.addEventListener("click", () => {
  const buttons = [...packCards.querySelectorAll(".card")];
  buttons.forEach((button, i) => {
    if (button.classList.contains("flipped")) return;
    setTimeout(() => flipCard(button, currentPack[i]), i * 250);
  });
});

spinButton.addEventListener("click", spin);
packButton.addEventListener("click", openPack);
locationButton.addEventListener("click", useCurrentLocation);
modeInputs.forEach((input) => input.addEventListener("change", updateModeUI));

// ===== 都道府県の選択肢を、選んだ地方に合わせて作り直す =====
function updatePrefOptions() {
  const area = areaSelect.value;
  const areas = area === "all" ? Object.keys(PREF_AREA) : [area];
  const count = (pref) => destinations.filter((d) => d.pref === pref).length;
  const label = area === "all" ? "すべての都道府県" : "この地方のすべての県";
  const optionHtml = (pref) => `<option value="${pref}">${pref}（${count(pref)}か所）</option>`;

  // 地方が「どこでも」のときは、地方ごとにまとめて表示する
  prefSelect.innerHTML = `<option value="all">${label}</option>` + areas.map((a) =>
    area === "all"
      ? `<optgroup label="${a === "中部" ? "中部・北陸" : a}">${PREF_AREA[a].map(optionHtml).join("")}</optgroup>`
      : PREF_AREA[a].map(optionHtml).join("")
  ).join("");
}

// 都道府県を先に選んだときは、地方もその県の地方に合わせる
function syncAreaToPref() {
  const pref = prefSelect.value;
  if (pref === "all" || areaSelect.value !== "all") return;
  areaSelect.value = areaOfPref(pref);
  updatePrefOptions();
  prefSelect.value = pref;
}

areaSelect.addEventListener("change", updatePrefOptions);
prefSelect.addEventListener("change", syncAreaToPref);
updatePrefOptions();
renderPackTypes();
updateModeUI();
document.getElementById("curatedCount").textContent = destinations.length;

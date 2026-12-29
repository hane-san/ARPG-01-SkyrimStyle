// The register of the far islands (D032). One entry says everything the first island needs to know before it can send
// someone over: the files, the ride, and the words along the way. island.js, the travel book and the single file are all
// put together from it, so a new island is its own files, one entry here, and the ride standing on the shore (island.js).
// docs/BUILDING.md goes through it step by step. No DOM, WebGL or audio; Node reads this file too, when it builds.
//
// id       the name in ?stage=, and the first of its own files: <id>.js, which exports `create` below
// files    its modules in the order they need one another; the last one is <id>.js
// by       the ride: ferry, bus or sail (island.js draws it, and its mark on the map)
// board    who speaks and what is said, facing the ride: here, and at each of its own stops
// crossing the words in the mist on the way there (and on the way to its other stops)
export const ISLANDS=Object.freeze([
 {id:'bay',create:'createBayStage',by:'ferry',files:['bay-map.js','bay-landmarks.js','bay-secrets.js','bay-roadside.js','bay-scenery.js','bay-music.js','bay.js'],
  crossing:{bay:['夕凪の湾へ','THE BAY OF EVENING CALM'],point:['夕凪の突端へ','TOYOSU POINT']},
  board:{bay:['銀いろの渡し舟','近い未来の、水びたしの街まで。\nもう一歩、前へ。'],
   'bay>island':['銀いろの渡し舟','凪の島へ帰る舟です。\nもう一歩、前へ。'],
   'bay>point':['夕浜の渡し舟','はじめの桟橋まで、ひとまわり。\nもう一歩、前へ。']},
  ashore:['桟橋の先で','橋は、あの夕日のほう。\n道は、ふり返ったところから。'],
  fails:['今日は、舟が出ないようです','島に残って、もう少し歩こう。'],
  book:{out:'渡し舟で\n夕凪の湾へ',home:'渡し舟で、凪の島へ帰る',whole:'湾',
   note:'橋から団地まで、13の区域。歩くにつれて空と音楽が変わります。右上の矢印は北。',
   credit:['book-credit','湾の海岸線は「国土数値情報（行政区域）」（国土交通省）を加工してつくりました。街並みは想像上の未来です。']}},
 {id:'green',create:'createGreenStage',by:'bus',files:['green-land.js','green-map.js','green-murals.js','green-secrets.js','green-parks.js','green-rooms.js','green-wonders.js','green-roadside.js','green-scenery.js','green.js'],
  crossing:{green:['緑雨の台へ','THE TERRACE OF GREEN RAIN']},
  board:{green:['古いボンネットバス','雲の上の、なつかしい団地まで。\nもう一歩、前へ。'],
   'green>island':['古いボンネットバス','凪の島へ帰るバスです。\nもう一歩、前へ。']},
  ashore:['終点で、バスを降りて','並木の道は、まっすぐ西へ。\n棟のあいだにも、道はあります。'],
  fails:['今日は、バスが来ないようです','島に残って、もう少し歩こう。'],
  book:{out:'古いバスで\n緑雨の台へ',home:'古いバスで、凪の島へ帰る',whole:'台地',
   note:'番号の棟と十九の公園、12の季節。歩くにつれて空と音楽が変わります。右上の矢印は北。',
   credit:['green-credit','棟と道は © OpenStreetMap contributors（ODbL）と Overture Maps、西の山は公開の標高データ、地面と木と車は国土地理院の標高タイルと空中写真を加工。景色は空想です。']}},
 {id:'dawn',create:'createDawnStage',by:'sail',files:['dawn-map.js','dawn-land.js','dawn-folk.js','dawn-myth.js','dawn-wonders.js','dawn-scenery.js','dawn-look.js','dawn-music.js','dawn.js'],
  crossing:{dawn:['明けもどろの島へ','THE ISLAND OF THE DAWN FLOWER']},
  board:{dawn:['ひとつ帆の舟','南の海の、神さまの島まで。\nもう一歩、前へ。'],
   'dawn>island':['ひとつ帆の舟','凪の島へ帰る舟です。\nもう一歩、前へ。']},
  ashore:['南の浜に、舟を寄せて','白い鳥が、ひとところを回っている。\nまずは、その下まで。'],
  fails:['今日は、風が合わないようです','島に残って、もう少し歩こう。'],
  book:{out:'帆かけ舟で\n明けもどろへ',home:'帆かけ舟で、凪の島へ帰る',whole:'島',
   note:'白い鳥の輪の下に、糸がひとすじ。見つけると、道がふえます。地図の白い丸が、次の場所。',
   credit:['dawn-credit','琉球の神話や歌、手わざから着想した架空の島です。実在の聖地や祭りを写したものではありません。']}}
].map(island=>Object.freeze(island)));
// What the far islands share: fetched with the first of them, and put into the single file once.
export const SHARED_FILES=Object.freeze(['spots.js','bay-mesh.js','birds.js','bay-render.js','bay-signs.js','stage.js','green-look.js','green-music.js']);

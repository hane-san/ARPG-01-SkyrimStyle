# 作り込みの手引き

「ここを変えたい」から、触るファイルへまっすぐ行くための案内（D032）。
規程は [AGENTS](../AGENTS.md)、手順は [DEVELOPMENT](DEVELOPMENT.md)、検査は [QA](QA.md)。

## 1. 遊び心地を変える

歩く速さ、回る速さ、押し込みの拡大、目の高さ、空の移り変わり、言葉の長さ、音の大きさは、**`dist/feel.js` の1つの表** にある。四つの島に同じ数字が効く。

**遊びながら決める**

1. アドレスの最後に `?tune=1` を付けて開く。例：`https://hane-san.github.io/ARPG-01-SkyrimStyle/?tune=1`（島から始めるなら `?stage=dawn&tune=1`）。
2. 右上の「調整」を押すと、画面の上半分に項目が並ぶ。下半分ではいつもどおり歩けるので、動かしてすぐ試せる。
3. 「リンクをコピー」で、今の数字が入ったリンクになる。開き直しても、ほかの端末で開いても、同じ手ざわりで始まる。どこにも保存しない。

**決まった数字を既定にする**

```sh
npm run tune -- "コピーしたリンク"   # dist/feel.js の数字を書き換え、build まで行う
npm run check
```

手で直すときは、`dist/feel.js` の行の **1つめの数字** だけを変え、`npm run build`。
既定値の変更は遊び心地の変更なので、採用されたIssueか制作者の指示を根拠にする。

**表に項目を足す**

`dist/feel.js` に1行足し、使う場所で `FEEL.組.名前` を読む。別の定数へ写すと、遊びながら動かしても効かなくなる。
パネルとリンクには自動で出る。使われていない項目や、範囲の外の既定値は `tests/feel.test.js` が落とす。

**表に入れていないもの**

- 1マスの大きさ（7.5 m）と、体のまわりに要る広さ（1.2 m）。どこを歩けるかが変わり、地図の検査の前提が崩れる。
- ふだんの画角68度（不変条件4）。
- `?grid=0` の自由歩行。`dist/movement.js` のまま変えない。

## 2. 場所を直す・足す

| 変えたいもの | はじめの島 | 遠い島（`<id>` は bay・green・dawn） |
|---|---|---|
| 地形・道・歩ける所 | `dist/terrain.js`、`dist/grid.js`。北の窪地・砂の岬・池と、地面の上に渡した床（飛び石・見晴らし台）は `dist/northland.js` | `dist/<id>-map.js` |
| 建物・草木・小物 | `dist/island.js`、寄り道は `dist/byways.js` と北の `dist/northways.js`・`dist/northlight.js`（揺れる物は `hang`、回る物は `turn`、落ちる水は `fall`） | `dist/<id>-scenery.js` ほか、同じ頭文字のファイル |
| 住人と台詞、情景の言葉 | `dist/island.js`、`dist/journey.js` | `dist/<id>-map.js` |
| 空・光・天気 | `dist/regions.js`、入江の夕方と崖の空の時刻は `dist/northlight.js`（`NORTHLIGHT`・`CLIFF`） | `dist/<id>-map.js` の区域、描き方は `<id>-look.js`（湾は `bay-render.js`） |
| 曲 | `dist/music.js` | `dist/<id>-music.js` |
| 乗り物の言葉、しおりの文と出典 | `dist/islands.js` | 同じ |
| 地図の絵（小さい地図と大きい地図で共通） | `dist/island.js` の `drawDistrict` と `chartSubject` | 地面は `dist/<id>.js` の `paintChart`、道は `chartLines`、上に載せる印は `overlay` |

遠い島で守ること：歩けるマスへは必ず行けて、どの一歩も戻れる。重さは、どのマスからどちらを向いても、縦持ちのスマホで175万頂点まで、いちばん広い絵（横3:縦4。タブレットとパソコン）で190万まで。どちらも `npm run check` が全マスで見ている。重さで落ちたときは、いちばん重い場所のマスと向きが出るので、`?stage=<id>` でそこに立って奥の飾りを減らす。

### 近づくと応えるものを足す（D046〜D050）

`dist/answers.js` に「どこで、何をすると」を書き、動かす側は進み具合 `a`（0〜1）を読むだけ。見本は `dist/dawn-wonders.js` と `dist/bay-roadside.js`。

```js
const w=answers.answer({x,z,near:9,wait:1.2,up:3,down:1,voice:['bell',0,.05]});
move(mesh,x,y,z,r,60,(t,draw)=>draw([x,y+softly(w.a),z],ONE));   // 描くとき
answers.ember(x,z,3,(t,put)=>put(x,y,z,14,COLOUR,w.a));          // 動く灯り
```

- `near`・`far`：何メートルで応え、何メートルで休むか。縦の画面は狭いので、歩きながら見せたいものは12〜16 mで始める。
- `wait`：立ち止まって何秒か。付けると、次の一歩で引っこむ。`unseen`：見えていないあいだだけ動く。
- `voice`・`bye`：始まりと終わりの音。`tune`・`beat`・`again`：続けて鳴らす音、間隔、休み。音の名前は `dist/voices.js`。大きさは0.03〜0.1。
- 動きを減らす設定では `a` が0のまま。灯るだけのものは `light:true` を付ける。`since`・`hit` のような時計で動かすときは、`w.go` を確かめてから動かす。
- `place` の中で状態を進めない（材質の数だけ呼ばれる）。自分の決まりで動くものは `answers.each(dt=>…)` に書く。
- 飛ぶ小さなものは `answers.aside([x,y,z])` を通すと、歩く人の顔をよける。
- 曲の休みのあいだ、`k` は−1に戻る。一つの音から長くつづく動きは、`k` ではなく `hit`（最後の音からの秒）で動かす。
- `near` は物の真ん中からの距離。12 m先の物に `near:11` と書くと、着いても応えない。
- 応えたことを、数えない・一覧にしない・保存しない。
- 最初の島では、`dist/homeside.js`（浜から北の入江まで）と `dist/farside.js`（広い島と渡りの島）に足す。道具は `homeKit` がまとめて渡す（光る色 `shining`、鳥の群れ `flock`、目を離すと変わる `behind`、二点を結ぶ糸 `rod` と `along`）。形は `made` で1メートル大に作り、`move(形,x,y,z,半径,距離,place)` の `put([x,y,z],pose(向き,おじぎ,傾き,幅,高さ))` で置く。景色に焼き込んである物を動かしたいときは、`dist/island.js` で `lifted` に包んで `LIVE` に渡す（乱数は先に引く）。
- スマホの縦の絵で見えるのは、左右あわせて約35度だけ。1マス先に置くなら、真ん中から2 m以内。
- `spots.js`・`homeside.js`・`farside.js` は、単体HTMLの中でもそれぞれ自分の名前の範囲を持つ（`scripts/build.mjs` の `SCOPED`）。`spots.js` は最初から読み込む。

行き止まりの「ひみつの場所」は `dist/spots.js` の `createSpots` で置く。`at(id,f,x,y)` が、最後のマスから `f` メートル先を原点にした置き場所を返す（xは歩く人の右、zは手前）。`stand` は動かない形、`act` は動く形、`ember` は灯り。分かれ道の目印は `waymarks` が道から計算する。見本は `dist/bay-secrets.js`。道ばたの物には `place(x,y,z,yaw)`、秒ごとの音には `cue(物,w,[[秒,音],…])`、鳥の群れには `dist/birds.js` の `createBirds` を使う。

どの島でも守ること：**歩く人の目の通り道に、描くだけの物を立てない**。グリッドでは、マスの真ん中どうしを結ぶ線の上を目が通る。細い柱や草でも、その線の上にあると、目の前で切れて中が見える。

- 置く前に `off(x,z,r)` に通す。線の上なら、`r` メートル脇の点が返る。そうでなければ、もとの点のまま。`r` は物の半分の幅に0.4 mほど足した値で、3.4 mまで。
- 遠い島では部品に渡る `kit.lanes`、はじめの島では `besideLane`。どちらも `dist/grid.js` の `createLanes` でできている。
- 乱数は、よける前に引き終える。引く数や順番が変わると、島じゅうの草木の並びが変わる。
- `mesh.at(x,y,z,…)` の中では、真ん中からのずれで描く。木や街灯のように自分の場所を持っている部品をそこで呼ぶと、2倍遠くに立つ（緑雨の台の `outside` が見本）。
- 通り抜けてよいのは、光（`sheer`・`glass`）と、動いて自分でよける物だけ。

どれも `npm run check` と `tests/grid-check.py` が全部の一歩で見ていて、落ちたときはマスと向きと色が出る。

## 3. 新しい島を足す

島は `dist/islands.js` の **台帳に1件** と、自分のファイルでできている。

1. **ファイル**：`dist/<id>-*.js` と、まとめ役の `dist/<id>.js`。まとめ役は `create…Stage({gl,reduced,GridWalker,visible})` を1つ書き出し、`createStage(plan,…)`（`dist/stage.js`）の結果を返す。見本は `dist/green.js`（道が開かない島）と `dist/dawn.js`（道が開く島）。
2. **台帳**：`dist/islands.js` に1件足す。ファイルの並び、乗り物の言葉、着いたときの言葉、しおりのボタンと出典を書く。これで、読込・しおり・霧の画面・単体HTMLまでつながる。
3. **乗り物**：`dist/island.js` に、岸に置く形（`FERRY_BERTH` などの並び）と `RIDES` の1行、地図の印を足す。霧の画面の絵を変えるなら、`dist/index.html` の `#crossing` に絵を、`dist/style.css` に `.by-<乗り物>` を足す。
4. **検査**：`tests/<id>.test.js`（歩ける・戻れる・言葉・曲）、`tests/weight-<id>.test.js`（`holds('<id>')` の2行）、`tests/clear-<id>.test.js`（`staysClear('<id>')` の2行）、`tests/<id>-check.py`（往復・区域の絵・単体HTML）。最後の1本は `tests/kit.py` の `FarIsland` を使い、分けた部分の名前を `FAR` に1行足すと、CIでも手元でも並んで走る。見本は `tests/green-check.py`。
5. **文書**：`docs/<name>.md` に設計と、確かめたこと・創作の区別を書く。README・DESIGN・QA・ROADMAPから案内する。

台帳にないファイルや、足りない言葉は `tests/feel.test.js` が落とす。

はじめの島の地形・乱数の種・規則は、遠い島のために変えない（D029）。

## 4. 仕上げ

```sh
npm run build      # 単体HTMLなどの生成物も差分に含める
npm run check      # 20秒ほど
```

画面に関わる変更は、[QA](QA.md) のブラウザ検査も流す（`npm run check:browser`。名前を付ければ一部だけ）。あとは [DEVELOPMENT](DEVELOPMENT.md) の自動操縦の流れに乗せる。

# 開発の手引き

対象は `hane-san/ARPG-01-SkyrimStyle`（旧 `hane-san/ARPG` / `hane-san/Koitototsukuru`）。進め方・マージの条件・守ることの正本は [AGENTS.md](../AGENTS.md) の2節。この文書は、そのための手順とコマンド、ファイルの受け持ちをまとめる。

## 一つの仕事の流れ

1. **現在地**：`git status --short`、`git fetch origin`、開いている PR を見る。ほかの担当の変更は捨てない。同じファイルを触る PR が開いていれば、先に取り込むか、範囲を分ける。
2. **ブランチ**：最新の `origin/main` から切る（`git switch -c <名前> origin/main`。クラウドのセッションに決まったブランチがあれば、それを最新の main に合わせて使う）。
3. **作る**：直したい症状があれば、まず再現する。不具合の修正には、直す前に落ちる検査を足す。
4. **確かめる**：下の「実行と検証」と `/verify`。
5. **PR**：[テンプレート](../.github/pull_request_template.md)の見出しで書く。`git push -u origin <ブランチ>`。本文に「未採用」「マージ保留」の語があると `gate` が落ちるので、説明のためにも使わない。
6. **マージ**：条件（AGENTS の2節）を満たしたら merge commit で入れる。main が進んでいたら、取り込んで検査し直す。
7. **見届ける**：main の `Nagi checks` と Pages の成功を確かめる。
8. **書き残す**：決めたことは [DECISIONS](DECISIONS.md)（続きの D 番号）、残りと試してほしいことは [ROADMAP](ROADMAP.md)、結果は「自動操縦の日報」Issue に一件（手間のかけ方が「速く」の直しは、PR の本文だけでよい）。

## 危険度の見分け方

| 危険度 | 例 | すること |
|---|---|---|
| low | 文言、文書、色や大きさだけの直し、影響の限られた小修正 | 関係する検査。見た目を変えたら、その画面を一枚見る |
| medium | 個別の画面の流れ、景観・地域の追加、一つの機能、曲の割り当て | 関係する検査と `/verify`。周りの振る舞いも見る |
| high | 地形の基盤、入力・衝突・描画をまたぐ変更、移動の数値、将来の保存・世界状態 | PR 本文に短い技術設計を書いてから作る。全部の検査と `/verify`。仕上げは「とことん」（[手間のかけ方](../AGENTS.md)、`/bug-hunt`）で確かめる |

独立監査は、実装に関わっていないセッションか人が差分を見たときだけそう呼ぶ。自分の差分を見直したものは「自己確認」。どちらもマージの条件ではない。

## 実行と検証

Node.js 22+、Python 3.12（CI）。ゲームの実行に外部パッケージ・CDNは不要。

```sh
npm run build
npm run check
npm run dev
# http://localhost:4173 （dist/を配信）
```

`dist/` がソースの正本。buildは単体HTML、dist manifest、既存アイコン、`.nojekyll` を生成する。
ソースを変えたらbuildを実行し、生成物も差分に含める。文書だけなら版・release・生成物を変えない。
`git diff --check` と差分を確認し、スクリーンショット・キャッシュ・個人用設定をコミットしない。

ブラウザ検査の依存は一時的な仮想環境へ導入できる：

```sh
python3 -m venv /tmp/nagi-qa
/tmp/nagi-qa/bin/python -m pip install playwright==1.65.3
/tmp/nagi-qa/bin/python -m playwright install chromium
export CHROMIUM_PATH="$(/tmp/nagi-qa/bin/python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')"
/tmp/nagi-qa/bin/python tests/all.py            # 全部を並べて。npm run check:browser と同じ
/tmp/nagi-qa/bin/python tests/all.py grid dawn  # 名前に合うものだけ
/tmp/nagi-qa/bin/python tests/journey-check.py  # 1本だけ
```

Linuxの共有ライブラリが不足する環境では、Playwrightの `install --with-deps chromium` を使う。
既存 `/usr/bin/chromium` を使う場合は `CHROMIUM_PATH` を省略できる。
検査スクリプトはrootを配信するサーバーを、空いているポートで自ら起動する。共通の道具は `tests/kit.py`。
詳しい範囲と、実機との違いは [QA.md](QA.md)。

## ファイルの受け持ち

- 遊び心地の数字は `dist/feel.js` の1つの表、遠い島の登録は `dist/islands.js` の台帳。どこを触るかは [作り込みの手引き](BUILDING.md)。
- `dist/pace.js`：端末が追いつかないとき、絵の細かさを1段ずつ下げ、余裕が戻れば上げる（全島共通、D042）。
- `dist/chart.js`：大きくひらく地図の紙。動かす・寄る・名前を重ならずに置く（D049）。何を描くかは `dist/island.js` の `chartSubject`、遠い島の道は各島の `chartLines`。
- `dist/grid.js`：1マスずつの旅（歩み、向き、指のはじき・押し込み、区画と門）。`dist/tune.js`：`?tune=1` で開く、数字を動かす調整卓。`dist/sight.js`：目に入るものの見分け。
- `dist/movement.js`：描画から独立した入力・移動・継続加速・衝突。詳細は [移動基幹](movement-core.md)。
- `dist/terrain.js`：地形・道・地名と静的頂点キャッシュ。描画・足元・カメラの高さを一致させる。
- `dist/island.js`：WebGL、固定60Hzの移動との接続、島民・環境音・実移動に基づく足音。
- `dist/byways.js`：小さな島の寄り道（回廊・温室の中・切通し・休憩小屋、高架水道と水車、器、路地など、D036・D037）。グリッドだけで、自分の種の乱数を使う。北の入江のぶん（地層の壁・根の門・岬、見晴らし台・窪地・反射池、D038・D039）は `dist/northways.js`、その地面と床の高さは `dist/northland.js`、入江の夕方・舟屋の灯り・葦・浮かぶ家と影（D040）と、雪嶺の崖の空の時刻（D041）は `dist/northlight.js`。
- `dist/answers.js`：近づく・待つ・目を離すと応えるものの、全島共通の仕組み（D046）。`dist/voices.js` はその小さな音。`dist/spots.js` は行き止まりの置き方と分かれ道の目印（D047）。`dist/birds.js` は飛び立つ鳥の群れ（D048）。足し方は[作り込みの手引き](BUILDING.md)。
- `dist/homeside.js`・`dist/farside.js`：最初の島と渡りの島で、立ち止まると応えるものと足あと（D050）。何も塞がず、乱数も引かない。グリッドだけ。
- `dist/stage.js`：第二・第三・第四の島に共通の舞台。`dist/bay*.js` は[夕凪の湾](bay-ruins.md)、`dist/green*.js` は[緑雨の台](green-terrace.md)、`dist/dawn*.js` は[明けもどろの島](dawn-island.md)。舟やバスに近づいたときに初めて読み込む。
- `dist/index.html` / `dist/style.css`：開始画面、字幕、安全領域、キャッシュ更新付き読込。
- root `index.html` / manifest / assets：Pagesとホーム画面への入口。rootからdistへの相対経路を保つ。
- `tests/` の検査アクセスはローカル応答へだけ追加し、本番アセットに入れない。新しいゲーム仕様を独断で追加しない。

過去の研究値・実機未計測の性能値を現行の保証にしない。

---
name: verify
description: 凪の島（ARPG-01-SkyrimStyle）の変更を、実際に歩いて確かめる手順。地形・移動・操作・空・音・字幕・画面・遠い島を変えたあと、コミットの前、「動作確認して」「スマホで見て」「スクショ見せて」と言われたときに使う。PRの監督は steward。
---

# 歩いて確かめる

検査が通ることと、気持ちよく歩けることは別である。変えた場所まで実際に行き、スマートフォンの縦の画面で見るところまで行う。

## 準備

リポジトリのフックが動かない場所もあるので、足りなければ自分で入れる。

```bash
[ -x /tmp/nagi-qa/bin/python ] || { python3 -m venv /tmp/nagi-qa && /tmp/nagi-qa/bin/python -m pip install -q playwright==1.65.3; }
export CHROMIUM_PATH=${CHROMIUM_PATH:-$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | sort -V | tail -1)}
```

## 変えたものに合う確かめ方

まず `npm run build` と `npm run check`。`dist/` の生成物も差分に入れる。続けて、関係するものを `/tmp/nagi-qa/bin/python tests/all.py <名前>` で走らせる。名前はいくつ並べてもよく、付けなければ全部になる。サーバーは検査が自分で立てる。

| 変えたもの | 名前 |
|---|---|
| どれでも、まず手早く | `/tmp/nagi-qa/bin/python tests/browser-check.py --smoke` |
| 開始画面・画面幅・足音 | `entry` |
| 縦の絵・横に倒したときの案内 | `upright` |
| 移動・加速・指の操作 | `grid controls` |
| 地形・道・地名 | `world watari` |
| 空・月 | `sky` |
| 字幕・しおり・地図・旅の画面 | `journey` |
| 遠い島 | `bay`、`green`、`dawn` |
| 遊び心地の数字（`dist/feel.js`）・調整卓 | `grid tune` |

コミットの前は全部を走らせる。クラウドの作業環境では約3分。文言や色だけの小さな直しなら、`--smoke` を通し、その画面を一度開いて見れば足りる。作業環境のブラウザは専用の速い描画部品を使うので、この秒数からGitHubの検査の秒数を見積もらない（[QA](../../../docs/QA.md) の「ブラウザの版」）。

## 触る

使い捨てのスクリプトを `/tmp/look.py` に置き、リポジトリの一番上で `/tmp/nagi-qa/bin/python /tmp/look.py` と実行する。後ろに `'?stage=dawn'` のように付けると、遠い島（`bay`・`green`・`dawn`）から始まる。

```python
import sys; sys.path.insert(0, 'tests')
from kit import launch, serve
from playwright.sync_api import sync_playwright
HERE = '()=>[nagi.stage, nagi.region, nagi.grid.i, nagi.grid.j, nagi.grid.heading]'
with sync_playwright() as p:
    page = launch(p).new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page()
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(serve() + (sys.argv[1] if len(sys.argv) > 1 else '')); page.wait_for_function("document.querySelector('#begin').disabled===false", timeout=60000)
    page.locator('#begin').tap(); page.wait_for_timeout(3000)
    touch = page.context.new_cdp_session(page)
    def finger(kind, x=0, y=0): touch.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y, 'id': 1}]})
    before = page.evaluate(HERE)
    finger('touchStart', 195, 700); finger('touchMove', 195, 615)       # 上へはじいて、押したまま：歩き続ける
    page.wait_for_timeout(4000); finger('touchEnd'); page.wait_for_function('!nagi.grid.busy')
    page.screenshot(path='/tmp/nagi.png')                               # 必ず目で見る
    print(before, page.evaluate(HERE), errors)                          # 進んで、止まったか
```

特定の場所・時刻の景色や、起こしにくい場面は、`tests/kit.py` の `FarIsland` と各検査のやり方をまねる。検査用の入口は、手元の応答にだけ足し、ゲームの中には入れない。

## 壊しにいく

変えた所について、うまくいく歩き方のほかに、困る歩き方を二つ三つ試す。

- 壁・生け垣・水際・橋の縁へ歩き続ける：めり込む、通り抜ける、戻れなくなる、がないか
- 歩いている途中、向きを変えている途中に、指を離す・二本目の指を置く・別の画面へ行って戻る：止まるべきときに止まるか
- 歩いている途中や、しおりを開いたまま横に倒す：案内が出て、歩みと音が休み、縦に戻すと同じ場所から続くか
- 幅320の小さな画面で、字幕や案内が、景色の中心と下半分の操作を隠さないか
- パソコンの広い窓で、縦の絵の外へはみ出すものがないか
- 動きを減らす設定、消音

## 報告

実行したことと見えた結果をPRに書く。落ちたら、直す前にエラーをそのまま示し、検査を緩めない。速さを比べるときは、同じ機械・同じブラウザで前と後の両方を測ってから書く。描画はソフトウェア処理なので、滑らかさ・手触り・音は確かめられない。iPhone実機と実耳は未検証と書く。

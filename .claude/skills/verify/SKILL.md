---
name: verify
description: 凪の島（ARPG-01-SkyrimStyle）の変更を、実際に歩いて確かめる手順。地形・移動・操作・空・音・字幕・画面を変えたあと、コミットの前、「動作確認して」「スマホで見て」「スクショ見せて」と言われたときに使う。PRの監督は steward。
---

# 歩いて確かめる

検査が通ることと、気持ちよく歩けることは別である。変えた場所まで実際に行き、スマートフォンの幅で見るところまで行う。

## 準備

Projects のスレッドなど、リポジトリのフックが動かない場所もあるので、足りなければ自分で入れる。

```bash
[ -x /tmp/nagi-qa/bin/python ] || { python3 -m venv /tmp/nagi-qa && /tmp/nagi-qa/bin/python -m pip install -q playwright==1.57.0; }
export CHROMIUM_PATH=${CHROMIUM_PATH:-$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | sort -V | tail -1)}
```

## 変えたものに合う確かめ方

まず `npm run build` と `npm run check`（数秒）。`dist/` の生成物も差分に入れる。続けて、関係するものを `/tmp/nagi-qa/bin/python tests/<名前>` で実行する。サーバーは検査が自分で立てる。

| 変えたもの | 検査 | クラウドでの時間 |
|---|---|---|
| どれでも | `browser-check.py --smoke` | 約10秒 |
| 開始画面・画面幅・足音 | `browser-check.py` | 約3分 |
| 移動・加速・指の操作 | `controls-check.py`、`grid-check.py` | 約10秒、約4分 |
| 地形・道・地名 | `world-check.py`、`watari-check.py` | 約1分、約40秒 |
| 空・月 | `sky-check.py` | 数秒 |
| 字幕・しおり・旅の画面 | `journey-check.py` | 約7分 |

## 触る

使い捨てのスクリプトを `/tmp/look.py` に置き、リポジトリの一番上で実行する。

```python
import os, subprocess, time
from playwright.sync_api import sync_playwright
server = subprocess.Popen(['python3', '-m', 'http.server', '4290', '--bind', '127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'], args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True).new_page()
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:4290/', wait_until='networkidle'); page.wait_for_function('!!window.nagi')
    page.locator('#begin').tap(); page.wait_for_timeout(1500)
    touch = page.context.new_cdp_session(page)
    before = page.evaluate('nagi.position')
    touch.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 195, 'y': 705, 'id': 1}]})
    touch.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': 195, 'y': 620, 'id': 1}]})   # 前へ
    page.wait_for_timeout(4000)
    touch.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); page.wait_for_timeout(1500)
    page.screenshot(path='/tmp/nagi.png')                      # 必ず目で見る
    print(before, page.evaluate('nagi.position'), page.evaluate('nagi.speed'), errors)                              # 進んで、止まったか
    browser.close()
server.terminate()
```

## 壊しにいく

変えた所について、うまくいく歩き方のほかに、困る歩き方を二つ三つ試す。

- 岩・崖・水際・橋の縁へ斜めに押し続ける：めり込む、引っかかる、落ちて戻れない、がないか
- 指を置いたまま画面を回す、二本目の指を置く、別の画面へ行って戻る：止まるべきときに止まるか
- 幅320と横向き（844×390）で、字幕や案内が主な景色と操作を隠さないか
- 動きを減らす設定、消音

## 報告

実行したことと見えた結果をPRに書く。落ちたら、直す前にエラーをそのまま示し、検査を緩めない。描画はソフトウェア処理なので、滑らかさ・手触り・音は確かめられない。iPhone 実機と実耳は未検証と書く。

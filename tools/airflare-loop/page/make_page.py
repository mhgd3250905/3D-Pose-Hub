#!/usr/bin/env python3
"""生成 / 核对 AF 循环样片渲染页（move-airflare-loop.js / .html）= r2-v34 AF 页（tools/airflare-r2-v34/page/move-airflare.js，原字节只读）
  + 换掉第 1 行头注释 + 在 fx-switch 块前插入 1 段 AF-LOOP fx-duration 块。
  python3 tools/airflare-loop/page/make_page.py           # 生成
  python3 tools/airflare-loop/page/make_page.py --check   # 核对：仓库里的循环页 = 生成结果，且去掉 AF-LOOP 块 + 换回头注释 = r2-v34 AF 页原字节
AF-LOOP fx-duration：fx.js 的拖尾 / 撑地圈时长按「轨道时长 / refTurn」缩放；循环轨道只有 248 帧（r9f 661 帧），不改的话拖尾短到 0.375×。
页面带 ?fxref=661 时把 fx.js 导出的 FX_PARAMS.refTurn 乘 count/661（只在本页实例里，fx.js 文件不改）→ 拖尾 / 撑地圈时长 = r2-v34 成片原样。不带 fxref = 不动。"""
import hashlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
BASE_JS = 'tools/airflare-r2-v34/page/move-airflare.js'; BASE_HTML = 'tools/airflare-r2-v34/page/move-airflare.html'
OUT_JS, OUT_HTML = os.path.join(HERE, 'move-airflare-loop.js'), os.path.join(HERE, 'move-airflare-loop.html')
HEADER = ('// AF 循环样片渲染页 airflare-loop-sample-r1（只给 breaking-airflare 循环样片用）= r2-v34 AF 页 tools/airflare-r2-v34/page/move-airflare.js 原样 + 下面 1 段 AF-LOOP 块'
          '（tools/airflare-loop/page/make_page.py 生成）；toon-r5 / 裆部两层 / 发型由渲染脚本的静态服务映射到 r2-v34 page/ 的同一文件。')
ANCHOR = '// >>> AF-R2V34 fx-switch'
BLOCK = ['// >>> AF-LOOP fx-duration — ?fxref=<r9f 帧数 661>：拖尾 / 撑地圈时长按 r9f 全长算（= r2-v34 成片），不随循环轨道变短；只改本页内 fx.js 模块的 FX_PARAMS 对象，fx.js 文件不改',
         "if (QS.get('fx') !== '0' && +QS.get('fxref') > 0) { const m = await import('/tools/v5/runtime/fx.js'); m.FX_PARAMS.refTurn = m.FX_PARAMS.refTurn * anim.count / +QS.get('fxref'); window.__AFLOOP = { fxref: +QS.get('fxref'), refTurn: m.FX_PARAMS.refTurn }; } else window.__AFLOOP = { fxref: 0 };",
         '// <<< AF-LOOP']


def lf(p): return open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n')


def build():
    js = lf(BASE_JS); lines = js.split('\n')
    hits = [i for i, l in enumerate(lines) if l.startswith(ANCHOR)]
    if len(hits) != 1 or not lines[0].startswith('// AF 专用渲染页 r2-v34'): raise SystemExit('r2-v34 AF 页结构变了，停下')
    i = hits[0]; out = [HEADER] + lines[1:i] + BLOCK + lines[i:]
    return '\n'.join(out), lf(BASE_HTML).replace('src="./move-airflare.js"', 'src="./move-airflare-loop.js"')


def unbuild(js):
    lines = js.split('\n'); s = lines.index(BLOCK[0]); e = lines.index(BLOCK[-1])
    return '\n'.join([lf(BASE_JS).split('\n')[0]] + lines[1:s] + lines[e + 1:])


if __name__ == '__main__':
    js, html = build()
    if '--check' in sys.argv:
        ok = lf(os.path.relpath(OUT_JS, ROOT)) == js and lf(os.path.relpath(OUT_HTML, ROOT)) == html and unbuild(js) == lf(BASE_JS)
        print('ok' if ok else 'MISMATCH'); sys.exit(0 if ok else 1)
    open(OUT_JS, 'w', encoding='utf-8', newline='\n').write(js); open(OUT_HTML, 'w', encoding='utf-8', newline='\n').write(html)
    print('base js sha256', hashlib.sha256(lf(BASE_JS).encode()).hexdigest(), 'loop js sha256', hashlib.sha256(js.encode()).hexdigest())

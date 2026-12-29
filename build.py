"""Builds the game from src/ into index.html (website), android/assets/index.html (app) and pc/ (PC test version)."""
import base64, os, re, zipfile
root = os.path.dirname(os.path.abspath(__file__))
read = lambda p: open(os.path.join(root, p), encoding='utf-8').read()
js = lambda n: read(f'src/{n}.js').rstrip()
game = read('src/game.js')
i = game.index('let before=0,')
game = game[:i] + '\n'.join(js(n) for n in ('skins', 'coach', 'menu', 'shop', 'edit', 'feats', 'net')) + '\n' + game[i:]
code = '\n'.join([js(n) for n in ('engine', 'rooms', 'shaders', 'sprites', 'audio')] + [game.rstrip()])
page = read('src/ui.html').replace('/*CODE*/', code)
fonts = ''.join('@font-face{font-family:"Nunito Sans";font-weight:%d;src:url(data:font/woff2;base64,%s) format("woff2")}\n' % (
    w, base64.b64encode(open(os.path.join(root, f'src/nunito-sans-latin-{w}-normal.woff2'), 'rb').read()).decode()) for w in (400, 700))
page = re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n', '', page).replace('<style>\n', '<style>\n' + fonts, 1)
os.makedirs(os.path.join(root, 'android/assets'), exist_ok=True)
open(os.path.join(root, 'android/assets/index.html'), 'w', encoding='utf-8').write(page)
open(os.path.join(root, 'pc/game.html'), 'w', encoding='utf-8').write(page)
FOLDER = 'Chess-Knight-TEST-VERSION-ONLY/'
with zipfile.ZipFile(os.path.join(root, 'pc/Chess-Knight-TEST-VERSION-ONLY.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    for name, text in ((FOLDER + 'PLAY - TEST VERSION ONLY.html', read('pc/play.html').replace('src="game.html"', 'src="files/game.html"').replace('../icon-192.png', 'files/icon.png')),
                       (FOLDER + 'files/game.html', page), (FOLDER + 'READ-ME-FIRST.txt', read('pc/READ-ME-FIRST.txt').replace('\n', '\r\n'))):
        z.writestr(zipfile.ZipInfo(name, (2026, 12, 29, 0, 0, 0)), text, zipfile.ZIP_DEFLATED)
    z.writestr(zipfile.ZipInfo(FOLDER + 'files/icon.png', (2026, 12, 29, 0, 0, 0)), open(os.path.join(root, 'icon-192.png'), 'rb').read())
VIEW = '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">'
assert VIEW in page
page = page.replace(VIEW, read('src/web-head.html').rstrip()).replace('</body></html>', read('src/web-foot.html').rstrip())
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(page)
print('built')

"""Builds the game from src/ into index.html (website), android/assets/index.html (app) and pc/ (PC test version)."""
import base64, os, re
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
number = re.search(r'versionCode="(\d+)"', read('android/AndroidManifest.xml')).group(1)
assert page.count(',APP=0,') == 1
os.makedirs(os.path.join(root, 'android/assets'), exist_ok=True)
open(os.path.join(root, 'android/assets/index.html'), 'w', encoding='utf-8').write(page.replace(',APP=0,', f',APP={number},'))
open(os.path.join(root, 'pc/game.html'), 'w', encoding='utf-8').write(page)
# The Beta page: event always open, and its own saves so it never touches the real game
assert page.count('const BETA=false;') == 1 and page.count("'aotk-'") == 2
os.makedirs(os.path.join(root, 'beta'), exist_ok=True)
open(os.path.join(root, 'beta/game.html'), 'w', encoding='utf-8').write(page.replace('const BETA=false;', 'const BETA=true;').replace("'aotk-'", "'aotkb-'"))
VIEW = '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">'
assert VIEW in page
page = page.replace(VIEW, read('src/web-head.html').rstrip()).replace('</body></html>', read('src/web-foot.html').rstrip())
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(page)
print('built')

// Builds the Windows test version into pc/windows/out. Run "python3 build.py" in the main folder first.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const { packager } = await import('@electron/packager');
  const here = __dirname, root = path.join(here, '../..'), stage = path.join(here, 'stage'), out = path.join(here, 'out');
  const NAME = 'Chess-Knight-PC-TEST-VERSION-ONLY';
  for (const d of [stage, out]) fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(path.join(stage, 'app'), { recursive: true });
  const p = JSON.parse(fs.readFileSync(path.join(here, 'package.json')));
  const electronVersion = JSON.parse(fs.readFileSync(path.join(here, 'node_modules/electron/package.json'))).version;
  delete p.devDependencies; delete p.scripts;
  fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify(p, null, 1));
  fs.copyFileSync(path.join(here, 'main.js'), path.join(stage, 'main.js'));
  fs.copyFileSync(path.join(here, 'shell.html'), path.join(stage, 'app/shell.html'));
  fs.copyFileSync(path.join(root, 'android/assets/index.html'), path.join(stage, 'app/index.html'));
  fs.copyFileSync(path.join(root, 'icon-512.png'), path.join(stage, 'app/icon-512.png'));
  const [dir] = await packager({ dir: stage, out, platform: process.env.PLATFORM || 'win32', arch: 'x64', electronVersion, asar: true, overwrite: true,
    icon: path.join(here, 'icon.ico'), executableName: p.productName, appCopyright: 'Studio Pleiades',
    win32metadata: { CompanyName: 'Studio Pleiades', FileDescription: p.productName, ProductName: p.productName } });
  for (const f of fs.readdirSync(path.join(dir, 'locales'))) if (f !== 'en-US.pak') fs.rmSync(path.join(dir, 'locales', f));
  fs.copyFileSync(path.join(here, 'READ-ME-FIRST.txt'), path.join(dir, 'READ-ME-FIRST.txt'));
  fs.renameSync(dir, path.join(out, NAME));
  execFileSync('zip', ['-qr9', NAME + '.zip', NAME], { cwd: out });
  console.log(path.join(out, NAME + '.zip'));
})();

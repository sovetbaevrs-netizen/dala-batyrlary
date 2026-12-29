"""Run python3 tools/offline.py <output.html> to build an offline WebGL game."""
from pathlib import Path
from base64 import b64encode
from gzip import compress
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
assets = {}
for file in sorted((ROOT / 'assets').rglob('*')):
    if file.suffix not in {'.glb', '.png', '.jpg', '.webp'}:
        continue
    raw = file.read_bytes()
    if file.suffix == '.glb':
        data = b64encode(compress(raw, compresslevel=6, mtime=0)).decode()
    else:
        fmt = 'jpeg' if file.suffix == '.jpg' else file.suffix[1:]
        data = f'data:image/{fmt};base64,' + b64encode(raw).decode()
    assets[file.relative_to(ROOT).as_posix()] = data

def inline(match):
    name = match.group(1)
    code = (ROOT / name).read_text(encoding='utf-8')
    if name == 'src/assets.js':
        code = code.replace('loader.load(url, resolve, undefined, err => reject(err));',
                            'unpack(url).then(bytes => loader.parse(bytes, "", resolve, reject)).catch(reject);')
        code = code.replace('texLoader.load(url)', 'texLoader.load(files[url])')
        code = code.replace('  const loader =', '''
  const files = ''' + json.dumps(assets,separators=(',',':')) + ''';
  async function unpack(name) {
    const encoded = atob(files[name]);
    const bytes = new Uint8Array(encoded.length);
    for (let i=0; i<bytes.length; i++) bytes[i]=encoded.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  }
  const loader =''')
    if name == 'src/game.js':
        code = '''if (!window.DecompressionStream || !window.WebGLRenderingContext) {
  document.getElementById('loadTxt').textContent='Откройте файл в современном браузере с WebGL и поддержкой gzip.';
} else {
  window.addEventListener('error', () => {
    document.getElementById('loadTxt').textContent='Не удалось запустить 3D. Проверьте аппаратное ускорение и поддержку WebGL.';
  });
''' + code + '\n}'
    return '<script>\n'+code.replace('</script',r'<\/script')+'\n</script>'

html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'src/steppe.css').read_text(encoding='utf-8')
css = css.replace('../assets/textures/steppe.webp',assets['assets/textures/steppe.webp'])
html = html.replace('<link rel="stylesheet" href="src/steppe.css">','<style>'+css+'</style>')
html = re.sub(r'<script src="([^"]+)"></script>',inline,html)
credits = (ROOT / 'assets/LICENSES.md').read_text(encoding='utf-8')
html = html.replace('</body>','<!--\n'+credits+'\n-->\n</body>')
Path(sys.argv[1]).write_text(html,encoding='utf-8')

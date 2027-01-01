# python tools/notice.py: writes NOTICE.txt with the licence of every crate inside the Windows program, plus the font, the icons and the original app.
import json, subprocess, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
m = json.loads(subprocess.run(['cargo', 'metadata', '--format-version', '1', '--filter-platform', 'x86_64-pc-windows-msvc', '--locked'], capture_output=True, check=True, cwd=root / 'app').stdout)
by = {p['id']: p for p in m['packages']}
deps = {n['id']: [d['pkg'] for d in n['deps'] if any(k['kind'] is None for k in d['dep_kinds'])] for n in m['resolve']['nodes']}
todo, seen = [m['resolve']['root']], set()
while todo:
    i = todo.pop()
    if i not in seen: seen.add(i); todo += deps[i]
texts, without = {}, []
for p in sorted((by[i] for i in seen if by[i]['source']), key=lambda p: p['name']):
    d = pathlib.Path(p['manifest_path']).parent; name = f"{p['name']} {p['version']} ({p['license'] or 'see text'})"
    files = sorted(f for f in d.iterdir() if f.is_file() and re.match(r'(licen[sc]e|copying|notice|unlicense)', f.name, re.I))
    if not files: without.append(name + ' ' + (p['repository'] or ''))
    for f in files: texts.setdefault('\n'.join(l.rstrip() for l in f.read_text('utf8', 'replace').strip().splitlines()), []).append(name)
texts[(root / 'tools/Geologica-OFL.txt').read_text('utf8').strip()] = ['Geologica typeface (OFL-1.1) https://github.com/googlefonts/geologica']
apache = (root / 'tools/Apache-2.0.txt').read_text('utf8').strip()
texts[apache] = ['MingCute icons (Apache-2.0) https://github.com/Richard9394/MingCute']
rule = '=' * 78 + '\n'
out = '''Spotinik
Copyright (c) 2026 eyverode. MIT License.

Spotinik is based on SpotiRust 1.7.6 by Codealuxz, https://github.com/Codealuxz/SpotiRust
(commit eb05b12f0fbc2835c089b5a985c239910c26803d), Copyright (c) 2026 Codealuxz, MIT License.
The full text is in the LICENSE file. SpotiRust and its author do not endorse Spotinik.

Spotify is a trademark of Spotify AB. Spotinik is not made, sponsored or endorsed by Spotify.
Playback runs on Spotify's own Web Playback SDK, downloaded from Spotify when the app starts.

ONNX Runtime, Copyright (c) Microsoft Corporation, MIT License, is linked into the program.

The vocal separation model (UVR-MDX-NET Inst HQ 3) is not included: it is downloaded only if
you turn on karaoke.

The program also includes the work listed below. Thank you.

''' + ''.join(rule + '\n'.join(dict.fromkeys(n)) + '\n' + '-' * 78 + '\n' + t + '\n\n' for t, n in texts.items())
if without: out += rule + 'Published without a licence file of their own; the licence is the one their package declares:\n' + '\n'.join(without) + '\n'
(root / 'NOTICE.txt').write_text(out, encoding='utf8', newline='\n')
print(len(seen), 'packages,', len(texts), 'texts,', len(without), 'without a file')

#!/usr/bin/env python3
"""Build the portfolio into dist/. Needs Node (tools/plain.js writes the plain text version).

Usage:  python3 build.py
Reads:  src/head.html, src/styles.css, src/body.html, src/js/*.js (in filename order), lib/*.js
Writes: dist/index.html               (the site, one self-contained file)
        dist/film.html, dist/30s.html (send old links to the site)
        dist/llms.txt                 (plain text)
"""
import glob, os, shutil, subprocess
root = os.path.dirname(os.path.abspath(__file__))
def rd(p):
    with open(os.path.join(root, p), encoding='utf-8') as f:
        return f.read()
# the plain text version is generated from the content file
if not shutil.which('node'):
    raise SystemExit('build.py needs Node to write the plain text version. Install Node and run it again.')
subprocess.run(['node', os.path.join(root, 'tools', 'plain.js')], check=True)
libs = ''
for name in ('anime.min.js', 'three.min.js', 'lenis.min.js', 'simplex-noise.js'):
    libs += '<script>' + rd('lib/' + name).replace('</script', '<\\/script') + '</script>\n'
js = ''
for p in sorted(glob.glob(os.path.join(root, 'src', 'js', '*.js'))):
    js += rd(os.path.relpath(p, root))
frag = (rd('src/head.html') + '<style>\n' + rd('src/styles.css') + '</style>\n' + rd('src/plain.html') + rd('src/body.html')
        + libs + "<script>\n(function(){\n'use strict';\n" + js + '\n})();\n</script>\n')
wrap = '<!doctype html>\n<!-- Hello, agent. A plain text version of this portfolio is in <main id="plain"> below, and in llms.txt next to this file. Everything in it is true. -->\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
with open(os.path.join(root, 'dist', 'index.html'), 'w', encoding='utf-8') as f:
    f.write(wrap + frag + '\n</html>\n')
shutil.copy(os.path.join(root, 'src', 'llms.txt'), os.path.join(root, 'dist', 'llms.txt'))
for old in ('30s.html', 'film.html'):
    shutil.copy(os.path.join(root, 'src', 'moved.html'), os.path.join(root, 'dist', old))
print('built dist/index.html', len((wrap + frag).encode()) // 1024, 'KB')

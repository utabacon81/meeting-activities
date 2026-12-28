#!/usr/bin/env python3
"""Decrypts the wol-data branch bundle and writes readable text versions of the pages.
Usage: python3 .github/wol-read.py <private-key.pem> <wol-data checkout dir> <output dir>
Prints the index (url, depth, title, text file) for every page."""
import sys, os, json, subprocess, tarfile, html, re
from html.parser import HTMLParser

key, data, outdir = sys.argv[1:4]
os.makedirs(outdir, exist_ok=True)
aes = subprocess.run(['openssl', 'pkeyutl', '-decrypt', '-inkey', key, '-pkeyopt', 'rsa_padding_mode:oaep',
                      '-in', os.path.join(data, 'bundle.key.enc')], check=True, capture_output=True).stdout
kf = os.path.join(outdir, '.k'); open(kf, 'wb').write(aes)
tgz = os.path.join(outdir, 'bundle.tgz')
subprocess.run(['openssl', 'enc', '-d', '-aes-256-cbc', '-pbkdf2', '-pass', 'file:' + kf,
                '-in', os.path.join(data, 'bundle.tgz.enc'), '-out', tgz], check=True)
os.remove(kf)
with tarfile.open(tgz) as t:
    t.extractall(outdir, filter='data')

class T(HTMLParser):
    BLOCK = {'p', 'div', 'h1', 'h2', 'h3', 'h4', 'li', 'tr', 'br', 'header', 'section', 'article'}
    SKIP = {'script', 'style', 'noscript', 'nav', 'footer'}
    def __init__(self):
        super().__init__(); self.o = []; self.skip = 0; self.href = None
    def handle_starttag(self, tag, a):
        if tag in self.SKIP: self.skip += 1
        if tag in self.BLOCK: self.o.append('\n')
        if tag in ('h1', 'h2', 'h3'): self.o.append('#' * int(tag[1]) + ' ')
        i = dict(a).get('id') or ''
        if tag in ('h1', 'h2', 'h3', 'p') and re.match(r'p\d+$', i): self.o.append('{#' + i + '} ')
        if tag == 'a':
            self.href = dict(a).get('href'); self.o.append('[')
    def handle_endtag(self, tag):
        if tag in self.SKIP: self.skip = max(0, self.skip - 1)
        if tag == 'a':
            h = self.href or ''
            if h.startswith('/'): h = 'https://wol.jw.org' + h
            self.o.append(f']({h})' if h else ']'); self.href = None
        if tag in self.BLOCK: self.o.append('\n')
    def handle_data(self, d):
        if not self.skip: self.o.append(d)

week = next(d for d in os.listdir(outdir) if re.match(r'\d{4}-\d{2}-\d{2}$', d))
base = os.path.join(outdir, week)
idx = json.load(open(os.path.join(base, 'index.json')))
print(f"Week of {idx['monday']}  (fetched {idx['fetched']})  week page: {idx['weekUrl']}")
for p in idx['pages']:
    t = T(); t.feed(open(os.path.join(base, p['file']), encoding='utf-8', errors='replace').read())
    text = re.sub(r'\n\s*\n+', '\n\n', html.unescape(''.join(t.o)))
    txt = os.path.join(base, p['file'].replace('.html', '.txt'))
    open(txt, 'w').write(text)
    print(f"depth {p['depth']}  {p['url']}  |  {p['title']}  ->  {txt}")

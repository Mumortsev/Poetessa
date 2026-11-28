"""Import the author's complete public Stihi.ru catalogue. Uses Python's standard library."""
import argparse
import concurrent.futures
import html
import json
import re
import time
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = 'https://stihi.ru'
PROFILE = '/avtor/anzhela25'
ROW = re.compile(
    r'<a href="(/\d{4}/\d{2}/\d{2}/\d+)" class="poemlink">(.*?)</a>'
    r'\s*<small>- (.*?), (\d{2}\.\d{2}\.\d{4}) (\d{2}:\d{2})</small>', re.S
)


def fetch(path):
    request = urllib.request.Request(ROOT + path, headers={'User-Agent': 'Poetessa catalogue import/1.0'})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=18) as response:
                return response.read().decode('cp1251')
        except OSError:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)


def poem(row):
    path, catalogue_title, category, date, clock = row
    page = fetch(path)
    title = re.search(r'<h1>(.*?)</h1>', page, re.S)
    body = re.search(r'<div class="text">\r?\n?(.*?)</div>', page, re.S)
    if not title or not body or f'href="{PROFILE}"' not in page:
        raise ValueError(f'Missing work data: {path}')
    title = html.unescape(title[1])
    if title != html.unescape(catalogue_title):
        raise ValueError(f'Title mismatch on {path}: {title!r} vs {catalogue_title!r}')
    # HTML source line endings are indentation. Explicit <br> elements carry the verse layout.
    content = re.sub(r'\r?\n', '', body[1])
    content = re.sub(r'<br\s*/?>', '\n', content, flags=re.I)
    if re.search(r'<[a-z!/][^>]*>', content, re.I):
        raise ValueError(f'Unrecognized markup on {path}: {content[:150]!r}')
    return {
        'id': path[1:].replace('/', '-'), 'title': title, 'category': html.unescape(category),
        'date': date, 'time': clock, 'source': ROOT + path, 'text': html.unescape(content),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare every publication against the saved catalogue')
    arguments = parser.parse_args()
    first = fetch(PROFILE)
    count = int(re.search(r'Произведений:\s*<b>(\d+)</b>', first)[1])
    links = sorted(set(re.findall(r'/avtor/anzhela25&s=\d+', first)),
                   key=lambda link: int(link.split('=')[-1]))
    pages = [first] + [fetch(link) for link in links]
    rows = [row for page in pages for row in ROW.findall(page)]
    if len(rows) != count or len({row[0] for row in rows}) != count:
        raise ValueError(f'Expected {count} distinct works, found {len(rows)} across {len(pages)} pages')
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        poems = list(executor.map(poem, rows))
    target = Path(__file__).resolve().parents[1] / 'src/data/poems.json'
    if arguments.check:
        saved = json.loads(target.read_text(encoding='utf-8'))
        before = {item['id']: item for item in saved}
        after = {item['id']: item for item in poems}
        changed = [key for key in sorted(before.keys() | after.keys()) if before.get(key) != after.get(key)]
        if changed or len(before) != len(saved) or saved != poems:
            raise SystemExit(f'Catalogue differs: {changed}')
        breaks = sum(item['text'].count('\n') for item in poems)
        stanzas = sum(bool(re.search(r'\n[^\S\n]*\n', item['text'])) for item in poems)
        print(f'All fields match for {len(poems)} publications; {breaks} source breaks; {stanzas} works with blank-line spacing.')
    else:
        target.write_text(json.dumps(poems, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(poems)} works in {len(pages)} pages: {Counter(p["category"] for p in poems)}')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Generate data.js from notes.csv."""
import csv, json, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
csv_path = root / 'notes.csv'
out_path = root / 'data.js'

works = []
with csv_path.open('r', encoding='utf-8-sig', newline='') as f:
    for row in csv.DictReader(f):
        img_rel = row['imagePath'].replace('assets/images/', 'images/')
        img_abs = root / img_rel
        if not img_abs.exists():
            print(f'skip (missing): {img_rel}', file=sys.stderr)
            continue
        works.append({
            'title':    row['quote'].strip(),
            'author':   row['author'].strip(),
            'category': row['category'].strip(),
            'image':    img_rel,
        })

out_path.write_text(
    'window.WORKS = ' + json.dumps(works, ensure_ascii=False, indent=2) + ';\n',
    encoding='utf-8'
)
print(f'wrote {out_path.name}: {len(works)} entries')

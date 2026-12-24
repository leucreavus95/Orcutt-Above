#!/usr/bin/env python3
"""Turns graded papers into one file for the Fix it page.

    python3 tools/fix/pack.py <results folder> --coach <folder of explanations> --keys <folder of answer keys> --out <file.fix.json>

The results folder is what the grader writes: results.json and work/. Only final papers go in. A paper with an open question
for the teacher, or one that is held, waits. The explanations are lesson files (see COACH.md); record them first with
tools/lesson/narrate.py, which leaves <sheet>.audio beside each one. Drop the file on the teacher's side of fix.html.

The file holds student names, answers and the teacher's voice. Never put it in this repository, which is public.
"""
import argparse, base64, hashlib, json, os, re, sys
import cv2

WIDTH = 1000   # pixels across a page: easy to read, and small enough for one database record

NUM = re.compile(r'-?(?:\d+\.\d+|\.\d+|\d+)')


def same(a, b):
    """Is the answer that was read the one an explanation is written for? '(5, 3)' is '(5.0, 3.0)', '20%' is '20'."""
    a, b = (str(v).replace('−', '-').strip().lower() for v in (a, b))
    x, y = ([float(n) for n in NUM.findall(v)] for v in (a, b))
    if x or y:
        return len(x) == len(y) and all(abs(p - q) < 1e-6 for p, q in zip(x, y))
    return a == b


def question(q, fix):
    """The question a student answers again, in the lesson format, from the grader's key and what the explanations add."""
    out = {'id': q['id'], 'label': q['label'], **{k: v for k, v in fix.items() if k != 'say'}}
    if 'type' not in fix:
        out['type'] = {'percent': 'number'}.get(q['type'], q['type'])
        if q['type'] == 'choice':
            out['choices'], out['answer'] = q['choices'], q['choices'].index(q['answer'])
        elif q['type'] in ('number', 'percent', 'pair') and not isinstance(q['answer'], str):
            out['answer'] = q['answer']
        else:
            sys.exit(f'{q["id"]}: this kind of question needs its own "type" and answer in the explanations')
        unit = '%' if q['type'] == 'percent' else q.get('unit')
        if unit:
            out['unit'] = unit
    return out


def step_for(item, say):
    if item.get('blank'):
        return say.get('blank') or say['*']
    seen = item.get('value') or item.get('read')
    return next((s for v, s in say.items() if v not in ('*', 'blank') and seen and same(v, seen)), say['*'])


def picture(path):
    img = cv2.imread(path)
    img = cv2.resize(img, (WIDTH, round(img.shape[0] * WIDTH / img.shape[1])), interpolation=cv2.INTER_AREA)
    # paper is near white in a scan: making it white looks cleaner and halves the file
    img = cv2.convertScaleAbs(img, alpha=1.06, beta=0)
    return base64.b64encode(cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 68])[1].tobytes()).decode()


def clip(folder, step, timing):
    data = open(f'{folder}/{step["id"]}.mp3', 'rb').read()
    return {'id': hashlib.sha256(data).hexdigest()[:20], 'mp3': base64.b64encode(data).decode(), 'timing': timing['steps'][step['id']]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('results')
    ap.add_argument('--coach', required=True)
    ap.add_argument('--keys', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--day', help='the day it was graded, YYYY-MM-DD. The name of the results folder if it is one')
    a = ap.parse_args()
    day = a.day or (re.match(r'\d{4}-\d\d-\d\d', os.path.basename(a.results.rstrip('/'))) or [''])[0]
    graded = json.load(open(f'{a.results}/results.json'))['results']
    pages = {p['paper']: p['pages'] for p in json.load(open(f'{a.results}/work/papers.json'))['papers']}
    sheets, skipped = {}, []
    for r in graded:
        if r['asks'] or r['hold'] or not r['name']:
            skipped.append(r['paper'])
            continue
        path = f'{a.coach}/{r["sheet"]}.json'
        if not os.path.exists(path):
            skipped.append(f'{r["paper"]} (no explanations for {r["sheet"]} yet)')
            continue
        if r['sheet'] not in sheets:
            coach, key = json.load(open(path)), json.load(open(f'{a.keys}/{r["sheet"]}.json'))
            sheets[r['sheet']] = {'coach': coach, 'pack': {
                'format': 1, 'id': f'{coach["id"]}{"-" + day if day else ""}', 'title': coach['title'], 'day': day,
                **{k: coach[k] for k in ('grade', 'unit', 'lesson')},
                'questions': {q['id']: question(q, coach['fix'][q['id']]) for q in key['questions']},
                'more': {s: {'id': f'more-{s}', **q} for s, q in coach['more'].items()}, 'steps': {}, 'clips': {}, 'papers': []}}
        s = sheets[r['sheet']]
        items = []
        for i in r['items']:
            ok = i['points'] == i['possible']
            items.append({'id': i['id'], 'label': i['label'], 'page': i['page'], 'box': i['box'], 'ok': ok, 'points': i['points'],
                          'possible': i['possible'], **({} if ok else {'step': step_for(i, s['coach']['fix'][i['id']]['say']), 'blank': bool(i.get('blank'))})})
            if not ok:
                s['pack']['steps'].setdefault(items[-1]['step'], None)
        s['pack']['papers'].append({'paper': r['paper'], 'name': r['name'], 'points': r['points'], 'possible': r['possible'], 'items': items,
                                    'pages': {n: picture(f'{a.results}/work/pages/{f}') for n, f in pages[r['paper']].items()}})
    for name, s in sheets.items():
        folder, used = f'{a.coach}/{name}.audio', s['pack']['steps']
        timing = json.load(open(f'{folder}/timing.json')) if os.path.exists(f'{folder}/timing.json') else None
        s['pack']['voice'] = timing['voice'] if timing else ''
        for step in s['coach']['steps']:
            if step['id'] in used:
                used[step['id']] = step
                if timing:
                    c = clip(folder, step, timing)
                    if len(c['timing']['cues']) != len(step['cues']):
                        sys.exit(f'{name}: record it again, "{step["id"]}" has changed')
                    s['pack']['clips'][step['id']] = c
    packs = [s['pack'] for s in sheets.values()]
    json.dump({'fix': packs}, open(a.out, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{sum(len(p["papers"]) for p in packs)} papers in {a.out}, {os.path.getsize(a.out) / 1e6:.1f} MB')
    if skipped:
        print('Not in it:', ', '.join(skipped))


if __name__ == '__main__':
    main()

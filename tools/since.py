#!/usr/bin/env python3
"""What has happened on the site since a given time: arrivals, where from, how far they got.
   sudo cat /var/log/caddy/orindahorseplay.log | python3 tools/since.py '2026-12-12 17:10'
Leaves out browsers opened with ?tester."""
import sys, json, time, urllib.parse as u

t0 = time.mktime(time.strptime(sys.argv[1], '%Y-%m-%d %H:%M'))
hn = 0; pages = set(); ids = {}
for line in sys.stdin:
    try: d = json.loads(line)
    except Exception: continue
    if d.get('ts', 0) < t0: continue
    r = d.get('request', {}); uri = r.get('uri', ''); path = uri.split('?')[0]
    if 'ycombinator' in ' '.join(r.get('headers', {}).get('Referer', [])): hn += 1
    if path == '/': pages.add(r.get('remote_ip'))
    if path != '/api/log': continue
    q = dict(u.parse_qsl(uri.split('?', 1)[1] if '?' in uri else ''))
    b = ids.setdefault(q.get('id', '?'), {'ev': set(), 'done': set(), 'met': set(), 'w': 0, 'test': False, 'stuck': ''})
    e = q.get('e', ''); b['ev'].add(e)
    if q.get('tester') == '1': b['test'] = True
    if q.get('scr'): b['w'] = int(q['scr'].split('x')[0] or 0)
    if e == 'meet': b['met'].add(q.get('d_h', ''))
    if e.startswith('horse'): b['done'].add(q.get('d_h', ''))
    if e == 'step': b['stuck'] = q.get('d_h', '') + ':' + q.get('d_s', '')

real = [b for b in ids.values() if not b['test']]
phones = [b for b in real if 0 < b['w'] < 500]
def n(f, bs=real): return sum(1 for b in bs if f(b))
print('since', sys.argv[1], '| Hacker News referrers:', hn, '| addresses loading the front page:', len(pages))
print('browsers:', len(real), '(phones:', len(phones), ') | pressed Start:', n(lambda b: 'start' in b['ev']), '| opened a horse:', n(lambda b: b['met']))
by = {}
for b in real: by[len(b['done'])] = by.get(len(b['done']), 0) + 1
print('horses finished -> browsers:', ', '.join('%d: %d' % (k, by[k]) for k in sorted(by)), '| reached the ride:', n(lambda b: 'finish' in b['ev']))
print('phones: pressed Start', n(lambda b: 'start' in b['ev'], phones), '| opened a horse', n(lambda b: b['met'], phones), '| finished a horse', n(lambda b: b['done'], phones))
last = {}
for b in real:
    if b['stuck'] and 'finish' not in b['ev']: last[b['stuck']] = last.get(b['stuck'], 0) + 1
print('last step reached (not finished): ' + ', '.join('%s x%d' % (k, v) for k, v in sorted(last.items(), key=lambda kv: -kv[1])[:8]))

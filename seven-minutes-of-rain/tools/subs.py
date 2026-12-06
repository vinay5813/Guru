"""Intertitles → out/srt.json (the cards are the subtitles; the .srt lists their text for accessibility)."""
import json, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(os.path.join(D, 'timeline.json')))['SEC']
TXT = [('TITLE', 'SEVEN MINUTES OF RAIN'), ('CARD', 'It was never his bus.'), ('END', 'The End')]
cues = [{'t0': round(S[k]['t0'] + .1, 3), 't1': round(min(S[k]['t1'], S[k]['t0'] + 4.6) - .05, 3), 'text': t} for k, t in TXT]
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
json.dump(cues, open(os.path.join(D, 'out/srt.json'), 'w'), indent=1); print(len(cues), 'cards')

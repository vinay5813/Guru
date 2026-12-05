"""Original photoplay score for "Seven Minutes of Rain": a cinema upright piano that plays every gesture.
Cue sheet: Hurry (D minor) → title (the theme in D minor) → Misterioso (a clock in fifths, glances, the gust, drips)
→ Tenderly (the theme turns F major when the umbrella opens) → SILENCE → the touch → Tenderly II → SILENCE → the bus
(low tremolo, the door chord, the umbrella chord again) → departure → the card's wink → the walk (the theme alone) → final chord.
All timings come from ../timeline.json. Outputs: score.wav, score.json (sync keys), CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or sys.exit('set LIB to the library folder')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR

S.seed(1926)
TL = json.load(open(os.path.join(HERE, '../timeline.json')))
SEC, HIT, DUR = TL['SEC'], TL['HIT'], TL['DUR']
EV, KEYS = [], {}
P = 'upright'
def n(t, p, d, v=.6, pan=0.): EV.append((t, P, p, d, v, pan))
def chord(t, ps, d, v=.6, pan=0., roll=0.):
    for i, p in enumerate(ps): n(t + i * roll, p, d, v * (1 - .03 * i), pan)
def key(name, t=None): KEYS[name] = round(HIT[name] if t is None else t, 4)
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def m2n(m): return NAMES[m % 12] + str(m // 12 - 1)
def midi(p): return int(round(S.midi(p)))
WHITE = [0, 2, 4, 5, 7, 9, 11]
def gliss(t, p0, p1, d, v0=.5, v1=.65):
    a, b = midi(p0), midi(p1); st = 1 if b > a else -1
    ns = [m for m in range(a, b + st, st) if m % 12 in WHITE]
    for i, m in enumerate(ns): u = i / max(1, len(ns) - 1); n(t + u * d, m2n(m), .25, v0 + (v1 - v0) * u, (u - .5) * .4)
def trem(t, ps, d, rate=12, v=.4, cres=0.):
    k, tt = 0, t
    while tt < t + d - 1e-6:
        u = (tt - t) / d
        for p in ps[k % 2]: n(tt, p, 1 / rate * 1.3, max(.05, v + cres * u), 0)
        tt += 1 / rate; k += 1

# the theme (F major), beats at 72 bpm unless played elsewhere: (beat, pitch, length in beats, velocity)
THEME = [(0, 'A4', 1, .55), (1, 'C5', .5, .5), (1.5, 'D5', .5, .5), (2, 'F5', 1.5, .6), (3.5, 'E5', .5, .5),
         (4, 'D5', 1, .55), (5, 'C5', 1, .52), (6, 'A4', 2, .5),
         (8, 'Bb4', 1, .55), (9, 'D5', .5, .5), (9.5, 'E5', .5, .52), (10, 'G5', 1.5, .62), (11.5, 'F5', .5, .52),
         (12, 'E5', 1, .55), (13, 'D5', .5, .5), (13.5, 'C5', .5, .5), (14, 'F5', 2, .58)]
def theme(t0, bpm, beats_max, v=1., transpose=0, minor=False, pan=.15):
    B = 60 / bpm
    for b, p, l, vv in THEME:
        if b >= beats_max: break
        m = midi(p) + transpose
        if minor and m % 12 == midi('A4') % 12 and False: pass
        n(t0 + b * B, m2n(m), min(l, beats_max - b) * B * .97, vv * v, pan)
def lh(t0, bpm, chords, v=.32, pan=-.2):
    """gentle broken-chord left hand: one chord per bar (4 beats), bass + two notes on the off-beats"""
    B = 60 / bpm
    for i, ch in enumerate(chords):
        t = t0 + i * 4 * B
        n(t, ch[0], B * 1.8, v, pan); n(t + B, ch[1], B * .9, v * .8, pan); n(t + 1.5 * B, ch[2], B * .9, v * .75, pan)
        n(t + 2 * B, ch[0], B * 1.4, v * .9, pan); n(t + 3 * B, ch[1], B * .9, v * .75, pan); n(t + 3.5 * B, ch[2], B * .9, v * .7, pan)

# ---------------- HURRY (0–8, D minor, 132): he runs in from the rain ----------------
B = 60 / 132
trem(0.0, [['A5', 'D6'], ['F5', 'C6']], 1.2, 14, .2)                       # the rain, already falling
key('runIn')
run = ['D5', 'E5', 'F5', 'G5', 'A5', 'G5', 'F5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'A5', 'G5', 'F5', 'E5']
bass = ['D2', 'A1', 'D2', 'A1', 'Bb1', 'F2', 'A1', 'E2']
b = 0; i = 0
while HIT['runIn'] + b * B < HIT['skid'] - .05:
    t = HIT['runIn'] + b * B
    n(t, bass[int(b) % 8], B * .4, .5, -.3); chord(t + B / 2, ['F3', 'A3', 'D4'], B * .3, .34, -.1)
    for q in range(4):
        tq = t + q * B / 4
        if tq < HIT['skid'] - .04: n(tq, run[(i + q) % 16], B * .24, .48, .2)
    i += 4; b += 1
key('skid'); chord(HIT['skid'], ['C#1', 'D1', 'D#1', 'E1', 'F1', 'D2'], .6, .85, -.3)      # the skid: a forearm cluster
trem(HIT['skid'] + .5, [['A5', 'D6'], ['F5', 'C6']], .5, 14, .16)
key('shake'); tt = HIT['shake']; k = 0
while tt < 5.75:                                                                         # shaking off: a frantic trill + octave leaps
    n(tt, 'E5' if k % 2 == 0 else 'F5', .1, .42, .15)
    if k % 6 == 0: n(tt, 'D3' if (k // 6) % 2 == 0 else 'D4', .12, .45, -.2)
    tt += .075; k += 1
key('wipe'); n(HIT['wipe'] - .07, 'C#6', .1, .4, .3); n(HIT['wipe'], 'D6', .5, .45, .3)   # her wipe: a grace note, deadpan
key('sit'); n(HIT['sit'] + .4, 'D2', .5, .45, -.3); n(HIT['sit'] + .8, 'A1', .9, .4, -.3)  # he sits: plonk … plonk
trem(7.0, [['A5', 'D6'], ['F5', 'C6']], 1.0, 14, .14, -.08)

# ---------------- TITLE (8–12.5): the theme's first phrase in D minor ----------------
key('title')
chord(HIT['title'], ['D2', 'A2', 'D3'], 3.0, .62, -.3); chord(HIT['title'], ['F4', 'A4', 'D5'], 1.6, .5, .2, roll=.02)
B = 60 / 72
for b, p, l, v in [(1, 'A4', 1, .5), (2, 'C5', .5, .46), (2.5, 'D5', .5, .46), (3, 'F5', 1.5, .55), (4.5, 'E5', .5, .45)]:
    n(HIT['title'] + b * B, p, l * B * .97, v, .15)
chord(HIT['title'] + 3 * B, ['Bb2', 'F3', 'D4'], 1.3, .34, -.2)
chord(HIT['title'] + 5 * B, ['A2', 'E3', 'C#4'], 1.0, .32, -.2)

# ---------------- WAIT (12.5–25): Misterioso, a clock in fifths, the glances, the gust, the drips ----------------
t = SEC['WAIT']['t0'] + .1; k = 0
while t < SEC['UMB']['t0'] - .2:
    if not (HIT['gust'] - .1 < t < HIT['gust'] + 2.6):
        n(t, 'D2' if k % 2 == 0 else 'A2', .25, .3, -.3)                              # tick … tock
    t += 60 / 72; k += 1
chord(SEC['WAIT']['t0'] + .1, ['D3', 'F3', 'A3'], 3.2, .24, -.1)
key('look1'); n(HIT['look1'], 'E5', .5, .38, .2); n(HIT['look1'] + .25, 'G5', .7, .36, .2)          # a sideways glance
key('turn1'); n(HIT['turn1'], 'Bb5', .4, .4, .25)                                                     # she turns
key('snap1'); chord(HIT['snap1'], ['C#4', 'G4'], .12, .55, .1)                                      # he snaps front: staccato
chord(16.4, ['D3', 'F3', 'A3'], 1.6, .22, -.1)
key('look2'); n(HIT['look2'], 'G5', .5, .4, .2); n(HIT['look2'] + .25, 'A5', .7, .38, .2)
key('turn2'); n(HIT['turn2'], 'C6', .4, .42, .25)
key('snap2'); chord(HIT['snap2'], ['D4', 'G#4'], .12, .58, .1)
key('gust'); trem(HIT['gust'], [['C#4', 'G4'], ['E4', 'Bb4']], 2.4, 12, .18, .3)                  # the gust: a swelling diminished tremolo
gliss(HIT['gust'] + .1, 'C4', 'C6', .6, .3, .45)
for nm, p in [('drip1', 'C7'), ('drip2', 'A6'), ('drip3', 'F6')]:                                    # plink, plink … plonk
    key(nm); n(HIT[nm], p, .5, .42, .3)
n(HIT['drip3'] + .45, 'F3', .8, .3, -.1)

# ---------------- UMB (25–35): the umbrella; the theme turns F major ----------------
key('hesitate'); tt = HIT['hesitate']; k = 0
while tt < HIT['hesitate'] + .95: n(tt, 'G5' if k % 2 == 0 else 'A5', .1, .3 + .1 * (tt - HIT['hesitate']), .15); tt += .085; k += 1   # nervous trill
key('open'); chord(HIT['open'], ['F2', 'C3', 'A3', 'F4', 'A4', 'C5', 'F5'], 2.6, .62, 0, roll=.035)  # it opens: a rolled chord
key('slide')
T0 = HIT['slide']
theme(T0, 72, 8, .95)
lh(T0, 72, [['F2', 'A3', 'C4'], ['Bb1', 'D3', 'F3']])
key('upLook'); n(HIT['upLook'], 'C6', .6, .32, .3)
key('atHer'); n(HIT['atHer'], 'F5', .1, .2, .3)
chord(T0 + 8 * 60 / 72, ['C3', 'E3', 'G3', 'Bb3'], 1.4, .3, -.1)                                    # half-close, a breath
key('drop'); gliss(HIT['drop'], 'C6', 'F4', .9, .5, .35)                                            # the glove slips
key('land'); chord(HIT['land'], ['F1', 'C2'], .9, .55, -.3)                                         # plonk
n(36.6, 'A4', 1.2, .22, .1); n(37.2, 'G4', .9, .18, .1)                                            # … and the music runs out


# ---------------- SILENCE 1 (38–43) → the touch ----------------

key('touch'); n(HIT['touch'] - .08, 'G#6', .12, .32, .3); n(HIT['touch'], 'A6', 2.2, .46, .3)      # the first sound after the silence

# ---------------- HAND + SMILE (43.6–55): Tenderly II, the theme, full ----------------
T1 = 44.0
theme(T1, 72, 12, 1.0)
lh(T1, 72, [['F2', 'A3', 'C4'], ['Bb1', 'D3', 'F3'], ['G1', 'Bb2', 'E3']], .3)
key('smile1'); n(HIT['smile1'], 'C6', .5, .3, .35); n(HIT['smile1'] + .2, 'F6', .9, .3, .35)       # each smile: a small rise
key('smile2'); n(HIT['smile2'], 'D6', .5, .3, .35); n(HIT['smile2'] + .2, 'A6', .9, .3, .35)
chord(T1 + 12 * 60 / 72, ['F2', 'C3', 'A3', 'F4'], 1.8, .34, -.1); n(T1 + 12 * 60 / 72, 'F5', 1.6, .44, .15)


# ---------------- BUS (55–65): silence, the low tremolo, the doors, the echo ----------------

key('rumble'); trem(HIT['rumble'], [['D1', 'A1'], ['C#1', 'G#1']], HIT['busStop'] - HIT['rumble'] + .3, 11, .22, .3)
key('busStop'); chord(HIT['busStop'], ['D1', 'A1', 'D2'], 1.4, .5, -.3)
key('doors'); chord(HIT['doors'], ['Bb2', 'F3', 'D4', 'F4', 'Bb4'], 1.6, .45, 0, roll=.03)
key('stand'); n(HIT['stand'], 'D4', .8, .3, .1); n(HIT['stand'] + .6, 'E4', .8, .28, .1)
key('echo'); chord(HIT['echo'], ['F2', 'C3', 'A3', 'F4', 'A4', 'C5', 'F5'], 2.0, .42, 0, roll=.035)  # the umbrella chord, again, softer
key('keep'); n(HIT['keep'], 'A5', .7, .34, .2); n(HIT['keep'] + .35, 'G5', 1.0, .3, .2)
key('board'); n(HIT['board'], 'F2', 1.4, .42, -.3)
key('doorsShut'); chord(HIT['doorsShut'], ['C3', 'G3'], .15, .45, -.1)

# ---------------- DEPART (65–70.5): the bus pulls away; her hand at the window ----------------
key('pullOut'); trem(HIT['pullOut'], [['D1', 'A1'], ['C#1', 'G#1']], 1.6, 11, .3, -.25)
key('wave'); n(HIT['wave'], 'C6', .2, .3, .3); n(HIT['wave'] + .12, 'D6', .2, .3, .3); n(HIT['wave'] + .24, 'F6', .9, .34, .3)
theme(66.8, 60, 4, .8)
chord(66.8, ['F2', 'C3', 'A3'], 3.2, .26, -.2)
chord(68.8, ['D2', 'A2', 'F3'], 2.2, .24, -.2)

# ---------------- CARD (70.5–74): one held chord and a wink ----------------
key('card'); chord(HIT['card'], ['Bb1', 'F2', 'D3', 'F3', 'A3'], 3.2, .36, -.1, roll=.03)
n(HIT['card'] + 1.6, 'E6', .1, .3, .3); n(HIT['card'] + 1.68, 'F6', .9, .34, .3)

# ---------------- WALK (74–83): the theme alone, changed, ending in the major ----------------
key('walk'); T2 = HIT['walk']; Bw = 60 / 66
theme(T2, 66, 8, .9)
for i, p in enumerate(['F2', 'C3', 'Bb1', 'F2']): n(T2 + i * 2 * Bw, p, 2 * Bw, .26, -.25)
n(T2 + 8 * Bw, 'G4', .9 * Bw, .42, .15); n(T2 + 9 * Bw, 'A4', 1.5 * Bw, .44, .15)


# ---------------- END: the final chord dies away ----------------
key('end'); chord(HIT['end'], ['F1', 'F2', 'C3', 'A3'], 5.0, .48, -.2); chord(HIT['end'], ['C5', 'F5', 'A5', 'C6'], 4.0, .42, .2, roll=.04)


mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.3, mix=.15)
mix = mix[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
# true silences: the music is gone in SILENCE 1 (38–43) and SILENCE 2 (55–56)
pts = [(0, 0), (37.6, 0), (38.0, -60), (HIT['touch'] - .12, -60), (HIT['touch'] - .1, 0), (54.6, 0), (55.0, -60), (HIT['rumble'] - .02, -60), (HIT['rumble'], 0), (DUR + 1, 0)]
gdb = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
mix = (mix * (10 ** (gdb / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
json.dump({'keys': KEYS}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))

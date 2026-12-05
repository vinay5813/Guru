// Seven Minutes of Rain — the cue sheet: single source of truth for picture, score, mix and cue check.
export const FPS = 24;

// [name, start s, bpm, cue-sheet mood]
const SECS = [
  ['HURRY',  0.0, 132, 'Hurry: he runs in from the rain'],
  ['TITLE',  8.0,  72, 'title card, the theme in D minor'],
  ['WAIT',  12.5,  72, 'Misterioso: the glances, the gust, the drips'],
  ['UMB',   25.0,  72, 'Tenderly: the umbrella opens (push-in)'],
  ['GLOVE', 35.0,  72, 'iris on the dropped glove; SILENCE from 38.0'],
  ['HAND',  40.5,  72, 'the hand-over; the touch at 43.0'],
  ['SMILE', 47.0,  72, 'Tenderly II: the smile, the print warms'],
  ['BUS',   55.0,  60, 'SILENCE, then the bus (reverse angle)'],
  ['DEPART',65.0,  60, 'the bus pulls away'],
  ['CARD',  70.5,  60, 'card: "It was never his bus."'],
  ['WALK',  74.0,  66, 'he walks off into the rain; fade to black'],
  ['END',   83.0,  66, 'The End; curtains close; run-out'],
];
export const DUR = 90.0;
export const SEC = {};
SECS.forEach(([name, t0, bpm, mood], i) => {
  const t1 = i + 1 < SECS.length ? SECS[i + 1][1] : DUR;
  SEC[name] = { name, t0, t1, dur: +(t1 - t0).toFixed(4), bpm, beat: 60 / bpm, mood };
});
export const secAt = tt => { for (const k in SEC) if (tt < SEC[k].t1) return SEC[k]; return SEC.END; };

// Named hits (seconds). The picture lands on these and the score writes a cue for each one.
export const HIT = {
  runIn: 1.2, skid: 3.0, shake: 4.0, wipe: 6.0, sit: 6.6,
  title: 8.0,
  look1: 14.0, turn1: 15.2, snap1: 15.4, look2: 17.6, turn2: 18.4, snap2: 18.6,
  gust: 20.5, drip1: 21.4, drip2: 22.2, drip3: 23.0,
  hesitate: 25.0, open: 26.3, slide: 27.5, under: 30.0, upLook: 30.5, atHer: 32.0,
  drop: 35.0, land: 36.0, silence1: 38.0, reach: 39.3, lift: 40.0,
  touch: 43.0, smile1: 48.5, smile2: 50.5,
  silence2: 55.0, lights: 55.5, rumble: 56.0, busStop: 59.0, doors: 59.5, stand: 60.0, echo: 61.8, keep: 63.5, board: 64.2, doorsShut: 64.7,
  pullOut: 65.3, wave: 66.0,
  card: 70.5,
  walk: 74.6, fade: 80.5,
  end: 83.0, curtainOut: 87.6,
};

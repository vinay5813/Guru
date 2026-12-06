// Seven Minutes of Rain — film assembly.
// shot paints a tonal 4:3 frame (+ a colour mask for the red umbrella) → Redraw (ink, wash steps, boiling hatch) → rain
// → iris → FilmPost (silver/sepia print, grain, flicker, weave, scratches, burn; the mask keeps its red) → section tint
// → dust → the 4:3 gate between theatre curtains. Motion is sampled at 16 fps (18 in the hurried opening).
import { Redraw } from './engine/redraw.js';
import { FilmPost, damage } from './engine/film.js';
import { intertitle, iris, theatre } from './engine/cards.js';
import { setFrame, S as IS, grey } from './engine/ink.js';
import { SEC, DUR as D, HIT, secAt } from './timeline.js';
import { CARDS } from './cardspecs.js';
import * as SH from './shots.js';

export const DUR = D;
const W = 1920, H = 1080, FW = 1440, FH = 1080, GATE = { x: 240, y: 0, w: FW, h: FH };
const mk = () => { const c = document.createElement('canvas'); c.width = FW; c.height = FH; return c; };
const fc = mk(), fg = fc.getContext('2d'), mc = mk(), mg = mc.getContext('2d'), rc = mk(), rg = rc.getContext('2d');
let RD = null, FP = null;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (x, a, b) => clamp((x - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;

// per-section print: str = damage, sepia, fps = motion sampling, crank = projector feel, cold = blue tint, rose = warm tint
const LOOK = {
  HURRY: { str: .78, sepia: .06, fps: 18, crank: 1.25, cold: .5 },
  TITLE: { str: .55, sepia: .1, fps: 16, cold: .25 },
  WAIT: { str: .62, sepia: .08, fps: 16, cold: .46 },
  UMB: { str: .52, sepia: [.1, .2], fps: 16, cold: [.42, .2] },
  GLOVE: { str: .45, sepia: .2, fps: 16, cold: .18 },
  HAND: { str: .4, sepia: .24, fps: 16, cold: .1 },
  SMILE: { str: .32, sepia: [.24, .36], fps: 16, cold: 0, rose: [0, .3] },
  BUS: { str: .66, sepia: .08, fps: 16, cold: .5 },
  DEPART: { str: .55, sepia: [.1, .2], fps: 16, cold: [.42, .2] },
  CARD: { str: .45, sepia: .26, fps: 16 },
  WALK: { str: .4, sepia: .3, fps: 16, amber: .22 },
  END: { str: .45, sepia: .3, fps: 16 },
};
const val = (v, k) => Array.isArray(v) ? lerp(v[0], v[1], k) : (v ?? 0);

// rain: slanted streaks over the inked frame (light and dark), splashes on the ground band; slant grows in the gust
function rain(g, t, frame, o = {}) {
  const slant = o.slant ?? .16, n = o.n ?? 260, R = i => { const x = Math.sin((i + frame * 131.7) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = R(i) * (FW + 400) - 200, y = R(i + 7.1) * (FH + 200) - 200, len = 40 + R(i + 3.3) * 70;
    const dark = R(i + 5.5) < .35;
    g.strokeStyle = dark ? `rgba(40,40,44,${.18 + R(i + 1.7) * .2})` : `rgba(250,250,252,${.25 + R(i + 1.7) * .35})`;
    g.lineWidth = .8 + R(i + 9.9) * 1.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - slant * len, y + len); g.stroke();
  }
  if (o.ground) for (let i = 0; i < 40; i++) {
    const x = R(i + 40) * FW, y = o.ground[0] + R(i + 41) * (o.ground[1] - o.ground[0]), r = 4 + R(i + 42) * 12;
    g.strokeStyle = `rgba(245,245,248,${.35 + R(i + 43) * .3})`; g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(x, y, r, r * .3, 0, 0, 7); g.stroke();
  }
  g.restore();
}

export function renderFilm(g, t, Q) {
  RD = RD || new Redraw(FW, FH); FP = FP || new FilmPost(FW, FH);
  const sec = secAt(t), look = LOOK[sec.name], frame = Math.floor(t * 24 + 1e-6);
  const ta = Math.floor(t * look.fps + 1e-6) / look.fps;            // hand-cranked motion sampling
  const k = seg(t, sec.t0, sec.t1);
  for (const x of [fg, mg, rg]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  mg.clearRect(0, 0, FW, FH);
  let src = fc, exposure = 1, useMask = false;
  const card = CARDS[sec.name];
  if (card) {
    intertitle(fg, FW, FH, card, t - sec.t0);
  } else {
    setFrame(ta, { boil: 1 }); IS.sepLine = .5;
    fg.fillStyle = '#fff'; fg.fillRect(0, 0, FW, FH);
    fg.save(); mg.save();
    const setA = !(sec.name === 'BUS' || sec.name === 'DEPART');
    if (setA) SH.shotA(fg, mg, ta); else SH.shotB(fg, mg, ta);
    fg.restore(); mg.restore();
    const inked = RD.render(fc, { frame });
    rg.drawImage(inked, 0, 0);
    // rain in front of everything (the camera is out in it); in the close shots the drops are bigger and fewer
    const C = setA ? SH.camA(ta) : { z: 1, fx: 720, fy: 540 };
    const gust = sec.name === 'WAIT' ? ss(seg(t, HIT.gust - .3, HIT.gust + .4)) * (1 - ss(seg(t, 24, 25))) : 0;
    const lighter = sec.name === 'WALK' ? .6 : 1;
    const gy = setA ? SH.toFilm(C, [0, SH.A.gy + 70])[1] : SH.B.road - 80;
    rain(rg, t, frame, { slant: .16 + gust * .55, n: Math.round((C.z > 1.5 ? 150 : 260) * lighter * (1 + gust * .6)), ground: [Math.min(FH - 10, gy), FH] });
    src = rc; useMask = true;
    if (sec.name === 'WALK') exposure = 1 - ss(seg(t, HIT.fade, SEC.WALK.t1 - .15));
  }
  // iris masks happen in the camera, so they are printed (aged) with the frame
  const ir = irisAt(t);
  if (ir) {
    if (src !== rc) { rg.setTransform(1, 0, 0, 1, 0, 0); rg.drawImage(src, 0, 0); src = rc; }
    iris(rg, FW, FH, ir.x, ir.y, ir.r, 4);
    mg.save(); mg.globalCompositeOperation = 'destination-in'; mg.beginPath(); mg.arc(ir.x, ir.y, Math.max(.1, ir.r), 0, 7); mg.fill(); mg.restore();
  }
  const fp = { frame, strength: look.str, sepia: val(look.sepia, k), crank: look.crank ?? 1, exposure };
  if (card) fp.halation = 1.4;
  const dev = FP.render(src, fp, useMask ? mc : null);
  theatre(g, W, H, GATE, Math.max(.3, FP.mean * exposure), 1);
  g.save(); g.beginPath(); g.roundRect(GATE.x, GATE.y, GATE.w, GATE.h, 22); g.clip();
  g.drawImage(dev, GATE.x, GATE.y);
  // period tint of the section: cold blue in the rain and at the bus, rose at the smile, amber at the end
  const tint = (rgb, a) => { if (a <= 0) return; g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${rgb},${a})`; g.fillRect(GATE.x, GATE.y, FW, FH); g.globalCompositeOperation = 'source-over'; };
  tint('170,192,228', val(look.cold, k)); tint('255,205,196', val(look.rose, k)); tint('255,222,170', val(look.amber, k));
  damage(g, GATE.x, GATE.y, FW, FH, frame, look.str);
  g.restore();
  const curtain = 1 - ss((t - HIT.curtainOut) / 1.4);
  if (curtain < 1) curtainsOver(g, curtain, .55);
}

function curtainsOver(g, open, spill) {
  const cover = (1 - open) * (W / 2 + 10);
  if (cover < 1) return;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  theatre(x, W, H, { x: W / 2, y: 0, w: 0, h: H }, spill, 1);
  g.save();
  g.drawImage(c, 0, 0, W / 2, H, cover - W / 2, 0, W / 2, H);
  g.drawImage(c, W / 2, 0, W / 2, H, W - cover, 0, W / 2, H);
  g.save(); g.beginPath(); g.rect(0, 0, cover, H); g.rect(W - cover, 0, cover, H); g.clip();
  g.globalCompositeOperation = 'screen';
  const fl = g.createRadialGradient(W / 2, H + 120, 60, W / 2, H + 120, 1250);
  fl.addColorStop(0, 'rgba(255,170,110,.42)'); fl.addColorStop(.55, 'rgba(170,70,50,.16)'); fl.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fl; g.fillRect(0, 0, W, H); g.restore();
  for (const [x0, dir] of [[cover, -1], [W - cover, 1]]) { const gr = g.createLinearGradient(x0, 0, x0 + dir * 60, 0); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(Math.min(x0, x0 + dir * 60), 0, 60, H); }
  g.restore();
}

// iris in / out (film coordinates, tracking the subject through the camera)
function irisAt(t) {
  const full = 1900;
  if (t >= SEC.GLOVE.t0 && t < SEC.HAND.t0) {                 // closes on the glove on the pavement
    const c = SH.irisA(t), r = lerp(full, 330, ss(seg(t, 36.2, 37.4)));
    return { x: c[0], y: c[1], r };
  }
  if (t >= SEC.HAND.t0 && t < 42.0) {                         // opens again on the hand-over
    const c = SH.irisA(t), r = lerp(330, full, ss(seg(t, SEC.HAND.t0 + .1, 42.0)));
    return { x: c[0], y: c[1], r };
  }
  if (t >= SEC.SMILE.t0 && t < SEC.BUS.t0) {                  // a soft iris around the two faces for the smile
    const c = SH.irisA(t), r = lerp(full, 530, ss(seg(t, SEC.SMILE.t0, 48.3)));
    return { x: c[0], y: c[1], r };
  }
  return null;
}

export function events() {
  const ev = [];
  for (const k in SEC) ev.push({ t: SEC[k].t0, type: 'section', name: k });
  for (const k in HIT) ev.push({ t: HIT[k], type: 'hit', name: k });
  return ev.sort((a, b) => a.t - b.t);
}
// every text on screen, for readcheck (the cards; the bus route board passes by)
export function texts(t) {
  const sec = secAt(t), card = CARDS[sec.name];
  if (card) return [{ id: sec.name, text: card.lines.map(l => l.text).join(' '), x0: GATE.x + 80, y0: 200, x1: GATE.x + FW - 80, y1: 880, pass: !!card.fine }];
  return SH.TEXT_BUS(t);
}

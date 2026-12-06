// Cast and props of "Seven Minutes of Rain" (all original). Values are print densities (0 = black, 1 = white).
import { form, stroke, catmull, grey, pathOf, ellipsePts, rectPts } from './engine/ink.js';
import { torsoPoint } from './engine/figure.js';
import { PROFILE_ADULT, FRONT_ADULT } from './engine/heads.js';

const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function headShape(H, frontPts, profPts, backPts) {
  const w = ss(.35, .95, H.p);
  const base = H.front >= 0 ? frontPts : (backPts || frontPts);
  const fm = H.front >= 0 ? H.f : -H.f;
  return base.map((q, i) => { const r = profPts[i]; return [lerp(q[0] * fm, r[0] * H.f, w) * H.sc, lerp(q[1], r[1], w) * H.sc]; });
}
const loop = (pts, n = 5) => catmull(pts, true, n);

// ---------------- HIM: a clerk in a dark overcoat and a soft flat cap ----------------
const capF = [[-.42, -.2], [-.45, -.34], [-.34, -.5], [0, -.55], [.34, -.5], [.45, -.34], [.42, -.2], [.3, -.17], [0, -.15], [-.3, -.17]];
const capP = [[-.44, -.1], [-.48, -.28], [-.38, -.47], [-.06, -.55], [.26, -.52], [.48, -.38], [.62, -.27], [.55, -.22], [.3, -.24], [-.2, -.12]];
const capB = [[-.42, -.12], [-.46, -.3], [-.34, -.5], [0, -.55], [.34, -.5], [.46, -.3], [.42, -.12], [.3, -.1], [0, -.08], [-.3, -.1]];
const hisHairF = [[-.37, -.05], [-.38, -.22], [-.2, -.3], [.2, -.3], [.38, -.22], [.37, -.05], [.3, -.12], [-.3, -.12]];
const hisHairP = [[-.4, .2], [-.45, -.05], [-.3, -.25], [.1, -.28], [.25, -.22], [.2, -.14], [-.05, -.08], [-.25, .2]];
export const HIM = {
  name: 'Him', body: 'adult', line: .028,
  skin: { v: .8 }, handW: .32, neckW: .4,
  leg: { v: .2, w: [.58, .46, .4], folds: true },
  shoe: { v: .1 },
  arm: { v: .2, w: [.46, .4, .34], sleeve: 1 },
  torso: { v: .2, grad: .2 },
  torsoW: 1.06, torsoD: 1.1,
  skirt: { front: true, v: .2, top: 1.0, len: 2.35, wz: .72, fx: .36, topW: 1, hemW: 1.3, hatch: .25 },
  torsoDetail(g, J, pr, s, lw) {
    if (s < 14 || pr.cy < -.3) return;
    const T = (xf, y, xs) => torsoPoint(J, pr, xf, y, xs);
    // the coat's lapels and a pale shirt + tie in the V
    form(g, loop([T(-.26, 2.34, .14), T(0, 1.7, .44), T(.26, 2.34, .3)], 3), { v: .9, line: lw * .8, grad: .1, seed: 236 });
    stroke(g, [T(0, 2.25, .3), T(0, 1.78, .44)], lw * 1.8, { color: grey(.35), seed: 237 });
    stroke(g, [T(-.34, 2.3, .1), T(-.05, 1.6, .42), T(-.1, 1.1, .43)], lw * .9, { seed: 238 });
    stroke(g, [T(.34, 2.3, .3), T(.05, 1.6, .42)], lw * .9, { seed: 239 });
    for (let i = 0; i < 2; i++) { const q = T(-.12, 1.38 - i * .32, .44); g.fillStyle = grey(.55); g.beginPath(); g.arc(q[0], q[1], s * .03, 0, 7); g.fill(); }
  },
  head: {
    skin: .8, jaw: 1.04, chinW: .46, brow: 2.0, lip: .38, profile: PROFILE_ADULT,
    hairBack(g, H) { form(g, loop(headShape(H, hisHairF, hisHairP)), { v: .15, line: H.lw * .8, grad: .1, hatch: .2, seed: 211 }); },
    hat(g, H) {
      const pts = loop(headShape(H, capF, capP, capB), 5);
      form(g, pts, { v: .3, line: H.lw, grad: .22, hatch: .3, seed: 221, shade: { off: H.sc * .06, a: .12, hatch: .2, seed: 229 } });
      // the seam of the crown and the button
      const a = headShape(H, [[-.3, -.42]], [[-.3, -.44]])[0], b = headShape(H, [[.3, -.42]], [[.4, -.38]])[0], c = headShape(H, [[0, -.54]], [[0, -.54]])[0];
      stroke(g, [a, [c[0], c[1] + .04 * H.sc], b], H.lw * .5, { seed: 223, alpha: .7 });
      g.fillStyle = grey(.2); g.beginPath(); g.arc(c[0], c[1], .03 * H.sc, 0, 7); g.fill();
      const sh = headShape(H, [[-.38, -.17], [0, -.13], [.38, -.17], [.34, -.1], [0, -.07], [-.34, -.1]], [[-.25, -.1], [.2, -.2], [.5, -.2], [.44, -.13], [.2, -.13], [-.2, -.04]]);
      g.fillStyle = 'rgba(30,24,20,.24)'; pathOf(g, loop(sh, 3)); g.fill();
    },
  },
};

// ---------------- HER: a light belted coat, a cloche hat, dark gloves ----------------
const clocheF = [[-.47, -.02], [-.48, -.28], [-.37, -.5], [0, -.58], [.37, -.5], [.48, -.28], [.47, -.02], [.36, -.1], [0, -.17], [-.36, -.1]];
const clocheP = [[-.5, .1], [-.52, -.24], [-.4, -.5], [-.04, -.59], [.3, -.53], [.46, -.34], [.5, -.12], [.4, -.13], [.12, -.18], [-.3, .02]];
const clocheB = [[-.47, .08], [-.5, -.26], [-.37, -.5], [0, -.58], [.37, -.5], [.5, -.26], [.47, .08], [.3, .1], [0, .12], [-.3, .1]];
const bobF = [[-.44, .22], [-.45, -.05], [-.3, -.2], [0, -.22], [.3, -.2], [.45, -.05], [.44, .22], [.34, .2], [.34, .02], [-.34, .02], [-.34, .2]];
const bobP = [[-.42, .26], [-.5, -.02], [-.35, -.2], [0, -.22], [.2, -.2], [.18, -.1], [.0, .0], [-.1, .02], [-.1, .2], [-.2, .26], [-.32, .28]];
export const HER = {
  name: 'Her', body: 'adult', line: .027,
  skin: { v: .84 }, handW: .28, neckW: .34, handV: .36,
  leg: { v: .7, w: [.42, .32, .26], folds: false },
  shoe: { v: .14 },
  arm: { v: .76, w: [.38, .33, .28], sleeve: 1 },
  torso: { v: .76, grad: .2 },
  torsoW: .9, torsoD: .92,
  skirt: { front: true, v: .76, top: 1.0, len: 2.7, wz: .66, fx: .38, topW: 1, hemW: 1.45, hatch: 0 },
  torsoDetail(g, J, pr, s, lw) {
    if (s < 14) return;
    const T = (xf, y, xs) => torsoPoint(J, pr, xf, y, xs);
    if (pr.cy > -.3) {
      // a wide shawl collar and the belt
      form(g, loop([T(-.4, 2.34, .1), T(-.1, 1.62, .42), T(.12, 1.62, .44), T(.4, 2.34, .34), T(0, 2.2, .3)], 3), { v: .62, line: lw * .8, grad: .1, seed: 246 });
      stroke(g, [T(-.68, 1.02, -.3), T(0, .98, .43), T(.68, 1.02, .42)], s * .09, { color: grey(.45), seed: 247 });
      const b = T(.05, 1.0, .43); form(g, rectPts(b[0] - s * .08, b[1] - s * .06, s * .16, s * .12), { v: .85, line: lw * .7, seed: 248 });
    } else stroke(g, [T(-.68, 1.02, 0), T(.68, 1.02, 0)], s * .09, { color: grey(.45), seed: 249 });
  },
  head: {
    skin: .86, jaw: .9, chinW: .4, brow: 1.1, lip: .22, profile: PROFILE_ADULT, front: FRONT_ADULT, makeup: 1, nose: .85, eyeH: 1.1,
    hairBack(g, H) { form(g, loop(headShape(H, bobF, bobP)), { v: .12, line: H.lw * .8, grad: .1, hatch: .3, seed: 311 }); },
    hat(g, H) {
      form(g, loop(headShape(H, clocheF, clocheP, clocheB), 5), { v: .38, line: H.lw, grad: .24, hatch: .2, seed: 321, shade: { off: H.sc * .06, a: .14, hatch: .2, seed: 329 } });
      // the ribbon band with a small bow
      const band = headShape(H, [[-.47, -.12], [0, -.24], [.47, -.12]], [[-.5, -.06], [.1, -.26], [.48, -.2]], [[-.47, -.06], [0, -.04], [.47, -.06]]);
      stroke(g, catmull(band, false, 5), H.lw * 2.2, { color: grey(.16), seed: 322 });
      if (H.front > -.3) { const c = headShape(H, [[-.34, -.18]], [[-.2, -.22]])[0]; form(g, ellipsePts(c[0], c[1], .07 * H.sc, .05 * H.sc, .5, 10), { v: .16, line: H.lw * .6, seed: 323 }); }
    },
  },
};

// ---------------- props ----------------
export const RED = '#b5261c';
// the umbrella. (x,y) = where the hand grips the shaft; ang = direction from the grip to the tip (radians, -PI/2 = straight up)
// open 0..1; size L px = shaft length. col: colour for the mask pass (null = tonal)
export function drawUmbrella(g, x, y, ang, L, open = 1, col = null) {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  const P = (a, b) => [x + ux * a * L + nx * b * L, y + uy * a * L + ny * b * L];
  const st = col ? { color: col } : null;
  const fill = (pts, v, o = {}) => col ? (g.fillStyle = col, pathOf(g, pts), g.fill()) : form(g, pts, { v, line: o.line ?? Math.max(1.2, L * .012), grad: o.grad ?? .25, seed: o.seed ?? 801, hatch: o.hatch ?? 0, shade: o.shade });
  // the canopy: from closed (a slim furled spindle along the shaft) to open (a wide dome with scalloped edge)
  const o = Math.max(0, Math.min(1, open));
  const tip = 1.0, top = .98, rib = lerp(.62, .5, o), half = lerp(.075, .62, o);
  // dome: an arc from one rib end over the crown to the other, then the scalloped rim back
  const nA = 14, arc = [], rim = [];
  for (let i = 0; i <= nA; i++) { const s = -1 + 2 * i / nA; arc.push(P(rib + (top - rib) * Math.sqrt(Math.max(0, 1 - s * s)) * lerp(1, .9, o) + (1 - o) * .0, s * half)); }
  const nRib = 8;
  for (let i = nRib; i >= 0; i--) { const s = -1 + 2 * i / nRib; rim.push(P(rib, s * half)); if (i > 0) { const s2 = -1 + 2 * (i - .5) / nRib; rim.push(P(rib + .055 * o, s2 * half)); } }
  const crown = P(top, 0);
  const canopy = [...arc, ...rim];
  if (!col) {
    // shaft + handle under the canopy
    stroke(g, [P(-.02, 0), P(tip, 0)], Math.max(1.4, L * .025), { seed: 803 });
    const hk = catmull([P(0, 0), P(-.08, 0), P(-.13, .05), P(-.12, .11), P(-.07, .12)], false, 6);
    stroke(g, hk, Math.max(2, L * .04), { seed: 804, color: grey(.25) });
  } else {
    g.strokeStyle = col; g.lineWidth = Math.max(1.4, L * .03); g.lineCap = 'round';
    g.beginPath(); const a = P(-.02, 0), b = P(.5, 0); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  }
  fill(canopy, .36, { seed: 802, grad: .3, hatch: .15, shade: L * .04 });
  if (!col && o > .2) for (let i = 1; i < nRib; i++) { const s = -1 + 2 * i / nRib; const mid = rib + (top - rib) * Math.sqrt(1 - s * s) * .9; stroke(g, catmull([crown, P(lerp(top, mid, .6), s * half * .55), P(rib, s * half)], false, 4), Math.max(.8, L * .008), { seed: 805 + i, alpha: .6 }); }
  if (!col) stroke(g, [crown, P(top + .06, 0)], Math.max(1.4, L * .02), { seed: 815 });     // ferrule
}
// a lady's glove lying flat or held: (x,y) centre, ang, len px
export function drawGlove(g, x, y, ang, len, o = {}) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const L = len, w = L * .36;
  const pts = catmull([[-L * .5, -w * .55], [-L * .05, -w * .62], [L * .2, -w * .7], [L * .5, -w * .55], [L * .52, -w * .2], [L * .5, w * .1], [L * .42, w * .35],
    [L * .22, w * .42], [L * .12, w * .85], [-.02 * L, w * .78], [-L * .05, w * .5], [-L * .5, w * .5]], true, 4);
  form(g, pts, { v: o.v ?? .2, line: Math.max(1.2, L * .025), grad: .2, seed: 831, hatch: .2, shade: L * .04 });
  for (const k of [-.3, 0, .3]) stroke(g, [[L * .25, k * w], [L * .5, k * w * .9]], Math.max(.8, L * .015), { seed: 832 + k * 10, color: grey(.4), alpha: .8 });
  stroke(g, [[-L * .45, -w * .5], [-L * .45, w * .45]], Math.max(1, L * .02), { seed: 836, color: grey(.4) });     // cuff
  g.restore();
}
// a folded newspaper
export function drawPaper(g, x, y, ang, w, h, o = {}) {
  g.save(); g.translate(x, y); g.rotate(ang);
  form(g, catmull([[-w / 2, -h / 2], [0, -h / 2 - h * .08 * (o.sag ?? 0)], [w / 2, -h / 2], [w / 2 + w * .02, h / 2], [0, h / 2 + h * .1 * (o.sag ?? 0)], [-w / 2, h / 2]], true, 3), { v: .86, line: Math.max(1.2, w * .01), grad: .2, seed: 841, shade: h * .05 });
  g.fillStyle = grey(.45, .7);
  for (let i = 0; i < 5; i++) g.fillRect(-w * .42 + (i % 2) * w * .46, -h * .3 + Math.floor(i / 2) * h * .22, w * .36, h * .05);
  g.restore();
}
// the street clock on its post: hands from minutes past six
export function drawClock(g, x, ground, r, minutes) {
  const top = ground - r * 9.2;
  form(g, [[x - r * .16, ground], [x + r * .16, ground], [x + r * .11, top + r], [x - r * .11, top + r]], { v: .16, line: 2, seed: 851, cyl: -Math.PI / 2 });
  form(g, [[x - r * .3, ground], [x + r * .3, ground], [x + r * .22, ground - r * .9], [x - r * .22, ground - r * .9]], { v: .18, line: 2, seed: 852, shade: 4 });
  const cy = top;
  form(g, ellipsePts(x, cy, r * 1.18, r * 1.18, 0, 40), { v: .16, line: 2.4, seed: 853, shade: r * .08 });
  form(g, ellipsePts(x, cy, r, r, 0, 40), { v: .93, line: 2, grad: .12, seed: 854 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(g, [[x + Math.sin(a) * r * .8, cy - Math.cos(a) * r * .8], [x + Math.sin(a) * r * .92, cy - Math.cos(a) * r * .92]], i % 3 ? r * .03 : r * .07, { seed: 860 + i }); }
  const mA = minutes / 60 * Math.PI * 2, hA = (6 + minutes / 60) / 12 * Math.PI * 2;
  stroke(g, [[x, cy], [x + Math.sin(hA) * r * .5, cy - Math.cos(hA) * r * .5]], r * .1, { seed: 871 });
  stroke(g, [[x, cy], [x + Math.sin(mA) * r * .8, cy - Math.cos(mA) * r * .8]], r * .06, { seed: 872 });
  g.fillStyle = grey(.1); g.beginPath(); g.arc(x, cy, r * .07, 0, 7); g.fill();
  form(g, [[x - r * .5, cy - r * 1.18], [x + r * .5, cy - r * 1.18], [x, cy - r * 1.7]], { v: .18, line: 2, seed: 873 });
}
// the motor omnibus (side view, travelling screen-right). x = front bumper; y = road line. door 0 = shut, 1 = folded open
export function drawBus(g, x, y, s, o = {}) {
  const Lb = s * 15, Hb = s * 6.4, x0 = x - Lb, top = y - Hb;
  const door = o.door ?? 0;
  // body
  form(g, catmull([[x0, y - s * .9], [x0, top + s * .9], [x0 + s * .4, top + s * .2], [x0 + s * 2, top], [x - s * 1.6, top], [x - s * .4, top + s * .5], [x, top + s * 1.6], [x + s * .1, y - s * 1.2], [x, y - s * .9]], true, 4),
    { v: .32, line: 2.6, grad: .22, seed: 901, shade: s * .3, hatch: .1 });
  // roof rail with the route board
  form(g, rectPts(x0 + s * 1.6, top - s * .55, Lb - s * 3.6, s * .6), { v: .22, line: 2, seed: 902 });
  form(g, rectPts(x - s * 4.6, top - s * 1.4, s * 3.2, s * .9), { v: .9, line: 2, seed: 903 });
  g.save(); g.font = `700 ${Math.round(s * .72)}px "Playfair Display SC"`; g.fillStyle = grey(.1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('No. 12', x - s * 3.0, top - s * .93); g.restore();
  // waist band
  form(g, rectPts(x0, top + s * 3.6, Lb, s * .5), { v: .75, line: 1.8, seed: 904 });
  // windows
  const wins = o.windows ?? [];
  for (let i = 0; i < 6; i++) {
    const wx = x0 + s * 1.1 + i * s * 1.95;
    form(g, rectPts(wx, top + s * .9, s * 1.55, s * 2.3), { v: .14, line: 2, grad: .3, seed: 910 + i });
    g.fillStyle = grey(.6, .25); g.beginPath(); g.moveTo(wx + s * .1, top + s * 1.0); g.lineTo(wx + s * .6, top + s * 1.0); g.lineTo(wx + s * .1, top + s * 1.9); g.fill();
    if (o.window && o.window.i === i) o.window.draw(g, wx + s * .78, top + s * 2.2, s);
  }
  // the door at the front: a dark opening with folding leaves
  const dx = x - s * 2.6, dw = s * 1.7, dt = top + s * .8, db = y - s * .6;
  form(g, rectPts(dx, dt, dw, db - dt), { v: .08, line: 2.2, grad: .2, seed: 920 });
  if (o.inDoor) { g.save(); g.beginPath(); g.rect(dx, dt, dw, db - dt); g.clip(); o.inDoor(g); g.fillStyle = 'rgba(10,8,6,.35)'; g.fillRect(dx, dt, dw, db - dt); g.restore(); }
  const leaf = dw / 2 * (1 - door * .82);
  for (const [lx, d] of [[dx, 1], [dx + dw, -1]]) {
    form(g, rectPts(Math.min(lx, lx + d * leaf), dt, leaf, db - dt), { v: .4, line: 1.8, seed: 921 + d, grad: .2 });
    form(g, rectPts(Math.min(lx, lx + d * leaf) + leaf * .15, dt + s * .3, leaf * .7, s * 1.6), { v: .16, line: 1.4, seed: 923 + d });
  }
  form(g, rectPts(dx - s * .2, db, dw + s * .4, s * .25), { v: .5, line: 1.6, seed: 925 });          // the step
  // bonnet, headlamp, mudguards and wheels (spoked)
  form(g, ellipsePts(x - s * .15, top + s * 3.0, s * .32, s * .32, 0, 16), { v: o.lamp ? .98 : .8, line: 2, seed: 930 });
  for (const wxp of [x0 + s * 2.6, x - s * 3.9]) {
    const r = s * 1.15, rot = (o.roll ?? 0);
    form(g, catmull([[wxp - r * 1.35, y - r * .65], [wxp - r * .9, y - r * 1.35], [wxp + r * .9, y - r * 1.35], [wxp + r * 1.35, y - r * .65]], false, 5).concat([[wxp + r * 1.35, y - r * .4], [wxp - r * 1.35, y - r * .4]]), { v: .14, line: 2, seed: 931 });
    form(g, ellipsePts(wxp, y - r * .02, r, r, 0, 28), { v: .1, line: 2, seed: 932 });
    form(g, ellipsePts(wxp, y - r * .02, r * .64, r * .64, 0, 24), { v: .5, line: 1.6, seed: 933 });
    for (let k = 0; k < 8; k++) { const a = rot + k / 8 * Math.PI * 2; stroke(g, [[wxp, y], [wxp + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62]], s * .07, { seed: 934 + k, color: grey(.2) }); }
    form(g, ellipsePts(wxp, y, r * .16, r * .16, 0, 10), { v: .2, line: 1.4, seed: 945 });
  }
  return { door: [dx, dt, dw, db], step: db };
}

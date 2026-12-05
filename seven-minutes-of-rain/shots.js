// Seven Minutes of Rain — shots. Each shot paints a TONAL 4:3 frame (1440×1080, grey = print density) into g,
// and the one colour (the red umbrella) into the mask m with the same camera. t = film time (already hand-cranked).
import { sky, house, street, lampPost, contactShadow, rnd } from './sets.js';
import { drawFigure, P0, runPose, walkPose, walkBob, mixPose, solve, projector, BODY } from './engine/figure.js';
import { form, stroke, grey, rectPts, ellipsePts, mottle, catmull, pathOf } from './engine/ink.js';
import { HIM, HER, RED, drawUmbrella, drawGlove, drawPaper, drawClock, drawBus } from './chars.js';
import { SEC, HIT } from './timeline.js';

const W = 1440, H = 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (x, a, b) => clamp((x - a) / (b - a));
const eo = x => 1 - Math.pow(1 - clamp(x), 2.4);

// ---------- keyframe helpers (every change of pose / position is eased) ----------
const clonePose = p => mixPose(p, p, 0);
export function poseAt(t, keys, ease = ss) {
  const val = v => typeof v === 'function' ? v(t) : v;
  if (t <= keys[0][0]) return clonePose(val(keys[0][1]));
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [t0, A] = keys[i - 1], [t1, B] = keys[i];
    return mixPose(val(A), val(B), ease((t - t0) / (t1 - t0)));
  }
  return clonePose(val(keys[keys.length - 1][1]));
}
export function numAt(t, keys, ease = ss) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, c] = keys[i]; return lerp(a, c, ease((t - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
// the same placement drawFigure uses, so props and effects can be put exactly at a joint
function place(ch, o) {
  const B = BODY[ch.body || 'adult'], J = solve(o.pose, B), s = o.scale;
  const low = Math.min(J.legs.L.sole[1], J.legs.R.sole[1], J.legs.L.toe[1], J.legs.R.toe[1], J.legs.L.heel[1], J.legs.R.heel[1]);
  return { J, pr: projector(o.x, o.ground + low * s, s, o.yaw) };
}
export function handPt(ch, o, side) { const { J, pr } = place(ch, o), a = pr.P(J.arms[side].wr), c = pr.P(J.arms[side].hand); return [(a[0] + c[0] * 2) / 3, (a[1] + c[1] * 2) / 3]; }
export function headPt(ch, o) { const { J, pr } = place(ch, o); return pr.P(J.head); }
function lapPt(ch, o, side = 'L') { const { J, pr } = place(ch, o), l = J.legs[side]; const a = pr.P(l.hip), b = pr.P(l.knee); return [lerp(a[0], b[0], .55), lerp(a[1], b[1], .55) - o.scale * .22]; }
function pelvisY(ch, o) { const { pr } = place(ch, o); return pr.P([0, 0, 0])[1]; }
// reach: search arm angles so the hand lands on a target (2.5D rig, small grid; cached per frame by key)
const IKC = new Map();
function reach(ch, o, side, target, base) {
  const key = [ch.name, side, Math.round(o.x), Math.round(target[0]), Math.round(target[1]), o.yaw | 0, o.pose.lean.toFixed(2)].join();
  if (IKC.has(key)) return IKC.get(key);
  let best = null, bd = 1e9;
  for (let fl = -.2; fl <= 2.2; fl += .1) for (let el = 0; el <= 1.6; el += .1) for (let ab = -.3; ab <= .6; ab += .15) {
    const p = clonePose(o.pose); p['a' + side] = { ...base, fl, el, abd: ab };
    const h = handPt(ch, { ...o, pose: p }, side), d = Math.hypot(h[0] - target[0], h[1] - target[1]) + Math.abs(el - .5) * 3;
    if (d < bd) { bd = d; best = { fl, el, abd: ab }; }
  }
  const out = { ...base, ...best };
  if (IKC.size > 4000) IKC.clear();
  IKC.set(key, out); return out;
}

// ---------- poses ----------
const DEAD = { open: .8, brow: 0, look: [0, 0] };
const SMILE_K = k => ({ open: lerp(.8, .62, k), brow: lerp(0, .35, k), browA: lerp(0, -.5, k), smile: lerp(0, .72, k), look: [0, 0] });
function sit(o = {}) {
  const p = P0(); Object.assign(p, { lean: o.lean ?? .05, nod: o.nod ?? .06, headTilt: o.tilt ?? .02, headTurn: o.turn ?? 0 });
  p.L = { hip: 1.5, abd: .1, knee: 1.55, ankle: .1 }; p.R = { hip: 1.45, abd: .06, knee: 1.5, ankle: .12 };
  p.aL = { fl: .35, abd: .12, el: .8, wr: .15, hand: 'relax' }; p.aR = { fl: .32, abd: .12, el: .85, wr: .15, hand: 'relax' };
  p.expr = o.expr ?? DEAD; return p;
}
function stand(o = {}) { const p = P0(); Object.assign(p, { nod: o.nod ?? .04, headTurn: o.turn ?? 0 }); p.expr = o.expr ?? DEAD; return p; }
const withArm = (p, side, a) => { p['a' + side] = { ...p['a' + side], ...a }; return p; };

// ---------- SET A: the shelter, seen from the road ----------
export const A = { gy: 905, sc: 72, him: 500, her0: 1010, her1: 705, bench: [405, 1115] };
const minutesAt = t => Math.min(48, 41 + Math.floor(numAt(t, [[0, 0], [14, .2], [19, 2], [29, 3], [34, 4.2], [46, 5.2], [52, 6.2], [57, 7]], x => x)));
function setA(g, t, o = {}) {
  sky(g, W, 420, 5, .86);
  g.fillStyle = grey(.82); g.fillRect(0, 300, W, 300);
  // the houses across the pavement behind, greyed by the rain
  for (const [x, w, h, v, s] of [[-60, 330, 560, .62, 71], [250, 300, 600, .58, 72], [530, 360, 540, .64, 73], [870, 300, 620, .56, 74], [1150, 360, 560, .62, 75]])
    house(g, { x, w, h, v, floors: 3, base: A.gy - 40, seed: s, chimney: s % 2 === 0, shutters: false });
  g.fillStyle = 'rgba(232,232,236,.5)'; g.fillRect(0, 0, W, A.gy - 30);              // rain haze over the far side
  // pavement and the wet road in front
  form(g, rectPts(-20, A.gy - 40, W + 40, 90), { v: .66, line: 2, grad: .08, seed: 81 });
  for (let x = 0; x < W; x += 150) stroke(g, [[x, A.gy - 38], [x - 40, A.gy + 48]], 1.2, { seed: 82 + x, alpha: .5 });
  form(g, rectPts(-20, A.gy + 48, W + 40, 16), { v: .48, line: 2, seed: 83 });                       // kerb
  street(g, W, A.gy + 64, H, 0, 13, .42);
  g.fillStyle = 'rgba(30,30,34,.22)'; g.fillRect(0, A.gy + 64, W, H);                                 // wet: darker
  for (let i = 0; i < 9; i++) { const x = rnd(i, 7) * W, y = A.gy + 90 + rnd(i, 8) * 110; const c = g.createRadialGradient(x, y, 0, x, y, 120); c.addColorStop(0, 'rgba(240,240,240,.35)'); c.addColorStop(1, 'rgba(240,240,240,0)'); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 160, 22, 0, 0, 7); g.fill(); }
  // the street clock (left of the shelter) and a lamp (right)
  drawClock(g, 205, A.gy - 6, 46, o.minutes ?? minutesAt(t));
  lampPost(g, 1330, A.gy - 4, 560, -1, 90);
  // the shelter: back wall of boards, a timetable frame, a roof with a scalloped valance, two iron posts
  const [x0, x1] = [355, 1170], roofY = 268;
  form(g, rectPts(x0 + 18, roofY + 30, x1 - x0 - 36, A.gy - roofY - 60), { v: .66, line: 2.4, grad: .22, seed: 101 });
  for (let x = x0 + 18; x < x1 - 18; x += 58) stroke(g, [[x, roofY + 34], [x, A.gy - 34]], 1.3, { seed: 102 + x, alpha: .55 });
  const shadow = g.createLinearGradient(0, roofY, 0, roofY + 260); shadow.addColorStop(0, 'rgba(20,18,16,.45)'); shadow.addColorStop(1, 'rgba(20,18,16,0)');
  g.fillStyle = shadow; g.fillRect(x0, roofY, x1 - x0, 260);
  form(g, rectPts(905, 400, 150, 190), { v: .3, line: 2, seed: 104, shade: 6 }); form(g, rectPts(918, 414, 124, 162), { v: .88, line: 1.6, seed: 105 });
  g.fillStyle = grey(.4, .8); for (let i = 0; i < 9; i++) g.fillRect(930, 430 + i * 15, 100 - (i % 3) * 18, 4);
  // the bench: back rail, seat plank, iron legs
  const [b0, b1] = A.bench, sy = A.seatY;
  form(g, rectPts(b0, sy - 150, b1 - b0, 22), { v: .6, line: 2, seed: 110, shade: 4 });
  form(g, rectPts(b0, sy - 112, b1 - b0, 22), { v: .6, line: 2, seed: 111, shade: 4 });
  form(g, rectPts(b0 - 10, sy - 6, b1 - b0 + 20, 20), { v: .62, line: 2, seed: 109, shade: 5 });
  for (const x of [b0 + 30, (b0 + b1) / 2, b1 - 30]) { form(g, rectPts(x - 7, sy - 150, 14, 150), { v: .16, line: 1.6, seed: 112 + x }); form(g, [[x - 9, sy], [x + 9, sy], [x + 14, A.gy - 2], [x - 14, A.gy - 2]], { v: .14, line: 1.8, seed: 113 + x }); }
  contactShadow(g, (b0 + b1) / 2, A.gy - 4, (b1 - b0) * .55, 16, .3);
  for (const x of [x0, x1]) form(g, [[x - 11, roofY + 20], [x + 11, roofY + 20], [x + 14, A.gy - 2], [x - 14, A.gy - 2]], { v: .15, line: 2, seed: 120 + x, cyl: -Math.PI / 2 });
  A.roof = () => {          // drawn after the figures: the roof edge is nearer than them
    form(g, rectPts(x0 - 40, roofY - 26, x1 - x0 + 80, 42), { v: .24, line: 2.4, grad: .15, seed: 130, shade: 6 });
    const sc = []; for (let x = x0 - 40; x <= x1 + 40; x += 34) { sc.push([x, roofY + 16]); sc.push([x + 17, roofY + 34]); }
    form(g, [[x0 - 40, roofY + 12], ...sc, [x1 + 40, roofY + 12]], { v: .32, line: 2, seed: 131 });
  };
}
const SEAT = () => { if (A.seatY == null) A.seatY = Math.round(pelvisY(HER, { x: 0, ground: A.gy, scale: A.sc, yaw: -35, pose: sit() }) + A.sc * .36); return A.seatY; };

// ----- where everyone is in set A at time t (positions, poses, props) -----
function stateA(t) {
  SEAT();
  const S = {};
  // ===== HIM =====
  const paperOver = p => { withArm(p, 'L', { fl: 2.55, abd: .45, el: 1.25, wr: .1, hand: 'grip' }); withArm(p, 'R', { fl: 2.55, abd: .45, el: 1.25, wr: .1, hand: 'grip' }); return p; };
  const run = tt => { const p = paperOver(runPose((tt - HIT.runIn) * 2.3)); p.expr = DEAD; p.nod = .1; return p; };
  const skid = paperOver(Object.assign(stand(), { lean: -.28 })); skid.L = { hip: .65, abd: .1, knee: .08, ankle: -.2 }; skid.R = { hip: -.3, abd: .08, knee: .45, ankle: .1 };
  const stood = stand({ turn: 0 }); withArm(stood, 'R', { fl: .1, abd: .1, el: .3, hand: 'grip' });
  const shake = tt => { const p = clonePose(stood), k = Math.sin((tt - HIT.shake) * Math.PI * 2 * 4.6) * seg(tt, HIT.shake, HIT.shake + .2) * (1 - seg(tt, 5.5, 5.8));
    p.twist = k * .45; p.headTurn = -k * .5; p.headTilt = k * .2; p.lean = .1; p.aL = { fl: .3 + k * .4, abd: .5, el: .8, wr: .2, hand: 'open' }; p.aR = { fl: .3 - k * .4, abd: .5, el: .8, wr: .2, hand: 'grip' }; p.flutter = 1; return p; };
  const walk = tt => { const p = walkPose((tt - 6.3) * 1.6); p.expr = DEAD; return p; };
  const hSit = sit({ turn: 0 });
  const hLook = sit({ turn: .6 }), hHunch = Object.assign(sit({ nod: .38, lean: .22 }), {}); hHunch.aL = { fl: .7, abd: -.05, el: 1.9, wr: .2, hand: 'fist' }; hHunch.aR = { fl: .7, abd: -.05, el: 1.9, wr: .2, hand: 'fist' };
  const hUp = sit({ nod: -.32, turn: .15 }), hAt = sit({ turn: .62, nod: .02 });
  const hReach = sit({ lean: .78, nod: .25, turn: .2 }), hHold = sit({ turn: .55 });
  let hp, hx, hyaw;
  if (t < HIT.runIn) { hx = -300; hp = run(t); hyaw = 90; }
  else if (t < HIT.skid) { hx = numAt(t, [[HIT.runIn, -150], [HIT.skid, 560]], x => x); hp = run(t); hyaw = 90; }
  else if (t < 6.3) {
    hx = numAt(t, [[HIT.skid, 560], [HIT.skid + .35, 610]], eo);
    hp = poseAt(t, [[HIT.skid, skid], [3.4, skid], [3.9, stood], [HIT.shake, shake], [5.8, shake], [6.0, stood]]);
    hyaw = numAt(t, [[3.4, 90], [3.9, 15]]);
  } else {
    hx = numAt(t, [[6.3, 610], [6.9, 520], [7.4, A.him]]);
    hyaw = numAt(t, [[6.3, 15], [6.9, 70], [7.4, 35]]);
    // the near-miss glances (two-frame snaps away), the gust hunch, the look up, the reach for the glove, the offer
    const snap = (a, b) => [[a - .07, hLook], [a, hSit]];
    hp = poseAt(t, [[6.3, walk], [6.9, walk], [7.4, hSit], [HIT.look1 - .3, hSit], [HIT.look1, hLook], [HIT.snap1 - .07, hLook], [HIT.snap1, hSit],
      [HIT.look2 - .3, hSit], [HIT.look2, hLook], [HIT.snap2 - .07, hLook], [HIT.snap2, hSit], [HIT.gust, hSit], [HIT.gust + .5, hHunch], [27.8, hHunch], [29.2, hSit],
      [HIT.upLook - .2, hSit], [HIT.upLook + .3, hUp], [HIT.atHer - .4, hUp], [HIT.atHer, hAt], [HIT.drop, hAt], [HIT.land, sit({ nod: .3, turn: .15 })],
      [HIT.reach - .5, sit({ nod: .3, turn: .15 })], [HIT.reach + .6, hReach], [HIT.lift + .3, hReach], [41.2, hHold], [SEC.SMILE.t0, hAt]]);
  }
  if (t >= SEC.WALK.t0) return stateWalk(t, S);
  const hOpt = { x: hx, ground: A.gy, scale: A.sc, yaw: hyaw, pose: hp, t };
  // his reaching / offering hand (left = screen-right, toward her)
  S.gloveGround = [612, A.gy + 20];
  if (t >= HIT.reach - .5 && t < SEC.SMILE.t0) {
    const k = seg(t, HIT.reach - .5, HIT.reach + .6);
    if (t < HIT.lift + .3) { const a = reach(HIM, hOpt, 'L', [S.gloveGround[0], S.gloveGround[1] - 8], { wr: .1, hand: 'grip' }); hp.aL = mixPose(hp.aL, a, ss(k)); }
    else { const offer = { fl: 1.05, abd: -.05, el: .35, wr: 0, hand: 'grip' }; hp.aL = mixPose(hp.aL, offer, ss(seg(t, HIT.lift + .3, 42.2))); if (t > 44.6) hp.aL = mixPose(hp.aL, hSit.aL, ss(seg(t, 44.6, 45.8))); }
  }
  S.him = hOpt;
  // ===== HER =====
  const ex = Math.min(1, ss(seg(t, HIT.smile1 - .3, HIT.smile1 + .6)));
  const herExpr = t >= SEC.SMILE.t0 ? SMILE_K(ex) : DEAD;
  const rSit = sit({ turn: 0, expr: herExpr }), rLook = sit({ turn: -.6, expr: herExpr }), rWipe = sit({ turn: -.15, nod: .1 });
  withArm(rWipe, 'R', { fl: 1.6, abd: .2, el: 2.2, wr: .3, hand: 'relax' });
  // the umbrella hand (left, screen-right)
  const holdUp = (p, k) => { p.aL = mixPose(p.aL, { fl: 1.35, abd: .25, el: 1.15, wr: .1, hand: 'grip' }, k); return p; };
  const holdHigh = (p, k) => { p.aL = mixPose(p.aL, { fl: 2.0, abd: .75, el: .3, wr: .1, hand: 'grip' }, k); return p; };
  let rp = poseAt(t, [[0, rSit], [HIT.wipe - .3, rSit], [HIT.wipe, rWipe], [HIT.wipe + .5, rWipe], [7.2, rSit], [HIT.turn1 - .25, rSit], [HIT.turn1, rLook], [16.3, rLook], [16.6, rSit],
    [HIT.turn2 - .25, rSit], [HIT.turn2, rLook], [19.0, rLook], [19.3, rSit], [HIT.hesitate, rSit], [HIT.hesitate + .3, sit({ turn: -.35 })], [25.6, sit({ turn: .1, nod: .2 })], [26.2, rSit],
    [HIT.drop - 1, rSit], [HIT.drop - .4, sit({ lean: .1, turn: .1 })], [HIT.drop, rSit], [HIT.land + .2, sit({ nod: .3, turn: -.1 })], [HIT.reach, sit({ nod: .3, lean: .4, turn: -.1 })], [HIT.lift + .3, sit({ nod: .15, lean: .2, turn: -.1 })],
    [41.4, rLook], [SEC.SMILE.t0, rLook]]);
  rp.expr = t >= SEC.SMILE.t0 ? herExpr : DEAD;
  if (t >= SEC.SMILE.t0) rp.headTurn = -.6;
  // umbrella in her left hand: taken up 25.6–26.0, held up, raised high over both while she slides
  if (t >= 25.6) holdUp(rp, ss(seg(t, 25.6, 26.0)));
  if (t >= HIT.slide) holdHigh(rp, ss(seg(t, HIT.slide, HIT.under)));
  const rx = numAt(t, [[HIT.slide, A.her0], [HIT.under, A.her1]]);
  const rOpt = { x: rx, ground: A.gy, scale: A.sc, yaw: -35, pose: rp, t, handV: { L: HER.skin.v } };     // her left glove is off (it lies in her lap)
  // her right hand reaches for the glove he offers: the touch
  if (t >= 41.6 && t < SEC.SMILE.t0 + 1) {
    const target = handPt(HIM, S.him, 'L');
    const a = reach(HER, rOpt, 'R', [target[0] + 14, target[1] + 2], { wr: 0, hand: 'grip' });
    const k = ss(seg(t, 41.6, HIT.touch)) * (1 - ss(seg(t, 45.0, 46.2)));
    rp.aR = mixPose(rp.aR, a, k);
  }
  S.her = rOpt;
  // ===== the umbrella =====
  const L = A.sc * 4.4;
  if (t < 25.6) S.umb = { p: [A.bench[1] - 6, SEAT() - 128], ang: 1.32, open: 0, L };
  else {
    const hand = handPt(HER, rOpt, 'L');
    const lean = [A.bench[1] - 6, SEAT() - 128];
    const k = ss(seg(t, 25.6, 26.0));
    const ang = numAt(t, [[25.6, 1.32], [26.0, -Math.PI / 2 + .08], [HIT.slide, -Math.PI / 2 + .08], [HIT.under, -Math.PI / 2 - .42]]);
    S.umb = { p: [lerp(lean[0], hand[0], k), lerp(lean[1], hand[1], k)], ang, open: ss(seg(t, HIT.open, HIT.open + .45)), L };
  }
  // ===== the glove: in her lap → slips → falls → on the pavement → in his hand → into her hand → her lap =====
  const lap = lapPt(HER, rOpt, 'L');
  if (t < HIT.drop) S.glove = { p: lap, a: -.2 };
  else if (t < HIT.land) { const u = seg(t, HIT.drop, HIT.land), e = u * u; S.glove = { p: [lerp(lap[0], S.gloveGround[0], u), lerp(lap[1], S.gloveGround[1], e)], a: -.2 + u * 2.6 }; }
  else if (t < HIT.lift) S.glove = { p: S.gloveGround, a: 2.6 + Math.sin(seg(t, HIT.land, HIT.land + .4) * Math.PI) * .2 * (1 - seg(t, HIT.land, HIT.land + .4)) };
  else {
    const hisH = handPt(HIM, S.him, 'L'), herH = handPt(HER, rOpt, 'R');
    const k = ss(seg(t, 44.0, 45.4));
    const toLap = ss(seg(t, 45.4, 46.6)), lapR = lapPt(HER, rOpt, 'R');
    let p = [lerp(hisH[0] + 6, herH[0], k), lerp(hisH[1] - 4, herH[1], k)];
    if (toLap > 0 && t >= 45.4) p = [lerp(herH[0], lapR[0], 0), lerp(herH[1], herH[1], 0)];
    S.glove = { p, a: lerp(.3, -.5, k), held: true };
  }
  // the newspaper: over his head → in his hand → on the bench
  S.paper = t < 3.4 ? { over: true } : t < 7.2 ? { hand: true } : { bench: [A.bench[0] + 40, SEAT() - 6] };
  return S;
}
function stateWalk(t, S) {
  // after the bus: he stands under the shelter with her red umbrella, then walks off to the right into the rain
  const wt = t - HIT.walk;
  const p = wt < 0 ? stand({ nod: .1 }) : (() => { const q = walkPose(wt * 1.15); q.expr = DEAD; return q; })();
  const up = { fl: 1.5, abd: .15, el: 1.25, wr: .1, hand: 'grip' };
  p.aL = up; p.expr = DEAD;
  const x = wt < 0 ? 700 : 700 + wt * 118;
  S.him = { x, ground: A.gy, scale: A.sc, yaw: numAt(t, [[HIT.walk - .4, 20], [HIT.walk + .2, 88]]), pose: p, t };
  if (wt < 0) S.him.pose = mixPose(stand({ nod: .1 }), p, 0);
  S.bob = wt > 0 ? walkBob(wt * 1.15, A.sc) : 0;
  const hand = handPt(HIM, S.him, 'L');
  S.umb = { p: [hand[0], hand[1] + S.bob], ang: -Math.PI / 2 + .1, open: 1, L: A.sc * 3.5 };
  S.walk = true; return S;
}

// camera (world → film): zoom z around focus (fx, fy)
export function camA(t) {
  const glove = [612, A.gy - 10];
  if (t < SEC.WAIT.t0) return { z: 1, fx: 720, fy: 540 };
  if (t < SEC.UMB.t0) return { z: 1.18, fx: 765, fy: 600 };
  if (t < SEC.GLOVE.t0) { const k = ss(seg(t, SEC.UMB.t0, 34.6)); return { z: lerp(1.18, 1.72, k), fx: lerp(765, 610, k), fy: lerp(600, 565, k) }; }
  if (t < SEC.HAND.t0) return { z: 2.5, fx: glove[0], fy: glove[1] - 60 };
  if (t < SEC.SMILE.t0) { const k = ss(seg(t, SEC.HAND.t0, 42.2)); return { z: lerp(2.5, 1.8, k), fx: lerp(glove[0], 610, k), fy: lerp(glove[1] - 60, 585, k) }; }
  if (t < SEC.BUS.t0) { const k = ss(seg(t, SEC.SMILE.t0, 48.4)); return { z: lerp(1.8, 2.15, k), fx: 610, fy: lerp(585, 480, k) }; }
  return { z: 1, fx: 720, fy: 540 };
}
export const toFilm = (C, p) => [W / 2 + (p[0] - C.fx) * C.z, H / 2 + (p[1] - C.fy) * C.z];

// ----- render set A -----
export function shotA(g, m, t) {
  const C = camA(t), S = stateA(t);
  for (const x of [g, m]) { x.translate(W / 2, H / 2); x.scale(C.z, C.z); x.translate(-C.fx, -C.fy); }
  setA(g, t);
  const dn = (o, ch) => contactShadow(g, o.x, A.gy - 2, A.sc * 1.2, 12, .32);
  // the furled umbrella leans on the bench end behind her (drawn before her)
  if (S.umb && S.umb.open === 0 && !S.walk && t < 25.6) { drawUmbrella(g, S.umb.p[0], S.umb.p[1], S.umb.ang, S.umb.L, 0); drawUmbrella(m, S.umb.p[0], S.umb.p[1], S.umb.ang, S.umb.L, 0, RED); }
  if (S.paper && S.paper.bench) drawPaper(g, S.paper.bench[0], S.paper.bench[1] - 8, -.05, 110, 26);
  if (!S.walk) { dn(S.her); drawFigure(g, HER, S.her); }
  dn(S.him);
  const props = {};
  if (S.paper && S.paper.over) props.front = (gg, J, pr, s) => { const a = pr.P(J.arms.L.hand), b = pr.P(J.arms.R.hand); drawPaper(gg, (a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 4, Math.atan2(b[1] - a[1], b[0] - a[0]) * .3, s * 2.4, s * .5, { sag: 1 }); };
  if (S.paper && S.paper.hand) props.holdR = (gg, wr, hd, s) => drawPaper(gg, hd[0], hd[1] + s * .3, 1.4, s * 1.4, s * .35);
  const him = { ...S.him, props }; if (S.walk) him.ground = A.gy + S.bob * -1;
  drawFigure(g, HIM, him);
  if (S.glove) drawGlove(g, S.glove.p[0], S.glove.p[1], S.glove.a, A.sc * .7, { v: .36 });
  if (S.umb && (S.umb.open > 0 || t >= 25.6 || S.walk)) { drawUmbrella(g, S.umb.p[0], S.umb.p[1], S.umb.ang, S.umb.L, S.umb.open); drawUmbrella(m, S.umb.p[0], S.umb.p[1], S.umb.ang, S.umb.L, S.umb.open, RED); }
  A.roof();
  // the shake: drops thrown off him, a few reaching her face
  if (t > HIT.shake && t < 5.9) {
    const hc = headPt(HIM, S.him);
    for (let i = 0; i < 26; i++) {
      const ph = ((t * 3 + rnd(i, 3)) % 1), a = rnd(i, 4) * Math.PI * 2, r = 30 + ph * 160;
      const x = hc[0] + Math.cos(a) * r, y = hc[1] + 60 + Math.sin(a) * r * .7 + ph * ph * 120;
      stroke(g, [[x, y], [x + Math.cos(a) * 10, y + Math.sin(a) * 7]], 2.4, { seed: 300 + i, color: grey(.25), alpha: 1 - ph });
    }
    const herF = headPt(HER, S.her);
    for (let i = 0; i < 4; i++) { const u = seg(t, 4.5 + i * .15, 5.3 + i * .15); if (u <= 0 || u >= 1) continue;
      const x = lerp(hc[0] + 40, herF[0] - 10, u), y = lerp(hc[1], herF[1] + 10, u) - Math.sin(u * Math.PI) * 120; g.fillStyle = grey(.3); g.beginPath(); g.ellipse(x, y, 5, 7, 0, 0, 7); g.fill(); }
  }
  // the drips from the roof edge onto his cap
  for (const d of [HIT.drip1, HIT.drip2, HIT.drip3]) {
    const u = seg(t, d - .35, d); if (t < d - .35 || t > d + .25) continue;
    const hc = headPt(HIM, S.him), top = [hc[0] + 6, hc[1] - A.sc * .55];
    if (u < 1) { const y = lerp(300, top[1], u * u); g.fillStyle = grey(.25); g.beginPath(); g.ellipse(top[0], y, 4, 9, 0, 0, 7); g.fill(); }
    else { const k = seg(t, d, d + .25); for (const s of [-1, 1]) { g.fillStyle = grey(.3, 1 - k); g.beginPath(); g.ellipse(top[0] + s * (6 + k * 30), top[1] - k * 22 + k * k * 30, 3, 3, 0, 0, 7); g.fill(); } }
  }
  return { C, S };
}
// film-space points the iris follows
export function irisA(t) {
  const C = camA(t), S = stateA(t);
  if (t >= SEC.GLOVE.t0 && t < SEC.SMILE.t0) return toFilm(C, [S.gloveGround[0], S.gloveGround[1] - 20]);
  const a = headPt(HIM, S.him), b = headPt(HER, S.her);
  return toFilm(C, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 25]);
}

// ---------- SET B: the reverse angle, from behind the bench, the road beyond ----------
export const B = { gy: 1040, sc: 64, kerb: 840, road: 828, her: 640, him: 920 };
function setB(g, t, busX) {
  sky(g, W, 300, 9, .86);
  for (const [x, w, h, v, s] of [[-80, 380, 640, .6, 91], [300, 340, 700, .54, 92], [640, 380, 620, .62, 93], [1020, 300, 680, .56, 94], [1320, 300, 640, .6, 95]])
    house(g, { x, w, h, v, floors: 3, base: B.road - 120, seed: s, chimney: s % 2 === 1, shutters: false, shop: s === 93 ? { text: 'TEA ROOM', awning: 0 } : null });
  g.fillStyle = 'rgba(232,232,236,.42)'; g.fillRect(0, 0, W, B.road - 100);
  form(g, rectPts(-20, B.road - 120, W + 40, 34), { v: .6, line: 2, seed: 201 });                     // far pavement
  street(g, W, B.road - 86, B.kerb, 0, 21, .42);
  g.fillStyle = 'rgba(30,30,34,.25)'; g.fillRect(0, B.road - 86, W, B.kerb - B.road + 86);
  // headlamp glare on the wet road before the bus is seen
  const glow = seg(t, HIT.lights, HIT.lights + 1.2) * (1 - seg(busX, 300, 900));
  if (glow > 0) { const c = g.createRadialGradient(0, B.road - 60, 0, 0, B.road - 60, 700); c.addColorStop(0, `rgba(255,255,250,${.95 * glow})`); c.addColorStop(1, 'rgba(255,255,250,0)'); g.fillStyle = c; g.fillRect(0, 0, W, H); }
  form(g, rectPts(-20, B.kerb, W + 40, 14), { v: .5, line: 2, seed: 202 });
  form(g, rectPts(-20, B.kerb + 14, W + 40, H - B.kerb), { v: .64, line: 0, grad: .1, seed: 203 });
  for (let x = 60; x < W; x += 170) stroke(g, [[x, B.kerb + 14], [x - 70, H]], 1.2, { seed: 204 + x, alpha: .45 });
}
function benchB(g) {
  // the bench back seen from behind (nearer than the seated figures), the roof edge and posts framing the top
  const y = B.gy - 150;
  for (const x of [190, 720, 1250]) form(g, rectPts(x - 8, y - 70, 16, 180), { v: .14, line: 1.6, seed: 210 + x });
  form(g, rectPts(120, y - 74, 1200, 22), { v: .55, line: 2, seed: 213, shade: 4 });
  form(g, rectPts(120, y - 36, 1200, 22), { v: .55, line: 2, seed: 214, shade: 4 });
  form(g, rectPts(120, y + 20, 1200, 30), { v: .5, line: 2, seed: 215 });
}
function roofB(g) {
  form(g, rectPts(-20, -10, W + 40, 64), { v: .2, line: 2.4, grad: .15, seed: 220, shade: 6 });
  const sc = []; for (let x = -20; x <= W + 20; x += 34) { sc.push([x, 54]); sc.push([x + 17, 72]); }
  form(g, [[-20, 50], ...sc, [W + 20, 50]], { v: .3, line: 2, seed: 221 });
  for (const x of [40, 1400]) form(g, [[x - 13, 40], [x + 13, 40], [x + 16, H], [x - 16, H]], { v: .14, line: 2, seed: 222 + x, cyl: -Math.PI / 2 });
}
export function busX(t) {
  // enters from the left with a ritardando, stops with the door at her; pulls away to the right
  if (t < 56.3) return -200;
  if (t < HIT.busStop) return numAt(t, [[56.3, -120], [HIT.busStop, 760]], x => 1 - Math.pow(1 - x, 2.2));
  if (t < HIT.pullOut) return 760;
  const u = t - HIT.pullOut; return 760 + u * u * 150;
}
function stateB(t) {
  const S = {}, bx = busX(t), door = 760 - 2.6 * 70 + 85;            // the door's centre in x
  // HER: seated (back to us), stands, walks to the door (getting smaller with depth), turns, boards
  const back = sit({ turn: 0 }), standB = stand({ nod: .05 });
  const walk = tt => { const p = walkPose((tt - 60.6) * 1.3); p.expr = DEAD; return p; };
  const turnBack = stand({ turn: .0 }); withArm(turnBack, 'R', { fl: .9, abd: .05, el: .5, wr: 0, hand: 'grip' });
  const rp = poseAt(t, [[0, back], [HIT.stand, back], [HIT.stand + .6, standB], [60.6, walk], [62.6, walk], [62.9, standB], [HIT.keep - .4, turnBack], [HIT.keep + .4, turnBack], [HIT.board, standB]]);
  const depth = ss(seg(t, 60.6, 62.8)), up = ss(seg(t, HIT.board, HIT.board + .5));
  const rx = numAt(t, [[60.6, B.her], [62.8, door - 10]]);
  const ryaw = numAt(t, [[HIT.stand, 175], [60.6, 160], [62.7, 165], [62.95, 70], [HIT.keep + .4, 60], [HIT.board, 170]]);
  rp.aL = mixPose(rp.aL, { fl: 1.85, abd: .2, el: .9, wr: .1, hand: 'grip' }, 1 - ss(seg(t, HIT.stand + .1, HIT.stand + .7)));    // she holds the umbrella until she stands
  S.her = { x: rx, ground: lerp(B.gy, B.kerb + 6, depth) - up * 22, scale: lerp(B.sc, 52, depth), yaw: ryaw, pose: rp, t, handV: { L: HER.skin.v } };
  S.herIn = t >= HIT.board + .25;
  // HIM: seated, stands with the open umbrella, follows her and holds it over her (the echo), keeps it
  const hBack = sit({ turn: 0 }), hStand = stand({ nod: .05 });
  const hWalk = tt => { const p = walkPose((tt - 61.0) * 1.3); p.expr = DEAD; return p; };
  const hp = poseAt(t, [[0, hBack], [HIT.stand + .4, hBack], [61.0, hStand], [61.2, hWalk], [62.9, hWalk], [63.2, hStand]]);
  const hold = { fl: 1.75, abd: .25, el: .75, wr: .1, hand: 'grip' };
  hp.aL = mixPose(hp.aL, hold, ss(seg(t, HIT.stand, HIT.stand + .6)));
  const hdepth = ss(seg(t, 61.2, 62.9));
  const hx = numAt(t, [[61.2, B.him], [62.9, door + 110]]);
  hp.headTurn = numAt(t, [[HIT.pullOut, 0], [HIT.pullOut + 2.5, -.5]]);
  S.him = { x: hx, ground: lerp(B.gy, B.kerb + 40, hdepth), scale: lerp(B.sc, 56, hdepth), yaw: numAt(t, [[60.8, 185], [61.3, 200], [62.9, 205], [63.3, 190]]), pose: hp, t };
  // the umbrella: in her hand while they sit; as she stands he takes it and holds it over her to the door (the echo)
  const hh0 = handPt(HIM, S.him, 'L'), sh = handPt(HER, S.her, 'L'), kk = ss(seg(t, HIT.stand + .1, HIT.stand + .6));
  const hh = [lerp(sh[0], hh0[0], kk), lerp(sh[1], hh0[1], kk)];
  const ang = numAt(t, [[HIT.stand, -Math.PI / 2 + .35], [60.6, -Math.PI / 2 + .3], [62.4, -Math.PI / 2 + .55], [HIT.board + .3, -Math.PI / 2 + .45], [HIT.pullOut + 1, -Math.PI / 2 + .1]]);
  S.umb = { p: hh, ang, open: 1, L: S.him.scale * 3.5 };
  S.bus = { x: bx, door: ss(seg(t, HIT.doors, HIT.doors + .5)) * (1 - ss(seg(t, HIT.doorsShut - .2, HIT.doorsShut + .25))), lamp: t < HIT.busStop + .5 };
  return S;
}
export function shotB(g, m, t) {
  const S = stateB(t);
  setB(g, t, S.bus.x);
  // bench + seated figures first when they are still sitting; standing figures in front of the bench
  const seated = t < HIT.stand + .5;
  const roll = (S.bus.x) / (70 * 1.15);
  const win = { i: 5, draw: (gg, cx, cy, s) => { if (t < HIT.pullOut) return; const k = ss(seg(t, HIT.wave - .4, HIT.wave + .3));
    form(gg, ellipsePts(cx, cy - s * .2, s * .32, s * .4, 0, 16), { v: .84, line: 1.6, seed: 950 });
    form(gg, catmull([[cx - s * .36, cy - s * .38], [cx, cy - s * .78], [cx + s * .36, cy - s * .38], [cx + s * .3, cy - s * .2], [cx - s * .3, cy - s * .2]], true, 4), { v: .38, line: 1.6, seed: 951 });
    form(gg, ellipsePts(cx + s * .55, cy + s * (.5 - k * .85), s * .14, s * .22, .2, 10), { v: .2, line: 1.4, seed: 952 }); } };
  if (S.bus.x > -150) drawBus(g, S.bus.x, B.road, 70, { door: S.bus.door, lamp: S.bus.lamp, roll, window: win, inDoor: S.herIn ? gg => drawFigure(gg, HER, S.her) : null });
  if (seated) { drawFigure(g, HER, S.her); drawFigure(g, HIM, S.him); benchB(g); }
  else {
    benchB(g);
    if (!S.herIn) drawFigure(g, HER, S.her);
    drawFigure(g, HIM, S.him);
  }
  drawUmbrella(g, S.umb.p[0], S.umb.p[1], S.umb.ang, S.umb.L, 1); drawUmbrella(m, S.umb.p[0], S.umb.p[1], S.umb.ang, S.umb.L, 1, RED);
  drawClock(g, 1210, B.kerb + 70, 30, 48);
  roofB(g);
  return { S };
}
export const TEXT_BUS = t => {        // the route board passes by: listed for readcheck, not meant to be read as words
  const x = busX(t); if (x < 0 || x > 1900 || t < SEC.BUS.t0 || t >= SEC.CARD.t0) return [];
  return [{ id: 'route', text: 'No. 12', x0: 240 + x - 4.6 * 70, y0: B.road - 6.4 * 70 - 1.4 * 70, x1: 240 + x - 1.4 * 70, y1: B.road - 6.4 * 70 - .5 * 70, pass: true }];
};

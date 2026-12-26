// 주문. 택배와 음식마다 제한 시간이 따로 흐른다. 음식은 콜을 받고, 가게에서 찾아서, 집까지 간다
import { V, cl, pick } from './util.js'; import { D, HOME, DISH } from './data.js'; import * as Q from './rules.js';
const H2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), GO = 5.3; // GO: 신호와 길 찾기를 넣은 평균 속도
export function orders(G, boxes) {
  const { w, P, dd, HD, day } = G, L = [], start = o => w.paths[o.vn][0], climb = o => o.k * 7 + 16, trip = (a, b) => w.dist(a, b) / GO, calls = [...dd.calls]; let idle = 0, wait = dd.first ?? 26, cur = null, pin = null, made = 0;
  const O = { list: L, calls, offer: null, get left() { return calls.length },
    of: o => L.find(x => x.o === o && x.st != 'end'), open: () => L.filter(x => x.st != 'end'), total: () => made, busy: () => calls.length > 0 || !!O.offer || L.some(x => x.st != 'end') };
  const add = x => { made++; L.push(x); x.o.done = false; x.o.lost = 0; x.o.ord = x; return x };
  // 택배. 가까운 집부터 돌 때 걸리는 시간을 재서 마감을 정한다
  { let p = V(1, 0, -8), t = 12; const rest = boxes.map(([id, tag, o]) => ({ id, tag, o })); while (rest.length) { rest.sort((a, b) => (a.tag == 'fresh' ? 0 : trip(p, start(a.o))) - (b.tag == 'fresh' ? 0 : trip(p, start(b.o)))); const { tag, o } = rest.shift(); t += trip(p, start(o)) + climb(o) * (tag == 'heavy' ? 1.3 : 1) + 12; const T0 = Math.round((t * (tag == 'fresh' ? 1.15 : 1.35) + (tag == 'fresh' ? 25 : 70)) * HD.time); add({ kind: 'box', o, tag, T: T0, T0, st: 'go', pay: D.pay }); p = start(o) } }
  // 콜 하나를 만든다. 'girl:bunsik' 은 그 집이 분식을 시켰다는 뜻
  function call() { let i = calls.findIndex(c => { const o = w.homes.find(o => o.who == c.split(':')[0]); return o && !O.of(o) && ['in', 'off'].includes(o.npc.st) }); if (i < 0) return; const [id, kind] = calls.splice(i, 1)[0].split(':'), o = w.homes.find(o => o.who == id), rest = w.foods.filter(f => f.kind == kind).sort((a, b) => w.dist(P.pos, a.at) + w.dist(a.at, start(o)) - w.dist(P.pos, b.at) - w.dist(b.at, start(o)))[0]; if (!rest) return; const d = w.dist(rest.at, start(o)), T = Math.round((trip(P.pos, rest.at) + trip(rest.at, start(o)) + climb(o) + 34) * 1.3 * HD.time); O.offer = { o, rest, kind, dish: pick(DISH[kind].list), tag: DISH[kind].tag || '', d, far: w.dist(P.pos, rest.at), T, pay: Math.round((D.food + d * 22) / 500) * 500, ttl: 14 }; G.fx.call() }
  O.accept = () => { const f = O.offer; if (!f) return false; O.offer = null; wait = 34; const n = f.o.npc; n.did = false; n.woke = 0; const x = add({ kind: 'food', o: f.o, tag: f.tag, food: f.kind, dish: f.dish, rest: f.rest, T: f.T, T0: f.T, pay: f.pay, st: 'cook', cook: cl(trip(P.pos, f.rest.at) * .8, 5, 22) }); G.tagOf[f.o.name] = f.tag; G.fx.pop(); G.pop(`${f.rest.t} 콜을 잡았다`); return x };
  O.fare = x => Q.fare(x.pay, x.T, x.T0);
  O.pass = () => { O.offer = null; wait = 14 };
  const spawn = x => { x.st = 'go'; const p = x.rest.p.clone(); p.x += (L.indexOf(x) % 2 ? 1 : -1) * .04; x.item = G.I.add('parcel', p, { home: x.o.name, tag: x.tag, food: x.food, from: x.rest.t }); G.fx.beep() };
  // 전했다. 받은 돈과 별을 돌려준다
  O.give = (o, it) => { const x = O.of(o), late = x && x.T < 0, pay = x ? O.fare(x) : D.pay; if (late) it.dmg += x.kind == 'food' ? 1.6 : 1; if (x) x.st = 'end'; o.done = true; const s = Q.deliver(G.day, o.name, it.dmg, { pay, food: x?.kind == 'food', late }); if (pin === x) pin = null; return { s, pay, late } };
  function drop(x) { x.st = 'end'; x.o.done = true; x.o.lost = 1; if (pin === x) pin = null; const it = G.itemOf(x.o.name); if (x.kind == 'food') { G.day.lostF++; if (it) { it.home = ''; it.eat = 1 } G.radio(`${x.o.name} 손님이 주문을 취소했어요. 음식은 드셔도 됩니다.`) } else { G.day.pen += .5; if (it) it.home = ''; G.radio(`${x.o.name} 택배는 못 받겠답니다. 배상해야 해요.`) } G.fx.bad() }
  O.lose = o => { const x = O.of(o); if (x) { x.st = 'end'; o.done = true; o.lost = 1 } }; O.shift = s => { for (const x of L) if (x.st != 'end') x.T -= s };
  O.step = dt => { for (const x of L) { if (x.st == 'end') continue; const a = x.T; x.T -= dt; if (x.st == 'cook' && (x.cook -= dt) <= 0) spawn(x); if (a >= 30 && x.T < 30) { G.pop(`${x.o.name} 30초 남았다`, 1); G.fx.alert() } if (a >= 0 && x.T < 0) G.pop(`${x.o.name} 늦었다. 요금이 절반`, 1); if (x.T < -D.grace && !(P.hold.some(i => i.home == x.o.name) && P.pos.distanceTo(x.o.out) < 6) && ['in', 'off'].includes(x.o.npc.st)) drop(x) }
    const f = O.offer; if (f) { if (!G.foe && (f.ttl -= dt) <= 0) O.pass() } else if (calls.length && !P.ko) { const A = O.open(), n = A.length; if (!n) wait = Math.min(wait, 3); if ((wait -= dt) <= 0 && A.filter(x => x.kind == 'food').length < 2 && !G.foe) { call(); if (O.offer) idle = 0; else { wait = 5; if (!n && ++idle > 4) calls.length = 0 } } } };
  // 지금 따라갈 주문. 급한 것부터, 하나를 정하면 함부로 바꾸지 않는다
  const score = x => (P.hold.some(i => i.home == x.o.name) ? -1e4 : 0) + (x === pin ? -5e3 : 0) + x.T + (x.st == 'cook' ? 40 : 0) + w.dist(P.pos, x.kind == 'food' && x.st != 'end' && !G.has(x.o) ? x.rest.at : start(x.o)) * .35 - (x === cur ? 18 : 0); let ct = 0;
  O.track = () => { if (cur?.st == 'end') cur = null; if (!cur || (ct -= 1) < 0 || P.hold.length) { ct = 12; cur = O.open().map(x => [score(x), x]).sort((a, b) => a[0] - b[0])[0]?.[1] || null } return cur };
  O.next = () => { const A = O.open(); if (!A.length) return; pin = A[(A.indexOf(pin || cur) + 1) % A.length]; cur = null; G.fx.pop() }; O.follow = x => { pin = x; cur = null; G.fx.pop() };
  return O }

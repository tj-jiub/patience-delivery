// 화면도 물리도 모르는 계산만. node --test 로 검사한다.
import { D } from './data.js';
const cl = (v, a, b) => Math.min(b, Math.max(a, v));
export const newDay = () => ({ anger: 0, pen: 0, done: [], vic: {}, kos: 0, sorry: 0, cars: 0, endured: 0, tips: 0, faint: 0, extra: [], fines: 0, fineN: 0, lostF: 0 });
export const rage = (d, n) => (d.anger = cl(d.anger + n, 0, 100));
export const canEndure = d => d.anger < 100;
// 먼저 맞고 때리면 정당방위. 내가 먼저 때린 기록은 지워지지 않는다.
export const strike = (d, name, self) => { if (d.vic[name] != 'hit') { if (!self && d.vic[name] != 'self') d.pen += .4; d.vic[name] = self || d.vic[name] == 'self' ? 'self' : 'hit' } return d.vic[name] };
export const hits = d => Object.values(d.vic).filter(v => v == 'hit').length;
export const star = d => cl(5 - d.pen, 1, 5);
// 지금 전하면 받는 돈. 주문을 받은 순간이 가장 비싸고 조금씩 줄다가, 늦으면 절반
export const fare = (pay, T, T0) => Math.round(pay * (T < 0 ? .5 : D.fare[0] + (D.fare[1] - D.fare[0]) * cl(T / T0, 0, 1)) / 100) * 100;
export const deliver = (d, name, dmg, o = {}) => { const s = cl(5 - Math.round(dmg), 1, 5); d.done.push({ name, star: s, pay: o.pay ?? D.pay, food: !!o.food, late: !!o.late }); d.pen += (5 - s) * .15; return s };
export function settle(d, total = 5) {
  const lost = Math.max(0, total - d.done.length), lf = Math.min(lost, d.lostF || 0), lb = lost - lf, n = hits(d), self = Object.keys(d.vic).length - n, sm = f => d.done.filter(x => !!x.food == f), pay = L => L.reduce((a, x) => a + (x.pay ?? D.pay), 0), rows = [[`택배 ${sm(false).length}개`, pay(sm(false))]]; if (sm(true).length) rows.push([`음식 ${sm(true).length}개`, pay(sm(true))]);
  const ex = new Map; for (const [k, v] of d.extra) { const a = ex.get(k) || [0, 0]; ex.set(k, [a[0] + 1, a[1] + v]) } for (const [k, [c, v]] of ex) rows.push([c > 1 ? `${k} ${c}번` : k, v]); if (d.tips) rows.push([`팁`, d.tips * D.tip]); if (lb) rows.push([`못 전한 상자 ${lb}개 배상`, -lb * D.lost]); if (lf) rows.push([`취소된 음식 ${lf}개 값`, -lf * D.spill]); if (d.fines) rows.push([`교통 범칙금 ${d.fineN}번`, -d.fines]); if (n) rows.push([`합의금 ${n}명`, -n * D.hit]); if (self) rows.push([`정당방위 ${self}명`, 0]); if (d.sorry) rows.push([`사과하며 쥐여 준 돈`, -d.sorry * D.sorry]); if (d.cars) rows.push([`자동차 수리비`, -d.cars * D.car]);
  const sum = rows.reduce((a, r) => a + r[1], 0), title = d.kos >= 3 ? '골목의 무법자' : n ? '오늘은 못 참았다' : self ? '쌍방입니다' : lost > 2 ? '택배는 어디로 갔나' : lost ? '아쉬운 퇴근' : '오늘도 참았다';
  const w = d.done.reduce((a, b) => (!a || b.star < a.star ? b : a), null), beat = d.done.find(x => d.vic[x.name]), review = !w || lost > 2 ? ['택배 언제 와요?', '배송 조회만 열 번 한 손님', 1] : beat ? ['기사님이 친절하시고 주먹이 맵습니다.', beat.name, 5] : w.star >= 5 ? ['문 앞까지 올라와 주셨어요. 계단 힘드셨죠.', w.name, 5] : w.star >= 3 ? w.late ? ['늦었지만 땀 흘리시는 걸 보고 별 하나 더 드려요.', w.name, w.star] : ['상자는 찌그러졌는데 기사님 표정이 무서워서 말 못 했어요.', w.name, w.star] : ['상자가 하늘에서 떨어졌어요.', w.name, w.star];
  return { rows, sum, title, review, star: star(d) };
}
// 최고 수입을 고친다. 전에 세운 기록을 넘겼을 때만 true
export function record(s, sum) { if (!(sum > s.best)) return false; const hit = s.best > 0; s.best = sum; return hit }
// 하루 끝 화면의 한 줄. "참는다"를 누른 횟수와 뻗게 한 사람 수
export const tally = d => { const n = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0).toLocaleString('ko-KR'); return `오늘 참은 횟수 ${n(d?.endured)}번 · 눕힌 사람 ${n(d?.kos)}명` };
// 산다. 돈이 모자라거나 이미 있으면 false
export function buy(s, id, g) { if (s.money < g.p || !g.use && s.own[id]) return false; s.money -= g.p; g.use ? s.cnt[id] = (s.cnt[id] || 0) + 1 : s.own[id] = 1; return true }
// 하루를 닫는다. 정한 개수를 전했으면 다음 날로 간다. 빚은 지지 않는다
export function close(s, sum, done, need) { const pass = done >= need; s.money = Math.max(0, s.money + sum); if (pass) s.day++; return pass }

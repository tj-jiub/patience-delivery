// 저장. 돈, 날짜, 산 물건을 브라우저에 남긴다.
// 주소 끝에 ?free 를 붙이면 체험 모드. 모든 물건이 있고 줄지 않는다. 원래 저장은 건드리지 않고 따로 남긴다
export const FREE = typeof location != 'undefined' && /[?&]free\b/.test(location.search);
const K = FREE ? 'pd3free' : 'pd3', base = () => ({ day: 0, money: 0, own: {}, cnt: { calm: 1, patch: 1 }, taste: 1, best: 0, log: { en: 0, ko: 0 } }), read = k => { try { return JSON.parse(localStorage[k] || 'null') } catch { return null } };
// 저장이 비었거나 깨졌어도 게임은 열려야 한다. 이상한 값은 처음 값으로, 너무 큰 값은 한도까지만
const obj = v => v && typeof v == 'object' && !Array.isArray(v), num = (v, d, max) => { const n = typeof v == 'number' || typeof v == 'string' && v.trim() ? Number(v) : NaN; return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : d };
export const clean = v => { const b = base(), r = obj(v) ? v : {}; return { ...b, ...r, day: num(r.day, 0, 9999), money: num(r.money, 0, 999999999), best: num(r.best, 0, 999999999), taste: [0, 1, 2, '0', '1', '2'].includes(r.taste) ? +r.taste : b.taste, own: Object.fromEntries(Object.entries(obj(r.own) ? r.own : {}).filter(([, x]) => x).map(([k]) => [k, 1])), cnt: obj(r.cnt) ? Object.fromEntries(Object.entries(r.cnt).map(([k, x]) => [k, num(x, 0, 999)])) : b.cnt, log: { en: num(r.log?.en, 0, 999999), ko: num(r.log?.ko, 0, 999999) } } };
const s = clean(read(K) || (FREE ? read('pd3') : null)), fill = () => { if (FREE) Object.assign(s, { money: 9999999, own: { glove: 1, boots: 1, helmet: 1, belt: 1, bat: 1, gun: 1, motor: 1, van: 1 }, cnt: { calm: 99, patch: 99, drink: 99 } }) }; fill();
export const save = s, put = () => { try { localStorage[K] = JSON.stringify(s) } catch { } };
export const reset = () => { const t = s.taste, b = s.best; Object.assign(s, base(), { taste: t, best: b, seen: -1 }); fill(); put() };

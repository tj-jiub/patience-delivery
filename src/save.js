// 저장. 돈, 날짜, 산 물건을 브라우저에 남긴다.
// 주소 끝에 ?free 를 붙이면 체험 모드. 모든 물건이 있고 줄지 않는다. 원래 저장은 건드리지 않고 따로 남긴다
export const FREE = typeof location != 'undefined' && /[?&]free\b/.test(location.search);
const K = FREE ? 'pd3free' : 'pd3', base = () => ({ day: 0, money: 0, own: {}, cnt: { calm: 1, patch: 1 }, taste: 1, best: 0, log: { en: 0, ko: 0 } }), read = k => { try { return JSON.parse(localStorage[k] || 'null') } catch { return null } };
const s = { ...base(), ...(read(K) || (FREE ? read('pd3') : null)) }, fill = () => { if (FREE) Object.assign(s, { money: 9999999, own: { glove: 1, boots: 1, helmet: 1, belt: 1, bat: 1, gun: 1, motor: 1, van: 1 }, cnt: { calm: 99, patch: 99, drink: 99 } }) }; fill();
export const save = s, put = () => { try { localStorage[K] = JSON.stringify(s) } catch { } };
export const reset = () => { const t = s.taste, b = s.best; Object.assign(s, base(), { taste: t, best: b }); fill(); put() };

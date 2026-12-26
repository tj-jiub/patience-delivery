// 하루 동안 벌어지는 일. 소장의 무전, 총알택배 도둑, 공원의 담판
import { V, rand, pick, cl } from './util.js'; import { D, SAY, TAG } from './data.js';
export function events(G) {
  const { P, w, dd, H2 } = G; let thN = dd.thief || 0, thT = 45, ann = 0, told = G.save.day > 0, ld = 0, chaseN = null, talk = 0;
  const ENDS = [[0, -8], [23, -8], [-23, -8], [0, 64.7], [23, 64.7], [-23, 64.7]].map(([x, z]) => V(x, 0, z)), inOld = p => Math.abs(p.x) < 38 && p.z > -13 && p.z < 69;
  function thief(dt) { const n = G.thief; if (!n || thN <= 0 || n.st != 'off') return; thT -= dt; const b = G.rides.find(r => r !== G.ride && r.load.length && inOld(r.pos)); if (thT > 0 || !b || H2(b.pos, P.pos) < 9 && P.pos.y < 1.5) return;
    const s = ENDS.filter(e => H2(e, b.pos) > 12 && H2(e, P.pos) > 12).sort((x, y) => w.dist(x, b.pos) - w.dist(y, b.pos))[0]; if (!s) return; thN--; Object.assign(n, { mark: b, gt: 0, hp: n.max, ko: false, mad: false, vis: true, exit: ENDS.filter(e => e !== s).sort((x, y) => H2(y, P.pos) - H2(x, P.pos))[1] }); n.pos.copy(s); n.v.set(0, 0, 0); n.set('sneak'); G.radio(`총알택배 놈이 ${b.o.n} 쪽으로 갑니다. 빨리 가 보세요!`); G.fx.alert() }
  G.stolen = n => { chaseN = n; G.radio('상자를 훔쳐 달아납니다! 잡으세요!'); G.pop('상자 도난!', 1) };
  G.caught = n => { if (chaseN === n) chaseN = null; if (!n.paid) { n.paid = 1; G.day.extra.push(['도둑 잡은 포상금', D.catch]); G.pop(`포상금 +${D.catch.toLocaleString()}원`); G.later(.6, () => n.say(pick(SAY.caught))) } };
  G.away = n => { if (n.box) { const o = w.homes.find(o => o.name == n.box.it?.home); if (o) { G.ord.lose(o); G.radio(`${o.name} 상자를 뺏겼습니다. 배상해야 해요.`) } n.box.m.removeFromParent(); n.box = null } chaseN = null; n.vis = false; n.h.root.visible = false; n.st = 'off'; n.paid = 0; thT = rand(50, 80) };
  function boss(dt) { const b = G.boss; if (!b || G.won) return; const ok = G.day.done.length >= dd.need; if (!ann && ok) { ann = 1; G.radio('이제 북쪽 공원입니다. 총알택배 사장이 기다려요.') } if (b.st == 'idle' && !b.mad && !talk && P.pos.distanceTo(b.pos) < 9 && !G.ride) { if (!ok) { if (!b.wait1) { b.wait1 = 1; b.say('배달이나 끝내고 와라.', 3) } return } talk = 1; SAY.boss.forEach((s, i) => G.later(i * 2.1, () => { if (!b.mad && !b.rag) b.say(s, 2.1) })); G.later(SAY.boss.length * 2.1, () => { talk = 0; if (!b.mad && !b.ko) { for (const n of [b, ...G.mobs]) if (!n.mad && !n.ko && !n.rag) n.anger(); G.pop('총알택배 사장과 담판') } }) }
    if (b.mad) for (const n of G.mobs) if (!n.mad && !n.ko && !n.rag && n.st == 'idle') n.anger() }
  return {
    start() { G.pop(`E로 ${G.rides[0].o.n}를 타고 출발하세요`); if (G.truck.load.length) G.later(4, () => G.radio(`상자 ${G.truck.load.length}개는 트럭에 남았어요. 다 돌고 다시 오세요.`)); const t = G.orders.map(o => o[1]).find(Boolean); if (t) G.later(9, () => G.radio(t == 'fresh' ? '신선 상자부터 가세요. 늦으면 다 녹습니다.' : t == 'fragile' ? '깨짐 주의 상자는 절대 던지면 안 됩니다.' : '쌀은 한 번에 하나만 들 수 있어요.')) },
    step(dt) { thief(dt); boss(dt); G.tale.step(dt); if (G.ord.offer && !told) { told = 1; G.radio('콜이 왔어요. 잡으면 가게에서 음식을 찾아 가져다주면 됩니다.') } },
    loaded() { if (!G.save.day && !ld) { ld = 1; G.radio('좋아요. 싣고 꺼내는 건 G, 타는 건 E예요.') } },
    given() { const n = G.day.done.length; G.tale.given(n); if (n == dd.need && !dd.boss) G.radio('오늘 할 몫은 채웠습니다. 남은 건 덤이에요.') },
    ko(n) { if (n === G.thief && !n.box) chaseN = null; if (n === G.boss) { G.won = 1; G.day.extra.push(['동네를 지킨 상금', D.boss]); G.radio('이겼어요? ...그 친구, 많이 다쳤습니까?'); G.fx.win(); G.later(2.5, () => { for (const m of G.mobs) if (!m.ko && !m.rag) { m.fight = 'flee'; m.mad = false; m.say('사장님이 졌다!'); m.set('flee') } }) } },
    target() { if (chaseN && chaseN.box) return { p: chaseN.pos, name: '도둑 쫓기' }; if (dd.boss && !G.won && G.day.done.length >= dd.need && !P.hold.length) return { p: G.boss.pos, name: '어린이공원' }; return null },
    hint() { const o = G.target?.o, t = o && G.tagOf[o.name], m = o?.npc?.memo; return pick([...(m == 'quiet' ? [`${o.key}호는 벨 누르면 안 돼요. 문 앞에 두고 사진.`] : []), ...(m == 'sign' ? [`${o.key}호는 서명 꼭 받아요.`] : []), ...(t ? [`${TAG[t][0]} 상자는 ${TAG[t][1]}.`] : []), '맞기 직전에 막으면 받아칠 수 있어요.', '노란불이면 멈추세요. 빨간불에 지나가면 바로 찍힙니다.', 'Tab을 누르면 먼저 갈 집을 바꿀 수 있어요.', '번 돈으로 옆 상점에 들러 봐요.', '느낌표 두 개가 뜨면 막지 말고 피해요.', '화가 다 차면 못 참아요. 약국에 청심원 있어요.']) },
  } }

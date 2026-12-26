// 이야기. 아침 장면, 저녁 문자, 무전, 그날만 하는 말, 마지막 선택.
// 줄거리: 총알택배 강 사장은 예전 참을 인 기사다. 십 년 전 302호 앞에서 무릎을 꿇었고, 소장은 참으라고만 했다. 그는 귤 할머니의 아들이다
import { V, cl, angTo } from './util.js';
const S = '박 소장', K = '강 사장', M = '나', X = '모르는 번호', GR = '귤 할머니';

// 출근 전에 트럭 앞에서 나누는 말. 7은 일주일이 끝난 다음 날
const DAY = [
  [[S, '왔어요? 기사는 이제 둘이에요. 저랑, 그쪽.'], [M, '사무실은 어디예요?'], [S, '이 트럭이요.'], [S, '규칙은 하나입니다. 진상을 만나면 참을 인 세 번.'], [M, '네 번째는요?'], [S, '그건 저도 아직 답을 못 찾았어요. 다녀오세요.']],
  [[S, '어제 302호 다녀왔죠? 그분, 십 년째 그래요.'], [M, '십 년을 어떻게 참았어요?'], [S, '저 말고 다른 기사가 참았죠. 지금은 없지만.'], [S, '일을 참 잘했어요. 은하주택 귤 할머니도 많이 챙겼고.'], [S, '오늘은 큰길 건너까지 갑니다. 신호 꼭 지키세요.']],
  [[S, '총알택배라고 들어 봤어요? 어제부터 우리 동네에 들어왔어요.'], [M, '사장이 누군데요?'], [S, '강 사장이라고, 빠른 사람이에요. 예전에도 빨랐고.'], [M, '아는 사람이에요?'], [S, '...상자나 실읍시다.']],
  [[M, '총알택배 기사들이 그러던데요. 자기네 사장님은 안 참는다고.'], [S, '여기서 나가던 날에도 그 말을 했어요.'], [M, '여기서 일했어요?'], [S, '트럭 서랍에 그 친구 장갑이 아직 있어요. 못 버리겠더라고요.'], [S, '밤에는 야식 콜이 많아요. 조심히 다녀요.']],
  [[S, '그날도 비가 왔어요.'], [S, '302호가 상자가 젖었다고, 그 친구를 문 앞에 무릎 꿇렸어요.'], [M, '소장님은 뭐 했는데요?'], [S, '옆에서 말했죠. 참으라고. 한 번만 더 참자고.'], [S, '조용히 일어나더니 조끼를 벗어 놓고 갔어요. 그게 마지막입니다.']],
  [[S, '강 사장이 내일 공원으로 나오래요. 지는 쪽이 이 동네를 뜨는 걸로.'], [M, '소장님이 가세요.'], [S, '무릎이 안 좋아서요. 아니, 사실은 볼 낯이 없어서요.'], [M, '십 년 동안 사과는 했어요?'], [S, '그 말도 참고 있었네요. 제가.'], [S, '오늘은 쌀입니다. 전부 꼭대기 층이고요. 이것도 미안합니다.']],
  [[S, '어젯밤에 전화를 했어요. 그 친구한테.'], [M, '뭐래요?'], [S, '안 받더라고요. 열한 번 했는데.'], [S, '참을 인 세 번이라고 했던 거, 취소할게요.'], [S, '참을지 말지는 기사님이 정하세요. 저는 뭐가 됐든 기사님 편입니다.']],
];
const AFTER = {
  give: [[S, '총알택배가 간판을 내렸어요. 그리고 새 기사가 한 명 왔고요.'], [M, '누군데요?'], [S, '빠른 사람이요. 참을성은 없고.'], [S, '아까 은하주택에서 밥 먹고 온다고 전화가 왔어요. 이번에는 받았죠, 제가.']],
  leave: [[S, '총알택배가 옆 동네로 돌아갔어요.'], [S, '아침에 와 보니 트럭 앞에 장갑이 한 켤레 있더라고요. 새 걸로.'], [M, '화해한 거예요?'], [S, '십 년 걸린 일이니까요. 천천히 하죠, 뭐.']],
};
// 퇴근하고 받는 문자
const NIGHT = [
  [[X, '오늘 새로 온 기사냐.'], [X, '302호는 문 열리면 한 발 물러서라.'], [M, '누구세요?'], [X, '알 거 없고. 너무 오래 참지 마라.']],
  [[GR, '택배 학생 번호 맞지? 은하주택이야.'], [GR, '우리 아들도 배달을 해. 바쁜지 전화를 안 받아.']],
  [[X, '도둑놈은 내가 시킨 거 아니다. 반만 시켰다.'], [X, '소장은 아직도 참으라고 하냐?']],
  [[S, '아까 장갑 얘기는 괜히 했나 싶네요.'], [S, '그 친구, 할머니 댁은 하루도 안 빼먹고 들렀어요. 배달이 없는 날에도.']],
  [[X, '비 오는 날은 무릎이 쑤신다.'], [X, '302호 앞 바닥이 차거든.']],
  [[GR, '내일 귤 한 봉지 챙겨 놨어.'], [GR, '꼭 들러. 부탁할 게 하나 있어.']],
];
const LAST = { give: [[GR, '아들이 왔어. 밥을 두 공기나 먹었어.'], [GR, '자네도 언제 와. 계단 힘들면 내가 내려갈게.']], leave: [[GR, '아들한테서 전화가 왔어. 밥은 먹었다고 하더라.'], [GR, '그거면 됐지, 뭐. 고마워.']] };
const TALLY = (en, ko) => [['', `이번 주에 ${en}번 참았고, ${ko}명을 눕혔다.`], ['', en >= ko * 4 ? '참은 게 답이었는지는 아직 모르겠다. 그래도 내일 또 출근한다.' : ko * 2 >= en ? '속은 시원했다. 통장은 아니었다.' : '참을 인 세 번. 네 번째는 그날그날 정하기로 했다.']];
// 일하는 중에 끼어드는 무전. [몇 개째 전한 뒤, 누가, 말]
const MID = [
  [[3, S, '속도 좋은데요. 옛날에 딱 그렇게 뛰던 친구가 있었어요.']],
  [[4, X, '큰길 신호, 노란불이 짧다. 욕심내지 마라.']],
  [[3, K, '이 무전도 들리냐? 채널을 십 년째 안 바꿨네.'], [5, S, '방금 누구 목소리 안 들렸어요? ...아닙니다.']],
  [[3, K, '야, 신입. 5층은 난간 잡고 올라가라. 무릎 나간다.']],
  [[3, K, '302호 갔다 왔냐. 뭐라던?'], [5, S, '채널은 일부러 안 바꿨어요. 혹시 들을까 봐.']],
  [[4, K, '쌀을 꼭대기까지 들고 가래? 사람 안 변하네.']],
  [[2, K, '소장한테 전화가 열한 통 왔다. 안 받았다.']],
];
// 그날만 하는 말. 줄 수는 data.js 의 원래 대사와 같게 둔다(참는 횟수가 달라지지 않게)
const SAYS = [
  { girl: { say: ['시험이 나흘 남았어요...', '벨 누르지 말라고 적어 놨잖아요.', '집중 다 깨졌어요.'] } },
  { girl: { say: ['시험이 사흘 남았어요...', '벨 소리에 외운 거 다 날아갔어요.', '처음부터 다시 외워야 해요.'] }, man201: { say: ['또 너냐? 어제 걔 맞지?', '깨지는 거 들었으니까 두 손으로 들어.', '대답은 왜 그렇게 짧아?', '요즘 애들은 참을성이 없어.'] } },
  { youth: { say: ['총알택배에서 알바 구한대요. 갈까요, 말까요?', '감사합니다. 계단 힘드셨죠.'] }, drunk: { say: ['나 술 끊었어. 진짜야.', '이건 보리차야. 냄새 맡지 마.', '회사에서 연락 왔냐고? 묻지 마.', '자네는 잘릴 걱정 없어서 좋겠어.'], took: '보리차 한잔하고 가지.' }, gamer: { say: ['어제 진 판, 신고했어요.', '벨 소리는 신고가 안 된대요.', '그래서 더 화나요.'] }, jogger: { say: ['저번에 드린 별점 1점, 지워 드릴까요?', '대신 국물 좀 더 주세요.', '사장님께 말하면 되잖아요.', '이거 다 찍고 있어요.'] } },
  { singer: { say: ['내일이 노래 대회 예선이야.', '자네가 첫 관객이야. 거기 서.', '왜 박수를 안 쳐?', '앙코르 안 외쳐?'], took: '예감이 좋아. 고마워.' } },
  { girl: { say: ['오늘 시험 봤어요. 말 걸지 마세요.', '마킹을 한 칸씩 밀려 쓴 것 같아요.', '저 어떡해요.'], took: '그래도 와 줘서 고마워요.' }, man201: { say: ['상자 젖은 거 봐라, 이거.', '옛날에 있던 놈은 이럴 때 무릎도 꿇었어.', '너는 왜 서 있어?', '내가 전화 한 통이면 너 끝이야.'], took: '...됐다. 비 오는데 가 봐.' }, granny: { say: ['비 오는데 여기까지 왔어?', '학생, 이거 먹고 가.'], gift: '우리 아들도 이런 날 배달했어.' } },
  { drunk: { say: ['나 월요일부터 다시 출근한다!', '축하주 한잔하고 가.', '딱 한 잔만. 출근은 월요일이잖아.', '젊은 사람이 왜 이리 빡빡해?'], took: '고맙네. 진짜로.' }, coach: { say: ['강 사장? 내 제자였어. 무릎 다치기 전까지.', '그놈 큰 주먹은 막지 마. 피하고 나서 쳐.', '공짜로 알려 줬으니 한 판 붙자.'], took: '내일 지지 마.' }, teacher: { say: ['쌀을 메고 4층까지. 훌륭하군.', '책임이란 무엇인가. 쌀일세.', '내 제자 하나도 택배를 했지.', '욱해서 그만뒀어. 제일 착한 애였는데.', '한마디만 더 하지.'], took: '자네는 오래 하게.' }, perm: { say: ['총각, 어제 비 오는데 총각만 다니더라.', '그건 그거고, 쓰레기는 총각이 버렸지?', 'CCTV 돌려 봤는데 안 나와서 그래.', '인사를 하면 내가 안 이러지.'], took: '수고했어. 물 마시고 가.' }, refund: { say: ['어제 그거, 반품할게.', '오늘 온 것도 미리 반품할게.', '뜯어는 봐야지. 잠깐 있어 봐.', '배송비는 이번에도 자네가.'] }, nurse: { say: ['택배 하는 분들은 다 무릎이 안 좋아요. 좀 쉬세요.', '손 다치셨네. 조심하세요.'] } },
  { youth: { say: ['총알택배 안 가기로 했어요. 거기 사장님, 공원에 혼자 앉아 있던데요.', '감사합니다. 계단 힘드셨죠.'] }, granny: { say: ['왔구나. 기다렸어.', '학생, 이거 먹고 가.'], gift: '공원에 우리 아들이 있을 거야. 이거 주고, 밥은 먹었나 물어봐 줘.' }, owner: { say: ['총알택배가 우리 건물 1층에 들어온대.', '월세를 두 배로 준다더라.', '너희는 얼마 줄 수 있는데?', '그럴 줄 알았어.'] }, noisy: { say: ['위층이 이사를 갔어.', '조용하니까 잠이 안 와.', '자네가 대신 좀 뛰어 볼래?', '아니, 그렇게 세게 말고!'], took: '오늘은 마음대로 내려가.' }, tuber: { say: ['오늘 공원에서 싸운다며? 중계해도 돼?', '제목은 이미 정했어요.', '이기면 조회 수 반씩 나눠요.', '지면 제가 다 가질게요.'] }, coach: { say: ['오늘이지? 고기부터 먹고 싸워.', '아니다, 이건 내 거다.', '대신 몸은 풀어 주마.'] } },
  { girl: { say: ['저 붙었어요! 그래도 벨은 안 돼요.', '아래층에 저 같은 애가 이사 왔거든요.', '제가 해 봐서 알아요.'], took: '고마웠어요, 그동안.' }, man201: { say: ['...왔냐.', '그때 그 기사, 공원에 왔었다며.', '걔가 나 보고 뭐라 안 하디?', '아니다. 묻지 마.'], took: '...조심히 내려가.' }, drunk: { say: ['오늘 월차야. 잘린 거 아니야.', '회사 가니까 택배가 그립더라.', '내가 누군지 알아? 부장이야, 부장.', '젊은 놈이 부럽다, 말이야.'] } },
];
const GIFT = { give: '아들이 계단에 난간을 새로 달아 줬어.', leave: '아들이 일요일마다 전화를 해.' };
const LATER = [['간판은 내렸는데 이름만 빌린 놈들이 아직 상자를 훔쳐요.', '진상은 줄지 않네요. 오늘도 부탁합니다.'], ['302호가 요즘 문을 살살 닫는답니다. 이유는 저도 몰라요.', '훔쳐 가는 놈들은 여전합니다. 탈것 오래 비우지 마세요.'], ['참을 인 네 번째 답, 찾으면 알려 주세요.', '저도 아직 찾는 중이라서요.'], ['은하주택에서 귤이 한 상자 왔어요. 트럭에 뒀습니다.', '식사 거르지 마세요.']];
// 이긴 뒤 공원에서. 마지막에 하나를 고른다
const PARK = [[K, '...졌다. 마저 때리고 가라.'], [K, '십 년 전에도 이 자세였어. 302호 앞에서.'], [K, '소장이 뭐랬는지 아냐. 참으래. 참을 인 세 번.'], [M, '은하주택 할머니가 물어보래요.'], [M, '밥은 먹었냐고.'], [K, '...']];
const GIVE = [[K, '...이 귤, 아직도 시네.'], [K, '아직이라고 전해 줘. 아니다. 내가 갈게.'], [K, '소장한테는, 전화 받는다고 해라. 열두 번째는.']], LEAVE = [[K, '야.'], [K, '...귤은 놓고 가라.'], [K, '밥은 먹었다고 해. 걱정하신다.']];

const at = d => Math.min(d, 7), how = s => s.end == 'give' ? 'give' : 'leave';
export const talks = { DAY, AFTER, NIGHT, LAST, MID, SAYS, PARK, GIVE, LEAVE, TALLY };
// 그날 대사를 사람들에게 입힌다
export function dress(save, HOME, dd) { const d = at(save.day); for (const [id, o] of Object.entries(SAYS[d])) Object.assign(HOME[id], o, { today: 1 }); if (d == 7) { HOME.granny.gift = GIFT[how(save)]; if (save.day > 7) dd.msg = LATER[save.day % LATER.length] } }

// 한 줄씩 넘기는 대화창. 말하는 사람을 바라본다
export function story(G, put, on) {
  const { P, save } = G, E = document.getElementById('talk'), $ = q => E.querySelector(q), day = save.day, B = $('.pick'); let L = null, i = 0, t = 0, done = null, spk = null, back = null, open = 0, held = 0;
  const cast = n => n == S ? G.chief : n == K ? G.boss : null;
  const show = () => { const [n, s] = L[i], ask = L[i].ask; t = 0; if (cast(n)) { spk = cast(n); spk.sayT = Math.min(2.6, .5 + s.length * .07) } $('.n').textContent = n || ''; $('.n').className = 'n' + (n == M ? ' me' : ''); $('.s').textContent = s; const b = $('.b'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; B.hidden = !ask; $('.go').hidden = !!ask; if (ask) B.innerHTML = ask.map(([l], k) => `<button data-p="${k}">${l}</button>`).join('') };
  const stop = () => { const f = done; L = done = null; E.hidden = true; document.body.classList.remove('talking'); if (back) { P.pos.copy(back.p); P.yaw = back.y; P.pitch = back.x; back = null } G.talk = null; f?.() };
  const next = () => { if (!L || L[i].ask) return; if (++i >= L.length) stop(); else show() };
  const choose = k => { const a = L?.[i].ask?.[k]; if (!a) return; L = [...L.slice(0, i), ...a[1]()]; show() };
  // 싸우던 손이 그대로 넘겨 버리지 않게 잠깐은 받지 않는다
  const tap = () => performance.now() - open > held && t >= 0 && (held = 260, open = performance.now(), next());
  function play(l, f, o = {}) { L = l.slice(); i = 0; done = f; spk = null; open = performance.now(); held = o.hold ?? 500; for (const k in G.key) G.key[k] = 0; G.stick.x = G.stick.y = 0; E.hidden = false; E.classList.toggle('night', !!o.night); $('.skip').hidden = !!o.keep; document.body.classList.add('talking'); if (o.night) { G.talk = null } else G.talk = { step }; if (o.near) { back = { p: P.pos.clone(), y: P.yaw, x: P.pitch }; const n = G.chief; n.hi = 1; P.pos.set(n.pos.x + .95, 0, n.pos.z + 1.15) } if (o.face) stand(o.face); show(); if (o.near || o.face) look(1) }
  // 상대가 가려지지 않는 자리로 다가선다. 어두워졌다 밝아지는 사이에 옮긴다
  function stand(n) { const a0 = Math.atan2(P.pos.x - n.pos.x, P.pos.z - n.pos.z), h = n.pos.clone().setY(n.pos.y + .8); for (const d of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6, 3.1]) { const q = V(n.pos.x + Math.sin(a0 + d) * 1.75, n.pos.y, n.pos.z + Math.cos(a0 + d) * 1.75), c = q.clone(); G.w.collide(c, .3); if (c.distanceTo(q) > .05 || ![-.25, 0, .25].every(k => G.w.los(q.clone().add(V(Math.cos(a0 + d) * k, 1.5, -Math.sin(a0 + d) * k)), h))) continue; P.pos.copy(q); P.vel?.set(0, 0, 0); P.v.set(0, 0, 0); P.wake = 1; break } }
  function look(k) { if (!spk) return; const h = spk.head, low = spk === G.boss ? .5 : .16, dx = h.x - P.pos.x, dz = h.z - P.pos.z; P.yaw += angTo(P.yaw, Math.atan2(dx, dz)) * k; P.pitch += (cl(Math.atan2(h.y - low - G.cam.position.y, Math.hypot(dx, dz)), -.9, .4) - P.pitch) * k }
  function step(dt) { t += dt; P.wake = Math.max(0, P.wake - dt * .9); P.red = 0; look(1 - Math.exp(-4 * dt)); for (const n of G.npcs) if (!n.home && n.kind != 'foe' && n.kind != 'thief' || n === spk) { if (n === spk) n.sayT = Math.max(n.sayT, -1); n.update(dt) } }
  E.addEventListener('pointerdown', e => { e.preventDefault(); const p = e.target.closest('[data-p]'); if (p) { if (performance.now() - open > 200) choose(+p.dataset.p) } else if (e.target.closest('.skip')) { if (L) stop() } else tap() });
  addEventListener('keydown', e => { if (!L || e.repeat) return; if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); tap() } else if (/^Digit[12]$/.test(e.code)) choose(+e.code.at(-1) - 1); else if (e.code == 'Escape' && !$('.skip').hidden) stop() });
  let end = null, wonT = 0; const said = new Set;
  return {
    get busy() { return !!L }, get end() { return end },
    // 아침 장면. 하루에 한 번만 나온다
    morning(f) { const l = day == 7 ? AFTER[how(save)] : DAY[day]; if (!on || !l || save.seen === day) return f(); save.seen = day; put(); play(l, f, { near: 1 }) },
    night(f) { if (!on || day > 6) return f(); play(day == 6 ? [...LAST[how(save)], ...TALLY(save.log.en, save.log.ko)] : NIGHT[day], f, { night: 1 }) },
    // 몇 개째 전했는지에 따라 무전이 온다
    given(n) { for (const [k, who, s] of MID[day] || []) if (k == n && !said.has(s)) { said.add(s); G.later(5.5, () => G.radio(s, who)) } if (G.dd.boss && n == G.dd.need && !G.kin) { G.kin = 1; G.later(11, () => G.radio('공원에 있는 그 사람, 우리 아들이야. 밥은 먹었나 물어봐 줘.', GR)) } },
    // 이긴 뒤에는 고를 때까지 하루를 끝내지 않는다. 멀리 가 버리면 그냥 간 것으로 친다
    hold: () => on && !!G.won && !end,
    step(dt) { const b = G.boss; if (!on || !G.won || end || !b) return; wonT += dt; const d = b.pos.distanceTo(P.pos); if (d > 32 || wonT > 60) { end = 'leave'; return } if (b.st != 'down' || d > 7 || wonT < 3.5 || P.ko || G.ride || G.npcs.some(n => n.mad && !n.ko && n !== b && n.pos.distanceTo(P.pos) < 6)) return;
      const g = G.kin == 2, pick = k => () => { end = k; G.fx.pop(); if (k == 'give' && g) for (const [x, z] of [[-.13, 0], [.1, .06], [0, -.12]]) { const f = V().subVectors(P.pos, b.pos).setY(0).normalize(), p = b.pos.clone().addScaledVector(f, .36).add(V(x, .06, z)); G.items.add('fruit', p, {}) } return k == 'give' ? GIVE : g ? LEAVE : LEAVE.slice(2) }, give = g ? GIVE : GIVE.slice(1);
      G.halt(); play([...PARK, Object.assign([M, g ? '귤 봉지가 손에 들려 있다.' : '할머니 목소리가 아직 귀에 남아 있다.'], { ask: [[g ? '귤을 건넨다' : '집에 가 보라고 한다', () => { pick('give')(); return give }], ['그냥 돌아선다', pick('leave')]] })], () => { end ??= 'leave'; G.resume() }, { hold: 900, face: b }) },
  };
}

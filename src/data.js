// 균형과 대사. 숫자는 여기만 고친다.
export const D = { pay: 12000, lost: 15000, hit: 10000, sorry: 5000, car: 6000, tip: 3000, fresh: 6000, catch: 8000, boss: 100000, endure: 25, hp: 100, food: 6000, fare: [.75, 1.3], rival: 4000, spill: 7000, red: 7000, walk: 4000, grace: 60 };
export const DMG = { punch: 10, hook: 15, upper: 24, heavy: 34, kick: 14, fly: 26, slam: 30, broom: 20, bat: 32, ext: 34, chair: 28, parcel: 14, bottle: 18, pot: 26, bag: 8, cone: 10, kettle: 20, wine: 24, fruit: 3, crate: 22, stool: 26, shot: 30 };
export const NAME = { parcel: '택배', broom: '빗자루', bat: '방망이', ext: '소화기', chair: '의자', bottle: '물통', pot: '화분', bag: '쓰레기봉투', cone: '고깔', kettle: '주전자', wine: '빈 병', fruit: '귤', crate: '플라스틱 상자', stool: '쇠의자' };
// 난이도. 0 순한맛 1 보통 2 매운맛. 여기에 날마다의 세기(lv)가 더해진다
export const TASTE = ['순한맛', '보통', '매운맛'], hard = (taste, lv) => { const k = Math.max(0, taste - 1 + lv * .5 + (taste ? .5 : 0)); return { dmg: (taste ? 1.15 : .7) * (1 + k * .16), wind: Math.max(.24, .46 - k * .055), cd: Math.max(.45, 1 - k * .14), block: .14 + k * .07, hp: (taste ? 1.3 : 1) + k * .13, combo: Math.min(.75, .2 + k * .16), regen: taste ? 1.4 : 3, read: taste == 0 ? 99 : taste == 1 && lv < 3 ? 3 : 2, time: taste == 0 ? 1.25 : taste == 1 ? 1 : .85 } };

// 집집마다 사는 사람. take: 상자를 받는 몸짓, memo: quiet 벨 금지 / sign 서명 필요
export const HOME = {
  youth: { v: '청기와빌라', key: 201, model: 'youth', who: '대학생 민준', take: 'polite', say: ['어, 벌써 왔네요?', '감사합니다. 계단 힘드셨죠.'], nice: 1, fight: 'flee' },
  man201: { v: '청기와빌라', key: 302, model: 'man201', who: '갑질 아저씨', take: 'snatch', say: ['야, 지금 몇 시야?', '사람을 이렇게 기다리게 해?', '너 이름 뭐야. 어디 소속이야?', '문을 왜 그렇게 세게 두드려?'], took: '다음부터 똑바로 해.', fight: 'brawl', hp: 130 },
  granny: { v: '은하주택', key: 202, model: 'granny', who: '귤 할머니', take: 'granny', say: ['아이고, 여기까지 올라왔어?', '학생, 이거 먹고 가.'], nice: 1, fight: 'master' },
  jogger: { v: '은하주택', key: 301, model: 'jogger', who: '별점 협박범', take: 'inspect', memo: 'sign', say: ['엘리베이터 없는 거 아시잖아요. 왜 늦어요?', '상자 찌그러진 거 아니에요?', '별점 1점 드릴게요.', '저 이거 다 찍고 있어요.'], took: '이번만 넘어갈게요.', fight: 'kick', hp: 95 },
  drunk: { v: '장미맨션', key: 401, model: 'drunk', who: '낮술 부장님', take: 'drunk', say: ['나 이런 거 안 시켰는데?', '왔으면 한잔하고 가!', '내가 누군지 알아?', '젊은 놈이 말이야...'], took: '어... 이거 내 거 맞네.', fight: 'brawl', hp: 95, drunk: 1 },
  perm: { v: '황금빌라', key: 301, model: 'perm', who: '부녀회장님', take: 'inspect', say: ['총각, 우리 빌라에 막 들어오면 안 돼.', '쓰레기 저거 총각이 버렸지?', '내가 여기 부녀회장이야.', '젊은 사람이 인사도 안 하네?'], took: '그래, 거기 놓고 가봐.', fight: 'brawl', hp: 115 },
  coach: { v: '황금빌라', key: 402, model: 'coach', who: '복싱 관장', take: 'snatch', memo: 'sign', say: ['4층까지 숨도 안 차고 왔네?', '자네 자세가 좋아. 한 판 붙자.', '도망가면 별점 1점이야.'], took: '아깝네. 체육관 한번 와.', fight: 'box', hp: 170 },
  girl: { v: '네온맨션', key: 201, model: 'girl', who: '수험생 서연', take: 'polite', memo: 'quiet', say: ['저 시험이 내일이에요...', '벨 누르지 말라고 적어 놨잖아요.', '집중 다 깨졌어요.'], took: '다음엔 꼭 문 앞에요.', fight: 'flee' },
  gamer: { v: '네온맨션', key: 302, model: 'youth', tint: 0x6a4a9a, who: '게이머', take: 'snatch', memo: 'quiet', say: ['아, 지금 한타 중인데!', '벨 때문에 졌잖아요.', '제 점수 물어내세요.'], took: '아 빨리 줘요.', fight: 'brawl', hp: 90 },
  singer: { v: '네온맨션', key: 401, model: 'chief', tint: 0xd84a6a, who: '무명 트로트 가수', take: 'drunk', say: ['내 노래 한 곡 듣고 가.', '왜 박수를 안 쳐?', '예술을 모르는 사람이네.', '앙코르 안 외쳐?'], took: '다음엔 앙코르 외쳐.', fight: 'brawl', hp: 110 },
  noisy: { v: '인내아파트', key: 503, model: 'worker', who: '층간소음 아저씨', take: 'snatch', wep: 'broom', say: ['당신이지? 쿵쿵거린 거.', '내가 이 빗자루로 천장을 몇 번 쳤는지 알아?', '발소리 좀 줄이라고!', '어디서 큰소리야?'], took: '살살 내려가.', fight: 'brawl', hp: 125 },
  teacher: { v: '인내아파트', key: 402, model: 'drunk', tint: 0x7f8a6a, who: '전직 교장 선생님', take: 'inspect', memo: 'sign', say: ['자네, 복장이 그게 뭔가.', '택배란 무엇인가. 책임일세.', '내가 현직에 있을 때는 말이야.', '자세 똑바로 하고 듣게.', '한마디만 더 하지.'], took: '음, 수고했네.', fight: 'kick', hp: 100 },
  yoga: { v: '인내아파트', key: 204, model: 'jogger', tint: 0x7ab0a0, who: '요가 강사', take: 'polite', say: ['숨 고르고 천천히 오세요.', '화를 내보내세요. 후우.'], nice: 1, fight: 'kick', hp: 110 },
  cook: { v: '인내아파트', key: 301, model: 'girl', tint: 0xe0a060, who: '신혼집', take: 'polite', say: ['오늘 저녁거리예요!', '식기 전에 와 주셨네요.'], nice: 1, fight: 'flee' },
  owner: { v: '무지개빌라', key: 302, model: 'perm', tint: 0x9a6ac0, who: '집주인', take: 'snatch', say: ['건물 앞에 차 대지 말라 그랬지?', '계단에 발자국 닦고 가.', '여기 내 건물이야.', '월세도 안 내면서 말이 많네.'], took: '바닥 닦고 가.', fight: 'brawl', wep: 'bat', hp: 120 },
  refund: { v: '무지개빌라', key: 402, model: 'chief', tint: 0x5a7ab0, who: '반품왕', take: 'inspect', memo: 'sign', say: ['이거 색깔이 다른데?', '한 번 입어 봤는데 반품 되지?', '배송비는 자네가 내.', '사진이랑 다르다고!'], took: '일단 써 보고 반품할게.', fight: 'brawl', hp: 105 },
  // 시내 사람들
  dev: { v: '샛별빌라', key: 302, model: 'youth', tint: 0x5a6a8a, who: '야근 개발자', take: 'polite', memo: 'quiet', say: ['...네, 지금 배포 중이라.', '벨 울려서 서버 껐잖아요.', '로그 다 날아갔어요.'], took: '문 앞이 제일 좋아요.', fight: 'flee' },
  rapper: { v: '은하수빌라', key: 401, model: 'man201', tint: 0x4a4a5a, who: '방구석 래퍼', take: 'snatch', say: ['요, 왔어? 내 벌스 좀 들어 봐.', '택배, 택배, 늦으면 다 패배.', '왜 고개를 안 끄덕여?', '디스야 지금?'], took: '리스펙.', fight: 'brawl', hp: 105 },
  ceo: { v: '중앙오피스텔', key: 301, model: 'chief', tint: 0x8a9ab0, who: '스타트업 대표', take: 'inspect', memo: 'sign', say: ['우리 회사 들어올래요? 월급은 지분으로.', '배달 과정에서 인사이트 있었어요?', '그 속도로는 투자 못 받아요.', '왜 피드백을 안 받아들이죠?'], took: '좋아요. 다음 분기에 봐요.', fight: 'kick', hp: 105 },
  idol: { v: '기찻길빌라', key: 402, model: 'girl', tint: 0xe08ab0, who: '아이돌 연습생', take: 'polite', say: ['매니저님한테는 비밀이에요!', '감사합니다, 진짜 배고팠어요.'], nice: 1, fight: 'kick', hp: 110 },
  nurse: { v: '햇살원룸', key: 201, model: 'perm', tint: 0xb0d0d8, who: '밤샘 간호사', take: 'polite', say: ['세 끼 만에 먹는 밥이에요.', '손 다치셨네. 조심하세요.'], nice: 1, fight: 'flee' },
  tuber: { v: '벤처타운', key: 402, model: 'coach', tint: 0xd8a04a, who: '먹방 유튜버', take: 'inspect', say: ['지금 라이브 중인데 인사 좀 해요.', '시청자들이 늦었다고 난리예요.', '표정 좀 밝게 해 봐요.', '이거 다 방송 나가요.'], took: '구독 눌러 주세요!', fight: 'box', hp: 135 },
  rep: { v: '한빛1동', key: 504, model: 'perm', tint: 0x6a7a5a, who: '입주자 대표', take: 'snatch', say: ['배달은 지하로 다니라고 했죠?', '단지 안에서 왜 뛰어요?', '집값 떨어지면 책임질 거예요?', '관리소에 다 말할 겁니다.'], took: '다음엔 신발 벗고 와요.', fight: 'brawl', wep: 'broom', hp: 120 },
  dad: { v: '한빛2동', key: 302, model: 'worker', tint: 0x9ab0c8, who: '쌍둥이 아빠', take: 'polite', memo: 'quiet', say: ['쉿! 방금 재웠는데.', '애들 깼잖아요. 두 시간 걸렸는데.', '당신이 다시 재울 거야?'], took: '고마워요, 조용히...', fight: 'brawl', hp: 110 },
};
// 상자 종류
export const TAG = { soup: ['국물 조심', '흔들면 쏟아져요', 0xd98a1c], fresh: ['신선', '먼저 가세요', 0x2f8f5a], fragile: ['깨짐 주의', '던지지 마세요', 0xd23c1e], heavy: ['쌀 20kg', '뛸 수 없어요', 0x5a4a3a] };

// 음식. tag soup 은 흔들면 쏟아진다
export const DISH = { chicken: { list: ['반반 치킨', '간장 치킨'] }, pizza: { list: ['페퍼로니 피자', '고구마 피자'], tag: 'soup' }, china: { list: ['짜장면 둘', '짬뽕 하나'], tag: 'soup' }, coffee: { list: ['아메리카노 넷', '라떼 둘'], tag: 'soup' }, burger: { list: ['치즈버거 세트'] }, soup: { list: ['순대국', '감자탕 소'], tag: 'soup' }, bunsik: { list: ['떡볶이 세트', '김밥 세 줄'] }, jokbal: { list: ['족발 중', '보쌈 정식'] } };

// 일주일. homes 는 택배 '사람:상자종류', calls 는 음식 콜 '사람:음식'. 합쳐서 need 개 이상 전해야 다음 날로 간다
export const DAYS = [
  { d: '월요일', t: '첫 출근', sky: 'sky', lv: 0, need: 5, homes: ['youth', 'man201', 'granny', 'jogger', 'drunk'], calls: ['girl:bunsik', 'youth:chicken'], first: 40, msg: ['박 소장입니다. 택배마다 마감이 있어요. 오른쪽 시간을 보세요.', '음식 콜이 뜨면 T로 잡으세요. 진상을 만나면 참을 인 세 번.'] },
  { d: '화요일', t: '큰길로', sky: 'sky', lv: 1, need: 6, homes: ['girl', 'perm', 'man201:fragile', 'gamer', 'dev'], calls: ['rapper:coffee', 'coach:chicken', 'dev:burger'], msg: ['오늘부터 큰길 건너 시내도 갑니다. 신호 지키세요. 카메라 있어요.', '벨 누르지 말라는 집은 진짜 누르면 안 됩니다.'] },
  { d: '수요일', t: '총알택배', sky: 'sunset', lv: 1, need: 6, thief: 1, homes: ['drunk', 'singer', 'ceo', 'coach', 'youth:fresh'], calls: ['idol:coffee', 'gamer:pizza', 'jogger:soup'], msg: ['옆 동네 총알택배가 우리 상자를 훔쳐 간답니다.', '세워 둔 탈것을 오래 비우지 마세요. 잡으면 포상금 드립니다.'] },
  { d: '목요일', t: '불 켜진 시내', sky: 'night', lv: 2, need: 6, homes: ['noisy', 'teacher', 'cook:fresh', 'singer', 'rapper'], calls: ['nurse:soup', 'tuber:jokbal', 'dev:pizza', 'yoga:coffee'], msg: ['밤에는 야식 콜이 터집니다. 시내 쪽이 돈이 돼요.', '인내아파트 엘리베이터는 또 고장입니다. 5층까지 걸어가세요.'] },
  { d: '금요일', t: '비 오는 날', sky: 'overcast', rain: 1, lv: 2, need: 7, thief: 2, homes: ['owner', 'refund', 'girl:fragile', 'man201', 'dad'], calls: ['rep:china', 'granny:soup', 'ceo:coffee', 'tuber:chicken'], msg: ['비 오면 콜이 두 배입니다. 길이 미끄러우니 브레이크는 미리.', '한빛마을 아파트 단지는 동쪽 큰길 건너편이에요.'] },
  { d: '토요일', t: '쌀 배달', sky: 'sky', lv: 3, need: 7, thief: 1, homes: ['teacher:heavy', 'coach:heavy', 'rep:heavy', 'perm', 'refund', 'nurse'], calls: ['idol:pizza', 'gamer:burger', 'dad:chicken', 'drunk:soup'], msg: ['햅쌀 특가가 터졌습니다. 전부 꼭대기 층입니다. 죄송합니다.', '무릎 조심하세요. 약국에 파스 있어요.'] },
  { d: '일요일', t: '담판', sky: 'sunset', lv: 3, need: 4, boss: 1, homes: ['youth', 'granny', 'owner', 'noisy'], calls: ['tuber:pizza', 'coach:jokbal'], msg: ['총알택배 사장이 공원에서 기다린답니다. 이 동네를 걸고요.', '배달 끝내고 북쪽 어린이공원으로 가세요. 귤 할머니 댁은 꼭 들러 주시고요.'] },
];
export const endless = n => { const r = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(n * 7919 + 13), all = Object.keys(HOME).sort(() => r() - .5), sky = ['sky', 'sunset', 'night', 'overcast'][r() * 4 | 0], tags = ['', '', '', 'fresh', 'fragile', 'heavy'], ks = Object.keys(DISH); return { d: `${n + 1}일차`, t: '오늘도 출근', sky, rain: sky == 'overcast' ? 1 : 0, lv: Math.min(6, 3 + (n - 7) * .4), need: 8, thief: 1 + (r() * 2 | 0), homes: all.slice(0, 6).map(h => { const t = tags[r() * 6 | 0]; return t ? h + ':' + t : h }), calls: all.slice(6, 11).map(h => h + ':' + ks[r() * ks.length | 0]), msg: ['인내동은 이제 우리 구역입니다.', '그래도 진상은 줄지 않네요. 오늘도 부탁합니다.'] } };
export const dayOf = n => DAYS[n] || endless(n);

// 상점. t: gear 한 번 사면 계속, use 쓰면 없어짐, ride 탈것
export const SHOP = {
  gear: { name: '인내 철물점', hi: '택배 하면 장갑부터 껴야지.', list: ['glove', 'boots', 'helmet', 'belt', 'bat', 'gun'] },
  drug: { name: '참을 약국', hi: '화병에는 이게 잘 들어요.', list: ['calm', 'patch', 'drink'] },
  moto: { name: '형제 오토바이', hi: '계단 빼고 다 갑니다.', list: ['motor', 'van'] },
};
export const GOODS = {
  glove: { n: '목장갑', s: '주먹이 30% 세진다', p: 20000 }, boots: { n: '안전화', s: '발차기 40% 강하게, 계단도 빠르게', p: 30000 }, helmet: { n: '안전모', s: '맞는 피해 30% 감소', p: 35000 }, belt: { n: '운반 벨트', s: '상자를 다섯 개까지 든다', p: 30000 }, bat: { n: '알루미늄 방망이', s: '4번으로 꺼낸다', p: 45000 }, gun: { n: '택배 발사기', s: '5번. 빈 상자를 쏜다', p: 240000 },
  calm: { n: '우황청심원', s: '화가 60 풀린다', p: 6000, use: 1 }, patch: { n: '파스', s: '체력 60 회복', p: 5000, use: 1 }, drink: { n: '에너지 음료', s: '40초 동안 빨라진다', p: 5000, use: 1 },
  motor: { n: '오토바이', s: '자전거보다 두 배 빠르다. 상자 10개', p: 90000, ride: 1 }, van: { n: '경상용차', s: '상자 20개. 부딪혀도 안 넘어진다', p: 380000, ride: 1 },
};
export const BAG = ['calm', 'patch', 'drink', 'bat', 'gun'];
export const RIDE = {
  bike: { n: '자전거', top: 8.6, acc: .9, brake: 2.6, cap: 5, r: .4, pts: [.45, -.45], turn: 1.7, lean: .3, eye: 1.44, back: -.26, fall: 5 },
  motor: { n: '오토바이', top: 17, acc: .95, brake: 2.4, cap: 10, r: .42, pts: [.6, -.6], turn: 1.45, lean: .42, eye: 1.43, back: -.06, fall: 7.5 },
  van: { n: '경상용차', top: 15.5, acc: .7, brake: 2.8, cap: 20, r: .74, pts: [.95, -.95], turn: 1.05, lean: 0, eye: 1.57, back: .69, fall: 99 },
};

export const SAY = {
  owner: ['여기 내 자리야. 차 빼.', '누가 여기로 지나가래?', '내가 이 골목에서 삼십 년이야.', '왜 쳐다봐?'], endured: ['그래, 조심 좀 하고 다녀.', '젊은 사람이 참 착하네.'],
  hit: ['아이고!', '이 사람이 미쳤나!', '너 오늘 잘 걸렸다.', '쳤어? 지금 쳤어?', '악!', '어억!'], angry: ['이리 와!', '거기 서!', '어디 가!', '덤벼!'], bell: ['깜짝이야!', '아 귀야!'], near: ['어이쿠!', '치일 뻔했네!'],
  hungry: ['배고파 쓰러지는 줄 알았어요.', '냄새 좋다! 어서 주세요.', '와, 아직 뜨겁네!'], late: ['지금 몇 시예요? 다 식었겠네.', '늦으면 늦는다고 연락을 해야지!', '지도 보니까 딴 데 들르던데?'], none: ['아무것도 안 시켰는데요?', '저희 집 아니에요.'],
  watch: ['헐, 대박.', '방금 봤어?', '이거 찍어야 돼.', '싸운다, 싸워!'], hello: ['수고하세요.', '안녕하세요.', '택배 왔어요?'], flee: ['살려주세요!', '신고할 거예요!'], lose: ['졌어, 졌다고!', '그만, 그만!', '미안합니다...'], block: ['막아?', '어쭈?', '느려!'],
  granny: ['어디 어른한테!', '내가 왕년에 유도를 했어.'], who: ['누구세요?', '네, 나가요!', '잠시만요!'], good: ['감사합니다!', '빨리 왔네.'], bad: ['상자가 왜 이래요?', '이거 던지셨죠?'], me: ['야!', '택배요!', '으아아!', '비켜요!'], found: ['어, 왔네.', '오, 벌써?', '드디어 왔다!'],
  rival: ['비켜! 총알 지나간다!', '이 구역은 우리 거야!', '아직도 참을 인이야?'], rivalGo: ['느려 터졌네!', '콜은 내가 먼저 간다!'], rivalOut: ['으아악!', '내 오토바이!', '사장님!'],
  thief: ['이건 우리가 배달할게!', '총알같이 간다!'], caught: ['에이, 걸렸네!', '사장님이 시켰어요!', '우리 사장님은 안 참아!'], boss: ['네가 새 기사냐. 소장이 참으라고 하디?', '나는 한 번 참고 십 년을 못 잤다.', '참을성 좋다며? 어디 참아 봐.'],
};
export const POW = ['퍽', '빡', '쿵', '짝', '뻑'];

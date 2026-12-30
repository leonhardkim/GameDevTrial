// 여울목 대사. 여울목 사람은 지난 회차를 기억하지 못한다(몸의 느낌만 있다). 기억하는 것은 도담뿐.
// 회차가 시작되는 오후는 "초대를 다 돌린 뒤, 해가 지기 전"이다.
const T = 99;

export const TOWN_SCENES = [
  // ───────── 첫날 오후
  { id: 'intro', trigger: 'intro', lines: [
    ['narr', 'normal', '종점식당 앞. 윤슬이 까치발로 지나간다.'],
    ['dodam', 'angry', '거기 서. 발소리 안 낸다고 안 보이냐.'],
    ['seul', 'smile', '어, 도담아. 오늘 간판 참 예쁘다.'],
    ['dodam', 'normal', '간판은 네가 달았고, 네 외상은 서른일곱 그릇이야.'],
    ['seul', 'normal', '서른여섯. 하나는 국물만 먹었어.'],
    ['dodam', 'angry', '그 국물에 밥을 세 공기 말았잖아.'],
    ['seul', 'laugh', '아, 그날? 그날 맛있었는데. 서른일곱 하자, 그럼.'],
    ['seul', 'smile', '오늘 저녁에 갚을게. 할 말도 있고.'],
    ['dodam', 'shock', '할 말? 무슨 말. 지금 해.'],
    ['seul', 'laugh', '종 치고 내려와서. 그때까진 달아 놔!'],
    ['narr', 'normal', '윤슬이 뛰어간다. 공구 벨트가 한참 짤랑거린다.'],
    ['dodam', 'shy', '둘이 마주 앉아서 듣는다고? 체하겠는데.'],
    ['dodam', 'normal', '사람을 부르자. 윤슬까지 여덟. 그 정도면 덜 떨려.'],
  ] },

  { id: 'deliver_bori', trigger: 'deliver:bori', lines: [
    ['narr', 'normal', '미끄럼틀 밑에서 운동화 두 짝이 숨을 참고 있다.'],
    ['dodam', 'normal', '보리야, 저녁 먹으러 와.'],
    ['bori', 'angry', '쉿! 나 지금 여기 없거든?'],
    ['dodam', 'normal', '없는 사람이 대답을 해?'],
    ['bori', 'normal', '목소리만 있는 거야. 가람이 술래란 말이야. 어제부터.'],
    ['dodam', 'shock', '어제부터? 집에는 갔다 왔고?'],
    ['bori', 'smile', '밥 먹을 때랑 잘 때는 빼 주기로 했어. 내가.'],
    ['bori', 'angry', '잠깐. 저녁에 당근 나와?'],
    { choice: [
      { t: '안 넣을게', set: { carrot: 'out' }, lines: [
        ['bori', 'smile', '약속했다. 어기면 사장이 술래 백 번.'],
      ] },
      { t: '별 모양으로 넣을게', set: { carrot: 'star' }, lines: [
        ['bori', 'normal', '별은 먹는 거 아니거든? 보기만 할 거야.'],
      ] },
      { t: '안 넣지 (넣는다)', set: { carrot: 'hide' }, lines: [
        ['bori', 'angry', '사장 방금 눈 깜빡였어. 두 번.'],
      ] },
    ] },
  ] },

  { id: 'deliver_manbok', trigger: 'deliver:manbok', lines: [
    ['narr', 'normal', '만복 할아버지가 라디오에 귀를 대고 있다. 조용하다.'],
    ['dodam', 'normal', '할아버지, 저녁 드시러 오세요. 라디오는 고치셨어요?'],
    ['manbok', 'angry', '고치긴 뭘 고쳐. 고장이 아니라 말수가 준 겨.'],
    ['dodam', 'normal', '십일 년째요?'],
    ['manbok', 'normal', '배소라 노래 2절 할 차례여. 그것만 듣고 가마.'],
    ['dodam', 'normal', '배소라 씨 저기 노래방 하시잖아요. 불러 달라고 하세요.'],
    ['manbok', 'angry', '그건 사람이지 라디오가 아니잖여.'],
    ['manbok', 'normal', '반찬 봐서 갈란다. 고등어는 어쩔 겨?'],
    { choice: [
      { t: '바싹 구울게요', set: { fish: 'grill' }, lines: [
        ['manbok', 'smile', '껍질 태우면 그냥 갈 겨. 태워 봐, 아주.'],
      ] },
      { t: '무 넣고 조릴게요', set: { fish: 'stew' }, lines: [
        ['manbok', 'smile', '무는 두툼허게. 얇으면 그냥 갈 겨.'],
      ] },
    ] },
  ] },

  { id: 'deliver_eungyeol', trigger: 'deliver:eungyeol', lines: [
    ['eungyeol', 'normal', '막차는 6시 10분입니다. 68분 기다리셔야 합니다.'],
    ['dodam', 'normal', '타러 온 거 아니에요. 저녁 드시러 오시라고요.'],
    ['eungyeol', 'normal', '몇 시입니까.'],
    ['dodam', 'normal', '해 지면요.'],
    ['eungyeol', 'shock', '해는 시각이 아닙니다.'],
    ['eungyeol', 'normal', '그리고 막차는 승객이 없어도 떠납니다.'],
    ['dodam', 'normal', '올해 몇 명 탔는데요?'],
    ['eungyeol', 'normal', '한 명입니다. 윤슬 씨가 졸다가 타셨습니다.'],
    ['dodam', 'normal', '그럼 그 막차, 식당 앞에 한 번 세우세요.'],
    ['eungyeol', 'smile', '6시 10분 출발, 6시 11분 식당 앞. 운행이군요. 갑니다.'],
  ] },

  { id: 'deliver_harin', trigger: 'deliver:harin', lines: [
    ['harin', 'shock', '들어오지 마세요! 지금 피 흘리는 환자가 있어요!'],
    ['dodam', 'shock', '누가요? 많이 다쳤어요?'],
    ['harin', 'cry', '저요. 종이에 베였어요.'],
    ['dodam', 'normal', '밴드 붙이면 되겠는데요.'],
    ['harin', 'shy', '그러려면 봐야 하잖아요. 사장님이 좀 봐 주세요.'],
    ['narr', 'normal', '밴드가 상처보다 스무 배 컸다.'],
    ['dodam', 'normal', '저녁 드시러 오세요. 피 안 나는 걸로 할게요.'],
    ['harin', 'normal', '혹시 국이 빨간가요? 의학적으로 여쭤보는 거예요.'],
    { choice: [
      { t: '맑은 뭇국이에요', set: { soup: 'white' }, lines: [
        ['harin', 'smile', '갈게요. 소견상 아주 바람직한 국이에요.'],
      ] },
      { t: '새빨간 육개장이요', set: { soup: 'red' }, lines: [
        ['harin', 'shy', '그럼 눈 감고 먹을게요. 숟가락만 쥐여 주세요.'],
      ] },
    ] },
  ] },

  { id: 'deliver_maru', trigger: 'deliver:maru', lines: [
    ['narr', 'normal', '마루가 목공소 지붕 위에 앉아 있다. 사다리는 없다.'],
    ['dodam', 'normal', '거긴 어떻게 올라갔어?'],
    ['maru', 'cry', '나도 몰라. 의자에 뭐가 앉아 있길래.'],
    ['dodam', 'normal', '무당벌레네.'],
    ['maru', 'cry', '이름 알려 주지 마. 아는 사이 되잖아.'],
    ['dodam', 'normal', '치웠어. 내려와. 저녁 먹으러 오고, 의자 아홉 개만.'],
    ['maru', 'shy', '있지, 여덟 개는 멀쩡한데 하나가 좀 삐걱거려.'],
    ['dodam', 'smile', '그건 윤슬 주면 돼. 외상 많은 사람 자리.'],
    ['maru', 'normal', '저녁에 모기도 와?'],
    ['dodam', 'normal', '모기는 안 불렀어.'],
    ['maru', 'smile', '그럼 갈게.'],
  ] },

  { id: 'deliver_garam', trigger: 'deliver:garam', lines: [
    ['narr', 'normal', '가람이 달려오고, 지나가고, 되돌아온다.'],
    ['garam', 'shock', '사장님! 저 봤다고 하지 마요! 코치님한테요!'],
    ['dodam', 'normal', '또 연습 빼먹었어?'],
    ['garam', 'normal', '아니 근데 달리기 연습이잖아요. 완전 싫거든요.'],
    ['dodam', 'normal', '그래서 두 시간째 달려서 도망치는 거고.'],
    ['garam', 'laugh', '이건 재밌죠! 아무도 안 재잖아요!'],
    ['dodam', 'normal', '보리가 그러던데. 네가 술래라고. 어제부터.'],
    ['garam', 'shock', '아. 아 맞다. 와, 어떡해.'],
    ['dodam', 'normal', '저녁 먹으러 와. 보리도 온대.'],
    ['garam', 'laugh', '그럼 식당에서 찾으면 되네! 저 천재죠? 곱빼기요!'],
    ['narr', 'normal', '대답하려고 보니 가람은 이미 점이었다.'],
  ] },

  { id: 'deliver_sora', trigger: 'deliver:sora', lines: [
    ['narr', 'normal', '손님 없는 노래방에서 앙코르가 나오고 있다.'],
    ['sora', 'smile', '어머, 자기 왔어? 뒷줄에 앉아. 앞줄은 예약석이야.'],
    ['dodam', 'normal', '줄이 하나밖에 없는데요. 저녁 드시러 오세요.'],
    ['sora', 'normal', '못 가지, 공연 중인데. 박수가 그쳐야 내려가.'],
    ['narr', 'normal', '소라가 자기 노래에 박수를 쳤다. 오래 쳤다.'],
    ['dodam', 'normal', '만복 할아버지가 아직도 2절 기다리시던데요.'],
    ['sora', 'angry', '그 영감은 와서 들으래도 안 와. 라디오만 끼고 살아.'],
    ['sora', 'normal', '그 식당, 무대는 있고?'],
    { choice: [
      { t: '김칫통 엎어 놓을게요', set: { stage: 'tub' }, lines: [
        ['sora', 'laugh', '김칫통! 나 데뷔를 그 위에서 했잖아. 갈게, 자기.'],
      ] },
      { t: '국자가 마이크예요', set: { stage: 'ladle' }, lines: [
        ['sora', 'laugh', '어머, 유선보다 낫다. 갈게, 자기.'],
      ] },
    ] },
  ] },

  { id: 'deliver_seul', trigger: 'deliver:seul', lines: [
    ['narr', 'normal', '종탑 꼭대기. 윤슬이 종 밑에 누워 나사를 조인다.'],
    ['dodam', 'normal', '저녁 먹으러 와. 일곱 명 다 온대.'],
    ['seul', 'shock', '일곱? 둘이 먹는 거 아니었어?'],
    ['dodam', 'shy', '쌀을 좀 많이 씻어서.'],
    ['seul', 'normal', '근데 너는 누가 불러 줘? 저녁 먹으러 오라고.'],
    ['dodam', 'normal', '난 맨날 식당에 있는데 누가 불러.'],
    ['seul', 'shy', '그러니까. 그래서 하는 말인데.'],
    { choice: [
      { t: '응, 뭔데?', set: { hint: 'ask' }, lines: [
        ['narr', 'normal', '갈매기가 종을 들이받았다. 댕.'],
        ['seul', 'laugh', '들었지? 저녁에 하래.'],
      ] },
      { t: '밥 먹고 들을게', set: { hint: 'wait' }, lines: [
        ['seul', 'angry', '야. 보통은 지금 말하라고 조르지 않냐?'],
        ['dodam', 'shy', '체할까 봐 그래.'],
      ] },
    ] },
    ['seul', 'smile', '다 모이면 내려갈게. 삐걱거리는 의자만 주지 마.'],
    ['dodam', 'shy', '그건 좀 늦었는데.'],
  ] },

  // ───────── 해질녘
  { id: 'dusk', trigger: 'dusk', lines: [
    ['narr', 'normal', '해가 바다에 반쯤 잠겼다. 밥솥이 김을 뿜는다.'],
    ['dodam', 'normal', '의자 아홉, 숟가락 아홉. 삐걱거리는 건 저 끝.'],
    ['dodam', 'smile', '장부는 여기. 오늘은 꼭 받는다, 서른일곱 그릇.'],
    ['narr', 'normal', '첫 종이 울린다. 저녁 종은 다 모일 때까지 친다.'],
    ['dodam', 'shy', '물을 세 잔째 마시고 있네, 내가.'],
  ] },
  { id: 'crack', trigger: 'crack', lines: [
    ['narr', 'normal', '꼬르륵.'],
    ['dodam', 'normal', '나 아닌데.'],
    ['narr', 'normal', '하늘에서 난 소리였다. 노을이 옆으로 길게 벌어졌다.'],
    ['dodam', 'shock', '하늘에 이빨이 있어.'],
    ['narr', 'normal', '종은 계속 울린다. 아직 아무도 식당에 안 왔다.'],
  ] },
  { id: 'seul_fall', trigger: 'seul_fall', lines: [
    ['narr', 'normal', '댕. 댕. 그다음 종은 울리다 말았다.'],
    ['narr', 'normal', '종탑이 있던 자리에 먼지만 서 있다.'],
    ['dodam', 'shock', '야. 내려온다며.'],
    ['dodam', 'cry', '할 말 있다며.'],
  ] },
  { id: 'death1', trigger: 'death1', lines: [
    ['narr', 'normal', '무릎이 꺾였다. 국자가 저만치 굴러갔다.'],
    ['narr', 'normal', '식당 불은 아직 켜져 있다. 의자 아홉 개가 다 보인다.'],
    ['dodam', 'sad', '밥솥, 보온으로 돌려놨나.'],
    ['narr', 'normal', '눌렀던 것 같기도 하고, 아닌 것 같기도 하다.'],
    ['dodam', 'cry', '다들 식은 밥 싫어하는데.'],
  ] },
  { id: 'death_seven', trigger: 'death', pri: 4, when: { saved: [7, 7] }, lines: [
    ['dodam', 'sad', '하나 남았어. 아직 밥 푸지 마요.'],
  ] },
  { id: 'death_noisy', trigger: 'death', pri: 3, when: { saved: [4, 6] }, lines: [
    ['narr', 'normal', '김치 창고 쪽이 시끄럽다. 누가 노래하고, 누가 말린다.'],
    ['dodam', 'smile', '저 안에 내 자리도 있을 텐데.'],
  ] },
  { id: 'death_chair', trigger: 'death', pri: 2, when: { saved: [1, 3] }, lines: [
    ['narr', 'normal', '식당에서 의자 끄는 소리가 났다.'],
    ['dodam', 'smile', '앉았네. 그럼 됐어.'],
  ] },
  { id: 'death_again', trigger: 'death', pri: 1, when: { runs: [1, T] }, lines: [
    ['narr', 'normal', '국자가 또 굴러간다. 지난번이랑 똑같은 데로.'],
    ['dodam', 'angry', '저기 두고 가면 되겠네, 아예.'],
  ] },

  { id: 'tower_hold_1', trigger: 'tower_hold', pri: 1, when: { saved: [1, 2] }, lines: [
    ['dodam', 'shock', '어? 아직 친다. 아까 끊겼어야 하는데.'],
  ] },
  { id: 'tower_hold_2', trigger: 'tower_hold', pri: 2, when: { saved: [3, 4] }, lines: [
    ['dodam', 'normal', '방금 그 종은 처음 듣는 종이야.'],
    ['dodam', 'smile', '여기까지 와 본 적이 없네.'],
  ] },
  { id: 'tower_hold_3', trigger: 'tower_hold', pri: 3, when: { saved: [5, 7] }, lines: [
    ['dodam', 'cry', '팔도 안 아프냐, 너는.'],
    ['dodam', 'normal', '조금만 더 쳐. 거의 다 불렀어.'],
  ] },

  // ───────── 회차가 시작되는 오후
  { id: 'day_first', trigger: 'day', pri: 30, when: { runs: [1, 1] }, lines: [
    ['narr', 'normal', '종점식당 앞. 윤슬이 까치발로 지나간다.'],
    ['dodam', 'shock', '너.'],
    ['seul', 'smile', '어, 도담아. 간판이 아까보다 더 예쁘다.'],
    ['narr', 'normal', '도담이 윤슬의 소매를 붙잡았다.'],
    ['seul', 'shock', '저녁에 갚는다니까. 야, 울 것까진 없잖아.'],
    ['dodam', 'cry', '서른일곱 그릇이야.'],
    ['seul', 'shy', '알았어, 서른일곱. 이제 안 깎을게. 진짜 왜 그래.'],
  ] },
  { id: 'day_seven', trigger: 'day', pri: 20, when: { saved: [7, 7] }, lines: [
    ['seul', 'normal', '너 오늘 얼굴이 왜 그래. 장사 잘됐어?'],
    ['dodam', 'smile', '이따 너 데리러 갈 거야.'],
    ['seul', 'laugh', '종탑까지? 계단이 이백 개야. 밥하다 말고?'],
    ['dodam', 'normal', '밥은 일곱 명이 보고 있을 거야.'],
    ['seul', 'shy', '그럼 뭐, 천천히 와. 나 어디 안 가.'],
    ['dodam', 'normal', '알아. 그게 제일 문제야.'],
  ] },
  { id: 'day_loiter', trigger: 'day', pri: 9, when: { rescued: ['eungyeol', 'harin', 'manbok'] }, lines: [
    ['narr', 'normal', '아직 해도 안 졌는데 식당 앞이 붐빈다.'],
    ['eungyeol', 'normal', '지나가던 길입니다.'],
    ['harin', 'shy', '저도요. 네 번째 지나가는 길이에요.'],
    ['manbok', 'normal', '나는 안 지나가. 그냥 있는 겨.'],
    ['dodam', 'smile', '밥 되려면 멀었어요.'],
    ['narr', 'normal', '아무도 안 갔다. 왜 왔는지는 아무도 몰랐다.'],
  ] },
  { id: 'day_bori_feet', trigger: 'day', pri: 7, when: { rescued: 'bori' }, lines: [
    ['bori', 'angry', '사장. 내 신발 이상해.'],
    ['dodam', 'normal', '작아졌어?'],
    ['bori', 'normal', '숨으려고 하면 자꾸 식당 쪽으로 가.'],
    ['dodam', 'smile', '좋은 신발이네. 그럴 땐 그냥 따라가.'],
    ['bori', 'shy', '그럼 숨은 거 무효 아니다? 신발이 그런 거다?'],
  ] },
  { id: 'day_seul_taste', trigger: 'day', pri: 6, when: { runs: [2, T] }, lines: [
    ['narr', 'normal', '윤슬이 국솥 앞에서 세 번째 간을 본다.'],
    ['seul', 'normal', '모르겠다. 한 번 더 봐야 알겠어.'],
    ['dodam', 'normal', '그것도 달아 놓는다.'],
    ['seul', 'laugh', '서른일곱 그릇하고 네 국자. 치사해서 갚는다, 내가.'],
    ['dodam', 'normal', '오늘 꼭 갚아. 꼭 와서.'],
    ['seul', 'smile', '누가 보면 나 어디 멀리 가는 줄 알겠다.'],
  ] },
  { id: 'day_seul_ask', trigger: 'day', pri: 6, when: { runs: [3, T], flag: { hint: 'ask' } }, lines: [
    ['dodam', 'normal', '그 할 말, 지금 하면 안 돼? 갈매기도 없는데.'],
    ['narr', 'normal', '갈매기가 간판 위에 내려앉았다.'],
    ['seul', 'laugh', '봐. 감시 붙었어.'],
    ['dodam', 'sad', '나 진짜 오래 기다렸는데.'],
    ['seul', 'shock', '한 시간도 안 됐거든?'],
  ] },
  { id: 'day_seul_wait', trigger: 'day', pri: 6, when: { runs: [3, T], flag: { hint: 'wait' } }, lines: [
    ['seul', 'normal', '너 진짜 안 궁금해? 내가 무슨 말 할지?'],
    ['dodam', 'normal', '궁금해. 밤에 자다가도 생각나.'],
    ['seul', 'laugh', '밤? 오늘 아까 한 얘긴데?'],
    ['dodam', 'smile', '그러게. 하루가 기네.'],
  ] },
  { id: 'day_seul_hands', trigger: 'day', pri: 6, when: { runs: [5, T] }, lines: [
    ['seul', 'normal', '손이 왜 이렇게 얼얼하지. 종은 아직 치지도 않았는데.'],
    ['dodam', 'sad', '줘 봐. 주물러 줄게.'],
    ['seul', 'shy', '어, 야. 밀가루 묻잖아.'],
    ['dodam', 'normal', '오늘은 조금만 치면 안 돼?'],
    ['seul', 'smile', '그럼 네가 빨리 모아 오든가. 다 오면 안 쳐.'],
    ['dodam', 'normal', '하고 있어. 진짜 열심히.'],
  ] },
  { id: 'day_seul_two', trigger: 'day', pri: 6, when: { runs: [6, T] }, lines: [
    ['dodam', 'normal', '오늘은 종 치지 마. 그냥 밥 먹자. 지금, 둘이.'],
    ['seul', 'shock', '둘이? 지금?'],
    ['seul', 'shy', '와, 훅 들어오네. 일곱 명은 네가 불렀잖아.'],
    ['dodam', 'sad', '종탑에만 안 가면 돼.'],
    ['seul', 'smile', '내가 안 치면 걔네가 밥때를 어떻게 알아. 이따 봐.'],
  ] },
  { id: 'day_sora_tub', trigger: 'day', pri: 3, when: { runs: [2, T], flag: { stage: 'tub' } }, lines: [
    ['narr', 'normal', '소라가 엎어 놓은 김칫통 위에 서 있다.'],
    ['sora', 'normal', '높이는 합격인데, 무대에서 익은 냄새가 나네.'],
    ['dodam', 'normal', '내려오세요. 아직 저녁 아니에요.'],
    ['sora', 'smile', '리허설이야, 자기. 한 번 내려가면 못 올라오는 수가 있어.'],
  ] },
  { id: 'day_sora_ladle', trigger: 'day', pri: 3, when: { runs: [2, T], flag: { stage: 'ladle' } }, lines: [
    ['sora', 'smile', '아아. 자기, 이 국자 울림이 아주 좋다.'],
    ['dodam', 'normal', '주세요. 이따 쓸 데가 많아요.'],
    ['sora', 'laugh', '국자로 국 푸는 거 말고 할 게 뭐 있다고?'],
    ['dodam', 'normal', '생각보다 많더라고요.'],
  ] },
  { id: 'day_bori', trigger: 'day', pri: 2, lines: [
    ['bori', 'angry', '사장, 나 이제 숨는다. 찾지 마.'],
    ['dodam', 'normal', '미끄럼틀 밑이지?'],
    ['bori', 'shock', '어떻게 알아? 나도 방금 정했는데!'],
    ['dodam', 'normal', '신발이 보이거든.'],
    ['bori', 'angry', '아직 안 숨었는데 뭐가 보여!'],
  ] },
  { id: 'day_garam', trigger: 'day', pri: 2, lines: [
    ['garam', 'laugh', '사장님! 저 오늘 몸 완전 가벼워요! 아무도 못 잡아요!'],
    ['dodam', 'normal', '알아. 잡느라 죽는 줄 알았어.'],
    ['garam', 'normal', '네? 언제요?'],
    ['dodam', 'normal', '이따가.'],
    ['garam', 'shock', '이따가 잡을 건데 왜 벌써 숨차 해요?'],
  ] },
  { id: 'day_maru', trigger: 'day', pri: 1, lines: [
    ['maru', 'smile', '의자 가져왔어. 아홉 개.'],
    ['dodam', 'normal', '끝에 거, 왼쪽 뒷다리가 짧지?'],
    ['maru', 'shock', '그걸 보고 알아? 나는 자로 쟀는데.'],
    ['dodam', 'smile', '좀 오래 봤어.'],
    ['narr', 'normal', '의자 밑에서 무당벌레가 나왔다. 마루는 벌써 없다.'],
  ] },
  { id: 'day_eungyeol', trigger: 'day', pri: 1, lines: [
    ['eungyeol', 'normal', '확인차 왔습니다. 식당 앞 도착, 6시 11분입니다.'],
    ['dodam', 'normal', '오늘만 조금 일찍 오시면 안 돼요?'],
    ['eungyeol', 'shock', '일찍이요.'],
    ['narr', 'normal', '은결이 벽을 짚었다.'],
    ['dodam', 'smile', '아니에요. 제가 갈게요.'],
  ] },
  { id: 'day_manbok', trigger: 'day', pri: 1, lines: [
    ['manbok', 'shock', '방금 라디오가 꼬르륵 혔다!'],
    ['dodam', 'normal', '할아버지 배 아니에요?'],
    ['manbok', 'shy', '그려? 요새 소리가 비슷혀.'],
    ['dodam', 'normal', '저녁에 일찍 오세요. 제일 먼저요.'],
    ['manbok', 'normal', '아침부터 걷고 있는 겨, 지금 이게.'],
  ] },
  { id: 'day_harin', trigger: 'day', pri: 1, lines: [
    ['harin', 'normal', '사장님, 안색이 안 좋아요. 어디 부딪혔어요?'],
    ['dodam', 'normal', '골고루요.'],
    ['harin', 'shock', '피는요?'],
    ['dodam', 'normal', '안 나요.'],
    ['harin', 'smile', '다행이다. 그럼 제가 진료할 수 있겠어요.'],
    ['narr', 'normal', '하린은 혹시 몰라 한쪽 눈을 감고 맥을 짚었다.'],
  ] },

  // ───────── 구출
  { id: 'start_bori', trigger: 'rescue_start:bori', lines: [
    ['narr', 'normal', '운동화 두 짝이 떨고 있다.'],
    ['dodam', 'normal', '찾았다.'],
    ['bori', 'cry', '무효야. 사장은 술래 아니잖아.'],
    ['dodam', 'smile', '방금 바뀌었어. 손.'],
  ] },
  { id: 'start_manbok', trigger: 'rescue_start:manbok', lines: [
    ['manbok', 'angry', '먼저 가. 나는 라디오 챙겨야 혀.'],
    ['dodam', 'normal', '제가 들었어요. 손 주세요. 뛰어요!'],
    ['manbok', 'normal', '뛰고 있는 겨, 이게.'],
  ] },
  { id: 'start_eungyeol', trigger: 'rescue_start:eungyeol', lines: [
    ['eungyeol', 'normal', '6시 10분. 정류장 지키는 일은 끝났습니다.'],
    ['dodam', 'normal', '그럼 가요! 손!'],
    ['eungyeol', 'shock', '손잡이가 아니라 손을요?'],
    ['dodam', 'normal', '입석이에요!'],
  ] },
  { id: 'start_harin', trigger: 'rescue_start:harin', lines: [
    ['harin', 'cry', '나가도 돼요? 바닥에 저거 피예요?'],
    ['dodam', 'normal', '국물이에요.'],
    ['harin', 'sad', '저 의사예요. 그 정도는 구별해요.'],
    ['harin', 'cry', '그래도 한 번만 더 말해 주세요. 국물이라고.'],
  ] },
  { id: 'start_maru', trigger: 'rescue_start:maru', lines: [
    ['narr', 'normal', '무너진 나무 밑에서 큰 등이 들썩인다.'],
    ['dodam', 'shock', '마루야! 다쳤어? 저것들이 물었어?'],
    ['maru', 'cry', '아니, 여기 거미 있어.'],
    ['dodam', 'normal', '눈 감고 손만 줘.'],
  ] },
  { id: 'start_garam', trigger: 'rescue_start:garam', lines: [
    ['dodam', 'angry', '잡았다!'],
    ['garam', 'shock', '와, 저 잡힌 거 처음이에요.'],
    ['dodam', 'normal', '너 같은 데를 세 바퀴째 돌고 있었어.'],
    ['garam', 'cry', '아니 근데 어디로 도망가야 되는지를 모르겠잖아요!'],
  ] },
  { id: 'start_sora', trigger: 'rescue_start:sora', lines: [
    ['sora', 'normal', '오늘 관객들 매너가 영 없네. 귀도 없고.'],
    ['dodam', 'normal', '내려오세요, 빨리!'],
    ['sora', 'sad', '나 먼저 내려간 적 없어, 자기. 한 번도.'],
    ['dodam', 'normal', '내려오는 거 아니에요. 무대 옮기는 거예요. 손!'],
  ] },

  { id: 'done_bori', trigger: 'rescue_done:bori', lines: [
    ['narr', 'normal', '보리가 식탁 밑으로 쏙 들어간다.'],
    ['dodam', 'normal', '의자에 앉아야지.'],
    ['bori', 'normal', '조금만 있다가. 여기 신발 다 보여서 좋단 말이야.'],
    ['bori', 'sad', '근데 내 신발밖에 없네.'],
    ['dodam', 'normal', '데려올게. 세고 있어.'],
  ] },
  { id: 'done_manbok', trigger: 'rescue_done:manbok', lines: [
    ['narr', 'normal', '만복이 앉고, 옆 의자에 라디오를 앉힌다.'],
    ['dodam', 'normal', '거긴 사람 자리예요, 할아버지.'],
    ['manbok', 'normal', '맡아 두는 겨. 주인 오면 비켜 줄 겨.'],
    ['manbok', 'smile', '얘가 말은 없어도 눈치는 있어.'],
  ] },
  { id: 'done_eungyeol', trigger: 'rescue_done:eungyeol', lines: [
    ['eungyeol', 'normal', '도착 시각을 적겠습니다.'],
    ['narr', 'normal', '손목시계 유리가 깨져 있다. 바늘도 하나 없다.'],
    ['eungyeol', 'normal', '6시 11분.'],
    ['dodam', 'smile', '한참 지났을 텐데요.'],
    ['eungyeol', 'shy', '저는 늦지 않습니다.'],
  ] },
  { id: 'done_harin', trigger: 'rescue_done:harin', lines: [
    ['narr', 'normal', '창고 바닥이 온통 시뻘겋다.'],
    ['harin', 'shock', '여기서 무슨 일이 있었던 거예요?'],
    ['dodam', 'normal', '김장이요.'],
    ['harin', 'shy', '의자 하나만 주세요. 아니, 두 개요. 누울 거예요.'],
  ] },
  { id: 'done_maru', trigger: 'rescue_done:maru', lines: [
    ['narr', 'normal', '마루가 앉자 의자가 안 보인다.'],
    ['maru', 'shy', '괜찮아. 나 앉을 거 생각하고 만들었어.'],
    ['narr', 'normal', '앉은 지 얼마 안 돼서 도로 일어나 문틀을 두드린다.'],
    ['maru', 'normal', '문은 내가 볼게. 대신 벌레 들어오면 네가 봐.'],
  ] },
  { id: 'done_garam', trigger: 'rescue_done:garam', lines: [
    ['narr', 'normal', '가람이 앉았다. 다리는 아직 뛰고 있다.'],
    ['garam', 'normal', '저 딱 한 바퀴만 더 뛰고 올게요.'],
    ['dodam', 'normal', '앉아.'],
    ['garam', 'shy', '그럼 의자를 꽉 잡고 있을게요. 제가 저를 알아서요.'],
  ] },
  { id: 'done_sora', trigger: 'rescue_done:sora', lines: [
    ['narr', 'normal', '소라가 식탁을 죽 훑어본다.'],
    ['sora', 'normal', '아홉 석이네. 아담하니 좋다.'],
    ['dodam', 'normal', '한 곡 하실래요?'],
    ['sora', 'smile', '빈자리 있으면 안 해. 다 앉히고 불러, 자기.'],
  ] },

  { id: 'first_run', trigger: 'first_run_to_shelter', lines: [
    ['narr', 'normal', '종이 울리자 누가 식당 쪽으로 뛴다. 혼자서.'],
    ['dodam', 'shock', '아직 손도 안 잡았는데.'],
    ['dodam', 'cry', '응. 거기 맞아. 그쪽이야.'],
  ] },

  // ───────── 윤슬
  { id: 'seul_refuse', trigger: 'seul_refuse', lines: [
    ['dodam', 'normal', '내려가자. 지금 가야 돼.'],
    ['seul', 'normal', '식당에 몇 명 왔어?'],
    ['dodam', 'sad', '아직 다는 아니야. 그래도 너부터 가.'],
    ['seul', 'normal', '싫어. 누가 시켜서 치는 거 아니야, 이거.'],
    ['seul', 'normal', '여기서 보면 애들이 종소리 듣고 방향을 틀어. 다 보여.'],
    ['seul', 'smile', '늦는 건 달아 놔. 가서 마저 데려와.'],
  ] },
  { id: 'seul_go', trigger: 'seul_go', lines: [
    ['narr', 'normal', '댕. 댕. 종탑이 기운다. 윤슬은 줄을 쥐고 있다.'],
    ['dodam', 'normal', '저녁 먹으러 와.'],
    ['seul', 'normal', '몇 명 왔는데?'],
    ['dodam', 'smile', '일곱. 네가 꼴찌야.'],
    ['narr', 'normal', '윤슬이 줄을 놓았다. 종이 저 혼자 한 번 더 울었다.'],
    ['seul', 'cry', '손이 안 펴져. 이상하네, 오늘 처음 치는 건데.'],
    ['dodam', 'cry', '안 펴도 돼. 그대로 줘. 내가 잡을게.'],
    ['seul', 'smile', '빨리 가자. 나 세 공기 말아 먹을 거야.'],
  ] },
  { id: 'maw', trigger: 'maw', lines: [
    ['narr', 'normal', '윤슬이 문턱을 넘자 하늘이 통째로 내려왔다.'],
    ['dodam', 'angry', '예약도 없이.'],
    ['narr', 'normal', '식당 문이 열린다. 냄비 넷, 솥뚜껑 넷. 여덟 명이다.'],
    ['dodam', 'shock', '들어가 있으라니까요!'],
    ['manbok', 'angry', '상 다 차렸는데 엎게 두라는 겨?'],
  ] },
  { id: 'maw_half', trigger: 'maw_half', lines: [
    ['bori', 'angry', '야! 이제 내가 술래야!'],
    ['manbok', 'angry', '그물 던진다! 고개들 숙여!'],
    ['eungyeol', 'normal', '6시 10분입니다. 출발합니다.'],
    ['harin', 'angry', '다쳐도 돼요! 저 눈 뜨고 있어요!'],
    ['maru', 'cry', '벌레만큼은 안 무서워!'],
    ['garam', 'laugh', '저 지금 앞으로 뛰는 거 보여요?'],
    ['sora', 'laugh', '귀 없으면 이빨로 들어!'],
    ['seul', 'angry', '도담아! 나 아직 안 갚았다!'],
    ['dodam', 'angry', '밥 식는다! 빨리 끝내!'],
  ] },
  { id: 'maw_dead', trigger: 'maw_dead', lines: [
    ['narr', 'normal', '큰 입이 다물렸다. 다문 자리에 저녁별이 떴다.'],
    ['narr', 'normal', '꼬르륵.'],
    ['narr', 'normal', '아홉 명이 일제히 하늘을 봤다.'],
    ['seul', 'shy', '아니, 방금 건 나야.'],
  ] },

  // ───────── 저녁 식사 (ending 직전에 하나만)
  { id: 'menu_hide_red', trigger: 'ending_menu', pri: 2, when: { flag: { carrot: 'hide', soup: 'red' } }, lines: [
    ['bori', 'smile', '국 맛있다. 근데 빨개서 뭐가 들었는지 모르겠어.'],
    ['harin', 'smile', '저도 몰라요. 눈 감고 있거든요.'],
    ['dodam', 'smile', '많이들 먹어요.'],
    ['narr', 'normal', '도담은 눈을 한 번도 깜빡이지 않았다.'],
  ] },
  { id: 'menu_hide_white', trigger: 'ending_menu', pri: 2, when: { flag: { carrot: 'hide', soup: 'white' } }, lines: [
    ['narr', 'normal', '맑은 국에 당근 한 조각이 둥실 떠올랐다.'],
    ['bori', 'angry', '사장.'],
    ['dodam', 'shy', '걔가 왜 거기서 나오지.'],
    ['bori', 'normal', '숨는 거 진짜 못한다. 불쌍하니까 먹어 줄게.'],
  ] },
  { id: 'menu_star', trigger: 'ending_menu', pri: 2, when: { flag: { carrot: 'star' } }, lines: [
    ['narr', 'normal', '국그릇마다 당근 별이 떴다.'],
    ['bori', 'normal', '별은 보기만 하는 거랬잖아.'],
    ['narr', 'normal', '보리가 한참 보다가 하나를 입에 넣었다.'],
    ['bori', 'shy', '이건 별똥별이라서 괜찮거든?'],
  ] },
  { id: 'menu_out_red', trigger: 'ending_menu', pri: 1, when: { flag: { carrot: 'out', soup: 'red' } }, lines: [
    ['bori', 'smile', '당근 없다! 사장 합격!'],
    ['narr', 'normal', '하린이 육개장을 똑바로 내려다본다. 두 눈 다 뜨고.'],
    ['harin', 'cry', '매워서 우는 거예요. 한 그릇 더 주세요.'],
  ] },
  { id: 'menu_out_white', trigger: 'ending_menu', pri: 1, when: { flag: { carrot: 'out', soup: 'white' } }, lines: [
    ['bori', 'normal', '없다. 밑에도 없다. 진짜 없네.'],
    ['dodam', 'smile', '약속했잖아.'],
    ['harin', 'smile', '이렇게 맑은 국이면 저 수술도 하겠어요.'],
    ['dodam', 'normal', '국은 드시기만 하세요.'],
  ] },

  { id: 'ending', trigger: 'ending', lines: [
    ['narr', 'normal', '의자 아홉 개가 다 찼다. 하나가 삐걱거린다.'],
    ['seul', 'angry', '야, 이거 그 의자잖아. 이것만 주지 말랬더니.'],
    ['maru', 'shy', '미안. 왼쪽 뒷다리가 좀 짧아.'],
    ['eungyeol', 'normal', '6시 11분입니다.'],
    ['harin', 'normal', '기사님, 그 시계 멈췄어요.'],
    ['eungyeol', 'smile', '예. 그래서 아직 6시 11분입니다.'],
    ['garam', 'laugh', '아 맞다. 보리 찾았다!'],
    ['bori', 'angry', '밥 먹을 때는 빼 주기로 했거든?'],
    ['narr', 'normal', '지직. 라디오가 십일 년 만에 입을 열었다.'],
    ['manbok', 'cry', '쉿, 다들 조용. 2절이여.'],
    ['sora', 'laugh', '만석이네. 그럼 나도 불러야지.'],
    ['dodam', 'normal', '자, 서른일곱 그릇. 갚는다며. 할 말도 있다며.'],
    ['seul', 'shy', '돈은 없고, 할 말만 있어.'],
    ['seul', 'normal', '너 맨날 남들 부르러 다니잖아. 널 부르는 사람은 없고.'],
    ['seul', 'smile', '도담아. 내일은 네가 저녁 먹으러 와. 내가 할게.'],
    ['narr', 'normal', '도담은 국자를 든 채 한참 앉지도 못했다.'],
    ['dodam', 'cry', '너 라면도 태우잖아.'],
    ['seul', 'laugh', '그러니까 서른일곱 번은 와야지.'],
    ['dodam', 'cry', '서른여덟 번째는.'],
    ['seul', 'smile', '그때부턴 네가 달아 놔.'],
    ['narr', 'normal', '도담이 장부를 접어 삐걱거리는 다리 밑에 괴었다.'],
    ['narr', 'normal', '의자가 조용해졌다. 종도 조용했다. 다 모였으니까.'],
  ] },

  // ───────── 크레딧
  { id: 'epi_bori', trigger: 'epilogue:bori', lines: [
    ['narr', 'normal', '보리는 이제 신발을 벗고 숨는다.'],
    ['narr', 'normal', '저녁때만 되면 식당 앞에 신발이 먼저 와 있다.'],
  ] },
  { id: 'epi_manbok_grill', trigger: 'epilogue:manbok', pri: 1, when: { flag: { fish: 'grill' } }, lines: [
    ['narr', 'normal', '고등어 껍질은 탔다. 만복은 안 가고 세 토막을 먹었다.'],
    ['manbok', 'smile', '라디오? 도로 조용혀. 할 말 다 한 겨.'],
  ] },
  { id: 'epi_manbok_stew', trigger: 'epilogue:manbok', pri: 1, when: { flag: { fish: 'stew' } }, lines: [
    ['narr', 'normal', '조림 무는 얇았다. 만복은 안 가고 두 그릇을 먹었다.'],
    ['manbok', 'smile', '라디오? 도로 조용혀. 할 말 다 한 겨.'],
  ] },
  { id: 'epi_manbok', trigger: 'epilogue:manbok', lines: [
    ['narr', 'normal', '라디오는 그날 뒤로 다시 말이 없다.'],
    ['manbok', 'smile', '고장 아니여. 할 말 다 한 겨.'],
  ] },
  { id: 'epi_eungyeol', trigger: 'epilogue:eungyeol', lines: [
    ['narr', 'normal', '막차는 식당 앞에서 40분을 선다.'],
    ['eungyeol', 'smile', '지연이 아닙니다. 시간표에 넣었습니다. 저녁이라고.'],
  ] },
  { id: 'epi_harin', trigger: 'epilogue:harin', lines: [
    ['narr', 'normal', '하린이 처음으로 채혈에 성공했다.'],
    ['narr', 'normal', '환자가 하린을 침대에 눕혀 주고 갔다.'],
  ] },
  { id: 'epi_maru', trigger: 'epilogue:maru', lines: [
    ['narr', 'normal', '마루는 무당벌레 의자를 만들었다.'],
    ['narr', 'normal', '아주 잘 만들어서, 아주 멀리 갖다 놨다.'],
  ] },
  { id: 'epi_garam', trigger: 'epilogue:garam', lines: [
    ['narr', 'normal', '가람은 대회에서 1등으로 들어와 멈추지 않았다.'],
    ['garam', 'laugh', '아니 근데 저녁 시간이었단 말이에요!'],
  ] },
  { id: 'epi_sora', trigger: 'epilogue:sora', lines: [
    ['narr', 'normal', '노래방 앞줄 예약석에 만복이 매일 와서 앉는다.'],
    ['sora', 'laugh', '1절만 듣고 가, 저 영감. 2절은 내일 듣겠대.'],
  ] },
  { id: 'epi_seul', trigger: 'epilogue:seul', lines: [
    ['narr', 'normal', '윤슬은 서른일곱 그릇을 다 갚았다. 열한 그릇은 탔다.'],
    ['narr', 'normal', '다음 날 새 장부 첫 줄에 이름이 적혔다. 도담, 한 그릇.'],
  ] },
];

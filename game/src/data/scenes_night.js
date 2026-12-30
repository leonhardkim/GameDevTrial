// 달밤장 대사. 달밤장 사람은 여울목 일을 모른다. 지난밤 도담과 있었던 일은 기억한다.
// n_sora는 목소리가 없어서 칠판에 쓴다: 글은 [ ] 안에 적는다.
const T = 99;

export const NIGHT_SCENES = [
  { id: 'night1', trigger: 'night1', lines: [
    ['narr', 'normal', '밤이다. 장터 한복판이고, 달이 손 닿을 데에 있다.'],
    ['n_seul', 'normal', '일어났네요. 거기 누워 있으면 밟혀요.'],
    ['dodam', 'cry', '윤슬! 너 괜찮아?'],
    ['n_seul', 'normal', '윤슬이 뭐예요? 먹는 거예요?'],
    ['dodam', 'shock', '너 외상이 서른일곱 그릇이야.'],
    ['n_seul', 'shock', '제가요? 저는 빚지면 잠을 못 자는데요.'],
    ['dodam', 'normal', '손에 감은 그 줄은 뭔데요?'],
    ['n_seul', 'smile', '달이요. 떨어질까 봐 제가 달아 놨어요.'],
    ['narr', 'normal', '도담은 그 말을 듣고 조금 울었다.'],
    ['n_seul', 'normal', '저 달이 지면 아침이에요. 울 거면 걸으면서 울어요.'],
  ] },

  // ───────── 처음 말을 걸 때
  { id: 'meet_n_bori', trigger: 'meet:n_bori', lines: [
    ['n_bori', 'normal', '손님, 등불 하나 사시고 얼른 주무세요.'],
    ['dodam', 'shock', '보리야! 웬일로 안 숨었어?'],
    ['n_bori', 'normal', '저는 숨은 어른들 찾아서 재우는 사람인데요.'],
    ['narr', 'normal', '아이가 당근을 꺼내 오독오독 씹는다.'],
    ['dodam', 'shock', '당근을 먹네.'],
    ['n_bori', 'normal', '이 맛있는 걸 왜 안 먹어요? 손님 편식하세요?'],
  ] },
  { id: 'meet_n_manbok', trigger: 'meet:n_manbok', lines: [
    ['n_manbok', 'normal', '허허, 젊은이. 강 건널 겨?'],
    ['dodam', 'shock', '할아버지? 왜 이렇게 팽팽하세요?'],
    ['n_manbok', 'laugh', '할아버지! 방금 할아버지라고 혔지? 한 번만 더 혀 봐.'],
    ['n_manbok', 'normal', '내가 올해 스물이여. 낼모레면 스물하나. 다 살았지.'],
    ['dodam', 'normal', '무릎은 괜찮으시고요?'],
    ['n_manbok', 'sad', '멀쩡혀. 비가 와도 하나도 안 쑤셔. 속상혀.'],
  ] },
  { id: 'meet_n_eungyeol', trigger: 'meet:n_eungyeol', lines: [
    ['narr', 'normal', '거북이가 수레를 끈다. 아까부터 같은 자리다.'],
    ['dodam', 'normal', '기사님! 지금 몇 시예요?'],
    ['n_eungyeol', 'smile', '음, 밤이요~'],
    ['dodam', 'shock', '몇 시 몇 분이냐고요.'],
    ['n_eungyeol', 'laugh', '분? 그렇게 잘게 썰어서 뭐 하게요~'],
    ['n_eungyeol', 'smile', '저는 그저께 온다고 하고 오늘 왔어요. 빠르죠~'],
    ['dodam', 'normal', '우리 기사님은 이 얘기 들으면 앓아눕겠다.'],
  ] },
  { id: 'meet_n_harin', trigger: 'meet:n_harin', lines: [
    ['n_harin', 'smile', '후후. 한 모금이면 끝장나는 독약, 보고 가세요.'],
    ['dodam', 'shock', '선생님이 독약을 파세요?'],
    ['n_harin', 'smile', '어제 손님은 온몸이 불덩이가 되더니, 땀을 쏟고는.'],
    ['dodam', 'shock', '쏟고는요?'],
    ['n_harin', 'angry', '감기가 나았어요. 또!'],
    ['dodam', 'normal', '피는 안 무서우세요?'],
    ['n_harin', 'shy', '빨갛고 예쁘다던데. 다들 나아서 가니까 볼 일이 없네요.'],
  ] },
  { id: 'meet_n_maru', trigger: 'meet:n_maru', lines: [
    ['n_maru', 'angry', '야!! 발 치워!! 대장간 밟겠다!!'],
    ['dodam', 'shock', '누구세요? 어디 계세요?'],
    ['n_maru', 'angry', '밑에!! 더 밑에!! 네 신발 끈 옆에!!'],
    ['dodam', 'shock', '마루야, 너 왜 이렇게 줄었어.'],
    ['n_maru', 'angry', '이게 다 큰 거다!!'],
    ['narr', 'normal', '대장장이가 장수풍뎅이 등을 쓰다듬는다.'],
    ['n_maru', 'smile', '얘는 덕구다!! 안 문다!! 만져 봐라!!'],
    ['dodam', 'laugh', '누가 봤으면 벌써 지붕 위다.'],
  ] },
  { id: 'meet_n_garam', trigger: 'meet:n_garam', lines: [
    ['narr', 'normal', '두 발목을 끈으로 묶은 사람이 편지를 접고 있다.'],
    ['dodam', 'shock', '가람아! 누가 이랬어!'],
    ['n_garam', 'normal', '제가 묶었습니다. 앉으시지요. 뛰면 먼지 납니다.'],
    ['dodam', 'normal', '너 일 분도 못 앉아 있잖아.'],
    ['n_garam', 'normal', '사흘째 앉아 있습니다만.'],
    ['n_garam', 'sad', '방금 처음으로 삐뚤게 접혔고요. 말을 거셔서.'],
  ] },
  { id: 'meet_n_sora', trigger: 'meet:n_sora', lines: [
    ['narr', 'normal', '악사가 제 목을 톡톡 치고 칠판을 든다.'],
    ['n_sora', 'smile', '[어서 와. 목소리는 팔았어.]'],
    ['dodam', 'shock', '그걸 팔아요? 뭐 하시려고요?'],
    ['n_sora', 'smile', '[악기 샀지. 이거 비싸.]'],
    ['dodam', 'normal', '악기는 왜요?'],
    ['n_sora', 'smile', '[노래할 때 치려고.]'],
    ['narr', 'normal', '악사는 자기가 쓴 글을 한참 읽었다.'],
    ['n_sora', 'shock', '[아.]'],
  ] },

  // ───────── 부탁
  { id: 'ask_n_bori', trigger: 'ask:n_bori', lines: [
    ['n_bori', 'normal', '장터 밖 등불 다섯 개가 저보다 먼저 잠들었어요.'],
    ['dodam', 'normal', '네가 가서 켜면 되잖아.'],
    ['n_bori', 'normal', '저는 재우는 것만 배웠어요. 깨우는 건 미안해서 못 해요.'],
    ['n_bori', 'shy', '다섯 개만 깨워 주세요. 살살이요.'],
  ] },
  { id: 'ask_n_manbok', trigger: 'ask:n_manbok', lines: [
    ['n_manbok', 'sad', '노가 네 토막이 났어. 갈대밭에 다 흩어졌고.'],
    ['dodam', 'normal', '노가 왜 부러져요?'],
    ['n_manbok', 'shy', '지팡이로 짚고 다녔거든. 늙어 보일라고.'],
    ['n_manbok', 'normal', '네 토막만 찾아다 줘. 나는 허리가 아파서. 아프고 싶어서.'],
  ] },
  { id: 'ask_n_eungyeol', trigger: 'ask:n_eungyeol', lines: [
    ['n_eungyeol', 'normal', '나방 떼가 수레바퀴를 물어 갔어요~'],
    ['dodam', 'shock', '그래서 안 움직인 거예요? 언제요?'],
    ['n_eungyeol', 'smile', '지난달이요~'],
    ['dodam', 'angry', '그걸 왜 이제 말해요!'],
    ['n_eungyeol', 'smile', '이제 생각나서요~ 제일 큰 놈이 갖고 있어요. 잡아 줘요~'],
  ] },
  { id: 'ask_n_harin', trigger: 'ask:n_harin', lines: [
    ['n_harin', 'smile', '이번엔 확실해요. 달빛 웅덩이에 진짜 독초가 피었어요.'],
    ['n_harin', 'normal', '여섯 포기만 뜯어다 주세요. 첫 희생자로 모실게요.'],
    ['dodam', 'normal', '제가 뜯고 제가 먹어요?'],
    ['n_harin', 'shy', '반값에 드릴게요.'],
  ] },
  { id: 'ask_n_maru', trigger: 'ask:n_maru', lines: [
    ['n_maru', 'angry', '달쇠가 없다!! 돌거인이 깔고 앉았다!!'],
    ['dodam', 'normal', '비켜 달라고 해 봤어?'],
    ['n_maru', 'angry', '사흘을 소리쳤다!! 안 들린단다!!'],
    ['dodam', 'shock', '이 목소리가 안 들려?'],
    ['n_maru', 'sad', '귀도 돌이다!! 네가 좀 넘어뜨려 줘라!!'],
  ] },
  { id: 'ask_n_garam', trigger: 'ask:n_garam', lines: [
    ['n_garam', 'normal', '못 전한 편지가 세 통 있습니다. 먼 비석 세 곳으로요.'],
    ['dodam', 'normal', '네가 뛰면 금방이겠는데.'],
    ['n_garam', 'sad', '뛰면 신나서 지나칩니다. 그래서 못 전한 겁니다.'],
    ['dodam', 'normal', '급한 내용이야?'],
    ['n_garam', 'shy', '늦어서 죄송하다는 내용입니다. 갈수록 급해집니다.'],
  ] },
  { id: 'ask_n_sora', trigger: 'ask:n_sora', lines: [
    ['n_sora', 'sad', '[내 노래에서 음이 다섯 개 도망갔어.]'],
    ['dodam', 'normal', '음이 도망을 왜 가요?'],
    ['n_sora', 'angry', '[같은 노래만 십일 년 쳤거든.]'],
    ['n_sora', 'shy', '[좀 데려와 줘. 이제 2절 쓸 거라고 해.]'],
  ] },
  { id: 'ask_n_seul', trigger: 'ask:n_seul', lines: [
    ['n_seul', 'normal', '달이 어제보다 작지 않아요? 뭐가 갉아먹나 봐요.'],
    ['dodam', 'normal', '그 줄 놓고 도망가면 안 돼요?'],
    ['n_seul', 'normal', '장터에 아직 사람 있잖아요. 다 들어가면 놓을게요.'],
    ['dodam', 'sad', '여기서도 그러네.'],
    ['n_seul', 'smile', '뭐가요? 아무튼 손이 없으니까, 대신 좀 쫓아 줘요.'],
  ] },

  // ───────── 부탁을 들어준 뒤
  { id: 'done_n_bori', trigger: 'done:n_bori', lines: [
    ['n_bori', 'smile', '다섯 개 다 깼네요. 안 울었어요?'],
    ['dodam', 'smile', '하나는 좀 칭얼거리더라.'],
    ['n_bori', 'normal', '손님은 언제 자요? 눈이 며칠은 못 잔 눈인데.'],
    ['dodam', 'normal', '찾을 사람이 있어서.'],
    ['n_bori', 'smile', '그럼 밑을 보세요. 숨은 사람은 꼭 신발을 까먹어요.'],
  ] },
  { id: 'done_n_manbok', trigger: 'done:n_manbok', lines: [
    ['n_manbok', 'smile', '붙여 놓으니께 주름진 것 좀 봐. 노가 나보다 먼저 늙었어.'],
    ['dodam', 'normal', '늙으면 뭐 하시려고요?'],
    ['n_manbok', 'laugh', '가만히 앉아서 고집이나 부리는 겨. 온종일.'],
    ['dodam', 'laugh', '잘하실 거예요. 제가 장담해요.'],
  ] },
  { id: 'done_n_eungyeol', trigger: 'done:n_eungyeol', lines: [
    ['n_eungyeol', 'laugh', '바퀴다~ 이제 엄청 빠르겠네요~'],
    ['narr', 'normal', '수레가 한 뼘 움직였다. 거북이가 쉬었다.'],
    ['n_eungyeol', 'smile', '손님은 누가 기다려요? 자꾸 하늘을 보네~'],
    ['dodam', 'normal', '6시 10분이요.'],
    ['n_eungyeol', 'smile', '사람 이름이 특이하네~ 제가 꼭 태워다 드릴게요.'],
  ] },
  { id: 'done_n_harin', trigger: 'done:n_harin', lines: [
    ['n_harin', 'laugh', '완성! 마시는 순간 모든 고통이 끝나는 약이에요!'],
    ['narr', 'normal', '도담이 마셨다. 어깨 결림이 끝났다.'],
    ['n_harin', 'cry', '또 나았어.'],
    ['dodam', 'normal', '간판에서 독 자만 빼면 부자 되시겠는데요.'],
    ['n_harin', 'shy', '자존심이 있지. 한 병 더 드려요?'],
  ] },
  { id: 'done_n_maru', trigger: 'done:n_maru', lines: [
    ['n_maru', 'laugh', '달쇠다!! 이걸로 만들면 절대 안 무너진다!!'],
    ['dodam', 'normal', '뭐 만들 건데? 칼?'],
    ['n_maru', 'laugh', '문고리!!'],
    ['dodam', 'normal', '문고리?'],
    ['n_maru', 'angry', '문이 안 잠기면 잠을 못 잔다!! 벌레가 다 나간다!!'],
  ] },
  { id: 'done_n_garam', trigger: 'done:n_garam', lines: [
    ['n_garam', 'normal', '전하셨습니까. 답장은요?'],
    ['dodam', 'normal', '비석이 답장을 써?'],
    ['n_garam', 'smile', '기다려 보지요. 앉아 있는 건 자신 있습니다.'],
    ['narr', 'normal', '발목에 묶은 매듭이 두 개에서 하나로 줄었다.'],
    ['n_garam', 'shy', '걷는 것까지만 허락했습니다. 제가 저한테요.'],
  ] },
  { id: 'done_n_sora', trigger: 'done:n_sora', lines: [
    ['narr', 'normal', '음 다섯 개가 줄 위에 돌아와 앉는다. 가락이 된다.'],
    ['dodam', 'shock', '저 이 노래 알아요. 뒤가 어떻게 돼요?'],
    ['n_sora', 'shy', '[2절은 아직 못 썼어.]'],
    ['dodam', 'normal', '십일 년째 기다리는 분이 있어요.'],
    ['n_sora', 'laugh', '[어떡해. 그 사람한테 화장실 다녀오라고 해.]'],
  ] },
  { id: 'done_n_seul', trigger: 'done:n_seul', lines: [
    ['n_seul', 'smile', '고마워요. 잠깐만요, 지금 갚을게요.'],
    ['narr', 'normal', '달지기가 한 손으로 주머니를 다 턴다. 줄은 안 놓는다.'],
    ['dodam', 'normal', '외상으로 해도 되는데.'],
    ['n_seul', 'shock', '그러면 갚으러 또 만나야 하잖아요.'],
    ['dodam', 'cry', '그러려고 하는 거래요, 외상은.'],
    ['n_seul', 'shy', '아, 그런 거구나. 그럼 달아 놔요.'],
  ] },

  // ───────── 잡담
  { id: 'chat_n_bori_r', trigger: 'chat:n_bori', pri: 3, when: { rescued: 'bori' }, lines: [
    ['n_bori', 'normal', '손님은 깎아 드릴게요. 왜냐고 묻지 마세요.'],
    ['dodam', 'normal', '왜?'],
    ['n_bori', 'angry', '저도 모르니까 묻지 말라고 한 거잖아요.'],
  ] },
  { id: 'chat_n_bori_s', trigger: 'chat:n_bori', pri: 2, when: { saved: [4, T] }, lines: [
    ['n_bori', 'shy', '저 어제 가게 보다가 졸았어요. 처음으로요.'],
    ['dodam', 'smile', '피곤했구나.'],
    ['n_bori', 'normal', '아니요. 누가 찾아 줄 것 같아서요. 이상하죠.'],
  ] },
  { id: 'chat_n_bori_1', trigger: 'chat:n_bori', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_bori', 'normal', '손님 어젯밤에도 길바닥에서 일어났죠. 침대 없어요?'],
    ['dodam', 'normal', '있는데, 자꾸 여기서 눈이 떠져.'],
    ['n_bori', 'normal', '그럼 베개라도 들고 다니세요. 어른이.'],
  ] },

  { id: 'chat_n_manbok_r', trigger: 'chat:n_manbok', pri: 3, when: { rescued: 'manbok' }, lines: [
    ['n_manbok', 'normal', '젊은이는 값을 깎아 줄 겨. 손을 보니께 그러고 싶어.'],
    ['dodam', 'normal', '제 손이요?'],
    ['n_manbok', 'normal', '그 손 잡고 한참 걸은 것 같어. 답답허게 느리게.'],
    ['dodam', 'laugh', '느리긴 했죠.'],
  ] },
  { id: 'chat_n_manbok_s', trigger: 'chat:n_manbok', pri: 2, when: { saved: [3, T] }, lines: [
    ['n_manbok', 'normal', '밤에 강이 조용허면 심심혀. 그래서 내가 떠드는 겨.'],
    ['dodam', 'normal', '라디오를 하나 놓으시죠.'],
    ['n_manbok', 'smile', '혼자 떠드는 통? 그게 나여. 나를 놨잖여.'],
  ] },
  { id: 'chat_n_manbok_1', trigger: 'chat:n_manbok', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_manbok', 'normal', '어젯밤에 흰머리가 나서 잔치할 뻔혔어.'],
    ['dodam', 'smile', '축하드려요.'],
    ['n_manbok', 'sad', '밀가루였어.'],
  ] },

  { id: 'chat_n_eungyeol_r', trigger: 'chat:n_eungyeol', pri: 3, when: { rescued: 'eungyeol' }, lines: [
    ['n_eungyeol', 'smile', '어, 손님 왔네~ 미리 나와서 기다렸어요.'],
    ['dodam', 'normal', '저 온다고 말 안 했는데요.'],
    ['n_eungyeol', 'shock', '어라? 그럼 저 방금 안 늦은 거예요?'],
    ['n_eungyeol', 'laugh', '세상에~ 기념으로 깎아 드릴게요.'],
  ] },
  { id: 'chat_n_eungyeol_s', trigger: 'chat:n_eungyeol', pri: 2, when: { saved: [3, T] }, lines: [
    ['n_eungyeol', 'normal', '거북이가 요새 자꾸 뛰려고 해요~'],
    ['dodam', 'shock', '뛰어요?'],
    ['n_eungyeol', 'smile', '마음만요~ 눈빛이 그래요. 종소리가 난대요.'],
  ] },
  { id: 'chat_n_eungyeol_1', trigger: 'chat:n_eungyeol', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_eungyeol', 'smile', '어젯밤에 부르셨죠~ 지금 왔어요.'],
    ['dodam', 'normal', '어제 안 불렀는데요.'],
    ['n_eungyeol', 'laugh', '그럼 내일 부르실 건가 보다. 일찍 왔네~'],
  ] },

  { id: 'chat_n_harin_r', trigger: 'chat:n_harin', pri: 3, when: { rescued: 'harin' }, lines: [
    ['n_harin', 'smile', '당신한테는 제일 독한 걸 반값에 드릴게요.'],
    ['dodam', 'normal', '왜 저만요?'],
    ['n_harin', 'normal', '안 아팠으면 좋겠어서요.'],
    ['n_harin', 'shock', '방금 건 못 들은 걸로 해요. 업계에서 매장돼요.'],
  ] },
  { id: 'chat_n_harin_s', trigger: 'chat:n_harin', pri: 2, when: { saved: [3, T] }, lines: [
    ['n_harin', 'sad', '병에 해골을 그렸더니 애들이 귀엽대요.'],
    ['dodam', 'normal', '리본을 빼 보세요.'],
    ['n_harin', 'cry', '그게 제일 무서운 부분인데요?'],
  ] },
  { id: 'chat_n_harin_1', trigger: 'chat:n_harin', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_harin', 'normal', '어젯밤 그분, 또 멀쩡히 걸어오시네.'],
    ['dodam', 'shy', '죄송해요.'],
    ['n_harin', 'cry', '사과까지 하시면 제가 뭐가 돼요.'],
  ] },

  { id: 'chat_n_maru_r', trigger: 'chat:n_maru', pri: 3, when: { rescued: 'maru' }, lines: [
    ['n_maru', 'angry', '너는 깎아 준다!! 고맙다!!'],
    ['dodam', 'normal', '뭐가 고마운데?'],
    ['n_maru', 'angry', '모른다!! 아까부터 고맙다!!'],
  ] },
  { id: 'chat_n_maru_s', trigger: 'chat:n_maru', pri: 2, when: { saved: [3, T] }, lines: [
    ['n_maru', 'shock', '벌레 무서워하는 놈도 있냐?!'],
    ['dodam', 'smile', '있어. 덩치가 산만 한데 울어.'],
    ['n_maru', 'smile', '데려와라!! 덕구가 손잡아 준다!! 손이 여섯이다!!'],
  ] },
  { id: 'chat_n_maru_1', trigger: 'chat:n_maru', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_maru', 'smile', '어젯밤에 네 의자를 만들었다!! 앉아라!!'],
    ['narr', 'normal', '엄지손톱만 하다.'],
    ['dodam', 'smile', '아까워서 못 앉겠다.'],
    ['n_maru', 'laugh', '그럴 줄 알았다!!'],
  ] },

  { id: 'chat_n_garam_r', trigger: 'chat:n_garam', pri: 3, when: { rescued: 'garam' }, lines: [
    ['n_garam', 'normal', '당신이 오면 발가락이 먼저 압니다만.'],
    ['dodam', 'normal', '묶어 놨는데도?'],
    ['n_garam', 'shy', '깎아 드릴 테니 얼른 가십시오. 따라 뛸 것 같습니다.'],
  ] },
  { id: 'chat_n_garam_s', trigger: 'chat:n_garam', pri: 2, when: { saved: [3, T] }, lines: [
    ['n_garam', 'sad', '종이가 떨어졌습니다. 이백 장을 썼습니다.'],
    ['dodam', 'shock', '편지를 이백 통이나?'],
    ['n_garam', 'normal', '한 통입니다. 아직 첫 줄입니다.'],
  ] },
  { id: 'chat_n_garam_1', trigger: 'chat:n_garam', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_garam', 'normal', '어젯밤에 엄청 뛰어다니시더군요.'],
    ['dodam', 'normal', '봤어?'],
    ['n_garam', 'sad', '안 봤습니다. 부러워서 눈 감고 있었습니다.'],
  ] },

  { id: 'chat_n_sora_r', trigger: 'chat:n_sora', pri: 3, when: { rescued: 'sora' }, lines: [
    ['n_sora', 'smile', '[자기는 깎아 줄게.]'],
    ['dodam', 'shock', '방금 자기라고 쓰셨어요?'],
    ['n_sora', 'shock', '[어머. 손이 멋대로 썼네.]'],
  ] },
  { id: 'chat_n_sora_s', trigger: 'chat:n_sora', pri: 2, when: { saved: [3, T] }, lines: [
    ['narr', 'normal', '연주가 끝났다. 악사가 안 내려가고 서 있다.'],
    ['narr', 'normal', '도담이 박수를 쳤다.'],
    ['n_sora', 'cry', '[더.]'],
  ] },
  { id: 'chat_n_sora_1', trigger: 'chat:n_sora', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_sora', 'smile', '[어젯밤 네 코 고는 소리, 악보로 적었어.]'],
    ['dodam', 'shy', '버려 주세요.'],
    ['n_sora', 'laugh', '[반응 좋던데.]'],
  ] },

  { id: 'chat_n_seul_1', trigger: 'chat:n_seul', pri: 1, when: { runs: [2, T] }, lines: [
    ['n_seul', 'normal', '또 왔네요. 어젯밤보다 덜 울고.'],
    ['dodam', 'normal', '걸으면서 울라면서요.'],
    ['n_seul', 'smile', '말 잘 듣는 사람이네. 뭐 하던 사람이에요?'],
    ['dodam', 'normal', '외상값 받으러 다니는 사람이요.'],
  ] },
  { id: 'chat_n_seul_2', trigger: 'chat:n_seul', pri: 2, when: { saved: [3, T] }, lines: [
    ['n_seul', 'normal', '밤마다 어디서 종소리가 나요. 끊길 듯하면서 안 끊겨요.'],
    ['dodam', 'sad', '고집 센 사람이 치고 있어서 그래요.'],
    ['n_seul', 'normal', '팔 아프겠다.'],
    ['narr', 'normal', '달지기가 자기 팔을 주물렀다.'],
  ] },
  { id: 'chat_n_seul_3', trigger: 'chat:n_seul', pri: 3, when: { saved: [6, T] }, lines: [
    ['n_seul', 'shy', '요새 이상한 게 먹고 싶어요. 먹어 본 적도 없는데.'],
    ['dodam', 'normal', '뭔데요?'],
    ['n_seul', 'normal', '국물에 밥을 세 공기쯤 말아서요.'],
    ['dodam', 'cry', '그건 국물만 먹은 걸로 쳐요.'],
  ] },

  // ───────── 달이 질 때
  { id: 'dawn_1', trigger: 'dawn', pri: 9, when: { runs: [1, 1] }, lines: [
    ['narr', 'normal', '달이 지붕 끝에 걸렸다.'],
    ['n_seul', 'normal', '아침이에요. 갈 데 있죠? 뛰어요.'],
  ] },
  { id: 'dawn_bell', trigger: 'dawn', pri: 5, when: { saved: [5, T] }, lines: [
    ['n_seul', 'normal', '또 종 친다. 저거 누구 부르는 소리죠?'],
    ['dodam', 'smile', '밥 먹으러 오래요.'],
    ['n_seul', 'smile', '좋겠다. 얼른 가요.'],
  ] },
  { id: 'dawn_2', trigger: 'dawn', pri: 3, lines: [
    ['narr', 'normal', '등불이 하나씩 잠든다.'],
    ['n_bori', 'normal', '손님, 안 주무실 거면 양치라도 하세요.'],
  ] },
  { id: 'dawn_3', trigger: 'dawn', pri: 2, lines: [
    ['n_manbok', 'laugh', '날 샌다! 또 하루 늙었다! 만세!'],
  ] },
  { id: 'dawn_4', trigger: 'dawn', pri: 1, lines: [
    ['n_eungyeol', 'normal', '벌써 아침이에요? 저 이제 저녁 먹으려고 했는데~'],
  ] },
];

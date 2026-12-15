/*
 * 결과 해설 콘텐츠: (1) 잘 맞는/맞춰 가야 할 유형 (2) 축별 결과 해석
 *
 * 주의: 궁합 내용은 연구로 검증된 "궁합표"가 아니라, 성향 차이에서 생길 수 있는 모습을
 *       풀어 쓴 읽을거리다. 같은 유형이어도 사람마다 많이 다르다. (화면에도 같은 안내를 보여 준다.)
 *
 * 구성 방식
 *  - 유형별로 "잘 맞는 3유형 / 맞춰 가야 할 2유형"만 사람이 직접 골라 둔다. (COMPAT)
 *  - 설명 문장은 네 축(E/I, S/N, T/F, J/P) 각각의 조합(예: 둘 다 S, S와 N)마다 미리 써 둔
 *    "장점·마찰·예시·팁"을 두 유형의 글자 조합에 맞게 골라 이어 붙여 만든다. (COMBO)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Insights = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const AXES = [
    { id: 'EI', order: 'EI', title: '에너지 쓰는 방식 (E/I)' },
    { id: 'SN', order: 'SN', title: '세상을 보는 방식 (S/N)' },
    { id: 'TF', order: 'TF', title: '결정하는 방식 (T/F)' },
    { id: 'JP', order: 'JP', title: '생활하는 방식 (J/P)' }
  ];

  /* 조합별 문장.  fit = 서로 잘 통하는 정도, fric = 부딪히기 쉬운 정도 (0~3) */
  const COMBO = {
    EI: {
      EE: { fit: 2, fric: 1,
        g: '둘 다 사람을 만나는 것이 즐거워서 약속도 쉽게 잡히고 분위기가 활기차요.',
        f: '둘 다 말하느라 상대 이야기를 끝까지 못 듣거나, 쉬는 시간 없이 일정을 너무 많이 잡을 수 있어요.',
        tip: '약속을 잡을 때 "이번 주말은 쉬는 날"을 하나 정해 두고, 대화에서는 한 사람이 말을 마칠 때까지 기다려 보세요.',
        exG: '금요일 퇴근길에 한 명이 "맛집 가자!" 하면 다른 한 명이 "친구도 부르자!" 하고 바로 모임이 만들어져요.',
        exF: '둘이 동시에 신나게 말하다가 정작 중요한 결정(어디서 만날지)을 놓쳐서 약속이 흐지부지돼요.' },
      II: { fit: 2, fric: 1,
        g: '둘 다 조용한 시간을 존중해서 함께 있어도 편하고, 말이 적어도 어색하지 않아요.',
        f: '서로 먼저 말하거나 약속을 잡지 않아서 관계가 오랫동안 제자리에 머물 수 있어요.',
        tip: '"이번 달엔 내가 먼저 연락할게"처럼 번갈아 먼저 연락하는 규칙을 정해 보세요.',
        exG: '카페에서 각자 책을 읽다가 가끔 "이 부분 재밌다" 하고 한마디씩 나누는 것만으로도 충분히 즐거워요.',
        exF: '둘 다 "먼저 연락하면 귀찮아할까?" 하고 기다리다가 한 달 동안 연락이 끊겨요.' },
      EI: { fit: 1, fric: 2,
        g: 'E가 대화와 약속을 이끌고 I가 깊이 생각해서 균형을 잡아 줘요. 서로의 빈 곳을 채워 줘요.',
        f: 'E는 더 자주 만나고 싶은데 I는 혼자 쉬고 싶어서, E는 서운하고 I는 지칠 수 있어요.',
        tip: '만나는 횟수와 쉬는 날을 미리 정해 보세요. 예: "평일엔 한 번만 보고, 주말 하루는 각자 시간".',
        space: 'E는 약속을 자주 잡지 말고 I에게 "오늘은 쉬어도 돼"라고 먼저 말해 주세요. I는 쉬고 싶을 때 "싫다"가 아니라 "내일 보자"로 말해 주면 덜 서운해요. 꼭 같이 있지 않아도 괜찮은 거리를 정해요.',
        exG: '새로운 모임에서 E가 먼저 인사를 나누고, I는 옆에서 한 사람과 깊은 이야기를 나눠서 둘 다 만족해요.',
        exF: '파티가 끝난 밤, E는 "2차 가자!"인데 I는 집에 가서 쉬고 싶어요. 서로 마음이 상할 수 있어요.' }
    },
    SN: {
      SS: { fit: 3, fric: 0,
        g: '둘 다 눈에 보이는 사실과 경험을 믿어서 설명이 쉽게 통하고 일 처리가 현실적이에요.',
        f: '새로운 시도나 먼 미래 이야기가 부족해서 하던 방식에만 머물 수 있어요.',
        tip: '한 달에 한 번 "안 해 본 것 하나"를 같이 시도해 보세요.',
        exG: '이사 갈 집을 고를 때 둘 다 "역까지 몇 분? 월세는? 방 크기는?" 같은 확인 목록으로 빠르게 결정해요.',
        exF: '둘 다 안전한 선택만 하다 보니 몇 년째 같은 식당, 같은 여행지만 가요.' },
      NN: { fit: 3, fric: 0,
        g: '둘 다 의미와 가능성을 이야기하는 걸 좋아해서 대화가 끝없이 이어지고 아이디어가 쑥쑥 늘어요.',
        f: '이야기가 커지기만 하고 실제로 해 보는 일은 뒤로 밀릴 수 있어요. 현실적인 확인도 놓치기 쉬워요.',
        tip: '아이디어가 나오면 "이번 주에 할 한 가지"를 바로 정해서 적어 두세요.',
        exG: '"우리 동네에 책방 겸 카페를 열면 어떨까?" 하고 밤새 이야기하며 서로 상상을 키워 가요.',
        exF: '멋진 계획은 많은데 예산이나 일정을 정하지 않아서 아무것도 시작하지 못해요.' },
      SN: { fit: 0, fric: 3,
        g: 'S는 사실과 방법을, N은 방향과 가능성을 보아서 함께하면 현실적이면서도 새로운 길을 찾을 수 있어요.',
        f: 'S는 N의 말이 뜬구름처럼, N은 S의 말이 답답하고 얕게 들려서 말이 자주 엇갈려요.',
        tip: 'N은 아이디어를 말할 때 구체적인 예시를 하나 붙이고, S는 "왜 그렇게 생각해?" 하고 이유를 먼저 물어봐 주세요.',
        space: '중요한 결정은 말로만 하지 말고 "사실 3가지 + 이유 1가지"를 메모로 정리해서 나눠요. 말투 차이는 나쁜 뜻이 아니라고 먼저 인정해 두면 오해가 줄어요.',
        exG: '가게를 준비할 때 N이 "이런 분위기면 좋겠어"라고 그림을 그리면 S가 "그럼 의자는 이걸로, 조명은 이 가격이야" 하고 현실로 만들어 줘요.',
        exF: '여행 후기를 말할 때 S는 "숙소는 역에서 5분, 식당은 세 군데"라고 사실을 나열하고, N은 "도시가 느린 영화 같았어"라고 분위기를 말해서 서로 "핵심이 뭐야?" "너무 건조해"라고 느껴요.' }
    },
    TF: {
      TT: { fit: 2, fric: 1,
        g: '둘 다 이유와 사실로 말해서 토론이 시원하고, 감정 때문에 일이 꼬이는 경우가 적어요.',
        f: '말이 너무 직설적이라 서로 마음을 다쳐도 "논리가 맞잖아" 하고 넘어갈 수 있어요.',
        tip: '의견을 말하기 전에 "잘한 점"을 한마디 먼저 붙이고, 기분이 상하지 않았는지 가끔 물어보세요.',
        exG: '프로젝트 회의에서 둘이 "비용 대비 효과가 어때?" 하고 바로 숫자로 비교해서 빠르게 결론을 내요.',
        exF: '한 명이 지쳐 보이는데 다른 한 명이 "그럼 일정을 이렇게 바꾸자"고 해결책만 말해서 위로받지 못한 느낌이 들어요.' },
      FF: { fit: 2, fric: 1,
        g: '둘 다 서로의 마음을 먼저 살펴서 따뜻하고 안심되는 관계가 돼요.',
        f: '싫은 말이나 부탁을 못 해서 속으로 쌓아 두다가 한 번에 터질 수 있어요.',
        tip: '"서운한 점 한 가지씩 말하기" 시간을 정기적으로 가져 보세요.',
        exG: '한 명이 힘든 날 다른 한 명이 말없이 따뜻한 차를 건네고 이야기를 들어 줘요.',
        exF: '둘 다 "난 아무거나 좋아"만 말해서 저녁 메뉴를 한 시간째 못 정해요.' },
      TF: { fit: 1, fric: 2,
        g: 'T는 사실과 이유로, F는 사람의 마음으로 판단해서 함께 결정하면 이치와 따뜻함을 모두 챙길 수 있어요.',
        f: 'T의 솔직한 말이 F에게는 차갑게, F의 감정 이야기가 T에게는 비논리적으로 들려서 다툼이 커질 수 있어요.',
        tip: 'T는 해결책 전에 "힘들었겠다" 한마디를 먼저 하고, F는 감정과 함께 "내가 원하는 것"을 구체적으로 말해 주세요.',
        space: '부딪힌 날은 바로 결론 내지 말고 하룻밤 쉬었다가 "내 마음은 이랬어"와 "내 생각은 이랬어"를 따로따로 말해요. 서로를 고치려 하지 말고 "이 사람은 이렇게 느끼는구나" 하고 받아 두는 것부터 시작해요.',
        exG: '팀원이 실수했을 때 T는 원인을 분석하고 F는 팀원의 기분을 살펴서 문제도 풀고 관계도 지켜요.',
        exF: '친구가 시험을 망쳤다고 울 때 T는 "공부법을 바꿔 보자"고 하고 F는 "속상했겠다" 해서, 서로 "내 마음을 몰라 줘"와 "해결을 안 해 줘"라고 느껴요.' }
    },
    JP: {
      JJ: { fit: 2, fric: 1,
        g: '둘 다 계획과 약속을 잘 지켜서 일이 깔끔하게 끝나고 서로 믿음이 쌓여요.',
        f: '각자 자기 계획이 확실해서 일정이나 방법이 달라지면 서로 양보하기 힘들 수 있어요.',
        tip: '큰 계획은 함께 정하고, 작은 부분은 "번갈아 정하기"로 양보를 연습해 보세요.',
        exG: '여행 전에 둘이 일정표를 나눠서 만들어 숙소와 교통 예약이 미리 끝나 있어요.',
        exF: '한 명은 "9시 출발"인데 다른 한 명은 "9시 반 출발이 맞다"며 서로 자기 계획을 고집해요.' },
      PP: { fit: 2, fric: 1,
        g: '둘 다 느긋하고 유연해서 서로 재촉하지 않고, 갑작스러운 변화도 즐겁게 받아들여요.',
        f: '둘 다 미루다가 마감이나 예약을 놓칠 수 있고, 아무도 정리를 하지 않아요.',
        tip: '꼭 지킬 일 한두 가지는 날짜를 정해 달력에 같이 적어 두고 서로 알림을 보내 주세요.',
        exG: '"오늘 어디 갈까?" 하고 즉석에서 방향을 정해도 둘 다 "좋아, 가 보자!" 하고 즐거워해요.',
        exF: '둘 다 "나중에 하자" 하다가 숙소 예약을 놓쳐서 여행 전날 급하게 방을 찾아요.' },
      JP: { fit: 1, fric: 2,
        g: 'J가 계획과 마무리를, P가 유연함과 새로운 기회를 보태서 틀과 여유가 함께 생겨요.',
        f: 'J는 P가 약속과 마감을 느슨하게 여겨서 불안하고, P는 J가 계획을 강요해서 답답할 수 있어요.',
        tip: '꼭 지킬 것(시간, 비용)과 바꿔도 되는 것(코스, 메뉴)을 미리 나누고, J는 여유 시간을 P는 약속 시간을 지켜 주세요.',
        space: '같이 하는 일은 "마감일과 중간 점검일"만 정하고 방법은 각자에게 맡겨요. 약속 시간은 15분 여유를 두고 잡으면 J도 P도 덜 힘들어요.',
        exG: '여행에서 J가 큰 일정을 짜 두고 P가 "여기 들러 볼까?" 하고 뜻밖의 멋진 장소를 찾아요.',
        exF: '여행 전날 J는 일정표를 확인하고 싶은데 P는 "가서 정하자"고 해서 J는 불안하고 P는 답답해요.' }
    }
  };

  /* 유형별 추천: good 3개, hard 2개 (사람이 직접 고름) */
  const COMPAT = {
    ISTJ: { good: ['ESTJ', 'ISFJ', 'ISTP'], hard: ['ENFP', 'INFP'] },
    ISFJ: { good: ['ESFJ', 'ISTJ', 'ISFP'], hard: ['ENTP', 'INTP'] },
    INFJ: { good: ['ENFP', 'INFP', 'ENFJ'], hard: ['ESTP', 'ISTP'] },
    INTJ: { good: ['ENTP', 'INTP', 'ENTJ'], hard: ['ESFP', 'ESFJ'] },
    ISTP: { good: ['ESTP', 'ISTJ', 'INTP'], hard: ['ENFJ', 'INFJ'] },
    ISFP: { good: ['ESFP', 'ISFJ', 'INFP'], hard: ['ENTJ', 'ESTJ'] },
    INFP: { good: ['ENFP', 'INFJ', 'ENFJ'], hard: ['ESTJ', 'ISTJ'] },
    INTP: { good: ['ENTP', 'INTJ', 'ISTP'], hard: ['ESFJ', 'ISFJ'] },
    ESTP: { good: ['ISTP', 'ESFP', 'ESTJ'], hard: ['INFJ', 'INFP'] },
    ESFP: { good: ['ESTP', 'ISFP', 'ESFJ'], hard: ['INTJ', 'INTP'] },
    ENFP: { good: ['INFJ', 'INFP', 'ENFJ'], hard: ['ISTJ', 'ISTP'] },
    ENTP: { good: ['INTJ', 'INTP', 'ENFP'], hard: ['ISFJ', 'ISTJ'] },
    ESTJ: { good: ['ISTJ', 'ESFJ', 'ENTJ'], hard: ['INFP', 'ISFP'] },
    ESFJ: { good: ['ISFJ', 'ESFP', 'ESTJ'], hard: ['INTP', 'INTJ'] },
    ENFJ: { good: ['INFJ', 'ENFP', 'INFP'], hard: ['ISTP', 'ESTP'] },
    ENTJ: { good: ['INTJ', 'ENTP', 'ESTJ'], hard: ['ISFP', 'ISFJ'] }
  };

  /* ---------- 궁합 설명 만들기 ---------- */
  function axisInfo(a, b) {
    return AXES.map((ax, i) => {
      const x = a[i], y = b[i];
      const key = ax.order.indexOf(x) <= ax.order.indexOf(y) ? x + y : y + x;
      const c = COMBO[ax.id][key];
      return { axis: ax, i: i, same: x === y, key: key, a: x, b: y, c: c };
    });
  }
  function byDesc(field) {
    // SN(세상을 보는 방식)이 의사소통에 가장 크게 영향 → 동점일 때 먼저
    const pri = { SN: 0, TF: 1, JP: 2, EI: 3 };
    return (p, q) => (q.c[field] - p.c[field]) || (pri[p.axis.id] - pri[q.axis.id]);
  }
  function label(info) {
    return info.same ? '둘 다 ' + info.a : info.a + ' ↔ ' + info.b;
  }

  /**
   * 내 유형(me)과 상대 유형(other)의 설명을 만든다.
   * kind: 'good' (잘 맞는 유형) | 'hard' (맞춰 가야 할 유형)
   */
  function pairInsight(me, other, kind) {
    const infos = axisInfo(me, other);
    const shared = infos.filter((x) => x.same).map((x) => x.a);
    const diff = infos.filter((x) => !x.same).map((x) => x.a + '↔' + x.b);
    const out = { me: me, other: other, kind: kind, shared: shared, diff: diff, sections: [] };

    if (kind === 'good') {
      const fit = infos.slice().sort(byDesc('fit'));
      const why = fit.slice(0, 2);
      const cautionAxis = infos.slice().sort(byDesc('fric'))[0];
      out.sections.push({ title: '이래서 잘 맞아요', items: why.map((x) => ({ head: x.axis.title + ' · ' + label(x), text: x.c.g, example: x.c.exG })) });
      out.sections.push({ title: '이런 점은 조심해요', items: [{ head: cautionAxis.axis.title + ' · ' + label(cautionAxis), text: cautionAxis.c.f, example: cautionAxis.c.exF }] });
      const tips = [cautionAxis.c.tip];
      const second = infos.filter((x) => x !== cautionAxis).sort(byDesc('fric'))[0];
      if (second && second.c.fric >= 1) tips.push(second.c.tip);
      out.sections.push({ title: '더 잘 지내려면', list: tips });
    } else {
      const fric = infos.slice().sort(byDesc('fric'));
      const top = fric.slice(0, 2);
      out.sections.push({ title: '왜 부딪히기 쉬울까요', items: top.map((x) => ({ head: x.axis.title + ' · ' + label(x), text: x.c.f, example: x.c.exF })) });
      out.sections.push({ title: '맞춰 가는 방법', list: top.map((x) => x.c.tip) });
      out.sections.push({ title: '거리를 두고 편하게 지내는 방법', list: top.map((x) => x.c.space).filter(Boolean) });
      const bonus = infos.filter((x) => top.indexOf(x) < 0).concat(top).sort(byDesc('fit'))[0];
      out.sections.push({ title: '그래도 이런 점은 서로에게 도움이 돼요', list: [bonus.c.g] });
    }
    return out;
  }

  function compatFor(code) {
    const c = COMPAT[code];
    if (!c) return null;
    return {
      good: c.good.map((o) => pairInsight(code, o, 'good')),
      hard: c.hard.map((o) => pairInsight(code, o, 'hard'))
    };
  }

  /* ---------- 축별 결과 해석 ---------- */
  const LETTER_FEEL = {
    E: '사람들과 어울리고 이야기하면서 힘을 얻고, 생각을 말로 꺼내며 정리해요.',
    I: '혼자 조용히 생각하고 충전하는 시간이 중요하고, 가까운 몇 사람과 깊게 어울려요.',
    S: '눈앞의 사실과 구체적인 경험, 확실한 방법을 믿고 현실적으로 판단해요.',
    N: '전체 그림과 숨은 뜻, 앞으로의 가능성을 먼저 떠올리고 새로운 방법을 좋아해요.',
    T: '사실과 이유를 따져 공정하게 판단하고, 솔직하게 말하는 편이에요.',
    F: '사람의 마음과 관계를 먼저 살피고, 따뜻하게 배려하며 결정해요.',
    J: '미리 계획하고 정리해서 마무리 짓는 것을 좋아하고, 예측할 수 있는 것이 편해요.',
    P: '상황에 맞춰 유연하게 움직이고 선택지를 열어 두며, 새로운 기회를 즐겨요.'
  };
  const BAND = {
    clear: (l) => l + ' 쪽이 아주 뚜렷하게 나왔어요.',
    moderate: (l) => l + ' 쪽이 꽤 분명하게 나왔어요.',
    slight: (l) => l + ' 쪽이 조금 더 강한 편이에요.',
    borderline: () => '두 성향이 거의 비슷하게 나왔어요.'
  };
  const BORDER_TEXT = {
    EI: '상황에 따라 E와 I를 번갈아 쓰는 사람이에요. 예를 들어 친한 사이에서는 말이 많은 E, 낯선 자리에서는 조용한 I가 될 수 있어요.',
    SN: '상황에 따라 S와 N을 번갈아 쓰는 사람이에요. 예를 들어 일할 때는 사실을 꼼꼼히 보는 S, 쉴 때는 상상하는 N이 될 수 있어요.',
    TF: '상황에 따라 T와 F를 번갈아 쓰는 사람이에요. 예를 들어 일할 때는 논리적인 T, 가까운 사람에게는 마음을 먼저 보는 F가 될 수 있어요.',
    JP: '상황에 따라 J와 P를 번갈아 쓰는 사람이에요. 예를 들어 일할 때는 계획적인 J, 놀 때는 즉흥적인 P가 될 수 있어요.'
  };

  const FACET = {
    EI: [
      { pos: '낯선 사람에게도 먼저 다가가 금방 친해져요.', neg: '낯선 사람과는 천천히 친해지고, 처음에는 조용히 지켜봐요.' },
      { pos: '의견을 먼저 내고 모임의 중심에 서는 것이 편해요.', neg: '앞에 나서기보다 듣고 뒤에서 돕는 역할이 편해요.' },
      { pos: '생각과 기분을 말과 표정으로 잘 드러내요.', neg: '생각을 정리한 뒤에 말하고, 기분은 잘 드러내지 않아요.' },
      { pos: '사람들과 함께 있을 때 힘이 나요.', neg: '혼자만의 시간에 힘이 돌아와요.' }
    ],
    SN: [
      { pos: '구체적인 사실과 예시로 이해해요.', neg: '전체 흐름과 숨은 규칙을 먼저 봐요.' },
      { pos: '지금 눈앞의 현실 문제에 집중해요.', neg: '먼 미래의 모습을 자주 상상해요.' },
      { pos: '검증된 방법을 따르는 것을 좋아해요.', neg: '새로운 방법을 시도하는 것을 좋아해요.' },
      { pos: '정확하고 구체적으로 말하고 생각해요.', neg: '비유하고 서로 연결 지어 생각하는 것을 즐겨요.' }
    ],
    TF: [
      { pos: '결정할 때 사실과 이유를 먼저 따져요.', neg: '결정할 때 사람들의 기분을 먼저 생각해요.' },
      { pos: '다툼이 생기면 잘잘못을 가려서 풀려고 해요.', neg: '다툼이 생기면 사이를 지키는 방법을 먼저 찾아요.' },
      { pos: '고민을 들으면 해결 방법을 알려 주고 싶어요.', neg: '고민을 들으면 먼저 마음을 알아주고 싶어요.' },
      { pos: '같은 기준을 똑같이 적용하는 것이 공평하다고 느껴요.', neg: '사람마다 사정을 살펴 대하는 것이 공평하다고 느껴요.' }
    ],
    JP: [
      { pos: '일정을 미리 짜 두면 마음이 편해요.', neg: '그때그때 끌리는 대로 움직이는 것을 좋아해요.' },
      { pos: '할 일을 일찍, 목록으로 정리해서 끝내요.', neg: '마감이 가까워질 때 집중이 잘 돼요.' },
      { pos: '물건과 공간을 정리해 두어야 편해요.', neg: '어질러져 있어도 괜찮고, 필요할 때 몰아서 정리해요.' },
      { pos: '빨리 정하고 마무리하는 것을 좋아해요.', neg: '결정을 열어 두고 더 알아보는 것을 좋아해요.' }
    ]
  };

  const OPPOSITE_EX = {
    E: 'E인데 일부 모습이 I 쪽이라면, 사람을 좋아하지만 혼자 충전하는 시간도 꼭 필요한 사람일 수 있어요. 사람을 만난 뒤에는 일부러 혼자 쉬는 시간을 넣어 보세요.',
    I: 'I인데 일부 모습이 E 쪽이라면, 평소엔 조용하지만 편한 사이에서는 말이 많아지는 사람일 수 있어요. 편한 사람과의 모임에서는 그 에너지를 마음껏 써 보세요.',
    S: 'S인데 일부 모습이 N 쪽이라면, 현실적이지만 새로운 시도와 상상도 좋아하는 사람이에요. 현실적인 계획에 "새로운 시도 한 가지"를 넣어 보세요.',
    N: 'N인데 일부 모습이 S 쪽이라면, 아이디어가 많지만 실행할 때는 현실을 꼼꼼히 챙기는 사람이에요. 아이디어를 구체적인 숫자와 일정으로 바꾸는 데 그 힘을 쓰세요.',
    T: 'T인데 일부 모습이 F 쪽이라면, 논리적이지만 가까운 사람의 마음은 깊이 챙기는 사람이에요. 결정할 때 "사람들 반응"도 한 번 더 살피면 더 좋은 결과가 나와요.',
    F: 'F인데 일부 모습이 T 쪽이라면, 다정하지만 중요한 순간에는 냉정하게 판단할 수 있는 사람이에요. 힘든 결정을 해야 할 때 그 냉정함을 믿어도 돼요.',
    J: 'J인데 일부 모습이 P 쪽이라면, 계획적이지만 일부 영역(예: 정리, 마감)은 느슨한 사람이에요. 그 영역은 완벽하게 하려 하지 말고 "이 정도면 충분"을 정해 두세요.',
    P: 'P인데 일부 모습이 J 쪽이라면, 자유로운 편이지만 특정 분야는 철저하게 계획하는 사람이에요. 그 분야의 계획 방식을 다른 일에도 조금만 가져와 보세요.'
  };

  /** dim: Scoring.scoreDimension 결과 */
  function axisInterpretation(dim) {
    const L = dim.letter;
    const Lname = L === dim.pos ? dim.posName : dim.negName;
    const pctMine = L === dim.pos ? dim.pctFirst : 100 - dim.pctFirst;
    const headline = dim.clarity === 'borderline'
      ? BAND.borderline()
      : BAND[dim.clarity](L + '(' + Lname + ')') + ' (' + Math.round(pctMine) + '%)';
    const body = dim.clarity === 'borderline' ? BORDER_TEXT[dim.id] : LETTER_FEEL[L];

    const strong = []; const opposite = []; const agree = [];
    dim.facets.forEach((f, i) => {
      if (f.mean === null) return;
      const fl = f.mean >= 0 ? dim.pos : dim.neg;
      const text = FACET[dim.id][i][f.mean >= 0 ? 'pos' : 'neg'];
      const pctF = Math.round(f.mean >= 0 ? f.pct : 100 - f.pct);
      const item = { name: f.name, letter: fl, pct: pctF, text: text, strength: Math.abs(f.mean) };
      if (dim.clarity === 'borderline') {
        // 축 전체가 중간이면 "반대"라는 개념이 없으므로, 뚜렷한 세부 모습을 양쪽 모두 보여 준다
        if (item.strength >= 0.5) strong.push(item);
      } else if (fl !== L && item.strength >= 0.5) opposite.push(item);
      else if (fl === L && item.strength >= 1.0) strong.push(item);
      if (fl === L) agree.push(item);
    });
    strong.sort((a, b) => b.strength - a.strength);
    opposite.sort((a, b) => b.strength - a.strength);

    let guide = null;
    if (dim.clarity !== 'borderline' && opposite.length) {
      guide = {
        title: '반대 경향이 나온 부분, 이렇게 보세요',
        lines: [
          '이것은 틀린 결과가 아니라 "내 안의 여러 모습"이에요. 사람은 영역마다 조금씩 다르게 행동해요.',
          '학교·직장·집·친구 모임처럼 장소에 따라 다르게 행동하는지 떠올려 보세요. 편한 곳에서는 본래 성향이, 긴장되는 곳에서는 반대 모습이 나오는 경우가 많아요.',
          OPPOSITE_EX[L]
        ]
      };
    } else if (dim.mixed) {
      guide = {
        title: '세부 모습마다 답이 달랐어요',
        lines: ['한 가지 성향 안에서도 세부 모습끼리 답이 많이 갈렸어요. 한 글자로 정하기보다 아래 막대에서 "어떤 부분이 강하고 어떤 부분이 약한지" 보는 것이 더 정확해요.']
      };
    }
    const strongTitle = dim.clarity === 'borderline' ? '세부 모습별로 보면 이런 쪽이 뚜렷해요' : '특히 강하게 나온 모습';
    return { headline: headline, body: body, strongTitle: strongTitle, strong: strong.slice(0, dim.clarity === 'borderline' ? 4 : 2), opposite: opposite, guide: guide };
  }

  /** 전체 요약: 가장 뚜렷한 축 / 가장 중간에 가까운 축 / 반대 경향이 있는 축 */
  function overview(dims) {
    const sorted = dims.slice().sort((a, b) => Math.abs(b.mean) - Math.abs(a.mean));
    const top = sorted[0]; const low = sorted[sorted.length - 1];
    const pctOf = (d) => Math.round(d.letter === d.pos ? d.pctFirst : 100 - d.pctFirst);
    const lines = [];
    lines.push('가장 뚜렷하게 나온 성향은 "' + top.title + '"의 ' + top.letter + '(' + pctOf(top) + '%)예요. 이 부분이 나를 가장 잘 설명해요.');
    if (low !== top) {
      lines.push(low.clarity === 'borderline'
        ? '"' + low.title + '"는 거의 중간(' + low.pos + ' ' + Math.round(low.pctFirst) + '% / ' + low.neg + ' ' + Math.round(100 - low.pctFirst) + '%)이에요. 상황에 따라 두 모습을 번갈아 쓰는 부분이에요.'
        : '가장 약하게 나온 성향은 "' + low.title + '"의 ' + low.letter + '(' + pctOf(low) + '%)예요. 상황에 따라 반대 모습도 꽤 나올 수 있어요.');
    }
    const withOpp = dims.filter((d) => d.clarity !== 'borderline' && axisInterpretation(d).opposite.length);
    if (withOpp.length) lines.push('세부 모습 중 반대 경향이 보인 축: ' + withOpp.map((d) => d.title).join(', ') + '. 아래 각 축의 설명을 읽어 보세요.');
    return lines;
  }

  return { AXES: AXES, COMBO: COMBO, COMPAT: COMPAT, FACET: FACET, pairInsight: pairInsight, compatFor: compatFor, axisInterpretation: axisInterpretation, overview: overview };
});

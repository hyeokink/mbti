/*
 * 채점 · 적응형 · 타당성 검사 엔진 (브라우저/Node 공용)
 *
 * 핵심 아이디어
 *  1) 각 축을 '이분법 합산'이 아니라 −2 ~ +2 연속 점수로 측정한다. (+ 방향 = E, S, T, J)
 *  2) 평균의 표준오차(SE)로 "이 사람이 정말 그쪽인가" 확률을 계산한다.
 *  3) 확률이 낮은(경계) 축에만 추가 문항을 붙여 측정 정밀도를 올린다.
 *  4) 16유형 각각의 확률 = 4개 축 확률의 곱. 결과를 단일 정답이 아닌 분포로 보여 준다.
 *  5) 주의 문항·사회적 바람직성·동일응답 패턴·응답 속도로 결과의 신뢰도를 점검한다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./bank.js'));
  else root.Scoring = factory(root.Bank);
})(typeof self !== 'undefined' ? self : this, function (Bank) {
  'use strict';

  const DIMS = Bank.DIMS;
  const ITEMS = Bank.ITEMS;
  const ITEMS_BY_ID = Bank.ITEMS_BY_ID;

  const P_TARGET = 0.90;   // 이 확률에 못 미치는 축은 추가 문항 대상
  const SE_FLOOR = 0.2;    // 표준오차 하한 (과신 방지)

  /* ---------- 유틸 ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function erf(x) {
    const sign = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return sign * y;
  }
  function phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function median(a) {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  /* ---------- 문항 큐 ---------- */
  // 축들을 번갈아 배치해 같은 축 문항이 연속되지 않게 한다.
  function interleave(groups, rnd) {
    const lists = groups.map((g) => shuffle(g, rnd));
    const max = Math.max.apply(null, lists.map((l) => l.length));
    const out = [];
    for (let r = 0; r < max; r++) {
      const order = shuffle(lists.map((_, i) => i), rnd);
      order.forEach((i) => { if (r < lists[i].length) out.push(lists[i][r]); });
    }
    return out;
  }

  // 핵심 문항 48개 + 타당성 문항 6개
  function buildCoreQueue(seed) {
    const rnd = mulberry32(seed >>> 0);
    const groups = DIMS.map((d) => ITEMS.filter((i) => i.dim === d.id && i.core));
    const queue = interleave(groups, rnd);
    const inserts = [[6, 'V-sd1'], [13, 'V-attn1'], [19, 'V-sd2'], [26, 'V-sd3'], [33, 'V-attn2'], [39, 'V-sd4']];
    inserts.forEach((p) => { queue.splice(p[0], 0, ITEMS_BY_ID[p[1]]); });
    return queue;
  }

  // 경계 축에 붙이는 추가 문항 (축당 4개)
  function buildExtensionQueue(dimIds, seed) {
    const rnd = mulberry32(seed >>> 0);
    const groups = dimIds.map((id) => ITEMS.filter((i) => i.dim === id && !i.core));
    return interleave(groups, rnd);
  }

  /* ---------- 축 점수 ---------- */
  function signedValue(item, raw) { return (raw - 3) * item.sign; }

  function clarityOf(mean) {
    const a = Math.abs(mean);
    if (a < 0.25) return 'borderline';
    if (a < 0.6) return 'slight';
    if (a < 1.0) return 'moderate';
    return 'clear';
  }

  function scoreDimension(dim, answers) {
    const vals = [];
    const facetVals = dim.facets.map(() => []);
    ITEMS.forEach((it) => {
      if (it.dim !== dim.id) return;
      const a = answers[it.id];
      if (!a) return;
      const s = signedValue(it, a.value);
      vals.push(s);
      facetVals[it.facetIdx].push(s);
    });
    const n = vals.length;
    const mean = n ? vals.reduce((x, y) => x + y, 0) / n : 0;
    const sd = n > 1 ? Math.sqrt(vals.reduce((x, y) => x + (y - mean) * (y - mean), 0) / (n - 1)) : 1;
    const se = n ? Math.max(sd / Math.sqrt(n), SE_FLOOR) : 1;
    const pFirst = phi(mean / se);
    const facets = dim.facets.map((f, i) => {
      const fv = facetVals[i];
      const m = fv.length ? fv.reduce((x, y) => x + y, 0) / fv.length : null;
      return { id: f.id, name: f.name, n: fv.length, mean: m, pct: m === null ? null : clamp(50 + m * 25, 0, 100) };
    });
    const fm = facets.filter((f) => f.mean !== null).map((f) => f.mean);
    const spread = fm.length > 1 ? Math.max.apply(null, fm) - Math.min.apply(null, fm) : 0;
    return {
      id: dim.id, pos: dim.pos, neg: dim.neg, title: dim.title,
      posName: dim.posName, negName: dim.negName,
      posEasy: dim.posEasy, negEasy: dim.negEasy, desc: dim.desc,
      n: n, mean: mean, sd: sd, se: se,
      pFirst: pFirst,
      confidence: Math.max(pFirst, 1 - pFirst),
      pctFirst: clamp(50 + mean * 25, 0, 100),
      letter: mean >= 0 ? dim.pos : dim.neg,
      clarity: clarityOf(mean),
      facets: facets, facetSpread: spread, mixed: spread > 1.5
    };
  }

  function scoreAll(answers) { return DIMS.map((d) => scoreDimension(d, answers)); }

  // 확률이 목표에 못 미치는 축 (추가 문항이 남아 있는 경우만)
  function needsExtension(dimScores, answers) {
    return dimScores.filter((d) => {
      if (d.confidence >= P_TARGET) return false;
      const remaining = ITEMS.filter((i) => i.dim === d.id && !i.core && !(answers && answers[i.id]));
      return remaining.length > 0;
    }).map((d) => d.id);
  }

  // 16유형 확률 (축 독립 가정, 곱)
  function typeProbabilities(dimScores) {
    const out = [];
    for (let m = 0; m < 16; m++) {
      let code = ''; let p = 1;
      dimScores.forEach((d, i) => {
        const first = ((m >> (3 - i)) & 1) === 0;
        code += first ? d.pos : d.neg;
        p *= first ? d.pFirst : 1 - d.pFirst;
      });
      out.push({ code: code, p: p });
    }
    out.sort((a, b) => b.p - a.p);
    return out;
  }

  /* ---------- 응답 타당성 ---------- */
  function validity(answers, order) {
    const flags = [];
    const answered = order.filter((id) => answers[id]);
    const trait = answered.filter((id) => ITEMS_BY_ID[id].kind === 'trait');

    // 1) 주의 문항
    let fails = 0; let attnSeen = 0;
    Bank.VALIDITY.filter((v) => v.kind === 'attn').forEach((v) => {
      if (answers[v.id]) { attnSeen++; if (answers[v.id].value !== v.expected) fails++; }
    });
    if (fails >= 2) flags.push({ key: 'attention', level: 'bad', msg: '잘 읽고 있는지 확인하는 문항을 둘 다 놓쳤어요. 문항을 읽지 않고 답했을 수 있어요.' });
    else if (fails === 1) flags.push({ key: 'attention', level: 'warn', msg: '잘 읽고 있는지 확인하는 문항 하나를 놓쳤어요.' });

    // 2) 사회적 바람직성 (자신을 지나치게 좋게 보이려는 경향)
    const sd = Bank.VALIDITY.filter((v) => v.kind === 'sd' && answers[v.id]).map((v) => answers[v.id].value);
    if (sd.length >= 3) {
      const m = sd.reduce((a, b) => a + b, 0) / sd.length;
      if (m >= 4.25) flags.push({ key: 'desirability', level: 'warn', msg: '좋은 모습으로 보이려는 답이 많았어요. 실제 나보다 "되고 싶은 나"로 답했을 수 있어요.' });
    }

    // 3) 동일 응답 반복 (역문항이 섞여 있어 같은 답이 길게 이어지기 어렵다)
    let run = 0; let longest = 0; let prev = null;
    trait.forEach((id) => {
      const v = answers[id].value;
      run = v === prev ? run + 1 : 1; prev = v;
      if (run > longest) longest = run;
    });
    if (longest >= 14) flags.push({ key: 'straight', level: 'bad', msg: '같은 답을 ' + longest + '문항 연속으로 골랐어요.' });
    else if (longest >= 10) flags.push({ key: 'straight', level: 'warn', msg: '같은 답을 ' + longest + '문항 연속으로 골랐어요.' });

    // 4) 무조건 동의/부정 경향
    if (trait.length >= 20) {
      const mean = trait.reduce((a, id) => a + answers[id].value, 0) / trait.length;
      if (mean >= 4.2) flags.push({ key: 'acquiescence', level: 'warn', msg: '대부분 "그렇다"로 답했어요. 반대 뜻 문항이 섞여 있어서 결과가 중간으로 나왔을 수 있어요.' });
      else if (mean <= 1.8) flags.push({ key: 'acquiescence', level: 'warn', msg: '대부분 "아니다"로 답했어요.' });
    }

    // 4-1) 양 극단(1점·5점) 쏠림 — 극단 응답 습관이 있으면 퍼센트가 실제보다 크게 나올 수 있다
    if (trait.length >= 20) {
      const extremeRate = trait.filter((id) => answers[id].value === 1 || answers[id].value === 5).length / trait.length;
      if (extremeRate >= 0.65) flags.push({ key: 'extreme', level: 'warn', msg: '대부분의 문항에서 "전혀 아니다"나 "매우 그렇다" 같은 끝 선택지를 골랐어요. 퍼센트가 실제보다 크게 나왔을 수 있으니 글자(방향) 위주로 봐 주세요.' });
    }

    // 5) 응답 속도
    const ms = answered.map((id) => answers[id].ms).filter((x) => x > 0);
    if (ms.length >= 20 && median(ms) < 800) flags.push({ key: 'speed', level: 'warn', msg: '답하는 속도가 아주 빨라요 (중간값 ' + Math.round(median(ms)) + 'ms). 문항을 다 읽지 않았을 수 있어요.' });

    const level = flags.some((f) => f.level === 'bad') ? 'bad' : flags.length ? 'warn' : 'ok';
    return { level: level, flags: flags, attnSeen: attnSeen, longestRun: longest };
  }

  /* ---------- 종합 ---------- */
  function summarize(answers, order) {
    const dims = scoreAll(answers);
    const code = dims.map((d) => d.letter).join('');
    const probs = typeProbabilities(dims);
    const val = validity(answers, order);
    const nTrait = Object.keys(answers).filter((id) => ITEMS_BY_ID[id] && ITEMS_BY_ID[id].kind === 'trait').length;
    return { code: code, dims: dims, top: probs.slice(0, 3), probs: probs, validity: val, nTrait: nTrait };
  }

  return {
    P_TARGET: P_TARGET, SE_FLOOR: SE_FLOOR,
    mulberry32: mulberry32, phi: phi,
    buildCoreQueue: buildCoreQueue, buildExtensionQueue: buildExtensionQueue,
    signedValue: signedValue, scoreDimension: scoreDimension, scoreAll: scoreAll,
    needsExtension: needsExtension, typeProbabilities: typeProbabilities,
    validity: validity, summarize: summarize
  };
});

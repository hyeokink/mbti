/* 단위 테스트 — 실행: node tests/run.js  (외부 패키지 불필요) */
const assert = require('assert');
const Bank = require('../js/bank.js');
const S = require('../js/scoring.js');
const { simulate } = require('../tools/simulate.js');
const Insights = require('../js/insights.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { console.error('  ✗ ' + name + '\n    ' + e.message); process.exitCode = 1; }
}

console.log('문항 은행');
test('특성 문항 64개, ID 중복 없음', () => {
  assert.strictEqual(Bank.ITEMS.length, 64);
  assert.strictEqual(new Set(Object.keys(Bank.ITEMS_BY_ID)).size, 64 + Bank.VALIDITY.length);
});
test('축마다 16문항, + 8개 / − 8개 (역문항 균형)', () => {
  Bank.DIMS.forEach((d) => {
    const its = Bank.ITEMS.filter((i) => i.dim === d.id);
    assert.strictEqual(its.length, 16);
    assert.strictEqual(its.filter((i) => i.sign === 1).length, 8);
    assert.strictEqual(its.filter((i) => i.sign === -1).length, 8);
  });
});
test('축마다 핵심 12문항 (+6 / −6), 패싯마다 핵심 3문항', () => {
  Bank.DIMS.forEach((d) => {
    const core = Bank.ITEMS.filter((i) => i.dim === d.id && i.core);
    assert.strictEqual(core.length, 12);
    assert.strictEqual(core.filter((i) => i.sign === 1).length, 6);
    d.facets.forEach((f, fi) => assert.strictEqual(core.filter((i) => i.facetIdx === fi).length, 3));
  });
});

test('점수용 문항에 극단어(항상·절대·전혀·꼭·가장·모두 등)가 없다', () => {
  const banned = /항상|언제나|절대|전혀|늘 |반드시|꼭 |가장|모두|단 한|한 번도|자꾸|금방|매우|(^|\s)아주\s|완전히|무조건|결코/;
  const bad = Bank.ITEMS.filter((i) => banned.test(i.text)).map((i) => i.id + ': ' + i.text);
  assert.deepStrictEqual(bad, []);
});
test('모든 문항이 한 문장이고 60자 이하 (쉬운 말 유지)', () => {
  Bank.ITEMS.forEach((i) => assert.ok(i.text.length <= 60, i.id + ' 너무 김: ' + i.text.length));
});

console.log('문항 큐');
test('핵심 큐 = 특성 48 + 타당성 6, 중복 없음', () => {
  const q = S.buildCoreQueue(123);
  assert.strictEqual(q.length, 54);
  assert.strictEqual(new Set(q.map((i) => i.id)).size, 54);
  assert.strictEqual(q.filter((i) => i.kind === 'trait').length, 48);
  assert.strictEqual(q.filter((i) => i.kind !== 'trait').length, 6);
});
test('같은 시드면 같은 순서, 다른 시드면 다른 순서', () => {
  const a = S.buildCoreQueue(1).map((i) => i.id).join();
  assert.strictEqual(a, S.buildCoreQueue(1).map((i) => i.id).join());
  assert.notStrictEqual(a, S.buildCoreQueue(2).map((i) => i.id).join());
});
test('추가 큐는 선택한 축의 비핵심 문항 4개씩', () => {
  const q = S.buildExtensionQueue(['EI', 'JP'], 5);
  assert.strictEqual(q.length, 8);
  assert.ok(q.every((i) => !i.core && (i.dim === 'EI' || i.dim === 'JP')));
});

console.log('채점');
function answerAll(fn) {
  const a = {};
  Bank.ITEMS.forEach((i) => { a[i.id] = { value: fn(i), ms: 3000 }; });
  return a;
}
test('모든 문항에서 첫 극(E,S,T,J)에 최대 동의 → ESTJ, 100%', () => {
  const r = S.summarize(answerAll((i) => (i.sign === 1 ? 5 : 1)), []);
  assert.strictEqual(r.code, 'ESTJ');
  r.dims.forEach((d) => assert.strictEqual(d.pctFirst, 100));
});
test('모든 문항에서 둘째 극(I,N,F,P)에 최대 동의 → INFP, 0%', () => {
  const r = S.summarize(answerAll((i) => (i.sign === 1 ? 1 : 5)), []);
  assert.strictEqual(r.code, 'INFP');
  r.dims.forEach((d) => assert.strictEqual(d.pctFirst, 0));
});
test('전부 "보통이다" → 모든 축 경계, 추가 문항 대상', () => {
  const core = {};
  Bank.ITEMS.filter((i) => i.core).forEach((i) => { core[i.id] = { value: 3, ms: 3000 }; });
  const sc = S.scoreAll(core);
  sc.forEach((d) => { assert.strictEqual(d.clarity, 'borderline'); assert.ok(Math.abs(d.pFirst - 0.5) < 1e-9); });
  assert.deepStrictEqual(S.needsExtension(sc, core), ['EI', 'SN', 'TF', 'JP']);
});
test('뚜렷한 응답은 추가 문항 불필요', () => {
  const core = {};
  Bank.ITEMS.filter((i) => i.core).forEach((i) => { core[i.id] = { value: i.sign === 1 ? 5 : 1, ms: 3000 }; });
  assert.deepStrictEqual(S.needsExtension(S.scoreAll(core), core), []);
});
test('유형 확률 16개, 합이 1', () => {
  const r = S.summarize(answerAll((i) => (i.id.charCodeAt(3) % 5) + 1), []);
  assert.strictEqual(r.probs.length, 16);
  assert.ok(Math.abs(r.probs.reduce((a, p) => a + p.p, 0) - 1) < 1e-9);
});
test('정규분포 누적함수 sanity', () => {
  assert.ok(Math.abs(S.phi(0) - 0.5) < 1e-6);
  assert.ok(Math.abs(S.phi(1.645) - 0.95) < 1e-3);
});

console.log('응답 타당성');
test('정상 응답은 경고 없음', () => {
  const q = S.buildCoreQueue(9);
  const a = {};
  q.forEach((i, k) => {
    if (i.kind === 'attn') a[i.id] = { value: i.expected, ms: 3000 };
    else if (i.kind === 'sd') a[i.id] = { value: 2, ms: 3000 };
    else a[i.id] = { value: 1 + ((k * 7) % 5), ms: 3000 };
  });
  assert.strictEqual(S.validity(a, q.map((i) => i.id)).level, 'ok');
});
test('주의 문항 2개 모두 실패 → bad', () => {
  const q = S.buildCoreQueue(9); const a = {};
  q.forEach((i, k) => { a[i.id] = { value: i.kind === 'attn' ? (i.expected === 4 ? 1 : 5) : 1 + (k % 5), ms: 3000 }; });
  assert.strictEqual(S.validity(a, q.map((i) => i.id)).level, 'bad');
});
test('전부 같은 답 → 연속 응답 감지', () => {
  const q = S.buildCoreQueue(9); const a = {};
  q.forEach((i) => { a[i.id] = { value: 3, ms: 3000 }; });
  const v = S.validity(a, q.map((i) => i.id));
  assert.ok(v.flags.some((f) => f.key === 'straight'));
});
test('매우 빠른 응답 → speed 경고', () => {
  const q = S.buildCoreQueue(9); const a = {};
  q.forEach((i, k) => { a[i.id] = { value: i.kind === 'attn' ? i.expected : 1 + (k % 5), ms: 200 }; });
  assert.ok(S.validity(a, q.map((i) => i.id)).flags.some((f) => f.key === 'speed'));
});
test('1점·5점만 고르는 응답 → extreme 경고', () => {
  const q = S.buildCoreQueue(9); const a = {};
  q.forEach((i, k) => { a[i.id] = { value: i.kind === 'attn' ? i.expected : (k % 2 ? 5 : 1), ms: 3000 }; });
  assert.ok(S.validity(a, q.map((i) => i.id)).flags.some((f) => f.key === 'extreme'));
});
test('사회적 바람직성 문항 전부 5 → desirability 경고', () => {
  const q = S.buildCoreQueue(9); const a = {};
  q.forEach((i, k) => { a[i.id] = { value: i.kind === 'attn' ? i.expected : i.kind === 'sd' ? 5 : 1 + (k % 5), ms: 3000 }; });
  assert.ok(S.validity(a, q.map((i) => i.id)).flags.some((f) => f.key === 'desirability'));
});


console.log('궁합·해석 콘텐츠');
const CODES = [];
'EI'.split('').forEach((a) => 'SN'.split('').forEach((b) => 'TF'.split('').forEach((c) => 'JP'.split('').forEach((d) => CODES.push(a + b + c + d)))));
test('16유형 모두 궁합 정의 (잘 맞는 3 / 맞춰 갈 2, 자기 자신·중복 없음)', () => {
  assert.strictEqual(CODES.length, 16);
  CODES.forEach((c) => {
    const e = Insights.COMPAT[c];
    assert.ok(e, c + ' 없음');
    assert.strictEqual(e.good.length, 3); assert.strictEqual(e.hard.length, 2);
    const all = e.good.concat(e.hard);
    assert.strictEqual(new Set(all).size, 5, c + ' 중복');
    all.forEach((o) => { assert.ok(CODES.includes(o), o); assert.notStrictEqual(o, c); });
  });
});
test('잘 맞는 유형은 글자 2개 이상 공유, 맞춰 갈 유형은 3글자 이상 다름', () => {
  CODES.forEach((c) => {
    Insights.COMPAT[c].good.forEach((o) => {
      const shared = [0, 1, 2, 3].filter((i) => c[i] === o[i]).length;
      assert.ok(shared >= 2, c + '-' + o + ' 공통 ' + shared);
    });
    Insights.COMPAT[c].hard.forEach((o) => {
      const diff = [0, 1, 2, 3].filter((i) => c[i] !== o[i]).length;
      assert.ok(diff >= 3, c + '-' + o + ' 차이 ' + diff);
    });
  });
});
test('모든 궁합 설명이 비어 있지 않고 undefined 가 없다', () => {
  CODES.forEach((c) => {
    const r = Insights.compatFor(c);
    r.good.concat(r.hard).forEach((p) => {
      const json = JSON.stringify(p);
      assert.ok(!/undefined|null/.test(json), c + '-' + p.other);
      assert.ok(p.sections.length >= 3);
      p.sections.forEach((sec) => assert.ok((sec.items && sec.items.length) || (sec.list && sec.list.length), c + '-' + p.other + ' 빈 섹션 ' + sec.title));
      if (p.kind === 'hard') assert.ok(p.sections.some((x) => /거리를 두고/.test(x.title)));
      p.sections.forEach((sec) => (sec.items || []).forEach((it) => assert.ok(it.example && it.text)));
    });
  });
});
test('축별 해석: 반대 경향 패싯을 찾아낸다', () => {
  // E 쪽 축 점수에서 '힘을 얻는 방법' 패싯만 I 쪽인 상황을 만든다
  const a = {};
  Bank.ITEMS.filter((i) => i.dim === 'EI').forEach((i) => {
    const towardE = i.facetIdx !== 3;
    a[i.id] = { value: (towardE ? i.sign === 1 : i.sign === -1) ? 5 : 1, ms: 3000 };
  });
  const d = S.scoreDimension(Bank.DIMS[0], a);
  assert.strictEqual(d.letter, 'E');
  const ip = Insights.axisInterpretation(d);
  assert.strictEqual(ip.opposite.length, 1);
  assert.strictEqual(ip.opposite[0].name, '힘을 얻는 방법');
  assert.ok(ip.guide && ip.guide.lines.length >= 3);
});
test('축별 해석: 거의 중간이면 번갈아 쓰는 성향 설명', () => {
  const a = {}; Bank.ITEMS.filter((i) => i.dim === 'JP').forEach((i) => { a[i.id] = { value: 3, ms: 3000 }; });
  const ip = Insights.axisInterpretation(S.scoreDimension(Bank.DIMS[3], a));
  assert.ok(/거의 비슷/.test(ip.headline) && /번갈아/.test(ip.body));
});

console.log('시뮬레이션 (논리 점검)');
test('적응형 추가 문항이 정확도를 떨어뜨리지 않고, 전체 축 정확도 85% 이상', () => {
  const s = simulate({ n: 2500, seed: 11 });
  assert.ok(s.finalOK >= s.coreOK, '최종 정확도가 핵심만보다 낮음');
  assert.ok(s.finalOK / s.dimTotal >= 0.85, '축 정확도 ' + (s.finalOK / s.dimTotal));
});

console.log('\n' + passed + '개 통과' + (process.exitCode ? ' (실패 있음)' : ''));

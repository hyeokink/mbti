/*
 * 시뮬레이션: 가상 응답자로 채점·적응형 로직이 의도대로 동작하는지 점검한다.
 *
 * 주의: 이것은 "코드 논리 점검"이지 타당도 증거가 아니다.
 * 실제 타당도·신뢰도는 실제 응답 데이터(tools/analyze.js)로 확인해야 한다.
 *
 * 사용: node tools/simulate.js [응답자수] [잡음]
 */
const Bank = require('../js/bank.js');
const S = require('../js/scoring.js');

function gauss(r) {
  let u = 0; while (u === 0) u = r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function simulate(opts) {
  opts = opts || {};
  const n = opts.n || 4000;
  const noise = opts.noise === undefined ? 0.9 : opts.noise;
  const r = S.mulberry32(opts.seed || 7);
  const bins = [[0, 0.25], [0.25, 0.5], [0.5, 1], [1, 99]];
  const stat = { n: n, dimTotal: 0, coreOK: 0, finalOK: 0, typeCoreOK: 0, typeFinalOK: 0, extDims: 0, questions: 0, bins: bins.map((b) => ({ range: b, total: 0, coreOK: 0, finalOK: 0 })) };

  for (let p = 0; p < n; p++) {
    const theta = {}; const facetEff = {};
    Bank.DIMS.forEach((d) => {
      theta[d.id] = gauss(r) * 0.9;
      d.facets.forEach((f, fi) => { facetEff[d.id + fi] = gauss(r) * 0.35; });
    });
    const respond = (it) => {
      const s = Math.round(clamp(theta[it.dim] + facetEff[it.dim + it.facetIdx] + gauss(r) * noise, -2, 2));
      return { value: 3 + s * it.sign, ms: 2500 };
    };
    const answers = {};
    S.buildCoreQueue(p + 1).forEach((it) => { if (it.kind === 'trait') answers[it.id] = respond(it); });
    const coreScores = S.scoreAll(answers);
    const ext = S.needsExtension(coreScores, answers);
    stat.extDims += ext.length;
    S.buildExtensionQueue(ext, p + 99).forEach((it) => { answers[it.id] = respond(it); });
    const finalScores = S.scoreAll(answers);
    stat.questions += 54 + ext.length * 4;

    let coreAll = true; let finalAll = true;
    Bank.DIMS.forEach((d, i) => {
      const truth = theta[d.id] >= 0;
      const c = (coreScores[i].mean >= 0) === truth;
      const f = (finalScores[i].mean >= 0) === truth;
      stat.dimTotal++; if (c) stat.coreOK++; if (f) stat.finalOK++;
      if (!c) coreAll = false; if (!f) finalAll = false;
      const a = Math.abs(theta[d.id]);
      stat.bins.forEach((b) => { if (a >= b.range[0] && a < b.range[1]) { b.total++; if (c) b.coreOK++; if (f) b.finalOK++; } });
    });
    if (coreAll) stat.typeCoreOK++;
    if (finalAll) stat.typeFinalOK++;
  }
  return stat;
}
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

if (require.main === module) {
  const n = parseInt(process.argv[2] || '4000', 10);
  const noise = parseFloat(process.argv[3] || '0.9');
  const s = simulate({ n: n, noise: noise });
  const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
  console.log('가상 응답자 ' + s.n + '명, 잡음 SD=' + noise);
  console.log('평균 문항 수: ' + (s.questions / s.n).toFixed(1) + ' (핵심 54 + 추가)');
  console.log('축 정확도  핵심만: ' + pct(s.coreOK, s.dimTotal) + ' → 적응형 포함: ' + pct(s.finalOK, s.dimTotal));
  console.log('유형(4축 모두) 정확도  핵심만: ' + pct(s.typeCoreOK, s.n) + ' → 적응형 포함: ' + pct(s.typeFinalOK, s.n));
  console.log('추가 문항을 받은 축 비율: ' + pct(s.extDims, s.n * 4));
  console.log('실제 성향 강도(|θ|) 구간별 축 정확도 (핵심 → 최종)');
  s.bins.forEach((b) => console.log('  |θ| ' + b.range[0] + '~' + (b.range[1] > 90 ? '∞' : b.range[1]) + ': ' + pct(b.coreOK, b.total) + ' → ' + pct(b.finalOK, b.total) + '  (n=' + b.total + ')'));
}

module.exports = { simulate: simulate };

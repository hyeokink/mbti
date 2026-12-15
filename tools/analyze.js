/*
 * 수집한 결과 JSON(웹앱의 "결과 JSON 내려받기")으로 문항·축의 신뢰도를 점검한다.
 *
 * 사용: node tools/analyze.js <JSON들이 있는 폴더>
 *
 * 출력
 *  - 축별 Cronbach α (핵심 12문항, 목표 ≥ 0.80)
 *  - 축별 평균/표준편차, '경계' 비율
 *  - 문항–나머지 상관(item-rest r) 낮은 문항 (r < 0.30 이면 교체 후보)
 *  - 16유형 분포, 응답 타당성 경고 비율
 */
const fs = require('fs');
const path = require('path');
const Bank = require('../js/bank.js');

const dir = process.argv[2];
if (!dir) { console.error('사용: node tools/analyze.js <폴더>'); process.exit(1); }

const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const people = files.map((f) => {
  try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return null; }
}).filter((p) => p && p.schema === 'pmbti-result-v1');

console.log('유효 결과 파일: ' + people.length + '개\n');
if (people.length < 10) console.log('※ 표본이 10명 미만이면 통계가 불안정합니다. 최소 100명 이상을 권장합니다.\n');

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const variance = (a) => { const m = mean(a); return a.reduce((x, y) => x + (y - m) * (y - m), 0) / (a.length - 1); };
function corr(x, y) {
  const mx = mean(x), my = mean(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

// 사람별 신호 값 맵
const signed = people.map((p) => {
  const m = {};
  p.answers.forEach((a) => { const it = Bank.ITEMS_BY_ID[a.id]; if (it && it.kind === 'trait') m[a.id] = (a.value - 3) * it.sign; });
  return m;
});

Bank.DIMS.forEach((d) => {
  const coreIds = Bank.ITEMS.filter((i) => i.dim === d.id && i.core).map((i) => i.id);
  const complete = signed.filter((m) => coreIds.every((id) => m[id] !== undefined));
  console.log('■ ' + d.id + ' ' + d.title + ' (완전 응답 ' + complete.length + '명)');
  if (complete.length < 3) { console.log('  표본 부족\n'); return; }
  const k = coreIds.length;
  const itemVars = coreIds.map((id) => variance(complete.map((m) => m[id])));
  const totals = complete.map((m) => coreIds.reduce((s, id) => s + m[id], 0));
  const alpha = (k / (k - 1)) * (1 - itemVars.reduce((a, b) => a + b, 0) / variance(totals));
  const means = complete.map((m) => coreIds.reduce((s, id) => s + m[id], 0) / k);
  const border = means.filter((x) => Math.abs(x) < 0.25).length / means.length;
  console.log('  Cronbach α = ' + alpha.toFixed(3) + (alpha >= 0.8 ? '  (양호)' : alpha >= 0.7 ? '  (보통)' : '  (낮음 — 문항 개선 필요)'));
  console.log('  축 평균 ' + mean(means).toFixed(2) + ', SD ' + Math.sqrt(variance(means)).toFixed(2) + ', 경계(|평균|<0.25) 비율 ' + (border * 100).toFixed(1) + '%');
  const weak = coreIds.map((id) => {
    const rest = complete.map((m) => coreIds.filter((j) => j !== id).reduce((s, j) => s + m[j], 0));
    return { id: id, r: corr(complete.map((m) => m[id]), rest) };
  }).filter((x) => x.r < 0.3);
  if (weak.length) {
    console.log('  교체 후보 문항 (item-rest r < 0.30):');
    weak.forEach((w) => console.log('    ' + w.id + '  r=' + w.r.toFixed(2) + '  ' + Bank.ITEMS_BY_ID[w.id].text));
  }
  console.log('');
});

/* ---------- 집단 비교 (선택 입력한 성별·나이대) ----------
 * 목적: 집단 평균 차이가 "실제 성향 차이"인지 "문항이 집단마다 다르게 작동(편향)"하는지 판단할 자료를 만든다.
 * 이 숫자만으로 성별별 채점 기준을 바꾸면 안 된다. (docs/METHODOLOGY.md 7장 참고)
 */
function cohenD(a, b) {
  const sp = Math.sqrt(((a.length - 1) * variance(a) + (b.length - 1) * variance(b)) / (a.length + b.length - 2));
  return sp ? (mean(a) - mean(b)) / sp : 0;
}
function dimMean(m, d) {
  const ids = Bank.ITEMS.filter((i) => i.dim === d.id && i.core).map((i) => i.id);
  return ids.every((id) => m[id] !== undefined) ? ids.reduce((s, id) => s + m[id], 0) / ids.length : null;
}
const gLabel = { F: '여성', M: '남성', X: '기타' };
const byGender = {};
people.forEach((p, i) => { const g = p.demo && p.demo.gender; if (g) (byGender[g] = byGender[g] || []).push(i); });
if (Object.keys(byGender).length) {
  console.log('■ 성별 비교 (선택 입력자만) — 축 평균(+ 방향 = E,S,T,J)');
  Object.keys(byGender).forEach((g) => console.log('  ' + (gLabel[g] || g) + ': ' + byGender[g].length + '명'));
  if (byGender.F && byGender.M && byGender.F.length >= 5 && byGender.M.length >= 5) {
    Bank.DIMS.forEach((d) => {
      const f = byGender.F.map((i) => dimMean(signed[i], d)).filter((x) => x !== null);
      const m = byGender.M.map((i) => dimMean(signed[i], d)).filter((x) => x !== null);
      if (f.length < 5 || m.length < 5) return;
      const dd = cohenD(f, m);
      console.log('  ' + d.id + ': 여성 ' + mean(f).toFixed(2) + ' / 남성 ' + mean(m).toFixed(2) + '  Cohen d = ' + dd.toFixed(2) + (Math.abs(dd) >= 0.5 ? '  (중간 이상 차이)' : Math.abs(dd) >= 0.2 ? '  (작은 차이)' : '  (차이 거의 없음)'));
    });
    console.log('  ※ 표본이 작으면 d 가 크게 흔들립니다. 집단당 200명 이상일 때 해석하세요.');
  } else console.log('  (여성·남성 각 5명 이상 필요)');
  console.log('');
}

const dist = {};
people.forEach((p) => { dist[p.result.code] = (dist[p.result.code] || 0) + 1; });
console.log('■ 유형 분포');
Object.keys(dist).sort((a, b) => dist[b] - dist[a]).forEach((c) => console.log('  ' + c + ' ' + dist[c] + '명 (' + (100 * dist[c] / people.length).toFixed(1) + '%)'));

const flagged = people.filter((p) => p.result.validity && p.result.validity.level !== 'ok').length;
console.log('\n■ 응답 타당성 경고 비율: ' + (100 * flagged / people.length).toFixed(1) + '% (' + flagged + '/' + people.length + ')');
const ext = people.filter((p) => p.extendedDims && p.extendedDims.length).length;
console.log('■ 추가 문항을 받은 응답자: ' + (100 * ext / people.length).toFixed(1) + '%');

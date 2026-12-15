/* UI 로직 — 소개 → 핵심 문항 → (경계 축이 있으면) 정밀 확인 문항 → 결과 */
(function () {
  'use strict';
  const DIMS = Bank.DIMS;
  const ITEMS_BY_ID = Bank.ITEMS_BY_ID;
  const KEY = 'pmbti.v1';
  const LABELS = ['전혀 그렇지 않다', '그렇지 않다', '보통이다', '그렇다', '매우 그렇다'];
  const app = document.getElementById('app');
  let state = null;
  let shownAt = 0;

  /* ---------- 작은 DOM 헬퍼 ---------- */
  function h(tag, attrs) {
    const el = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      const v = attrs[k];
      if (k === 'class') el.className = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    });
    for (let i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach((kid) => {
        if (kid == null || kid === false) return;
        el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
      });
    }
    return el;
  }
  function mount(node) { app.replaceChildren(node); window.scrollTo(0, 0); }
  const pct = (x) => Math.round(x) + '%';

  /* ---------- 저장 ---------- */
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 불가 환경은 무시 */ } }
  function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) { /* 무시 */ } }

  /* ---------- 상태 ---------- */
  function newState() {
    const seed = Math.floor(Math.random() * 2147483647);
    const q = Scoring.buildCoreQueue(seed).map((i) => i.id);
    return {
      v: 1, seed: seed, phase: 'core', queue: q, coreLen: q.length, index: 0,
      answers: {}, extDims: null, startedAt: new Date().toISOString()
    };
  }

  function answer(value) {
    const id = state.queue[state.index];
    state.answers[id] = { value: value, ms: Math.max(0, Math.round(performance.now() - shownAt)) };
    state.index++;
    advance();
  }

  function advance() {
    if (state.extDims === null && state.index >= state.coreLen) {
      const scores = Scoring.scoreAll(state.answers);
      const ext = Scoring.needsExtension(scores, state.answers);
      state.extDims = ext;
      if (ext.length) {
        const more = Scoring.buildExtensionQueue(ext, state.seed + 1).map((i) => i.id);
        state.queue = state.queue.concat(more);
        state.phase = 'interlude';
      } else { finish(); return; }
    } else if (state.index >= state.queue.length) { finish(); return; }
    save(); render();
  }

  function finish() { state.phase = 'result'; state.finishedAt = new Date().toISOString(); save(); render(); }
  function back() { if (state.index > 0) { state.index--; save(); render(); } }

  /* ---------- 화면 ---------- */
  function render() {
    if (!state) return renderIntro();
    if (state.phase === 'result') return renderResult();
    if (state.phase === 'interlude') return renderInterlude();
    return renderQuestion();
  }

  function renderIntro() {
    const saved = load();
    const resumable = saved && saved.phase !== 'result' && saved.index > 0;
    const finished = saved && saved.phase === 'result';
    const ALT = '내 성향을 더 정확하게, 16유형으로 — 기존 검사처럼 A 아니면 B로 자르지 않고 각 축을 연속 점수로 측정한 뒤 16유형으로 보여 드립니다. 결과가 얼마나 확실한지도 함께 알려 줍니다.';
    const banner = h('div', { class: 'banner-fade', role: 'img', 'aria-label': ALT },
      h('img', { class: 'bf-base', src: 'assets/banner-day.jpg', alt: '', decoding: 'async' }),
      h('img', { class: 'bf-top', src: 'assets/banner-night.jpg', alt: '', decoding: 'async' }));
    mount(h('div', null, banner, h('div', { class: 'card' },
      h('ul', { class: 'points' },
        h('li', null, h('b', null, '연속 척도 · '), '5단계 응답으로 성향의 "정도"까지 측정'),
        h('li', null, h('b', null, '패싯 분석 · '), '축마다 4개 세부 영역으로 나눠 일관성 확인'),
        h('li', null, h('b', null, '적응형 · '), '경계에 가까운 축에는 추가 문항을 붙여 정밀도 향상 (총 54~70문항)'),
        h('li', null, h('b', null, '신뢰도 검증 · '), '주의 문항, 사회적 바람직성, 응답 패턴 점검')
      ),
      h('p', { class: 'small muted' }, '"평소의 나"를 기준으로, 너무 오래 고민하지 말고 처음 떠오르는 느낌대로 답해 주세요. 정답은 없습니다. 약 8~12분 소요됩니다.'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => { clear(); state = newState(); save(); render(); } }, '검사 시작하기'),
        resumable ? h('button', { class: 'btn', onclick: () => { state = saved; render(); } }, '이어서 하기 (' + saved.index + '문항 진행)') : null,
        finished ? h('button', { class: 'btn', onclick: () => { state = saved; render(); } }, '지난 결과 보기') : null
      )
    )));
  }

  function renderQuestion() {
    const id = state.queue[state.index];
    const item = ITEMS_BY_ID[id];
    const total = state.queue.length;
    const inExt = state.index >= state.coreLen;
    const prev = state.answers[id] ? state.answers[id].value : null;
    const percent = Math.round((state.index / total) * 100);

    const likert = h('div', { class: 'likert', role: 'group', 'aria-label': '응답 선택' });
    for (let v = 1; v <= 5; v++) {
      likert.append(h('button', { class: prev === v ? 'sel' : '', onclick: () => answer(v), 'aria-label': v + '점 ' + LABELS[v - 1] },
        h('span', { class: 'n' }, v), h('span', { class: 'l' }, LABELS[v - 1])));
    }

    mount(h('div', { class: 'card' },
      h('div', { class: 'pmeta' },
        h('span', null, '문항 ', state.index + 1, ' / ', total, state.extDims === null ? '+' : ''),
        inExt ? h('span', { class: 'badge' }, '정밀 확인') : h('span', null, percent + '%')
      ),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': percent, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { style: 'width:' + percent + '%' })),
      h('div', { class: 'qtext' }, item.text),
      likert,
      h('div', { class: 'row', style: 'margin-top:18px;justify-content:space-between' },
        h('button', { class: 'btn', onclick: back, disabled: state.index === 0 }, '← 이전'),
        h('span', { class: 'hint' }, '키보드 1~5 로 응답 · ← 이전')
      )
    ));
    shownAt = performance.now();
  }

  function renderInterlude() {
    const names = state.extDims.map((id) => DIMS.find((d) => d.id === id).title);
    mount(h('div', { class: 'card' },
      h('span', { class: 'badge' }, '정밀 확인 단계'),
      h('h2', { style: 'margin-top:10px' }, '조금만 더 확인할게요'),
      h('p', null, '핵심 문항 응답만으로는 ', h('b', null, names.join(', ')), ' 축의 방향이 충분히 뚜렷하지 않았습니다. 해당 축에 대해서만 각 4문항, 총 ', state.extDims.length * 4, '문항을 추가로 묻습니다.'),
      h('p', { class: 'small muted' }, '이 단계는 정확도를 높이기 위한 것이며, 응답이 비슷하게 나와도 괜찮습니다.'),
      h('button', { class: 'btn primary', onclick: () => { state.phase = 'extended'; save(); render(); } }, '계속하기')
    ));
  }

  function barFor(d) {
    // 첫 글자(E,S,T,J)가 왼쪽. 마커 x = 100 - pctFirst
    const x = 100 - d.pctFirst;
    const left = Math.min(50, x); const width = Math.abs(x - 50);
    return h('div', { class: 'track' },
      h('div', { class: 'fill', style: 'left:' + left + '%;width:' + width + '%' }),
      h('div', { class: 'marker', style: 'left:' + x + '%' }));
  }

  function renderDim(d) {
    const dominantPct = d.letter === d.pos ? d.pctFirst : 100 - d.pctFirst;
    const facets = h('div', { class: 'facets' });
    d.facets.forEach((f) => {
      if (f.pct === null) return;
      facets.append(h('div', { class: 'frow' },
        h('span', null, f.name),
        h('div', { class: 'ftrack' }, h('i', { style: 'left:' + (100 - f.pct) + '%' })),
        h('span', null, (f.pct >= 50 ? d.pos : d.neg) + ' ' + pct(f.pct >= 50 ? f.pct : 100 - f.pct))));
    });
    return h('div', { class: 'dim' },
      h('div', { class: 'dimhead' },
        h('span', { class: 'dt' }, d.title, ' · ', h('span', { class: 'muted' }, d.pos + '/' + d.neg)),
        h('span', { class: 'badge' }, d.letter + ' ' + pct(dominantPct) + ' · ' + CLARITY_LABEL[d.clarity])),
      h('div', { class: 'pole-labels' },
        h('span', null, d.pos + ' ' + d.posName + ' ' + pct(d.pctFirst)),
        h('span', null, pct(100 - d.pctFirst) + ' ' + d.negName + ' ' + d.neg)),
      barFor(d),
      h('div', { class: 'dimmeta' },
        h('span', null, '방향 확신도 ', pct(d.confidence * 100)),
        h('span', null, '문항 ', d.n, '개')),
      facets,
      d.mixed ? h('div', { class: 'note' }, '세부 영역별 응답이 서로 크게 달라, 이 축은 상황에 따라 다르게 나타나는 성향일 수 있습니다.') : null,
      d.clarity === 'borderline' ? h('div', { class: 'note' }, '이 축은 거의 중간입니다. 유형 글자는 참고만 하고, 반대 글자의 특성도 함께 읽어 보세요.') : null
    );
  }

  function renderResult() {
    const res = Scoring.summarize(state.answers, state.queue.slice(0, state.index));
    const t = TYPES[res.code];
    const v = res.validity;
    const nodes = [];

    if (v.level !== 'ok') {
      nodes.push(h('div', { class: 'banner ' + v.level },
        h('b', null, v.level === 'bad' ? '결과 신뢰도가 낮습니다. 다시 검사해 보시길 권장합니다.' : '결과 해석 시 참고하세요.'),
        h('ul', null, v.flags.map((f) => h('li', null, f.msg)))));
    }

    nodes.push(h('div', { class: 'card hero' },
      h('div', { class: 'muted small' }, '당신의 유형'),
      h('div', { class: 'code' }, res.code),
      h('div', { class: 'tname' }, t.name),
      h('p', null, t.summary),
      h('div', { class: 'tags' }, t.strengths.map((s) => h('span', { class: 'tag' }, s))),
      h('p', { class: 'small muted' }, '성장 포인트: ' + t.growth)));

    const top = res.top;
    const closeCall = top.length > 1 && top[0].p < 0.6;
    const probs = h('div', { class: 'probs' });
    top.forEach((p) => probs.append(h('div', { class: 'prow' },
      h('b', null, p.code),
      h('div', { class: 'bar' }, h('div', { style: 'width:' + Math.max(1, p.p * 100) + '%' })),
      h('span', { class: 'pv' }, pct(p.p * 100)))));
    nodes.push(h('div', { class: 'card' },
      h('h2', null, '이 유형일 가능성'),
      h('p', { class: 'small muted' }, closeCall
        ? '한 유형으로 확정하기에는 경계에 가까운 축이 있습니다. 아래 상위 유형을 함께 읽어 보세요. 이것이 정상적인 결과이며, 사람의 성향은 원래 연속적입니다.'
        : '각 축의 확신도를 곱해 계산한 값입니다.'),
      probs));

    const dimCard = h('div', { class: 'card' }, h('h2', null, '축별 정밀 결과'));
    res.dims.forEach((d) => dimCard.append(renderDim(d)));
    nodes.push(dimCard);

    nodes.push(h('div', { class: 'card noprint' },
      h('h2', null, '결과 활용'),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => download(res) }, '결과 JSON 내려받기'),
        h('button', { class: 'btn', onclick: (e) => copySummary(res, e.currentTarget) }, '요약 복사'),
        h('button', { class: 'btn', onclick: () => window.print() }, '인쇄'),
        h('button', { class: 'btn', onclick: () => { if (confirm('결과를 지우고 처음부터 다시 검사할까요?')) { clear(); state = null; render(); } } }, '다시 검사')),
      h('p', { class: 'small muted', style: 'margin-top:12px' }, 'JSON에는 문항별 응답이 들어 있어, 개발자용 분석 도구(tools/analyze.js)로 신뢰도를 점검하는 데 쓸 수 있습니다.')));

    mount(h('div', null, nodes));
  }

  function summaryText(res) {
    const lines = ['정밀 성향 검사 결과: ' + res.code + ' (' + TYPES[res.code].name + ')'];
    res.dims.forEach((d) => {
      const dp = d.letter === d.pos ? d.pctFirst : 100 - d.pctFirst;
      lines.push(' - ' + d.title + ': ' + d.letter + ' ' + pct(dp) + ' (' + CLARITY_LABEL[d.clarity] + ', 확신도 ' + pct(d.confidence * 100) + ')');
    });
    lines.push('상위 후보: ' + res.top.map((p) => p.code + ' ' + pct(p.p * 100)).join(', '));
    return lines.join('\n');
  }

  function copySummary(res, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = '복사됨 ✓'; setTimeout(() => { btn.textContent = o; }, 1500); };
    try { navigator.clipboard.writeText(summaryText(res)).then(done, () => alert(summaryText(res))); }
    catch (e) { alert(summaryText(res)); }
  }

  function download(res) {
    const payload = {
      schema: 'pmbti-result-v1',
      sessionId: String(state.seed),
      startedAt: state.startedAt, finishedAt: state.finishedAt,
      order: state.queue.slice(0, state.index),
      answers: Object.keys(state.answers).map((id) => ({ id: id, value: state.answers[id].value, ms: state.answers[id].ms })),
      extendedDims: state.extDims,
      result: {
        code: res.code,
        dims: res.dims.map((d) => ({ id: d.id, mean: +d.mean.toFixed(3), se: +d.se.toFixed(3), pctFirst: +d.pctFirst.toFixed(1), confidence: +d.confidence.toFixed(3), clarity: d.clarity, n: d.n })),
        top: res.top.map((p) => ({ code: p.code, p: +p.p.toFixed(4) })),
        validity: res.validity
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'pmbti-' + res.code + '-' + state.seed + '.json' });
    document.body.append(a); a.click(); a.remove();
  }

  /* ---------- 키보드 ---------- */
  document.addEventListener('keydown', (e) => {
    if (!state || (state.phase !== 'core' && state.phase !== 'extended')) return;
    if (e.key >= '1' && e.key <= '5') answer(parseInt(e.key, 10));
    else if (e.key === 'ArrowLeft' || e.key === 'Backspace') back();
  });

  render();
})();

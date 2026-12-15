/* UI 로직 — 소개 → 핵심 문항 → (경계 축이 있으면) 정밀 확인 문항 → 결과 */
(function () {
  'use strict';
  const DIMS = Bank.DIMS;
  const ITEMS_BY_ID = Bank.ITEMS_BY_ID;
  const KEY = 'pmbti.v1';
  const LABELS = ['전혀 아니다', '아니다', '보통이다', '그렇다', '매우 그렇다'];
  const app = document.getElementById('app');
  let state = null;
  // 선택 입력(통계 분석용). 점수 계산에는 쓰지 않는다.
  let demo = { gender: '', age: '' };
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
  // size: 'narrow'(문항) | 'mid'(소개) | 'wide'(결과) — 화면이 넓을수록 결과를 여러 칸으로 배치한다.
  function mount(node, size) { app.className = size || 'narrow'; app.replaceChildren(node); window.scrollTo(0, 0); }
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
      answers: {}, extDims: null, startedAt: new Date().toISOString(),
      demo: { gender: demo.gender, age: demo.age }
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
    const st = Share.sharedType();
    const sharedCard = st ? h('div', { class: 'card shared' },
      h('div', { class: 'small muted' }, '친구가 공유한 결과'),
      h('div', { class: 'code sm' }, st),
      h('div', { class: 'tname' }, TYPES[st].name),
      h('p', null, TYPES[st].summary),
      h('p', { class: 'small muted' }, '나는 어떤 유형일까요? 검사를 하면 내 결과와 함께, 나와 잘 맞는 유형과 맞춰 가야 할 유형도 알려 드려요.')) : null;
    mount(h('div', null, banner, sharedCard, h('div', { class: 'card' },
      h('ul', { class: 'points' },
        h('li', null, h('b', null, '얼마나 그런지까지 · '), '5단계로 답하면 "어느 쪽인지"뿐 아니라 "얼마나"까지 알려 줘요'),
        h('li', null, h('b', null, '세부 모습으로 나눠서 · '), '한 가지 성향을 4가지 모습으로 나눠 살펴봐요'),
        h('li', null, h('b', null, '애매한 부분만 더 · '), '결과가 애매한 부분만 추가로 물어봐요 (총 54~70문항)'),
        h('li', null, h('b', null, '믿을 만한 결과인지 확인 · '), '대충 답했는지, 좋게 보이려고 답했는지 점검해요')
      ),
      h('p', { class: 'small muted' }, '"평소의 나"를 떠올리며, 오래 고민하지 말고 처음 느낀 대로 답해 주세요. 정답은 없어요. 약 8~12분 걸려요.'),
      h('div', { class: 'demo noprint' },
        h('div', { class: 'small muted', style: 'margin-bottom:6px' }, '선택 입력 · 답하지 않아도 되고, 결과 계산에는 쓰이지 않아요. 검사를 더 정확하게 다듬는 통계에만 쓰여요.'),
        h('div', { class: 'row' },
          h('label', { class: 'small' }, '성별 ',
            h('select', { onchange: (e) => { demo.gender = e.target.value; } },
              [['', '선택 안 함'], ['F', '여성'], ['M', '남성'], ['X', '기타']].map((o) => h('option', { value: o[0], selected: demo.gender === o[0] }, o[1])))),
          h('label', { class: 'small' }, '나이대 ',
            h('select', { onchange: (e) => { demo.age = e.target.value; } },
              [['', '선택 안 함'], ['u14', '14세 이하'], ['15-19', '15~19세'], ['20s', '20대'], ['30s', '30대'], ['40s', '40대'], ['50+', '50대 이상']].map((o) => h('option', { value: o[0], selected: demo.age === o[0] }, o[1])))))),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => { clear(); state = newState(); save(); render(); } }, '검사 시작하기'),
        resumable ? h('button', { class: 'btn', onclick: () => { state = saved; render(); } }, '이어서 하기 (' + saved.index + '문항 진행)') : null,
        finished ? h('button', { class: 'btn', onclick: () => { state = saved; render(); } }, '지난 결과 보기') : null
      )
    )), 'mid');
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
        inExt ? h('span', { class: 'badge' }, '추가 질문') : h('span', null, percent + '%')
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
      h('span', { class: 'badge' }, '추가 질문'),
      h('h2', { style: 'margin-top:10px' }, '조금만 더 물어볼게요'),
      h('p', null, '지금까지의 답만으로는 ', h('b', null, names.join(', ')), ' 부분이 어느 쪽인지 확실하지 않았어요. 이 부분만 4문항씩, 모두 ', state.extDims.length * 4, '문항을 더 물어볼게요.'),
      h('p', { class: 'small muted' }, '더 정확한 결과를 위한 거예요. 앞에서와 비슷하게 답해도 괜찮아요.'),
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

  function pctMine(d) { return Math.round(d.letter === d.pos ? d.pctFirst : 100 - d.pctFirst); }

  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = h('div', { id: 'toast', class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  function renderDim(d) {
    const ip = Insights.axisInterpretation(d);
    const dominantPct = pctMine(d);
    const facets = h('div', { class: 'facets' });
    d.facets.forEach((f) => {
      if (f.pct === null) return;
      facets.append(h('div', { class: 'frow' },
        h('span', null, f.name),
        h('div', { class: 'ftrack' }, h('i', { style: 'left:' + (100 - f.pct) + '%' })),
        h('span', null, (f.pct >= 50 ? d.pos : d.neg) + ' ' + pct(f.pct >= 50 ? f.pct : 100 - f.pct))));
    });
    const interp = h('div', { class: 'interp' },
      h('div', { class: 'ip-head' }, ip.headline),
      h('p', null, ip.body),
      ip.strong.length ? h('div', { class: 'ip-box' }, h('b', null, ip.strongTitle),
        h('ul', null, ip.strong.map((x) => h('li', null, h('b', null, x.name + ' · ' + x.letter + ' ' + x.pct + '%'), ' — ' + x.text)))) : null,
      ip.opposite.length ? h('div', { class: 'ip-box opp' }, h('b', null, '반대 경향이 나온 부분'),
        h('ul', null, ip.opposite.map((x) => h('li', null, h('b', null, x.name + ' · ' + x.letter + ' ' + x.pct + '%'), ' — ' + x.text)))) : null,
      ip.guide ? h('div', { class: 'ip-box guide' }, h('b', null, ip.guide.title), ip.guide.lines.map((l) => h('p', null, l))) : null);

    return h('div', { class: 'card axis' },
      h('div', { class: 'dimhead' },
        h('span', { class: 'dt' }, d.title, ' · ', h('span', { class: 'muted' }, d.pos + '/' + d.neg)),
        h('span', { class: 'badge' }, d.letter + ' ' + pct(dominantPct) + ' · ' + CLARITY_LABEL[d.clarity])),
      h('div', { class: 'small muted' }, d.desc),
      h('div', { class: 'pole-labels' },
        h('div', { class: 'pole left' },
          h('div', { class: 'pl-main' }, d.pos + ' ' + d.posName + ' ', h('b', null, pct(d.pctFirst))),
          h('div', { class: 'pl-easy' }, d.posEasy)),
        h('div', { class: 'pole right' },
          h('div', { class: 'pl-main' }, h('b', null, pct(100 - d.pctFirst)), ' ' + d.negName + ' ' + d.neg),
          h('div', { class: 'pl-easy' }, d.negEasy))),
      barFor(d),
      h('div', { class: 'dimmeta' },
        h('span', null, '이 글자(' + d.letter + ')일 확률 ', h('b', null, pct(d.confidence * 100))),
        h('span', null, '문항 ', d.n, '개')),
      facets,
      interp);
  }

  /* 궁합 카드 한 장 (펼치면 자세한 설명) */
  function renderPair(p, open) {
    const tt = TYPES[p.other];
    const chips = [];
    if (p.shared.length) chips.push(h('span', { class: 'chip same' }, '같은 점 ' + p.shared.join('·')));
    if (p.diff.length) chips.push(h('span', { class: 'chip diff' }, '다른 점 ' + p.diff.join(' · ')));
    const secs = p.sections.filter((x) => (x.items && x.items.length) || (x.list && x.list.length)).map((sec) => h('div', { class: 'cp-sec' },
      h('h4', null, sec.title),
      sec.items ? sec.items.map((it) => h('div', { class: 'cp-item' },
        h('div', { class: 'cp-ihead' }, it.head),
        h('p', null, it.text),
        h('p', { class: 'cp-ex' }, h('b', null, '예) '), it.example))) : null,
      sec.list ? h('ul', null, sec.list.map((x) => h('li', null, x))) : null));
    return h('details', { class: 'cpair ' + p.kind, open: !!open },
      h('summary', null,
        h('span', { class: 'cp-code' }, p.other),
        h('span', { class: 'cp-name' }, tt.name),
        h('span', { class: 'cp-chips' }, chips)),
      h('div', { class: 'cp-body' }, h('p', { class: 'small muted' }, tt.summary), secs));
  }

  function renderCompat(code) {
    const cp = Insights.compatFor(code);
    return h('div', { class: 'compat' },
      h('div', { class: 'card cgood' },
        h('h2', null, '잘 맞는 유형'),
        h('p', { class: 'small muted' }, '나와 비슷하게 세상을 보거나, 서로의 부족한 점을 채워 주는 유형이에요. 누르면 자세한 이야기가 펼쳐져요.'),
        cp.good.map((p, i) => renderPair(p, i === 0))),
      h('div', { class: 'card chard' },
        h('h2', null, '맞춰 가야 할 유형'),
        h('p', { class: 'small muted' }, '"나쁜 사이"가 아니라 "설명서가 필요한 사이"예요. 왜 부딪히는지 알면 훨씬 편해져요.'),
        cp.hard.map((p, i) => renderPair(p, i === 0))));
  }

  function renderResult() {
    const res = Scoring.summarize(state.answers, state.queue.slice(0, state.index));
    const t = TYPES[res.code];
    const v = res.validity;
    const top = [];

    if (v.level !== 'ok') {
      top.push(h('div', { class: 'banner ' + v.level },
        h('b', null, v.level === 'bad' ? '결과를 믿기 어려워요. 다시 한번 해 보는 것을 권해요.' : '결과를 볼 때 참고하세요.'),
        h('ul', null, v.flags.map((f) => h('li', null, f.msg)))));
    }

    /* ----- 왼쪽(넓은 화면에서는 고정): 내 유형 + 공유 ----- */
    const hero = h('div', { class: 'card hero' },
      h('div', { class: 'muted small' }, '나의 유형'),
      h('div', { class: 'code' }, res.code),
      h('div', { class: 'tname' }, t.name),
      h('p', null, t.summary),
      h('div', { class: 'tags' }, t.strengths.map((s) => h('span', { class: 'tag' }, s))),
      h('p', { class: 'small muted' }, '이렇게 해 보세요: ' + t.growth));

    const doShare = (fn) => {
      fn(res).then((r) => {
        if (r === 'copied') toast('복사했어요. 원하는 곳에 붙여 넣어 주세요.');
        else if (r === 'copied-kakao') toast('링크를 복사했어요. 카카오톡 대화창에 붙여 넣어 주세요.');
      }).catch(() => toast('공유하지 못했어요. 링크 복사를 이용해 주세요.'));
    };
    const shareCard = h('div', { class: 'card share noprint' },
      h('h2', null, '결과 공유하기'),
      h('p', { class: 'small muted' }, '공유 링크에는 유형 코드(' + res.code + ')만 들어가요. 내 답이나 점수는 담기지 않아요.'),
      h('div', { class: 'sharebtns' },
        h('button', { class: 'btn kakao', onclick: () => doShare(Share.kakaoShare) }, h('span', { class: 'ico' }, '💬'), '카카오톡 공유'),
        h('button', { class: 'btn primary', onclick: () => doShare(Share.nativeShare) }, h('span', { class: 'ico' }, '📤'), '공유하기'),
        h('button', { class: 'btn', onclick: () => Share.copyLink(res).then(() => toast('링크를 복사했어요.'), () => toast('복사하지 못했어요.')) }, h('span', { class: 'ico' }, '🔗'), '링크 복사'),
        h('button', { class: 'btn', onclick: () => Share.copySummary(res).then(() => toast('결과 요약을 복사했어요.'), () => toast('복사하지 못했어요.')) }, h('span', { class: 'ico' }, '📋'), '요약 복사')));
    const side = h('div', { class: 'rg-side' }, hero, shareCard);

    /* ----- 오른쪽: 설명들 ----- */
    const ov = Insights.overview(res.dims);
    const overview = h('div', { class: 'card' },
      h('h2', null, '나의 성향 한눈에 보기'),
      h('ul', { class: 'ovlist' }, ov.map((l) => h('li', null, l))));

    const closeCall = res.top.length > 1 && res.top[0].p < 0.6;
    const probs = h('div', { class: 'probs' });
    res.top.forEach((p) => {
      const tt = TYPES[p.code];
      probs.append(h('div', { class: 'pitem' },
        h('div', { class: 'prow' },
          h('b', null, p.code),
          h('div', { class: 'bar' }, h('div', { style: 'width:' + Math.max(1, p.p * 100) + '%' })),
          h('span', { class: 'pv' }, pct(p.p * 100))),
        h('div', { class: 'pdesc' }, h('b', null, tt.name), ' · ', tt.summary),
        h('div', { class: 'tags left' }, tt.strengths.map((s) => h('span', { class: 'tag' }, s)))));
    });
    const probCard = h('div', { class: 'card' },
      h('h2', null, '이 유형일 가능성'),
      h('p', { class: 'small muted' }, closeCall
        ? '한 유형으로 딱 정하기에는 애매한 부분이 있어요. 아래 유형들도 함께 읽어 보세요. 사람의 성향은 원래 "딱 나뉘는" 것이 아니라서 이런 결과도 자연스러워요.'
        : '네 가지 성향이 각각 맞을 확률을 곱해서 계산한 값이에요.'),
      probs);

    const axes = h('div', { class: 'axes-grid' }, res.dims.map(renderDim));

    const compat = renderCompat(res.code);
    const compatNote = h('p', { class: 'small muted compat-note' },
      '※ 궁합 이야기는 연구로 검증된 "궁합표"가 아니라, 성향 차이 때문에 생길 수 있는 모습을 풀어 쓴 읽을거리예요. 같은 유형이어도 사람마다 많이 다르고, 서로 이해하려는 노력이 더 중요해요.');

    const actions = h('div', { class: 'card noprint' },
      h('h2', null, '결과 저장하기'),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => download(res) }, '결과 파일(JSON) 내려받기'),
        h('button', { class: 'btn', onclick: () => window.print() }, '인쇄'),
        h('button', { class: 'btn', onclick: () => { if (confirm('결과를 지우고 처음부터 다시 검사할까요?')) { clear(); state = null; render(); } } }, '다시 검사')),
      h('p', { class: 'small muted', style: 'margin-top:12px' }, '결과 파일에는 문항별 답이 들어 있어요. 개발자용 분석 도구(tools/analyze.js)로 검사가 믿을 만한지 확인하는 데 쓸 수 있어요.'));

    const main = h('div', { class: 'rg-main' },
      overview, probCard,
      h('h2', { class: 'sec-title' }, '성향별 자세한 결과'), axes,
      h('h2', { class: 'sec-title' }, '사람들과의 궁합'), compat, compatNote,
      actions);

    mount(h('div', null, top, h('div', { class: 'result-grid' }, side, main)), 'wide');
    Share.preloadKakao();
  }

  function download(res) {
    const payload = {
      schema: 'pmbti-result-v1',
      sessionId: String(state.seed),
      startedAt: state.startedAt, finishedAt: state.finishedAt,
      demo: state.demo || { gender: '', age: '' },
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

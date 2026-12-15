/*
 * 결과 공유: 기기 공유창(Web Share) / 카카오톡 / 링크 복사 / 요약 복사
 * 공유 링크는 ?t=유형코드 형태이며, 열면 "친구가 공유한 결과" 카드가 먼저 보인다.
 * (점수·응답 등 개인 데이터는 링크에 들어가지 않고, 유형 코드만 들어간다.)
 */
(function () {
  'use strict';
  const cfg = window.APP_CONFIG || {};
  const KAKAO_SDK = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.2/kakao.min.js';

  function baseUrl() {
    if (cfg.siteUrl) return cfg.siteUrl.replace(/\?.*$/, '').replace(/index\.html$/, '');
    return location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
  }
  function shareUrl(code) { return baseUrl() + '?t=' + encodeURIComponent(code); }

  function pctMine(d) { return Math.round(d.letter === d.pos ? d.pctFirst : 100 - d.pctFirst); }

  function shareText(res) {
    const t = TYPES[res.code];
    const dims = res.dims.map((d) => d.letter + ' ' + pctMine(d) + '%').join(' · ');
    return '나의 성향은 ' + res.code + ' "' + t.name + '"!\n(' + dims + ')\n정밀 성향 검사로 나도 확인해 보기 👇';
  }

  function copyText(text) {
    return new Promise((resolve, reject) => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve, () => fallback());
      } else fallback();
      function fallback() {
        try {
          const ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
          document.body.append(ta); ta.select();
          const ok = document.execCommand('copy'); ta.remove();
          ok ? resolve() : reject(new Error('copy failed'));
        } catch (e) { reject(e); }
      }
    });
  }

  /** 기기 공유창 (모바일/태블릿: 카카오톡·문자·메신저 등 설치된 앱이 목록에 나온다) */
  function nativeShare(res) {
    const data = { title: '정밀 성향 검사 결과: ' + res.code, text: shareText(res), url: shareUrl(res.code) };
    if (navigator.share) {
      return navigator.share(data).then(() => 'shared', (e) => (e && e.name === 'AbortError' ? 'cancel' : Promise.reject(e)));
    }
    return copyText(data.text + '\n' + data.url).then(() => 'copied');
  }

  function loadKakao() {
    return new Promise((resolve, reject) => {
      if (window.Kakao && window.Kakao.isInitialized && window.Kakao.isInitialized()) return resolve(window.Kakao);
      const s = document.createElement('script');
      s.src = KAKAO_SDK; s.crossOrigin = 'anonymous';
      s.onload = () => { try { if (!window.Kakao.isInitialized()) window.Kakao.init(cfg.kakaoJsKey); resolve(window.Kakao); } catch (e) { reject(e); } };
      s.onerror = () => reject(new Error('Kakao SDK load failed'));
      document.head.append(s);
    });
  }

  /** 카카오톡 공유. 키가 없거나 실패하면 기기 공유창/링크 복사로 대신한다. */
  function kakaoShare(res) {
    const t = TYPES[res.code];
    const url = shareUrl(res.code);
    if (!cfg.kakaoJsKey) {
      return nativeShare(res).then((r) => (r === 'copied' ? 'copied-kakao' : r));
    }
    const send = (K) => {
      const img = new URL('assets/banner-night.jpg', baseUrl()).href;
      K.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: '나의 성향은 ' + res.code + ' · ' + t.name,
          description: res.dims.map((d) => d.letter + ' ' + pctMine(d) + '%').join(' · ') + ' — 나도 검사해 보기',
          imageUrl: img,
          imageWidth: 1600, imageHeight: 900,
          link: { mobileWebUrl: url, webUrl: url }
        },
        buttons: [{ title: '나도 검사하기', link: { mobileWebUrl: url, webUrl: url } }]
      });
      return 'kakao';
    };
    const fallback = () => nativeShare(res).then((r) => (r === 'copied' ? 'copied-kakao' : r));
    // SDK 가 미리 불러와져 있으면 클릭 직후 바로 호출한다 (팝업 차단/딥링크 차단 방지)
    if (window.Kakao && window.Kakao.isInitialized && window.Kakao.isInitialized()) {
      try { return Promise.resolve(send(window.Kakao)); } catch (e) { return fallback(); }
    }
    return loadKakao().then(send).catch(fallback);
  }
  function preloadKakao() { if (cfg.kakaoJsKey) loadKakao().catch(() => {}); }

  function copyLink(res) { return copyText(shareUrl(res.code)); }
  function copySummary(res) { return copyText(shareText(res) + '\n' + shareUrl(res.code)); }

  /** 주소의 ?t=XXXX 에서 유형 코드를 읽는다 (잘못된 값은 무시) */
  function sharedType() {
    try {
      const v = (new URLSearchParams(location.search).get('t') || '').toUpperCase();
      return /^[EI][SN][TF][JP]$/.test(v) && TYPES[v] ? v : null;
    } catch (e) { return null; }
  }

  window.Share = { shareUrl: shareUrl, shareText: shareText, nativeShare: nativeShare, kakaoShare: kakaoShare, copyLink: copyLink, preloadKakao: preloadKakao, copySummary: copySummary, sharedType: sharedType, canNativeShare: () => !!navigator.share };
})();

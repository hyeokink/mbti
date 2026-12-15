# 정밀 성향 검사 (Precision Type Indicator)

기존 MBTI 16유형 체계는 유지하되, 측정 방식을 **연속 척도 + 적응형 추가 문항 + 응답 신뢰도 검증**으로 바꾼 설문 시스템입니다.
서버 없이 브라우저에서만 동작하는 정적 사이트라서 GitHub Pages로 바로 배포할 수 있습니다.

> 공식 MBTI®(The Myers-Briggs Company / MBTI Trust)가 아닌 독립 검사이며, 문항은 모두 새로 작성했습니다. 연구·참고용입니다.

## 특징

- **연속 척도**: 5단계 응답 → 축별 −2~+2 점수 → "E 62%, I 38%"처럼 정도까지 표시
- **패싯 분석**: 축마다 4개 세부 영역(예: 외향 = 사교성·주도성·표현성·에너지 충전)을 따로 측정
- **적응형**: 핵심 54문항 후, 방향 확신도 90% 미만인 축에만 4문항씩 추가 (최대 70문항)
- **유형 확률**: 단정하지 않고 상위 3개 유형의 가능성을 함께 보여 줌
- **신뢰도 점검**: 주의 문항, 사회적 바람직성, 동일 응답 반복, 응답 속도, 무조건 동의 경향
- **데이터 내보내기**: 응답 JSON을 받아 `tools/analyze.js`로 신뢰도(Cronbach α 등) 분석

자세한 원리와 한계는 [docs/METHODOLOGY.md](docs/METHODOLOGY.md) 를 보세요.

## 폴더 구조

```
precision-mbti/
├── index.html              # 진입 페이지
├── assets/                 # 인트로 배너 이미지 (banner-night.jpg / banner-day.jpg)
├── css/style.css
├── js/
│   ├── bank.js             # 문항 은행 (64문항 + 타당성 6문항)
│   ├── scoring.js          # 채점·적응형·타당성 엔진 (브라우저/Node 공용)
│   ├── types.js            # 16유형 설명
│   └── app.js              # 화면/흐름
├── tests/run.js            # 단위 테스트 (외부 패키지 불필요)
├── tools/
│   ├── simulate.js         # 가상 응답자 시뮬레이션 (논리 점검용)
│   └── analyze.js          # 수집한 JSON으로 신뢰도 분석
├── docs/METHODOLOGY.md     # 설계 방법론, 한계, 검증 로드맵
├── .github/workflows/test.yml   # push 시 테스트 자동 실행
└── .nojekyll
```

## 실행

```bash
# 로컬에서 열기 (둘 중 아무거나)
python3 -m http.server 8000      # → http://localhost:8000
# 또는 index.html 을 브라우저로 직접 열기

# 테스트 / 시뮬레이션
node tests/run.js
node tools/simulate.js 6000 0.9

# 수집한 결과 분석
node tools/analyze.js ./collected
```

## GitHub Pages 배포

1. 저장소에 푸시
2. **Settings → Pages → Build and deployment → Deploy from a branch**
3. Branch: `main`, Folder: `/ (root)` 선택 후 저장
4. 몇 분 뒤 `https://<계정>.github.io/<저장소>/` 에서 확인

## 테스트 데이터 모으는 법

1. 지인 등 최소 100명에게 링크를 공유
2. 각자 결과 화면의 **결과 JSON 내려받기** 로 파일 전달 (이름 등 개인정보는 포함되지 않음)
3. 한 폴더에 모아 `node tools/analyze.js <폴더>` 실행
4. α가 낮은 축·문항은 `js/bank.js` 에서 교체

## 문항 수정 시 규칙 (`js/bank.js`)

- 패싯마다 문항 4개를 **[+, −, +, −]** 순서로 유지 (역문항 균형, 핵심/추가 구분이 이 순서에 의존)
- 문항을 고친 뒤에는 `node tests/run.js` 로 구조 테스트 확인

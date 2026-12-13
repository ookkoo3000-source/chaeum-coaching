# 와와학습코칭 상담센터 (chaeum-coaching 레포)

(주)동화세상에듀코 **와와학습코칭센터** 프로그램의 상담·수강신청 안내 파트너 랜딩. wawacenter.com / wawaedu.kr 벤치마킹.

- 라이브: https://wawa.primeadmit.co.kr
- 배포: GitHub Pages (`git push origin main` → 자동)
- 멀티페이지: index / program / system / subjects / ai-class / about / price / centers / visit / reviews / faq / apply / blog
- 공통 자산: assets/style.css, assets/site.js, assets/img/ (와와 공식 로고·사진 다운로드 커밋)
- 상담폼: 구글 Apps Script 웹 앱 "와와 상담 접수 (wawa.primeadmit 신청서)"(ookkoo3000@gmail.com 소유) → 시트 "와와 상담 신청 접수" 기록 + ookkoo12@naver.com 메일. 실패하거나 12초 안에 답이 없으면 FormSubmit으로 다시 보냄 (assets/site.js)
- 신청서: apply.html(전체), index.html·price.html(빠른 상담 3칸). form[data-lead]면 같은 전송 코드를 씀
- 2026-12-13 추가 페이지: price / system / subjects / ai-class / about (system·subjects·ai-class·about은 wawacenter-site 04557fd에서 이식, 이식 페이지 스타일은 style.css 끝의 .xp)
- 대표전화: 010-3131-5305

## DNS (가비아 primeadmit.co.kr 존)
`CNAME  wawa  →  ookkoo3000-source.github.io.`  (구 chaeum 레코드는 wawa로 변경)

/* 휴대폰 언어가 한국어면 한국어, 그 밖에는 영어. 방문자가 직접 고른 언어만 기억한다(브랜드 홈, pagemoor와 함께 쓰는 값) */
{ let saved = null; try { saved = localStorage.getItem('om-lang-choice'); } catch (e) {}
  document.documentElement.lang = saved || (/^ko/i.test(navigator.language || '') ? 'ko' : 'en'); }

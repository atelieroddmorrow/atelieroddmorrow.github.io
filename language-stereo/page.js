{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.fade-in').forEach(e => io.observe(e));

  /* 언어: 처음 값은 lang.js가 정한다 */
  const root = document.documentElement, KO = () => root.lang === 'ko', t = (en, ko) => KO() ? ko : en;
  $$('[data-ko]').forEach(e => e.dataset.en = e.getAttribute('aria-label'));
  const setLang = l => {
    root.lang = l;
    document.title = t('language stereo: listen and speak English', '랭기지 스테레오: 듣고 말하는 영어');
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === l));
    $$('[data-ko]').forEach(e => e.setAttribute('aria-label', KO() ? e.dataset.ko : e.dataset.en));
  };

  /* 소리: 한 번에 하나만 난다 */
  const au = new Audio(); let cur = null, rate = 1, onend = null;
  const stop = () => { au.pause(); cur?.classList.remove('on'); cur = null; $('.tape').classList.remove('on'); $$('#wave i').forEach(i => i.classList.remove('d')); onend = null; };
  const play = (name, btn, then) => {
    const same = cur === btn; stop(); if (same) return;
    cur = btn; btn?.classList.add('on'); onend = then || null;
    au.src = 'a/' + name + '.mp3'; au.preservesPitch = true; au.playbackRate = btn?.closest('.stage') ? rate : 1;
    if (name === 'water') $('.tape').classList.add('on');
    au.play().catch(stop); tick();
  };
  au.onended = () => { const f = onend; stop(); f?.(); };
  $$('.pb').forEach(b => b.addEventListener('click', () => play(b.dataset.a, b)));
  $$('[data-r]').forEach(b => b.addEventListener('click', () => { rate = +b.dataset.r; $$('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (cur?.closest('.stage')) au.playbackRate = rate; }));

  /* 억양 막대: 끝의 coffee?에서 올라간다 */
  const H = [34, 30, 40, 38, 34, 42, 36, 44, 40, 48, 44, 42, 58, 54, 60, 52, 66, 74, 70, 84, 92, 98, 110, 118];
  $('#wave').innerHTML = H.map(h => `<i style="height:${h}px"></i>`).join('');
  const bars = $$('#wave i');
  const tick = () => { if (!cur) return; if (cur.closest('.fc')?.querySelector('#wave') && au.duration) { const n = au.currentTime / au.duration * bars.length; bars.forEach((b, i) => b.classList.toggle('d', i < n)); } requestAnimationFrame(tick); };

  /* 눈동자가 손가락과 마우스를 따라본다 */
  const st = $('.stage .tw'), pu = $$('.pu', st);
  const look = e => { const r = st.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 220) * 62; pu.forEach(p => p.style.transform = `translate(${x / d * k}px,${y / d * k}px)`); };
  if (!calm) { addEventListener('pointermove', look, { passive: true }); addEventListener('pointerdown', look, { passive: true }); }

  /* 단어 일치율 */
  const G = [['That works <b>to</b> me.', 75, ['heard “to” instead of “for”', 'for가 to로 인식되었습니다']], ['That works for me.', 100, ['every word matches', '모든 단어가 일치합니다']]];
  let gi = 1;
  const gauge = i => { gi = i; const [w, v, m] = G[i]; $('#ndl').style.transform = `rotate(${-65 + v * 1.3}deg)`; $('#gt').innerHTML = `<span class="en">${w}</span><br><span class="ko">${v}% · ${t(...m)}</span>`; $$('[data-g]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.g === i)); };
  $$('[data-g]').forEach(b => b.addEventListener('click', () => gauge(+b.dataset.g))); gauge(1);

  /* 상황 대화 */
  const T = { cafe: ['Hot or iced?', '따뜻하게요, 차갑게요?', 'Iced, with light ice.', '아이스, 얼음 적게'],
    clinic: ['Have you been here before?', '전에 오신 적 있으세요?', 'No, this is my first time.', '아니다, 처음이다'],
    job: ['When could you start?', '언제부터 일할 수 있으세요?', 'I could start in about a month.', '한 달쯤 뒤'] };
  const talk = k => { const d = T[k]; $('#talk').innerHTML = `<div class="bub">${d[0]}<small>${d[1]}</small></div><div class="bub me">${d[2]}<small>${d[3]}</small></div>`; $$('[data-s]').forEach(x => x.setAttribute('aria-pressed', x.dataset.s === k)); };
  $$('[data-s]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.s; talk(k); play(k, b, () => play(k + '2', b)); })); talk('cafe');

  /* 듣기평가 */
  let heard = false; $('[data-a=water]').addEventListener('click', () => heard = true);
  $$('[data-q]').forEach(b => b.addEventListener('click', () => { const ok = b.dataset.q === '1';
    if (!heard) { $('#qr').textContent = t('Press play first.', '먼저 재생 버튼을 눌러 주세요.'); return; }
    b.classList.add(ok ? 'ok' : 'no'); $('#qr').textContent = ok ? t('Correct.\nIt answers “Would you like some water?”', '정답입니다.\n“Would you like some water?”에 알맞은 대답입니다.') : t('Listen once more.', '다시 한번 들어 보세요.'); }));

  setLang(root.lang); gauge(gi);
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    setLang(b.dataset.set); gauge(gi); $('#qr').textContent = '';
    try { localStorage.setItem('om-lang-choice', b.dataset.set); } catch (e) {}
  }));
}

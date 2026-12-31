// 공유용 초안 페이지를 만든다. 실행: python3 build.py && node preview.js  → 초안.html
// 실제 문제와 회원 이름이 새어 나가지 않도록, 예시 장면만 미리 그려서 넣는다.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const at = f => path.join(__dirname, f);
(async () => {
  const faces = JSON.parse(fs.readFileSync(at('src/faces/faces.json'))).filter(f => f.sample).map(f => [f.name, 'data:image/jpeg;base64,' + fs.readFileSync(at('src/faces/' + f.file)).toString('base64')]);
  const local = fs.existsSync(at('local/행사.json')) ? JSON.parse(fs.readFileSync(at('local/행사.json'))).event : '우당탕 오락관';
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + at('오락관.html'));
  const out = await p.evaluate(([faces, event]) => {
    for (const [n, u] of faces) FACES[n] = u;
    const f1 = faces[0][0];
    PRESET.event = event; S = fresh();
    const R = { b: ['하늘', '바다', '구름', '노을', '별님', '바람', '여름', '새벽', '한낮', '초원'], w: ['가을', '단풍', '첫눈', '겨울', '봄비', '햇살', '달님', '은하', '이슬', '호수'] };
    S.roster = R; const cover = (S.screen = 'title', stageHTML());
    const still = (h, clock, pct) => h.replace(/<span class="clock"><\/span>/, `<span class="clock">${clock}</span>`).replace('<div class="bar"></div>', `<div class="bar" style="width:${pct}%"></div>`);
    const sc = (id, o, clock = '0:42', pct = 50) => { S.screen = 'game'; S.g = { id, kind: GAMES[id].kind, first: 'b', raw: { b: 0, w: 0 }, turn: 0, round: 0, got: ['', '', ''], skip: [], pass: 2, type: id, shown: true, ...o }; return still(stageHTML(), clock, pct); };
    const rules = id => ['규칙', sc(id, { phase: 'intro' })], end = (id, b, w) => ['결과', sc(id, { phase: 'result', raw: { b, w } })];
    const draw = (shown, r) => { S.screen = 'draw'; S.names = [...R.b, ...R.w].join('\n'); S.order = R.b.flatMap((n, i) => [{ n, t: 'b' }, { n: R.w[i], t: 'w' }]); S.shown = shown; rev = r; const h = stageHTML(); rev = null; return h; };
    const g = (id, when, info, scenes, start = 1) => ({ id, title: GAMES[id]?.title || '팀 뽑기', when, info, scenes, start });
    S.reps = { pair: { b: ['하늘'], w: ['가을'] }, unison: { b: ['바다', '구름', '노을', '별님'], w: ['단풍', '첫눈', '겨울', '봄비'] }, face: { b: ['바람'], w: ['햇살'] }, mime: { b: ['여름', '새벽', '한낮', '초원'], w: ['달님', '은하', '이슬', '호수'] }, bean: { b: ['하늘', '바다'], w: ['가을', '단풍'] }, racket: { b: ['구름'], w: ['첫눈'] } };
    const best = (id, b, w) => ['결과', sc(id, { phase: 'result', raw: { b, w } })];
    const board = (S.screen = 'reps', stageHTML());
    const games = [
      g('draw', '19:30, 5분', [['방식', '이름을 한 명씩 공개하며 청팀과 백팀으로 나눔'], ['특징', '인원과 남녀 수를 자동으로 맞춤']], [['두근두근', draw(5, { n: '하늘', t: 'b', spin: true })], ['공개', draw(5, { n: '하늘', t: 'b' })], ['팀 명단', draw(20)]], 0),
      { ...g('reps', '19:35, 5분', [['방식', '게임마다 나갈 대표를 팀끼리 상의해서 정하기'], ['원칙', '모두 한 번 이상, 많아야 두 번'], ['자리', '팀당 13자리']], [['출전표', board]], 0), title: '대표 정하기' },
      g('pair', '19:40, 5분', [['대표', '팀당 <b>1명</b>'], ['방식', '앞 두 글자를 보고 뒤 두 글자를 바로 외치기'], ['승부', '90초 동안 많이 맞힌 팀']], [rules('pair'), ['진행', sc('pair', { phase: 'play', word: '역지사지', prev: '조코비치' })], end('pair', 17, 14)]),
      g('unison', '19:45, 10분', [['대표', '팀당 <b>4명</b>'], ['방식', '대표가 네 글자를 한 글자씩 동시에 외치면 나머지 팀원이 자리에 앉아 맞히기'], ['승부', '60초씩 두 번, 맞힌 개수']], [rules('unison'), ['준비', sc('unison', { phase: 'ready' })], ['진행', sc('unison', { phase: 'play', word: '테니스장' })], end('unison', 8, 11)], 2),
      g('face', '19:55, 10분', [['대표', '팀당 <b>1명</b>, 1 대 1'], ['방식', '사진을 보고 이름 먼저 외치기'], ['승부', '10문제, 먼저 맞히면 1점']], [rules('face'), ['진행', sc('face', { phase: 'q', item: { a: f1 } })], ['정답', sc('face', { phase: 'a', item: { a: f1 }, who: 'w', raw: { b: 0, w: 1 } })], end('face', 6, 4)]),
      g('mime', '20:05, 15분', [['대표', '팀당 <b>4명</b>'], ['방식', '한 줄로 서서 몸짓으로만 전달, 마지막 사람이 맞히기'], ['승부', '2분씩 두 번, 맞힌 개수']], [rules('mime'), ['진행', sc('mime', { phase: 'play', word: '권투' }, '1:58', 98)], ['5초 뒤', sc('mime', { phase: 'play', word: '권투', shown: false }, '1:53', 94)], end('mime', 7, 7)]),
      g('bean', '20:25, 10분', [['대표', '팀당 <b>2명</b>, 릴레이'], ['방식', '젓가락으로 콩을 옆 그릇에 옮기기, 30초에 교대'], ['승부', '60초씩 3판 2선승'], ['준비물', '콩 60개, 젓가락 2벌, 그릇 4개']], [rules('bean'), ['1번 주자', sc('bean', { phase: 'tplay' }, '42', 70)], ['교대', sc('bean', { phase: 'tplay', half: true }, '29', 48)], ['개수 공개', sc('bean', { phase: 'tshow', gb: 12, gw: 15, win: 'w', raw: { b: 0, w: 1 } })], best('bean', 2, 1)]),
      g('song', '20:35, 10분', [['참여', '<b>전원</b>'], ['방식', '전주를 듣고 아는 사람이 손 들기'], ['승부', '8곡, 제목을 맞힌 팀이 1점'], ['준비물', '블루투스 스피커']], [rules('song'), ['진행', sc('song', { phase: 'q', item: { a: '벚꽃 엔딩', by: '버스커 버스커' }, open: 0 })], ['정답', sc('song', { phase: 'a', item: { a: '벚꽃 엔딩', by: '버스커 버스커' }, who: 'b', raw: { b: 1, w: 0 } })], end('song', 3, 5)]),
      g('racket', '20:45, 5분', [['대표', '팀당 <b>1명</b>, 1 대 1'], ['방식', '라켓으로 공을 제기 차듯 튕기기, 떨어뜨리면 거기까지'], ['승부', '30초씩 3판 2선승. <b>배점 2배</b>'], ['준비물', '테니스 라켓 2자루, 테니스공 2개']], [rules('racket'), ['진행', sc('racket', { phase: 'tplay' }, '18', 60)], ['횟수 공개', sc('racket', { phase: 'tshow', gb: 31, gw: 24, win: 'b', raw: { b: 1, w: 0 } })], best('racket', 1, 2)])
    ];
    return { cover, games };
  }, [faces, local]);
  await b.close();
  const js = x => JSON.stringify(x).replace(/</g, '\\u003c'), css = fs.readFileSync(at('오락관.html'), 'utf8').match(/<style id="css">([\s\S]*?)<\/style>/)[1];
  const day = out.games.map(g => [g.when.split(',')[0], g.title, g.id]); day.splice(6, 0, ['20:20', '쉬는 시간', '']); day.push(['20:50', '최종 발표와 시상', '']);
  let h = fs.readFileSync(at('src/preview.html'), 'utf8');
  for (const [k, v] of [['/*CSS*/', css], ['%TITLE%', local], ['/*SCENES*/[]', js(out.games)], ['/*DAY*/[]', js(day)], ["/*COVER*/''", js(out.cover)]]) h = h.replace(k, () => v);
  fs.writeFileSync(at('초안.html'), h); console.log('완료: 초안.html', Math.round(h.length / 1024), 'KB');
})();

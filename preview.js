// 공유용 초안 페이지를 만든다. 실행: python3 build.py && node preview.js  → 초안.html
// 실제 문제와 회원 이름이 새어 나가지 않도록, 예시 장면만 미리 그려서 넣는다.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const at = f => path.join(__dirname, f);
(async () => {
  const faces = JSON.parse(fs.readFileSync(at('src/faces/faces.json'))).filter(f => f.sample).map(f => [f.name, 'data:image/jpeg;base64,' + fs.readFileSync(at('src/faces/' + f.file)).toString('base64')]);
  const web = process.argv[2] === 'web'; // 인터넷 공개용: 행사 이름을 넣지 않고 docs/index.html로 저장
  const local = web ? '테니스 야유회' : fs.existsSync(at('local/행사.json')) ? JSON.parse(fs.readFileSync(at('local/행사.json'))).event : '우당탕 오락관';
  const logo = web || !fs.existsSync(at('local/행사.json')) ? undefined : JSON.parse(fs.readFileSync(at('local/행사.json'))).logo; // 로고에는 모임 이름이 있어 공개용에는 넣지 않는다
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + at('오락관.html'));
  const out = await p.evaluate(([faces, event, logo]) => {
    for (const [n, u] of faces) FACES[n] = u;
    const f1 = faces[0][0];
    PRESET.event = event; PRESET.logo = logo; S = fresh();
    const R = { b: ['하늘', '바다', '구름', '노을', '별님', '바람', '여름', '새벽', '한낮', '초원'], w: ['가을', '단풍', '첫눈', '겨울', '봄비', '햇살', '달님', '은하', '이슬', '호수'] };
    S.roster = R; const cover = (S.screen = 'title', stageHTML());
    const still = (h, clock, pct) => h.replace(/<span class="clock"><\/span>/, `<span class="clock">${clock}</span>`).replace('<div class="bar"></div>', `<div class="bar" style="width:${pct}%"></div>`);
    const sc = (id, o, clock = '0:42', pct = 50) => { S.screen = 'game'; S.g = { id, kind: GAMES[id].kind, first: 'b', raw: { b: 0, w: 0 }, turn: 0, round: 0, got: ['', '', ''], skip: [], pass: 2, type: id, shown: true, ...o }; return still(stageHTML(), clock, pct); };
    const rules = id => ['규칙', sc(id, { phase: 'intro' })], end = (id, b, w) => ['결과', sc(id, { phase: 'result', raw: { b, w } })];
    const draw = (shown, r) => { S.screen = 'draw'; S.names = [...R.b, ...R.w].join('\n'); S.order = R.b.flatMap((n, i) => [{ n, t: 'b' }, { n: R.w[i], t: 'w' }]); S.shown = shown; rev = r; const h = stageHTML(); rev = null; return h; };
    const g = (id, when, info, scenes, start = 0) => ({ id, title: GAMES[id]?.title || '팀 뽑기', when, info, scenes, start });
    S.reps = { pair: { b: ['하늘'], w: ['가을'] }, unison: { b: ['바다', '구름', '노을', '별님'], w: ['단풍', '첫눈', '겨울', '봄비'] }, face: { b: ['바람'], w: ['햇살'] }, mime: { b: ['여름', '새벽', '한낮', '초원'], w: ['달님', '은하', '이슬', '호수'] }, bean: { b: ['하늘', '바다'], w: ['가을', '단풍'] }, racket: { b: ['구름'], w: ['첫눈'] } };
    const best = (id, b, w) => ['결과', sc(id, { phase: 'result', raw: { b, w } })];
    const pick = (id, ask) => ['대표 뽑기', sc(id, { phase: 'pick', ask })], keep = S.reps; S.reps = {};
    const asks = Object.fromEntries(ON.filter(k => GAMES[k].need).map(k => [k, pick(k, GAMES[k].ask[0])])); S.reps = keep;
    const games = [
      g('draw', '약 5분', [['방식', '이름을 한 명씩 공개하며 오렌지팀과 그린팀으로 나눔'], ['특징', '인원과 남녀 수를 자동으로 맞춤']], [['두근두근', draw(5, { n: '하늘', t: 'b', spin: true })], ['공개', draw(5, { n: '하늘', t: 'b' })], ['팀 명단', draw(20)]], 0),
      g('pair', '약 5분', [['대표', '팀당 <b>1명</b>'], ['방식', '앞이나 뒤 두 글자를 보고 나머지 두 글자 외치기. 어느 쪽이 나올지는 무작위'], ['승부', '2분 동안 최대 40문제, 맞힌 개수. 틀리면 바로 다음 문제']], [asks.pair, rules('pair'), ['앞이 나오면', sc('pair', { phase: 'play', word: '역지사지' })], ['뒤가 나오면', sc('pair', { phase: 'play', word: '동분서주', back: true, prev: '역지사지', hit: true })], end('pair', 17, 14)]),
      g('unison', '약 10분', [['대표', '팀당 <b>4명</b>'], ['방식', '대표가 네 글자를 한 글자씩 동시에 외치면 나머지 팀원이 자리에 앉아 맞히기'], ['승부', '60초씩 두 번, 맞힌 개수']], [asks.unison, rules('unison'), ['준비', sc('unison', { phase: 'ready' })], ['진행', sc('unison', { phase: 'play', word: '테니스장' })], end('unison', 8, 11)], 0),
      g('face', '약 10분', [['대표', '팀당 <b>1명</b>'], ['방식', '가위바위보에서 이긴 팀이 한국 인물과 해외 인물 중 고르고, 한 명씩 사진을 보고 이름 외치기'], ['승부', '90초 동안 많이 맞힌 팀. 틀리면 바로 다음 사진']], [asks.face, rules('face'), ['분야 고르기', sc('face', { phase: 'choose' })], ['진행', sc('face', { phase: 'play', word: f1, cat1: 'world' })], ['다음 사진', sc('face', { phase: 'play', word: faces[1][0], prev: f1, hit: true, cat1: 'world', got: ['', '', '', ''] })], end('face', 16, 14)]),
      g('mime', '약 15분', [['대표', '팀당 <b>4명</b>'], ['방식', '한 줄로 서서 몸짓으로만 전달, 마지막 사람이 맞히기'], ['승부', '2분씩 두 번, 맞힌 개수']], [asks.mime, rules('mime'), ['진행', sc('mime', { phase: 'play', word: '권투' }, '1:58', 98)], ['5초 뒤', sc('mime', { phase: 'play', word: '권투', shown: false }, '1:53', 94)], end('mime', 7, 7)]),
      g('bean', '약 10분', [['대표', '팀당 <b>2명</b>'], ['방식', '접시 3개. 첫 사람은 1번에서 2번으로, 둘째 사람은 2번에서 3번으로 콩 옮기기'], ['승부', '60초 뒤 3번 접시의 콩, 3판 2선승'], ['준비물', '콩 60개, 젓가락 4벌, 접시 6개']], [asks.bean, rules('bean'), ['진행', sc('bean', { phase: 'tplay' }, '42', 70)], ['개수 공개', sc('bean', { phase: 'tshow', gb: 12, gw: 15, win: 'w', raw: { b: 0, w: 1 } })], best('bean', 2, 1)]),
      g('song', '약 10분', [['참여', '<b>전원</b>'], ['방식', '전주를 듣고 아는 사람이 손 들기'], ['승부', '8곡, 제목을 맞힌 팀이 1점'], ['준비물', '블루투스 스피커']], [rules('song'), ['진행', sc('song', { phase: 'q', item: { a: '벚꽃 엔딩', by: '버스커 버스커' }, open: 0 })], ['정답', sc('song', { phase: 'a', item: { a: '벚꽃 엔딩', by: '버스커 버스커' }, who: 'b', raw: { b: 1, w: 0 } })], end('song', 3, 5)]),
      g('racket', '약 5분', [['대표', '팀당 <b>1명</b>, 한 명씩 차례로'], ['방식', '라켓으로 공을 제기 차듯 튕기기. 왼손으로(왼손잡이는 오른손), 공은 눈높이보다 높게. 떨어뜨리면 거기까지'], ['승부', '30초씩 3판 2선승. <b>배점 2배</b>'], ['준비물', '테니스 라켓 2자루, 테니스공 2개']], [asks.racket, rules('racket'), ['진행', sc('racket', { phase: 'tplay' }, '18', 60)], ['횟수 공개', sc('racket', { phase: 'tshow', gb: 31, gw: 24, win: 'b', raw: { b: 1, w: 0 } })], best('racket', 1, 2)])
    ];
    return { cover, games };
  }, [faces, local, logo]);
  await b.close();
  const js = x => JSON.stringify(x).replace(/</g, '\\u003c'), css = fs.readFileSync(at('오락관.html'), 'utf8').match(/<style id="css">([\s\S]*?)<\/style>/)[1];
  const day = out.games.map(g => [g.when, g.title, g.id]); day.splice(5, 0, ['약 5분', '쉬는 시간', '']); day.push(['약 5분', '최종 발표와 시상', '']);
  let h = fs.readFileSync(at('src/preview.html'), 'utf8');
  for (const [k, v] of [['/*CSS*/', css], ['/*SHOW*/', fs.readFileSync(at('src/show.js'), 'utf8')], ['/*PLAY*/', web ? '<a class="play" href="play.html">진행용 열기</a>' : ''], ['%TITLE%', local], ['/*SCENES*/[]', js(out.games)], ['/*DAY*/[]', js(day)], ["/*COVER*/''", js(out.cover)]]) h = h.replace(k, () => v);
  const file = web ? 'docs/index.html' : '초안.html';
  fs.writeFileSync(at(file), web ? h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">') : h); console.log('완료: ' + file, Math.round(h.length / 1024), 'KB');
})();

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
    const [f1, f2] = faces.map(x => x[0]);
    PRESET.event = event; S = fresh();
    const R = { b: ['하늘', '바다', '구름', '노을', '별님', '바람', '여름', '새벽', '한낮', '초원'], w: ['가을', '단풍', '첫눈', '겨울', '봄비', '햇살', '달님', '은하', '이슬', '호수'] };
    S.roster = R; const cover = (S.screen = 'title', stageHTML());
    const still = (h, clock, pct) => h.replace(/<span class="clock"><\/span>/, `<span class="clock">${clock}</span>`).replace('<div class="bar"></div>', `<div class="bar" style="width:${pct}%"></div>`);
    const sc = (id, o, clock = '0:42', pct = 50) => { S.screen = 'game'; S.g = { id, kind: GAMES[id].kind, first: 'b', raw: { b: 0, w: 0 }, turn: 0, round: 0, got: ['', '', ''], skip: [], pass: 2, type: id, shown: true, ...o }; return still(stageHTML(), clock, pct); };
    const rules = id => ['규칙', sc(id, { phase: 'intro' })], end = (id, b, w) => ['결과', sc(id, { phase: 'result', raw: { b, w } })];
    const draw = (shown, r) => { S.screen = 'draw'; S.names = [...R.b, ...R.w].join('\n'); S.order = R.b.flatMap((n, i) => [{ n, t: 'b' }, { n: R.w[i], t: 'w' }]); S.shown = shown; rev = r; const h = stageHTML(); rev = null; return h; };
    const g = (id, when, info, scenes, start = 1) => ({ id, title: GAMES[id]?.title || '팀 뽑기', when, info, scenes, start });
    const games = [
      g('draw', '19:30, 10분', [['방식', '이름을 한 명씩 공개하며 청팀과 백팀으로 나눔'], ['특징', '인원과 남녀 수를 자동으로 맞춤']], [['두근두근', draw(5, { n: '하늘', t: 'b', spin: true })], ['공개', draw(5, { n: '하늘', t: 'b' })], ['팀 명단', draw(20)]], 0),
      g('pair', '19:40, 10분', [['참여', '팀 전원이 한 줄로'], ['방식', '앞 두 글자를 보고 뒤 두 글자를 바로 외치기'], ['승부', '90초 동안 많이 맞힌 팀']], [rules('pair'), ['진행', sc('pair', { phase: 'play', word: '역지사지', prev: '조코비치' })], end('pair', 17, 14)]),
      g('unison', '19:50, 10분', [['참여', '4명이 외치고 나머지가 맞히기'], ['방식', '네 글자를 한 글자씩 동시에 외치기'], ['승부', '60초씩 팀당 두 번, 맞힌 개수']], [rules('unison'), ['진행', sc('unison', { phase: 'play', word: '테니스장' })], end('unison', 8, 11)]),
      g('face', '20:00, 15분', [['참여', '한 명씩 나와 1 대 1, 전원 한 번씩'], ['방식', '사진을 보고 이름 먼저 외치기'], ['승부', '10판, 이긴 사람 팀이 1점']], [rules('face'), ['진행', sc('face', { phase: 'q', item: { a: f1 } })], ['정답', sc('face', { phase: 'a', item: { a: f1 }, who: 'w', raw: { b: 0, w: 1 } })], end('face', 6, 4)]),
      g('cup', '20:15, 5분', [['참여', '전원 동시'], ['방식', '한 팀은 세우고 한 팀은 엎기, 30초'], ['승부', '3판, 더 많이 남은 팀이 1점'], ['준비물', '종이컵 40개']], [rules('cup'), ['진행', sc('cup', { phase: 'tplay' }, '17', 57)], ['개수 공개', sc('cup', { phase: 'tshow', gb: 23, gw: 17, win: 'b', raw: { b: 1, w: 0 } })]]),
      g('mime', '20:30, 20분', [['참여', '팀당 두 조, 전원 한 번씩'], ['방식', '한 줄로 서서 몸짓으로만 전달'], ['승부', '2분 30초씩, 맞힌 개수']], [rules('mime'), ['진행', sc('mime', { phase: 'play', word: '권투' }, '1:58', 79)], ['5초 뒤', sc('mime', { phase: 'play', word: '권투', shown: false }, '1:53', 75)], end('mime', 7, 7)]),
      g('bomb', '20:50, 10분', [['참여', '청백이 번갈아 둥글게, 전원'], ['방식', '주제에 맞는 답을 말하고 공 넘기기'], ['승부', '5판, 터뜨린 쪽의 상대 팀이 1점'], ['준비물', '말랑한 공 1개']], [rules('bomb'), ['진행', sc('bomb', { phase: 'burning', q: '편의점에서 파는 것' })], ['폭발', sc('bomb', { phase: 'boom' })], end('bomb', 2, 3)]),
      g('bean', '21:00, 10분', [['참여', '팀당 3명, 1 대 1'], ['방식', '젓가락으로 콩을 옆 그릇에 옮기기, 60초'], ['승부', '3명이 옮긴 콩의 합'], ['준비물', '콩 60개, 젓가락 2벌, 그릇 4개']], [rules('bean'), ['진행', sc('bean', { phase: 'tplay' }, '34', 57)], ['개수 공개', sc('bean', { phase: 'tshow', gb: 12, gw: 15, win: 'w', raw: { b: 12, w: 15 } })], end('bean', 38, 35)]),
      g('song', '21:10, 15분', [['참여', '전원'], ['방식', '앞부분만 듣고 팀 이름 먼저 외치기'], ['승부', '10곡, 제목을 맞힌 팀이 1점'], ['준비물', '스피커, 노래 틀 휴대폰']], [rules('song'), ['진행', sc('song', { phase: 'q', item: { a: '벚꽃 엔딩', by: '버스커 버스커' }, open: 0 })], ['정답', sc('song', { phase: 'a', item: { a: '벚꽃 엔딩', by: '버스커 버스커' }, who: 'b', raw: { b: 1, w: 0 } })], end('song', 4, 6)]),
      g('balloon', '21:25, 10분', [['참여', '3 대 3, 3점마다 교대'], ['방식', '파리채로 풍선을 쳐서 넘기기'], ['승부', '7점 먼저 내는 팀'], ['준비물', '파리채 6개, 풍선, 줄']], [rules('balloon'), ['진행', sc('balloon', { phase: 'rally', raw: { b: 3, w: 2 } })], end('balloon', 5, 7)]),
      g('mix', '21:35, 10분', [['참여', '팀 전원이 한 줄로'], ['방식', '두 글자, 초성, 인물 사진이 섞여 나옴'], ['승부', '2분 동안 많이 맞힌 팀, <b>배점 2배</b>']], [rules('mix'), ['두 글자', sc('mix', { phase: 'play', type: 'pair', word: '조코비치' }, '1:36', 80)], ['초성', sc('mix', { phase: 'play', type: 'cho', cat: '음식', word: '김밥', prev: '조코비치' }, '1:31', 76)], ['인물', sc('mix', { phase: 'play', type: 'face', word: f2 }, '1:27', 72)], end('mix', 21, 23)])
    ];
    return { cover, games };
  }, [faces, local]);
  await b.close();
  const js = x => JSON.stringify(x).replace(/</g, '\\u003c'), css = fs.readFileSync(at('오락관.html'), 'utf8').match(/<style id="css">([\s\S]*?)<\/style>/)[1];
  const day = out.games.map(g => [g.when.split(',')[0], g.title, g.id]); day.splice(5, 0, ['20:20', '쉬는 시간', '']); day.push(['21:45', '최종 발표와 시상', '']);
  let h = fs.readFileSync(at('src/preview.html'), 'utf8');
  for (const [k, v] of [['/*CSS*/', css], ['%TITLE%', local], ['/*SCENES*/[]', js(out.games)], ['/*DAY*/[]', js(day)], ["/*COVER*/''", js(out.cover)]]) h = h.replace(k, () => v);
  fs.writeFileSync(at('초안.html'), h); console.log('완료: 초안.html', Math.round(h.length / 1024), 'KB');
})();

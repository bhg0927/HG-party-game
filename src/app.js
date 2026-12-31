const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const T = { b: '청팀', w: '백팀' }, other = t => t === 'b' ? 'w' : 'b';
const KEY = 'orakgwan-v1';

const GAMES = {
  pair: { title: '앞 두 글자, 뒤 두 글자', kind: 'turn', sec: 120, turns: 2, pass: 0, quota: 40, need: 1, sample: '역지사지',
    ask: ['책을 가장 많이 읽을 것 같은 사람', '카톡 답장이 가장 빠른 사람', '학교 다닐 때 공부를 제일 잘했을 것 같은 사람', '말이 가장 빠른 사람'],
    rules: ['팀 대표 1명이 TV 앞에 서기', '앞이나 뒤 두 글자를 보고 나머지 두 글자 외치기', '2분 동안 최대 40문제! 틀리면 그 문제는 땡, 맞힌 개수가 점수'],
    script: '앞 두 글자가 나오면 뒤를, 뒤 두 글자가 나오면 앞을 말하면 됩니다. 역지? 사지! 서주? 동분! 언제 뒤집힐지는 저도 몰라요. 다른 답도 네 글자로 말이 되면 정답, 판단은 제가 합니다. 기회는 문제마다 한 번! 틀리면 바로 다음 문제로 넘어갑니다. 2분 동안 최대 40문제예요!', prep: '없음' },
  unison: { title: '이구동성', kind: 'turn', sec: 60, turns: 4, pass: 2, need: 4, sample: '테니스장',
    ask: ['목소리가 가장 큰 사람', '노래방에서 마이크를 안 놓을 것 같은 사람', '오늘 가장 신난 사람', '단체 사진에서 늘 가운데 있는 사람'],
    rules: ['대표 4명이 나와 네 글자를 한 글자씩 맡기', '하나 둘 셋! 동시에 외치기', '나머지 팀원은 자리에 앉아 TV를 등지고 맞히기'],
    script: '네 명이 동시에 한 글자씩 외칩니다. 나머지 팀원은 앉은 자리에서 TV를 등지고 맞혀 주세요. 돌아보면 무효!', prep: '없음' },
  face: { title: '이 사람 누구?', kind: 'turn', sec: 90, turns: 2, pass: 0, free: true, need: 1,
    ask: ['TV를 가장 많이 볼 것 같은 사람', '사람 이름을 가장 잘 외울 것 같은 사람', '유튜브를 하루 종일 볼 것 같은 사람', '퀴즈 프로그램에 나가면 잘할 것 같은 사람'],
    rules: ['대표끼리 가위바위보! 이긴 사람이 한국 인물과 해외 인물 중 고르기', '한 명씩 90초 동안 사진을 보고 이름 외치기', '틀리거나 모르면 바로 다음 사진, 많이 맞힌 팀이 승리'],
    script: '분명히 아는 얼굴인데 이름이 안 나올 겁니다. 두 분, 먼저 가위바위보부터! 팀원들은 알려 주면 안 됩니다!', prep: '없음' },
  mime: { title: '몸으로 말해요', kind: 'turn', sec: 120, turns: 4, pass: 1, need: 4, hide: 5, sample: '권투',
    ask: ['가장 뻔뻔한 사람', '표정이 가장 풍부한 사람', '춤을 제일 잘 출 것 같은 사람', '술자리에서 가장 재미있는 사람'],
    rules: ['대표 4명이 TV를 등지고 한 줄로 서기', '첫 사람만 5초 동안 보고, 몸짓으로 다음 사람에게', '마지막 사람이 정답 외치기! 소리 내면 무효'],
    script: '말하지 말고 몸으로만! 어깨를 두드리면 그때 돌아봐 주세요. 단어는 5초 뒤에 사라집니다.', prep: '한 줄로 설 공간' },
  bean: { title: '젓가락 콩 옮기기', kind: 'timed', sec: 60, rounds: 3, win: true, best: true, need: 2, unit: '개',
    ask: ['라면을 가장 맛있게 끓일 것 같은 사람', '집이 제일 깨끗할 것 같은 사람', '가장 꼼꼼한 사람', '손재주가 좋은 사람'],
    rules: ['첫 번째 사람: 1번 접시의 콩을 2번 접시로', '두 번째 사람: 2번 접시의 콩을 3번 접시로', '60초 뒤 3번 접시에 콩이 많은 팀이 승리, 3판 2선승'],
    script: '첫 번째 분은 1번에서 2번으로, 두 번째 분은 2번에서 3번으로! 두 분이 동시에 움직입니다! 60초 뒤 3번 접시에 들어간 콩만 셉니다. 손으로 잡은 콩은 무효예요. 3판 2선승입니다!', prep: '콩 60개, 나무젓가락 4벌, 접시 6개 (팀당 3개)' },
  song: { title: '전주 듣고 노래 맞히기', kind: 'quiz', rounds: 8, clip: 5,
    rules: ['대표 없이 전원 참여!', '노래 앞부분을 듣고 아는 사람이 손 들기', '먼저 든 사람이 제목을 맞히면 팀에 1점, 틀리면 상대 팀 기회'],
    script: '이번엔 전원 참여입니다! 제목을 알면 손부터 들어 주세요. 제가 지목한 분만 답할 수 있습니다. 맞힌 팀은 후렴 한 소절 불러 주시면 됩니다!', prep: '블루투스 스피커, 노래 파일 (없으면 휴대폰으로 재생)' },
  racket: { title: '라켓 공 튕기기', kind: 'timed', final: true, sec: 30, rounds: 3, win: true, best: true, need: 1, unit: '회',
    ask: ['테니스를 가장 잘 친다고 생각하는 사람', '승부욕이 가장 센 사람', '서브에 가장 자신 있는 사람', '오늘의 에이스라고 생각하는 사람'],
    rules: ['라켓으로 공을 제기 차듯 튕기기, 단 왼손으로! (왼손잡이는 오른손)', '30초 제한! 한 번 떨어뜨리면 거기까지만 인정', '많이 튕긴 사람이 1승, 3판 2선승'],
    script: '오늘의 마지막 게임, 배점은 두 배입니다! 라켓은 반대쪽 손으로 잡아 주세요. 왼손잡이는 오른손입니다! 횟수는 상대 팀이 큰 소리로 세고, 공은 눈높이까지만!', prep: '테니스 라켓 2자루, 테니스공 2개, 넓은 자리' },

  // 아래는 뺀 게임. 시간이 남을 때만 사회자 화면에서 꺼내 쓴다
  cup: { title: '종이컵 뒤집기', kind: 'timed', off: true, sec: 30, rounds: 3, win: true, unit: '개', per: 99,
    rules: ['바닥에 컵 40개, 절반은 세우고 절반은 엎기', '한 팀은 세우기만, 한 팀은 엎기만! 30초', '끝나고 더 많이 남은 팀이 1점, 판마다 역할 교대'],
    script: '전원 다 나오세요! 30초 동안 쉬지 않고 뒤집습니다. 컵을 던지거나 들고 있으면 반칙, 부딪히지 않게 조심!', prep: '종이컵 40개' },
  bomb: { title: '시한폭탄', kind: 'bomb', off: true, rounds: 5,
    rules: ['청팀 백팀 번갈아 둥글게 앉기', '주제에 맞는 답을 말하고 공 넘기기', '터질 때 공을 든 팀이 지고, 상대 팀이 1점'],
    script: '언제 터질지는 저도 모릅니다. 답을 말해야 공을 넘길 수 있고, 이미 나온 답은 안 돼요. 공은 던지지 말고 건네 주세요!', prep: '말랑한 공 1개' },
  mix: { title: '총정리 릴레이', kind: 'turn', off: true, sec: 120, turns: 2, pass: 3, squad: 99,
    rules: ['팀 전원이 한 줄로 서기', '두 글자, 초성, 인물 사진이 섞여 나온다', '맞히거나 통과하면 다음 사람! 2분 동안 많이 맞히기'],
    script: '오늘 했던 게임이 섞여 나옵니다. 2분 동안 쉬지 않고 달립니다!', prep: '없음' }
};
const ON = Object.keys(GAMES).filter(k => !GAMES[k].off), OFF = Object.keys(GAMES).filter(k => GAMES[k].off);
// 인물 퀴즈 분야. 가위바위보로 이긴 팀이 고르고, 상대 팀은 나머지를 맡는다
const CATS = { kr: '한국 인물', world: '해외 인물' };
const faceCat = g => turnTeam(g) === g.first ? g.cat1 : g.cat1 === 'kr' ? 'world' : 'kr';
const inCat = c => n => KR.includes(n) === (c === 'kr');
const facesLeft = g => Object.keys(FACES).filter(n => inCat(faceCat(g))(n) && !(S.used.face || []).includes(n)).length;
const POOLS = { pair: '앞 두 글자 공개 (네 글자만)', pairb: '뒤 두 글자 공개 (네 글자만)', unison: '이구동성 (네 글자만)', mime: '몸으로 말해요', bomb: '시한폭탄 주제', song: '노래', cho: '결승 초성', mission: '비밀 미션' };
DATA.face = Object.keys(FACES).join('\n');

/* ---------- 상태와 저장 ---------- */
const fresh = () => ({ screen: 'title', names: '', roster: { b: [], w: [] }, order: [], reps: {}, shown: 0, preset: '', pts: { b: 0, w: 0 }, log: [], used: {}, custom: {}, cfg: {}, finalPts: 200, single: false, mute: false, pool: 'pair', g: null, t: null });
const AUD = new Map(); // 노래 파일 이름 → 파일
let S = fresh(), hist = [], tv = null, saveOk = true;
try { const o = !PRESET.demo && JSON.parse(localStorage.getItem(KEY)); if (o) S = Object.assign(fresh(), o); } catch (e) {}
// 예전 판에서 저장된 게임이 남아 있으면 정리한다
if (S.log.some(l => !GAMES[l.id])) Object.assign(S, { log: [], pts: { b: 0, w: 0 } });
if (S.g && S.g.id !== 'ten' && !GAMES[S.g.id]) { S.g = null; if (S.screen === 'game') S.screen = 'menu'; }
if (!POOLS[S.pool]) S.pool = 'pair';
if (PRESET.names && S.preset !== PRESET.id) Object.assign(S, { names: PRESET.names, preset: PRESET.id, roster: { b: [], w: [] }, order: [], shown: 0, screen: 'title' });
if (PRESET.event) document.title = PRESET.event;
if (S.t && S.t.end) { S.t.left = Math.min(S.t.left, S.t.total); S.t.end = null; }
if (S.g && S.g.phase === 'burning') S.g.phase = 'topic';
if (S.g && S.g.phase === 'tenrun') S.g.phase = 'ten';
function save() { if (PRESET.demo) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { saveOk = false; } }

const lines = p => p === 'song' && songs().length ? songs().map(x => x.key) : (S.custom[p] ?? DATA[p]).split('\n').map(x => x.trim()).filter(Boolean);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
function draw(pool, filter) {
  let all = lines(pool); if (filter) all = all.filter(filter);
  if (!all.length) return '(문제가 없습니다)';
  const used = S.used[pool] = S.used[pool] || [];
  let left = all.filter(x => !used.includes(x));
  if (!left.length) { S.used[pool] = used.filter(x => !all.includes(x)); left = all; }
  const x = shuffle(left)[0]; S.used[pool].push(x); return x;
}
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const chosung = (s, open = 0) => [...s].map((c, i) => { const n = c.charCodeAt(0) - 44032; return i < open || n < 0 || n > 11171 ? c : CHO[Math.floor(n / 588)]; }).join('');
const cfg = (id, k) => { const v = S.cfg[id + k] ?? GAMES[id][k]; return id === 'song' && k === 'rounds' && songs().length ? Math.min(v, songs().length) : v; };

/* ---------- 소리 ---------- */
let ac;
function tone(f, at, d, type = 'square', v = .12, f2) {
  if (S.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
function noise(d, v = .6) {
  if (S.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3);
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(ac.destination); s.start();
  } catch (e) {}
}
const snd = {
  ok() { tone(880, 0, .15); tone(1320, .12, .35); }, no() { tone(180, 0, .5, 'sawtooth', .16); },
  tick() { tone(1100, 0, .05, 'square', .07); }, go() { tone(523, 0, .12); tone(784, .13, .3); },
  end() { tone(220, 0, .9, 'sawtooth', .2); tone(233, 0, .9, 'sawtooth', .2); },
  boom() { noise(1.6); tone(140, 0, 1.2, 'sine', .7, 30); },
  drum() { for (let i = 0; i < 40; i++) tone(95 + i % 2 * 12, i * .06, .07, 'triangle', .1 + i * .006); },
  fan() { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, [0, .13, .26, .4, .65, .9, 1.03, 1.2][i], i === 7 ? 1 : .22, 'square', .11)); }
};

/* ---------- 노래 파일 (이 노트북의 브라우저 안에만 저장) ---------- */
const player = new Audio(); let songUrl = '', songKey = '', songTimer = 0;
// 파일 이름 '제목 - 가수.mp3' 에서 제목과 가수를 읽는다. 앞의 트랙 번호(01. )는 뗀다
function songList() {
  return [...AUD.keys()].map(f => {
    const n = f.replace(/\.[^.]+$/, '').replace(/^\d{1,3}\s*[.)_-]\s*/, '').replace(/[|]/g, ' ').replace(/_/g, ' ').trim(), i = n.search(/\s*-\s+|\s+-\s*/);
    let a = n, by = ''; if (i > 0) { a = n.slice(0, i).trim(); by = n.slice(i).replace(/^\s*-\s*/, '').trim(); }
    if (S.songSwap && by) [a, by] = [by, a];
    return { f, a, by, key: `${a} | ${by}` };
  });
}
function idb(mode, fn) {
  return new Promise((ok, no) => {
    const q = indexedDB.open('orakgwan', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('song'); q.onerror = () => no(q.error);
    q.onsuccess = () => { const db = q.result, t = db.transaction('song', mode), out = fn(t.objectStore('song')); t.oncomplete = () => { db.close(); ok(out); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; };
  });
}
async function loadSongs() {
  try { const o = await idb('readonly', st => { const m = []; st.openCursor().onsuccess = e => { const c = e.target.result; if (c) { m.push([c.key, c.value]); c.continue(); } }; return m; }); AUD.clear(); o.forEach(([k, v]) => AUD.set(k, v)); render(); } catch (e) {}
}
/* ---------- 유튜브 링크 노래 (제목 | 가수 | 링크 | 시작 초) ---------- */
// 유튜브는 파일을 더블클릭해 연 화면(file://)에서는 재생을 막는다. 플레이어에 제목이 보이므로 한 화면 모드에서도 쓰지 않는다
const ytWeb = /^https?:$/.test(location.protocol);
let ytP = null, yt = null, ytNo = 0, ytTimer = 0, ytId = '', ytWait = null, ytChecking = false;
const ytChk = new Map(); // 영상 번호 → 'ok' | 'slow' | 안 되는 이유
const YTERR = { 2: '링크가 잘못됨', 5: '이 브라우저에서 재생 안 됨', 100: '삭제됐거나 비공개', 101: '외부 재생 금지 영상', 150: '외부 재생 금지 영상', 153: '인터넷 주소로 열어야 함' };
const ytBad = x => ytChk.has(x.yt) && !['ok', 'slow'].includes(ytChk.get(x.yt));
function ytRows() {
  return (S.custom.song ?? DATA.song).split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p[0] && p[2]).map(([a, by, url, at]) => {
    const m = url.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})(?![\w-])/), t = url.match(/[?&](?:t|start)=(?:(\d+)m)?(\d+)?/);
    return { a, by, yt: m ? m[1] : '', at: at ? parseFloat(at) || 0 : t ? (+t[1] || 0) * 60 + (+t[2] || 0) : 0, key: `${a} | ${by}` };
  });
}
// 지금 틀 수 있는 노래: 음원 파일이 먼저, 같은 곡이 없으면 유튜브
function songs() {
  const f = songList(), k = new Set(f.map(x => x.key));
  return ytWeb && !S.single ? [...f, ...ytRows().filter(x => x.yt && !ytBad(x) && !k.has(x.key) && k.add(x.key))] : f;
}
const songNow = () => S.g && S.g.item && songs().find(x => x.key === S.g.item.key);
function ytInit() {
  return ytP ||= new Promise((ok, no) => {
    const fail = () => { clearTimeout(late); ytP = null; no(new Error('net')); }, late = setTimeout(fail, 15000);
    const make = () => new YT.Player('ytp', { width: 356, height: 200, playerVars: { rel: 0, playsinline: 1, disablekb: 1 }, events: {
      onReady: e => { clearTimeout(late); yt = e.target; ok(yt); },
      onStateChange: e => { if (e.data === 1 && ytWait) ytWait('ok'); },
      onError: e => { const m = YTERR[e.data] || '재생 오류 ' + e.data; if (ytWait) return ytWait(m); if (ytId) ytChk.set(ytId, m); toast(`유튜브: ${m}. [문제 바꾸기]를 누르세요`); }
    } });
    if (window.YT && YT.Player) return make();
    window.onYouTubeIframeAPIReady = make;
    const e = document.createElement('script'); e.src = 'https://www.youtube.com/iframe_api'; e.onerror = fail; document.head.append(e);
  });
}
const ytNet = () => toast('유튜브에 연결하지 못했습니다. 인터넷을 확인하세요');
function stopSong() { clearTimeout(songTimer); player.pause(); ytNo++; clearInterval(ytTimer); if (yt && [1, 3].includes(yt.getPlayerState())) yt.pauseVideo(); }
function playYt(x, sec) {
  const n = ytNo;
  ytInit().then(p => {
    if (n !== ytNo) return;
    S.mute ? p.mute() : (p.unMute(), p.setVolume(100));
    if (ytId !== x.yt) { ytId = x.yt; p.loadVideoById({ videoId: x.yt, startSeconds: x.at }); }
    else { if (sec) p.seekTo(x.at, true); p.playVideo(); }
    // 광고나 끊김 시간은 빼고, 노래가 실제로 나간 시간만 센다
    if (!sec) return;
    let run = 0, last = Date.now();
    ytTimer = setInterval(() => { const now = Date.now(); if (p.getPlayerState() === 1 && p.getCurrentTime() >= x.at - 1) run += now - last; last = now; if (run >= sec * 1000) stopSong(); }, 50);
  }).catch(ytNet);
}
// 문제가 뜰 때 영상을 미리 걸어 둔다
function cueYt() {
  const x = songNow(); if (!x || !x.yt) return;
  const n = ytNo; ytInit().then(p => { if (n === ytNo && ytId !== x.yt) { ytId = x.yt; p.cueVideoById({ videoId: x.yt, startSeconds: x.at }); } }).catch(ytNet);
}
async function checkYt() {
  if (ytChecking) return;
  const list = ytRows().filter(x => x.yt); if (!list.length) return toast('먼저 유튜브 링크를 넣으세요');
  stopSong(); ytChecking = true; const on = () => ytChecking && S.screen === 'game' && S.g && S.g.id === 'song' && S.g.phase === 'intro';
  try {
    const p = await ytInit();
    for (const x of list) {
      if (!on()) break;
      const m = await new Promise(ok => { const t = setTimeout(() => ok('slow'), 12000); ytWait = v => { clearTimeout(t); ok(v); }; ytId = x.yt; p.mute(); p.loadVideoById({ videoId: x.yt, startSeconds: x.at }); });
      ytWait = null; p.pauseVideo(); ytChk.set(x.yt, m); render();
    }
    if (on()) toast(`점검 끝: ${list.filter(x => ytChk.get(x.yt) === 'ok').length}/${list.length}곡 재생됨`);
  } catch (e) { ytNet(); }
  ytWait = null; ytChecking = false; ytId = ''; render();
}
function playSong(sec) {
  const x = songNow(); if (!x) return;
  stopSong();
  if (x.yt) return playYt(x, sec);
  if (songKey !== x.f) { if (songUrl) URL.revokeObjectURL(songUrl); player.src = songUrl = URL.createObjectURL(AUD.get(x.f)); songKey = x.f; }
  player.muted = S.mute; if (sec) player.currentTime = 0;
  player.play().then(() => { if (sec) songTimer = setTimeout(stopSong, sec * 1000); }).catch(e => { if (e.name !== 'AbortError') toast('이 파일은 재생할 수 없습니다. MP3 파일인지 확인하세요'); });
}

/* ---------- 타이머 ---------- */
const left = () => !S.t ? 0 : S.t.end ? Math.max(0, S.t.end - Date.now()) : S.t.left;
const setT = (sec, run) => S.t = { total: sec * 1000, left: sec * 1000, end: run ? Date.now() + sec * 1000 : null };
function pauseT(p) { if (!S.t) return; if (p && S.t.end) { S.t.left = left(); S.t.end = null; } else if (!p && !S.t.end) S.t.end = Date.now() + S.t.left; }
const mmss = ms => { const s = Math.ceil(ms / 1000); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); };
let bomb = null, lastSec = -1;
function paint() {
  const L = left(), docs = [document]; if (tvOpen()) docs.push(tv.document);
  docs.forEach(d => {
    d.querySelectorAll('.clock').forEach(e => { e.textContent = mmss(L); e.classList.toggle('low', L <= 10000); });
    d.querySelectorAll('.bar').forEach(e => e.style.width = (S.t ? L / S.t.total * 100 : 0) + '%');
  });
}
setInterval(() => {
  const g = S.g;
  if (S.t && S.t.end) {
    const L = left(), s = Math.ceil(L / 1000);
    if (s !== lastSec) { lastSec = s; if (s <= 10 && s > 0 && S.screen === 'game') snd.tick(); }
    if (L <= 0) { S.t.end = null; S.t.left = 0; snd.end(); if (S.screen === 'game' && g && g.phase === 'play') g.phase = 'end'; if (S.screen === 'game' && g && g.phase === 'tplay') g.phase = 'tend'; render(); }
  }
  if (g && g.shown && !g.sample && Date.now() > g.until) { g.shown = false; render(); }
  if (g && g.phase === 'burning' && S.screen === 'game') {
    if (!bomb) { g.phase = 'topic'; render(); }
    else {
      const n = Date.now();
      if (n >= bomb.end) { bomb = null; g.phase = 'boom'; snd.boom(); render(); }
      else if (n >= bomb.next) { snd.tick(); bomb.next = n + 900 - 680 * (n - bomb.start) / (bomb.end - bomb.start); }
    }
  }
  paint();
}, 50);

/* ---------- 참가자와 팀 뽑기 ---------- */
// 한 줄에 한 명: 이름 뒤에 남 / 여 / 코치 / 사회자를 붙인다
const people = () => S.names.split('\n').map(x => x.trim()).filter(Boolean).map(x => {
  const p = { n: '', g: '', coach: false, mc: false }, w = x.split(/[\s,]+/);
  while (w.length > 1 && ['남', '여', '코치', '사회자'].includes(w[w.length - 1])) { const f = w.pop(); if (f === '코치') p.coach = true; else if (f === '사회자') p.mc = true; else p.g = f; }
  p.n = w.join(' '); return p;
});
const setPeople = a => S.names = a.map(p => [p.n, p.g, p.coach && '코치', p.mc && '사회자'].filter(Boolean).join(' ')).join('\n');
const label = p => p.n + (p.coach ? ' 코치님' : '');
const drawn = () => S.order.length > 0 && S.shown >= S.order.length;
let rev = null, revTimer = 0; // 이름 공개 연출 (저장하지 않음)
const stopRev = () => { clearTimeout(revTimer); rev = null; };

/* ---------- 게임 진행 ---------- */
const snap = () => { const c = JSON.parse(JSON.stringify(S)); if (c.t) { c.t.left = left(); c.t.end = null; } hist.push(c); if (hist.length > 60) hist.shift(); };
function undo() {
  const p = hist.pop(); if (!p) return;
  const keep = S.g && p.g && S.g.id === p.g.id && S.g.phase === 'play' && p.g.phase === 'play' && S.g.turn === p.g.turn ? S.t : null;
  const back = { single: S.single, mute: S.mute, custom: S.custom, names: S.names };
  if (p.withNames) { delete back.names; delete p.withNames; }
  bomb = null; stopRev(); S = Object.assign(p, back); if (keep) S.t = keep;
  if (S.g && S.g.phase === 'burning') S.g.phase = 'topic';
  if (S.g && S.g.phase === 'tenrun') S.g.phase = 'ten';
  render();
}
function startGame(id) {
  const G = GAMES[id];
  S.g = { id, kind: G.kind, phase: G.need ? 'pick' : 'intro', ask: G.ask ? shuffle(G.ask)[0] : '', raw: { b: 0, w: 0 }, turn: 0, round: 0, first: Object.keys(GAMES).indexOf(id) % 2 ? 'b' : 'w' };
  S.t = null; bomb = null; S.screen = 'game';
}
// 청-백-백-청 순서로 공평하게
const turnTeam = g => [g.first, other(g.first), other(g.first), g.first][g.turn % 4];
// 대표 이름은 적어도 되고 안 적어도 된다. 적으면 TV에 이름이 나온다
const repsOf = (id, t) => ((S.reps[id] || {})[t] || []).filter(n => S.roster[t].includes(n));
const times = (n, t) => ON.filter(id => repsOf(id, t).includes(n)).length;
const rep = (g, t) => repsOf(g.id, t).join(' · ');
const gameNo = () => S.log.length + 1;
const nth = g => Math.floor(g.turn / 2) + 1;
const four = x => [...x].length === 4;
// 앞뒤 두 글자: 순서는 무작위지만 10문제마다 3문제씩 뒤 두 글자가 나와서 두 팀 조건이 같다
const mixDirs = n => Array.from({ length: Math.ceil(n / 10) }, () => shuffle(Array.from({ length: 10 }, (_, i) => i < 3))).flat().slice(0, n);
function nextWord(g) {
  g.prev = g.word; g.wordNo = (g.wordNo || 0) + 1; g.type = g.id;
  if (g.id === 'mix') {
    g.type = ['pair', 'cho', 'face'][(g.got.length + g.skip.length) % 3];
    if (g.type === 'cho') { const p = draw('cho').split('|').map(x => x.trim()); g.cat = p[0]; g.word = p[1] || ''; }
    else g.word = draw(g.type, g.type === 'pair' ? four : null);
  } else if (g.id === 'pair') { g.back = !!(g.dirs || [])[g.got.length + g.skip.length]; g.word = draw(g.back ? 'pairb' : 'pair', four); }
  else if (g.id === 'face') g.word = draw('face', inCat(faceCat(g)));
  else g.word = draw(g.id, g.id === 'unison' ? four : null);
  if (GAMES[g.id].hide) { g.shown = true; g.until = Date.now() + GAMES[g.id].hide * 1000; }
}
function newRound(g) {
  if (g.kind === 'timed') { g.gb = g.gw = ''; g.phase = 'tready'; S.t = null; }
  if (g.kind === 'bomb') { g.q = draw('bomb'); g.phase = 'topic'; }
  if (g.kind === 'quiz') {
    { const p = draw('song').split('|').map(x => x.trim()); g.item = { a: p[0], by: p[1] || '', key: `${p[0]} | ${p[1] || ''}` }; stopSong(); cueYt(); }
    g.open = 0; g.phase = 'q'; g.who = null;
  }
}
const bestOf = g => Math.floor(cfg(g.id, 'rounds') / 2) + 1;
const settled = g => g.limit ? g.round + 1 >= g.limit : GAMES[g.id].best ? Math.max(g.raw.b, g.raw.w) >= bestOf(g) : g.round + 1 >= cfg(g.id, 'rounds');
const roundOver = g => {
  if (settled(g)) { g.round++; g.phase = 'result'; snd.fan(); return; }
  g.round++; newRound(g);
};
const winner = g => g.raw.b === g.raw.w ? null : g.raw.b > g.raw.w ? 'b' : 'w';
const value = g => GAMES[g.id].final ? S.finalPts : 100;

const ACT = {
  go(s) { stopRev(); pauseT(true); if (S.g && S.g.phase === 'burning') { bomb = null; S.g.phase = 'topic'; } S.screen = s; if (s === 'final') { S.fin = 0; } if (s === 'break') { setT(300, true); } if (s === 'ten') { S.g = { id: 'ten', kind: 'ten', phase: 'ten', raw: { b: 0, w: 0 } }; } },
  game(id) { startGame(id); }, resume() { S.screen = 'game'; },
  cfg(a) { const [id, k, d, min] = a.split(','); S.cfg[id + k] = Math.max(+min, cfg(id, k) + +d); },
  sample() { S.g.sample = !S.g.sample; },
  next() {
    const g = S.g; if (!g) return;
    if (g.phase === 'pick') { g.phase = 'intro'; snd.fan(); }
    else if (g.phase === 'intro') {
      if (ytChecking) return toast('링크 점검이 끝난 뒤 시작하세요');
      g.sample = false;
      if (g.kind === 'turn') g.phase = g.id === 'face' ? 'choose' : 'ready';
      else newRound(g);
    } else if (g.phase === 'choose') return toast('이긴 팀이 고른 분야를 눌러 주세요');
    else if (g.phase === 'ready') {
      snd.go();
      { g.phase = 'play'; g.word = ''; g.prev = ''; g.got = []; g.skip = []; g.pass = cfg(g.id, 'pass'); if (g.id === 'pair') g.dirs = mixDirs(cfg(g.id, 'quota')); setT(cfg(g.id, 'sec'), true); nextWord(g); }
    } else if (g.phase === 'play') ACT.ok();
    else if (g.phase === 'end') { g.turn++; S.t = null; if (g.turn >= (g.limit || cfg(g.id, 'turns'))) { g.phase = 'result'; snd.fan(); } else g.phase = 'ready'; }
    else if (g.phase === 'q' && g.id === 'song') playSong(cfg('song', 'clip'));
    else if (g.phase === 'tready') { snd.go(); g.phase = 'tplay'; setT(cfg(g.id, 'sec'), true); }
    else if (g.phase === 'tend') {
      if (g.gb === '' || g.gw === '') return toast('두 팀의 숫자를 입력하세요');
      if (GAMES[g.id].win) { if (g.gb >= g.gw) g.raw.b++; if (g.gw >= g.gb) g.raw.w++; } else { g.raw.b += g.gb; g.raw.w += g.gw; }
      g.win = g.gb === g.gw ? null : g.gb > g.gw ? 'b' : 'w'; g.phase = 'tshow'; snd.ok();
    } else if (g.phase === 'tshow' || g.phase === 'boomed' || g.phase === 'a') roundOver(g);
    else if (g.phase === 'topic') { g.phase = 'burning'; const n = Date.now(); bomb = { start: n, next: n, end: n + 35000 + Math.random() * 45000 }; }
    else if (g.phase === 'result') ACT.apply();
  },
  ok() { const g = S.g; if (g.phase !== 'play') return; if (!S.t.end) return toast('일시정지 중입니다. P를 눌러 계속하세요'); g.raw[turnTeam(g)]++; g.got.push(g.word); g.hit = true; snd.ok(); ACT.after(g); },
  pass() { const g = S.g; if (g.phase !== 'play' || !S.t.end) return; if (!GAMES[g.id].quota && !GAMES[g.id].free) { if (g.pass < 1) return toast('통과를 다 썼습니다'); g.pass--; } g.skip.push(g.word); g.hit = false; snd.no(); ACT.after(g); },
  // 문제 수가 정해진 게임(앞뒤 두 글자): 다 풀면 차례가 끝난다
  choose(a) { const [t, c] = a.split(','); S.g.first = t; S.g.cat1 = c; S.used.face = []; S.g.phase = 'ready'; snd.ok(); },
  after(g) { if (g.id === 'face' && !facesLeft(g)) { pauseT(true); g.phase = 'end'; snd.end(); } else if (GAMES[g.id].quota && g.got.length + g.skip.length >= cfg(g.id, 'quota')) { pauseT(true); g.phase = 'end'; snd.end(); } else nextWord(g); },
  fix(n) { const g = S.g, t = turnTeam(g); g.raw[t] = Math.max(0, g.raw[t] + +n); },
  peek() { const g = S.g; g.shown = true; g.until = Date.now() + 3000; },
  pause() { if (S.t) pauseT(!!S.t.end); },
  stop() { if (S.g.phase === 'play') { pauseT(true); S.g.phase = 'end'; } },
  held(t) { const g = S.g; g.raw[other(t)]++; g.win = other(t); g.phase = 'boomed'; snd.ok(); },
  cancelBomb() { bomb = null; S.g.phase = 'topic'; },
  skipQ() { newRound(S.g); },
  quiz(t) { const g = S.g; if (g.phase !== 'q') return; stopSong(); if (t) { g.raw[t]++; g.who = t; snd.ok(); } else { g.who = null; snd.no(); } g.phase = 'a'; },
  open() { S.g.open++; },
  clip(n) { playSong(+n); }, songOn() { playSong(0); }, songOff() { stopSong(); },
  ytEdit() { S.pool = 'song'; ACT.go('edit'); }, ytCheck() { checkYt(); },
  songSwap() { S.songSwap = !S.songSwap; },
  addSongs() {
    const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = 'audio/*,.mp3,.m4a,.wav,.ogg'; i.style.display = 'none'; $('#songFile')?.remove(); i.id = 'songFile'; document.body.append(i);
    i.onchange = async () => { const f = [...i.files]; if (!f.length) return; f.forEach(x => AUD.set(x.name, x)); try { await idb('readwrite', st => f.forEach(x => st.put(x, x.name))); toast(`${f.length}곡을 넣었습니다`); } catch (e) { toast('저장하지 못했습니다. 이 창을 닫으면 다시 넣어야 합니다'); } render(); };
    i.click();
  },
  clearSongs() { if (!confirm('넣은 노래를 모두 뺄까요? 원본 파일은 지워지지 않습니다.')) return; stopSong(); AUD.clear(); songKey = ''; idb('readwrite', st => st.clear()).catch(() => {}); },
  stopTimed() { pauseT(true); S.g.phase = 'tend'; },
  apply(who) {
    const g = S.g;
    if (!g.applied) { const w = who || winner(g) || 'tie', v = value(g), p = { b: w === 'w' ? 0 : v, w: w === 'b' ? 0 : v }; S.pts.b += p.b; S.pts.w += p.w; S.log.push({ id: g.id, ...p }); g.applied = S.log.length; }
    S.screen = 'score'; snd.fan();
  },
  adj(a) { const [t, n] = a.split(','); S.pts[t] += +n; },
  comeback() { S.finalPts = Math.max(100, Math.abs(S.pts.b - S.pts.w) + 50); },
  fpts(n) { S.finalPts = Math.max(50, S.finalPts + +n); },
  reveal() { if (S.fin === 0) { S.fin = 1; snd.drum(); setTimeout(() => { if (S.screen === 'final' && S.fin === 1) { S.fin = 2; snd.fan(); render(); } }, 2500); } },
  tenGo() { S.g = { id: 'ten', kind: 'ten', phase: 'tenrun', at: Date.now(), raw: { b: 0, w: 0 } }; snd.go(); },
  tenHit(t) { const g = S.g; if (g.phase !== 'tenrun' || g['h' + t]) return; g['h' + t] = (Date.now() - g.at) / 1000; snd.tick(); if (g.hb && g.hw) g.phase = 'tenend'; },
  drawTeams() {
    const p = people().filter(x => !x.mc);
    if (p.length < 2) return toast('참가자를 두 명 이상 입력하세요');
    if (new Set(p.map(x => x.n)).size < p.length) return toast('같은 이름이 있습니다. 구별되게 고쳐 주세요');
    if (S.shown > 0 && !confirm('이미 공개한 팀이 있습니다. 처음부터 다시 뽑을까요?')) return;
    stopRev();
    // 성별마다 번갈아 나눠 인원과 성비를 함께 맞추고, 공개 순서는 완전히 섞는다 (코치님은 첫 번째)
    const o = [...shuffle(p.filter(x => x.g === '여')), ...shuffle(p.filter(x => x.g === '남')), ...shuffle(p.filter(x => !x.g))], f = Math.random() < .5 ? 'b' : 'w';
    const all = shuffle(o.map((x, i) => ({ n: label(x), c: x.coach, t: i % 2 ? other(f) : f })));
    S.order = [...all.filter(x => x.c), ...all.filter(x => !x.c)]; S.shown = 0; S.reps = {}; S.roster = { b: [], w: [] };
    for (const x of S.order) S.roster[x.t].push(x.n);
    snd.go();
  },
  show1() {
    if (rev && rev.spin) return;
    if (rev && drawn()) { stopRev(); snd.fan(); return; }
    if (S.shown >= S.order.length) return;
    clearTimeout(revTimer);
    const x = S.order[S.shown++]; rev = { ...x, spin: true }; snd.drum();
    revTimer = setTimeout(() => { rev = { ...x, spin: false }; snd.ok(); render(); revTimer = setTimeout(() => { rev = null; if (drawn()) snd.fan(); render(); }, 1700); }, x.c ? 2600 : 1500);
  },
  showAll() { stopRev(); S.shown = S.order.length; snd.fan(); },
  flag(a) { const [i, k] = a.split(','), p = people(), x = p[+i]; if (k === 'mc') x.mc = !x.mc; else x.g = x.g === k ? '' : k; setPeople(p); },
  names() {},
  del(i) { const p = people(); p.splice(+i, 1); setPeople(p); },
  // 추가 인원: 팀을 뽑은 뒤라면 인원이 적은 팀(같으면 같은 성별이 적은 팀, 그래도 같으면 무작위)에 넣는다
  addP(g) {
    const n = ($('#newp')?.value || '').trim().replace(/\s+/g, ' '), p = people();
    if (!n) return toast('추가할 이름을 먼저 적으세요');
    if (p.some(x => x.n === n)) return toast('이미 있는 이름입니다. 구별되게 적어 주세요');
    setPeople([...p, { n, g }]);
    if (!S.order.length) return;
    const cnt = t => S.roster[t].length, gc = t => p.filter(x => x.g === g && S.roster[t].includes(label(x))).length;
    const d = cnt('b') - cnt('w') || gc('b') - gc('w') || Math.random() - .5, t = d < 0 ? 'b' : 'w';
    stopRev(); S.order.push({ n, c: false, t }); S.roster[t].push(n);
    toast(`${n} 님을 추가했습니다. 스페이스바로 팀을 공개하세요`);
  },
  pick(a) {
    const [t, i] = a.split(','), id = S.g.id, n = S.roster[t][+i], l = repsOf(id, t), k = l.indexOf(n);
    if (k >= 0) l.splice(k, 1); else l.push(n);
    S.reps[id] = { b: repsOf(id, 'b'), w: repsOf(id, 'w'), [t]: l };
  },
  ask() { const a = GAMES[S.g.id].ask; S.g.ask = a[(a.indexOf(S.g.ask) + 1) % a.length]; },
  // 사회자 재량: 언제든 끝내기, 한 판 더, 시간 더 주기, 동점 판 다시 하기
  endNow() { pauseT(true); if (S.g.phase === 'end') S.g.turn++; bomb = null; S.g.phase = 'result'; snd.fan(); },
  more() {
    const g = S.g;
    if (g.kind === 'turn') { g.limit = g.turn + 2; g.phase = 'ready'; }
    else { if (g.phase !== 'result') g.round++; g.limit = g.round + 1; newRound(g); }
  },
  redo() { const g = S.g; g.raw.b--; g.raw.w--; newRound(g); },
  addT() { if (!S.t) return; const run = S.t.end; pauseT(true); S.t.left += 10000; S.t.total = Math.max(S.t.total, S.t.left); if (run) pauseT(false); },
  move(a) { const [t, i] = a.split(','), n = S.roster[t].splice(+i, 1)[0], o = S.order.find(x => x.n === n); S.roster[other(t)].push(n); if (o) o.t = other(t); },
  pool(p) { S.pool = p; },
  resetPool() { if (confirm('이 목록을 처음 문제로 되돌릴까요? 직접 고친 내용은 사라집니다.')) delete S.custom[S.pool]; },
  mute() { S.mute = !S.mute; }, single() { S.single = !S.single; },
  resetScore() { if (confirm('점수와 진행 기록, 나온 문제 기록을 지울까요? 팀 명단과 고친 문제는 남습니다.')) { S.pts = { b: 0, w: 0 }; S.log = []; S.used = {}; S.g = null; S.t = null; S.finalPts = 200; } }
};
const NOSNAP = ['clip', 'songOn', 'songOff', 'songSwap', 'addSongs', 'clearSongs', 'pause', 'mute', 'single', 'pool', 'cfg', 'sample', 'resetPool', 'flag', 'names', 'del'];
function act(name, arg) {
  document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement.blur();
  if (name === 'undo') return undo();
  if (!NOSNAP.includes(name)) { snap(); if (name === 'addP') hist[hist.length - 1].withNames = true; }
  const before = NOSNAP.includes(name) ? null : JSON.stringify(S);
  ACT[name](arg);
  if (before && before === JSON.stringify(S)) hist.pop();
  render();
}
function toast(m) { const e = document.createElement('div'); e.textContent = m; e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#dcf53c;color:#1d1512;padding:14px 24px;border-radius:8px;font-weight:700;z-index:9'; document.body.append(e); setTimeout(() => e.remove(), 2200); }

/* ---------- TV 화면 ---------- */
const tag = t => `<span class="tag ${t}">${T[t]}</span>`;
const board = (b, w) => `<div class="board"><div class="name b">청팀</div><div class="num">${b}</div><div class="name w">백팀</div><div class="num">${w}</div></div>`;
const wsize = s => s.length > 12 ? 's' : s.length > 7 ? 'm' : '';
const confetti = () => '<div class="confetti">' + Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 47) % 100}%;background:${['#dcf53c', '#1f5fd6', '#fffaf0'][i % 3]};animation-duration:${2.5 + i % 7 * .4}s;animation-delay:-${i % 11 * .35}s"></i>`).join('') + '</div>';
const topbar = (l, m, r) => `<div class="top"><span>${l}</span><span class="mid">${m}</span><span>${r}</span></div>`;
const rawbar = (g, m) => topbar(`청팀 ${g.raw.b}`, m, `백팀 ${g.raw.w}`);
const full = (h, c = '') => `<div class="full ${c}">${h}</div>`;
const pairTiles = (w, back) => `<div class="tiles pop">${[...w].map((c, i) => i < 2 !== !!back ? `<div>${esc(c)}</div>` : '<div class="q">?</div>').join('')}</div>`;
const photo = n => `<img class="photo" alt="인물 사진" src="${FACES[n] || ''}">`;
const tiles = w => `<div class="tiles pop">${[...w].map((c, i) => `<div>${esc(c)}<i>${i + 1}번</i></div>`).join('')}</div>`;
const wordView = (id, w, back) => id === 'unison' ? tiles(w) : id === 'pair' ? pairTiles(w, back) : id === 'face' ? photo(w) : id === 'cho' ? `<div class="word ${wsize(w)} pop">${esc(chosung(w))}</div>` : `<div class="word ${wsize(w)} pop">${esc(w)}</div>`;

function stageHTML() {
  const g = S.g;
  switch (S.screen) {
    case 'draw': {
      if (rev) return rev.spin ? full(`<div class="sub">${rev.c ? '가장 먼저, 우리 코치님은?' : `${S.shown}번째`}</div><h1 class="pop" style="font-size:${rev.n.length > 5 ? 200 : 300}px">${esc(rev.n)}</h1><div class="vs flick">${tag('b')}<span class="txt">?</span>${tag('w')}</div>`)
        : `<div class="land ${rev.t}"><div class="pop"><div style="font-size:${rev.n.length > 5 ? 150 : 210}px">${esc(rev.n)}</div><div style="font-size:340px;line-height:1.15">${T[rev.t]}!</div></div></div>`;
      if (!S.order.length) return full(`<h2>팀 뽑기</h2><div class="names all">${people().filter(x => !x.mc).map(x => `<span class="${label(x).length > 4 ? 'long' : ''}">${esc(label(x))}</span>`).join('')}</div><div class="sub">나는 청팀일까, 백팀일까?</div>`);
      const done = drawn(), sh = t => done ? S.roster[t] : S.order.slice(0, S.shown).filter(x => x.t === t).map(x => x.n);
      return full(`<div class="duo">${['b', 'w'].map(t => `<div class="${t}"><div style="font-size:110px;line-height:1.1">${T[t]} <span style="font-size:64px">${sh(t).length}명</span></div><div class="names" style="min-height:560px;align-content:start">${sh(t).map(x => `<span class="${x.length > 4 ? 'long' : ''}">${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>`);
    }
    case 'menu': return full(S.log.length ? `<h2>다음 게임은?</h2><div class="cards">${S.log.map((l, i) => `<div class="done"><span>${i + 1}. ${GAMES[l.id].title}</span><b>${l.b === l.w ? '무승부' : l.b > l.w ? '청팀 승' : '백팀 승'}</b></div>`).join('')}<div><span>${gameNo()}. ???</span></div></div>` : `<div class="sub">첫 번째 게임</div><h1 style="font-size:420px">?</h1><div class="txt">무슨 게임일까요?</div>`);
    case 'score': return full(`<div class="sub">지금 점수는</div><h2>몇 대 몇?</h2>${board(S.pts.b, S.pts.w)}`);
    case 'break': return full(`<div class="sub">쉬는 시간</div><div class="big clock" style="font-size:230px">5:00</div>${board(S.pts.b, S.pts.w)}`);
    case 'final': {
      if (S.fin < 2) return full(`<div class="sub">최종 점수는</div><h1 class="${S.fin ? 'boom' : ''}" style="font-size:340px">몇 대 몇!</h1>`);
      const w = S.pts.b === S.pts.w ? null : S.pts.b > S.pts.w ? 'b' : 'w';
      return confetti() + full(`${w ? `<div class="vs">${tag(w)}<h2>우승!</h2></div>` : '<h2>동점!</h2>'}${board(S.pts.b, S.pts.w)}`);
    }
    case 'ten': {
      if (g.phase === 'ten') return full(`<h2>10초를 맞혀라</h2><div class="txt">대표 1명씩 눈을 감고, 정확히 10초라고 생각할 때 "스톱!"</div>`);
      if (g.phase === 'tenrun') return full(`<div class="shh">마음속으로<br>세는 중</div><div class="vs">${['b', 'w'].map(t => g['h' + t] ? tag(t) + '<span class="txt">스톱!</span>' : '').join('')}</div>`);
      const db = Math.abs(g.hb - 10), dw = Math.abs(g.hw - 10);
      return confetti() + full(`${board(g.hb.toFixed(2), g.hw.toFixed(2))}<h2>${db === dw ? '무승부!' : T[db < dw ? 'b' : 'w'] + ' 승리!'}</h2>`);
    }
    case 'game': if (g && GAMES[g.id]) return gameHTML(g);
  }
  return full(PRESET.event ? `<div class="sub" style="font-size:84px">우당탕 오락관</div><h1 style="font-size:${PRESET.event.length > 12 ? 190 : 240}px;letter-spacing:0">${esc(PRESET.event)}</h1><div class="vs">${tag('b')}<span class="txt">대</span>${tag('w')}</div>` : `<div class="sub">테니스 동호회 1박 2일</div><h1>우당탕 오락관</h1><div class="vs">${tag('b')}<span class="txt">대</span>${tag('w')}</div>`);
}
/*BEAN0*/
// 콩 옮기기 설명 애니메이션. t(초)의 장면을 SVG로 돌려준다. 12.2초마다 처음부터 반복하고, 점수는 예시다
const beanSVG = (() => {
  const W='#fffaf0',D='#2a120c',Y='#dcf53c',BL='#1f5fd6';
  const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-2*(1-k)*(1-k);
  const txt=(x,y,s,str,f=W,a='middle',o=1)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" opacity="${o}">${str}</text>`;
  const bean=(x,y,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="27" ry="21" fill="#f0c04a" stroke="${D}" stroke-width="5"/><ellipse cx="-8" cy="-7" rx="8" ry="5" fill="#fff3c4"/></g>`;
  // 콩이 접시에 놓이는 자리: 아래층부터 쌓인다
  const TOP=[[0,0],[-48,-28],[46,-34],[-44,34],[48,30],[0,-62],[0,62],[-88,0],[88,-2],[-80,-56],[80,-58],[-78,58],[80,56]];
  // 한 번 옮기는 동작. u: 0~1. 집기 → 옮기기 → 놓기 → 돌아오기
  const GRAB=.16,DROP=.62;
  function tip(u,a,b,h){
    let x,y,held=u>=GRAB&&u<DROP,open;
    if(u<GRAB){const k=u/GRAB;x=a.x;y=a.y-(1-ease(k))*70;open=1-cl((k-.6)/.4)}
    else if(u<DROP){const k=ease((u-GRAB)/(DROP-GRAB));x=lerp(a.x,b.x,k);y=lerp(a.y,b.y,k)-Math.sin(k*Math.PI)*h-(k>.9?0:0);open=0}
    else{const k=ease((u-DROP)/(1-DROP));x=lerp(b.x,a.x,k);y=lerp(b.y,a.y-70,k)-Math.sin(k*Math.PI)*h*.5;open=cl((u-DROP)/.06)}
    return{x,y,held,open};
  }
  // n번 반복: 출발 접시에서 나간 수, 도착 접시에 들어온 수
  function run(t,P,n){const c=Math.floor(t/P),on=t>=0&&c<n,u=on?t/P-c:0;return{on,u,out:t<0?0:Math.min(n,c+(on&&u>=GRAB?1:0)),inn:t<0?0:Math.min(n,c+(on&&u>=DROP?1:0))}}

  function lane(y,col,ink,name,a,b,start,win,end){
    const X=[520,900,1280],n=[start-a.out,1+a.inn-b.out,b.inn];
    const pl=X.map((x,i)=>`<circle cx="${x}" cy="${y+8}" r="136" fill="#12060355"/><circle cx="${x}" cy="${y}" r="134" fill="${i===2?Y:W}" stroke="${D}" stroke-width="7"/><circle cx="${x}" cy="${y}" r="104" fill="${i===2?'#c5dd2c':'#e8dccb'}"/>${TOP.slice(0,n[i]).map(([p,q],k)=>bean(x+p*.9,y+q*.9,.92,k*53%90)).join('')}<circle cx="${x-112}" cy="${y-104}" r="36" fill="${D}"/>${txt(x-112,y-86,48,i+1)}`).join('');
    const hand=(r,i,side)=>{const T=r.on?tip(r.u,{x:X[i],y},{x:X[i+1],y},46):{x:X[i]+150,y,held:false,open:.7};const hx=T.x+side*30,hy=T.y+90,g=7+T.open*20,s=k=>`<line x1="${hx+k*8+side*8}" y1="${hy+30}" x2="${T.x+k*g}" y2="${T.y}" stroke="${D}" stroke-width="19" stroke-linecap="round"/><line x1="${hx+k*8+side*8}" y1="${hy+30}" x2="${T.x+k*g}" y2="${T.y}" stroke="#e2a765" stroke-width="10" stroke-linecap="round"/>`;
      return (T.held?bean(T.x,T.y,1.05,15):'')+s(-1)+s(1)+`<circle cx="${hx+side*4}" cy="${hy+14}" r="38" fill="#ffd9b0" stroke="${D}" stroke-width="7"/><rect x="${hx-34+side*8}" y="${hy+38}" width="76" height="42" rx="18" fill="${col}" stroke="${D}" stroke-width="7"/>`};
    return [`<rect x="108" y="${y-176}" width="1704" height="352" rx="34" fill="#7c3f27" stroke="${D}" stroke-width="7"/><rect x="140" y="${y-62}" width="200" height="124" rx="20" fill="${col}" stroke="${D}" stroke-width="6"/>${txt(240,y+26,76,name,ink)}${pl}<g>${win?`<rect x="1470" y="${y-150}" width="320" height="300" rx="30" fill="${D}" stroke="${Y}" stroke-width="9"/>`:''}${txt(1630,y+(end&&win?20:46),150,n[2]+'개',win?Y:W)}${end&&win?txt(1630,y+110,72,'승리!',W):''}</g>`,end?'':hand(a,0,-1)+hand(b,1,1)];
  }
  function sceneC(t){
    const g=t-.6,T=8.2,end=t>9.1,ab=run(g,.86,9),bb=run(g-.55,.9,8),aw=run(g,1.14,7),bw=run(g-.7,1.25,5);
    const sec=Math.round(60*(1-cl(g/T)));
    const L=lane(396,BL,'#fff','청팀',ab,bb,10,end,end),R=lane(776,W,D,'백팀',aw,bw,10,false,end);
    return `<rect x="780" y="78" width="360" height="118" rx="59" fill="${D}"/>${txt(960,168,104,end?'끝!':sec+'초',Y)}${txt(118,160,66,'젓가락 콩 옮기기',W,'start')}${txt(1800,160,60,'3번 접시만 점수!',Y,'end')}`+L[0]+R[0]+L[1]+R[1]+txt(960,1002,46,'첫 번째 사람 1번 → 2번 · 두 번째 사람 2번 → 3번 · 손으로 잡으면 무효',W);
  }
  return t => `<svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%">${sceneC(t % 12.2)}</svg>`;
})();
/*BEAN1*/
function gameHTML(g) {
  const G = GAMES[g.id], tt = turnTeam(g);
  if (g.phase === 'pick') return topbar(`${gameNo()}번째 게임`, '', '게임은 비밀') + full(`<div class="sub" style="font-size:76px">각 팀에서</div>${(g.ask || '').trim() ? `<div class="word" style="font-size:${g.ask.length > 22 ? 100 : 130}px;line-height:1.25;text-wrap:balance">${esc(g.ask)}</div>` : ''}<div class="vs"><span class="tag" style="background:var(--ball);color:var(--dark)">${cfg(g.id, 'need')}명</span><h2>나와 주세요!</h2></div>${['b', 'w'].some(t => rep(g, t)) ? `<div class="vs">${['b', 'w'].map(t => rep(g, t) ? `<span class="tag ${t}" style="font-size:54px;padding:10px 34px 14px">${esc(rep(g, t))}</span>` : '').join('')}</div>` : ''}`, 'under');
  if (g.phase === 'intro') {
    if (g.sample) return topbar(G.title, '연습 문제', '') + full(wordView(g.id, G.sample), 'under');
    if (g.id === 'bean') return `<div class="beanshow">${beanSVG(0)}</div>`;
    return full(`<h2>${G.title}</h2><ul class="rules">${G.rules.map(r => `<li>${r}</li>`).join('')}</ul>`);
  }
  if (g.phase === 'result') {
    const w = winner(g);
    return confetti() + full(`<div class="vs">${w ? tag(w) + '<h2>승리!</h2>' : '<h2>무승부!</h2>'}</div><div class="sub">${G.title}</div>${board(g.raw.b, g.raw.w)}`);
  }
  if (g.phase === 'choose') return topbar(G.title, '', '') + full(`<h2>가위바위보!</h2><div class="sub">이긴 팀이 먼저 고르기</div><div class="vs">${Object.values(CATS).map(c => `<span class="tag" style="background:var(--dark);color:var(--ball);font-size:110px">${c}</span>`).join('')}</div>`, 'under');
  if (g.kind === 'turn') {
    if (g.phase === 'ready') { const q = repsOf(g.id, tt); return rawbar(g, `${nth(g)}번째 도전`) + full(`<div class="vs">${tag(tt)}<h2>준비!</h2></div>${!G.need ? '<div class="txt">팀 전원 한 줄로 서 주세요!</div>' : `<div class="txt">${q.map(esc).join(' · ') || '대표 앞으로!'}</div>${g.id === 'unison' ? '<div class="sub">나머지 팀원은 TV를 등지고 앉기</div>' : g.id === 'face' ? `<div class="sub">${CATS[faceCat(g)]}</div>` : ''}`}`, 'under'); }
    if (g.phase === 'end') return rawbar(g, G.title) + full(`<div class="vs">${tag(tt)}<h2>${G.quota ? `${g.got.length} / ${g.got.length + g.skip.length} 정답` : `${g.got.length}개 성공`}</h2></div><div class="txt"${g.got.length > 10 ? ` style="font-size:${g.got.length > 20 ? 36 : 44}px"` : ''}>${g.got.map(esc).join(' · ') || '다음엔 할 수 있다!'}</div>`, 'under');
    if (g.id === 'face') return topbar(`${T[tt]} ${g.got.length}개`, '<span class="clock"></span>', CATS[faceCat(g)]) + full(`<div class="facebox">${photo(g.word)}<div><h2>누구?</h2>${g.prev ? `<div class="txt" style="opacity:.85">${g.hit ? '딩동댕!' : '땡!'} 방금 사진: ${esc(g.prev)}</div>` : ''}</div></div>`, 'under') + '<div class="barwrap"><div class="bar"></div></div>';
    const hid = G.hide && !g.shown;
    return topbar(`${T[tt]} ${g.got.length}개`, `<span class="clock"></span>`, G.quota ? `${g.got.length + g.skip.length + 1} / ${cfg(g.id, 'quota')}번` : `통과 ${g.pass}번 남음`) + full(hid ? '<div class="shh">쉿! 몸으로 전달 중</div>' : `${g.type === 'cho' ? `<div class="sub">${esc(g.cat)}</div>` : ''}${wordView(g.type, g.word, g.back)}${g.prev && (g.id === 'pair' || g.id === 'mix') && g.type !== 'face' ? `<div class="txt" style="opacity:.85">${G.quota ? (g.hit ? '딩동댕!' : '땡! 정답은') : '방금 문제:'} ${esc(g.prev)}</div>` : ''}`, 'under') + '<div class="barwrap"><div class="bar"></div></div>';
  }
  const rd = `${g.round + 1}번째 ${g.kind === 'quiz' ? '문제' : '판'}`;
  if (g.kind === 'timed') {
    const role = t => g.id !== 'cup' ? esc(rep(g, t)) || '대표' : (g.round % 2 ? t === 'w' : t === 'b') ? '세우기' : '엎기';
    const box = (t, h) => `<div class="${t}">${T[t]}${h}</div>`;
    if (g.phase === 'tplay') return topbar(G.title, '<span class="clock"></span>', rd) + full(`<div class="duo">${['b', 'w'].map(t => box(t, `<div style="font-size:${role(t).length > 9 ? 66 : role(t).length > 4 ? 100 : 170}px;line-height:1.5">${role(t)}</div>`)).join('')}</div>`, 'under') + '<div class="barwrap"><div class="bar"></div></div>';
    if (g.phase === 'tready') return rawbar(g, rd) + full(`<h2>${G.title}</h2><div class="duo">${['b', 'w'].map(t => box(t, `<div style="font-size:${role(t).length > 9 ? 66 : role(t).length > 4 ? 100 : 150}px;line-height:1.5">${role(t)}</div>`)).join('')}</div><div class="sub">준비, 시작!</div>`, 'under');
    if (g.phase === 'tend') return rawbar(g, rd) + full(`<h2>그만!</h2><div class="txt">${g.id === 'racket' ? '모두 몇 번 튕겼을까요?' : '손 떼세요. 지금부터 개수를 셉니다'}</div>`, 'under');
    return rawbar(g, rd) + full(`<div class="duo">${['b', 'w'].map(t => box(t, `<div class="big">${esc(g['g' + t])}</div>`)).join('')}</div><h2>${g.win ? T[g.win] + (G.best ? ' 1승!' : ' 1점!') : '동점! 두 팀 모두 1점'}</h2>`, 'under');
  }
  if (g.kind === 'bomb') {
    if (g.phase === 'boom') return `<div class="full boom"><h1>펑!</h1><div class="txt">공을 들고 있는 사람은 누구?</div></div>`;
    if (g.phase === 'boomed') return rawbar(g, rd) + full(`<div class="vs">${tag(g.win)}<h2>1점!</h2></div>`, 'under');
    return rawbar(g, rd) + full(`<div class="bombwrap"><div class="fuse"></div>${g.phase === 'burning' ? '<div class="spark"></div>' : ''}<div class="bomb" ${g.phase === 'topic' ? 'style="animation:none"' : ''}></div></div><div class="word s">${esc(g.q)}</div>`, 'under');
  }
  if (g.kind === 'quiz') {
    const it = g.item, who = g.who ? `<div class="vs">${tag(g.who)}<span class="txt">1점!</span></div>` : '';
    return rawbar(g, rd) + full(g.phase === 'a' ? `<div class="word m pop">${esc(it.a)}</div><div class="sub">${esc(it.by)}</div>${who}` : `<div class="eq">${'<i></i>'.repeat(9)}</div><h2>이 노래 제목은?</h2><div class="txt">${g.open ? `힌트! 가수는 ${esc(it.by)}` : '아는 사람은 손 들기!'}</div>`, 'under');
  }
  return '';
}

/* ---------- 사회자 조작 ---------- */
const B = (l, a, arg = '', c = '', k = '') => `<button class="${c}" onclick="act('${a}','${arg}')">${l}${k ? `<kbd>${k}</kbd>` : ''}</button>`;
const step = (l, id, k, d, min) => `<div class="row mconly"><span style="flex:1">${l}: <b>${cfg(id, k)}</b></span>${B('−', 'cfg', [id, k, -d, min])}${B('+', 'cfg', [id, k, d, min])}</div>`;
const ans = (a, s) => `<div class="ans mconly"><small>${s}</small>${esc(a)}</div>`;
const num = (k, l) => `<label class="row">${l}<input class="n" type="number" min="0" inputmode="numeric" value="${esc(S.g[k])}" oninput="S.g['${k}']=this.value===''?'':Math.max(0,+this.value);save()"></label>`;
function panelHTML() {
  const g = S.g;
  switch (S.screen) {
    case 'title': return `<h3>시작하기</h3><p class="mconly">1. 노트북 화면 설정을 "확장"으로 바꾸고 <b>TV 화면 열기</b>를 누르세요.<br>2. 새로 열린 창을 TV로 끌어다 놓고, 그 창을 한 번 클릭하면 전체 화면이 됩니다.<br>3. TV가 안 되면 <b>한 화면 모드</b>를 켜고 노트북 하나로 진행하세요.</p><div class="row">${B('소리 확인', 'sound')}${B('팀 뽑기로', 'go', 'draw', 'go', 'Space')}</div>`;
    case 'draw': {
      const p = people(), n = p.filter(x => !x.mc).length;
      const btns = S.order.length ? (drawn() ? `<div class="row">${B('첫 게임으로', 'go', 'menu', 'go', 'Space')}</div>` : `<div class="row">${B(`한 명 공개 (${S.shown}/${S.order.length})`, 'show1', '', 'go', 'Space')}${B('모두 공개', 'showAll', '', 'lg')}</div>`) : `<div class="row">${B('팀 섞기', 'drawTeams', '', 'go', 'Space')}</div>`;
      return `<h3>팀 뽑기</h3>${btns}<div class="row"><input id="newp" style="flex:1 1 140px;width:auto" placeholder="추가 인원 이름" aria-label="추가 인원 이름">${B('남 추가', 'addP', '남')}${B('여 추가', 'addP', '여')}</div>${S.order.length ? B('처음부터 다시 뽑기', 'drawTeams') : ''}
      ${drawn() ? `<p class="hint">이름을 누르면 상대 팀으로 옮깁니다. (${S.roster.b.length} 대 ${S.roster.w.length})</p>${['b', 'w'].map(t => `<div class="row">${S.roster[t].map((x, i) => `<button style="flex:none" class="t${t}" onclick="act('move','${t},${i}')">${esc(x)}</button>`).join('')}</div>`).join('')}` : ''}
      ${S.order.length ? '' : `<p><b>팀원 ${n}명</b> (${Math.ceil(n / 2)} 대 ${Math.floor(n / 2)}) · 사회자 ${p.length - n}명 · 남 ${p.filter(x => !x.mc && x.g === '남').length} 여 ${p.filter(x => !x.mc && x.g === '여').length}<br><span class="hint">남/여를 누르면 성비를 맞춥니다. 안 눌러도 됩니다. <b>사회자</b>를 누르면 팀에서 빠집니다.</span></p>
      <div class="ppl">${p.map((x, i) => `<div class="${x.mc ? 'off' : ''}"><span>${esc(label(x))}</span>${['남', '여'].map(k => `<button aria-pressed="${x.g === k}" onclick="act('flag','${i},${k}')">${k}</button>`).join('')}<button aria-pressed="${x.mc}" onclick="act('flag','${i},mc')">사회자</button><button aria-label="${esc(x.n)} 삭제" onclick="act('del','${i}')">✕</button></div>`).join('')}</div>
      <details ${p.length ? '' : 'open'}><summary>명단 직접 고치기</summary><p class="hint">한 줄에 한 명. 이름 뒤에 남, 여, 코치, 사회자를 붙일 수 있습니다.</p><textarea oninput="S.names=this.value;save()" placeholder="김테니 여&#10;박라켓 남">${esc(S.names)}</textarea>${B('명단 적용', 'names', '', 'lg')}</details>`}`;
    }
    case 'menu': return `<h3>게임 고르기</h3><table>${ON.map((id, i) => `<tr><td>${B(`${i + 1}. ${S.single ? '비밀 게임' : `${GAMES[id].title} <small style="font-weight:400;opacity:.8">${GAMES[id].need ? `팀당 ${cfg(id, 'need')}명` : '전원'}</small>`}${S.log.some(x => x.id === id) ? ' (완료)' : ''}`, 'game', id, 'lg')}</td></tr>`).join('')}</table>
      <details class="mconly"><summary>시간이 남으면: 뺀 게임</summary><div class="row">${OFF.map(id => B(GAMES[id].title, 'game', id)).join('')}</div></details>
      <div class="mconly"><p>결승 배점: <b>${S.finalPts}점</b> · 현재 점수 차 ${Math.abs(S.pts.b - S.pts.w)}점</p><div class="row">${B('−50', 'fpts', -50)}${B('+50', 'fpts', 50)}${B('역전 가능하게', 'comeback')}</div></div>${g && GAMES[g.id] && !g.applied ? B(`${GAMES[g.id].title} 이어하기`, 'resume') : ''}${B('비밀 미션 쪽지 인쇄', 'printM', '', 'mconly')}${B('10초 맞히기 (동점일 때)', 'go', 'ten')}`;
    case 'score': return `<h3>점수판</h3><div class="row">${B('다음 게임 고르기', 'go', 'menu', 'go', 'Space')}</div><div class="row">${B('쉬는 시간 5분', 'go', 'break')}${B('최종 발표', 'go', 'final')}</div><table class="mconly">${S.log.map(l => `<tr><td>${GAMES[l.id].title}</td><td>청 ${l.b}</td><td>백 ${l.w}</td></tr>`).join('')}</table>`;
    case 'break': return `<h3>쉬는 시간</h3><div class="row">${B('일시정지 / 계속', 'pause', '', 'lg', 'P')}${B('게임 목록으로', 'go', 'menu', 'go', 'Space')}</div>`;
    case 'final': return `<h3>최종 발표</h3>${S.fin === 0 ? B('두구두구 발표!', 'reveal', '', 'go', 'Space') : ''}${S.fin === 2 && S.pts.b === S.pts.w ? B('10초 맞히기로 결판', 'go', 'ten', 'go') : ''}`;
    case 'ten': return `<h3>10초 맞히기</h3><p class="mconly">두 대표가 눈을 감고 "스톱!"을 외치면 그 팀 버튼을 누르세요.</p>${g.phase === 'tenrun' ? `<div class="row">${B('청팀 스톱', 'tenHit', 'b', 'lg tb', 'F')}${B('백팀 스톱', 'tenHit', 'w', 'lg tw', 'J')}</div>` : B(g.phase === 'ten' ? '시작' : '다시 하기', 'tenGo', '', 'go', 'Space')}${g.phase === 'tenend' ? B('점수판으로', 'go', 'score') : ''}`;
    case 'edit': return `<h3>문제 편집</h3><div class="row">${Object.entries(POOLS).map(([k, l]) => `<button style="flex:none;${S.pool === k ? 'background:#b9482b' : ''}" onclick="act('pool','${k}')">${l}</button>`).join('')}</div>
      <p class="hint">한 줄에 한 문제. 바로 저장됩니다.${S.pool === 'song' ? '<br><b>제목 | 가수 | 유튜브 링크 | 시작 초</b> 형식. 링크와 시작 초는 없어도 됩니다. 예: 겁쟁이 | 버즈 | https://youtu.be/… | 12<br>다 넣었으면 게임 → 전주 듣고 노래 맞히기에서 [링크 모두 점검]을 누르세요.' : S.pool === 'cho' ? '<br><b>분류 | 정답</b> 형식' : ''}</p>
      <textarea style="flex:1" oninput="S.custom[S.pool]=this.value;save()">${esc(S.custom[S.pool] ?? DATA[S.pool])}</textarea><div class="row">${B('처음 문제로 되돌리기', 'resetPool')}</div>
      <div class="row">${B('문제와 명단 내보내기', 'exportF')}${B('가져오기', 'importF')}</div>${B('점수와 진행 기록 초기화', 'resetScore')}`;
    case 'game': if (g && GAMES[g.id]) return gamePanel(g);
  }
  return '';
}
const nameBox = g => S.roster.b.length ? `<details class="mconly" ${['b', 'w'].some(t => rep(g, t)) ? 'open' : ''}><summary>대표 이름도 TV에 띄우기 (선택)</summary><p class="hint">숫자는 지금까지 나온 횟수입니다.</p>${['b', 'w'].map(t => `<div class="row" style="margin:6px 0">${S.roster[t].map((n, i) => `<button style="flex:none" class="${repsOf(g.id, t).includes(n) ? '' : 't' + t}" aria-pressed="${repsOf(g.id, t).includes(n)}" onclick="act('pick','${t},${i}')">${esc(n)} ${times(n, t)}</button>`).join('')}</div>`).join('')}</details>` : '';
const endBtn = () => `<div class="row">${B('여기서 끝내고 결과 보기', 'endNow')}</div>`;
const ytBox = () => {
  const l = ytRows();
  return `<p><b>유튜브 링크 ${l.length}곡</b><br><span class="hint">${ytWeb ? '링크를 넣은 곡과 노래 파일만 무작위로 나옵니다. 영상은 이 노트북 화면에만 보입니다.' : '<b>지금은 유튜브를 쓸 수 없습니다.</b> 더블클릭으로 연 파일에서는 유튜브가 재생을 막습니다. 인터넷 주소의 진행용 페이지로 여세요.'}</span></p>
  <div class="row">${B('유튜브 링크 넣기', 'ytEdit', '', 'lg')}${ytWeb && l.length ? B(ytChecking ? '점검 중…' : '링크 모두 점검', 'ytCheck', '', 'lg') : ''}</div>
  ${l.length ? `<table>${l.map(x => `<tr><td>${esc(x.a)}</td><td>${x.at}초부터</td><td>${!x.yt ? '⚠ 링크를 읽을 수 없음' : !ytChk.has(x.yt) ? '점검 전' : ytChk.get(x.yt) === 'ok' ? '✓ 재생됨' : ytChk.get(x.yt) === 'slow' ? '? 응답 늦음 (광고나 인터넷)' : '⚠ ' + ytChk.get(x.yt) + ', 문제에서 뺌'}</td></tr>`).join('')}</table>` : ''}`;
};
const songBox = () => `${step('들려줄 시간(초)', 'song', 'clip', 1, 1)}<div class="mconly" style="display:grid;gap:8px"><p><b>노래 파일 ${AUD.size}곡</b><br><span class="hint">${AUD.size ? '아래 제목이 맞는지 확인하세요.' : '파일 이름을 "제목 - 가수.mp3"로 해 두면 정답이 자동으로 들어갑니다. 파일도 유튜브 링크도 없으면 휴대폰으로 틀 곡 이름만 알려 줍니다.'}</span></p>
  <div class="row">${B('노래 파일 넣기', 'addSongs', '', 'lg')}${AUD.size ? B('제목과 가수 바꾸기', 'songSwap') + B('모두 빼기', 'clearSongs') : ''}</div>
  ${AUD.size ? `<table>${songList().map(x => `<tr><td>${esc(x.a)}</td><td>${esc(x.by) || '가수 없음'}</td></tr>`).join('')}</table>` : ''}${ytBox()}</div>`;
function gamePanel(g) {
  const G = GAMES[g.id], h = `<h3>${S.single && g.phase === 'pick' ? '비밀 게임' : G.title}</h3>`, N = (l, extra = '') => `<div class="row">${B(l, 'next', '', 'go', 'Space')}</div>${extra}`;
  if (g.phase === 'pick') return h + `<p class="mconly">아직 TV에는 게임 이름이 안 보입니다. 문구는 바로 고칠 수 있고, 비워 두면 인원만 나옵니다.</p>
    <div class="row"><input id="ask" aria-label="대표 뽑는 문구" value="${esc(g.ask)}" oninput="S.g.ask=this.value;drawStage();save()" onkeydown="if(event.key==='Enter'){event.stopPropagation();event.preventDefault();if(!event.isComposing)this.blur()}"></div>
    <div class="row">${B('다른 문구', 'ask')}${B('인원 −', 'cfg', `${g.id},need,-1,1`)}${B(`인원 + (${cfg(g.id, 'need')}명)`, 'cfg', `${g.id},need,1,1`)}</div>` + N('게임 공개!') + nameBox(g);
  if (g.phase === 'intro') return h + N('시작하기', (G.sample ? B('연습 문제 보이기 / 숨기기', 'sample', '', 'lg') : '') + `<p class="mconly">준비물: ${G.prep}</p>` + (G.sec ? step('제한 시간(초)', g.id, 'sec', 10, 10) + (G.turns ? step('총 차례 수', g.id, 'turns', 2, 2) + (G.free ? '' : G.quota ? step('팀당 문제 수', g.id, 'quota', 5, 5) : step('통과 횟수', g.id, 'pass', 1, 0)) : '') : '') + (G.rounds ? step('판 수', g.id, 'rounds', 1, 1) : '') + (g.id === 'song' ? songBox() : '') + (G.need ? nameBox(g) : ''));
  if (g.phase === 'result') {
    if (g.applied) return h + B('점수판으로', 'go', 'score', 'go');
    const w = winner(g), v = value(g);
    return h + N(w ? `${T[w]} 승리, ${v}점 주기` : `무승부, 두 팀 모두 ${v}점 주기`) + `<div class="row">${B('한 판 더!', 'more', '', 'lg')}</div><p class="hint mconly">판정을 직접 정하려면</p><div class="row">${B('청팀 승', 'apply', 'b', 'tb')}${B('백팀 승', 'apply', 'w', 'tw')}${B('둘 다 점수', 'apply', 'tie')}</div>`;
  }
  if (g.phase === 'choose') return h + `<p class="mconly">가위바위보에서 이긴 팀이 고른 분야를 누르세요. 상대 팀은 나머지를 맡고, 이긴 팀부터 시작합니다.</p>${['b', 'w'].map(t => `<div class="row">${Object.entries(CATS).map(([c, n]) => B(`${T[t]} 승: ${n}`, 'choose', `${t},${c}`, 't' + t)).join('')}</div>`).join('')}`;
  if (g.phase === 'ready') return h + N(`${T[turnTeam(g)]} 시작`);
  if (g.phase === 'play') return h + ans(g.word, '지금 문제') + `<div class="row">${B('정답!', 'ok', '', 'go', 'Space')}${B(G.quota ? '땡! 오답' : G.free ? '땡! 다음 사진' : `통과 (${g.pass})`, 'pass', '', 'lg', 'X')}</div><div class="row">${G.hide ? B('3초 다시 보기', 'peek', '', '', 'V') : ''}${B(S.t.end ? '일시정지' : '계속', 'pause', '', '', 'P')}${B('+10초', 'addT')}${B('차례 끝내기', 'stop')}</div>`;
  if (g.phase === 'end') return h + N('다음', `<div class="row">${B('1개 빼기', 'fix', -1)}${B('1개 더하기', 'fix', 1)}</div><p class="mconly">${G.quota || G.free ? '틀린' : '통과한'} 문제: ${g.skip.map(esc).join(', ') || '없음'}</p>` + endBtn());
  if (g.phase === 'tready') return h + N('시작!', g.round ? endBtn() : '');
  if (g.phase === 'tplay') return h + `<div class="row">${B(S.t.end ? '일시정지' : '계속', 'pause', '', 'lg', 'P')}${B('+10초', 'addT', '', 'lg')}${B('지금 끝내기', 'stopTimed', '', 'lg')}</div>`;
  if (g.phase === 'tend') return h + `<div class="row">${num('gb', '청팀 ' + (G.unit === '회' ? '횟수' : '개수'))}${num('gw', '백팀 ' + (G.unit === '회' ? '횟수' : '개수'))}</div>` + N('결과 공개');
  if (g.phase === 'topic') return h + ans(g.q, '주제') + N('폭탄 점화', B('주제 바꾸기', 'skipQ'));
  if (g.phase === 'burning') return h + ans(g.q, '주제') + `<p class="mconly">35~80초 사이에 터집니다. 같은 답이 나오면 다시 말하게 하세요.</p>` + B('멈추고 다시', 'cancelBomb');
  if (g.phase === 'boom') return h + `<p>공을 들고 있던 팀은?</p><div class="row">${B('청팀', 'held', 'b', 'lg tb', 'F')}${B('백팀', 'held', 'w', 'lg tw', 'J')}</div>`;
  if (g.phase === 'q') return h + ans(g.item.a + (g.item.by ? ` (${g.item.by})` : ''), g.id === 'song' && !songNow() ? '이 노래를 휴대폰으로 틀어 주세요' : '정답') + (g.id === 'song' && songNow() ? `<div class="row">${B(`전주 ${cfg('song', 'clip')}초 듣기`, 'clip', cfg('song', 'clip'), 'go', 'Space')}${B(`${cfg('song', 'clip') * 2}초 듣기`, 'clip', cfg('song', 'clip') * 2, 'lg')}${B('멈춤', 'songOff', '', 'lg')}</div>` : '') + `<div class="row">${B('청팀 정답', 'quiz', 'b', 'lg tb', 'F')}${B('백팀 정답', 'quiz', 'w', 'lg tw', 'J')}</div><div class="row">${g.id === 'song' && !g.open ? B('가수 힌트', 'open', '', '', 'V') : ''}${B('아무도 못 맞힘', 'quiz', '', '', 'X')}${B('문제 바꾸기', 'skipQ')}</div>` + (g.round ? endBtn() : '');
  if (g.phase === 'tshow' || g.phase === 'boomed' || g.phase === 'a') return h + N(settled(g) ? '결과 보기' : g.kind === 'quiz' ? '다음 문제' : '다음 판', g.id === 'song' && songNow() ? `<div class="row">${B('노래 계속 듣기', 'songOn', '', 'lg')}${B('멈춤', 'songOff', '', 'lg')}</div>` : '') + (g.kind === 'timed' && !g.win ? `<div class="row">${B('동점 판 무효, 다시 하기', 'redo', '', 'lg')}</div>` : '') + (settled(g) ? `<div class="row">${B(g.kind === 'quiz' ? '한 문제 더' : '한 판 더', 'more', '', 'lg')}</div>` : endBtn());
  return h;
}
function scriptHTML() {
  const g = S.g, s = {
    title: `안녕하십니까! ${PRESET.event ? esc(PRESET.event) + '에 오신 여러분, 환영합니다! ' : ''}청팀 대 백팀, 자존심을 건 우당탕 오락관을 시작합니다! 오늘 <b>사회자 판정에 번복은 없습니다.</b>`, draw: drawn() ? '팀이 정해졌습니다! 청팀은 왼쪽, 백팀은 오른쪽으로 모여 주세요. <b>팀별로 구호를 정할 시간 1분</b> 드립니다.' : rev ? (rev.spin ? '과연 어느 팀일까요?' : '환영합니다! 자리로 이동해 주세요.') : S.order.length ? '다음은 누구일까요?' : '지금부터 운명의 팀 뽑기를 시작하겠습니다. 이름이 나오면 큰 소리로 환호해 주세요!',
    menu: 'TV에는 게임 이름이 나오지 않습니다. 순서는 분위기를 보고 자유롭게 고르세요.', score: '지금까지의 점수, <b>몇 대 몇!</b>', break: '5분간 쉬겠습니다. 물 드시고 화장실 다녀오세요.', final: '대망의 최종 점수! 다 같이 외쳐 볼까요? <b>몇 대 몇!</b>', ten: '눈을 감고 마음속으로 10초를 세어 주세요.', edit: '이 화면에서는 TV에 시작 화면만 나옵니다. TV가 없는 한 화면 모드에서는 문제가 보이니 미리 고쳐 두세요.' };
  if (S.screen !== 'game' || !g || !GAMES[g.id]) return s[S.screen] || '';
  return { pick: `각 팀에서 <b>${esc(g.ask) || '대표'} ${cfg(g.id, 'need')}명</b> 나와 주세요! 무슨 게임인지는 아직 비밀입니다.`, intro: GAMES[g.id].script, choose: '가위바위보! 이긴 분이 먼저 고릅니다. 한국 인물? 해외 인물?', ready: `다음 도전은 <b>${T[turnTeam(g)]}</b>! 자리 잡아 주세요. 상대 팀은 정답을 말하면 안 됩니다.`, play: '맞히면 Space, 통과나 오답은 X. 잘못 눌렀으면 Z로 되돌립니다.', end: '수고하셨습니다! 박수 한번 주세요.', tready: '양 팀 응원 소리 들어 볼까요? 준비, 시작!', tplay: g.id === 'racket' ? '떨어뜨리면 거기까지! 두 분 다 떨어뜨리면 [지금 끝내기]를 누르세요.' : '응원이 필요합니다!', tend: g.id === 'racket' ? '상대 팀, 몇 번 셌나요? 큰 소리로 말해 주세요!' : '손 떼세요! 하나, 둘, 다 같이 세어 볼까요?', tshow: g.win ? '박수 한번 주세요!' : '동점입니다! 이대로 갈까요, 한 판 더 할까요?', topic: '첫 번째 분은 공을 들어 주세요. 주제는 화면에!', burning: '빨리빨리! 말해야 넘길 수 있습니다!', boom: '자, 공 들고 계신 분 일어나 주세요!', boomed: '다음 판은 방금 걸린 분부터 시작합니다.', q: g.id === 'face' ? '이름을 먼저 외치는 분이 이깁니다!' : '노래 나갑니다! 아는 분은 손을 번쩍 들어 주세요. 먼저 든 분을 지목합니다.', a: '정답 공개! 다음 문제 갑니다.', result: winner(g) ? '이번 게임의 승자는!' : '무승부입니다! 기본은 두 팀 모두 점수, 분위기를 봐서 한 판 더 하셔도 됩니다.' }[g.phase] || '';
}

/* ---------- 화면 그리기 ---------- */
const tvOpen = () => { try { return tv && !tv.closed && tv.document && tv.document.getElementById('stage'); } catch (e) { return false; } };
function fit(d) { const box = d.querySelector('.stagebox'), st = d.getElementById('stage'); if (!box || !st) return; const w = box.clientWidth, h = box.clientHeight, k = Math.min(w / 1920, h / 1080); st.style.transform = `translate(${(w - 1920 * k) / 2}px,${(h - 1080 * k) / 2}px) scale(${k})`; }
let lastStage = '';
function drawStage() {
  const h = stageHTML();
  if (h !== lastStage) { $('#stage').innerHTML = h; lastStage = h; }
  if (tvOpen()) { const e = tv.document.getElementById('stage'); if (tv.lastStage !== h) { e.innerHTML = h; tv.lastStage = h; } }
}
// 콩 옮기기 설명 화면이 떠 있는 동안 노트북과 TV 화면을 함께 움직인다
let beanAt = 0;
setInterval(() => {
  const e = [document, ...(tvOpen() ? [tv.document] : [])].flatMap(d => [...d.querySelectorAll('.beanshow')]);
  if (!e.length) { beanAt = 0; return; }
  beanAt ||= Date.now(); const h = beanSVG((Date.now() - beanAt) / 1000); e.forEach(x => x.innerHTML = h);
}, 33);
function render() {
  if (!(S.screen === 'game' && S.g && S.g.id === 'song' && (S.g.phase === 'q' || S.g.phase === 'a' || (ytChecking && S.g.phase === 'intro')))) stopSong();
  $('#yt').hidden = !(yt || ytP) || S.single || !(S.screen === 'game' && S.g && S.g.id === 'song');
  document.body.className = 'mc' + (S.single && !['edit', 'draw', 'title'].includes(S.screen) ? ' single' : '');
  drawStage();
  $('#nav').innerHTML = [['title', '처음'], ['draw', '팀 뽑기'], ['menu', '게임'], ['score', '점수판'], ['final', '최종 발표'], ['edit', '문제 편집']].map(([k, l]) => `<button class="${S.screen === k || (k === 'menu' && S.screen === 'game') ? 'on' : ''}" onclick="act('go','${k}')">${l}</button>`).join('') +
    `<span class="sp"></span>${B('되돌리기', 'undo', '', '', 'Z')}${B(S.mute ? '소리 켜기' : '소리 끄기', 'mute')}${B(S.single ? '두 화면 모드' : '한 화면 모드', 'single')}<button onclick="openTV()">TV 화면 열기</button>`;
  const y = $('#panel').scrollTop;
  $('#panel').innerHTML = panelHTML() + `<div class="adj">${['b', 'w'].map(t => `<div class="row"><span class="sc">${T[t]} ${S.pts[t]}</span>${[-10, 10, 50].map(n => `<button onclick="act('adj','${t},${n}')">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>`).join('')}<span class="hint">응원 점수, 판정 정정용${saveOk ? '' : ' · 주의: 이 브라우저에서는 자동 저장이 안 됩니다'}</span></div>`;
  $('#panel').scrollTop = y;
  $('#script').innerHTML = '<small style="opacity:.7">참고 멘트</small><br>' + scriptHTML();
  fit(document); if (tvOpen()) fit(tv.document);
  paint(); save();
}
function openTV() {
  if (tvOpen()) tv.close();
  tv = window.open('', 'orakgwan_tv' + Date.now(), 'width=960,height=540');
  if (!tv) return toast('팝업이 막혔습니다. 주소창 오른쪽에서 팝업을 허용하세요');
  const d = tv.document; d.open(); d.write('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>오락관 TV 화면</title><style>' + $('#css').textContent + '</style></head><body class="tv"><div class="stagebox"><div class="stage" id="stage"></div></div></body></html>'); d.close();
  tv.lastStage = ''; tv.onresize = () => fit(tv.document);
  d.onclick = () => { if (!d.fullscreenElement) d.documentElement.requestFullscreen().catch(() => {}); };
  d.onkeydown = key; S.single = false; render();
}
ACT.sound = () => snd.fan();
ACT.printM = () => {
  const n = people().length || 25, all = lines('mission'), m = Array.from({ length: Math.max(n + 2, 25) }, (_, i) => all[i % all.length]);
  const w = window.open('', '_blank'); if (!w) return toast('팝업을 허용하세요');
  w.document.write('<!DOCTYPE html><meta charset="utf-8"><title>비밀 미션</title><style>body{font-family:"Malgun Gothic",sans-serif;display:grid;grid-template-columns:1fr 1fr;margin:0}div{border:1px dashed #888;padding:22px;min-height:120px;break-inside:avoid;font-size:17px;line-height:1.5;word-break:keep-all}b{display:block;font-size:13px;margin-bottom:8px}</style>' + shuffle(m).map(x => `<div><b>비밀 미션 (아무에게도 보여 주지 말 것)</b>${esc(x)}<br><small>기한: 내일 아침 식사 전</small></div>`).join('')); w.document.close(); setTimeout(() => w.print(), 300);
};
ACT.exportF = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ names: S.names, order: S.order, reps: S.reps, roster: S.roster, custom: S.custom })], { type: 'application/json' })); a.download = '오락관_백업.json'; a.click(); };
ACT.importF = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { try { const o = JSON.parse(await i.files[0].text()); if (typeof o.names !== 'string' || !o.roster || !Array.isArray(o.roster.b) || !Array.isArray(o.roster.w) || typeof o.custom !== 'object' || Object.values(o.custom).some(v => typeof v !== 'string')) throw 0; S.names = o.names; S.roster = o.roster; S.order = Array.isArray(o.order) ? o.order : []; S.shown = S.order.length; S.reps = o.reps && typeof o.reps === 'object' ? o.reps : {}; S.custom = o.custom; render(); toast('가져왔습니다'); } catch (e) { toast('오락관 백업 파일이 아닙니다'); } }; i.click(); };

function key(e) {
  const tg = e.target.tagName, typing = tg === 'INPUT' || tg === 'TEXTAREA';
  if (typing) { if (tg === 'INPUT' && e.key === 'Enter' && S.screen === 'game') { e.preventDefault(); act('next'); } return; }
  if (e.repeat || e.altKey || e.metaKey || (e.ctrlKey && e.code !== 'KeyZ')) return;
  const g = S.g, game = S.screen === 'game' && g, c = e.code;
  if (c === 'KeyZ') { e.preventDefault(); return undo(); }
  if (c === 'KeyP') return act('pause');
  if (c === 'Space') {
    e.preventDefault();
    if (game) return act('next');
    if (S.screen === 'score' || S.screen === 'break') return act('go', 'menu');
    if (S.screen === 'final') return act('reveal');
    if (S.screen === 'ten' && g.phase !== 'tenrun') return act('tenGo');
    if (S.screen === 'title') return act('go', 'draw');
    if (S.screen === 'draw') return rev ? act('show1') : !S.order.length ? act('drawTeams') : drawn() ? act('go', 'menu') : act('show1');
    return;
  }
  const t = c === 'KeyF' ? 'b' : c === 'KeyJ' ? 'w' : null;
  if (t && S.screen === 'ten') return act('tenHit', t);
  if (!game) return;
  if (t) { if (g.phase === 'boom') act('held', t); else if (g.phase === 'q') act('quiz', t); }
  if (c === 'KeyX') { if (g.phase === 'play') act('pass'); else if (g.phase === 'q') act('quiz', ''); }
  if (c === 'KeyV') { if (g.phase === 'play' && GAMES[g.id].hide) act('peek'); else if (g.phase === 'q' && g.id === 'song' && !g.open) act('open'); }
}
if (!PRESET.demo) {
document.onkeydown = key;
// 유튜브 화면을 클릭한 뒤에도 단축키가 듣도록 조작 권한을 되찾는다
window.addEventListener('blur', () => setTimeout(() => { if (document.activeElement && document.activeElement.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); } }, 300));
loadSongs();
window.onresize = () => fit(document);
window.onpagehide = () => { save(); if (tvOpen()) tv.close(); };
render();
if (document.fonts) document.fonts.ready.then(() => fit(document));
}

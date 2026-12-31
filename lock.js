// 진행용 파일을 비밀번호로 잠가 docs/에 넣는다. 실행: python3 build.py && node lock.js
// 비밀번호는 local/비밀번호.txt 에서 읽는다. local/ 폴더는 GitHub에 올라가지 않는다.
const fs = require('fs'), path = require('path'), { webcrypto: { subtle }, randomBytes } = require('crypto');
const at = f => path.join(__dirname, f), ITER = 3000000;
(async () => {
  const pw = fs.readFileSync(at('local/비밀번호.txt'), 'utf8').normalize('NFC').replace(/\s/g, '');
  if (!pw) throw new Error('local/비밀번호.txt 가 비어 있습니다');
  const salt = randomBytes(16), iv = randomBytes(12);
  const base = await subtle.importKey('raw', Buffer.from(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = Buffer.from(await subtle.encrypt({ name: 'AES-GCM', iv }, key, fs.readFileSync(at('오락관_행사용.html'))));
  fs.writeFileSync(at('docs/play.bin'), Buffer.concat([salt, iv, ct]));
  fs.writeFileSync(at('docs/play.html'), fs.readFileSync(at('src/play.html'), 'utf8').replace('/*ITER*/0', ITER));
  console.log('완료: docs/play.html, docs/play.bin', Math.round(ct.length / 1024), 'KB');
})();

"""src/ 폴더의 파일을 합쳐 '오락관.html'을 만든다. 실행: python3 build.py
local/행사.json 이 있으면 행사명과 명단이 들어간 '오락관_행사용.html'도 만든다.
(둘 다 .gitignore에 있어 GitHub에 올라가지 않는다. 형식: {"id":"1","event":"행사명","names":["이름 코치","이름"]})"""
import base64, json, pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
b64 = lambda n: base64.b64encode((src / "font" / n).read_bytes()).decode()
read = lambda n: (src / n).read_text(encoding="utf-8")
css = read("style.css").replace("%KO%", b64("korean.woff2")).replace("%LA%", b64("latin.woff2"))
# 인물 사진: src/faces/faces.json (sample이 true인 사진은 초안 페이지 예시용이라 실제 문제에서 뺀다)
faces = json.loads(read("faces/faces.json"))
uri = lambda f: "data:image/jpeg;base64," + base64.b64encode((src / "faces" / f["file"]).read_bytes()).decode()
pool = json.dumps({f["name"]: uri(f) for f in faces if not f.get("sample")}, ensure_ascii=False)
base = read("index.html").replace("/*FACES*/{}", pool).replace("/*KR*/[]", json.dumps([f["name"] for f in faces if f.get("kr")], ensure_ascii=False)).replace("/*CSS*/", css).replace("/*DATA*/", read("data.js") + "\n" + read("show.js")).replace("/*APP*/", read("app.js"))
(root / "오락관.html").write_text(base, encoding="utf-8")
print("완료: 오락관.html")
local = root / "local" / "행사.json"
if local.exists():
    c = json.loads(local.read_text(encoding="utf-8"))
    c["names"] = "\n".join(c["names"])
    preset = json.dumps(c, ensure_ascii=False).replace("<", "\\u003c")
    (root / "오락관_행사용.html").write_text(base.replace("/*PRESET*/{}", preset), encoding="utf-8")
    print("완료: 오락관_행사용.html")

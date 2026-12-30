"""src/ 폴더의 파일을 합쳐 '오락관.html' 하나로 만든다. 실행: python3 build.py"""
import base64, pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
b64 = lambda n: base64.b64encode((src / "font" / n).read_bytes()).decode()
read = lambda n: (src / n).read_text(encoding="utf-8")
html = read("index.html")
html = html.replace("/*CSS*/", read("style.css").replace("%KO%", b64("korean.woff2")).replace("%LA%", b64("latin.woff2")))
html = html.replace("/*DATA*/", read("data.js")).replace("/*APP*/", read("app.js"))
(root / "오락관.html").write_text(html, encoding="utf-8")
print("완료: 오락관.html", len(html) // 1024, "KB")

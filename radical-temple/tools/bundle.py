import json, re, sys, pathlib
g = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
rd = lambda p: (g / p).read_text(encoding='utf8')
css = '\n'.join(rd(p) for p in ['style-pack/tokens.css','style-pack/kit.css','style-pack/theme.css','style.css'])
css = re.sub(r'@font-face\s*\{[^}]*\}', '', css)
table = json.loads(rd('i18n/en.json'))
i18n = rd('i18n.js')
old = "fetch(new URL(`i18n/${lang}.json`, document.currentScript.src))\n    .then((response) => {\n      if (!response.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${response.status}`);\n      return response.json();\n    })"
assert old in i18n
i18n = i18n.replace(old, 'Promise.resolve(' + json.dumps(table, ensure_ascii=False) + ')')
safe = lambda s: s.replace('</script', '<\\/script')
html = rd('index.html')
html = re.sub(r'<link rel="stylesheet" href="style-pack/entry.css"[^>]*>\s*<link rel="stylesheet" href="style.css" />',
              lambda m: '<style>\n' + css + '\n</style>', html)
for name, body in [('ga-kernel.js', rd('ga-kernel.js')), ('rules.js', rd('rules.js')), ('i18n.js', i18n), ('main.js', rd('main.js'))]:
    tag = f'<script src="{name}"></script>'
    assert tag in html, name
    html = html.replace(tag, "<script>\n" + safe(body) + "\n</script>")
assert 'href="style' not in html
out.write_text(html, encoding='utf8'); print(out, len(html))

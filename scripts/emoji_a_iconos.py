"""Cambia los emojis de los títulos de Elementor (✉ ☎ 📍 🗓 📄) por íconos nativos: el widget Título pasa a
«Lista de íconos» con el mismo texto, enlace, color y tipografía. Así en WordPress se ven íconos y no emojis.
Uso: python3 scripts/emoji_a_iconos.py elementor/*.json   (los generadores lo aplican solos al guardar)."""
import json, re, sys, secrets

ICONOS = {'✉': ('far fa-envelope', 'fa-regular'), '☎': ('fas fa-phone', 'fa-solid'), '📍': ('fas fa-map-marker-alt', 'fa-solid'),
          '🗓': ('far fa-calendar-alt', 'fa-regular'), '📄': ('far fa-file-alt', 'fa-regular')}
RE = re.compile('^\\s*(' + '|'.join(map(re.escape, ICONOS)) + ')\\ufe0f?\\s*|\\s*(' + '|'.join(map(re.escape, ICONOS)) + ')\\ufe0f?\\s*$')


def _a_lista(w):
    st = w['settings']
    m = RE.search(st.get('title', ''))
    if not m:
        return w
    emo = m.group(1) or m.group(2)
    texto = RE.sub('', st['title']).strip()
    val, lib = ICONOS[emo]
    item = {'_id': secrets.token_hex(4)[:7], 'text': texto, 'selected_icon': {'value': val, 'library': lib}}
    if st.get('link', {}).get('url'):
        item['link'] = st['link']
    color = st.get('title_color', '#231B2B')
    nuevo = {'icon_list': [item], 'view': 'traditional', 'icon_color': color, 'text_color': color, 'icon_size': {'unit': 'px', 'size': 18, 'sizes': []},
             'text_indent': {'unit': 'px', 'size': 10, 'sizes': []}}
    for k, v in st.items():
        if k.startswith('typography_'):
            nuevo['icon_typography_' + k[len('typography_'):]] = v
        elif k.startswith('_'):
            nuevo[k] = v
    return {**w, 'widgetType': 'icon-list', 'settings': nuevo}


def convertir(o):
    if isinstance(o, dict):
        if o.get('elType') == 'widget' and o.get('widgetType') == 'heading':
            o = _a_lista(o)
        return {k: convertir(v) for k, v in o.items()}
    if isinstance(o, list):
        return [convertir(x) for x in o]
    return o


if __name__ == '__main__':
    for f in sys.argv[1:]:
        raw = open(f, encoding='utf-8').read()
        if not any(e in raw for e in ICONOS):
            continue
        m = re.match(r'\{\n( +)"', raw)
        d = convertir(json.loads(raw))
        open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=len(m.group(1)) if m else None) + ('\n' if raw.endswith('\n') else ''))
        print(f, sum(json.dumps(d, ensure_ascii=False).count(e) for e in ICONOS), 'emojis quedan')

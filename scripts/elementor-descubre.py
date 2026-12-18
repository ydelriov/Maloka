#!/usr/bin/env python3
"""Genera la página Descubre para Elementor a partir de src/data/descubre-v13.json (el mismo dato de la maqueta).

    python3 scripts/elementor-descubre.py [ruta/a/elementor_helpers.py]

Escribe en elementor/ tres partes (Elementor se cuelga si importa muchas fotos de una vez):
  descubre-v13-parte1.json  Cabecera, anclas y Conoce Maloka
  descubre-v13-parte2.json  Experiencias (15 salas, exposiciones y cine)
  descubre-v13-parte3.json  Recursos educativos y Noticias (Loop Grid con la plantilla de noticia)

Usa los helpers del skill elementor-converter (elementor_helpers.py); si no se pasa la ruta, los busca en ~/.claude.
Solo contenedores y widgets nativos; la última sección (Noticias) va en blanco, nunca en noche, para no unirse al footer.
"""
import glob, json, pathlib, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ayuda = sys.argv[1] if len(sys.argv) > 1 else next(iter(sorted(glob.glob(str(pathlib.Path.home() / '.claude/**/elementor_helpers.py'), recursive=True))), None)
if not ayuda:
    sys.exit('No encuentro elementor_helpers.py: pasa su ruta como primer argumento.')
sys.path.insert(0, str(pathlib.Path(ayuda).parent))
from elementor_helpers import *  # noqa: E402,F401

d = json.loads((RAIZ / 'src/data/descubre-v13.json').read_text())
F = 'Montserrat'
NOCHE, HUESO, BLANCO = '#231B2B', '#F4F1EC', '#FFFFFF'
LAV_OSC, LAV, TX2, TX2OSC = '#6B5BD6', '#B4A5F5', '#4F4955', '#D9D3E0'
PASTEL = {'amarillo': '#FFE25C', 'cielo': '#9CCBF2', 'salmon': '#F4A39A', 'menta': '#9FE8C8', 'lavanda': LAV}


def T(size, weight='400', lh=None, prefix='typography', t=None, m=None, ls=None):
    return typo(prefix, size=size, size_t=t, size_m=m, weight=weight, lh=lh, ls=ls, family=F)


def H(txt, tag='div', color=NOCHE, **kw):
    return widget('heading', {'title': txt, 'header_size': tag, 'title_color': color, **kw})


def P(html, color=TX2, **kw):
    return widget('text-editor', {'editor': html, 'text_color': color, **kw})


def ante(txt, color=LAV_OSC):
    return H(txt, color=color, **T(18, '600', 1.4, m=16))


def h2(txt, color=NOCHE):
    return H(txt, 'h2', color, **T(40, '700', 1.1, t=34, m=28, ls=-0.015))


def lead(txt, color=TX2):
    return P(f'<p>{txt}</p>', color, **T(18, '400', 1.55, m=16))


def enlace(txt, href, color=NOCHE, size=16, ext=False):
    return H(txt, color=color, link=url(href, external=ext), _element_width='auto', _padding=dim(0, 0, 2, 0),
             _border_border='solid', _border_width=dim(0, 0, 2, 0), _border_color=color, **T(size, '700', 1.3))


def tag(txt, bg, fg=NOCHE):
    return H(txt, color=fg, _background_background='classic', _background_color=bg, _padding=dim(5, 12),
             _element_width='auto', **T(14, '700', 1.4))


def foto(src, alt='', h=None, hm=None):
    s = {'image': media(src, alt=alt), 'image_size': 'full', 'caption_source': 'none', 'link_to': 'none', 'width': sz(100, '%')}
    if h:
        s.update({'height': sz(h), 'height_mobile': sz(hm or h), 'object-fit': 'cover'})
    return widget('image', s)


def seccion(elems, bg, sid=None, pad=96, **kw):
    s = {'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'column', 'flex_gap': gap(40), 'flex_gap_mobile': gap(28),
         'padding': dim(pad, 80), 'padding_tablet': dim(80, 40), 'padding_mobile': dim(64, 16),
         'background_background': 'classic', 'background_color': bg}
    if sid:
        s['_element_id'] = sid
    s.update(kw)
    return container(s, elems, inner=False)


def dos(izq, der, w=(48, 48), gap_px=64, align='flex-start'):
    return container({'flex_direction': 'row', 'content_width': 'full', 'flex_wrap': 'nowrap', 'flex_direction_tablet': 'column',
                      'flex_direction_mobile': 'column', 'flex_gap': gap(gap_px), 'flex_gap_tablet': gap(40), 'flex_align_items': align}, [
        col(izq, gap_px=16, width=sz(w[0], '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start'),
        col(der, gap_px=16, width=sz(w[1], '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))])


def grilla(hijos, n, nt=2, nm=1, g=24, gr=None, gm=None, **kw):
    a = {'unit': 'custom', 'size': 'auto', 'sizes': []}
    st = {'container_type': 'grid', 'content_width': 'full', 'grid_columns_grid': {'unit': 'fr', 'size': n, 'sizes': []},
          'grid_columns_grid_tablet': {'unit': 'fr', 'size': nt, 'sizes': []}, 'grid_columns_grid_mobile': {'unit': 'fr', 'size': nm, 'sizes': []},
          'grid_rows_grid': a, 'grid_rows_grid_tablet': a, 'grid_rows_grid_mobile': a, 'grid_auto_flow': 'row',
          'grid_gaps': gap(g, gr if gr is not None else g), 'grid_gaps_mobile': gap(gm if gm is not None else g), 'grid_align_items': 'stretch'}
    st.update(kw)
    return container(st, hijos)


def anclas():
    items = [('Conoce Maloka', 'conoce'), ('Experiencias', 'experiencias'), ('Recursos educativos', 'recursos'), ('Noticias', 'noticias')]
    return container({'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'row', 'flex_wrap': 'wrap', 'flex_gap': gap(4, 0),
                      'padding': dim(0, 80), 'padding_tablet': dim(0, 40), 'padding_mobile': dim(0, 12), 'background_background': 'classic',
                      'background_color': BLANCO, 'border_border': 'solid', 'border_width': dim(1, 0, 1, 0), 'border_color': 'rgba(35,27,43,0.16)',
                      'sticky': 'top', 'sticky_on': ['desktop', 'tablet', 'mobile'], 'sticky_offset': 80, 'sticky_offset_tablet': 72,
                      'sticky_offset_mobile': 72, 'z_index': 50, 'html_tag': 'nav'},
                     [H(t, link=url(f'#{i}'), _padding=dim(18, 14), _padding_mobile=dim(12, 8), **T(15, '600', 1.3, m=14)) for t, i in items], inner=False)


# ---------- Parte 1 · Cabecera, anclas y Conoce Maloka ----------
co = d['conoce']
cabecera = seccion([H('Inicio / Descubre', color=TX2, link=url('/'), **T(14, '600', 1.4)),
                    H(d['hero']['titulo'], 'h1', **T(40, '700', 1.1, t=34, m=28, ls=-0.015)),
                    P(f"<p>{d['hero']['lead']}</p>", _element_width='initial', _element_custom_width=sz(680), _element_custom_width_mobile=sz(100, '%'), **T(16, '400', 1.5))],
                   HUESO, pad=32, flex_gap=gap(10), padding=dim(32, 80, 40, 80), padding_tablet=dim(28, 40), padding_mobile=dim(24, 16, 28, 16))
cifra = lambda c: col([H(c['valor'], **T(36, '700', 1.1, t=30, m=26)), H(c['label'], color=TX2, **T(14, '400', 1.4))], gap_px=4,
                      padding=dim(16, 12, 0, 0), padding_mobile=dim(14, 0))
fotos = grilla([foto(f['imagen'], f['alt'], 300, 200) for f in co['fotos'][:1]], 1, 1, 1, g=12)
fotos2 = grilla([foto(f['imagen'], f['alt'], 300, 170) for f in co['fotos'][1:]], 2, 2, 2, g=12)


def ficha(img, ante_t, titulo, texto, bg, link=None, boton=None):
    cuerpo = [H(ante_t, color=LAV_OSC, **T(14, '700', 1.4)), H(titulo, 'h3', **T(22, '700', 1.2, m=20)), P(f'<p>{texto}</p>', NOCHE if link else TX2, **T(15, '400', 1.6))]
    if boton:
        cuerpo.append(enlace(boton, link, ext=True))
    return container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(24),
                      'flex_gap_mobile': gap(16), 'flex_align_items': 'flex-start', 'padding': dim(24), 'padding_mobile': dim(18),
                      'background_background': 'classic', 'background_color': bg},
                     [col([foto(img, '', 160, 96)], width=sz(28, '%'), width_mobile=sz(30, '%')),
                      col(cuerpo, gap_px=10, width=sz(68, '%'), width_mobile=sz(66, '%'), flex_align_items='flex-start')])


conoce = seccion([
    dos([ante('Conoce Maloka'), h2(co['titulo']), lead(co['parrafos'][0])] + [P(f'<p>{p}</p>', **T(16, '400', 1.6)) for p in co['parrafos'][1:]]
        + [grilla([cifra(c) for c in co['cifras']], 3, 3, 1, g=0, border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE)],
        [fotos, fotos2]),
    grilla([ficha(co['presidenta']['imagen'], 'Nuestra presidenta', co['presidenta']['nombre'], co['presidenta']['texto'], HUESO),
            ficha(co['libro']['imagen'], 'Nuestra historia', co['libro']['titulo'], co['libro']['texto'], PASTEL['amarillo'], co['libro']['url'], 'Leer el libro ↗')],
           2, 1, 1, g=24),
    container({'flex_direction': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(28, 12), 'flex_align_items': 'center',
               'padding': dim(20, 0, 0, 0), 'border_border': 'solid', 'border_width': dim(2, 0, 0, 0), 'border_color': NOCHE},
              [H('Transparencia y gestión', color=LAV_OSC, _element_width='auto', **T(14, '700', 1.4))]
              + [enlace(f"{l['texto']} ↗", l['url'], ext=True, size=15) for l in co['enlaces']]),
], BLANCO, 'conoce')

# ---------- Parte 2 · Experiencias ----------
ex = d['experiencias']
tipo = {t['id']: t for t in ex['tipos']}
tarjeta = lambda it: col([foto(it['imagen'], '', 300, 160), tag(tipo[it['tipo']]['label'], PASTEL[tipo[it['tipo']]['color']]),
                          H(it['titulo'], 'h3', BLANCO, **T(20, '700', 1.2, m=16)), H(it['texto'], color=TX2OSC, **T(14, '400', 1.5))],
                         gap_px=10, flex_align_items='flex-start', html_tag='a', link=url(it['url'], external=True))
experiencias = seccion([
    container({'flex_direction': 'column', 'content_width': 'full', 'flex_gap': gap(10)}, [ante('Experiencias', LAV), h2(ex['titulo'], BLANCO), lead(ex['texto'], TX2OSC)]),
    grilla([tarjeta(it) for it in ex['items']], 4, 3, 2, g=20, gr=40, gm=12),
], NOCHE, 'experiencias')

# ---------- Parte 3 · Recursos educativos y Noticias ----------
re_ = d['recursos']
cat = {c['id']: c for c in re_['categorias']}
accion = lambda r: {'Carpeta': 'Abrir carpeta ↗', 'Spotify': 'Escuchar ↗', 'Libro': 'Leer ↗'}.get(r['formato'], 'Descargar ↓')


def fila(r, color, corto=False):
    textos = [H(r['titulo'], **T(16, '700', 1.35))] + ([] if corto else [H(r['texto'], color=TX2, **T(14, '400', 1.45))]) + [H(r['publico'], color=LAV_OSC, **T(13, '600', 1.4))]
    return container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(16),
                      'flex_gap_mobile': gap(12), 'flex_align_items': 'center', 'padding': dim(16, 8), 'padding_mobile': dim(14, 4),
                      'border_border': 'solid', 'border_width': dim(0, 0, 1, 0), 'border_color': 'rgba(35,27,43,0.25)',
                      'background_hover_background': 'classic', 'background_hover_color': color,
                      'html_tag': 'a', 'link': url(r['url'], external=True)},
                     [H(r['formato'].upper(), color, align='center', _element_width='initial', _element_custom_width=sz(76), _element_custom_width_mobile=sz(68),
                        _padding=dim(8, 4), _background_background='classic', _background_color=NOCHE, **T(12, '700', 1.2)),
                      col(textos, gap_px=2, width=sz(70, '%'), width_mobile=sz(72, '%'), _flex_size='grow'),
                      H(accion(r), _element_width='auto', hide_mobile='hidden-mobile', **T(14, '700', 1.3))])


bloques = [container({'flex_direction': 'column', 'content_width': 'full', 'flex_gap': gap(10)},
                     [ante(f'Recursos educativos · {sum(len(c["items"]) for c in re_["colecciones"])} gratis'), h2(re_['titulo']), lead(re_['texto'])])]
for c in re_['categorias']:
    color = PASTEL[c['color']]
    grupo = [H(c['label'], 'h3', _padding=dim(0, 0, 0, 14), _border_border='solid', _border_width=dim(0, 0, 0, 8), _border_color=color,
               **T(24, '700', 1.2, t=22, m=20))]
    for colc in [x for x in re_['colecciones'] if x['id'] == c['id']]:
        if colc.get('titulo'):
            grupo += [H(colc['titulo'], **T(18, '700', 1.3)),
                      P(f"<p>{colc['texto']} <a href=\"{colc['url']}\" target=\"_blank\" rel=\"noopener\"><strong>Conoce el proyecto ↗</strong></a></p>", **T(15, '400', 1.5))]
        grupo.append(grilla([fila(r, color, corto=bool(colc.get('titulo'))) for r in colc['items']], 2, 1, 1, g=32, gr=0, gm=0,
                            border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE))
    bloques.append(col(grupo, gap_px=14, _element_id=f"recursos-{c['id']}"))
bloques.append(P('<p>En WordPress cada material es un «recurso» (archivo o enlace, tipo y público). Esta sección puede pasar a un Loop Grid '
                 'del tipo de contenido «recursos» para que el equipo los agregue sin tocar el diseño.</p>', **T(14, '400', 1.5)))
recursos = seccion(bloques, HUESO, 'recursos', flex_gap=gap(48))

noticias = seccion([
    container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full', 'flex_justify_content': 'space-between',
               'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
              [col([ante('Lo último'), h2('Noticias')], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%')), enlace('Ver todas las noticias →', '/noticias/')]),
    widget('loop-grid', {'template_id': '@loop:noticia', '_skin': 'post', 'columns': 3, 'columns_tablet': 2, 'columns_mobile': 1, 'posts_per_page': 3,
                         'post_query_post_type': 'post', 'column_gap': sz(24), 'row_gap': sz(24)}),
], BLANCO, 'noticias')

for n, nombre, secs in [(1, 'Cabecera, anclas y Conoce Maloka', [cabecera, anclas(), conoce]), (2, 'Experiencias', [experiencias]),
                        (3, 'Recursos educativos y Noticias', [recursos, noticias])]:
    tpl = template(f'Descubre V13 · parte {n} · {nombre}', secs, ttype='container')
    print(f'PARTE {n}')
    validate(tpl)
    save(tpl, RAIZ / f'elementor/descubre-v13-parte{n}.json')

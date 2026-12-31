#!/usr/bin/env python3
"""Genera la página de cada proyecto de Crea con Maloka para Elementor a partir de src/data/proyectos-v13.json
(los mismos datos de la maqueta /seleccion/crea-con-maloka/<línea>/<proyecto>/).

    python3 scripts/elementor-crea-proyectos.py [ruta/a/elementor_helpers.py]

Escribe en elementor/ un proyecto-<proyecto>-v13.json por cada uno de los 16 proyectos:
  1. Cabecera: texto sobre noche y foto a sangre · 2. Franja de cifras en el color de la línea
  3. El proyecto: ficha (aliado, año, lugar, línea, documentos) y texto · 4. Resultados numerados sobre noche
  5. Guías para descargar · 6. Galería · 7. Sobre el aliado · 8. Otros proyectos (noche)
  9. Hablemos (lavanda; amarillo en la línea lavanda): la última sección nunca va en noche.
Usa los helpers del skill elementor-converter; si no se pasa la ruta, los busca en ~/.claude. Solo widgets nativos.
"""
import glob, json, pathlib, sys
from urllib.parse import quote

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ayuda = sys.argv[1] if len(sys.argv) > 1 else next(iter(sorted(glob.glob(str(pathlib.Path.home() / '.claude/**/elementor_helpers.py'), recursive=True))), None)
if not ayuda:
    sys.exit('No encuentro elementor_helpers.py: pasa su ruta como primer argumento.')
sys.path.insert(0, str(pathlib.Path(ayuda).parent))
from elementor_helpers import *  # noqa: E402,F401
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from emoji_a_iconos import convertir  # noqa: E402

c = json.loads((RAIZ / 'src/data/crea-v13.json').read_text())
pr = json.loads((RAIZ / 'src/data/proyectos-v13.json').read_text())['items']
site = json.loads((RAIZ / 'src/data/site.json').read_text())
lineas = {l['slug']: l for l in c['lineas']}
F = 'Montserrat'
NOCHE, CARBON, HUESO, BLANCO = '#231B2B', '#3A3242', '#F4F1EC', '#FFFFFF'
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


def seccion(elems, bg, pad=96, **kw):
    s = {'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'column', 'flex_gap': gap(40), 'flex_gap_mobile': gap(28),
         'padding': dim(pad, 80), 'padding_tablet': dim(80, 40), 'padding_mobile': dim(64, 16),
         'background_background': 'classic', 'background_color': bg}
    s.update(kw)
    return container(s, elems, inner=False)


def grilla(hijos, n, nt=2, nm=1, g=24, gm=None, **kw):
    a = {'unit': 'custom', 'size': 'auto', 'sizes': []}
    st = {'container_type': 'grid', 'content_width': 'full', 'grid_columns_grid': {'unit': 'fr', 'size': n, 'sizes': []},
          'grid_columns_grid_tablet': {'unit': 'fr', 'size': nt, 'sizes': []}, 'grid_columns_grid_mobile': {'unit': 'fr', 'size': nm, 'sizes': []},
          'grid_rows_grid': a, 'grid_rows_grid_tablet': a, 'grid_rows_grid_mobile': a, 'grid_auto_flow': 'row',
          'grid_gaps': gap(g, g), 'grid_gaps_mobile': gap(gm if gm is not None else g), 'grid_align_items': 'stretch'}
    st.update(kw)
    return container(st, hijos)


def cabeza(antetitulo, titulo, oscuro=False, link=None):
    t = col([ante(antetitulo, LAV if oscuro else LAV_OSC), h2(titulo, BLANCO if oscuro else NOCHE)], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%'))
    if not link:
        return t
    return container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full', 'flex_justify_content': 'space-between',
                      'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                     [t, enlace(link[0], link[1], BLANCO if oscuro else NOCHE)])


def ruta(p):
    return f"/crea-con-maloka/{p['linea']}/{p['slug']}/"


def tarjeta(p):
    l = lineas[p['linea']]
    return col([foto(p['imagen'], '', 300, 240), tag(p['aliado'].split(' · ')[0].split(' – ')[0], PASTEL[l['color']]),
                H(p['titulo'], 'h3', BLANCO, **T(24, '700', 1.2, m=20)), P(f"<p>{p['frase']}</p>", TX2OSC, **T(15, '400', 1.55)),
                enlace('Ver proyecto →', ruta(p), BLANCO, 16)], gap_px=10, flex_align_items='flex-start')


for p in pr:
    l = lineas[p['linea']]
    color = PASTEL[l['color']]
    correo = f"mailto:{c['correo']}?subject={quote('Crea con Maloka: un proyecto como ' + p['titulo'])}"
    s_ = []
    # 1 · Cabecera: dos columnas a sangre (texto sobre noche y foto); en tablet y celular la foto va arriba.
    texto = container({'flex_direction': 'column', 'content_width': 'full', 'flex_justify_content': 'flex-end', 'flex_align_items': 'flex-start', 'flex_gap': gap(16),
                       'width': sz(50, '%'), 'width_tablet': sz(100, '%'), 'width_mobile': sz(100, '%'),
                       'padding': dim(64, 64, 56, 80), 'padding_tablet': dim(32, 40, 48, 40), 'padding_mobile': dim(24, 16, 36, 16)},
                      [H(f"Inicio / Crea con Maloka / {l['titulo']} / {p['titulo']}", color='rgba(255,255,255,0.8)', **T(14, '600', 1.4)),
                       tag(l['titulo'], color), H(p['titulo'], 'h1', BLANCO, **T(64, '700', 1.04, t=48, m=38, ls=-0.025)),
                       P(f"<p>{p['frase']}</p>", TX2OSC, _element_width='initial', _element_custom_width=sz(520), _element_custom_width_mobile=sz(100, '%'), **T(19, '400', 1.5, m=17)),
                       H(f"Con <strong>{p['aliado']}</strong>", 'p', BLANCO, _padding=dim(16, 0, 0, 0), _border_border='solid', _border_width=dim(2, 0, 0, 0),
                         _border_color=color, **T(17, '500', 1.4))])
    foto_h = foto(p['imagen'], f"{p['titulo']}: foto del proyecto", 560, 280)
    foto_h['settings']['height_tablet'] = sz(400)
    img = container({'flex_direction': 'column', 'content_width': 'full', 'width': sz(50, '%'), 'width_tablet': sz(100, '%'), 'width_mobile': sz(100, '%'),
                     'padding': dim(0), 'order_tablet': -1, 'order_mobile': -1}, [foto_h])
    s_.append(container({'content_width': 'full', 'flex_direction': 'row', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap',
                         'flex_gap': gap(0), 'padding': dim(0), 'background_background': 'classic', 'background_color': NOCHE}, [texto, img], inner=False))
    # 2 · Cifras
    s_.append(seccion([grilla([col([H(x['valor'], **T(36, '700', 1.1, t=30, m=26)), H(x['label'], **T(15, '600', 1.4, m=13))], gap_px=6) for x in p['cifras']],
                              len(p['cifras']), 2, 2, g=24)], color, pad=28, padding_tablet=dim(24, 40), padding_mobile=dim(18, 16)))
    # 3 · El proyecto: ficha a la izquierda, texto a la derecha
    ficha = [('Aliado', p['aliado'], None)] + ([('Año', p['anio'], None)] if p['anio'] else []) + ([('Dónde', p['lugar'], None)] if p['lugar'] else []) + \
            [('Línea', l['titulo'], f"/crea-con-maloka/{l['slug']}/")]
    izq = [col([H(k.upper(), color=TX2, **T(13, '700', 1.3, ls=0.06)), H(v, link=url(h) if h else None, **T(17, '600', 1.4)) if h else H(v, **T(17, '600', 1.4))],
               gap_px=2, padding=dim(14, 0), border_border='solid', border_width=dim(0, 0, 1, 0), border_color='rgba(35,27,43,0.2)') for k, v, h in ficha]
    izq = [col(izq, gap_px=0, border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE)]
    docs = [(f"↓  {d['texto']}", d['url'], True) for d in p['descargas']] + ([(f"↗  {p['enlace']['texto']}", p['enlace']['url'], True)] if p['enlace'] else []) + \
           ([('→  Visítalo en Maloka', f"/descubre/experiencias/{p['sala']}/", False)] if p['sala'] else [])
    if docs:
        izq.append(col([H('Documentos y enlaces', 'h2', **T(18, '700', 1.3))] +
                       [H(t, link=url(u, external=e), _background_background='classic', _background_color=color, _padding=dim(12, 14), **T(15, '700', 1.35)) for t, u, e in docs],
                       gap_px=4))
    der = [ante('El proyecto'), h2(p['frase'])] + [P(f'<p>{t}</p>', NOCHE if i == 0 else TX2, **(T(22, '400', 1.5, m=19) if i == 0 else T(18, '400', 1.7, m=16)))
                                                  for i, t in enumerate(p['parrafos'])]
    if p['lugares']:
        der.append(grilla([col([H(f"📍 {x['titulo']}", 'h3', **T(19, '700', 1.3)), P(f"<p>{x['texto']}</p>", **T(15, '400', 1.5))], gap_px=4, padding=dim(20),
                               background_background='classic', background_color=HUESO, border_border='solid', border_width=dim(4, 0, 0, 0), border_color=color)
                           for x in p['lugares']], 2, 2, 1, g=16))
    s_.append(seccion([container({'flex_direction': 'row', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full',
                                  'flex_gap': gap(64), 'flex_gap_tablet': gap(40), 'flex_align_items': 'flex-start'},
                                 [col(izq, gap_px=32, width=sz(32, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), order_tablet=2, order_mobile=2),
                                  col(der, gap_px=18, width=sz(62, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))])], BLANCO))
    claros = iter([HUESO, BLANCO, HUESO])
    # 4 · Resultados
    if p['logros']:
        n = len(p['logros']['items'])
        s_.append(seccion([cabeza('Resultados', p['logros']['titulo'], True),
                           grilla([col([H(f'{i + 1:02d}', align='center', _element_width='initial', _element_custom_width=sz(56), _padding=dim(14, 0),
                                          _background_background='classic', _background_color=color, **T(22, '700', 1)),
                                        P(f'<p>{x}</p>', BLANCO, **T(17, '400', 1.55))], gap_px=16, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(20),
                                       background_background='classic', background_color=CARBON, border_border='solid', border_width=dim(6, 0, 0, 0), border_color=color)
                                   for i, x in enumerate(p['logros']['items'])], 3 if n > 4 else 2, 2, 1, g=16)], NOCHE))
    # 5 · Guías
    if p['guias']:
        bg = next(claros)
        s_.append(seccion([col([ante('Para descargar'), h2(p['guias']['titulo']), P(f"<p>{p['guias']['texto']}</p>", **T(18, '400', 1.55, m=16))], gap_px=10),
                           grilla([col([H(f'Guía {i + 1:02d}', color=color, _element_width='auto', _padding=dim(4, 10), _background_background='classic',
                                          _background_color=NOCHE, **T(13, '700', 1.3)),
                                        H(g['titulo'], 'h3', **T(19, '700', 1.3)), P(f"<p>{g['texto']}</p>", **T(14, '400', 1.5)),
                                        enlace('↓ Descargar PDF', g['url'], NOCHE, 15, True)], gap_px=10, flex_align_items='flex-start', padding=dim(24),
                                       background_background='classic', background_color=BLANCO if bg == HUESO else HUESO,
                                       border_border='solid', border_width=dim(2), border_color=NOCHE if bg == HUESO else HUESO)
                                   for i, g in enumerate(p['guias']['items'])], 3, 2, 1, g=16)], bg))
    # 6 · Galería
    if p['galeria']:
        k = min(len(p['galeria']), 3)
        s_.append(seccion([grilla([foto(g, f"{p['titulo']}: foto del proyecto", 300 if k > 1 else 520, 180 if k > 1 else 220) for g in p['galeria']], k, k, 2 if k > 1 else 1, g=16, gm=8)],
                          next(claros)))
    # 7 · Sobre el aliado
    if p['sobre']:
        so = p['sobre']
        s_.append(seccion([container({'flex_direction': 'row', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full',
                                      'flex_gap': gap(64), 'flex_gap_tablet': gap(32), 'flex_align_items': 'center', 'flex_align_items_tablet': 'flex-start'},
                                     [col([foto(so['logo'], p['aliado'])], gap_px=0, width=sz(32, '%'), width_tablet=sz(60, '%'), width_mobile=sz(100, '%'), padding=dim(40),
                                          background_background='classic', background_color=BLANCO, border_border='solid', border_width=dim(1), border_color='rgba(35,27,43,0.16)'),
                                      col([h2(so['titulo']), P(f"<p>{so['texto']}</p>", **T(18, '400', 1.65, m=16)), enlace(f"{so['enlace']['texto']} ↗", so['enlace']['url'], ext=True)],
                                          gap_px=16, width=sz(62, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start')])],
                          next(claros)))
    # 8 · Otros proyectos
    otros = [x for x in pr if x['linea'] == p['linea'] and x['slug'] != p['slug']][:3]
    otros += [x for x in pr if x['linea'] != p['linea']][:3 - len(otros)]
    s_.append(seccion([cabeza(l['titulo'], 'Otros proyectos de esta línea.' if len([x for x in otros if x['linea'] == p['linea']]) >= 3 else 'Más proyectos para inspirarte.',
                              True, ('Ver la línea →', f"/crea-con-maloka/{l['slug']}/")),
                       grilla([tarjeta(x) for x in otros], 3, 2, 1, g=24, gm=40)], NOCHE))
    # 9 · Hablemos: nunca noche, para no unirse con el footer
    s_.append(seccion([container({'flex_direction': 'row', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full',
                                  'flex_gap': gap(64), 'flex_gap_tablet': gap(32), 'flex_align_items': 'flex-end', 'flex_align_items_tablet': 'flex-start'},
                                 [col([ante('Crea con Maloka', NOCHE), H('¿Quieres crear algo así con nosotros?', 'h2', **T(64, '700', 1.05, t=48, m=38, ls=-0.025)),
                                       H('Hablemos de tu proyecto →', link=url(correo), _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid',
                                         _border_width=dim(0, 0, 3, 0), _border_color=NOCHE, **T(24, '700', 1.2, m=20))],
                                      gap_px=16, width=sz(58, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start'),
                                  col([H(f"✉  {c['correo']}", link=url(correo), **T(18, '600', 1.4)), H(f"☎  {site['telefono']}", link=url(f"tel:{site['telefonoHref']}"), **T(18, '600', 1.4))],
                                      gap_px=12, width=sz(36, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))])],
                      PASTEL['amarillo'] if l['color'] == 'lavanda' else LAV, _element_id='contacto'))
    tpl = template(f"Proyecto V13 · {p['titulo']}", s_, ttype='page')
    print(f"proyecto-{p['slug']}-v13")
    tpl = convertir(tpl)  # emojis (✉ ☎ 📍 🗓 📄) → íconos nativos (scripts/emoji_a_iconos.py)
    validate(tpl)
    save(tpl, RAIZ / f"elementor/proyecto-{p['slug']}-v13.json")

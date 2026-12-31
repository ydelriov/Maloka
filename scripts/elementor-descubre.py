#!/usr/bin/env python3
"""Genera las páginas de Descubre para Elementor a partir de src/data/descubre-v13.json y src/data/conoce-v13.json
(los mismos datos de la maqueta).

    python3 scripts/elementor-descubre.py [ruta/a/elementor_helpers.py]

Escribe en elementor/:
  descubre-v13.json                      Descubre (resumen: cabecera con mosaico, bento, experiencias, Conoce, recursos y noticias)
  descubre-conoce-maloka-v13.json        Conoce Maloka (qué es, cifras, fotos, presidenta, libro, tarjetas de gestión)
  conoce-<página>-v13.json (4)           Informes de gestión, Junta Directiva, Sistema Integrado de Gestión y
                                         Trabaja con nosotros (Sala de prensa es la página de Noticias)
  descubre-experiencias-v13.json         Experiencias: cabecera con mosaico, un bloque por tipo con tarjetas de foto y franja «Planea tu visita»
  experiencia-<sala>-v13.json (15)       La página de cada sala, exposición itinerante o cine
  descubre-recursos-educativos-v13.json  Recursos educativos (34 materiales)

Usa los helpers del skill elementor-converter (elementor_helpers.py); si no se pasa la ruta, los busca en ~/.claude.
Solo contenedores y widgets nativos; la última sección nunca va en noche, para no unirse al footer.
"""
import glob, json, pathlib, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ayuda = sys.argv[1] if len(sys.argv) > 1 else next(iter(sorted(glob.glob(str(pathlib.Path.home() / '.claude/**/elementor_helpers.py'), recursive=True))), None)
if not ayuda:
    sys.exit('No encuentro elementor_helpers.py: pasa su ruta como primer argumento.')
sys.path.insert(0, str(pathlib.Path(ayuda).parent))
from elementor_helpers import *  # noqa: E402,F401
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from emoji_a_iconos import convertir  # noqa: E402

d = json.loads((RAIZ / 'src/data/descubre-v13.json').read_text())
cv = json.loads((RAIZ / 'src/data/conoce-v13.json').read_text())
F = 'Montserrat'
NOCHE, HUESO, BLANCO, CARBON = '#231B2B', '#F4F1EC', '#FFFFFF', '#3A3242'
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


def lista(items, color=NOCHE, icon=('check', 'fa-solid'), size=16, divider=False, fsize=16, txt=NOCHE):
    s = {'icon_list': [{'_id': rid(), 'text': t, 'selected_icon': fa(*(i or icon)), 'link': {'url': ''}} for t, i in items],
         'view': 'traditional', 'icon_color': color, 'text_color': txt, 'icon_size': sz(size), 'space_between': sz(6), 'text_indent': sz(10),
         **T(fsize, '400', 1.5, prefix='icon_typography')}
    if divider:
        s.update({'divider': 'yes', 'divider_style': 'solid', 'divider_weight': sz(1), 'divider_color': 'rgba(35,27,43,0.25)', 'space_between': sz(28)})
    return widget('icon-list', s)


def anclas():
    items = [('Conoce Maloka', 'conoce'), ('Experiencias', 'experiencias'), ('Recursos educativos', 'recursos'), ('Noticias', 'noticias')]
    return container({'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'row', 'flex_wrap': 'wrap', 'flex_gap': gap(4, 0),
                      'padding': dim(0, 80), 'padding_tablet': dim(0, 40), 'padding_mobile': dim(0, 12), 'background_background': 'classic',
                      'background_color': BLANCO, 'border_border': 'solid', 'border_width': dim(1, 0, 1, 0), 'border_color': 'rgba(35,27,43,0.16)',
                      'sticky': 'top', 'sticky_on': ['desktop', 'tablet', 'mobile'], 'sticky_offset': 80, 'sticky_offset_tablet': 72,
                      'sticky_offset_mobile': 72, 'z_index': 50, 'html_tag': 'nav'},
                     [H(t, link=url(f'#{i}'), _padding=dim(18, 14), _padding_mobile=dim(12, 8), **T(15, '600', 1.3, m=14)) for t, i in items], inner=False)




def cabecera(migas, titulo, lead_t):
    return seccion([H(' / '.join(migas), color=TX2, **T(14, '600', 1.4)),
                    H(titulo, 'h1', **T(40, '700', 1.1, t=34, m=28, ls=-0.015)),
                    P(f'<p>{lead_t}</p>', _element_width='initial', _element_custom_width=sz(680), _element_custom_width_mobile=sz(100, '%'), **T(16, '400', 1.5))],
                   HUESO, pad=32, flex_gap=gap(10), padding=dim(32, 80, 40, 80), padding_tablet=dim(28, 40), padding_mobile=dim(24, 16, 28, 16))


def guardar(nombre, titulo, secs):
    tpl = template(titulo, secs, ttype='page')
    print(nombre)
    tpl = convertir(tpl)  # emojis (✉ ☎ 📍 🗓 📄) → íconos nativos (scripts/emoji_a_iconos.py)
    validate(tpl)
    save(tpl, RAIZ / f'elementor/{nombre}.json')


def fila_enlace(titulo, href, color, tag_t, img, texto, ej):
    return container({'flex_direction': 'row', 'flex_direction_tablet': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full',
                      'flex_gap': gap(32), 'flex_gap_mobile': gap(16), 'flex_align_items': 'center', 'flex_align_items_mobile': 'flex-start',
                      'padding': dim(24, 0), 'border_border': 'solid', 'border_width': dim(0, 0, 2, 0), 'border_color': NOCHE,
                      'background_hover_background': 'classic', 'background_hover_color': PASTEL[color], 'html_tag': 'a', 'link': url(href)},
                     [col([foto(img, '', 200, 96)], width=sz(16, '%'), width_tablet=sz(20, '%'), width_mobile=sz(26, '%')),
                      col([tag(tag_t, PASTEL[color]), H(titulo, 'h2', **T(40, '700', 1.1, t=34, m=22, ls=-0.015)),
                           P(f'<p>{texto}</p>', NOCHE, **T(17, '400', 1.5, m=15)), P(f'<p>{ej}</p>', **T(14, '400', 1.4))], gap_px=8,
                          flex_align_items='flex-start', width=sz(72, '%'), width_tablet=sz(68, '%'), width_mobile=sz(70, '%'), _flex_size='grow'),
                      widget('icon', {'selected_icon': fa('arrow-right'), 'view': 'framed', 'shape': 'square', 'primary_color': NOCHE, 'size': sz(24),
                                      'icon_padding': sz(18), 'border_width': dim(2), 'border_radius': dim(0), '_element_width': 'auto', 'hide_mobile': 'hidden-mobile'})])


def tarjeta_pag(pg):
    return col([widget('icon', {'selected_icon': fa({'news': 'newspaper', 'file': 'file-alt', 'users': 'users', 'check': 'check'}[pg['icono']]), 'view': 'stacked',
                                'shape': 'square', 'primary_color': NOCHE, 'secondary_color': PASTEL[pg['color']], 'size': sz(20), 'icon_padding': sz(12),
                                'border_radius': dim(0), 'align': 'left'}),
                H(pg['titulo'], 'h3', **T(20, '700', 1.2)), H(pg['corto'], **T(14, '400', 1.45)), H('→', **T(22, '700', 1))],
               gap_px=8, html_tag='a', link=url(f"/descubre/conoce-maloka/{pg['slug']}/"), padding=dim(24),
               background_background='classic', background_color=PASTEL[pg['color']])


# ---------- Descubre (resumen) ----------
# Cabecera noche con mosaico y cifras · «bento» con las 4 secciones · experiencias destacadas · Conoce Maloka sobre
# noche con sus 4 páginas · recursos en menta (categorías y 3 destacados) · 3 últimas noticias (Loop Grid; blanco al final).
xp_ = json.loads((RAIZ / 'src/data/experiencias-v13.json').read_text())['items']
TOTAL_XP = len([x for x in xp_ if x['tipo'] != 'laboratorio']) + 4  # los laboratorios son 4 talleres: 19 experiencias
tipos_ = {t['id']: t for t in d['experiencias']['tipos']}
rec = [r_ for c_ in d['recursos']['colecciones'] for r_ in c_['items']]
total = len(rec)
cats = [(c_, sum(1 for r_ in rec if r_['categoria'] == c_['id'])) for c_ in d['recursos']['categorias']]
catd = {c_['id']: c_ for c_ in d['recursos']['categorias']}
fila = lambda hijos, **kw: container({'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(16), **kw}, hijos)


def baldosa_foto(titulo, href, img, color, tag_t, texto, alto, grande=False):
    return col([tag(tag_t, PASTEL[color]), H(titulo, 'h3', BLANCO, **T(64 if grande else 40, '700', 1.05, t=48 if grande else 34, m=36 if grande else 28, ls=-0.02)),
                P(f'<p>{texto}</p>', TX2OSC, **T(16, '400', 1.45)), H('→', color=PASTEL[color], **T(28, '700', 1))],
               gap_px=8, html_tag='a', link=url(href), flex_justify_content='flex-end', flex_align_items='flex-start', _flex_size='grow',
               width=sz(50 if grande else 100, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'),
               min_height=sz(alto), min_height_tablet=sz(alto if not grande else 420), min_height_mobile=sz(380 if grande else 260), padding=dim(28), padding_mobile=dim(20),
               background_background='classic', background_image=media(img), background_size='cover', background_position='center center',
               background_overlay_background='gradient', background_overlay_color='rgba(35,27,43,0.05)', background_overlay_color_b='rgba(35,27,43,0.9)',
               background_overlay_gradient_angle={'unit': 'deg', 'size': 180, 'sizes': []})


def baldosa_color(titulo, href, color, arriba, texto):
    return col([arriba, H(titulo, 'h3', **T(24, '700', 1.15, m=20)), P(f'<p>{texto}</p>', NOCHE, **T(14, '400', 1.45)), H('→', **T(26, '700', 1))],
               gap_px=8, html_tag='a', link=url(href), flex_justify_content='space-between', flex_align_items='flex-start', _flex_size='grow',
               min_height=sz(280), min_height_mobile=sz(200), padding=dim(24), width=sz(50, '%'), width_mobile=sz(100, '%'),
               background_background='classic', background_color=PASTEL[color], background_hover_background='classic', background_hover_color=BLANCO)


acceso = lambda t, href, color: H(f'■  {t}', BLANCO, link=url(href), _element_width='auto', _padding=dim(10, 16), _border_border='solid', _border_width=dim(2),
                                  _border_color='rgba(255,255,255,0.28)', **T(15, '700', 1.3))
secs = [
    # 1 · Cabecera
    seccion([dos([H('Inicio / Descubre', color='rgba(255,255,255,0.8)', **T(14, '600', 1.4)),
                  H('Descubre <span style="color:#FFE25C;display:block">Maloka.</span>', 'h1', BLANCO, **T(112, '700', 0.92, t=72, m=52, ls=-0.035)),
                  P(f"<p>{d['hero']['lead']}</p>", TX2OSC, **T(19, '400', 1.55, m=17)),
                  container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(8)},
                            [acceso('Conoce Maloka', '#conoce', 'amarillo'), acceso('Experiencias', '#experiencias', 'salmon'),
                             acceso('Recursos educativos', '#recursos', 'menta'), acceso('Noticias', '#noticias', 'cielo')])],
                 [grilla([foto(d['conoce']['fotos'][0]['imagen'], d['conoce']['fotos'][0]['alt'], 500, 280),
                          col([foto(f_['imagen'], f_['alt'], 244, 136) for f_ in d['conoce']['fotos'][1:]], gap_px=12)],
                         2, 2, 2, g=12, grid_columns_grid={'unit': 'custom', 'size': '3fr 2fr', 'sizes': []})], w=(48, 48), align='center'),
             grilla([col([H(x['v'], color=PASTEL['amarillo'], **T(36, '700', 1.1, t=30, m=26)), H(x['l'], color=TX2OSC, **T(15, '400', 1.4, m=13))], gap_px=4,
                         padding=dim(24, 0, 0, 0), border_border='solid', border_width=dim(1, 0, 0, 0), border_color='rgba(255,255,255,0.25)')
                     for x in [{'v': d['conoce']['cifras'][0]['valor'], 'l': d['conoce']['cifras'][0]['label']},
                               {'v': str(TOTAL_XP), 'l': 'salas, exposiciones, cines y laboratorios'},
                               {'v': str(total), 'l': 'recursos educativos gratis'},
                               {'v': d['conoce']['cifras'][2]['valor'], 'l': d['conoce']['cifras'][2]['label']}]], 4, 2, 2, g=24)],
            NOCHE, pad=32, flex_gap=gap(72), flex_gap_mobile=gap(48), padding=dim(32, 80, 40, 80), padding_tablet=dim(28, 40, 32, 40), padding_mobile=dim(24, 16, 28, 16)),
    # 2 · Bento
    seccion([col([ante('Elige por dónde empezar'), h2('Cuatro formas de descubrirnos.')], gap_px=10),
             fila([baldosa_foto('Experiencias', '/descubre/experiencias/', xp_[0]['imagen'], 'salmon', f'{TOTAL_XP} experiencias', d['experiencias']['texto'], 576, True),
                   col([baldosa_foto('Conoce Maloka', '/descubre/conoce-maloka/', d['conoce']['fotos'][0]['imagen'], 'amarillo', 'Quiénes somos',
                                     'Qué es Maloka, quién la dirige y cómo rendimos cuentas.', 280),
                        fila([baldosa_color('Recursos educativos', '/descubre/recursos-educativos/', 'menta', H(str(total), **T(96, '700', 1, m=72, ls=-0.04)),
                                            'Guías, bitácoras y publicaciones gratis.'),
                              baldosa_color('Noticias', '/noticias/', 'cielo', widget('icon', {'selected_icon': fa('newspaper', 'fa-regular'), 'primary_color': NOCHE, 'size': sz(40), 'align': 'left'}),
                                            'Lo último que pasa en Maloka: estrenos, convocatorias y alianzas.')], flex_direction_tablet='row')],
                       gap_px=16, width=sz(50, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))],
                  flex_direction_tablet='column')], HUESO),
    # 3 · Experiencias destacadas
    seccion([container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full', 'flex_justify_content': 'space-between',
                        'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                       [col([ante('Experiencias'), h2('Para vivir en tu próxima visita.'), P(f"<p>{d['experiencias']['texto']}</p>", **T(18, '400', 1.55, m=16))], gap_px=10,
                            width=sz(70, '%'), width_mobile=sz(100, '%')), enlace(f'Ver las {TOTAL_XP} →', '/descubre/experiencias/')]),
             grilla([col([tag(tipos_[e_['tipo']]['label'], PASTEL[tipos_[e_['tipo']]['color']]), H(e_['titulo'], 'h3', BLANCO, **T(22, '700', 1.15, m=16))],
                         gap_px=8, html_tag='a', link=url(f"/descubre/experiencias/{e_['slug']}/"), flex_justify_content='flex-end', flex_align_items='flex-start',
                         min_height=sz(400), min_height_mobile=sz(240), padding=dim(22), padding_mobile=dim(14),
                         background_background='classic', background_image=media(e_['imagen']), background_size='cover', background_position='center center',
                         background_overlay_background='gradient', background_overlay_color='rgba(35,27,43,0)', background_overlay_color_b='rgba(35,27,43,0.88)',
                         background_overlay_gradient_angle={'unit': 'deg', 'size': 180, 'sizes': []})
                     for e_ in [next(x for x in xp_ if x['slug'] == s_) for s_ in ['latidos-de-colombia', 'cine-domo', 'alta-tension', 'guacala-la-ciencia-del-asco']]],
                    4, 2, 2, g=16, gm=10)], BLANCO, _element_id='experiencias'),
    # 4 · Conoce Maloka
    seccion([dos([ante('Conoce Maloka', LAV), H(d['conoce']['titulo'], 'h2', BLANCO, **T(60, '700', 1.05, t=44, m=34, ls=-0.025)),
                  P(f"<p>{d['conoce']['parrafos'][0]}</p>", TX2OSC, **T(18, '400', 1.6, m=16)), enlace('Qué es Maloka →', '/descubre/conoce-maloka/', BLANCO, 22)],
                 [col([fila([widget('icon', {'selected_icon': fa({'news': 'newspaper', 'file': 'file-alt', 'users': 'users', 'check': 'check'}[pg['icono']]), 'view': 'stacked',
                                             'shape': 'square', 'primary_color': PASTEL[pg['color']], 'secondary_color': NOCHE, 'size': sz(22), 'icon_padding': sz(16),
                                             'border_radius': dim(0), '_element_width': 'auto'}),
                              col([H(pg['titulo'], 'h3', BLANCO, **T(19, '700', 1.25)), H(pg['corto'], color=TX2OSC, **T(14, '400', 1.45))], gap_px=2, _flex_size='grow', width=sz(75, '%'), width_mobile=sz(75, '%')),
                              H('→', BLANCO, _element_width='auto', **T(22, '700', 1))],
                             flex_direction_mobile='row', flex_align_items='center', flex_gap=gap(18), html_tag='a', link=url(f"/descubre/conoce-maloka/{pg['slug']}/"),
                             padding=dim(18, 20, 18, 18), background_background='classic', background_color=CARBON,
                             background_hover_background='classic', background_hover_color='#4A4152',
                             border_border='solid', border_width=dim(0, 0, 0, 6), border_color=PASTEL[pg['color']])
                       for pg in cv['paginas']], gap_px=12)], w=(48, 48), align='center')], NOCHE, _element_id='conoce'),
    # 5 · Recursos educativos
    seccion([dos([ante('Recursos educativos', NOCHE), H(f'{total} materiales gratis para el aula y la casa.', 'h2', **T(64, '700', 1.05, t=48, m=38, ls=-0.025))],
                 [col([fila([H(str(n_), color=PASTEL[c_['color']], align='center', _element_width='initial', _element_custom_width=sz(40), _padding=dim(6, 0),
                                 _background_background='classic', _background_color=NOCHE, **T(16, '700', 1.2)), H(c_['label'], **T(16, '600', 1.3))],
                            flex_direction_mobile='row', flex_align_items='center', flex_gap=gap(14), padding=dim(10, 0),
                            border_border='solid', border_width=dim(0, 0, 1, 0), border_color='rgba(35,27,43,0.25)') for c_, n_ in cats if n_],
                      gap_px=0, border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE)], w=(56, 40), align='flex-end'),
             grilla([col([H(f"{catd[x['categoria']]['label']} · {x['formato']}".upper(), color=TX2, **T(13, '700', 1.3, ls=0.04)), H(x['titulo'], 'h3', **T(22, '700', 1.2)),
                          P(f"<p>{x['texto']}</p>", **T(15, '400', 1.5)), enlace('↓ Descargar' if x['formato'] == 'PDF' else '↗ Abrir', x['url'], NOCHE, 16, True)],
                         gap_px=10, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=BLANCO,
                         border_border='solid', border_width=dim(6, 0, 0, 0), border_color=PASTEL[catd[x['categoria']]['color']])
                     for x in [next(r_ for r_ in rec if r_['categoria'] == k) for k in ('visita', 'aula', 'escucha')]], 3, 2, 1, g=16),
             H('Ver todos los recursos →', link=url('/descubre/recursos-educativos/'), _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid',
               _border_width=dim(0, 0, 3, 0), _border_color=NOCHE, **T(24, '700', 1.2, m=20))], PASTEL['menta'], _element_id='recursos'),
    # 6 · Noticias (blanco: nunca noche antes del footer)
    seccion([container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full', 'flex_justify_content': 'space-between',
                        'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                       [col([ante('Noticias'), h2('Lo que pasa en Maloka.')], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%')), enlace('Todas las noticias →', '/noticias/')]),
             widget('loop-grid', {'_skin': 'post', 'template_id': '@loop:noticia', 'columns': 3, 'columns_tablet': 2, 'columns_mobile': 1, 'posts_per_page': 3,
                                  'post_query_post_type': 'post', 'pagination_type': '', 'equal_height': 'yes', 'column_gap': sz(24), 'row_gap': sz(24),
                                  'nothing_found_message_text': 'Pronto publicaremos noticias.'})], BLANCO, _element_id='noticias'),
]
guardar('descubre-v13', 'Descubre V13 · resumen', secs)

# ---------- Conoce Maloka ----------
co = d['conoce']
cifra = lambda c: col([H(c['valor'], **T(36, '700', 1.1, t=30, m=26)), H(c['label'], color=TX2, **T(14, '400', 1.4))], gap_px=4,
                      padding=dim(16, 12, 0, 0), padding_mobile=dim(14, 0))


def ficha(img, ante_t, titulo, texto, bg, link=None, boton=None):
    cuerpo = [H(ante_t, color=LAV_OSC, **T(14, '700', 1.4)), H(titulo, 'h3', **T(22, '700', 1.2, m=20)), P(f'<p>{texto}</p>', NOCHE if link else TX2, **T(15, '400', 1.6))]
    if boton:
        cuerpo.append(enlace(boton, link, ext=True))
    return container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(24),
                      'flex_gap_mobile': gap(16), 'flex_align_items': 'flex-start', 'padding': dim(24), 'padding_mobile': dim(18),
                      'background_background': 'classic', 'background_color': bg},
                     [col([foto(img, '', 160, 96)], width=sz(28, '%'), width_mobile=sz(30, '%')),
                      col(cuerpo, gap_px=10, width=sz(68, '%'), width_mobile=sz(66, '%'), flex_align_items='flex-start')])


def satisfaccion(sa):
    """Resultados de satisfacción 2025 sobre noche, con widgets que se animan al entrar en pantalla:
    Contador (80 %, notas de 1 a 5 y 96 %), Valoración de estrellas (notas) y Barra de progreso (público).
    Arriba: texto a la izquierda y el 80 % en una tarjeta amarilla con sombra lavanda y 10 personas (8 llenas).
    Centro: 3 tarjetas de nota. Abajo: «¿Quiénes nos visitan?» con barras de colores, cita en lavanda y 96 % en menta."""
    contador = lambda v, suf, color, size, sizem, **kw: widget('counter', {
        'starting_number': 0, 'ending_number': v, 'suffix': suf, 'duration': 1400, 'thousand_separator': '', 'title': '',
        'number_color': color, **typo('typography_number', size=size, size_m=sizem, weight='700', lh=1, family=F), **kw})
    persona = lambda llena: widget('icon', {'selected_icon': fa('user', 'fa-solid'), 'primary_color': NOCHE if llena else 'rgba(35,27,43,0.18)',
                                            'size': sz(34), 'size_mobile': sz(22), 'align': 'center', '_element_width': 'auto'})
    rec = float(sa['destacado']['valor'].split()[0].replace(',', '.'))
    tarjeta_rec = col([contador(rec, '%', NOCHE, 128, 96),
                       H(sa['destacado']['label'], **T(20, '700', 1.3)),
                       container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(6),
                                  '_animation': 'fadeInUp'}, [persona(k < round(rec / 10)) for k in range(10)]),
                       H('8 de cada 10 personas recomiendan visitar Maloka.', **T(14, '600', 1.4))],
                      gap_px=8, padding=dim(32), padding_mobile=dim(24), background_background='classic', background_color=PASTEL['amarillo'],
                      box_shadow_box_shadow_type='yes', box_shadow_box_shadow={'horizontal': 12, 'vertical': 12, 'blur': 0, 'spread': 0, 'color': LAV},
                      _animation='fadeInUp')
    izq = [ante('Lo que dicen nuestros públicos', LAV), H(sa['titulo'], 'h2', BLANCO, **T(60, '700', 1.04, t=44, m=36, ls=-0.025)),
           tag(sa['corte'], PASTEL['salmon']), P(f"<p>{sa['texto']}</p>", TX2OSC, **T(17, '400', 1.6, m=16))]
    notas = [col([contador(float(n['valor'].replace(',', '.')), '', PASTEL['salmon'], 64, 44),
                  widget('star-rating', {'rating_scale': '5', 'rating': float(n['valor'].replace(',', '.')), 'star_style': 'star_unicode', 'unmarked_star_style': 'solid',
                                         'title': '', 'icon_size': sz(30), 'icon_size_mobile': sz(22), 'icon_space': sz(4), 'stars_color': PASTEL['amarillo'],
                                         'stars_unmarked_color': 'rgba(255,255,255,0.15)'}),
                  H(n['label'], color=BLANCO, **T(16, '400', 1.45))],
                 gap_px=12, padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=CARBON,
                 background_hover_background='classic', background_hover_color='#463D4F', border_border='solid', border_width=dim(6, 0, 0, 0),
                 border_color=PASTEL['salmon'], _animation='fadeInUp', _animation_delay=k * 120) for k, n in enumerate(sa['notas'])]
    colores = ['cielo', 'menta', 'lavanda', 'salmon']
    barras = [col([container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full',
                              'flex_justify_content': 'space-between', 'flex_align_items': 'flex-end', 'flex_gap': gap(16)},
                             [H(p_['label'], color=TX2OSC, **T(16, '400', 1.4)), H(p_['valor'], color=PASTEL[colores[k]], _element_width='auto', **T(28, '700', 1))]),
                   widget('progress', {'title': '', 'percent': {'unit': '%', 'size': round(float(p_['valor'].split()[0].replace(',', '.'))), 'sizes': []},
                                       'display_percentage': 'hide', 'bar_color': PASTEL[colores[k]], 'bar_bg_color': 'rgba(255,255,255,0.1)',
                                       'bar_height': sz(14), 'bar_border_radius': dim(0)})], gap_px=8) for k, p_ in enumerate(sa['publico'])]
    prov = float(sa['proveedores']['valor'].split()[0].replace(',', '.'))
    lado = [col([H('“', **T(120, '700', 0.6)), H(sa['cita'], 'p', **T(19, '600', 1.5, m=17)), H(f"— {sa['citaAutor']}", **T(14, '600', 1.4))], gap_px=10,
                padding=dim(28), background_background='classic', background_color=LAV, _animation='fadeInUp'),
            container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(16),
                       'flex_align_items': 'center', 'padding': dim(20, 24), 'background_background': 'classic', 'background_color': PASTEL['menta']},
                      [contador(prov, ' %', NOCHE, 48, 40, _element_width='auto'), H(sa['proveedores']['label'], **T(16, '600', 1.35))])]
    return seccion([dos(izq, [tarjeta_rec], w=(52, 44), align='center'),
                    col([H(sa['escala'].upper(), color=LAV, **T(14, '700', 1.3, ls=0.04)), grilla(notas, 3, 3, 1, g=16, gm=12)], gap_px=16),
                    dos([H('¿Quiénes nos visitan?', 'h3', BLANCO, **T(24, '700', 1.2, m=20))] + barras, lado, w=(56, 40))],
                   NOCHE, flex_gap=gap(72), flex_gap_mobile=gap(48))


guardar('descubre-conoce-maloka-v13', 'Conoce Maloka V13', [
    cabecera(['Inicio', 'Descubre', 'Conoce Maloka'], 'Conoce Maloka', 'Somos el centro interactivo de ciencia y tecnología de Bogotá: más de 27 años invitando a explorar, preguntar y experimentar.'),
    seccion([
        dos([ante('¿Qué es Maloka?'), h2(co['titulo']), lead(co['parrafos'][0])] + [P(f'<p>{x}</p>', **T(16, '400', 1.6)) for x in co['parrafos'][1:]]
            + [grilla([cifra(c) for c in co['cifras']], 3, 3, 1, g=0, border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE)],
            [grilla([foto(f['imagen'], f['alt'], 300, 200) for f in co['fotos'][:1]], 1, 1, 1, g=12),
             grilla([foto(f['imagen'], f['alt'], 300, 170) for f in co['fotos'][1:]], 2, 2, 2, g=12)]),
        grilla([ficha(co['presidenta']['imagen'], 'Nuestra presidenta', co['presidenta']['nombre'], co['presidenta']['texto'], HUESO),
                ficha(co['libro']['imagen'], 'Nuestra historia', co['libro']['titulo'], co['libro']['texto'], PASTEL['amarillo'], co['libro']['url'], 'Leer el libro ↗')],
               2, 1, 1, g=24)], BLANCO),
    satisfaccion(co['satisfaccion']),
    seccion([container({'flex_direction': 'column', 'content_width': 'full', 'flex_gap': gap(10)}, [ante('Transparencia y gestión'), h2('Así funciona Maloka por dentro.')]),
             grilla([tarjeta_pag(pg) for pg in cv['paginas']], 5, 2, 1, g=16)], HUESO)])

# ---------- Las 5 páginas de Conoce Maloka ----------
for pg in cv['paginas']:
    secs = [cabecera(['Inicio', 'Descubre', 'Conoce Maloka', pg['titulo']], pg['titulo'], pg['lead'])]
    if pg['slug'] == 'sala-de-prensa':
        com = lambda c: col([foto(c['imagen'], '', 300, 220), H(c['fecha'], color=LAV_OSC, **T(13, '700', 1.4)), H(c['titulo'], 'h3', **T(18, '700', 1.3))],
                            gap_px=10, html_tag='a', link=url(c['url'], external=True))
        secs.append(seccion([container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full',
                                        'flex_justify_content': 'space-between', 'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                                       [col([ante('Comunicados'), h2('Lo más reciente.')], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%')),
                                        enlace('Todas las noticias →', '/noticias/')]),
                             grilla([com(c) for c in pg['comunicados']], 3, 2, 1, g=24, gr=32),
                             dos([ante('¿Qué encontrarás?'), h2('Información para medios y aliados.'),
                                  lista([(x, ('check', 'fa-solid')) for x in pg['encontraras']], size=16, divider=True, fsize=16),
                                  P(f"<p><strong>¿A quién está dirigida?</strong> {pg['dirigida']}</p>", **T(16, '400', 1.6))],
                                 [col([H('Contacto para medios', **T(14, '700', 1.4)), H('¿Eres periodista?', 'h3', **T(22, '700', 1.2)),
                                       P(f"<p>{pg['contacto']['texto']}</p>", NOCHE, **T(16, '400', 1.5)),
                                       enlace(pg['contacto']['correo'], f"mailto:{pg['contacto']['correo']}", size=20)],
                                      gap_px=12, padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=PASTEL['amarillo'],
                                      flex_align_items='flex-start'),
                                  enlace(pg['trivia']['texto'] + ' ↗', pg['trivia']['url'], ext=True, size=15)])], BLANCO))
    elif pg['slug'] == 'informes-de-gestion':
        ult, *ant = pg['informes']
        inf = lambda x: col([foto(x['portada'], f"Portada del Informe de gestión {x['anio']}", 240, 200), H(x['anio'], **T(24, '700', 1)),
                             enlace('Descargar ↓', x['url'], ext=True, size=14)], gap_px=10, html_tag='a', link=url(x['url'], external=True))
        secs.append(seccion([
            container({'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(40),
                       'flex_gap_mobile': gap(20), 'flex_align_items': 'center', 'padding': dim(32), 'padding_mobile': dim(22),
                       'background_background': 'classic', 'background_color': PASTEL['menta'], 'html_tag': 'a', 'link': url(ult['url'], external=True)},
                      [col([foto(ult['portada'], f"Portada del Informe de gestión {ult['anio']}")], width=sz(24, '%'), width_mobile=sz(60, '%')),
                       col([H('El más reciente', **T(14, '700', 1.4)), h2(f"Informe de gestión {ult['anio']}"), P(f"<p>{pg['destacadoTexto']}</p>", NOCHE, **T(16, '400', 1.55)),
                            H('Descargar el informe ↓', _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid', _border_width=dim(0, 0, 3, 0),
                              _border_color=NOCHE, **T(24, '700', 1.2, m=20))], gap_px=12, width=sz(70, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start')]),
            H('Años anteriores', 'h2', **T(24, '700', 1.2, m=20)),
            grilla([inf(x) for x in ant], 6, 4, 2, g=20, gr=32, gm=12)], BLANCO))
    elif pg['slug'] == 'junta-directiva':
        secs.append(seccion([dos(
            [ante('Quiénes la conforman'), h2('Representantes de estas entidades.'),
             widget('divider', {'style': 'solid', 'weight': sz(2), 'color': NOCHE, 'width': sz(100, '%'), 'gap': sz(2)}),
             widget('icon-list', {'view': 'traditional', 'icon_list': [{'_id': rid(), 'text': e['nombre'], 'selected_icon': fa('external-link-alt'), 'link': url(e['url'], external=True)} for e in pg['entidades']],
                                  'icon_color': NOCHE, 'text_color': NOCHE, 'text_color_hover': LAV_OSC, 'icon_size': sz(14), 'space_between': sz(32), 'text_indent': sz(10),
                                  'divider': 'yes', 'divider_style': 'solid', 'divider_weight': sz(1), 'divider_color': 'rgba(35,27,43,0.25)',
                                  **T(17, '600', 1.4, prefix='icon_typography')}),
             P(f"<p><strong>Consejo Asesor Científico:</strong> {pg['asesor']}</p>", **T(16, '400', 1.6))],
            [foto(pg['imagen'], 'Sesión de la Junta Directiva de Maloka')])], BLANCO))
    elif pg['slug'] == 'sistema-integrado-de-gestion':
        caja = lambda t, x, bg: col([H(t, 'h3', **T(24, '700', 1.2)), P(f'<p>{x}</p>', NOCHE, **T(17, '400', 1.6))], gap_px=12, padding=dim(32), padding_mobile=dim(22),
                                    background_background='classic', background_color=bg)
        secs.append(seccion([
            grilla([caja('Misión', pg['mision'], LAV), caja('Visión', pg['vision'], PASTEL['amarillo'])], 2, 1, 1, g=24),
            dos([ante('Valores'), foto(pg['valores'], 'Valores de Maloka')], [ante('Maloka se organiza'), foto(pg['organigrama'], 'Organigrama de Maloka')]),
            dos([ante('Calidad'), h2('Certificados en ISO 9001.'), lead(pg['calidad'])] + [enlace(x['texto'] + ' ↗', x['url'], ext=True) for x in pg['documentos']],
                [ante('Modelo de Operación por Procesos'), foto(pg['mop'], 'Modelo de Operación por Procesos de Maloka')])], BLANCO, flex_gap=gap(56)))
    elif pg['slug'] == 'trabaja-con-nosotros':
        of = lambda o: col([tag(o['tipo'], PASTEL['salmon']), H(o['titulo'], 'h3', **T(22, '700', 1.2)),
                            H('PERFIL', color=LAV_OSC, **T(12, '700', 1.3)), P(f"<p>{o['perfil']}</p>", **T(15, '400', 1.5)),
                            H('HORARIO', color=LAV_OSC, **T(12, '700', 1.3)), P(f"<p>{o['horario']}</p>", **T(15, '400', 1.5)),
                            H('CONTRATO Y SALARIO', color=LAV_OSC, **T(12, '700', 1.3)), P(f"<p>{o['contrato']}</p>", **T(15, '400', 1.5)),
                            enlace('Enviar hoja de vida ✉', f"mailto:{pg['correo']}?subject={o['asunto']}")],
                           gap_px=10, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=HUESO,
                           border_border='solid', border_width=dim(4, 0, 0, 0), border_color=PASTEL['salmon'])
        secs.append(seccion([container({'flex_direction': 'column', 'content_width': 'full', 'flex_gap': gap(10)},
                                       [ante('Ofertas vigentes'), h2(f"{len(pg['ofertas'])} vacantes abiertas."),
                                        P(f"<p>Envía tu hoja de vida a <a href=\"mailto:{pg['correo']}\"><strong>{pg['correo']}</strong></a> con el cargo en el asunto.</p>", **T(18, '400', 1.55, m=16))]),
                             grilla([of(o) for o in pg['ofertas']], 2, 1, 1, g=24)], BLANCO))
    otras = [x for x in cv['paginas'] if x['slug'] != pg['slug']]
    secs.append(seccion([container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full',
                                    'flex_justify_content': 'space-between', 'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                                   [col([ante('Conoce Maloka'), h2('Más sobre Maloka.')], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%')),
                                    enlace('¿Qué es Maloka? →', '/descubre/conoce-maloka/')]),
                         grilla([tarjeta_pag(x) for x in otras], 4, 2, 1, g=16)], HUESO))
    guardar(f"conoce-{pg['slug']}-v13", f"Conoce Maloka V13 · {pg['titulo']}", secs)

# ---------- Experiencias: listado y una página por experiencia ----------
xp = json.loads((RAIZ / 'src/data/experiencias-v13.json').read_text())['items']
site = json.loads((RAIZ / 'src/data/site.json').read_text())
tipos = {t['id']: t for t in d['experiencias']['tipos']}
GRUPO = {'sala': ('salas', 'Salas interactivas', 'Para tocar, probar y preguntar: están incluidas en el recorrido guiado.', BLANCO, 3, 240),
         'itinerante': ('itinerantes', 'Exposiciones itinerantes', 'Muestras temporales que viajan por el país y hoy están en Maloka.', NOCHE, 4, 380),
         'laboratorio': ('laboratorios', 'Laboratorios', 'Talleres prácticos de una hora para cada edad, guiados por mediadores: se suman a tu entrada.', HUESO, 4, 300),
         'cine': ('cine', 'Cine', 'Funciones en el Cine Domo y la Sala Digital: revisa la cartelera y compra tu entrada.', BLANCO, 2, 340)}


def tarjeta_xp(it, alto):
    """Tarjeta con la foto de fondo, velo degradado y el título encima; lleva a la página de la experiencia."""
    t = tipos[it['tipo']]
    return col([tag(t['label'], PASTEL[t['color']]), H(it['titulo'], 'h3', BLANCO, **T(22, '700', 1.15, m=16))],
               gap_px=8, html_tag='a', link=url(f"/descubre/experiencias/{it['slug']}/"), flex_justify_content='flex-end', flex_align_items='flex-start',
               min_height=sz(alto), min_height_mobile=sz(200), padding=dim(22), padding_mobile=dim(14),
               background_background='classic', background_image=media(it['imagen']), background_size='cover', background_position='center center',
               background_overlay_background='gradient', background_overlay_color='rgba(35,27,43,0)', background_overlay_color_b='rgba(35,27,43,0.88)',
               background_overlay_gradient_angle={'unit': 'deg', 'size': 180, 'sizes': []})


lab = next((x for x in xp if x['tipo'] == 'laboratorio'), None)
tarjetas_lab = [{'slug': f"{lab['slug']}/#{t_['ancla']}", 'titulo': t_['titulo'], 'imagen': t_['imagen'], 'tipo': 'laboratorio'} for t_ in lab['talleres']] if lab else []


def cuenta(tid):
    g = GRUPO[tid]
    return H(f"{len(tarjetas_lab) if tid == 'laboratorio' else sum(1 for x in xp if x['tipo'] == tid)}  {g[1]}", link=url(f'#{g[0]}'), _element_width='auto', _padding=dim(10, 14),
             _background_background='classic', _background_color=PASTEL[tipos[tid]['color']], **T(14, '700', 1.3))


secs = [seccion([dos(
    [H('Inicio / Descubre / Experiencias', color=TX2, **T(14, '600', 1.4)), H('Vive la experiencia Maloka.', 'h1', **T(64, '700', 1.05, t=48, m=38, ls=-0.025)),
     lead(d['experiencias']['texto']),
     container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(8)}, [cuenta(t) for t in GRUPO])],
    [grilla([foto(next(x for x in xp if x['slug'] == s_)['imagen'], '', 420 if i == 0 else 204, 240 if i == 0 else 116) for i, s_ in enumerate(['latidos-de-colombia', 'cine-domo', 'alta-tension'])],
            2, 2, 2, g=12, grid_columns_grid={'unit': 'custom', 'size': '2fr 1fr', 'sizes': []})], w=(40, 56), align='flex-end')],
    HUESO, pad=32, padding=dim(32, 80, 56, 80), padding_tablet=dim(28, 40, 40, 40), padding_mobile=dim(24, 16, 36, 16))]
for tid, (sid, titulo, texto, bg, n, alto) in GRUPO.items():
    color = PASTEL[tipos[tid]['color']]
    cab = [H(f"{len(tarjetas_lab) if tid == 'laboratorio' else sum(1 for x in xp if x['tipo'] == tid)}", _element_width='auto', _padding=dim(6, 14), _background_background='classic', _background_color=color, **T(22, '700', 1.2)),
           h2(titulo, BLANCO if bg == NOCHE else NOCHE)]
    secs.append(seccion([container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(14), 'flex_align_items': 'center'}, cab),
                         lead(texto, TX2OSC if bg == NOCHE else TX2),
                         grilla([tarjeta_xp(it, alto) for it in (tarjetas_lab if tid == 'laboratorio' else [x for x in xp if x['tipo'] == tid])], n, 2, 2, g=16, gm=10)]
                        + ([enlace('Ver la cartelera →', '/visitanos/#funciones')] if tid == 'cine' else []), bg, sid))
secs.append(container({'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap',
                       'flex_justify_content': 'space-between', 'flex_align_items': 'center', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(48, 16),
                       'padding': dim(48, 80), 'padding_tablet': dim(40, 40), 'padding_mobile': dim(36, 16), 'background_background': 'classic', 'background_color': PASTEL['amarillo']},
                      [H('Todas las salas están incluidas en el recorrido guiado. Arma tu plan con talleres y cine.', 'p', _element_width='initial',
                         _element_custom_width=sz(60, '%'), _element_custom_width_mobile=sz(100, '%'), **T(24, '700', 1.25, m=20)),
                       H('Planea tu visita →', link=url('/visitanos/'), _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid', _border_width=dim(0, 0, 3, 0),
                         _border_color=NOCHE, **T(24, '700', 1.2, m=20))], inner=False))
guardar('descubre-experiencias-v13', 'Descubre V13 · Experiencias', secs)

for e in xp:
    # Diseño inmersivo: cabecera con foto de fondo, franja de datos, introducción, zonas numeradas sobre noche,
    # franja «Planea tu visita» en el color del tipo y otras experiencias en hueso.
    t = tipos[e['tipo']]; color = PASTEL[t['color']]
    boton = (((f"{e['boton']['texto']} →", '/visitanos/#tarifas', False)) if e.get('boton') else
             ('Ver la cartelera →', '/visitanos/#funciones', False) if e['cartelera'] else (f"{site['entradas']['texto']} ↗", site['entradas']['url'], True))
    s_ = [container({'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'column', 'flex_justify_content': 'flex-end', 'flex_gap': gap(16),
                     'min_height': sz(680), 'min_height_tablet': sz(560), 'min_height_mobile': sz(520),
                     'padding': dim(120, 80, 56, 80), 'padding_tablet': dim(96, 40, 40, 40), 'padding_mobile': dim(80, 16, 32, 16),
                     'background_background': 'classic', 'background_image': media(e['imagen']), 'background_size': 'cover', 'background_position': 'center center',
                     'background_overlay_background': 'gradient', 'background_overlay_color': 'rgba(35,27,43,0.25)', 'background_overlay_color_b': 'rgba(35,27,43,0.92)',
                     'background_overlay_gradient_angle': {'unit': 'deg', 'size': 180, 'sizes': []}, 'flex_align_items': 'flex-start'},
                    [H(f"Inicio / Descubre / Experiencias / {e['titulo']}", color='rgba(255,255,255,0.85)', **T(14, '600', 1.4)), tag(t['label'], color),
                     H(e['titulo'], 'h1', BLANCO, **T(96, '700', 0.98, t=64, m=44, ls=-0.03)),
                     P(f"<p>{e['lead']}</p>", 'rgba(255,255,255,0.9)', _element_width='initial', _element_custom_width=sz(640), _element_custom_width_mobile=sz(100, '%'), **T(19, '400', 1.5, m=16)),
                     container({'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(32, 16),
                                'flex_align_items': 'center', 'flex_align_items_mobile': 'flex-start'},
                               [H(boton[0], link=url(boton[1], external=boton[2]), _element_width='auto', _padding=dim(16, 24), _background_background='classic', _background_color=color, **T(18, '700', 1.3)),
                                enlace('Horarios y tarifas →', '/visitanos/#horarios', BLANCO)])], inner=False)]
    datos = e['datos'] or [{'valor': {'sala': 'Sala interactiva', 'itinerante': 'Exposición itinerante', 'cine': 'Cine', 'laboratorio': 'Laboratorio'}[e['tipo']], 'label': 'Tipo de experiencia'},
                           {'valor': 'Incluida', 'label': 'en el recorrido guiado'},
                           ] + ([{'valor': site['horarios']['todos']['texto'], 'label': f"{site['horarios']['todos']['dias']} · público general"}]
                                if site['horarios']['semana']['texto'] == site['horarios']['finde']['texto'] else
                                [{'valor': site['horarios']['semana']['texto'], 'label': 'Lunes a viernes'},
                                 {'valor': site['horarios']['finde']['texto'], 'label': 'Sábados, domingos y festivos'}])
    s_.append(seccion([grilla([col([H(x['valor'], **T(26 if e['datos'] else 20, '700', 1.15, m=17)), H(x['label'], **T(14, '600', 1.4, m=13))], gap_px=4) for x in datos],
                              len(datos), 2, 2, g=24)], color, pad=26, padding_tablet=dim(24, 40), padding_mobile=dim(18, 16)))
    usa = not e['intro'] and len(e['secciones']) > 1 and not e['secciones'][0]['items']
    intro = e['intro'] or (e['secciones'][0]['parrafos'] if usa else [])
    zonas = e['secciones'][1:] if usa else e['secciones']
    if intro:
        txt = [widget('divider', {'style': 'solid', 'weight': sz(8), 'color': color, 'width': sz(64, 'px'), 'gap': sz(4)}),
               H(intro[0], 'p', **T(32, '600', 1.3, t=28, m=24))] + ([P(''.join(f'<p>{p_}</p>' for p_ in intro[1:]), **T(18, '400', 1.65, m=16))] if intro[1:] else [])
        s_.append(seccion([dos(txt, [foto(e['galeria'][0], f"{e['titulo']}: foto de la sala", 520, 260)], w=(56, 40), align='center') if e['galeria'] else
                           col(txt, gap_px=16, width=sz(70, '%'), width_mobile=sz(100, '%'))], BLANCO))
    if zonas:
        def zona(i, sec):
            k = next((j for j, p_ in enumerate(sec['parrafos']) if p_.strip().endswith(':')), -1)
            c_ = k + 1 if k >= 0 else min(1, len(sec['parrafos']))
            nota = sec.get('nota')
            tx = NOCHE if nota else TX2OSC
            b_ = [H('!' if nota else f'{i + 1:02d}', NOCHE if not nota else PASTEL['salmon'], align='center', _element_width='initial', _element_custom_width=sz(56),
                    _padding=dim(14, 0), _background_background='classic', _background_color=NOCHE if nota else color, **T(22, '700', 1)),
                  H(sec['titulo'], 'h3', NOCHE if nota else BLANCO, **T(24, '700', 1.2, t=22, m=20))]
            if sec['parrafos'][:c_]: b_.append(P(''.join(f'<p>{p_}</p>' for p_ in sec['parrafos'][:c_]), tx, **T(16, '400', 1.65)))
            if sec['items']: b_.append(lista([(x, ('check', 'fa-solid')) for x in sec['items']], color=NOCHE if nota else color, size=16, divider=True, fsize=15, txt=NOCHE if nota else BLANCO))
            if sec['parrafos'][c_:]: b_.append(P(''.join(f'<p>{p_}</p>' for p_ in sec['parrafos'][c_:]), tx, **T(16, '400', 1.65)))
            extra = {'_element_id': sec['ancla']} if sec.get('ancla') else {}
            return col(b_, gap_px=14, flex_align_items='flex-start', padding=dim(32), padding_mobile=dim(24), background_background='classic', **extra,
                       background_color=PASTEL['salmon'] if nota else '#3A3242', border_border='solid', border_width=dim(6, 0, 0, 0), border_color=NOCHE if nota else color)
        s_.append(seccion([container({'flex_direction': 'column', 'content_width': 'full', 'flex_gap': gap(10)},
                                     [ante('Qué vas a vivir', LAV), h2(f'{len(zonas)} talleres para cada edad' if e['tipo'] == 'laboratorio' else f'{len(zonas)} momentos de la experiencia' if len(zonas) > 1 else 'La experiencia', BLANCO)]),
                           grilla([zona(i, z) for i, z in enumerate(zonas)], 2 if len(zonas) > 1 else 1, 1, 1, g=20, gm=14)], NOCHE))
    plan_t = ('Funciones todos los días: elige tu película y compra tu entrada en TuBoleta.' if e['cartelera']
              else 'Compra el taller solo o en combo con el recorrido guiado en TuBoleta.' if e['tipo'] == 'laboratorio'
              else f"{e['titulo']} está incluida en el recorrido guiado. Súmale un taller o una función de cine.")
    s_.append(container({'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap',
                         'flex_justify_content': 'space-between', 'flex_align_items': 'center', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(48, 16),
                         'padding': dim(56, 80), 'padding_tablet': dim(48, 40), 'padding_mobile': dim(40, 16), 'background_background': 'classic', 'background_color': color},
                        [H(plan_t, 'p', _element_width='initial', _element_custom_width=sz(58, '%'), _element_custom_width_mobile=sz(100, '%'), **T(24, '700', 1.3, m=20)),
                         H('Ver funciones →' if e['cartelera'] else 'Planea tu visita →', link=url('/visitanos/#funciones' if e['cartelera'] else '/visitanos/'), _element_width='auto',
                           _padding=dim(0, 0, 4, 0), _border_border='solid', _border_width=dim(0, 0, 3, 0), _border_color=NOCHE, **T(24, '700', 1.2, m=20))], inner=False))
    otras = [x for x in xp if x['tipo'] == e['tipo'] and x['slug'] != e['slug']][:3]
    otras += [x for x in xp if x['tipo'] != e['tipo']][:3 - len(otras)]
    s_.append(seccion([container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full', 'flex_justify_content': 'space-between',
                                  'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                                 [col([ante('Sigue explorando'), h2('Otras experiencias.')], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%')),
                                  enlace('Todas las experiencias →', '/descubre/experiencias/')]),
                       grilla([tarjeta_xp(x, 280) for x in otras], 3, 2, 1, g=16)], HUESO))
    guardar(f"experiencia-{e['slug']}-v13", f"Experiencia V13 · {e['titulo']}", s_)

# ---------- Recursos educativos ----------
# Cabecera hueso con accesos por tipo y mosaico · 3 destacados en color · explorador por tipo (tarjetas; las colecciones
# llevan una cabecera noche con foto que enlaza a su proyecto en Crea con Maloka) · cierre lavanda para docentes.
re_ = d['recursos']
agenda_ = json.loads((RAIZ / 'src/data/n/agenda.json').read_text())
todos_ = [r_ for c_ in re_['colecciones'] for r_ in c_['items']]
total = len(todos_)
catc = {c_['id']: c_ for c_ in re_['categorias']}
accion = lambda r: {'Carpeta': 'Abrir carpeta ↗', 'Spotify': 'Escuchar ▶', 'Libro': 'Leer ↗'}.get(r['formato'], 'Descargar ↓')
fmt = lambda t, color: H(t.upper(), color, _element_width='auto', _padding=dim(6, 10), _background_background='classic', _background_color=NOCHE, **T(12, '700', 1.2, ls=0.04))


def tarjeta_rec(r, color, corto=False):
    return col([fmt(r['formato'], color), H(r['titulo'], 'h4', **T(17, '700', 1.3, m=15))]
               + ([] if corto else [H(r['texto'], color=TX2, **T(14, '400', 1.5))])
               + [H(r['publico'], color=LAV_OSC, **T(13, '600', 1.4)), H(accion(r), _element_width='auto', _padding=dim(0, 0, 2, 0), _border_border='solid',
                                                                         _border_width=dim(0, 0, 2, 0), _border_color=NOCHE, **T(14, '700', 1.3))],
               gap_px=8, flex_align_items='flex-start', html_tag='a', link=url(r['url'], external=True), padding=dim(20), padding_mobile=dim(16, 14),
               background_background='classic', background_color=BLANCO, background_hover_background='classic', background_hover_color=color,
               border_border='solid', border_width=dim(6, 0, 0, 0), border_color=color)


delm = next(c_ for c_ in re_['colecciones'] if c_.get('titulo', '').startswith('Del museo'))
dest = [(next(r_ for r_ in todos_ if r_['categoria'] == 'visita'), 'Antes de venir', 'Actividades para que los niños vivan la visita como exploradores.', False),
        ({'titulo': 'Del museo al aula', 'categoria': 'aula', 'formato': '10 guías', 'url': delm['url']}, 'Para docentes de primaria',
         'Diez guías de ciencia creadas por docentes para docentes, a partir de una pregunta investigable.', True),
        (next(r_ for r_ in todos_ if r_['categoria'] == 'escucha'), 'Para escuchar', 'Conversaciones para pensar y actuar por el planeta y las personas.', False)]
destacadas = [col([H(k_, **T(14, '700', 1.3)), H(r['titulo'], 'h3', **T(34, '700', 1.1, t=28, m=26, ls=-0.015)), P(f'<p>{tx}</p>', NOCHE, **T(16, '400', 1.5)),
                   container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_justify_content': 'space-between',
                              'flex_align_items': 'center', 'padding': dim(16, 0, 0, 0), 'border_border': 'solid', 'border_width': dim(2, 0, 0, 0), 'border_color': NOCHE},
                             [fmt(r['formato'], PASTEL[catc[r['categoria']]['color']]), H('Ver las guías →' if interno else accion(r), _element_width='auto', **T(16, '700', 1.3))])],
                  gap_px=12, html_tag='a', link=url(r['url'], external=not interno), padding=dim(32), padding_mobile=dim(24), flex_justify_content='space-between',
                  background_background='classic', background_color=PASTEL[catc[r['categoria']]['color']], _animation='fadeInUp')
              for r, k_, tx, interno in dest]
cuenta_t = lambda c_: H(f"{sum(1 for r_ in todos_ if r_['categoria'] == c_['id'])}  {c_['label']}", link=url(f"#tipo-{c_['id']}"), _element_width='auto',
                        _padding=dim(10, 14), _background_background='classic', _background_color=PASTEL[c_['color']], **T(15, '700', 1.3))
fotos_ = [delm['imagen'], next(c_ for c_ in re_['colecciones'] if c_.get('titulo', '').startswith('Clubes'))['imagen'], d['conoce']['fotos'][1]['imagen']]
grupos_ = [col([ante(f'{total} materiales'), h2('Encuentra tu material.')], gap_px=10),
           P('<p>Para filtrar por tipo en WordPress: tipo de contenido «recursos» + Loop Grid con Filtro de taxonomía (ver README). '
             'Mientras tanto, los accesos de la cabecera bajan a cada tipo.</p>', **T(14, '400', 1.5))]
for c_ in re_['categorias']:
    color = PASTEL[c_['color']]
    n_ = sum(1 for r_ in todos_ if r_['categoria'] == c_['id'])
    g_ = [container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(14), 'flex_align_items': 'center'},
                    [H(str(n_), align='center', _element_width='initial', _element_custom_width=sz(44), _padding=dim(10, 0), _background_background='classic',
                       _background_color=color, **T(20, '700', 1.2)), H(c_['label'], 'h3', **T(24, '700', 1.2, m=20))])]
    for colc in [x for x in re_['colecciones'] if x['id'] == c_['id']]:
        if colc.get('titulo'):
            g_.append(container({'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(0),
                                 'html_tag': 'a', 'link': url(colc['url']), 'background_background': 'classic', 'background_color': NOCHE},
                                [col([foto(colc['imagen'], '', 200, 160)], gap_px=0, width=sz(22, '%'), width_mobile=sz(100, '%')),
                                 col([H(f"COLECCIÓN · {len(colc['items'])} MATERIALES", color=color, **T(13, '700', 1.3, ls=0.04)),
                                      H(colc['titulo'].split(' · ')[0], 'h4', BLANCO, **T(24, '700', 1.2)), P(f"<p>{colc['texto']}</p>", TX2OSC, **T(15, '400', 1.5)),
                                      enlace('Conoce el proyecto →', colc['url'], BLANCO, 16)],
                                     gap_px=6, flex_justify_content='center', flex_align_items='flex-start', padding=dim(24, 28), padding_mobile=dim(20),
                                     width=sz(78, '%'), width_mobile=sz(100, '%'))]))
        # Recursos destacados con imagen (pódcast, libro de los 25 años): tarjeta horizontal al 50 % antes de la grilla
        for r in [r_ for r_ in colc['items'] if r_.get('imagen')]:
            tr = tarjeta_rec(r, color)
            tr['settings'].update({'padding': dim(24), 'padding_mobile': dim(14), 'flex_justify_content': 'center'})
            g_.append(container({'flex_direction': 'row', 'flex_direction_tablet': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full',
                                 'flex_gap': gap(0), 'width': sz(50, '%'), 'width_tablet': sz(100, '%'), 'width_mobile': sz(100, '%'), 'flex_align_items': 'stretch',
                                 'html_tag': 'a', 'link': url(r['url'], external=True), 'background_background': 'classic', 'background_color': BLANCO},
                                [col([widget('image', {'image': media(r['imagen'], alt=r['alt']), 'image_size': 'full', 'width': sz(100, '%'),
                                                       'height': sz(288), 'height_mobile': sz(128), 'object-fit': 'cover'})],
                                     gap_px=0, width=sz(45, '%'), width_mobile=sz(128)),
                                 dict(tr, settings={**tr['settings'], 'html_tag': 'div', 'link': {}, 'width': sz(55, '%'), 'width_mobile': sz(60, '%')})]))
        resto_ = [r for r in colc['items'] if not r.get('imagen')]
        if resto_:
            g_.append(grilla([tarjeta_rec(r, color, corto=bool(colc.get('titulo'))) for r in resto_], 4, 2, 2, g=12, gm=8))
    grupos_.append(col(g_, gap_px=16, _element_id=f"tipo-{c_['id']}"))
guardar('descubre-recursos-educativos-v13', 'Descubre V13 · Recursos educativos', [
    seccion([dos([H('Inicio / Descubre / Recursos educativos', color=TX2, **T(14, '600', 1.4)),
                  H('Recursos <span style="color:#6B5BD6;display:block">educativos.</span>', 'h1', **T(96, '700', 0.95, t=64, m=48, ls=-0.035)),
                  P(f"<p>{re_['titulo']} <strong>{total}</strong> guías, bitácoras, informes y publicaciones, gratis para descargar.</p>", **T(19, '400', 1.55, m=17)),
                  container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(8)},
                            [cuenta_t(c_) for c_ in re_['categorias']])],
                 [grilla([foto(fotos_[0], '', 460, 240), col([foto(fotos_[1], '', 224, 116), foto(fotos_[2], '', 224, 116)], gap_px=12)], 2, 2, 2, g=12)],
                 w=(52, 44), align='center')],
            HUESO, pad=32, padding=dim(32, 80, 64, 80), padding_tablet=dim(28, 40, 48, 40), padding_mobile=dim(24, 16, 40, 16)),
    seccion([col([ante('Para empezar'), h2('Los más usados.')], gap_px=10), grilla(destacadas, 3, 2, 1)], BLANCO),
    seccion(grupos_, HUESO, flex_gap=gap(56)),
    seccion([dos([ante('¿Eres docente?', NOCHE), H('Lleva a tu grupo a vivir la ciencia.', 'h2', **T(64, '700', 1.05, t=48, m=38, ls=-0.025))],
                 [H('Planea la visita de tu colegio →', link=url('/ven-en-grupo/'), _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid',
                    _border_width=dim(0, 0, 3, 0), _border_color=NOCHE, **T(24, '700', 1.2, m=20)),
                  enlace('Recibe nuevos recursos en el boletín ↗', agenda_['boletin']['url'], ext=True)], w=(56, 40), align='flex-end')], PASTEL['lavanda'])])

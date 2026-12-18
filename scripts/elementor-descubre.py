#!/usr/bin/env python3
"""Genera las páginas de Descubre para Elementor a partir de src/data/descubre-v13.json y src/data/conoce-v13.json
(los mismos datos de la maqueta).

    python3 scripts/elementor-descubre.py [ruta/a/elementor_helpers.py]

Escribe en elementor/:
  descubre-v13.json                      Descubre (resumen: 4 filas-enlace)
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

d = json.loads((RAIZ / 'src/data/descubre-v13.json').read_text())
cv = json.loads((RAIZ / 'src/data/conoce-v13.json').read_text())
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
total = sum(len(c['items']) for c in d['recursos']['colecciones'])
guardar('descubre-v13', 'Descubre V13 · resumen', [
    cabecera(['Inicio', 'Descubre'], d['hero']['titulo'], d['hero']['lead']),
    seccion([col([widget('divider', {'style': 'solid', 'weight': sz(2), 'color': NOCHE, 'width': sz(100, '%'), 'gap': sz(0)}),
                  fila_enlace('Conoce Maloka', '/descubre/conoce-maloka/', 'amarillo', 'Quiénes somos', d['conoce']['fotos'][0]['imagen'],
                              'Qué es Maloka, quién la dirige, cómo rendimos cuentas y cómo trabajar con nosotros.',
                              '<strong>Incluye:</strong> ' + ' · '.join(p['titulo'] for p in cv['paginas'])),
                  fila_enlace('Experiencias', '/descubre/experiencias/', 'salmon', f"{len(d['experiencias']['items'])} salas, exposiciones y cines",
                              d['experiencias']['items'][0]['imagen'], d['experiencias']['texto'],
                              '<strong>Por ejemplo:</strong> ' + ' · '.join(x['titulo'] for x in d['experiencias']['items'][:3])),
                  fila_enlace('Recursos educativos', '/descubre/recursos-educativos/', 'menta', f'{total} materiales gratis',
                              'https://maloka.org/wp-content/uploads/2026/10/IMG_4612-1.jpg',
                              'Guías, bitácoras, informes y publicaciones para llevar la ciencia a tu aula y a tu casa.',
                              '<strong>Por ejemplo:</strong> bitácoras de visita · guías Del museo al aula · podcast La Maloka'),
                  fila_enlace('Noticias', '/noticias/', 'cielo', 'Lo último', 'https://ydelriov.github.io/Maloka/elementor/img/sala-tic.jpg',
                              'Lo que pasa en Maloka: estrenos, convocatorias, alianzas y ciencia para todos.',
                              '<strong>Siempre al día:</strong> las entradas del blog de Maloka')], gap_px=0)], BLANCO)])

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
GRUPO = {'sala': ('salas', 'Salas interactivas', 'Para tocar, probar y preguntar: están incluidas en el recorrido exploratorio.', BLANCO, 3, 240),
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
                      [H('Todas las salas están incluidas en el recorrido exploratorio. Arma tu plan con talleres y cine.', 'p', _element_width='initial',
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
                           {'valor': 'Incluida', 'label': 'en el recorrido exploratorio'},
                           {'valor': site['horarios']['semana']['texto'], 'label': 'Lunes a viernes'},
                           {'valor': site['horarios']['finde']['texto'], 'label': 'Sábados, domingos y festivos'}]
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
              else 'Compra el taller solo o en combo con el recorrido exploratorio en TuBoleta.' if e['tipo'] == 'laboratorio'
              else f"{e['titulo']} está incluida en el recorrido exploratorio. Súmale un taller o una función de cine.")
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
re_ = d['recursos']
accion = lambda r: {'Carpeta': 'Abrir carpeta ↗', 'Spotify': 'Escuchar ↗', 'Libro': 'Leer ↗'}.get(r['formato'], 'Descargar ↓')


def fila(r, color, corto=False):
    textos = [H(r['titulo'], **T(16, '700', 1.35))] + ([] if corto else [H(r['texto'], color=TX2, **T(14, '400', 1.45))]) + [H(r['publico'], color=LAV_OSC, **T(13, '600', 1.4))]
    return container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(16),
                      'flex_gap_mobile': gap(12), 'flex_align_items': 'center', 'padding': dim(16, 8), 'padding_mobile': dim(14, 4),
                      'border_border': 'solid', 'border_width': dim(0, 0, 1, 0), 'border_color': 'rgba(35,27,43,0.25)',
                      'background_hover_background': 'classic', 'background_hover_color': color, 'html_tag': 'a', 'link': url(r['url'], external=True)},
                     [H(r['formato'].upper(), color, align='center', _element_width='initial', _element_custom_width=sz(76), _element_custom_width_mobile=sz(72),
                        _padding=dim(8, 4), _background_background='classic', _background_color=NOCHE, **T(12, '700', 1.2)),
                      col(textos, gap_px=2, width=sz(70, '%'), width_mobile=sz(72, '%'), _flex_size='grow'),
                      H(accion(r), _element_width='auto', hide_mobile='hidden-mobile', **T(14, '700', 1.3))])


bloques = [container({'flex_direction': 'column', 'content_width': 'full', 'flex_gap': gap(10)}, [ante(f'{total} materiales gratis'), h2('Encuentra tu material.')])]
for c in re_['categorias']:
    color = PASTEL[c['color']]
    grupo = [H(c['label'], 'h3', _padding=dim(0, 0, 0, 14), _border_border='solid', _border_width=dim(0, 0, 0, 8), _border_color=color, **T(24, '700', 1.2, t=22, m=20))]
    for colc in [x for x in re_['colecciones'] if x['id'] == c['id']]:
        if colc.get('titulo'):
            grupo += [H(colc['titulo'], **T(18, '700', 1.3)),
                      P(f"<p>{colc['texto']} <a href=\"{colc['url']}\" target=\"_blank\" rel=\"noopener\"><strong>Conoce el proyecto ↗</strong></a></p>", **T(15, '400', 1.5))]
        grupo.append(grilla([fila(r, color, corto=bool(colc.get('titulo'))) for r in colc['items']], 2, 1, 1, g=32, gr=0, gm=0,
                            border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE))
    bloques.append(col(grupo, gap_px=14, _element_id=f"recursos-{c['id']}"))
bloques.append(P('<p>En WordPress cada material es un «recurso» (archivo o enlace, tipo y público). Esta sección puede pasar a un Loop Grid '
                 'del tipo de contenido «recursos» con Filtro de taxonomía, para que el equipo los agregue sin tocar el diseño.</p>', **T(14, '400', 1.5)))
guardar('descubre-recursos-educativos-v13', 'Descubre V13 · Recursos educativos', [
    cabecera(['Inicio', 'Descubre', 'Recursos educativos'], 'Recursos educativos', f"{re_['titulo']} {re_['texto']}"),
    seccion(bloques, BLANCO, flex_gap=gap(48))])

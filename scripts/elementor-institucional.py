#!/usr/bin/env python3
"""Genera las 4 páginas institucionales del footer para Elementor a partir de src/data/institucional-v13.json
(los mismos datos de la maqueta /seleccion/<página>/).

    python3 scripts/elementor-institucional.py [ruta/a/elementor_helpers.py]

Escribe en elementor/:
  institucional-contacto-v13.json              Canales (4 tarjetas de color), horario y PQRSF (noche), correos por área, visítanos (lavanda)
  institucional-contratacion-v13.json          Aviso sin convocatorias abiertas, procesos anteriores, proveedores (hueso)
  institucional-esal-v13.json                  Qué es una ESAL y cifras, los 14 puntos del Decreto 2150 (noche), más gestión (hueso)
  institucional-tratamiento-de-datos-v13.json  Resumen en 4 tarjetas, texto legal con índice, política (lavanda)
  preguntas-frecuentes-v13.json                Preguntas frecuentes: accesos por categoría y un Acordeón con FAQ schema por categoría
La última sección nunca va en noche. Solo widgets nativos.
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

d = json.loads((RAIZ / 'src/data/institucional-v13.json').read_text())
site = json.loads((RAIZ / 'src/data/site.json').read_text())
F = 'Montserrat'
NOCHE, CARBON, HUESO, BLANCO = '#231B2B', '#3A3242', '#F4F1EC', '#FFFFFF'
LAV_OSC, LAV, TX2, TX2OSC = '#6B5BD6', '#B4A5F5', '#4F4955', '#D9D3E0'
PASTEL = {'amarillo': '#FFE25C', 'cielo': '#9CCBF2', 'salmon': '#F4A39A', 'menta': '#9FE8C8', 'lavanda': LAV}
ICONO = {'whatsapp': ('whatsapp', 'fa-brands'), 'phone': ('phone', 'fa-solid'), 'mail': ('envelope', 'fa-regular'), 'bulb': ('lightbulb', 'fa-regular'),
         'file': ('file-lines', 'fa-regular'), 'check': ('check', 'fa-solid'), 'clock': ('clock', 'fa-regular'), 'info': ('info-circle', 'fa-solid')}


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


def chip(txt, bg):
    return H(txt, _background_background='classic', _background_color=bg, _padding=dim(4, 12), _element_width='auto', **T(14, '700', 1.4))


def icono(nombre, bg, fg, size=24):
    i = ICONO.get(nombre, (nombre, 'fa-solid'))
    return widget('icon', {'selected_icon': fa(*i), 'view': 'stacked', 'shape': 'square', 'primary_color': bg, 'secondary_color': fg,
                           'size': sz(size), 'icon_padding': sz(16), 'border_radius': dim(0), 'align': 'left'})


def seccion(elems, bg, pad=96, **kw):
    s = {'content_width': 'boxed', 'boxed_width': sz(1280), 'flex_direction': 'column', 'flex_gap': gap(40), 'flex_gap_mobile': gap(28),
         'padding': dim(pad, 80), 'padding_tablet': dim(80, 40), 'padding_mobile': dim(64, 16), 'background_background': 'classic', 'background_color': bg}
    s.update(kw)
    return container(s, elems, inner=False)


def grilla(hijos, n, nt=2, nm=1, g=16, **kw):
    a = {'unit': 'custom', 'size': 'auto', 'sizes': []}
    st = {'container_type': 'grid', 'content_width': 'full', 'grid_columns_grid': {'unit': 'fr', 'size': n, 'sizes': []},
          'grid_columns_grid_tablet': {'unit': 'fr', 'size': nt, 'sizes': []}, 'grid_columns_grid_mobile': {'unit': 'fr', 'size': nm, 'sizes': []},
          'grid_rows_grid': a, 'grid_rows_grid_tablet': a, 'grid_rows_grid_mobile': a, 'grid_auto_flow': 'row', 'grid_gaps': gap(g, g), 'grid_align_items': 'stretch'}
    st.update(kw)
    return container(st, hijos)


def dos(izq, der, w=(56, 40), align='flex-start'):
    return container({'flex_direction': 'row', 'content_width': 'full', 'flex_wrap': 'nowrap', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column',
                      'flex_gap': gap(64), 'flex_gap_tablet': gap(40), 'flex_align_items': align}, [
        col(izq, gap_px=16, width=sz(w[0], '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start'),
        col(der, gap_px=16, width=sz(w[1], '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start')])


def cabecera(pg, tag_t):
    return seccion([H(f"Inicio / {pg['titulo']}", color=TX2, **T(14, '600', 1.4)), chip(tag_t, LAV),
                    H(pg['titulo'], 'h1', **T(64, '700', 1.05, t=48, m=38, ls=-0.025))]
                   + ([H(pg['subtitulo'], color=TX2, **T(24, '700', 1.3, m=20))] if pg.get('subtitulo') else [])
                   + [P(f"<p>{pg['lead']}</p>", _element_width='initial', _element_custom_width=sz(720), _element_custom_width_mobile=sz(100, '%'), **T(19, '400', 1.55, m=17))],
                   HUESO, flex_gap=gap(14), padding=dim(32, 80, 48, 80), padding_tablet=dim(28, 40, 40, 40), padding_mobile=dim(24, 16, 32, 16), flex_align_items='flex-start')


def cabeza(a, t, lead=None, oscuro=False):
    return col([ante(a, LAV if oscuro else LAV_OSC), h2(t, BLANCO if oscuro else NOCHE)] +
               ([P(f'<p>{lead}</p>', TX2OSC if oscuro else TX2, **T(18, '400', 1.55, m=16))] if lead else []), gap_px=10)


def tarjeta_correo(titulo, texto, enlace_t, href, color, ext=False):
    return col([H(titulo, 'h3', **T(22, '700', 1.2)), P(f'<p>{texto}</p>', **T(15, '400', 1.5)), enlace(enlace_t, href, NOCHE, 16, ext)],
               gap_px=8, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=BLANCO,
               background_hover_background='classic', background_hover_color=color, border_border='solid', border_width=dim(6, 0, 0, 0), border_color=color)


def cierre(antet, titulo, der, bg=LAV):
    return seccion([dos([ante(antet, NOCHE), H(titulo, 'h2', **T(64, '700', 1.05, t=48, m=38, ls=-0.025))], der, w=(56, 40), align='flex-end')], bg)


def guardar(nombre, titulo, secs):
    tpl = template(titulo, secs, ttype='page')
    print(nombre)
    tpl = convertir(tpl)  # emojis (✉ ☎ 📍 🗓 📄) → íconos nativos (scripts/emoji_a_iconos.py)
    validate(tpl)
    save(tpl, RAIZ / f'elementor/{nombre}.json')


# ---------- Contacto ----------
c = d['contacto']
canales = [col([icono(x['icono'], NOCHE, PASTEL[x['color']], 26), H(x['titulo'], **T(15, '700', 1.3)), H(x['valor'], **T(26, '700', 1.15, m=22)),
                P(f"<p>{x['texto']}</p>", NOCHE, **T(15, '400', 1.45)), H('→', **T(24, '700', 1))],
               gap_px=8, html_tag='a', link=url(x['href'], external=x['href'].startswith('http')), flex_align_items='flex-start',
               padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=PASTEL[x['color']], _animation='fadeInUp')
           for x in c['canales']]
franja = seccion([grilla([col([H('HORARIO DE ATENCIÓN', color=LAV, **T(13, '700', 1.3, ls=0.05)), H(c['horario'], color=BLANCO, **T(22, '700', 1.3))], gap_px=6),
                          col([H('TIEMPO DE RESPUESTA', color=LAV, **T(13, '700', 1.3, ls=0.05)), H(c['respuesta'], color=BLANCO, **T(22, '700', 1.3))], gap_px=6),
                          col([H('PQRSF ↗', color=BLANCO, **T(20, '700', 1.2)), H(c['pqrsf']['texto'], color=TX2OSC, **T(14, '400', 1.4))], gap_px=2, html_tag='a',
                              link=url(c['pqrsf']['url'], external=True), padding=dim(20, 24), border_border='solid', border_width=dim(2),
                              border_color='rgba(255,255,255,0.3)', background_hover_background='classic', background_hover_color='#463D4F')],
                         3, 2, 1, g=24, grid_align_items='center')], NOCHE, pad=40, padding_tablet=dim(40, 40), padding_mobile=dim(36, 16))
guardar('institucional-contacto-v13', 'Institucional V13 · Contacto', [
    cabecera(c, 'Estamos para ayudarte'),
    seccion([cabeza('Canales de atención', 'Elige cómo hablar con nosotros.'), grilla(canales, 4, 2, 1)], BLANCO),
    franja,
    seccion([cabeza('Correos por área', 'Escríbele al área indicada.'),
             grilla([tarjeta_correo(a['titulo'], a['texto'], f"✉ {a['correo']}", f"mailto:{a['correo']}", LAV) for a in c['areas']], 3, 3, 1)], HUESO),
    cierre('Ven a Maloka', 'También te esperamos en persona.',
           [H(f"📍 {c['direccion']}", **T(20, '700', 1.3)),
            P(f"<p>Museo abierto {site['horarios']['todos']['dias'].lower()}, de {site['horarios']['todos']['texto'].replace(' – ', ' a ')}. "
              f"{site['horarios']['ventaHasta']}.</p>", NOCHE, **T(15, '400', 1.5)),
            container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(32, 14)},
                      [enlace('Cómo llegar →', '/visitanos/#llegar'), enlace('Abrir en Google Maps ↗', c['mapa'], ext=True)])])])

# ---------- Contratación ----------
k = d['contratacion']
abiertas = [x for x in k['procesos'] if x['estado'] != 'Cerrada']
proc = [col([container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_justify_content': 'space-between',
                        'flex_align_items': 'center', 'flex_gap': gap(12)},
                       [H(x['numero'], 'h3', **T(22, '700', 1.2)), chip(x['estado'], PASTEL['salmon'] if x['estado'] == 'Cerrada' else PASTEL['menta'])]),
             container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(40, 8)},
                       [col([H('TIPO DE PROCESO', color=TX2, **T(13, '700', 1.3, ls=0.04)), H(x['tipo'], **T(17, '600', 1.3))], gap_px=2, width=sz(30, '%'), width_mobile=sz(48, '%')),
                        col([H('AÑO', color=TX2, **T(13, '700', 1.3, ls=0.04)), H(x['anio'], **T(17, '600', 1.3))], gap_px=2, width=sz(30, '%'), width_mobile=sz(40, '%'))]),
             H('OBJETO', color=TX2, **T(13, '700', 1.3, ls=0.04)), P(f"<p>{x['objeto']}</p>", NOCHE, **T(17, '400', 1.6))],
            gap_px=12, padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=HUESO,
            border_border='solid', border_width=dim(0, 0, 0, 6), border_color=NOCHE) for x in k['procesos']]
aviso = [] if abiertas else [container({'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(20),
                                        'padding': dim(28), 'padding_mobile': dim(22), 'background_background': 'classic', 'background_color': LAV},
                                       [icono('calendar', NOCHE, LAV, 26),
                                        col([H('Por ahora no hay convocatorias abiertas.', **T(24, '700', 1.25, m=20)),
                                             P('<p>Cuando abramos un proceso lo publicaremos aquí, con sus términos de referencia y plazos. Mientras tanto, '
                                               'inscríbete como proveedor para que te tengamos en cuenta.</p>', NOCHE, **T(16, '400', 1.55))],
                                            gap_px=6, _flex_size='grow', width=sz(85, '%'), width_mobile=sz(100, '%'))])]
guardar('institucional-contratacion-v13', 'Institucional V13 · Contratación', [
    cabecera(k, 'Transparencia'),
    seccion([cabeza('Procesos de contratación', 'Convocatorias.', k['intro'])] + aviso + [H('Procesos anteriores', 'h3', **T(24, '700', 1.2)), col(proc, gap_px=16)], BLANCO),
    seccion([cabeza('Proveedores', '¿Quieres ser proveedor de Maloka?'),
             grilla([tarjeta_correo('Registro de proveedores', f"{k['proveedores']['texto']}: diligencia el formulario y te tendremos en cuenta en los próximos procesos.",
                                    '↗ Abrir el formulario', k['proveedores']['url'], PASTEL['menta'], True),
                     tarjeta_correo('Compras', 'Cotizaciones, órdenes de compra y facturación.', f"✉ {k['correo']}", f"mailto:{k['correo']}", PASTEL['amarillo'])],
                    2, 2, 1)], HUESO)])

# ---------- ESAL ----------
e = d['esal']
puntos = [col([H(f"{x['n']:02d}", color=PASTEL['amarillo'], **T(32, '700', 1)), H(x['titulo'], 'h3', BLANCO, **T(18, '700', 1.3))]
              + ([P(f"<p>{x['texto']}</p>", TX2OSC, **T(15, '400', 1.55))] if x.get('texto') else [])
              + ([H('↓  Descargar PDF', link=url(x['doc'], external=True), _element_width='auto', _padding=dim(8, 14), _background_background='classic',
                    _background_color=PASTEL['menta'], **T(15, '700', 1.3))] if x.get('doc') else []),
              gap_px=10, flex_align_items='flex-start', padding=dim(24), background_background='classic', background_color=CARBON,
              background_hover_background='classic', background_hover_color='#463D4F', border_border='solid', border_width=dim(4, 0, 0, 0),
              border_color=PASTEL['menta'] if x.get('doc') else 'rgba(255,255,255,0.2)') for x in e['puntos']]
guardar('institucional-esal-v13', 'Institucional V13 · ESAL', [
    cabecera(e, 'Transparencia'),
    seccion([dos([ante('¿Qué es una ESAL?'), h2('Todo lo que recibimos vuelve a la ciencia.')] +
                 [P(f'<p>{t}</p>', **T(18 if i == 0 else 17, '400', 1.6, m=16)) for i, t in enumerate(e['que'])],
                 [chip(e['corte'], LAV)] + [col([H(cf['valor'], **T(30, '700', 1.1, m=26)), H(cf['label'], **T(15, '600', 1.4))], gap_px=4, padding=dim(20, 24),
                                                background_background='classic', background_color=PASTEL[['amarillo', 'menta', 'cielo'][i]])
                                            for i, cf in enumerate(e['cifras'])])], BLANCO),
    seccion([cabeza('Decreto 2150 de 2017', 'Los 14 puntos, uno por uno.', 'Lo que dice cada punto y, cuando aplica, el documento que lo respalda.', True),
             grilla(puntos, 3, 2, 1)], NOCHE),
    seccion([dos([ante('Transparencia'), h2('Conoce más de nuestra gestión.')],
                 [container({'flex_direction': 'row', 'flex_direction_mobile': 'column', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(32, 14)},
                            [enlace('Informes de gestión →', '/descubre/conoce-maloka/informes-de-gestion/'), enlace('Junta Directiva →', '/descubre/conoce-maloka/junta-directiva/'),
                             enlace('Contacto →', '/contacto/'), enlace('Línea de denuncias →', '/preguntas-frecuentes/#maloka')])], align='flex-end')], HUESO)])

# ---------- Tratamiento de datos ----------
t = d['datos']
resumen = [col([icono(r['icono'], NOCHE, PASTEL[r['color']], 22), H(r['titulo'], 'h3', **T(20, '700', 1.25)), P(f"<p>{r['texto']}</p>", NOCHE, **T(15, '400', 1.55))],
               gap_px=10, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=PASTEL[r['color']])
           for r in t['resumen']]
anc = lambda s: ''.join(ch if ch.isalnum() else '-' for ch in s.lower().translate(str.maketrans('áéíóúñ', 'aeioun'))).strip('-')
indice = [H('CONTENIDO', **T(13, '700', 1.3, ls=0.05)),
          widget('icon-list', {'icon_list': [{'_id': rid(), 'text': f"{i + 1}. {s['titulo']}", 'selected_icon': {'value': '', 'library': ''}, 'link': url(f"#{anc(s['titulo'])}")}
                                             for i, s in enumerate(t['secciones'])],
                               'view': 'traditional', 'text_color': NOCHE, 'text_color_hover': LAV_OSC, 'divider': 'yes', 'divider_style': 'solid',
                               'divider_weight': sz(1), 'divider_color': 'rgba(35,27,43,0.2)', 'space_between': sz(20), **T(15, '600', 1.4, prefix='icon_typography')}),
          H('📄 Política completa (PDF) ↗', BLANCO, link=url(t['politica']['url'], external=True), _element_width='auto', _padding=dim(8, 14),
            _background_background='classic', _background_color=NOCHE, **T(15, '700', 1.3))]
texto = [h2('Autorización y aviso de privacidad')] + [
    col([H(f"{i + 1}. {s['titulo']}", 'h3', **T(20, '700', 1.3)), P(''.join(f'<p>{x}</p>' for x in s['parrafos']), **T(17, '400', 1.7, m=16))],
        gap_px=12, padding=dim(24, 0), border_border='solid', border_width=dim(1, 0, 0, 0), border_color='rgba(35,27,43,0.2)', _element_id=anc(s['titulo']))
    for i, s in enumerate(t['secciones'])]
guardar('institucional-tratamiento-de-datos-v13', 'Institucional V13 · Tratamiento de datos', [
    cabecera(t, 'Tus datos'),
    seccion([cabeza('En resumen', 'Lo que debes saber.'), grilla(resumen, 4, 2, 1)], BLANCO),
    seccion([container({'flex_direction': 'row', 'content_width': 'full', 'flex_wrap': 'nowrap', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column',
                        'flex_gap': gap(64), 'flex_gap_tablet': gap(40), 'flex_align_items': 'flex-start'},
                       [col(indice, gap_px=10, width=sz(30, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start',
                            sticky='top', sticky_on=['desktop'], sticky_offset=112, sticky_parent='yes'),
                        col(texto, gap_px=8, width=sz(64, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))])], HUESO),
    cierre('Documento oficial', '¿Dudas sobre tus datos?',
           [H(f"{t['politica']['texto']} ↗", link=url(t['politica']['url'], external=True), _padding=dim(0, 0, 4, 0), _border_border='solid',
              _border_width=dim(0, 0, 3, 0), _border_color=NOCHE, **T(22, '700', 1.25, m=19)),
            H(f"✉  Escríbenos a {t['correo']}", link=url(f"mailto:{t['correo']}"), **T(18, '600', 1.4))])])

# ---------- Cancelaciones y devoluciones (APAGADA: no importar hasta tener los textos de Jurídica) ----------
dv = json.loads((RAIZ / 'src/data/devoluciones-v13.json').read_text())
res_dv = [col([icono(r['icono'], NOCHE, PASTEL[r['color']], 22), H(r['titulo'], 'h3', **T(20, '700', 1.25)), P(f"<p>{r['texto']}</p>", NOCHE, **T(15, '400', 1.55))],
              gap_px=10, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(22), background_background='classic', background_color=PASTEL[r['color']])
          for r in dv['resumen']]
ind_dv = [H('CONTENIDO', **T(13, '700', 1.3, ls=0.05)),
          widget('icon-list', {'icon_list': [{'_id': rid(), 'text': f"{i + 1}. {s_['titulo']}", 'selected_icon': {'value': '', 'library': ''}, 'link': url(f"#{anc(s_['titulo'])}")}
                                             for i, s_ in enumerate(dv['secciones'])],
                               'view': 'traditional', 'text_color': NOCHE, 'text_color_hover': LAV_OSC, 'divider': 'yes', 'divider_style': 'solid',
                               'divider_weight': sz(1), 'divider_color': 'rgba(35,27,43,0.2)', 'space_between': sz(20), **T(15, '600', 1.4, prefix='icon_typography')})]
tx_dv = [h2('Condiciones completas')] + [
    col([H(f"{i + 1}. {s_['titulo']}", 'h3', **T(20, '700', 1.3)), P(''.join(f'<p>{x}</p>' for x in s_['parrafos']), **T(17, '400', 1.7, m=16))],
        gap_px=12, padding=dim(24, 0), border_border='solid', border_width=dim(1, 0, 0, 0), border_color='rgba(35,27,43,0.2)', _element_id=anc(s_['titulo']))
    for i, s_ in enumerate(dv['secciones'])]
cab_dv = cabecera({'titulo': dv['titulo'], 'lead': dv['lead']}, 'Antes de comprar')
cab_dv['elements'][1]['settings']['_background_color'] = PASTEL['salmon']
cab_dv['elements'].append(H(f"🗓  Última actualización: {dv['actualizacion']}", _element_width='auto', _padding=dim(8, 14), _background_background='classic',
                            _background_color=BLANCO, **T(15, '600', 1.4)))
guardar('cancelaciones-y-devoluciones-v13', 'Cancelaciones y devoluciones V13', [
    cab_dv,
    seccion([cabeza('En resumen', 'Lo que debes saber.'), grilla(res_dv, 4, 2, 1)], BLANCO),
    seccion([container({'flex_direction': 'row', 'content_width': 'full', 'flex_wrap': 'nowrap', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column',
                        'flex_gap': gap(64), 'flex_gap_tablet': gap(40), 'flex_align_items': 'flex-start'},
                       [col(ind_dv, gap_px=10, width=sz(30, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'), flex_align_items='flex-start',
                            sticky='top', sticky_on=['desktop'], sticky_offset=112, sticky_parent='yes'),
                        col(tx_dv, gap_px=8, width=sz(64, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))])], HUESO),
    cierre('¿Necesitas ayuda?', 'Estamos para ayudarte.',
           [H(f"Escríbenos a {dv['contacto']['correo']} →", link=url(f"mailto:{dv['contacto']['correo']}?subject=Solicitud%20de%20devoluci%C3%B3n"), _element_width='auto',
              _padding=dim(0, 0, 4, 0), _border_border='solid', _border_width=dim(0, 0, 3, 0), _border_color=NOCHE, **T(22, '700', 1.25, m=19)),
            P(f"<p>{dv['contacto']['texto']}</p>", NOCHE, **T(16, '400', 1.5)),
            enlace('Ver todos los canales de contacto →', '/contacto/')])])


def aviso_dv(tipo, oscuro):
    c_ = PASTEL['amarillo'] if oscuro else LAV_OSC
    return container({'flex_direction': 'row', 'flex_direction_tablet': 'row', 'flex_direction_mobile': 'row', 'content_width': 'full', 'flex_wrap': 'nowrap', 'flex_gap': gap(10), 'flex_align_items': 'flex-start',
                      'padding': dim(14, 18), 'background_background': 'classic', 'background_color': '#3A3242' if oscuro else BLANCO,
                      'border_border': 'solid', 'border_width': dim(0, 0, 0, 4), 'border_color': c_}, [
        widget('icon', {'selected_icon': fa('info-circle', 'fa-solid'), 'primary_color': c_, 'size': sz(20), 'align': 'left', '_flex_size': 'none'}),
        P(f"<p>{dv['aviso'][tipo]} <a href=\"/cancelaciones-y-devoluciones/\"><strong>Ver condiciones de cancelación y devolución →</strong></a></p>",
          BLANCO if oscuro else NOCHE, **T(15, '400', 1.5))])


# Piezas sueltas para pegar en Visítanos (tarifas: claro; funciones: oscuro), Ven en grupo (cotiza: oscuro) y la pregunta del FAQ.
guardar('cancelaciones-y-devoluciones-enlaces-v13', 'Cancelaciones y devoluciones V13 · Enlaces para Visítanos, Ven en grupo y FAQ', [
    seccion([H('Visítanos · debajo de Planes y tarifas', color=TX2, **T(13, '700', 1.3)), aviso_dv('compra', False)], HUESO, pad=40),
    seccion([H('Visítanos · debajo de Funciones (Cine Domo)  ·  Ven en grupo · Cotiza tu visita', color=TX2OSC, **T(13, '700', 1.3)),
             aviso_dv('compra', True), aviso_dv('cotizacion', True)], NOCHE, pad=40),
    seccion([H('Preguntas frecuentes · nueva pregunta en «Tu visita» (agregar al acordeón con FAQ schema)', color=TX2, **T(13, '700', 1.3)),
             widget('accordion', {'tabs': [{'_id': rid(), 'tab_title': dv['pregunta']['p'],
                                            'tab_content': f"<p>{dv['pregunta']['r']}</p><p><a href=\"/cancelaciones-y-devoluciones/\"><strong>Ver condiciones de cancelación y devolución →</strong></a></p>"}],
                                  'faq_schema': 'yes', 'title_color': NOCHE, 'content_color': TX2})], BLANCO, pad=40)])

# ---------- Preguntas frecuentes ----------
fq = json.loads((RAIZ / 'src/data/faq-v13.json').read_text())
if dv.get('publicar'):  # «¿Cómo solicito una devolución?» en «Tu visita», igual que la maqueta
    next(c_ for c_ in fq['categorias'] if c_['id'] == 'visita')['preguntas'].append(
        {**dv['pregunta'], 'enlace': {'texto': 'Ver condiciones de cancelación y devolución', 'ruta': 'Cancelaciones y devoluciones'}})
RUTA_FQ = {'Horarios y tarifas': '/visitanos/#horarios', 'Cómo llegar': '/visitanos/#llegar', 'Ven en grupo': '/ven-en-grupo/', 'Maloka viajera': '/crea-con-maloka/maloka-viajera/',
           'Trabaja con nosotros': '/descubre/conoce-maloka/trabaja-con-nosotros/', 'ESAL': '/esal/', 'Cancelaciones y devoluciones': '/cancelaciones-y-devoluciones/'}
ICONO.update({'ticket': ('ticket', 'fa-solid'), 'school': ('school', 'fa-solid'), 'cake': ('cake-candles', 'fa-solid'), 'building': ('building', 'fa-regular')})


def respuesta(q_):
    h_ = f"<p>{q_['r']}</p>"
    if q_.get('enlace'):
        e_ = q_['enlace']
        u_ = RUTA_FQ.get(e_.get('ruta'), e_.get('url'))
        h_ += f"<p><a href=\"{u_}\"{' target=\"_blank\" rel=\"noopener\"' if e_.get('url') else ''}><strong>{e_['texto']} {'↗' if e_.get('url') else '→'}</strong></a></p>"
    if q_.get('correo'):
        h_ += f"<p><a href=\"mailto:{q_['correo']}\"><strong>{q_['correo']}</strong></a></p>"
    if q_.get('porValidar'):
        h_ += '<p><em>Por validar con el equipo.</em></p>'
    return h_


bloques_fq = []
for c_ in fq['categorias']:
    color = PASTEL[c_['color']]
    tarjeta = col([icono(c_['icono'], NOCHE, color, 26), H(c_['label'], 'h2', **T(40, '700', 1.1, t=32, m=26, ls=-0.015)), H(f"{len(c_['preguntas'])} preguntas", **T(15, '700', 1.3))],
                  gap_px=12, flex_align_items='flex-start', padding=dim(28), padding_mobile=dim(20), background_background='classic', background_color=color,
                  sticky='top', sticky_on=['desktop'], sticky_offset=104, sticky_parent='yes')
    acordeon = widget('accordion', {'tabs': [{'_id': rid(), 'tab_title': q_['p'], 'tab_content': respuesta(q_)} for q_ in c_['preguntas']], 'faq_schema': 'yes',
                                    'selected_icon': fa('plus', 'fa-solid'), 'selected_active_icon': fa('minus', 'fa-solid'), 'title_html_tag': 'h3',
                                    'border_width': sz(0), 'title_background': 'rgba(0,0,0,0)', 'tab_active_color': LAV_OSC, 'title_color': NOCHE, 'icon_color': NOCHE,
                                    'icon_active_color': LAV_OSC, 'icon_align': 'right', 'content_background_color': 'rgba(0,0,0,0)', 'content_color': TX2,
                                    'title_padding': dim(22, 4), 'content_padding': dim(0, 56, 24, 4),
                                    **typo('title_typography', size=19, size_m=17, weight='700', lh=1.35, family=F),
                                    **typo('content_typography', size=17, size_m=16, weight='400', lh=1.65, family=F),
                                    '_border_border': 'solid', '_border_width': dim(2, 0, 0, 0), '_border_color': NOCHE})
    bloques_fq.append(container({'flex_direction': 'row', 'content_width': 'full', 'flex_wrap': 'nowrap', 'flex_direction_tablet': 'column', 'flex_direction_mobile': 'column',
                                 'flex_gap': gap(64), 'flex_gap_tablet': gap(20), 'flex_align_items': 'flex-start', '_element_id': c_['id']},
                                [col([tarjeta], gap_px=0, width=sz(32, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%')),
                                 col([acordeon], gap_px=0, width=sz(64, '%'), width_tablet=sz(100, '%'), width_mobile=sz(100, '%'))]))
accesos = [H(f"{c_['label']}  ·  {len(c_['preguntas'])}", link=url(f"#{c_['id']}"), _element_width='auto', _padding=dim(12, 16), _background_background='classic',
             _background_color=PASTEL[c_['color']], **T(16, '700', 1.3)) for c_ in fq['categorias']]
total_fq = sum(len(c_['preguntas']) for c_ in fq['categorias'])
guardar('preguntas-frecuentes-v13', 'Preguntas frecuentes V13', [
    seccion([H('Inicio / Preguntas frecuentes', color=TX2, **T(14, '600', 1.4)),
             H('¿En qué te <span style="color:#6B5BD6">ayudamos?</span>', 'h1', **T(88, '700', 0.98, t=64, m=44, ls=-0.03)),
             P(f"<p>{fq['lead']}</p>", _element_width='initial', _element_custom_width=sz(640), _element_custom_width_mobile=sz(100, '%'), **T(19, '400', 1.55, m=17)),
             container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(10)}, accesos)],
            HUESO, flex_gap=gap(18), padding=dim(32, 80, 56, 80), padding_tablet=dim(28, 40, 48, 40), padding_mobile=dim(24, 16, 40, 16), flex_align_items='flex-start'),
    seccion(bloques_fq, BLANCO, flex_gap=gap(64)),
    cierre(f'{total_fq} respuestas y contando', '¿No encontraste tu respuesta?',
           [H('Contáctanos →', link=url('/contacto/'), _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid', _border_width=dim(0, 0, 3, 0),
              _border_color=NOCHE, **T(24, '700', 1.2, m=20)),
            P('<p>WhatsApp, teléfono o correo: te respondemos de 24 a 72 horas hábiles.</p>', NOCHE, **T(16, '400', 1.5))])])

# ---------- Maloka Puertas Abiertas ----------
mp = json.loads((RAIZ / 'src/data/mpa-v13.json').read_text())
ICONO.update({'access': ('universal-access', 'fa-solid'), 'users': ('users', 'fa-solid'), 'info': ('info-circle', 'fa-solid'), 'clock': ('clock', 'fa-regular')})
FORM = mp['formulario']
req = [col([widget('image', {'image': media(r['imagen'], alt=f"Pieza del beneficio {r['titulo']} de Maloka Puertas Abiertas"), 'image_size': 'full', 'width': sz(100, '%')}),
            col([icono(r['icono'], NOCHE, PASTEL[r['color']], 22), H(r['titulo'], 'h3', **T(22, '700', 1.2, m=17)), P(f"<p>{r['texto']}</p>", NOCHE, **T(15, '400', 1.5, m=13))],
                gap_px=8, flex_align_items='flex-start', padding=dim(0, 24, 24, 24), padding_mobile=dim(0, 14, 16, 14), margin=dim(-26, 0, 0, 0))],
           gap_px=0, background_background='classic', background_color=PASTEL[r['color']], _animation='fadeInUp', _animation_delay=i * 100)
       for i, r in enumerate(mp['requisitos'])]
pasos = [col([H(str(i + 1), color=PASTEL['amarillo'], align='center', _element_width='initial', _element_custom_width=sz(56), _padding=dim(14, 0),
                _background_background='classic', _background_color=NOCHE, **T(26, '700', 1)),
              H(p_['titulo'], 'h3', **T(20, '700', 1.25)), P(f"<p>{p_['texto']}</p>", **T(15, '400', 1.55))],
             gap_px=10, flex_align_items='flex-start', padding=dim(28, 24, 0, 0), border_border='solid', border_width=dim(2, 0, 0, 0), border_color=NOCHE)
         for i, p_ in enumerate(mp['pasos'])]
docs = widget('accordion', {'tabs': [{'_id': rid(), 'tab_title': r['titulo'], 'tab_content': f"<p>{r['docs']}</p>"} for r in mp['requisitos']],
                            'selected_icon': fa('plus', 'fa-solid'), 'selected_active_icon': fa('minus', 'fa-solid'), 'icon_align': 'right', 'border_width': sz(0),
                            'title_background': BLANCO, 'title_color': NOCHE, 'tab_active_color': LAV_OSC, 'content_background_color': BLANCO, 'content_color': TX2,
                            'title_padding': dim(16, 18), 'content_padding': dim(0, 20, 20, 20), 'space_between': sz(8),
                            **typo('title_typography', size=17, weight='700', lh=1.3, family=F), **typo('content_typography', size=15, weight='400', lh=1.6, family=F)})
faq_mp = widget('accordion', {'tabs': [{'_id': rid(), 'tab_title': q_['p'], 'tab_content': f"<p>{q_['r']}</p>" + (f"<p><a href=\"{FORM['url']}\" target=\"_blank\" rel=\"noopener\"><strong>{FORM['texto']} ↗</strong></a></p>" if q_.get('enlace') else '')}
                                       for q_ in mp['preguntas']], 'faq_schema': 'yes', 'selected_icon': fa('plus', 'fa-solid'), 'selected_active_icon': fa('minus', 'fa-solid'),
                              'icon_align': 'right', 'border_width': sz(0), 'title_background': 'rgba(0,0,0,0)', 'title_color': NOCHE, 'tab_active_color': LAV_OSC,
                              'content_background_color': 'rgba(0,0,0,0)', 'content_color': TX2, 'title_padding': dim(20, 4), 'content_padding': dim(0, 48, 20, 4),
                              **typo('title_typography', size=18, size_m=16, weight='700', lh=1.35, family=F), **typo('content_typography', size=16, weight='400', lh=1.65, family=F),
                              '_border_border': 'solid', '_border_width': dim(2, 0, 0, 0), '_border_color': NOCHE})
tener = widget('icon-list', {'icon_list': [{'_id': rid(), 'text': t_, 'selected_icon': fa('info-circle', 'fa-solid'), 'link': {'url': ''}} for t_ in mp['tener']]
                             + [{'_id': rid(), 'text': mp['fines']['texto'] + ' (por validar con el equipo)', 'selected_icon': fa('clock', 'fa-regular'), 'link': {'url': ''}}],
                             'view': 'traditional', 'icon_color': LAV_OSC, 'text_color': NOCHE, 'icon_size': sz(18), 'text_indent': sz(12), 'divider': 'yes', 'divider_style': 'solid',
                             'divider_weight': sz(1), 'divider_color': 'rgba(35,27,43,0.2)', 'space_between': sz(28), **T(16, '400', 1.5, prefix='icon_typography')})
guardar('maloka-puertas-abiertas-v13', 'Maloka Puertas Abiertas V13', [
    seccion([dos([H('Inicio / Ven en grupo / Maloka Puertas Abiertas', color=TX2, **T(14, '600', 1.4)), chip(mp['tag'], PASTEL['menta']),
                  H('Maloka <span style="color:#6B5BD6;display:block">Puertas Abiertas.</span>', 'h1', **T(96, '700', 0.95, t=64, m=48, ls=-0.035)),
                  P(f"<p>{mp['lead']}</p>", **T(19, '400', 1.55, m=17)),
                  *([container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'nowrap', 'content_width': 'full', 'flex_gap': gap(14),
                             'padding': dim(18, 20), 'background_background': 'classic', 'background_color': PASTEL['salmon']},
                            [widget('icon', {'selected_icon': fa('bolt', 'fa-solid'), 'primary_color': NOCHE, 'size': sz(22), '_element_width': 'auto'}),
                             P(f"<p><strong>{mp['aviso']['titulo']}.</strong> {mp['aviso']['texto']}</p>", NOCHE, _flex_size='grow', **T(16, '400', 1.5))])] if mp.get('aviso') else []),
                  container({'flex_direction': 'row', 'flex_direction_mobile': 'row', 'flex_wrap': 'wrap', 'content_width': 'full', 'flex_gap': gap(32, 12)},
                            [enlace('¿Quién puede venir? →', '#requisitos'), enlace('Cómo reservar →', '#reservar')])],
                 [widget('image', {'image': media(mp['imagen'], alt='Maloka Puertas Abiertas, con la Alcaldía Mayor de Bogotá'), 'image_size': 'full', 'width': sz(100, '%'),
                                   '_box_shadow_box_shadow_type': 'yes', '_box_shadow_box_shadow': {'horizontal': 14, 'vertical': 14, 'blur': 0, 'spread': 0, 'color': PASTEL['menta']}})],
                 w=(56, 40), align='center')],
            HUESO, flex_gap=gap(14), padding=dim(32, 80, 64, 80), padding_tablet=dim(28, 40, 48, 40), padding_mobile=dim(24, 16, 40, 16)),
    seccion([cabeza('¿Quién puede venir gratis?', 'Vives en Bogotá o Cundinamarca y cumples solo uno de estos requisitos.'), grilla(req, 4, 2, 2, gm=10)], BLANCO, _element_id='requisitos'),
    seccion([dos([ante('Qué incluye', LAV), h2('Una visita completa, sin pagar la entrada.', BLANCO),
                  widget('icon-list', {'icon_list': [{'_id': rid(), 'text': x, 'selected_icon': fa('check', 'fa-solid'), 'link': {'url': ''}} for x in mp['incluye']],
                                       'view': 'traditional', 'icon_color': PASTEL['menta'], 'text_color': BLANCO, 'icon_size': sz(20), 'text_indent': sz(12), 'space_between': sz(10),
                                       **T(19, '600', 1.4, prefix='icon_typography')})],
                 [grilla([col([widget('counter', {'starting_number': 0, 'ending_number': int(''.join(ch for ch in c_['valor'] if ch.isdigit()) or 0),
                                                  'prefix': '$' if c_['valor'].startswith('$') else '', 'suffix': ' h' if c_['valor'].endswith('h') else '', 'title': '',
                                                  'thousand_separator': '', 'number_color': PASTEL['amarillo'], **typo('typography_number', size=48, weight='700', lh=1, family=F)}),
                               H(c_['label'], color=TX2OSC, **T(14, '400', 1.4))], gap_px=6, padding=dim(24), background_background='classic', background_color=CARBON,
                              border_border='solid', border_width=dim(6, 0, 0, 0), border_color=PASTEL['amarillo']) for c_ in mp['cifras']], 3, 3, 1, g=12)],
                 w=(48, 48), align='center')], NOCHE),
    seccion([container({'flex_direction': 'row', 'flex_wrap': 'nowrap', 'flex_direction_mobile': 'column', 'content_width': 'full', 'flex_justify_content': 'space-between',
                        'flex_align_items': 'flex-end', 'flex_align_items_mobile': 'flex-start', 'flex_gap': gap(16)},
                       [col([ante('Cómo reservar'), h2('Cuatro pasos para tu visita gratis.')], gap_px=10, width=sz(70, '%'), width_mobile=sz(100, '%')),
                        enlace(f"{FORM['texto']} ↗", FORM['url'], ext=True)]),
             grilla(pasos, 4, 2, 1, g=24), H('Documentos según tu beneficio', 'h3', **T(24, '700', 1.2)), docs], HUESO, _element_id='reservar'),
    seccion([dos([ante('Ten en cuenta'), h2('Antes de venir.'), tener],
                 [col([icono('users', NOCHE, LAV, 26), H(mp['grupos']['titulo'], 'h3', **T(24, '700', 1.2)), P(f"<p>{mp['grupos']['texto']}</p>", NOCHE, **T(16, '400', 1.55)),
                       enlace(f"✉ {mp['grupos']['correo']}", f"mailto:{mp['grupos']['correo']}"), enlace('Ver Ven en grupo →', '/ven-en-grupo/')],
                      gap_px=12, flex_align_items='flex-start', padding=dim(32), background_background='classic', background_color=LAV)], w=(56, 40))], BLANCO),
    seccion([dos([ante('Preguntas frecuentes'), h2('Resolvemos tus dudas.'), enlace('Todas las preguntas de Maloka →', '/preguntas-frecuentes/')], [faq_mp], w=(32, 64))], HUESO),
    cierre('Maloka Puertas Abiertas', 'La ciencia es para todas las personas.',
           [H(f"{FORM['texto']} ↗", link=url(FORM['url'], external=True), _element_width='auto', _padding=dim(0, 0, 4, 0), _border_border='solid', _border_width=dim(0, 0, 3, 0),
              _border_color=NOCHE, **T(22, '700', 1.25, m=19)),
            H(f"✉  Escríbenos a {mp['grupos']['correo']}", link=url(f"mailto:{mp['grupos']['correo']}"), **T(18, '600', 1.4))])])

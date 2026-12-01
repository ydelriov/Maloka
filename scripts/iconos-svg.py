"""Genera elementor/iconos/*.svg desde el set de iconos de la maqueta (src/components/ui/IconSprite.astro).

El set es de trazo (1.75, puntas y esquinas redondeadas). Elementor colorea los SVG subidos con «fill»,
así que cada trazo se convierte en contorno relleno (picosvg): el icono se ve igual que en la maqueta y
toma el color que se le ponga en el widget. Uso: pip install picosvg && python3 scripts/iconos-svg.py
"""
import re, pathlib
from picosvg.svg import SVG

SPRITE = pathlib.Path('src/components/ui/IconSprite.astro').read_text()
EXTRA = {'up': '<path d="M6 15l6-6 6 6"/>'}  # la maqueta solo trae «down»
SALIDA = pathlib.Path('elementor/iconos')

simbolos = dict(re.findall(r'<symbol id="i-([a-z0-9-]+)" viewBox="0 0 24 24">(.*?)</symbol>', SPRITE, re.S))
simbolos.update(EXTRA)
for nombre, cuerpo in sorted(simbolos.items()):
    trazo = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
             '<g fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
             f'{cuerpo}</g></svg>')
    pico = SVG.fromstring(trazo).topicosvg()
    caminos = [e.get('d') for e in pico.svg_root.iter() if e.tag.endswith('path') and e.get('d')]
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">'
           + ''.join(f'<path d="{d}"/>' for d in caminos) + '</svg>\n')
    (SALIDA / f'maloka-{nombre}.svg').write_text(svg)
print(len(simbolos), 'iconos')

"""Ajustes de Ven en grupo tras subirla a WordPress (idempotente).

- Preguntas frecuentes (11322749): acordeón de líneas, como en Visítanos (sin cajas, ícono de 16 px, hover amarillo).
- «Cotiza tu evento en Maloka ↗» (47243159): texto amarillo; en noche el color oscuro lo dejaba invisible.

Uso: python3 scripts/elementor-ven-en-grupo-ajustes.py [dump.json con clave "elements"]
"""
import json, sys

CSS_ACORDEON = (
    'selector .elementor-accordion { border-top: 2px solid #231B2B; }\n'
    'selector .elementor-accordion .elementor-accordion-item { border: 0 !important; border-bottom: 2px solid #231B2B !important; }\n'
    'selector .elementor-accordion .elementor-tab-title, selector .elementor-accordion .elementor-tab-content { border: 0 !important; }\n'
    'selector .elementor-accordion .elementor-tab-title:hover { background: #FFE25C; }\n'
    'selector .elementor-accordion-icon i { font-size: 16px; }\n'
    'selector .elementor-accordion-icon svg { width: 16px; height: 16px; }\n'
    'selector .elementor-tab-content p { max-width: 62ch; margin: 0; }\n')


def ajustar(raiz):
    idx = {}
    def walk(els):
        for e in els:
            idx[e['id']] = e
            walk(e.get('elements', []))
    walk(raiz)
    if '11322749' in idx:
        idx['11322749']['settings']['custom_css'] = CSS_ACORDEON
    if '47243159' in idx:
        s = idx['47243159']['settings']
        s['title_color'] = '#FFE25C'
        s['custom_css'] = 'selector a, selector .elementor-heading-title { color: #FFE25C !important; }\n'
    return raiz


if __name__ == '__main__':
    p = sys.argv[1] if len(sys.argv) > 1 else 'elementor/ven-en-grupo-v13.json'
    d = json.load(open(p))
    ajustar(d['elements'] if 'elements' in d else d['content'])
    open(p, 'w').write(json.dumps(d, ensure_ascii=False, indent=1 if p.startswith('elementor/') else None) + '\n')

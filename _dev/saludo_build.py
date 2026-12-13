"""Builds docs/invitacion-papel/pablo-y-meri-saludando.svg from the «El mapa» figures in index.html:
both seen from the front, each waving with the outer arm (for the paper invitation)."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
defs = re.search(r'<defs>.*?</defs>', html, re.S).group(0)

def frente(cls):
    start = html.index(f'<div class="guiri {cls}">')
    a = html.index('<g class="gz-frente">', start)
    b = html.index('<!-- walking', a)
    return html[a:b].rstrip()

el, ella = frente('guiri-el'), frente('guiri-ella')
# Pablo: no street map, the left arm up waving, the right one hanging
el = re.sub(r'<path class="gz-sujeta".*?/>', '', el)
el = re.sub(r'<g class="guiri-plano".*?</g>\s*', '', el, flags=re.S)
el = el.replace('<g class="gz-senala" style="transform-origin:19.5px 33px">',
                '<g class="gz-senala" transform="rotate(148 19.5 33)">')
el = re.sub(r'<path d="M40.4 34l3 13-5.6 6".*?/>',
            '<g transform="rotate(-9 40.5 33)"><rect x="38" y="31" width="5" height="29" rx="2.5" fill="url(#pz-traje) #2f3035"/>'
            '<rect x="38.2" y="58.6" width="4.6" height="2" rx=".8" fill="#f6f2e8"/>'
            '<circle cx="40.5" cy="62.8" r="2.8" fill="url(#pz-piel) #e9bd9b"/></g>', el)
# Meri: the free arm up waving (the bouquet stays at her hip)
ella = ella.replace('<g class="guiri-brazo" style="transform-origin:36.5px 36px">',
                    '<g class="guiri-brazo" transform="rotate(-150 36.5 36)">')
ella = ella.replace('style="transform-origin:30px 31px"', '').replace('style="transform-origin:30px 27px"', '')
el = el.replace('style="transform-origin:30px 27px"', '')

# little "hello" marks beside each raised hand
def marcas(x, y, lado):
    s = lado
    return (f'<g stroke="#b3613f" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".85">'
            f'<path d="M{x+s*4} {y-5}q{s*2.2} 1.5 {s*2.4} 4"/><path d="M{x+s*6.5} {y-7}q{s*3} 2.2 {s*3.3} 6"/>'
            f'<path d="M{x-s*4} {y-5}q{-s*2.2} 1.5 {-s*2.4} 4"/></g>')

sombra = '<ellipse cx="30" cy="118.6" rx="13" ry="2.1" fill="rgba(45,55,25,.22)"/>'
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -12 120 134" width="1200" height="1340">{defs}'
       f'<g transform="translate(0 0)">{sombra}{el}</g>'
       f'<g transform="translate(40 0)">{sombra}{ella}</g>'
       f'{marcas(3.7, 7.7, -1)}{marcas(89.8, 13.1, 1)}</svg>')
out = root / 'docs/invitacion-papel/pablo-y-meri-saludando.svg'
out.write_text(svg, encoding='utf-8')
print(out)

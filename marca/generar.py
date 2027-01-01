"""Dibuja el signo de Spotinik y todo lo que sale de él: SVG, ICO, bandeja y muestra.
Sputnik 1: una esfera y cuatro antenas barridas hacia atrás. Vuela hacia arriba a la derecha."""
import math, pathlib, sys
from PIL import Image, ImageDraw

AQUI = pathlib.Path(__file__).parent
ASSETS = AQUI.parent / "app" / "assets"
SENAL, TINTA, PAPEL = "#ff4b1f", "#14100e", "#f6f3ee"
CX, CY, R, TRAZO = 21.8, 10.2, 8.0, 2.2

def dir_(grados):  # 0 = justo detrás de la marcha (abajo a la izquierda)
    a = math.radians(135 + grados)
    return math.cos(a), math.sin(a)

def antenas():
    for lado in (-1, 1):
        for salida, abre, largo in ((68, 11, 15.6), (24, 4, 13.6)):
            sx, sy = dir_(lado * salida); vx, vy = dir_(lado * abre)
            x, y = CX + sx * (R - .6), CY + sy * (R - .6)
            yield x, y, x + vx * largo, y + vy * largo

def svg(color="currentColor", fondo=None):
    d = "".join(f"M{a:.2f} {b:.2f}L{c:.2f} {e:.2f}" for a, b, c, e in antenas())
    f = f'<rect width="32" height="32" rx="7" fill="{fondo}"/>' if fondo else ""
    g = ' transform="translate(4.2 4.2) scale(.7375)"' if fondo else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">{f}<g{g}><circle cx="{CX}" cy="{CY}" r="{R}" fill="{color}"/>'
            f'<path d="{d}" stroke="{color}" stroke-width="{TRAZO}" stroke-linecap="round" fill="none"/></g></svg>'), d

def pinta(px, color, fondo=None, margen=0.0, grosor=1.0):
    k = 8; n = px * k; im = Image.new("RGBA", (n, n), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    if fondo: dr.rounded_rectangle((0, 0, n - 1, n - 1), n * .22, fill=fondo)
    e = n * (1 - 2 * margen) / 32; o = n * margen
    P = lambda x, y: (o + x * e, o + y * e)
    w = TRAZO * grosor * e
    for a, b, c, d in antenas():
        p, q = P(a, b), P(c, d); dr.line((p, q), fill=color, width=round(w))
        for x, y in (p, q): dr.ellipse((x - w/2, y - w/2, x + w/2, y + w/2), fill=color)
    x, y = P(CX, CY); r = R * e; dr.ellipse((x - r, y - r, x + r, y + r), fill=color)
    return im.resize((px, px), Image.LANCZOS)

if __name__ == "__main__":
    (AQUI / "signo.svg").write_text(svg(SENAL)[0]); (AQUI / "icono.svg").write_text(svg(TINTA, SENAL)[0])
    print("PATH", svg()[1])
    tam = [16, 20, 24, 32, 40, 48, 64, 128, 256]
    ims = [pinta(t, TINTA, SENAL, .11 if t > 24 else .06, 1.0 if t > 32 else 1.15) for t in tam]
    ASSETS.mkdir(exist_ok=True)
    ims[-1].save(ASSETS / "Spotinik.ico", sizes=[(t, t) for t in tam], append_images=ims[:-1])
    (ASSETS / "tray-logo.rgba").write_bytes(pinta(44, "#000000", None, .04, 1.1).tobytes())
    pinta(256, TINTA, SENAL, .11).save(ASSETS / "spotinik.png")
    h = Image.new("RGB", (1100, 420), PAPEL); dr = ImageDraw.Draw(h); dr.rectangle((550, 0, 1100, 420), fill="#0f0f10")
    h.paste(pinta(300, SENAL), (60, 60), pinta(300, SENAL)); h.paste(pinta(200, TINTA, SENAL, .11), (590, 60), pinta(200, TINTA, SENAL, .11))
    x = 820
    for t in (64, 32, 24, 16): i = pinta(t, TINTA, SENAL, .11 if t > 24 else .06, 1.15); h.paste(i, (x, 60), i); j = pinta(t, PAPEL); h.paste(j, (x, 180), j); x += t + 18
    h.save(AQUI / "muestra.png")

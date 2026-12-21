"""Draws the Space Agents logo: python3 logo.py
Writes logo.svg (the full drawing) and logo-16.svg (a cut for 16px that keeps only what still reads there)."""
import math, os, random

OUT = os.path.dirname(os.path.abspath(__file__))


def svg(body, box=64):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {box} {box}">{body}</svg>\n'


def write(name, text):
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(text)


# Leave a camera open and come back: every star has turned the same angle around the pole, and one
# straight line cut across them at its set time.
def exposure(small):
    rng = random.Random(4)
    clipid = 'skyclip' + ('s' if small else '')
    sky = '<rect width="64" height="64" rx="14" fill="#1d2433"/>'
    pole = (-8, -6)  # the north pole of the sky, off the top-left corner
    sweep = 0.34  # radians the sky turned while the shutter was open (about 80 minutes): the same for every star

    def mix(c1, c2, k):
        a, b = [int(c1[i:i + 2], 16) for i in (1, 3, 5)], [int(c2[i:i + 2], 16) for i in (1, 3, 5)]
        return '#' + ''.join(f'{round(x + (y - x) * k):02x}' for x, y in zip(a, b))

    def trail(x, y, bright, col):
        """One star's arc, centred on where the star sat halfway through the exposure."""
        r = math.hypot(x - pole[0], y - pole[1])
        mid = math.atan2(y - pole[1], x - pole[0])
        p0 = (pole[0] + r * math.cos(mid - sweep / 2), pole[1] + r * math.sin(mid - sweep / 2))
        p1 = (pole[0] + r * math.cos(mid + sweep / 2), pole[1] + r * math.sin(mid + sweep / 2))
        # low in the sky the thicker air dims the star
        low = min(1, max(0, (y - 34) / 30))
        op = (0.22 + 0.75 * bright) * (1 - 0.65 * low)
        w = 0.3 + 0.8 * bright if not small else 1.6 + 1.4 * bright
        d = f'M{p0[0]:.2f} {p0[1]:.2f}A{r:.2f} {r:.2f} 0 0 1 {p1[0]:.2f} {p1[1]:.2f}'
        halo = '' if small or bright < 0.6 else (  # a bright star spills a little wider on the sensor
            f'<path d="{d}" fill="none" stroke="{col}" stroke-opacity="{op * 0.45:.2f}" stroke-width="{w * 2.4:.2f}" stroke-linecap="round" filter="url(#bloom)"/>')
        return halo + (f'<path d="{d}" fill="none" stroke="{col}" stroke-opacity="{op:.2f}" '
                       f'stroke-width="{w:.2f}" stroke-linecap="round"/>')

    # the few bright stars, placed by eye clear of the satellite's path; the 16px cut keeps only these
    bright_stars = [(10, 24, 1.0, '#e9efff'), (37, 7, 0.85, '#cdd9f5'), (47, 33, 0.95, '#ffcf96'),
                    (17, 57, 0.7, '#dfe6f5'), (58, 49, 0.6, '#dfe6f5')]
    trails = ''.join(trail(*st) for st in bright_stars)
    if not small:  # the field: many faint stars, a few middling, most nearly grey
        for _ in range(46):
            x, y = rng.uniform(-6, 70), rng.uniform(-6, 70)
            b = rng.random() ** 3 * 0.55
            col = rng.choices(['#d6dce8', '#c9d6ff', '#ffe2bd', '#ffc58f'], weights=[60, 22, 12, 6])[0]
            trails += trail(x, y, b, mix('#d6dce8', col, b / 0.55))
    # The satellite. A wide lens draws its path dead straight while the stars curve. It flares as its panels
    # catch the sun: brightness rises and falls smoothly (a bell, not steps), and the brightest stretch blooms
    # wider on the sensor. Near the top it enters Earth's shadow and dims out instead of stopping at a cap.
    a, b = (-3, 54), (55, 12)  # starts outside the frame: it crossed into the field
    dx, dy = b[0] - a[0], b[1] - a[1]
    ln = math.hypot(dx, dy)
    nx, ny = -dy / ln, dx / ln
    tc, sig = 0.5, 0.1  # the flare: its centre and its spread along the pass
    base, peak = (0.65, 2.05) if not small else (1.6, 2.9)

    def ribbon(width):
        ts = [i / 120 for i in range(121)]
        left = [(a[0] + dx * t + nx * width(t), a[1] + dy * t + ny * width(t)) for t in ts]
        right = [(a[0] + dx * t - nx * width(t), a[1] + dy * t - ny * width(t)) for t in reversed(ts)]
        return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in left + right) + 'Z'

    def shade(t):  # Earth's shadow: the trail thins as it dims
        return 1 if t < 0.84 else 1 - 0.6 * ((t - 0.84) / 0.16) ** 0.8

    bell = lambda t, k=1: math.exp(-((t - tc) / (sig * k)) ** 2)
    gid = 'satfade' + ('s' if small else '')
    stops = [(0, .72), (tc - 2.2 * sig, .74), (tc - sig, .92), (tc, 1), (tc + sig, .92), (tc + 2.2 * sig, .74),
             (0.84, .74), (0.93, .3), (1, 0)]
    defs = (f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}">'
            + ''.join(f'<stop offset="{o:.3f}" stop-color="#fff" stop-opacity="{op}"/>' for o, op in stops)
            + '</linearGradient>')
    core = f'<path d="{ribbon(lambda t: (base + peak * bell(t)) * shade(t))}" fill="url(#{gid})"/>'
    bloom = ''
    if not small:  # the sensor bleeds around the saturated stretch only
        defs += f'<filter id="bloom" filterUnits="userSpaceOnUse" x="-8" y="-8" width="80" height="80"><feGaussianBlur stdDeviation="1.3"/></filter>'
        bloom = f'<path d="{ribbon(lambda t: 4.3 * bell(t, 1.25))}" fill="#e8eeff" fill-opacity=".32" filter="url(#bloom)"/>'
    sat = bloom + core
    flare = ''
    grain = '' if small else ''.join(
        f'<rect x="{rng.uniform(0, 64):.1f}" y="{rng.uniform(0, 64):.1f}" width=".6" height=".6" fill="#ffffff" '
        f'fill-opacity="{rng.uniform(0.05, 0.18):.2f}"/>' for _ in range(160))
    return svg(f'<defs><clipPath id="{clipid}"><rect width="64" height="64" rx="14"/></clipPath>{defs}</defs>'
               f'<g clip-path="url(#{clipid})">{sky}{trails}{grain}{sat}{flare}</g>')


write('logo.svg', exposure(False))
write('logo-16.svg', exposure(True))

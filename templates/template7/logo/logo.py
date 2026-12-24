"""Draws the Space Agents logo: python3 logo.py
Writes logo.svg (the full drawing) and logo-16.svg (a cut for 16px that keeps only what still reads there).

NASA's twin TRACERS satellites, built by Millennium, over the Earth at sunrise. Flat inks, no blurs or gradients, one
sun low on the right. The shape is from NASA's photos: an eight-sided drum covered in solar cells, open on top, four long
booms with a ball on each end (one every 90 degrees, at mid height) and two V-shaped arms carrying the magnetometers.
shortcut: the booms are drawn at about a third of their real length, or the drum would be a speck in the tile."""
import math, os, random

OUT = os.path.dirname(os.path.abspath(__file__))
sin, cos, rad, pi = math.sin, math.cos, math.radians, math.pi


def rgb(c): return [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def mix(a, b, k):
    k = min(1, max(0, k))
    return '#' + ''.join(f'{round(x + (y - x) * k):02x}' for x, y in zip(rgb(a), rgb(b)))
def ramp(stops, k):
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        if k <= b: return mix(ca, cb, (k - a) / (b - a))
    return stops[-1][1]
def poly(pts, close=True): return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + ('Z' if close else '')
def add(a, b, k=1): return tuple(x + y * k for x, y in zip(a, b))
def lerp(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))


def craft(C, S, small=False, plain=False):
    """One satellite centred on C, S units per drum width. plain: the far twin, drawn with fewer parts."""
    rng = random.Random(9)
    yaw, pitch, roll, dist = rad(13), rad(30), rad(-10), 6.5
    def turn(p):  # x right, y up the drum, z toward us
        x, y, z = p
        x, z = x * cos(yaw) + z * sin(yaw), -x * sin(yaw) + z * cos(yaw)
        y, z = y * cos(pitch) - z * sin(pitch), y * sin(pitch) + z * cos(pitch)
        return (x * cos(roll) - y * sin(roll), x * sin(roll) + y * cos(roll), z)
    def P(p): x, y, z = turn(p); k = dist / (dist - z) * S; return (C[0] + x * k, C[1] - y * k)
    near = lambda p: dist / (dist - turn(p)[2]) * S  # size on the drawing of one unit at p
    f = lambda pts, c: f'<path d="{poly([P(p) for p in pts])}" fill="{c}"/>'
    H, A, V = .45, .5, .5 / cos(pi / 8)
    out = lambda deg, r, y=0: (r * cos(rad(deg)), y, -r * sin(rad(deg)))  # 270 degrees faces us
    def bar(a, b, w, c, lit=None):  # a straight tube, wider where it is nearer
        (ax, ay), (bx, by) = P(a), P(b); L = math.hypot(bx - ax, by - ay); nx, ny = -(by - ay) / L, (bx - ax) / L
        if ny > 0: nx, ny = -nx, -ny  # n points up the drawing
        wa, wb = w * near(a) / 2, w * near(b) / 2
        s = f'<path d="{poly([(ax + nx * wa, ay + ny * wa), (bx + nx * wb, by + ny * wb), (bx - nx * wb, by - ny * wb), (ax - nx * wa, ay - ny * wa)])}" fill="{c}"/>'
        if lit: s += f'<path d="{poly([(ax + nx * wa, ay + ny * wa), (bx + nx * wb, by + ny * wb), (bx, by), (ax, ay)])}" fill="{lit}"/>'
        return s
    def ball(p, r):
        x, y = P(p); r *= near(p)
        if small or plain: return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="#f4f6fb"/>'
        # shaded side, lit side, and a hard glint toward the sun
        return (f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="#7683a1"/>'
                f'<path d="M{x - r * .35:.2f} {y - r * .937:.2f}A{r:.2f} {r:.2f} 0 1 1 {x + r * .1:.2f} {y + r * .995:.2f}A{r * 1.15:.2f} {r * 1.15:.2f} 0 0 0 {x - r * .35:.2f} {y - r * .937:.2f}Z" fill="#dfe5f1"/>'
                f'<circle cx="{x + r * .36:.2f}" cy="{y - r * .3:.2f}" r="{r * .24:.2f}" fill="#fff"/>')

    LEN, TH = (1.14, .036) if not small else (.56, .10)
    if plain: TH = .06
    def boom(deg):
        a, b = out(deg, A), out(deg, A + LEN)
        s = bar(a, b, TH, '#8591ad', '#eef2fa') if not (small or plain) else bar(a, b, TH, '#e3e8f2')
        return s + ball(b, 0.082 if not (small or plain) else .13 if small else .1)
    def arm(deg):  # the V: a strut from mid height, a strut from the foot, a box where they meet
        if small: return ''
        reach, w1, w2 = (.56, .052, .056) if plain else (.45, .044, .047)  # the twin's arms stay longer, to read at its size
        tip = out(deg, A + reach, .03)
        a, b = out(deg, A, .03), out(deg, A - .02, -H + .02)
        s = bar(b, tip, w1, '#59657f', '#c3ccdd') + bar(a, tip, w2, '#8591ad', '#eef2fa')
        if plain: return s
        for q in (lerp(a, tip, .93), lerp(b, tip, .93), lerp(b, tip, .06)): s += bar(q, lerp(q, tip if q != lerp(b, tip, .06) else b, .9), .059, '#2b3040')
        e = .041; o = add(tip, (0, .05, 0))
        for q, w in ((o, 1), (add(lerp(a, tip, .22), (0, .062, 0)), 1.1)):  # sensor boxes: lit top, mid front, dark side
            k = e * w; B = lambda x, y, z: add(q, (x * k, y * k, z * k))
            s += f([B(-1, -1, 1), B(1, -1, 1), B(1, 1, 1), B(-1, 1, 1)], '#8f9bb6') + f([B(1, -1, 1), B(1, -1, -1), B(1, 1, -1), B(1, 1, 1)], '#eef2fa') + f([B(-1, 1, 1), B(1, 1, 1), B(1, 1, -1), B(-1, 1, -1)], '#cdd5e4')
        return s

    corner = lambda deg, y: out(deg, V, y)
    def quad(deg): return [corner(deg - 22.5, -H), corner(deg + 22.5, -H), corner(deg + 22.5, H), corner(deg - 22.5, H)]
    def inside():
        s = f([corner(22.5 + 45 * i, -H * .2) for i in range(8)], '#0a0d15')
        for d in (0, 45, 90, 135, 180):
            s += f(quad(d), {0: '#171b27', 45: '#232936', 90: '#1a1f2b', 135: '#262d3c', 180: '#303a4e'}[d])
        if small: s += f([(.42 * cos(k * pi / 12), .12, .42 * sin(k * pi / 12)) for k in range(24)], '#d9b25a')
        if plain or small: return s
        ring = lambda r, y: [(r * cos(k * pi / 24), y, r * sin(k * pi / 24)) for k in range(48)]
        s += f(ring(.45, .13), '#8a6a2c') + f(ring(.45, .16), '#d9b25a') + f(ring(.385, .16), '#5b431b') + f(ring(.37, .12), '#11141d')
        for d in (22.5, 67.5, 112.5, 157.5):  # hinge plates where the panels meet
            c = corner(d, H - .05); n = lerp(c, (0, H - .05, 0), .02); t = (sin(rad(d)) * .045, 0, cos(rad(d)) * .045)
            s += f([add(add(n, t), (0, .03, 0)), add(add(n, t, -1), (0, .03, 0)), add(add(n, t, -1), (0, -.03, 0)), add(add(n, t), (0, -.03, 0))], '#8d98b0')
        return s

    # Outer panels: the cell colors by how each panel sits to the sun, and which cells are left out for hardware
    LOOK = {180: ('#0d1222', ['#1b2850', '#203060']), 225: ('#0d1222', ['#2a4185', '#2f4a96', '#263b7a']),
            270: ('#10162a', ['#4f7be6', '#5a87ee', '#4671da']), 315: ('#8a96b2', ['#f4f7ff', '#ffffff', '#dfe8fb'])}
    BLANK = {225: [(1, 5, 3, 7), (1, 8, 4, 11), (0, 7, 1, 8)], 270: [(2, 6, 4, 8), (3, 9, 5, 10), (4, 2, 5, 4), (0, 5, 1, 5.5)], 315: [(1, 3, 3, 4)], 180: [(1, 5, 3, 7)]}
    def panel(deg):
        a, b, c, d = quad(deg); base, inks = LOOK[deg]
        at = lambda u, v: lerp(lerp(d, c, u), lerp(a, b, u), v)  # u left to right, v top to bottom
        # quad() runs right to left on the near side, so flip u to read left to right
        flip = P(d)[0] > P(c)[0]; w = (lambda u, v: at(1 - u, v)) if flip else at
        if small or plain: return f(quad(deg), inks[0])
        s, cols, rows, m = f(quad(deg), base), 5, 12, .045
        for r in range(rows):
            for k in range(cols):
                if any(x0 <= k < x1 and y0 <= r < y1 for x0, y0, x1, y1 in BLANK.get(deg, [])): continue
                u0, u1 = m + (1 - 2 * m) * k / cols, m + (1 - 2 * m) * (k + 1) / cols - .014
                v0, v1 = .03 + .94 * r / rows, .03 + .94 * (r + 1) / rows - .008
                s += f([w(u0, v0), w(u1, v0), w(u1, v1), w(u0, v1)], rng.choice(inks))
        if deg == 315:  # the sun glances off this side: two slashes of sky in the glare
            for v in (.18, .30): s += f([w(.05, v + .16), w(.95, v), w(.95, v + .05), w(.05, v + .23)], '#7fa2ee')
        if deg == 225:  # the round instrument port, a short black barrel
            n = out(225, 1); u1 = (cos(rad(225 + 90)), 0, -sin(rad(225 + 90)))
            disc = lambda dep, r: [add(add(add(w(.50, .80), n, dep), u1, r * cos(k * pi / 16)), (0, 1, 0), r * sin(k * pi / 16)) for k in range(32)]
            s += f(disc(.0, .095), '#05070d') + f(disc(.03, .092), '#1a2136') + f(disc(.055, .088), '#3b4766') + f(disc(.056, .074), '#0b0f1a')
        if deg == 270: s += f([w(.47, .555), w(.72, .555), w(.72, .60), w(.47, .60)], '#dfe5f1') + f([w(.51, .57), w(.68, .57), w(.68, .60), w(.51, .60)], '#10162a')
        return s
    def mount(deg, r=.05):
        if small or plain: return ''
        x, y = P(out(deg, A + .02)); k = near(out(deg, A))
        return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r * k:.2f}" fill="#0b0f1a"/><circle cx="{x:.2f}" cy="{y:.2f}" r="{r * k * .62:.2f}" fill="#d9b25a"/>'
    rim = ''
    if not plain:  # the top edge of the drum catches light all the way round
        w = .17 if not small else .5
        near_rim = [P(corner(d, H)) for d in (157.5, 202.5, 247.5, 292.5, 337.5)]; far_rim = [P(corner(d, H)) for d in (337.5, 382.5, 427.5, 472.5, 517.5)]
        rim = f'<path d="{poly(near_rim, False)}" fill="none" stroke="#c3ccdd" stroke-width="{w}" stroke-linejoin="round"/>'
        back = f'<path d="{poly(far_rim, False)}" fill="none" stroke="#8d98b0" stroke-width="{w * 1.3}" stroke-linejoin="round"/>'
    else: back = ''
    return (boom(45) + boom(135) + arm(0) + inside() + back + ''.join(panel(d) for d in (180, 315, 225, 270)) + rim
            + arm(180) + mount(315, .04) + boom(315) + mount(225) + boom(225))


def backdrop(small):
    rng = random.Random(11)
    E, R = (22, 135), 84  # the Earth: centre and radius, so its edge crosses low and falls away to the right
    a_sun = -math.acos((54 - E[0]) / R); sun = (54, E[1] + R * sin(a_sun))
    disc = lambda r, c: f'<circle cx="{E[0]}" cy="{E[1]}" r="{r:.2f}" fill="{c}"/>'
    # the sky brightens toward the Earth in a few flat steps, each thinner than the last
    s = '<rect width="64" height="64" fill="#0f1a3a"/>'
    steps = [(46, '#112044'), (34, '#142850'), (24, '#17315f'), (15.5, '#1b3d73'), (9, '#214d8c'), (4.6, '#2f6bb3'), (2.1, '#63a4dd'), (.8, '#cfe8fb')]
    if small: steps = [(26, '#16305e'), (10, '#214d8c'), (3.4, '#8cc3ee')]
    s += ''.join(disc(R + h, c) for h, c in steps[:5 if not small else 2])
    if not small:  # sunlight fanning out: uneven wedges, wide and faint, behind everything
        a = -pi * 1.02
        while a < pi * .02:
            w = rng.uniform(.035, .13)
            pts = [sun] + [(sun[0] + 95 * cos(a + w * k), sun[1] + 95 * sin(a + w * k)) for k in (0, 1)]
            s += f'<path d="{poly(pts)}" fill="#a9cdf5" fill-opacity="{rng.choice([.05, .07, .10])}"/>'
            a += w + rng.uniform(.04, .16)
        for _ in range(26):  # stars, only up where the sky is dark
            x, y = rng.uniform(2, 62), rng.uniform(2, 26)
            if math.hypot(x - 50, y - 10) < 8: continue
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng.choice([.16, .2, .2, .32])}" fill="#e6efff" fill-opacity="{rng.choice([.5, .7, .9])}"/>'
    for h, c in steps[5 if not small else 2:]:  # the lit air is thickest on the sun's side, so these lean toward it
        k = {4.6: 1.2, 2.1: 1.5, .8: .9}.get(h, 1); s += f'<circle cx="{E[0] + k * cos(a_sun):.2f}" cy="{E[1] + k * sin(a_sun):.2f}" r="{R + h}" fill="{c}"/>'
    for r, c in ([(4.6, '#cfe8fb'), (3.5, '#fffaf0')] if not small else [(6.5, '#fffaf0')]):
        s += f'<circle cx="{sun[0]}" cy="{sun[1]:.2f}" r="{r}" fill="{c}"/>'
    s += disc(R, '#2a66ae' if not small else '#1f56a0')
    if small: return s
    # the ground darkens away from the sun, again in steps
    for r, c in ((R - 2.4, '#1f5599'), (R - 6.5, '#194785'), (R - 12, '#143a70')): s += disc(r, c)
    # clouds: long streaks lying along the curve, thin at the horizon and fuller toward us
    for _ in range(26):
        d = 1 + 17 * rng.random() ** 1.25; mid = rng.uniform(-pi / 2 - .30, -pi / 2 + .52); L = rng.uniform(.03, .11) * (1 + d / 12); th = (.12 + d * .055) * rng.uniform(.6, 1.3)
        ph = rng.uniform(0, 6); n = 26; up, lo = [], []
        for k in range(n + 1):
            t = k / n; ang = mid - L + 2 * L * t; e = sin(pi * t) ** .6
            r = R - d + .25 * th * sin(5 * t + ph)
            bump = lambda q: 1 + .35 * sin(11 * t + ph + q) + .22 * sin(23 * t + 2 * ph + q)
            up.append((E[0] + (r + th * e * bump(0)) * cos(ang), E[1] + (r + th * e * bump(0)) * sin(ang)))
            lo.append((E[0] + (r - th * .55 * e * bump(2)) * cos(ang), E[1] + (r - th * .55 * e * bump(2)) * sin(ang)))
        x = E[0] + R * cos(mid); lit = max(0, 1 - abs(x - sun[0]) / 46)
        s += f'<path d="{poly(up + lo[::-1])}" fill="{ramp([(0, "#4f86c4"), (.5, "#9cc4ea"), (1, "#f2f8ff")], lit + rng.uniform(-.12, .12))}"/>'
    return s


def logo(small):
    body = craft((30.8, 30.5), 30.5, small=True) if small else craft((49.5, 10.6), 5.8, plain=True) + craft((29.7, 30.2), 21)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="tile"><rect width="64" height="64" rx="14"/></clipPath></defs>'
            f'<g clip-path="url(#tile)">{backdrop(small)}{body}</g></svg>\n')


for name, small in (('logo.svg', False), ('logo-16.svg', True)):
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(logo(small))

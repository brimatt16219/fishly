"""
The library of Wiseacre (task 5.143): thirteen books as high as towers, on the topmost of three shelves,
with people reading behind lit windows in their backs, and where the two rows meet a drum with the dome
of the observatory on it. Each book is a model of its own, so that only what hides a player opens.
"""

import math

from kit import model
from near_kit import ring
from overgrown import Faces, dice
from place_wiseacre import COVERS, SHAPE

GROUP = "islet-wiseacre-library"
TOMES = SHAPE["tomes"]
DARKS = ("roofDark", "steamDark", "paintBlue", "crateDark", "wiseBeechDark")
LIT = ("windowLit", "windowLit", "paneAmber", "windowLit", "lampYellow")


def bowed(half, bulge, sides=8):
    """The back of a book from above, from its left board to its right one: x and how far it stands out."""
    return [(half * -math.cos(i / sides * math.pi), bulge * math.sin(i / sides * math.pi) ** 0.8) for i in range(sides + 1)]


def bow(faces, half, bulge, y0, y1, colours, out=0.0, lid=None):
    """A band of the back between two heights."""
    line = bowed(half + out * 0.4, bulge + out)
    for i, ((ax, az), (bx, bz)) in enumerate(zip(line, line[1:])):
        way = ((ax + bx) / 2, 0, (az + bz) / 2 + 0.3)
        colour = colours if isinstance(colours, str) else colours[i % len(colours)]
        faces.add(colour, [(ax, y0, az), (bx, y0, bz), (bx, y1, bz), (ax, y1, az)], way)
        if lid:
            faces.add(lid, [(ax, y1, az), (bx, y1, bz), (0, y1, -0.2)], (0, 1, 0))
            faces.add("inkIndigo", [(ax, y0, az), (bx, y0, bz), (0, y0, -0.2)], (0, -1, 0))


def on_back(half, bulge, s, far=0.0):
    """A spot of the back: `s` from -1 to 1 across it. Gives the spot and the way along it."""
    a = math.acos(max(-1, min(1, -s)))
    x, z = half * -math.cos(a), bulge * math.sin(a) ** 0.8
    b = a + 0.05
    x1, z1 = half * -math.cos(b), bulge * max(0, math.sin(b)) ** 0.8
    long = math.hypot(x1 - x, z1 - z) or 1
    ux, uz = (x1 - x) / long, (z1 - z) / long
    return (x - uz * far, z + ux * far), (ux, uz)


def pane(solid, glass, half, bulge, s, y, wide, high, lit, frame="wiseHoneyPale"):
    """A window with a round head in the back of a book, with a bar down it."""
    (x, z), (ux, uz) = on_back(half, bulge, s, 0.22)
    nx, nz = -uz, ux
    shape = lambda grown, far: [(x + ux * p + nx * far, y + q, z + uz * p + nz * far) for p, q in ((-wide / 2 - grown, -grown), (wide / 2 + grown, -grown), (wide / 2 + grown, high + grown * 0.4), (0, high + wide * 0.45 + grown), (-wide / 2 - grown, high + grown * 0.4))]
    for corners, colour, faces in ((shape(0.26, 0), frame, solid), (shape(0, 0.06), lit, glass)):
        faces.add(colour, [corners[0], corners[1], corners[2], corners[4]], (nx, 0, nz))
        faces.add(colour, [corners[4], corners[2], corners[3]], (nx, 0, nz))
    solid.add("inkIndigo", [(x + ux * p + nx * 0.1, y + q, z + uz * p + nz * 0.1) for p, q in ((-0.06, 0), (0.06, 0), (0.06, high + wide * 0.4), (-0.06, high + wide * 0.4))], (nx, 0, nz))
    # A sill with a shadow under it.
    solid.add("wiseHoney", [(x + ux * p + nx * f, y - 0.24, z + uz * p + nz * f) for p, f in ((-wide / 2 - 0.4, 0), (wide / 2 + 0.4, 0), (wide / 2 + 0.4, 0.4), (-wide / 2 - 0.4, 0.4))], (0, 1, 0))
    solid.add("wiseHoneyShade", [(x + ux * p + nx * 0.4, y + q, z + uz * p + nz * 0.4) for p, q in ((-wide / 2 - 0.4, -0.5), (wide / 2 + 0.4, -0.5), (wide / 2 + 0.4, -0.24), (-wide / 2 - 0.4, -0.24))], (nx, 0, nz))


def panel(faces, half, bulge, y0, y1, s0, s1, far, colour, steps=5):
    """A field on the back of a book, bent as the back is."""
    for i in range(steps):
        a, b = s0 + (s1 - s0) * i / steps, s0 + (s1 - s0) * (i + 1) / steps
        (ax, az), (ux, uz) = on_back(half, bulge, a, far)
        (bx, bz), _ = on_back(half, bulge, b, far)
        faces.add(colour, [(ax, y0, az), (bx, y0, bz), (bx, y1, bz), (ax, y1, az)], (-uz, 0, ux))


@model("wise-tome", GROUP, len(TOMES))
def tome(m, v):
    """One of the thirteen, its back towards +z: raised bands, a title in gilt, and lit windows between them."""
    t = TOMES[v]
    half, deep, high = t["wide"] / 2, t["deep"], t["high"]
    cover, light = COVERS[t["cover"]]
    dark, bulge = DARKS[t["cover"]], 1.7
    solid, glass = Faces(), Faces()
    # The back, in three tones round its bend, so that it is round by day.
    bow(solid, half, bulge, -0.6, high, (dark, cover, cover, light, light, light, cover, cover))
    bow(solid, half, bulge, -0.6, 1.1, "wiseSlateLight", 0.4, "wisePathPale")
    bow(solid, half, bulge, high - 1.2, high + 0.3, light, 0.3, light)
    bow(solid, half, bulge, high - 1.8, high - 1.45, "wiseGilt", 0.16)
    storeys = max(3, round(high / 7.6))
    step = (high - 3.4) / storeys
    title = storeys - 2 if storeys > 3 else storeys - 1
    for k in range(storeys + 1):
        y = 1.6 + k * step
        if 0 < k <= storeys:
            bow(solid, half, bulge, y - 0.55, y + 0.35, (cover, light, light, light, light, light, light, cover), 0.55, light)
            for dy in (-0.95, 0.6):
                bow(solid, half, bulge, y + dy, y + dy + 0.24, "wiseGilt", 0.1)
        if k == storeys:
            continue
        if k == title:
            # The title, which nobody can read from here.
            panel(solid, half, bulge, y + 1.1, y + step - 1.4, -0.74, 0.74, 0.2, "wiseGilt")
            panel(solid, half, bulge, y + 1.35, y + step - 1.65, -0.69, 0.69, 0.26, dark)
            rows = 3 if step > 6.6 else 2
            for r in range(rows):
                yy, wide = y + step - 2.6 - r * (step - 4.2) / rows, 0.5 - 0.13 * r + 0.1 * dice(v, r)
                panel(solid, half, bulge, yy, yy + 0.55, -wide, wide * (0.6 + 0.3 * dice(r, v)), 0.32, "wiseGilt", 4)
            continue
        if k == 0 and t["door"]:
            continue
        count = 3 if half > 4.1 else 2
        for i in range(count):
            s = (i - (count - 1) / 2) * (0.92 / max(1, count - 1)) * (1.0 if count > 2 else 0.8)
            lit = LIT[int(dice(i, k, v) * 5)] if dice(i, k, v + 7) > 0.14 else "clothNavy"
            pane(solid, glass, half, bulge, s, y + 1.4, 1.35 if count > 2 else 1.5, step - 4.0, lit)
        if (k + v) % 3 == 1 and step > 5:
            # A balcony for whoever reads better outside.
            (x, z), _ = on_back(half, bulge, 0, 0.9)
            m.box(3.2, 0.24, 1.5).at(x, y + 0.75, z - 0.2).paint("wiseHoney")
            m.box(3.2, 0.12, 0.12).at(x, y + 1.85, z + 0.5).paint("wiseGilt")
            for q in (-1.5, 0, 1.5):
                m.box(0.12, 1.0, 0.12).at(x + q, y + 0.9, z + 0.5).paint("wiseGilt")
    # Two boards, the pages between them, a little lower, and what has been left on top.
    for side in (-1, 1):
        x = side * (half - 0.42)
        way = (side, 0, 0)
        for z0, z1, colour in ((0.2, -deep, cover),):
            solid.add(colour, [(side * half, -0.6, z0), (side * half, -0.6, z1), (side * half, high, z1), (side * half, high, z0)], way)
        for y0, y1, z0, z1 in ((high - 3.0, high - 2.6, -1.6, 1.4 - deep), (2.4, 2.8, -1.6, 1.4 - deep), (2.4, high - 2.6, -1.6, -2.0), (2.4, high - 2.6, 1.8 - deep, 1.4 - deep)):
            solid.add("wiseGilt", [(side * (half + 0.05), y0, z0), (side * (half + 0.05), y0, z1), (side * (half + 0.05), y1, z1), (side * (half + 0.05), y1, z0)], way)
        cy, cz, r = high * 0.62, -deep / 2, min(2.6, deep * 0.2)
        for k in range(4):
            a, b = k * math.pi / 2, (k + 1) * math.pi / 2
            solid.add(light if k % 2 else "wiseGilt", [(side * (half + 0.07), cy, cz), (side * (half + 0.07), cy + r * 1.5 * math.cos(a), cz + r * math.sin(a)), (side * (half + 0.07), cy + r * 1.5 * math.cos(b), cz + r * math.sin(b))], way)
        for k in range(1, storeys):
            for i in range(2):
                y, z = 2.6 + k * step, -deep * (0.3 + 0.42 * i)
                if abs(y + 1 - cy) < r * 1.5 + 1.6 and dice(i, k) < 2:
                    continue
                corners = [(side * (half + 0.08), y + q, z + p) for p, q in ((-0.6, 0), (0.6, 0), (0.6, 2.2), (-0.6, 2.2))]
                (glass if dice(i, k, v + 30) > 0.3 else solid).add("windowLit" if dice(i, k, v + 30) > 0.3 else "clothNavy", corners, way)
        solid.add(light, [(side * half, high, 0.2), (side * half, high, -deep), (side * (half - 0.8), high, -deep), (side * (half - 0.8), high, 0.2)], (0, 1, 0))
        solid.add(dark, [(side * (half - 0.8), high, 0.2), (side * (half - 0.8), high, -deep), (side * (half - 0.8), high - 1.2, -deep), (side * (half - 0.8), high - 1.2, 0.2)], (-side, 0, 0))
        solid.add(cover, [(side * half, -0.6, -deep), (side * (half - 0.8), -0.6, -deep), (side * (half - 0.8), high, -deep), (side * half, high, -deep)], (0, 0, -1))
    # The pages: from the sea one sees their edge, a cliff of paper, and from above their top.
    inner, n = half - 0.8, 8
    for i in range(n):
        a, b = -inner + 2 * inner * i / n, -inner + 2 * inner * (i + 1) / n
        solid.add(("wisePage", "wisePageShade", "wisePage", "wisePathPale")[i % 4], [(a, high - 1.0, -0.4), (b, high - 1.0, -0.4), (b, high - 1.0, 0.9 - deep), (a, high - 1.0, 0.9 - deep)], (0, 1, 0))
        far = 0.9 - deep + 0.25 * (i % 2)
        solid.add(("wisePage", "wisePageShade", "wisePage", "wisePageDark")[i % 4], [(a, -0.6, far), (b, -0.6, far), (b, high - 1.0, far), (a, high - 1.0, far)], (0, 0, -1))
    # On top: a skylight, a stack, and somebody's garden.
    for i in range(2):
        x, z = (dice(v, i, 41) - 0.5) * inner * 1.1, -deep * (0.34 + 0.34 * i)
        if (i + v) % 2:
            m.box(1.8, 0.9, 2.6).at(x, high - 1.0, z).paint("wiseHoneyShade")
            m.prism(2.2, 1.0, 2.9).at(x, high - 0.1, z).paint("windowLit").use("window")
        else:
            m.box(1.1, 3.4, 1.1).at(x, high - 1.0, z).paint("wiseHoney")
            m.box(1.4, 0.4, 1.4).at(x, high + 2.4, z).paint("wiseHoneyShade")
            for k in range(3):
                m.rock(0.7, 0.2, 1).turn(k * 60).at(x + 1.4 - k * 0.5, high - 1.1, z + 1.3).paint(("wiseLeafTeal", "wiseBeech", "wiseLeafTealLight")[k]).use("leaves")
    if v in (1, 4, 8, 10):
        # A ribbon that keeps somebody's place, as long as a street is wide.
        long = high * (0.42 + 0.16 * dice(v, 51))
        (x, z), _ = on_back(half, bulge, (-0.42, 0.4, 0.4, -0.4)[(1, 4, 8, 10).index(v)], 1.0)
        tone = ("feltRed", "wiseGilt", "feltRed", "wiseBottleLight")[(1, 4, 8, 10).index(v)]
        for k in range(5):
            y1, y0 = high + 0.4 - long * k / 5, high + 0.4 - long * (k + 1) / 5
            f1, f0 = z + 0.22 * math.sin(k * 1.4), z + 0.22 * math.sin((k + 1) * 1.4)
            solid.add(tone, [(x - 0.7, y0, f0), (x + 0.7, y0, f0), (x + 0.7, y1, f1), (x - 0.7, y1, f1)], (0, 0, 1))
        for s in (-1, 1):
            solid.add(tone, [(x + s * 0.7, y0, f0), (x + s * 0.7, y0 - 1.6, f0), (x, y0, f0)], (0, 0, 1))
        solid.add(tone, [(x - 0.7, high + 0.4, z), (x + 0.7, high + 0.4, z), (x + 0.7, high + 0.4, -1), (x - 0.7, high + 0.4, -1)], (0, 1, 0))
    if t["door"]:
        front_page(m, solid, glass, half, bulge)
    # What has climbed up in four hundred years.
    leaves = Faces()
    for i in range(26 if v % 3 != 2 else 14):
        s = (-0.94 + 0.3 * dice(i, v, 61)) * (1 if v % 2 else -1)
        y = high * 0.5 * dice(i, v, 62) ** 1.6
        (x, z), (ux, uz) = on_back(half, bulge, s, 0.7)
        w = 0.55 + 0.5 * dice(i, v, 63)
        leaves.add(("wiseLeafTeal", "wiseTurfDeep", "wiseLeafTealLight", "wiseBeechLight")[int(dice(i, v, 64) * 3.5)], [(x - ux * w, y, z - uz * w), (x + ux * w * 0.3, y - w, z + uz * w * 0.3), (x + ux * w, y + w * 0.2, z + uz * w), (x, y + w, z)], (-uz, 0.4, ux))
    solid.put(m)
    glass.put(m, "window")
    leaves.put(m, "leaves")
    m.stands(half * 2, deep + bulge, 0, (bulge - deep) / 2)


def front_page(m, solid, glass, half, bulge):
    """The way in: a porch like an open book on its edges, with two leaves of oak and a lamp on each side."""
    z = bulge + 0.3
    solid.add("inkIndigo", [(-2.1, 0, z), (2.1, 0, z), (2.1, 4.6, z), (-2.1, 4.6, z)], (0, 0, 1))
    for s in (-1, 1):
        solid.add("door", [(s * 0.08, 0, z + 0.06), (s * 1.9, 0, z + 0.06), (s * 1.9, 4.4, z + 0.06), (s * 0.08, 4.4, z + 0.06)], (0, 0, 1))
        for y in (0.6, 2.4):
            solid.add("wiseGilt", [(s * 0.4, y, z + 0.1), (s * 1.6, y, z + 0.1), (s * 1.6, y + 1.3, z + 0.1), (s * 0.4, y + 1.3, z + 0.1)], (0, 0, 1))
            solid.add("post", [(s * 0.52, y + 0.12, z + 0.13), (s * 1.48, y + 0.12, z + 0.13), (s * 1.48, y + 1.18, z + 0.13), (s * 0.52, y + 1.18, z + 0.13)], (0, 0, 1))
        m.box(1.0, 6.0, 1.7).at(s * 2.7, -0.2, z + 0.4).paint("wiseHoneyPale")
        m.box(1.4, 0.5, 2.1).at(s * 2.7, 5.6, z + 0.4).paint("wiseHoney")
        m.box(0.5, 0.8, 0.5).at(s * 2.7, 2.6, z + 1.5).paint("windowLit").use("lamp")
        m.light(s * 2.7, 3.0, z + 2.0)
        # The two halves of the open book that is its roof.
        m.loft([[(0, 6.6, z - 0.4), (0, 6.6, z + 2.2), (s * 4.4, 8.0, z + 2.0), (s * 4.4, 8.0, z - 0.4)], [(0, 7.1, z - 0.4), (0, 7.1, z + 2.2), (s * 4.4, 8.7, z + 2.0), (s * 4.4, 8.7, z - 0.4)]]).paint("wisePage")
        m.loft([[(0, 6.2, z - 0.4), (0, 6.2, z + 2.4), (s * 4.7, 7.6, z + 2.2), (s * 4.7, 7.6, z - 0.4)], [(0, 6.6, z - 0.4), (0, 6.6, z + 2.4), (s * 4.7, 8.05, z + 2.2), (s * 4.7, 8.05, z - 0.4)]]).paint("wiseOxblood")
    glass.add("windowLit", [(-1.8, 4.75, z + 0.1), (1.8, 4.75, z + 0.1), (1.8, 5.9, z + 0.1), (-1.8, 5.9, z + 0.1)], (0, 0, 1))


@model("wise-dome", GROUP)
def dome(m, v):
    """
    The observatory: a drum of honey stone as high as the tallest of the books, a gallery round it, and a
    dome of sea-green copper with its shutter open and the great telescope looking out to the south-east.
    """
    solid, glass = Faces(), Faces()
    n, r, top = 16, 12.6, 56.0
    spots = [(math.sin(i / n * math.tau), math.cos(i / n * math.tau)) for i in range(n + 1)]
    band = lambda y0, y1, r0, r1, colours, faces=solid: [faces.add(colours if isinstance(colours, str) else colours[i % len(colours)], [(a * r0, y0, b * r0), (c * r0, y0, d * r0), (c * r1, y1, d * r1), (a * r1, y1, b * r1)], (a + c, (r0 - r1) * 2 / max(0.1, y1 - y0) if y1 > y0 else 4 * (1 if r1 < r0 else -1), b + d)) for i, ((a, b), (c, d)) in enumerate(zip(spots, spots[1:]))]
    band(-0.6, 2.4, r + 0.9, r + 0.6, "wiseSlateLight")
    band(2.4, 2.4, r + 0.6, r, "wisePathPale")
    band(2.4, top, r, r - 0.7, ("wiseHoney", "wiseHoneyPale"))
    for y in (13.5, 27.5, 41.5):
        band(y, y + 0.7, r + 0.1, r + 0.5, "wiseHoneyShade")
        band(y + 0.7, y + 1.1, r + 0.5, r + 0.5, "wiseGilt")
        band(y + 1.1, y + 1.7, r + 0.5, r - 0.2, "wiseOxbloodLight")
    for i in range(n):
        a = (i + 0.5) / n * math.tau
        s, c = math.sin(a), math.cos(a)
        far = lambda y: (r - 0.7 * (y - 2.4) / (top - 2.4)) * math.cos(math.pi / n) + 0.12
        for k, (y, tall) in enumerate(((4.4, 7.2), (17, 8.2), (31, 8.2), (44.6, 7.6))):
            p = lambda u, q, f: (s * (far(y + q) + f) + c * u, y + q, c * (far(y + q) + f) - s * u)
            for grown, f, colour, faces in ((0.34, 0, "wiseHoneyShade", solid), (0, 0.08, LIT[(i + k) % 5] if dice(i, k, 71) > 0.18 else "clothNavy", glass)):
                w = 0.95 + grown
                corners = [p(-w, -grown, f), p(w, -grown, f), p(w, tall, f), p(0, tall + 1.3 + grown, f), p(-w, tall, f)]
                faces.add(colour, [corners[0], corners[1], corners[2], corners[4]], (s, 0, c))
                faces.add(colour, [corners[4], corners[2], corners[3]], (s, 0, c))
            solid.add("inkIndigo", [p(-0.07, 0, 0.12), p(0.07, 0, 0.12), p(0.07, tall + 1, 0.12), p(-0.07, tall + 1, 0.12)], (s, 0, c))
        # Ribs that run up between the windows.
        x, z = spots[i]
        solid_rib = [[(x * (f + g) + z * w, y, z * (f + g) - x * w) for w, g in ((-0.45, -0.2), (-0.45, 0.5), (0.45, 0.5), (0.45, -0.2))] for y, f in ((2.4, r), (top, r - 0.7))]
        m.loft(solid_rib).paint("wiseHoneyPale" if i % 2 else "wiseHoney")
    # The gallery under the dome, on corbels, with a rail and a lamp to every other post.
    band(top, top + 1.4, r - 0.5, r + 2.4, "wiseHoneyShade")
    band(top + 1.4, top + 2.0, r + 2.4, r + 2.6, "wiseGilt")
    band(top + 2.0, top + 2.0, r + 2.6, r - 1.5, "wisePathPale")
    band(top + 3.1, top + 3.3, r + 2.3, r + 2.3, "wiseGilt")
    for i in range(n):
        x, z = spots[i]
        m.box(0.24, 1.3, 0.24).turn(i * 22.5).at(x * (r + 2.3), top + 2.0, z * (r + 2.3)).paint("wiseGilt")
        if i % 2:
            m.box(0.5, 0.7, 0.5).turn(i * 22.5).at(x * (r + 2.3), top + 3.3, z * (r + 2.3)).paint("windowLit").use("lamp")
    band(top + 2.0, top + 7.0, r - 1.5, r - 1.5, ("wiseHoneyPale", "wiseHoney"))
    band(top + 7.0, top + 7.8, r - 1.2, r - 0.8, "wiseGilt")
    base, big = top + 7.8, r - 0.9
    # The dome, sixteen gores of copper in three tones. Two of them stand open towards the south-east.
    rows = [(math.cos(k / 7 * math.pi / 2), math.sin(k / 7 * math.pi / 2)) for k in range(8)]
    for i in range(n):
        (a, b), (c, d) = spots[i], spots[i + 1]
        is_open = i in (1, 2)
        for k in range(7):
            (r0, y0), (r1, y1) = rows[k], rows[k + 1]
            corner = lambda s, f, y, by=0.0: (s[0] * f * (big + by), base + y * big * 1.08, s[1] * f * (big + by))
            q = [corner((a, b), r0, y0), corner((c, d), r0, y0), corner((c, d), r1, y1), corner((a, b), r1, y1)]
            if is_open and 0 < k < 6:
                inner = [corner((a, b), r0 * 0.86, y0 * 0.9), corner((c, d), r0 * 0.86, y0 * 0.9), corner((c, d), r1 * 0.86, y1 * 0.9), corner((a, b), r1 * 0.86, y1 * 0.9)]
                (glass if k < 3 else solid).add("windowLit" if k < 3 else "nightDeep", inner, (a + c, y0 * 2, b + d))
                continue
            tone = ("wiseDomeLight" if (dice(i, k, 81) > 0.45 or k > 4) else "wiseDome") if i in (0, 1, 2, 3, 4, 15) else ("wiseDome" if dice(i, k, 82) > 0.4 else "wiseDomeDark")
            solid.add(tone, q if k < 6 else q[:3], (a + c, y0 * 2 + 0.2, b + d))
        for k in range(6):
            (r0, y0), (r1, y1) = rows[k], rows[k + 1]
            wide = 0.22
            p = lambda f, y, w: (a * f * (big + 0.12) + b * w, base + y * (big + 0.12) * 1.08, b * f * (big + 0.12) - a * w)
            solid.add("wiseGilt" if i % 4 == 1 or i in (1, 3) else "wiseDomeDark", [p(r0, y0, -wide), p(r0, y0, wide), p(r1, y1, wide * 0.7), p(r1, y1, -wide * 0.7)], (a, y0 + 0.2, b))
    tip = base + big * 1.08
    m.cylinder(1.5, 1.6, 8).at(0, tip - 0.5, 0).paint("wiseGilt")
    m.ball(1.25).at(0, tip + 1.2, 0).paint("wiseGilt")
    m.cone(0.28, 5.6, 5).at(0, tip + 3.2, 0).paint("wiseGilt")
    for k in range(3):
        # Three rings round the ball, as round a world.
        rad = 2.5 + k * 0.6
        for i in range(12):
            u, w = i / 12 * math.tau, (i + 1) / 12 * math.tau
            lean = 0.5 + k * 1.05
            at = lambda t, f: (rad * f * math.cos(t), tip + 2.4 + rad * f * math.sin(t) * math.sin(lean), rad * f * math.sin(t) * math.cos(lean))
            for way in (1, -1):
                solid.add("wiseGilt", [at(u, 0.93), at(w, 0.93), at(w, 1.05), at(u, 1.05)], (0, way * math.cos(lean), -way * math.sin(lean)))
    # The telescope: a tube in three draws, brass and oxblood.
    a = math.radians(45)
    s, c, up = math.sin(a), math.cos(a), 0.62
    along = lambda t, x, y: (s * t * math.cos(up) + c * x - s * y * math.sin(up), base + 3.4 + t * math.sin(up) + y * math.cos(up), c * t * math.cos(up) - s * x - c * y * math.sin(up))
    for t0, t1, r0, r1, colour in ((3, 11, 1.55, 1.55, "wiseOxblood"), (11, 11.7, 1.8, 1.8, "wiseGilt"), (11.7, 17.4, 1.25, 1.25, "wiseOxbloodLight"), (17.4, 18.2, 1.5, 1.6, "wiseGilt")):
        m.loft([[along(t, x, y) for x, y in ring(q, 9)] for t, q in ((t0, r0), (t1, r1))]).paint(colour)
    m.loft([[along(t, x, y) for x, y in ring(1.3, 9)] for t in (18.2, 18.3)]).paint("inkShine").use("flame")
    solid.put(m)
    glass.put(m, "window")
    m.stands(2 * r + 1.2)

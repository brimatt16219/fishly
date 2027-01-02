"""
What the older rods do at the reel, on the water round the bobber (task 5.145): a pier of stone
blocks, a stair, a ribbon, a fall of water, a ladle, coral in bud and in bloom, a stain, a stray
light, a ferry pole, a pin, the tenth lamp and its light, three masks, a flame, the moon and its
rake, a cradle, a hot bar, two antlers, ice, the back of a ray, a circlet of storm, a bell and
its peal, a window in its panes, something huge below, and a sleeper in the dark.

Which of them comes when, and how it moves, is the list `apps/client/src/effects/moments/looks.ts`.
Each has its own middle over the bobber and the surface at y = 0; what hangs has its middle at
the origin, and what is seen from one side only is flat towards +z.
"""

import math

from kit import model
from place_glasswrack import tube


def moment(name, variants=1):
    """In a file of its own, which the page fetches with the first of these rods near it."""
    return model("moment-" + name, "moments-old", variants=variants, sits="joint")


def flat(m, points, z=0.0, thick=0.04):
    """A flat shape towards +z out of corners (x, y)."""
    return m.loft([[(x, y, z + dz) for x, y in points] for dz in (-thick / 2, thick / 2)])


def disc(m, radius, y, color, sides=14, slot="solid", squash=1.0):
    return m.cylinder(radius, 0.02, sides).scale(1, 1, squash).at(0, y, 0).paint(color).use(slot)


def ring(m, inner, outer, foot, top, color, sides=16, slot="solid"):
    """A ring that one can see through, lying down."""
    for i in range(sides):
        ends = []
        for k in (i, i + 1):
            c, n = math.cos(k / sides * math.tau), math.sin(k / sides * math.tau)
            ends.append([(c * r, y, n * r) for r, y in ((inner, foot), (outer, foot), (outer, top), (inner, top))])
        m.loft(ends).paint(color).use(slot)


def line(m, points, near, far, color, slot="solid"):
    for i, (a, b) in enumerate(zip(points, points[1:])):
        last = len(points) - 1
        tube(m, a, b, near + (far - near) * i / last, near + (far - near) * (i + 1) / last, color).use(slot)


@moment("pier")
def pier(m, v):
    """A buttress of five courses, 1.7 m high, its steps falling away to -x: it comes in from that side."""
    for i, (wide, x) in enumerate(((1.0, -0.2), (0.86, -0.12), (0.74, -0.06), (0.6, 0.0), (0.66, 0.02))):
        y = -0.5 + i * 0.44
        for k, part in enumerate((0.56, 0.44) if i % 2 else (0.4, 0.6)):
            left = x - wide / 2 + (0 if k == 0 else wide * (1 - part))
            m.box(wide * part - 0.03, 0.41, 0.62 - i * 0.03).at(left + wide * part / 2, y, 0).paint(("ruinStone", "ruinTop", "ivoryShade")[(i + k) % 3])
    m.box(0.8, 0.12, 0.74).at(0.02, 1.68, 0).paint("ruinTop")
    m.box(0.3, 0.06, 0.66).at(-0.52, 0.34, 0).paint("ruinMossTop")
    for z in (-0.3, 0.3):
        m.box(0.5, 0.08, 0.14).at(-0.1, 0.02, z + 0.06).paint("sparkAqua")


@moment("stair", 2)
def stair(m, v):
    """One step of white stone on its own post. The second is the last, with a gold edge that is lit."""
    m.box(0.72, 0.14, 0.5).at(0, 0.0, 0).paint("ivoryLight")
    m.box(0.74, 0.06, 0.1).at(0, 0.1, 0.23).paint("sunGold" if v else "ivoryDark").use("lamp" if v else "solid")
    m.cylinder(0.17, 1.5, 6, top=0.11).at(0, -1.5, 0).paint("ivoryShade")
    m.box(0.4, 0.08, 0.34).at(0, -0.08, 0).paint("ivoryDark")
    if v:
        m.ball(0.12, 0).at(0, 0.22, 0).paint("sunGold").use("lamp")


@moment("ribbon", 2)
def ribbon(m, v):
    """A loose ribbon 1.5 m long that waves, seen from +z: gold, and rose for a wish of the other kind."""
    main, back = (("blossom", "coralPink") if v else ("sunGold", "brass"))
    last = None
    for i in range(9):
        x = -0.76 + i * 0.19
        y = math.sin(i * 0.95) * 0.17
        lean = math.cos(i * 0.95)
        now = [(x, y - 0.12, lean * 0.1), (x, y + 0.12, lean * 0.1), (x, y + 0.12, lean * 0.1 + 0.035), (x, y - 0.12, lean * 0.1 + 0.035)]
        if last:
            m.loft([last, now]).paint(main if lean > -0.3 else back).use("glow")
        last = now
    flat(m, [(-0.76, -0.1), (-0.98, -0.16), (-0.88, 0.02), (-1.0, 0.18), (-0.76, 0.12)], 0.1).paint(back).use("glow")
    # A knot in it, that somebody has tied for luck.
    m.ball(0.11, 0).at(0.18, -0.1, 0.06).paint("sparkWhite").use("glow")


@moment("spate")
def spate(m, v):
    """A sluice 2.2 m wide and 2.3 high with its gate up: water falls out of it towards +z."""
    for s in (-1, 1):
        m.box(0.26, 2.5, 0.5).at(s * 1.08, -0.4, -0.2).paint("ruinStone")
        m.box(0.34, 0.14, 0.58).at(s * 1.08, 2.1, -0.2).paint("ruinTop")
    m.box(2.5, 0.2, 0.34).at(0, 2.2, -0.2).paint("wreckTar")
    m.box(1.8, 0.34, 0.08).at(0, 1.9, -0.16).paint("plankDark")
    fall = [(-0.1, 1.86), (0.2, 1.74), (0.42, 1.2), (0.52, 0.5), (0.56, -0.2)]
    for i, (x, wide, color) in enumerate(((-0.7, 0.5, "poolTurquoise"), (-0.23, 0.44, "poolMint"), (0.23, 0.48, "poolTurquoise"), (0.7, 0.46, "poolMint"))):
        m.loft([[(x - wide / 2, y, z), (x + wide / 2, y, z), (x + wide / 2, y - 0.06, z - 0.1), (x - wide / 2, y - 0.06, z - 0.1)] for z, y in fall]).paint(color).use("glow")
    for x, y, long in ((-0.5, 0.9, 0.7), (0.0, 0.5, 0.9), (0.46, 1.0, 0.6), (0.84, 0.4, 0.5)):
        m.box(0.07, long, 0.06).tilt(x=-8).at(x, y - 0.2, 0.52).paint("cloudWhite").use("glow")
    for i in range(6):
        m.ball(0.2 if i % 2 else 0.26, 0).at(-0.9 + i * 0.36, -0.12, 0.66).paint("cloudWhite")


@moment("ladle", 2)
def ladle(m, v):
    """A soup ladle 0.9 m across on a long handle, its lip to -x: full, and as it pours."""
    m.lathe([(0.0, -0.42), (0.26, -0.36), (0.42, -0.14), (0.45, 0.06), (0.4, 0.06), (0.36, -0.06), (0.0, -0.08)], 10).paint("bellBronze")
    m.cylinder(0.38, 0.05, 10).at(0, -0.03, 0).paint("emberMid").use("lamp")
    for x, z, r in ((-0.1, 0.1, 0.07), (0.12, -0.08, 0.09), (0.05, 0.16, 0.05)):
        m.ball(r, 0).at(x, 0.0, z).paint("sunGold").use("lamp")
    line(m, [(0.42, 0.02, 0), (0.62, 0.5, 0), (0.66, 1.15, 0), (0.5, 1.34, 0), (0.38, 1.2, 0)], 0.055, 0.045, "wetCopper")
    if v:
        line(m, [(-0.4, 0.02, 0), (-0.62, -0.06, 0), (-0.9, -0.42, 0), (-1.2, -1.0, 0)], 0.15, 0.07, "emberMid", "lamp")
        line(m, [(-0.42, 0.06, 0.06), (-0.66, -0.02, 0.06), (-0.92, -0.4, 0.06)], 0.06, 0.04, "sunGold", "lamp")


BRANCHES = (
    [((0, 0), (0.04, 0.5)), ((0.04, 0.5), (-0.24, 0.86)), ((0.04, 0.5), (0.28, 0.98)), ((-0.1, 0.68), (-0.42, 0.72))],
    [((0, 0), (-0.06, 0.42)), ((-0.06, 0.42), (0.0, 1.06)), ((-0.04, 0.5), (-0.34, 0.84)), ((-0.04, 0.5), (0.32, 0.74))],
    [((0, 0), (0.0, 0.34)), ((0, 0.34), (-0.3, 0.66)), ((0, 0.34), (0.26, 0.6)), ((0.26, 0.6), (0.2, 0.96))],
)


@moment("coral", 6)
def coral(m, v):
    """A branch of living coral 1 m high: three kinds in bud, and the same three in bloom."""
    kind, open_ = v % 3, v >= 3
    color, tip = (("coralPink", "coralYellow"), ("coralOrange", "ivoryLight"), ("coralMagenta", "coralLavender"))[kind]
    m.cylinder(0.2, 0.5, 7, top=0.1).at(0, -0.46, 0).paint("coralDark")
    ends = set()
    for a, b in BRANCHES[kind]:
        tube(m, (*a, 0), (*b, 0.08 if b[0] > 0 else -0.06), 0.1, 0.07, color)
        ends.add(b)
    for x, y in sorted(ends)[: 4]:
        if y < 0.6:
            continue
        if not open_:
            m.ball(0.09, 0).at(x, y - 0.05, 0).paint(tip)
            continue
        for k in range(5):
            a = k / 5 * math.tau
            m.ball(0.11, 0).scale(1, 0.5, 1).at(x + math.cos(a) * 0.15, y + 0.02, math.sin(a) * 0.15).paint(tip).use("glow")
        m.ball(0.09, 0).at(x, y + 0.02, 0).paint("sparkWhite").use("lamp")


@moment("stain")
def stain(m, v):
    """A cloud of bog water on the surface, 2 m across, with arms."""
    points = [(math.cos(i / 16 * math.tau) * (1.0 if i % 2 else 0.68) * (1 + 0.14 * math.sin(i * 2.3)), math.sin(i / 16 * math.tau) * (1.0 if i % 2 else 0.68) * (1 + 0.14 * math.sin(i * 2.3))) for i in range(16)]
    m.loft([[(x, y, z) for x, z in points] for y in (0.0, 0.02)]).paint("riverTeaDeep")
    m.loft([[(x * 0.7, y, z * 0.7) for x, z in points] for y in (0.02, 0.04)]).paint("peat")
    for x, z, r in ((0.4, 0.3, 0.1), (-0.36, -0.2, 0.13), (0.1, -0.5, 0.08), (-0.5, 0.36, 0.07)):
        m.ball(r, 0).at(x, -0.02, z).paint("riverTeaLight")


@moment("stray")
def stray(m, v):
    """A stray light the size of an apple, with a flame that leans."""
    m.ball(0.15, 1).at(0, -0.15, 0).paint("wisp").use("lamp")
    m.cone(0.13, 0.34, 6).tilt(z=14).at(0, 0.02, 0).paint("reedGlow").use("lamp")
    m.ball(0.08, 0).at(0, -0.08, 0.1).paint("sparkWhite").use("lamp")


@moment("pole")
def pole(m, v):
    """The foot of a ferry pole, 2.9 m of it, with its iron shoe under the water and rope round the grip."""
    with m.group() as whole:
        m.cylinder(0.085, 2.9, 6, top=0.07).at(0, -0.5, 0).paint("woodPale")
        for y, color in ((0.5, "plankDark"), (1.3, "rope"), (1.42, "rope"), (1.54, "rope"), (2.3, "paintRed")):
            m.cylinder(0.11, 0.09, 6).at(0, y, 0).paint(color)
        m.cone(0.12, 0.3, 6).tilt(x=180).at(0, -0.44, 0).paint("iron")
    whole.tilt(z=12)


@moment("pin")
def pin(m, v):
    """A toothpick 1.1 m long that stands in the water, with a paper frill round its top."""
    with m.group() as whole:
        m.cylinder(0.025, 1.2, 5, top=0.06).at(0, -0.25, 0).paint("woodPale")
        for y, color in ((0.72, "paintRed"), (0.84, "paintWhite"), (0.96, "paintRed")):
            m.cylinder(0.16, 0.07, 8, top=0.1).at(0, y, 0).paint(color)
    whole.tilt(z=-16)


@moment("tenth", 2)
def tenth(m, v):
    """The tenth lamp, 0.8 m high, about its own middle: brass and amber. The second is the night light, with a shade of shell."""
    m.lathe([(0.18, -0.3), (0.27, -0.12), (0.27, 0.1), (0.17, 0.24)], 8).paint("lampRose" if v else "windowLit").use("lamp")
    m.cylinder(0.24, 0.08, 8).at(0, -0.4, 0).paint("slateViolet" if v else "brass")
    if v:
        m.lathe([(0.42, 0.14), (0.3, 0.34), (0.08, 0.44), (0.0, 0.44)], 10).paint("snowLilac").use("glow")
    else:
        for i in range(4):
            a = (i + 0.5) / 4 * math.tau
            m.box(0.05, 0.56, 0.05).at(math.cos(a) * 0.27, -0.34, math.sin(a) * 0.27).paint("wetCopper")
        m.cone(0.33, 0.24, 8).at(0, 0.2, 0).paint("brass")
        m.box(0.2, 0.05, 0.05).at(0, 0.52, 0).paint("wetCopper")
    m.light(0, 0, 0)


@moment("glow")
def glow(m, v):
    """The light that a lamp throws on the water: two rings and a bright middle, 1.8 m across."""
    for inner, outer, color in ((0.78, 0.9, "lampPaper"), (0.44, 0.54, "windowLit")):
        ring(m, inner, outer, 0, 0.03, color, 14, "glow")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.2, 0.03, 0.05).turn(-math.degrees(a)).at(math.cos(a) * 0.66, 0, math.sin(a) * 0.66).paint("lantern").use("glow")


@moment("mask", 3)
def mask(m, v):
    """One of the three faces, 1.1 m high and towards +z: blue and asleep, red and quick, gold and laughing."""
    face, edge = (("porcelain", "paneBlue"), ("coralRed", "emberPetal"), ("sunGold", "brass"))[v]
    shape = [(-0.3, -0.5), (0.3, -0.5), (0.46, -0.1), (0.46, 0.32), (0.26, 0.56), (-0.26, 0.56), (-0.46, 0.32), (-0.46, -0.1)]
    flat(m, [(x * 1.14, y * 1.12) for x, y in shape], -0.06, 0.08).paint(edge)
    m.loft([[(x * s, y * s, z) for x, y in shape] for z, s in ((-0.03, 1.0), (0.1, 0.94), (0.2, 0.62))]).paint(face).use("glow")
    m.box(0.1, 0.26, 0.1).at(0, -0.1, 0.18).paint(edge)
    for s in (-1, 1):
        if v == 0:
            m.box(0.22, 0.05, 0.06).at(s * 0.2, 0.14, 0.17).paint("inkIndigo")
        elif v == 1:
            m.box(0.25, 0.09, 0.06).tilt(z=s * 22).at(s * 0.2, 0.12, 0.17).paint("voidBlack")
            flat(m, [(s * 0.3, 0.56), (s * 0.5, 0.5), (s * 0.62, 0.92)][:: s], 0, 0.1).paint(edge)
        else:
            m.box(0.1, 0.16, 0.06).at(s * 0.2, 0.08, 0.17).paint("voidBlack")
            for a in (22, 48):
                m.cone(0.07, 0.3, 4).tilt(z=-s * a).at(s * (0.16 + a * 0.006), 0.58 - a * 0.002, 0).paint("crownGoldLight").use("lamp")
    wide, tall, color = ((0.16, 0.05, "inkIndigo"), (0.26, 0.07, "voidBlack"), (0.34, 0.12, "paintRed"))[v]
    m.box(wide, tall, 0.06).at(0, -0.32, 0.16).paint(color)


@moment("flame", 2)
def flame(m, v):
    """A flame that burns on the water, 0.9 m high, in two shapes."""
    lean = 12 if v else -10
    for r, tall, color in ((0.26, 0.92, "emberMid"), (0.18, 0.66, "sunGold"), (0.09, 0.4, "sparkWhite")):
        m.cone(r, tall, 6).tilt(z=lean).at(0, -0.02, 0.26 - r).paint(color).use("lamp")
    m.cone(0.1, 0.42, 5).tilt(z=-lean * 1.8).at(-0.2 if v else 0.2, 0, 0).paint("emberPetal").use("lamp")


@moment("moonlit", 2)
def moonlit(m, v):
    """The moon as it lies in the water, in broken strips; and the same moon raked up whole, towards +z."""
    if v == 0:
        for i, (wide, x) in enumerate(((0.7, 0.0), (1.2, 0.08), (1.42, -0.06), (1.36, 0.05), (1.06, -0.08), (0.56, 0.04))):
            m.box(wide, 0.03, 0.15).at(x, 0, -0.55 + i * 0.22).paint("moonWhite" if i % 2 else "ivoryLight").use("glow")
        return
    m.cylinder(0.62, 0.2, 14).tilt(x=90).at(0, 0, -0.1).paint("moonWhite").use("lamp")
    for x, y, r in ((-0.22, 0.18, 0.13), (0.2, 0.02, 0.17), (-0.12, -0.26, 0.1), (0.14, 0.36, 0.07)):
        m.cylinder(r, 0.04, 8).tilt(x=90).at(x, y, 0.1).paint("moonlight").use("glow")
    for x, long in ((-0.34, 0.24), (-0.05, 0.36), (0.3, 0.2)):
        m.box(0.06, long, 0.06).at(x, -0.58 - long, 0).paint("sparkAqua")


@moment("rake")
def rake(m, v):
    """The head of a hay rake, 1.7 m wide with seven teeth up, and water that runs off it."""
    m.box(1.7, 0.12, 0.13).at(0, 0, 0).paint("woodPale")
    for i in range(7):
        m.box(0.07, 0.42, 0.07).tilt(x=-10).at(-0.75 + i * 0.25, 0.1, 0).paint("plank")
        m.box(0.04, 0.2, 0.05).at(-0.75 + i * 0.25, -0.2, 0).paint("sparkAqua")
    line(m, [(0, 0.02, 0.05), (0, -0.4, 0.5), (0, -0.9, 1.1)], 0.07, 0.07, "woodPale")
    for s in (-1, 1):
        line(m, [(s * 0.44, 0.04, 0.05), (0, -0.3, 0.38)], 0.04, 0.04, "plankDark")


@moment("cradle", 2)
def cradle(m, v):
    """A wooden cradle on rockers, 1.5 m long, under a hood. In the second somebody is asleep: three notes of breath go up."""
    for z in (-0.42, 0.42):
        m.loft([[(x, y + dy, z + dz) for dy, dz in ((0, -0.05), (0, 0.05), (0.1, 0.05), (0.1, -0.05))] for x, y in ((-0.74, 0.12), (-0.38, -0.04), (0, -0.09), (0.38, -0.04), (0.74, 0.12))]).paint("plankDark")
    m.loft([[(-0.56, 0.06, -0.34), (0.56, 0.06, -0.34), (0.56, 0.06, 0.34), (-0.56, 0.06, 0.34)], [(-0.76, 0.62, -0.46), (0.76, 0.62, -0.46), (0.76, 0.62, 0.46), (-0.76, 0.62, 0.46)]]).paint("woodPale")
    m.box(1.3, 0.16, 0.76).at(-0.02, 0.56, 0).paint("blanketBlue")
    m.box(0.34, 0.14, 0.6).at(0.5, 0.64, 0).paint("pillowWhite")
    m.loft([[(x, 0.6 + y, z) for z, y in ((-0.5, 0), (-0.5, 0.46), (-0.26, 0.72), (0.26, 0.72), (0.5, 0.46), (0.5, 0))] for x in (0.42, 0.84)]).paint("plank")
    for x in (-0.4, 0.0):
        m.box(0.14, 0.05, 0.8).at(x, 0.7, 0).paint("blanketBlueLight")
    if v:
        m.ball(0.2, 1).at(0.36, 0.66, 0.1).paint("fishSilver")
        for x, y, size in ((0.1, 1.5, 0.13), (-0.2, 1.9, 0.18), (-0.6, 2.4, 0.24)):
            corners = [(x - size, y + size), (x + size, y + size), (x - size, y - size), (x + size, y - size)]
            line(m, [(cx, cy, 0.3) for cx, cy in corners], 0.055, 0.055, "sparkWhite", "lamp")


@moment("ingot", 2)
def ingot(m, v):
    """A bar of steel out of the fire, 1.7 m long, in tongs: red at first, and then white."""
    outside, inside = (("emberPetal", "emberMid"), ("emberGold", "emberWhite"))[v]
    m.loft([[(x, y * s, z * s) for y, z in ((-0.17, -0.12), (-0.17, 0.12), (0.17, 0.12), (0.17, -0.12))] for x, s in ((-0.86, 0.8), (-0.78, 1), (0.78, 1), (0.86, 0.8))]).paint(outside).use("lamp")
    m.box(1.3, 0.2, 0.27).at(0, -0.1, 0).paint(inside).use("lamp")
    for z in (-0.16, 0.16):
        line(m, [(0.5, -0.02, z), (0.62, 0.3, z * 0.9), (0.72, 0.62, 0), (0.86, 1.2, -z * 0.9)], 0.05, 0.045, "iron")
    m.ball(0.08, 0).at(0.72, 0.56, 0).paint("bellBronze")


@moment("antlers", 2)
def antlers(m, v):
    """The brow and antlers of the great one as it stands up out of the water, 3.6 m wide; in the second its eyes are open."""
    m.loft([[(-0.34, -0.5, 0.1), (0.34, -0.5, 0.1), (0.4, 0.3, 0.0), (0.24, 0.62, -0.1), (-0.24, 0.62, -0.1), (-0.4, 0.3, 0.0)], [(-0.2, -0.5, 0.7), (0.2, -0.5, 0.7), (0.22, 0.02, 0.62), (0.16, 0.2, 0.5), (-0.16, 0.2, 0.5), (-0.22, 0.02, 0.62)]]).paint("nightIce")
    m.loft([[(-0.13, 0.6, 0.0), (0.13, 0.6, 0.0), (0.1, 0.5, -0.1)], [(-0.12, 0.2, 0.56), (0.12, 0.2, 0.56), (0.08, 0.1, 0.4)]]).paint("snow")
    for s in (-1, 1):
        side = [(s * 0.22, 0.52, -0.05), (s * 0.62, 0.9, -0.1), (s * 1.16, 1.14, -0.05), (s * 1.6, 1.66, 0.0), (s * 1.66, 2.2, 0.05)]
        line(m, side, 0.12, 0.05, "snow")
        for a, b in (((s * 0.62, 0.9, -0.1), (s * 0.56, 1.66, 0.05)), ((s * 1.16, 1.14, -0.05), (s * 1.04, 1.98, 0.05)), ((s * 1.36, 1.38, 0.0), (s * 1.78, 1.42, 0.1))):
            tube(m, a, b, 0.08, 0.04, "iceSheet")
            m.ball(0.07, 0).at(b[0], b[1] - 0.02, b[2]).paint("marrowGlow").use("lamp")
        m.ball(0.07, 0).at(s * 1.66, 2.2, 0.05).paint("marrowGlow").use("lamp")
        m.loft([[(s * 0.36, 0.34, -0.1), (s * 0.4, 0.52, -0.1), (s * 0.36, 0.44, -0.2)], [(s * 0.86, 0.5, 0.0)] * 3]).paint("nightIceLight")
        if v:
            m.ball(0.1, 0).at(s * 0.27, 0.16, 0.34).paint("lantern").use("lamp")
        else:
            m.box(0.06, 0.05, 0.2).at(s * 0.3, 0.24, 0.32).paint("iceBlack")


@moment("frost", 2)
def frost(m, v):
    """Ice that grows over the water from -x; and a burst of it that holds the bobber all round."""
    if v == 0:
        for x, z, tall, lean, wide in ((-0.5, 0.0, 0.9, 10, 0.24), (-0.16, 0.3, 0.6, 26, 0.17), (-0.2, -0.34, 0.7, 22, 0.18), (0.14, 0.02, 0.46, 40, 0.14), (-0.66, 0.44, 0.5, 8, 0.18), (-0.66, -0.42, 0.56, 6, 0.18)):
            m.cone(wide, tall + 0.3, 5).tilt(z=-lean).at(x, -0.16, z).paint("iceBlue" if wide > 0.17 else "sparkWhite").use("glow")
        m.loft([[(-0.95, y, -0.66), (0.0, y, -0.6), (0.3, y, -0.2), (0.16, y, 0.14), (0.36, y, 0.36), (-0.1, y, 0.64), (-0.95, y, 0.68)] for y in (-0.06, 0.05)]).paint("iceSheet")
        return
    for i in range(9):
        a = i / 9 * math.tau
        tall = 1.25 if i % 3 == 0 else 0.8
        lean = 24 if i % 2 else 38
        m.cone(0.2, tall, 5).tilt(x=math.sin(a) * lean, z=-math.cos(a) * lean).at(math.cos(a) * 0.4, -0.12, math.sin(a) * 0.4).paint(("iceBlue", "sparkWhite", "iceSheet")[i % 3]).use("glow")
    m.cylinder(0.95, 0.08, 9).at(0, -0.03, 0).paint("iceSheet")


@moment("back")
def back(m, v):
    """The back of an old ray, 4.6 m wide, as it comes up behind the bobber, with a storm's moss and stumps of a crown on it."""
    hump = [(-2.3, 0.0), (-1.5, 0.26), (-0.7, 0.62), (0.0, 0.74), (0.7, 0.62), (1.5, 0.26), (2.3, 0.0)]
    m.loft([[(x * s, y * s * up - 0.3, z) for x, y in hump] + [(x * s, -0.6, z) for x, _ in reversed(hump)] for z, s, up in ((-0.8, 0.5, 0.7), (-0.2, 1.0, 1.0), (0.4, 0.84, 0.86), (0.9, 0.4, 0.4))]).paint("stormSlateDark")
    for s in (-1, 1):
        m.ball(0.3, 0).scale(1.5, 0.3, 1).at(s * 0.95, 0.02, 0.42).paint("stormSlateTop")
        m.ball(0.1, 0).at(s * 0.44, 0.16, 0.74).paint("lampYellow").use("lamp")
    m.ball(0.42, 0).scale(1.6, 0.3, 0.8).at(-0.2, 0.34, 0.0).paint("stormMossLight")
    for x, tall in ((-0.5, 0.34), (-0.1, 0.56), (0.3, 0.46), (0.66, 0.28)):
        m.cone(0.1, tall, 4).at(x, 0.38, -0.2).paint("crownGoldLight").use("glow")


@moment("circlet", 2)
def circlet(m, v):
    """A crown of storm round the bobber, 2.2 m wide: a dark ring with eight prongs; in the second they are lit."""
    ring(m, 0.92, 1.1, 0.0, 0.24, "stormSlateDeep")
    ring(m, 0.89, 1.14, 0.09, 0.16, "sparkWhite" if v else "paneViolet", 16, "lamp")
    for i in range(8):
        a = i / 8 * math.tau
        tall = 0.78 if i % 2 else 0.5
        x, z = math.cos(a) * 1.01, math.sin(a) * 1.01
        m.cone(0.14, tall, 4).at(x, 0.2, z).paint("crownGoldLight" if v else "crownGold").use("lamp" if v else "glow")
        if i % 2:
            m.ball(0.1, 0).at(x, 0.2 + tall - 0.06, z).paint("sparkWhite" if v else "stormGem").use("lamp")


@moment("toll")
def toll(m, v):
    """A great bell 1.5 m high that hangs from the origin, green with the sea, its rim gold."""
    m.box(0.5, 0.14, 0.16).at(0, -0.08, 0).paint("wreckTar")
    m.cylinder(0.1, 0.16, 6).at(0, -0.22, 0).paint("bellBronzeDark")
    m.lathe([(0.7, -1.42), (0.58, -1.2), (0.45, -0.8), (0.38, -0.42), (0.22, -0.24), (0.0, -0.2)], 12).paint("bellBronze")
    m.lathe([(0.6, -1.46), (0.76, -1.46), (0.72, -1.3), (0.6, -1.3)], 12).paint("bellGold").use("glow")
    m.lathe([(0.44, -0.72), (0.5, -0.74), (0.5, -0.64), (0.42, -0.62)], 12).paint("bellGold")
    m.ball(0.16, 0).at(0, -1.68, 0).paint("bellBronzeDark")
    for a in (0.6, 2.4, 4.1):
        m.ball(0.14, 0).scale(1, 1.3, 0.6).at(math.cos(a) * 0.5, -1.1, math.sin(a) * 0.5).paint("verdigris")


@moment("peal")
def peal(m, v):
    """The sound of it on the water: three rings, 4 m across."""
    for r, color in ((0.7, "sparkWhite"), (1.3, "bellGold"), (1.95, "crownGoldPale")):
        ring(m, r - 0.07, r + 0.05, 0, 0.03, color, 16, "lamp")


PANE_COLOURS = ("paneRose", "paneAmber", "paneBlue", "paneTeal", "paneViolet")


def pane_of(m, i, color):
    """One petal of eight of the window, towards +z."""
    a = i / 8 * math.tau
    at = lambda r, off: (math.sin(a + off) * r, math.cos(a + off) * r)
    leaf = [at(0.3, 0.0), at(0.6, 0.3), at(0.92, 0.27), at(1.04, 0.0), at(0.92, -0.27), at(0.6, -0.3)]
    flat(m, leaf, -0.02, 0.06).paint("iron")
    middle = (sum(x for x, _ in leaf) / 6, sum(y for _, y in leaf) / 6)
    flat(m, [(middle[0] + (x - middle[0]) * 0.8, middle[1] + (y - middle[1]) * 0.8) for x, y in leaf], 0.03, 0.05).paint(color).use("lamp")


@moment("pane", 7)
def pane(m, v):
    """One pane of the rose window, in its place about the middle."""
    pane_of(m, v, PANE_COLOURS[v % 5])


@moment("rose")
def rose(m, v):
    """The whole window, 2.5 m across, in its stone ring, with light in every pane."""
    for i in range(8):
        pane_of(m, i, PANE_COLOURS[i % 5])
    for i in range(16):
        corners = [(math.sin(k / 16 * math.tau) * r, math.cos(k / 16 * math.tau) * r) for k, r in ((i, 1.06), (i, 1.24), (i + 1, 1.24), (i + 1, 1.06))]
        flat(m, corners, 0, 0.14).paint("choirPale" if i % 2 else "choirMid")
    m.cylinder(0.26, 0.1, 10).tilt(x=90).at(0, 0, -0.03).paint("sparkWhite").use("lamp")
    m.cylinder(0.33, 0.06, 10).tilt(x=90).at(0, 0, -0.04).paint("choirGold")


@moment("deep")
def deep(m, v):
    """The back of something huge under the water: a dark shape 5.6 m long, and two rows of small lights along it."""
    body = [(-2.8, 0.0), (-2.2, 0.34), (-1.2, 0.72), (0.2, 0.84), (1.5, 0.66), (2.3, 0.36), (2.8, 0.0)]
    outline = body + [(x, -z) for x, z in reversed(body[1:-1])]
    m.loft([[(x, y, z) for x, z in outline] for y in (-0.03, 0.0)]).paint("inkIndigo")
    m.loft([[(x * 0.84, y, z * 0.66) for x, z in outline] for y in (0.0, 0.02)]).paint("voidBlack")
    for s in (-1, 1):
        m.loft([[(0.9, y, s * 0.7), (0.2, y, s * 1.5), (-0.3, y, s * 1.42), (0.0, y, s * 0.74)] for y in (-0.03, 0.0)]).paint("inkIndigo")
        for i in range(7):
            m.ball(0.055, 0).at(-1.7 + i * 0.56, 0.0, s * (0.3 + 0.1 * math.sin(i))).paint("marrowGlow").use("lamp")


@moment("haul")
def haul(m, v):
    """The line of whoever is below, as thick as an arm: it comes up out of the sea in a loop and pulls."""
    points = [(math.cos(t) * 1.15, math.sin(t) * 1.25 - 0.4, math.sin(t * 2) * 0.12) for t in [math.pi * k / 8 for k in range(9)]]
    line(m, points, 0.13, 0.13, "paneBlue", "glow")
    for x, y, z in points[1:-1]:
        m.ball(0.17, 0).at(x, y - 0.16, z).paint("marrowGlow").use("lamp")
    for s in (-1, 1):
        m.lathe([(0.2, 0), (0.4, 0), (0.36, 0.08), (0.2, 0.06)], 9).at(s * 1.15, -0.02, 0).paint("cloudWhite")


@moment("night")
def night(m, v):
    """The dark that comes over the water, 4.4 m across, with a few stars of its own."""
    outline = [(math.cos(i / 18 * math.tau) * (2.2 if i % 2 else 2.0), math.sin(i / 18 * math.tau) * (2.2 if i % 2 else 2.0)) for i in range(18)]
    m.loft([[(x, y, z) for x, z in outline] for y in (-0.05, -0.02)]).paint("nightViolet")
    m.loft([[(x * 0.8, y, z * 0.8) for x, z in outline] for y in (-0.02, 0.0)]).paint("nightDeep")
    for i in range(11):
        a, r = i * 2.4, 0.6 + (i % 5) * 0.3
        m.box(0.07, 0.03, 0.07).at(math.cos(a) * r, 0.0, math.sin(a) * r).paint("sparkWhite" if i % 3 else "snowLilac").use("lamp")


@moment("sleeper", 2)
def sleeper(m, v):
    """A small fish that drifts asleep, 0.7 m long, its nose to +x, pale with a lit spot; the second is rounder."""
    fat = 1.35 if v else 1.0
    color, fin = ("snowLilac", "slateViolet") if v else ("spiritPale", "paneBlue")
    m.loft([[(x, y * s * fat, z * s) for y, z in ((-0.17, 0), (0, -0.11), (0.17, 0), (0, 0.11))] for x, s in ((-0.26, 0.3), (-0.05, 0.95), (0.16, 1.0), (0.36, 0.25))]).paint(color).use("glow")
    for s in (-1, 1):
        flat(m, [(-0.24, 0.0), (-0.48, s * 0.2), (-0.38, 0.02)][:: s], 0, 0.04).paint(fin).use("glow")
        m.box(0.1, 0.03, 0.03).at(0.2, 0.03, s * 0.09).paint("nightDeep")
    m.ball(0.06, 0).at(0.02, 0.2 * fat, 0).paint("lantern").use("lamp")

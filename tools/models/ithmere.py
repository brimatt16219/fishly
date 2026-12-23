"""
Ithmere, the Three-Masked (task 3.7): a serpent of black water and moonlight,
in the pieces the page swims it with (apps/client/src/boss/Serpent.ts), and
what comes with it.

Every piece is made about its own joint, one body's radius being one metre, and
the page draws them a third larger. A length of the body runs along z with the
head's end at +z and its back at +y. The head stands on the neck like a lantern
on a post: it carries three masks a third of a turn apart, and turns to bring
the next to the front. A mask faces +z with its back at z = 0.

Along its flanks run the moon's own faces, new to full and back, and they give
off light. Under the masks there is no face: only a night with a moon in it.
"""

import math

from kit import model

GROUP = "ithmere"


def piece(name, variants=1):
    return model(name, GROUP, variants=variants, sits="joint")


# --- Painting on a domed face -----------------------------------------------------------


def face_line(width, height, chin, brow, count=16):
    """An outline of (x, y) going round, narrower at the chin."""
    out = []
    for i in range(count):
        a = i / count * math.tau
        x, y = math.sin(a), math.cos(a)
        w = brow if y > 0 else brow + (chin - brow) * (-y) ** 1.2
        out.append((x * w * width / 2, y * height / 2))
    return out


class Face:
    """A domed porcelain face, and strokes of paint laid on it."""

    def __init__(self, m, width, height, depth, chin, brow=0.96, colour="porcelain", rim="porcelainShade"):
        self.m, self.w, self.h, self.d = m, width, height, depth
        outline = face_line(width, height, chin, brow)
        m.loft([[(x * 1.06, y * 1.05, -0.16) for x, y in outline], [(x * 1.06, y * 1.05, 0.03) for x, y in outline]]).paint(rim)
        steps = ((1.0, 0.0), (0.92, 0.36), (0.7, 0.74), (0.36, 0.95), (0.0, 1.0))
        m.loft([[(x * s, y * s, k * depth) for x, y in outline] for s, k in steps]).paint(colour)

    def z(self, x, y):
        r = min(1.0, math.hypot(x / (self.w / 2), y / (self.h / 2)))
        return self.d * (1 - r ** 2.2) ** 0.62

    def stroke(self, points, thick, colour, slot="solid", deep=0.12, lift=0.0):
        for (ax, ay), (bx, by) in zip(points, points[1:]):
            long = math.hypot(bx - ax, by - ay)
            cx, cy = (ax + bx) / 2, (ay + by) / 2
            with self.m.group() as g:
                self.m.box(long + thick * 0.7, thick, deep).at(0, -thick / 2, 0).paint(colour).use(slot)
            g._tilt = (0.0, math.atan2(by - ay, bx - ax))
            g.at(cx, cy, self.z(cx, cy) + lift)

    def disc(self, x, y, r, colour, slot="solid", lift=0.0, sides=9):
        with self.m.group() as g:
            self.m.lathe([(r, 0), (r, 0.1), (r * 0.7, 0.15)], sides).paint(colour).use(slot)
        g.tilt(x=90).at(x, y, self.z(x, y) - 0.03 + lift)


def arc(cx, cy, r, a0, a1, n, squash=1.0):
    step = (a1 - a0) / n
    return [(cx + r * math.cos(math.radians(a0 + step * i)), cy + r * squash * math.sin(math.radians(a0 + step * i))) for i in range(n + 1)]


def cracks(face, ways):
    """Where the mask has given: black, with an edge of light coming through."""
    for points in ways:
        face.stroke(points, 0.13, "voidBlack", lift=0.03)
        face.stroke(points, 0.045, "moonlight", slot="flame", lift=0.06)


def branch(m, points, r, colour, slot="solid"):
    n = len(points)
    rings = []
    for i, (x, y, z) in enumerate(points):
        s = r * (1 - 0.7 * i / (n - 1))
        rings.append([(x - s, y, z - s), (x + s, y, z - s), (x + s, y, z + s), (x - s, y, z + s)])
    m.loft(rings).paint(colour).use(slot)


# --- The masks -------------------------------------------------------------------------


@piece("ithmere-mask-tide", 2)
def mask_tide(m, v):
    """Eyes shut, a line of water running from each, a whirl on the brow, and waves for a crown."""
    face = Face(m, 2.3, 2.9, 0.7, 0.62)
    for s in (-1, 1):
        face.stroke(arc(s * 0.5, 0.14, 0.33, 200, 340, 4, 0.8), 0.15, "inkIndigo")
        face.stroke([(s * 0.5, -0.12), (s * 0.56, -0.55), (s * 0.42, -0.98)], 0.12, "serpentSheen")
        face.stroke(arc(s * 0.5, 0.36, 0.42, 30, 150, 3, 0.4), 0.09, "porcelainShade")
    whirl = [((0.42 - i * 0.04) * math.cos(i * 0.8 + 0.6), 0.86 + (0.42 - i * 0.04) * math.sin(i * 0.8 + 0.6)) for i in range(10)]
    face.stroke(whirl, 0.11, "inkIndigo")
    face.stroke(arc(0, -0.76, 0.2, 200, 340, 2, 0.5), 0.15, "inkRed")
    for x, tall, lean, colour in ((-0.98, 0.85, 34, "serpentSheen"), (-0.46, 1.2, 14, "porcelain"), (0.46, 1.2, -14, "porcelain"), (0.98, 0.85, -34, "serpentSheen")):
        s = 1 if x > 0 else -1
        ring = lambda y, a, b, z: [(s * a, y, -z), (s * b, y, -z), (s * b, y, z), (s * a, y, z)]
        with m.group() as wave:
            m.loft([ring(0, -0.24, 0.24, 0.11), ring(tall * 0.55, -0.16, 0.18, 0.09), ring(tall * 0.85, -0.04, 0.3, 0.06), ring(tall, 0.3, 0.42, 0.03)]).paint(colour)
        wave.tilt(x=-12, z=lean).at(x, 1.0 if abs(x) < 0.7 else 0.72, -0.02)
    if v:
        cracks(face, (((0.1, 1.3), (-0.1, 0.8), (0.12, 0.4), (-0.12, -0.1), (0.3, -0.5)), ((-0.1, 0.8), (-0.6, 0.6), (-0.95, 0.75)), ((0.3, -0.5), (0.72, -0.62))))


@piece("ithmere-mask-moon", 2)
def mask_moon(m, v):
    """Round and wide awake, with gold in its eyes, before the horns of a new moon."""
    face = Face(m, 2.6, 2.75, 0.62, 0.86, 1.0)
    for s in (-1, 1):
        face.stroke(arc(s * 0.56, 0.1, 0.36, 0, 360, 8), 0.13, "inkIndigo")
        face.disc(s * 0.56, 0.1, 0.24, "lantern", "flame")
        for k in range(3):
            a = math.radians(60 + k * 30)
            face.stroke([(s * 0.56 + 0.5 * math.cos(a), 0.1 + 0.5 * math.sin(a)), (s * 0.56 + 0.72 * math.cos(a), 0.1 + 0.72 * math.sin(a))], 0.09, "sunGold")
    face.disc(0, 0.98, 0.25, "sunGold")
    face.stroke(arc(0, -0.74, 0.17, 0, 360, 6), 0.13, "inkRed")
    # The crescent behind it.
    ring = []
    for i in range(15):
        t = i / 14
        a = math.radians(-38 + 256 * t)
        thick = 0.42 * math.sin(math.pi * t) ** 0.7 + 0.02
        ring.append([(math.cos(a) * (1.95 + q * thick), 0.12 + math.sin(a) * (1.95 + q * thick), d - 0.3) for q, d in ((-1, -0.12), (1, -0.12), (1, 0.1), (-1, 0.1))])
    m.loft(ring).paint("moonlight").use("flame")
    if v:
        cracks(face, (((-0.2, 1.25), (0.02, 0.7), (-0.16, 0.3), (0.1, -0.2), (-0.1, -0.62), (0.06, -1.2)), ((0.1, -0.2), (0.62, -0.4), (1.05, -0.3))))


@piece("ithmere-mask-hollow", 2)
def mask_hollow(m, v):
    """Long, with holes for eyes, a light far inside each, and a smile much too wide. Something holds it from behind."""
    face = Face(m, 1.95, 3.3, 0.7, 0.52, 0.98)
    for s in (-1, 1):
        with m.group() as eye:
            m.loft([[(-0.3, 0, k), (0.0, -0.2, k), (0.3, 0.04, k), (0.02, 0.4, k)] for k in (0, 0.12)]).paint("voidBlack")
            m.box(0.11, 0.11, 0.06).at(0, 0.02, 0.13).paint("wisp").use("flame")
        eye.scale(s, 1, 1).at(s * 0.44, 0.28, face.z(0.44, 0.3))
        face.stroke([(s * 0.18, 0.84), (s * 0.5, 1.02), (s * 0.74, 0.82)], 0.11, "inkIndigo")
        face.stroke([(s * 0.64, -0.18), (s * 0.55, -0.46)], 0.13, "inkRed")
    face.stroke(arc(0, -0.44, 0.6, 198, 342, 6, 0.8), 0.18, "voidBlack")
    for k in (-0.34, -0.12, 0.12, 0.34):
        y = -0.44 - math.sqrt(max(0, 0.36 - k * k)) * 0.8
        face.stroke([(k, y + 0.1), (k, y - 0.1)], 0.055, "porcelain", lift=0.05)
    for s in (-1, 1):
        for y, long in ((1.1, 0.5), (0.68, 0.64), (0.26, 0.64), (-0.16, 0.5)):
            half = 0.95 * math.sqrt(1 - (y / 1.65) ** 2)
            with m.group() as finger:
                m.box(long, 0.18, 0.22).at(-long / 2 + 0.08, 0, 0).paint("serpentMid")
                m.box(0.2, 0.15, 0.24).at(-long + 0.02, 0.015, 0).paint("serpentSheen")
            finger.scale(s, 1, 1).at(s * (half + 0.08), y, face.z(half * 0.7, y) * 0.7 + 0.14)
    if v:
        cracks(face, (((0.3, 1.45), (0.12, 1.0), (0.2, 0.5), (-0.06, 0.1), (0.06, -0.3)), ((0.2, 0.5), (-0.4, 0.72), (-0.8, 0.5))))


@piece("ithmere-bare")
def bare(m, v):
    """What is under them: a night with a moon in it."""
    face = Face(m, 2.15, 2.8, 0.55, 0.62, colour="voidBlack", rim="serpentMid")
    with m.group() as moon:
        m.lathe([(0.66, 0), (0.66, 0.1), (0.5, 0.18), (0.0, 0.2)], 12).paint("moonlight").use("flame")
        for x, y, r in ((0.22, 0.2, 0.14), (-0.26, -0.08, 0.11), (0.06, -0.34, 0.09)):
            m.lathe([(r, 0), (r, 0.04)], 6).at(x, 0.17, -y).paint("wisp").use("flame")
    moon.tilt(x=90).at(0, 0.25, face.z(0, 0.25) - 0.06)
    for i in range(14):
        a = i * 2.39996
        r = 0.8 + (i % 4) * 0.1
        x, y = r * math.cos(a) * 0.95, 0.1 + r * math.sin(a) * 1.25
        if abs(x) > 0.88 or abs(y) > 1.2:
            continue
        s = 0.1 if i % 3 else 0.15
        m.box(s, s, 0.06).at(x, y - s / 2, face.z(x, y)).paint("lantern" if i % 4 == 0 else "wisp").use("flame")


@piece("ithmere-shard", 4)
def shard(m, v):
    """What a mask breaks into: curved porcelain, painted on one side, gold along the break."""
    outline = (((-0.5, -0.3), (0.35, -0.42), (0.55, 0.2), (-0.1, 0.5)), ((-0.3, -0.5), (0.42, -0.2), (0.1, 0.55)), ((-0.6, -0.1), (0.1, -0.34), (0.5, 0.05), (0.2, 0.3), (-0.35, 0.26)), ((-0.24, -0.3), (0.3, -0.24), (0.16, 0.36)))[v]
    m.loft([[(x, y, -0.07) for x, y in outline], [(x, y, 0.07) for x, y in outline]]).paint("sunGold")
    m.loft([[(x * 0.86, y * 0.86, 0.05) for x, y in outline], [(x * 0.8, y * 0.8, 0.12) for x, y in outline]]).paint("porcelain")
    m.box(0.5 - v * 0.08, 0.1, 0.05).tilt(z=20 - v * 35).at(0, -0.02, 0.1).paint(("inkIndigo", "inkRed", "inkIndigo", "serpentSheen")[v])


# --- The head and the body ----------------------------------------------------------------


@piece("ithmere-head")
def head(m, v):
    """What carries the masks: a dark core, a mane between them, and antlers of pale coral."""
    m.lathe([(0.7, -1.9), (0.95, -1.3), (0.86, -0.4), (0.8, 0.5), (0.62, 1.15), (0.0, 1.5)], 9).paint("serpentDeep")
    for i in range(3):
        turn = 60 + i * 120
        with m.group() as side:
            # A fan of three fins to each gap between two masks.
            for lean, long, colour in ((-34, 2.0, "serpentMid"), (0, 2.6, "finViolet"), (34, 2.0, "serpentMid")):
                with m.group() as fin:
                    ring = lambda y, w, z: [(-w, y, z - 0.05), (w, y, z - 0.05), (w, y, z + 0.05), (-w, y, z + 0.05)]
                    m.loft([ring(0, 0.2, 0), ring(long * 0.55, 0.34, 0.1), [(0, long, 0.42)] * 4]).paint(colour)
                    m.loft([ring(0, 0.05, 0.08), ring(long * 0.55, 0.06, 0.18), [(0, long + 0.05, 0.46)] * 4]).paint("finEdge").use("flame")
                fin.tilt(x=30, z=lean).at(-lean * 0.012, 0.3, 0.62)
            branch(m, [(0, 1.0, 0.45), (0.12, 2.0, 0.8), (-0.05, 2.9, 0.75), (0.3, 3.7, 1.0)], 0.18, "porcelainShade")
            branch(m, [(0.1, 1.9, 0.76), (0.7, 2.4, 0.9), (0.85, 3.05, 0.8)], 0.12, "porcelainShade")
            branch(m, [(-0.03, 2.6, 0.76), (-0.5, 3.2, 0.8)], 0.1, "porcelainShade")
            for s in (-1, 1):
                branch(m, [(s * 0.2, -0.8, 0.75), (s * 0.55, -1.0, 1.5), (s * 0.4, -0.7, 2.1), (s * 0.7, -0.95, 2.7)], 0.09, "moonlight", "flame")
        side.turn(turn)


def moon_face(m, phase):
    """A disc lying in the plane of x and y, lit as far as the phase goes: 0 a thin crescent, 3 full."""
    r, sides = 0.38, 8
    m.lathe([(r + 0.08, 0), (r + 0.08, 0.07)], 10).tilt(x=90).at(0, 0, 0).paint("voidBlack")
    # The edge of the shadow is an oval through both poles: how far it lies to the lit side.
    edge = (-0.6, 0.0, 0.55, 1.0)[phase]
    rim = [(-r * math.sin(i / sides * math.pi), r * math.cos(i / sides * math.pi)) for i in range(sides + 1)]
    shade = [(edge * r * math.sin(i / sides * math.pi), r * math.cos(i / sides * math.pi)) for i in range(sides - 1, 0, -1)]
    outline = rim + shade
    m.loft([[(x, y, 0.06) for x, y in outline], [(x, y, 0.13) for x, y in outline]]).paint("moonlight").use("flame")


@piece("ithmere-body", 4)
def body(m, v):
    """One length of it. The four carry the moon from new to full."""
    sides = 10

    def ring(z, s, squash=1.0):
        return [(s * 0.96 * math.cos((i + 0.5) / sides * math.tau), s * squash * math.sin((i + 0.5) / sides * math.tau), z) for i in range(sides)]

    m.loft([ring(-0.78, 0.84), ring(-0.4, 0.98), ring(0.5, 1.0), ring(0.66, 0.86)]).paint("serpentDeep")
    for s in (-1, 1):
        # Two long scales to a side, each lying over the one behind.
        for ang, colour, wide in ((62, "serpentMid", 0.5), (-14, "serpentMid", 0.46)):
            a = math.radians(ang)
            with m.group() as scale:
                m.loft([[(0, -wide / 2, 0.62), (0.1, -wide / 2, 0.62), (0.1, wide / 2, 0.62), (0, wide / 2, 0.62)],
                        [(0, -wide / 2, -0.1), (0.14, -wide / 2, -0.1), (0.14, wide / 2, -0.1), (0, wide / 2, -0.1)],
                        [(0.16, 0, -0.62)] * 4]).paint(colour)
            scale._tilt = (0.0, -a if s > 0 else math.pi + a)
            scale.at(s * 0.93 * math.cos(a), 0.95 * math.sin(a), 0)
        with m.group() as moon:
            moon_face(m, v)
        moon.turn(90 * s).at(s * 0.95, 0.34, -0.02)
    # Pale plates under it.
    for z in (-0.36, 0.28):
        m.box(1.0, 0.14, 0.52).at(0, -1.02, z).paint("serpentBelly")
    # A blade of a fin on its back, swept to the tail, with light along its edge.
    h = (1.15, 0.85, 1.5, 0.95)[v]
    blade = lambda y, z0, z1, t: [(-t, y, z0), (t, y, z0), (t, y, z1), (-t, y, z1)]
    m.loft([blade(0.9, -0.55, 0.5, 0.1), blade(1.0 + h * 0.55, -0.85, 0.05, 0.06), blade(1.0 + h, -1.15, -0.95, 0.02)]).paint("finViolet")
    m.loft([blade(0.9, 0.44, 0.62, 0.07), blade(1.0 + h * 0.55, 0.0, 0.16, 0.05), blade(1.06 + h, -0.98, -0.86, 0.03)]).paint("finEdge").use("flame")


@piece("ithmere-tail")
def tail(m, v):
    sides = 8
    ring = lambda z, s: [(s * math.cos(i / sides * math.tau), s * math.sin(i / sides * math.tau), z) for i in range(sides)]
    m.loft([ring(0.7, 0.8), ring(-0.2, 0.64), ring(-1.4, 0.4), ring(-2.5, 0.16)]).paint("serpentDeep")
    for lean, long, colour in ((62, 2.5, "finViolet"), (34, 3.2, "serpentSheen"), (6, 2.7, "finViolet"), (-22, 3.2, "serpentSheen"), (-50, 2.5, "finViolet")):
        with m.group() as fin:
            flat = lambda y, w: [(-0.05, y, -w), (0.05, y, -w), (0.05, y, w), (-0.05, y, w)]
            m.loft([flat(0, 0.12), flat(long * 0.6, 0.36), [(0, long, 0)] * 4]).paint(colour)
            m.box(0.12, long * 0.85, 0.08).at(0, 0.1, 0).paint("finEdge").use("flame")
        fin.tilt(x=-90 + lean).at(0, 0, -2.1)


# --- What it strikes with --------------------------------------------------------------------


@piece("ithmere-hand", 2)
def hand(m, v):
    """A pale hand reaching up out of the water: open, and closing."""
    curl = (10, 52)[v]
    ring = lambda y, w, d: [(-w, y, -d), (w, y, -d), (w, y, d), (-w, y, d)]
    m.loft([ring(-0.6, 0.2, 0.14), ring(0.7, 0.2, 0.13), ring(1.05, 0.36, 0.14), ring(1.5, 0.38, 0.13)]).paint("spiritPale").use("flame")
    for i in range(4):
        x, long = -0.3 + i * 0.2, (0.52, 0.66, 0.62, 0.46)[i]
        with m.group() as finger:
            m.box(0.15, long, 0.17).paint("spiritPale").use("flame")
            with m.group() as tip:
                m.box(0.13, long * 0.8, 0.15).paint("moonlight").use("flame")
            tip.tilt(x=curl).at(0, long * 0.95, 0)
        finger.tilt(x=curl * 0.7, z=(1.5 - i) * -7).at(x, 1.46, 0)
    with m.group() as thumb:
        m.box(0.16, 0.6, 0.18).paint("spiritPale").use("flame")
    thumb.tilt(x=curl * 0.5, z=42).at(-0.34, 1.1, 0)


@piece("ithmere-spout")
def spout(m, v):
    """Black water standing up out of a well, twisting."""
    sides = 9
    rings = []
    for i, (y, r) in enumerate(((-0.2, 1.5), (0.25, 1.05), (0.9, 0.62), (1.8, 0.5), (2.7, 0.62), (3.3, 0.95), (3.5, 0.4))):
        rings.append([(r * math.cos(j / sides * math.tau + i * 0.35), y, r * math.sin(j / sides * math.tau + i * 0.35)) for j in range(sides)])
    m.loft(rings).paint("serpentDeep")
    for k in range(3):
        points = []
        for i in range(8):
            y = 0.15 + i * 0.42
            r = 1.12 - 0.5 * math.sin(min(1.0, y / 1.8) * math.pi / 2) + max(0, y - 2.2) * 0.32
            a = k * math.tau / 3 + y * 1.25
            points.append((r * math.cos(a), y, r * math.sin(a)))
        for (ax, ay, az), (bx, by, bz) in zip(points, points[1:]):
            s = 0.08
            m.loft([[(ax - s, ay, az - s), (ax + s, ay, az - s), (ax + s, ay, az + s), (ax - s, ay, az + s)],
                    [(bx - s, by, bz - s), (bx + s, by, bz - s), (bx + s, by, bz + s), (bx - s, by, bz + s)]]).paint("serpentSheen" if k else "finEdge").use("solid" if k else "flame")

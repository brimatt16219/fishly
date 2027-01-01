"""
The castle of Duskquill (task 5.143): a school of magic grown from a cliff. Two ranges of dark blue-grey
stone meet at the great tower with the dome of the observatory on it. Rock and wall are one: at the foot of
every part the cliff goes on into it. Each part is a model of its own, so that only what hides a player opens.
The front of a part is z = 0 and looks to +z, and it goes back to -z. Its foot is the topmost terrace, 15 m
over the sea; at the back the rock goes down to the water.
"""

import math

from kit import model
from near_kit import ring
from overgrown import Faces, dice
from place_duskquill import SHAPE, Y

GROUP = "islet-duskquill-castle"
WALLS = ("duskStone", "duskStone", "duskStonePale", "duskStone", "duskStoneShade")
ROOF = ("duskRoof", "duskRoofLight", "duskRoof", "duskRoofDark")
ROCK = ("duskSlate", "duskSlateLight", "duskSlateDark", "duskSlate")
LIT = ("windowLit", "windowLit", "paneAmber", "windowLit", "lampYellow")
IVY = ("duskLeafTeal", "duskTurfDeep", "duskLeafTealLight", "duskBeech")
#: How far down the sea is from the terrace the castle stands on.
SEA = -Y["third"] - 0.6


class Part:
    """What is gathered for one part: stone, glass that glows, and leaves."""

    def __init__(self, m, seed):
        self.m, self.seed, self.count = m, seed, 0
        self.solid, self.glass, self.leaves = Faces(), Faces(), Faces()

    def done(self):
        self.solid.put(self.m)
        self.glass.put(self.m, "window")
        self.leaves.put(self.m, "leaves")

    # --- Walls ---------------------------------------------------------------------------------------

    def wall(self, a, b, y0, y1, way, cell=(3.6, 3.0), tones=WALLS):
        """An upright wall between two spots, in large courses of uneven stone. `way` is where it looks."""
        long = math.dist(a, b)
        cols, rows = max(1, round(long / cell[0])), max(1, round((y1 - y0) / cell[1]))
        at = lambda t, y: (a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t)
        for r in range(rows):
            lo, hi = y0 + (y1 - y0) * r / rows, y0 + (y1 - y0) * (r + 1) / rows
            shift = 0.5 / cols * (r % 2)
            cuts = sorted({0.0, 1.0, *(min(1, max(0, c / cols + shift)) for c in range(cols + 1))})
            for c, (t0, t1) in enumerate(zip(cuts, cuts[1:])):
                tone = tones[int(dice(c * 7 + r, self.seed, round(a[0] * 3 + a[1])) * len(tones))]
                self.solid.add(tone, [at(t0, lo), at(t1, lo), at(t1, hi), at(t0, hi)], (way[0], 0, way[1]))

    def block(self, x0, x1, z0, z1, y0, y1, sides="nesw", cell=(3.6, 3.0)):
        """Four walls; z1 is the front."""
        for side, a, b, way in (("s", (x0, z1), (x1, z1), (0, 1)), ("n", (x0, z0), (x1, z0), (0, -1)), ("w", (x0, z0), (x0, z1), (-1, 0)), ("e", (x1, z0), (x1, z1), (1, 0))):
            if side in sides:
                self.wall(a, b, y0, y1, way, cell)

    def course(self, x0, x1, z0, z1, y, out=0.35, high=0.5, tone="duskTrim"):
        """A band of pale stone round a block."""
        a, b, c, d = x0 - out, x1 + out, z0 - out, z1 + out
        for p, q, way in (((a, d), (b, d), (0, 1)), ((a, c), (b, c), (0, -1)), ((a, c), (a, d), (-1, 0)), ((b, c), (b, d), (1, 0))):
            self.solid.add(tone, [(p[0], y, p[1]), (q[0], y, q[1]), (q[0], y + high, q[1]), (p[0], y + high, p[1])], (way[0], 0, way[1]))
        for p in ([(a, d), (b, d), (x1, z1), (x0, z1)], [(b, d), (b, c), (x1, z0), (x1, z1)], [(a, c), (a, d), (x0, z1), (x0, z0)], [(a, c), (b, c), (x1, z0), (x0, z0)]):
            self.solid.add("duskStonePale", [(x, y + high, z) for x, z in p], (0, 1, 0))

    def crown(self, x0, x1, z0, z1, y, step=1.7):
        """Battlements along the head of a block."""
        self.course(x0, x1, z0, z1, y - 0.5, 0.5, 0.6)
        for along, fixed in ((0, z1 + 0.25), (0, z0 - 0.25), (1, x0 - 0.25), (1, x1 + 0.25)):
            lo, hi = (x0, x1) if along == 0 else (z0, z1)
            n = max(2, round((hi - lo) / step / 2))
            for i in range(n + 1):
                s = lo + (hi - lo) * i / n
                self.m.box(*((step * 0.8, 1.1, 0.55) if along == 0 else (0.55, 1.1, step * 0.8))).at(*((s, y, fixed) if along == 0 else (fixed, y, s))).paint(("duskStone", "duskStonePale")[i % 2])

    # --- Windows ---------------------------------------------------------------------------------------

    def pane(self, spot, way, wide, high, tone=None, bars=False, grown=0.24):
        """A pointed window. `spot(s, up, out)` is a spot of its wall."""
        self.count += 1
        k = self.seed * 97 + self.count
        lit = tone or ("clothNavy" if dice(k, 71) > 0.86 else LIT[int(dice(k, 72) * 5)])
        for by, out, colour, faces in ((grown, 0.05, "duskTrim", self.solid), (0, 0.11, lit, self.glass if lit != "clothNavy" else self.solid)):
            w = wide / 2 + by
            a = [spot(-w, -by, out), spot(w, -by, out), spot(w, high, out), spot(0, high + wide * 0.75 + by * 1.6, out), spot(-w, high, out)]
            faces.add(colour, [a[0], a[1], a[2], a[4]], way)
            faces.add(colour, [a[4], a[2], a[3]], way)
        if bars:
            for s in ((-wide / 6, wide / 6) if wide > 2 else (0,)):
                self.solid.add("duskStoneShade", [spot(s - 0.08, 0, 0.16), spot(s + 0.08, 0, 0.16), spot(s + 0.08, high + wide * 0.4, 0.16), spot(s - 0.08, high + wide * 0.4, 0.16)], way)
            for y in (high * 0.36, high * 0.74):
                self.solid.add("duskStoneShade", [spot(-wide / 2, y, 0.16), spot(wide / 2, y, 0.16), spot(wide / 2, y + 0.16, 0.16), spot(-wide / 2, y + 0.16, 0.16)], way)

    def front(self, x, y, wide, high, z=0.0, way=1, **more):
        """A window in a wall that looks to +z, or with `way` -1 to -z."""
        self.pane(lambda s, up, out: (x + s, y + up, z + way * out), (0, 0, way), wide, high, **more)

    def side(self, z, y, wide, high, x=0.0, way=1, **more):
        self.pane(lambda s, up, out: (x + way * out, y + up, z + s), (way, 0, 0), wide, high, **more)

    # --- Towers ----------------------------------------------------------------------------------------

    def drum(self, x, z, r, y0, y1, n=10, tall=4.0, taper=0.05):
        """A round tower."""
        rows = max(1, round((y1 - y0) / tall))
        at = lambda i, y: (x + (r - taper * r * (y - y0) / (y1 - y0)) * math.sin(i / n * math.tau), y, z + (r - taper * r * (y - y0) / (y1 - y0)) * math.cos(i / n * math.tau))
        for k in range(rows):
            lo, hi = y0 + (y1 - y0) * k / rows, y0 + (y1 - y0) * (k + 1) / rows
            for i in range(n):
                a = (i + 0.5) / n * math.tau
                self.solid.add(WALLS[int(dice(i, k, self.seed + round(x * 2)) * 5)], [at(i, lo), at(i + 1, lo), at(i + 1, hi), at(i, hi)], (math.sin(a), 0, math.cos(a)))

    def hoop(self, x, z, r0, r1, y0, y1, tone, n=10):
        """A band round a tower, from one width to another."""
        for i in range(n):
            a, b, c = i / n * math.tau, (i + 1) / n * math.tau, (i + 0.5) / n * math.tau
            up = 1.0 if y1 - y0 < abs(r1 - r0) else (r0 - r1) / max(0.1, y1 - y0)
            self.solid.add(tone if isinstance(tone, str) else tone[int(dice(i, self.seed, round(y0 * 3)) * len(tone))], [(x + r0 * math.sin(a), y0, z + r0 * math.cos(a)), (x + r0 * math.sin(b), y0, z + r0 * math.cos(b)), (x + r1 * math.sin(b), y1, z + r1 * math.cos(b)), (x + r1 * math.sin(a), y1, z + r1 * math.cos(a))], (math.sin(c), up, math.cos(c)))

    def hat(self, x, z, r, y, high, n=10, tones=ROOF):
        """The head of a round tower: it steps out on corbels, and a steep roof stands on it, bent like a witch's own."""
        self.hoop(x, z, r * 0.95, r + 0.65, y - 1.5, y - 0.2, "duskStoneShade", n)
        self.hoop(x, z, r + 0.65, r + 0.65, y - 0.2, y + 0.9, "duskStonePale", n)
        for (r0, y0), (r1, y1) in (((r + 1.15, y + 0.6), (r * 0.66, y + high * 0.32)), ((r * 0.66, y + high * 0.32), (r * 0.3, y + high * 0.66)), ((r * 0.3, y + high * 0.66), (0.05, y + high))):
            self.hoop(x, z, r0, r1, y0, y1, tones, n)
        self.m.cone(0.16, 2.0, 5).at(x, y + high - 0.4, z).paint("duskGilt")
        self.m.ball(0.3).at(x, y + high - 0.1, z).paint("duskGilt")

    def eye(self, x, z, r, a, y, wide=1.0, high=2.2, **more):
        """A window in a round tower: `a` in degrees from +z over +x."""
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
        self.pane(lambda u, up, out: (x + s * (r + out - 0.12) + c * u, y + up, z + c * (r + out - 0.12) - s * u), (s, 0, c), wide, high, grown=0.2, **more)

    # --- Roofs -----------------------------------------------------------------------------------------

    def ridge(self, x0, x1, z0, z1, y, top, over=0.7):
        """A steep roof whose ridge runs along x, with stepped gables."""
        mid, half = (z0 + z1) / 2, (z1 - z0) / 2 + over
        rows, cols = 5, max(2, round((x1 - x0) / 3.4))
        for side in (-1, 1):
            at = lambda t, x: (x, y + (top - y) * t, mid + side * half * (1 - t))
            for r in range(rows):
                for c in range(cols):
                    a, b = x0 + (x1 - x0) * c / cols, x0 + (x1 - x0) * (c + 1) / cols
                    self.solid.add(ROOF[int(dice(r * 3 + side, c, self.seed + 3) * 4)], [at(r / rows, a), at(r / rows, b), at((r + 1) / rows, b), at((r + 1) / rows, a)], (0, half, side * (top - y)))
        for x, way in ((x0, -1), (x1, 1)):
            self.solid.add("duskStone", [(x, y, mid - half + over), (x, y, mid + half - over), (x, top, mid)], (way, 0, 0))
            steps = 6
            for k in range(steps):
                t = (k + 0.5) / steps
                for side in (-1, 1):
                    self.m.box(0.9, (top - y) / steps + 0.9, half / steps + 0.1).at(x, y + (top - y) * k / steps, mid + side * half * (1 - t)).paint(("duskStonePale", "duskStone")[k % 2])
        self.m.box(x1 - x0, 0.35, 0.4).at((x0 + x1) / 2, top - 0.1, mid).paint("duskRoofLight")

    def spire(self, x0, x1, z0, z1, y, top, over=0.8, flat=0.0):
        """A steep roof of four sides."""
        cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        hx, hz = (x1 - x0) / 2 + over, (z1 - z0) / 2 + over
        level = lambda t: (y + (top - y) * t, hx * (1 - t) + flat * t, hz * (1 - t) * (1 - 0.0) + 0.05 * t)
        rows = 6
        for r in range(rows):
            (ya, xa, za), (yb, xb, zb) = level(r / rows), level((r + 1) / rows)
            for corners, way in (
                ([(cx - xa, ya, cz + za), (cx + xa, ya, cz + za), (cx + xb, yb, cz + zb), (cx - xb, yb, cz + zb)], (0, 0.5, 1)),
                ([(cx - xa, ya, cz - za), (cx + xa, ya, cz - za), (cx + xb, yb, cz - zb), (cx - xb, yb, cz - zb)], (0, 0.5, -1)),
                ([(cx + xa, ya, cz - za), (cx + xa, ya, cz + za), (cx + xb, yb, cz + zb), (cx + xb, yb, cz - zb)], (1, 0.5, 0)),
                ([(cx - xa, ya, cz - za), (cx - xa, ya, cz + za), (cx - xb, yb, cz + zb), (cx - xb, yb, cz - zb)], (-1, 0.5, 0)),
            ):
                # Each row in two halves of slate, so that the great roofs are not flat.
                a, b, c, d = corners
                mid = lambda p, q: tuple((u + v) / 2 for u, v in zip(p, q))
                self.solid.add(ROOF[int(dice(r, way[0] * 2 + way[2], self.seed) * 4)], [a, mid(a, b), mid(d, c), d], way)
                self.solid.add(ROOF[int(dice(r, way[0] * 2 + way[2], self.seed + 9) * 4)], [mid(a, b), b, c, mid(d, c)], way)
        for s in ((-flat, flat) if flat else (0,)):
            self.m.cone(0.2, 2.6, 5).at(cx + s, top - 0.4, cz).paint("duskGilt")
            self.m.ball(0.36).at(cx + s, top + 0.1, cz).paint("duskGilt")

    def dormer(self, x, y, z, way=1, size=1.0):
        """A window that looks out of a roof."""
        m = self.m
        m.box(1.9 * size, 2.2 * size, 2.6 * size).at(x, y, z - way * 1.0 * size).paint("duskStonePale")
        m.prism(2.4 * size, 1.9 * size, 3.0 * size).at(x, y + 2.2 * size, z - way * 1.0 * size).paint("duskRoofLight")
        self.front(x, y + 0.5 * size, 0.95 * size, 0.9 * size, z + way * 0.3 * size, way, grown=0.1)

    def chimney(self, x, y, z, high=4.2):
        self.m.box(1.2, high, 1.5).at(x, y, z).paint("duskStoneShade")
        self.m.box(1.5, 0.4, 1.8).at(x, y + high, z).paint("duskStonePale")
        for i in (-0.4, 0.4):
            self.m.cylinder(0.24, 0.8, 6).at(x, y + high + 0.4, z + i).paint("cragRust")

    def buttress(self, x, z, high, way=1, far=1.6, wide=1.1, foot=-0.4):
        """A pier that leans on a wall, with a pointed cap over its shoulder."""
        w = wide / 2
        self.m.loft([[(x + d, y, z - way * 0.1), (x + d, y, z + way * r), (x - d, y, z + way * r), (x - d, y, z - way * 0.1)] for y, r, d in ((foot, far, w), (high * 0.5, far * 0.8, w), (high * 0.52, far * 0.55, w), (high, 0.35, w * 0.9))]).paint("duskStonePale")

    # --- Rock and ivy -----------------------------------------------------------------------------------

    def bank(self, x0, x1, z, way, foot, tops, out, seed, every=2.6):
        """The cliff as it goes on into the wall: a broken bank along x before the wall at z."""
        n = max(2, round((x1 - x0) / every))
        rise = lambda i: tops[0] + (tops[1] - tops[0]) * dice(i // 2, seed) * (0.7 + 0.5 * dice(i, seed, 2))
        rows = ((1.0, 0.0), (0.86, 0.3), (0.55, 0.36), (0.42, 0.68), (0.16, 0.74), (-0.12, 1.0))
        spot = lambda i, k: (
            x0 + (x1 - x0) * i / n + (0 if i in (0, n) else (dice(i, k, seed) - 0.5) * every * 0.5),
            foot + (rise(i) - foot) * (rows[k][1] + (dice(i, k // 3, seed + 6) - 0.5) * 0.22 * (0 < k < 5)),
            z + way * out * rows[k][0] * (0.65 + 0.6 * dice(i, k // 2, seed + 5)),
        )
        for i in range(n):
            for k in range(len(rows) - 1):
                ledge = k in (1, 3)
                tone = ("duskTurfDeep", "duskSlateLight", "duskLeafTeal")[int(dice(i, k, seed + 1) * 3)] if ledge else ROCK[int(dice(i, k, seed + 2) * 4)]
                p, q, r, s = spot(i, k), spot(i + 1, k), spot(i + 1, k + 1), spot(i, k + 1)
                self.solid.add(tone, [p, q, r], (0, 1.2 if ledge else 0.3, way))
                self.solid.add(tone, [p, r, s], (0, 1.2 if ledge else 0.3, way))

    def climb(self, x0, x1, z, way, y0, y1, count, seed, side=False):
        """Ivy up a wall: thick at the foot, thin at its head. With `side` the wall runs along z at x = z."""
        for i in range(count * 2):
            t = dice(i, seed, 1)
            s, y = x0 + (x1 - x0) * (0.5 + (t - 0.5) * (0.6 + 0.4 * dice(i, seed, 2))), y0 + (y1 - y0) * dice(i, seed, 3) ** 1.7
            w = 0.4 + 0.42 * dice(i, seed, 4)
            p = (lambda u, v: (z + way * 0.22, y + v, s + u)) if side else (lambda u, v: (s + u, y + v, z + way * 0.22))
            self.leaves.add(IVY[int(dice(i, seed, 5) * 3.4)], [p(-w, -0.2), p(0.2 * w, -w), p(w, 0.1), p(-0.1 * w, w)], (way, 0.4, 0) if side else (0, 0.4, way))


def lamps(m, spots):
    """Lanterns on the wall beside a door. They glow and light nothing."""
    for x, y, z in spots:
        m.box(0.12, 0.12, 0.7).at(x, y + 0.9, z - 0.3).paint("inkIndigo")
        m.box(0.5, 0.75, 0.5).at(x, y, z).paint("windowLit").use("lamp")
        m.cone(0.45, 0.4, 4).turn(45).at(x, y + 0.75, z).paint("inkIndigo")


def arch(b, a, c, y, half, drop, piers=1, covered=True):
    """A bridge of stone high up between two spots, on one arch or more, with a roof and lit windows if it is covered."""
    (ax, az), (cx, cz) = a, c
    long = math.dist(a, c)
    ux, uz = (cx - ax) / long, (cz - az) / long
    nx, nz = -uz, ux
    at = lambda t, side, up: (ax + (cx - ax) * t + nx * side, y + up, az + (cz - az) * t + nz * side)
    n = 8 * piers
    under = lambda t: -0.9 - drop * (1 - math.sin((t * piers % 1 if t < 1 else 0) * math.pi) ** 0.55)
    high = 3.4 if covered else 1.1
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        for side in (-1, 1):
            way = (nx * side, 0, nz * side)
            u1 = under(t1) if (i + 1) % 8 else -0.9 - drop
            b.solid.add(("duskStone", "duskStonePale", "duskStone")[i % 3], [at(t0, side * half, under(t0)), at(t1, side * half, u1), at(t1, side * half, 0), at(t0, side * half, 0)], way)
            b.solid.add(("duskStonePale", "duskStone")[i % 2], [at(t0, side * half, 0), at(t1, side * half, 0), at(t1, side * half, high), at(t0, side * half, high)], way)
            b.solid.add("duskStoneShade", [at(t0, half, under(t0)), at(t1, half, u1), at(t1, -half, u1), at(t0, -half, under(t0))], (0, -1, 0))
            if covered:
                b.solid.add(ROOF[int(dice(i, side, b.seed) * 4)], [at(t0, side * (half + 0.5), high - 0.1), at(t1, side * (half + 0.5), high - 0.1), at(t1, 0, high + half * 1.7), at(t0, 0, high + half * 1.7)], (nx * side, 0.8, nz * side))
                if i % 2:
                    t = t0 + (t1 - t0) / 2
                    b.pane(lambda s, up, out, t=t, side=side: at(t + s / long, side * (half + out), 0.9 + up), way, 1.0, 1.2, grown=0.14)
            else:
                b.solid.add("duskTrim", [at(t0, side * half, high), at(t1, side * half, high), at(t1, side * (half - 0.5), high), at(t0, side * (half - 0.5), high)], (0, 1, 0))
        if not covered:
            b.solid.add("duskPath", [at(t0, -half, 0.02), at(t1, -half, 0.02), at(t1, half, 0.02), at(t0, half, 0.02)], (0, 1, 0))


# --- The parts -------------------------------------------------------------------------------------------


def hall(m):
    """The Great Hall: five windows as high as a house, buttresses, and a roof one could sail under."""
    b, w, d = Part(m, 1), 11.5, 14.0
    b.block(-w, w, -d, 0, -0.4, 19.0)
    b.block(-w, w, -d, -d, SEA + 9, 0, "n")
    b.course(-w, w, -d, 0, 4.6, 0.3)
    b.course(-w, w, -d, 0, 18.4, 0.5, 0.8)
    for i in range(5):
        x = -8.8 + 4.4 * i
        b.front(x, 6.2, 2.7, 7.6, tone=("windowLit", "paneAmber", "windowLit", "paneAmber", "windowLit")[i], bars=True)
        b.front(x, 6.2, 2.4, 7.0, -d, -1, bars=True)
        if i % 2 == 0:
            b.front(x, 1.4, 1.1, 1.2)
        b.front(x, -5.0, 0.9, 1.6, -d, -1)
    for i in range(6):
        x = -11 + 4.4 * i
        b.buttress(x, 0, 16.5, 1)
        b.buttress(x, -d, 16.5, -1, foot=-6)
        m.cone(0.6, 3.0, 4).turn(45).at(x, 16.2, 0.9).paint("duskStonePale")
    b.ridge(-w, w, -d, 0, 19.0, 33.0)
    for x in (-6.6, 0, 6.6):
        b.dormer(x, 21.2, -1.7, 1)
        b.dormer(x, 21.2, -d + 1.7, -1)
    # A lantern on the ridge, all glass, for the smoke of eleven hearths.
    m.cylinder(1.5, 2.2, 8).at(0, 32.0, -d / 2).paint("duskStonePale")
    m.cylinder(1.2, 2.2, 8).at(0, 34.2, -d / 2).paint("windowLit").use("window")
    m.cone(2.0, 5.4, 8).at(0, 36.4, -d / 2).paint("duskDomeDark")
    m.cone(0.16, 1.8, 5).at(0, 41.4, -d / 2).paint("duskGilt")
    b.chimney(-8.8, 25, -9.6, 6.6)
    b.chimney(8.4, 25, -9.6, 5.6)
    b.bank(-w, w, 0, 1, -0.3, (1.0, 4.4), 1.5, 11)
    b.bank(-w - 1, w + 1, -d, -1, SEA, (3, 9), 10.5, 12)
    b.climb(-11, -5, 0, 1, 1, 15, 26, 13)
    b.climb(4, 11, 0, 1, 1, 9, 16, 14)
    b.done()
    m.stands(w * 2, d + 1.6, 0, -d / 2 + 0.8)


def keep(m):
    """The keep: the oldest and thickest part, with a turret on every corner and lamps in it at all hours."""
    b, w, d = Part(m, 2), 10.0, 15.0
    b.block(-w, w, -d, 0.6, -0.4, 34.0, cell=(4.2, 3.4))
    b.block(-w, w, -d, -d, SEA + 9, 0, "n")
    for y in (8.6, 21.0):
        b.course(-w, w, -d, 0.6, y, 0.3)
    b.crown(-w, w, -d, 0.6, 34.0)
    for k, (y, high) in enumerate(((2.4, 2.4), (10.6, 3.4), (16.2, 2.2), (23.2, 3.6), (29.2, 1.8))):
        for i in range(5):
            if dice(i, k, 41) > 0.16:
                b.front(-7.2 + 3.6 * i, y, 1.3, high, 0.6)
            if dice(i, k, 42) > 0.3:
                b.front(-7.2 + 3.6 * i, y, 1.2, high, -d, -1)
        for i in range(3):
            if y > 20:
                b.side(-11 + 3.8 * i, y, 1.2, high, w, 1)
                b.side(-11 + 3.8 * i, y, 1.2, high, -w, -1)
    # A bay that hangs out over the terrace, where the masters take their tea.
    m.box(5.4, 7.6, 2.0).at(0, 11.2, 1.4).paint("duskStonePale")
    m.loft([[(-1.2, 8.4, 0.6), (1.2, 8.4, 0.6), (1.2, 8.4, 0.9), (-1.2, 8.4, 0.9)], [(-2.7, 11.2, 0.6), (2.7, 11.2, 0.6), (2.7, 11.2, 2.4), (-2.7, 11.2, 2.4)]]).paint("duskStoneShade")
    for x in (-1.7, 0, 1.7):
        b.front(x, 12.4, 1.2, 4.0, 2.4, bars=True)
    m.loft([[(-3.1, 18.8, 0.5), (3.1, 18.8, 0.5), (3.1, 18.8, 2.9), (-3.1, 18.8, 2.9)], [(-1.6, 21.8, 0.5), (1.6, 21.8, 0.5), (1.6, 21.8, 0.7), (-1.6, 21.8, 0.7)]]).paint("duskRoofLight")
    b.spire(-w + 1.6, w - 1.6, -d + 1.6, -1.0, 34.6, 52.0, 0.4, 3.0)
    for x in (-4, 4):
        b.dormer(x, 37.0, -2.2, 1, 1.2)
    for i, (x, z, high) in enumerate(((-w, 0.4, 9.5), (w, 0.4, 11.5), (-w, -d + 0.2, 12.5), (w, -d + 0.2, 9.0))):
        b.hoop(x, z, 0.4, 2.2, 25.0, 28.6, "duskStoneShade", 8)
        b.drum(x, z, 2.2, 28.6, 38.0 + i % 2, 8)
        b.eye(x, z, 2.2, (22 if z > -5 else 157) * (1 if x > 0 else -1), 32.4, 0.8, 2.0)
        b.hat(x, z, 2.2, 38.4 + i % 2, high, 8)
    b.chimney(6.2, 40, -10, 6)
    b.bank(-w, w, 0.6, 1, -0.3, (2.0, 7.5), 1.6, 21)
    b.bank(-w - 1, w + 1, -d, -1, SEA, (4, 13), 10.5, 22)
    b.climb(4, 10, 0.6, 1, 2, 24, 34, 23)
    b.done()
    m.stands(w * 2, d + 2.0, 0, -d / 2 + 0.9)


def portal(m, b):
    """What makes the great door the great door: a porch on four pillars, the school's crest over it, and a lantern as big as a person on each side."""
    # Wide low steps, which one hardly has to lift a foot for.
    for far, up, tone in ((5.4, 0.03, "duskStoneShade"), (4.4, 0.06, "duskTrim"), (3.4, 0.09, "duskStonePale")):
        rim = [(far * math.sin(a), up, 0.4 + far * 0.72 * math.cos(a)) for a in (math.radians(-90 + 20 * i) for i in range(10))]
        for p, q in zip(rim, rim[1:]):
            b.solid.add(tone, [(0, up, 0.4), p, q], (0, 1, 0))
    for side in (-1, 1):
        for x, z in ((2.7, 1.5), (3.15, 0.7)):
            m.box(0.8, 0.7, 0.8).at(side * x, 0, z).paint("duskStoneShade")
            m.cylinder(0.27, 5.4, 8).at(side * x, 0.7, z).paint("duskTrim")
            m.box(0.8, 0.5, 0.8).at(side * x, 6.1, z).paint("duskStonePale")
        # The gable of the porch, with gilt along its edge.
        m.loft([[(side * 3.7, 6.5, z), (side * 3.7, 7.1, z), (0, 11.4, z), (0, 10.6, z)] for z in (0.2, 2.1)]).paint("duskRoof")
        m.loft([[(side * 3.8, 6.5, z), (side * 3.8, 7.2, z), (0, 11.6, z), (0, 10.9, z)] for z in (2.1, 2.3)]).paint("duskGilt")
        m.cone(0.4, 2.2, 6).at(side * 3.5, 7.0, 1.7).paint("duskStonePale")
        # The lantern on its arm.
        x, z, y = side * 4.5, 2.6, 3.3
        m.box(0.16, 0.16, 2.0).at(x, y + 2.35, z - 0.7).paint("inkIndigo")
        m.lathe([(0.2, y - 0.2), (0.62, y), (0.62, y + 0.12)], 6).at(x, 0, z).paint("duskGilt")
        m.lathe([(0.46, y + 0.1), (0.56, y + 1.5)], 6).at(x, 0, z).paint("windowLit").use("lamp")
        m.lathe([(0.74, y + 1.5), (0.3, y + 2.05), (0.06, y + 2.4)], 6).at(x, 0, z).paint("inkIndigo")
        for i in range(6):
            a = math.radians(30 + 60 * i)
            m.box(0.09, 1.45, 0.09).at(x + 0.55 * math.sin(a), y + 0.08, z + 0.55 * math.cos(a)).paint("inkIndigo")
    m.cone(0.3, 1.6, 5).at(0, 11.4, 2.1).paint("duskGilt")
    # The crest: a shield of deep blue, on it a quill that writes the moon.
    for half, out, tone in ((1.45, 2.34, "duskGilt"), (1.2, 2.38, "duskIndigo")):
        k = half / 1.45
        b.solid.add(tone, [(-half, 8.7 + 1.0 * k, out), (half, 8.7 + 1.0 * k, out), (half, 8.7 - 0.3 * k, out), (-half, 8.7 - 0.3 * k, out)], (0, 0, 1))
        b.solid.add(tone, [(-half, 8.7 - 0.3 * k, out), (half, 8.7 - 0.3 * k, out), (0, 8.7 - 1.9 * k, out)], (0, 0, 1))
    for i in range(8):
        a, c = math.radians(20 + 32 * i), math.radians(52 + 32 * i)
        inner = lambda t: (0.25 + 0.32 * math.cos(t), 9.0 + 0.32 * math.sin(t), 2.42)
        outer = lambda t: (0.1 + 0.62 * math.cos(t), 9.0 + 0.62 * math.sin(t), 2.42)
        b.glass.add("candleFire", [outer(a), outer(c), inner(c), inner(a)], (0, 0, 1))
    b.solid.add("chalkWhite", [(-0.75, 7.75, 2.44), (-0.55, 7.7, 2.44), (0.85, 9.4, 2.44), (0.45, 9.45, 2.44)], (0, 0, 1))
    b.solid.add("chalkWhite", [(0.45, 9.45, 2.44), (0.85, 9.4, 2.44), (0.95, 9.7, 2.44)], (0, 0, 1))


def gate(m):
    """The way in: two round towers with a door between them for people twice our size, and behind it the tower with the stairs in it."""
    b, w, d = Part(m, 3), 8.0, 14.0
    b.block(-w, w, -d, -1.2, -0.4, 17.0)
    b.block(-w, w, -d, -d, SEA + 9, 0, "n")
    b.course(-w, w, -d, -1.2, 16.4, 0.4, 0.7)
    b.ridge(-w, w, -d, -1.2, 17.0, 25.0)
    # The gable over the door, with a round window like a wheel.
    b.wall((-4.0, -0.4), (4.0, -0.4), -0.4, 19.0, (0, 1))
    b.solid.add("duskStonePale", [(-4.4, 19.0, -0.4), (4.4, 19.0, -0.4), (0, 26.0, -0.4)], (0, 0, 1))
    for side in (-1, 1):
        b.solid.add("duskRoof", [(side * 4.7, 18.6, 0.1), (side * 4.7, 18.6, -7.0), (0, 26.6, -7.0), (0, 26.6, 0.1)], (side, 0.6, 0))
        for k in range(6):
            m.box(0.9, 1.7, 0.8).at(side * (4.3 - 0.72 * k), 18.7 + 1.2 * k, -0.3).paint(("duskStonePale", "duskTrim")[k % 2])
    for r, out, tone, faces in ((3.0, 0.1, "duskTrim", b.solid), (2.5, 0.16, "windowLit", b.glass)):
        for i in range(12):
            u, v = i / 12 * math.tau, (i + 1) / 12 * math.tau
            if faces is b.glass:
                tone = ("windowLit", "paneRose", "windowLit", "paneTeal")[i % 4]
            faces.add(tone, [(0, 14.6, -0.4 + out), (r * math.sin(u), 14.6 + r * math.cos(u), -0.4 + out), (r * math.sin(v), 14.6 + r * math.cos(v), -0.4 + out)], (0, 0, 1))
    for i in range(8):
        m.box(0.2, 2.6, 0.12).tilt(z=i * 45).at(0, 14.6, -0.2).paint("duskStoneShade")
    # The door: steps of arches going in, two leaves of old oak, and light between them.
    for k, (half, high, z, tone) in enumerate(((3.3, 6.0, 0.0, "duskTrim"), (2.8, 5.6, 0.12, "duskStoneShade"), (2.4, 5.2, 0.24, "duskStonePale"), (2.0, 4.8, 0.34, "post"))):
        top = high + half * 0.9
        b.solid.add(tone, [(-half, -0.1, z), (half, -0.1, z), (half, high, z), (-half, high, z)], (0, 0, 1))
        b.solid.add(tone, [(-half, high, z), (half, high, z), (0, top, z)], (0, 0, 1))
    b.glass.add("windowLit", [(-0.16, 0, 0.4), (0.16, 0, 0.4), (0.16, 6.0, 0.4), (-0.16, 6.0, 0.4)], (0, 0, 1))
    for side in (-1, 1):
        for y in (1.0, 2.6, 4.2):
            b.solid.add("inkIndigo", [(side * 0.3, y, 0.4), (side * 1.9, y, 0.4), (side * 1.9, y + 0.26, 0.4), (side * 0.3, y + 0.26, 0.4)], (0, 0, 1))
        b.solid.add("duskGilt", [(side * 0.5, 2.0, 0.44), (side * 0.8, 2.0, 0.44), (side * 0.8, 2.4, 0.44), (side * 0.5, 2.4, 0.44)], (0, 0, 1))
        x = side * 6.2
        b.drum(x, -0.6, 2.7, -0.4, 21.0 + side, 10)
        for y in (6.0, 13.0):
            b.hoop(x, -0.6, 2.9, 2.9, y, y + 0.5, "duskTrim")
        for a, y in ((0, 2.4), (side * 36, 8.0), (0, 8.4), (side * 36, 15.2), (0, 15.6)):
            b.eye(x, -0.6, 2.66, a, y, 0.9, 2.4)
        b.hat(x, -0.6, 2.7, 21.6 + side, 13.0 + side)
    portal(m, b)
    m.light(0, 3.6, 2.4)
    # The tower with the stairs in it.
    b.block(-5.2, 5.2, -13.6, -4.4, 17, 45.0)
    for y in (29.0, 44.4):
        b.course(-5.2, 5.2, -13.6, -4.4, y, 0.4, 0.6)
    for k in range(4):
        # Windows that climb with the stairs.
        for i in range(3):
            b.front(-3.0 + 3.0 * i, 27.2 + 4.0 * k + 0.9 * i, 1.2, 2.2, -4.4)
        for way in (-1, 1):
            b.side(-9.0 + way * 1.8, 28.0 + 4.0 * k, 1.2, 2.2, way * 5.2, way)
        b.front((-1) ** k * 1.8, 27.6 + 4.0 * k, 1.2, 2.2, -13.6, -1)
    b.spire(-5.2, 5.2, -13.6, -4.4, 45.0, 66.0, 0.9)
    for x in (-5.2, 5.2):
        for z in (-13.6, -4.4):
            m.cone(0.9, 5.0, 6).at(x, 45.0, z).paint("duskStonePale")
    b.dormer(0, 47.5, -4.6, 1, 1.0)
    b.bank(-w - 1, w + 1, -d, -1, SEA, (2, 8), 10.5, 32)
    b.bank(-w, -5.0, 1.0, 1, -0.3, (0.8, 3.0), 1.1, 33)
    b.bank(5.0, w, 1.0, 1, -0.3, (0.8, 3.4), 1.1, 34)
    b.climb(-8.6, -4.6, 1.9, 1, 0.5, 9, 14, 35)
    b.done()
    m.stands(w * 2 + 1.6, d + 1.6, 0, -d / 2 + 0.7)


def east(m):
    """The east range: the school rooms, and two towers that do not agree on how high a tower should be."""
    b, w, d = Part(m, 4), 8.2, 13.0
    b.block(-w, w, -d, 0, -0.4, 14.4)
    b.block(-w, w, -d, -d, SEA + 9, 0, "n")
    b.block(w, w, -d, 0, -4, 0, "e")
    for y in (6.6, 13.8):
        b.course(-w, w, -d, 0, y, 0.3)
    for i in range(4):
        for y, high in ((1.8, 2.8), (8.0, 3.2)):
            b.front(-6.2 + 3.2 * i, y, 1.5, high, bars=y > 5)
            b.front(-6.2 + 3.2 * i, y, 1.4, high, -d, -1)
    for z in (-10, -7, -4):
        b.side(z, 8.0, 1.4, 3.0, w, 1)
        b.side(z, 1.8, 1.4, 2.6, w, 1)
    b.ridge(-w, w, -d, 0, 14.4, 25.0)
    for x in (-4.6, 0.6):
        b.dormer(x, 16.4, -1.4, 1)
        b.dormer(x, 16.4, -d + 1.4, -1)
    b.chimney(-3.6, 19, -8.6, 6.4)
    # The fat one, on the corner over the ink.
    b.drum(w - 0.6, 0.2, 4.2, -0.8, 27.0, 12)
    for y in (6.6, 13.8, 20.6):
        b.hoop(w - 0.6, 0.2, 4.35, 4.35, y, y + 0.5, "duskTrim", 12)
    for a, y in ((-20, 2.2), (30, 3.0), (75, 4.0), (0, 9.0), (50, 9.6), (100, 10.0), (-15, 16.0), (35, 16.4), (85, 16.8), (0, 22.4), (30, 22.4), (60, 22.4), (90, 22.4), (120, 22.4), (-30, 22.4)):
        b.eye(w - 0.6, 0.2, 4.1, a, y, 1.1, 2.4)
    b.hat(w - 0.6, 0.2, 4.2, 27.6, 17.0, 12)
    # And the thin one behind.
    b.drum(w - 1.4, -d + 1.2, 2.5, SEA + 6, 38.0, 10)
    for a, y in ((20, 27.0), (20, 32.6), (110, 22.0), (110, 29.0), (170, 12.0), (170, 20.0), (170, 28.0), (200, 33.0), (90, 34.0), (0, 34.6)):
        b.eye(w - 1.4, -d + 1.2, 2.42, a, y, 0.8, 2.0)
    b.hat(w - 1.4, -d + 1.2, 2.5, 38.6, 15.0)
    b.bank(-w, w - 5, 0, 1, -0.3, (1.0, 4.0), 1.5, 41)
    b.bank(-w - 1, w + 2, -d, -1, SEA, (2, 10), 10.5, 42)
    b.climb(-8, -2, 0, 1, 1, 13, 26, 43)
    b.done()
    m.stands(w * 2 + 3.4, d + 3.4, 1.4, -d / 2 + 1.4)


def library(m):
    """The library, the heart of it: windows from the floor to the eaves, so that nobody reads in the dark."""
    b, w, d = Part(m, 5), 9.6, 14.0
    b.block(-w, w, -d, 0, -0.4, 21.0)
    b.block(-w, w, -d, -d, SEA + 9, 0, "n")
    b.course(-w, w, -d, 0, 3.2, 0.3)
    b.course(-w, w, -d, 0, 20.4, 0.5, 0.8)
    for i in range(3):
        x = -6.2 + 6.2 * i
        b.front(x, 4.6, 3.6, 11.0, bars=True, grown=0.4, tone=("paneAmber", "windowLit", "paneAmber")[i])
        for q, tone in ((-0.9, "paneTeal"), (0.9, "paneRose")):
            b.glass.add(tone, [(x + q - 0.35, 12.0, 0.2), (x + q + 0.35, 12.0, 0.2), (x + q + 0.35, 14.4, 0.2), (x + q - 0.35, 14.4, 0.2)], (0, 0, 1))
        b.front(x, 5.0, 3.0, 9.6, -d, -1, bars=True)
        b.front(x - 1.4, 0.7, 0.9, 1.0)
        b.front(x + 1.4, 0.7, 0.9, 1.0)
    for i in range(4):
        x = -9.3 + 6.2 * i
        b.buttress(x, 0, 18.0, 1, 1.9, 1.4)
        b.buttress(x, -d, 18.0, -1, 1.9, 1.4, foot=-6)
        m.box(1.0, 2.4, 1.0).at(x, 17.6, 1.0).paint("duskStonePale")
        m.cone(0.85, 4.0, 4).turn(45).at(x, 20.0, 1.0).paint("duskTrim")
    b.ridge(-w, w, -d, 0, 21.0, 34.0)
    for x in (-6.2, 0, 6.2):
        b.dormer(x, 23.2, -1.8, 1, 1.15)
        b.dormer(x, 23.2, -d + 1.8, -1, 1.15)
    m.box(3.0, 3.0, 3.0).at(0, 31.4, -d / 2).paint("duskStonePale")
    b.front(0, 32.0, 1.2, 1.2, -d / 2 + 1.5)
    m.cone(2.9, 8.0, 4).turn(45).at(0, 34.4, -d / 2).paint("duskRoof")
    m.cone(0.16, 1.8, 5).at(0, 42.0, -d / 2).paint("duskGilt")
    b.bank(-w, w, 0, 1, -0.3, (0.6, 2.6), 1.5, 51)
    b.bank(-w - 1, w + 1, -d, -1, SEA, (2, 9), 10.5, 52)
    b.climb(-9.6, -5, 0, 1, 1, 19, 34, 53)
    b.climb(6, 9.6, 0, 1, 1, 8, 12, 54)
    b.done()
    m.stands(w * 2, d + 2.0, 0, -d / 2 + 1.0)


def middle(m):
    """A square tower with a gallery under its roof. A bridge comes to it over the terraces."""
    b, w, d = Part(m, 6), 6.6, 13.0
    b.block(-w, w, -d, 0.8, -0.4, 31.0)
    b.block(-w, w, -d, -d, SEA + 9, 0, "n")
    for y in (7.4, 20.4):
        b.course(-w, w, -d, 0.8, y, 0.3)
    for k, (y, high) in enumerate(((2.0, 2.6), (9.2, 3.0), (22.4, 3.2))):
        for x in (-4.2, 0, 4.2):
            b.front(x, y, 1.4, high, 0.8)
            b.front(x, y, 1.3, high, -d, -1)
        for z in (-9.6, -6, -2.4):
            if y > 20:
                b.side(z, y, 1.3, high, w, 1)
                b.side(z, y, 1.3, high, -w, -1)
    # The gallery: all windows, one step out.
    b.course(-w, w, -d, 0.8, 30.4, 0.9, 0.8)
    b.block(-w - 0.7, w + 0.7, -d - 0.7, 1.5, 31.0, 35.4, cell=(2.8, 4.4))
    for i in range(6):
        b.front(-5.75 + 2.3 * i, 32.0, 1.3, 1.7, 1.5)
        b.front(-5.75 + 2.3 * i, 32.0, 1.3, 1.7, -d - 0.7, -1)
        b.side(-11.85 + 2.3 * i, 32.0, 1.3, 1.7, w + 0.7, 1)
        b.side(-11.85 + 2.3 * i, 32.0, 1.3, 1.7, -w - 0.7, -1)
    b.spire(-w - 0.7, w + 0.7, -d - 0.7, 1.5, 35.4, 55.0, 1.0)
    b.dormer(0, 38.4, 0.6, 1, 1.2)
    b.bank(-w, w, 0.8, 1, -0.3, (2.0, 7.0), 1.5, 61)
    b.bank(-w - 1, w + 1, -d, -1, SEA, (3, 12), 10.5, 62)
    b.climb(1, 6.6, 0.8, 1, 2, 18, 22, 63)
    b.done()
    m.stands(w * 2, d + 2.4, 0, -d / 2 + 1.2)


def broken(m):
    """The end of the west range, where the lost wing began: walls that stop, beams with no roof, and ivy that has the keys."""
    b, w, d = Part(m, 7), 8.4, 13.0
    old = ("duskStoneShade", "ruinDark", "duskStone", "ruinStone", "duskStoneShade")
    tops = lambda i: max(2.4, 18.0 - 2.9 * (6 - i) + 3.0 * (dice(i, 71) - 0.4))
    n = 7
    for z, way in ((0, 1), (-d, -1)):
        for i in range(n):
            x0, x1 = -w + 2 * w * i / n, -w + 2 * w * (i + 1) / n
            high = tops(i)
            b.wall((x0, z), (x1, z), -0.4 if way > 0 else SEA + 8, high, (0, way), (2.4, 2.4), old)
            b.wall((x0, z - way * 0.9), (x1, z - way * 0.9), -0.4, high, (0, -way), (2.4, 3.6), old)
            b.solid.add("fenMoss", [(x0, high, z), (x1, high, z), (x1, high, z - way * 0.9), (x0, high, z - way * 0.9)], (0, 1, 0))
            for x, side, other in ((x0, -1, tops(i - 1) if i else -0.4), (x1, 1, tops(i + 1) if i < n - 1 else high)):
                if high > other:
                    b.solid.add("ruinStone", [(x, other, z), (x, other, z - way * 0.9), (x, high, z - way * 0.9), (x, high, z)], (side, 0, 0))
    for i in range(4):
        x = 6.6 - 3.6 * i
        b.front(x, 2.4, 1.7, (6.0, 5.0, 2.8, 1.2)[i], tone="nightDeep" if i else "paneTeal")
        b.front(x, 2.4, 1.7, (6.0, 5.0, 2.8, 1.2)[i], -d, -1, tone="nightDeep")
    # What is left of the roof: rafters.
    for i in range(4):
        x, long, eaves = 7.2 - 2.1 * i, (1.0, 1.0, 0.72, 0.45)[i], (17, 15, 13, 11)[i]
        for side in (-1, 1):
            z0, z1 = -d / 2 + side * d / 2, -d / 2 + side * d / 2 * (1 - long)
            y0, y1 = eaves - 0.6, eaves - 0.6 + 9.0 * long
            m.loft([[(x - 0.22, y, z), (x + 0.22, y, z), (x + 0.22, y + 0.5, z), (x - 0.22, y + 0.5, z)] for y, z in ((y0, z0), (y1, z1))]).paint("crateDark")
    for i in range(9):
        m.rock(0.7 + 0.8 * dice(i, 74), 0.26, 1).scale(1.2, 0.8, 1).turn(i * 50).at(-6 + 13 * dice(i, 75), -0.2, -2 - 9 * dice(i, 76)).paint(("ruinStone", "duskStone", "ruinMoss")[i % 3])
    b.bank(-w, w, 0, 1, -0.3, (0.8, 3.0), 1.4, 71)
    b.bank(-w - 1, w + 1, -d, -1, SEA, (1, 6), 10.5, 72)
    b.climb(-8, 6, 0, 1, 1, 13, 60, 73)
    b.done()
    m.stands(w * 2, d + 1.6, 0, -d / 2 + 0.8)


PARTS = {"hall": hall, "keep": keep, "gate": gate, "east": east, "library": library, "middle": middle, "broken": broken}


@model("dusk-castle", GROUP, len(SHAPE["castle"]))
def castle(m, v):
    """One part of the castle: which, `shape_duskquill.py` says."""
    PARTS[SHAPE["castle"][v]["kind"]](m)


@model("dusk-dome", GROUP)
def dome(m, v):
    """
    The great tower, where the two ranges meet: eight sides of dark stone out of the rock, turrets that hang
    on to it, and the dome of the observatory in green copper, with its shutter open to the south-east.
    """
    b = Part(m, 8)
    n, r, top = 16, 11.2, 48.0
    b.drum(0, 0, r, -0.6, top, n, 4.4, 0.08)
    spots = [(math.sin(i / n * math.tau), math.cos(i / n * math.tau)) for i in range(n + 1)]
    for y in (10.0, 22.0, 34.0):
        b.hoop(0, 0, r - y * 0.017 + 0.35, r - y * 0.017 + 0.35, y, y + 0.7, "duskTrim", n)
    for i in range(0, n, 2):
        # Ribs with a shoulder at each floor.
        x, z = spots[i]
        for y0, y1, out in ((-0.6, 22, 1.5), (22, 40, 0.9)):
            m.loft([[(x * (f + g) + z * w, y, z * (f + g) - x * w) for w, g in ((-0.6, -0.4), (-0.6, out), (0.6, out), (0.6, -0.4))] for y, f in ((y0, r - 0.2), (y1 - 1.6, r - 0.7))] + [[(x * (r - 1.2 + g) + z * w, y1, z * (r - 1.2 + g) - x * w) for w, g in ((-0.5, 0), (-0.5, 0.5), (0.5, 0.5), (0.5, 0))]]).paint(("duskStonePale", "duskStone")[i % 4 // 2])
    for i in range(n):
        a = (i + 0.5) * 360 / n
        for k, (y, high) in enumerate(((3.0, 4.6), (12.6, 6.4), (24.6, 6.4), (36.8, 6.8))):
            if dice(i, k, 81) > 0.2 or k == 3:
                b.eye(0, 0, (r - 0.017 * y) * math.cos(math.pi / n), a, y, 1.6, high, bars=k == 3)
    # Turrets that grow out of its side.
    for a, y0, y1, rad, high in ((78, 17, 37, 2.4, 12), (-32, 27, 52, 2.0, 11), (150, 9, 31, 2.6, 13), (-118, 20, 45, 2.2, 12)):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
        x, z = s * (r + 0.7), c * (r + 0.7)
        b.hoop(x, z, 0.2, rad, y0 - 4.4, y0, ("duskStoneShade", "duskStone"), 8)
        b.drum(x, z, rad, y0, y1, 8)
        for k, y in enumerate((y0 + 3, y0 + 9, y1 - 5)):
            b.eye(x, z, rad - 0.04, a + (k - 1) * 45, y, 0.8, 2.0)
        b.hat(x, z, rad, y1 + 0.6, high, 8)
    solid, glass = b.solid, b.glass
    band = lambda y0, y1, r0, r1, tone: b.hoop(0, 0, r0, r1, y0, y1, tone, n)
    # The gallery under the dome, on corbels.
    band(top - 1.6, top + 0.6, r - 1.0, r + 1.6, "duskStoneShade")
    band(top + 0.6, top + 1.3, r + 1.6, r + 1.7, "duskGilt")
    band(top + 1.3, top + 1.3, r + 1.7, r - 2.0, "duskPathPale")
    for i in range(n):
        x, z = spots[i]
        m.box(0.7, 1.3, 0.7).turn(i * 22.5).at(x * (r + 1.3), top + 1.3, z * (r + 1.3)).paint("duskStonePale")
        if i % 2:
            m.box(0.55, 0.8, 0.55).turn(i * 22.5).at(x * (r + 1.3), top + 2.6, z * (r + 1.3)).paint("windowLit").use("lamp")
    band(top + 1.3, top + 6.6, r - 2.0, r - 2.0, ("duskStonePale", "duskStone"))
    for i in range(n):
        b.eye(0, 0, (r - 2.0) * math.cos(math.pi / n), (i + 0.5) * 360 / n, top + 2.0, 1.5, 2.6)
    band(top + 6.6, top + 7.3, r - 1.6, r - 1.4, "duskGilt")
    base, big = top + 7.3, r - 1.5
    # Sixteen gores of copper in three tones. Two of them stand open towards the south-east.
    rows = [(math.cos(k / 7 * math.pi / 2), math.sin(k / 7 * math.pi / 2)) for k in range(8)]
    for i in range(n):
        (a, bb), (c, d) = spots[i], spots[i + 1]
        is_open = i in (1, 2)
        for k in range(7):
            (r0, y0), (r1, y1) = rows[k], rows[k + 1]
            corner = lambda s, f, y: (s[0] * f * big, base + y * big * 1.12, s[1] * f * big)
            q = [corner((a, bb), r0, y0), corner((c, d), r0, y0), corner((c, d), r1, y1), corner((a, bb), r1, y1)]
            if is_open and 0 < k < 6:
                inner = [corner((a, bb), r0 * 0.86, y0 * 0.9), corner((c, d), r0 * 0.86, y0 * 0.9), corner((c, d), r1 * 0.86, y1 * 0.9), corner((a, bb), r1 * 0.86, y1 * 0.9)]
                (glass if k < 3 else solid).add("windowLit" if k < 3 else "nightDeep", inner, (a + c, y0 * 2, bb + d))
                continue
            tone = ("duskDomeLight" if (dice(i, k, 81) > 0.45 or k > 4) else "duskDome") if i in (0, 1, 2, 3, 4, 15) else ("duskDome" if dice(i, k, 82) > 0.4 else "duskDomeDark")
            solid.add(tone, q if k < 6 else q[:3], (a + c, y0 * 2 + 0.2, bb + d))
        for k in range(6):
            (r0, y0), (r1, y1) = rows[k], rows[k + 1]
            p = lambda f, y, w: (a * f * (big + 0.12) + bb * w, base + y * (big + 0.12) * 1.12, bb * f * (big + 0.12) - a * w)
            solid.add("duskGilt" if i % 4 == 1 or i in (1, 3) else "duskDomeDark", [p(r0, y0, -0.22), p(r0, y0, 0.22), p(r1, y1, 0.15), p(r1, y1, -0.15)], (a, y0 + 0.2, bb))
    tip = base + big * 1.12
    m.cylinder(1.2, 1.4, 8).at(0, tip - 0.5, 0).paint("duskGilt")
    m.ball(0.9).at(0, tip + 1.0, 0).paint("duskGilt")
    m.cone(0.26, 5.0, 5).at(0, tip + 2.4, 0).paint("duskGilt")
    # The telescope: a tube in three draws, brass and dark blue.
    a = math.radians(45)
    s, c, up = math.sin(a), math.cos(a), 0.62
    along = lambda t, x, y: (s * t * math.cos(up) + c * x - s * y * math.sin(up), base + 3.0 + t * math.sin(up) + y * math.cos(up), c * t * math.cos(up) - s * x - c * y * math.sin(up))
    for t0, t1, r0, r1, colour in ((2, 9.6, 1.3, 1.3, "duskIndigo"), (9.6, 10.2, 1.55, 1.55, "duskGilt"), (10.2, 15, 1.05, 1.05, "duskIndigoLight"), (15, 15.7, 1.25, 1.35, "duskGilt")):
        m.loft([[along(t, x, y) for x, y in ring(q, 9)] for t, q in ((t0, r0), (t1, r1))]).paint(colour)
    # Rock all round its foot, highest towards the sea.
    for i in range(n):
        u, v2 = i / n * math.tau, (i + 1) / n * math.tau
        for row in range(3):
            far = lambda j, k: r + (4.4, 3.0, 1.2, -0.4)[k] * (0.7 + 0.6 * dice(j % n, k, 85)) * (0.45 if math.cos(j / n * math.tau) > 0.2 or math.sin(j / n * math.tau) > 0.5 else 2.3)
            sea = lambda j: math.cos(j / n * math.tau) < 0.1 and math.sin(j / n * math.tau) < 0.6
            foot = lambda j: SEA if sea(j) else -0.4
            high = lambda j: 3 + 7 * dice(j % n // 2, 86) * (1 if sea(j) else 0.6)
            y = lambda j, k: foot(j) + (high(j) - foot(j)) * (0, 0.42, 0.5, 1.0)[k]
            q = [(far(j, k) * math.sin(j / n * math.tau), y(j, k), far(j, k) * math.cos(j / n * math.tau)) for j, k in ((i, row), (i + 1, row), (i + 1, row + 1), (i, row + 1))]
            tone = "duskTurfDeep" if row == 1 else ROCK[int(dice(i, row, 87) * 4)]
            solid.add(tone, q[:3], (math.sin((u + v2) / 2), 0.3 + (row == 1), math.cos((u + v2) / 2)))
            solid.add(tone, [q[0], q[2], q[3]], (math.sin((u + v2) / 2), 0.3 + (row == 1), math.cos((u + v2) / 2)))
    b.done()
    m.stands(2 * r + 1.6)


@model("dusk-needle", GROUP)
def needle(m, v):
    """The thin tower on the middle terrace, and the two high bridges that it holds up: north to the hall, west to the square tower."""
    b, r = Part(m, 9), 3.6
    lift = Y["third"] - Y["second"]
    b.drum(0, 0, r, -0.5, 46.0, 10, 4.2, 0.1)
    for y in (9.0, 20.0, 30.0):
        b.hoop(0, 0, r + 0.12, r + 0.12, y, y + 0.5, "duskTrim")
    for i, y in enumerate((3, 7, 11, 24, 27, 31, 34, 38, 41)):
        b.eye(0, 0, r * (1 - 0.1 * y / 46) - 0.02, 20 + i * 47, y, 0.9, 2.2)
        b.eye(0, 0, r * (1 - 0.1 * y / 46) - 0.02, 150 + i * 47, y + 1.4, 0.9, 2.2)
    b.hat(0, 0, r, 46.6, 19.0)
    b.hoop(0, 0, r + 1.0, r + 0.7, -0.5, 2.2, ROCK)
    b.hoop(0, 0, r + 0.7, r - 0.2, 2.2, 3.4, "duskTurfDeep")
    # Both arches come from the front of a range, and meet the tower at the height of its third floor.
    arch(b, (0, -r + 0.5), (0, SHAPE["needle"]["north"]), 15.0 + lift, 1.9, 5.0, 2)
    arch(b, (-r + 0.5, 0), (SHAPE["needle"]["west"], 0), 11.0 + lift, 1.9, 4.6, 1)
    b.climb(-3, 3, r - 0.3, 1, 1, 12, 14, 91)
    b.done()
    m.stands(r * 2 + 1.2)


@model("dusk-seatower", GROUP, sits="water")
def seatower(m, v):
    """A tower on a rock of its own in the sea, with a bridge to the castle. The professor of stars says the light is better there; nobody else has been asked over."""
    b, r = Part(m, 10), 3.4
    top = 13.0
    rows = ((6.4, -2.4), (5.6, 1.6), (4.6, 2.2), (4.7, 7.4), (3.9, 8.0), (4.3, top))
    n = 11
    at = lambda j, k: (rows[k][0] * (0.8 + 0.4 * dice(j % n, k, 95)) * math.sin(j / n * math.tau), rows[k][1], rows[k][0] * (0.8 + 0.4 * dice(j % n, k, 95)) * math.cos(j / n * math.tau))
    for j in range(n):
        a = (j + 0.5) / n * math.tau
        for k in range(len(rows) - 1):
            tone = "duskTurfDeep" if k in (1, 3) else ROCK[int(dice(j, k, 96) * 4)]
            q = [at(j, k), at(j + 1, k), at(j + 1, k + 1), at(j, k + 1)]
            for three in (q[:3], [q[0], q[2], q[3]]):
                b.solid.add(tone, three, (math.sin(a), 0.4, math.cos(a)))
        b.solid.add("duskTurf", [at(j, 5), at(j + 1, 5), (0, top + 0.2, 0)], (0, 1, 0))
    b.drum(0, 0, r, top - 0.4, 41.0, 10)
    b.drum(3.0, 1.6, 1.5, top + 3, 33.0, 8)
    b.hat(3.0, 1.6, 1.5, 33.4, 8.0, 8)
    for y in (22.0, 31.0):
        b.hoop(0, 0, r + 0.1, r + 0.1, y, y + 0.5, "duskTrim")
    for i, y in enumerate((15, 18, 24, 27, 33, 35, 36, 36)):
        b.eye(0, 0, r - 0.1, 160 + i * 61, y, 0.9, 2.2)
        b.eye(0, 0, r - 0.1, -10 + i * 61, y + 1, 0.9, 2.2)
    b.hat(0, 0, r, 41.6, 15.0)
    arch(b, (0, r - 0.4), (0, SHAPE["seatower"]["to"] - SHAPE["seatower"]["z"]), 22.4, 1.6, 5.4, 1, covered=False)
    b.done()
    m.stands(9.6)

"""
What the caverns of Glowering and the cliffs round them are lit by (task 5.143): crystals in every
shape, each face of them a colour of its own so that they are bright without a lamp, and what glows
beside them: moss, threads, caps and veins. Plain helpers for `Faces`; the models are in the scripts
of the places.
"""

import math

from overgrown import Faces, dice


class Hues(dict):
    """A family by its name, or three colours that a cave has mixed for itself."""

    def __missing__(self, key):
        if isinstance(key, str):
            raise KeyError(key)
        return key


#: The families of light: deep, middle and pale. A cave has two or three of them, never all.
FAMILIES = Hues({
    key: tuple("glow" + key.capitalize() + tone for tone in ("Deep", "", "Pale"))
    for key in ("violet", "magenta", "ice", "teal", "lime", "rose", "coral", "amber", "ink", "dawn")
})
#: Where the light on a crystal seems to come from, so that all of them agree.
SUN = (0.42, 0.72, 0.55)


def _cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def _unit(a):
    long = math.sqrt(sum(c * c for c in a)) or 1
    return tuple(c / long for c in a)


def tone(normal, family, k=0.0):
    """Which of the three colours a face has, by the way it looks. `k` sets single faces off from their like."""
    n = _unit(normal)
    share = sum(a * b for a, b in zip(n, SUN)) + k
    colours = FAMILIES[family]
    return colours[2] if share > 0.72 else colours[1] if share > -0.05 else colours[0]


def frame(way):
    """Two directions across a third."""
    way = _unit(way)
    u = _unit(_cross(way, (0, 0, 1) if abs(way[2]) < 0.8 else (1, 0, 0)))
    return way, u, _cross(way, u)


def crystal(faces, at, way, long, thick, family, seed=0, sides=6, tip=0.26, foot=0.86, flat=1.0):
    """One crystal: a prism that widens a little and ends in a point off its middle. `flat` under 1 makes a blade of it."""
    way, u, w = frame(way)
    turn = dice(seed, 1) * math.tau
    size = [0.88 + 0.24 * dice(seed, i, 2) for i in range(sides)]
    spot = lambda t, r, i: tuple(
        at[k] + way[k] * long * t + (u[k] * math.cos(turn + i / sides * math.tau) + w[k] * math.sin(turn + i / sides * math.tau) * flat) * thick * r * size[i % sides]
        for k in range(3)
    )
    ends = [1 - tip * (0.7 + 0.6 * dice(seed, i, 3)) for i in range(sides)]
    ax, az = (dice(seed, 4) - 0.5) * 0.5 * thick, (dice(seed, 5) - 0.5) * 0.5 * thick
    point = tuple(at[k] + way[k] * long + u[k] * ax + w[k] * az * flat for k in range(3))
    for i in range(sides):
        j = (i + 1) % sides
        a = turn + (i + 0.5) / sides * math.tau
        out = tuple(u[k] * math.cos(a) + w[k] * math.sin(a) for k in range(3))
        off = (dice(seed, i, 6) - 0.5) * 0.5
        # A long one is not of one colour from end to end: breaks run across it at a slant, and it is deeper at its foot.
        low, mid = (tuple(at_ + by * dice(seed, q, n) for q in (i, j)) for at_, by, n in ((0.12, 0.16, 7), (0.4, 0.24, 8)))
        levels = [(0, 0, -0.7), (*low, -0.34), (*mid, -0.12), (ends[i], ends[j], 0)] if long > 5 else [(0, 0, 0), (ends[i], ends[j], 0)]
        wide = lambda t, e: foot + (1 - foot) * t / ends[e]
        for (a, b, k), (c, d, _) in zip(levels, levels[1:]):
            faces.add(tone(out, family, off + k), [spot(a, wide(a, i), i), spot(b, wide(b, j), j), spot(d, wide(d, j), j), spot(c, wide(c, i), i)], out)
        up = tuple(o * 0.8 + n * 0.7 for o, n in zip(out, way))
        faces.add(tone(up, family, off + 0.25), [spot(ends[i], 1, i), spot(ends[j], 1, j), point], up)


def cluster(faces, x, y, z, family, seed, count=5, high=2.4, thick=0.4, lean=0.75, spread=0.5, other=None, up=1.0, sides=6):
    """A stand of crystals from one root, the tallest near its middle. `other` is the family of one in four."""
    for i in range(count):
        a, k = i * 2.399 + dice(seed, 11) * 6, dice(seed, i, 12)
        r = spread * math.sqrt(i / max(1, count))
        out = lean * math.sqrt(i / max(1, count)) * (0.6 + 0.8 * k)
        long = high * (1 - 0.62 * (i / count) ** 0.8) * (0.8 + 0.4 * dice(seed, i, 13))
        crystal(
            faces, (x + r * math.sin(a), y - 0.12 * up, z + r * math.cos(a)), (out * math.sin(a), up, out * math.cos(a)), long,
            thick * (0.6 + 0.7 * (1 - i / count)) * (0.8 + 0.4 * k), other if other and i % 4 == 2 else family, seed * 31 + i, sides,
        )


def plate(faces, at, way, wide, family, seed=0, thick=0.12, sides=6):
    """A crystal that grew flat: a thin table of six corners."""
    way, u, w = frame(way)
    turn = dice(seed, 21) * math.tau
    ring = [
        (math.cos(turn + i / sides * math.tau) * (0.8 + 0.35 * dice(seed, i, 22)), math.sin(turn + i / sides * math.tau) * (0.8 + 0.35 * dice(seed, i, 23)))
        for i in range(sides)
    ]
    spot = lambda i, h, s=1.0: tuple(at[k] + (u[k] * ring[i][0] + w[k] * ring[i][1]) * wide * s + way[k] * h for k in range(3))
    colours = FAMILIES[family]
    faces.add(colours[1], [spot(i, thick) for i in range(sides)], way)
    faces.add(colours[2], [spot(i, thick + 0.01, 0.55) for i in range(sides)], way)
    faces.add(colours[0], [spot(i, -thick) for i in range(sides)], tuple(-c for c in way))
    for i in range(sides):
        j = (i + 1) % sides
        out = tuple(spot(i, 0)[k] + spot(j, 0)[k] - 2 * at[k] for k in range(3))
        faces.add(colours[2] if i % 2 else colours[1], [spot(i, thick), spot(j, thick), spot(j, -thick), spot(i, -thick)], out)


def cube(faces, x, y, z, size, family, seed=0):
    """A crystal like a die, sunk in the ground at a slant."""
    a, b = dice(seed, 31) * math.tau, 0.3 + 0.5 * dice(seed, 32)
    way, u, w = frame((math.sin(a) * b, 1, math.cos(a) * b))
    corner = lambda p, q, r: tuple((x, y, z)[k] + (u[k] * p + w[k] * q) * size + way[k] * (r * size + size * 0.55) for k in range(3))
    for n in (way, u, w):
        for s in (-1, 1):
            square = ((-1, -1), (1, -1), (1, 1), (-1, 1))
            spots = [corner(p, q, s) if n is way else corner(s, p, q) if n is u else corner(p, s, q) for p, q in square]
            out = tuple(c * s for c in n)
            faces.add(tone(out, family, -0.5), spots, out)
            # Such crystals grow at their edges first: each side goes down in steps, one frame inside another.
            mid = [sum(p[k] for p in spots) / 4 for k in range(3)]
            colours = FAMILIES[family]
            for step in range(1, 5 if size > 1 else 3):
                share, off = 1 - step * (0.2 if size > 1 else 0.3), (dice(seed, step, 33) - 0.5) * 0.08
                inner = [tuple(mid[k] + (p[k] - mid[k]) * (share + off) + out[k] * 0.012 * step for k in range(3)) for p in spots]
                faces.add(colours[(0, 1, 0, 2)[step - 1] if tone(out, family) != colours[2] else (1, 2, 1, 0)[step - 1]], inner, out)


def cap(faces, x, y, z, high, wide, family, seed=0, sides=8, stalk="glSlateLight"):
    """A mushroom: a bent stalk, and a cap with light in its gills."""
    colours = FAMILIES[family]
    bend = (dice(seed, 41) - 0.5) * high * 0.25, (dice(seed, 42) - 0.5) * high * 0.25
    rows = [(0, 0.16), (0.5, 0.1), (1, 0.12)]
    mid = lambda t: (x + bend[0] * t * t, z + bend[1] * t * t)
    for (t0, r0), (t1, r1) in zip(rows, rows[1:]):
        for i in range(5):
            a, b = i / 5 * math.tau, (i + 1) / 5 * math.tau
            (x0, z0), (x1, z1) = mid(t0), mid(t1)
            p = lambda cx, cz, h, r, t: (cx + math.sin(t) * r * wide, y + h * high, cz + math.cos(t) * r * wide)
            faces.add(stalk, [p(x0, z0, t0, r0, a), p(x0, z0, t0, r0, b), p(x1, z1, t1, r1, b), p(x1, z1, t1, r1, a)], (math.sin((a + b) / 2), 0.1, math.cos((a + b) / 2)))
    cx, cz = mid(1)
    top = y + high
    ring = lambda r, h: [(cx + math.sin(i / sides * math.tau) * r * wide, top + h * wide, cz + math.cos(i / sides * math.tau) * r * wide) for i in range(sides)]
    skin = [ring(1, -0.12), ring(0.78, 0.26), ring(0.36, 0.46)]
    for k, (a, b) in enumerate(zip(skin, skin[1:])):
        for i in range(sides):
            j, t = (i + 1) % sides, (i + 0.5) / sides * math.tau
            out = (math.sin(t), 0.5 + k, math.cos(t))
            faces.add(tone(out, family, (dice(seed, i, 43 + k) - 0.5) * 0.3), [a[i], a[j], b[j], b[i]], out)
    faces.add(colours[2], skin[2], (0, 1, 0))
    under = ring(0.12, 0.0)
    for i in range(sides):
        j = (i + 1) % sides
        faces.add(colours[2] if i % 2 else colours[1], [skin[0][i], skin[0][j], under[j], under[i]], (0, -1, 0))


def threads(faces, x, y, z, wide, long, family, seed=0, count=9):
    """What hangs from a roof: thin threads with a bead of light at the end of each, and one or two on the way."""
    colours = FAMILIES[family]
    for i in range(count):
        a, r = i * 2.399, wide * math.sqrt((i + 0.4) / count)
        px, pz, down = x + r * math.sin(a), z + r * math.cos(a), long * (0.35 + 0.65 * dice(seed, i, 51))
        for ux, uz in ((0.025, 0), (0, 0.025)):
            for s in (-1, 1):
                faces.add(colours[0], [(px - ux, y, pz - uz), (px + ux, y, pz + uz), (px + ux, y - down, pz + uz), (px - ux, y - down, pz - uz)], (uz * s, 0, ux * s))
        for t in (1, 0.45 + 0.3 * dice(seed, i, 52)):
            size, by = 0.085 if t == 1 else 0.055, y - down * t
            for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
                faces.add(colours[2], [(px + sx * size, by, pz), (px, by, pz + sz * size), (px, by + size * 1.5, pz)], (sx, 0.6, sz))
                faces.add(colours[1], [(px + sx * size, by, pz), (px, by, pz + sz * size), (px, by - size * 1.5, pz)], (sx, -0.6, sz))


def tuft(faces, x, y, z, size, family, seed=0, blades=7):
    """Moss or grass that shines at its tips: short blades that lean apart."""
    colours = FAMILIES[family]
    for i in range(blades):
        a, k = i / blades * math.tau + dice(seed, 61) * 3, dice(seed, i, 62)
        lean, high, w = size * (0.35 + 0.5 * k), size * (0.7 + 0.6 * dice(seed, i, 63)), size * 0.13
        dx, dz = math.sin(a), math.cos(a)
        base = [(x + dz * w, y, z - dx * w), (x - dz * w, y, z + dx * w)]
        mid = [(x + dx * lean * 0.4 - dz * w * 0.8, y + high * 0.6, z + dz * lean * 0.4 + dx * w * 0.8), (x + dx * lean * 0.4 + dz * w * 0.8, y + high * 0.6, z + dz * lean * 0.4 - dx * w * 0.8)]
        point = (x + dx * lean, y + high, z + dz * lean)
        for s in (-1, 1):
            faces.add(colours[0], [*base, *mid], (dx * s, 0.3, dz * s))
            faces.add(colours[2 if i % 3 == 0 else 1], [mid[0], mid[1], point], (dx * s, 0.3, dz * s))


def vein(faces, spots, wide, family, toward):
    """A seam of light along some spots of a wall, thick and thin."""
    colours = FAMILIES[family]
    for i, (a, b) in enumerate(zip(spots, spots[1:])):
        d = _unit(tuple(q - p for p, q in zip(a, b)))
        side = _unit(_cross(d, _unit(toward)))
        w0, w1 = (wide * (0.35 + 0.65 * math.sin(math.pi * (k + 0.3) / (len(spots) - 0.4))) for k in (i, i + 1))
        off = lambda p, w: tuple(c + s * w for c, s in zip(p, side))
        faces.add(colours[1 + (i % 3 == 1)], [off(a, w0), off(a, -w0), off(b, -w1), off(b, w1)], toward)


__all__ = ["FAMILIES", "Faces", "cap", "cluster", "crystal", "cube", "dice", "frame", "plate", "threads", "tone", "tuft", "vein"]

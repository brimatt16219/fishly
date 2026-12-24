"""
Shapes that the kits of plants share (task 5.65.1): blades, fronds, limbs and
broad leaves, each a closed solid of few triangles, so that it is seen from
both sides. There are no models in here.
"""

import math

UP = (0.0, 1.0, 0.0)


def polar(r, a, y=0.0):
    """A spot `r` metres out at the angle `a`, in turns of a circle."""
    return (r * math.cos(a * math.tau), y, r * math.sin(a * math.tau))


def limb(m, points, colour, sides=5, use=None):
    """A stem, a root or a branch through (x, y, z, thickness), flat-sided. No thickness makes a point."""
    rings = []
    for i, (x, y, z, r) in enumerate(points):
        ax, ay, az, _ = points[max(0, i - 1)]
        bx, by, bz, _ = points[min(len(points) - 1, i + 1)]
        dx, dy, dz = bx - ax, by - ay, bz - az
        n = math.sqrt(dx * dx + dy * dy + dz * dz) or 1
        dx, dy, dz = dx / n, dy / n, dz / n
        px, pz = (dz, -dx) if math.hypot(dx, dz) > 0.05 else (1, 0)
        k = math.hypot(px, pz) or 1
        px, pz = px / k, pz / k
        qx, qy, qz = dy * pz, dz * px - dx * pz, -dy * px
        rings.append([
            (
                x + r * (px * math.cos(a) + qx * math.sin(a)),
                y + r * qy * math.sin(a),
                z + r * (pz * math.cos(a) + qz * math.sin(a)),
            )
            for a in ((j / sides) * math.tau for j in range(sides))
        ])
    part = m.loft(rings).paint(colour)
    return part.use(use) if use else part


def blade(m, spine, widths, colour, ridge=0.3, use="leaves", side=None):
    """
    A leaf along a spine of (x, y, z), as wide each way as `widths` say, with
    its rib standing over its edges, so that light parts it down the middle.
    A width of nothing makes a point. `side` fixes which way its edges lie.
    """
    rings = []
    for i, ((x, y, z), w) in enumerate(zip(spine, widths)):
        ax, ay, az = spine[max(0, i - 1)]
        bx, by, bz = spine[min(len(spine) - 1, i + 1)]
        dx, dy, dz = bx - ax, by - ay, bz - az
        if side:
            sx, sz = side
        else:
            flat = math.hypot(dx, dz) or 1
            sx, sz = (dz / flat, -dx / flat) if math.hypot(dx, dz) > 1e-6 else (1, 0)
        n = math.sqrt(dx * dx + dy * dy + dz * dz) or 1
        # Up, as the leaf has it: across its spine and its edges.
        ux, uy, uz = (dy * sz) / n, (dz * sx - dx * sz) / n, (-dy * sx) / n
        if uy < 0 or (uy == 0 and dy < 0):
            ux, uy, uz = -ux, -uy, -uz
        lift = max(0.03, w * ridge) if w else 0
        rings.append([
            (x - sx * w, y, z - sz * w),
            (x + ux * lift, y + uy * lift, z + uz * lift),
            (x + sx * w, y, z + sz * w),
        ])
    return m.loft(rings).paint(colour).use(use)


def frond(m, a, length, width, colour, rise=0.6, drop=0.5, base=(0, 0, 0), start=0.08, segments=5, saw=0.0, ridge=0.3, use="leaves", teeth=0):
    """
    An arching leaf that starts at `base`, goes out at the angle `a` (in
    turns), rises by `rise` metres and ends `drop` below that. `saw` cuts its
    edges in, as a fern's are: 0 not at all, 0.5 by half. `teeth` gives it so
    many barbs to a side, for a fern that is large enough to show them.
    """
    bx, by, bz = base
    spine, widths = [], []
    if teeth:
        # Each barb swells to its tip and is cut back at once.
        steps = [0.0] + [t for k in range(teeth) for t in ((k + 0.8) / (teeth + 0.8), (k + 0.98) / (teeth + 0.8))] + [1.0]
    else:
        steps = [i / segments for i in range(segments + 1)]
    for i, t in enumerate(steps):
        r = start + (length - start) * t
        y = by + rise * math.sin(min(1, t * 1.55) * math.pi / 2) - drop * max(0, (t - 0.35) / 0.65) ** 1.6
        x, _, z = polar(r, a)
        spine.append((bx + x, y, bz + z))
        body = math.sin(math.pi * (0.12 + 0.88 * t) ** 0.75)
        widths.append(width * max(0, body) * ((1 - saw) if saw and i % 2 == 0 else 1))
    widths[-1] = 0
    return blade(m, spine, widths, colour, ridge, use)


def plate(m, outline, thick, dome, colour, use="leaves", inner=0.5):
    """
    A broad flat leaf: an outline of (x, z) round its middle, `thick` at its
    edge and `dome` higher in the middle (lower, if negative).
    """
    at = lambda k, y: [(x * k, y, z * k) for x, z in outline]
    return m.loft([at(1, -thick), at(1, 0), at(inner, dome * 0.72), [(0, dome, 0)] * len(outline)]).paint(colour).use(use)


def heart(size, notch=0.35, count=11, long=1.25):
    """The outline of a heart-shaped leaf, its stem at the notch and its tip at +z, round where the stem meets it."""
    out = []
    for i in range(count):
        t = i / count * math.tau
        # From the notch round to the tip and back.
        r = size * (0.62 + 0.38 * math.sin(t / 2) ** 0.8)
        if i == 0:
            r = size * notch
        x, z = r * math.sin(t), -r * math.cos(t)
        out.append((x * 0.95, z * (long if z > 0 else 0.95)))
    return out


def disc(radius, count, uneven=0.0, m=None, turn=0.0):
    """Corners round a circle, each a little in or out where a sketch is given to say by how much."""
    return [
        (r * math.cos(a), r * math.sin(a))
        for r, a in (
            (radius * (1 + (m.between(-uneven, uneven) if m else 0)), (i / count + turn) * math.tau)
            for i in range(count)
        )
    ]


def star(radius, points, cut=0.8, m=None, uneven=0.0, turn=0.0):
    """Corners round a leafy or a pleated edge: every second one drawn in to `cut` of the way."""
    out = []
    for i in range(points * 2):
        r = radius * (cut if i % 2 else 1) * (1 + (m.between(-uneven, uneven) if m else 0))
        a = (i / (points * 2) + turn) * math.tau
        out.append((r * math.cos(a), r * math.sin(a)))
    return out


def fin(m, a, out, high, thick, colour, base=0.0):
    """A buttress root: a wall that leans against a trunk and runs out to nothing on the ground."""
    with m.group() as one:
        m.loft([
            [(base * 0.5, 0, -thick), (base * 0.5, 0, thick), (base * 0.5, high, thick * 0.6), (base * 0.5, high, -thick * 0.6)],
            [(out * 0.45, 0, -thick * 0.8), (out * 0.45, 0, thick * 0.8), (out * 0.45, high * 0.3, thick * 0.4), (out * 0.45, high * 0.3, -thick * 0.4)],
            [(out, 0, -thick * 0.4), (out, 0, thick * 0.4), (out, high * 0.03, thick * 0.3), (out, high * 0.03, -thick * 0.3)],
        ]).paint(colour)
    one.turn(-a * 360)
    return one

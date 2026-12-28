"""
Quarterholm (task 4.7): a round island cut like a cake, with a season of its
own in each quarter: summer to +x +z, autumn to -x +z, winter to -x -z and
spring to +x -z. The four meet in two lines of kerb stones that anybody steps
over, and where the lines cross is a basin under a lid of four stones.

Its outlines are game data in packages/content/src/places/quarterholm.json,
round the place's own middle, and what stands where is in quarterholm.ts
beside it. The first camera looks from +x +z, so whatever is tall stands far
back in its quarter. Boats land on the +z side.
"""

import math

from kit import grow, model
from near_kit import moved, outline, ring, sea_floor, shapes

SHAPE = shapes("quarterholm")
GROUP = "islet-quarterholm"
SAND_TOP = 0.5
LAWN = 0.95
# Each quarter: which way it lies, and its shore, ground and darker ground.
QUARTERS = {
    "summer": (1, 1, "sand", "meadow", "meadowGold"),
    "autumn": (-1, 1, "leafLitterDark", "leafLitter", "crateDark"),
    "winter": (-1, -1, "iceSheet", "snow", "snowShade"),
    "spring": (1, -1, "ivoryWarm", "springTurf", "springPale"),
}


def _halfplane(corners, inside, cross):
    """What of an outline is on one side of a line."""
    out = []
    for a, b in zip(corners, corners[1:] + corners[:1]):
        if inside(a):
            out.append(a)
        if inside(a) != inside(b):
            out.append(cross(a, b))
    return out


def wedge(corners, sx, sz):
    """The part of an outline that lies in one quarter."""
    def cut_x(a, b):
        t = a[0] / (a[0] - b[0])
        return (0.0, a[1] + (b[1] - a[1]) * t)

    def cut_z(a, b):
        t = a[1] / (a[1] - b[1])
        return (a[0] + (b[0] - a[0]) * t, 0.0)

    half = _halfplane(corners, lambda p: p[0] * sx > 1e-9, cut_x)
    return _halfplane(half, lambda p: p[1] * sz > 1e-9, cut_z)


def _hit(corners, x, z, angle):
    """Where a line from a spot inside an outline first meets it."""
    dx, dz = math.sin(angle), math.cos(angle)
    best = None
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        ex, ez = bx - ax, bz - az
        cross = dx * ez - dz * ex
        if abs(cross) < 1e-9:
            continue
        along = ((ax - x) * ez - (az - z) * ex) / cross
        share = ((ax - x) * dz - (az - z) * dx) / cross
        if along > 0 and -1e-6 <= share <= 1 + 1e-6 and (best is None or along > best):
            best = along
    return (x + dx * best, z + dz * best)


def _round_hole(corners, hole, pieces=3):
    """An outline with a hole in it, as a few pieces that meet in lines from the hole outwards."""
    x = sum(p[0] for p in hole) / len(hole)
    z = sum(p[1] for p in hole) / len(hole)
    whole = sorted({round(math.atan2(px - x, pz - z), 4) for px, pz in corners + hole})
    out = []
    step = math.ceil(len(whole) / pieces)
    for i in range(0, len(whole), step):
        angles = whole[i : i + step + 1]
        if i + step >= len(whole):
            angles = whole[i:] + [whole[0]]
        out.append([_hit(corners, x, z, a) for a in angles] + [_hit(hole, x, z, a) for a in reversed(angles)])
    return out


@model("isle-quarterholm", GROUP, sits="water")
def isle_quarterholm(m, v):
    """The shore, a band of its own for each season, and the bottom falling away round it."""
    edge = outline(SHAPE["land"]["sand"])
    for name, (sx, sz, shore, _, _) in QUARTERS.items():
        piece = wedge(edge, sx, sz)
        if name == "winter":
            # An ice shelf: it breaks off straight into deep water.
            m.land(piece, SAND_TOP, -0.35, 0.1).paint(shore)
            m.land(wedge(grow(edge, -1.6), sx, sz), SAND_TOP + 0.05, 0, 0).paint("snowShade")
        else:
            m.land(piece, SAND_TOP, -0.2, 0.0).paint(shore)
            m.land(wedge(grow(edge, 2.2), sx, sz), SAND_TOP - 0.02, -1.1, 0.0).scale(0.955, 1, 0.955).paint(shore)
    sea_floor(m, edge, 1.4)
    # What each shore has washed up.
    for a, r, w, colour in ((0.35, 21.6, 1.4, "lagoonSand"), (0.8, 21.4, 2.0, "lagoonSand"), (1.25, 21.3, 1.6, "lagoonSand"),
                            (1.95, 21.4, 1.5, "ivoryLight"), (2.5, 21.4, 1.9, "blossomLight"), (2.9, 21.2, 1.2, "ivoryLight"),
                            (4.95, 21.4, 1.5, "leafLitter"), (5.4, 21.4, 1.8, "crateDark"), (5.9, 21.3, 1.4, "leafLitter")):
        spot = [(x + math.sin(a) * r, z + math.cos(a) * r) for x, z in ring(w, 9, a, 0.7)]
        m.land(m.uneven(spot, 3, 0.18), SAND_TOP + 0.012, SAND_TOP - 0.1, 0).paint(colour)


@model("isle-quarterholm-green", GROUP, sits="water")
def isle_quarterholm_green(m, v):
    """Four grounds, each with the hole of its pond in it."""
    lawn = outline(SHAPE["land"]["lawn"])
    for name, (sx, sz, _, ground, other) in QUARTERS.items():
        hole = outline(SHAPE["pools"][name])
        for piece in _round_hole(wedge(lawn, sx, sz), hole):
            m.land(piece, LAWN, -0.2, 0.0).paint(ground)
        # Patches of the season's second colour, none of them over a line or a pond.
        for along, across, w, d in ((4.2, 12.6, 2.6, 1.8), (13.6, 3.6, 2.0, 2.2), (6.2, 16.4, 2.4, 1.3),
                                    (16.4, 5.8, 1.4, 2.0), (3.0, 7.6, 1.5, 1.1), (8.0, 3.0, 1.7, 1.2), (14.4, 11.6, 0.9, 1.2)):
            spot = [(sx * along + x, sz * across + z) for x, z in m.uneven([(x * w, z * d) for x, z in ring(1, 9)], 9, 0.16)]
            m.land(spot, LAWN + 0.012, LAWN - 0.1, 0).paint(other)


@model("isle-quarterholm-ponds", GROUP, sits="water")
def isle_quarterholm_ponds(m, v):
    """The beds in bands of depth. The page draws the light on the water."""
    bands = {
        "spring": ("poolFilm", "poolMint", "poolTurquoise", "poolTurquoise", "poolDeep"),
        "summer": ("lagoonSand", "poolFilm", "poolMint", "poolTurquoise", "poolTurquoise"),
        "autumn": ("emberFilm", "emberMid", "kilnBrick", "bogWood", "bogWood"),
        "winter": ("iceBlue", "iceDeep", "iceBlack", "iceBlack"),
    }
    for name, colours in bands.items():
        hole = outline(SHAPE["pools"][name])
        step = 0.4 if name == "winter" else 0.6
        for i, colour in enumerate(colours):
            m.land(grow(hole, 0.03 - i * step), 0.58 + i * 0.012, -0.2, 0).paint(colour)
    # The rims: turf and cress, dry stones, wet leaves. Winter has its ice instead.
    rims = {"spring": ("springTurfDark", "ivoryLight"), "summer": ("rockLight", "ivoryWarm"), "autumn": ("maple", "leafLitterDark")}
    for name, colours in rims.items():
        hole = outline(SHAPE["pools"][name])
        for i, (x, z) in enumerate(hole):
            if i % 2 == 0 or name == "autumn":
                m.rock(m.between(0.2, 0.36)).scale(1.3, 0.5 if name != "summer" else 0.8, 1).turn(i * 40).at(x, 0.84, z).paint(colours[i % 4 // 2])
    ice = outline(SHAPE["ice"])
    hole = outline(SHAPE["pools"]["winter"])
    inner = [min(hole, key=lambda p, q=q: math.hypot(p[0] - q[0], p[1] - q[1])) for q in ice]
    for i in range(len(ice)):
        j = (i + 1) % len(ice)
        corners = [ice[i], ice[j], inner[j], inner[i]]
        colour = "iceBlue" if i % 5 == 2 else "iceSheet"
        lifted = [(x, LAWN + 0.02, z) for x, z in corners]
        low = [(x, LAWN - 0.4, z) for x, z in corners]
        m.loft([low, lifted]).paint(colour)
    for x, z, turn, long in ((-12.2, -7.4, 30, 1.5), (-6.9, -11.6, -50, 1.3), (-11.6, -12.2, 80, 1.2)):
        m.box(long, 0.02, 0.07).turn(turn).at(x, LAWN + 0.02, z).paint("snow")


# --- The lines and where they cross -------------------------------------------------


HILL_TONES = {
    # The cap, the band under it, the face and the foot of it.
    "winter": ("snow", "iceSheet", "iceBlue", "snowShade"),
    "spring": ("springTurf", "springTurfDark", "ivoryLight", "ivoryDark"),
    "autumn": ("leafLitter", "maple", "leafLitterDark", "post"),
}
STEP = 1.8


@model("isle-quarterholm-hills", GROUP, sits="water")
def quarter_hills(m, v):
    """A bank of snow, a knoll of turf and a mound of leaves, each at the far side of its season."""
    for season, hill in SHAPE["hills"].items():
        cap, band, face, foot = HILL_TONES[season]
        edge, top = outline(hill["outline"]), LAWN + hill["rise"]
        m.land(grow(edge, 0.24), LAWN + hill["rise"] * 0.45, -0.2, 0.0).paint(foot)
        m.land(grow(edge, 0.08), top - 0.3, LAWN - 0.1, 0.1).paint(face)
        m.land(edge, top, top - 0.42, 0.0).paint(cap)
        m.land(grow(edge, 0.12), top - 0.12, top - 0.36, 0.0).paint(band)
        cx = sum(x for x, _ in edge) / len(edge)
        cz = sum(z for _, z in edge) / len(edge)
        m.land([(cx + (x - cx) * 0.55, cz + (z - cz) * 0.6) for x, z in edge], top + 0.02, top - 0.1, 0.0).paint(
            {"winter": "iceSheet", "spring": "springPale", "autumn": "mapleOrange"}[season]
        )


@model("quarter-steps", GROUP, variants=3)
def quarter_steps(m, v):
    """Up a hill towards -x: of packed snow, of white stone, of logs."""
    season = ("winter", "spring", "autumn")[v]
    hill = SHAPE["hills"][season]
    long, count = hill["stair"]["length"], round(hill["rise"] / 0.35)
    tones = (("snow", "iceSheet"), ("ivoryLight", "ivory"), ("trunk", "barrel"))[v]
    for i in range(count):
        high = hill["rise"] * (i + 1) / count
        m.box(long / count + 0.01, high, STEP).at(long / 2 - (i + 0.5) * long / count, 0, 0).paint(tones[i % 2])


@model("quarter-lantern", GROUP, variants=3)
def quarter_lantern(m, v):
    """A lamp on each hill, in the colour of its season."""
    m.cylinder(0.22, 0.14, 7, top=0.16).paint(("iceSheet", "ivoryLight", "leafLitterDark")[v])
    m.box(0.12, 2.5, 0.12).paint("post")
    m.box(0.7, 0.1, 0.1).at(0.28, 2.4, 0).paint("post")
    m.lathe([(0.14, 0), (0.28, 0.16), (0.28, 0.4), (0.14, 0.56)], 7).at(0.52, 1.72, 0).paint(("lampSky", "lampRose", "emberGold")[v]).use("lamp")
    m.cylinder(0.17, 0.08, 7).at(0.52, 2.28, 0).paint("brass")
    m.light(0.52, 2.0, 0)
    m.stands(0.5)


@model("quarter-kerb", GROUP, variants=4)
def quarter_kerb(m, v):
    """A length of the line between two seasons, along z: worn stones, half of each season's colour."""
    left, right = (("mapleOrange", "wheat"), ("snow", "maple"), ("springPale", "snowShade"), ("wheat", "springPale"))[v]
    z = -0.75
    for i, long in enumerate((0.42, 0.55, 0.45)):
        m.box(0.5, 0.1, long - 0.06).at(m.between(-0.03, 0.03), 0, z + long / 2).turn(m.between(-3, 3)).paint(
            ("ivoryLight", "ivoryDark", "ivoryCool")[(i + v) % 3])
        z += long
    for side, colour in ((-1, left), (1, right)):
        for k in range(2):
            m.box(0.1, 0.07, m.between(0.14, 0.26)).at(side * 0.29, 0, m.between(-0.55, 0.55)).turn(m.between(-20, 20)).paint(colour)


@model("isle-quarterholm-ring", GROUP)
def quarter_plaza(m, v):
    """The ground round the basin: a ring of paving with a mark for every week of the year."""
    for i, (sx, sz, colour) in enumerate(((1, 1, "wheat"), (-1, 1, "mapleOrange"), (-1, -1, "snowShade"), (1, -1, "springPale"))):
        m.land(wedge(ring(4.7, 40, 0.01), sx, sz), 0.03, -0.1, 0).paint("ivoryCool")
        outer, inner = wedge(ring(4.35, 40, 0.01), sx, sz), None
        m.land(outer, 0.05, -0.1, 0).paint(colour)
        m.land(wedge(ring(3.75, 40, 0.01), sx, sz), 0.07, -0.1, 0).paint("ivoryLight")
    for i in range(52):
        a = (i + 0.5) / 52 * math.tau
        big = i % 13 == 6
        m.box(0.12, 0.03, 0.5 if big else 0.26).turn(math.degrees(a)).at(math.sin(a) * 4.05, 0.045, math.cos(a) * 4.05).paint("clothNavy" if big else "ivoryDark")


@model("odd-basin", GROUP)
def odd_basin(m, v):
    """The basin where the lines cross. Its water is the colour of the hour before dawn, whatever the hour."""
    for i in range(16):
        a, b = i / 16 * math.tau, (i + 1) / 16 * math.tau
        at = lambda angle, r, y: (math.sin(angle) * r, y, math.cos(angle) * r)
        m.loft([[at(a, 2.85, 0), at(b, 2.85, 0), at(b, 2.28, 0), at(a, 2.28, 0)],
                [at(a, 2.72, 0.5), at(b, 2.72, 0.5), at(b, 2.28, 0.5), at(a, 2.28, 0.5)]]).paint(("ivory", "ivoryWarm", "ivoryDark")[i % 3])
    for i, (r, colour) in enumerate(((2.32, "oddDusk"), (1.75, "oddRose"), (1.15, "oddGold"), (0.55, "sparkWhite"))):
        m.land(ring(r, 18), 0.2 + i * 0.012, 0, 0).paint(colour).use("flame" if i > 0 else "solid")


# The four stones of the lid: what each is, what lies on it and what is cut in it.
LIDS = (
    ("springTurf", "blossom", "springTurfDark"),
    ("meadowGold", "sunGold", "coralOrange"),
    ("mapleOrange", "maple", "leafLitterDark"),
    ("snow", "ice", "iceBlue"),
)


# The same grounds before their season is fished: the colour worn out of them.
DULL = ("fenMoss", "rope", "leafLitterDark", "snowShade")


def _slice(r, inset=0.05, count=6):
    corners = [(inset, inset)]
    for i in range(count + 1):
        a = i / count * math.pi / 2
        corners.append((max(inset, math.sin(a) * r), max(inset, math.cos(a) * r)))
    return corners


@model("odd-lid", GROUP, variants=8)
def odd_lid(m, v):
    """
    One quarter of the lid, reaching from the hinge at the rim (its origin)
    to the middle, along -z: spring, summer, autumn, winter. The next four are the same,
    lit from within: the season has been fished.
    """
    season, lit = v % 4, v >= 4
    ground, mark, dark = LIDS[season]
    # Made in the quarter +x +z, then turned so that its rim is at the origin.
    with m.group() as stone:
        m.land(_slice(2.42), 0.0, -0.16, 0).paint("ivoryDark")
        m.land(_slice(2.3, 0.1), 0.03, -0.1, 0).paint(ground if lit else DULL[season]).use("flame" if lit else "solid")
        glow = "flame" if lit else "solid"
        place = lambda along, across: (along, 0.03, across)
        if season == 0:
            for x, z, s in ((1.0, 1.0, 1.0), (0.55, 1.65, 0.6), (1.7, 0.6, 0.6)):
                for i in range(5):
                    a = i / 5 * math.tau
                    m.box(0.2 * s, 0.05, 0.2 * s).turn(math.degrees(a) + 45).at(x + math.sin(a) * 0.24 * s, 0.03, z + math.cos(a) * 0.24 * s).paint(mark).use(glow)
                m.cylinder(0.1 * s, 0.09, 6).at(*place(x, z)).paint("sunGold").use(glow)
        elif season == 1:
            m.cylinder(0.36, 0.08, 10).at(*place(1.0, 1.0)).paint(mark).use(glow)
            for i in range(8):
                a = i / 8 * math.tau
                m.box(0.1, 0.06, 0.26).turn(math.degrees(a)).at(1.0 + math.sin(a) * 0.58, 0.03, 1.0 + math.cos(a) * 0.58).paint(dark).use(glow)
        elif season == 2:
            for x, z, s, turn in ((1.05, 1.0, 1.0, 45), (0.5, 1.7, 0.55, 10), (1.75, 0.5, 0.55, 80)):
                with m.group() as leaf:
                    for angle, long in ((0, 0.5), (55, 0.42), (-55, 0.42), (105, 0.28), (-105, 0.28)):
                        r = math.radians(angle)
                        m.pyramid(0.24, long, 0.06).tilt(x=90).turn(angle).at(math.sin(r) * 0.04, 0.05, math.cos(r) * 0.04).paint(mark).use(glow)
                    m.box(0.06, 0.05, 0.3).at(0, 0.02, -0.2).paint(dark)
                leaf.scale(s).turn(turn).at(x, 0.03, z)
        else:
            for x, z, s in ((1.0, 1.0, 1.0), (0.5, 1.65, 0.5), (1.7, 0.55, 0.5)):
                for i in range(3):
                    m.box(0.09 * s, 0.05, 1.0 * s).turn(i * 60 + 15).at(*place(x, z)).paint("iceDeep" if not lit else "moonlight").use(glow)
                    for side in (-1, 1):
                        r = math.radians(i * 60 + 15)
                        m.box(0.3 * s, 0.05, 0.08 * s).turn(i * 60 + 15).at(x + math.sin(r) * side * 0.32 * s, 0.03, z + math.cos(r) * side * 0.32 * s).paint(dark).use(glow)
    # The middle of its rim is at (1.71, 1.71): that is the hinge.
    stone.turn(-45).at(0, 0, -2.42)


@model("season-vane", GROUP)
def season_vane(m, v):
    """The post the vane turns on. Its four small stones have the colours of the quarters they face."""
    m.cylinder(0.34, 0.2, 8).paint("ivoryDark")
    m.cylinder(0.24, 0.16, 8).at(0, 0.2, 0).paint("ivoryLight")
    m.cylinder(0.08, 1.9, 6).at(0, 0.3, 0).paint("clothNavy")
    m.ball(0.12).at(0, 2.1, 0).paint("brass")
    for sx, sz, colour in ((1, 1, "wheat"), (-1, 1, "maple"), (-1, -1, "ice"), (1, -1, "blossom")):
        m.box(0.18, 0.18, 0.18).turn(45).at(sx * 0.24, 1.55, sz * 0.24).paint(colour)


@model("season-vane-arrow", GROUP, sits="joint")
def season_vane_arrow(m, v):
    """The arrow points along +z, with a hare running on it."""
    m.box(0.07, 0.07, 1.7).at(0, -0.03, 0).paint("brass")
    m.pyramid(0.4, 0.38, 0.08).tilt(x=90).at(0, 0, 0.8).paint("sunGold")
    m.box(0.06, 0.34, 0.36).at(0, -0.17, -0.82).paint("canvasRed")
    # The hare: body, head, ears back, legs out.
    m.ball(0.14).scale(0.6, 0.9, 1.7).at(0, 0.08, -0.1).paint("sunGold")
    m.ball(0.1).scale(0.6, 0.9, 1.1).at(0, 0.24, 0.2).paint("sunGold")
    m.box(0.05, 0.07, 0.3).tilt(x=24).at(0, 0.38, 0.04).paint("sunGold")
    for z, tilt in ((0.2, 60), (0.12, 40), (-0.3, -50), (-0.22, -30)):
        m.box(0.05, 0.26, 0.06).tilt(x=tilt).at(0, 0.02, z).paint("sunGold")


# --- Spring ---------------------------------------------------------------------------


def _limb(m, points, colour):
    """A crooked trunk or branch through points of (x, y, z, radius)."""
    sides = 6
    m.loft([[(x + r * math.cos(i / sides * math.tau), y, z + r * math.sin(i / sides * math.tau)) for i in range(sides)] for x, y, z, r in points]).paint(colour)


@model("spring-cherry", GROUP, variants=3)
def blossom_tree(m, v):
    lean = (0.4, -0.3, 0.15)[v]
    tall = (2.6, 3.2, 2.2)[v]
    _limb(m, [(0, 0, 0, 0.3), (lean * 0.3, tall * 0.4, 0.05, 0.2), (lean, tall, 0, 0.13)], "hairBrown")
    for side in (-1, 1):
        m.box(0.12, 1.2, 0.12).tilt(z=side * 48).at(lean * 0.5, tall * 0.6, 0).paint("hairBrown")
    spots = (
        ((0, 0.2, 0, 1.0), (-1.0, -0.5, 0.2, 0.75), (1.0, -0.35, -0.1, 0.8), (0.2, 0.0, 0.8, 0.7), (-0.2, 0.75, -0.2, 0.65)),
        ((0, 0.3, 0, 1.05), (0.95, -0.2, 0.3, 0.75), (-0.9, -0.3, -0.2, 0.8), (-0.2, 0.2, 0.8, 0.65), (0.3, 1.0, 0, 0.6)),
        ((0, 0.1, 0, 0.9), (0.8, -0.4, 0, 0.66), (-0.8, -0.2, 0.3, 0.68), (0.1, 0.6, 0.1, 0.55)),
    )[v]
    for i, (x, y, z, r) in enumerate(spots):
        m.ball(r).scale(1.15, 0.82, 1.1).turn(i * 50).at(lean + x, tall + y - r * 0.7, z).paint(("blossom", "blossomLight", "blossom", "coralPink", "blossomLight")[i] if i != 3 else "blossomLight").use("leaves")
    # Petals on the grass under it.
    for i in range(7):
        a = i * 0.9 + v
        r = m.between(0.8, 1.9)
        m.box(0.16, 0.02, 0.12).turn(i * 50).at(math.cos(a) * r, 0.01, math.sin(a) * r).paint(("blossom", "blossomLight")[i % 2])


@model("tulips", GROUP, variants=4)
def tulips(m, v):
    """A clump of spring flowers: red, yellow, white, and daffodils."""
    colour = ("coralRed", "coralYellow", "paintWhite", "sunGold")[v]
    for i in range(7):
        a = i / 7 * math.tau
        r = 0.36 if i else 0.0
        x, z, h = math.cos(a) * r, math.sin(a) * r * 0.8, m.between(0.26, 0.42)
        m.box(0.06, h, 0.06).at(x, 0, z).paint("leavesLight").use("leaves")
        m.box(0.2, 0.18, 0.04).tilt(z=26).turn(i * 50).at(x + 0.04, 0, z).paint("leaves").use("leaves")
        if v == 3:
            m.box(0.22, 0.05, 0.22).tilt(x=50).turn(i * 30).at(x, h, z).paint("coralYellow").use("leaves")
            m.box(0.1, 0.1, 0.1).at(x, h, z + 0.07).paint("coralOrange").use("leaves")
        else:
            m.lathe([(0.05, 0), (0.1, 0.07), (0.07, 0.17)], 5).at(x, h, z).paint(colour).use("leaves")


@model("spring-nest", GROUP)
def spring_nest(m, v):
    """A hawthorn no taller than a child, with a nest in its fork and one egg that is not like the others."""
    _limb(m, [(0, 0, 0, 0.16), (0.08, 0.5, 0, 0.12), (0.0, 0.95, 0.05, 0.1)], "hairBrown")
    for side, z in ((-1, -0.1), (1, -0.15), (-1, 0.18), (1, 0.2)):
        m.box(0.08, 0.8, 0.08).tilt(x=20 if z > 0 else -20, z=side * 44).at(0, 0.7, z * 0.3).paint("hairBrown")
    for x, y, z, r in ((-0.6, 0.9, -0.3, 0.4), (0.62, 0.95, -0.35, 0.42), (0.0, 1.25, -0.6, 0.44), (-0.68, 0.7, 0.28, 0.3), (0.7, 0.68, 0.3, 0.3)):
        m.ball(r).scale(1.1, 0.8, 1).at(x, y, z).paint("springPale" if x < 0 else "paintWhite").use("leaves")
    m.lathe([(0.12, 0), (0.33, 0.12), (0.36, 0.25), (0.26, 0.24), (0.2, 0.16)], 9).at(0, 0.92, 0.12).paint("crateDark")
    m.lathe([(0.37, 0), (0.38, 0.06)], 9).at(0, 1.1, 0.12).paint("rope")
    for x, z, colour in ((-0.11, 0.08, "fishBlue"), (0.1, 0.04, "fishBlue"), (0.0, 0.24, "coralOrange")):
        m.ball(0.095).scale(1, 1.25, 1).at(x, 1.06, z).paint(colour)


@model("spring-lamb", GROUP, variants=2)
def spring_lamb(m, v):
    m.ball(0.26, 1).scale(0.9, 0.85, 1.25).at(0, 0.2, 0).paint("paintWhite")
    for x in (-0.12, 0.12):
        for z in (-0.18, 0.18):
            m.box(0.08, 0.26, 0.08).at(x, 0, z).paint("clothGrey")
    head = 0.5 if v == 0 else 0.12
    m.box(0.2, 0.2, 0.24).at(0, head, 0.36).paint("clothGrey")
    m.ball(0.12).at(0, head + 0.1, 0.28).paint("paintWhite")
    for side in (-1, 1):
        m.box(0.14, 0.06, 0.08).tilt(z=-side * 14).at(side * 0.15, head + 0.14, 0.3).paint("clothGrey")
    m.box(0.08, 0.18, 0.08).tilt(x=-30).at(0, 0.36, -0.32).paint("paintWhite")


@model("mud-boot", GROUP, variants=2)
def mud_boot(m, v):
    """The week of mud, and a boot that somebody lost in it. The second version is the sock that was in it, hung out."""
    if v:
        for i, colour in enumerate(("canvasRed", "paintWhite", "canvasRed", "paintWhite")):
            m.box(0.16, 0.1, 0.07).at(0.02, 0.5 - i * 0.1, 0.2).paint(colour)
        m.box(0.16, 0.2, 0.08).at(0.02, 0, 0.2).paint("canvasRed")
        m.box(0.16, 0.09, 0.2).at(0.02, 0, 0.27).paint("canvasRed")
        return
    m.land(m.uneven([(x * 1.2, z * 0.95) for x, z in ring(1, 10)], 3, 0.1), 0.02, -0.1, 0).paint("bogWood")
    m.land([(x * 0.8 + 0.1, z * 0.6) for x, z in ring(1, 9)], 0.032, -0.1, 0).paint("peat")
    for x, z in ((-0.75, 0.35), (-0.5, -0.45), (0.8, -0.25)):
        m.ball(0.12).scale(1.3, 0.5, 1).at(x, 0.0, z).paint("bogWood")
    m.cylinder(0.15, 0.5, 7, top=0.18).tilt(z=9).at(0.1, 0, 0).paint("clothGreen")
    m.cylinder(0.19, 0.07, 7).tilt(z=9).at(0.03, 0.46, 0).paint("canvasRed")
    m.cylinder(0.14, 0.04, 7).tilt(z=9).at(0.02, 0.51, 0).paint("eye")


# --- Summer ----------------------------------------------------------------------------


@model("sunflowers", GROUP, variants=3)
def sunflowers(m, v):
    for x, z, h, turn in (((0, 0, 1.7, 20), (0.45, 0.2, 1.3, 50), (-0.4, 0.15, 1.45, 0)),
                          ((0, 0, 1.5, 40), (0.4, -0.2, 1.8, 10)), ((-0.2, 0, 1.2, 30), (0.3, 0.1, 1.6, 45), (0, 0.4, 0.9, 20)))[v]:
        m.box(0.08, h, 0.08).at(x, 0, z).paint("leaves").use("leaves")
        for side, y in ((-1, 0.4), (1, 0.6)):
            m.box(0.34, 0.05, 0.18).tilt(z=side * 24).turn(turn).at(x + side * 0.15, h * y, z).paint("leavesLight").use("leaves")
        with m.group() as head:
            m.cylinder(0.3, 0.05, 11).tilt(x=68).paint("sunGold").use("leaves")
            m.cylinder(0.16, 0.08, 8).tilt(x=68).at(0, 0.0, 0.03).paint("hairBrown").use("leaves")
        head.turn(turn).at(x, h, z)


@model("summer-wheat", GROUP, variants=3)
def summer_wheat(m, v):
    """A stand of ripe wheat, with poppies in it."""
    for i in range(16):
        x, z = m.between(-0.75, 0.75), m.between(-0.5, 0.5)
        h = m.between(0.6, 0.95)
        m.box(0.07, h, 0.07).tilt(x=m.between(-7, 7), z=m.between(-7, 7)).at(x, 0, z).paint(("wheat", "meadowGold", "sunGold")[i % 3]).use("leaves")
        m.box(0.12, 0.24, 0.12).at(x, h - 0.04, z).paint(("sunGold", "wheat")[i % 2]).use("leaves")
    for i in range(1 + v):
        x, z = m.between(-0.6, 0.6), m.between(0.3, 0.6)
        m.box(0.05, 0.6, 0.05).at(x, 0, z).paint("leaves").use("leaves")
        m.lathe([(0.05, 0), (0.15, 0.09)], 6).at(x, 0.6, z).paint("coralRed").use("leaves")


@model("straw-hive", GROUP, variants=2)
def straw_hive(m, v):
    """A bee skep on a bench of planks. The first has the door that people knock at."""
    for x in (-0.32, 0.32):
        m.box(0.1, 0.42, 0.4).at(x, 0, 0).paint("plankDark")
    m.box(0.96, 0.08, 0.7).at(0, 0.42, 0).paint("plank")
    for i, (r, y) in enumerate(((0.4, 0.5), (0.42, 0.62), (0.4, 0.74), (0.34, 0.86), (0.25, 0.98), (0.13, 1.09))):
        m.cylinder(r, 0.13, 10).at(0, y, 0).paint(("wheat", "woodPale")[i % 2])
    m.box(0.16, 0.13, 0.06).at(0, 0.52, 0.4).paint("eye")
    if v == 0:
        m.box(0.3, 0.05, 0.16).at(0, 0.48, 0.45).paint("coralRed")
    for x, y, z in ((0.5, 1.15, 0.3), (-0.46, 0.95, 0.42), (0.12, 1.42, 0.2)):
        m.box(0.08, 0.07, 0.1).at(x, y, z).paint("sunGold")
        m.box(0.03, 0.08, 0.11).at(x, y, z).paint("eye")


@model("hay-cock", GROUP)
def hay_cock(m, v):
    m.lathe([(0.95, 0), (1.05, 0.35), (0.8, 0.95), (0.35, 1.45), (0.1, 1.65)], 9).paint("wheat")
    m.lathe([(1.07, 0.3), (1.0, 0.5)], 9).paint("meadowGold")
    m.box(0.07, 1.9, 0.07).tilt(z=-24).at(0.75, 0, 0.55).paint("plankDark")
    for x in (-0.12, 0, 0.12):
        m.box(0.04, 0.34, 0.04).tilt(z=-24).at(1.5 + x, 1.7, 0.55).paint("iron")


@model("deck-chair", GROUP)
def deck_chair(m, v):
    """Striped, low, and slept in."""
    for x in (-0.34, 0.34):
        m.box(0.07, 1.25, 0.07).tilt(x=-42).at(x, 0, 0.25).paint("woodPale")
        m.box(0.07, 0.95, 0.07).tilt(x=38).at(x, 0, -0.35).paint("woodPale")
    for i, colour in enumerate(("coralOrange", "paintWhite", "coralOrange", "paintWhite", "coralOrange")):
        m.loft([[(-0.3 + i * 0.12, 0.28, 0.12), (-0.18 + i * 0.12, 0.28, 0.12), (-0.18 + i * 0.12, 0.24, 0.12), (-0.3 + i * 0.12, 0.24, 0.12)],
                [(-0.3 + i * 0.12, 0.3, -0.2), (-0.18 + i * 0.12, 0.3, -0.2), (-0.18 + i * 0.12, 0.25, -0.2), (-0.3 + i * 0.12, 0.25, -0.2)],
                [(-0.3 + i * 0.12, 0.95, -0.62), (-0.18 + i * 0.12, 0.95, -0.62), (-0.18 + i * 0.12, 0.92, -0.67), (-0.3 + i * 0.12, 0.92, -0.67)]]).paint(colour)


@model("summer-tree", GROUP)
def summer_tree(m, v):
    """One broad tree with all its leaves, and shade enough for a whole afternoon."""
    _limb(m, [(0, 0, 0, 0.42), (0.1, 1.2, 0, 0.28), (0, 2.4, 0, 0.2)], "trunk")
    for i, (x, y, z, r) in enumerate(((0, 2.6, 0, 1.5), (1.3, 2.3, 0.3, 1.05), (-1.3, 2.35, -0.2, 1.1), (0.2, 2.3, 1.1, 1.0), (-0.3, 3.5, -0.3, 1.0), (0.7, 3.2, 0.3, 0.9))):
        m.ball(r).scale(1.1, 0.72, 1.05).turn(i * 40).at(x, y - 0.4, z).paint(("leaves", "leavesLight", "leaves", "meadowDark", "leavesLight", "meadow")[i]).use("leaves")


# --- Autumn -----------------------------------------------------------------------------


@model("maple-tree", GROUP, variants=4)
def maple_tree(m, v):
    tall = (2.5, 3.1, 2.1, 2.8)[v]
    lean = (0.25, -0.2, 0.3, 0.1)[v]
    _limb(m, [(0, 0, 0, 0.3), (-lean * 0.4, tall * 0.5, 0, 0.19), (lean, tall, 0, 0.12)], "post")
    for side in (-1, 1):
        m.box(0.12, 1.1, 0.12).tilt(z=side * 42).at(0, tall * 0.62, 0).paint("post")
    mix = (("maple", "mapleOrange", "maple", "mapleGold", "canvasRed"), ("mapleOrange", "mapleGold", "mapleOrange", "maple", "mapleGold"),
           ("mapleGold", "sunGold", "mapleOrange", "mapleGold", "mapleOrange"), ("maple", "canvasRed", "mapleOrange", "maple", "mapleOrange"))[v]
    for i, (x, y, z, r) in enumerate(((0, 0.3, 0, 1.05), (-0.95, -0.35, 0.2, 0.72), (0.95, -0.2, 0.0, 0.78), (0.1, 0.0, 0.8, 0.68), (-0.1, 0.95, -0.2, 0.62))):
        m.ball(r).scale(1.05, 0.9, 1.05).turn(i * 47 + v * 20).at(lean + x, tall + y - r * 0.7, z).paint(mix[i]).use("leaves")
    for i in range(9):
        a, r = i * 0.75 + v, m.between(0.6, 2.0)
        m.box(0.2, 0.025, 0.16).turn(i * 53).at(math.cos(a) * r, 0.01, math.sin(a) * r).paint(mix[i % 5])


@model("leaf-heap", GROUP, variants=2)
def leaf_heap(m, v):
    """Raked together once a day, and never for long."""
    r, h = ((1.05, 0.75), (0.6, 0.42))[v]
    m.lathe([(r, 0), (r * 0.75, h * 0.55), (r * 0.3, h * 0.92), (0.05, h)], 9).paint("mapleOrange")
    for i in range(22):
        a, up = i * 2.4, (i % 8) / 8
        out = r * (1.05 - up * 0.95)
        m.box(0.26, 0.05, 0.2).tilt(x=m.between(-30, 30), z=m.between(-30, 30)).turn(i * 40).at(math.cos(a) * out, h * up * 0.95, math.sin(a) * out).paint(
            ("maple", "mapleGold", "leafLitterDark", "canvasRed")[i % 4])


@model("toadstools", GROUP, variants=2)
def toadstools(m, v):
    """One great toadstool in its spotted hat, with its family. The second version is only the family."""
    if v == 0:
        m.cylinder(0.2, 0.75, 8, top=0.14).paint("ivoryLight")
        m.lathe([(0.16, 0.5), (0.3, 0.46), (0.16, 0.6)], 8).paint("ivory")
        m.lathe([(0.72, 0.66), (0.66, 0.9), (0.4, 1.12), (0.0, 1.2)], 10).paint("canvasRed")
        m.lathe([(0.7, 0.66), (0.16, 0.72)], 10).paint("ivoryLight")
        for a, r, y in ((0.4, 0.58, 0.9), (1.7, 0.52, 0.96), (3.0, 0.56, 0.92), (4.4, 0.56, 0.92), (5.4, 0.3, 1.1), (2.4, 0.18, 1.14)):
            m.box(0.17, 0.08, 0.17).turn(math.degrees(a)).at(math.cos(a) * r, y, math.sin(a) * r).paint("ivoryLight")
    for i, (x, z, h) in enumerate(((0.75, 0.45, 0.3), (-0.7, 0.55, 0.24), (0.95, -0.1, 0.2), (-0.2, 0.85, 0.34))):
        if v:
            x, z = x * 0.6, z * 0.6
        m.cylinder(0.06, h, 6).at(x, 0, z).paint("ivoryLight")
        m.lathe([(0.2, 0), (0.15, 0.1), (0, 0.16)], 8).at(x, h - 0.02, z).paint(("canvasRed", "mapleOrange")[i % 2])


@model("pumpkins", GROUP, variants=2)
def pumpkins(m, v):
    for x, z, r, colour in (((0, 0, 0.42, "mapleOrange"), (0.7, 0.25, 0.3, "coralOrange"), (-0.5, 0.45, 0.24, "mapleGold")), ((0, 0, 0.34, "coralOrange"), (0.5, -0.2, 0.22, "mapleOrange")))[v]:
        for i in range(6):
            a = i / 6 * math.tau
            m.ball(r * 0.62).scale(1, 1.05, 1).at(x + math.cos(a) * r * 0.45, 0, z + math.sin(a) * r * 0.45).paint(colour)
        m.box(0.1, 0.18, 0.1).tilt(z=16).at(x, r * 1.2, z).paint("clothGreen")
    m.box(0.8, 0.04, 0.07).turn(24).at(0.2, 0.01, 0.35).paint("clothGreen")


@model("leaf-barrow", GROUP)
def leaf_barrow(m, v):
    m.loft([[(-0.32, 0.28, -0.4), (0.32, 0.28, -0.4), (0.32, 0.28, 0.4), (-0.32, 0.28, 0.4)],
            [(-0.46, 0.68, -0.55), (0.46, 0.68, -0.55), (0.46, 0.68, 0.6), (-0.46, 0.68, 0.6)]]).paint("canvasBlue")
    m.cylinder(0.2, 0.09, 9).tilt(z=90).at(0.045, 0.2, 0.68).paint("clothGrey")
    for x in (-0.34, 0.34):
        m.box(0.07, 0.07, 1.5).tilt(x=6).at(x, 0.36, -0.55).paint("plankDark")
        m.box(0.08, 0.32, 0.08).at(x, 0, -0.42).paint("plankDark")
    m.lathe([(0.48, 0), (0.34, 0.2), (0.08, 0.34)], 8).at(0, 0.62, 0).paint("mapleOrange")
    for i in range(9):
        m.box(0.22, 0.05, 0.17).turn(i * 44).tilt(z=m.between(-20, 20)).at(math.cos(i * 2.2) * 0.3, 0.68 + (i % 3) * 0.08, math.sin(i * 2.2) * 0.32).paint(("maple", "mapleGold", "canvasRed")[i % 3])


# --- Winter -----------------------------------------------------------------------------


@model("snow-pine", GROUP, variants=3)
def snow_pine(m, v):
    tall = (4.4, 5.4, 3.4)[v]
    m.cylinder(0.2, 0.8, 7).paint("trunk")
    for i in range(4):
        t = i / 4
        r = (1.5 - 1.1 * t) * (0.8 + tall / 22)
        y = 0.5 + (tall - 1.3) * t
        h = tall * 0.36
        m.cone(r, h, 8).turn(i * 20).at(0, y, 0).paint(("pineDark", "pine")[i % 2]).use("leaves")
        m.cone(r * 0.78, h * 0.72, 8).turn(i * 20).at(0, y + h * 0.31, 0).paint("snow").use("leaves")
    m.cone(0.2, 0.4, 6).at(0, tall - 0.35, 0).paint("snow").use("leaves")


@model("snowman", GROUP)
def snowman(m, v):
    """Made by somebody who then went in for supper. One twig is held out to whoever comes by."""
    m.ball(0.58, 1).at(0, -0.12, 0).paint("snow")
    m.ball(0.42, 1).at(0, 0.8, 0).paint("snow")
    m.ball(0.3, 1).at(0, 1.42, 0).paint("snow")
    m.pyramid(0.1, 0.34, 0.1).tilt(x=88).at(0, 1.72, 0.26).paint("coralOrange")
    for x in (-0.1, 0.1):
        m.box(0.07, 0.07, 0.05).at(x, 1.8, 0.25).paint("eye")
    for y in (1.0, 1.2):
        m.box(0.08, 0.08, 0.06).at(0, y, 0.38).paint("eye")
    m.box(0.52, 0.12, 0.5).at(0, 1.45, 0).paint("canvasRed")
    m.box(0.14, 0.4, 0.07).at(0.18, 1.1, 0.34).paint("canvasRed")
    m.cylinder(0.32, 0.05, 9).at(0, 1.96, 0).paint("clothNavy")
    m.cylinder(0.2, 0.32, 9).at(0, 2.0, 0).paint("clothNavy")
    m.box(0.07, 0.75, 0.07).tilt(z=62).at(-0.3, 1.1, 0).paint("hairBrown")
    m.box(0.07, 0.8, 0.07).tilt(x=52, z=-24).at(0.3, 1.0, 0.1).paint("hairBrown")
    for x, y, t in ((0.66, 1.5, -60), (0.66, 1.5, 10)):
        m.box(0.05, 0.2, 0.05).tilt(z=t, x=40).at(x - 0.02, y - 0.02, 0.7).paint("hairBrown")


@model("ice-tent", GROUP)
def ice_tent(m, v):
    """A red shelter against the wind, with its lamp lit all day."""
    for sx, sz, turn in ((0, 0, 0),):
        m.loft([[(-1.15, 0, -0.95), (1.15, 0, -0.95), (1.15, 0, 0.95), (-1.15, 0, 0.95)], [(-0.12, 2.1, -0.2), (0.12, 2.1, -0.2), (0.12, 2.1, 0.0), (-0.12, 2.1, 0.0)]]).paint("canvasRed")
    m.loft([[(-0.48, 0, 0.97), (0.48, 0, 0.97), (0.48, 0, 0.9), (-0.48, 0, 0.9)], [(-0.08, 1.55, 0.33), (0.08, 1.55, 0.33), (0.08, 1.55, 0.2), (-0.08, 1.55, 0.2)]]).paint("windowLit").use("window")
    m.box(0.1, 0.42, 0.1).at(0, 1.95, -0.1).paint("plankDark")
    for i in range(5):
        a = i * 1.35 + 0.5
        m.ball(0.3).scale(1.4, 0.5, 1).at(math.cos(a) * 1.25, -0.06, math.sin(a) * 1.05 - 0.05).paint("snow")
    m.box(0.16, 0.22, 0.16).at(0.62, 0.0, 1.3).paint("lantern").use("lamp")
    m.box(0.2, 0.05, 0.2).at(0.62, 0.22, 1.3).paint("iron")
    m.light(0.62, 0.5, 1.4)


@model("ice-stool", GROUP)
def ice_stool(m, v):
    """What an ice fisher needs: a stool, a saw stuck in the ice, and a crate with yesterday in it."""
    m.cylinder(0.24, 0.08, 8).at(0, 0.4, 0).paint("woodPale")
    for a in (0.4, 2.5, 4.6):
        m.box(0.06, 0.42, 0.06).at(math.cos(a) * 0.15, 0, math.sin(a) * 0.15).paint("plankDark")
    m.box(0.05, 0.9, 0.26).tilt(z=8).at(0.55, 0, -0.3).paint("fishSilver")
    m.box(0.09, 0.2, 0.3).tilt(z=8).at(0.42, 0.88, -0.3).paint("canvasBlue")


@model("sledge", GROUP)
def sledge(m, v):
    for x in (-0.3, 0.3):
        m.box(0.08, 0.12, 1.5).at(x, 0, 0).paint("iron")
        m.box(0.08, 0.34, 0.09).tilt(x=34).at(x, 0.02, 0.72).paint("iron")
        for z in (-0.4, 0.3):
            m.box(0.08, 0.22, 0.08).at(x, 0.1, z).paint("plankDark")
    for x in (-0.24, 0, 0.24):
        m.box(0.2, 0.07, 1.3).at(x, 0.3, -0.05).paint(("canvasRed", "plank", "canvasRed")[int(x * 5) + 1])
    m.box(0.6, 0.02, 0.03).at(0, 0.36, 0.7).paint("rope")


@model("ice-rock", GROUP, variants=3)
def ice_rock(m, v):
    """Ice pushed up in slabs where the shelf meets the land."""
    for i in range((3, 4, 2)[v]):
        a = i * 1.9 + v
        h = m.between(0.7, 1.7)
        m.cylinder(m.between(0.26, 0.42), h, 5, top=0.12).tilt(x=math.sin(a) * 18, z=math.cos(a) * 18).at(math.cos(a) * 0.42, -0.02, math.sin(a) * 0.36).paint(("ice", "iceBlue", "iceSheet", "ice")[i])
    m.ball(0.42).scale(1.5, 0.4, 1.2).at(0, -0.06, 0.2).paint("snow")


@model("ice-floe", GROUP, variants=3, sits="water")
def ice_floe(m, v):
    size = (1.7, 1.2, 2.3)[v]
    edge = m.uneven([(x * size, z * size * 0.75) for x, z in ring(1, 7, v)], 9, 0.22)
    m.land(edge, 0.24, -0.5, -0.1).paint("iceBlue")
    m.land(grow(edge, -0.12), 0.3, 0.1, 0).paint("snow")
    if v == 2:
        m.ball(0.34).scale(1.2, 0.7, 1).at(0.3, 0.2, -0.2).paint("snowShade")


# --- What lies on the water ----------------------------------------------------------------


@model("pond-petals", GROUP, variants=3, sits="water")
def pond_petals(m, v):
    """Drifts on a pond: petals, floating leaves of the summer lily, and red leaves."""
    count = (9, 3, 8)[v]
    for i in range(count):
        a, r = i * 2.4, 0.2 + i * (0.13 if v != 1 else 0.36)
        x, z = math.cos(a) * r, math.sin(a) * r
        if v == 0:
            m.box(0.2, 0.04, 0.16).turn(i * 47).at(x, -0.01, z).paint(("blossom", "blossomLight", "paintWhite")[i % 3])
        elif v == 1:
            size = (0.46, 0.36, 0.3)[i]
            m.land([(x + size * math.cos(k / 8 * math.tau), z + size * math.sin(k / 8 * math.tau)) for k in range(7)] + [(x, z)], 0.03, -0.03, 0).paint(("leaves", "leavesLight", "clothGreen")[i])
            if i == 0:
                for k in range(6):
                    t = k * 60
                    m.box(0.12, 0.2, 0.05).tilt(x=32).turn(t).at(x + math.sin(math.radians(t)) * 0.1, 0.04, z + math.cos(math.radians(t)) * 0.1).paint("coralYellow" if k % 2 else "paintWhite")
        else:
            m.box(0.26, 0.04, 0.2).turn(i * 53).at(x, -0.01, z).paint(("maple", "mapleOrange", "mapleGold")[i % 3])


# --- Who stands there: the gate ------------------------------------------------------------


@model("townsfolk-odd-gate", "townsfolk")
def odd_gate(m, v):
    """The Odd Gate: a garden gate with two fine posts, a wall on neither side, and a knocker with opinions."""
    for side in (-1, 1):
        m.box(0.5, 0.18, 0.5).at(side * 0.98, 0, 0).paint("ivoryDark")
        m.box(0.38, 1.95, 0.38).at(side * 0.98, 0.15, 0).paint("ivoryLight")
        for y in (0.6, 1.25):
            m.box(0.4, 0.06, 0.4).at(side * 0.98, y, 0).paint("ivoryDark")
        m.box(0.54, 0.12, 0.54).at(side * 0.98, 2.06, 0).paint("ivoryDark")
    # What has settled on it from four sides.
    m.ball(0.2).at(-0.98, 2.14, 0).paint("snow")
    m.ball(0.2).scale(1, 0.9, 1).at(0.98, 2.14, 0).paint("springTurf")
    for x, y, z in ((0.92, 2.4, 0.1), (1.1, 2.34, 0.08), (1.0, 2.28, 0.2)):
        m.box(0.09, 0.08, 0.09).at(x, y, z).paint("blossom")
    # Two leaves of old blue boards under an arch of iron.
    for side in (-1, 1):
        for i in range(3):
            x = side * (0.17 + i * 0.25)
            m.box(0.23, 1.72 - i * 0.12, 0.09).at(x, 0.12, 0).paint(("canvasBlue", "roofBlue", "canvasBlue")[i])
        for y in (0.4, 1.12):
            m.box(0.74, 0.08, 0.13).at(side * 0.42, y, 0).paint("clothNavy")
    m.box(0.05, 1.8, 0.11).at(0, 0.12, 0).paint("clothNavy")
    m.box(0.22, 0.16, 0.05).at(0.16, 0.72, 0.09).paint("brass")
    m.box(0.05, 0.08, 0.03).at(0.16, 0.76, 0.12).paint("eye")


@model("townsfolk-odd-gate-head", "townsfolk", sits="joint")
def odd_gate_head(m, v):
    """Its knocker: a round brass face with a ring through its nose, which it has never got used to."""
    m.cylinder(0.33, 0.1, 12).tilt(x=90).at(0, 0.0, 0.08).paint("brass")
    m.cylinder(0.27, 0.05, 12).tilt(x=90).at(0, 0.0, 0.17).paint("sunGold")
    # A ruff of four seasons' leaves round it.
    for i in range(12):
        a = i / 12 * math.tau
        colour = ("snow", "blossom", "leavesLight", "maple")[int(i / 3)]
        m.box(0.17, 0.17, 0.06).turn(0).tilt(z=math.degrees(-a)).at(math.sin(a) * 0.36, math.cos(a) * 0.36 - 0.08, 0.1).paint(colour)
    for x in (-0.12, 0.12):
        m.box(0.13, 0.08, 0.05).at(x, 0.04, 0.22).paint("sparkWhite")
        m.box(0.06, 0.08, 0.05).at(x + 0.015, 0.04, 0.235).paint("eye")
        m.box(0.17, 0.05, 0.05).tilt(z=14 if x > 0 else -14).at(x, 0.15, 0.22).paint("bronzeDark")
    m.box(0.1, 0.14, 0.1).at(0, -0.09, 0.22).paint("brass")
    m.box(0.2, 0.04, 0.04).at(0, -0.17, 0.22).paint("bronzeDark")
    # The ring.
    for i in range(10):
        a = i / 10 * math.tau
        m.box(0.07, 0.07, 0.07).at(math.sin(a) * 0.13, -0.25 + math.cos(a) * 0.13, 0.3).paint("iron")

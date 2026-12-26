"""
The Swallow (task 5.70): a whale with an inn in her, as she lies at the surface to
breathe. Her nose is at +z, as a boat's bow is, and the origin is the sea's surface
under her middle. The page carries her about in pieces, each about its own joint
(apps/client/src/swallow): her body with what the inn has put on her back
(`isle-swallow`), the lower jaw, the tail, an eye with three lids and her breath.
Where a player may stand and where the joints are is game data, in
packages/content/src/places/swallow.json. Her rooms are in place_swallow_insides.py.
"""

import json
import math
import os

from kit import grow, model

_DATA = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "swallow.json",
)
with open(_DATA, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-swallow"
TOP = SHAPE["top"]
SKIN, SKIN_LIGHT, SKIN_DARK, THROAT, GROOVE = "slateViolet", "snowViolet", "inkDark", "snowLilac", "snowViolet"

# Along her: z, half her width, how high her back is, and how low her underside.
BODY = (
    (-16.2, 0.9, 0.9, -0.7), (-14, 1.6, 1.25, -1.2), (-11, 3.0, 1.85, -1.7), (-7.5, 4.6, 2.4, -2.0), (-3, 5.7, 2.56, -2.1), (1, 6.1, 2.58, -2.1),
    (5, 6.1, 2.6, -2.0), (8.4, 5.9, 2.95, -1.8),
)
# Her upper jaw, open: z, half its width, its top, and how high its lip is over the sea.
HEAD = ((8.0, 5.9, 2.9, -0.3), (10, 5.75, 3.55, 0.55), (12.4, 5.2, 4.2, 1.6), (14.6, 4.3, 4.6, 2.45), (16.4, 3.0, 4.6, 3.0), (17.4, 1.5, 4.25, 3.3))


def _dome(z, w, top, low, count=8, power=2.6, foot=5):
    """A ring round her: over the back from one side to the other, and back underneath."""
    out = []
    for i in range(count + 1):
        x = -w * math.cos(math.pi * i / count)
        k = max(0.0, 1 - abs(x / w) ** power) ** (1 / power)
        out.append((x, max(0.0, top * k) if low < 0 else low + (top - low) * k, z))
    for i in range(1, foot):
        x = w * math.cos(math.pi * i / foot)
        out.append((x, low * math.sin(math.pi * i / foot) ** 0.6 if low < 0 else low + 0.35 * math.sin(math.pi * i / foot), z))
    return out


def _side(z, table):
    """Half her width at a place along her."""
    for (z0, w0, *_), (z1, w1, *_) in zip(table, table[1:]):
        if z0 <= z <= z1:
            return w0 + (w1 - w0) * (z - z0) / (z1 - z0)
    return table[-1][1]


def _strip(m, points, high, thick, colour):
    """A band laid along a row of spots (x, y, z), standing on them."""
    for (x0, y0, z0), (x1, y1, z1) in zip(points, points[1:]):
        dx, dz = x1 - x0, z1 - z0
        long = math.hypot(dx, dz) or 1
        nx, nz = -dz / long * thick / 2, dx / long * thick / 2
        m.loft([
            [(x0 - nx, y0, z0 - nz), (x0 + nx, y0, z0 + nz), (x0 + nx, y0 + high, z0 + nz), (x0 - nx, y0 + high, z0 - nz)],
            [(x1 - nx, y1, z1 - nz), (x1 + nx, y1, z1 + nz), (x1 + nx, y1 + high, z1 + nz), (x1 - nx, y1 + high, z1 - nz)],
        ]).paint(colour)


def _barnacles(m, spots, size=0.3):
    for i, (x, y, z) in enumerate(spots):
        r = size * (0.7 + 0.5 * ((i * 7) % 5) / 4)
        m.lathe([(r, -0.1), (r * 0.62, r * 0.8), (r * 0.34, r * 0.72)], 6).tilt(z=-14 * (1 if x > 0 else -1)).at(x, y, z).paint("ivory" if i % 3 else "ivoryLight")


@model("isle-swallow", GROUP, sits="water")
def isle_swallow(m, v):
    m.loft([_dome(*row) for row in BODY]).paint(SKIN)
    m.loft([_dome(*row) for row in HEAD]).paint(SKIN)
    # A darker saddle down the middle of her back, and a paler side along the waterline.
    for s in (-1, 1):
        flank = [(s * (_side(z, BODY) + 0.03), -0.12, z) for z in (-7.5, -3, 1, 5, 8)]
        _strip(m, flank, 0.42, 0.18, SKIN_LIGHT)
        lip = [(s * (w + 0.02), low - 0.1, z) for z, w, _, low in HEAD]
        _strip(m, lip, 0.34, 0.3, THROAT)
    _strip(m, [(-1.5, 3.2, 17.4), (0, 3.25, 17.75), (1.5, 3.2, 17.4)], 0.36, 0.3, THROAT)
    # Bumps on her upper lip, each with its one hair.
    for z, w, top, low in HEAD[1:5]:
        for s in (-1, 1):
            m.ball(0.28, 1).at(s * (w - 0.3), low + 0.55, z + 0.4).paint(SKIN_LIGHT)
    for x, z, y in ((-1.4, 15.8, 4.5), (1.4, 15.8, 4.5), (0, 16.6, 4.5), (-2.6, 14.2, 4.2), (2.6, 14.2, 4.2), (0, 14.4, 4.52)):
        m.ball(0.3, 1).at(x, y - 0.3, z).paint(SKIN_LIGHT)
    # The roof of her mouth, and the warm dark behind the baleen.
    m.loft([[(x * 0.94, y - 0.04, z) for x, y, z in _dome(z, w, low + 0.02, low - 0.05, 6)] for z, w, _, low in HEAD[1:]]).paint("crabRose")
    m.loft([[(-5.4, -1.2, 8.6), (5.4, -1.2, 8.6), (5.2, 0.6, 8.6), (3.4, 2.5, 8.6), (-3.4, 2.5, 8.6), (-5.2, 0.6, 8.6)],
            [(-5.2, -1.2, 9.0), (5.2, -1.2, 9.0), (5.0, 0.6, 9.0), (3.2, 2.4, 9.0), (-3.2, 2.4, 9.0), (-5.0, 0.6, 9.0)]]).paint("crabShellDark")
    m.box(6.6, 1.7, 0.1).at(0, 0.1, 9.04).paint("windowLit").use("lamp")
    m.box(4.2, 0.5, 0.1).at(0, 1.75, 9.04).paint("windowLit").use("lamp")
    # Baleen: the curtain at the back with the light of the porch between its plates, and a fringe down each side.
    for i in range(15):
        x = -4.9 + i * 0.7
        top = 2.55 - abs(x) ** 2 * 0.055
        m.loft([[(x - 0.2, -0.3, 9.5), (x + 0.2, -0.3, 9.5), (x + 0.2, -0.3, 9.62), (x - 0.2, -0.3, 9.62)],
                [(x - 0.27, top, 9.42), (x + 0.27, top, 9.42), (x + 0.27, top, 9.66), (x - 0.27, top, 9.66)]]).paint("boneOld" if i % 2 else "ivoryLight")
    for s in (-1, 1):
        for i in range(9):
            z = 10.3 + i * 0.62
            w = _side(z, HEAD) - 0.35
            low = next(l0 + (l1 - l0) * (z - z0) / (z1 - z0) for (z0, _, _, l0), (z1, _, _, l1) in zip(HEAD, HEAD[1:]) if z0 <= z <= z1)
            long = max(0.6, 1.5 - i * 0.1)
            m.box(0.12, long, 0.46).tilt(z=s * 5).at(s * w, low - long + 0.3, z).paint("boneOld" if i % 2 else "ivoryLight")
    # A lantern hung in the gape, for whoever comes in the dark.
    m.box(0.05, 0.7, 0.05).at(0, 2.6, 13.2).paint("rope")
    m.box(0.5, 0.1, 0.5).at(0, 2.55, 13.2).paint("brass")
    m.box(0.4, 0.5, 0.4).at(0, 2.06, 13.2).paint("lantern").use("lamp")
    m.light(0, 2.1, 13.2)
    # Barnacles where boats do not rub, weed along her sides, and a little garden that settled by itself.
    _barnacles(m, [(-3.6, 3.5, 11.2), (-3.0, 3.75, 11.9), (-4.1, 3.15, 11.7), (3.9, 3.3, 10.8), (-2.2, 2.45, -9.4), (-1.5, 2.3, -10.1), (1.9, 2.4, -9.6), (2.5, 2.05, -10.6), (0.4, 2.05, -11.4)])
    _barnacles(m, [(s * 5.72, 0.75, z) for s in (-1, 1) for z in (-3.2, -4.3, 5.4)], 0.24)
    for s in (-1, 1):
        for i, z in enumerate((-9, -6.4, -5.2, 5.0, 6.6)):
            m.box(0.12, 0.5 + 0.2 * (i % 2), 0.5).at(s * (_side(z, BODY) + 0.05), -0.42, z).paint("weedDark" if i % 2 else "fenMoss")
    # Her flippers, held out flat for whoever comes alongside: the landing stages.
    for x0, z0, x1, z1, y in SHAPE["deck"]:
        s = 1 if x0 + x1 > 0 else -1
        if y <= SHAPE["ledge"]:
            inner, outer = (x0, x1) if s > 0 else (x1, x0)
            blade = [(inner - s * 0.7, z0 + 0.3), (outer, z0 - 0.5), (outer + s * 0.35, z0 + 0.5), (outer + s * 0.3, z1 - 0.8), (outer - s * 0.3, z1 + 0.1), (inner - s * 0.7, z1 + 0.5)]
            m.land(blade if s > 0 else blade[::-1], y - 0.05, -0.5, 0.25).paint(SKIN_LIGHT)
            m.land(grow(blade if s > 0 else blade[::-1], -0.35), y - 0.02, y - 0.3).paint(SKIN)
            for i in range(4):
                m.ball(0.2, 1).at(outer + s * 0.28, y - 0.32, z0 + 0.2 + i * 1.25).paint(THROAT)
            # Planks across it, two posts with rope, and a fender.
            for i in range(4):
                m.box(1.7, 0.1, 0.42).at((x0 + x1) / 2 - s * 0.1, y - 0.06, -0.1 + i * 0.5).paint("plank" if i % 2 else "woodPale")
            for z in (z0 + 0.2, z1 - 0.3):
                m.cylinder(0.12, 0.8, 6).at(outer - s * 0.35, y - 0.1, z).paint("post")
                m.cylinder(0.17, 0.16, 6).at(outer - s * 0.35, y + 0.28, z).paint("rope")
        elif y < TOP:
            # The stair up her side, one plank to a step.
            m.box(x1 - x0 + 0.06, 0.14, z1 - z0).at((x0 + x1) / 2, y - 0.14, (z0 + z1) / 2).paint("woodPale" if round(y * 20) % 2 else "plank")
            m.box(0.08, 0.3, z1 - z0 - 0.3).at(x0 + 0.1 if s < 0 else x1 - 0.1, y - 0.42, (z0 + z1) / 2).paint("plankDark")
    for s in (-1, 1):
        for x, y in ((2.75, 2.45), (4.3, 2.1), (5.8, 1.05)):
            m.box(0.1, 1.0, 0.1).at(s * x, y - 0.1, 1.72).paint("post")
        _strip(m, [(s * 2.75, 3.2, 1.72), (s * 4.3, 2.85, 1.72), (s * 5.8, 1.8, 1.72)], 0.07, 0.07, "rope")
    # ---- What the inn has put on her back. A runner of carpet, from the stairs to the way in.
    m.box(1.7, 0.05, 6.4).at(0, TOP - 0.02, 0.2).paint("canvasRed")
    m.box(1.3, 0.06, 6.0).at(0, TOP - 0.02, 0.2).paint("roofDark")
    m.box(5.0, 0.05, 1.3).at(0, TOP - 0.03, 0.8).paint("canvasRed")
    # The blowhole, with a brass coaming and a lid that stands open against it.
    hx, hz = SHAPE["hatch"]
    m.lathe([(1.35, 0), (1.15, 0.3), (0.9, 0.36), (0.8, 0.1)], 12).at(hx, TOP - 0.1, hz).paint(SKIN_LIGHT)
    m.lathe([(0.86, 0.2), (0.9, 0.46), (0.74, 0.46), (0.7, 0.2)], 12).at(hx, TOP - 0.1, hz).paint("brass")
    m.cylinder(0.72, 0.05, 12).at(hx, TOP + 0.24, hz).paint("windowLit").use("lamp")
    for i in range(3):
        m.box(0.5, 0.05, 0.08).at(hx, TOP + 0.3, hz - 0.36 + i * 0.36).paint("plankDark")
    m.cylinder(0.84, 0.1, 12).tilt(x=74).at(hx, TOP + 0.3, hz + 0.86).paint("brass")
    # A post with the lamp, one with the sign: a bird, in gold, on blue.
    lx, _, lz = SHAPE["lamp"]
    m.cylinder(0.24, 0.14, 7).at(lx, TOP - 0.02, lz).paint("iron")
    m.cylinder(0.09, 2.7, 6).at(lx, TOP, lz).paint("post")
    m.box(0.12, 0.1, 0.8).at(lx, TOP + 2.6, lz + 0.3).paint("post")
    m.pyramid(0.6, 0.24, 0.6).at(lx, TOP + 2.44, lz + 0.55).paint("bronzeDark")
    m.box(0.4, 0.52, 0.4).at(lx, TOP + 1.92, lz + 0.55).paint("lantern").use("lamp")
    m.box(0.5, 0.08, 0.5).at(lx, TOP + 1.86, lz + 0.55).paint("bronzeDark")
    m.light(lx, TOP + 2.2, lz + 0.55)
    sx, _, sz = SHAPE["sign"]
    m.cylinder(0.09, 2.7, 6).at(sx, TOP - 0.05, sz).paint("post")
    m.box(1.5, 0.1, 0.1).at(sx + 0.45, TOP + 2.45, sz).paint("post")
    m.box(1.2, 0.95, 0.09).at(sx + 0.55, TOP + 1.42, sz).paint("paintBlue")
    m.box(1.32, 0.1, 0.13).at(sx + 0.55, TOP + 2.33, sz).paint("sunGold")
    m.box(1.32, 0.1, 0.13).at(sx + 0.55, TOP + 1.36, sz).paint("sunGold")
    for z in (-0.06, 0.06):
        for x, y, w, h in ((0.55, 1.86, 0.5, 0.13), (0.28, 1.98, 0.22, 0.13), (0.12, 2.1, 0.14, 0.12), (0.86, 1.98, 0.2, 0.13), (1.0, 2.1, 0.14, 0.12), (0.55, 1.7, 0.18, 0.16), (0.44, 1.56, 0.08, 0.14), (0.66, 1.56, 0.08, 0.14)):
            m.box(w, h, 0.05).at(sx + x, TOP + y - 0.06, sz + z).paint("sunGold")
    # The bell that calls a boat, and beside the stairs what guests have left out.
    bx, bz = SHAPE["bell"]
    m.cylinder(0.08, 2.0, 6).at(bx, TOP - 0.05, bz).paint("post")
    m.box(0.6, 0.08, 0.08).at(bx - 0.2, TOP + 1.85, bz).paint("post")
    m.lathe([(0.2, 0), (0.17, 0.08), (0.12, 0.24), (0.04, 0.3)], 8).at(bx - 0.4, TOP + 1.5, bz).paint("brass")
    m.box(0.03, 0.4, 0.03).at(bx - 0.4, TOP + 1.15, bz).paint("rope")
    for x, turn, colour in ((-1.5, 24, "canvasRed"), (1.4, -20, "canvasBlue")):
        with m.group() as chair:
            for side in (-0.36, 0.36):
                m.box(0.07, 0.07, 1.3).tilt(x=-34).at(side, 0.4, 0).paint("woodPale")
                m.box(0.07, 0.07, 1.1).tilt(x=38).at(side, 0.38, 0.05).paint("woodPale")
            m.box(0.66, 0.05, 1.1).tilt(x=-34).at(0, 0.42, -0.02).paint(colour)
        chair.turn(turn).at(x, TOP - 0.02, -5.4)
    m.box(0.5, 0.4, 0.5).at(0, TOP - 0.02, -5.0).paint("crate")
    m.cylinder(0.12, 0.2, 7).at(0.05, TOP + 0.38, -5.0).paint("porcelain")
    # A window box, tied on. Something has been nibbling at it from below.
    m.box(0.5, 0.26, 1.9).at(-2.2, TOP - 0.05, -2.6).paint("plankDark")
    for i in range(5):
        m.box(0.06, 0.26, 0.06).at(-2.2 + 0.08 * (i % 2), TOP + 0.2, -3.3 + i * 0.36).paint("leaves")
        m.box(0.2, 0.14, 0.2).turn(i * 31).at(-2.2 + 0.08 * (i % 2), TOP + 0.42, -3.3 + i * 0.36).paint(("coralRed", "coralYellow", "blossom")[i % 3])


@model("swallow-jaw", GROUP, sits="joint")
def swallow_jaw(m, v):
    """Her lower jaw about its hinge, open as she lies: a scoop with its lip just over the sea, grooved below."""
    rows = ((-1.4, 5.7, -0.5, -2.9), (1.4, 5.65, -0.5, -3.1), (4, 5.1, -0.55, -3.0), (6.2, 4.2, -0.6, -2.7), (8, 2.9, -0.68, -2.2), (9.1, 1.4, -0.75, -1.7))
    hull = []
    for z, w, lip, low in rows:
        ring = [(-w, lip, z), (w, lip, z)]
        for i in range(1, 6):
            a = math.pi * i / 6
            ring.append((w * math.cos(a), lip + (low - lip) * math.sin(a) ** 0.7, z))
        hull.append(ring)
    m.loft(hull).paint(THROAT)
    # The lip all round, and the water shut in behind it is hers: a tongue lies under it.
    rim = [(-w, lip - 0.12, z) for z, w, lip, _ in rows] + [(w, lip - 0.12, z) for z, w, lip, _ in rows[::-1]]
    _strip(m, rim, 0.34, 0.42, SKIN_LIGHT)
    m.loft([[(-w * 0.86, lip - 0.02, z), (w * 0.86, lip - 0.02, z), (w * 0.86, lip + 0.05, z), (-w * 0.86, lip + 0.05, z)] for z, w, lip, _ in rows]).paint("crabRose")
    m.loft([[(-w * 0.42, lip, z), (w * 0.42, lip, z), (w * 0.3, lip + 0.16, z), (-w * 0.3, lip + 0.16, z)] for z, w, lip, _ in rows[:4]]).paint("crabShell")
    for s in (-1, 1):
        for k, share in enumerate((0.98, 0.8)):
            groove = [(s * w * share, lip - 0.4 - k * 0.55, z) for z, w, lip, _ in rows]
            _strip(m, groove, 0.12, 0.1, GROOVE)


@model("swallow-fluke", GROUP, sits="joint")
def swallow_fluke(m, v):
    """Her tail about where it joins her: a stem that comes up out of the sea, and two flukes."""
    stem = ((0.6, 0, 0.9, 0.55), (-1.4, 0.5, 0.62, 0.42), (-2.6, 1.5, 0.45, 0.3))
    m.loft([[(-w, y - h, z), (w, y - h, z), (w * 0.8, y + h, z), (-w * 0.8, y + h, z)] for z, y, w, h in stem]).paint(SKIN)
    for s in (-1, 1):
        blade = ((0, 1.35, -1.9, -3.4), (1.6, 2.0, -2.6, -4.3), (3.2, 2.5, -3.6, -4.7), (4.4, 2.6, -4.6, -4.75))
        m.loft([[(s * x, y - 0.12, a), (s * x, y + 0.12, a), (s * x, y + 0.12, b), (s * x, y - 0.12, b)] for x, y, a, b in blade]).paint(SKIN)
        m.loft([[(s * x, y + 0.1, a - 0.35), (s * x, y + 0.17, a - 0.35), (s * x, y + 0.17, b + 0.1), (s * x, y + 0.1, b + 0.1)] for x, y, a, b in blade[:3]]).paint(SKIN_LIGHT)
        m.ball(0.2, 1).at(s * 4.2, 2.5, -4.6).paint("ivoryLight")
    # A ribbon somebody has tied on. So that she can be told from the others.
    m.box(1.15, 0.2, 0.2).tilt(x=40).at(0, 0.72, -1.75).paint("coralRed")
    for s in (-1, 1):
        m.pyramid(0.5, 0.5, 0.2).tilt(z=s * 78).at(s * 0.1, 1.42, -1.9).paint("coralRed")


@model("swallow-eye", GROUP, variants=3, sits="joint")
def swallow_eye(m, v):
    """One of her eyes about its middle, looking to +x: open, half shut and shut. Turned round for the other side."""
    with m.group() as eye:
        m.ball(0.78, 2).scale(0.55, 1, 1.15).at(0.1, -0.78, 0).paint(SKIN_LIGHT)
        if v < 2:
            m.ball(0.56, 2).scale(0.6, 1, 1.05).at(0.3, -0.56, 0).paint("porcelain")
            m.ball(0.38, 2).scale(0.5, 1, 1).at(0.52, -0.4, 0.04).paint("eye")
            m.box(0.08, 0.17, 0.17).at(0.72, 0.06, -0.1).paint("sparkWhite")
            m.box(0.08, 0.09, 0.09).at(0.7, -0.16, 0.14).paint("sparkWhite")
        lid = {0: 0.62, 1: 0.05, 2: -1.0}[v]
        if v < 2:
            m.ball(0.62, 2).cut_below(0.62 + lid).scale(0.72, 1, 1.12).at(0.28, -0.6, 0).paint(SKIN)
        else:
            m.ball(0.62, 2).scale(0.72, 1, 1.12).at(0.28, -0.62, 0).paint(SKIN)
            for i in range(5):
                z = -0.44 + i * 0.22
                m.box(0.1, 0.09, 0.24).at(0.74 - abs(z) * 0.4, -0.14 + abs(z) * 0.4, z).paint(SKIN_DARK)
        # A brow, which makes her kind.
        _strip(m, [(0.42, 0.62 if v == 0 else 0.5, -0.62), (0.5, 0.86 if v == 0 else 0.66, 0), (0.42, 0.66 if v == 0 else 0.5, 0.66)], 0.14, 0.24, SKIN_DARK)
    eye.scale(1.35)


@model("swallow-breath", GROUP, variants=4, sits="joint")
def swallow_breath(m, v):
    """Her breath about the blowhole, as it goes up, opens, and comes apart. Four drawings, one after the other."""
    puffs = (
        ((0, 0.3, 0.45, 0), (0, 1.1, 0.5, 1), (0.1, 2.0, 0.42, 0)),
        ((0, 0.8, 0.4, 0), (0, 1.9, 0.6, 1), (-0.5, 3.1, 0.7, 0), (0.6, 3.4, 0.75, 1), (0, 4.1, 0.6, 0)),
        ((0, 2.0, 0.36, 1), (-0.9, 3.4, 0.6, 0), (0.95, 3.7, 0.62, 1), (0, 4.5, 0.8, 0), (-1.5, 4.5, 0.42, 1), (1.6, 4.7, 0.4, 0)),
        ((-1.5, 4.0, 0.34, 1), (1.5, 4.3, 0.36, 0), (0.1, 5.3, 0.46, 1), (-0.8, 5.5, 0.3, 0), (2.1, 5.1, 0.24, 1)),
    )[v]
    for x, y, r, k in puffs:
        m.ball(r, 1).turn(x * 40).at(x, y - r, 0.2 * k).paint("cloudBlue" if k else "cloudWhite")

"""
The Dawdler (task 4.4): a hermit crab as big as a house that wades round the
sea with a garden on its shell.

It is no island: nothing here stands still. The page carries it along
(apps/client/src/dawdler) in pieces, each about its own joint, so that it can
walk in a few poses: the shell with the garden (`isle-dawdler`), the head, two
eyes, two claws and four legs. Its nose is at +z, as a boat's bow is, and the
origin of the shell is the sea's surface under its middle. Where a player may
stand, the pond and the joints are game data, in
packages/content/src/places/dawdler.json.
"""

import json
import math
import os

from kit import grow, model
from rods import grip, ring_on, rod, shaft

_DATA = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "dawdler.json",
)
with open(_DATA, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-dawdler"
TOP = SHAPE["top"]
SHELL = ("ivoryLight", "coralLavender", "ivoryWarm", "clothPurple")


def _ring(x, y, z, wide, deep, sides=16, wobble=None):
    return [
        (
            x + wide * math.cos((k + 0.5) / sides * math.tau) * (wobble[k] if wobble else 1),
            y,
            z + deep * math.sin((k + 0.5) / sides * math.tau) * (wobble[k] if wobble else 1),
        )
        for k in range(sides)
    ]


@model("isle-dawdler", GROUP, sits="water")
def isle_dawdler(m, v):
    wobble = [m.between(0.97, 1.03) for _ in range(16)]
    # The great whorl it lives in, in bands as a shell grows: each a little proud of the last.
    girths = (
        (-1.6, 4.7, 5.4), (-0.5, 5.4, 6.2), (0.5, 5.7, 6.6), (1.3, 5.25, 6.35), (2.0, 4.5, 5.85), (2.6, 3.7, 5.2), (2.94, 3.15, 4.5),
    )
    colours = ("clothPurple", "coralLavender", "ivoryLight", "coralLavender", "ivoryWarm", "coralLavender")
    for i, ((y0, w0, d0), (y1, w1, d1)) in enumerate(zip(girths, girths[1:])):
        m.loft([_ring(0, y0, -1.6, w0, d0, 16, wobble), _ring(0, y1, -1.6, w1 + 0.06, d1 + 0.06, 16, wobble)]).paint(colours[i])
    # Ribs that run down over the bands, as on a cockle.
    for k in range(16):
        a = (k + 0.5) / 16 * math.tau
        if abs(math.cos(a)) > 0.86 or math.sin(a) > 0.62:
            continue
        m.loft(
            [
                [(math.cos(a + s) * (w + 0.12), y, -1.6 + math.sin(a + s) * (d + 0.12)) for s, y, w, d in (
                    (-0.045, y, w, d), (0.045, y, w, d), (0.045, y, w - 0.4, d - 0.4), (-0.045, y, w - 0.4, d - 0.4))]
                for y, w, d in girths[1:6]
            ]
        ).paint("ivoryLight")
    # The spire behind, coil on coil, leaning back, to a point.
    coils = (
        (2.2, -6.0, 3.6, "coralLavender"), (3.5, -6.5, 3.25, "ivoryLight"), (4.6, -7.05, 2.7, "clothPurple"),
        (5.6, -7.6, 2.15, "ivoryWarm"), (6.5, -8.15, 1.6, "coralLavender"), (7.3, -8.7, 1.05, "ivoryLight"), (8.0, -9.2, 0.55, "clothPurple"),
    )
    for i, (y, z, r, colour) in enumerate(coils):
        high = (coils[i + 1][0] if i + 1 < len(coils) else 8.5) + 0.12
        with m.group() as coil:
            m.lathe([(r * 0.86, 0), (r * 1.04, (high - y) * 0.42), (r * 0.8, high - y)], 14).paint(colour)
            # A line of beads round each coil, where it was mended as it grew.
            if r > 1:
                for k in range(0, 14, 2):
                    a = (k + 0.5) / 14 * math.tau
                    m.box(0.26, 0.2, 0.26).turn(-math.degrees(a)).at(
                        math.cos(a) * r * 1.0, (high - y) * 0.34, math.sin(a) * r * 1.0
                    ).paint("sunGold" if colour == "clothPurple" else "coralPink")
        coil.at(0.05 * i, y, z).tilt(x=-24).turn(i * 9)
    # Moss coming down from the garden, barnacles and weed at the waterline.
    for k in range(18):
        a = m.between(0, math.tau)
        w, d = 5.6, 6.5
        if abs(math.cos(a)) > 0.88:
            continue
        m.lathe([(0.3, 0), (0.17, 0.26), (0.09, 0.24)], 6).tilt(z=-math.cos(a) * 70, x=math.sin(a) * 70).at(
            math.cos(a) * w, m.between(0.1, 0.7), -1.6 + math.sin(a) * d
        ).paint(m.pick(("ivory", "ivoryLight")))
    for k in range(24):
        a = (k + m.between(0.1, 0.9)) / 24 * math.tau
        if abs(math.cos(a)) > 0.9:
            continue
        m.box(0.26, m.between(0.5, 1.0), 0.14).turn(90 - math.degrees(a)).at(
            math.cos(a) * 5.68, -0.35, -1.6 + math.sin(a) * 6.6
        ).paint(m.pick(("fenMoss", "leaves", "grassDark")))
    # ---- The garden: turf over the top, and stones round its edge.
    lawn = m.uneven([(-2.7, 2.9), (2.7, 2.9), (3.3, 1.6), (3.25, -1.6), (2.9, -3.6), (1.6, -4.7), (-1.7, -4.7), (-3.0, -3.6), (-3.3, -1.6), (-3.3, 1.6)], 1.6, 0.1)
    m.land(grow(lawn, 0.22), TOP - 0.06, 2.3, 0.55).paint("fenMoss")
    m.land(lawn, TOP, 2.7, 0.12).paint("grass")
    for patch in ([(-2.3, 0.2), (-0.9, -0.5), (0.3, 0.1), (-0.4, 1.2), (-1.8, 1.3)], [(0.7, 0.9), (2.0, 0.4), (2.4, 1.4), (1.2, 1.7)]):
        m.land(patch, TOP + 0.02, TOP - 0.1).paint("palmLeaf")
    # A path of flat stones from one stair to the other.
    for i in range(7):
        m.cylinder(0.3, 0.05, 7).scale(1.1, 1, 0.8).turn(i * 41).at(-2.1 + i * 0.7, TOP - 0.01, 0.3 + 0.16 * math.sin(i * 2.1)).paint("ivoryCool")
    # The pond, with a rim of pebbles. The page draws the light on its water.
    pond = [tuple(c) for c in SHAPE["pond"]]
    m.land(grow(pond, 0.3), TOP + 0.1, TOP - 0.2, 0.06).paint("ivoryShade")
    m.land(grow(pond, 0.02), TOP + 0.115, TOP - 0.2).paint("poolMint")
    m.land(grow(pond, -0.28), TOP + 0.125, TOP - 0.2).paint("poolTurquoise")
    m.land(grow(pond, -0.7), TOP + 0.135, TOP - 0.2).paint("poolDeep")
    for i, (x, z) in enumerate(grow(pond, 0.24)):
        m.rock(0.27).turn(i * 50).at(x, TOP + 0.02, z).paint(m.pick(("ivoryCool", "rockLight", "ivoryWarm")))
    for x, z, r in ((-0.95, -2.7, 0.24), (-0.6, -3.05, 0.17), (1.05, -2.6, 0.2)):
        m.cylinder(r, 0.03, 7).at(x, TOP + 0.14, z).paint("palmLeaf")
    m.pyramid(0.2, 0.18, 0.2).at(-0.95, TOP + 0.17, -2.7).paint("blossom")
    # The stairs up its flanks, of flat scallop shells laid like slates, and a ledge at the foot of each.
    for x0, z0, x1, z1, y in SHAPE["deck"]:
        if y >= TOP:
            continue
        wide, deep = x1 - x0, z1 - z0
        x, z = (x0 + x1) / 2, (z0 + z1) / 2
        if y > SHAPE["ledge"] + 0.01:
            m.box(wide + 0.12, 0.5, deep + 0.3).at(x, y - 0.5, z).paint("ivoryShade")
            m.box(wide + 0.02, 0.09, deep + 0.36).at(x, y - 0.08, z).paint("ivoryLight" if round(y * 10) % 8 else "coralPink")
        else:
            side = 1 if x > 0 else -1
            ledge = [(x0 - 0.1 * side, z0 - 0.35), (x1 + 0.1, z0 - 0.2), (x1 + 0.12, z1 + 0.2), (x0 - 0.1 * side, z1 + 0.35)] if side > 0 else [
                (x1 + 0.1, z0 - 0.35), (x1 + 0.1, z1 + 0.35), (x0 - 0.12, z1 + 0.2), (x0 - 0.1, z0 - 0.2)]
            m.land(ledge, y, -0.8, 0.3).paint("ivoryWarm")
            m.land(grow(ledge, -0.28), y + 0.03, y - 0.1).paint("ivoryLight")
            # Two mooring posts, with a turn of rope on each.
            for zz in (z0 - 0.1, z1 + 0.1):
                m.cylinder(0.12, 0.85, 6).at(side * 6.95, y - 0.1, zz).paint("post")
                m.cylinder(0.16, 0.16, 6).at(side * 6.95, y + 0.3, zz).paint("rope")
    # ---- What grows on it, and what somebody has carried up.
    # A crooked little tree at the back, with red fruit and the lamp in it.
    for (x0, y0, z0, r0), (x1, y1, z1, r1) in zip(
        ((-2.35, 2.8, -3.6, 0.24), (-2.6, 3.9, -3.7, 0.18), (-2.1, 4.8, -3.8, 0.14)),
        ((-2.6, 3.9, -3.7, 0.18), (-2.1, 4.8, -3.8, 0.14), (-1.3, 5.3, -3.7, 0.1)),
    ):
        m.loft([[(x0 + r0 * math.cos(k / 6 * math.tau), y0, z0 + r0 * math.sin(k / 6 * math.tau)) for k in range(6)],
                [(x1 + r1 * math.cos(k / 6 * math.tau), y1, z1 + r1 * math.sin(k / 6 * math.tau)) for k in range(6)]]).paint("trunk")
    for x, y, z, r, colour in (
        (-2.5, 4.6, -3.9, 0.95, "leaves"), (-1.5, 5.0, -3.9, 1.0, "leavesLight"), (-2.2, 5.5, -3.6, 0.8, "palmLeaf"), (-0.8, 4.9, -3.5, 0.6, "leaves"),
    ):
        m.ball(r, 1).roughen(0.12).scale(1.1, 0.72, 1.0).at(x, y, z).paint(colour).use("leaves")
    for x, y, z in ((-2.9, 4.75, -3.1), (-1.6, 4.85, -2.95), (-1.1, 5.2, -3.1), (-2.2, 5.2, -2.8), (-0.6, 4.95, -3.0)):
        m.ball(0.12).at(x, y, z).paint("coralRed")
    m.box(0.04, 0.45, 0.04).at(-0.75, 4.55, -3.35).paint("rope")
    m.box(0.26, 0.32, 0.26).at(-0.75, 4.24, -3.35).paint("lantern").use("lamp")
    m.pyramid(0.36, 0.14, 0.36).at(-0.75, 4.55, -3.35).paint("bronzeDark")
    m.light(-0.75, 4.3, -3.0)
    # Beds along both edges: cabbages, carrots, sunflowers, in rows.
    for side in (-1, 1):
        x = side * 2.88
        m.box(0.62, 0.16, 2.2).at(x, TOP - 0.02, -2.55).paint("trunk")
        for i in range(4):
            z = -3.35 + i * 0.54
            if side > 0:
                m.ball(0.2).scale(1, 0.75, 1).at(x, TOP + 0.1, z).paint("leavesLight" if i % 2 else "palmLeaf")
                m.ball(0.1).at(x, TOP + 0.24, z).paint("poolMint")
            else:
                for k in (-0.12, 0.12):
                    m.box(0.05, 0.3, 0.05).tilt(z=k * 90).at(x + k, TOP + 0.1, z).paint("leavesLight")
                m.box(0.1, 0.08, 0.1).at(x, TOP + 0.12, z).paint("coralOrange")
    for i, (x, z, h) in enumerate(((2.75, -3.95, 1.5), (2.2, -4.3, 1.2), (1.6, -4.5, 1.65))):
        m.box(0.07, h, 0.07).at(x, TOP - 0.05, z).paint("leaves")
        m.cylinder(0.3, 0.08, 9).tilt(x=70).at(x, TOP + h - 0.05, z + 0.02).paint("coralYellow")
        m.cylinder(0.14, 0.1, 7).tilt(x=70).at(x, TOP + h - 0.06, z + 0.05).paint("trunk")
    # The bench, looking back over the way it has come, and a rug on it.
    bx, bz = SHAPE["bench"]
    m.box(1.6, 0.09, 0.46).at(bx, TOP + 0.42, bz).paint("woodPale")
    m.box(1.6, 0.3, 0.08).at(bx, TOP + 0.66, bz + 0.22).paint("woodPale")
    for x in (-0.66, 0.66):
        m.box(0.1, 0.96, 0.1).at(bx + x, TOP, bz + 0.22).paint("post")
        m.box(0.1, 0.42, 0.1).at(bx + x, TOP, bz - 0.16).paint("post")
    m.box(0.5, 0.05, 0.5).at(bx + 0.4, TOP + 0.5, bz).paint("canvasRed")
    # The hitching bell on its post, for calling a boat.
    px, pz = SHAPE["bell"]
    m.cylinder(0.08, 2.0, 6).at(px, TOP, pz).paint("post")
    m.box(0.6, 0.08, 0.08).at(px - 0.2, TOP + 1.9, pz).paint("post")
    m.lathe([(0.2, 0), (0.17, 0.08), (0.12, 0.24), (0.04, 0.3)], 8).at(px - 0.4, TOP + 1.55, pz).paint("brass")
    m.box(0.03, 0.4, 0.03).at(px - 0.4, TOP + 1.2, pz).paint("rope")
    # A letter box. Nobody can say how anything gets into it.
    m.box(0.09, 0.95, 0.09).at(-2.25, TOP, -1.75).paint("post")
    m.box(0.3, 0.26, 0.42).at(-2.25, TOP + 0.95, -1.75).paint("canvasRed")
    m.box(0.2, 0.03, 0.02).at(-2.25, TOP + 1.1, -1.53).paint("paintWhite")
    # Flowers wherever there was room.
    for k in range(26):
        x, z = m.between(-3.1, 3.1), m.between(-4.5, 2.85)
        if (abs(x) < 2.6 and z > -1.5 and z < 2.5) or (abs(x) < 2.0 and -4.1 < z < -0.9) or abs(x) > 2.45 and -3.8 < z < -1.3:
            continue
        m.box(0.05, 0.16, 0.05).at(x, TOP, z).paint("leaves")
        m.box(0.13, 0.09, 0.13).turn(m.between(0, 90)).at(x, TOP + 0.15, z).paint(m.pick(("blossom", "coralYellow", "paintWhite", "coralRed", "coralLavender")))


@model("dawdler-head", GROUP, sits="water")
def dawdler_head(m, v):
    """What of the crab is outside its door: a broad brow, a beard of mouthparts and two long whiskers."""
    # The dark mouth of the shell, and its worn pink lip.
    m.loft([_ring(0, 0, 0, 3.0, 1.7, 12), _ring(0, 0.5, 0, 3.3, 1.9, 12)]).tilt(x=84).at(0, 1.05, 4.1).paint("coralPink")
    m.loft([_ring(0, 0, 0, 2.7, 1.45, 12), _ring(0, 0.62, 0, 2.7, 1.45, 12)]).tilt(x=84).at(0, 1.05, 4.1).paint("voidBlack")
    # The carapace, in three plates that lie over one another.
    for y, z, wide, high, deep, colour in ((0.0, 5.3, 4.4, 2.0, 2.4, "coralRed"), (0.25, 6.4, 3.7, 1.95, 1.9, "coralOrange"), (0.35, 7.25, 2.7, 1.7, 1.2, "coralOrange")):
        w, d = wide / 2, deep / 2
        m.loft(
            [
                [(-w * 0.8, y - 1.1, z - d), (w * 0.8, y - 1.1, z - d), (w * 0.72, y - 1.1, z + d), (-w * 0.72, y - 1.1, z + d)],
                [(-w, y + high * 0.45, z - d), (w, y + high * 0.45, z - d), (w * 0.86, y + high * 0.4, z + d * 1.1), (-w * 0.86, y + high * 0.4, z + d * 1.1)],
                [(-w * 0.62, y + high, z - d), (w * 0.62, y + high, z - d), (w * 0.5, y + high * 0.92, z + d * 0.8), (-w * 0.5, y + high * 0.92, z + d * 0.8)],
            ]
        ).paint(colour)
    # Spots of gold on its brow, as on something that was once blessed.
    for x, z, y, r in ((-0.9, 6.5, 2.12, 0.2), (0.95, 6.3, 2.14, 0.24), (0.1, 6.0, 2.16, 0.3), (-0.45, 7.1, 2.0, 0.13), (0.5, 7.15, 1.98, 0.14)):
        m.cylinder(r, 0.08, 7).at(x, y, z).paint("sunGold")
    # Mouthparts, like a beard of paddles.
    for i, x in enumerate((-0.75, -0.4, 0, 0.4, 0.75)):
        m.box(0.28, 0.95 - abs(x) * 0.3, 0.2).tilt(x=-12, z=-x * 14).at(x, -0.35, 7.95).paint("coralRed" if i % 2 else "kilnBrick")
    # Whiskers, that feel the way in the water ahead.
    for side in (-1, 1):
        points = ((0.4, 1.6, 7.7), (0.9, 2.3, 8.7), (1.7, 2.1, 9.9), (2.5, 1.2, 10.9), (3.0, 0.1, 11.5))
        for i, ((x0, y0, z0), (x1, y1, z1)) in enumerate(zip(points, points[1:])):
            r0, r1 = 0.1 - i * 0.015, 0.085 - i * 0.015
            m.loft([[(side * x0 + r0 * math.cos(k / 4 * math.tau), y0 + r0 * math.sin(k / 4 * math.tau), z0) for k in range(4)],
                    [(side * x1 + r1 * math.cos(k / 4 * math.tau), y1 + r1 * math.sin(k / 4 * math.tau), z1) for k in range(4)]]).paint("coralYellow" if i % 2 else "coralRed")


@model("dawdler-eye", GROUP, variants=3, sits="joint")
def dawdler_eye(m, v):
    """An eye on its stalk, about its foot, looking to +z: open, half shut, and shut."""
    for i in range(4):
        m.cylinder(0.2 - i * 0.012, 0.42, 7, top=0.17 - i * 0.012).at(0, i * 0.4, 0).paint("coralOrange" if i % 2 else "coralRed")
    m.ball(0.42, 2).at(0, 1.55, 0).paint("porcelain")
    if v < 2:
        m.cylinder(0.22, 0.1, 9).tilt(x=90).at(0, 1.97, 0.35).paint("eye")
        m.box(0.1, 0.1, 0.05).at(-0.07, 2.02, 0.44).paint("sparkWhite")
    # The lid, that comes down over it.
    if v == 1:
        m.ball(0.46, 2).cut_below(0.46).at(0, 1.55, 0).paint("coralRed")
    elif v == 2:
        m.ball(0.46, 2).at(0, 1.51, 0).paint("coralRed")
        m.box(0.6, 0.05, 0.1).at(0, 1.8, 0.4).paint("kilnBrick")
    else:
        m.ball(0.46, 2).cut_below(0.7).at(0, 1.56, -0.02).paint("coralRed")


def _limb(m, points, radii, colours, sides=7):
    for i, ((x0, y0, z0), (x1, y1, z1)) in enumerate(zip(points, points[1:])):
        dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
        long = math.sqrt(dx * dx + dy * dy + dz * dz)
        # Two directions square to the limb.
        ux, uy, uz = -dy / math.hypot(dx, dy), dx / math.hypot(dx, dy), 0.0
        wx, wy, wz = (dy * uz - dz * uy) / long, (dz * ux - dx * uz) / long, (dx * uy - dy * ux) / long
        ring = lambda x, y, z, r: [
            (
                x + r * (ux * math.cos(k / sides * math.tau) + wx * math.sin(k / sides * math.tau)),
                y + r * (uy * math.cos(k / sides * math.tau) + wy * math.sin(k / sides * math.tau)),
                z + r * (uz * math.cos(k / sides * math.tau) + wz * math.sin(k / sides * math.tau)),
            )
            for k in range(sides)
        ]
        m.loft([ring(x0, y0, z0, radii[i][0]), ring(x1, y1, z1, radii[i][1])]).paint(colours[i % len(colours)])


@model("dawdler-leg", GROUP, variants=4, sits="joint")
def dawdler_leg(m, v):
    """A walking leg about its hip: up to a high knee, and down into the sea. Two on its left (+x), two on its right."""
    side = 1 if v < 2 else -1
    front = v % 2 == 0
    along = 1.7 if front else -0.5
    knee = (side * 4.0, 2.7 if front else 2.4, along * 0.7)
    foot = (side * 6.1, -3.4, along * 1.35)
    ankle = tuple(knee[i] + (foot[i] - knee[i]) * 0.55 for i in range(3))
    _limb(m, ((0, 0, 0), knee, ankle, foot), ((0.62, 0.42), (0.46, 0.32), (0.3, 0.12)), ("coralOrange", "coralRed", "coralOrange"))
    m.ball(0.52, 1).at(knee[0], knee[1] - 0.52, knee[2]).paint("sunGold")
    m.ball(0.38, 1).at(ankle[0], ankle[1] - 0.38, ankle[2]).paint("kilnBrick")
    # Spines along the thigh, and weed it has walked into.
    for t in (0.35, 0.6, 0.82):
        m.pyramid(0.24, 0.42, 0.24).at(knee[0] * t, knee[1] * t + 0.42 - t * 0.1, knee[2] * t).paint("ivoryLight")
    m.box(0.12, 0.9, 0.3).at(knee[0] * 1.03, knee[1] - 1.2, knee[2] + 0.3).paint("fenMoss").use("leaves")


@model("dawdler-claw", GROUP, variants=2, sits="joint")
def dawdler_claw(m, v):
    """A claw about its shoulder, held before the face: the great one on its left (+x), the small one on its right."""
    side = 1 if v == 0 else -1
    size = 1.0 if v == 0 else 0.68
    elbow = (side * 2.0 * size + side * 0.3, 0.55, 1.2 * size)
    wrist = (side * 1.7 * size + side * 0.2, 0.25, 2.6 * size)
    _limb(m, ((0, 0, 0), elbow, wrist), ((0.5 * size + 0.08, 0.46 * size + 0.05), (0.5 * size, 0.55 * size)), ("coralRed", "coralOrange"))
    m.ball(0.55 * size, 1).at(elbow[0], elbow[1] - 0.55 * size, elbow[2]).paint("sunGold")
    with m.group() as hand:
        # The palm, then a thumb below and a finger above, with pale teeth between them.
        m.ball(1.0, 2).scale(0.72, 0.66, 1.05).at(0, -0.62, 0.9).paint("coralOrange")
        m.ball(0.3, 1).at(0.3 * side, 0.36, 0.7).paint("sunGold")
        m.ball(0.2, 1).at(-0.2 * side, 0.42, 1.2).paint("sunGold")
        for y0, y1, y2, wide in ((0.18, 0.62, 0.2, 0.4), (-0.5, -0.78, -0.36, 0.32)):
            m.loft(
                [
                    [(-wide, y0 - 0.26, 1.5), (wide, y0 - 0.26, 1.5), (wide, y0 + 0.26, 1.5), (-wide, y0 + 0.26, 1.5)],
                    [(-wide * 0.72, y1 - 0.24, 2.4), (wide * 0.72, y1 - 0.24, 2.4), (wide * 0.72, y1 + 0.2, 2.4), (-wide * 0.72, y1 + 0.2, 2.4)],
                    [(-0.06, y2 - 0.08, 3.2), (0.06, y2 - 0.08, 3.2), (0.06, y2 + 0.08, 3.2), (-0.06, y2 + 0.08, 3.2)],
                ]
            ).paint("coralRed")
        for z in (1.75, 2.1, 2.45):
            m.box(0.14, 0.18, 0.16).at(0, 0.1, z).paint("ivoryLight")
            m.box(0.12, 0.16, 0.14).at(0, -0.5, z + 0.1).paint("ivoryLight")
    hand.scale(size).turn(side * -14).at(wrist[0], wrist[1], wrist[2] - 0.2 * size)


@model("dawdler-tracks", "props")
def dawdler_tracks(m, v):
    """Where it once came over a bar of sand: two rows of deep round holes, and the groove its shell drew between them."""
    for i in range(4):
        z = -2.4 + i * 1.6
        for side in (-1, 1):
            x = side * 1.7 + 0.15 * (i % 2)
            m.cylinder(0.52, 0.07, 8, top=0.42).at(x, 0, z + side * 0.4).paint("sand")
            m.cylinder(0.3, 0.03, 7).at(x + 0.03, 0.055, z + side * 0.4).paint("thatchWet")
    for i in range(5):
        m.box(0.7 - (i % 2) * 0.16, 0.05, 1.05).turn((-1) ** i * 6).at(0.08 * (i % 2), 0, -2.6 + i * 1.3).paint("seabed")
    m.cylinder(0.1, 0.05, 6).at(0.6, 0.02, 0.9).paint("coralLavender")


# --- What comes of knowing it ----------------------------------------------------------------------


@model("bobber-little-dawdler", "bobbers", sits="water")
def little_dawdler(m, v):
    """The Dawdler, as big as a thumb: a shell with one flower on it, and two eyes over the water."""
    m.ball(0.2, 1).scale(1.1, 0.75, 1.15).at(0, -0.04, -0.04).paint("coralLavender")
    m.lathe([(0.13, 0), (0.09, 0.08), (0.02, 0.18)], 7).tilt(x=-28).at(0, 0.16, -0.12).paint("ivoryLight")
    m.cylinder(0.11, 0.03, 7).at(0, 0.23, 0.04).paint("grass")
    m.box(0.03, 0.12, 0.03).at(0.03, 0.25, 0.04).paint("leaves")
    m.box(0.09, 0.07, 0.09).at(0.03, 0.36, 0.04).paint("coralYellow")
    m.box(0.22, 0.12, 0.1).at(0, 0, 0.2).paint("coralOrange")
    for x in (-0.07, 0.07):
        m.box(0.04, 0.12, 0.04).at(x, 0.1, 0.21).paint("coralRed")
        m.box(0.07, 0.07, 0.07).at(x, 0.21, 0.21).paint("porcelain")
        m.box(0.04, 0.05, 0.02).at(x, 0.22, 0.25).paint("eye")
    m.ball(0.08).at(0.17, 0.0, 0.24).paint("coralRed")
    m.ball(0.055).at(-0.16, 0.0, 0.24).paint("coralRed")


@rod("slowcoach-rod")
def slowcoach(m, v):
    """A bean pole that took root in the hand: a snail for a reel, two leaves, and a flower at the tip."""
    shaft(m, 0.056, 0.042, ["reedStem", "fenMossSun", "reedStem"], pieces=6)
    grip(m, "fenMoss", 0.06)
    ring_on(m, -0.28, "rope", 0.075, 0.09)
    # The snail, whose shell the line winds round.
    with m.group() as snail:
        for r, d, colour in ((0.15, 0.13, "coralLavender"), (0.1, 0.17, "ivoryLight"), (0.05, 0.21, "clothPurple")):
            m.cylinder(r, d, 9).at(0, -d / 2, 0).paint(colour)
    snail.tilt(z=90).at(0, -0.15, 0.24)
    m.box(0.07, 0.06, 0.36).at(0, -0.33, 0.27).paint("skinMid")
    for x in (-0.03, 0.03):
        m.box(0.02, 0.1, 0.02).at(x, -0.29, 0.43).paint("skinMid")
    for z, side in ((0.72, 1), (1.12, -1), (1.45, 1)):
        m.loft([[(0, -0.02, z)] * 4, [(side * 0.1, 0.03, z - 0.06), (side * 0.1, 0.07, z - 0.06), (side * 0.12, 0.07, z + 0.09), (side * 0.12, 0.03, z + 0.09)], [(side * 0.24, 0.02, z + 0.1)] * 4]).paint("palmLeaf")
    for turn in range(5):
        a = turn / 5 * math.tau
        m.box(0.075, 0.075, 0.05).at(0.07 * math.cos(a), 0.07 * math.sin(a) - 0.04, 1.78).paint("blossom")
    ring_on(m, 1.8, "coralYellow", 0.055, 0.06)


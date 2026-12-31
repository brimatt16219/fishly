"""
The Ringing Room (task 5.142): a hollow in the great splash of Thunderhearth, where one stroke went
in and everything round it is glass that has not stopped sounding.

Its outline is in packages/content/src/insides/thunderhearthInsides.json, and what stands where in
thunderhearthInsides.ts.
"""

import math

from insides import THICK, Room, within
from kit import model
from near_kit import ring
from overgrown import dice
from place_glasswrack import tube

GROUP = "inside-thunderhearth"
GREEN = ("glassDeep", "glassGreen", "glassPale")


def ringing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def spike(m, x, z, high, wide, lean, turn, colour, y=0.0):
    """One blade of glass, four-sided, that leans out of the ground."""
    dx, dz = math.sin(turn), math.cos(turn)
    rows = []
    for t, k in ((0, 1.0), (0.3, 0.86), (0.72, 0.5), (1, 0.05)):
        cx, cz = x + dx * lean * t * t, z + dz * lean * t * t
        rows.append([(cx + (dz * p + dx * q) * wide * k, y + high * t, cz + (-dx * p + dz * q) * wide * k) for p, q in ((-1, 0), (0, 0.6), (1, 0), (0, -0.6))])
    return m.loft(rows).paint(colour)


def glass_floor(m, room, outline, y, free):
    """Sheets of glass one over another, darker below, and the black sand they were in the cracks between."""
    for i in range(120):
        x, z = m.between(-11, 11), m.between(-10.4, 9.2)
        r = m.between(0.5, 1.3)
        if all(free(x + p, z + q) and within(outline, x + p, z + q) for p, q in ring(r + 0.15, 6)):
            m.lathe([(r, 0), (r * 0.94, 0.05)], 6).turn(m.between(0, 60)).at(x, y - 0.045 + 0.012 * (i % 3), z).paint(("glassDeep", "blackSandLight", "glassGreen", "flintStoneDark")[i % 4])


def facets(m, long, high, edge):
    """The wall: tall blades of green glass side by side, a rose one now and then, over a foot of black sand."""
    wide = long + THICK * 0.85
    m.box(wide, high * 0.62, THICK).at(0, 0, -THICK / 2 - 0.1).paint("glassDeep")
    m.box(wide, 0.5, THICK + 0.2).at(0, 0, -THICK / 2 + 0.05).paint("blackSandLight")
    count = max(2, round(long / 1.15))
    for i in range(count):
        k = dice(i, round(long * 7))
        x = -long / 2 + long * (i + 0.5) / count
        spike(m, x, -0.08, high * (0.66 + 0.34 * k), long / count * 0.62, 0.35 * (k - 0.3), 0, ("glassGreen", "glassDeep", "paneRose", "glassGreen", "oddRose")[int(k * 5)])
        if i % 2:
            m.box(0.05, high * 0.5, 0.04).tilt(z=8 * (k - 0.5)).at(x + 0.2, 0.7, 0.26).paint("glassWhite").use("glow")


_room = Room("thunderhearthInsides.json", "the-ringing-room", GROUP)
_room.floor(glass_floor, stub="glassDeep", under="blackSandDark", rim="glassPale")
_room.walls(facets)


@ringing("ringing-crown")
def crown(m, v):
    """What the stroke threw up when it went in: a crown of great blades that fills the back of the room."""
    for i in range(13):
        t = i / 12 * 2 - 1
        k = dice(i, 3)
        spike(m, t * 6.6, 1.2 * t * t - 0.4 + k * 0.5, 7.6 - 4.4 * abs(t) + 1.4 * k, 0.62 - 0.2 * abs(t), 1.1 * k, t * 1.2, ("glassGreen", "glassDeep", "paneRose", "glassPale")[i % 4])
    for i in range(6):
        x = -4.5 + i * 1.8
        m.ball(0.16 + 0.08 * (i % 2)).at(x, 1.6 + 0.9 * dice(i, 5), 1.0).paint(("emberRose", "glassWhite")[i % 2]).use("glow")
    m.stands(13, 1.6)


@ringing("ringing-bolt")
def bolt(m, v):
    """The stroke itself, as thick as an arm, still standing where it came down: white glass that lights the room."""
    path = [(0.2, 0, 0), (-0.3, 1.2, 0.1), (0.35, 2.1, -0.1), (-0.15, 3.3, 0.1), (0.5, 4.3, 0), (0.1, 5.6, 0)]
    for i, (a, b) in enumerate(zip(path, path[1:])):
        tube(m, a, b, 0.24 - 0.02 * i, 0.22 - 0.02 * i, "glassWhite", 5, "glow")
    for a, b in (((0.35, 2.1, -0.1), (1.3, 1.3, 0.3)), ((-0.15, 3.3, 0.1), (-1.2, 2.7, 0.2)), ((0.5, 4.3, 0), (1.3, 3.8, -0.2))):
        tube(m, a, b, 0.11, 0.03, "glassPale", 4, "glow")
    for i in range(7):
        a = i / 7 * math.tau
        spike(m, 0.5 * math.sin(a), 0.5 * math.cos(a), 0.7 + 0.5 * dice(i, 9), 0.2, 0.5, a, GREEN[i % 3])
    m.light(0, 2.6, 0.3)
    m.stands(1.6, 1.6)


@ringing("ringing-bowls")
def bowls(m, v):
    """Seven bowls of glass on a slab, each smaller than the one before: the notes of the wood, the lowest first."""
    m.box(4.6, 0.62, 1.1).paint("flintStone")
    m.box(4.8, 0.14, 1.3).at(0, 0.62, 0).paint("flintStoneLight")
    for i in range(7):
        r = 0.36 - 0.03 * i
        x = -2.0 + i * 0.66
        m.lathe([(r * 0.5, 0.76), (r * 0.9, 0.95), (r, 1.05 + r * 0.6), (r * 0.86, 1.05 + r * 0.6), (r * 0.7, 1.0)], 8).at(x, 0, 0).paint(GREEN[i % 3])
        m.cylinder(r * 0.8, 0.03, 8).at(x, 1.0 + r * 0.45, 0).paint("emberRose" if i in (0, 2, 3, 4, 6) else "glassWhite").use("glow")
    m.stands(4.8, 1.4)


@ringing("ringing-shard", 3)
def shard(m, v):
    """Smaller blades, in families."""
    for i in range((5, 7, 4)[v]):
        a, k = i * 2.4 + v, dice(i, v, 7)
        r = 0.18 + 0.2 * i ** 0.7
        spike(m, r * math.sin(a), r * math.cos(a), (2.6, 1.7, 3.4)[v] * (1 - 0.1 * i) * (0.7 + 0.5 * k), 0.26, 0.6 * k, a, ("glassGreen", "glassPale", "paneRose", "glassDeep")[(i + v) % 4])
    m.stands(1.3, 1.3)


@ringing("ringing-lamp")
def lamp(m, v):
    """A drop of rose glass on a stalk. Nobody put it there."""
    tube(m, (0, 0, 0), (0.1, 1.9, 0), 0.09, 0.05, "glassDeep", 5)
    m.lathe([(0.03, 0), (0.24, 0.2), (0.17, 0.46), (0.02, 0.72)], 8).at(0.1, 1.8, 0).paint("emberRose").use("lamp")
    for i in range(4):
        a = i / 4 * math.tau
        spike(m, 0.12 * math.sin(a), 0.12 * math.cos(a), 0.4, 0.1, 0.25, a, GREEN[i % 3])
    m.light(0.1, 2.1, 0)
    m.stands(0.4, 0.4)


@ringing("ringing-drops", 2, sits="free")
def drops(m, v):
    """Long drops of glass on threads, hanging from the origin down, that touch when somebody sings."""
    for i in range((9, 6)[v]):
        a, r = i * 2.4 + v, 0.35 * math.sqrt(i)
        x, z, long = r * math.sin(a), r * math.cos(a), 0.8 + 1.6 * dice(i, v, 4)
        m.box(0.03, long, 0.03).at(x, -long, z).paint("glassWhite")
        drop = m.lathe([(0.0, 0), (0.11, 0.16), (0.07, 0.6), (0, 0.72)], 5).at(x, -long - 0.6, z).paint(("glassPale", "emberRose", "glassGreen")[i % 3])
        if i % 3 == 1:
            drop.use("glow")


@ringing("ringing-door")
def door(m, v):
    """The way out: a cleft between two blades, and the day in it."""
    spike(m, -1.15, 0, 3.8, 0.5, -0.4, math.pi / 2, "glassGreen")
    spike(m, 1.15, 0, 3.4, 0.5, 0.4, math.pi / 2, "glassDeep")
    m.box(1.5, 2.6, 0.08).at(0, 0, -0.05).paint("windowLit").use("glow")
    m.box(1.9, 0.08, 0.9).at(0, 0, 0.4).paint("blackSandLight")

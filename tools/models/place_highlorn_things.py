"""
What stands on Highlorn (task 5.139): low houses of dry stone, shrines and stone lanterns with snow
on their caps, cairns, trees that the wind has bent, the stairs, the hanging bridges, the rings of
stone round the columns of wind, the posts of the ropes, and heads of cloud. See `place_highlorn.py`.
"""

import math

from kit import model
from place_highlorn import FLAGS, LEVEL, SHAPE
from place_kitehook_bluff import rod_of

STONES = ("rock", "rockDark", "rockLight", "ruinStone", "rock")
SNOW = "snow"


def thing(name, variants=1, sits="ground", group="islet-highlorn"):
    return model(name, group, variants=variants, sits=sits)


def courses(m, w, h, d, y=0.0, every=0.62):
    """A wall of dry stone, laid in courses that stand a little in and out."""
    n = max(1, round(h / every))
    for i in range(n):
        off = 0.05 if i % 2 else 0.0
        m.box(w - off, h / n + 0.01, d - off).at(0, y + i * h / n, 0).paint(STONES[(i * 2 + n) % 5])


def roof(m, w, d, y, high, over=0.35, colour="rockDark"):
    """A roof of stone slabs along x, with snow lying on its upper half and thicker on one side."""
    for s in (-1, 1):
        for k in range(3):
            t0, t1 = k / 3, (k + 1) / 3 + 0.05
            z0, z1 = s * (d / 2 + over) * (1 - t0), s * (d / 2 + over) * (1 - t1)
            y0, y1 = y - 0.12 + high * t0, y - 0.12 + high * t1
            lift = 0.08 * k
            half = w / 2 + over - 0.04 * k
            low = [(-half, y0 + lift, z0), (half, y0 + lift, z0), (half, y0 + lift + 0.16, z0), (-half, y0 + lift + 0.16, z0)]
            up = [(-half, y1 + lift, z1), (half, y1 + lift, z1), (half, y1 + lift + 0.16, z1), (-half, y1 + lift + 0.16, z1)]
            m.loft([low, up]).paint(colour if k == 0 else (SNOW if s < 0 or k == 2 else "snowShade"))
    m.box(w + over * 2 - 0.1, 0.2, 0.44).at(0, y + high + 0.1, 0).paint(SNOW)


def pane(m, x, y, z, w=0.5, h=0.6, turn=0):
    with m.group() as g:
        m.box(w + 0.18, h + 0.16, 0.1).paint("rockDark")
        m.box(w, h, 0.06).at(0, 0.08, 0.06).paint("windowLit").use("window")
        m.box(0.06, h, 0.05).at(0, 0.08, 0.1).paint("post")
    g.turn(turn).at(x, y, z)


@thing("lorn-house", 3)
def house(m, v):
    """A low house of dry stone under a heavy roof: one small lit window, a door, and a wall against the wind."""
    w, d, h = ((5.6, 4.2, 2.5), (4.4, 3.8, 2.3), (7.0, 4.4, 2.7))[v]
    courses(m, w, h, d)
    for x in (-w / 2, w / 2):
        side = [[(x + dx, h, -d / 2), (x + dx, h, d / 2), (x + dx, h + 1.7, 0)] for dx in (-0.14, 0.14)]
        m.loft(side).paint("rockDark")
    roof(m, w, d, h, 1.9)
    door = (-w * 0.2, w * 0.18, w * 0.1)[v]
    m.box(1.24, 2.1, 0.3).at(door, 0, d / 2).paint("ruinStone")
    m.box(0.94, 1.9, 0.12).at(door, 0, d / 2 + 0.14).paint("post")
    m.box(0.1, 0.1, 0.1).at(door + 0.3, 0.95, d / 2 + 0.24).paint("iron")
    m.box(1.5, 0.12, 0.8).at(door, 0, d / 2 + 0.5).paint("rockLight")
    for x in ((w * 0.24,), (-w * 0.26,), (-w * 0.3, w * 0.36))[v]:
        pane(m, x, 0.95, d / 2 + 0.02)
    pane(m, w / 2 + 0.02, 0.95, 0.1, turn=90)
    cx = (w / 2 - 0.7, -w / 2 + 0.7, w / 2 - 0.9)[v]
    courses_at = m.group()
    with courses_at:
        courses(m, 0.8, 2.6, 0.8, 0, 0.5)
        m.box(1.0, 0.16, 1.0).at(0, 2.6, 0).paint("rockLight")
        m.box(0.7, 0.1, 0.7).at(0, 2.76, 0).paint(SNOW)
    courses_at.at(cx, h - 0.1, -d * 0.2)
    if v == 2:
        # A lean-to with wood under it.
        m.loft([[(-w / 2 - 1.5, 1.4, z), (-w / 2, 2.1, z), (-w / 2, 2.26, z), (-w / 2 - 1.5, 1.56, z)] for z in (-1.4, 1.4)]).paint("fenStone")
        for z in (-1.2, 1.2):
            m.box(0.14, 1.4, 0.14).at(-w / 2 - 1.36, 0, z).paint("post")
        for k in range(8):
            m.cylinder(0.15, 0.9, 6).tilt(z=90).at(-w / 2 - 0.5, 0.16 + 0.29 * (k // 4), -0.9 + 0.55 * (k % 4)).paint(("trunk", "woodPale")[k % 2])


@thing("lorn-shrine", 2)
def shrine(m, v):
    """A quiet shrine of grey stone: 0 one steps up to, with a light in it, 1 is one stone on another by the way."""
    if v == 1:
        m.box(1.1, 0.24, 1.0).paint("rockDark")
        m.box(0.72, 0.5, 0.62).at(0, 0.24, 0).paint("ruinStone")
        m.box(0.44, 0.34, 0.1).at(0, 0.32, 0.3).paint("lantern").use("lamp")
        m.box(1.1, 0.16, 1.0).at(0, 0.74, 0).paint("rock")
        m.pyramid(0.94, 0.34, 0.84).at(0, 0.9, 0).paint(SNOW)
        return
    m.box(3.4, 0.26, 3.0).paint("rockDark")
    m.box(2.8, 0.26, 2.4).at(0, 0.26, 0).paint("rock")
    for x in (-1, 1):
        for z in (-0.8, 0.8):
            m.box(0.34, 1.9, 0.34).at(x, 0.52, z).paint(("ruinStone", "rockLight")[(x + 1) // 2])
    m.box(1.7, 1.7, 0.2).at(0, 0.52, -0.84).paint("rockDark")
    m.box(0.8, 0.8, 0.7).at(0, 0.52, -0.2).paint("ruinTop")
    m.lathe([(0.2, 0), (0.3, 0.12), (0.26, 0.4), (0.1, 0.52)], 8).at(0, 1.32, -0.2).paint("lantern").use("lamp")
    m.light(0, 1.7, 0.1)
    m.box(3.0, 0.26, 2.6).at(0, 2.42, 0).paint("rock")
    m.lathe([(2.1, 0), (1.3, 0.5), (0.5, 0.86), (0.3, 1.2), (0, 1.7)], 4).turn(45).at(0, 2.68, 0).paint("rockDark")
    m.lathe([(1.5, 0), (0.72, 0.4), (0.4, 0.62), (0, 0.76)], 4).turn(45).at(0, 3.0, 0).paint(SNOW)
    m.ball(0.16).at(0, 4.4, 0).paint("bronze")


@thing("lorn-lamp")
def lamp(m, v):
    """A stone lantern with a cap of snow."""
    m.box(0.62, 0.2, 0.62).paint("rockDark")
    m.box(0.26, 0.95, 0.26).at(0, 0.2, 0).paint("rock")
    m.box(0.62, 0.12, 0.62).at(0, 1.15, 0).paint("ruinStone")
    m.box(0.4, 0.42, 0.4).at(0, 1.27, 0).paint("lantern").use("lamp")
    for x in (-0.22, 0.22):
        for z in (-0.22, 0.22):
            m.box(0.1, 0.44, 0.1).at(x, 1.27, z).paint("rockDark")
    m.lathe([(0.62, 0), (0.42, 0.2), (0.1, 0.42)], 4).turn(45).at(0, 1.7, 0).paint("rock")
    m.lathe([(0.44, 0), (0.3, 0.14), (0, 0.32)], 4).turn(45).at(0, 1.86, 0).paint(SNOW)
    m.light(0, 1.5, 0)
    m.stands(0.62)


@thing("lorn-cairn", 2)
def cairn(m, v):
    """Flat stones that whoever came by laid one on another."""
    y, r = 0, (0.62, 0.44)[v]
    for k in range((6, 4)[v]):
        high = 0.24 - 0.02 * k
        m.rock(r, 0.14).scale(1, high / r * 0.62, 0.86).at(m.between(-0.05, 0.05), y + high * 0.5, m.between(-0.05, 0.05)).turn(k * 50).paint(STONES[(k + v) % 5])
        y += high * 0.98
        r *= 0.8
    m.stands(0.9 if v == 0 else 0.7)


@thing("lorn-stone", 3)
def standing(m, v):
    """A standing stone, as high as two people, a ring cut into it, and snow on its head."""
    h, w = ((3.4, 1.0), (2.6, 0.9), (4.4, 1.2))[v]
    low = [(-w / 2, 0, -0.3), (w / 2, 0, -0.34), (w / 2 + 0.06, 0, 0.32), (-w / 2 - 0.04, 0, 0.36)]
    mid = [(x * 0.94 + 0.05, h * 0.6, z * 0.9) for x, _, z in low]
    top = [(-w * 0.34, h * 0.92, -0.2), (w * 0.4, h, -0.18), (w * 0.38, h * 0.98, 0.2), (-w * 0.36, h * 0.9, 0.2)]
    m.loft([low, mid, top]).paint(STONES[v])
    m.loft([[(x * 1.04, y + 0.0, z * 1.1) for x, y, z in top], [(x * 0.7, y + 0.2, z * 0.6) for x, y, z in top]]).paint(SNOW)
    for k in range(8):
        a = k / 8 * math.tau
        m.box(0.12, 0.12, 0.05).turn(0).at(math.sin(a) * 0.27, h * 0.62 + math.cos(a) * 0.27, 0.335).paint("rockDark")
    m.stands(w, 0.7)


@thing("lorn-pine", 3)
def pine(m, v):
    """A tree of the heights: small, dark, and bent the way the wind goes, with snow on its back."""
    h, n = ((3.6, 4), (2.6, 3), (4.8, 5))[v]
    bend = lambda t: 0.55 * h * 0.34 * t * t
    last = (0, 0, 0)
    for k in range(3):
        t = (k + 1) / 3
        spot = (bend(t), h * 0.86 * t, 0.06 * k)
        rod_of(m, last, spot, 0.15 - 0.035 * k, "trunk", thin=0.12 - 0.035 * k, sides=5)
        last = spot
    for k in range(n):
        t = 0.34 + 0.62 * k / (n - 1)
        r = (1.0 - 0.72 * (k / n)) * h * 0.27
        ring = [(r * 1.25 * math.sin(a) + 0.3 * r, 0, r * math.cos(a)) for a in (i / 7 * math.tau for i in range(7))]
        cone = [(x * 0.2 + 0.24 * r, h * 0.23, z * 0.2) for x, _, z in ring]
        with m.group() as g:
            m.loft([ring, cone]).paint(("pineDark", "mossBlueDark", "pineDark")[(k + v) % 3])
            if k % 2 == v % 2:
                m.loft([[(x * 0.7 + 0.1 * r, h * 0.085, z * 0.7) for x, _, z in ring], [(x * 0.18 + 0.24 * r, h * 0.25, z * 0.18) for x, _, z in ring]]).paint(SNOW)
        g.at(bend(t), h * 0.86 * t - h * 0.08, 0)
    m.stands(0.4)


@thing("lorn-rock", 4)
def boulder(m, v):
    """A grey boulder with snow lying on it."""
    r = (0.9, 0.55, 1.4, 0.75)[v]
    m.rock(r, 0.24).scale(1.1, 0.78, 0.94).at(0, r * 0.42, 0).turn(v * 70).paint(STONES[v])
    m.rock(r * 0.72, 0.16).scale(1.12, 0.34, 0.92).at(-0.06 * r, r * 1.0, -0.06 * r).turn(v * 40).paint(SNOW)
    if v in (0, 2):
        m.rock(r * 0.46, 0.2).at(r * 0.95, r * 0.2, r * 0.42).paint(STONES[v + 1])


@thing("lorn-tuft", 3)
def tuft(m, v):
    """Hard mountain grass, laid over by the wind: 0 and 1 grass, 2 with small white flowers."""
    for k in range((7, 5, 6)[v]):
        a = k * 2.4
        x, z = 0.17 * math.sin(a), 0.14 * math.cos(a)
        high = m.between(0.24, 0.5)
        m.loft([[(x - 0.05, 0, z), (x + 0.05, 0, z), (x, 0, z + 0.06)], [(x + 0.2, high, z + 0.02), (x + 0.23, high, z + 0.02), (x + 0.21, high, z + 0.05)]]).paint(("shoreLeafDark", "weedGrey", "fenMoss")[k % 3]).use("leaves")
        if v == 2 and k % 2 == 0:
            m.ball(0.06, 0).at(x + 0.21, high + 0.03, z).paint("cloudWhite")
    m.stands()


@thing("lorn-drift", 2)
def drift(m, v):
    """Snow that the wind has laid against something."""
    r = (1.5, 0.95)[v]
    m.ball(r, 1).cut_below(r).scale(1.3, 0.2, 0.8).at(0, -0.2 * r, 0).paint(SNOW)
    m.stands()


@thing("lorn-wall", 2)
def wall(m, v):
    """A low wall of dry stone along x: 0 is three metres long, 1 has come down in the middle."""
    for i in range(6):
        x = -1.25 + 0.5 * i
        rows = 3 if v == 0 or i in (0, 5) else (2 if i in (1, 4) else 1)
        for k in range(rows):
            m.box(0.52, 0.26, 0.5 - 0.05 * k).at(x + (0.06 if k % 2 else -0.04), k * 0.26, 0).paint(STONES[(i * 3 + k) % 5])
    m.box(2.6 if v == 0 else 0.5, 0.08, 0.34).at(0 if v == 0 else -1.2, 0.78, 0).paint(SNOW)


@thing("lorn-bench")
def bench(m, v):
    """A slab on two stones, to sit and look out from."""
    m.box(1.9, 0.16, 0.6).at(0, 0.4, 0).paint("rockLight")
    for x in (-0.65, 0.65):
        m.box(0.34, 0.4, 0.5).at(x, 0, 0).paint("rockDark")


@thing("lorn-ring")
def ring_of_wind(m, v):
    """The ring of worn stones round a column of wind: low, so that one steps over it, and swept clean inside."""
    m.lathe([(1.7, 0), (1.62, 0.05), (0, 0.05)], 16).paint("rockLight")
    m.lathe([(1.0, 0.05), (0.94, 0.075), (0, 0.075)], 12).paint("ivoryCool")
    for k in range(3):
        a0 = k / 3 * math.tau
        for i in range(5):
            a, r = a0 + i * 0.3, 0.28 + i * 0.22
            m.box(0.2, 0.03, 0.12).turn(math.degrees(a) + 60).at(math.sin(a) * r, 0.07, math.cos(a) * r).paint("fenStone")
    for i in range(12):
        a = i / 12 * math.tau
        m.box(0.62, 0.16 if i % 3 else 0.24, 0.36).turn(math.degrees(a)).at(math.sin(a) * 1.74, 0, math.cos(a) * 1.74).paint(STONES[i % 5])
    m.stands()


@thing("lorn-rope-post", 2)
def rope_post(m, v):
    """What a rope is made fast to: two trunks and a beam. 0 is its high end, 1 its low one, with straw to land in."""
    h = (3.0, 2.5)[v]
    for s in (-1, 1):
        rod_of(m, (s * 0.95, 0, 0.1), (s * 0.55, h, 0), 0.13, "trunk", thin=0.11, sides=6)
        m.rock(0.3, 0.2).at(s * 1.0, 0.12, 0.12).paint("rockDark")
    m.box(1.9, 0.2, 0.22).at(0, h - 0.1, 0).paint("plankDark")
    for x in (-0.12, 0, 0.12):
        m.cylinder(0.17, 0.09, 8).tilt(z=90).at(x + 0.04, h, 0).paint("rope")
    if v:
        m.lathe([(1.0, 0), (0.86, 0.16), (0.3, 0.26), (0, 0.27)], 10).at(0, 0, 1.1).paint("thatch")
    m.stands(2.2, 0.4)


@thing("lorn-hook")
def hook(m, v):
    """What one hangs from under a rope: a bar of ash wood on an iron hook. The hands are at its middle."""
    m.box(0.62, 0.09, 0.1).at(0, -0.05, 0).paint("plank")
    for s in (-1, 1):
        m.box(0.09, 0.12, 0.13).at(s * 0.27, -0.065, 0).paint("rope")
    m.box(0.06, 0.2, 0.06).at(0, 0.02, 0).paint("iron")
    m.box(0.06, 0.07, 0.2).at(0, 0.21, 0.03).paint("iron")


# --- Stairs, bridges and slabs -------------------------------------------------------------------


def flight(m, wide, long, high, landing=0.0):
    """Broad steps of grey stone that come down towards +z from a head at z = 0, with low walls."""
    n = round(high / 0.36)
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        deep = min(top + 0.3, 1.6)
        m.box(wide + 0.3, deep, long / n + 0.02).at(0, top - deep, long * (i + 0.5) / n).paint(("rockLight", "ruinTop", "rock", "ivoryCool")[(i * 3) % 4])
        if i % 5 == 2:
            m.box(wide * 0.3, 0.03, long / n * 0.8).at((-1) ** i * wide * 0.33, top, long * (i + 0.5) / n).paint(SNOW)
    # The mass under it, and the walls beside it.
    for s in (-1, 1):
        x = s * (wide / 2 + 0.26)
        m.loft([[(x + dx, y, z) for y, z in ((-0.3, -0.05), (high + 0.55, -0.05), (0.55, long), (-0.3, long))] for dx in (-0.22, 0.22)]).paint("rock")
        m.loft([[(x + dx, y + dy, z) for dx, dy in ((-0.28, 0), (0.28, 0), (0.28, 0.14), (-0.28, 0.14))] for y, z in ((high + 0.55, -0.05), (0.55, long + 0.05))]).paint(("rockDark", SNOW)[s > 0])
        m.box(0.66, 1.15, 0.66).at(x, -0.3, long).paint("rockDark")
        m.pyramid(0.7, 0.3, 0.7).at(x, 0.85, long).paint(SNOW)


STAIRS = SHAPE["stairs"]
RISES = {"lee": LEVEL["village"] - LEVEL["lee"], "village": LEVEL["brink"] - LEVEL["village"], "crown": LEVEL["crown"] - LEVEL["brink"]}


@thing("lorn-stair", 2)
def stair(m, v):
    """The stair up from the Lee, and that up from the village."""
    key = ("lee", "village")[v]
    flight(m, STAIRS[key]["half"] * 2, STAIRS[key]["long"], RISES[key])


@thing("lorn-stair-crown", group="islet-highlorn-step")
def stair_crown(m, v):
    """The stair along the wall of the Crown, with the landing at its head."""
    s = STAIRS["crown"]
    flight(m, s["half"] * 2, s["long"], RISES["crown"])
    m.box(s["half"] * 2 + 0.6, RISES["crown"] + 0.2, s["landing"]).at(0, -0.2, -s["landing"] / 2).paint("rockDark")
    m.box(s["half"] * 2 + 0.7, 0.14, s["landing"] + 0.1).at(0, RISES["crown"] - 0.14, -s["landing"] / 2).paint("rockLight")


@thing("lorn-stair-arch", group="islet-highlorn-arch")
def stair_arch(m, v):
    """The stair from the Crown up to where the great arch springs, with the landing at its head."""
    s = SHAPE["archStair"]
    high = LEVEL["needle"] - LEVEL["crown"]
    flight(m, s["half"] * 2, s["long"], high)
    m.box(s["half"] * 2 + 1.4, 1.6, 3.4).at(0.3, high - 1.6, -1.6).paint("rockDark")
    m.box(s["half"] * 2 + 1.6, 0.14, 3.6).at(0.3, high - 0.14, -1.6).paint("rockLight")


def hanging(m, long, wide, start, end, sag):
    """A bridge of planks on ropes along z, from `start` high at -z to `end` at +z."""
    n = round(long / 0.62)
    line = lambda t: start + (end - start) * t - sag * 4 * t * (1 - t)
    for i in range(n):
        t = (i + 0.5) / n
        m.box(wide * m.between(0.94, 1.0), 0.12, 0.56).at(m.between(-0.05, 0.05), line(t) - 0.12, long * (t - 0.5)).tilt(z=m.between(-1, 1)).paint(m.pick(("fenWood", "fenDeck", "plankDark", "fenWood")))
    steps = 8
    for s in (-1, 1):
        x = s * (wide / 2)
        for i in range(steps):
            t0, t1 = i / steps, (i + 1) / steps
            for up, thick in ((1.0, 0.055), (-0.16, 0.08)):
                rod_of(m, (x, line(t0) + up, long * (t0 - 0.5)), (x, line(t1) + up, long * (t1 - 0.5)), thick, "rope")
            m.box(0.07, 1.1, 0.07).at(x, line(t0) - 0.1, long * (t0 - 0.5)).paint("rope")
        for end_z, y in ((-long / 2, start), (long / 2, end)):
            m.box(0.3, 1.5, 0.3).at(x + s * 0.1, y - 0.2, end_z * 0.985).paint("trunk")
            m.box(0.36, 0.1, 0.36).at(x + s * 0.1, y + 1.3, end_z * 0.985).paint(SNOW)


@thing("lorn-bridge", 2, sits="water")
def bridge(m, v):
    """The two hanging bridges along z: 0 comes down to Kitehook Bluff, 1 goes over to the arches in the sea."""
    b = SHAPE["bridges"][("bluff", "gates")[v]]
    hanging(m, b["long"], b["half"] * 2, b["from"], b["to"], (0.5, 0.7)[v])


@thing("lorn-gate-stair")
def gate_stair(m, v):
    """The steep stair from the hole in the pier down to the spit."""
    s = SHAPE["gateStair"]
    high = s["high"] - 0.62
    flight(m, s["half"] * 2, s["long"], high)
    # Its landing lies in the hole, level with the bridge.
    m.box(s["half"] * 2 + 0.5, 0.4, s["landing"]).at(0, high - 0.4, -s["landing"] / 2).paint("rockLight")
    m.stands(s["half"] * 2 + 1.2, s["long"] + s["landing"], 0, (s["long"] - s["landing"]) / 2)


@thing("lorn-slab")
def slab(m, v):
    """Three slabs over the stream, to walk along x."""
    for k, z in enumerate((-1.02, 0, 1.02)):
        m.box(4.2 - 0.2 * k, 0.24, 0.98).at(0.08 * k, 0, z).paint(FLAGS[k])
    m.box(0.8, 0.03, 0.4).at(-1.5, 0.24, -1.1).paint(SNOW)
    m.stands()


# --- Clouds --------------------------------------------------------------------------------------


@thing("lorn-cloud", 4, sits="water")
def cloud(m, v):
    """Low round heads of the sea of clouds, their feet left out. 3 is a dark one, of the storm over the Upbeat."""
    heads = (
        ((0, 0, 2.6, 0.26), (2.4, 0.7, 1.8, 0.27), (-2.3, -0.5, 1.9, 0.24)),
        ((0, 0, 2.2, 0.25), (1.9, -0.8, 1.5, 0.3)),
        ((0, 0, 3.0, 0.22), (-2.6, 1.0, 1.9, 0.29), (2.6, 1.1, 1.7, 0.26), (0.5, -2.1, 1.7, 0.28)),
        ((0, 0, 2.6, 0.5), (2.6, 0.5, 2.0, 0.5), (-2.6, 0.3, 2.2, 0.46)),
    )[v]
    pale = ("stormSlate", "stormSlateDark", "stormSlateLight") if v == 3 else ("cloudWhite", "cloudBlue", "cloudWhite")
    for i, (x, z, r, tall) in enumerate(heads):
        head = m.ball(r, 2)
        (head if v == 3 else head.cut_below(r)).scale(1.14, tall, 1).at(x, -r * tall, z).turn(i * 40 + v * 25).paint(pale[i % 3])
    m.stands()


@thing("lorn-bell")
def bell(m, v):
    """A bell of bronze in a gate of two great stones with a third across them, and a rope to ring it by."""
    m.box(2.5, 0.16, 1.1).paint("ruinStone")
    for s in (-1, 1):
        m.loft([
            [(s * 1.0 - 0.27, 0.1, -0.3), (s * 1.0 + 0.27, 0.1, -0.3), (s * 1.0 + 0.27, 0.1, 0.3), (s * 1.0 - 0.27, 0.1, 0.3)],
            [(s * 0.9 - 0.2, 2.5, -0.22), (s * 0.9 + 0.2, 2.5, -0.22), (s * 0.9 + 0.2, 2.5, 0.22), (s * 0.9 - 0.2, 2.5, 0.22)],
        ]).paint(("rock", "rockLight")[s > 0])
    m.box(2.7, 0.36, 0.56).at(0, 2.48, 0).paint("rockDark")
    m.box(2.5, 0.16, 0.5).at(0.05, 2.82, 0).paint(SNOW)
    m.box(0.12, 0.3, 0.12).at(0, 2.22, 0).paint("iron")
    m.lathe([(0.05, 1.12), (0.27, 1.05), (0.33, 0.7), (0.42, 0.4), (0.6, 0.14), (0.6, 0.06)], 11).at(0, 1.18, 0).paint("bellBronze")
    m.lathe([(0.63, 0.05), (0.63, 0.17)], 11).at(0, 1.18, 0).paint("bellGold")
    m.lathe([(0.38, 0.62), (0.38, 0.7)], 11).at(0, 1.18, 0).paint("bellGold")
    m.box(0.05, 0.5, 0.05).at(0, 0.78, 0).paint("rope")
    m.ball(0.08).at(0, 0.7, 0).paint("feltRed")
    m.stands(2.5, 0.9)


@thing("lorn-curtain")
def day_curtain(m, v):
    """A pole of gold between two heaps of stone, with half a pair of curtains on it: the morning."""
    for s in (-1, 1):
        for i in range(4):
            r = 0.36 - i * 0.07
            m.box(r * 1.9, 0.24, r * 1.7).turn(20 * i + 12 * s).at(s * 1.1, i * 0.22, 0).paint(STONES[(i + (s > 0)) % 5])
        m.cylinder(0.05, 1.5, 6).at(s * 1.1, 0.8, 0).paint("boxWoodDark")
    m.cylinder(0.05, 2.7, 7).tilt(z=90).at(1.35, 2.28, 0).paint("crownGold")
    for s in (-1, 1):
        m.ball(0.1).at(s * 1.36, 2.18, 0).paint("crownGoldLight")
    # One curtain, on the right. On the left there are only the rings.
    for i in range(6):
        x = 0.08 + i * 0.17
        m.box(0.18, 1.62, 0.1).at(x, 0.6, 0.05 if i % 2 else -0.04).tilt(z=(5 - i) * 0.9).paint(("sunGold", "crownGoldPale")[i % 2])
        m.box(0.19, 0.09, 0.12).at(x, 0.55, 0.05 if i % 2 else -0.04).paint("crownGoldLight")
    for x in (-0.9, -0.65, -0.4, 0.1, 0.45, 0.8):
        m.lathe([(0.075, 0), (0.075, 0.03)], 7).tilt(z=90).at(x, 2.28, 0).paint("crownGoldLight")
    m.stands(2.9, 0.6)


def _eagle_wing(m, side):
    """A long flat wing, 1.7 m from the shoulder, with its last feathers spread like fingers."""

    def slab(x0, y0, z0, w0, x1, y1, z1, w1, paint):
        ring = lambda x, y, z, w: [(x * side, y, z - w), (x * side, y, z + w), (x * side, y + 0.06, z + w), (x * side, y + 0.06, z - w)]
        rings = [ring(x0, y0, z0, w0), ring(x1, y1, z1, w1)]
        m.loft(rings if side > 0 else rings[::-1]).paint(paint)

    slab(0, 0, 0.02, 0.27, 0.62, 0.1, 0.1, 0.3, "hairBrown")
    slab(0, 0.03, 0.2, 0.1, 0.62, 0.13, 0.29, 0.1, "plankDark")
    slab(0.62, 0.1, 0.1, 0.3, 1.16, 0.12, 0.05, 0.24, "hairBrown")
    for i in range(4):
        z = 0.22 - i * 0.14
        slab(1.14, 0.12, z, 0.06, 1.72 - i * 0.12, 0.2 - i * 0.02, z - 0.06 - i * 0.09, 0.025, "stormSlateDark")


@thing("lorn-eagle", 3, sits="joint")
def eagle(m, v):
    """One of the eagles that go round the peaks, its beak towards +z: 0 the bird, 1 its right wing, 2 its left."""
    if v:
        _eagle_wing(m, 1 if v == 1 else -1)
        return
    ring = lambda w, h, z, y=0: [(-w, y - h, z), (w, y - h, z), (w, y + h, z), (-w, y + h, z)]
    m.loft([ring(0.08, 0.04, -0.5), ring(0.19, 0.13, -0.05), ring(0.14, 0.12, 0.36, 0.03)]).paint("plankDark")
    m.loft([ring(0.3, 0.02, -0.98), ring(0.09, 0.03, -0.45)]).paint("cloudWhite")
    m.ball(0.14, 2).at(0, 0, 0.45).paint("cloudWhite")
    m.pyramid(0.11, 0.2, 0.11).tilt(x=100).at(0, 0.12, 0.55).paint("crownGold")

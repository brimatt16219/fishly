"""
What lies inside the temple of Swelter (task 5.66.3): five rooms, one colour
each, the round hall behind them with its wheel, the gardener's house under a
root, and the quarry the stone came from. Outlines are in
packages/content/src/insides/swelterInsides.json, and what stands where in
swelterInsides.ts beside it. What moves in the rooms is put there by the page
(apps/client/src/swelter/TempleShow.ts): those models are here as well.
"""

import math

from insides import Room, THICK, boards, model, plain, tiles
from kit_growth import blade, limb, polar

FILE = "swelterInsides.json"
GROUP = "inside-swelter"
#: Drizzle, downpour, steam, dew, dry: what rules each room, its darker shade, and what breaks it.
HUES = (
    ("shoreBlue", "shoreBlueDark", "sunGold"),
    ("canvasBlue", "nightIce", "tentOrange"),
    ("blush", "roofDark", "sparkWhite"),
    ("steamLime", "steamGreen", "blossom"),
    ("dustWhite", "dustShade", "poolTurquoise"),
)


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def disc(m, radius, high, x, y, z, colour, sides=10):
    return m.cylinder(radius, high, sides).at(x, y, z).paint(colour)


# --- The shells ---------------------------------------------------------------------


def courses(main, dark, cap, foot, high=0.82, carved=None):
    """Great blocks of the temple in courses, some set back a little, with a carved band round them."""

    def face(m, long, wall, edge):
        wide = long + THICK * 0.8
        m.box(wide, wall, THICK).at(0, 0, -THICK / 2).paint(dark)
        rows = max(2, round(wall / high))
        tall = wall / rows
        for j in range(rows):
            count = max(1, round(long / 1.5))
            each = long / count
            for i in range(count + j % 2):
                x = -long / 2 + (i + (0 if j % 2 else 0.5)) * each
                left, right = max(-long / 2, x - each / 2), min(long / 2, x + each / 2)
                if right - left < 0.2:
                    continue
                out = 0.05 + 0.03 * ((i * 3 + j * 5 + edge.way) % 3)
                colour = carved if carved and j == rows // 2 and (i + edge.way) % 3 == 0 else main
                m.box(right - left - 0.06, tall - 0.06, out).at((left + right) / 2, j * tall + 0.03, out / 2).paint(colour)
        m.box(long, 0.18, 0.2).at(0, 0, 0.1).paint(foot)
        m.box(wide, 0.14, THICK + 0.1).at(0, wall, -THICK / 2).paint(cap)

    return face


def shaft_wall(m, long, high, edge):
    """The walls of the downpour: smooth and dark, for what goes by on them is the page's."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("nightIce")
    for x in (-long / 2 + 0.2, long / 2 - 0.2):
        m.box(0.34, high, 0.16).at(x, 0, 0.08).paint("canvasBlue")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("fishBlue")


def hewn(m, long, high, edge):
    """The quarry: a wall with the steps still in it where blocks were taken out."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("fenStoneWet")
    count = max(2, round(long / 1.25))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        tall = high * (0.35 + 0.55 * ((i * 5 + edge.way * 3) % 4) / 3)
        m.box(each - 0.05, tall, 0.1 + 0.08 * (i % 2)).at(x, 0, 0.07).paint("fenStone" if (i + edge.way) % 2 else "crevasseDeep")
        for k in range(3):
            m.box(0.05, 0.3, 0.05).tilt(z=24).at(x - 0.3 + k * 0.3, tall * 0.4, 0.2).paint("fenStoneTop")
    m.box(wide, 0.14, THICK + 0.08).at(0, high, -THICK / 2).paint("fenStoneTop")


def drizzle_floor(m, room, outline, y, free):
    """Two ledges, and between them thirty stones in black water. The page has them light up and ring."""
    size, columns, rows, near = 1.4, 5, 6, 2.4
    m.box(7.5, 0.1, 9.0).at(0, y - 0.09, near - size * 2.5).paint("dropRock")
    for z0, z1 in ((3.16, 5.4), (-7.6, -5.36)):
        for i in range(5):
            m.box(1.46, 0.12, z1 - z0 - 0.04).at(-3 + i * 1.5, y - 0.09, (z0 + z1) / 2).paint(("shoreBlue", "shoreBlueDark")[i % 2])
        m.box(7.5, 0.16, 0.16).at(0, y - 0.09, z0 if z0 > 0 else z1).paint("poolMint")
    for i in range(columns):
        for j in range(rows):
            colour = ("fenStoneTop", "fenStone")[(i + j) % 2]
            m.box(size - 0.16, 0.12, size - 0.16).at((i - 2) * size, y - 0.09, near - j * size).bevel(0.03).paint(colour)


def raft_floor(m, room, outline, y, free):
    """A raft that fits the room but for a hand's breadth, and the water that carries it."""
    m.box(9.2, 0.06, 9.2).at(0, y - 0.1, 0).paint("canvasBlue")
    for i in range(12):
        x = -4.0 + i * 8.0 / 11
        long = 8.2 - 0.3 * (i % 3)
        m.box(0.66, 0.14, long).at(x, y - 0.1, 0.05 * (i % 2)).paint(("tentOrangeDark", "woodPale", "tentOrange", "woodPale")[i % 4])
    for z in (-3.3, 3.3):
        m.box(8.3, 0.07, 0.24).at(0, y + 0.03, z).paint("rope")


def steam_floor(m, room, outline, y, free):
    tiles(("rustStone", "kilnBrick", "rustStoneTop"), 1.05, gap=0.05)(m, room, outline, y, free)
    # Pipes of brass from each vent to the plates on either side of it.
    for i in range(4):
        a = i / 4 * math.tau
        for s in (-1, 1):
            b = a + s * math.tau / 8
            x0, z0, x1, z1 = 2.4 * math.sin(a), 2.4 * math.cos(a), 2.6 * math.sin(b), 2.6 * math.cos(b)
            long, turn = math.hypot(x1 - x0, z1 - z0), math.degrees(math.atan2(x1 - x0, z1 - z0))
            m.box(0.16, 0.05, long).turn(turn).at((x0 + x1) / 2, y - 0.01, (z0 + z1) / 2).paint("brass")


def dust_floor(m, room, outline, y, free):
    """Dust, laid by nine hundred years of nobody, in one drift after another."""
    m.land(outline, y, y - 0.05).paint("dustWhite")
    for i in range(7):
        a, r = i * 2.4, 1.4 + 0.42 * i
        m.ball(0.6 + 0.08 * (i % 3), 1).scale(1.7, 0.09, 0.8).turn(i * 41).at(r * math.sin(a), y - 0.05, r * math.cos(a)).paint("dustShade" if i % 2 else "sparkWhite")


drizzle = Room(FILE, "drizzle-room", GROUP)
drizzle.floor(drizzle_floor, stub="shoreBlueDark", under="belowRock")
drizzle.walls(courses("shoreBlue", "shoreBlueDark", "fenStoneTop", "dropRock", carved="fenStoneTop"))

downpour = Room(FILE, "downpour-room", GROUP)
downpour.floor(raft_floor, stub="fishBlue", under="belowRock")
downpour.walls(shaft_wall)

steam = Room(FILE, "steam-room", GROUP)
steam.floor(steam_floor, stub="kilnBrick", under="rustStoneDark")
steam.walls(courses("blush", "roofDark", "kilnBrick", "rustStoneDark", carved="rustStoneTop"))

dew = Room(FILE, "dew-room", GROUP)
dew.floor(tiles(("steamBright", "springTurf", "leavesLight", "springTurf"), 0.9, gap=0.0, high=0.02), stub="steamGreen", under="steamDark")
dew.walls(courses("ruinMoss", "steamGreen", "steamVein", "steamDark", carved="steamLime"))

dry = Room(FILE, "dry-room", GROUP)
dry.floor(dust_floor, stub="dustShade", under="dawnAsh")
dry.walls(plain("shoreDry", "dustShade", "sparkWhite", foot_high=0.36))

hall = Room(FILE, "round-hall", GROUP)
hall.floor(tiles(("rustStoneTop", "rustStone", "rustStoneTop", "bluffRock"), 1.2, gap=0.05), stub="rustStone", under="rustStoneDark")
hall.walls(courses("rustStone", "rustStoneDark", "rustStoneTop", "rustStoneDark", carved="rustStoneTop"))

house = Room(FILE, "gardener-house", GROUP)
house.floor(boards(("plank", "crate", "plank", "barrel"), wide=0.5), stub="post", under="steamRoot")
house.walls(plain("wallYellow", "crateDark", "crate", band="tentOrange", foot_high=0.8))

cave = Room(FILE, "under-the-fall", GROUP)
cave.floor(tiles(("fenStone", "crevasseDeep", "fenStone", "fenStoneWet"), 1.5, gap=0.06), stub="fenStone", under="belowRock", rim="fenStoneTop")
cave.walls(hewn)


# --- At every door ------------------------------------------------------------------


MATS = tuple((main, brk) for main, _, brk in HUES) + (("tentOrange", "steamGreen"), ("fenStone", "sparkWhite"))


@thing("asking-mat", 7)
def asking_mat(m, v):
    """A worn slab before a door, in the colour of what is behind it."""
    main, edge = MATS[v]
    m.box(1.7, 0.05, 0.9).paint(main)
    for x in (-0.72, 0.72):
        m.box(0.1, 0.07, 0.9).at(x, 0, 0).paint(edge)
    m.stands()


def sign(m, i, y, z, colour="poolMint"):
    """The signs over the doors outside, once more: five kinds of rain, a root and a stair."""
    dot = lambda u, w, s=0.1: m.box(s, s * 1.3, 0.05).at(u, y + w, z).paint(colour).use("flame")
    if i == 0:
        for u, w in ((-0.24, 0.12), (0.04, 0.2), (0.24, 0.0), (-0.08, -0.1), (0.14, -0.28), (-0.28, -0.26)):
            dot(u, w)
    elif i == 1:
        for k in range(4):
            m.box(0.09, (0.4, 0.62, 0.66, 0.44)[k], 0.05).at(-0.27 + k * 0.18, y - 0.3, z).paint(colour).use("flame")
    elif i == 2:
        for k in range(3):
            for j in range(3):
                m.box(0.2, 0.07, 0.05).tilt(z=32 if j % 2 else -32).at(-0.2 + j * 0.2, y - 0.24 + k * 0.2, z).paint(colour).use("flame")
    elif i == 3:
        for k in range(6):
            a = k / 6 * math.tau
            dot(math.cos(a) * 0.3, math.sin(a) * 0.3 - 0.06, 0.12)
        dot(0, -0.08, 0.2)
    elif i == 4:
        for k in range(8):
            a = k / 8 * math.tau
            m.box(0.17, 0.08, 0.05).tilt(z=math.degrees(a) + 90).at(math.cos(a) * 0.3, y + math.sin(a) * 0.3 - 0.03, z).paint(colour).use("flame")
    elif i == 5:
        for k, (u, w, lean) in enumerate(((0, -0.3, 0), (-0.1, 0.0, 30), (0.12, 0.05, -34))):
            m.box(0.09, 0.36, 0.05).tilt(z=lean).at(u, y + w, z).paint("steamLime").use("flame")
    else:
        for k in range(4):
            m.box(0.2, 0.09, 0.05).at(-0.24 + k * 0.16, y + 0.2 - k * 0.15, z).paint("sparkWhite").use("flame")


@thing("rain-arch", 7, sits="wall")
def rain_arch(m, v):
    """A way through a wall: two posts, a lintel with its sign on it, and the dark or the light beyond."""
    main, dark, _ = HUES[v] if v < 5 else (("steamRootTop", "steamRoot", "steamLime"), ("fenStone", "fenStoneWet", "sparkWhite"))[v - 5]
    for s in (-1, 1):
        m.box(0.36, 2.5, 0.34).at(s * 0.98, 0, 0.17).paint(main)
        m.box(0.5, 0.26, 0.44).at(s * 0.98, 0, 0.2).paint(dark)
    m.box(2.6, 0.5, 0.4).at(0, 2.5, 0.2).paint(main)
    m.box(2.8, 0.14, 0.48).at(0, 3.0, 0.22).paint(dark)
    m.box(1.6, 2.5, 0.14).at(0, 0, 0.07).paint("belowRock")
    m.box(1.1, 0.08, 0.6).at(0, 0, 0.4).paint(dark)
    # What falls through it on to the floor.
    m.box(1.3, 0.5, 0.03).at(0, 0, 0.15).paint(main).use("flame")
    m.cylinder(0.42, 0.06, 10).tilt(x=90).at(0, 2.76, 0.38).paint(dark)
    sign(m, v, 2.8, 0.46)
    m.light(0, 2.6, 0.7)


# --- Six figures, which two of the rooms speak in ----------------------------------------


FIGURES = ("steamLime", "steamBright", "jugLip", "coralLavender", "parasolRed", "sunGold")


def figure(m, i, y=0.0, size=1.0):
    """One of the six, lying on its back: about 0.8 m across, its top towards -z."""
    colour = FIGURES[i]

    def bit(w, d, x, z, paint=colour, turn=0, up=0.0):
        m.box(w * size, 0.05, d * size).turn(turn).at(x * size, y + up, z * size).paint(paint).use("flame")

    if i == 0:
        # A frog from the front: two eyes, a wide mouth, two hands.
        bit(0.64, 0.36, 0, 0.04)
        bit(0.2, 0.2, -0.2, -0.22)
        bit(0.2, 0.2, 0.2, -0.22)
        bit(0.09, 0.1, -0.2, -0.24, "eye", up=0.02)
        bit(0.09, 0.1, 0.2, -0.24, "eye", up=0.02)
        bit(0.44, 0.07, 0, 0.08, "eye", up=0.02)
        bit(0.16, 0.14, -0.26, 0.3)
        bit(0.16, 0.14, 0.26, 0.3)
    elif i == 1:
        # A leaf, with its veins.
        for w, z in ((0.2, -0.32), (0.44, -0.18), (0.54, 0.0), (0.44, 0.16)):
            bit(w, 0.17, 0, z)
        bit(0.06, 0.8, 0, 0.02, "steamVein", up=0.02)
        for s in (-1, 1):
            bit(0.28, 0.05, s * 0.12, -0.08, "steamVein", s * 34, 0.02)
    elif i == 2:
        # A jug, its lip turned over.
        bit(0.36, 0.44, 0, 0.12)
        bit(0.24, 0.16, 0, 0.36)
        bit(0.6, 0.14, 0, -0.16, "steamLime")
        bit(0.12, 0.3, 0.32, -0.3, "steamLime", 24)
    elif i == 3:
        # A snail.
        bit(0.76, 0.14, 0.0, 0.26)
        bit(0.46, 0.42, 0.1, 0.0, "clothPurple")
        bit(0.22, 0.2, 0.1, 0.0, up=0.02)
        bit(0.07, 0.3, -0.32, 0.08)
        bit(0.07, 0.3, -0.2, 0.08)
    elif i == 4:
        # An umbrella.
        bit(0.32, 0.12, 0, -0.32)
        bit(0.6, 0.12, 0, -0.2)
        bit(0.8, 0.14, 0, -0.08)
        bit(0.07, 0.48, 0, 0.2, "sparkWhite")
        bit(0.2, 0.07, 0.08, 0.4, "sparkWhite")
    else:
        # A moon on her back, and a star.
        for a in range(7):
            t = math.radians(200 + a * 30)
            bit(0.24, 0.2, 0.28 * math.sin(t), 0.02 - 0.28 * math.cos(t) * -1, turn=math.degrees(t))
        bit(0.14, 0.14, 0.18, -0.2, "sparkWhite", 45)


@thing("figure-mark", 6)
def figure_mark(m, v):
    """A figure by itself, for the page to lay on a plate, a dial or a wall."""
    figure(m, v)
    m.stands()


@thing("figure-stone", 6)
def figure_stone(m, v):
    """A squat stone at the edge of the raft with one figure on its top."""
    m.lathe([(0.5, 0), (0.46, 0.34), (0.56, 0.42), (0.56, 0.52)], 8).paint("fishBlue")
    m.cylinder(0.48, 0.05, 8).at(0, 0.5, 0).paint("nightIceDark")
    figure(m, v, 0.55, 0.92)


# --- Drizzle -----------------------------------------------------------------------------


@thing("drizzle-lamps", sits="wall")
def drizzle_lamps(m, v):
    """A string of small lamps over the ledge on the far side, so that one sees that there is one."""
    m.box(6.4, 0.05, 0.05).at(0, 3.12, 0.16).paint("rope")
    for i in range(7):
        x = -2.85 + i * 0.95
        if abs(x) < 1.2 and i == 3:
            continue
        drop = 0.18 + 0.12 * ((i * 2) % 3)
        m.box(0.03, drop, 0.03).at(x, 3.12 - drop, 0.16).paint("rope")
        m.box(0.2, 0.26, 0.2).at(x, 2.86 - drop, 0.16).paint("lantern").use("flame")
        m.box(0.26, 0.05, 0.26).at(x, 3.12 - drop, 0.16).paint("brass")
    m.light(-1.9, 2.6, 0.5)
    m.light(1.9, 2.6, 0.5)


# --- Downpour -----------------------------------------------------------------------------


@thing("flood-chain")
def flood_chain(m, v):
    """A chain that comes up through the raft, with a ring to pull: up lets water in, down lets it go."""
    m.lathe([(0.52, 0), (0.46, 0.2), (0.3, 0.26)], 8).paint("iron")
    for i in range(6):
        wide = (0.2, 0.09)[i % 2]
        m.box(wide, 0.24, 0.29 - wide).at(0, 0.24 + i * 0.2, 0).paint("brass" if i % 2 else "sunGold")
    m.box(0.62, 0.12, 0.12).at(0, 1.42, 0).paint("sunGold")
    for s in (-1, 1):
        m.box(0.12, 0.36, 0.12).at(s * 0.27, 1.5, 0).paint("sunGold")
    m.box(0.62, 0.12, 0.12).at(0, 1.84, 0).paint("sunGold")
    m.box(0.26, 0.26, 0.26).at(0, 1.96, 0).paint("lantern").use("flame")
    m.light(0, 2.1, 0.2)


@thing("flood-plaque", sits="wall")
def flood_plaque(m, v):
    """What is carved into the wall of the shaft at each height: a frame, for a figure the page puts in it."""
    m.box(1.7, 1.7, 0.1).at(0, 0, 0.02).paint("fishBlue")
    m.box(1.4, 1.4, 0.06).at(0, 0.15, 0.08).paint("nightIceDark")
    for x in (-0.85, 0.85):
        for y in (0, 1.7):
            m.box(0.24, 0.24, 0.16).at(x, y - 0.12, 0.05).paint("iceBlue")


@thing("flood-course", sits="wall")
def flood_course(m, v):
    """One course of the shaft, 8 m long. The page has them sink past, and one feels that one is rising."""
    for i in range(6):
        m.box(1.28, 0.1, 0.12).at(-3.4 + i * 1.36, 0, 0.05).paint("canvasBlue" if i % 2 else "fishBlue")


# --- Steam ----------------------------------------------------------------------------------


@thing("cold-plate")
def cold_plate(m, v):
    """A plate of polished stone in the floor. Whatever is written on it needs steam to be read."""
    m.cylinder(0.98, 0.05, 12).paint("brass")
    m.cylinder(0.86, 0.07, 12).paint("ashDark")
    m.box(0.5, 0.08, 0.1).turn(30).at(-0.2, 0, -0.3).paint("ashWarm")
    m.stands()


@thing("floor-vent")
def steam_vent(m, v):
    """A grate with a wheel beside it."""
    m.cylinder(0.56, 0.08, 8).paint("iron")
    for i in range(4):
        m.box(0.86, 0.11, 0.08).at(0, 0, -0.27 + i * 0.18).paint("rockDark")
    m.box(0.1, 0.62, 0.1).at(0.66, 0, 0).paint("brass")
    with m.group() as wheel:
        m.cylinder(0.27, 0.07, 8).paint("parasolRed")
        m.cylinder(0.1, 0.12, 6).paint("sunGold")
    wheel.at(0.66, 0.62, 0)
    m.stands()


@thing("figure-dial")
def figure_dial(m, v):
    """A stone with a slanting top, on which the page lays the figure it shows."""
    m.box(1.0, 0.5, 0.7).paint("rustStoneDark")
    m.loft(
        [
            [(-0.56, 0.5, -0.46), (0.56, 0.5, -0.46), (0.56, 0.5, 0.42), (-0.56, 0.5, 0.42)],
            [(-0.56, 1.0, -0.46), (0.56, 1.0, -0.46), (0.56, 0.62, 0.42), (-0.56, 0.62, 0.42)],
        ]
    ).paint("kilnBrick")
    m.box(0.9, 0.06, 0.8).tilt(x=23).at(0, 0.76, -0.02).paint("eye")


# --- Dew --------------------------------------------------------------------------------------


@thing("dew-peg")
def dew_peg(m, v):
    """A peg to turn, grown out of the floor, with a thread that goes up from it into the dark."""
    limb(m, [(0, 0, 0, 0.14), (0.05, 0.5, 0, 0.1), (0, 0.9, 0, 0.12)], "steamGreen", 6)
    m.box(0.62, 0.14, 0.16).at(0, 0.86, 0).paint("blossom")
    for s in (-1, 1):
        m.ball(0.11).at(s * 0.32, 0.82, 0).paint("oddRose")
    m.box(0.03, 2.6, 0.03).at(0, 0.9, 0).paint("sparkWhite")
    for a in (0.1, 0.45, 0.8):
        blade(m, [polar(0.08, a, 0.02), polar(0.3, a, 0.2), polar(0.5, a, 0.06)], (0.05, 0.14, 0), "steamLime", 0.2)


@thing("dew-bowl")
def dew_bowl(m, v):
    """A bowl like a flower that has shut half way, waiting to be given something."""
    for k in range(7):
        a = k / 7
        blade(m, [polar(0.2, a, 0.1), polar(0.8, a, 0.24), polar(1.04, a, 0.7)], (0.2, 0.6, 0.12), "blossom" if k % 2 else "oddRose", 0.12)
    m.lathe([(0.3, 0), (0.7, 0.22), (0.76, 0.4)], 9).paint("coralPink")
    m.cylinder(0.64, 0.05, 9).at(0, 0.36, 0).paint("poolMint").use("flame")
    m.light(0, 0.8, 0)


@thing("dew-thread", sits="free")
def dew_thread(m, v):
    """One thread of the web, 2.4 m from end to end, hung by its middle: the page tilts it."""
    m.box(2.4, 0.05, 0.05).paint("sparkWhite")
    for s in (-1, 1):
        m.box(0.08, 0.16, 0.08).at(s * 1.2, -0.06, 0).paint("steamLime")
    m.box(0.16, 0.16, 0.16).at(0, -0.06, 0).paint("steamBright")


@thing("dew-drop", sits="free")
def dew_drop(m, v):
    """A drop with a light in it, for the page to run along a thread and to let fall."""
    m.lathe([(0, -0.18), (0.13, -0.1), (0.17, 0.02), (0.08, 0.16), (0, 0.3)], 7).paint("poolFilm").use("flame")
    m.box(0.07, 0.07, 0.04).at(-0.06, 0.0, 0.13).paint("sparkWhite").use("flame")


# --- Dry ---------------------------------------------------------------------------------------


@thing("worn-feet")
def worn_feet(m, v):
    """A round slab with the print of two feet in it, worn there by somebody who knew how to wait."""
    m.cylinder(1.15, 0.07, 14).paint("dawnAshLight")
    m.cylinder(1.0, 0.09, 14).paint("shoreDry")
    for s in (-1, 1):
        m.box(0.26, 0.1, 0.52).turn(s * 7).at(s * 0.23, 0, 0.02).paint("shoreTrunkDark")
        m.box(0.22, 0.105, 0.18).turn(s * 7).at(s * 0.2, 0, -0.32).paint("shoreTrunkDark")
    m.stands()


# --- The round hall --------------------------------------------------------------------------------


@thing("hall-plan")
def hall_plan(m, v):
    """The plan of the temple, laid in its floor: a line from the wheel to every door, in the colour behind it."""
    colours = ("shoreBlue", "canvasBlue", "blush", "steamLime", "dustWhite")
    for i, colour in enumerate(colours):
        a = math.radians((270, 225, 180, 135, 90)[i])
        for k in range(6):
            r = 2.3 + k * 0.58
            m.box(0.34, 0.03, 0.42).turn(math.degrees(a)).at(r * math.sin(a), 0, r * math.cos(a)).paint(colour)
    for k in range(18):
        a = k / 18 * math.tau
        m.box(0.62, 0.025, 0.14).turn(math.degrees(a)).at(2.05 * math.sin(a), 0, 2.05 * math.cos(a)).paint("sunGold")
    m.stands()


@thing("rain-wheel")
def rain_wheel(m, v):
    """The wheel: a table of stone in five fields, one for each rain. What points at one of them is the page's."""
    m.lathe([(1.2, 0), (1.1, 0.2), (0.86, 0.5), (0.9, 0.62)], 10).paint("rustStoneDark")
    m.cylinder(1.36, 0.16, 15).at(0, 0.62, 0).paint("rustStoneTop")
    colours = ("shoreBlue", "canvasBlue", "blush", "steamLime", "dustWhite")
    for i, colour in enumerate(colours):
        a0 = math.radians((270, 225, 180, 135, 90)[i] - 21)
        arc = [a0 + math.radians(42) * k / 3 for k in range(4)]
        outer = [(1.24 * math.sin(a), 1.24 * math.cos(a)) for a in arc]
        inner = [(0.5 * math.sin(a), 0.5 * math.cos(a)) for a in reversed(arc)]
        ring = outer + inner
        m.loft([[(x, 0.77, z) for x, z in ring], [(x, 0.83, z) for x, z in ring]]).paint(colour)
    m.stands(2.5)


@thing("wheel-hand", sits="free")
def wheel_hand(m, v):
    """The hand of the wheel, long towards +z, with a drop of light at its end."""
    m.cylinder(0.3, 0.26, 8).paint("sunGold")
    m.box(0.16, 0.12, 1.1).at(0, 0.06, 0.5).paint("sunGold")
    m.box(0.12, 0.1, 0.5).at(0, 0.06, -0.4).paint("brass")
    m.lathe([(0.0, 0), (0.17, 0.08), (0.19, 0.2), (0.1, 0.34), (0, 0.48)], 8).at(0, 0.12, 1.0).paint("poolMint").use("flame")
    m.lathe([(0.12, 0.26), (0.05, 0.5), (0.16, 0.66), (0, 0.8)], 7).paint("poolTurquoise").use("flame")


# --- The gardener's house ------------------------------------------------------------------------------


@thing("great-root")
def great_root(m, v):
    """It came in by the corner, some centuries ago, and has made itself comfortable. It has a cushion."""
    limb(m, [(-1.6, 2.9, -1.4, 0.5), (-0.9, 1.7, -0.7, 0.44), (-0.2, 0.7, 0.0, 0.4), (0.7, 0.34, 0.5, 0.3), (1.6, 0.12, 0.7, 0.12)], "steamRootTop", 7)
    limb(m, [(-0.7, 1.4, -0.6, 0.3), (0.3, 1.0, -0.9, 0.22), (1.3, 0.3, -1.0, 0.1)], "steamRoot", 6)
    limb(m, [(-0.4, 0.8, 0.0, 0.28), (-0.8, 0.3, 0.9, 0.2), (-1.0, 0.05, 1.6, 0.08)], "steamRoot", 6)
    m.ball(0.42).scale(1.2, 0.42, 1).at(0.3, 0.66, 0.3).paint("tentOrange")
    for i, (x, y, z) in enumerate(((-0.5, 1.5, 0.0), (0.8, 0.7, 0.4), (0.4, 1.2, -0.8), (-1.0, 2.2, -0.5))):
        for a in (0.1, 0.5):
            blade(m, [(x, y, z), (x + 0.24 * math.cos(a * 6 + i), y + 0.26, z + 0.24 * math.sin(a * 6 + i)), (x + 0.44 * math.cos(a * 6 + i), y + 0.12, z + 0.44 * math.sin(a * 6 + i))], (0.04, 0.16, 0), "steamBright", 0.2)


@thing("potting-table")
def potting_table(m, v):
    """The table: seedlings, a lamp that is still lit, and plans of the temple, held down with a trowel."""
    m.box(3.0, 0.12, 1.1).at(0, 0.84, 0).paint("plankDark")
    for x in (-1.36, 1.36):
        for z in (-0.42, 0.42):
            m.box(0.16, 0.84, 0.16).at(x, 0, z).paint("post")
    m.box(2.7, 0.08, 0.8).at(0, 0.28, 0).paint("plank")
    for i, x in enumerate((-1.0, -0.5, 0.0)):
        m.cone(0.2, 0.3, 7).tilt(x=180).at(x, 0.66, 0).paint("kilnBrick")
        m.cylinder(0.2, 0.24, 8, 0.24).at(x - 0.1, 0.96, -0.28).paint("kilnBrick")
        m.box(0.05, 0.22 + 0.1 * i, 0.05).at(x - 0.1, 1.18, -0.28).paint("steamLime").use("leaves")
        m.ball(0.14).at(x - 0.1, 1.34 + 0.1 * i, -0.28).paint("steamBright").use("leaves")
    m.box(1.0, 0.03, 0.7).turn(-6).at(0.55, 0.96, 0.08).paint("lampPaper")
    for i in range(5):
        m.box(0.2, 0.02, 0.16).turn(-6).at(0.22 + (i % 3) * 0.3, 0.99, -0.06 + (i // 3) * 0.24).paint("rustStone")
    m.box(0.2, 0.02, 0.16).turn(-6).at(0.86, 0.99, 0.22).paint("parasolRed")
    m.box(0.09, 0.06, 0.5).turn(50).at(1.15, 0.98, 0.26).paint("fishSilver")
    m.box(0.24, 0.36, 0.24).at(1.3, 0.96, -0.3).paint("lantern").use("flame")
    m.box(0.3, 0.06, 0.3).at(1.3, 1.32, -0.3).paint("brass")
    m.light(1.2, 1.7, 0.1)


@thing("gardener-bed")
def gardener_bed(m, v):
    """A bed for two, made, with a spade tucked in on one side."""
    m.box(2.0, 0.42, 2.3).paint("crateDark")
    m.box(1.86, 0.18, 2.1).at(0, 0.4, 0).paint("canvas")
    m.box(1.92, 0.16, 1.4).at(0, 0.5, 0.36).paint("clothGreen")
    for i in range(3):
        for j in range(2):
            m.box(0.3, 0.03, 0.3).turn(45).at(-0.6 + i * 0.6, 0.65, 0.1 + j * 0.6).paint("tentOrange" if (i + j) % 2 else "coralYellow")
    for x in (-0.48, 0.48):
        m.box(0.7, 0.2, 0.42).at(x, 0.54, -0.78).paint("sparkWhite")
    m.box(2.1, 1.0, 0.14).at(0, 0, -1.16).paint("crate")
    # The spade, with its handle on the other pillow.
    m.box(0.07, 0.07, 1.2).at(0.48, 0.7, -0.3).paint("woodPale")
    m.box(0.3, 0.07, 0.1).at(0.48, 0.72, -0.88).paint("woodPale")


@thing("pot-tower", 2)
def pot_tower(m, v):
    """Pots in pots in pots, with something growing out of the lowest."""
    for i in range(5 + v):
        m.cylinder(0.32, 0.36, 9, 0.38).turn(i * 17).at(0.03 * ((i * 2) % 3 - 1), i * 0.25, 0).paint("kilnBrick" if (i + v) % 3 else "rustStoneTop")
    top = 0.36 + (4 + v) * 0.25
    m.cylinder(0.32, 0.04, 9).at(0, top - 0.06, 0).paint("bogWood")
    for a in ((0.1, 0.4, 0.75) if v else (0.25, 0.8)):
        blade(m, [polar(0.02, a, top), polar(0.2, a, top + 0.4), polar(0.5, a, top + 0.3)], (0.04, 0.16, 0), "steamLime", 0.2)
    m.cylinder(0.28, 0.3, 9, 0.34).tilt(z=80).at(0.75, 0.2, 0.2).paint("kilnBrick")


@thing("watering-can")
def watering_can(m, v):
    """The largest watering can there is. It has not been needed once."""
    m.cylinder(0.52, 0.86, 10, 0.44).paint("verdigris")
    for y in (0.06, 0.76):
        m.cylinder(0.55, 0.08, 10).at(0, y, 0).paint("bronzeDark")
    m.box(0.15, 1.1, 0.15).tilt(z=-46).at(0.44, 0.24, 0).paint("bronze")
    m.cylinder(0.24, 0.1, 9, 0.3).tilt(z=-46).at(1.2, 0.94, 0).paint("sunGold")
    limb(m, [(-0.44, 0.2, 0, 0.06), (-0.86, 0.6, 0, 0.06), (-0.6, 1.1, 0, 0.06), (-0.1, 1.1, 0, 0.06)], "bronzeDark", 5)
    m.cylinder(0.36, 0.03, 9).at(0, 0.85, 0).paint("dustShade")


@thing("seed-wall", sits="wall")
def seed_wall(m, v):
    """Forty small drawers, one for each kind of seed, and one that is open."""
    m.box(4.6, 1.5, 0.3).at(0, 1.35, 0.15).paint("crateDark")
    for i in range(8):
        for j in range(4):
            out = 0.36 if (i, j) == (5, 1) else 0.33
            x, y = -1.98 + i * 0.566, 1.42 + j * 0.35
            m.box(0.5, 0.29, out).at(x, y, out / 2).paint(("crate", "woodPale", "crate", "wallYellow")[(i * 3 + j) % 4])
            m.box(0.09, 0.09, 0.05).at(x, y + 0.1, out + 0.02).paint("brass")
    m.box(0.44, 0.2, 0.3).at(0.85, 1.8, 0.48).paint("crate")
    m.ball(0.12).at(0.85, 1.98, 0.48).paint("steamBright")
    m.box(4.8, 0.1, 0.4).at(0, 2.86, 0.2).paint("crate")
    for x in (-1.7, -0.3, 1.5):
        m.cylinder(0.17, 0.2, 8, 0.2).at(x, 2.96, 0.2).paint("kilnBrick")
        for k in range(3):
            m.box(0.06, 0.5 - 0.1 * k, 0.04).at(x - 0.14 + k * 0.14, 2.62 - 0.1 * (k % 2), 0.4).paint("steamLime").use("leaves")


# --- Behind the fall ----------------------------------------------------------------------------------------


@thing("bare-lamp")
def bare_lamp(m, v):
    """A hook in the rock, and one lamp with no glass in it."""
    m.box(0.5, 0.3, 0.5).paint("fenStoneWet")
    m.box(0.12, 2.0, 0.12).at(0, 0.2, 0).paint("iron")
    m.box(0.6, 0.09, 0.09).at(0.24, 2.1, 0).paint("iron")
    m.box(0.03, 0.3, 0.03).at(0.5, 1.84, 0).paint("iron")
    m.lathe([(0.06, 0), (0.16, 0.12), (0.14, 0.28), (0.05, 0.42)], 7).at(0.5, 1.42, 0).paint("sparkWhite").use("flame")
    m.light(0.5, 1.7, 0.2)


@thing("cut-block", 2)
def cut_block(m, v):
    """A block that was cut, squared and never fetched."""
    if v == 0:
        m.box(1.6, 1.0, 1.1).bevel(0.05).paint("rustStone")
        m.box(1.4, 0.05, 0.9).at(0, 1.0, 0).paint("rustStoneTop")
        for k in range(4):
            m.box(0.05, 0.5, 0.05).tilt(z=20).at(-0.5 + k * 0.32, 0.25, 0.57).paint("rustStoneTop")
        return
    m.box(1.2, 0.6, 0.9).bevel(0.05).paint("rustStoneDark")
    m.box(0.8, 0.5, 0.7).turn(16).at(0.1, 0.6, 0).bevel(0.04).paint("rustStone")
    # A mallet, put down for a moment.
    m.box(0.07, 0.6, 0.07).tilt(z=72).at(0.35, 1.14, 0.1).paint("woodPale")
    m.box(0.22, 0.24, 0.34).at(-0.2, 1.1, 0.1).paint("iron")


@thing("quarry-sledge")
def quarry_sledge(m, v):
    """A sledge for stone, with a rope that has grown into the floor."""
    for x in (-0.5, 0.5):
        m.box(0.2, 0.24, 2.0).at(x, 0, 0).paint("bogWood")
    for i in range(5):
        m.box(1.3, 0.12, 0.26).at(0, 0.24, -0.8 + i * 0.4).paint("fenWood")
    for k in range(6):
        m.box(0.09, 0.07, 0.3).turn(20 * (-1) ** k).at(0.1 * (-1) ** k, 0, 1.2 + k * 0.24).paint("rope")


@thing("quarry-tally", sits="wall")
def quarry_tally(m, v):
    """A stroke for every day without rain, in rows of ten. The last row stops at four, beside a hand."""
    for row in range(7):
        for i in range(4 if row == 6 else 10):
            y = 0.6 + (5 - row if row < 6 else -1) * 0.3 + (0.3 if row < 6 else 0.3)
            m.box(0.06, 0.2, 0.05).at(-1.9 + i * 0.2, y - 0.3, 0.2).paint("sparkWhite")
    # The hand.
    m.box(0.26, 0.26, 0.05).at(0.8, 0.7, 0.2).paint("poolMint")
    for k in range(4):
        m.box(0.05, 0.22 - 0.03 * abs(k - 1.5), 0.05).at(0.71 + k * 0.065, 0.95, 0.2).paint("poolMint")
    m.box(0.16, 0.06, 0.05).tilt(z=-30).at(0.98, 0.78, 0.2).paint("poolMint")


@thing("fall-mouth", sits="wall")
def fall_mouth(m, v):
    """The way out through the back of the fall: a low mouth, and the light of the day in water."""
    m.box(2.2, 2.0, 0.14).at(0, 0, 0.04).paint("fenStoneWet")
    for i in range(6):
        m.box(0.26, 1.6 - 0.12 * abs(i - 2.5), 0.06).at(-0.7 + i * 0.28, 0, 0.12).paint(("poolFilm", "poolMint", "poolTurquoise")[i % 3]).use("flame")
    m.box(1.9, 0.05, 0.7).at(0, 0, 0.5).paint("poolMint")
    m.light(0, 1.0, 0.5)

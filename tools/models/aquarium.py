"""
The aquarium hall (task 2.13): its rooms, its tanks and what goes in them.

A hall is seen from above at an angle, so each room is a floor and four walls
apart from each other: the page leaves out the walls that stand between the
camera and the room. The rooms and the sizes of the tanks are game data in
packages/content/src/maps/aquariumHall.json, which this script reads.

A wall's inner face is at z = 0 and faces +z. A tank frame's water begins at
its stand and is open at the top; the page draws the water and the glass.
Decorations are built at the size they have in the smallest tank.
"""

import json
import math
import os

from kit import model

GROUP = "aquarium"

with open(
    os.path.join(
        os.path.dirname(os.path.abspath(__file__)),
        "..", "..", "packages", "content", "src", "maps", "aquariumHall.json",
    ),
    encoding="utf-8",
) as _file:
    SHAPE = json.load(_file)

WALL = 0.4
DOOR_HEIGHT = 2.9
# The way in, in the first room's front wall.
FRONT_DOOR = 2.4

# Each room's look: floor and its second colour, wall, wainscot, trim, pillars.
STYLES = {
    "lamplit": ("plankDark", "plank", "wallYellow", "plankDark", "door", "post"),
    "harbour": ("post", "plankDark", "wallBlue", "roofBlue", "post", "plankDark"),
    "gallery": ("rockDark", "rock", "clothTeal", "clothNavy", "brass", "rockLight"),
    "great": ("clothNavy", "rockDark", "roofBlue", "clothNavy", "brass", "rockLight"),
    "reef": ("ivory", "ivoryLight", "blossomLight", "ivoryDark", "coralPink", "ivoryLight"),
}


def piece(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def slab(m, x0, z0, x1, z1, y0, y1):
    """A flat box between two corners."""
    return m.box(x1 - x0, y1 - y0, z1 - z0).at((x0 + x1) / 2, y0, (z0 + z1) / 2)


# ---------------------------------------------------------------- rooms


def floor_of(room):
    """The floor, about the middle of the room, with a sill at each doorway into it."""
    x0, z0, x1, z1 = room["floor"]
    mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    w, d = x1 - x0, z1 - z0
    dark, lit, _, _, trim, _ = STYLES[room["style"]]

    def build(m, v):
        slab(m, -w / 2 - WALL, -d / 2 - WALL, w / 2 + WALL, d / 2 + WALL, -0.6, -0.04).paint(dark)
        if room["style"] in ("lamplit", "harbour"):
            # Boards, every other one a shade lighter, cut at different places.
            for i in range(int(d)):
                cut = -w / 2 + w * (0.3 + 0.4 * ((i * 5) % 7) / 6)
                z = -d / 2 + i
                slab(m, -w / 2, z + 0.03, cut - 0.03, z + 0.97, -0.04, 0).paint(lit if i % 2 else dark)
                slab(m, cut + 0.03, z + 0.03, w / 2, z + 0.97, -0.04, 0).paint(dark if i % 3 else lit)
        else:
            # Large flags laid like a chessboard, with a border round them.
            step = 2 if w < 30 else 4
            slab(m, -w / 2, -d / 2, w / 2, d / 2, -0.04, -0.02).paint(dark)
            for i in range(int(w // step)):
                for j in range(int(d // step)):
                    if (i + j) % 2:
                        x, z = -w / 2 + i * step, -d / 2 + j * step
                        slab(m, x, z, x + step, z + step, -0.02, 0).paint(lit)
        if "from" in room:
            a0, b0, a1, b1 = room["from"]["doorway"]
            slab(m, a0 - mx, b0 - mz, a1 - mx, b1 - mz, -0.5, 0.01).paint(trim)

    return build


def openings(room, side):
    """Where doors are in one of a room's walls, as (place along it, width)."""
    x0, z0, x1, z1 = room["floor"]
    mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    # A wall's own x runs to the right for someone in the room who faces it.
    along = {
        "back": lambda x, z: x - mx,
        "front": lambda x, z: mx - x,
        "left": lambda x, z: mz - z,
        "right": lambda x, z: z - mz,
    }[side]
    out = []
    if side == "front" and "from" not in room:
        out.append((0.0, FRONT_DOOR))
    for other in SHAPE["rooms"]:
        if "from" not in other or room["id"] not in (other["id"], other["from"]["room"]):
            continue
        a0, b0, a1, b1 = other["from"]["doorway"]
        cx, cz = (a0 + a1) / 2, (b0 + b1) / 2
        on = {
            "back": abs(cz - z0) < 1,
            "front": abs(cz - z1) < 1,
            "left": abs(cx - x0) < 1,
            "right": abs(cx - x1) < 1,
        }[side]
        inside = x0 - 1 < cx < x1 + 1 and z0 - 1 < cz < z1 + 1
        if not on or not inside:
            continue
        # A doorway in a corner of the plan belongs to the wall it runs through.
        crosses = "z" if min(abs(cz - z0), abs(cz - z1)) < 1 and x0 < cx < x1 else "x"
        if (side in ("back", "front")) != (crosses == "z"):
            continue
        width = (a1 - a0) if crosses == "z" else (b1 - b0)
        out.append((along(cx, cz), width))
    return sorted(out)


def wall_of(room, side):
    x0, z0, x1, z1 = room["floor"]
    length = x1 - x0 if side in ("back", "front") else z1 - z0
    h = room["height"]
    _, _, wall, skirt, trim, pillar = STYLES[room["style"]]
    low = 1.0 if h < 6 else 1.6

    def build(m, v):
        doors = openings(room, side)
        # The wall in pieces between its doors.
        at = -length / 2
        spans = []
        for middle, width in doors:
            spans.append((at, middle - width / 2))
            at = middle + width / 2
        spans.append((at, length / 2))
        for a, b in spans:
            slab(m, a, -WALL, b, 0, 0, h).paint(wall)
            slab(m, a, -0.02, b, 0.08, 0, low).paint(skirt)
            slab(m, a, 0, b, 0.14, low, low + 0.12).paint(trim)
        for middle, width in doors:
            a, b = middle - width / 2, middle + width / 2
            slab(m, a, -WALL, b, 0, DOOR_HEIGHT, h).paint(wall)
            slab(m, a - 0.22, -WALL, a, 0.16, 0, DOOR_HEIGHT).paint(trim)
            slab(m, b, -WALL, b + 0.22, 0.16, 0, DOOR_HEIGHT).paint(trim)
            slab(m, a - 0.36, -WALL, b + 0.36, 0.2, DOOR_HEIGHT, DOOR_HEIGHT + 0.26).paint(trim)
        slab(m, -length / 2, -WALL, length / 2, 0.2, h, h + 0.2).paint(trim)

        def clear(x, need):
            return all(abs(x - middle) > width / 2 + need for middle, width in doors)

        bay = 4.0 if h < 6 else (length / round(length / 6))
        count = round(length / bay)
        for i in range(count + 1):
            x = -length / 2 + i * bay
            x = max(-length / 2 + 0.2, min(length / 2 - 0.2, x))
            if clear(x, 0.5):
                slab(m, x - 0.2, 0, x + 0.2, 0.24, 0, h).paint(pillar)
        for i in range(count):
            x = -length / 2 + (i + 0.5) * bay
            if not clear(x, 0.45):
                continue
            y = 2.5 if h < 6 else 3.4
            sconce(m, x, y)
            if h >= 6 and room["style"] != "lamplit":
                porthole(m, x, y + 2.0, trim)

    return build


def sconce(m, x, y):
    """A lamp on the wall."""
    slab(m, x - 0.07, 0, x + 0.07, 0.3, y - 0.24, y - 0.14).paint("iron")
    m.lathe([(0.1, 0), (0.17, 0.14), (0.12, 0.34)], 6).at(x, y - 0.14, 0.26).paint("lantern").use("lamp")
    m.cone(0.2, 0.14, 6).at(x, y + 0.2, 0.26).paint("iron")
    m.light(x, y, 0.6)


def porthole(m, x, y, trim):
    m.cylinder(0.62, 0.1, 10).tilt(x=90).at(x, y, 0).paint(trim)
    m.cylinder(0.46, 0.13, 10).tilt(x=90).at(x, y, 0).paint("window").use("window")


for _room in SHAPE["rooms"]:
    piece("hall-{:s}-floor".format(_room["id"]))(floor_of(_room))
    for _side in ("back", "front", "left", "right"):
        piece("hall-{:s}-{:s}".format(_room["id"], _side), sits="wall")(wall_of(_room, _side))


@piece("hall-doors", 2, sits="wall")
def hall_doors(m, v):
    """Double doors, shut across a doorway. The second pair is for the Great Hall."""
    width = (2.4, 3.2)[v]
    half = width / 2
    for side in (-1, 1):
        x0, x1 = sorted((0.02 * side, half * side))
        slab(m, x0, -0.26, x1, -0.1, 0, DOOR_HEIGHT).paint("door")
        for y in (0.35, 1.45, 2.4):
            slab(m, x0 + 0.06, -0.12, x1 - 0.06, -0.05, y, y + 0.16).paint("iron")
        m.ball(0.09, 1).at(0.22 * side, 1.15, -0.02).paint("brass")
    slab(m, -half, -0.3, half, 0.02, -0.02, 0.05).paint("iron")


# ---------------------------------------------------------------- tanks


def frame_of(size, stand, stone, wood, metal):
    w, d, h = size

    def build(m, v):
        rim = 0.16
        big = w > 7 or h > 4
        slab(m, -w / 2 - 0.25, -d / 2 - 0.25, w / 2 + 0.25, d / 2 + 0.25, 0, stand * 0.35).paint(stone)
        slab(m, -w / 2 - 0.12, -d / 2 - 0.12, w / 2 + 0.12, d / 2 + 0.12, stand * 0.35, stand - 0.02).paint(wood)
        # Panels along the front and ends of the stand.
        panels = max(3, round(w / 1.5))
        for i in range(panels):
            x = -w / 2 + (i + 0.5) * w / panels
            half = w / panels / 2 - 0.14
            for z in (d / 2 + 0.1, -d / 2 - 0.16):
                slab(m, x - half, z, x + half, z + 0.06, stand * 0.45, stand - 0.1).paint(stone)
        # The frame round the glass: foot and rim as four bars each, and a post at each corner.
        bars = (rim, 0.14) if not big else (0.22, 0.2)
        thick, tall = bars
        for y0, y1 in ((stand - 0.04, stand + tall), (stand + h, stand + h + tall)):
            for z in (-d / 2 - thick, d / 2):
                slab(m, -w / 2 - thick, z, w / 2 + thick, z + thick, y0, y1).paint(metal)
            for x in (-w / 2 - thick, w / 2):
                slab(m, x, -d / 2, x + thick, d / 2, y0, y1).paint(metal)
        for x in (-w / 2 - thick, w / 2):
            for z in (-d / 2 - thick, d / 2):
                slab(m, x, z, x + thick, z + thick, stand, stand + h).paint(metal)
        for x in (-1, 1):
            for z in (-1, 1):
                m.ball(0.13 if not big else 0.22, 1).at(
                    x * (w / 2 + thick / 2), stand + h + tall - 0.03, z * (d / 2 + thick / 2)
                ).paint("brass")
        # A name plate.
        slab(m, -0.45, d / 2 + 0.25, 0.45, d / 2 + 0.29, stand * 0.1, stand * 0.32).paint("brass")

    return build


_FRAMES = {
    "small": ("post", "plankDark", "iron"),
    "medium": ("rockDark", "plank", "iron"),
    "large": ("rockDark", "rock", "brass"),
    "giant": ("rockDark", "rock", "brass"),
    "tower": ("ivoryShade", "ivory", "brass"),
}
for _id, _frame in SHAPE["frames"].items():
    piece("tank-{:s}".format(_id))(frame_of(_frame["size"], _frame["stand"], *_FRAMES[_id]))


def place_of(size):
    """Where a tank will stand: brass corners let into the floor, and a card on a stand."""
    w, d, _ = size

    def build(m, v):
        x1, z1 = w / 2 + 0.25, d / 2 + 0.25
        arm = min(1.2, d / 3)
        for sx in (-1, 1):
            for sz in (-1, 1):
                a, b = sorted((sx * x1, sx * (x1 - arm)))
                c, e = sorted((sz * z1, sz * (z1 - 0.14)))
                slab(m, a, c, b, e, 0, 0.03).paint("brass")
                a, b = sorted((sx * x1, sx * (x1 - 0.14)))
                c, e = sorted((sz * z1, sz * (z1 - arm)))
                slab(m, a, c, b, e, 0, 0.03).paint("brass")
        m.cylinder(0.24, 0.06, 8).at(0, 0, 0).paint("iron")
        m.cylinder(0.05, 0.95, 6).paint("iron")
        m.box(0.7, 0.05, 0.5).tilt(x=35).at(0, 0.95, 0).paint("post")
        m.box(0.56, 0.03, 0.36).tilt(x=35).at(0, 1.0, 0.02).paint("paintWhite")

    return build


for _id, _frame in SHAPE["frames"].items():
    piece("tank-{:s}-place".format(_id))(place_of(_frame["size"]))


# ---------------------------------------------------------------- furniture


@piece("hall-desk")
def hall_desk(m, v):
    """The keeper's desk: a ledger, a lamp and a jar with something in it."""
    slab(m, -1, -0.4, 1, 0.4, 0.86, 0.96).paint("plankDark")
    slab(m, -0.92, -0.34, 0.92, 0.3, 0, 0.86).paint("door")
    for x in (-0.6, 0, 0.6):
        slab(m, x - 0.25, 0.28, x + 0.25, 0.36, 0.14, 0.74).paint("plankDark")
    m.box(0.62, 0.06, 0.42).turn(8).at(-0.15, 0.96, 0).paint("paintWhite")
    m.box(0.05, 0.08, 0.42).turn(8).at(-0.15, 0.96, 0).paint("roof")
    m.cylinder(0.12, 0.05, 8).at(0.72, 0.96, -0.05).paint("brass")
    m.cylinder(0.04, 0.28, 6).at(0.72, 1.0, -0.05).paint("brass")
    m.lathe([(0.2, 0), (0.12, 0.2)], 8).at(0.72, 1.26, -0.05).paint("lantern").use("lamp")
    m.cylinder(0.15, 0.3, 8).at(-0.72, 0.96, -0.05).paint("poolTurquoise")
    m.cylinder(0.16, 0.05, 8).at(-0.72, 1.26, -0.05).paint("plank")
    m.light(0.72, 1.4, 0.2)


@piece("hall-guest-book")
def hall_guest_book(m, v):
    """A stand with the guest book open on it, some of its pages stuck with stickers."""
    slab(m, -0.34, -0.26, 0.34, 0.26, 0, 0.08).paint("plankDark")
    m.box(0.16, 0.9, 0.16).at(0, 0.08, 0).paint("door")
    m.box(0.26, 0.08, 0.26).at(0, 0.9, 0).paint("brass")
    # The top leans towards whoever reads it, who stands on the +z side.
    m.box(0.78, 0.06, 0.56).tilt(24).at(0, 1.02, 0).paint("plankDark")
    m.box(0.7, 0.05, 0.48).tilt(24).at(0, 1.07, 0).paint("roof")
    for side in (-1, 1):
        m.box(0.31, 0.05, 0.42).tilt(24).at(side * 0.165, 1.11, 0).paint("paintWhite")
    for x, z, color in (
        (-0.23, -0.09, "coralPink"),
        (-0.1, 0.05, "brass"),
        (-0.22, 0.1, "poolTurquoise"),
        (0.12, -0.08, "clothTeal"),
        (0.23, 0.02, "roof"),
    ):
        # On the page, which rises away from the reader.
        m.box(0.08, 0.02, 0.08).tilt(24).at(x, 1.16 - z * 0.45, z).paint(color)
    m.cylinder(0.05, 0.08, 6).at(0.3, 1.2, -0.17).paint("clothNavy")


@piece("hall-rug")
def hall_rug(m, v):
    slab(m, -2.6, -1.4, 2.6, 1.4, 0, 0.02).paint("clothNavy")
    slab(m, -2.35, -1.15, 2.35, 1.15, 0.02, 0.03).paint("brass")
    slab(m, -2.2, -1.0, 2.2, 1.0, 0.03, 0.04).paint("roofDark")
    # A fish in the middle, as a quay would have it.
    m.land([(-0.9, 0), (-0.3, -0.45), (0.45, -0.35), (0.95, 0), (0.45, 0.35), (-0.3, 0.45)], 0.05, 0.04).paint("brass")
    m.land([(-0.75, 0), (-1.35, -0.45), (-1.2, 0), (-1.35, 0.45)], 0.05, 0.04).paint("brass")
    for x in (-2.75, 2.63):
        for i in range(5):
            slab(m, x, -1.2 + i * 0.56, x + 0.12, -1.05 + i * 0.56, 0, 0.02).paint("rope")


@piece("hall-mat")
def hall_mat(m, v):
    """Where players come in and go out."""
    slab(m, -1.1, -0.6, 1.1, 0.6, 0, 0.03).paint("rope")
    slab(m, -0.95, -0.45, 0.95, 0.45, 0.03, 0.04).paint("roofDark")


@piece("hall-bench")
def hall_bench(m, v):
    slab(m, -1, -0.28, 1, 0.28, 0.42, 0.52).paint("plank")
    slab(m, -0.92, -0.2, 0.92, 0.2, 0.52, 0.6).paint("canvasRed")
    for x in (-0.75, 0.75):
        slab(m, x - 0.09, -0.22, x + 0.09, 0.22, 0, 0.42).paint("iron")


@piece("hall-barrels")
def hall_barrels(m, v):
    for x, z, s in ((-0.35, -0.3, 1.0), (0.42, 0.1, 0.85), (-0.2, 0.5, 0.7)):
        with m.group() as barrel:
            m.lathe([(0.3, 0), (0.39, 0.3), (0.39, 0.62), (0.31, 0.95)], 8).paint("barrel")
            for y in (0.2, 0.66):
                m.cylinder(0.4, 0.07, 8).at(0, y, 0).paint("iron")
        barrel.scale(s).at(x, 0, z)
    m.lathe([(0.34, 0), (0.4, 0.1), (0.3, 0.14)], 8).at(0.42, 0.8, 0.1).paint("rope")


@piece("hall-statue")
def hall_statue(m, v):
    """A bronze fish standing on its tail."""
    m.box(1.3, 0.3, 1.3).paint("rockDark")
    m.box(1.05, 0.6, 1.05).at(0, 0.3, 0).paint("rockLight")
    slab(m, -0.3, 0.5, 0.3, 0.57, 0.5, 0.72).paint("brass")
    rings = []
    for t, r in ((0, 0.1), (0.15, 0.2), (0.4, 0.34), (0.65, 0.33), (0.85, 0.2), (1, 0.05)):
        x = 0.35 * math.sin(t * math.pi)
        y = 1.05 + t * 1.5
        rings.append([(x + r * math.cos(a) * 0.62, y, r * math.sin(a)) for a in (i / 7 * math.tau for i in range(7))])
    m.loft(rings).paint("bronze")
    m.loft([[(-0.5, 0.92, -0.05), (0.1, 1.2, -0.05), (0.1, 1.2, 0.05), (-0.5, 0.92, 0.05)],
            [(-0.5, 0.9, -0.05), (0.55, 0.9, -0.05), (0.55, 0.9, 0.05), (-0.5, 0.9, 0.05)]]).paint("bronzeDark")
    m.loft([[(0.62, 1.5, -0.04), (0.6, 2.1, -0.04), (0.6, 2.1, 0.04), (0.62, 1.5, 0.04)],
            [(0.95, 1.6, -0.04), (0.8, 1.85, -0.04), (0.8, 1.85, 0.04), (0.95, 1.6, 0.04)]]).paint("bronzeDark")


@piece("hall-planter")
def hall_planter(m, v):
    m.lathe([(0.42, 0), (0.55, 0.5), (0.5, 0.56)], 8).paint("ivoryDark")
    m.cylinder(0.46, 0.04, 8).at(0, 0.53, 0).paint("post")
    for i in range(6):
        a = i / 6 * math.tau
        with m.group() as leaf:
            m.loft([[(-0.05, 0, 0), (0.05, 0, 0), (0, 0, 0.05)],
                    [(-0.17, 0.75, 0), (0.17, 0.75, 0), (0, 0.72, 0.06)],
                    [(0, 1.3, 0)] * 3]).paint("palmLeaf" if i % 2 else "leavesLight").use("leaves")
        leaf.tilt(x=34).turn(math.degrees(a)).at(math.sin(a) * 0.1, 0.55, math.cos(a) * 0.1)


# ---------------------------------------------------------------- plants


def decor(name, variants=1):
    return piece("decor-{:s}".format(name), variants)


def blade(m, height, width, lean, turn, x, z, color, thick=0.05):
    """A long leaf that bends over near its tip."""
    out = math.tan(math.radians(lean))
    ring = lambda y, w, off: [(-w / 2, y, off), (w / 2, y, off), (w / 2, y, off + thick), (-w / 2, y, off + thick)]
    with m.group() as g:
        m.loft([
            ring(0, width * 0.7, 0),
            ring(height * 0.45, width, out * height * 0.18),
            ring(height * 0.8, width * 0.8, out * height * 0.55),
            ring(height, width * 0.2, out * height),
        ]).paint(color).use("leaves")
    g.turn(turn).at(x, 0, z)


@decor("eelgrass")
def eelgrass(m, v):
    for i in range(11):
        a = i * 2.4
        r = 0.08 + 0.3 * (i / 11)
        blade(m, m.between(0.55, 1.0), 0.09, m.between(4, 26), math.degrees(a), r * math.cos(a), r * math.sin(a),
              m.pick(("leaves", "leavesLight", "grass")))


@decor("ribbon-kelp")
def ribbon_kelp(m, v):
    for i, (x, z, h) in enumerate(((-0.2, 0.05, 1.35), (0.12, -0.12, 1.5), (0.25, 0.18, 1.1))):
        m.cylinder(0.04, h, 5).at(x, 0, z).paint("grassDark").use("leaves")
        for k in range(5):
            y = h * (0.2 + k * 0.17)
            with m.group() as leaf:
                m.loft([[(0, -0.03, 0), (0, 0.03, 0), (0.02, 0, 0.04)],
                        [(0.22, 0.06, 0), (0.22, 0.2, 0), (0.24, 0.13, 0.05)],
                        [(0.46, 0.0, 0)] * 3]).paint(("grassDark", "clothMustard")[(i + k) % 2]).use("leaves")
            leaf.turn(k * 137 + i * 40).at(x, y, z)


@decor("bubble-weed")
def bubble_weed(m, v):
    for i in range(7):
        a = i * 2.4
        x, z = 0.3 * math.cos(a) * (i / 7), 0.3 * math.sin(a) * (i / 7)
        h = m.between(0.4, 0.95)
        m.cylinder(0.03, h, 4).at(x, 0, z).paint("clothMustard").use("leaves")
        for y in (h * 0.5, h):
            m.ball(m.between(0.07, 0.12), 1).at(x, y - 0.05, z).paint("sunGold" if y == h else "clothMustard").use("leaves")


@decor("red-fern")
def red_fern(m, v):
    for i in range(10):
        a = i * 137.5
        inner = i % 2
        blade(m, 0.95 if inner else 0.62, 0.2, 22 if inner else 50, a, 0, 0,
              ("coralRed", "coralMagenta", "roof")[i % 3])
    m.ball(0.13, 1).paint("coralDark")


@decor("sea-lettuce")
def sea_lettuce(m, v):
    for i in range(8):
        a = i / 8 * math.tau
        r = 0.16 if i % 2 else 0.3
        with m.group() as leaf:
            m.loft([[(-0.1, 0, 0), (0.1, 0, 0), (0, 0, 0.05)],
                    [(-0.3, 0.28, 0.02), (0.3, 0.32, 0.02), (0.04, 0.26, 0.12)],
                    [(-0.2, 0.52, 0.1), (0.24, 0.5, 0.1), (0, 0.44, 0.18)]]).paint(
                        ("leavesLight", "grass", "palmLeaf")[i % 3]).use("leaves")
        leaf.turn(90 - math.degrees(a)).at(r * math.cos(a), 0, r * math.sin(a))


@decor("fan-coral")
def fan_coral(m, v):
    m.cylinder(0.1, 0.2, 6).paint("coralDark")

    def limb(x, y, angle, long, wide, depth):
        rad = math.radians(angle)
        ex, ey = x + math.sin(rad) * long, y + math.cos(rad) * long
        m.box(wide, long + 0.04, 0.09).tilt(z=-angle).at(x, y, 0).paint("coralMagenta" if depth else "coralDark")
        if depth < 3:
            for turn in ((-26, 24) if depth else (-46, -16, 16, 46)):
                limb(ex, ey, angle + turn, long * 0.76, wide * 0.8, depth + 1)

    limb(0, 0.14, 0, 0.26, 0.12, 0)


@decor("tube-sponge")
def tube_sponge(m, v):
    for x, z, r, h in ((0, 0, 0.15, 1.05), (0.27, 0.1, 0.13, 0.75), (-0.26, 0.05, 0.13, 0.85), (0.1, 0.27, 0.11, 0.5), (-0.12, -0.24, 0.12, 0.6)):
        m.lathe([(r * 0.7, 0), (r, h * 0.7), (r * 1.2, h)], 8).at(x, 0, z).paint("coralLavender")
        m.cylinder(r * 0.75, 0.03, 8).at(x, h, z).paint("clothPurple")


@decor("table-coral")
def table_coral(m, v):
    m.cone(0.3, 0.6, 7).paint("coralDark")
    for y, r, x, z in ((0.28, 0.42, 0.2, 0.12), (0.48, 0.55, -0.16, 0.0), (0.7, 0.62, 0.06, -0.05)):
        rim = [(x + r * m.between(0.86, 1.1) * math.cos(k / 9 * math.tau),
                z + r * 0.85 * m.between(0.86, 1.1) * math.sin(k / 9 * math.tau)) for k in range(9)]
        m.land(rim, y + 0.07, y, -0.12).paint("coralDark")
        m.land([(px * 0.92 + x * 0.08, pz * 0.92 + z * 0.08) for px, pz in rim], y + 0.11, y + 0.05).paint("coralOrange")


@decor("moon-lily")
def moon_lily(m, v):
    for i, (x, z, h) in enumerate(((0, 0, 0.95), (0.28, 0.16, 0.65), (-0.26, 0.12, 0.5))):
        m.cylinder(0.035, h, 5).at(x, 0, z).paint("clothTeal").use("leaves")
        for k in range(6):
            with m.group() as petal:
                m.loft([[(-0.04, 0, 0), (0.04, 0, 0), (0, 0.03, 0)],
                        [(-0.09, 0.1, 0.16), (0.09, 0.1, 0.16), (0, 0.15, 0.15)],
                        [(0, 0.08, 0.32)] * 3]).paint("ice" if k % 2 else "sparkWhite").use("leaves")
            petal.turn(k * 60).at(x, h, z)
        m.ball(0.07, 1).at(x, h + 0.02, z).paint("sparkAqua").use("flame")
    for i in range(6):
        blade(m, 0.34, 0.16, 60, i * 60 + 20, 0, 0, "clothTeal")


@decor("ember-anemone")
def ember_anemone(m, v):
    m.lathe([(0.34, 0), (0.24, 0.16), (0.3, 0.34)], 9).paint("roofDark")
    for ring, count, r, lean, h in ((0, 9, 0.24, 34, 0.42), (1, 6, 0.13, 14, 0.5)):
        for i in range(count):
            a = i / count * math.tau + ring * 0.4
            with m.group() as arm:
                m.cylinder(0.05, h, 5, 0.035).paint("coralOrange" if ring else "coralRed").use("leaves")
                m.ball(0.065, 1).at(0, h - 0.05, 0).paint("sunGold").use("flame")
            arm.tilt(x=lean).turn(90 - math.degrees(a)).at(r * math.cos(a), 0.3, r * math.sin(a))


# ---------------------------------------------------------------- ornaments


@decor("clay-jars")
def clay_jars(m, v):
    jar = [(0.1, 0), (0.24, 0.16), (0.26, 0.34), (0.12, 0.5), (0.15, 0.6)]
    m.lathe(jar, 8).at(-0.18, 0, -0.08).paint("roof")
    m.cylinder(0.1, 0.02, 8).at(-0.18, 0.6, -0.08).paint("post")
    with m.group() as fallen:
        m.lathe(jar, 8).paint("crateDark")
        m.cylinder(0.1, 0.02, 8).at(0, 0.6, 0).paint("post")
    fallen.tilt(x=84).turn(55).scale(0.85).at(0.12, 0.2, 0.14)
    m.lathe([(r * 0.6, y * 0.6) for r, y in jar], 8).at(0.36, 0, -0.2).paint("canvas")


@decor("old-anchor")
def old_anchor(m, v):
    with m.group() as g:
        m.box(0.12, 1.05, 0.12).paint("iron")
        m.box(0.62, 0.1, 0.1).at(0, 0.82, 0).paint("plankDark")
        for side in (-1, 1):
            m.box(0.11, 0.42, 0.11).tilt(z=side * 62).at(0, 0.02, 0).paint("iron")
            m.cone(0.13, 0.24, 4).at(side * 0.4, 0.12, 0).paint("iron")
        m.lathe([(0.1, 0), (0.14, 0.05), (0.1, 0.1)], 8).tilt(x=90).at(0, 1.13, -0.05).paint("brass")
    g.tilt(z=20, x=-8).at(-0.05, 0, 0)
    m.rock(0.26).at(0.3, 0, 0.1).paint("rock")
    m.rock(0.18).at(-0.32, 0, 0.16).paint("rockDark")


@decor("stone-arch")
def stone_arch(m, v):
    for side in (-1, 1):
        for i in range(3):
            m.box(0.3 - i * 0.02, 0.24, 0.34).turn(side * i * 5).at(side * 0.42, i * 0.23, 0).paint(
                "rockLight" if (i + side) % 2 else "rock")
    count = 5
    for i in range(count):
        a = math.pi * (i + 0.5) / count
        m.box(0.27, 0.24, 0.34).tilt(z=math.degrees(a) - 90).at(
            0.4 * math.cos(a), 0.66 + 0.34 * math.sin(a), 0).paint("rock" if i % 2 else "rockLight")
    m.ball(0.09, 1).at(-0.45, 0.62, 0.14).paint("grassDark")
    m.ball(0.12, 1).at(0.44, 0.3, 0.13).paint("leaves")


@decor("ships-wheel")
def ships_wheel(m, v):
    with m.group() as g:
        for i in range(8):
            a = i / 8 * math.tau
            m.box(0.07, 0.5, 0.07).tilt(z=math.degrees(a)).at(0, 0.52, 0).paint("plank")
            b = a + math.tau / 16
            m.box(0.32, 0.09, 0.1).tilt(z=math.degrees(b) + 0).at(
                -math.sin(b) * 0.36, 0.52 + math.cos(b) * 0.36 - 0.045, 0).paint("plankDark")
        m.cylinder(0.12, 0.16, 8).tilt(x=90).at(0, 0.52, -0.08).paint("brass")
    g.tilt(x=-16, z=8).at(0, 0, 0)
    m.box(0.5, 0.16, 0.34).turn(6).at(0, 0, 0.02).paint("post")


@decor("little-lighthouse")
def little_lighthouse(m, v):
    m.rock(0.42).scale(1.1, 0.6, 1).paint("rock")
    bands = 4
    for i in range(bands):
        r0, r1 = 0.24 - i * 0.028, 0.24 - (i + 1) * 0.028
        m.cylinder(r0, 0.19, 8, r1).at(0, 0.2 + i * 0.19, 0).paint("paintRed" if i % 2 else "paintWhite")
    m.cylinder(0.2, 0.05, 8).at(0, 0.96, 0).paint("iron")
    m.cylinder(0.11, 0.17, 8).at(0, 1.01, 0).paint("lantern").use("flame")
    m.cone(0.17, 0.17, 8).at(0, 1.18, 0).paint("paintRed")


@decor("divers-helmet")
def divers_helmet(m, v):
    m.lathe([(0.44, 0), (0.42, 0.1), (0.28, 0.2)], 10).paint("bronze")
    m.ball(0.36, 2).at(0, 0.12, 0).paint("brass")
    for turn in (0, 90, -90):
        with m.group() as port:
            m.cylinder(0.17, 0.08, 8).tilt(x=90).at(0, 0.5, 0.3).paint("bronzeDark")
            m.cylinder(0.12, 0.1, 8).tilt(x=90).at(0, 0.5, 0.3).paint("eye")
        port.turn(turn)
    for i in range(6):
        a = i / 6 * math.tau
        m.ball(0.05, 1).at(0.37 * math.cos(a), 0.1, 0.37 * math.sin(a)).paint("bronzeDark")


@decor("open-chest")
def open_chest(m, v):
    slab(m, -0.44, -0.27, 0.44, 0.27, 0, 0.36).paint("crate")
    for x in (-0.36, 0, 0.36):
        slab(m, x - 0.05, -0.29, x + 0.05, 0.29, 0, 0.38).paint("iron")
    m.ball(0.3, 2).scale(1.3, 0.55, 0.75).at(0, 0.2, 0).paint("sunGold")
    for x, z, c in ((-0.2, 0.08, "coralRed"), (0.18, 0.1, "sparkAqua"), (0.02, -0.06, "leavesLight")):
        m.ball(0.07, 1).at(x, 0.44, z).paint(c)
    with m.group() as lid:
        m.lathe([(0.27, -0.44), (0.27, 0.44)], 10).tilt(z=90).cut_below(-0.44).paint("crateDark")
    lid.scale(1, 1, 0.5).tilt(x=-68).at(0, 0.42, -0.36)
    for x, z in ((0.5, 0.3), (-0.4, 0.42), (0.2, 0.44)):
        m.cylinder(0.07, 0.04, 6).at(x, 0, z).paint("sunGold")


@decor("broken-hull")
def broken_hull(m, v):
    for i in range(5):
        x = -0.6 + i * 0.3
        tall = (0.45, 0.8, 0.95, 0.7, 0.4)[i]
        for side in (-1, 1):
            if (i, side) == (3, 1):
                continue
            m.box(0.08, tall, 0.1).tilt(x=side * 26).at(x, 0.02, side * 0.08).paint("post")
    m.box(1.45, 0.1, 0.14).at(0, 0, 0).paint("plankDark")
    for y, z, a, b in ((0.2, 0.2, -0.66, 0.5), (0.42, 0.31, -0.5, 0.2), (0.24, -0.22, -0.4, 0.66), (0.5, -0.34, -0.3, 0.5)):
        side = 1 if z > 0 else -1
        with m.group() as board:
            slab(m, a, -0.03, b, 0.03, 0, 0.18).paint("plank" if y < 0.4 else "plankDark")
        board.tilt(x=side * 26).at(0, y, z)
    m.box(0.09, 1.1, 0.09).tilt(z=-34).at(-0.2, 0.1, 0).paint("plank")


@decor("bell-tower")
def bell_tower(m, v):
    m.box(0.72, 0.14, 0.72).paint("ivoryShade")
    m.box(0.56, 0.5, 0.56).at(0, 0.14, 0).paint("ivoryDark")
    slab(m, -0.12, 0.26, 0.12, 0.3, 0.14, 0.48).paint("post")
    for x in (-0.22, 0.22):
        for z in (-0.22, 0.22):
            m.box(0.11, 0.42, 0.11).at(x, 0.64, z).paint("ivory")
    m.lathe([(0.17, 0), (0.12, 0.12), (0.08, 0.24)], 8).at(0, 0.74, 0).paint("brass")
    m.box(0.64, 0.1, 0.64).at(0, 1.05, 0).paint("ivoryShade")
    m.pyramid(0.6, 0.34, 0.6).at(0, 1.15, 0).paint("bronze")


@decor("sleeping-giant")
def sleeping_giant(m, v):
    """A great stone head, asleep, sunk to the chin in the bed."""
    with m.group() as head:
        m.loft([
            [(-0.26, 0, -0.24), (0.26, 0, -0.24), (0.22, 0, 0.26), (-0.22, 0, 0.26)],
            [(-0.36, 0.34, -0.32), (0.36, 0.34, -0.32), (0.3, 0.34, 0.3), (-0.3, 0.34, 0.3)],
            [(-0.36, 0.78, -0.32), (0.36, 0.78, -0.32), (0.3, 0.78, 0.26), (-0.3, 0.78, 0.26)],
            [(-0.24, 1.0, -0.2), (0.24, 1.0, -0.2), (0.2, 1.0, 0.14), (-0.2, 1.0, 0.14)],
        ]).paint("ivoryShade")
        slab(m, -0.31, 0.24, 0.31, 0.37, 0.66, 0.77).paint("ivoryDark")
        slab(m, -0.07, 0.26, 0.07, 0.44, 0.34, 0.68).paint("ivoryDark")
        for x in (-0.18, 0.18):
            slab(m, x - 0.1, 0.27, x + 0.1, 0.33, 0.52, 0.57).paint("post")
        slab(m, -0.14, 0.26, 0.14, 0.33, 0.18, 0.24).paint("post")
        for x in (-0.39, 0.39):
            m.box(0.1, 0.26, 0.16).at(x, 0.42, 0).paint("ivoryDark")
        m.ball(0.12, 1).at(-0.2, 0.92, 0.04).paint("grassDark")
        m.ball(0.09, 1).at(0.02, 0.96, -0.06).paint("leaves")
    head.tilt(z=-13, x=-8).turn(12).at(0, -0.1, 0)
    m.rock(0.2).at(-0.5, 0, 0.24).paint("ivoryDark")
    m.rock(0.14).at(0.48, 0, 0.3).paint("ivoryShade")


@decor("quay-in-a-bottle")
def quay_in_a_bottle(m, v):
    """A model of the old quay, made for whoever has met every fish off it."""
    slab(m, -0.55, -0.24, 0.55, 0.24, 0, 0.1).paint("door")
    for x in (-0.36, 0.36):
        slab(m, x - 0.05, -0.2, x + 0.05, 0.2, 0.1, 0.24).paint("door")
    # The bottle is a ring at each end and ribs of light between, so the quay inside shows.
    for x, r in ((-0.5, 0.2), (0.38, 0.27), (-0.3, 0.27)):
        m.cylinder(r, 0.05, 10).tilt(z=90).at(x + 0.05, 0.5, 0).paint("ice")
    slab(m, -0.32, -0.2, 0.36, 0.2, 0.3, 0.38).paint("poolTurquoise")
    slab(m, -0.2, -0.06, 0.32, 0.12, 0.42, 0.46).paint("plank")
    for x in (-0.16, 0.05, 0.26):
        slab(m, x - 0.025, 0.08, x + 0.025, 0.13, 0.32, 0.5).paint("post")
    m.box(0.16, 0.14, 0.14).at(0.18, 0.46, 0).paint("wallYellow")
    m.prism(0.2, 0.1, 0.18).at(0.18, 0.6, 0).paint("roof")
    slab(m, -0.3, -0.03, 0.4, 0.03, 0.75, 0.78).paint("ice")
    m.cylinder(0.11, 0.24, 8).tilt(z=90).at(-0.46, 0.5, 0).paint("ice")
    m.cylinder(0.09, 0.12, 8).tilt(z=90).at(-0.68, 0.5, 0).paint("crate")


@decor("whale-bones")
def whale_bones(m, v):
    """What the open sea keeps of its largest."""
    for i in range(6):
        x = -0.62 + i * 0.24
        tall = (0.4, 0.62, 0.72, 0.68, 0.52, 0.34)[i]
        m.ball(0.09, 1).at(x, 0.02, 0).paint("ivoryLight")
        for side in (-1, 1):
            m.box(0.06, tall * 0.62, 0.07).tilt(x=side * 42).at(x, 0.06, side * 0.03).paint("ivoryLight")
            m.box(0.055, tall * 0.55, 0.06).tilt(x=side * -8).at(
                x, 0.06 + tall * 0.44, side * (0.03 + tall * 0.4)).paint("ivory")
    m.loft([[(0.62, 0.02, -0.16), (0.62, 0.02, 0.16), (0.62, 0.3, 0.1), (0.62, 0.3, -0.1)],
            [(0.8, 0, -0.18), (0.8, 0, 0.18), (0.8, 0.3, 0.12), (0.8, 0.3, -0.12)],
            [(1.05, 0, -0.04), (1.05, 0, 0.04), (1.05, 0.08, 0.04), (1.05, 0.08, -0.04)]]).at(-0.12, 0, 0).paint("ivoryLight")
    for side in (-1, 1):
        m.ball(0.06, 1).at(0.64, 0.12, side * 0.14).paint("post")


@decor("tiny-stair")
def tiny_stair(m, v):
    """Coral Steps, small enough to look down on."""
    for i in range(4):
        half = 0.62 - i * 0.14
        slab(m, -half, -0.4 + i * 0.04, half, 0.42 - i * 0.2, i * 0.18, (i + 1) * 0.18).paint(
            "ivoryLight" if i % 2 else "ivory")
        slab(m, -half * 0.5, 0.42 - i * 0.2 - 0.14, half * 0.35, 0.42 - i * 0.2 - 0.03, (i + 1) * 0.18, (i + 1) * 0.18 + 0.02).paint("poolTurquoise")
    for x, y, z, c in ((0.5, 0.18, 0.3, "coralPink"), (-0.44, 0.36, 0.1, "coralYellow"), (0.3, 0.54, -0.1, "coralMagenta")):
        m.ball(0.08, 1).at(x, y - 0.03, z).paint(c)
    for x in (-0.1, 0.1):
        m.box(0.06, 0.22, 0.06).at(x, 0.72, -0.24).paint("ivoryLight")
    m.box(0.34, 0.06, 0.12).at(0, 0.94, -0.24).paint("sunGold")


@decor("bell-in-the-weeds")
def bell_in_the_weeds(m, v):
    """A green bell on its side, its mouth to the glass, with weed up through its crown."""
    with m.group() as bell:
        # Hollow: rings for a wall and a dark floor well inside, so that it reads as a way in.
        m.lathe([(0.46, 0.0), (0.4, 0.12), (0.31, 0.42), (0.27, 0.62), (0.12, 0.76)], 10).paint("bronze")
        m.lathe([(0.48, -0.03), (0.49, 0.05), (0.42, 0.11)], 10).paint("sunGold")
        m.lathe([(0.335, 0.36), (0.33, 0.42), (0.3, 0.44)], 10).paint("sunGold")
        m.cylinder(0.4, 0.02, 10).at(0, -0.045, 0).paint("eye")
        m.box(0.2, 0.14, 0.08).at(0, 0.74, 0).paint("sunGold")
        m.ball(0.1, 1).at(0, -0.15, 0.1).paint("bronzeDark")
    bell.tilt(x=74, z=0).turn(180 + 34).at(-0.02, 0.4, 0.3)
    m.rock(0.2).at(0.42, -0.06, 0.24).paint("fenStone")
    m.rock(0.14).at(-0.5, -0.04, 0.3).paint("fenStoneTop")
    for x, z, tall, lean, colour in (
        (-0.36, -0.22, 0.72, 8, "fenMoss"), (-0.24, -0.34, 0.95, -6, "leaves"), (-0.1, -0.3, 0.8, 7, "fenMossSun"),
        (0.36, -0.2, 0.5, -10, "leaves"), (0.24, -0.3, 0.66, 5, "fenMoss"), (-0.6, 0.04, 0.4, 9, "leaves"),
    ):
        m.box(0.07, tall, 0.05).tilt(z=lean).at(x, 0, z).paint(colour)


@decor("house-in-the-water")
def house_in_the_water(m, v):
    """A lit house that stands on its chimney, as it does in Mistmere, with the bank it hangs from."""
    # Upside down: ridge at the foot, doorstep at the top.
    m.box(0.2, 0.16, 0.2).at(0.22, 0.0, 0.06).paint("kilnBrick")
    for side in (-1, 1):
        m.box(0.52, 0.06, 0.78).tilt(z=side * 34).at(side * 0.2, 0.24, 0).paint("roofBlue")
    m.box(0.1, 0.06, 0.82).at(0, 0.1, 0).paint("dropRock")
    m.box(0.62, 0.36, 0.66).at(0, 0.4, 0).paint("ghostWall")
    for x in (-0.17, 0.17):
        m.box(0.14, 0.16, 0.02).at(x, 0.5, 0.335).paint("windowLit")
    for z in (-0.16, 0.16):
        for side in (-1, 1):
            m.box(0.02, 0.16, 0.14).at(side * 0.315, 0.5, z).paint("windowLit")
    m.box(0.12, 0.26, 0.02).at(0, 0.5, 0.34).paint("ghostCloth")
    m.box(0.7, 0.05, 0.74).at(0, 0.76, 0).paint("fenStone")
    m.box(0.24, 0.05, 0.16).at(0, 0.74, 0.43).paint("fenStoneTop")
    for x, z in ((-0.29, 0.31), (0.29, 0.31), (-0.29, -0.31), (0.29, -0.31)):
        m.box(0.06, 0.4, 0.06).at(x, 0.38, z).paint("ghostPath")
    for x, z, tall in ((-0.42, 0.3, 0.3), (-0.5, 0.1, 0.45), (0.46, -0.2, 0.38)):
        m.box(0.06, tall, 0.05).tilt(z=6).at(x, 0, z).paint("fenMoss")


def small_serpent(m, dark, light, fin, face, glow):
    """Ithmere, no taller than a hand is long: two loops of it out of the bed, and three faces round its head."""
    def coil(points, r):
        n = len(points)
        for i, (x, y, z) in enumerate(points[:-1]):
            bx, by, bz = points[i + 1]
            s = r * (1 - 0.25 * i / n)
            m.loft([[(x - s, y, z - s), (x + s, y, z - s), (x + s, y, z + s), (x - s, y, z + s)],
                    [(bx - s, by, bz - s), (bx + s, by, bz - s), (bx + s, by, bz + s), (bx - s, by, bz + s)]]).paint(dark if i % 2 else light)
    for x0, x1, tall in ((0.72, 0.28, 0.34), (-0.3, -0.78, 0.28)):
        arch = [(x0 + (x1 - x0) * t / 6, 0.02 + tall * math.sin(math.pi * t / 6), 0.06) for t in range(7)]
        for i, (x, y, z) in enumerate(arch):
            m.ball(0.12, 1).at(x, y - 0.06, z).paint(dark if i % 2 else light)
            if 0 < i < 6:
                m.pyramid(0.06, 0.16, 0.1).at(x, y + 0.12, z).paint(fin)
    coil([(0.1, 0, -0.1), (0.02, 0.24, -0.12), (-0.04, 0.46, -0.06), (0, 0.66, 0)], 0.12)
    for i in range(3):
        a = i * 120
        r = math.radians(a)
        with m.group() as one:
            m.lathe([(0.0, -0.2), (0.12, -0.13), (0.165, 0.02), (0.13, 0.15), (0.0, 0.2)], 8).scale(1, 1, 0.5).at(0, 0, 0).paint(face)
            for x in (-0.06, 0.06):
                m.box(0.05, 0.035, 0.03).at(x, 0.0, 0.075).paint("inkIndigo" if face == "porcelain" else "brass")
        one.turn(a).at(0.13 * math.sin(r), 0.86, 0.13 * math.cos(r))
        m.pyramid(0.09, 0.3, 0.05).tilt(z=(i - 1) * 24).at((i - 1) * -0.09, 0.98, -0.02).paint(fin)
    m.lathe([(0.07, 0), (0.07, 0.04)], 8).tilt(x=90).at(0, 1.0, 0.16).paint(glow).use("flame")


@decor("three-masked")
def three_masked(m, v):
    """Ithmere, for whoever has beaten it."""
    small_serpent(m, "serpentDeep", "serpentMid", "finViolet", "porcelain", "moonlight")


@decor("golden-serpent")
def golden_serpent(m, v):
    """The same in gold on a dark stone, for whoever was hardly touched."""
    slab(m, -0.92, -0.3, 0.92, 0.42, 0, 0.12).paint("clothNavy")
    slab(m, -0.84, -0.24, 0.84, 0.36, 0.12, 0.17).paint("sunGold")
    with m.group() as up:
        small_serpent(m, "brass", "sunGold", "lantern", "sunGold", "sparkWhite")
    up.at(0, 0.16, 0)


@decor("statue-plinth")
def statue_plinth(m, v):
    """What the gold statue of a mastered fish stands on. The page adds the fish."""
    m.box(0.62, 0.12, 0.5).paint("eye")
    m.box(0.5, 0.2, 0.38).at(0, 0.12, 0).paint("post")
    slab(m, -0.17, 0.18, 0.17, 0.215, 0.16, 0.28).paint("sunGold")
    m.cylinder(0.04, 0.2, 6).at(0, 0.32, 0).paint("sunGold")

# Made at the workbench (task 3.10).


@decor("pot-buoy")
def pot_buoy(m, v):
    # It came loose, and lies where it sank, its rope in a loop.
    with m.group() as buoy:
        m.lathe([(0.08, 0), (0.26, 0.14)], 8).paint("paintWhite")
        m.lathe([(0.26, 0.14), (0.28, 0.32)], 8).paint("paintRed")
        m.lathe([(0.28, 0.32), (0.2, 0.52)], 8).paint("paintWhite")
        m.cylinder(0.045, 0.5, 6).at(0, 0.5, 0).paint("post")
    buoy.tilt(z=-68).at(-0.32, 0.18, 0)
    for i in range(9):
        a = math.tau * i / 9
        m.box(0.13, 0.06, 0.06).turn(90 - math.degrees(a)).at(
            -0.1 + 0.24 * math.cos(a), 0, 0.3 + 0.14 * math.sin(a)
        ).paint("rope")
    m.box(0.3, 0.06, 0.06).turn(35).at(-0.36, 0, 0.18).paint("rope")


@decor("moss-perch")
def moss_perch(m, v):
    # A fish the garden took over: moss from nose to tail, on a post of sea oak.
    m.box(0.46, 0.09, 0.3).paint("plankDark")
    m.box(0.09, 0.3, 0.09).at(0.02, 0.07, 0).paint("post")
    with m.group() as fish:
        side = [(0.42, 0.2), (0.3, 0.33), (0.08, 0.42), (-0.16, 0.36), (-0.32, 0.24)]
        under = [(-0.32, 0.17), (-0.14, 0.08), (0.1, 0.02), (0.3, 0.08), (0.42, 0.16)]
        outline = side + under
        m.loft([[(x * 0.92, 0.2 + (y - 0.2) * 0.8, z) for x, y in outline] for z in (-0.13, 0.13)]).paint(
            "leavesLight"
        )
        m.loft([[(x, y, z) for x, y in outline] for z in (-0.08, 0.08)]).paint("leaves")
        # A tail in two halves, and a fin of longer moss along the back.
        for lean in (-1, 1):
            m.box(0.12, 0.3, 0.08).tilt(z=90 + lean * 42).at(-0.32, 0.2, 0).paint("leavesLight")
        for i in range(4):
            m.pyramid(0.12, 0.15, 0.09).at(0.18 - i * 0.12, 0.36 + (0.03 if i in (1, 2) else -0.02), 0).paint(
                "fenMossSun"
            )
        m.box(0.09, 0.09, 0.3).at(0.27, 0.21, 0).paint("sparkWhite")
        m.box(0.05, 0.055, 0.32).at(0.28, 0.225, 0).paint("eye")
        for x, y, c in ((0.02, 0.24, "blossom"), (-0.14, 0.28, "coralYellow"), (0.08, 0.1, "blossom")):
            m.ball(0.04).at(x, y, 0.13).paint(c)
    fish.tilt(z=9).at(0, 0.34, 0)
    m.ball(0.09).at(0.17, 0.05, 0.08).paint("leaves")
    m.ball(0.07).at(-0.16, 0.05, -0.05).paint("leavesLight")


@decor("sand-glass")
def sand_glass(m, v):
    # For the first weekly card: an hourglass in a brass frame, half run.
    for y in (0, 0.66):
        m.cylinder(0.27, 0.07, 8).at(0, y, 0).paint("brass")
        m.cylinder(0.22, 0.04, 8).at(0, y + (0.05 if y == 0 else -0.03), 0).paint("clothMustard")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        m.box(0.05, 0.62, 0.05).at(0.21 * math.cos(a), 0.06, 0.21 * math.sin(a)).paint("brass")
    # Glass is drawn solid, so what is behind it shows as bands of its own.
    m.lathe([(0.17, 0.08), (0.17, 0.17), (0.12, 0.25)], 8).paint("sunGold")
    m.lathe([(0.12, 0.25), (0.04, 0.37), (0.08, 0.42)], 8).paint("ice")
    m.lathe([(0.08, 0.42), (0.17, 0.53)], 8).paint("sunGold")
    m.lathe([(0.17, 0.53), (0.16, 0.65)], 8).paint("ice")


@decor("little-stair")
def little_stair(m, v):
    # Four pale steps, and one drop of water that never runs off the second.
    for i in range(4):
        m.box(0.62 - i * 0.06, 0.16, 0.6 - i * 0.14).at(0, i * 0.16, -i * 0.07).paint(
            "ivoryLight" if i % 2 else "ivory"
        )
        m.box(0.64 - i * 0.06, 0.035, 0.05).at(0, i * 0.16 + 0.13, 0.29 - i * 0.14).paint("ivoryDark")
    m.ball(0.08, 2).scale(1, 0.7, 1).at(0.12, 0.31, 0.12).paint("sparkAqua").use("flame")
    m.ball(0.06).at(-0.2, 0.62, -0.2).paint("coralPink")
    m.box(0.05, 0.12, 0.05).at(-0.2, 0.62, -0.2).paint("coralOrange")


@decor("lost-doorstep")
def lost_doorstep(m, v):
    # A step, a frame, a door left ajar. There is nothing behind it.
    m.box(0.74, 0.12, 0.5).at(0, 0, 0.06).paint("fenStone")
    m.box(0.6, 0.03, 0.34).at(0, 0.12, 0.08).paint("fenStoneTop")
    for x in (-0.3, 0.3):
        m.box(0.1, 0.92, 0.12).at(x, 0.12, -0.1).paint("bogWood")
    m.box(0.78, 0.11, 0.15).at(0, 1.02, -0.1).paint("bogWood")
    with m.group() as door:
        m.box(0.48, 0.86, 0.07).at(0.24, 0, 0).paint("ghostWall")
        for y in (0.18, 0.62):
            m.box(0.46, 0.06, 0.09).at(0.24, y, 0).paint("ghostCloth")
        m.ball(0.045).at(0.41, 0.38, 0.05).paint("sunGold")
    door.turn(-42).at(-0.24, 0.13, -0.06)
    m.box(0.14, 0.05, 0.2).turn(12).at(0.14, 0.15, 0.16).paint("canvasRed")


@decor("quiet-mask")
def quiet_mask(m, v):
    # A painted face with its mouth shut, leaning on a stone.
    m.rock(0.3).at(0.05, 0, -0.2).paint("fenStone")
    m.rock(0.16).at(-0.32, 0, 0.02).paint("fenStoneWet")
    with m.group() as mask:
        m.loft(
            [
                [(-0.3, 0.42, z), (-0.2, 0.08, z), (0, -0.02, z), (0.2, 0.08, z), (0.3, 0.42, z), (0.2, 0.68, z), (0, 0.74, z), (-0.2, 0.68, z)]
                for z in (0, 0.09)
            ]
        ).paint("sparkWhite")
        for side in (-1, 1):
            m.box(0.15, 0.035, 0.05).tilt(z=side * -10).at(side * 0.13, 0.42, 0.08).paint("eye")
            m.box(0.1, 0.09, 0.04).at(side * 0.19, 0.22, 0.075).paint("blush")
            m.box(0.14, 0.05, 0.05).tilt(z=side * 14).at(side * 0.14, 0.55, 0.075).paint("roof")
        m.box(0.05, 0.13, 0.06).at(0, 0.27, 0.08).paint("ivory")
        # The mouth, closed.
        m.box(0.13, 0.035, 0.05).at(0, 0.14, 0.08).paint("roof")
        m.box(0.1, 0.12, 0.05).at(0, 0.62, 0.07).paint("sunGold")
    mask.tilt(x=-17).at(0, 0.03, 0.1)
    m.box(0.05, 0.05, 0.3).turn(50).at(0.36, 0, 0.12).paint("roof")


# ---------------------------------------------------------------- lights
#
# Their origin is the back of a tank's rim, and they reach forward over the water.


def bracket(m, reach=0.62, metal="iron"):
    slab(m, -0.07, -0.08, 0.07, 0.02, 0, 0.66).paint(metal)
    slab(m, -0.06, -0.04, 0.06, reach, 0.6, 0.7).paint(metal)


@decor("quay-lamp")
def quay_lamp(m, v):
    bracket(m)
    m.cylinder(0.14, 0.22, 6).at(0, 0.3, 0.52).paint("lantern").use("flame")
    m.cone(0.22, 0.14, 6).at(0, 0.5, 0.52).paint("iron")
    m.cylinder(0.17, 0.05, 6).at(0, 0.26, 0.52).paint("iron")


@decor("green-glass")
def green_glass(m, v):
    bracket(m, metal="brass")
    m.ball(0.2, 2).at(0, 0.2, 0.52).paint("leavesLight").use("flame")
    m.cylinder(0.09, 0.08, 8).at(0, 0.55, 0.52).paint("brass")
    for turn in (0, 90):
        with m.group() as net:
            m.box(0.42, 0.04, 0.42).at(0, 0.38, 0).paint("rope")
        net.turn(turn).at(0, 0, 0.52)


@decor("moon-lamp")
def moon_lamp(m, v):
    bracket(m, metal="clothNavy")
    points = []
    for i in range(9):
        a = math.radians(-60 + i * 300 / 8 + 30)
        points.append((a, 0.26))
    for a0, a1 in zip(points, points[1:]):
        t = (a0[0] + a1[0]) / 2
        thick = 0.13 * math.sin((t - points[0][0]) / (points[-1][0] - points[0][0]) * math.pi) + 0.03
        m.box(0.16, thick, 0.1).tilt(z=math.degrees(t)).at(-math.sin(t) * 0.2, 0.36 + math.cos(t) * 0.2 - thick / 2, 0.52).paint("ice").use("flame")


@decor("rose-lamp")
def rose_lamp(m, v):
    bracket(m, metal="bronzeDark")
    m.lathe([(0.07, 0), (0.24, 0.12), (0.2, 0.26), (0.08, 0.32)], 8).at(0, 0.26, 0.52).paint("coralPink").use("flame")
    for i in range(6):
        with m.group() as petal:
            m.box(0.15, 0.2, 0.04).tilt(x=24).at(0, 0.3, 0.16).paint("blossomLight").use("flame")
        petal.turn(i * 60).at(0, 0, 0.52)


@decor("sun-disc")
def sun_disc(m, v):
    bracket(m, 0.4, "brass")
    with m.group() as disc:
        m.cylinder(0.3, 0.08, 12).tilt(x=90).at(0, 0.5, 0).paint("sunGold").use("flame")
        m.cylinder(0.17, 0.12, 12).tilt(x=90).at(0, 0.5, 0).paint("sparkWhite").use("flame")
        for i in range(12):
            a = i / 12 * math.tau
            m.box(0.07, 0.16 if i % 2 else 0.1, 0.05).tilt(z=math.degrees(a)).at(
                -math.sin(a) * 0.32, 0.5 + math.cos(a) * 0.32, 0.04).paint("brass")
    disc.at(0, 0, 0.42)


# ---------------------------------------------------------------- habitats
#
# What lies about on a tank's bed, three pieces to each habitat. The page
# scatters them along the back and the ends, so they stay low and to the side.


def habitat(name):
    return piece("habitat-{:s}".format(name), 3)


@habitat("harbour-sand")
def harbour_sand(m, v):
    for i in range((3, 2, 4)[v]):
        m.rock(m.between(0.12, 0.26)).at(m.between(-0.3, 0.3), -0.03, m.between(-0.2, 0.2)).paint(
            m.pick(("rock", "rockLight", "ivoryDark")))
    if v == 1:
        m.lathe([(0.1, 0), (0.14, 0.12), (0.06, 0.2)], 6).tilt(x=80).at(0.2, 0.1, 0.2).paint("crateDark")


@habitat("kelp-forest")
def kelp_forest(m, v):
    m.rock(0.2).at(0.1, -0.05, 0).paint("rockDark")
    for i in range((5, 7, 4)[v]):
        a = i * 2.4
        blade(m, m.between(0.8, 1.5), 0.14, m.between(3, 14), math.degrees(a),
              0.24 * math.cos(a), 0.24 * math.sin(a), m.pick(("grassDark", "leaves", "clothMustard")))


@habitat("open-water")
def open_water(m, v):
    m.lathe([((0.5, 0.36, 0.28)[v], 0), ((0.3, 0.26, 0.14)[v], (0.16, 0.3, 0.5)[v])], 7).at(0, -0.04, 0).paint("clothNavy")
    m.rock((0.16, 0.2, 0.12)[v]).at(0.36, -0.04, 0.1).paint("roofBlue")


@habitat("coral-garden")
def coral_garden(m, v):
    m.box(0.8, 0.2, 0.5).at(0, -0.02, 0).paint("ivory")
    m.box(0.5, 0.18, 0.34).at(-0.1, 0.18, -0.05).paint("ivoryLight")
    for i in range(4):
        x, z = m.between(-0.35, 0.35), m.between(-0.1, 0.22)
        colour = ("coralPink", "coralYellow", "coralMagenta", "coralOrange", "coralLavender")[(i + v * 2) % 5]
        if (i + v) % 2:
            m.ball(m.between(0.1, 0.16), 1).at(x, 0.14, z).paint(colour)
        else:
            for k in range(3):
                m.cylinder(0.045, 0.3, 5, 0.03).tilt(x=(-20, 0, 22)[k], z=(16, -18, 4)[k]).at(x, 0.16, z).paint(colour)


@habitat("wreck-dusk")
def wreck_dusk(m, v):
    if v == 0:
        for i in range(3):
            m.box(0.1, 0.95 - i * 0.2, 0.12).tilt(z=-14 - i * 6).at(-0.35 + i * 0.32, -0.04, 0).paint("post")
        m.box(1.0, 0.1, 0.1).tilt(z=4).at(0, 0.32, 0.08).paint("plankDark")
    elif v == 1:
        m.lathe([(0.24, 0), (0.31, 0.24), (0.31, 0.5), (0.24, 0.74)], 8).tilt(x=78).turn(30).at(0, 0.22, -0.2).paint("barrel")
        m.box(0.5, 0.06, 0.16).turn(-24).at(0.3, 0, 0.26).paint("plank")
    else:
        for i in range(4):
            m.box(0.75, 0.05, 0.15).turn(i * 38 - 40).at(m.between(-0.1, 0.1), i * 0.05, 0).paint("plank" if i % 2 else "plankDark")
        m.lathe([(0.2, 0), (0.24, 0.05), (0.16, 0.09)], 8).at(0.2, 0.2, 0.05).paint("rope")


@habitat("drowned-lane")
def drowned_lane(m, v):
    if v == 0:
        # A doorstep, with the door still in its frame and a little open.
        m.box(0.7, 0.1, 0.44).paint("fenStoneTop")
        m.box(0.52, 0.1, 0.3).at(0, 0.1, -0.05).paint("fenStone")
        for x in (-0.24, 0.24):
            m.box(0.08, 0.8, 0.1).at(x, 0.18, -0.12).paint("bogWood")
        m.box(0.62, 0.09, 0.14).at(0, 0.96, -0.12).paint("bogWood")
        m.box(0.36, 0.72, 0.05).turn(34).at(0.03, 0.2, 0.0).paint("clothTeal")
        m.box(0.05, 0.05, 0.05).at(0.13, 0.5, -0.02).paint("sunGold")
    elif v == 1:
        # Garden wall, with a lamp nobody has put out.
        for i in range(4):
            m.box(0.24, 0.2 + 0.05 * (i % 2), 0.2).at(-0.4 + i * 0.25, 0, 0).paint("fenStone" if i % 2 else "fenStoneTop")
        for i in range(2):
            m.box(0.22, 0.16, 0.18).at(-0.28 + i * 0.25, 0.2, 0).paint("fenStoneWet")
        m.box(0.06, 0.5, 0.06).at(0.42, 0.1, 0.02).paint("bogWood")
        m.box(0.17, 0.2, 0.17).at(0.42, 0.6, 0.02).paint("lantern").use("flame")
        m.pyramid(0.28, 0.12, 0.28).at(0.42, 0.8, 0.02).paint("bogWood")
    else:
        # Paving heaved up by reeds.
        for i in range(5):
            m.box(0.3, 0.07, 0.26).turn(i * 17 - 30).tilt(z=(6, -5, 9, -7, 4)[i]).at(-0.38 + i * 0.19, 0.01, m.between(-0.18, 0.18)).paint(
                "fenStoneTop" if i % 2 else "fenStone")
        for i in range(4):
            m.box(0.045, m.between(0.45, 0.8), 0.045).tilt(z=m.between(-9, 9)).at(m.between(-0.3, 0.3), 0, -0.2).paint("reedStem" if i % 2 else "leaves")
        # One of them still alight.
        m.box(0.045, 0.62, 0.045).at(0.05, 0, -0.14).paint("reedStem")
        m.box(0.07, 0.16, 0.07).at(0.05, 0.6, -0.14).paint("reedGlow").use("flame")


@habitat("moonlit-deep")
def moonlit_deep(m, v):
    m.rock((0.34, 0.24, 0.3)[v]).at(0, -0.06, 0).paint("clothNavy")
    for i in range((4, 6, 5)[v]):
        a = i * 2.4
        r = 0.3 + 0.05 * i
        h = m.between(0.12, 0.42)
        m.cylinder(0.03, h, 4).at(r * math.cos(a), 0, r * math.sin(a) * 0.7).paint("clothTeal")
        m.ball(0.06, 1).at(r * math.cos(a), h - 0.02, r * math.sin(a) * 0.7).paint(
            ("sparkAqua", "coralLavender", "sparkWhite")[i % 3]).use("flame")


@habitat("sunken-temple")
def sunken_temple(m, v):
    if v < 2:
        tall = (1.25, 0.55)[v]
        m.box(0.52, 0.12, 0.52).paint("ivoryShade")
        m.cylinder(0.19, tall, 8, 0.16).at(0, 0.12, 0).paint("ivory")
        for y in (0.12, tall * 0.55):
            m.cylinder(0.215, 0.07, 8).at(0, y, 0).paint("ivoryDark")
        if v == 0:
            m.box(0.46, 0.12, 0.46).at(0, 0.12 + tall, 0).paint("ivoryShade")
        else:
            m.rock(0.14).at(0.36, 0, 0.16).paint("ivory")
    else:
        m.cylinder(0.18, 0.85, 8).tilt(x=90).turn(58).at(-0.2, 0.18, -0.2).paint("ivory")
        m.box(0.34, 0.2, 0.3).turn(20).at(0.36, 0, 0.2).paint("ivoryShade")
        m.ball(0.1, 1).at(0.1, 0.3, 0).paint("leaves")


@habitat("ember-vents")
def ember_vents(m, v):
    tall = (0.75, 0.45, 0.3)[v]
    m.lathe([(0.4, 0), (0.24, tall * 0.6), (0.15, tall)], 7).at(0, -0.03, 0).paint("post")
    m.cylinder(0.1, 0.04, 6).at(0, tall - 0.04, 0).paint("coralOrange").use("flame")
    for i in range(3):
        a = i / 3 * math.tau + v
        m.box(0.06, 0.05, 0.36).turn(90 - math.degrees(a)).at(0.42 * math.cos(a), -0.01, 0.42 * math.sin(a)).paint(
            "coralOrange" if i else "sunGold").use("flame")
    m.rock(0.16).at(0.34, -0.03, -0.18).paint("eye")

"""
The drowned city under the Sunken Choir (task 5.25): a white city that is blue
wherever the sea is and gold wherever the sound is. Outlines are in
packages/content/src/insides/choirInsides.json, and what stands where in
choirInsides.ts beside it. A pool with a `song` in that file has no basin: it
is floor, and the page lays its water over it.
"""

import math

from insides import THICK, Room, model, within
from place_choir import PANES, lancet

FILE = "choirInsides.json"
GROUP = "inside-choir"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The shells -------------------------------------------------------------------


def flags(colours, size, wet=None, seam=0.1, middle=None):
    """Great flags. `wet` are the colours where the song's water stands by turns: worn, and a little green."""

    def lay(m, room, outline, y, free):
        songs = [
            [tuple(p) for p in v["outline"]] for v in room.shape.get("pools", {}).values() if "song" in v
        ]
        low = y <= room.y + 0.01
        xs, zs = [p[0] for p in outline], [p[1] for p in outline]
        columns = math.ceil((max(xs) - min(xs)) / size)
        rows = math.ceil((max(zs) - min(zs)) / size)
        for i in range(columns):
            for j in range(rows):
                x, z = min(xs) + (i + 0.5) * size, min(zs) + (j + 0.5) * size
                half = size / 2 - seam / 2
                corners = [(x + a * half, z + b * half) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                if not all(within(outline, *c) and free(*c) for c in corners):
                    continue
                soaked = low and wet and any(within(s, x, z) for s in songs)
                on_way = middle and not low and abs(x) < size * 0.6
                paints = wet if soaked else middle if on_way else colours
                m.land(corners, y + 0.02, y - 0.02).paint(paints[(i * 5 + j * 7 + i * j) % len(paints)])

    return lay


def city_wall(glass=True, main="choirPale", foot="choirMid", cap="choirGold", pier="choirWhite", every=5.0):
    """Marble in bays: a pier, a pointed blind arch, and a dark sea behind the upper half of it."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(long, 0.9, 0.1).at(0, 0, 0.05).paint(foot)
        m.box(long, 0.12, 0.16).at(0, 0.9, 0.08).paint(cap)
        m.box(wide, 0.16, THICK + 0.12).at(0, high, -THICK / 2).paint(cap)
        count = max(1, round(long / every))
        each = long / count
        for i in range(count + 1):
            x = max(-long / 2 + 0.25, min(long / 2 - 0.25, -long / 2 + i * each))
            m.box(0.5, high - 0.2, 0.26).at(x, 0, 0.13).paint(pier)
            m.box(0.7, 0.24, 0.36).at(x, high * 0.62, 0.18).paint(cap)
        for i in range(count):
            x = -long / 2 + (i + 0.5) * each
            if each < 3:
                continue
            # Two slanting ribs make the head of an arch over each bay.
            for s in (-1, 1):
                m.box(0.24, each * 0.56, 0.18).tilt(z=s * 60).at(x + s * (each / 2 - 0.1), high * 0.62, 0.1).paint(pier)
            if glass:
                m.box(each - 1.3, 0.1, 0.08).at(x, 1.7, 0.05).paint(foot)

    return face


def shell(name, floor, wall, stub="choirWhite", rim="choirGold", **more):
    room = Room(FILE, name, GROUP)
    # What the song fills is floor. Only water that stays has a basin.
    kept = {k for k, v in room.shape.get("pools", {}).items() if "song" not in v}
    room.pools = {k: v for k, v in room.pools.items() if k in kept}
    room.floor(floor, stub=stub, under="choirDeep", rim=rim, **more)
    room.walls(wall)


WET = ("choirWet", "choirWetDark", "choirWet", "choirWetGreen")
shell("choir-dock", flags(("choirMid", "choirShade", "choirMid"), 2.6), city_wall(main="choirShade", foot="choirDeep", pier="choirPale", every=6.6))
shell("choir-nave", flags(("choirWhite", "choirPale", "choirWhite", "choirMid"), 2.6, WET, middle=("choirGoldPale", "choirWhite")), city_wall(every=8.0))
shell("choir-streets", flags(("choirPale", "choirMid", "choirPale"), 3.5, WET), city_wall(main="choirShade", foot="choirDeep", pier="choirMid", every=9.4))
shell("choir-foundry", flags(("foundryBrick", "foundryBrickDark", "foundryBrick"), 2.0), city_wall(main="foundryBrick", foot="foundryBrickDark", pier="choirShade", cap="wetCopper", every=5.0), stub="foundryBrick", rim="wetCopper")
shell("choir-rose", flags(("choirWhite", "choirPale"), 1.7), city_wall(main="choirMid", foot="choirDeep", pier="choirWhite", every=6.0))
shell("choir-crypt", flags(("choirShade", "choirDeep", "choirShade"), 1.3), city_wall(main="choirShade", foot="choirDeep", pier="choirMid", every=4.0))
shell("choir-breath", flags(("choirPale", "choirWhite"), 1.5), city_wall(main="choirWhite", foot="choirPale", pier="choirPale", every=4.2))


# --- What one walks on --------------------------------------------------------------


@thing("choir-steps", sits="water")
def steps(m, v):
    """Three steps of marble, 3 m wide, up 1.05 m from +z to -z, with a gold nose on each."""
    m.box(3.0, 0.1, 1.35).at(0, -0.08, 0).paint("choirShade")
    for k in range(3):
        deep = 1.35 - 0.45 * k
        z = -0.675 + deep / 2
        m.box(3.0, 0.35, deep).at(0, 0.35 * k, z).paint(("choirPale", "choirMid", "choirPale")[k])
        m.box(3.0, 0.07, 0.08).at(0, 0.35 * k + 0.28, z + deep / 2 - 0.03).paint("choirGold")


# --- The Nave -----------------------------------------------------------------------


@thing("choir-column")
def column(m, v):
    """A bundle of shafts, wet to above one's head, that opens at the top like a hand."""
    m.lathe([(0.72, 0), (0.72, 0.4), (0.56, 0.6)], 8).paint("choirShade")
    m.cylinder(0.42, 5.2, 8).at(0, 0.4, 0).paint("choirWhite")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        x, z = math.sin(a), math.cos(a)
        m.cylinder(0.16, 5.0, 5).at(0.42 * x, 0.5, 0.42 * z).paint("choirPale")
        m.box(0.24, 1.6, 0.24).tilt(x=34 * z, z=-34 * x).at(0.5 * x, 5.4, 0.5 * z).paint("choirPale")
    m.lathe([(0.62, 0), (0.7, 0.14), (0.62, 0.28)], 8).at(0, 5.2, 0).paint("choirGold")
    m.lathe([(0.6, 0), (0.6, 0.16)], 8).at(0, 1.6, 0).paint("choirGold")
    # As far as the song's water comes it is green.
    m.lathe([(0.64, 0.5), (0.62, 0.86)], 8).paint("choirWeed")
    for i in range(3):
        a = i * 2.1 + 0.6
        m.box(0.2, 0.7, 0.08).turn(math.degrees(a)).at(0.6 * math.sin(a), 0.6, 0.6 * math.cos(a)).paint("choirWeedLight")
    m.stands(1.2)


@thing("choir-window", 3, sits="wall")
def window(m, v):
    """Glass lit from the far side: a fish, a bell, and a boat with somebody asleep in it."""
    high = 5.2
    with m.group() as whole:
        lancet(m, 3.0, high, 0.24, frame="choirWhite", glass=(PANES, PANES[2:] + PANES[:2], PANES[1:] + PANES[:1])[v], kind=v + 1)
    whole.at(0, 0, 0.12)
    if v == 0:
        m.ball(0.55, 1).scale(1.4, 0.7, 0.12).at(0, 1.5, 0.22).paint("choirGoldPale").use("window")
        m.prism(0.7, 0.6, 0.1).tilt(z=90).at(-0.7, 1.85, 0.24).paint("choirGoldPale").use("window")
        m.box(0.12, 0.12, 0.12).at(0.42, 1.92, 0.28).paint("choirDeep")
    elif v == 1:
        m.lathe([(0.7, 0), (0.55, 0.2), (0.42, 0.8), (0.1, 1.1)], 8).scale(1, 1, 0.14).at(0, 1.4, 0.24).paint("choirGoldPale").use("window")
        m.ball(0.14, 1).at(0, 1.2, 0.24).paint("choirWhite").use("window")
    else:
        m.loft([[(-0.8, 1.9, 0.18), (0.8, 1.9, 0.18), (0.8, 1.9, 0.28), (-0.8, 1.9, 0.28)], [(-0.4, 1.4, 0.18), (0.4, 1.4, 0.18), (0.4, 1.4, 0.28), (-0.4, 1.4, 0.28)]]).paint("choirGoldPale").use("window")
        m.box(0.7, 0.18, 0.1).at(-0.1, 1.92, 0.24).paint("paneRose").use("window")
        m.ball(0.15, 1).at(0.42, 1.92, 0.24).paint("skinLight")
    for y in (1.2, 2.5):
        m.box(3.3, 0.08, 0.12).at(0, y, 0.2).paint("choirDeep")
    m.box(3.7, 0.3, 0.5).at(0, -0.0, 0.25).paint("choirGold")


@thing("choir-banner", 2, sits="wall")
def banner(m, v):
    """What was a banner. It is weed now, and hangs better."""
    m.box(1.6, 0.12, 0.12).at(0, 2.8, 0.2).paint("choirGold")
    for i in range(6):
        long = 1.4 + 0.9 * ((i * 3 + v * 2) % 5) / 4
        x = -0.62 + i * 0.25
        m.box(0.22, long, 0.06).tilt(z=m.between(-3, 3)).at(x, 2.82 - long, 0.2).paint(("choirWeed", "choirWeedLight", "copperGreen")[(i + v) % 3]).use("leaves")
    m.box(0.5, 0.5, 0.06).at(0, 1.9, 0.26).paint(("paneRose", "paneBlue")[v])


@thing("choir-door", sits="wall")
def door(m, v):
    """A tall pointed way out, with a gold edge, and light from beyond it."""
    m.box(2.7, 2.4, 0.3).at(0, 0, 0.1).paint("choirWhite")
    m.prism(2.7, 1.7, 0.3).at(0, 2.4, 0.1).paint("choirWhite")
    m.box(2.1, 2.4, 0.2).at(0, 0, 0.2).paint("choirGold")
    m.prism(2.1, 1.3, 0.2).at(0, 2.4, 0.2).paint("choirGold")
    m.box(1.7, 2.4, 0.2).at(0, 0, 0.25).paint("choirSea")
    m.prism(1.7, 1.0, 0.2).at(0, 2.4, 0.25).paint("paneBlue").use("window")
    for i in range(3):
        m.box(1.7, 0.1, 0.12).at(0, 0.5 + i * 0.6, 0.32).paint("choirDeep")
    m.box(2.9, 0.1, 0.6).at(0, 0, 0.3).paint("choirGold")


@thing("choir-mark", 4, sits="wall")
def mark(m, v):
    """How deep a voice is: from one stroke to four, in gold on a blue shield."""
    m.box(1.9, 1.5, 0.14).at(0, 0.5, 0.1).paint("choirDeep")
    m.prism(1.9, 0.5, 0.14).tilt(x=180).at(0, 0.5, 0.1).paint("choirDeep")
    m.box(2.1, 0.16, 0.2).at(0, 2.0, 0.1).paint("choirGold")
    for i in range(v + 1):
        m.box(0.2, 1.0, 0.1).at((i - v / 2) * 0.4, 0.62, 0.2).paint("choirGoldPale").use("flame")


@thing("choir-stave", 4)
def stave(m, v):
    """The same strokes on a staff that stands by the pool, to be read from the step."""
    m.box(0.6, 0.16, 0.6).paint("choirShade")
    m.box(0.14, 2.0, 0.14).at(0, 0.1, 0).paint("choirGold")
    m.box(1.2, 0.86, 0.12).at(0, 1.7, 0.06).paint("choirDeep")
    m.box(1.3, 0.1, 0.18).at(0, 2.56, 0.06).paint("choirGold")
    for i in range(v + 1):
        m.box(0.13, 0.6, 0.1).at((i - v / 2) * 0.25, 1.83, 0.12).paint("choirGoldPale").use("flame")
    m.stands(0.5)


@thing("choir-bell-mark")
def bell_mark(m, v):
    """The ring that the greatest bell wore into the floor."""
    count = 20
    for i in range(count):
        a = i / count * math.tau
        m.box(0.62, 0.05, 0.3).turn(math.degrees(a)).at(1.8 * math.sin(a), 0, 1.8 * math.cos(a)).paint(("choirDeep", "choirShade")[i % 2])
    for i, x in enumerate((-0.6, -0.3, 0.0, 0.6)):
        m.box(0.12, 0.045, 0.3).at(x, 0, (i % 3) * 0.16 - 0.1).paint("choirGold")
    m.stands()


@thing("choir-hatch")
def hatch(m, v):
    """A lid of bronze in the floor, with a ring to lift it by."""
    m.box(1.7, 0.06, 1.7).paint("choirShade")
    m.box(1.4, 0.1, 1.4).paint("bronzeDark")
    for x in (-0.45, 0, 0.45):
        m.box(0.12, 0.13, 1.3).at(x, 0, 0).paint("bronze")
    m.lathe([(0.24, 0), (0.24, 0.08), (0.14, 0.09), (0.14, 0)], 8).at(0, 0.12, 0.3).paint("choirGold")
    m.stands()


@thing("choir-broom-pile")
def broom_pile(m, v):
    """What Mopp has swept together: some of the sea, and a starfish that did not ask."""
    m.lathe([(0.8, 0), (0.6, 0.16), (0.0, 0.34)], 8).paint("lagoonSand")
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.12, 0.06, 0.34).turn(math.degrees(a)).at(0.16 * math.sin(a), 0.3, 0.16 * math.cos(a)).paint("coralOrange")
        m.ball(0.09, 1).at(0.62 * math.sin(a + 0.4), 0.06, 0.62 * math.cos(a + 0.4)).paint(("paintWhite", "wallPink")[i % 2])
    m.box(0.06, 1.7, 0.06).tilt(z=-16).at(0.86, 0.1, -0.3).paint("woodPale")
    m.box(0.5, 0.3, 0.16).tilt(z=-16).at(0.86, 0, -0.3).paint("thatch")
    m.stands(1.4)


@thing("choir-page")
def page(m, v):
    """One clean page, that lights the chair it lies on."""
    m.box(0.42, 0.04, 0.54).paint("paintWhite").use("lamp")
    for i in range(4):
        m.box(0.3, 0.05, 0.03).at(0, 0, -0.18 + i * 0.12).paint("choirGold")
    m.light(0, 0.04, 0)
    m.stands(0.5)


# --- The Dry Dock -------------------------------------------------------------------


@thing("choir-cradle")
def cradle(m, v):
    """What a boat that has come down is stood on to drip."""
    for z in (-1.9, 0, 1.9):
        m.box(3.0, 0.24, 0.4).at(0, 0, z).paint("stormPlankDark")
        for s in (-1, 1):
            m.box(0.28, 1.3, 0.34).tilt(z=s * -22).at(s * 1.0, 0.14, z).paint("stormPlank")
            m.box(0.4, 0.24, 0.42).tilt(z=s * -22).at(s * 1.36, 1.1, z).paint("canvasRed")
    for s in (-1, 1):
        m.box(0.22, 0.22, 4.6).at(s * 1.2, 0.1, 0).paint("stormPlankPale")
    m.lathe([(0.9, 0), (0.9, 0.02)], 9).at(0.4, 0.01, 0.8).paint("choirShallow")
    m.stands(2.8, 4.6)


@thing("choir-bell-cage")
def bell_cage(m, v):
    """Where Gasp's bell comes down: a landing stage, a rail, and the bell on its rope."""
    m.lathe([(1.7, 0), (1.7, 0.14)], 10).paint("choirShade")
    m.box(0.08, 5.2, 0.08).at(0, 2.5, 0).paint("rope")
    m.lathe([(1.15, 0), (1.05, 0.25), (0.95, 1.5), (0.6, 2.1), (0.2, 2.3)], 10).at(0, 0.14, 0).paint("copperGreen")
    m.lathe([(1.2, 0), (1.2, 0.2)], 10).at(0, 0.12, 0).paint("choirGold")
    m.lathe([(0.99, 0), (0.97, 0.14)], 10).at(0, 1.56, 0).paint("choirGold")
    m.box(0.9, 1.5, 0.2).at(0, 0.16, 0.98).paint("choirGold")
    m.box(0.66, 1.3, 0.2).at(0, 0.18, 1.04).paint("lampPaper").use("window")
    m.light(0, 1.0, 1.1)
    m.stands(2.4)


@thing("choir-stall")
def stall(m, v):
    """Keel's counter, with a sail for a roof, and a sorry-looking row of hooks."""
    m.box(3.0, 0.86, 0.9).paint("stormPlank")
    m.box(3.2, 0.12, 1.1).at(0, 0.86, 0).paint("choirWhite")
    for s in (-1, 1):
        m.box(0.14, 2.7, 0.14).at(s * 1.5, 0, -0.5).paint("stormPlankDark")
        m.box(0.12, 2.3, 0.12).at(s * 1.5, 0, 0.55).paint("stormPlankDark")
    for i in range(6):
        m.box(0.56, 0.08, 1.5).tilt(x=18).at(-1.4 + i * 0.56, 2.46, 0).paint(("canvasRed", "paintWhite")[i % 2])
    for i in range(3):
        m.box(0.7, 0.05, 0.4).at(-0.9 + i * 0.8, 0.98, 0.16).paint("ice")
    m.box(0.36, 0.14, 0.18).at(-0.9, 1.02, 0.16).paint("fishSilver")
    m.box(0.36, 0.14, 0.18).at(1.3, 1.02, 0.16).paint("coralPink")
    m.stands(3.1, 1.1)


@thing("choir-rods")
def rods_rack(m, v):
    """Stopp's rack: strings from floor to beam, and rods that hang among them and hum."""
    m.box(3.4, 0.3, 0.9).paint("choirShade")
    m.box(3.4, 0.2, 0.7).at(0, 2.6, 0).paint("choirGold")
    for s in (-1, 1):
        m.box(0.24, 2.4, 0.5).at(s * 1.58, 0.3, 0).paint("choirWhite")
    for i in range(9):
        m.box(0.03, 2.3, 0.03).at(-1.2 + i * 0.3, 0.3, -0.16).paint("choirGoldPale")
    m.box(0.5, 0.36, 0.4).at(1.1, 0.3, 0.1).paint("stormPlank")
    m.box(0.06, 0.34, 0.06).at(1.1, 0.66, 0.1).paint("iron")
    m.box(0.24, 0.05, 0.06).at(1.1, 0.96, 0.1).paint("iron")
    m.stands(3.4, 0.9)


# --- The Streets ----------------------------------------------------------------------


@thing("choir-house", 3)
def house(m, v):
    """A front of the city, two floors and a gable, where somebody has left a lamp on."""
    wide = (5.6, 4.8, 5.2)[v]
    main = ("choirPale", "choirWhite", "choirMid")[v]
    m.box(wide, 4.4, 3.4).paint(main)
    m.box(wide + 0.24, 0.6, 3.6).paint("choirShade")
    m.box(wide + 0.2, 0.18, 3.6).at(0, 2.5, 0).paint("choirGold" if v != 2 else "choirShade")
    m.box(wide + 0.3, 0.2, 3.7).at(0, 4.4, 0).paint("choirShade")
    m.prism(wide + 0.3, 2.2, 3.7).at(0, 4.6, 0).paint(("roofBlue", "choirDeep", "copperGreen")[v])
    m.prism(wide - 0.5, 1.7, 0.14).at(0, 4.6, 1.84).paint(main)
    m.box(0.9, 0.9, 0.1).turn(0).at(0, 4.8, 1.92).paint(PANES[v]).use("window")
    door = (-1.4, 1.3, 0.0)[v]
    m.box(1.4, 1.9, 0.14).at(door, 0, 1.76).paint("choirWhite")
    m.prism(1.4, 0.8, 0.14).at(door, 1.9, 1.76).paint("choirWhite")
    m.box(1.0, 1.8, 0.12).at(door, 0, 1.82).paint(("clothTeal", "canvasRed", "clothNavy")[v])
    m.box(1.6, 0.2, 0.7).at(door, 0, 2.0).paint("choirPale")
    lit = 0
    for floor_y in (0.9, 2.95):
        for x in (-wide / 2 + 1.0, 0, wide / 2 - 1.0):
            if floor_y < 1 and abs(x - door) < 1.5:
                continue
            lit += 1
            m.box(0.94, 1.14, 0.12).at(x, floor_y, 1.72).paint("choirWhite")
            pane = m.box(0.7, 0.94, 0.12).at(x, floor_y + 0.08, 1.77)
            if lit % 3 == v % 3:
                pane.paint("lampPaper").use("window")
                m.light(x, floor_y + 0.5, 1.8)
            else:
                pane.paint("choirDeep")
            m.box(0.08, 0.94, 0.14).at(x, floor_y + 0.08, 1.78).paint("choirWhite")
    # A box under a window, with weed in it that somebody waters.
    m.box(1.1, 0.24, 0.3).at(wide / 2 - 1.0, 2.76, 1.96).paint("wetCopper")
    for i in range(4):
        m.box(0.16, 0.4, 0.12).tilt(z=m.between(-14, 14)).at(wide / 2 - 1.36 + i * 0.24, 2.98, 1.96).paint(("choirWeedLight", "coralPink")[i % 2])
    for i in range(3):
        m.box(0.24, 0.9 + 0.4 * i, 0.08).at(-wide / 2 + 0.3 + i * 0.3, 0.5, 1.74).paint(("choirWeed", "choirWeedLight")[i % 2])
    m.stands(wide, 3.6)


@thing("choir-weed", 2)
def weed(m, v):
    """Kelp as tall as a person, that leans whichever way the song goes."""
    m.rock(0.5, 0.2).paint("choirShade")
    for i in range(6 if v == 0 else 4):
        a = i * 1.1
        high = (1.9, 1.2)[v] * m.between(0.7, 1.1)
        x, z = 0.26 * math.sin(a), 0.26 * math.cos(a)
        m.box(0.2, high, 0.06).tilt(x=8 * math.cos(a), z=-8 * math.sin(a)).turn(a * 57).at(x, 0.2, z).paint(("choirWeed", "choirWeedLight")[i % 2]).use("leaves")
        m.ball(0.09, 1).at(x * 1.8, 0.2 + high * 0.6, z * 1.8).paint("coralYellow")
    m.stands(0.6)


@thing("choir-laundry")
def laundry(m, v):
    """Washing, nearly dry: a shirt, a very small shirt, and a tablecloth."""
    for s in (-1, 1):
        m.box(0.14, 2.3, 0.14).at(s * 2.2, 0, 0).paint("stormPlank")
        m.box(0.7, 0.1, 0.1).at(s * 2.2, 2.1, 0).paint("stormPlank")
    m.box(4.4, 0.05, 0.05).at(0, 2.14, 0).paint("rope")
    m.box(0.8, 0.9, 0.06).at(-1.4, 1.22, 0).paint("paintWhite").use("leaves")
    m.box(1.2, 0.26, 0.07).at(-1.4, 1.84, 0).paint("paintWhite").use("leaves")
    m.box(0.36, 0.44, 0.06).at(-0.3, 1.68, 0).paint("wallPink").use("leaves")
    m.box(0.56, 0.14, 0.07).at(-0.3, 1.96, 0).paint("wallPink").use("leaves")
    m.box(1.4, 1.1, 0.06).at(1.0, 1.02, 0).paint("canvasBlue").use("leaves")
    for i in range(3):
        m.box(0.2, 1.1, 0.07).at(0.55 + i * 0.45, 1.02, 0).paint("paintWhite").use("leaves")
    for x in (-1.8, -1.0, -0.5, -0.1, 0.4, 1.6):
        m.box(0.06, 0.18, 0.1).at(x, 2.08, 0).paint("woodPale")
    m.stands(4.6, 0.4)


# --- The Foundry ----------------------------------------------------------------------


@thing("choir-furnace")
def furnace(m, v):
    """The furnace, that burns under water because nobody has told it."""
    m.box(4.4, 2.4, 2.6).paint("foundryBrick")
    m.box(4.7, 0.4, 2.9).paint("foundryBrickDark")
    m.box(4.7, 0.3, 2.9).at(0, 2.4, 0).paint("wetCopper")
    m.lathe([(1.5, 0), (1.1, 1.4), (0.7, 2.2)], 8).at(0, 2.7, -0.1).paint("foundryBrickDark")
    m.lathe([(1.3, 0), (1.3, 0.2)], 8).at(0, 3.4, -0.1).paint("wetCopper")
    m.box(1.8, 1.0, 0.2).at(0, 0.5, 1.3).paint("iron")
    m.prism(1.8, 0.8, 0.2).at(0, 1.5, 1.3).paint("iron")
    m.box(1.4, 0.9, 0.16).at(0, 0.56, 1.38).paint("emberMid").use("flame")
    m.prism(1.4, 0.6, 0.16).at(0, 1.46, 1.38).paint("lampYellow").use("flame")
    for x in (-0.4, 0.05, 0.42):
        m.cone(0.24, 0.8, 5).at(x, 0.56, 1.44).paint("sparkWhite").use("flame")
    # The gutter that the metal runs along to the mould.
    m.box(0.6, 0.3, 1.5).at(-1.4, 0.8, 1.9).paint("foundryBrickDark")
    m.box(0.3, 0.1, 1.5).at(-1.4, 1.06, 1.9).paint("emberGold").use("flame")
    m.light(0, 1.1, 1.5)
    m.stands(4.4, 2.8)


@thing("choir-mould")
def mould(m, v):
    """The mould of the bell that is missing: two halves in a frame, ready for eleven years."""
    m.box(3.0, 0.3, 2.4).paint("stormPlankDark")
    m.lathe([(1.15, 0), (1.15, 1.6), (0.7, 2.0)], 10).at(0, 0.3, 0).paint("kilnBrick")
    for y in (0.6, 1.3):
        m.lathe([(1.2, 0), (1.2, 0.16)], 10).at(0, y, 0).paint("iron")
    m.box(0.12, 1.9, 2.4).at(0, 0.32, 0).paint("foundryBrickDark")
    m.lathe([(0.3, 0), (0.5, 0.36)], 8).at(0, 2.2, 0).paint("iron")
    m.cylinder(0.42, 0.05, 8).at(0, 2.5, 0).paint("voidBlack")
    for s in (-1, 1):
        m.box(0.2, 2.6, 0.2).at(s * 1.4, 0.2, 0).paint("stormPlank")
    m.box(3.0, 0.2, 0.24).at(0, 2.8, 0).paint("stormPlank")
    m.stands(2.8, 2.4)


@thing("choir-small-bell", 2)
def small_bell(m, v):
    """One that has been poured already. It has a note. It is not that note."""
    size = (0.62, 0.44)[v]
    m.lathe([(size, 0), (size * 0.9, size * 0.2), (size * 0.62, size * 1.1), (size * 0.4, size * 1.6)], 9).tilt(z=(0, 28)[v]).at(0, (0, 0.16)[v], 0).paint(("choirGold", "crownGoldLight")[v])
    m.lathe([(size * 1.04, 0), (size * 1.04, 0.09)], 9).tilt(z=(0, 28)[v]).at(0, (0, 0.16)[v], 0).paint("wetCopper")
    if v == 0:
        m.box(0.3, 0.2, 0.12).at(0, size * 1.58, 0).paint("wetCopper")
    else:
        m.box(0.7, 0.2, 0.5).paint("stormPlank")
    m.stands(size * 1.8)


# --- The Rose Room, the crypt and the breath ---------------------------------------------


@thing("choir-rose", sits="wall")
def rose(m, v):
    """The great window: twelve petals of glass round a gold eye, and a ring of small ones, lit by whatever is out there."""
    mid = 3.3
    m.lathe([(3.2, 0), (3.2, 0.2)], 24).tilt(x=90).at(0, mid, 0.0).paint("choirWhite")
    m.lathe([(2.98, 0), (2.98, 0.26)], 24).tilt(x=90).at(0, mid, 0.0).paint("choirDeep")

    def pane(r0, r1, a0, a1, z, colour):
        points = []
        for r, a in ((r0, a0), (r1, a0), (r1 * 1.03, (a0 + a1) / 2), (r1, a1), (r0, a1)):
            points.append((r * math.sin(a), mid + r * math.cos(a)))
        m.loft([[(x, y, z) for x, y in points], [(x, y, z + 0.05) for x, y in points]]).paint(colour).use("window")

    for i in range(12):
        a, half = i / 12 * math.tau, math.pi / 12 - 0.035
        pane(0.72, 1.35, a - half, a + half, 0.27, ("choirGoldPale", "paneRose")[i % 2])
        pane(1.42, 2.2, a - half, a + half, 0.27, PANES[(i * 2) % 5])
    for i in range(18):
        a, half = (i + 0.5) / 18 * math.tau, math.pi / 18 - 0.03
        pane(2.28, 2.86, a - half, a + half, 0.27, ("paneBlue", "paneTeal", "paneViolet")[i % 3])
    m.lathe([(0.62, 0), (0.62, 0.1)], 12).tilt(x=90).at(0, mid, 0.25).paint("choirGold").use("window")
    m.lathe([(0.36, 0), (0.36, 0.14)], 8).tilt(x=90).at(0, mid, 0.25).paint("paintWhite").use("window")
    m.light(0, mid, 0.3)


@thing("choir-rose-light")
def rose_light(m, v):
    """What the rose lets fall on the floor: the same petals, drawn out long."""

    def pane(r0, r1, a0, a1, colour):
        points = [(r * math.sin(a) * 1.55, r * math.cos(a) * 1.15) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
        m.land(points, 0.035, 0.0).paint(colour).use("lamp")

    for i in range(12):
        a, half = i / 12 * math.tau, math.pi / 12 - 0.05
        pane(0.8, 1.6, a - half, a + half, ("choirGoldPale", "paneRose")[i % 2])
        pane(1.75, 2.8, a - half, a + half, PANES[(i * 2) % 5])
    m.lathe([(0.6, 0), (0.6, 0.035)], 10).scale(1.55, 1, 1.15).paint("choirGoldPale").use("lamp")
    m.stands()


@thing("choir-boots")
def boots(m, v):
    """A pair of diving boots on a cushion, with the laces ironed."""
    m.box(1.7, 0.5, 1.1).paint("choirPale")
    m.box(1.8, 0.1, 1.2).at(0, 0.5, 0).paint("choirGold")
    m.box(1.3, 0.2, 0.8).at(0, 0.6, 0).paint("clothPurple")
    for s in (-1, 1):
        m.box(0.36, 0.14, 0.66).at(s * 0.27, 0.8, 0.02).paint("iron")
        m.box(0.3, 0.2, 0.56).at(s * 0.27, 0.94, 0.02).paint("bootLeather")
        m.box(0.3, 0.44, 0.3).at(s * 0.27, 1.08, -0.1).paint("bootLeather")
        for k in range(3):
            m.box(0.2, 0.04, 0.03).at(s * 0.27, 1.14 + k * 0.12, 0.06).paint("paintWhite")
    m.stands(1.8, 1.2)


@thing("choir-chair")
def chair(m, v):
    """One chair, still warm, turned to a wall that is written all over with small strokes."""
    for x in (-0.36, 0.36):
        for z in (-0.32, 0.32):
            m.box(0.1, 0.44, 0.1).at(x, 0, z).paint("choirGold")
    m.box(0.9, 0.14, 0.84).at(0, 0.42, 0).paint("clothTeal")
    m.box(0.9, 1.1, 0.12).tilt(x=-8).at(0, 0.5, -0.4).paint("choirGold")
    m.box(0.7, 0.8, 0.12).tilt(x=-8).at(0, 0.62, -0.34).paint("clothTeal")
    m.stands(0.9)

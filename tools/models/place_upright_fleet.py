"""
The Upright Fleet (task 5.26): three landings of planks in the dark under the Sunken Choir,
and before them three ships that stand on their sterns. The outline is in
packages/content/src/insides/uprightFleet.json, and what stands where in the file beside it.
A ship is one model with its deck towards the landings and its bow straight up; three rows
of windows stand one over another, each 3.2 m above the last, and the page hauls it up and
down by that much (smallPlaces/UndertowShow.ts).
"""

import math

from insides import Room, boards, model

GROUP = "inside-choir"
#: From one row of windows to the next, as the page has it too.
DECK = 3.2


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


room = Room("uprightFleet.json", "upright-fleet", GROUP)
room.floor(boards(("stormPlank", "stormPlankDark", "wreckDeck"), 0.5), stub="wreckTar", under="wreckTar", rim="stormPlankPale", deep=0.9)


def low_rail(m, long, high, edge):
    """No wall down there: posts, and a rope from each to the next."""
    count = max(1, round(long / 2.6))
    for i in range(count + 1):
        x = -long / 2 + long * i / count
        m.box(0.18, 1.0, 0.18).at(x, 0, -0.1).paint("wreckTar")
        m.box(0.24, 0.1, 0.24).at(x, 1.0, -0.1).paint("stormPlankPale")
        if i < count:
            m.box(long / count, 0.07, 0.07).at(x + long / count / 2, 0.74, -0.1).paint("rope")


room.walls(low_rail)


@thing("fleet-sea", sits="water")
def sea(m, v):
    """The dark water that goes on past what one can cast into, in three bands, each darker than the last."""
    for (x, z, w, d), y, colour in (
        ((0, -60.9, 170, 98), 0.02, "inkIndigo"),
        ((0, -22, 84, 21), 0.08, "deepInk"),
        ((0, -15.7, 62, 8.4), 0.14, "weedDark"),
    ):
        m.box(w, 0.3, d).at(x, y - 0.3, z).paint(colour)
    # Small lights far off, that are not ships.
    for i in range(24):
        m.box(0.24, 0.04, 0.24).at(-38 + (i * 23) % 77, 0.16 if i % 3 else 0.12, -14 - (i * 7) % 17).paint(("spongeGlow", "verdigris")[i % 2])
    m.stands(0)


#: The three ships: what they are painted, and their trim.
COATS = (("canvasRed", "paintWhite", "sunGold"), ("fishBlue", "ivoryWarm", "brass"), ("wreckHullTop", "crownGoldPale", "coralOrange"))


@thing("fleet-ship", variants=3, sits="water")
def ship(m, v):
    """
    A ship on her stern, water at 0 when the galley is down there: her deck is a wall of planks
    towards +z, her rails run up both sides of it to the bow, and her mast lies out over the
    water. From below: the galley, the cabins, the hold.
    """
    hull, trim, brass = COATS[v]
    # The hull, by sections from the stern up: half its width, how far it goes back.
    parts = [(-8.0, 3.3, 3.0), (-2.0, 3.9, 3.8), (4.0, 4.0, 4.0), (9.0, 3.4, 3.4), (12.6, 2.1, 2.2), (15.2, 0.3, 0.6)]
    rings = [[(-w, y, 0), (w, y, 0), (w * 0.86, y, -d * 0.6), (w * 0.2, y, -d), (-w * 0.2, y, -d), (-w * 0.86, y, -d * 0.6)] for y, w, d in parts]
    m.loft(rings).paint(hull)
    for (y0, w0, _), (y1, w1, _) in zip(parts, parts[1:]):
        for s in (-1, 1):
            lean = math.degrees(math.atan2(s * (w1 - w0), y1 - y0))
            m.box(0.3, math.hypot(y1 - y0, w1 - w0) + 0.1, 0.7).tilt(z=-lean).at(s * w0, y0, 0.1).paint(trim)
    # Planks of the deck, up and down.
    for i in range(7):
        x = (i - 3) * 1.0
        top = 13.2 - abs(i - 3) * 1.9
        m.box(0.94, top + 8, 0.12).at(x, -8, 0.02).paint(("wreckDeck", "wreckDeckDark", "stormPlank")[(i + v) % 3])
    for deck in range(3):
        y = deck * DECK
        m.box(7.0, 0.18, 0.3).at(0, y - 0.5, 0.1).paint(trim)
        if deck == 0:
            # The galley: wide orange windows, a pipe that smokes sideways, and pans on hooks.
            for x in (-1.9, 0, 1.9):
                m.box(1.4, 1.5, 0.14).at(x, y + 0.2, 0.1).paint(brass)
                m.box(1.16, 1.24, 0.14).at(x, y + 0.33, 0.14).paint("emberGold").use("lamp")
                m.box(0.08, 1.24, 0.06).at(x, y + 0.33, 0.24).paint(brass)
            for i, x in enumerate((-0.95, 0.95)):
                m.cylinder(0.24, 0.1, 8).tilt(x=90).at(x, y + 0.7, 0.16).paint(("wetCopper", "iron")[i])
        elif deck == 1:
            # The cabins: four round ones with curtains.
            for i in range(4):
                x = (i - 1.5) * 1.45
                m.cylinder(0.58, 0.14, 10).tilt(x=90).at(x, y + 0.95, 0.08).paint(brass)
                m.cylinder(0.44, 0.14, 10).tilt(x=90).at(x, y + 0.95, 0.13).paint("lampYellow").use("lamp")
                m.box(0.24, 0.6, 0.05).at(x - 0.22, y + 0.7, 0.29).paint(("paneRose", "paneBlue")[i % 2])
        else:
            # The hold: one great hatch with a grating, green behind it.
            m.box(4.4, 1.9, 0.16).at(0, y + 0.05, 0.1).paint("wreckTar")
            m.box(4.0, 1.5, 0.16).at(0, y + 0.25, 0.13).paint("reedGlow").use("lamp")
            for i in range(5):
                m.box(0.12, 1.5, 0.08).at((i - 2) * 0.8, y + 0.25, 0.28).paint("wreckTar")
            m.box(4.0, 0.12, 0.08).at(0, y + 0.95, 0.28).paint("wreckTar")
    # The wheel, at the top of a wall now.
    m.box(0.1, 1.3, 0.08).at(0, 9.7, 0.4).paint("woodPale")
    m.lathe([(0.7, 0), (0.7, 0.12), (0.52, 0.12), (0.52, 0)], 10).tilt(x=90).at(0, 10.35, 0.3).paint("woodPale")
    m.box(1.2, 0.1, 0.08).at(0, 10.3, 0.36).paint("woodPale")
    # The mast lies out towards you, cut short, with the sail furled along its yard.
    m.cylinder(0.2, 3.0, 8).tilt(x=90).at(0, 8.8, 0.1).paint("wreckHull")
    m.box(4.6, 0.2, 0.2).at(0, 8.8, 2.6).paint("wreckHull")
    m.box(4.2, 0.34, 0.36).at(0, 8.54, 2.6).paint(trim)
    for x in (-2.0, 0, 2.0):
        m.box(0.12, 0.4, 0.42).at(x, 8.52, 2.6).paint("rope")
    # The bowsprit, and the lamp on its end.
    m.box(0.22, 2.4, 0.22).at(0, 14.8, -0.2).paint("wreckHull")
    m.box(0.5, 0.56, 0.5).at(0, 17.0, -0.2).paint("lantern").use("lamp")
    m.box(0.6, 0.1, 0.6).at(0, 17.56, -0.2).paint(brass)
    # Her anchor chain goes up into the dark: she hangs by that.
    for i in range(10):
        m.box((0.3, 0.16)[i % 2], 0.6, (0.16, 0.3)[i % 2]).at(0, 17.7 + i * 0.62, -0.2).paint(("iron", "wreckTar")[i % 2])
    m.light(0, 1.0, 1.2)


FLAGS = ("canvasRed", "paintWhite", "sunGold", "fishBlue", "coralOrange", "poolTurquoise")


@thing("fleet-flags", sits="water")
def flags(m, v):
    """A line of flags from one ship to the next, 17.5 m, hung by its ends."""
    count = 14
    for i in range(count):
        t0, t1 = i / count, (i + 1) / count
        sag = lambda t: -2.6 * 4 * t * (1 - t)
        x0, x1 = -8.75 + 17.5 * t0, -8.75 + 17.5 * t1
        lean = math.degrees(math.atan2(sag(t1) - sag(t0), x1 - x0))
        mid = (sag(t0) + sag(t1)) / 2
        m.box(17.5 / count + 0.04, 0.06, 0.06).tilt(z=-lean).at((x0 + x1) / 2, mid, 0).paint("rope")
        colour = FLAGS[(i * 5) % 6]
        if i % 3 == 2:
            m.prism(0.86, 0.9, 0.05).tilt(z=180).at((x0 + x1) / 2, mid, 0).paint(colour)
        else:
            m.box(0.84, 0.76, 0.05).at((x0 + x1) / 2, mid - 0.78, 0).paint(colour)
            m.box(0.34, 0.76 if i % 2 else 0.26, 0.07).at((x0 + x1) / 2, mid - (0.78 if i % 2 else 0.53), 0).paint(FLAGS[(i * 5 + 1) % 6])


@thing("fleet-rope-walk", sits="water")
def rope_walk(m, v):
    """Planks on two ropes, 4.4 m along x, and a rope on either side for the hands."""
    for i in range(9):
        m.box(0.42, 0.1, 2.0).turn((i % 3 - 1) * 2).at(-1.94 + i * 0.485, -0.1, 0).paint(("stormPlankPale", "stormPlank", "wreckDeck")[i % 3])
    for z in (-1.05, 1.05):
        m.box(4.4, 0.09, 0.09).at(0, -0.12, z).paint("rope")
        m.box(4.4, 0.07, 0.07).at(0, 0.84, z).paint("rope")
        for x in (-2.1, 2.1):
            m.box(0.18, 1.0, 0.18).at(x, 0, z).paint("wreckTar")
        for x in (-1.0, 0, 1.0):
            m.box(0.05, 0.9, 0.05).at(x, -0.06, z).paint("rope")


@thing("fleet-capstan")
def capstan(m, v):
    """A drum with four bars in it, and the chain that goes from it into the water."""
    m.cylinder(0.72, 0.16, 12).at(0, 0, 0).paint("wreckTar")
    m.lathe([(0.52, 0.16), (0.34, 0.5), (0.34, 0.8), (0.5, 1.0), (0.5, 1.2), (0.1, 1.28)], 10).at(0, 0, 0).paint("wreckHull")
    m.cylinder(0.38, 0.12, 10).at(0, 0.56, 0).paint("iron")
    for k in range(2):
        m.box(2.3, 0.1, 0.1).turn(20 + k * 90).at(0, 1.02, 0).paint("woodPale")
    for i in range(4):
        m.box((0.18, 0.1)[i % 2], (0.08, 0.14)[i % 2], 0.32).at(0.3, 0.46 - i * 0.12, -0.5 - i * 0.3).paint("iron")
    m.stands(0.9)


@thing("fleet-chain-head")
def chain_head(m, v):
    """In the Dry Dock: a hatch, a hoop over it, and a chain that goes down through a boatswain's chair."""
    m.box(2.0, 0.16, 0.3).at(0, 0, -0.95).paint("choirGold")
    m.box(2.0, 0.16, 0.3).at(0, 0, 0.95).paint("choirGold")
    for x in (-0.95, 0.95):
        m.box(0.3, 0.16, 1.9).at(x, 0, 0).paint("choirGold")
        m.box(0.2, 2.8, 0.2).at(x, 0, -0.9).paint("choirShade")
    m.box(1.7, 0.05, 1.7).at(0, 0.0, 0).paint("voidBlack")
    m.box(2.2, 0.24, 0.24).at(0, 2.7, -0.9).paint("choirShade")
    m.box(0.2, 0.2, 1.1).at(0, 2.72, -0.45).paint("choirShade")
    for i in range(8):
        m.box((0.16, 0.08)[i % 2], 0.34, (0.08, 0.16)[i % 2]).at(0, 2.4 - i * 0.34, 0).paint(("iron", "verdigris")[i % 2])
    m.box(0.9, 0.08, 0.36).at(0, 0.5, 0).paint("stormPlankPale")
    m.box(0.36, 0.4, 0.06).at(1.0, 1.6, -0.76).paint("reedGlow").use("lamp")
    m.stands(1.3)


@thing("fleet-chain-foot")
def chain_foot(m, v):
    """The lower end of it: the chair on its chain, going up out of sight, and a lantern on a hook."""
    m.cylinder(0.8, 0.1, 10).at(0, 0, 0).paint("wreckTar")
    m.box(1.0, 0.1, 0.4).at(0, 0.44, 0).paint("stormPlankPale")
    for x in (-0.42, 0.42):
        m.box(0.06, 1.2, 0.06).tilt(z=x * 44).at(x, 0.5, 0).paint("rope")
    for i in range(16):
        m.box((0.16, 0.08)[i % 2], 0.34, (0.08, 0.16)[i % 2]).at(0, 1.6 + i * 0.34, 0).paint(("iron", "verdigris")[i % 2])
    m.box(0.12, 1.9, 0.12).at(0.9, 0, -0.5).paint("wreckTar")
    m.box(0.28, 0.32, 0.28).at(0.9, 1.9, -0.5).paint("lantern").use("lamp")
    m.light(0.9, 2.0, -0.5)
    m.stands(1.0)


@thing("fleet-chest")
def chest(m, v):
    """A sea chest, packed and strapped for a long walk, with one sock hanging out."""
    m.box(1.5, 0.66, 0.9).at(0, 0, 0).paint("wreckHull")
    m.box(1.56, 0.26, 0.96).at(0, 0.68, 0).paint("wreckHullTop")
    for x in (-0.46, 0.46):
        m.box(0.16, 0.98, 1.02).at(x, 0, 0).paint("bootLeather")
        m.box(0.2, 0.14, 0.06).at(x, 0.5, 0.52).paint("brass")
    m.box(0.16, 0.34, 0.06).at(0.12, 0.36, 0.5).paint("canvasRed")
    m.box(0.26, 0.12, 0.06).at(0.18, 0.28, 0.5).paint("canvasRed")
    m.box(0.16, 0.08, 0.07).at(0.12, 0.6, 0.5).paint("paintWhite")
    m.stands(1.5, 0.9)


@thing("fleet-log")
def log(m, v):
    """A slope to write at, and on it the log of the fleet, open at its last page."""
    for x in (-0.44, 0.44):
        m.box(0.12, 0.96, 0.5).at(x, 0, 0).paint("wreckTar")
    with m.group() as top:
        m.box(1.24, 0.1, 0.84).at(0, 0, 0).paint("stormPlankPale")
        for s in (-1, 1):
            m.box(0.44, 0.07, 0.6).tilt(z=s * -4).at(s * 0.23, 0.1, 0).paint("ivoryLight")
            for i in range(5):
                m.box(0.32, 0.02, 0.03).at(s * 0.23, 0.18, -0.2 + i * 0.1).paint("inkIndigo")
        m.box(0.06, 0.03, 0.7).at(0.0, 0.17, 0.04).paint("canvasRed")
    top.tilt(x=20).at(0, 0.98, 0)
    m.box(0.22, 0.26, 0.22).at(0.72, 1.0, -0.3).paint("lantern").use("lamp")
    m.box(0.1, 1.0, 0.1).at(0.72, 0, -0.3).paint("wreckTar")
    m.stands(1.1, 0.7)

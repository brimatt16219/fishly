"""
What lies inside Mistmere Fen (task 5.9): the kitchen under Aunt Posset's
kettle, which is full of water now and dry while the bell rings; the room under
the tower, which is the tower as the water shows it, upside down, with the
second bell in its floor like a pond; and a larder cut in the High Moss.
Outlines are in packages/content/src/insides/fenInsides.json, and what stands
where in fenInsides.ts beside it.
"""

import math

from fen_past import GROUP as PAST
from insides import Room, boards, model, plain, slab, studs, tiles
from kit import grow
from mistmere_fen import GROUP as FEN

GROUP = "inside-fen"
FILE = "fenInsides.json"
FLOOR, LANDING = 1.0, 2.9


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The kitchen -------------------------------------------------------------------------

kitchen = Room(FILE, "drowned-kitchen", GROUP)


@model("inside-drowned-kitchen", GROUP, sits="water")
def kitchen_shell(m, v):
    """The floor under everything, and the landing round two sides of it on its wall of old plaster."""
    slab(m, grow(kitchen.shell, 0.3), FLOOR - 0.03, 0.6).paint("belowRock")
    top, outline = kitchen.raised["landing"]
    m.land(outline, top - 0.1, FLOOR - 0.1).paint("wallBlue")
    # What of the landing's wall one sees from the kitchen: timbers, and a dark foot.
    for x in (-3.86, -1.3, 0.4, 4.4, 6.3):
        m.box(0.2, 1.8, 0.1).at(x, FLOOR, -2.97).paint("bogWood")
    m.box(10.3, 0.3, 0.07).at(1.25, FLOOR, -2.97).paint("fenStone")
    m.box(0.07, 0.3, 8.2).at(-3.87, FLOOR, 1.1).paint("fenStone")
    for z in (0.2, 5.0):
        m.box(0.1, 1.8, 0.2).at(-3.86, FLOOR, z).paint("bogWood")
    m.box(10.4, 0.16, 0.16).at(1.25, top - 0.16, -2.98).paint("fenRootTop")
    m.box(0.16, 0.16, 8.2).at(-3.88, top - 0.16, 1.1).paint("fenRootTop")
    boards(("fenDeck", "fenWood", "fenDeck"), wide=0.42)(m, kitchen, outline, top, lambda x, z: True)
    # A rail where the landing ends, with a gap for the stair.
    for (ax, bx) in ((-3.9, -3.55), (-1.65, 6.4)):
        for i in range(max(2, int((bx - ax) / 0.9) + 1)):
            count = max(1, int((bx - ax) / 0.9))
            m.box(0.09, 0.62, 0.09).at(ax + (bx - ax) * i / count, top, -3.06).paint("bogWood")
        m.box(bx - ax, 0.08, 0.14).at((ax + bx) / 2, top + 0.6, -3.06).paint("fenRootTop")
    for i in range(9):
        m.box(0.09, 0.62, 0.09).at(-3.96, top, -2.9 + i).paint("bogWood")
    m.box(0.14, 0.08, 8.1).at(-3.96, top + 0.6, 1.1).paint("fenRootTop")
    # Low edges on the two open sides.
    m.box(10.4, 0.2, 0.3).at(1.25, FLOOR - 0.05, 5.32).paint("fenStone")
    m.box(0.3, 0.2, 8.5).at(6.52, FLOOR - 0.05, 1.1).paint("fenStone")


@model("inside-drowned-kitchen-floor", GROUP, sits="water")
def kitchen_floor(m, v):
    """Flagstones under the water, which one walks on when it is not there."""
    outline = kitchen.pools["kitchen"][1]
    m.land(outline, 0.0, -0.1).paint("fenStoneWet")
    colours = ("fenStoneTop", "fenStone", "ivoryShade", "fenStoneTop")
    tiles(colours, 1.05, gap=0.07)(m, kitchen, outline, 0.03, lambda x, z: True)


kitchen.walls(studs("wallBlue", "bogWood", "fenDeck", every=2.1))


@here("kitchen-flight", sits="water")
def kitchen_flight(m, v):
    """The stair from the landing down to the floor, towards +z. Its lower half is green."""
    for i in range(7):
        y = 1.9 * (7 - i) / 7 - 0.02
        m.box(1.6, 0.1, 0.42).at(0, y - 0.1, 0.18 + i * 0.36).paint("fenDeck" if i < 2 else "mossBlue" if i % 2 else "fenWood")
    for x in (-0.84, 0.84):
        m.loft([[(x - 0.05, 1.55, 0), (x + 0.05, 1.55, 0), (x + 0.05, 1.9, 0), (x - 0.05, 1.9, 0)],
                [(x - 0.05, 0, 2.45), (x + 0.05, 0, 2.45), (x + 0.05, 0.3, 2.6), (x - 0.05, 0.3, 2.6)]]).paint("bogWood")
        m.box(0.12, 1.0, 0.12).at(x, 0, 2.55).paint("bogWood")
        m.ball(0.11).at(x, 0.98, 2.55).paint("brass")


@here("kitchen-hearth")
def kitchen_hearth(m, v):
    """A wide fireplace in the wall under the landing: brick, an iron bar, a pot on a hook."""
    m.box(2.9, 1.8, 0.5).at(0, 0, 0.1).paint("kilnBrick")
    m.box(1.9, 1.2, 0.2).at(0, 0, 0.3).paint("blackSandDark")
    m.box(3.1, 0.16, 0.8).at(0, 1.55, 0.2).paint("fenRootTop")
    m.box(3.2, 0.1, 1.0).at(0, 0, 0.6).paint("fenStone")
    m.box(1.8, 0.05, 0.06).at(0, 1.0, 0.44).paint("iron")
    m.box(0.04, 0.3, 0.04).at(0.2, 0.72, 0.44).paint("iron")
    m.lathe([(0.12, 0.36), (0.27, 0.46), (0.27, 0.64), (0.22, 0.72)], 8).at(0.2, 0, 0.46).paint("iron")
    for x, tall, colour in ((-1.2, 0.26, "porcelain"), (-0.9, 0.2, "paintBlue"), (1.15, 0.24, "brass")):
        m.cylinder(0.09, tall, 6).at(x, 1.71, 0.25).paint(colour)
    for x in (-0.4, 0.1, 0.5):
        m.cylinder(0.1, 0.5, 5).tilt(z=90).at(x, 0.16, 0.5).paint("trunk")


@here("hearth-blaze")
def hearth_blaze(m, v):
    """The fire as it was: over the logs, and all over the floor before it."""
    for x, tall, colour in ((-0.5, 0.5, "coralOrange"), (-0.15, 0.75, "lantern"), (0.25, 0.6, "coralOrange"), (0.55, 0.42, "lantern"), (0.02, 0.4, "sparkWhite")):
        m.cone(0.2, tall, 6).at(x, 0.18, 0.1).paint(colour).use("flame")
    for i, (w, colour) in enumerate(((2.6, "coralOrange"), (1.9, "lantern"))):
        m.box(w, 0.012, 1.3 - i * 0.5).at(0, 0.03 + i * 0.006, 1.1).paint(colour).use("flame")
    m.light(0, 1.0, 1.0)


@here("hearth-under", sits="water")
def hearth_under(m, v):
    """The same fire seen through the water, from over it: a warm stain, in steps."""
    for i, (w, d, colour) in enumerate(((3.4, 1.7, "emberMid"), (2.4, 1.1, "coralOrange"), (1.3, 0.55, "lantern"))):
        m.box(w, 0.012, d).at(0, i * 0.008, d / 2).paint(colour).use("flame")
    m.light(0, 0.8, 0.8)


@here("kitchen-table")
def kitchen_table(m, v):
    m.box(3.2, 0.1, 1.2).at(0, 0.76, 0).paint("woodPale")
    for x in (-1.4, 1.4):
        for z in (-0.45, 0.45):
            m.box(0.14, 0.76, 0.14).at(x, 0, z).paint("trunk")
    for z in (-0.95, 0.95):
        m.box(2.8, 0.08, 0.34).at(0, 0.42, z).paint("fenWood")
        for x in (-1.2, 1.2):
            m.box(0.1, 0.42, 0.28).at(x, 0, z).paint("trunk")


@here("laid-supper")
def laid_supper(m, v):
    """Five plates, one more, a loaf, a jug and a candle. Its foot is the top of the table."""
    for x, z in ((-1.1, -0.36), (0, -0.36), (1.1, -0.36), (-1.1, 0.36), (0, 0.36), (1.1, 0.36)):
        m.cylinder(0.19, 0.03, 9).at(x, 0, z).paint("porcelain")
        m.cylinder(0.12, 0.05, 7).at(x, 0.01, z).paint("coralOrange" if x < 1 else "porcelainShade")
    m.ball(0.2).scale(1.5, 0.8, 1).at(-0.5, 0, 0).paint("crate")
    m.lathe([(0.1, 0), (0.15, 0.14), (0.08, 0.3), (0.1, 0.36)], 7).at(0.55, 0, 0).paint("paintBlue")
    m.cylinder(0.04, 0.24, 6).at(0.05, 0, 0).paint("ivoryLight")
    m.cone(0.05, 0.14, 5).at(0.05, 0.24, 0).paint("sparkWhite").use("flame")
    m.light(0.05, 0.5, 0)


@here("afloat-things", sits="water")
def afloat_things(m, v):
    """What has come up off the table and stayed up: a bowl, a spoon, a chair on its back."""
    m.lathe([(0.1, -0.06), (0.24, 0.02), (0.28, 0.12), (0.22, 0.1)], 8).at(-0.6, 0, -0.9).paint("porcelain")
    m.box(0.5, 0.03, 0.1).turn(24).at(0.3, 0.02, -0.4).paint("woodPale")
    with m.group() as chair:
        m.box(0.56, 0.07, 0.56).paint("fenRootTop")
        for x in (-0.24, 0.24):
            m.box(0.07, 0.5, 0.07).at(x, 0.05, -0.24).paint("fenRootTop")
            m.box(0.07, 0.4, 0.07).at(x, 0.05, 0.24).paint("fenRootTop")
    chair.turn(35).at(1.9, 0.0, 1.0)
    for x, z in ((-2.6, 0.9), (3.2, -1.4), (0.8, 2.0)):
        m.cylinder(0.3, 0.03, 7).at(x, 0.01, z).paint("fenMoss")
        m.ball(0.06).at(x + 0.08, 0.03, z).paint("blossomLight")


@here("stopped-clock")
def stopped_clock(m, v):
    """It stands higher than the water, and has stopped a minute before the water came."""
    m.box(0.72, 0.5, 0.5).paint("trunk")
    m.box(0.52, 1.5, 0.4).at(0, 0.5, 0).paint("crateDark")
    m.box(0.3, 1.0, 0.05).at(0, 0.72, 0.21).paint("inkIndigo")
    m.cylinder(0.1, 0.05, 8).tilt(x=90).at(0, 0.95, 0.24).paint("brass")
    m.box(0.76, 0.8, 0.5).at(0, 2.0, 0).paint("trunk")
    m.box(0.56, 0.56, 0.05).at(0, 2.12, 0.26).paint("ivoryLight")
    m.box(0.04, 0.22, 0.03).at(0, 2.4, 0.3).paint("eye")
    m.box(0.04, 0.17, 0.03).tilt(z=20).at(0, 2.4, 0.3).paint("eye")
    m.pyramid(0.86, 0.34, 0.6).at(0, 2.8, 0).paint("trunk")
    m.ball(0.08).at(0, 3.08, 0).paint("brass")


@here("kitchen-dresser")
def kitchen_dresser(m, v):
    m.box(2.2, 0.86, 0.56).paint("canvasBlue")
    m.box(2.3, 0.07, 0.64).at(0, 0.86, 0).paint("woodPale")
    for x in (-0.55, 0.55):
        m.box(0.92, 0.6, 0.04).at(x, 0.1, 0.29).paint("wallBlue")
        m.ball(0.04).at(x * 0.5, 0.42, 0.32).paint("brass")
    for y in (1.2, 1.55):
        m.box(2.2, 0.05, 0.24).at(0, y, -0.18).paint("woodPale")
    for x in (-1.08, 1.08):
        m.box(0.07, 0.9, 0.26).at(x, 0.9, -0.18).paint("canvasBlue")
    for i in range(6):
        m.cylinder(0.13, 0.03, 8).tilt(x=78).at(-0.85 + i * 0.34, 1.32, -0.2).paint(("porcelain", "paintBlue")[i % 2])


@here("little-bed")
def little_bed(m, v):
    """Made up, with a patched quilt turned down at the corner."""
    for x in (-0.5, 0.5):
        for z in (-0.95, 0.95):
            m.box(0.1, 0.72 if z < 0 else 0.5, 0.1).at(x, 0, z).paint("trunk")
    m.box(1.0, 0.2, 1.9).at(0, 0.2, 0).paint("fenRootTop")
    m.box(0.94, 0.16, 1.8).at(0, 0.38, 0).paint("ivoryLight")
    m.box(0.6, 0.12, 0.34).at(0, 0.52, -0.68).paint("paintWhite")
    for i in range(3):
        for k in range(4):
            m.box(0.33, 0.06, 0.31).at(-0.34 + i * 0.34, 0.52, -0.2 + k * 0.32).paint(("clothTeal", "canvas", "canvasRed", "clothMustard", "wallBlue")[(i * 2 + k * 3) % 5])


@here("sea-chest")
def sea_chest(m, v):
    m.box(1.1, 0.5, 0.62).paint("crateDark")
    m.box(1.16, 0.16, 0.68).at(0, 0.5, 0).paint("trunk")
    for x in (-0.36, 0.36):
        m.box(0.09, 0.68, 0.7).at(x, 0, 0).paint("iron")
    m.box(0.16, 0.18, 0.05).at(0, 0.4, 0.33).paint("brass")


@here("string-of-onions")
def string_of_onions(m, v):
    m.box(0.5, 0.3, 0.5).paint("crate")
    for i in range(7):
        m.ball(0.12).at(-0.14 + (i % 3) * 0.14, 0.24 + (i // 3) * 0.12, -0.1 + (i % 2) * 0.2).paint(("emberMid", "roof", "ivoryLight")[i % 3])


@here("kettle-chain")
def kettle_chain(m, v):
    """The chain of the damper. It goes a good deal farther than the chimney."""
    m.cylinder(0.05, 0.06, 6).at(0, 0, 0).paint("iron")
    for i in range(13):
        m.box(0.09 if i % 2 else 0.04, 0.15, 0.04 if i % 2 else 0.09).at(0, 0.5 + i * 0.14, 0).paint("iron")
    m.lathe([(0.04, 0.24), (0.1, 0.3), (0.1, 0.42), (0.03, 0.5)], 7).paint("brass")


@here("sooty-ladder", sits="wall")
def sooty_ladder(m, v):
    """The foot of the chimney, open, with rungs in it and a little day."""
    m.box(1.4, 2.7, 0.14).at(0, 0, 0.05).paint("kilnBrick")
    m.box(0.96, 2.4, 0.06).at(0, 0.1, 0.12).paint("blackSandDark")
    m.box(0.8, 0.5, 0.04).at(0, 2.0, 0.15).paint("spiritPale").use("flame")
    for i in range(7):
        m.box(0.8, 0.07, 0.09).at(0, 0.25 + i * 0.32, 0.2).paint("iron")


@here("top-shelf", sits="wall")
def top_shelf(m, v):
    """The shelf that nothing on ever gets wet: a tin, a jug, a gap."""
    m.box(2.2, 0.08, 0.42).at(0, 1.52, 0.22).paint("woodPale")
    for x in (-0.9, 0.9):
        m.box(0.08, 0.3, 0.3).at(x, 1.24, 0.16).paint("bogWood")
    m.box(0.26, 0.3, 0.24).at(-0.85, 1.6, 0.2).paint("canvasRed")
    m.lathe([(0.1, 0), (0.14, 0.12), (0.07, 0.28)], 7).at(0.86, 1.6, 0.2).paint("paintBlue")
    m.cylinder(0.09, 0.2, 7).at(0.58, 1.6, 0.18).paint("ivoryLight")


@here("round-window", sits="wall")
def round_window(m, v):
    """A window with the lake on the wrong side of it: green, and a fish going by."""
    m.cylinder(0.62, 0.1, 12).tilt(x=90).at(0, 1.45, 0.0).paint("bogWood")
    m.cylinder(0.5, 0.1, 12).tilt(x=90).at(0, 1.45, 0.03).paint("poolMint").use("flame")
    m.box(0.3, 0.12, 0.03).at(0.05, 1.42, 0.14).paint("poolDeep")
    m.box(0.1, 0.2, 0.03).at(-0.15, 1.38, 0.14).paint("poolDeep")
    m.box(1.0, 0.06, 0.05).at(0, 1.42, 0.13).paint("bogWood")


@here("herb-line", sits="wall")
def herb_line(m, v):
    m.box(2.6, 0.03, 0.03).at(0, 1.75, 0.2).paint("rope")
    for i in range(6):
        x = -1.1 + i * 0.44
        m.cone(0.13, 0.5, 6).tilt(x=180).at(x, 1.74, 0.2).paint(("fenMoss", "clothPurple", "fenMossSun", "reedStem", "coralLavender", "leaves")[i])


@here("little-boat", 2)
def little_boat(m, v):
    """Nan's boat, whittled: on its side, and with its sail up at last."""
    with m.group() as boat:
        m.loft([[(-0.05, 0.0, -0.24), (0.05, 0.0, -0.24), (0.1, 0.14, -0.28), (-0.1, 0.14, -0.28)],
                [(-0.08, 0.0, 0.08), (0.08, 0.0, 0.08), (0.14, 0.14, 0.08), (-0.14, 0.14, 0.08)],
                [(-0.01, 0.06, 0.36), (0.01, 0.06, 0.36), (0.02, 0.16, 0.4), (-0.02, 0.16, 0.4)]]).paint("canvasRed")
        m.box(0.2, 0.03, 0.4).at(0, 0.12, 0).paint("woodPale")
        m.box(0.03, 0.62, 0.03).at(0, 0.12, 0.04).paint("trunk")
        m.loft([[(0.0, 0.2, 0.06), (0.0, 0.7, 0.06), (0.0, 0.2, -0.3)], [(0.02, 0.2, 0.06), (0.02, 0.7, 0.06), (0.02, 0.2, -0.3)]]).paint("paintWhite")
    boat.scale(1.5)
    if v:
        m.ball(0.07).at(0, 0.98, 0.06).paint("lantern").use("flame")


@here("nans-lamp")
def nans_lamp(m, v):
    """A lamp on the landing, which burns since somebody read the letter."""
    m.box(0.3, 0.05, 0.3).paint("bogWood")
    m.box(0.22, 0.32, 0.22).at(0, 0.05, 0).paint("lantern").use("flame")
    m.pyramid(0.34, 0.16, 0.34).at(0, 0.37, 0).paint("bogWood")
    m.light(0, 0.6, 0)


# --- Under the bell: everything hangs from the floor -----------------------------------------


def star(m, x, y, z, r, colour):
    for turn in (0, 45):
        m.box(r * 2, 0.02, r * 0.5).turn(turn).at(x, y, z).paint(colour)
        m.box(r * 0.5, 0.02, r * 2).turn(turn).at(x, y + 0.004, z).paint(colour)


under = Room(FILE, "second-bell", GROUP)
under.floor(
    boards(("ghostCloth", "finViolet", "ghostWall", "finViolet"), wide=0.9),
    stub="ghostWall",
    under="belowRock",
    rim="brass",
    deep=1.2,
)
under.walls(plain("ghostCloth", "ghostWall", "ghostPath", band="brass", foot_high=1.0))


@here("bell-lip")
def bell_lip(m, v):
    """The mouth of the second bell, let into the boards: a band of gold, and signs all round it."""
    for i in range(32):
        a0, a1 = i / 32 * math.tau, (i + 1) / 32 * math.tau
        for r0, r1, colour, y in ((3.7, 4.06, "brass", 0.07), (4.06, 4.3, "bronzeDark", 0.05)):
            m.land([(r * math.cos(a), r * math.sin(a)) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))], y, -0.05).paint(
                "sunGold" if colour == "brass" and i % 4 == 0 else colour)
    for i in range(16):
        a = (i + 0.5) / 16 * math.tau
        m.box(0.2, 0.02, 0.07).turn(-math.degrees(a) + (90 if i % 2 else 0)).at(3.88 * math.cos(a), 0.07, 3.88 * math.sin(a)).paint("bronzeDark")
    # Beams of the ceiling that this floor is.
    for z in (-6.0, 6.0):
        m.box(11.4, 0.16, 0.3).at(0, 0, z).paint("serpentMid")


@here("up-lamp")
def up_lamp(m, v):
    """A lamp that hangs up: chain, frame and flame, all of it the wrong way round."""
    m.box(0.34, 0.08, 0.34).paint("bronzeDark")
    for i in range(9):
        m.box(0.08 if i % 2 else 0.035, 0.15, 0.035 if i % 2 else 0.08).at(0, 0.08 + i * 0.14, 0).paint("brass")
    m.pyramid(0.5, 0.2, 0.5).tilt(x=180).at(0, 1.56, 0).paint("bronzeDark")
    m.box(0.34, 0.46, 0.34).at(0, 1.56, 0).paint("lampSky").use("flame")
    m.box(0.5, 0.06, 0.5).at(0, 2.02, 0).paint("bronzeDark")
    m.light(0, 1.8, 0)


@here("up-rope")
def up_rope(m, v):
    """A bell rope that stands on end and sways."""
    at = [(0.0, 0.0), (0.08, 0.7), (-0.05, 1.5), (0.06, 2.3), (0.0, 3.1)]
    for (ax, ay), (bx, by) in zip(at, at[1:]):
        r = 0.05
        m.loft([[(ax - r, ay, -r), (ax + r, ay, -r), (ax + r, ay, r), (ax - r, ay, r)],
                [(bx - r, by, -r), (bx + r, by, -r), (bx + r, by, r), (bx - r, by, r)]]).paint("rope")
    m.lathe([(0.06, 1.0), (0.14, 1.08), (0.14, 1.5), (0.06, 1.58)], 7).paint("canvasRed")
    m.cylinder(0.2, 0.06, 8).paint("brass")


@here("up-stool")
def up_stool(m, v):
    """Its feet are up. Somebody has sat on it all the same."""
    m.cylinder(0.36, 0.1, 9).paint("woodPale")
    m.cylinder(0.3, 0.02, 9).at(0, 0.1, 0).paint("canvasRed")
    for i in range(3):
        a = i / 3 * math.tau
        m.cylinder(0.05, 0.62, 5).tilt(x=-10 * math.sin(a), z=10 * math.cos(a)).at(0.24 * math.cos(a), 0.08, 0.24 * math.sin(a)).paint("trunk")


@here("eight-pegs")
def eight_pegs(m, v):
    """Eight pegs in a board, for eight lamps. Seven are worn bright."""
    m.box(3.0, 0.12, 0.5).paint("serpentMid")
    m.box(3.1, 0.05, 0.6).paint("brass")
    for i in range(8):
        x = -1.26 + i * 0.36
        m.cylinder(0.06, 0.3, 6).at(x, 0.12, 0).paint("sunGold" if i < 7 else "bogWood")
        if i < 7:
            star(m, x, 0.42, 0, 0.09, "sparkWhite")
    for i in range(6):
        m.box(0.16, 0.02, 0.05).turn(90 if i % 2 else 0).at(-0.6 + i * 0.24, 0.13, 0.18).paint("sunGold")


@here("up-window", sits="wall")
def up_window(m, v):
    """A window of the tower on its head, its point down, with the mere behind it, and lamps."""
    m.box(1.7, 2.0, 0.06).at(0, 1.4, 0.02).paint("ghostPath")
    m.box(1.4, 1.8, 0.05).at(0, 1.4, 0.06).paint("serpentSheen").use("flame")
    m.loft([[(-0.85, 1.42, z), (0.85, 1.42, z), (0, 0.5, z)] for z in (0.0, 0.08)]).paint("ghostPath")
    m.loft([[(-0.7, 1.42, z), (0.7, 1.42, z), (0, 0.66, z)] for z in (0.05, 0.11)]).paint("serpentSheen").use("flame")
    for x, y in ((-0.35, 2.6), (0.3, 2.2), (0.1, 1.3), (-0.2, 1.75)):
        m.box(0.13, 0.13, 0.03).at(x, y, 0.13).paint("windowLit").use("flame")
    m.box(0.07, 2.6, 0.06).at(0, 0.6, 0.12).paint("ghostPath")
    m.box(1.5, 0.07, 0.06).at(0, 1.95, 0.12).paint("ghostPath")


@here("up-stair", sits="wall")
def up_stair(m, v):
    """A stair along the wall, of no use to anybody the right way up: its treads look down."""
    for i in range(9):
        m.box(0.52, 0.22, 0.5).at(-2.0 + i * 0.5, 3.9 - i * 0.34, 0.25).paint("ghostPath" if i % 2 else "ghostWall")
    m.box(0.06, 0.06, 0.06).at(0, 0.1, 0.1).paint("ghostPath")


# --- The cold larder -------------------------------------------------------------------------


def turves(m, long, high, edge):
    """A wall cut with a spade: long dark bricks, no two rows alike, and roots."""
    m.box(long + 0.3, high, 0.36).at(0, 0, -0.18).paint("bogWood")
    rows = int(high / 0.34)
    for j in range(rows):
        count = max(1, int(long / 0.7))
        for i in range(count):
            m.box(long / count - 0.06, 0.28, 0.06).at(-long / 2 + (i + 0.5) * long / count, 0.03 + j * 0.34, 0.02 + ((i * 3 + j * 5) % 3) * 0.02).paint(
                ("cinderStem", "peat", "bogWood", "cinderStem")[(i * 5 + j * 3) % 4])
    m.box(long + 0.3, 0.14, 0.44).at(0, high, -0.18).paint("fenMoss")
    for i in range(int(long / 1.1)):
        m.cone(0.05, 0.4, 5).tilt(x=180).at(-long / 2 + 0.6 + i * 1.1, high, 0.08).paint("fenRootTop")


larder = Room(FILE, "cold-larder", GROUP)
larder.floor(boards(("cinderStem", "peat", "bogWood"), wide=0.5, gap=0.04), stub="cinderStem", under="blackSandDark")
larder.walls(turves)


@here("butter-barrel")
def butter_barrel(m, v):
    m.lathe([(0.4, 0), (0.5, 0.4), (0.42, 0.8)], 10).paint("fenRootTop")
    for y in (0.14, 0.62):
        m.lathe([(0.475, y), (0.48, y + 0.07)], 10).paint("iron")
    m.ball(0.4).scale(1, 0.5, 1).at(0, 0.62, 0).paint("sunGold")
    m.box(0.3, 0.16, 0.03).turn(8).at(0.1, 0.34, 0.5).paint("ivoryLight")
    m.lathe([(0.3, 0), (0.36, 0.26), (0.3, 0.5)], 8).at(0.86, 0, 0.3).paint("fenWood")
    m.ball(0.28).scale(1, 0.5, 1).at(0.86, 0.38, 0.3).paint("coralYellow")


@here("kept-cake")
def kept_cake(m, v):
    """Three tiers on a stand, two sugar people, and not a crumb gone off."""
    m.cylinder(0.62, 0.5, 9).paint("fenRoot")
    m.cylinder(0.7, 0.06, 12).at(0, 0.5, 0).paint("porcelain")
    for i, (r, h, y) in enumerate(((0.56, 0.3, 0.56), (0.4, 0.28, 0.86), (0.25, 0.26, 1.14))):
        m.cylinder(r, h, 12).at(0, y, 0).paint("ivoryLight")
        m.cylinder(r + 0.03, 0.06, 12).at(0, y + h - 0.04, 0).paint("blossomLight")
        for k in range(8):
            a = k / 8 * math.tau
            m.ball(0.05).at(r * math.cos(a), y + 0.02, r * math.sin(a)).paint("blossom" if k % 2 else "coralLavender")
    for x, colour in ((-0.08, "eye"), (0.08, "paintWhite")):
        m.cone(0.07, 0.22, 6).at(x, 1.42, 0).paint(colour)
        m.ball(0.045).at(x, 1.6, 0).paint("skinLight")


@here("kept-boots")
def kept_boots(m, v):
    """Two left boots, as good as new."""
    for x, turn in ((-0.18, 6), (0.2, -10)):
        with m.group() as boot:
            m.box(0.22, 0.12, 0.44).at(0, 0, 0.08).paint("trunk")
            m.cylinder(0.13, 0.5, 7).at(0, 0.08, -0.06).paint("door")
            m.cylinder(0.15, 0.09, 7).at(0, 0.5, -0.06).paint("crateDark")
        boot.turn(turn).at(x, 0, 0)


@here("gold-moss", 2)
def gold_moss(m, v):
    """Moss that has no light of its own, and gives back all there is."""
    for i in range(7):
        a = i * 2.4 + v
        r = 0.13 * math.sqrt(i) * 2.2
        m.ball(0.2 - i * 0.012).scale(1, 0.6, 1).at(r * math.cos(a), -0.02, r * math.sin(a)).paint("birchLeafPale" if i % 3 == 0 else "birchLeaf").use("glow")
    m.light(0, 0.5, 0)


# --- Out of doors, what belongs to them ------------------------------------------------------


@model("warm-flue", FEN)
def warm_flue(m, v):
    """A chimney pot broad enough to climb into, its lid pushed over, a kettle on the rim."""
    m.cylinder(0.56, 0.42, 9, top=0.5).paint("kilnBrick")
    m.lathe([(0.6, 0.34), (0.62, 0.48), (0.5, 0.48)], 9).paint("roofDark")
    m.cylinder(0.42, 0.03, 9).at(0, 0.46, 0).paint("blackSandDark")
    m.cylinder(0.26, 0.02, 8).at(0, 0.49, 0).paint("lantern").use("lamp")
    m.box(0.5, 0.05, 0.05).at(0, 0.5, 0.1).paint("iron")
    m.lathe([(0.2, 0.5), (0.25, 0.6), (0.2, 0.76), (0.08, 0.82)], 8).at(-0.3, 0, -0.2).paint("clothTeal")
    m.box(0.2, 0.05, 0.05).tilt(z=-30).at(-0.06, 0.66, -0.14).paint("clothTeal")
    m.box(0.26, 0.04, 0.04).at(-0.3, 0.92, -0.2).paint("iron")
    m.light(0, 1.0, 0)


@model("bell-stairhead", FEN, sits="water")
def bell_stairhead(m, v):
    """A block of old stone at the foot of the tower, with a round lid in it that has no handle."""
    m.box(1.9, 2.2, 1.9).at(0, -1.45, 0).paint("fenStoneWet")
    m.box(2.0, 0.14, 2.0).at(0, 0.68, 0).paint("fenStone")
    m.cylinder(0.78, 0.09, 14).at(0, 0.8, 0).paint("brass")
    m.cylinder(0.64, 0.05, 14).at(0, 0.87, 0).paint("bronze")
    m.cylinder(0.2, 0.05, 8).at(0, 0.91, 0).paint("bronzeDark")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.12, 0.02, 0.05).turn(-math.degrees(a)).at(0.5 * math.cos(a), 0.92, 0.5 * math.sin(a)).paint("sunGold")


@model("cake-plate", FEN)
def cake_plate(m, v):
    """An empty plate on the garden wall, wiped clean, with a fork laid across it."""
    m.cylinder(0.24, 0.04, 9).paint("porcelain")
    m.cylinder(0.16, 0.05, 9).paint("paintBlue")
    m.box(0.3, 0.02, 0.04).turn(30).at(0, 0.05, 0).paint("fishSilver")

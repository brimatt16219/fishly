"""
How a new character comes in (task 5.132): Old Bascombe's own boat, with room for one
in the stern; Bascombe at the oars, from the hip up, so that he can lean into them; and
one oar, which swings about its lock. His legs belong to the boat, since they do not move.
`packages/content/src/opening.ts` has the deck and where each part goes.
"""

from fleet import floor, lantern, shell, sides, stripe
from kit import model
from townsfolk import SEAT, arm, body, sitting

BOAT = (
    (-2.4, 0.62, -0.14, 0.26),
    (-1.2, 0.86, -0.24, 0.22),
    (0.6, 0.86, -0.24, 0.22),
    (1.7, 0.54, -0.18, 0.3),
    (2.6, 0.04, 0.02, 0.46),
)
DECK = 0.24


@model("boat-bascombe", "opening", sits="water")
def bascombes_boat(m, v):
    shell(m, BOAT, DECK, "clothTeal")
    floor(m, BOAT, DECK, "plank")
    sides(m, BOAT, DECK, "plankDark")
    stripe(m, BOAT, 0.07, "paintWhite")
    # A plank that has been put in since, and one that should have been.
    m.box(0.3, 0.02, 0.9).at(0.3, DECK, -1.5).paint("woodPale")
    # His thwart, with his feet on the stretcher before him: he looks aft, as a rower does.
    m.box(1.5, 0.07, 0.36).at(0, DECK + SEAT - 0.07, 0.62).paint("plankDark")
    for side in (-1, 1):
        m.box(0.07, SEAT - 0.07, 0.3).at(side * 0.5, DECK, 0.62).paint("post")
    with m.group() as legs:
        sitting(m, "rockDark", "post")
    legs.turn(180).at(0, DECK, 0.62)
    # The bow: a lantern on its post, a coil, a crab pot and a bucket for bait.
    m.box(0.07, 0.95, 0.07).at(0, DECK, 2.05).paint("post")
    m.box(0.07, 0.06, 0.34).at(0, DECK + 0.92, 2.17).paint("post")
    lantern(m, 0, DECK + 0.6, 2.3, 0.2)
    m.cylinder(0.2, 0.1, 8).at(0.26, DECK, 1.42).paint("rope")
    m.box(0.42, 0.28, 0.36).at(-0.24, DECK, 1.4).paint("crateDark")
    m.box(0.34, 0.04, 0.28).at(-0.24, DECK + 0.28, 1.4).paint("rope")
    # The locks the oars turn in.
    for side in (-1, 1):
        m.box(0.1, 0.16, 0.1).at(side * 0.86, DECK + 0.14, 0.2).paint("iron")
    # Somebody has tied a cork to the stern, and will not say why.
    m.cylinder(0.05, 0.12, 6).at(0.5, DECK + 0.2, -2.42).paint("clothMustard")


@model("rower-bascombe", "opening", sits="free")
def rower(m, v):
    """Bascombe from the hip up, both arms out before him to the looms of the oars."""
    body(m, "clothMustard", width=0.52, depth=0.32, hip=0)
    m.box(0.56, 0.2, 0.46).at(0, -0.02, 0.07).paint("clothMustard")
    for y in (0.28, 0.42):
        m.box(0.06, 0.06, 0.03).at(0, y, 0.17).paint("iron")
    for side in (-1, 1):
        arm(m, side, "clothMustard", "skinLight", width=0.52, neck=0.6, forward=42, bend=34, out=2)


@model("bascombe-oar", "opening", sits="free")
def oar(m, v):
    """One oar, out over the water along +x from the lock it turns in."""
    m.cylinder(0.035, 2.5, 5).tilt(z=-90).at(-0.55, 0, 0).paint("woodPale")
    m.box(0.62, 0.04, 0.2).at(1.85, -0.02, 0).paint("clothTeal")
    m.box(0.12, 0.08, 0.08).at(0, -0.04, 0).paint("bootLeather")

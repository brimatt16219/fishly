"""
The Cloakroom on Tidelight Knoll (task 5.73.8): a small, warm, over-tidy room of dark
red and brass under the shrine, with a wall of numbered pegs, a counter with a bell, and
a pool where another cloakroom would have a stove. The outline is in
packages/content/src/insides/cloakroom.json and what stands where in cloakroom.ts beside
it. The lights on the pegs are drawn by the page.
"""

from aquarium import decor
from bobbers import bobber
from insides import Room, boards, model, plain
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, skull, townsperson

GROUP = "inside-cloakroom"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


room = Room("cloakroom.json", "cloakroom", GROUP)
room.floor(boards(("plankDark", "trunk", "door"), wide=0.46), stub="trunk", under="eye", rim="brass")
room.walls(plain("dyeShade", "trunk", "brass", band="dyeTrim", foot_high=0.8))

#: As PEGS in cloakroom.ts has them.
ACROSS, APART, FIRST = 13, 0.98, -5.9


@model("cloak-door", "islet-tidelight-knoll")
def cloak_door(m, v):
    """In the side of the shrine's foot, across from the way down: a low door with a round window, and a coat hook."""
    m.box(1.3, 0.08, 0.7).at(0, 0, 0.42).paint("rockLight")
    for side in (-1, 1):
        m.box(0.26, 1.36, 0.34).at(side * 0.62, 0, 0.12).paint("rockLight")
        m.box(0.34, 0.16, 0.42).at(side * 0.62, 0, 0.14).paint("rock")
    m.box(1.56, 0.24, 0.4).at(0, 1.36, 0.12).paint("rock")
    m.box(1.0, 1.3, 0.12).at(0, 0.06, 0.12).paint("dyeShade")
    m.box(0.8, 0.44, 0.04).at(0, 0.16, 0.19).paint("dyeMain")
    m.cylinder(0.2, 0.05, 8).tilt(x=90).at(0, 0.98, 0.17).paint("brass")
    m.cylinder(0.14, 0.05, 8).tilt(x=90).at(0, 0.98, 0.19).paint("windowLit").use("window")
    m.ball(0.05, 0).at(0.36, 0.66, 0.22).paint("brass")
    # A hook, with a scarf that somebody left on it.
    m.box(0.05, 0.05, 0.16).at(-0.62, 1.08, 0.34).paint("brass")
    m.box(0.13, 0.6, 0.06).at(-0.62, 0.48, 0.36).paint("clothMustard")
    m.box(0.05, 0.06, 0.16).at(0.62, 1.1, 0.34).paint("iron")
    m.box(0.18, 0.22, 0.18).at(0.62, 0.86, 0.42).paint("lantern").use("lamp")
    m.light(0.62, 0.96, 0.44)


@here("cloak-pegs", 4, sits="wall")
def cloak_pegs(m, v):
    """One rail of the wall of pegs, thirteen of them, each with its ticket under it. 0 is the highest."""
    y = 2.9 - v * 0.62
    m.box(12.6, 0.2, 0.08).at(0, y - 0.1, 0.09).paint("trunk")
    m.box(12.6, 0.04, 0.12).at(0, y + 0.1, 0.09).paint("brass")
    for i in range(ACROSS):
        x = FIRST + i * APART
        m.box(0.06, 0.06, 0.24).tilt(x=-14).at(x, y - 0.12, 0.2).paint("brass")
        m.box(0.2, 0.14, 0.02).at(x, y - 0.32, 0.1).paint("coatWool" if (i + v) % 3 else "coatWoolLight")


@here("cloak-counter")
def cloak_counter(m, v):
    """The counter: panelled, brass along its top, a bell on it, and a dish of tickets."""
    m.box(2.7, 0.94, 0.7).paint("trunk")
    for x in (-0.86, 0, 0.86):
        m.box(0.7, 0.62, 0.04).at(x, 0.16, 0.36).paint("door")
        m.box(0.5, 0.42, 0.04).at(x, 0.26, 0.38).paint("dyeShade")
    m.box(2.9, 0.09, 0.9).at(0, 0.94, 0).paint("plankDark")
    m.box(2.92, 0.05, 0.05).at(0, 0.96, 0.45).paint("brass")
    # The bell.
    m.cylinder(0.16, 0.04, 9).at(0, 1.03, 0.1).paint("trunk")
    m.lathe([(0.15, 0), (0.13, 0.08), (0.05, 0.13)], 9).at(0, 1.07, 0.1).paint("sunGold")
    m.cylinder(0.02, 0.07, 5).at(0, 1.19, 0.1).paint("brass")
    # A dish of tickets, and one coat folded over the end.
    m.lathe([(0.1, 0), (0.18, 0.05)], 8).at(-0.7, 1.03, 0.08).paint("brass")
    for i in range(3):
        m.box(0.14, 0.015, 0.1).turn(i * 38).at(-0.7, 1.07 + i * 0.016, 0.08).paint("lampPaper")
    m.box(0.52, 0.08, 0.94).at(0.98, 1.03, 0).paint("clothNavy")
    m.box(0.52, 0.5, 0.05).at(0.98, 0.56, 0.48).paint("clothNavy")
    m.stands(2.8, 0.8)


COATS = (
    (("clothNavy", 1.1), ("coatWool", 1.0), ("clothTeal", 0.86), ("oddDusk", 1.12)),
    (("clothGreen", 0.9), ("clothMustard", 1.1), ("dyeMain", 0.96), ("clothPurple", 1.06)),
)


@here("cloak-rack", 2)
def cloak_rack(m, v):
    """A rack of coats. On the first hangs, by itself at the end, one that nobody ever called for."""
    for x in (-1.0, 1.0):
        m.box(0.1, 1.9, 0.1).at(x, 0.04, 0).paint("brass")
        m.box(0.12, 0.08, 0.7).at(x, 0, 0).paint("trunk")
    m.box(2.1, 0.08, 0.08).at(0, 1.88, 0).paint("brass")
    for i, (colour, long) in enumerate(COATS[v]):
        x = (-0.72, -0.44, -0.16, 0.66)[i]
        m.box(0.03, 0.12, 0.03).at(x, 1.78, 0).paint("iron")
        m.box(0.14, 0.12, 0.6).at(x, 1.66, 0).paint(colour)
        m.box(0.18, long, 0.52).at(x, 1.68 - long, 0).paint(colour)
        for z in (-0.33, 0.33):
            m.box(0.13, long * 0.7, 0.13).at(x, 1.72 - long * 0.7, z).paint(colour)
    if v == 0:
        # The buttons of the old one, and its ticket.
        for i in range(3):
            m.box(0.03, 0.06, 0.06).at(0.76, 0.84 + i * 0.24, 0.05).paint("sunGold")
        m.box(0.02, 0.16, 0.12).at(0.77, 1.44, 0.16).paint("lampPaper")
    else:
        m.lathe([(0.26, 0), (0.24, 0.03), (0.15, 0.04), (0.14, 0.16), (0.06, 0.2)], 8).at(0.2, 1.96, 0).paint("clothGrey")
    m.stands(2.1, 0.6)


@here("cloak-lamp")
def cloak_lamp(m, v):
    """A tall brass lamp with a pleated shade."""
    m.lathe([(0.26, 0), (0.22, 0.06), (0.06, 0.12)], 8).paint("brass")
    m.cylinder(0.04, 1.5, 6).at(0, 0.1, 0).paint("brass")
    m.lathe([(0.38, 1.5), (0.2, 1.96)], 9).paint("lampRose").use("lamp")
    m.lathe([(0.4, 1.47), (0.39, 1.53)], 9).paint("dyeMain")
    m.light(0, 1.7, 0)
    m.stands(0.5)


@here("cloak-seat")
def cloak_seat(m, v):
    """A long buttoned seat to wait on, though nobody ever had to."""
    for x in (-1.1, 1.1):
        for z in (-0.2, 0.24):
            m.cylinder(0.05, 0.2, 5).at(x, 0, z).paint("brass")
    m.box(2.5, 0.24, 0.66).at(0, 0.18, 0.02).paint("dyeMain")
    m.box(2.5, 0.52, 0.16).at(0, 0.42, -0.28).paint("dyeShade")
    m.box(2.6, 0.06, 0.2).at(0, 0.94, -0.28).paint("trunk")
    for x in (-0.9, -0.3, 0.3, 0.9):
        m.box(0.06, 0.06, 0.03).at(x, 0.66, -0.19).paint("brass")
    m.stands(2.6, 0.7)


@here("cloak-mat")
def cloak_mat(m, v):
    """A door mat with a brass edge."""
    m.box(1.6, 0.05, 0.8).paint("trunk")
    m.box(1.4, 0.02, 0.6).at(0, 0.05, 0).paint("dyeMain")


# --- Who minds it --------------------------------------------------------------------


@townsperson("leonie")
def leonie(m, v):
    """Leonie Peg: a long dark red dress with brass buttons, a tape of tickets round her neck, a glove on one hand."""
    m.cylinder(0.34, 0.66, 9, top=0.23).at(0, 0.02, 0).paint("dyeShade")
    m.cylinder(0.35, 0.07, 9).at(0, 0.02, 0).paint("trunk")
    body(m, "dyeShade", width=0.46, depth=0.28, belt="brass")
    for i in range(3):
        m.box(0.05, 0.05, 0.03).at(0, 0.8 + i * 0.13, 0.15).paint("sunGold")
    m.box(0.34, 0.09, 0.3).at(0, 1.2, 0).paint("dyeTrim")
    # Her tickets: a strip of them that hangs down on both sides.
    for x, long in ((-0.16, 0.5), (0.16, 0.36)):
        m.box(0.09, long, 0.03).at(x, 1.22 - long, 0.165).paint("lampPaper")
        m.box(0.09, 0.02, 0.035).at(x, 1.22 - long * 0.5, 0.166).paint("dyeMain")
    arm(m, -1, "dyeShade", "dyeMain", forward=20, bend=40)
    arm(m, 1, "dyeShade", "skinLight", forward=30, bend=70)


@head_of("leonie")
def leonie_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGrey", height=0.13, back=0.3)
    m.ball(0.16).scale(1, 0.8, 1).at(0, HEAD + 0.02, -0.08).paint("hairGrey")
    # A peg through her bun.
    with m.group() as pin:
        m.box(0.06, 0.44, 0.06).at(0, -0.22, 0).paint("woodPale")
    pin.tilt(z=74).at(0, HEAD + 0.12, -0.08)
    for x in (-0.11, 0.11):
        m.box(0.13, 0.03, 0.03).at(x, 0.34, FRONT + 0.005).paint("brass")
    m.box(0.14, 0.03, 0.03).at(0, 0.1, FRONT).paint("blush")


# --- What one takes home ---------------------------------------------------------------


@bobber("cloakroom-ticket")
def cloakroom_ticket(m, v):
    """A brass tag with a paper ticket tied to it."""
    m.lathe([(0.04, -0.13), (0.16, -0.05), (0.16, 0.04), (0.08, 0.09)], 8).paint("brass")
    m.box(0.26, 0.17, 0.03).at(0.02, 0.09, 0).paint("lampPaper")
    m.box(0.26, 0.04, 0.034).at(0.02, 0.2, 0).paint("dyeMain")
    m.box(0.03, 0.1, 0.03).at(0, 0.24, 0).paint("trunk")


@decor("wardrobe-ajar")
def wardrobe_ajar(m, v):
    """A small wardrobe with a door that does not shut. There is light in it, in four colours."""
    m.box(1.0, 0.1, 0.56).paint("trunk")
    m.box(0.96, 1.4, 0.08).at(0, 0.1, -0.22).paint("eye")
    for x in (-0.46, 0.46):
        m.box(0.08, 1.4, 0.5).at(x, 0.1, 0).paint("door")
    m.box(1.08, 0.12, 0.6).at(0, 1.5, 0).paint("trunk")
    m.prism(1.0, 0.18, 0.4).at(0, 1.62, 0).paint("door")
    m.box(0.44, 1.38, 0.06).at(-0.21, 0.11, 0.24).paint("dyeShade")
    m.box(0.3, 0.5, 0.03).at(-0.21, 0.8, 0.275).paint("dyeMain")
    with m.group() as leaf:
        m.box(0.44, 1.38, 0.06).at(-0.22, 0, 0).paint("dyeShade")
        m.box(0.3, 0.5, 0.03).at(-0.22, 0.69, 0.035).paint("dyeMain")
        m.ball(0.04, 0).at(-0.38, 0.66, 0.05).paint("brass")
    leaf.turn(104).at(0.44, 0.11, 0.26)
    m.box(0.8, 0.04, 0.04).at(0, 1.3, -0.06).paint("brass")
    for i, colour in enumerate(("lampPaper", "sparkAqua", "coralRed", "sunGold")):
        m.ball(0.075, 0).at(-0.06 + i * 0.12, 1.12 - (i % 2) * 0.14, 0.0).paint(colour).use("flame")

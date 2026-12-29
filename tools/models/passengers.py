"""
People who are taken along by boat (task 5.117.6): `rider-<id>` is how each sits on a
deck, with the head they have ashore, and `packages/shared/src/rides.ts` says where.
Then the tidy gentleman, who only ever travels; Mr Boat and the guest berth of
Lanternquay (task 5.116.1); and what tells of the last three of the eight (task 5.29).
"""

from kit import model
from townsfolk import FRONT, HEAD, HIP, SEAT, arm, body, eyes, hair_cap, head_of, legs, sitting, skull, townsperson

#: Where the neck of a grown one is who sits, as `RIDER_NECKS` in passengers.ts has it.
NECK = SEAT + 0.6


def rider(name):
    return model("rider-" + name, "townsfolk")


def case(m, colour="bootLeather", strap="bootLeatherDark", wide=0.56, high=SEAT, deep=0.34):
    """A case that somebody sits on."""
    m.box(wide, high, deep).at(0, 0, -0.04).paint(colour)
    for x in (-wide * 0.3, wide * 0.3):
        m.box(0.07, high + 0.02, deep + 0.02).at(x, 0, -0.04).paint(strap)
    m.box(0.12, 0.07, 0.04).at(0, high * 0.6, deep / 2 - 0.02).paint("brass")


# --- Aboard -----------------------------------------------------------------


@rider("cuthbert")
def cuthbert(m, v):
    """Cuthbert Pell on a coil of rope, both hands flat on his knees, practising."""
    m.lathe([(0.34, 0), (0.38, 0.14), (0.36, SEAT)], 9).at(0, 0, -0.04).paint("rope")
    sitting(m, "clothNavy", "voidBlack", leg=0.22)
    body(m, "clothNavy", 0.62, 0.44, hip=SEAT)
    m.box(0.67, 0.05, 0.49).at(0, SEAT, 0).paint("sunGold")
    m.box(0.2, 0.46, 0.02).at(0, SEAT + 0.08, 0.225).paint("paintWhite")
    for y in (0.12, 0.26, 0.4):
        for x in (-0.15, 0.15):
            m.box(0.05, 0.05, 0.03).at(x, SEAT + y, 0.225).paint("sunGold")
    for x in (-0.3, 0.3):
        m.box(0.22, 0.05, 0.3).at(x, SEAT + 0.58, 0).paint("sunGold")
    for s in (-1, 1):
        arm(m, s, "clothNavy", "skinLight", 0.62, 0.17, neck=NECK, forward=34, bend=26, out=-6)


@rider("osbert")
def osbert(m, v):
    """Osbert Quagg on a box, the post bag held up on his lap in both arms, well out of the wet."""
    m.box(0.52, SEAT, 0.42).at(0, 0, -0.06).paint("crate")
    m.box(0.54, 0.07, 0.44).at(0, SEAT - 0.12, -0.06).paint("crateDark")
    sitting(m, "fenWood", "clothGreen", leg=0.2, bare="clothGreen")
    m.box(0.56, 0.2, 0.52).at(0, SEAT + 0.04, 0.1).paint("canvasBlue")
    body(m, "canvasBlue", 0.52, 0.32, hip=SEAT, belt="post")
    m.box(0.44, 0.34, 0.18).at(0, SEAT + 0.22, 0.36).paint("post")
    m.box(0.46, 0.16, 0.2).at(0, SEAT + 0.42, 0.36).paint("door")
    m.box(0.2, 0.14, 0.03).at(0.06, SEAT + 0.56, 0.36).paint("paintWhite")
    m.box(0.05, 0.05, 0.035).at(0.12, SEAT + 0.63, 0.36).paint("inkRed")
    for s in (-1, 1):
        arm(m, s, "canvasBlue", "skinTan", 0.52, 0.15, neck=NECK, forward=34, bend=54, out=-10)


@rider("win")
def win(m, v):
    """Win Puddock on her very small bag, a parasol open over her, and one hand out for the last drop."""
    case(m, "coralPink", "coralOrange", 0.44, SEAT, 0.3)
    sitting(m, "coralYellow", "coralOrange", leg=0.16, bare="skinMid")
    m.box(0.56, 0.16, 0.5).at(0, SEAT + 0.05, 0.1).paint("coralYellow")
    m.box(0.58, 0.05, 0.52).at(0, SEAT + 0.03, 0.1).paint("ivoryLight")
    body(m, "coralYellow", 0.48, 0.3, hip=SEAT)
    m.box(0.5, 0.08, 0.32).at(0, SEAT + 0.12, 0).paint("coralPink")
    for x, y in ((-0.13, 0.3), (0.1, 0.4), (0.0, 0.5)):
        m.box(0.07, 0.07, 0.03).at(x, SEAT + y, 0.15).paint("ivoryLight")
    arm(m, 1, "coralYellow", "skinMid", 0.48, 0.14, neck=NECK, forward=48, bend=38, upper=0.22, lower=0.34)
    arm(m, -1, "coralYellow", "skinMid", 0.48, 0.14, neck=NECK, forward=30, bend=74, upper=0.22, lower=0.32)
    m.cylinder(0.025, 1.3, 5).at(-0.3, 0.72, 0.3).paint("trunk")
    m.cone(0.66, 0.26, 8).at(-0.3, 1.86, 0.3).paint("canvasBlue")
    m.cylinder(0.68, 0.05, 8).at(-0.3, 1.82, 0.3).paint("ivoryLight")


@rider("wren")
def wren(m, v):
    """Wren Orlop, flat on the boards with her legs out, both palms down to feel it move, a sock beside her."""
    for s in (-1, 1):
        m.box(0.16, 0.16, 0.44).turn(s * 12).at(s * 0.14, 0, 0.3).paint("clothNavy")
        m.box(0.15, 0.24, 0.09).at(s * 0.2, 0, 0.56).paint("skinTan")
    m.box(0.42, 0.46, 0.27).at(0, 0.06, 0).paint("canvas")
    for y in (0.2, 0.38):
        for i, x in enumerate((-0.15, 0, 0.15)):
            m.box(0.13, 0.15, 0.36).at(x, y, 0).paint(("woodPale", "barrel")[(i + (y > 0.3)) % 2])
    m.box(0.45, 0.07, 0.31).at(0, 0.06, 0).paint("rope")
    for s in (-1, 1):
        arm(m, s, "canvas", "skinTan", 0.42, 0.13, neck=0.54, out=28, upper=0.2, lower=0.24)
    m.box(0.18, 0.18, 0.4).turn(24).at(-0.52, 0, 0.12).paint("feltRed")
    m.box(0.2, 0.2, 0.08).turn(24).at(-0.6, 0, -0.08).paint("paintWhite")


@rider("pim")
def pim(m, v):
    """Pim in his oilskins on an upturned bucket, his good boots not quite reaching the floor."""
    m.lathe([(0.2, 0), (0.16, 0.26)], 8).at(0, 0, -0.02).paint("iron")
    for s in (-1, 1):
        m.box(0.15, 0.15, 0.24).at(s * 0.1, 0.22, 0.18).paint("lampYellow")
        m.box(0.15, 0.24, 0.2).at(s * 0.1, 0.04, 0.32).paint("canvasRed")
    m.box(0.5, 0.2, 0.4).at(0, 0.26, 0).paint("lampYellow")
    m.box(0.54, 0.07, 0.44).at(0, 0.24, 0).paint("clothMustard")
    m.box(0.4, 0.4, 0.28).at(0, 0.42, 0).paint("lampYellow")
    for y in (0.52, 0.68):
        m.box(0.07, 0.07, 0.04).at(0, y, 0.15).paint("iron")
    for s in (-1, 1):
        m.box(0.13, 0.42, 0.13).tilt(x=-28, z=s * 12).at(s * 0.28, 0.4, 0.14).paint("lampYellow")
        m.box(0.15, 0.07, 0.15).tilt(x=-28, z=s * 12).at(s * 0.29, 0.38, 0.16).paint("clothMustard")


@rider("sedgewick-thrimble")
def sedgewick_aboard(m, v):
    """Sedgewick Thrimble on a crate of the cove, his chalky coat over his knees, a very small brush in one hand and a tooth held up in the other."""
    m.box(0.54, SEAT, 0.4).at(0, 0, -0.05).paint("crate")
    m.box(0.56, 0.07, 0.42).at(0, SEAT - 0.12, -0.05).paint("crateDark")
    sitting(m, "clothGrey", "bootLeather", leg=0.18)
    body(m, "clothMustard", 0.48, 0.3, hip=SEAT)
    for s in (-1, 1):
        m.box(0.2, 0.52, 0.36).at(s * 0.2, SEAT + 0.04, -0.01).paint("coatWoolLight")
        m.box(0.2, 0.14, 0.42).at(s * 0.2, SEAT + 0.05, 0.2).paint("coatWoolLight")
        m.box(0.16, 0.16, 0.05).at(s * 0.2, SEAT + 0.3, 0.18).paint("coatWoolDark")
    brush = arm(m, 1, "coatWoolLight", "skinLight", 0.48, 0.14, neck=NECK, forward=34, bend=34, out=-8)
    with brush:
        m.box(0.05, 0.3, 0.05).at(0, -0.56, 0.02).paint("post")
        m.box(0.09, 0.12, 0.07).at(0, -0.66, 0.02).paint("wheat")
    held = arm(m, -1, "coatWoolLight", "skinLight", 0.48, 0.14, neck=NECK, forward=40, bend=84, out=-12)
    with held:
        m.box(0.12, 0.12, 0.09).at(0, -0.44, 0.02).paint("ivoryLight")
        m.box(0.07, 0.1, 0.07).at(0, -0.54, 0.02).paint("ivoryLight")


# --- The tidy gentleman -----------------------------------------------------


def _coat(m, hip):
    """What he has on, standing and sitting: a buttoned grey coat and a muffler that goes over the ears."""
    body(m, "clothGrey", 0.44, 0.28, hip=hip)
    m.box(0.03, 0.5, 0.03).at(0, hip + 0.04, 0.145).paint("inkIndigo")
    for y in (0.08, 0.2, 0.32):
        m.box(0.05, 0.05, 0.03).at(0.06, hip + y, 0.15).paint("inkIndigo")
    m.box(0.5, 0.14, 0.36).at(0, hip + 0.48, 0).paint("clothPurple")


@rider("gentleman")
def gentleman_aboard(m, v):
    """The tidy gentleman on his small case, knees together, a finger in the air: listen."""
    case(m, "clothPurple", "inkIndigo", 0.5, SEAT, 0.3)
    sitting(m, "clothGrey", "inkIndigo", leg=0.15)
    _coat(m, SEAT)
    arm(m, 1, "clothGrey", "skinLight", 0.44, 0.13, neck=NECK, forward=36, bend=30, out=-12)
    up = arm(m, -1, "clothGrey", "skinLight", 0.44, 0.13, neck=NECK, forward=58, bend=84)
    with up:
        m.box(0.045, 0.14, 0.045).at(0, -0.42, 0).paint("skinLight")


@townsperson("gentleman")
def gentleman(m, v):
    """A tidy gentleman in a long grey coat, feet together, a small case held in both hands before him."""
    legs(m, "clothGrey", "inkIndigo", leg=0.15)
    m.lathe([(0.27, 0.26), (0.25, HIP + 0.08)], 8).scale(1, 1, 0.72).paint("clothGrey")
    _coat(m, HIP)
    for s in (-1, 1):
        arm(m, s, "clothGrey", "skinLight", 0.44, 0.13, forward=22, bend=18, out=-20)
    m.box(0.5, 0.32, 0.17).at(0, 0.3, 0.32).paint("clothPurple")
    m.box(0.52, 0.05, 0.19).at(0, 0.44, 0.32).paint("inkIndigo")
    m.box(0.16, 0.06, 0.05).at(0, 0.62, 0.32).paint("inkIndigo")
    for x in (-0.16, 0.16):
        m.box(0.06, 0.08, 0.04).at(x, 0.42, 0.41).paint("brass")


@head_of("gentleman")
def gentleman_head(m, v):
    skull(m, "skinLight")
    # Eyes that would like to be shut, and what is under them.
    for x in (-0.11, 0.11):
        m.box(0.1, 0.05, 0.03).at(x, 0.2, FRONT).paint("eye")
        m.box(0.12, 0.04, 0.035).at(x, 0.255, FRONT).paint("blush")
        m.box(0.12, 0.035, 0.03).at(x, 0.15, FRONT).paint("clothPurple")
    m.box(0.1, 0.02, 0.03).at(0, 0.08, FRONT).paint("inkRed")
    # Wool in his ears.
    for s in (-1, 1):
        m.box(0.1, 0.1, 0.12).at(s * 0.25, 0.18, 0).paint("paintWhite")
    hair_cap(m, "hairGrey", 0.08, 0.16)
    m.cylinder(0.33, 0.045, 10).at(0, 0.42, 0).paint("inkIndigo")
    m.lathe([(0.22, 0.45), (0.23, 0.58), (0.17, 0.64)], 9).paint("inkIndigo")
    m.lathe([(0.226, 0.46), (0.232, 0.52)], 9).paint("clothPurple")


# --- Mr Boat and the guest berth ----------------------------------------------


@townsperson("mr-boat")
def mr_boat(m, v):
    """Mr Boat: broad and merry, a coat of sailcloth patches from everywhere, and both arms wide open to it all."""
    legs(m, "clothTeal", "bootLeather", leg=0.21)
    m.lathe([(0.4, 0.4), (0.34, HIP + 0.12)], 9).scale(1, 1, 0.8).paint("mapleOrange")
    body(m, "mapleOrange", 0.56, 0.38)
    for x, y, w, h, c in (
        (-0.15, 0.1, 0.18, 0.2, "canvas"), (0.14, 0.06, 0.2, 0.16, "clothMustard"),
        (0.1, 0.32, 0.2, 0.2, "wallBlue"), (-0.16, 0.38, 0.16, 0.14, "coralRed"),
    ):
        m.box(w, h, 0.03).at(x, HIP + y, 0.185).paint(c)
    for x, z, c in ((0.27, 0.05, "canvas"), (-0.27, -0.06, "wallBlue")):
        m.box(0.03, 0.22, 0.2).at(x, HIP + 0.1, z).paint(c)
    m.box(0.3, 0.3, 0.03).at(0.02, HIP + 0.16, -0.185).paint("canvas")
    # A rope for a belt, with a little boat carved of cork hung from it.
    m.box(0.6, 0.08, 0.42).at(0, HIP, 0).paint("rope")
    m.box(0.2, 0.07, 0.1).at(0.18, HIP - 0.16, 0.25).paint("woodPale")
    m.box(0.03, 0.14, 0.03).at(0.18, HIP - 0.1, 0.25).paint("trunk")
    arm(m, 1, "mapleOrange", "skinTan", 0.56, 0.16, forward=36, bend=34, out=42)
    arm(m, -1, "mapleOrange", "skinTan", 0.56, 0.16, forward=60, bend=20, out=24)


@head_of("mr-boat")
def mr_boat_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.12, width=0.1)
    for x in (-0.12, 0.12):
        m.box(0.13, 0.04, 0.04).at(x, 0.36, FRONT).paint("hairDark")
    m.box(0.1, 0.12, 0.09).at(0, 0.13, FRONT + 0.03).paint("blush")
    # The mouth of one who is about to say it again.
    m.box(0.16, 0.08, 0.03).at(0, 0.05, FRONT).paint("roofDark")
    m.box(HEAD + 0.02, 0.12, 0.2).at(0, 0.0, 0.06).paint("hairDark")
    hair_cap(m, "hairDark", 0.1, 0.24)
    # A round cap of felt with a tassel, turned up all round.
    m.lathe([(0.29, 0.38), (0.3, 0.48), (0.24, 0.6), (0.1, 0.66)], 9).paint("clothTeal")
    m.lathe([(0.31, 0.37), (0.31, 0.45)], 9).paint("canvas")
    m.box(0.05, 0.2, 0.05).tilt(z=50).at(0.06, 0.66, 0).paint("sunGold")
    m.box(0.09, 0.13, 0.09).at(0.24, 0.58, 0).paint("sunGold")


@model("guest-bench", "props")
def guest_bench(m, v):
    """The bench of the guest berth, facing the water, in more colours than the quay thought right."""
    for x in (-0.62, 0.62):
        m.box(0.12, 0.42, 0.46).at(x, 0, 0).paint("post")
        m.box(0.1, 0.56, 0.1).tilt(x=-8).at(x, 0.42, -0.22).paint("post")
    for i, z in enumerate((-0.14, 0.02, 0.18)):
        m.box(1.56, 0.07, 0.14).at(0, 0.42, z).paint(("woodPale", "plank", "woodPale")[i])
    for i, y in enumerate((0.62, 0.82)):
        m.box(1.56, 0.14, 0.06).at(0, y, -0.25 - i * 0.03).paint(("wallBlue", "sunGold")[i])
    # A cushion that somebody has forgotten, or left.
    m.box(0.4, 0.13, 0.34).turn(8).at(0.42, 0.49, 0.02).paint("mapleOrange")


@model("guest-bell", "props")
def guest_bell(m, v):
    """A post with a board for the guest's flag, and a small bell that says somebody has come."""
    m.cylinder(0.3, 0.12, 7, top=0.24).paint("rock")
    m.box(0.15, 2.0, 0.15).at(0, 0.08, 0).paint("post")
    m.box(0.62, 0.1, 0.12).at(0.24, 1.9, 0).paint("plankDark")
    m.lathe([(0.17, 0), (0.15, 0.06), (0.1, 0.2), (0.03, 0.26)], 8).at(0.42, 1.62, 0).paint("brass")
    m.box(0.03, 0.3, 0.03).at(0.42, 1.36, 0).paint("rope")
    m.box(0.62, 0.36, 0.07).at(0, 1.02, 0.1).paint("paintWhite")
    # A drawing for whoever cannot read it: a boat, and a bed under it.
    m.box(0.26, 0.06, 0.03).at(0, 1.2, 0.145).paint("inkIndigo")
    m.box(0.03, 0.1, 0.03).at(0, 1.25, 0.145).paint("inkIndigo")
    m.box(0.26, 0.04, 0.03).at(0, 1.08, 0.145).paint("canvasRed")
    m.box(0.3, 0.2, 0.02).at(-0.24, 1.72, 0).paint("mapleOrange")
    m.box(0.1, 0.2, 0.025).at(-0.24, 1.72, 0).paint("clothTeal")


@model("guest-boat", "props", sits="water")
def guest_boat(m, v):
    """What Mr Boat came in: round as a bowl, tarred, with a patched sail and a pot that is still warm."""
    m.lathe([(0.62, -0.3), (1.08, 0.06), (1.22, 0.42), (1.1, 0.42), (0.9, 0.12), (0, 0.1)], 12).paint("wreckTar")
    for turn in range(0, 360, 30):
        with m.group() as edge:
            m.box(0.67, 0.11, 0.17).at(0, 0.36, 1.13).paint("mapleOrange")
        edge.turn(turn + 15)
    m.box(1.9, 0.07, 0.34).at(0, 0.3, -0.2).paint("woodPale")
    m.cylinder(0.05, 2.5, 6, top=0.035).at(0, 0.1, 0.34).paint("woodPale")
    m.box(1.3, 0.06, 0.06).tilt(z=10).at(0.04, 2.3, 0.36).paint("trunk")
    # The sail, of whatever there was.
    for i, (x, y, c) in enumerate((
        (-0.36, 1.62, "canvas"), (0.08, 1.7, "clothMustard"), (0.48, 1.78, "canvas"),
        (-0.36, 1.06, "coralRed"), (0.08, 1.12, "canvas"), (0.48, 1.18, "wallBlue"),
    )):
        m.box(0.44, 0.58, 0.03).tilt(z=10).at(x, y, 0.4 + (i % 2) * 0.01).paint(c)
    m.lathe([(0.14, 0), (0.18, 0.12), (0.15, 0.22)], 8).at(-0.5, 0.12, 0.3).paint("iron")
    m.box(0.4, 0.24, 0.3).turn(20).at(0.5, 0.12, 0.3).paint("clothTeal")


# --- The eight (task 5.29) ----------------------------------------------------


@model("eight-marks", "stormcrown")
def eight_marks(m, v):
    """A tall stone on the green isle with eight scratches up one side. One of them is there twice, and crooked."""
    m.loft([
        [(-1.0, 0, -0.6), (1.0, 0, -0.62), (0.96, 0, 0.5), (-1.04, 0, 0.5)],
        [(-0.86, 2.4, -0.5), (0.9, 2.3, -0.5), (0.84, 2.3, 0.42), (-0.86, 2.4, 0.42)],
        [(-0.62, 4.9, -0.36), (0.7, 5.1, -0.34), (0.62, 5.1, 0.3), (-0.62, 4.9, 0.3)],
    ]).paint("stormSlateLight")
    m.box(1.0, 0.12, 0.5).at(0.02, 4.96, -0.04).paint("stormMossLight")
    for x, z, r in ((-1.1, 0.3, 0.34), (1.12, 0.1, 0.42), (0.8, 0.7, 0.24)):
        m.rock(r).at(x, 0.1, z).paint("stormSlate")
    # The higher, the taller they were.
    for i, y in enumerate((1.9, 2.2, 2.46, 2.86, 3.2, 3.5, 3.94, 4.4)):
        z = 0.47 - y * 0.034
        m.box(0.62 - (i % 3) * 0.08, 0.06, 0.06).at(-0.18 + (i % 2) * 0.05, y, z).paint("stormSlateDeep")
        for k in range(2 + i % 3):
            m.box(0.05, 0.11, 0.06).at(0.26 + k * 0.09, y + 0.02, z).paint("stormSlateDeep")
    m.box(0.56, 0.06, 0.06).tilt(z=9).at(-0.16, 3.7, 0.35).paint("crownGold")
    m.stands(1.9, 1.0)


@model("lullaby-stone", "inside-choir")
def lullaby_stone(m, v):
    """A slab with a song on it: seven verses worn to a shine, and an eighth as sharp as on its first day."""
    m.box(1.7, 0.2, 0.6).paint("choirShade")
    m.box(1.44, 2.3, 0.26).at(0, 0.18, 0).paint("choirPale")
    m.prism(1.6, 0.3, 0.32).at(0, 2.46, 0).paint("choirMid")
    for i in range(7):
        y = 2.2 - i * 0.24
        m.box(1.1 - (i % 3) * 0.16, 0.07, 0.03).at(-0.04 * (i % 2), y, 0.13).paint("choirWhite")
    # The last one, letter by letter.
    for row, y in enumerate((0.54, 0.38)):
        for k in range(8 - row * 2):
            if (k * 3 + row) % 5 != 4:
                m.box(0.09, 0.09, 0.04).at(-0.5 + k * 0.14, y, 0.13).paint("choirDeep")
    m.box(1.2, 0.03, 0.03).at(0, 0.68, 0.13).paint("choirGold")
    m.stands(1.7, 0.7)


@model("last-nightcap", "inside-godsdeep")
def last_nightcap(m, v):
    """A peg as tall as a mast, and on it a nightcap that would cover a house, never worn. A needle is still in it."""
    m.lathe([(0.7, 0), (0.44, 0.4), (0.3, 0.6)], 8).paint("deepStone")
    m.lathe([(0.24, 0.5), (0.17, 6.4)], 7).paint("boxWoodDark")
    m.box(0.26, 0.26, 1.3).tilt(x=-14).at(0, 6.1, 0.5).paint("boxWood")
    # The band hangs open below, the tip falls over to one side.
    m.loft([
        [(-1.7, 1.9, 0.25), (1.6, 1.9, 0.25), (1.7, 1.9, 1.75), (-1.6, 1.9, 1.75)],
        [(-1.62, 2.5, 0.3), (1.56, 2.5, 0.3), (1.6, 2.5, 1.7), (-1.56, 2.5, 1.7)],
    ]).paint("pillowWhite")
    m.loft([
        [(-1.5, 2.5, 0.35), (1.45, 2.5, 0.35), (1.5, 2.5, 1.62), (-1.45, 2.5, 1.62)],
        [(-1.05, 4.4, 0.45), (1.0, 4.4, 0.45), (1.0, 4.4, 1.4), (-1.0, 4.4, 1.4)],
        [(-0.42, 6.2, 0.6), (0.46, 6.3, 0.6), (0.46, 6.3, 1.2), (-0.42, 6.2, 1.2)],
        [(0.9, 5.7, 0.7), (1.4, 5.5, 0.7), (1.4, 5.5, 1.16), (0.9, 5.7, 1.16)],
        [(1.36, 4.5, 0.8), (1.62, 4.5, 0.8), (1.62, 4.5, 1.06), (1.36, 4.5, 1.06)],
    ]).paint("blanketBlue")
    for y, w in ((3.0, 2.72), (3.7, 2.42)):
        m.box(w, 0.26, 1.42).at(0, y, 0.98).paint("blanketBlueLight")
    m.ball(0.38, 1).at(1.5, 4.2, 0.94).paint("pillowWhite")
    # The name, too small to read from here, and the last stitch.
    m.box(0.9, 0.3, 0.04).at(-0.5, 2.06, 1.77).paint("coatWoolLight")
    for k in range(6):
        m.box(0.08, 0.14, 0.03).at(-0.83 + k * 0.13, 2.14, 1.8).paint("inkRed")
    m.box(0.05, 1.0, 0.05).tilt(z=38).at(1.0, 1.7, 1.8).paint("fishSilver")
    m.box(0.04, 1.1, 0.04).at(0.98, 0.8, 1.8).paint("inkRed")
    m.stands(1.6, 1.4)

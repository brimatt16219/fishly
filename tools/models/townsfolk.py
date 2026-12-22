"""
The townsfolk: people who stand in one spot and greet players,
like the quest givers of older role-playing games. Each is two models:

- `townsfolk-<id>`, the body, standing on the ground and facing +z;
- `townsfolk-<id>-head`, the head, whose origin is the neck (`sits="joint"`),
  so the game can turn it to look at a player who comes near.

They share the players' proportions (legs 0.66 m, body 0.6 m, a head 0.46 m
across), so they stand among players as equals, but every piece of them is
their own: clothes, tools, beards and hats are not offered to players. The
child, Pip, is shorter, with the same size of head. Where each stands and
what each says is game data, in packages/content/src/townsfolk.ts.
"""

from kit import model

HIP = 0.66
TORSO = 0.6
FRONT = 0.21
HEAD = 0.46


def townsperson(name):
    return model("townsfolk-" + name, "townsfolk")


def head_of(name):
    return model("townsfolk-" + name + "-head", "townsfolk", sits="joint")


# --- Bodies -----------------------------------------------------------------


def legs(m, trousers, shoes, hip=HIP, leg=0.19):
    """Two legs and their shoes, from the ground to the hip."""
    x = leg / 2 + 0.03
    for side in (-1, 1):
        m.box(leg, hip - 0.1, leg).at(side * x, 0.1, 0).paint(trousers)
        m.box(leg, 0.1, leg + 0.08).at(side * x, 0, 0.04).paint(shoes)


def body(m, top, width=0.5, depth=0.3, hip=HIP, height=TORSO, belt=None):
    """The body from the hip to the neck, with a band at the waist."""
    m.box(width, height, depth).at(0, hip, 0).paint(top)
    if belt:
        m.box(width + 0.02, 0.12, depth + 0.02).at(0, hip, 0).paint(belt)


def arm(m, side, sleeve, skin, width=0.5, thick=0.15, neck=HIP + TORSO, forward=0.0,
        out=0.0, bend=0.0, upper=0.3, lower=0.3):
    """
    An arm hung from the shoulder: `side` 1 is the person's left (+x).
    `forward` swings it forward in degrees, `out` away from the body, and
    `bend` bends the elbow forward. Returns the forearm's group, whose origin
    is the elbow, so a tool can be put in the hand at (0, -lower, 0).
    """
    with m.group() as shoulder:
        m.box(thick, upper, thick).at(0, -upper, 0).paint(sleeve)
        with m.group() as elbow:
            m.box(thick - 0.02, lower, thick - 0.02).at(0, -lower, 0).paint(skin)
        elbow.at(0, -upper, 0).tilt(x=-bend)
    shoulder.at(side * (width / 2 + thick / 2), neck - 0.06, 0).tilt(x=-forward, z=side * out)
    return elbow


# --- Heads ------------------------------------------------------------------


def skull(m, skin):
    m.box(HEAD, HEAD, 0.42).at(0, 0.02, 0).paint(skin)


def eyes(m, y=0.27, height=0.1, width=0.09, apart=0.11):
    for x in (-apart, apart):
        m.box(width, height, 0.03).at(x, y - height / 2, FRONT).paint("eye")


def hair_cap(m, colour, height=0.12, back=0.3):
    """Hair over the crown and down the back of the head."""
    m.box(HEAD + 0.04, height, 0.46).at(0, HEAD + 0.02 - height + 0.06, 0).paint(colour)
    m.box(HEAD + 0.04, back, 0.08).at(0, HEAD + 0.08 - back, -0.21).paint(colour)
    for side in (-1, 1):
        m.box(0.05, 0.16, 0.3).at(side * 0.245, 0.34, -0.04).paint(colour)


def beard(m, colour, length=0.2):
    m.box(0.4, length, 0.08).at(0, 0.18 - length, FRONT).paint(colour)
    m.box(0.46, 0.12, 0.3).at(0, 0.06, 0.04).paint(colour)
    # The moustache.
    m.box(0.26, 0.05, 0.04).at(0, 0.16, FRONT + 0.03).paint(colour)


# --- The shipwright, by the boat dock -----------------------------------------


@townsperson("hattie")
def hattie(m, v):
    """Hattie Oakum, shipwright: sturdy, a leather apron, a mallet in hand."""
    legs(m, "clothNavy", "post", leg=0.21)
    body(m, "clothMustard", width=0.6, depth=0.34, belt="door")
    # The leather apron, with a pocket and a pencil in it.
    m.box(0.5, 0.78, 0.04).at(0, 0.36, 0.18).paint("door")
    m.box(0.22, 0.14, 0.03).at(0.08, 0.86, 0.2).paint("trunk")
    m.box(0.03, 0.16, 0.03).at(0.04, 0.96, 0.21).paint("woodPale")
    hand = arm(m, -1, "clothMustard", "skinTan", width=0.6, thick=0.17, forward=12, bend=55)
    with hand, m.group() as mallet:
        m.cylinder(0.035, 0.42, 6).at(0, -0.1, 0).paint("trunk")
        m.box(0.26, 0.14, 0.14).at(0, 0.28, 0).paint("plankDark")
    mallet.at(0, -0.3, 0.03).tilt(x=70)
    arm(m, 1, "clothMustard", "skinTan", width=0.6, thick=0.17, out=8)


@head_of("hattie")
def hattie_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.2)
    # A bun at the back and a scarf tied over the hair.
    m.box(0.2, 0.18, 0.14).at(0, 0.34, -0.3).paint("hairGinger")
    m.box(HEAD + 0.06, 0.1, 0.48).at(0, 0.42, 0).paint("canvasBlue")
    for x in (-0.11, 0.11):
        m.box(0.08, 0.04, 0.03).at(x, 0.16, FRONT).paint("blush")


# --- The old fisher, on the quay ----------------------------------------------


@townsperson("bascombe")
def bascombe(m, v):
    """Old Bascombe: an oilskin coat to the knee and a rod held upright."""
    legs(m, "rockDark", "post")
    body(m, "clothMustard", width=0.52, depth=0.32)
    # The coat's skirt, wider than the body, down past the knee.
    m.box(0.56, 0.4, 0.36).at(0, 0.32, 0).paint("clothMustard")
    for y in (0.5, 0.74, 0.98):
        m.box(0.06, 0.06, 0.03).at(0, y, 0.18).paint("iron")
    hand = arm(m, -1, "clothMustard", "skinLight", width=0.52, forward=8, bend=70)
    with hand, m.group() as rod:
        m.cylinder(0.025, 2.2, 5, top=0.012).at(0, -0.6, 0).paint("trunk")
        m.cylinder(0.05, 0.08, 6).at(0, -0.15, 0.05).turn(90).paint("iron")
    rod.at(0, -0.3, 0).tilt(x=78)
    arm(m, 1, "clothMustard", "skinLight", width=0.52, forward=-4)


@head_of("bascombe")
def bascombe_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.29, height=0.06)
    beard(m, "hairGrey", length=0.24)
    # A sou'wester: a round crown and a brim that drops at the back.
    m.box(HEAD + 0.08, 0.16, 0.5).at(0, 0.38, 0).paint("clothMustard")
    m.box(0.64, 0.04, 0.62).at(0, 0.38, -0.02).paint("clothMustard")
    m.box(0.56, 0.2, 0.06).at(0, 0.2, -0.3).paint("clothMustard")


# --- The stallholder, on the market lane --------------------------------------


@townsperson("petra")
def petra(m, v):
    """Petra Sallow, who keeps a stall: a long skirt, a striped apron, a basket."""
    m.box(0.21, 0.1, 0.27).at(-0.125, 0, 0.04).paint("post")
    m.box(0.21, 0.1, 0.27).at(0.125, 0, 0.04).paint("post")
    # A skirt to the ankle, flaring a little.
    m.lathe([(0.3, 0.08), (0.27, 0.4), (0.24, HIP + 0.04)], 8).paint("clothTeal")
    body(m, "wall", width=0.48, depth=0.3)
    for i, colour in enumerate(("canvasRed", "paintWhite", "canvasRed", "paintWhite", "canvasRed")):
        m.box(0.08, 0.7, 0.03).at(-0.16 + i * 0.08, 0.42, 0.16).paint(colour)
    arm(m, 1, "wall", "skinMid", width=0.48, out=6)
    hand = arm(m, -1, "wall", "skinMid", width=0.48, forward=20, bend=80)
    # The basket hangs from the hand by its handle, upright whatever the arm does.
    with hand, m.group() as basket:
        m.box(0.4, 0.2, 0.28).at(0, -0.43, 0).paint("barrel")
        m.box(0.36, 0.04, 0.24).at(0, -0.23, 0).paint("fishSilver")
        m.box(0.12, 0.06, 0.06).at(0.08, -0.21, 0.02).paint("fishBlue")
        m.box(0.03, 0.22, 0.03).at(-0.18, -0.23, 0).paint("barrel")
        m.box(0.03, 0.22, 0.03).at(0.18, -0.23, 0).paint("barrel")
        m.box(0.39, 0.03, 0.03).at(0, -0.02, 0).paint("barrel")
    basket.at(0, -0.3, 0).tilt(x=100)


@head_of("petra")
def petra_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", back=0.38)
    # A headscarf, knotted at the back.
    m.box(HEAD + 0.06, 0.16, 0.48).at(0, 0.36, -0.01).paint("canvasRed")
    m.box(0.14, 0.12, 0.1).at(0.08, 0.32, -0.27).paint("canvasRed")
    for x in (-0.13, 0.13):
        m.box(0.06, 0.08, 0.04).at(x, 0.06, 0.12).paint("lantern")


# --- The curator, before the aquarium hall ------------------------------------


@townsperson("ambrose")
def ambrose(m, v):
    """Ambrose Tenley, who will keep the aquarium: a waistcoat and a ledger."""
    legs(m, "clothGrey", "hairDark")
    body(m, "paintWhite", width=0.48, depth=0.3)
    # The waistcoat over the shirt, its buttons and a watch chain.
    m.box(0.5, 0.42, 0.32).at(0, HIP, 0).paint("clothPurple")
    m.box(0.12, 0.42, 0.03).at(0, HIP, 0.155).paint("paintWhite")
    for y in (0.76, 0.88, 1.0):
        m.box(0.04, 0.04, 0.03).at(0.08, y, 0.165).paint("brass")
    m.box(0.16, 0.03, 0.03).at(-0.12, 0.9, 0.165).paint("brass")
    m.box(0.16, 0.1, 0.03).at(0, HIP + 0.5, 0.155).paint("clothNavy")
    arm(m, 1, "paintWhite", "skinDark", width=0.48, out=4)
    hand = arm(m, -1, "paintWhite", "skinDark", width=0.48, forward=30, bend=70)
    with hand, m.group() as ledger:
        m.box(0.26, 0.34, 0.06).paint("clothNavy")
        m.box(0.22, 0.3, 0.065).at(0, 0.02, 0).paint("woodPale")
    ledger.at(0, -0.36, 0.1).tilt(x=-30)


@head_of("ambrose")
def ambrose_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.07)
    hair_cap(m, "hairGrey", height=0.08, back=0.18)
    # Round spectacles: two rims and a bridge.
    for x in (-0.11, 0.11):
        m.box(0.13, 0.12, 0.02).at(x, 0.21, FRONT + 0.015).paint("brass")
        m.box(0.08, 0.07, 0.02).at(x, 0.235, FRONT + 0.02).paint("eye")
    m.box(0.1, 0.03, 0.02).at(0, 0.27, FRONT + 0.015).paint("brass")
    m.box(0.3, 0.05, 0.04).at(0, 0.1, FRONT).paint("hairGrey")


# --- The lighthouse keeper, on the cliff -------------------------------------


@townsperson("morwen")
def morwen(m, v):
    """Morwen Hale, who keeps the light: a navy coat with brass and a lantern."""
    legs(m, "clothNavy", "hairDark")
    body(m, "clothNavy", width=0.5, depth=0.32, belt="hairDark")
    m.box(0.54, 0.24, 0.36).at(0, 0.44, 0).paint("clothNavy")
    for side in (-1, 1):
        for y in (0.84, 1.0, 1.14):
            m.box(0.05, 0.05, 0.03).at(side * 0.1, y, 0.165).paint("brass")
    arm(m, 1, "clothNavy", "skinLight", out=4)
    hand = arm(m, -1, "clothNavy", "skinLight", forward=10, bend=40)
    with hand, m.group() as lantern:
        m.box(0.04, 0.1, 0.04).at(0, 0, 0).paint("iron")
        m.box(0.2, 0.04, 0.2).at(0, -0.06, 0).paint("iron")
        m.box(0.16, 0.2, 0.16).at(0, -0.26, 0).paint("lantern")
        m.box(0.2, 0.04, 0.2).at(0, -0.3, 0).paint("iron")
    lantern.at(0, -0.3, 0).tilt(x=50)


@head_of("morwen")
def morwen_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairDark", back=0.34)
    # A peaked cap with a brass badge.
    m.box(HEAD + 0.06, 0.14, 0.48).at(0, 0.4, 0).paint("clothNavy")
    m.box(0.44, 0.03, 0.16).at(0, 0.4, 0.3).paint("hairDark")
    m.box(0.1, 0.07, 0.02).at(0, 0.44, 0.245).paint("brass")


# --- The woodcutter, by the cottage at the wood's edge ------------------------


@townsperson("gideon")
def gideon(m, v):
    """Gideon Burr, woodcutter: sturdy, a checked shirt and an axe at his side."""
    legs(m, "trunk", "post", leg=0.21)
    body(m, "canvasRed", width=0.6, depth=0.34, belt="hairDark")
    # Checks across the shirt.
    for y in (0.86, 1.06):
        m.box(0.61, 0.06, 0.35).at(0, y, 0).paint("roofDark")
    for x in (-0.15, 0.15):
        m.box(0.06, 0.6, 0.35).at(x, HIP, 0).paint("roofDark")
    # Braces.
    for x in (-0.14, 0.14):
        m.box(0.05, 0.6, 0.36).at(x + 0.04, HIP, 0).paint("hairDark")
    arm(m, -1, "canvasRed", "skinMid", width=0.6, thick=0.17, out=4)
    hand = arm(m, 1, "canvasRed", "skinMid", width=0.6, thick=0.17, forward=10, bend=20)
    # The axe hangs from the hand, its head resting by the boot.
    with hand, m.group() as axe:
        m.cylinder(0.035, 0.72, 6).at(0, -0.56, 0).paint("woodPale")
        m.box(0.06, 0.2, 0.24).at(0, -0.56, 0.12).paint("iron")
    axe.at(0, -0.3, 0).tilt(x=30)


@head_of("gideon")
def gideon_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.28, height=0.07)
    beard(m, "hairBrown", length=0.18)
    # A knitted hat, folded up at the brim.
    m.box(HEAD + 0.04, 0.18, 0.46).at(0, 0.38, 0).paint("clothGreen")
    m.box(HEAD + 0.08, 0.08, 0.5).at(0, 0.36, 0).paint("pine")
    m.box(0.08, 0.06, 0.08).at(0, 0.56, 0).paint("clothGreen")
    m.box(0.1, 0.06, 0.04).at(0, 0.36, 0.23).paint("pine")


# --- The beachcomber, on the south beach --------------------------------------


@townsperson("nell")
def nell(m, v):
    """Nell Tidewell, beachcomber: rolled-up trousers, bare feet and a shell basket."""
    # Bare feet under trousers rolled to the shin.
    for side in (-1, 1):
        x = side * 0.125
        m.box(0.17, 0.24, 0.17).at(x, 0, 0).paint("skinTan")
        m.box(0.18, 0.06, 0.24).at(x, 0, 0.04).paint("skinTan")
        m.box(0.2, 0.1, 0.2).at(x, 0.24, 0).paint("paintWhite")
        m.box(0.19, 0.32, 0.19).at(x, 0.34, 0).paint("wall")
    body(m, "clothTeal", width=0.48, depth=0.3, belt="rope")
    arm(m, -1, "clothTeal", "skinTan", width=0.48, out=6, upper=0.18, lower=0.42)
    hand = arm(m, 1, "clothTeal", "skinTan", width=0.48, forward=10, bend=30, upper=0.18,
               lower=0.42)
    with hand, m.group() as basket:
        m.box(0.03, 0.3, 0.03).at(0, -0.04, 0).paint("barrel")
        m.box(0.34, 0.22, 0.26).at(0, -0.24, 0).paint("woodPale")
        m.box(0.3, 0.04, 0.22).at(0, -0.04, 0).paint("sand")
        m.box(0.08, 0.05, 0.08).at(-0.06, -0.01, 0.04).paint("wallPink")
        m.box(0.07, 0.05, 0.07).at(0.08, -0.01, -0.03).paint("paintWhite")
    basket.at(0, -0.42, 0).tilt(x=40)


@head_of("nell")
def nell_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.12)
    hair_cap(m, "hairBlond", back=0.42)
    for x in (-0.15, 0.15):
        m.box(0.06, 0.04, 0.03).at(x, 0.15, FRONT).paint("freckle")
    # A wide straw hat with a band.
    m.box(0.8, 0.04, 0.76).at(0, 0.44, 0).paint("woodPale")
    m.box(0.44, 0.16, 0.42).at(0, 0.48, 0).paint("woodPale")
    m.box(0.45, 0.05, 0.43).at(0, 0.48, 0).paint("canvasRed")


# --- Pip, by the pond ---------------------------------------------------------

PIP_HIP = 0.42
PIP_TORSO = 0.42


@townsperson("pip")
def pip(m, v):
    """Pip, a child who fishes the pond: shorts, a green top and a little net."""
    for side in (-1, 1):
        x = side * 0.105
        m.box(0.15, 0.08, 0.22).at(x, 0, 0.03).paint("paintBlue")
        m.box(0.13, 0.2, 0.13).at(x, 0.08, 0).paint("skinMid")
        m.box(0.16, 0.16, 0.16).at(x, 0.26, 0).paint("clothNavy")
    body(m, "clothGreen", width=0.42, depth=0.26, hip=PIP_HIP, height=PIP_TORSO)
    m.box(0.2, 0.1, 0.03).at(0, 0.62, 0.135).paint("paintWhite")
    neck = PIP_HIP + PIP_TORSO
    arm(m, -1, "clothGreen", "skinMid", width=0.42, thick=0.12, neck=neck, out=10, upper=0.18,
        lower=0.24)
    hand = arm(m, 1, "clothGreen", "skinMid", width=0.42, thick=0.12, neck=neck, forward=35,
               bend=40, upper=0.18, lower=0.24)
    with hand, m.group() as net:
        m.cylinder(0.02, 1.2, 5).at(0, -0.1, 0).paint("woodPale")
        m.box(0.3, 0.04, 0.3).at(0, 1.1, 0).paint("woodPale")
        m.box(0.26, 0.22, 0.26).at(0, 0.9, 0).paint("net")
    net.at(0, -0.24, 0).tilt(x=60)


@head_of("pip")
def pip_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.13, y=0.26)
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.03).at(x, 0.15, FRONT).paint("blush")
    # Tufts under a cap worn backwards.
    hair_cap(m, "hairBrown", back=0.16)
    m.box(HEAD + 0.04, 0.12, 0.46).at(0, 0.42, 0).paint("paintBlue")
    m.box(0.36, 0.03, 0.18).at(0, 0.42, -0.3).paint("paintBlue")
    for x in (-0.16, 0.0, 0.16):
        m.box(0.1, 0.08, 0.1).at(x, 0.5, 0.14).paint("hairBrown")


# --- Tamsin, on Pedlar's Stack ----------------------------------------------------


@townsperson("tamsin")
def tamsin(m, v):
    """Tamsin Rook, sea trader: a long teal coat, a strap of pouches, a spyglass."""
    legs(m, "clothNavy", "hairDark")
    body(m, "paintWhite", belt="barrel")
    # The coat, open at the front, down to the knee.
    m.box(0.54, 0.62, 0.12).at(0, HIP, -0.12).paint("clothTeal")
    for x in (-0.22, 0.22):
        m.box(0.14, 0.62, 0.34).at(x, HIP, 0).paint("clothTeal")
        m.box(0.16, 0.4, 0.32).at(x, HIP - 0.38, -0.02).paint("clothTeal")
        m.box(0.03, 0.56, 0.02).at(x * 0.7, HIP + 0.02, 0.175).paint("brass")
    m.box(0.5, 0.4, 0.1).at(0, HIP - 0.38, -0.13).paint("clothTeal")
    # A strap of pouches across the chest.
    m.box(0.08, 0.72, 0.03).at(0.16, HIP + 0.04, 0.165).tilt(z=30).paint("door")
    m.box(0.16, 0.16, 0.1).at(-0.2, HIP - 0.06, 0.2).paint("crateDark")
    # A red scarf.
    m.box(0.4, 0.12, 0.36).at(0, HIP + TORSO - 0.04, 0).paint("canvasRed")
    m.box(0.12, 0.3, 0.05).at(-0.1, HIP + TORSO - 0.3, 0.17).paint("canvasRed")
    arm(m, 1, "clothTeal", "skinDark", out=8, bend=12)
    hand = arm(m, -1, "clothTeal", "skinDark", forward=38, bend=52, out=4)
    with hand, m.group() as glass:
        m.cylinder(0.06, 0.24, 6).paint("brass")
        m.cylinder(0.075, 0.24, 6).at(0, 0.24, 0).paint("barrel")
        m.cylinder(0.085, 0.05, 6).at(0, 0.48, 0).paint("brass")
    glass.at(0, -0.36, 0.02).tilt(x=84)


@head_of("tamsin")
def tamsin_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.11)
    hair_cap(m, "hairDark", back=0.34)
    # A long plait over one shoulder, tied with brass.
    for i in range(3):
        m.box(0.13, 0.15, 0.13).at(0.2, -0.06 - i * 0.14, -0.14 + i * 0.05).paint("hairDark")
    m.box(0.09, 0.06, 0.09).at(0.2, -0.4, 0.0).paint("brass")
    # A captain's hat, its brim turned up at the front.
    m.box(0.62, 0.05, 0.56).at(0, 0.44, 0).paint("clothNavy")
    m.box(0.46, 0.2, 0.42).at(0, 0.48, -0.02).paint("clothNavy")
    m.box(0.62, 0.2, 0.05).at(0, 0.46, 0.26).tilt(x=-8).paint("clothNavy")
    m.box(0.48, 0.05, 0.44).at(0, 0.49, -0.02).paint("brass")
    m.box(0.1, 0.1, 0.03).at(0, 0.52, 0.3).paint("canvasRed")

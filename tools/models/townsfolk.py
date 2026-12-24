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

import math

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


# --- Ways to sit, and what is sat on ------------------------------------------

# How high the seat of a box or a stool is for a grown person, and for a child.
SEAT = 0.42
LOW_SEAT = 0.22


def sitting(m, trousers, shoes, seat=SEAT, leg=0.19, out=0.3, bare=None):
    """
    Two legs of somebody who sits: out from the seat, and down from the knee.
    The rest of them goes into a group that is let down by as much as the seat
    is lower than their hip, and `neck` in the game data says where that puts
    the neck. `bare` paints the shins, for trousers that stop at the knee.
    """
    x = leg / 2 + 0.03
    for side in (-1, 1):
        m.box(leg, leg, out + leg).at(side * x, seat, out / 2).paint(trousers)
        m.box(leg - 0.02, seat - 0.08, leg - 0.02).at(side * x, 0.08, out).paint(bare or trousers)
        m.box(leg, 0.1, leg + 0.08).at(side * x, 0, out + 0.04).paint(shoes)


def crate(m, wide=0.52, high=SEAT, deep=0.4, z=-0.06):
    """A box turned over to sit on, its slats showing."""
    m.box(wide, high, deep).at(0, 0, z).paint("crateDark")
    for y in (0.03, high / 2 - 0.05, high - 0.13):
        m.box(wide + 0.03, 0.1, deep + 0.03).at(0, y, z).paint("crate")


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
    """Old Bascombe, sitting on a fish box: an oilskin coat to the knee and a rod held upright."""
    crate(m)
    sitting(m, "rockDark", "post")
    with m.group() as rest:
        body(m, "clothMustard", width=0.52, depth=0.32)
        # The coat's skirt, over his knees and down behind the box.
        m.box(0.56, 0.24, 0.5).at(0, HIP - 0.03, 0.09).paint("clothMustard")
        m.box(0.58, 0.3, 0.08).at(0, HIP - 0.24, -0.24).paint("clothMustard")
        for y in (0.94, 1.08):
            m.box(0.06, 0.06, 0.03).at(0, y, 0.17).paint("iron")
        hand = arm(m, -1, "clothMustard", "skinLight", width=0.52, forward=22, bend=62)
        with hand, m.group() as rod:
            m.cylinder(0.025, 2.2, 5, top=0.012).at(0, -0.45, 0).paint("trunk")
            m.cylinder(0.05, 0.08, 6).at(0, -0.15, 0.05).turn(90).paint("iron")
        rod.at(0, -0.3, 0).tilt(x=76)
        # The other hand rests on his knee.
        arm(m, 1, "clothMustard", "skinLight", width=0.52, forward=22, bend=30)
    rest.at(0, SEAT - HIP, 0)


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
    """Gideon Burr, woodcutter: sturdy, a checked shirt, and leaning on an axe that stands on its head."""
    with m.group() as lean:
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
        arm(m, -1, "canvasRed", "skinMid", width=0.6, thick=0.17, forward=-8, out=16, bend=30)
        arm(m, 1, "canvasRed", "skinMid", width=0.6, thick=0.17, forward=18, bend=46)
    # The neck stays over the spot he stands on, so the boots go the other way.
    lean.at(-0.15, 0, 0).tilt(z=-7)
    m.cylinder(0.035, 0.8, 6).at(0.36, 0.04, 0.37).paint("woodPale")
    m.box(0.06, 0.13, 0.36).at(0.36, 0, 0.41).paint("iron")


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
    """Pip, a child who fishes the pond from an upturned bucket: shorts, a green top and a little net."""
    m.cylinder(0.19, LOW_SEAT + 0.02, 9, top=0.15).at(0, 0, -0.05).paint("canvasBlue")
    m.cylinder(0.2, 0.04, 9).at(0, 0, -0.05).paint("iron")
    sitting(m, "clothNavy", "paintBlue", seat=LOW_SEAT, leg=0.15, out=0.26, bare="skinMid")
    with m.group() as rest:
        body(m, "clothGreen", width=0.42, depth=0.26, hip=PIP_HIP, height=PIP_TORSO)
        m.box(0.2, 0.1, 0.03).at(0, 0.62, 0.135).paint("paintWhite")
        neck = PIP_HIP + PIP_TORSO
        # The chin wants something to rest on, while nothing bites.
        arm(m, -1, "clothGreen", "skinMid", width=0.42, thick=0.12, neck=neck, forward=48, bend=70,
            upper=0.18, lower=0.24)
        hand = arm(m, 1, "clothGreen", "skinMid", width=0.42, thick=0.12, neck=neck, forward=35,
                   bend=40, upper=0.18, lower=0.24)
        with hand, m.group() as net:
            m.cylinder(0.02, 1.2, 5).at(0, -0.1, 0).paint("woodPale")
            m.box(0.3, 0.04, 0.3).at(0, 1.1, 0).paint("woodPale")
            m.box(0.26, 0.22, 0.26).at(0, 0.9, 0).paint("net")
        net.at(0, -0.24, 0).tilt(x=60)
    rest.at(0, LOW_SEAT - PIP_HIP, 0)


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


# --- The people of Coral Steps (task 2.10) ----------------------------------------


@townsperson("marisol")
def marisol(m, v):
    """Marisol Quill, fish buyer: a bright layered skirt, a shawl, a slate for the sums."""
    for x in (-0.12, 0.12):
        m.box(0.18, 0.08, 0.26).at(x, 0, 0.04).paint("crateDark")
    m.lathe([(0.34, 0.08), (0.3, 0.36), (0.25, HIP + 0.04)], 8).paint("coralOrange")
    m.lathe([(0.345, 0), (0.335, 0.08)], 8).at(0, 0.1, 0).paint("sunGold")
    m.lathe([(0.325, 0), (0.315, 0.06)], 8).at(0, 0.3, 0).paint("coralMagenta")
    body(m, "paintWhite", width=0.5, depth=0.32, belt="coralMagenta")
    # A shawl over both shoulders, knotted in front.
    m.box(0.66, 0.2, 0.38).at(0, HIP + TORSO - 0.18, 0).paint("clothTeal")
    m.box(0.3, 0.2, 0.06).tilt(z=45).at(0.05, HIP + 0.24, 0.18).paint("clothTeal")
    m.ball(0.06).at(0, HIP + 0.3, 0.22).paint("sunGold")
    arm(m, -1, "paintWhite", "skinTan", forward=10, bend=20, out=6)
    hand = arm(m, 1, "paintWhite", "skinTan", forward=24, bend=70)
    with hand, m.group() as slate:
        m.box(0.3, 0.38, 0.04).paint("crate")
        m.box(0.24, 0.32, 0.03).at(0, 0.03, 0.02).paint("clothNavy")
        for i in range(3):
            m.box(0.14 - i * 0.02, 0.025, 0.02).at(-0.02, 0.1 + i * 0.08, 0.035).paint("paintWhite")
    slate.at(-0.05, -0.34, 0.08).tilt(x=60)


@head_of("marisol")
def marisol_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", back=0.36)
    # Hair piled up in a cloth, with a flower, and gold rings in the ears.
    m.box(HEAD + 0.07, 0.12, 0.49).at(0, 0.4, 0).paint("coralMagenta")
    m.ball(0.17).scale(1.2, 0.9, 1.1).at(0, 0.48, -0.06).paint("coralMagenta")
    m.ball(0.08).at(0.2, 0.42, 0.18).paint("coralYellow")
    for x in (-0.26, 0.26):
        m.box(0.03, 0.08, 0.08).at(x, 0.08, 0.02).paint("sunGold")
    for x in (-0.12, 0.12):
        m.box(0.08, 0.04, 0.03).at(x, 0.15, FRONT).paint("blush")


@townsperson("corin")
def corin(m, v):
    """Corin Vask, rod maker: rolled sleeves, a long apron of tools, a rod blank being sighted along."""
    legs(m, "clothGrey", "door")
    body(m, "wallBlue", width=0.5, depth=0.3, belt="door")
    m.box(0.42, 0.86, 0.04).at(0, 0.3, 0.17).paint("barrel")
    m.box(0.36, 0.16, 0.05).at(0, 0.56, 0.19).paint("crateDark")
    for x, colour in ((-0.12, "coralRed"), (-0.04, "bronze"), (0.04, "sunGold"), (0.12, "iron")):
        m.box(0.04, 0.16, 0.03).at(x, 0.66, 0.2).paint(colour)
    # Coils of line across the chest.
    m.box(0.07, 0.7, 0.03).at(-0.16, HIP + 0.02, 0.175).tilt(z=-28).paint("rope")
    left = arm(m, 1, "wallBlue", "skinLight", forward=52, bend=34, upper=0.28)
    with left:
        m.box(0.18, 0.08, 0.18).at(0, -0.04, 0).paint("wallBlue")
    hand = arm(m, -1, "wallBlue", "skinLight", forward=40, bend=58, upper=0.28)
    with hand, m.group() as blank:
        m.cylinder(0.03, 1.7, 5, top=0.015).at(0, -0.5, 0).paint("coralRed")
        for y in (-0.1, 0.35, 0.8):
            m.box(0.06, 0.05, 0.06).at(0, y, 0).paint("sunGold")
    blank.at(0, -0.3, 0).tilt(x=58, z=-20)


@head_of("corin")
def corin_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGinger", height=0.14, back=0.2)
    m.box(0.3, 0.12, 0.1).at(-0.06, 0.45, 0.2).paint("hairGinger")
    # Round lenses pushed up on the brow, and a pencil behind one ear.
    for x in (-0.1, 0.1):
        m.cylinder(0.08, 0.05, 8).tilt(x=90).at(x, 0.4, FRONT).paint("brass")
        m.cylinder(0.055, 0.06, 8).tilt(x=90).at(x, 0.4, FRONT).paint("poolMint")
    m.box(0.03, 0.03, 0.26).at(0.27, 0.32, 0.02).paint("coralYellow")
    m.box(0.12, 0.05, 0.04).at(0, 0.08, FRONT).paint("hairGinger")


@townsperson("odalys")
def odalys(m, v):
    """Odalys Fenn, coral gardener: a wetsuit to the elbow, a belt of cuttings, a coral in one hand."""
    legs(m, "clothNavy", "coralOrange")
    body(m, "clothNavy", belt="coralOrange")
    m.box(0.08, 0.46, 0.02).at(0, HIP + 0.13, 0.155).paint("coralOrange")
    for x in (-0.2, 0.2):
        m.box(0.1, 0.5, 0.32).at(x, HIP + 0.1, 0).paint("clothTeal")
    for i, colour in enumerate(("coralPink", "coralYellow", "coralLavender")):
        m.box(0.1, 0.12, 0.08).at(-0.16 + i * 0.16, HIP - 0.04, 0.19).paint("rope")
        m.cylinder(0.03, 0.14, 4).at(-0.16 + i * 0.16, HIP + 0.06, 0.19).paint(colour)
    arm(m, 1, "clothNavy", "skinDark", out=10, bend=10)
    hand = arm(m, -1, "clothNavy", "skinDark", forward=30, bend=70)
    with hand, m.group() as cutting:
        m.cylinder(0.09, 0.07, 6).paint("ivory")
        for lean in (-34, 0, 32):
            m.cylinder(0.035, 0.26, 5, top=0.02).tilt(z=lean).at(0, 0.06, 0).paint("coralPink")
            m.box(0.05, 0.05, 0.05).at(-lean * 0.004, 0.29 - abs(lean) * 0.001, 0).paint("blossomLight")
    cutting.at(0, -0.34, 0.06).tilt(x=100)


@head_of("odalys")
def odalys_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.11)
    # Short tight curls, and a diving mask pushed up over them.
    for x, y, z, r in ((0, 0.4, -0.02, 0.24), (-0.17, 0.36, 0.05, 0.14), (0.17, 0.36, 0.05, 0.14), (0, 0.28, -0.2, 0.18), (-0.15, 0.26, -0.15, 0.14), (0.15, 0.26, -0.15, 0.14)):
        m.ball(r).at(x, y - r * 0.4, z).paint("hairDark")
    m.box(0.4, 0.17, 0.08).at(0, 0.42, 0.2).tilt(x=-24).paint("coralOrange")
    m.box(0.32, 0.11, 0.05).at(0, 0.45, 0.24).tilt(x=-24).paint("poolTurquoise")
    m.box(HEAD + 0.05, 0.06, 0.4).at(0, 0.42, -0.02).paint("clothNavy")


@townsperson("ilo")
def ilo(m, v):
    """Keeper Ilo: long pale robes with a gold hem, a staff with a little sun on it."""
    m.lathe([(0.33, 0), (0.3, 0.3), (0.26, HIP + 0.05)], 8).paint("ivoryLight")
    m.lathe([(0.345, 0), (0.335, 0.09)], 8).paint("sunGold")
    body(m, "ivoryLight", width=0.48, depth=0.3, belt="coralLavender")
    # A stole down the front, lavender, with a sun at each end.
    for x in (-0.13, 0.13):
        m.box(0.1, 0.9, 0.03).at(x, 0.34, 0.2).tilt(x=-3).paint("coralLavender")
        m.box(0.08, 0.08, 0.03).at(x, 0.4, 0.23).tilt(z=45).paint("sunGold")
    m.box(0.56, 0.14, 0.36).at(0, HIP + TORSO - 0.1, 0).paint("ivory")
    arm(m, 1, "ivoryLight", "skinMid", thick=0.18, forward=20, bend=60)
    hand = arm(m, -1, "ivoryLight", "skinMid", thick=0.18, forward=16, bend=66)
    with hand, m.group() as staff:
        m.cylinder(0.03, 1.75, 5).at(0, -0.72, 0).paint("bronze")
        m.cylinder(0.13, 0.05, 8).tilt(x=90).at(0, 1.1, -0.02).paint("sunGold")
        for i in range(6):
            m.pyramid(0.07, 0.1, 0.05).at(0, 1.1, 0).tilt(z=i * 60).paint("sunGold")
            m.box(0.05, 0.09, 0.04).tilt(z=i * 60).at(-0.16 * math.sin(i * 1.0472), 1.1 + 0.16 * math.cos(i * 1.0472), 0).paint("sunGold")
    staff.at(0, -0.3, 0).tilt(x=82)


@head_of("ilo")
def ilo_head(m, v):
    skull(m, "skinMid")
    # Eyes nearly closed: half asleep, as the shrine's sun is.
    for x in (-0.11, 0.11):
        m.box(0.11, 0.035, 0.03).at(x, 0.24, FRONT).paint("eye")
    m.box(0.12, 0.035, 0.03).at(0, 0.1, FRONT).paint("blush")
    # A shaved head under a round cap, and a cord with beads.
    m.cylinder(0.27, 0.14, 10, top=0.22).at(0, 0.42, 0).paint("coralLavender")
    m.cylinder(0.28, 0.05, 10).at(0, 0.41, 0).paint("sunGold")
    m.ball(0.06).at(0, 0.54, 0).paint("sunGold")
    for side in (-1, 1):
        for i in range(3):
            m.box(0.05, 0.05, 0.05).at(side * 0.26, 0.3 - i * 0.09, 0.02).paint(("sunGold", "coralPink", "sunGold")[i])


@townsperson("tobias")
def tobias(m, v):
    """Tobias Wren, painter: a smock covered in paint, a palette on one arm."""
    legs(m, "clothPurple", "barrel")
    body(m, "ivoryLight", width=0.54, depth=0.34)
    m.box(0.6, 0.26, 0.4).at(0, HIP - 0.2, 0).paint("ivoryLight")
    for x, y, colour in ((-0.18, 0.62, "coralPink"), (0.12, 0.5, "poolTurquoise"), (0.2, 0.82, "sunGold"), (-0.08, 0.92, "paintBlue"), (0.02, 0.7, "coralOrange")):
        m.box(0.09, 0.08, 0.03).at(x, y, 0.19).paint(colour)
    m.box(0.26, 0.1, 0.06).at(0, HIP + TORSO - 0.08, 0.17).paint("coralRed")
    for x in (-0.12, 0.12):
        m.box(0.12, 0.14, 0.05).at(x, HIP + TORSO - 0.1, 0.19).tilt(z=20 if x > 0 else -20).paint("coralRed")
    left = arm(m, 1, "ivoryLight", "skinLight", width=0.54, forward=34, bend=60)
    with left, m.group() as board:
        m.cylinder(0.24, 0.04, 9).paint("crate")
        for i, colour in enumerate(("coralRed", "sunGold", "poolTurquoise", "paintBlue", "blossom")):
            a = i * 0.9
            m.box(0.07, 0.04, 0.07).at(0.15 * math.cos(a), 0.03, 0.15 * math.sin(a)).paint(colour)
    board.at(0, -0.36, 0.06).tilt(x=96)
    hand = arm(m, -1, "ivoryLight", "skinLight", width=0.54, forward=62, bend=36)
    with hand, m.group() as brush:
        m.box(0.03, 0.4, 0.03).paint("woodPale")
        m.box(0.05, 0.09, 0.05).at(0, 0.38, 0).paint("poolTurquoise")
    brush.at(0, -0.32, 0).tilt(x=120)


@head_of("tobias")
def tobias_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGrey", height=0.1, back=0.26)
    # A soft hat pulled to one side, a pointed beard and a dab of blue on the nose.
    m.cylinder(0.39, 0.12, 10, top=0.34).at(0.03, 0.46, -0.01).tilt(z=-6).paint("clothPurple")
    m.box(0.05, 0.08, 0.05).at(0.04, 0.57, -0.02).paint("clothPurple")
    m.pyramid(0.2, -0.2, 0.1).at(0, 0.1, FRONT - 0.02).paint("hairGrey")
    m.box(0.26, 0.04, 0.04).at(0, 0.13, FRONT + 0.02).paint("hairGrey")
    m.box(0.07, 0.07, 0.05).at(0, 0.18, FRONT + 0.01).paint("paintBlue")


FIG_HIP = 0.42


@townsperson("fig")
def fig(m, v):
    """Fig, a child, on a stone by the puddle: rolled trousers, bare wet feet, a net on a long stick."""
    m.box(0.46, LOW_SEAT, 0.38).at(0, 0, -0.06).turn(8).paint("ivory")
    m.box(0.36, 0.08, 0.42).at(0.05, 0, -0.04).turn(-14).paint("ivoryLight")
    sitting(m, "clothTeal", "skinMid", seat=LOW_SEAT, leg=0.14, out=0.26, bare="skinMid")
    with m.group() as rest:
        m.box(0.4, 0.42, 0.26).at(0, FIG_HIP, 0).paint("coralYellow")
        for y in (0.5, 0.64, 0.78):
            m.box(0.41, 0.05, 0.27).at(0, y, 0).paint("coralRed")
        arm(m, 1, "coralYellow", "skinMid", width=0.4, thick=0.13, neck=0.84, out=130, upper=0.2,
            lower=0.2)
        hand = arm(m, -1, "coralYellow", "skinMid", width=0.4, thick=0.13, neck=0.84, forward=10,
                   bend=74, upper=0.2, lower=0.2)
        with hand, m.group() as net:
            m.cylinder(0.025, 1.5, 5).at(0, -0.35, 0).paint("woodPale")
            m.cylinder(0.17, 0.05, 8).tilt(x=90).at(0, 1.08, -0.02).paint("coralRed")
            m.cone(0.15, 0.3, 7).tilt(x=100).at(0, 1.08, 0).paint("net")
        net.at(0, -0.2, 0).tilt(x=84)
    rest.at(0, LOW_SEAT - FIG_HIP, 0)


@head_of("fig")
def fig_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12, width=0.1)
    hair_cap(m, "hairBrown", height=0.14, back=0.24)
    # Two bunches that stick straight out, tied with shells.
    for side in (-1, 1):
        m.ball(0.13).at(side * 0.33, 0.28, -0.04).paint("hairBrown")
        m.box(0.06, 0.1, 0.1).at(side * 0.25, 0.36, -0.04).paint("blossomLight")
    m.box(0.16, 0.06, 0.03).at(0, 0.09, FRONT).paint("paintWhite")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.03).at(x, 0.15, FRONT).paint("blush")


# --- Emlyn, keeper of the bell of Mistmere Fen ----------------------------------------


@townsperson("emlyn")
def emlyn(m, v):
    """Emlyn Toll, bell keeper: tall and stooped, a long slate-blue coat, a coil of rope over one shoulder."""
    legs(m, "hairDark", "post", hip=0.74)
    with m.group() as stoop:
        m.box(0.5, 0.64, 0.3).at(0, 0, 0).paint("roofBlue")
        # The coat's skirts, nearly to the ankle.
        m.box(0.54, 0.52, 0.34).at(0, -0.5, 0).paint("roofBlue")
        m.box(0.03, 1.1, 0.02).at(0, -0.48, 0.175).paint("dropRock")
        for y in (0.06, 0.24, 0.42):
            m.box(0.05, 0.05, 0.03).at(0.09, y, 0.16).paint("bronze")
        m.box(0.44, 0.12, 0.36).at(0, 0.56, 0).paint("dropRock")
        # The rope, over the left shoulder and under the right arm.
        for i in range(3):
            m.box(0.075, 0.72, 0.37).tilt(z=-33).at(-0.24 + i * 0.08, 0.02 - i * 0.04, 0).paint(
                "rope" if i % 2 else "woodPale"
            )
        arm(m, 1, "roofBlue", "skinLight", neck=0.64, forward=6, bend=14)
        hand = arm(m, -1, "roofBlue", "skinLight", neck=0.64, forward=26, bend=66)
        with hand, m.group() as end:
            m.box(0.05, 0.5, 0.05).at(0, -0.5, 0).paint("rope")
            m.ball(0.06).at(0, -0.6, 0).paint("rope")
        end.at(0, -0.3, 0).tilt(x=92)
    stoop.at(0, 0.72, -0.02).tilt(x=5)


@head_of("emlyn")
def emlyn_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.28, height=0.06)
    hair_cap(m, "hairGrey", height=0.07, back=0.24)
    m.box(0.3, 0.06, 0.04).at(0, 0.1, FRONT).paint("hairGrey")
    m.box(0.12, 0.16, 0.09).at(0, 0.14, FRONT + 0.02).paint("skinLight")
    # Two bronze cups over the ears, and the band that holds them.
    for side in (-1, 1):
        m.cylinder(0.12, 0.08, 8, top=0.09).tilt(z=side * -90).at(side * 0.24, 0.26, 0).paint("bronze")
        m.cylinder(0.05, 0.03, 6).tilt(z=side * -90).at(side * 0.32, 0.26, 0).paint("brass")
    m.box(0.54, 0.05, 0.1).at(0, 0.53, 0).paint("bronzeDark")


# --- Dorrit, who buys fish by the pier of the Fen -------------------------------------------


@townsperson("dorrit")
def dorrit(m, v):
    """Dorrit Slake, fish buyer: broad, a russet dress, a cream apron, yellow boots."""
    for x in (-0.14, 0.14):
        m.box(0.2, 0.3, 0.2).at(x, 0, 0).paint("coralYellow")
        m.box(0.21, 0.1, 0.28).at(x, 0, 0.04).paint("coralYellow")
    m.lathe([(0.38, 0.24), (0.35, 0.5), (0.31, HIP + 0.06)], 9).paint("kilnBrick")
    body(m, "kilnBrick", width=0.64, depth=0.4)
    m.box(0.44, 0.44, 0.08).tilt(x=-7).at(0, 0.28, 0.37).paint("canvas")
    m.box(0.5, 0.36, 0.05).at(0, HIP - 0.02, 0.23).paint("canvas")
    m.box(0.3, 0.3, 0.05).at(0, 0.92, 0.2).paint("canvas")
    m.box(0.66, 0.07, 0.42).at(0, HIP + 0.02, 0).paint("canvas")
    m.box(0.36, 0.14, 0.03).at(0, 0.5, 0.395).paint("fishSilver")
    arm(m, 1, "kilnBrick", "skinMid", width=0.64, thick=0.18, forward=30, bend=70)
    hand = arm(m, -1, "kilnBrick", "skinMid", width=0.64, thick=0.18, out=10, bend=20)
    with hand, m.group() as fish:
        m.ball(0.09).scale(0.8, 2.1, 0.5).paint("fishBlue")
        m.box(0.14, 0.09, 0.04).at(0, -0.03, 0).paint("fishBlue")
    fish.at(0, -0.62, 0)


@head_of("dorrit")
def dorrit_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairBrown", back=0.24)
    for x in (-0.14, 0.14):
        m.box(0.1, 0.06, 0.03).at(x, 0.14, FRONT).paint("blush")
    m.box(0.16, 0.04, 0.03).at(0, 0.09, FRONT).paint("skinDark")
    # A flat hat of woven reed, wide enough to keep the rain off a tray of fish.
    m.cylinder(0.4, 0.05, 10, top=0.36).at(0, 0.52, 0).paint("reedStem")
    m.cylinder(0.24, 0.12, 8, top=0.18).at(0, 0.56, 0).paint("thatch")
    m.lathe([(0.255, 0.56), (0.25, 0.6)], 8).paint("canvasRed")


# --- Jory, rod maker, before the reed hall ---------------------------------------------------------


@townsperson("jory")
def jory(m, v):
    """Jory Withy, rod maker: thin, barefoot, a reed-green jerkin and uncut rods in a frame on the back."""
    for side in (-1, 1):
        x = side * 0.115
        m.box(0.14, 0.24, 0.14).at(x, 0, 0).paint("skinDark")
        m.box(0.15, 0.06, 0.24).at(x, 0, 0.04).paint("skinDark")
        m.box(0.17, 0.42, 0.17).at(x, 0.22, 0).paint("clothGrey")
    body(m, "thatch", width=0.42, depth=0.26, belt="rope")
    m.box(0.45, 0.42, 0.29).at(0, HIP + 0.14, 0).paint("reedStem")
    m.box(0.45, 0.2, 0.29).at(0, HIP - 0.1, 0).paint("reedStem")
    m.box(0.1, 0.5, 0.02).at(0, HIP + 0.04, 0.142).paint("thatch")
    # The frame, and six rods that fan out over both shoulders.
    m.box(0.4, 0.5, 0.06).at(0, HIP + 0.04, -0.19).paint("bogWood")
    for i in range(6):
        lean = (i - 2.5) * 7
        m.box(0.045, 1.5, 0.045).tilt(z=-lean).at((i - 2.5) * 0.05, HIP + 0.02, -0.24).paint(
            ("woodPale", "reedStem", "fenWood")[i % 3]
        )
    hand = arm(m, -1, "reedStem", "skinDark", width=0.42, thick=0.13, forward=34, bend=62)
    with hand, m.group() as reed:
        m.cylinder(0.025, 0.9, 5).at(0, -0.4, 0).paint("woodPale")
    reed.at(0, -0.3, 0).tilt(x=10, z=78)
    arm(m, 1, "reedStem", "skinDark", width=0.42, thick=0.13, forward=40, bend=56)


@head_of("jory")
def jory_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.28, height=0.09)
    hair_cap(m, "hairDark", height=0.1, back=0.22)
    for x, z in ((-0.14, 0.1), (0.02, 0.14), (0.15, 0.04), (-0.05, -0.08)):
        m.box(0.13, 0.12, 0.13).turn(x * 200).at(x, 0.46, z).paint("hairDark")
    # A reed behind one ear, as others would keep a pencil.
    m.box(0.03, 0.03, 0.46).tilt(x=12).at(0.265, 0.34, 0).paint("reedStem")


# --- Linnet, mender of masks, by the kiln -------------------------------------------------------------


@townsperson("linnet")
def linnet(m, v):
    """Linnet Kilner, mask mender: a mustard dress, clay to the elbows, a cup of gold in one hand."""
    for x in (-0.115, 0.115):
        m.box(0.19, 0.1, 0.26).at(x, 0, 0.03).paint("door")
    m.lathe([(0.31, 0.08), (0.27, 0.42), (0.23, HIP + 0.04)], 8).paint("clothMustard")
    body(m, "clothMustard", width=0.46, depth=0.28)
    m.box(0.34, 0.5, 0.06).tilt(x=-6).at(0, 0.18, 0.29).paint("fenWood")
    m.box(0.38, 0.4, 0.04).at(0, HIP - 0.02, 0.16).paint("fenWood")
    for x, y in ((-0.1, 0.72), (0.06, 0.86), (0.12, 0.7)):
        m.box(0.09, 0.07, 0.02).at(x, y, 0.18).paint("canvas")
    hand = arm(m, -1, "clothMustard", "canvas", width=0.46, forward=34, bend=66)
    with hand, m.group() as cup:
        m.cylinder(0.08, 0.13, 7, top=0.1).paint("paintBlue")
        m.cylinder(0.08, 0.02, 7).at(0, 0.125, 0).paint("sunGold")
    cup.at(0, -0.36, 0.04).tilt(x=96)
    hand = arm(m, 1, "clothMustard", "canvas", width=0.46, forward=22, bend=80)
    with hand, m.group() as brush:
        m.cylinder(0.018, 0.34, 5).paint("woodPale")
        m.cone(0.03, 0.09, 5).at(0, 0.34, 0).paint("sunGold")
    brush.at(0, -0.32, 0).tilt(x=70)


@head_of("linnet")
def linnet_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.25)
    hair_cap(m, "hairDark", back=0.26)
    m.ball(0.14).at(0, 0.34, -0.26).paint("hairDark")
    for turn in (-24, 14, 40):
        m.box(0.025, 0.4, 0.025).tilt(z=turn).at(0, 0.38, -0.3).paint("woodPale")
    # A white mask pushed up on her head, looking at the sky. Its seams are gold.
    with m.group() as mask:
        m.lathe([(0.0, -0.22), (0.17, -0.07), (0.17, 0.11), (0.0, 0.23)], 7).scale(1, 1, 0.4).paint("paintWhite")
        for side in (-0.07, 0.07):
            m.box(0.07, 0.03, 0.03).at(side, 0.02, 0.07).paint("clothNavy")
        m.box(0.02, 0.3, 0.03).tilt(z=24).at(0.03, -0.14, 0.06).paint("sunGold")
    mask.at(0, 0.56, 0.1).tilt(x=-68)


# --- Wick, who lights the lamps of the Fen, nine years old ------------------------------------------------


@townsperson("wick")
def wick(m, v):
    """Wick, lamplighter: a red cloak and a pole twice as tall, its tip alight."""
    for side in (-1, 1):
        x = side * 0.1
        m.box(0.15, 0.2, 0.2).at(x, 0, 0.02).paint("post")
        m.box(0.13, 0.22, 0.13).at(x, 0.18, 0).paint("clothGrey")
    body(m, "clothGrey", width=0.4, depth=0.26, hip=PIP_HIP, height=PIP_TORSO)
    neck = PIP_HIP + PIP_TORSO
    # The cloak: round the shoulders and down the back.
    m.lathe([(0.35, 0.28), (0.31, 0.52), (0.24, neck)], 8).at(0, 0, -0.03).paint("canvasRed")
    m.box(0.12, 0.42, 0.06).at(0, 0.36, 0.27).paint("clothGrey")
    m.box(0.3, 0.09, 0.32).at(0, neck - 0.04, 0).paint("roofDark")
    arm(m, 1, "canvasRed", "skinMid", width=0.44, thick=0.12, neck=neck, out=8, upper=0.18, lower=0.24)
    hand = arm(m, -1, "canvasRed", "skinMid", width=0.44, thick=0.12, neck=neck, forward=30, bend=60, upper=0.18, lower=0.24)
    with hand, m.group() as pole:
        m.cylinder(0.024, 2.1, 5).at(0, -0.55, 0).paint("bogWood")
        m.box(0.04, 0.04, 0.16).at(0, 1.42, 0.06).paint("bogWood")
        m.lathe([(0.0, 0), (0.05, 0.04), (0.035, 0.1), (0.0, 0.17)], 5).at(0, 1.53, 0).paint("lantern").use("flame")
    pole.at(0, -0.24, 0).tilt(x=90)


@head_of("wick")
def wick_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.13, y=0.26)
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.03).at(x, 0.14, FRONT).paint("blush")
    m.box(0.34, 0.09, 0.05).at(0, 0.38, FRONT).paint("hairGinger")
    # A red hood with a point that falls over.
    m.box(HEAD + 0.08, 0.5, 0.12).at(0, 0.04, -0.2).paint("canvasRed")
    for side in (-1, 1):
        m.box(0.07, 0.48, 0.44).at(side * 0.255, 0.04, -0.02).paint("canvasRed")
    m.box(HEAD + 0.1, 0.1, 0.48).at(0, 0.48, -0.02).paint("canvasRed")
    m.loft([
        [(-0.18, 0.56, 0.12), (0.18, 0.56, 0.12), (0.18, 0.56, -0.22), (-0.18, 0.56, -0.22)],
        [(-0.08, 0.7, -0.16), (0.08, 0.7, -0.16), (0.08, 0.64, -0.3), (-0.08, 0.64, -0.3)],
        [(0, 0.54, -0.46)] * 4,
    ]).paint("canvasRed")


# --- Aunt Posset, at the one dry house --------------------------------------------------------------------


@townsperson("posset")
def posset(m, v):
    """Aunt Posset, cook: round, a plum shawl over a grey dress, and a very long spoon."""
    for x in (-0.12, 0.12):
        m.box(0.18, 0.09, 0.25).at(x, 0, 0.05).paint("hairDark")
    m.lathe([(0.4, 0.06), (0.38, 0.34), (0.33, 0.62), (0.3, 1.0), (0.16, 1.14)], 9).paint("clothGrey")
    m.box(0.38, 0.56, 0.08).tilt(x=-6).at(0, 0.14, 0.385).paint("paintWhite")
    m.lathe([(0.4, 0.74), (0.37, 0.98), (0.17, 1.18)], 9).paint("clothPurple")
    m.box(0.12, 0.34, 0.06).tilt(z=10).at(-0.05, 0.62, 0.38).paint("clothPurple")
    m.box(0.07, 0.07, 0.05).at(-0.03, 0.94, 0.38).paint("brass")
    arm(m, 1, "clothPurple", "skinLight", width=0.62, thick=0.15, neck=1.16, forward=24, bend=70)
    hand = arm(m, -1, "clothPurple", "skinLight", width=0.62, thick=0.15, neck=1.16, forward=30, bend=60)
    with hand, m.group() as spoon:
        m.cylinder(0.024, 1.4, 5).at(0, -0.5, 0).paint("woodPale")
        m.ball(0.1).scale(0.9, 1.2, 0.4).at(0, 0.88, 0).paint("woodPale")
    spoon.at(0, -0.3, 0).tilt(x=84)


@head_of("posset")
def posset_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26, height=0.06)
    for x in (-0.15, 0.15):
        m.box(0.1, 0.07, 0.03).at(x, 0.12, FRONT).paint("blush")
    m.box(0.18, 0.04, 0.03).at(0, 0.08, FRONT).paint("skinTan")
    hair_cap(m, "hairGrey", height=0.1, back=0.2)
    # One pair of glasses on her nose, and another she is looking for on her brow.
    for y, z in ((0.22, 0.015), (0.4, 0.04)):
        for x in (-0.11, 0.11):
            m.box(0.13, 0.11, 0.02).at(x, y - 0.03, FRONT + z).paint("brass")
            m.box(0.085, 0.065, 0.02).at(x, y - 0.008, FRONT + z + 0.006).paint("ice" if y > 0.3 else "eye")
    m.cylinder(0.27, 0.08, 9).at(0, 0.45, -0.02).paint("paintWhite")
    m.lathe([(0.24, 0.52), (0.27, 0.62), (0.16, 0.74), (0.0, 0.77)], 9).at(0, 0, -0.03).paint("paintWhite")


# --- The guild clerk, on her square between the statues --------------------------------------------------------


@townsperson("ida")
def ida(m, v):
    """Ida Fairlead, guild clerk: tall, a long slate-blue coat, a brass chain of office, a ledger under her arm."""
    legs(m, "clothGrey", "post", leg=0.17)
    body(m, "roofBlue", width=0.46, depth=0.29)
    # The coat to the calf, open at the front over a pale shirt.
    m.lathe([(0.34, 0.24), (0.29, 0.5), (0.25, 0.72)], 8).scale(1, 1, 0.76).paint("roofBlue")
    m.box(0.13, 0.42, 0.03).at(0, 0.8, 0.145).paint("paintWhite")
    for x in (-0.12, 0.12):
        m.box(0.11, 0.36, 0.04).tilt(z=8 if x > 0 else -8).at(x, 0.86, 0.15).paint("clothNavy")
    # The chain of office, link by link, and its plate.
    for x, y in ((-0.15, 1.08), (-0.1, 1.0), (0.1, 1.0), (0.15, 1.08)):
        m.box(0.06, 0.07, 0.04).at(x, y, 0.175).paint("brass")
    m.box(0.13, 0.13, 0.05).at(0, 0.88, 0.17).paint("sunGold")
    hand = arm(m, 1, "roofBlue", "skinLight", width=0.46, thick=0.14, forward=16, bend=78)
    with hand, m.group() as book:
        m.box(0.09, 0.36, 0.28).paint("canvasRed")
        m.box(0.06, 0.32, 0.03).at(0, 0.02, 0.14).paint("paintWhite")
    book.tilt(x=80).at(-0.04, -0.3, 0.1)
    arm(m, -1, "roofBlue", "skinLight", width=0.46, thick=0.14, out=6, bend=12)


@head_of("ida")
def ida_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26, height=0.08)
    hair_cap(m, "hairGrey", height=0.13, back=0.24)
    # The knot on top, with two pens through it.
    m.ball(0.13, 1).at(0, 0.5, -0.14).paint("hairGrey")
    for lean, color in ((58, "brass"), (-58, "paintRed")):
        m.box(0.045, 0.42, 0.045).tilt(z=lean).at(0.18 if lean > 0 else -0.18, 0.52, -0.14).paint(color)
    # Round glasses.
    for x in (-0.11, 0.11):
        for y, wide, tall in ((0.32, 0.13, 0.025), (0.17, 0.13, 0.025), (0.19, 0.0, 0.13)):
            if wide:
                m.box(wide, tall, 0.03).at(x, y, FRONT + 0.03).paint("brass")
            else:
                for side in (-0.075, 0.075):
                    m.box(0.025, tall, 0.03).at(x + side, y, FRONT + 0.03).paint("brass")
    m.box(0.07, 0.03, 0.03).at(0, 0.26, FRONT + 0.03).paint("brass")
    m.box(0.16, 0.035, 0.03).at(0, 0.09, FRONT).paint("blush")


# --- Enid, who keeps the altar under Tidelight Knoll (task 3.9) ----------------------------------------------


@townsperson("enid")
def enid(m, v):
    """Enid Tallow, altar keeper, on a stool: bent forward as if to hear better, candle ends at her belt."""
    for x in (-0.11, 0.11):
        m.box(0.16, 0.09, 0.24).at(x, 0, 0.4).paint("hairDark")
    # A stool, most of it under her skirts, which hang from the knee.
    m.cylinder(0.24, SEAT, 8).at(0, 0, -0.1).paint("crateDark")
    m.box(0.5, SEAT - 0.02, 0.16).at(0, 0.06, 0.34).paint("clothNavy")
    m.box(0.52, 0.18, 0.56).at(0, SEAT - 0.02, 0.12).paint("clothNavy")
    m.lathe([(0.3, 0.12), (0.29, SEAT)], 8).at(0, 0, -0.04).paint("clothNavy")
    with m.group() as seated:
        with m.group() as back:
            m.lathe([(0.32, 0), (0.29, 0.2), (0.24, 0.4), (0.12, 0.52)], 8).paint("clothMustard")
            m.lathe([(0.335, -0.03), (0.34, 0.03), (0.32, 0.06)], 8).paint("brass")
            m.box(0.12, 0.3, 0.05).tilt(z=8).at(0.02, -0.08, 0.28).paint("clothMustard")
            m.ball(0.04).at(0, 0.2, 0.3).paint("moonWhite")
        back.tilt(x=12).at(0, 0.68, -0.03)
        # The ends of candles that are still too good to throw away.
        for i, x in enumerate((-0.16, -0.05, 0.07, 0.17)):
            m.cylinder(0.035, 0.12 + 0.04 * (i % 2), 5).at(x, 0.62, 0.4).paint("ivoryLight")
            m.box(0.02, 0.05, 0.02).at(x, 0.74 + 0.04 * (i % 2), 0.4).paint("eye")
        # One hand behind an ear that hears it already, the other round a light.
        arm(m, 1, "clothMustard", "skinTan", width=0.5, thick=0.14, neck=1.14, forward=60, out=18, bend=110, upper=0.26, lower=0.26)
        hand = arm(m, -1, "clothMustard", "skinTan", width=0.5, thick=0.14, neck=1.14, forward=24, bend=62, upper=0.26, lower=0.26)
        with hand, m.group() as light:
            m.cylinder(0.11, 0.04, 7).paint("brass")
            m.cylinder(0.05, 0.16, 6).at(0, 0.04, 0).paint("ivoryLight")
            m.cone(0.05, 0.14, 5).at(0, 0.2, 0).paint("lantern").use("flame")
        light.at(0, -0.3, 0.06).tilt(x=86)
    seated.at(0, SEAT - HIP, 0)


@head_of("enid")
def enid_head(m, v):
    skull(m, "skinTan")
    # Shut, the better to listen.
    for x in (-0.11, 0.11):
        m.box(0.1, 0.035, 0.03).at(x, 0.23, FRONT).paint("eye")
        m.box(0.1, 0.03, 0.03).at(x, 0.32, FRONT).paint("hairGrey")
        m.box(0.07, 0.05, 0.03).at(x * 1.35, 0.13, FRONT).paint("blush")
    m.box(0.09, 0.1, 0.06).at(0, 0.15, FRONT + 0.01).paint("skinMid")
    m.box(0.14, 0.03, 0.03).at(0, 0.08, FRONT).paint("skinDark")
    for side in (-1, 1):
        m.box(0.09, 0.26, 0.08).at(side * 0.2, 0.18, FRONT - 0.02).paint("hairGrey")
        m.box(0.07, 0.48, 0.44).at(side * 0.26, 0.0, -0.05).paint("clothNavy")
    m.box(0.5, 0.52, 0.1).at(0, -0.02, -0.24).paint("clothNavy")
    m.lathe([(0.34, 0.44), (0.33, 0.52), (0.2, 0.64), (0.0, 0.68)], 8).at(0, 0, -0.03).paint("clothNavy")
    m.box(0.56, 0.05, 0.08).at(0, 0.45, 0.2).paint("clothMustard")


# --- Bryony, who keeps the times at the Whistling Arches ------------------------------------------


@townsperson("bryony")
def bryony(m, v):
    """Bryony Fetch, timekeeper: tall, a wind-coloured coat, a sand-glass in one hand, a scarf that never hangs."""
    legs(m, "hairDark", "trunk")
    body(m, "clothPurple", width=0.46, depth=0.28)
    # The coat's skirts, all blown to one side.
    for i, (x, turn) in enumerate(((-0.12, 6), (0.04, 12), (0.18, 20))):
        m.box(0.24, 0.5, 0.32).tilt(z=-turn).at(x + 0.05, 0.28, 0).paint("clothPurple" if i != 1 else "finViolet")
    for y in (0.72, 0.92, 1.1):
        m.box(0.05, 0.05, 0.03).at(-0.04, y, 0.15).paint("brass")
    hand = arm(m, -1, "clothPurple", "skinDark", width=0.46, forward=30, bend=72)
    with hand, m.group() as glass:
        for y in (-0.2, 0.16):
            m.box(0.2, 0.04, 0.2).at(0, y, 0).paint("trunk")
        m.cylinder(0.08, 0.17, 6, top=0.02).at(0, -0.16, 0).paint("sand")
        m.cylinder(0.02, 0.16, 6, top=0.08).at(0, 0.0, 0).paint("ice")
    glass.at(0, -0.36, 0).tilt(x=102)
    arm(m, 1, "clothPurple", "skinDark", width=0.46, forward=-6, out=12)
    # The scarf: once round the neck, and away downwind.
    m.box(0.36, 0.13, 0.34).at(0, 1.18, 0).paint("coralYellow")
    for i, (x, y, tip) in enumerate(((0.3, 1.2, -4), (0.56, 1.25, 8), (0.82, 1.24, -10), (1.06, 1.29, 12))):
        m.box(0.28, 0.12, 0.05).tilt(z=tip).at(x, y, -0.08).paint("coralYellow" if i % 2 == 0 else "canvasRed")


@head_of("bryony")
def bryony_head(m, v):
    skull(m, "skinDark")
    # She listens with her eyes shut.
    for x in (-0.11, 0.11):
        m.box(0.12, 0.035, 0.03).at(x, 0.24, FRONT).paint("eye")
        m.box(0.03, 0.05, 0.03).at(x + (0.05 if x > 0 else -0.05), 0.25, FRONT).paint("eye")
    m.box(0.14, 0.03, 0.03).at(0, 0.1, FRONT).paint("coralDark")
    # Short grey curls, blown the same way as everything else.
    for x, y, z, r in (
        (-0.16, 0.42, 0.04, 0.15), (0.02, 0.46, 0.06, 0.16), (0.18, 0.44, 0.02, 0.17), (0.28, 0.36, -0.08, 0.15),
        (-0.06, 0.4, -0.16, 0.18), (0.14, 0.36, -0.2, 0.18), (0.33, 0.44, 0.04, 0.1),
    ):
        m.ball(r).at(x, y - r, z).paint("hairGrey")
    # An ear trumpet, held on by a band, turned to the arches.
    m.cylinder(0.04, 0.2, 6, top=0.17).tilt(z=62).at(-0.24, 0.24, 0).paint("brass")
    m.box(0.5, 0.05, 0.08).at(0, 0.5, -0.02).paint("coralDark")


# --- Perpetua, who gardens on the Dawdler ----------------------------------------------------------


@townsperson("perpetua")
def perpetua(m, v):
    """Perpetua Loam, gardener: small and round, a moss-green pinafore, pockets full of seedlings, a watering can."""
    legs(m, "clothGreen", "coralRed", leg=0.2)
    m.lathe([(0.36, 0.22), (0.38, 0.5), (0.33, HIP + 0.1), (0.27, 1.0), (0.2, HIP + TORSO)], 9).paint("wallYellow")
    # The pinafore over it, with two pockets that things grow in.
    m.box(0.5, 0.66, 0.06).tilt(x=-3).at(0, 0.3, 0.33).paint("fenMoss")
    m.box(0.3, 0.26, 0.05).at(0, 0.94, 0.25).paint("fenMoss")
    for x, leaf in ((-0.13, "leavesLight"), (0.13, "palmLeaf")):
        m.box(0.18, 0.16, 0.05).at(x, 0.52, 0.375).paint("fenMossSun")
        for i in (-1, 0, 1):
            m.box(0.04, 0.16, 0.03).tilt(z=i * 22).at(x + i * 0.04, 0.66, 0.38).paint(leaf)
    m.box(0.05, 0.06, 0.03).at(0.15, 0.82, 0.38).paint("coralPink")
    hand = arm(m, -1, "wallYellow", "skinLight", width=0.58, thick=0.17, forward=28, bend=56)
    with hand, m.group() as can:
        m.cylinder(0.15, 0.24, 8, top=0.13).at(0, -0.36, 0).paint("bronze")
        m.box(0.05, 0.05, 0.34).tilt(x=-30).at(0, -0.24, 0.2).paint("bronze")
        m.cylinder(0.08, 0.05, 6).tilt(x=60).at(0, -0.08, 0.36).paint("brass")
        m.box(0.04, 0.2, 0.04).at(0, -0.14, -0.1).paint("bronzeDark")
        m.box(0.04, 0.04, 0.2).at(0, 0.02, -0.02).paint("bronzeDark")
    can.at(0, -0.3, 0).tilt(x=84)
    arm(m, 1, "wallYellow", "skinLight", width=0.58, thick=0.17, out=14, bend=10)


@head_of("perpetua")
def perpetua_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26, height=0.08)
    hair_cap(m, "paintWhite", back=0.3)
    for x in (-0.15, 0.15):
        m.box(0.1, 0.07, 0.03).at(x, 0.13, FRONT).paint("blush")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("skinTan")
    # A straw hat as wide as a cartwheel, that somebody has moved into: a snail, and a daisy it is saving.
    m.cylinder(0.5, 0.05, 11, top=0.46).at(0, 0.44, 0).paint("thatch")
    m.cylinder(0.27, 0.18, 9, top=0.2).at(0, 0.48, 0).paint("rope")
    m.lathe([(0.285, 0.49), (0.275, 0.55)], 9).paint("coralRed")
    m.ball(0.09).scale(0.8, 1, 1.1).at(0.3, 0.5, 0.18).paint("coralLavender")
    m.box(0.07, 0.05, 0.24).at(0.3, 0.485, 0.24).paint("skinMid")
    m.box(0.02, 0.08, 0.02).at(0.3, 0.52, 0.34).paint("skinMid")
    m.box(0.03, 0.14, 0.03).at(-0.22, 0.5, 0.24).paint("leaves")
    m.ball(0.06).at(-0.22, 0.62, 0.24).paint("paintWhite")
    m.box(0.05, 0.05, 0.05).at(-0.22, 0.66, 0.29).paint("coralYellow")

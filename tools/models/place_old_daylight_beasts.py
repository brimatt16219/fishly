"""
The twelve great beasts of Old Daylight (task 5.69.2), in the parts that the page
puts together and moves (`apps/client/src/daylight/bodies.ts` has where each part
hangs). Seven kinds, some of them in two or three looks. All at size 1: how large
each of the twelve is stands in `packages/content/src/daylight.ts`.

Every part looks along +z. A body stands on the ground at y = 0. A thigh and a
shin hang down from their upper joint. A link of a neck or a tail is 1 m long, from
z = 0 on, and the page makes it longer and thinner. On top of a head that players
stand on, y = 0 is what they stand on. A wing reaches out along +x and is turned
over for the left side.
"""

import math

from kit import model
from near_kit import ring

GROUP = "islet-old-daylight-beasts"

# Back, its darker patches, belly, and what is bright on it, for each look of each kind.
LOOKS = {
    "longneck": (
        ("stormSlateLight", "stormSlate", "ivoryShade", "ruinMoss"),
        ("rustStone", "rustStoneDark", "rustStoneTop", "blackSandLight"),
        ("dawnTrunkTop", "dawnTrunk", "woodPale", "boneOld"),
    ),
    "crested": (("mossBlue", "mossBlueDark", "shoreLeaf", "mapleOrange"),),
    "plated": (("fenWood", "peat", "boneOldShade", "mothCinder"),),
    "sailed": (("gardenWall", "foundryBrickDark", "furShade", "clothTeal"),),
    "horned": (
        ("ashWarm", "ashDark", "ivoryDark", "canvasRed"),
        ("bluffRockDark", "peat", "boneOld", "roofBlue"),
    ),
    "armoured": (
        ("boneOldDark", "peat", "boneOldShade", "boneOld"),
        ("stormSlate", "stormSlateDark", "stormSlateTop", "ivoryCool"),
    ),
    "flyer": (
        ("ivoryShade", "foundryBrickDark", "ivoryLight", "canvasRed"),
        ("slateViolet", "stormSlateDark", "ivoryCool", "clothMustard"),
    ),
}


def beast(kind, part, sits="joint", each=1):
    looks = LOOKS[kind]
    return model("beast-" + kind + "-" + part, GROUP, variants=len(looks) * each, sits=sits)


def barrel(m, rows, back, belly, sides=10, low=0.42):
    """A body as a skin over rows of (z, middle y, half width, half height), flat on top, with its belly in another colour."""
    skin, under = [], []
    for z, y, w, h in rows:
        skin.append([(w * x, y + h * min(up, 0.84), z) for x, up in ring(1, sides, math.tau / sides / 2)])
        under.append([(w * 0.94 * x, y + h * min(up, -low) * 1.05, z) for x, up in ring(1, sides, math.tau / sides / 2)])
    m.loft(skin).paint(back)
    m.loft(under).paint(belly)


def spots(m, rows, colour, count, size, high=0.55):
    """Darker patches on both flanks."""
    for i in range(count):
        z, y, w, h = rows[1 + i % (len(rows) - 2)]
        up = m.between(0.05, high)
        for s in (-1, 1):
            x = math.sqrt(max(0.1, 1 - up * up)) * w * 0.95
            m.ball(size * m.between(0.7, 1.2), 1).scale(0.22, 0.8, 1.2).tilt(z=s * up * 50).at(s * x, y + h * up, z + m.between(-0.6, 0.6)).paint(colour)


def toes(m, wide, long, y, colour, count=3):
    for i in range(count):
        x = (i - (count - 1) / 2) * wide * 0.62
        m.box(wide * 0.5, 0.24, long).at(x, y, long * 0.3).paint(colour)


def leg(kind, thigh, shin, thick, claws="ivoryDark"):
    """The two halves of a leg: thigh and shin long, and as thick."""

    @beast(kind, "thigh")
    def upper(m, v):
        back, dark, _, _ = LOOKS[kind][v]
        r = thick
        m.loft([[(x * r * k, y, z * r * k * 1.15) for x, z in ring(1, 8)] for y, k in ((r * 0.7, 0.55), (r * 0.1, 1.12), (-thigh * 0.6, 0.92), (-thigh - r * 0.24, 0.66))]).paint(back)
        for s in (-1, 1):
            m.ball(r * 0.6, 1).scale(0.3, 1, 1).at(s * r * 0.95, -thigh * 0.2, 0).paint(dark)

    @beast(kind, "shin")
    def lower(m, v):
        back, dark, _, _ = LOOKS[kind][v]
        r = thick * 0.74
        m.loft([[(x * r * k, y, z * r * k) for x, z in ring(1, 8)] for y, k in ((r * 0.4, 0.75), (-shin * 0.45, 0.8), (-shin * 0.82, 0.94), (-shin, 1.24))]).paint(back)
        m.loft([[(x * r * k, y, z * r * k) for x, z in ring(1, 8)] for y, k in ((-shin * 0.8, 1.02), (-shin, 1.32))]).paint(dark)
        toes(m, r * 1.1, r * 1.3, -shin, claws)


def link(kind, frill=None):
    """One link of a neck or a tail, 1 m long and 1 m thick, its underside pale."""

    @beast(kind, "link")
    def one(m, v):
        back, dark, belly, bright = LOOKS[kind][v]
        rows = [(-0.12, 0.42), (0.1, 0.5), (0.9, 0.5), (1.12, 0.42)]
        m.loft([[(x * r, y * r, z) for x, y in ring(1, 9, 0.35)] for z, r in rows]).paint(back)
        m.loft([[(x * r * 0.9, min(y, -0.34) * r * 1.05, z) for x, y in ring(1, 9, 0.35)] for z, r in rows]).paint(belly)
        m.box(0.62, 0.05, 0.3).at(0, 0.45, 0.35).paint(dark)
        if frill:
            frill(m, bright, dark)


def eye(m, x, y, z, size=0.34):
    """Large, dark and calm, with one light in it."""
    for s in (-1, 1):
        m.ball(size, 1).scale(0.4, 1, 1).at(s * x, y, z).paint("eye")
        m.box(0.05, size * 0.42, size * 0.42).at(s * (x + size * 0.36), y + size * 0.3, z + size * 0.24).paint("lampPaper")
        m.box(0.14, size * 0.4, size * 2.4).at(s * (x + 0.02), y + size * 0.8, z).paint("ivoryShade")


# --- The long necks ---------------------------------------------------------------------


LONG = [(-4.5, 4.3, 0.7, 0.7), (-3.5, 3.95, 1.6, 1.35), (-1.6, 3.7, 2.0, 1.75), (0.6, 3.75, 2.0, 1.85), (2.6, 3.95, 1.7, 1.6), (4.0, 4.4, 1.05, 1.1), (4.7, 4.7, 0.7, 0.7)]


@beast("longneck", "body")
def longneck_body(m, v):
    back, dark, belly, bright = LOOKS["longneck"][v]
    barrel(m, LONG, back, belly, 12)
    spots(m, LONG, dark, 7, 0.6)
    for i in range(9):
        z = -3.6 + i * 0.9
        y = 5.18 + 0.2 * math.cos((z - 0.6) * 0.5)
        if v == 0:
            # The oldest has a garden along its back.
            m.ball(m.between(0.5, 0.85), 1).scale(1.3, 0.35, 1).at(m.between(-0.7, 0.7), y - 0.02, z).use("leaves").paint(("ruinMoss", "ruinMossTop", "fenMoss")[i % 3])
            if i % 3 == 0:
                for k in range(3):
                    m.box(0.12, 0.05, 0.7).turn(k * 120).tilt(x=-34).at(0.5, y + 0.1, z).use("leaves").paint("dawnFrond")
        elif v == 1:
            m.box(0.5 + (i % 2) * 0.3, 0.12, 0.42).at(0, y - 0.02, z).paint(bright)
        else:
            m.cone(0.2, 0.5, 4).at(0, y - 0.05, z).paint(bright)


@beast("longneck", "head")
def longneck_head(m, v):
    """Broad and flat on top: four stand on it. y = 0 is where they stand."""
    back, dark, belly, bright = LOOKS["longneck"][v]
    top = lambda z, w, low: [(-w, -0.02, z), (w, -0.02, z), (w * 1.12, -0.4, z), (w * 0.9, low, z), (-w * 0.9, low, z), (-w * 1.12, -0.4, z)]
    m.loft([top(-1.9, 0.7, -1.0), top(-1.2, 1.25, -1.5), top(0.5, 1.4, -1.5), top(1.5, 1.05, -1.25), top(2.0, 0.7, -0.9)]).paint(back)
    m.loft([[(-0.9, -1.25, -1.3), (0.9, -1.25, -1.3), (0.8, -1.66, -1.3), (-0.8, -1.66, -1.3)], [(-1.2, -1.2, 0.5), (1.2, -1.2, 0.5), (1.05, -1.7, 0.5), (-1.05, -1.7, 0.5)], [(-0.7, -0.8, 2.0), (0.7, -0.8, 2.0), (0.6, -1.1, 1.95), (-0.6, -1.1, 1.95)]]).paint(belly)
    m.box(1.5, 0.03, 2.0).at(0, -0.02, -0.2).paint(dark)
    for s in (-1, 1):
        m.box(0.2, 0.1, 0.24).at(s * 0.34, -0.06, 1.74).paint(dark)
        m.ball(0.3, 1).scale(0.6, 1, 1).at(s * 1.2, -0.5, -1.3).paint(dark)
    eye(m, 1.34, -0.62, 0.35, 0.34)
    if v == 0:
        for x, z in ((-0.9, -1.3), (0.7, -1.5)):
            m.ball(0.3, 1).scale(1.4, 0.4, 1).at(x, 0, z).use("leaves").paint("ruinMoss")


link("longneck")
leg("longneck", 1.75, 1.7, 0.72)


# --- The crested one ----------------------------------------------------------------------

CREST = [(-3.0, 3.0, 0.5, 0.5), (-2.0, 2.75, 1.1, 1.05), (-0.4, 2.65, 1.32, 1.3), (1.2, 2.75, 1.15, 1.15), (2.4, 3.05, 0.75, 0.8), (3.0, 3.3, 0.5, 0.5)]


@beast("crested", "body")
def crested_body(m, v):
    back, dark, belly, bright = LOOKS["crested"][v]
    barrel(m, CREST, back, belly, 11)
    for i in range(6):
        z = -2.3 + i * 0.85
        for s in (-1, 1):
            m.box(0.08, 0.95, 0.34).tilt(z=s * 40).at(s * (1.02 - abs(z) * 0.09), 2.95, z).paint(dark)
    for i in range(7):
        m.box(0.1, 0.3, 0.4).at(0, 3.66 + 0.1 * math.cos(i - 3), -2.4 + i * 0.76).paint(bright)


@beast("crested", "head")
def crested_head(m, v):
    back, dark, belly, bright = LOOKS["crested"][v]
    row = lambda z, w, low: [(-w, 0, z), (w, 0, z), (w * 1.05, -0.4, z), (w * 0.8, low, z), (-w * 0.8, low, z), (-w * 1.05, -0.4, z)]
    m.loft([row(-1.5, 0.6, -0.9), row(-0.8, 1.0, -1.2), row(0.6, 1.05, -1.1), row(1.4, 0.8, -0.85)]).paint(back)
    # A bill as broad as a spade.
    m.loft([[(-0.8, -0.3, 1.2), (0.8, -0.3, 1.2), (0.8, -0.95, 1.2), (-0.8, -0.95, 1.2)], [(-1.0, -0.5, 2.2), (1.0, -0.5, 2.2), (1.0, -0.8, 2.2), (-1.0, -0.8, 2.2)]]).paint(belly)
    # A crest that goes back over its neck like a rudder: it hums when it breathes.
    m.loft([[(-0.2, 0.0, 0.5), (0.2, 0.0, 0.5), (0.2, -0.3, 0.5), (-0.2, -0.3, 0.5)], [(-0.22, 0.6, -1.5), (0.22, 0.6, -1.5), (0.22, -0.1, -1.3), (-0.22, -0.1, -1.3)], [(-0.12, 1.5, -3.2), (0.12, 1.5, -3.2), (0.12, 1.1, -3.1), (-0.12, 1.1, -3.1)]]).paint(bright)
    m.box(0.5, 0.1, 0.4).tilt(x=22).at(0, 0.62, -1.7).paint(dark)
    eye(m, 1.02, -0.45, 0.1, 0.28)


link("crested", lambda m, bright, dark: m.box(0.1, 0.2, 0.5).at(0, 0.46, 0.25).paint(bright))
leg("crested", 1.3, 1.3, 0.48)


# --- The plated one -------------------------------------------------------------------------

PLATED = [(-3.5, 1.9, 0.5, 0.5), (-2.4, 2.1, 1.25, 1.1), (-0.8, 2.25, 1.5, 1.45), (0.8, 2.1, 1.45, 1.3), (2.4, 1.9, 1.05, 0.95), (3.4, 2.0, 0.6, 0.6)]


@beast("plated", "body")
def plated_body(m, v):
    back, dark, belly, bright = LOOKS["plated"][v]
    barrel(m, PLATED, back, belly, 11)
    spots(m, PLATED, dark, 5, 0.42, 0.4)
    # Two rows of slates, none across from another, and warm where the light shines through.
    for i in range(9):
        z = -3.0 + i * 0.74
        k = 1 - abs(i - 3.8) / 6.2
        s = 1 if i % 2 else -1
        y = 2.2 + 1.3 * math.cos((z + 0.6) * 0.36)
        w, h = 0.75 * k + 0.12, 1.7 * k
        plate = lambda t: [(t, 0, -w * 0.7), (t, h * 0.5, -w), (t, h, 0), (t, h * 0.5, w), (t, 0, w * 0.7)]
        with m.group() as one:
            m.loft([plate(-0.08), plate(0.08)]).paint(bright)
            inner = lambda t: [(t, 0, -w * 0.42), (t, h * 0.46, -w * 0.62), (t, h * 0.7, 0), (t, h * 0.46, w * 0.62), (t, 0, w * 0.42)]
            m.loft([inner(-0.11), inner(0.11)]).paint("dawnRustDark")
        one.tilt(z=-s * 12).at(s * 0.36, y - 0.1, z)


@beast("plated", "head")
def plated_head(m, v):
    back, dark, belly, bright = LOOKS["plated"][v]
    row = lambda z, w, low: [(-w, 0, z), (w, 0, z), (w * 1.06, -0.4, z), (w * 0.8, low, z), (-w * 0.8, low, z), (-w * 1.06, -0.4, z)]
    m.loft([row(-1.5, 0.7, -0.9), row(-0.9, 1.05, -1.1), row(0.5, 1.05, -1.0), row(1.5, 0.66, -0.75)]).paint(back)
    m.loft([[(-0.6, -0.12, 1.4), (0.6, -0.12, 1.4), (0.55, -0.8, 1.4), (-0.55, -0.8, 1.4)], [(-0.34, -0.34, 2.1), (0.34, -0.34, 2.1), (0.3, -0.78, 2.05), (-0.3, -0.78, 2.05)]]).paint(belly)
    m.box(1.5, 0.03, 1.8).at(0, -0.01, -0.3).paint(dark)
    for s in (-1, 1):
        for i in range(3):
            m.box(0.12, 0.34, 0.4).tilt(z=-s * 34).at(s * 1.02, -0.16, -1.2 + i * 0.52).paint(bright)
    eye(m, 1.0, -0.48, 0.5, 0.26)


link("plated", lambda m, bright, dark: [m.cone(0.13, 0.4, 4).tilt(z=s * 24).at(s * 0.2, 0.36, 0.5).paint(bright) for s in (-1, 1)])
leg("plated", 0.85, 0.85, 0.5)


# --- The one with a sail ----------------------------------------------------------------------

SAILED = [(-3.5, 1.7, 0.45, 0.45), (-2.4, 1.75, 1.1, 0.95), (-0.6, 1.8, 1.3, 1.15), (1.2, 1.8, 1.22, 1.1), (2.6, 1.85, 0.9, 0.85), (3.4, 1.95, 0.6, 0.6)]


@beast("sailed", "body")
def sailed_body(m, v):
    back, dark, belly, bright = LOOKS["sailed"][v]
    barrel(m, SAILED, back, belly, 10)
    spots(m, SAILED, dark, 6, 0.36, 0.3)
    count = 11
    at = [(-2.9 + i * 0.56, 0.35 + 2.7 * math.sin((i + 0.6) / (count + 0.2) * math.pi) ** 0.8) for i in range(count)]
    base = lambda z: 2.0 + 0.75 * math.cos((z - 0.2) * 0.42)
    for i, ((z0, h0), (z1, h1)) in enumerate(zip(at, at[1:])):
        # The skin of it hangs a little lower between its spars.
        half = (h0 + h1) / 2 * 0.9
        panel = lambda x: [(x, base(z0), z0), (x, base(z0) + h0, z0), (x, base((z0 + z1) / 2) + half, (z0 + z1) / 2), (x, base(z1) + h1, z1), (x, base(z1), z1)]
        m.loft([panel(-0.05), panel(0.05)]).paint((bright, "poolTurquoise")[i % 3 == 1])
    for z, h in at:
        m.box(0.13, h + 0.24, 0.1).at(0, base(z) - 0.05, z).paint(dark)


@beast("sailed", "head")
def sailed_head(m, v):
    back, dark, belly, bright = LOOKS["sailed"][v]
    row = lambda z, w, low: [(-w, 0, z), (w, 0, z), (w * 1.05, -0.45, z), (w * 0.8, low, z), (-w * 0.8, low, z), (-w * 1.05, -0.45, z)]
    m.loft([row(-1.5, 0.7, -0.9), row(-0.8, 1.06, -1.15), row(0.7, 1.05, -1.1), row(1.7, 0.72, -0.85), row(2.2, 0.5, -0.65)]).paint(back)
    m.loft([[(-0.8, -0.95, -1.0), (0.8, -0.95, -1.0), (0.7, -1.3, -1.0), (-0.7, -1.3, -1.0)], [(-0.55, -0.62, 2.1), (0.55, -0.62, 2.1), (0.45, -0.94, 2.0), (-0.45, -0.94, 2.0)]]).paint(belly)
    for i in range(3):
        m.box(1.6 - i * 0.2, 0.03, 0.26).at(0, -0.01, -1.0 + i * 0.75).paint(dark)
    eye(m, 1.02, -0.4, 0.5, 0.26)


link("sailed", lambda m, bright, dark: m.box(0.08, 0.36, 0.7).at(0, 0.4, 0.15).paint(bright))
leg("sailed", 0.72, 0.72, 0.44)


# --- The ones with a shield ---------------------------------------------------------------------

HORNED = [(-3.4, 2.4, 0.6, 0.6), (-2.5, 2.35, 1.4, 1.25), (-0.9, 2.3, 1.68, 1.45), (0.9, 2.3, 1.66, 1.45), (2.4, 2.35, 1.35, 1.2), (3.3, 2.35, 0.9, 0.9)]


@beast("horned", "body")
def horned_body(m, v):
    back, dark, belly, bright = LOOKS["horned"][v]
    barrel(m, HORNED, back, belly, 11)
    spots(m, HORNED, dark, 6, 0.5, 0.35)
    # Its back is as broad and as flat as a table, and worn to the shape of whoever sat there.
    m.box(2.5, 0.1, 4.2).at(0, 3.42, 0.4).paint(dark)
    m.box(2.1, 0.04, 3.7).at(0, 3.5, 0.4).paint(back)
    for i in range(4):
        for s in (-1, 1):
            m.ball(0.2, 1).scale(1, 0.6, 1).at(s * 1.42, 3.1, -1.4 + i * 1.1).paint(bright if i % 2 else dark)


@beast("horned", "head")
def horned_head(m, v):
    """Its pivot is where the neck meets the shield."""
    back, dark, belly, bright = LOOKS["horned"][v]
    wide, high = (2.05, 1.9) if v == 0 else (1.8, 2.2)
    shield = lambda z, k: [(x * wide * k, 0.35 + y * high * k * (1 if y > 0 else 0.55), z + (y > 0) * -0.35 * y) for x, y in ring(1, 12, math.tau / 24)]
    m.loft([shield(-0.12, 0.96), shield(0.1, 1)]).paint(dark)
    m.loft([shield(0.1, 0.86), shield(0.2, 0.84)]).paint(bright)
    m.loft([shield(0.18, 0.5), shield(0.32, 0.46)]).paint(back)
    for i in range(9):
        a = math.radians(-8 + i * 196 / 8)
        m.cone(0.2, 0.46, 4).tilt(z=math.degrees(a) - 90).at(math.cos(a) * wide * 0.98, 0.35 + math.sin(a) * high * 0.98, -0.3 * max(0, math.sin(a))).paint(belly)
    row = lambda z, w, up, low: [(-w * 0.7, up, z), (w * 0.7, up, z), (w, (up + low) / 2, z), (w * 0.7, low, z), (-w * 0.7, low, z), (-w, (up + low) / 2, z)]
    m.loft([row(0.1, 0.95, 0.85, -0.8), row(0.9, 0.9, 0.7, -0.8), row(1.7, 0.55, 0.3, -0.75), row(2.3, 0.24, -0.1, -0.7)]).paint(back)
    m.loft([row(1.9, 0.44, 0.2, -0.75), row(2.42, 0.2, -0.2, -0.9)]).paint(belly)
    for s in (-1, 1):
        m.cone(0.2, 1.8 if v == 0 else 1.2, 6).tilt(x=52, z=-s * 10).at(s * 0.52, 0.75, 0.75).paint("ivoryLight")
    m.cone(0.2, 0.6 if v == 0 else 1.0, 5).tilt(x=26).at(0, 0.3, 1.75).paint("ivoryLight")
    eye(m, 0.88, 0.15, 0.85, 0.24)


link("horned")
leg("horned", 1.1, 1.1, 0.56)


# --- The ones in armour ----------------------------------------------------------------------------

ARMOURED = [(-3.7, 1.5, 0.6, 0.5), (-2.8, 1.6, 1.6, 0.95), (-1.0, 1.65, 2.15, 1.3), (1.0, 1.65, 2.15, 1.3), (2.6, 1.6, 1.6, 1.0), (3.5, 1.55, 0.9, 0.7)]


@beast("armoured", "body")
def armoured_body(m, v):
    """A courtyard on four feet: rows of slabs and a row of studs along each side."""
    back, dark, belly, bright = LOOKS["armoured"][v]
    barrel(m, ARMOURED, dark, belly, 12)
    for i in range(6):
        z = -2.75 + i * 1.1
        k = 1 - abs(i - 2.5) * 0.11
        m.box(3.0 * k, 0.2, 0.98).at(0, 2.62, z).paint((back, belly)[i % 2] if v == 1 else back)
        for s in (-1, 1):
            m.box(0.9, 0.2, 0.94).tilt(z=-s * 42).at(s * 1.82 * k, 2.32, z).paint(back)
            m.cone(0.3, 0.8, 5).tilt(z=-s * 88).at(s * 2.0 * k, 1.75, z).paint(bright)
            m.cone(0.16, 0.26, 5).at(s * 1.3 * k, 2.78, z).paint(bright)


@beast("armoured", "head")
def armoured_head(m, v):
    back, dark, belly, bright = LOOKS["armoured"][v]
    row = lambda z, w, up, low: [(-w * 0.8, up, z), (w * 0.8, up, z), (w, (up + low) / 2, z), (w * 0.8, low, z), (-w * 0.8, low, z), (-w, (up + low) / 2, z)]
    m.loft([row(-0.2, 0.7, 0.45, -0.5), row(0.4, 1.0, 0.6, -0.6), row(1.2, 0.95, 0.45, -0.6), row(1.8, 0.62, 0.15, -0.5)]).paint(dark)
    m.box(1.5, 0.16, 1.3).tilt(x=8).at(0, 0.5, 0.6).paint(back)
    m.box(1.0, 0.24, 0.3).at(0, -0.3, 1.72).paint(belly)
    for s in (-1, 1):
        m.cone(0.22, 0.6, 4).tilt(z=-s * 66, x=-20).at(s * 0.86, 0.36, 0.2).paint(bright)
    eye(m, 0.94, 0.1, 0.95, 0.22)


@beast("armoured", "club")
def armoured_club(m, v):
    """The end of its tail. It has never been seen to use it."""
    back, dark, belly, bright = LOOKS["armoured"][v]
    m.rock(0.55, 0.1).scale(1.4, 0.7, 1.1).at(0, 0, 0.3).paint(back)
    for s in (-1, 1):
        m.rock(0.36, 0.1).at(s * 0.56, 0, 0.3).paint(belly)


link("armoured", lambda m, bright, dark: m.box(0.8, 0.12, 0.44).at(0, 0.42, 0.3).paint(dark))
leg("armoured", 0.75, 0.75, 0.52)


# --- The flyers ----------------------------------------------------------------------------------------

FLYER = [(-1.7, 1.75, 0.3, 0.3), (-1.0, 1.75, 0.8, 0.62), (0.0, 1.75, 1.05, 0.68), (0.9, 1.8, 0.85, 0.62), (1.6, 1.9, 0.45, 0.42)]


@beast("flyer", "body")
def flyer_body(m, v):
    back, dark, belly, bright = LOOKS["flyer"][v]
    barrel(m, FLYER, back, belly, 10)
    m.box(1.6, 0.06, 2.0).at(0, 2.27, -0.2).paint(dark)
    m.box(1.3, 0.04, 1.7).at(0, 2.31, -0.2).paint(back)
    for i in range(3):
        m.box(0.5 - i * 0.1, 0.08, 0.7).at(0, 1.72, -1.9 - i * 0.46).paint((dark, bright, dark)[i])


@beast("flyer", "head")
def flyer_head(m, v):
    """A beak as long as a boat and a crest that says which way the wind is. Its pivot is the back of the skull."""
    back, dark, belly, bright = LOOKS["flyer"][v]
    row = lambda z, w, up, low: [(-w * 0.6, up, z), (w * 0.6, up, z), (w, (up + low) / 2, z), (w * 0.6, low, z), (-w * 0.6, low, z), (-w, (up + low) / 2, z)]
    m.loft([row(-0.2, 0.26, 0.26, -0.26), row(0.3, 0.42, 0.42, -0.36), row(0.9, 0.34, 0.3, -0.34)]).paint(back)
    m.loft([row(0.8, 0.28, 0.24, -0.02), row(3.0, 0.06, 0.02, -0.06)]).paint(belly)
    m.loft([row(0.8, 0.26, -0.06, -0.32), row(2.8, 0.05, -0.1, -0.18)]).paint("ivoryDark")
    m.loft([[(-0.08, 0.3, 0.6), (0.08, 0.3, 0.6), (0.08, 0.1, 0.3), (-0.08, 0.1, 0.3)], [(-0.07, 1.2 if v == 0 else 0.8, -1.4 if v == 0 else -1.9), (0.07, 1.2 if v == 0 else 0.8, -1.4 if v == 0 else -1.9), (0.07, 0.6, -1.2), (-0.07, 0.6, -1.2)]]).paint(bright)
    eye(m, 0.38, 0.12, 0.5, 0.15)


def sail(m, corners, colour, y=0.0, thick=0.05):
    m.loft([[(x, y, z) for x, z in corners], [(x, y - thick, z) for x, z in corners]]).paint(colour)


@beast("flyer", "arm")
def flyer_arm(m, v):
    """The inner half of a wing, from the shoulder out along +x for 2.7 m."""
    back, dark, belly, bright = LOOKS["flyer"][v]
    m.loft([[(0, y * 0.22, z * 0.26) for y, z in ring(1, 6)], [(2.75, y * 0.16, z * 0.18) for y, z in ring(1, 6)]]).paint(back)
    sail(m, [(0, 0.05), (2.75, 0.05), (2.75, -1.5), (1.4, -1.75), (0, -1.5)], dark)
    sail(m, [(0.3, -0.2), (2.75, -0.2), (2.75, -1.1), (1.4, -1.3), (0.3, -1.1)], bright, 0.02)
    sail(m, [(0, 0.05), (2.75, 0.05), (2.75, -1.45), (1.4, -1.7), (0, -1.45)], belly, -0.06, 0.02)


@beast("flyer", "hand")
def flyer_hand(m, v):
    """The outer half, 3.2 m to its tip, with three claws at the joint."""
    back, dark, belly, bright = LOOKS["flyer"][v]
    m.loft([[(0, y * 0.17, z * 0.19) for y, z in ring(1, 6)], [(3.2, y * 0.05, -0.7 + z * 0.06) for y, z in ring(1, 6)]]).paint(back)
    sail(m, [(0, 0.03), (3.2, -0.68), (2.2, -1.0), (1.1, -1.4), (0, -1.5)], dark)
    sail(m, [(0, -0.3), (2.1, -0.66), (1.3, -1.0), (0, -1.1)], bright, 0.02)
    sail(m, [(0, 0.03), (3.1, -0.66), (2.1, -0.98), (1.05, -1.35), (0, -1.45)], belly, -0.06, 0.02)
    for i in range(3):
        m.cone(0.06, 0.34, 4).tilt(x=80 + i * 12).at(0.06 + i * 0.13, 0, 0.12).paint("ivoryDark")


link("flyer")
leg("flyer", 0.62, 0.62, 0.2, "foundryBrickDark")

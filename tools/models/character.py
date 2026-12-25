"""
Parts a character wears on the head, neck, hands and back, and their faces and
hair. Tops, trousers and shoes are in clothes.py. The game hangs all of them
on the character's joints and colours them from the player's look.

Each is named `<part>-<style>` after the look catalogue in
packages/content/src/looks.ts, and `sits="joint"`: its origin is the joint
it hangs from, not the ground.

- Faces, hair, beards, hats, glasses and earrings hang from the neck. The head is a box 0.46 wide,
  0.42 deep, from 0.02 to 0.48 high, facing +z.
- Scarves and necklaces (`neck`) hang from the waist as a top does: the neck
  is y = 0.6, the chest z = 0.17. Gloves (`hands`) hang from the elbow, and
  the hand is y = -0.3 to -0.2. Left and right share one.
- Back items hang from the back of the body: z = 0 is the back's surface,
  the body is behind (+z), and y = 0 is the waist.

Surfaces painted with `.use("tint")` take the colour the player chose for the
part and `trim` its second colour, `skin` and `hair` take those colours, and
`crown` is hair that is hidden under a hat, unless the hat's row in the
catalogue says `showsHair`. A face's `tint` is the eyes. The paint given to those is only for Blender and
the gallery.
"""

import math

from kit import model

TOP = 0.48
FRONT = 0.21
BACK = -0.21
EYE_Y = 0.27


def eyes(m, width=0.09, height=0.1, y=EYE_Y, apart=0.11):
    for x in (-apart, apart):
        m.box(width, height, 0.03).at(x, y - height / 2, FRONT).paint("eye").use("tint")


def face(name):
    return model("face-" + name, "character", sits="joint")


@face("calm")
def face_calm(m, v):
    eyes(m)


@face("bright")
def face_bright(m, v):
    eyes(m, height=0.14, y=0.28)
    for x in (-0.15, 0.15):
        m.box(0.09, 0.05, 0.03).at(x, 0.15, FRONT).paint("blush")


@face("sleepy")
def face_sleepy(m, v):
    eyes(m, width=0.12, height=0.04, y=0.25)


@face("stern")
def face_stern(m, v):
    eyes(m, y=0.26)
    for side in (-1, 1):
        m.box(0.15, 0.045, 0.03).tilt(z=side * 12).at(side * 0.11, 0.33, FRONT + 0.005).paint(
            "trunk"
        ).use("hair")


@face("grin")
def face_grin(m, v):
    eyes(m)
    m.box(0.18, 0.04, 0.03).at(0, 0.13, FRONT).paint("roofDark")
    for x in (-0.1, 0.1):
        m.box(0.04, 0.04, 0.03).at(x, 0.16, FRONT).paint("roofDark")


@face("freckled")
def face_freckled(m, v):
    eyes(m)
    for x, y in ((-0.17, 0.17), (-0.12, 0.14), (-0.07, 0.17), (0.07, 0.17), (0.12, 0.14), (0.17, 0.17)):
        m.box(0.045, 0.045, 0.03).at(x, y, FRONT - 0.005).paint("freckle")


@face("smile")
def face_smile(m, v):
    eyes(m)
    m.box(0.12, 0.035, 0.03).at(0, 0.12, FRONT).paint("roofDark")


@face("wink")
def face_wink(m, v):
    m.box(0.09, 0.1, 0.03).at(-0.11, EYE_Y - 0.05, FRONT).paint("eye").use("tint")
    m.box(0.12, 0.035, 0.03).at(0.11, 0.25, FRONT).paint("eye").use("tint")
    m.box(0.12, 0.035, 0.03).tilt(z=-10).at(0.03, 0.13, FRONT).paint("roofDark")


@face("wide")
def face_wide(m, v):
    for x in (-0.11, 0.11):
        m.box(0.13, 0.15, 0.03).at(x, 0.2, FRONT).paint("paintWhite")
        m.box(0.07, 0.09, 0.03).at(x, 0.22, FRONT + 0.012).paint("eye").use("tint")


@face("lashes")
def face_lashes(m, v):
    eyes(m)
    for side in (-1, 1):
        m.box(0.13, 0.03, 0.03).at(side * 0.125, 0.325, FRONT + 0.005).paint("hairDark")
    m.box(0.08, 0.04, 0.03).at(0, 0.12, FRONT).paint("canvasRed")


@face("rosy")
def face_rosy(m, v):
    eyes(m, height=0.08, y=0.28)
    for x in (-0.16, 0.16):
        m.box(0.1, 0.06, 0.03).at(x, 0.15, FRONT).paint("blush")
    m.box(0.1, 0.03, 0.03).at(0, 0.11, FRONT).paint("roofDark")


@face("moody")
def face_moody(m, v):
    eyes(m, width=0.11, height=0.06, y=0.25)
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("roofDark")
    for side in (-1, 1):
        m.box(0.13, 0.04, 0.03).tilt(z=side * 6).at(side * 0.11, 0.3, FRONT + 0.005).paint("trunk").use("hair")


@face("gentle")
def face_gentle(m, v):
    for side in (-1, 1):
        for dx, dy in ((-0.045, 0.0), (0.0, 0.03), (0.045, 0.0)):
            m.box(0.05, 0.035, 0.03).at(side * 0.11 + dx, 0.24 + dy, FRONT).paint("eye").use("tint")
    m.box(0.1, 0.03, 0.03).at(0, 0.12, FRONT).paint("roofDark")


@face("scarred")
def face_scarred(m, v):
    eyes(m)
    m.box(0.035, 0.22, 0.03).tilt(z=10).at(0.13, 0.13, FRONT + 0.004).paint("blush")


# ---------------------------------------------------------------- hair


def hair(name):
    return model("hairStyle-" + name, "character", sits="joint")


def crown(m, height=0.12):
    """The top of the head's hair, which a hat hides."""
    m.box(0.5, height, 0.46).at(0, TOP - 0.02, 0).paint("trunk").use("crown")


def back_hair(m, length=0.3, depth=0.1):
    m.box(0.5, length, depth).at(0, TOP - length, BACK - depth / 2 + 0.03).paint("trunk").use("hair")


def sides(m, length=0.18):
    for x in (-0.24, 0.24):
        m.box(0.05, length, 0.3).at(x, TOP - length, -0.05).paint("trunk").use("hair")


@hair("short")
def hair_short(m, v):
    crown(m)
    back_hair(m)
    sides(m, 0.12)


@hair("long")
def hair_long(m, v):
    crown(m)
    back_hair(m, 0.62)
    sides(m, 0.36)


@hair("bun")
def hair_bun(m, v):
    crown(m)
    back_hair(m, 0.26)
    sides(m, 0.12)
    m.box(0.22, 0.2, 0.2).at(0, 0.36, BACK - 0.12).paint("trunk").use("hair")


@hair("tufts")
def hair_tufts(m, v):
    crown(m, 0.08)
    for x, z, lean in ((-0.14, 0.08, -18), (0.0, 0.12, 0), (0.14, 0.06, 18), (-0.07, -0.1, -8), (0.09, -0.12, 10)):
        m.pyramid(0.16, 0.16, 0.16).tilt(z=-lean).at(x, TOP + 0.04, z).paint("trunk").use("crown")
    back_hair(m, 0.22)
    sides(m, 0.1)


@hair("ponytail")
def hair_ponytail(m, v):
    crown(m)
    back_hair(m, 0.22)
    sides(m, 0.12)
    m.box(0.14, 0.42, 0.14).tilt(x=-14).at(0, 0.0, BACK - 0.14).paint("trunk").use("hair")
    m.box(0.16, 0.06, 0.16).at(0, 0.36, BACK - 0.1).paint("canvasRed")


@hair("braids")
def hair_braids(m, v):
    crown(m)
    back_hair(m, 0.3)
    for x in (-0.2, 0.2):
        for i in range(3):
            m.box(0.11, 0.13, 0.11).at(x, 0.2 - i * 0.14, -0.1).paint("trunk").use("hair")
        m.box(0.08, 0.04, 0.08).at(x, -0.12, -0.1).paint("canvasRed")


@hair("curls")
def hair_curls(m, v):
    for x in (-0.16, 0.0, 0.16):
        for z in (-0.14, 0.04):
            m.ball(0.12).at(x, TOP - 0.1, z).paint("trunk").use("crown")
    for x in (-0.18, 0.0, 0.18):
        m.ball(0.12).at(x, 0.2, BACK - 0.06).paint("trunk").use("hair")
    for x in (-0.24, 0.24):
        m.ball(0.1).at(x, 0.26, -0.08).paint("trunk").use("hair")


def lock(m, width, height, depth, x, y, z, lean=0.0, slot="hair"):
    """One block of hair."""
    return m.box(width, height, depth).tilt(z=lean).at(x, y, z).paint("trunk").use(slot)


def fringe(m, y=0.36, height=0.1, wide=0.5):
    lock(m, wide, height, 0.06, 0, y, FRONT + 0.005)


@hair("bob")
def hair_bob(m, v):
    crown(m)
    back_hair(m, 0.4, 0.12)
    for x in (-0.25, 0.25):
        lock(m, 0.08, 0.38, 0.38, x, 0.1, -0.02)
    fringe(m)


@hair("sideswept")
def hair_sideswept(m, v):
    crown(m, 0.13)
    back_hair(m, 0.28)
    sides(m, 0.16)
    lock(m, 0.34, 0.1, 0.06, -0.09, 0.38, FRONT + 0.01, 8)
    lock(m, 0.12, 0.18, 0.06, -0.2, 0.28, FRONT + 0.005, 4)


@hair("afro")
def hair_afro(m, v):
    m.ball(0.38, 2).scale(1, 0.86, 0.94).at(0, 0.2, -0.05).paint("trunk").use("crown")
    back_hair(m, 0.34, 0.16)
    for x in (-0.27, 0.27):
        lock(m, 0.12, 0.24, 0.32, x, 0.2, -0.06)


@hair("mohawk")
def hair_mohawk(m, v):
    for i, height in enumerate((0.16, 0.2, 0.2, 0.17, 0.12)):
        lock(m, 0.11, height, 0.11, 0, TOP - 0.02, 0.17 - i * 0.1, 0, "crown")
    lock(m, 0.11, 0.26, 0.08, 0, 0.2, BACK - 0.02)


@hair("topknot")
def hair_topknot(m, v):
    crown(m, 0.07)
    back_hair(m, 0.18, 0.07)
    sides(m, 0.08)
    m.ball(0.11).at(0, TOP + 0.03, -0.08).paint("trunk").use("crown")


@hair("twintails")
def hair_twintails(m, v):
    crown(m)
    back_hair(m, 0.2)
    fringe(m, 0.38, 0.08)
    for side in (-1, 1):
        m.box(0.08, 0.1, 0.1).at(side * 0.27, 0.32, -0.08).paint("canvasRed")
        lock(m, 0.13, 0.4, 0.13, side * 0.33, -0.06, -0.09, side * -6)


@hair("shaggy")
def hair_shaggy(m, v):
    crown(m, 0.14)
    back_hair(m, 0.44, 0.12)
    sides(m, 0.28)
    for x, lean in ((-0.18, 6), (-0.06, -5), (0.07, 7), (0.19, -6)):
        lock(m, 0.12, 0.13, 0.06, x, 0.34, FRONT + 0.005, lean)


@hair("buzz")
def hair_buzz(m, v):
    crown(m, 0.05)
    back_hair(m, 0.16, 0.05)
    sides(m, 0.09)


@hair("wavy")
def hair_wavy(m, v):
    crown(m, 0.13)
    for i in range(4):
        out = 0.02 if i % 2 else 0.0
        lock(m, 0.52 + out, 0.16, 0.12 + out, 0, 0.32 - i * 0.15, BACK - 0.03)
    for side in (-1, 1):
        for i in range(3):
            lock(m, 0.09, 0.15, 0.14, side * (0.25 + 0.015 * (i % 2)), 0.32 - i * 0.14, 0.04 - 0.02 * i)


@hair("pigtails")
def hair_pigtails(m, v):
    crown(m)
    back_hair(m, 0.24)
    fringe(m, 0.38, 0.08)
    for side in (-1, 1):
        m.box(0.09, 0.07, 0.09).at(side * 0.23, 0.13, -0.13).paint("canvasRed")
        m.ball(0.09).at(side * 0.26, -0.03, -0.13).paint("trunk").use("hair")


@hair("fishtail")
def hair_fishtail(m, v):
    crown(m)
    back_hair(m, 0.26)
    sides(m, 0.14)
    for i in range(5):
        lock(m, 0.15 - i * 0.012, 0.11, 0.12, 0.012 * (1 if i % 2 else -1), 0.2 - i * 0.11, BACK - 0.08)
    m.box(0.12, 0.04, 0.12).at(0, -0.27, BACK - 0.08).paint("canvasRed")
    lock(m, 0.11, 0.08, 0.1, 0, -0.35, BACK - 0.08)


# ---------------------------------------------------------------- beards


def beard(name):
    return model("beard-" + name, "character", sits="joint")


def moustache(m, wide=0.2, y=0.14, droop=10):
    for side in (-1, 1):
        lock(m, wide / 2, 0.05, 0.05, side * wide / 4, y, FRONT + 0.02, side * droop)


@beard("moustache")
def beard_moustache(m, v):
    moustache(m)


@beard("handlebar")
def beard_handlebar(m, v):
    moustache(m, 0.26, 0.13, 6)
    for side in (-1, 1):
        lock(m, 0.045, 0.09, 0.045, side * 0.14, 0.14, FRONT + 0.02)


@beard("goatee")
def beard_goatee(m, v):
    moustache(m, 0.16)
    lock(m, 0.13, 0.12, 0.07, 0, -0.02, FRONT + 0.01)


@beard("chinstrap")
def beard_chinstrap(m, v):
    lock(m, 0.48, 0.06, 0.2, 0, 0.01, 0.13)
    for side in (-1, 1):
        lock(m, 0.05, 0.3, 0.09, side * 0.235, 0.03, 0.08)


@beard("short")
def beard_short(m, v):
    lock(m, 0.48, 0.11, 0.26, 0, 0.0, 0.11)
    for side in (-1, 1):
        lock(m, 0.1, 0.15, 0.12, side * 0.195, 0.05, 0.16)
        lock(m, 0.05, 0.3, 0.09, side * 0.235, 0.06, 0.08)
    moustache(m, 0.26, 0.13, 6)


@beard("full")
def beard_full(m, v):
    lock(m, 0.48, 0.2, 0.28, 0, -0.08, 0.13)
    for side in (-1, 1):
        lock(m, 0.12, 0.16, 0.14, side * 0.19, 0.06, 0.16)
        lock(m, 0.05, 0.3, 0.1, side * 0.235, 0.06, 0.08)
    moustache(m, 0.28, 0.13, 8)


@beard("long")
def beard_long(m, v):
    lock(m, 0.48, 0.14, 0.28, 0, -0.02, 0.13)
    lock(m, 0.38, 0.16, 0.18, 0, -0.17, 0.2)
    lock(m, 0.24, 0.14, 0.14, 0, -0.3, 0.21)
    for side in (-1, 1):
        lock(m, 0.12, 0.14, 0.14, side * 0.19, 0.08, 0.16)
        lock(m, 0.05, 0.28, 0.1, side * 0.235, 0.08, 0.08)
    moustache(m, 0.28, 0.13, 8)


@beard("braided")
def beard_braided(m, v):
    lock(m, 0.48, 0.14, 0.28, 0, -0.02, 0.13)
    for side in (-1, 1):
        lock(m, 0.05, 0.28, 0.1, side * 0.235, 0.08, 0.08)
        for i in range(2):
            lock(m, 0.1 - i * 0.01, 0.1, 0.1, side * 0.1, -0.12 - i * 0.12, 0.22)
        m.box(0.08, 0.035, 0.08).at(side * 0.1, -0.27, 0.22).paint("brass")
    moustache(m, 0.28, 0.13, 8)


# ---------------------------------------------------------------- hats


def hat(name):
    return model("hat-" + name, "character", sits="joint")


@hat("straw")
def hat_straw(m, v):
    m.cylinder(0.44, 0.05, 8).at(0, TOP, 0).paint("rope").use("tint")
    m.cylinder(0.23, 0.16, 8, top=0.2).at(0, TOP + 0.04, 0).paint("rope").use("tint")
    m.cylinder(0.235, 0.05, 8).at(0, TOP + 0.05, 0).paint("canvasRed").use("trim")


@hat("cap")
def hat_cap(m, v):
    m.box(0.5, 0.14, 0.48).at(0, TOP - 0.02, 0).paint("canvasBlue").use("tint")
    m.box(0.36, 0.05, 0.22).at(0, TOP - 0.02, 0.32).paint("canvasBlue").use("tint")
    m.box(0.08, 0.04, 0.08).at(0, TOP + 0.12, 0).paint("canvasBlue").use("trim")


@hat("beanie")
def hat_beanie(m, v):
    m.box(0.5, 0.2, 0.46).at(0, TOP - 0.04, 0).paint("canvasRed").use("tint")
    m.box(0.54, 0.08, 0.5).at(0, TOP - 0.08, 0).paint("canvasRed").use("tint")
    m.ball(0.08).at(0, TOP + 0.14, 0).paint("canvas").use("trim")


@hat("bucket")
def hat_bucket(m, v):
    m.lathe([(0.37, TOP - 0.04), (0.29, TOP + 0.04), (0.25, TOP + 0.2), (0.0, TOP + 0.21)], 8).paint(
        "net"
    ).use("tint")
    m.lathe([(0.272, TOP + 0.08), (0.265, TOP + 0.13), (0.0, TOP + 0.131)], 8).paint("canvas").use("trim")


@hat("sunhat")
def hat_sunhat(m, v):
    m.cylinder(0.56, 0.04, 10).at(0, TOP + 0.01, 0).paint("woodPale").use("tint")
    m.cylinder(0.24, 0.18, 10, top=0.22).at(0, TOP + 0.03, 0).paint("woodPale").use("tint")
    m.cylinder(0.245, 0.05, 10).at(0, TOP + 0.05, 0).paint("canvasBlue").use("trim")


@hat("headscarf")
def hat_headscarf(m, v):
    m.box(0.5, 0.12, 0.46).at(0, TOP - 0.04, 0).paint("canvasRed").use("tint")
    m.box(0.52, 0.08, 0.06).at(0, TOP - 0.06, 0.2).paint("canvasRed").use("tint")
    m.box(0.14, 0.12, 0.08).at(0, 0.34, BACK - 0.06).paint("canvasRed").use("tint")
    for side in (-1, 1):
        m.box(0.08, 0.2, 0.04).tilt(z=side * 15).at(side * 0.05, 0.16, BACK - 0.08).paint(
            "canvasRed"
        ).use("tint")


@hat("rainhat")
def hat_rainhat(m, v):
    m.lathe([(0.26, TOP - 0.02), (0.25, TOP + 0.14), (0.16, TOP + 0.2), (0.0, TOP + 0.21)], 8).paint(
        "crate"
    ).use("tint")
    m.box(0.62, 0.04, 0.48).at(0, TOP, 0.04).paint("crate").use("tint")
    m.box(0.66, 0.04, 0.3).tilt(x=18).at(0, TOP - 0.06, BACK - 0.1).paint("crate").use("tint")


def cloth(shape, color="clothNavy"):
    return shape.paint(color).use("tint")


def second(shape, color="canvas"):
    return shape.paint(color).use("trim")


@hat("captain")
def hat_captain(m, v):
    second(m.lathe([(0.27, TOP + 0.04), (0.33, TOP + 0.15), (0.29, TOP + 0.2), (0.0, TOP + 0.21)], 10))
    cloth(m.cylinder(0.275, 0.1, 10).at(0, TOP - 0.03, 0))
    m.box(0.4, 0.035, 0.18).tilt(x=12).at(0, TOP - 0.04, 0.3).paint("hairDark")
    m.box(0.1, 0.09, 0.04).at(0, TOP + 0.06, 0.29).paint("brass")


@hat("bandana")
def hat_bandana(m, v):
    cloth(m.box(0.5, 0.13, 0.46).bevel(0.02).at(0, TOP - 0.05, 0), "canvasRed")
    second(m.box(0.51, 0.04, 0.47).at(0, TOP - 0.05, 0))
    for side in (-1, 1):
        cloth(m.box(0.07, 0.18, 0.04).tilt(z=side * 24).at(-0.16 + side * 0.05, 0.27, BACK - 0.05), "canvasRed")


@hat("tophat")
def hat_tophat(m, v):
    cloth(m.cylinder(0.38, 0.04, 10).at(0, TOP, 0), "clothGrey")
    cloth(m.cylinder(0.23, 0.34, 10, top=0.25).at(0, TOP + 0.03, 0), "clothGrey")
    second(m.cylinder(0.24, 0.07, 10).at(0, TOP + 0.04, 0), "canvasRed")


@hat("beret")
def hat_beret(m, v):
    cloth(m.lathe([(0.24, TOP - 0.02), (0.33, TOP + 0.06), (0.26, TOP + 0.12), (0.0, TOP + 0.13)], 10).tilt(z=9).at(0.04, 0.0, 0), "canvasRed")
    second(m.box(0.03, 0.06, 0.03).at(-0.04, TOP + 0.11, 0))


@hat("flatcap")
def hat_flatcap(m, v):
    cloth(m.box(0.52, 0.12, 0.5).bevel(0.03).tilt(x=5).at(0, TOP - 0.03, 0.02), "clothGrey")
    second(m.box(0.4, 0.035, 0.16).tilt(x=10).at(0, TOP - 0.03, 0.3), "clothGrey")


@hat("tricorn")
def hat_tricorn(m, v):
    cloth(m.cylinder(0.23, 0.17, 8, top=0.2).at(0, TOP, 0), "hairDark")
    for turn in (0, 120, 240):
        with m.group() as side:
            cloth(m.box(0.62, 0.17, 0.05).tilt(x=16).at(0, 0, -0.24), "hairDark")
            second(m.box(0.63, 0.035, 0.055).tilt(x=16).at(0, 0.165, -0.193), "sunGold")
        side.turn(turn).at(0, TOP - 0.01, 0)


@hat("trapper")
def hat_trapper(m, v):
    cloth(m.box(0.52, 0.18, 0.48).bevel(0.03).at(0, TOP - 0.02, 0), "trunk")
    second(m.box(0.54, 0.12, 0.08).at(0, TOP - 0.03, 0.24))
    for side in (-1, 1):
        cloth(m.box(0.08, 0.3, 0.26).at(side * 0.27, 0.16, -0.02), "trunk")
        second(m.box(0.04, 0.26, 0.22).at(side * 0.315, 0.18, -0.02))


@hat("nightcap")
def hat_nightcap(m, v):
    cloth(m.lathe([(0.27, TOP - 0.03), (0.22, TOP + 0.12), (0.12, TOP + 0.24), (0.0, TOP + 0.25)], 8), "paintBlue")
    second(m.box(0.53, 0.08, 0.49).at(0, TOP - 0.05, 0))
    cloth(m.box(0.13, 0.26, 0.13).tilt(z=-68).at(0.05, TOP + 0.15, -0.02), "paintBlue")
    second(m.ball(0.07).at(0.32, TOP + 0.13, -0.02))


@hat("headband")
def hat_headband(m, v):
    cloth(m.box(0.51, 0.07, 0.47).at(0, 0.37, 0), "canvasRed")
    second(m.box(0.515, 0.02, 0.475).at(0, 0.395, 0))


@hat("flowers")
def hat_flowers(m, v):
    for i in range(10):
        a = i / 10 * math.tau
        x, z = 0.27 * math.sin(a), 0.25 * math.cos(a)
        paint = (cloth, second)[i % 2]
        paint(m.ball(0.065).at(x, TOP - 0.07, z), ("coralPink", "blossomLight")[i % 2])
    m.lathe([(0.27, TOP - 0.05), (0.27, TOP - 0.015), (0.0, TOP - 0.014)], 10).paint("leaves")


# Earned hats: see `earn` in packages/content/src/looks.ts.
@hat("lantern")
def hat_lantern(m, v):
    cloth(m.lathe([(0.34, TOP - 0.02), (0.27, TOP + 0.03), (0.25, TOP + 0.12), (0.14, TOP + 0.2), (0.0, TOP + 0.21)], 10), "clothMustard")
    second(m.lathe([(0.275, TOP + 0.03), (0.265, TOP + 0.08), (0.0, TOP + 0.081)], 10), "post")
    m.box(0.14, 0.03, 0.12).at(0, TOP + 0.04, 0.29).paint("iron")
    m.box(0.12, 0.13, 0.1).at(0, TOP + 0.07, 0.3).paint("lantern")
    m.box(0.15, 0.035, 0.13).at(0, TOP + 0.2, 0.3).paint("iron")


@hat("nightlight")
def hat_nightlight(m, v):
    # Wick's second-best: a red hood whose tip hangs over in front, with a lamp on it.
    cloth(m.lathe([(0.29, TOP - 0.05), (0.29, TOP + 0.03), (0.23, TOP + 0.14), (0.14, TOP + 0.26), (0.0, TOP + 0.3)], 10), "canvasRed")
    second(m.lathe([(0.31, TOP - 0.06), (0.31, TOP + 0.0), (0.28, TOP + 0.01)], 10), "paintWhite")
    cloth(m.box(0.17, 0.12, 0.24).tilt(x=-14).at(0, TOP + 0.21, 0.1), "canvasRed")
    cloth(m.box(0.1, 0.09, 0.22).tilt(x=12).at(0, TOP + 0.2, 0.28), "canvasRed")
    m.box(0.02, 0.08, 0.02).at(0, TOP + 0.12, 0.41).paint("iron")
    m.box(0.14, 0.03, 0.14).at(0, TOP + 0.1, 0.41).paint("post")
    m.box(0.11, 0.12, 0.11).at(0, TOP - 0.02, 0.41).paint("lantern")
    m.box(0.14, 0.025, 0.14).at(0, TOP - 0.04, 0.41).paint("post")


@hat("crab")
def hat_crab(m, v):
    cloth(m.lathe([(0.24, TOP), (0.33, TOP + 0.07), (0.26, TOP + 0.17), (0.0, TOP + 0.2)], 10).scale(1.12, 1, 0.86), "coralRed")
    for side in (-1, 1):
        m.box(0.035, 0.1, 0.035).at(side * 0.09, TOP + 0.13, 0.17).paint("coralDark")
        m.box(0.07, 0.07, 0.07).at(side * 0.09, TOP + 0.22, 0.17).paint("eye")
        cloth(m.box(0.08, 0.2, 0.08).tilt(z=side * -40).at(side * 0.3, TOP + 0.05, 0.1), "coralRed")
        second(m.box(0.17, 0.12, 0.1).tilt(z=side * 14).at(side * 0.44, TOP + 0.18, 0.12), "coralOrange")
        second(m.box(0.06, 0.1, 0.08).at(side * 0.38, TOP + 0.28, 0.12), "coralOrange")
        second(m.box(0.06, 0.1, 0.08).at(side * 0.5, TOP + 0.27, 0.12), "coralOrange")
        for z in (-0.02, -0.12):
            cloth(m.box(0.16, 0.045, 0.045).tilt(z=side * -24).at(side * 0.36, TOP - 0.01, z), "coralRed")


@hat("octopus")
def hat_octopus(m, v):
    cloth(m.ball(0.25, 2).scale(1.05, 1.02, 1).at(0, TOP - 0.03, -0.02), "coralLavender")
    for side in (-1, 1):
        m.box(0.1, 0.1, 0.05).at(side * 0.1, TOP + 0.13, 0.2).paint("paintWhite")
        m.box(0.05, 0.06, 0.03).at(side * 0.1, TOP + 0.14, 0.23).paint("eye")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        x, z = math.sin(a), math.cos(a)
        cloth(m.box(0.12, 0.08, 0.12).at(0.27 * x, TOP - 0.05, 0.26 * z), "coralLavender")
        if z > 0.8:  # the front ones would hang over the eyes
            continue
        cloth(m.box(0.08, 0.13, 0.08).at(0.33 * x, TOP - 0.15 - 0.04 * (i % 2), 0.31 * z), "coralLavender")
        second(m.box(0.07, 0.05, 0.07).at(0.37 * x, TOP - 0.17 - 0.04 * (i % 2), 0.35 * z), "blossom")


@hat("tiara")
def hat_tiara(m, v):
    second(m.box(0.51, 0.045, 0.47).at(0, 0.4, 0), "sunGold")
    for x, height in ((-0.17, 0.1), (-0.09, 0.15), (0.0, 0.21), (0.09, 0.15), (0.17, 0.1)):
        cloth(m.pyramid(0.1, height, 0.05).at(x, 0.43, FRONT + 0.03), "blossomLight")
    m.ball(0.035).at(0, 0.42, FRONT + 0.05).paint("sparkWhite")


# For ten weekly cards: a soft hood with a crescent sewn on the brow.
@hat("moonhood")
def hat_moonhood(m, v):
    cloth(m.box(0.54, 0.13, 0.5).at(0, TOP - 0.06, -0.02), "clothNavy")
    cloth(m.lathe([(0.3, TOP + 0.05), (0.24, TOP + 0.17), (0.1, TOP + 0.25), (0.0, TOP + 0.27)], 8).at(0, 0, -0.03), "clothNavy")
    cloth(m.box(0.54, 0.5, 0.1).at(0, 0.0, -0.24), "clothNavy")
    for side in (-1, 1):
        cloth(m.box(0.07, 0.42, 0.4).at(side * 0.265, 0.04, -0.06), "clothNavy")
        second(m.box(0.075, 0.42, 0.04).at(side * 0.265, 0.04, 0.15), "moonWhite")
    second(m.box(0.54, 0.04, 0.04).at(0, TOP - 0.06, 0.235), "moonWhite")
    # The point falls over behind, with a star on it.
    cloth(m.box(0.14, 0.16, 0.13).tilt(x=-62).at(0, TOP + 0.13, -0.18), "clothNavy")
    second(m.ball(0.05).at(0, TOP + 0.13, -0.37), "moonWhite")
    for x, y, w, h in (
        (-0.06, 0.0, 0.06, 0.14), (-0.01, -0.05, 0.1, 0.06), (-0.01, 0.13, 0.1, 0.06),
        (0.06, -0.03, 0.05, 0.05), (0.06, 0.12, 0.05, 0.05),
    ):
        second(m.box(w, h, 0.06).at(x, TOP + y, 0.25), "moonWhite")


@hat("postcap")
def hat_postcap(m, v):
    """The cap of the post: a flat top, a peak that keeps the rain off the addresses, a brass horn."""
    cloth(m.box(0.52, 0.16, 0.5).at(0, TOP - 0.06, -0.01), "clothNavy")
    cloth(m.cylinder(0.33, 0.09, 8).at(0, TOP + 0.1, -0.02), "clothNavy")
    second(m.box(0.54, 0.06, 0.52).at(0, TOP - 0.03, -0.01), "paintRed")
    m.box(0.44, 0.04, 0.2).tilt(x=12).at(0, TOP - 0.07, 0.32).paint("iron")
    m.box(0.13, 0.11, 0.04).at(0, TOP + 0.03, 0.25).paint("brass")


@hat("crown")
def hat_crown(m, v):
    m.cylinder(0.27, 0.1, 8).at(0, TOP - 0.02, 0).paint("sunGold")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        x, z = 0.245 * math.sin(a), 0.245 * math.cos(a)
        m.pyramid(0.13, 0.15, 0.07).turn(math.degrees(a)).at(x, TOP + 0.07, z).paint("sunGold")
        paint = (cloth, second)[i % 2]
        paint(m.box(0.06, 0.06, 0.03).turn(math.degrees(a)).at(x * 1.06, TOP, z * 1.06), ("coralRed", "poolDeep")[i % 2])
    cloth(m.ball(0.2).at(0, TOP - 0.08, 0), "coralRed")


@hat("laurel")
def hat_laurel(m, v):
    """Gold leaves in two sprays that all but meet at the brow, for whoever has the whole book."""
    m.lathe([(0.27, TOP - 0.05), (0.29, TOP - 0.02), (0.27, TOP + 0.01)], 10).paint("crownGold")
    for side in (-1, 1):
        for i in range(6):
            a = math.radians(16 + i * 28)
            x, z = side * 0.28 * math.sin(a), 0.28 * math.cos(a)
            up = 0.02 + (0.02 if i % 2 else 0.06)
            leaf = m.ball(0.1).scale(0.42, 1.15, 0.8).tilt(x=24).turn(side * math.degrees(a))
            leaf.at(x, TOP + up, z).paint("sunGold" if i % 2 else "crownGold")
    # The berry in the middle takes the hat's colour.
    cloth(m.ball(0.05).at(0, TOP + 0.02, 0.3), "coralRed")


@hat("moon")
def hat_moon(m, v):
    """The horns of a new moon standing over a thin gold band: the second gift of Ithmere's masks."""
    second(m.box(0.51, 0.05, 0.47).at(0, 0.38, 0), "sunGold")
    ring = []
    for i in range(13):
        t = i / 12
        a = math.radians(-32 + 244 * t)
        thick = 0.085 * math.sin(math.pi * t) ** 0.7 + 0.012
        ring.append([(math.cos(a) * (0.36 + q * thick), 0.5 + math.sin(a) * (0.36 + q * thick), d) for q, d in ((-1, -0.03), (1, -0.03), (1, 0.03), (-1, 0.03))])
    m.loft(ring).at(0, 0, -0.06).paint("moonWhite").use("flame")
    cloth(m.ball(0.05).at(0, 0.36, FRONT + 0.05), "wisp")


# ---------------------------------------------------------------- glasses


def glasses(name):
    return model("glasses-" + name, "character", sits="joint")


SIGHT = FRONT + 0.045


def rims(m, size=0.15, bar=0.026, y=EYE_Y, height=None):
    """Two square frames before the eyes, a bridge, and arms to the ears."""
    tall = height or size
    for side in (-1, 1):
        x = side * 0.115
        for dy in (-tall / 2, tall / 2 - bar):
            cloth(m.box(size, bar, bar).at(x, y + dy, SIGHT), "hairDark")
        for dx in (-(size - bar) / 2, (size - bar) / 2):
            cloth(m.box(bar, tall, bar).at(x + dx, y - tall / 2, SIGHT), "hairDark")
        cloth(m.box(bar, bar, 0.26).at(side * 0.24, y + 0.02, FRONT - 0.08), "hairDark")
    cloth(m.box(0.07, bar, bar).at(0, y, SIGHT), "hairDark")


def lenses(m, width, height):
    """Pale glass with the eyes drawn on it: seen through the frames, they would fill them."""
    for side in (-1, 1):
        m.box(width, height, 0.02).at(side * 0.115, EYE_Y - height / 2, SIGHT - 0.01).paint("ice")
        m.box(0.06, 0.075, 0.02).at(side * 0.115, EYE_Y - 0.0375, SIGHT + 0.004).paint("eye")


@glasses("round")
def glasses_round(m, v):
    lenses(m, 0.17, 0.17)
    rims(m, 0.2, 0.03)


@glasses("square")
def glasses_square(m, v):
    lenses(m, 0.17, 0.11)
    rims(m, 0.2, 0.034, height=0.15)


@glasses("halfmoon")
def glasses_halfmoon(m, v):
    for side in (-1, 1):
        cloth(m.box(0.15, 0.024, 0.024).at(side * 0.11, 0.16, SIGHT), "brass")
        for dx in (-0.065, 0.065):
            cloth(m.box(0.024, 0.06, 0.024).at(side * 0.11 + dx, 0.17, SIGHT), "brass")
        cloth(m.box(0.024, 0.024, 0.26).at(side * 0.24, 0.21, FRONT - 0.08), "brass")
    cloth(m.box(0.08, 0.024, 0.024).at(0, 0.2, SIGHT), "brass")


@glasses("shades")
def glasses_shades(m, v):
    for side in (-1, 1):
        m.box(0.18, 0.11, 0.03).at(side * 0.11, 0.21, SIGHT - 0.005).paint("eye")
        m.box(0.05, 0.03, 0.02).at(side * 0.11 - 0.04, 0.28, SIGHT + 0.015).paint("canvasBlue")
        cloth(m.box(0.03, 0.03, 0.26).at(side * 0.24, 0.3, FRONT - 0.08), "hairDark")
    cloth(m.box(0.44, 0.03, 0.035).at(0, 0.31, SIGHT - 0.005), "hairDark")


@glasses("goggles")
def glasses_goggles(m, v):
    cloth(m.box(0.5, 0.06, 0.46).at(0, 0.37, 0), "post")
    for side in (-1, 1):
        m.box(0.17, 0.14, 0.07).at(side * 0.1, 0.33, FRONT + 0.03).paint("brass")
        m.box(0.12, 0.09, 0.03).at(side * 0.1, 0.355, FRONT + 0.07).paint("windowLit")


@glasses("monocle")
def glasses_monocle(m, v):
    for dy in (-0.075, 0.05):
        cloth(m.box(0.15, 0.025, 0.025).at(0.11, EYE_Y + dy, SIGHT), "brass")
    for dx in (-0.0625, 0.0625):
        cloth(m.box(0.025, 0.15, 0.025).at(0.11 + dx, EYE_Y - 0.075, SIGHT), "brass")
    cloth(m.box(0.02, 0.24, 0.02).tilt(z=-6).at(0.185, 0.0, SIGHT - 0.01), "brass")


@glasses("eyepatch")
def glasses_eyepatch(m, v):
    cloth(m.box(0.15, 0.14, 0.03).at(0.11, 0.2, SIGHT - 0.01), "hairDark")
    cloth(m.box(0.51, 0.03, 0.47).tilt(z=-6).at(0, 0.32, 0), "hairDark")


@glasses("mask")
def glasses_mask(m, v):
    cloth(m.box(0.4, 0.2, 0.06).at(0, 0.17, FRONT + 0.03), "clothTeal")
    m.box(0.33, 0.13, 0.03).at(0, 0.205, FRONT + 0.055).paint("ice")
    cloth(m.box(0.51, 0.05, 0.46).at(0, 0.25, -0.01), "clothTeal")
    m.box(0.05, 0.42, 0.05).at(0.29, 0.16, 0.06).paint("coralOrange")


@glasses("blank")
def glasses_blank(m, v):
    # A face of white porcelain with nothing on it but two slits. Its string goes round the back.
    cloth(m.box(0.36, 0.34, 0.04).at(0, 0.0, FRONT + 0.03), "paintWhite")
    cloth(m.box(0.26, 0.42, 0.035).at(0, -0.04, FRONT + 0.03), "paintWhite")
    cloth(m.box(0.2, 0.24, 0.03).at(0, 0.05, FRONT + 0.06), "paintWhite")
    for side in (-1, 1):
        m.box(0.09, 0.025, 0.02).at(side * 0.095, 0.17, FRONT + 0.075).paint("eye")
    m.box(0.51, 0.03, 0.46).at(0, 0.2, -0.01).paint("canvasRed")


@glasses("hollow")
def glasses_hollow(m, v):
    """Ithmere's third mask, cut down to a person's size: long, white, and smiling too widely."""
    ring = lambda w, y0, y1, z: [(-w, y0 + 0.1, z), (-w * 0.45, y0, z), (w * 0.45, y0, z), (w, y0 + 0.1, z), (w, y1 - 0.08, z), (w * 0.5, y1, z), (-w * 0.5, y1, z), (-w, y1 - 0.08, z)]
    m.loft([ring(0.25, -0.05, 0.5, FRONT + 0.0), ring(0.24, -0.04, 0.49, FRONT + 0.05), ring(0.17, 0.02, 0.44, FRONT + 0.09)]).paint("porcelain")
    for side in (-1, 1):
        m.box(0.11, 0.085, 0.03).tilt(z=side * 16).at(side * 0.105, 0.185, FRONT + 0.08).paint("voidBlack")
        m.box(0.035, 0.035, 0.02).at(side * 0.105, 0.205, FRONT + 0.105).paint("wisp").use("flame")
        cloth(m.box(0.1, 0.028, 0.03).tilt(z=side * -14).at(side * 0.11, 0.33, FRONT + 0.075), "inkIndigo")
        cloth(m.box(0.028, 0.07, 0.03).at(side * 0.16, 0.08, FRONT + 0.075), "inkRed")
    m.box(0.24, 0.045, 0.03).at(0, 0.055, FRONT + 0.08).paint("voidBlack")
    for x in (-0.07, 0.0, 0.07):
        m.box(0.022, 0.045, 0.02).at(x, 0.055, FRONT + 0.1).paint("porcelain")


# ---------------------------------------------------------------- earrings


def ears(name):
    return model("ears-" + name, "character", sits="joint")


SIDE = 0.23


@ears("studs")
def ears_studs(m, v):
    for side in (-1, 1):
        cloth(m.box(0.04, 0.05, 0.05).at(side * (SIDE + 0.03), 0.15, 0.03), "brass")


@ears("hoops")
def ears_hoops(m, v):
    for side in (-1, 1):
        x = side * (SIDE + 0.04)
        for dy in (0.0, 0.1):
            cloth(m.box(0.03, 0.03, 0.13).at(x, 0.05 + dy, 0.03), "brass")
        for dz in (-0.05, 0.05):
            cloth(m.box(0.03, 0.13, 0.03).at(x, 0.05, 0.03 + dz), "brass")


@ears("drops")
def ears_drops(m, v):
    for side in (-1, 1):
        x = side * (SIDE + 0.035)
        m.box(0.02, 0.07, 0.02).at(x, 0.11, 0.03).paint("brass")
        cloth(m.box(0.055, 0.09, 0.055).at(x, 0.03, 0.03), "poolDeep")


@ears("pearls")
def ears_pearls(m, v):
    for side in (-1, 1):
        cloth(m.ball(0.045).at(side * (SIDE + 0.035), 0.08, 0.03), "ivoryLight")


@ears("feathers")
def ears_feathers(m, v):
    for side in (-1, 1):
        x = side * (SIDE + 0.035)
        m.box(0.035, 0.035, 0.035).at(x, 0.15, 0.03).paint("brass")
        cloth(m.box(0.03, 0.2, 0.07).tilt(x=-8).at(x, -0.05, 0.03), "poolTurquoise")


@ears("hook")
def ears_hook(m, v):
    x = SIDE + 0.035
    cloth(m.box(0.03, 0.14, 0.03).at(x, 0.04, 0.03), "iron")
    cloth(m.box(0.03, 0.03, 0.08).at(x, 0.02, 0.055), "iron")
    cloth(m.box(0.03, 0.07, 0.03).at(x, 0.02, 0.095), "iron")


# ---------------------------------------------------------------- the neck


def neck(name):
    return model("neck-" + name, "character", sits="joint")


NECK_Y = 0.6
CHEST = 0.17


def wrap(m, y=0.52, height=0.12, wide=0.56, deep=0.46):
    cloth(m.box(wide, height, deep).bevel(0.02).at(0, y, 0), "canvasRed")


@neck("scarf")
def neck_scarf(m, v):
    wrap(m)
    cloth(m.box(0.14, 0.3, 0.06).tilt(z=4).at(0.14, 0.24, CHEST + 0.05), "canvasRed")
    for x in (0.1, 0.18):
        m.box(0.04, 0.05, 0.05).at(x, 0.2, CHEST + 0.05).paint("canvas")


@neck("longscarf")
def neck_longscarf(m, v):
    wrap(m, 0.5, 0.15)
    cloth(m.box(0.15, 0.5, 0.05).tilt(x=-10).at(-0.13, 0.02, -CHEST - 0.12), "canvasRed")
    cloth(m.box(0.15, 0.4, 0.05).tilt(x=-14).at(0.06, 0.13, -CHEST - 0.1), "canvasRed")
    for x, y in ((-0.13, 0.05), (0.06, 0.16)):
        m.box(0.155, 0.04, 0.055).tilt(x=-10).at(x, y, -CHEST - 0.13).paint("canvas")


@neck("bandana")
def neck_bandana(m, v):
    wrap(m, 0.54, 0.07)
    with m.group() as point:
        for i in range(3):
            cloth(m.box(0.3 - i * 0.1, 0.07, 0.04).at(0, -0.07 - i * 0.065, 0), "canvasRed")
    point.at(0, 0.55, CHEST + 0.05)


@neck("bowtie")
def neck_bowtie(m, v):
    for side in (-1, 1):
        cloth(m.box(0.11, 0.1, 0.05).tilt(z=side * 8).at(side * 0.075, 0.46, CHEST + 0.03), "canvasRed")
    cloth(m.box(0.05, 0.07, 0.07).at(0, 0.475, CHEST + 0.03), "canvasRed")


@neck("tie")
def neck_tie(m, v):
    cloth(m.box(0.09, 0.07, 0.05).at(0, 0.5, CHEST + 0.025), "canvasRed")
    cloth(m.box(0.1, 0.3, 0.035).at(0, 0.21, CHEST + 0.025), "canvasRed")
    cloth(m.box(0.06, 0.05, 0.035).at(0, 0.17, CHEST + 0.025), "canvasRed")


def string(m, color, low=0.36, count=4, size=0.05, paint=None):
    """Beads that hang from the shoulders to the middle of the chest."""
    for side in (-1, 1):
        for i in range(count):
            t = (i + 0.5) / count
            bead = m.box(size, size, size * 0.8).at(side * 0.21 * (1 - t), 0.55 - (0.55 - low) * t, CHEST + 0.025)
            cloth(bead, color) if paint is None else bead.paint(paint)


@neck("beads")
def neck_beads(m, v):
    string(m, "coralOrange", 0.34, 5, 0.055)


@neck("shells")
def neck_shells(m, v):
    string(m, "rope", 0.36, 4, 0.03, "rope")
    for x, y in ((-0.1, 0.39), (0.0, 0.33), (0.1, 0.39)):
        cloth(m.pyramid(0.09, 0.09, 0.05).at(x, y, CHEST + 0.03), "blossomLight")


@neck("pendant")
def neck_pendant(m, v):
    string(m, "brass", 0.38, 4, 0.03, "brass")
    m.box(0.11, 0.12, 0.035).at(0, 0.27, CHEST + 0.02).paint("brass")
    cloth(m.box(0.07, 0.08, 0.035).at(0, 0.29, CHEST + 0.035), "poolDeep")


# Earned: a medal on a ribbon, for fish landed.
@neck("medal")
def neck_medal(m, v):
    for side in (-1, 1):
        cloth(m.box(0.07, 0.24, 0.035).tilt(z=side * -22).at(side * 0.03, 0.35, CHEST + 0.02), "paintBlue")
    m.cylinder(0.085, 0.035, 8).tilt(x=90).at(0, 0.29, CHEST + 0.02).paint("sunGold")
    m.box(0.06, 0.06, 0.02).at(0, 0.26, CHEST + 0.05).paint("sparkWhite")


# ---------------------------------------------------------------- the hands


def hands(name):
    return model("hands-" + name, "character", sits="joint")


@hands("gloves")
def hands_gloves(m, v):
    cloth(m.box(0.18, 0.14, 0.18).at(0, -0.31, 0), "post")
    cloth(m.box(0.2, 0.05, 0.2).at(0, -0.2, 0), "post")


@hands("fingerless")
def hands_fingerless(m, v):
    cloth(m.box(0.175, 0.1, 0.175).at(0, -0.25, 0), "clothGrey")


@hands("mittens")
def hands_mittens(m, v):
    cloth(m.box(0.2, 0.16, 0.2).bevel(0.03).at(0, -0.33, 0), "canvasRed")
    m.box(0.21, 0.05, 0.21).at(0, -0.2, 0).paint("canvas")


@hands("wraps")
def hands_wraps(m, v):
    for i in range(4):
        cloth(m.box(0.17 + 0.008 * (i % 2), 0.045, 0.17 + 0.008 * (i % 2)).tilt(z=6 if i % 2 else -6).at(0, -0.27 + i * 0.055, 0), "canvas")


@hands("bangles")
def hands_bangles(m, v):
    for y in (-0.2, -0.13):
        cloth(m.box(0.18, 0.03, 0.18).at(0, y, 0), "brass")


@hands("gauntlets")
def hands_gauntlets(m, v):
    cloth(m.box(0.18, 0.13, 0.18).at(0, -0.31, 0), "clothMustard")
    cloth(m.lathe([(0.115, -0.2), (0.15, -0.06), (0.0, -0.059)], 8), "clothMustard")


# ---------------------------------------------------------------- back items


def back(name):
    return model("back-" + name, "character", sits="joint")


def straps(m):
    for x in (-0.11, 0.11):
        m.box(0.06, 0.44, 0.03).at(x, 0.12, -0.01).paint("post")


@back("pack")
def back_pack(m, v):
    m.box(0.36, 0.4, 0.18).at(0, 0.14, -0.1).paint("canvas").use("tint")
    m.box(0.37, 0.12, 0.19).at(0, 0.44, -0.1).paint("plankDark")
    m.box(0.26, 0.14, 0.05).at(0, 0.18, -0.21).paint("canvas").use("tint")
    straps(m)


@back("basket")
def back_basket(m, v):
    m.box(0.34, 0.34, 0.24).at(0, 0.13, -0.13).paint("crate").use("tint")
    m.box(0.38, 0.05, 0.28).at(0, 0.47, -0.13).paint("plankDark")
    for y in (0.2, 0.34):
        m.box(0.35, 0.03, 0.25).at(0, y, -0.13).paint("plankDark")
    straps(m)


@back("tacklebox")
def back_tacklebox(m, v):
    m.box(0.42, 0.26, 0.2).at(0, 0.2, -0.11).paint("paintRed").use("tint")
    m.box(0.44, 0.04, 0.22).at(0, 0.44, -0.11).paint("iron")
    m.box(0.2, 0.05, 0.04).at(0, 0.48, -0.11).paint("iron")
    m.box(0.06, 0.05, 0.02).at(0, 0.36, -0.215).paint("iron")
    straps(m)


@back("net")
def back_net(m, v):
    with m.group() as net:
        m.cylinder(0.03, 0.8, 6).paint("plank").use("tint")
        m.box(0.36, 0.04, 0.04).at(0, 0.8, 0).paint("plank").use("tint")
        m.box(0.36, 0.04, 0.04).at(0, 1.14, 0).paint("plank").use("tint")
        for x in (-0.16, 0.16):
            m.box(0.04, 0.34, 0.04).at(x, 0.8, 0).paint("plank").use("tint")
        m.box(0.3, 0.3, 0.02).at(0, 0.82, 0).paint("net")
    net.tilt(z=-22).at(0.05, -0.1, -0.06)
    m.box(0.3, 0.05, 0.04).at(0, 0.3, -0.03).paint("post")


@back("rodtube")
def back_rodtube(m, v):
    with m.group() as tube:
        m.cylinder(0.08, 0.86, 8).paint("canvasBlue").use("tint")
        for y in (0.0, 0.8):
            m.cylinder(0.09, 0.07, 8).at(0, y, 0).paint("iron")
    tube.tilt(z=24).at(-0.08, -0.06, -0.1)
    straps(m)


@back("cape")
def back_cape(m, v):
    m.box(0.5, 0.06, 0.16).at(0, 0.54, 0.02).paint("canvasRed").use("tint")
    for i, (wide, y, z) in enumerate(((0.5, 0.26, -0.04), (0.58, -0.02, -0.09), (0.64, -0.3, -0.15))):
        m.box(wide, 0.3, 0.05).tilt(x=10).at(0, y, z).paint("canvasRed").use("tint")
    m.box(0.65, 0.05, 0.055).at(0, -0.31, -0.155).paint("sunGold")


@back("bedroll")
def back_bedroll(m, v):
    for x in (-0.2, 0.0, 0.2):
        m.box(0.2, 0.2, 0.2).bevel(0.05).at(x, 0.12, -0.12).paint("clothGreen").use("tint")
    m.box(0.34, 0.24, 0.16).at(0, 0.32, -0.1).paint("canvas")
    for x in (-0.12, 0.12):
        m.box(0.04, 0.22, 0.22).at(x, 0.11, -0.12).paint("post")
    straps(m)


# For six weekly cards: a sea chart rolled in a strap, one corner loose.
@back("chart")
def back_chart(m, v):
    with m.group() as roll:
        m.cylinder(0.1, 0.8, 8).paint("ivoryLight")
        m.cylinder(0.06, 0.84, 8).at(0, -0.02, 0).paint("ivoryShade")
        for y in (0.16, 0.56):
            m.cylinder(0.115, 0.07, 8).at(0, y, 0).paint("paintRed").use("tint")
        m.box(0.03, 0.5, 0.12).turn(20).at(0.09, 0.28, -0.07).paint("ivory")
        for y, x in ((0.34, 0.0), (0.42, 0.02), (0.5, -0.01)):
            m.box(0.05, 0.03, 0.03).at(x, y, -0.1).paint("clothTeal")
    roll.tilt(z=62).at(0.36, 0.1, -0.12)
    m.box(0.05, 0.56, 0.03).tilt(z=-28).at(-0.12, 0.04, -0.01).paint("post")


@back("guitar")
def back_guitar(m, v):
    with m.group() as whole:
        m.cylinder(0.17, 0.09, 8).tilt(x=90).at(0, 0.16, 0).paint("crate").use("tint")
        m.cylinder(0.13, 0.09, 8).tilt(x=90).at(0, 0.38, 0).paint("crate").use("tint")
        m.box(0.06, 0.44, 0.05).at(0, 0.46, 0.045).paint("post")
        m.box(0.1, 0.12, 0.05).at(0, 0.88, 0.045).paint("post")
        m.box(0.08, 0.08, 0.02).at(0, 0.24, -0.01).paint("eye")
    whole.tilt(z=26).at(0.16, -0.1, -0.12)
    m.box(0.05, 0.5, 0.03).tilt(z=30).at(0.1, 0.08, -0.01).paint("post")


@back("lamp")
def back_lamp(m, v):
    m.box(0.04, 0.9, 0.04).at(0.18, 0.1, -0.06).paint("post").use("tint")
    m.box(0.04, 0.04, 0.26).at(0.18, 0.96, -0.17).paint("post").use("tint")
    m.box(0.13, 0.03, 0.13).at(0.18, 0.88, -0.27).paint("iron")
    m.box(0.1, 0.13, 0.1).at(0.18, 0.75, -0.27).paint("lantern")
    m.box(0.13, 0.03, 0.13).at(0.18, 0.72, -0.27).paint("iron")
    straps(m)


@back("buoy")
def back_buoy(m, v):
    with m.group() as ring:
        for i in range(8):
            a = i / 8 * math.tau
            piece = m.box(0.17, 0.1, 0.1).tilt(z=-math.degrees(a)).at(0.2 * math.sin(a), 0.2 * math.cos(a), 0)
            piece.paint("canvasRed").use("tint") if i % 2 == 0 else piece.paint("paintWhite")
    ring.at(0, 0.26, -0.07)


@back("barrel")
def back_barrel(m, v):
    m.lathe([(0.14, 0.04), (0.18, 0.18), (0.18, 0.32), (0.14, 0.48)], 8).at(0, 0, -0.16).paint("barrel").use("tint")
    for y in (0.13, 0.34):
        m.cylinder(0.185, 0.035, 8).at(0, y, -0.16).paint("iron")
    straps(m)


# Earned back items.
@back("shell")
def back_shell(m, v):
    m.lathe([(0.3, 0.0), (0.27, 0.07), (0.15, 0.17), (0.0, 0.19)], 8).scale(1, 1, 1.12).tilt(x=-90).at(0, 0.24, -0.02).paint("bronze").use("tint")
    m.lathe([(0.33, 0.0), (0.32, 0.05), (0.0, 0.051)], 8).scale(1, 1, 1.12).tilt(x=-90).at(0, 0.24, 0.0).paint("crateDark")
    for x, y in ((0, 0.24), (-0.14, 0.34), (0.14, 0.34), (-0.14, 0.14), (0.14, 0.14)):
        m.box(0.1, 0.1, 0.04).tilt(z=45).at(x, y - 0.07, -0.2 if x == 0 else -0.14).paint("bronzeDark")


@back("tenthlamp")
def back_tenthlamp(m, v):
    # The tenth lamp, on a hook over the shoulder, so that whoever follows can see where to step.
    m.box(0.07, 0.62, 0.07).at(0.12, 0.02, -0.1).paint("bogWood")
    m.box(0.07, 0.07, 0.34).at(0.12, 0.62, -0.23).paint("bogWood")
    m.box(0.02, 0.09, 0.02).at(0.12, 0.54, -0.36).paint("iron")
    m.box(0.2, 0.05, 0.2).at(0.12, 0.5, -0.36).paint("bronze").use("tint")
    m.box(0.15, 0.17, 0.15).at(0.12, 0.33, -0.36).paint("lantern")
    m.box(0.2, 0.04, 0.2).at(0.12, 0.29, -0.36).paint("bronze").use("tint")
    m.box(0.4, 0.05, 0.05).tilt(z=38).at(0, 0.26, -0.03).paint("crateDark")


@back("rays")
def back_rays(m, v):
    for side in (-1, 1):
        for i, (length, tall) in enumerate(((0.2, 0.42), (0.2, 0.3), (0.18, 0.17), (0.12, 0.07))):
            x = side * (0.12 + sum((0.2, 0.2, 0.18)[:i]) + 0.02)
            m.box(length + 0.02, tall, 0.045).tilt(z=side * -14).at(x, 0.18 + i * 0.075, -0.07 - i * 0.02).paint("dropRock").use("tint")
            m.box(length + 0.02, 0.05, 0.05).tilt(z=side * -14).at(x, 0.17 + i * 0.075, -0.07 - i * 0.02).paint("sparkAqua")
    m.box(0.2, 0.4, 0.08).at(0, 0.16, -0.05).paint("dropRock").use("tint")
    m.box(0.05, 0.5, 0.05).tilt(x=-12).at(0, -0.3, -0.14).paint("dropRock").use("tint")


@back("tide")
def back_tide(m, v):
    """A mane of fins with light along their edges, from the serpent's own back."""
    for lean, long in ((-58, 0.62), (-30, 0.82), (0, 0.95), (30, 0.82), (58, 0.62)):
        with m.group() as fin:
            flat = lambda y, w, z: [(-w, y, z - 0.02), (w, y, z - 0.02), (w, y, z + 0.02), (-w, y, z + 0.02)]
            cloth(m.loft([flat(0, 0.05, 0), flat(long * 0.55, 0.12, -0.05), flat(long, 0.015, -0.2)]), "finViolet" if lean % 60 else "serpentMid")
            m.loft([flat(0.05, 0.02, -0.03), flat(long * 0.55, 0.03, -0.085), flat(long * 0.98, 0.012, -0.225)]).paint("finEdge").use("flame")
        fin.tilt(x=-14, z=lean).at(-lean * 0.0016, 0.02, -0.06)
    second(m.box(0.26, 0.3, 0.07).at(0, -0.14, -0.03), "serpentDeep")
    m.lathe([(0.075, 0), (0.075, 0.04)], 8).tilt(x=-90).at(0, 0.0, -0.06).paint("moonWhite").use("flame")


@back("bigfish")
def back_bigfish(m, v):
    with m.group() as fish:
        m.lathe([(0.0, 0.0), (0.12, 0.1), (0.18, 0.34), (0.15, 0.58), (0.06, 0.8), (0.0, 0.81)], 8).scale(0.72, 1, 1).paint("fishBlue").use("tint")
        m.lathe([(0.0, 0.03), (0.1, 0.12), (0.15, 0.34), (0.11, 0.58), (0.0, 0.7)], 8).scale(0.6, 1, 0.9).at(0.045, 0, -0.03).paint("fishSilver")
        for lean in (-34, 34):
            m.box(0.05, 0.24, 0.1).tilt(x=lean).at(0, 0.76, 0).paint("fishBlue").use("tint")
        for side in (-1, 1):
            m.box(0.03, 0.05, 0.05).at(side * 0.09, 0.12, 0.02).paint("eye")
    fish.tilt(z=20).at(0.12, -0.12, -0.2)
    m.box(0.42, 0.05, 0.36).tilt(z=20).at(0.02, 0.22, -0.17).paint("rope")
    straps(m)

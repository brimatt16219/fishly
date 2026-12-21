"""
Parts a character wears: faces, hair, hats and back items. The game hangs
them on the character's joints and colours them from the player's look.

Each is named `<part>-<style>` after the look catalogue in
packages/content/src/looks.ts, and `sits="joint"`: its origin is the joint
it hangs from, not the ground.

- Faces, hair and hats hang from the neck. The head is a box 0.46 wide,
  0.42 deep, from 0.02 to 0.48 high, facing +z.
- Back items hang from the back of the body: z = 0 is the back's surface,
  the body is behind (+z), and y = 0 is the waist.

Surfaces painted with `.use("tint")` take the colour the player chose for the
part, `skin` and `hair` take those colours, and `crown` is hair that is
hidden when a hat is worn. The paint given to those is only for Blender and
the gallery.
"""

from kit import model

TOP = 0.48
FRONT = 0.21
BACK = -0.21
EYE_Y = 0.27


def eyes(m, width=0.09, height=0.1, y=EYE_Y, apart=0.11):
    for x in (-apart, apart):
        m.box(width, height, 0.03).at(x, y - height / 2, FRONT).paint("eye")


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


# ---------------------------------------------------------------- hats


def hat(name):
    return model("hat-" + name, "character", sits="joint")


@hat("straw")
def hat_straw(m, v):
    m.cylinder(0.44, 0.05, 8).at(0, TOP, 0).paint("rope").use("tint")
    m.cylinder(0.23, 0.16, 8, top=0.2).at(0, TOP + 0.04, 0).paint("rope").use("tint")
    m.cylinder(0.235, 0.05, 8).at(0, TOP + 0.05, 0).paint("canvasRed")


@hat("cap")
def hat_cap(m, v):
    m.box(0.5, 0.14, 0.48).at(0, TOP - 0.02, 0).paint("canvasBlue").use("tint")
    m.box(0.36, 0.05, 0.22).at(0, TOP - 0.02, 0.32).paint("canvasBlue").use("tint")
    m.box(0.08, 0.04, 0.08).at(0, TOP + 0.12, 0).paint("canvasBlue").use("tint")


@hat("beanie")
def hat_beanie(m, v):
    m.box(0.5, 0.2, 0.46).at(0, TOP - 0.04, 0).paint("canvasRed").use("tint")
    m.box(0.54, 0.08, 0.5).at(0, TOP - 0.08, 0).paint("canvasRed").use("tint")
    m.ball(0.08).at(0, TOP + 0.14, 0).paint("canvas")


@hat("bucket")
def hat_bucket(m, v):
    m.lathe([(0.37, TOP - 0.04), (0.29, TOP + 0.04), (0.25, TOP + 0.2), (0.0, TOP + 0.21)], 8).paint(
        "net"
    ).use("tint")


@hat("sunhat")
def hat_sunhat(m, v):
    m.cylinder(0.56, 0.04, 10).at(0, TOP + 0.01, 0).paint("woodPale").use("tint")
    m.cylinder(0.24, 0.18, 10, top=0.22).at(0, TOP + 0.03, 0).paint("woodPale").use("tint")
    m.cylinder(0.245, 0.05, 10).at(0, TOP + 0.05, 0).paint("canvasBlue")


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

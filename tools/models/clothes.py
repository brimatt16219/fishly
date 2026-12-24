"""
Clothes: tops, trousers and skirts, and shoes. What is worn on the head, the
face, the neck, the hands and the back is in character.py.

A character bends at the shoulders, elbows, hips and knees, so a garment is
several models, one for each joint it covers, named `<part>-<style>-<joint>`:

- `torso` hangs from the waist: y = 0 is the waist and y = 0.6 the neck.
- `waist` is the belt of a pair of trousers. The game leaves it out under a top
  whose row in the catalogue says `over`, as that top hangs outside, and the
  bib of overalls (their `torso`) under a coat.
- `hips` hangs from the waist too, but does not lean with the back: skirts. A
  skirt is left out under a dress.
- `upper` hangs from the shoulder, `lower` from the elbow, `thigh` from the
  hip and `shin` from the knee, all going down from y = 0. Left and right
  share one model. Shoes are a `shin` as well: the ground is y = -0.32.

They are cut for the sturdy build, whose sizes are below, and the game
stretches them sideways for the others. A garment brings the skin it leaves
bare. `tint` is the colour the player chose, and `trim` the second one.
"""

from kit import model

WIDTH = 0.6
DEPTH = 0.34
HEIGHT = 0.6
FRONT = DEPTH / 2
ARM = 0.17
UPPER = 0.3
WRIST = 0.15
LOWER = 0.3
LEG = 0.21
THIGH = 0.34
CALF = 0.19
SHIN = 0.32


def piece(part, style, joint):
    return model("{:s}-{:s}-{:s}".format(part, style, joint), "character", sits="joint")


def tint(shape, color="canvasBlue"):
    return shape.paint(color).use("tint")


def trim(shape, color="canvas"):
    return shape.paint(color).use("trim")


def skin(shape):
    return shape.paint("skinLight").use("skin")


# ---------------------------------------------------------------- tops


def chest(m, thick=0.0, low=0.0):
    """The body of a top. `thick` is how far it stands off the body, `low` where it ends."""
    return m.box(WIDTH + thick, HEIGHT - low, DEPTH + thick).at(0, low, 0)


def collar(m, thick=0.0):
    for side in (-1, 1):
        trim(m.box(0.13, 0.07, 0.04).tilt(z=side * 24).at(side * 0.08, 0.53, FRONT + thick / 2))


def buttons(m, thick=0.0, color="brass", count=3, x=0.0):
    for i in range(count):
        m.box(0.045, 0.045, 0.03).at(x, 0.42 - i * 0.14, FRONT + thick / 2).paint(color)


def sleeve(m, length=UPPER, thick=0.0):
    """The upper arm, sleeved for this much of it and bare below."""
    tint(m.box(ARM + thick, length, ARM + thick).at(0, -length, 0))
    if length < UPPER - 0.01:
        skin(m.box(ARM - 0.02, UPPER - length, ARM - 0.02).at(0, -UPPER, 0))


def forearm(m, length=0.0, thick=0.0):
    """The lower arm, sleeved for this much of it and bare below."""
    if length > 0:
        tint(m.box(WRIST + 0.01 + thick, length, WRIST + 0.01 + thick).at(0, -length, 0))
    if length < LOWER - 0.01:
        skin(m.box(WRIST, LOWER - length, WRIST).at(0, -LOWER, 0))


def cuff(m, at, wide=WRIST + 0.03, tall=0.05):
    trim(m.box(wide, tall, wide).at(0, at, 0))


def hem(wide, y):
    """The outline of a skirt at one height: the body's box with its corners cut."""
    w, d, cut = wide, DEPTH / 2 + (wide - WIDTH / 2) * 0.9, 0.02 + (wide - WIDTH / 2) * 0.4
    return [
        (cut - w, y, -d),
        (w - cut, y, -d),
        (w, y, cut - d),
        (w, y, d - cut),
        (w - cut, y, d),
        (cut - w, y, d),
        (-w, y, d - cut),
        (-w, y, cut - d),
    ]


def flare(m, top, low, wide_top, wide_low):
    """A skirt, from half this wide at `top` down to `low`."""
    return m.loft([hem(wide_low, low), hem(wide_top, top)])


def pleat(m, x, top, low, wide_top, wide_low, side):
    """One strip down the front or the back of a skirt."""
    ends = []
    for y, wide in ((low, wide_low), (top, wide_top)):
        at = x * wide / wide_top
        z = side * (DEPTH / 2 + (wide - WIDTH / 2) * 0.9)
        ends.append([(at - 0.022, y, z - 0.01), (at + 0.022, y, z - 0.01), (at + 0.022, y, z + 0.01), (at - 0.022, y, z + 0.01)])
    return m.loft(ends)


def bare_arms(style):
    @piece("topStyle", style, "upper")
    def upper(m, v):
        skin(m.box(ARM - 0.02, UPPER, ARM - 0.02).at(0, -UPPER, 0))

    @piece("topStyle", style, "lower")
    def lower(m, v):
        forearm(m)


def short_sleeves(style, length=0.17, edge=True):
    @piece("topStyle", style, "upper")
    def upper(m, v):
        sleeve(m, length, 0.02)
        if edge:
            cuff(m, -length, ARM + 0.035, 0.04)

    @piece("topStyle", style, "lower")
    def lower(m, v):
        forearm(m)


def long_sleeves(style, thick=0.0, edge=True):
    @piece("topStyle", style, "upper")
    def upper(m, v):
        sleeve(m, UPPER, thick)

    @piece("topStyle", style, "lower")
    def lower(m, v):
        forearm(m, 0.24, thick)
        if edge:
            cuff(m, -0.24, WRIST + 0.03 + thick)


@piece("topStyle", "shirt", "torso")
def shirt(m, v):
    tint(chest(m))
    collar(m)
    buttons(m, color="canvas")


@piece("topStyle", "shirt", "upper")
def shirt_upper(m, v):
    sleeve(m)
    cuff(m, -UPPER, ARM + 0.02)


@piece("topStyle", "shirt", "lower")
def shirt_lower(m, v):
    forearm(m)


@piece("topStyle", "tee", "torso")
def tee(m, v):
    tint(chest(m, 0.02))
    trim(m.box(0.3, 0.05, DEPTH + 0.04).at(0, 0.56, 0))


short_sleeves("tee")


@piece("topStyle", "tank", "torso")
def tank(m, v):
    skin(m.box(WIDTH - 0.02, 0.2, DEPTH - 0.02).at(0, 0.4, 0))
    tint(m.box(WIDTH + 0.02, 0.42, DEPTH + 0.02).at(0, 0, 0))
    for side in (-1, 1):
        tint(m.box(0.1, 0.19, DEPTH + 0.02).at(side * 0.15, 0.42, 0))
    trim(m.box(WIDTH + 0.03, 0.05, DEPTH + 0.03).at(0, 0.0, 0))


bare_arms("tank")


@piece("topStyle", "jumper", "torso")
def jumper(m, v):
    tint(chest(m, 0.04))
    trim(m.box(WIDTH + 0.06, 0.08, DEPTH + 0.06).at(0, 0, 0))
    trim(m.box(0.4, 0.07, DEPTH + 0.05).at(0, 0.55, 0))


long_sleeves("jumper", 0.03)


@piece("topStyle", "striped", "torso")
def striped(m, v):
    tint(chest(m))
    for y in (0.16, 0.3, 0.44):
        trim(m.box(WIDTH + 0.01, 0.06, DEPTH + 0.01).at(0, y, 0))


@piece("topStyle", "striped", "upper")
def striped_upper(m, v):
    sleeve(m)
    for y in (-0.13, -0.26):
        trim(m.box(ARM + 0.01, 0.05, ARM + 0.01).at(0, y, 0))


@piece("topStyle", "striped", "lower")
def striped_lower(m, v):
    forearm(m, 0.22)
    for y in (-0.1, -0.21):
        trim(m.box(WRIST + 0.02, 0.05, WRIST + 0.02).at(0, y, 0))


@piece("topStyle", "checked", "torso")
def checked(m, v):
    tint(chest(m, 0.01))
    for x in (-0.18, 0.0, 0.18):
        trim(m.box(0.035, HEIGHT - 0.04, DEPTH + 0.02).at(x, 0.02, 0))
    for y in (0.2, 0.36):
        trim(m.box(WIDTH + 0.02, 0.035, DEPTH + 0.02).at(0, y, 0))
    collar(m, 0.02)


@piece("topStyle", "checked", "upper")
def checked_upper(m, v):
    sleeve(m)
    trim(m.box(ARM + 0.01, 0.035, ARM + 0.01).at(0, -0.17, 0))
    trim(m.box(0.035, UPPER, ARM + 0.01).at(0, -UPPER, 0))


@piece("topStyle", "checked", "lower")
def checked_lower(m, v):
    forearm(m, 0.1)
    cuff(m, -0.1)


@piece("topStyle", "waistcoat", "torso")
def waistcoat(m, v):
    trim(chest(m))
    tint(m.box(WIDTH + 0.02, 0.5, 0.24).at(0, 0.06, -0.06))
    for side in (-1, 1):
        tint(m.box(0.2, 0.44, 0.06).at(side * 0.205, 0.06, FRONT - 0.015))
        tint(m.box(0.12, 0.1, 0.06).tilt(z=side * 14).at(side * 0.23, 0.48, FRONT - 0.015))
        tint(m.box(0.12, 0.26, 0.06).at(side * 0.07, 0.03, FRONT - 0.015))
    buttons(m, 0.03, count=2)


@piece("topStyle", "waistcoat", "upper")
def waistcoat_upper(m, v):
    trim(m.box(ARM, UPPER, ARM).at(0, -UPPER, 0))


@piece("topStyle", "waistcoat", "lower")
def waistcoat_lower(m, v):
    trim(m.box(WRIST + 0.02, 0.09, WRIST + 0.02).at(0, -0.09, 0))
    skin(m.box(WRIST, LOWER - 0.09, WRIST).at(0, -LOWER, 0))


def open_front(m, thick, low=0.0):
    """A jacket hanging open over a shirt in the second colour."""
    trim(chest(m))
    tint(m.box(WIDTH + thick, HEIGHT - low, DEPTH + thick / 2 - 0.06).at(0, low, -0.03 - thick / 4))
    for side in (-1, 1):
        tint(m.box(0.2, HEIGHT - low, 0.1).at(side * (WIDTH / 2 + thick / 2 - 0.1), low, FRONT - 0.03))
        tint(m.box(0.09, 0.2, 0.04).tilt(z=side * 10).at(side * 0.15, 0.4, FRONT + 0.02))


@piece("topStyle", "jacket", "torso")
def jacket(m, v):
    open_front(m, 0.05)
    for side in (-1, 1):
        m.box(0.1, 0.03, 0.03).at(side * 0.22, 0.2, FRONT + 0.02).paint("post")


long_sleeves("jacket", 0.03, edge=False)


@piece("topStyle", "hoodie", "torso")
def hoodie(m, v):
    tint(chest(m, 0.04))
    tint(m.box(0.44, 0.17, 0.16).tilt(x=-14).at(0, 0.45, -FRONT - 0.03))
    tint(m.box(0.32, 0.15, 0.04).at(0, 0.1, FRONT + 0.02))
    trim(m.box(WIDTH + 0.05, 0.05, DEPTH + 0.05).at(0, 0, 0))
    for side in (-1, 1):
        trim(m.box(0.03, 0.16, 0.03).at(side * 0.07, 0.38, FRONT + 0.025))


long_sleeves("hoodie", 0.03)


@piece("topStyle", "sailor", "torso")
def sailor(m, v):
    tint(chest(m, 0.02))
    trim(m.box(0.46, 0.24, 0.04).at(0, 0.36, -FRONT - 0.02))
    trim(m.box(0.5, 0.05, DEPTH + 0.05).at(0, 0.56, 0))
    for side in (-1, 1):
        trim(m.box(0.1, 0.24, 0.04).tilt(z=side * 26).at(side * 0.11, 0.35, FRONT + 0.015))
    m.box(0.09, 0.09, 0.05).at(0, 0.29, FRONT + 0.02).paint("canvasRed")
    m.box(0.05, 0.14, 0.04).at(0, 0.17, FRONT + 0.02).paint("canvasRed")


long_sleeves("sailor")


@piece("topStyle", "puffer", "torso")
def puffer(m, v):
    for i in range(4):
        tint(m.box(WIDTH + 0.08, 0.13, DEPTH + 0.1).bevel(0.025).at(0, i * 0.14, 0))
    trim(m.box(WIDTH - 0.02, HEIGHT, DEPTH - 0.02).at(0, 0, 0))
    trim(m.box(0.05, 0.54, 0.03).at(0, 0.02, FRONT + 0.045))


@piece("topStyle", "puffer", "upper")
def puffer_upper(m, v):
    for i in range(2):
        tint(m.box(ARM + 0.06, 0.14, ARM + 0.06).bevel(0.02).at(0, -0.14 - i * 0.15, 0))


@piece("topStyle", "puffer", "lower")
def puffer_lower(m, v):
    tint(m.box(WRIST + 0.07, 0.13, WRIST + 0.07).bevel(0.02).at(0, -0.14, 0))
    cuff(m, -0.22, WRIST + 0.04, 0.08)
    skin(m.box(WRIST, LOWER, WRIST).at(0, -LOWER, 0))


@piece("topStyle", "poncho", "torso")
def poncho(m, v):
    tint(m.lathe([(0.5, 0.06), (0.36, 0.44), (0.24, 0.6), (0.0, 0.61)], 8).scale(1, 1, 0.66))
    trim(m.lathe([(0.485, 0.12), (0.465, 0.18), (0.0, 0.181)], 8).scale(1.02, 1, 0.68))
    trim(m.lathe([(0.42, 0.29), (0.395, 0.35), (0.0, 0.351)], 8).scale(1.02, 1, 0.68))


@piece("topStyle", "poncho", "upper")
def poncho_upper(m, v):
    trim(m.box(ARM - 0.02, UPPER, ARM - 0.02).at(0, -UPPER, 0))


@piece("topStyle", "poncho", "lower")
def poncho_lower(m, v):
    forearm(m)


@piece("topStyle", "raincoat", "torso")
def raincoat(m, v):
    tint(chest(m, 0.05), "clothMustard")
    tint(m.box(0.46, 0.18, 0.16).tilt(x=-14).at(0, 0.44, -FRONT - 0.04), "clothMustard")
    trim(m.box(0.06, HEIGHT - 0.04, 0.03).at(0, 0, FRONT + 0.03))
    for y in (0.14, 0.3, 0.46):
        m.box(0.13, 0.035, 0.03).at(0, y, FRONT + 0.045).paint("iron")


@piece("topStyle", "raincoat", "hips")
def raincoat_hips(m, v):
    tint(flare(m, 0.04, -0.24, 0.345, 0.4), "clothMustard")
    trim(flare(m, -0.21, -0.27, 0.4, 0.41))


long_sleeves("raincoat", 0.04)


@piece("topStyle", "longcoat", "torso")
def longcoat(m, v):
    open_front(m, 0.06)
    for side in (-1, 1):
        m.box(0.045, 0.045, 0.03).at(side * 0.14, 0.14, FRONT + 0.025).paint("brass")
        m.box(0.045, 0.045, 0.03).at(side * 0.14, 0.28, FRONT + 0.025).paint("brass")


def tails(m, low, wide=0.24, color="canvasBlue"):
    """The skirts of a coat that hangs open in front."""
    tint(m.box(WIDTH + 0.08, 0.06 - low, 0.07).tilt(x=5).at(0, low, -FRONT - 0.03), color)
    for side in (-1, 1):
        tint(m.box(0.07, 0.06 - low, DEPTH + 0.04).at(side * (WIDTH / 2 + 0.01), low, -0.01), color)
        tint(m.box(wide - 0.06, 0.06 - low, 0.06).at(side * 0.23, low, FRONT + 0.01), color)


@piece("topStyle", "longcoat", "hips")
def longcoat_hips(m, v):
    tails(m, -0.36)


long_sleeves("longcoat", 0.04)


@piece("topStyle", "homeward", "torso")
def homeward(m, v):
    """The coat from under the eighth bench: quilted, a shell of patches on its back, a collar to hide in."""
    open_front(m, 0.07)
    for i in range(3):
        for j in range(2):
            tint(m.box(0.17, 0.2, 0.05).bevel(0.02).at(-0.18 + i * 0.18, 0.04 + j * 0.22, -FRONT - 0.07), "canvasBlue")
            if (i + j) % 2:
                m.box(0.12, 0.15, 0.05).at(-0.18 + i * 0.18, 0.065 + j * 0.22, -FRONT - 0.082).paint("clothMustard")
    m.box(WIDTH + 0.1, 0.13, DEPTH + 0.12).at(0, 0.4, -0.02).paint("furPale")
    for y in (0.1, 0.25):
        m.box(0.12, 0.05, 0.04).at(0, y, FRONT + 0.05).paint("woodPale")


@piece("topStyle", "homeward", "hips")
def homeward_hips(m, v):
    tails(m, -0.42, 0.26)
    m.box(WIDTH + 0.12, 0.06, 0.09).at(0, -0.42, -FRONT - 0.05).paint("furPale")


long_sleeves("homeward", 0.05)


@piece("topStyle", "tunic", "torso")
def tunic(m, v):
    tint(chest(m, 0.03))
    trim(m.box(0.1, 0.2, 0.03).at(0, 0.4, FRONT + 0.015))
    m.box(WIDTH + 0.05, 0.07, DEPTH + 0.05).at(0, 0.07, 0).paint("post")
    m.box(0.09, 0.09, 0.03).at(0, 0.06, FRONT + 0.03).paint("brass")


@piece("topStyle", "tunic", "hips")
def tunic_hips(m, v):
    tint(flare(m, 0.08, -0.16, 0.34, 0.39))
    trim(flare(m, -0.13, -0.19, 0.39, 0.4))


long_sleeves("tunic", 0.02)


@piece("topStyle", "dress", "torso")
def dress(m, v):
    tint(chest(m, 0.02), "canvasRed")
    trim(m.box(0.34, 0.06, DEPTH + 0.04).at(0, 0.55, 0))
    trim(m.box(WIDTH + 0.04, 0.06, DEPTH + 0.04).at(0, 0.08, 0))


@piece("topStyle", "dress", "hips")
def dress_hips(m, v):
    tint(flare(m, 0.1, -0.36, 0.33, 0.47), "canvasRed")
    trim(flare(m, -0.33, -0.4, 0.47, 0.485))


short_sleeves("dress", 0.13)


@piece("topStyle", "sundress", "torso")
def sundress(m, v):
    skin(m.box(WIDTH - 0.02, 0.22, DEPTH - 0.02).at(0, 0.38, 0))
    tint(m.box(WIDTH + 0.02, 0.42, DEPTH + 0.02).at(0, 0, 0), "canvasRed")
    for side in (-1, 1):
        tint(m.box(0.05, 0.19, DEPTH + 0.02).at(side * 0.16, 0.42, 0), "canvasRed")
    trim(m.box(WIDTH + 0.04, 0.09, DEPTH + 0.04).at(0, 0.06, 0))
    for side in (-1, 1):
        trim(m.box(0.13, 0.1, 0.05).tilt(z=side * 16).at(side * 0.08, 0.06, -FRONT - 0.03))


@piece("topStyle", "sundress", "hips")
def sundress_hips(m, v):
    tint(flare(m, 0.08, -0.24, 0.33, 0.5), "canvasRed")
    trim(flare(m, -0.1, -0.15, 0.43, 0.455))


bare_arms("sundress")


@piece("topStyle", "robe", "torso")
def robe(m, v):
    tint(chest(m, 0.03), "clothPurple")
    for side in (-1, 1):
        trim(m.box(0.08, 0.48, 0.03).tilt(z=side * 16).at(side * 0.02, 0.12, FRONT + 0.015))
    trim(m.box(WIDTH + 0.05, 0.12, DEPTH + 0.05).at(0, 0.06, 0))


@piece("topStyle", "robe", "hips")
def robe_hips(m, v):
    tint(flare(m, 0.08, -0.5, 0.34, 0.42), "clothPurple")
    trim(flare(m, -0.47, -0.53, 0.42, 0.43))


@piece("topStyle", "robe", "upper")
def robe_upper(m, v):
    sleeve(m, UPPER, 0.04)


@piece("topStyle", "robe", "lower")
def robe_lower(m, v):
    tint(m.box(WRIST + 0.09, 0.18, WRIST + 0.09).at(0, -0.19, 0), "clothPurple")
    trim(m.box(WRIST + 0.1, 0.04, WRIST + 0.1).at(0, -0.2, 0))
    skin(m.box(WRIST, LOWER, WRIST).at(0, -LOWER, 0))


# Earned: a captain's coat with gold on the shoulders, for the page of the open sea.
@piece("topStyle", "captain", "torso")
def captain(m, v):
    tint(chest(m, 0.05), "clothNavy")
    trim(m.box(0.2, 0.3, 0.03).at(0, 0.3, FRONT + 0.025))
    for side in (-1, 1):
        tint(m.box(0.12, 0.34, 0.04).tilt(z=side * 12).at(side * 0.12, 0.27, FRONT + 0.025), "clothNavy")
        for y in (0.12, 0.24, 0.36):
            m.box(0.05, 0.05, 0.03).at(side * 0.18, y, FRONT + 0.045).paint("sunGold")
        m.box(0.16, 0.05, 0.24).at(side * 0.25, 0.59, 0).paint("sunGold")
        m.box(0.05, 0.07, 0.22).at(side * 0.33, 0.54, 0).paint("clothMustard")
    m.box(WIDTH + 0.07, 0.07, DEPTH + 0.07).at(0, 0.02, 0).paint("sunGold")


@piece("topStyle", "captain", "hips")
def captain_hips(m, v):
    tails(m, -0.34, color="clothNavy")
    for side in (-1, 1):
        m.box(0.03, 0.4, 0.07).at(side * 0.13, -0.34, FRONT + 0.015).paint("sunGold")


@piece("topStyle", "captain", "upper")
def captain_upper(m, v):
    tint(m.box(ARM + 0.03, UPPER, ARM + 0.03).at(0, -UPPER, 0), "clothNavy")


@piece("topStyle", "captain", "lower")
def captain_lower(m, v):
    tint(m.box(WRIST + 0.05, 0.15, WRIST + 0.05).at(0, -0.15, 0), "clothNavy")
    trim(m.box(WRIST + 0.07, 0.1, WRIST + 0.07).at(0, -0.24, 0))
    m.box(WRIST + 0.075, 0.03, WRIST + 0.075).at(0, -0.17, 0).paint("sunGold")
    skin(m.box(WRIST, LOWER, WRIST).at(0, -LOWER, 0))


# Earned: rows of scales in two colours, for fish caught in many coats.
def scale_rows(m, width, depth, rows, top, step=0.12):
    for i in range(rows):
        paint = tint if i % 2 == 0 else trim
        paint(m.box(width + 0.02, step + 0.01, depth + 0.02).at(0, top - (i + 1) * step, 0), "clothTeal")
        count = max(1, int(width / 0.15))
        for n in range(count):
            x = (n - (count - 1) / 2) * width / count
            for side in (-1, 1):
                paint(
                    m.box(0.07, 0.07, 0.03).turn(0).tilt(z=45).at(x, top - (i + 1) * step - 0.035, side * depth / 2),
                    "clothTeal",
                )


@piece("topStyle", "scales", "torso")
def scales(m, v):
    scale_rows(m, WIDTH, DEPTH, 5, 0.6)
    m.box(0.36, 0.06, DEPTH + 0.05).at(0, 0.55, 0).paint("sunGold")


@piece("topStyle", "scales", "upper")
def scales_upper(m, v):
    scale_rows(m, ARM, ARM, 2, 0.0, 0.14)


@piece("topStyle", "scales", "lower")
def scales_lower(m, v):
    forearm(m, 0.2)
    m.box(WRIST + 0.03, 0.05, WRIST + 0.03).at(0, -0.23, 0).paint("sunGold")


# For fifteen weekly cards: a long coat with the tide going up it in three bands.
def tide_band(m, width, depth, y):
    trim(m.box(width + 0.02, 0.05, depth + 0.02).at(0, y, 0), "clothTeal")
    count = max(2, round(width / 0.13))
    for n in range(count):
        x = (n - (count - 1) / 2) * width / count
        for side in (-1, 1):
            trim(m.box(width / count * 0.6, 0.05, 0.03).at(x, y + 0.045, side * depth / 2), "clothTeal")


@piece("topStyle", "tides", "torso")
def tides(m, v):
    tint(chest(m, 0.05), "clothNavy")
    for y in (0.08, 0.26):
        tide_band(m, WIDTH + 0.05, DEPTH + 0.05, y)
    m.box(0.05, 0.6, 0.03).at(0, 0, FRONT + 0.045).paint("sunGold")
    for side in (-1, 1):
        tint(m.box(0.13, 0.1, 0.34).tilt(z=side * 14).at(side * 0.14, 0.56, 0), "clothNavy")
    m.ball(0.04).at(0, 0.45, FRONT + 0.05).paint("moonWhite")


@piece("topStyle", "tides", "hips")
def tides_hips(m, v):
    tails(m, -0.42, color="clothNavy")
    for side in (-1, 1):
        trim(m.box(0.05, 0.42, 0.03).at(side * 0.13, -0.38, FRONT + 0.02), "clothTeal")


@piece("topStyle", "tides", "upper")
def tides_upper(m, v):
    tint(m.box(ARM + 0.04, UPPER, ARM + 0.04).at(0, -UPPER, 0), "clothNavy")
    tide_band(m, ARM + 0.04, ARM + 0.04, -0.2)


@piece("topStyle", "tides", "lower")
def tides_lower(m, v):
    tint(m.box(WRIST + 0.07, 0.2, WRIST + 0.07).at(0, -0.2, 0), "clothNavy")
    tide_band(m, WRIST + 0.07, WRIST + 0.07, -0.18)
    skin(m.box(WRIST, LOWER, WRIST).at(0, -LOWER, 0))


# ---------------------------------------------------------------- trousers and skirts


def waist(style, belt="tint", extra=None):
    """The band at the waist, over the end of a tucked-in top."""

    @piece("bottomStyle", style, "waist")
    def band(m, v):
        shape = m.box(WIDTH + 0.02, 0.14, DEPTH + 0.02).at(0, 0, 0)
        tint(shape, "clothNavy") if belt == "tint" else trim(shape)
        if extra:
            extra(m)


def legs(style, thigh=THIGH, shin=0.24, wide=0.0, thigh_extra=None, shin_extra=None):
    """Two legs, covered this far down the thigh and the shin, and bare below."""

    @piece("bottomStyle", style, "thigh")
    def upper(m, v):
        if thigh > 0:
            tint(m.box(LEG + wide, thigh, LEG + wide).at(0, -thigh, 0), "clothNavy")
        if thigh < THIGH - 0.01:
            skin(m.box(LEG - 0.02, THIGH - thigh, LEG - 0.02).at(0, -THIGH, 0))
        if thigh_extra:
            thigh_extra(m)

    @piece("bottomStyle", style, "shin")
    def lower(m, v):
        if shin > 0:
            tint(m.box(CALF + wide, shin, CALF + wide).at(0, -shin, 0), "clothNavy")
        if shin < 0.24 - 0.01:
            skin(m.box(CALF - 0.02, 0.26 - shin, CALF - 0.02).at(0, -0.26, 0))
        if shin_extra:
            shin_extra(m)


def belt_buckle(m):
    trim(m.box(WIDTH + 0.03, 0.06, DEPTH + 0.03).at(0, 0.06, 0))
    m.box(0.08, 0.08, 0.03).at(0, 0.05, FRONT + 0.02).paint("brass")


waist("trousers", extra=belt_buckle)
legs("trousers")

waist("shorts", extra=lambda m: trim(m.box(0.03, 0.12, 0.03).at(0.05, 0, FRONT + 0.015)))
legs("shorts", 0.24, 0, 0.03, thigh_extra=lambda m: trim(m.box(LEG + 0.04, 0.04, LEG + 0.04).at(0, -0.25, 0)))

waist("rolled", extra=belt_buckle)
legs(
    "rolled",
    shin=0.1,
    wide=0.01,
    shin_extra=lambda m: trim(m.box(CALF + 0.04, 0.07, CALF + 0.04).at(0, -0.14, 0)),
)

waist("cargo", extra=belt_buckle)


def cargo_pocket(m):
    for side in (-1, 1):
        tint(m.box(0.05, 0.13, 0.15).at(side * (LEG / 2 + 0.02), -0.28, 0), "clothNavy")
        trim(m.box(0.055, 0.04, 0.16).at(side * (LEG / 2 + 0.02), -0.17, 0))


legs("cargo", wide=0.02, thigh_extra=cargo_pocket)

waist("piped", belt="trim")
legs(
    "piped",
    thigh_extra=lambda m: trim(m.box(LEG + 0.015, THIGH, 0.06).at(0, -THIGH, 0)),
    shin_extra=lambda m: trim(m.box(CALF + 0.015, 0.24, 0.06).at(0, -0.24, 0)),
)

waist("patched")


def patches(m):
    trim(m.box(0.13, 0.12, 0.03).tilt(z=8).at(0.01, -0.31, LEG / 2))
    for x in (-0.05, 0.05):
        m.box(0.02, 0.05, 0.02).at(x, -0.28, LEG / 2 + 0.015).paint("canvas")


legs("patched", thigh_extra=patches)

waist("wide", belt="trim")
legs(
    "wide",
    wide=0.03,
    shin_extra=lambda m: (
        tint(m.box(CALF + 0.09, 0.16, CALF + 0.09).at(0, -0.26, 0), "clothNavy"),
        trim(m.box(CALF + 0.1, 0.03, CALF + 0.1).at(0, -0.27, 0)),
    ),
)


def bib(m, top, wide):
    tint(m.box(wide, top - 0.1, 0.05).at(0, 0.1, FRONT + 0.015), "clothNavy")
    tint(m.box(wide - 0.06, top - 0.22, 0.05).at(0, 0.1, -FRONT - 0.015), "clothNavy")
    for side in (-1, 1):
        x = side * (wide / 2 - 0.05)
        trim(m.box(0.07, HEIGHT + 0.035 - top, 0.05).at(x, top - 0.01, FRONT + 0.015))
        trim(m.box(0.07, 0.035, DEPTH + 0.08).at(x, HEIGHT, 0))
        trim(m.box(0.07, HEIGHT + 0.03 - top + 0.12, 0.05).at(x, top - 0.13, -FRONT - 0.015))
        m.box(0.05, 0.05, 0.03).at(x, top - 0.06, FRONT + 0.04).paint("brass")
    tint(m.box(0.18, 0.12, 0.03).at(0, 0.2, FRONT + 0.035), "clothNavy")


def bibbed(style, top, wide):
    @piece("bottomStyle", style, "torso")
    def front(m, v):
        bib(m, top, wide)


waist("overalls")
bibbed("overalls", 0.44, 0.38)
legs("overalls", wide=0.01, shin=0.2, shin_extra=lambda m: trim(m.box(CALF + 0.03, 0.05, CALF + 0.03).at(0, -0.23, 0)))

waist("waders")
bibbed("waders", 0.5, 0.5)
legs("waders", wide=0.05, shin=0.27, shin_extra=lambda m: trim(m.box(CALF + 0.07, 0.05, CALF + 0.07).at(0, -0.06, 0)))


def skirted(style, low, wide_low, stripes=(), pleats=0):
    waist(style, belt="trim")
    legs(style, 0, 0)

    @piece("bottomStyle", style, "hips")
    def skirt(m, v):
        tint(flare(m, 0.06, low, 0.33, wide_low), "clothNavy")
        for y in stripes:
            share = (0.06 - y) / (0.06 - low)
            wide = 0.33 + (wide_low - 0.33) * share
            trim(flare(m, y + 0.045, y, wide, wide + 0.012))
        for i in range(pleats):
            x = (i - (pleats - 1) / 2) * 0.5 / pleats
            for side in (-1, 1):
                trim(pleat(m, x, 0.05, low + 0.01, 0.33, wide_low, side))


skirted("skirt", -0.24, 0.43, (-0.22,))
skirted("longskirt", -0.5, 0.44, (-0.3, -0.48))
skirted("pleated", -0.26, 0.42, (), 4)


# ---------------------------------------------------------------- shoes


def shoe(style):
    return piece("shoeStyle", style, "shin")


GROUND = -SHIN


def foot(m, thick=0.0, height=0.1, sole=None):
    tint(m.box(LEG + thick, height, LEG + 0.08 + thick).at(0, GROUND, 0.04), "post")
    if sole:
        m.box(LEG + thick + 0.02, 0.035, LEG + 0.1 + thick).at(0, GROUND, 0.04).paint(sole)


@shoe("shoes")
def shoes(m, v):
    foot(m)


@shoe("deck")
def deck_shoes(m, v):
    foot(m, sole="canvas")
    for z in (0.08, 0.13):
        m.box(0.11, 0.025, 0.025).at(0, GROUND + 0.09, z).paint("canvas")


@shoe("boots")
def boots(m, v):
    foot(m, 0.01, sole="post")
    tint(m.box(CALF + 0.03, 0.16, CALF + 0.03).at(0, GROUND + 0.08, 0), "post")
    for y in (0.12, 0.18):
        m.box(0.12, 0.025, 0.025).at(0, GROUND + y, CALF / 2 + 0.02).paint("rope")


@shoe("wellies")
def wellies(m, v):
    foot(m, 0.02, sole="iron")
    tint(m.box(CALF + 0.05, 0.22, CALF + 0.05).at(0, GROUND + 0.08, 0), "clothGreen")
    m.box(CALF + 0.06, 0.035, CALF + 0.06).at(0, GROUND + 0.28, 0).paint("canvas")


@shoe("folded")
def folded_boots(m, v):
    foot(m, 0.01, sole="post")
    tint(m.box(CALF + 0.03, 0.2, CALF + 0.03).at(0, GROUND + 0.08, 0), "post")
    tint(m.box(CALF + 0.08, 0.08, CALF + 0.08).at(0, GROUND + 0.22, 0), "post")
    m.box(0.07, 0.06, 0.03).at(0, GROUND + 0.09, LEG / 2 + 0.07).paint("brass")


@shoe("hightops")
def hightops(m, v):
    foot(m, sole="paintWhite")
    tint(m.box(CALF + 0.02, 0.1, CALF + 0.02).at(0, GROUND + 0.08, 0), "canvasRed")
    m.box(LEG + 0.015, 0.06, 0.06).at(0, GROUND + 0.03, 0.17).paint("paintWhite")
    m.box(0.09, 0.08, 0.03).at(0, GROUND + 0.09, CALF / 2 + 0.015).paint("paintWhite")


@shoe("sandals")
def sandals(m, v):
    skin(m.box(LEG - 0.04, 0.08, LEG + 0.04).at(0, GROUND + 0.03, 0.04))
    skin(m.box(CALF - 0.02, 0.1, CALF - 0.02).at(0, GROUND + 0.04, 0))
    tint(m.box(LEG, 0.035, LEG + 0.09).at(0, GROUND, 0.04), "post")
    for z in (0.02, 0.12):
        tint(m.box(LEG - 0.01, 0.09, 0.04).at(0, GROUND + 0.03, z), "post")


@shoe("clogs")
def clogs(m, v):
    foot(m, 0.03, 0.11, sole="crateDark")
    tint(m.box(0.12, 0.07, 0.08).at(0, GROUND + 0.05, 0.19), "crate")


@shoe("slippers")
def slippers(m, v):
    foot(m, 0.02, 0.08)
    m.ball(0.04).at(0, GROUND + 0.06, 0.16).paint("canvas")
    skin(m.box(CALF - 0.02, 0.08, CALF - 0.02).at(0, GROUND + 0.06, 0))


@shoe("barefoot")
def barefoot(m, v):
    skin(m.box(LEG - 0.04, 0.08, LEG + 0.04).at(0, GROUND, 0.04))
    skin(m.box(CALF - 0.02, 0.1, CALF - 0.02).at(0, GROUND + 0.04, 0))

"""
Guilds (tasks 3.15 to 3.17): the clerk's square with its four statues, the
trophies made after them, and what guilds sell and give.

The page paints a guild's crest on things while the game runs, on a blank
square that each of them has: the plate on the east face of a statue's plinth,
the flag, the back of the cape and the banner of the hall. Where those squares
are is written in `crestThings.ts` and `Statues.ts` in `apps/client/src/guild`, and `character/dress.ts`; change both together.
"""

import math

from kit import model
from rods import bent, grip, length, plate, reel, ring_on, stick

# A statue and its trophy are one scene in two sizes. (body, folds and shadows, what catches the light)
BRONZE = ("bronze", "bronzeDark", "brass")
FINISHES = (
    ("sunGold", "brass", "sparkWhite"),
    ("fishSilver", "rock", "sparkWhite"),
    ("barrel", "plankDark", "clothMustard"),
    ("paintWhite", "paintBlue", "paintRed"),
)
PLINTH = 0.95


def limb(m, wide, a, b, color):
    """A square bar from one point to another, for arms, legs, oars and lines."""
    (x0, y0, z0), (x1, y1, z1) = a, b
    dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
    long = math.sqrt(dx * dx + dy * dy + dz * dz)
    w = wide / 2
    # Two directions across the bar.
    if abs(dy) > 0.8 * long:
        u = (1.0, 0.0, 0.0)
    else:
        flat = math.hypot(dx, dz)
        u = (-dz / flat, 0.0, dx / flat)
    d = (dx / long, dy / long, dz / long)
    t = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])

    def ring(x, y, z):
        return [
            (x + w * (p * u[0] + q * t[0]), y + w * (p * u[1] + q * t[1]), z + w * (p * u[2] + q * t[2]))
            for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ]

    return m.loft([ring(x0, y0, z0), ring(x1, y1, z1)]).paint(color)


def head(m, x, y, z, color, dark, size=0.26):
    m.box(size, size, size * 0.94).at(x, y, z).paint(color)
    m.box(size + 0.05, size * 0.34, size + 0.03).at(x, y + size * 0.78, z - 0.01).paint(dark)


# --- The four scenes, each about 1.25 m high and standing on y = 0 ----------------------------------------


def shared_oar(m, c):
    """Two fishers side by side on a thwart, leaning back on one long oar."""
    body, dark, light = c
    m.box(0.98, 0.2, 0.26).at(0, 0.1, -0.16).paint(dark)
    for x in (-0.25, 0.25):
        with m.group() as one:
            m.box(0.34, 0.5, 0.24).at(0, 0, 0).paint(body)
            m.box(0.36, 0.08, 0.26).at(0, 0, 0).paint(dark)
            head(m, 0, 0.53, 0.0, body, dark)
        one.tilt(x=-16).at(x, 0.3, -0.16)
        for side in (-0.09, 0.09):
            limb(m, 0.13, (x + side, 0.34, -0.1), (x + side, 0.36, 0.22), body)
            limb(m, 0.12, (x + side, 0.36, 0.22), (x + side, 0.02, 0.36), dark)
            limb(m, 0.1, (x + side * 2.1, 0.7, -0.2), (x + side * 0.8, 0.62, 0.2), body)
    limb(m, 0.08, (-0.5, 0.5, 0.2), (0.56, 0.72, 0.22), light)
    m.box(0.09, 0.34, 0.16).tilt(z=78).at(0.62, 0.72, 0.22).paint(light)


def full_creel(m, c):
    """Somebody bent under a wicker creel so full that fish slip over its rim."""
    body, dark, light = c
    for x in (-0.12, 0.12):
        limb(m, 0.16, (x, 0.0, 0.1 if x > 0 else -0.12), (x, 0.44, -0.04), dark)
    m.lathe([(0.32, 0.26), (0.25, 0.5), (0.2, 0.62)], 7).at(0, 0, -0.04).paint(body)
    with m.group() as back:
        m.box(0.38, 0.46, 0.24).at(0, 0, 0).paint(body)
    back.tilt(x=38).at(0, 0.54, -0.04)
    head(m, 0, 0.86, 0.36, body, dark)
    limb(m, 0.1, (-0.2, 0.82, 0.16), (-0.16, 0.5, 0.34), body)
    limb(m, 0.1, (0.2, 0.82, 0.16), (0.16, 0.5, 0.34), body)
    # The creel on her back, wider at the top, with two bands and the fish.
    with m.group() as creel:
        m.lathe([(0.2, 0.0), (0.27, 0.22), (0.3, 0.42)], 8).paint(dark)
        for y in (0.1, 0.3):
            m.cylinder(0.26 + y * 0.14, 0.05, 8).at(0, y, 0).paint(light)
        for i, (x, z, lean) in enumerate(((-0.14, 0.04, 34), (0.12, 0.1, -40), (0.02, -0.12, 12), (0.16, -0.1, -66))):
            with m.group() as fish:
                m.lathe([(0.0, 0.0), (0.075, 0.1), (0.07, 0.22), (0.025, 0.32)], 5).paint(light if i % 2 else body)
                m.box(0.13, 0.08, 0.04).at(0, 0.3, 0).paint(light if i % 2 else body)
            fish.tilt(z=lean).at(x, 0.36, z)
    creel.tilt(x=20).at(0, 0.62, -0.3)


def strange_fish(m, c):
    """A child looking up at a fish that stands on its tail and is taller than they are."""
    body, dark, light = c
    # The child, small, one arm up.
    for x in (-0.37, -0.23):
        m.box(0.11, 0.22, 0.12).at(x, 0, 0.12).paint(dark)
    m.box(0.27, 0.3, 0.2).at(-0.3, 0.2, 0.12).paint(body)
    with m.group() as face:
        head(m, 0, 0, 0, body, dark, 0.24)
    face.tilt(x=-12, z=-20).at(-0.31, 0.5, 0.1)
    limb(m, 0.08, (-0.18, 0.46, 0.12), (0.02, 0.62, 0.16), body)
    limb(m, 0.08, (-0.43, 0.46, 0.12), (-0.48, 0.24, 0.16), body)
    # The fish: a bent back, a big fin, a round eye, and a tail spread like feet.
    rings = ((0.0, 0.05, 0.2), (0.12, 0.09, 0.16), (0.36, 0.19, 0.12), (0.66, 0.22, 0.14), (0.94, 0.16, 0.2), (1.12, 0.06, 0.26))
    m.loft([
        [(z0 + r * 0.9 * math.cos(i / 7 * math.tau), y, r * 0.75 * math.sin(i / 7 * math.tau)) for i in range(7)]
        for y, r, z0 in rings
    ]).paint(light)
    for lean in (-58, 58):
        m.box(0.12, 0.3, 0.06).tilt(z=lean).at(0.2, 0.02, 0).paint(body)
    for y, wide in ((0.42, 0.16), (0.6, 0.22), (0.78, 0.16)):
        m.box(wide, 0.14, 0.05).tilt(z=-24).at(0.36, y, 0).paint(body)
    m.box(0.05, 0.22, 0.16).tilt(x=40).at(0.14, 0.48, 0.16).paint(body)
    m.ball(0.065, 1).at(0.16, 0.9, 0.12).paint(dark)
    m.box(0.12, 0.05, 0.14).at(0.13, 1.06, 0.03).paint(dark)


def heavy_line(m, c):
    """An old man leaning back with all his weight on a line that goes straight down."""
    body, dark, light = c
    limb(m, 0.16, (-0.1, 0.0, 0.22), (-0.09, 0.36, -0.06), dark)
    limb(m, 0.16, (0.12, 0.0, 0.3), (0.09, 0.36, -0.06), dark)
    with m.group() as back:
        m.box(0.38, 0.5, 0.25).paint(body)
        m.box(0.4, 0.09, 0.27).paint(dark)
        head(m, 0, 0.52, 0.02, body, dark)
        m.box(0.2, 0.17, 0.08).at(0, 0.44, 0.14).paint(light)
    back.tilt(x=-34).at(0, 0.32, -0.08)
    for x in (-0.2, 0.2):
        limb(m, 0.1, (x, 0.68, -0.28), (x * 0.24, 0.62, 0.22), body)
    # Both hands on the line, round a post at the edge, and down into the stone.
    limb(m, 0.05, (0, 0.62, 0.2), (0, 0.58, 0.46), light)
    limb(m, 0.05, (0, 0.6, 0.46), (0, 0.0, 0.46), light)
    m.box(0.16, 0.07, 0.16).at(0, 0.0, 0.46).paint(dark)
    limb(m, 0.05, (0, 0.62, 0.2), (0.1, 0.2, -0.24), light)


SCENES = {
    "rating": shared_oar,
    "catches": full_creel,
    "rarest": strange_fish,
    "heaviest": heavy_line,
}


def add_statue(board, scene):
    @model("guild-statue-" + board, "guilds")
    def statue(m, v):
        m.box(1.24, 0.14, 1.24).paint("rockDark")
        m.box(1.08, PLINTH - 0.24, 1.08).at(0, 0.14, 0).paint("rockLight")
        m.box(1.2, 0.1, 1.2).at(0, PLINTH - 0.1, 0).paint("rock")
        # The blank square the page paints a crest on.
        m.box(0.74, 0.7, 0.04).at(0, 0.14, 0.545).paint("rockDark")
        with m.group() as figure:
            scene(m, BRONZE)
        figure.scale(1.14).at(0, PLINTH, 0)

    @model("decor-trophy-" + board, "aquarium", variants=4)
    def trophy(m, v):
        c = FINISHES[v]
        m.cylinder(0.36, 0.08, 10).paint(c[1])
        m.cylinder(0.31, 0.08, 10).at(0, 0.08, 0).paint(c[2])
        with m.group() as figure:
            scene(m, c)
        figure.scale(0.62).at(0, 0.16, 0)


for board, scene in SCENES.items():
    add_statue(board, scene)


# --- The clerk's desk --------------------------------------------------------------------------------------


@model("guild-desk", "guilds")
def guild_desk(m, v):
    """A standing desk of dark oak: a sloped top, an open ledger, an inkwell and a small hanging lamp."""
    for x in (-0.44, 0.44):
        m.box(0.1, 0.86, 0.46).at(x, 0, 0).paint("trunk")
    m.box(0.82, 0.62, 0.06).at(0, 0.2, 0.18).paint("door")
    m.box(0.98, 0.08, 0.5).at(0, 0.06, 0).paint("post")
    m.box(1.08, 0.07, 0.62).tilt(x=-14).at(0, 0.92, 0).paint("plankDark")
    m.box(1.0, 0.05, 0.05).at(0, 0.88, -0.31).paint("trunk")
    # The ledger: two pages, a cover showing under them, and a ribbon.
    m.box(0.62, 0.03, 0.42).tilt(x=-14).at(-0.06, 0.985, 0.0).paint("canvasRed")
    for x in (-0.21, 0.09):
        m.box(0.27, 0.045, 0.36).tilt(x=-14, z=3 if x < -0.06 else -3).at(x, 1.0, 0.0).paint("paintWhite")
    m.box(0.05, 0.02, 0.5).tilt(x=-14).at(-0.06, 1.05, 0.02).paint("paintRed")
    m.cylinder(0.07, 0.1, 6).at(0.42, 0.98, 0.14).paint("clothNavy")
    m.box(0.03, 0.26, 0.03).tilt(z=-24, x=-10).at(0.42, 1.04, 0.14).paint("paintWhite")
    # The lamp on its crook.
    m.box(0.06, 0.86, 0.06).at(-0.46, 0.9, -0.2).paint("iron")
    m.box(0.3, 0.05, 0.05).at(-0.34, 1.72, -0.2).paint("iron")
    m.box(0.17, 0.05, 0.17).at(-0.22, 1.62, -0.2).paint("iron")
    m.box(0.13, 0.17, 0.13).at(-0.22, 1.45, -0.2).paint("lantern").use("lamp")
    m.box(0.17, 0.04, 0.17).at(-0.22, 1.41, -0.2).paint("iron")
    m.light(-0.22, 1.5, -0.2)


@model("guild-square", "guilds")
def guild_square(m, v):
    """Pale flagstones, 4.6 by 11.4 m, laid a finger above the grass, some of them missing at the edges."""
    size, gap = 1.12, 0.06
    for i in range(4):
        for j in range(10):
            edge = i in (0, 3) or j in (0, 9)
            if edge and m.between(0, 1) < 0.16:
                continue
            w, d = size - gap - m.between(0, 0.1), size - gap - m.between(0, 0.1)
            x, z = (i - 1.5) * size + m.between(-0.03, 0.03), (j - 4.5) * size + m.between(-0.03, 0.03)
            m.box(w, 0.05, d).turn(m.between(-2, 2)).at(x, 0, z).paint(m.pick(["rockLight", "rockLight", "rock", "ivoryShade"]))


# --- What guilds sell and give -----------------------------------------------------------------------------


@model("bobber-pennant-float", "bobbers", sits="water")
def pennant_float(m, v):
    """A cork float with a wire above it, and on the wire a forked flag in two colours."""
    m.lathe([(0.05, -0.13), (0.15, -0.05), (0.16, 0.03), (0.08, 0.12)], 8).paint("crate")
    m.cylinder(0.165, 0.04, 8).at(0, -0.02, 0).paint("post")
    m.box(0.045, 0.52, 0.045).at(0, 0.1, 0).paint("iron")
    m.box(0.2, 0.2, 0.05).at(0.11, 0.38, 0).paint("canvas").use("tint")
    for y in (0.38, 0.5):
        m.box(0.14, 0.08, 0.05).at(0.26, y, 0).paint("clothNavy").use("trim")
    m.ball(0.045).at(0, 0.6, 0).paint("brass")


@model("back-musterlamp", "character", sits="joint")
def back_musterlamp(m, v):
    """A pole strapped to the back with a square lamp swinging from its crook, its glass in two colours."""
    m.box(0.05, 1.02, 0.05).at(0.16, 0.06, -0.06).paint("post")
    m.box(0.05, 0.05, 0.34).at(0.16, 1.06, -0.2).paint("post")
    m.box(0.22, 0.05, 0.22).at(0.16, 0.95, -0.32).paint("brass")
    for i, (x, z) in enumerate(((-0.045, -0.045), (0.045, -0.045), (-0.045, 0.045), (0.045, 0.045))):
        m.box(0.09, 0.2, 0.09).at(0.16 + x, 0.75, -0.32 + z).paint("lantern").use("trim" if i in (1, 2) else "tint")
    m.box(0.22, 0.05, 0.22).at(0.16, 0.7, -0.32).paint("brass")
    m.box(0.07, 0.07, 0.07).at(0.16, 0.63, -0.32).paint("brass")
    for x in (-0.11, 0.11):
        m.box(0.06, 0.44, 0.03).at(x, 0.12, -0.01).paint("post")


@model("back-crestcape", "character", sits="joint")
def back_crestcape(m, v):
    """A short cape to the waist: the first colour, a hem in the second, and room for the crest on the back."""
    m.box(0.52, 0.07, 0.18).at(0, 0.53, 0.02).paint("canvas").use("tint")
    m.box(0.56, 0.5, 0.05).tilt(x=8).at(0, 0.06, -0.08).paint("canvas").use("tint")
    m.box(0.6, 0.08, 0.06).tilt(x=8).at(0, 0.0, -0.09).paint("clothNavy").use("trim")
    for x in (-0.2, 0.2):
        m.box(0.08, 0.08, 0.05).at(x, 0.52, 0.12).paint("brass")


@model("guild-flag-staff", "guilds")
def flag_staff(m, v):
    """The staff of the Crest Flag, set at the stern of a boat. The page hangs the flag and waves it."""
    m.box(0.12, 0.1, 0.12).paint("iron")
    m.box(0.07, 1.5, 0.07).paint("plankDark")
    m.ball(0.075).at(0, 1.46, 0).paint("brass")


@model("guild-banner", "guilds", sits="wall")
def guild_banner(m, v):
    """The cloth that hangs by the desk of a guild's hall: 0.8 by 1.6 m, on a brass rod."""
    m.box(1.0, 0.06, 0.06).at(0, 1.6, 0.04).paint("brass")
    for x in (-0.5, 0.5):
        m.ball(0.06).at(x, 1.57, 0.04).paint("brass")
    m.box(0.8, 1.34, 0.05).at(0, 0.27, 0.02).paint("canvas").use("tint")
    for x in (-0.27, 0.27):
        m.box(0.26, 0.24, 0.05).at(x, 0.06, 0.02).paint("canvas").use("tint")
    m.box(0.8, 0.09, 0.06).at(0, 1.42, 0.02).paint("clothNavy").use("trim")
    m.box(0.8, 0.07, 0.06).at(0, 0.3, 0.02).paint("clothNavy").use("trim")


@model("manyhands-rod", "rods", sits="joint")
def manyhands(m, v):
    """Lengths of different woods, each spliced on beside the last by another hand; and at the end one of the hands, pointing."""
    woods = ("trunk", "crate", "door", "woodPale")
    threads = ("paintRed", "clothTeal", "clothMustard", "clothPurple")
    for i, wood in enumerate(woods):
        z = 0.1 + i * 0.24
        y = 0.04 if i % 2 else -0.04
        length(m, 0.056, 0.054, z, z + 0.36, wood, 5, 0, y, 0, y)
        ring_on(m, z + 0.31, threads[i], 0.1, 0.11)
    # The cuff, the fist, its thumb and three fingers folded in, and the one that points at the fish.
    length(m, 0.13, 0.21, 1.04, 1.18, "clothMustard")
    ring_on(m, 1.19, "paintRed", 0.215, 0.05)
    plate(m, [(1.2, 0.13), (1.5, 0.15), (1.54, 0.02), (1.5, -0.34), (1.38, -0.36), (1.2, -0.17)], "woodPale", 0.18)
    for i in range(3):
        m.box(0.21, 0.09, 0.11).at(0, -0.12 - i * 0.1, 1.5).paint("crate" if i % 2 else "woodPale")
    bent(m, [(1.26, 0.1), (1.3, 0.32), (1.38, 0.45)], "crate", 0.085, 0.07)
    stick(m, (1.46, 0.07), (1.8, 0.03), "woodPale", 0.1, 0.082, 5)
    stick(m, (1.78, 0.02), (1.9, 0.0), "woodPale", 0.07, 0.046, 5)
    grip(m, "canvas", 0.056)
    for i, thread in enumerate(("paintBlue", "canvasRed", "clothGreen")):
        length(m, 0.066, 0.066, -0.2 + i * 0.12, -0.14 + i * 0.12, thread, 5)
    reel(m, "plankDark", "brass", 0.1)
    # Loose ends of thread, one for each hand that tied one.
    for z, thread in ((0.41, "paintRed"), (0.68, "clothTeal"), (0.95, "clothMustard")):
        stick(m, (z, -0.06), (z + 0.05, -0.24), thread, 0.046)

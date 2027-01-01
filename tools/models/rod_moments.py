"""
What rods do at the reel that one can see on the water (task 5.136): the wave of the
Compromise, the shot of the Last Round, the dumplings of the Long Dipper, a floating lantern,
the Old Hand and the ship that comes up for it, and the lid of the kettle.

Those of Crookgable and Owlight after them: a crumb of the sun, a conker, two slippers, a
second fish and the pocket it goes into, a grapnel, five owls with their notes and their
moon, and six dreams. And of the fourth rods: four drinks, the bell of a posser, two
curtains and a drawing of a fish. And of the rods of Rosewater: a whirlpool, a small fish in the
air, a parcel, and what comes up on a line that looks for treasure. And of the rods of Burnishaw: a brass
hoop, a steam hammer and the four pieces that a rod comes apart into, a parcel and a whistle. And of the
rods of Highlorn: two curtains for the day, a round stone, a bell, a small storm and its lightning.

They are drawn on the water by `apps/client/src/effects/moments`, which moves them. Each
stands on the water at its own middle, so that y = 0 is the surface. What is a ghost is of
the pale greens and has `glow`, so that it is seen by night as well.

`kettle-pipe` is the puzzle under the kettle of Simmerdown, and `compromise-locker` with its
door and fingers the one in the hold of Hollowkeel.
"""

import math

from kit import model
from overgrown import dice
from place_glasswrack import tube


def moment(name, variants=1):
    return model("moment-" + name, "moments", variants=variants, sits="joint")


@moment("wave")
def wave(m, v):
    """A front of sea 3.6 m wide and 1.8 high that curls over towards +z: deep, then light, then white."""
    body = [(-1.0, 0.0), (-0.62, 0.55), (-0.3, 1.1), (0.0, 1.1), (0.02, 0.6), (0.2, 0.0)]
    curl = [(-0.34, 1.02), (-0.08, 1.5), (0.4, 1.7), (0.82, 1.42), (0.62, 1.28), (0.28, 1.3), (0.06, 1.0)]
    lip = [(0.3, 1.72), (0.62, 1.74), (1.0, 1.4), (0.92, 1.12), (0.7, 1.22), (0.6, 1.5)]

    def front(profile, color, wide=1.8):
        rings = []
        for i in range(7):
            s = -1 + i / 3
            high = 1 - 0.55 * s * s
            rings.append([(s * wide, y * high, z * (0.6 + 0.4 * high) - 0.5 * s * s) for z, y in profile])
        m.loft(rings).paint(color)

    front(body, "poolDeep")
    front(curl, "poolTurquoise", 1.74)
    front(lip, "cloudWhite", 1.62)
    # Foam that it pushes along at its foot.
    for i in range(4):
        s = -0.75 + i * 0.5
        m.box(0.42, 0.2, 0.3).turn(20 * (i % 3) - 15).at(s * 1.8, -0.02, 0.36 - 0.5 * s * s).paint("cloudWhite")


@moment("ball")
def ball(m, v):
    """The last round itself, with fire behind it (-z)."""
    m.ball(0.2).at(0, -0.2, 0).paint("iron")
    for r, long, color in ((0.17, 0.8, "emberDeep"), (0.12, 0.56, "emberMid"), (0.07, 0.4, "emberFilm")):
        m.cone(r, long, 6).tilt(x=-90).at(0, 0, -0.08).paint(color).use("glow")


@moment("flash")
def flash(m, v):
    """A star of fire, seen from any side: eight points out of a white middle."""
    m.ball(0.34).at(0, -0.34, 0).paint("emberFilm").use("glow")
    for i in range(8):
        a = math.radians(i * 45)
        long = 0.95 if i % 2 == 0 else 0.6
        with m.group() as whole:
            m.cone(0.16, long, 4).tilt(x=90).at(0, 0, 0.18).paint("emberMid" if i % 2 else "sunGold").use("glow")
        whole.turn(math.degrees(a)).at(0, 0, 0)
    m.cone(0.16, 0.9, 4).at(0, 0.18, 0).paint("sunGold").use("glow")


@moment("dumpling", 2)
def dumpling(m, v):
    """Dough, pinched shut at the top in pleats. The second has been bitten into by nobody, and steams."""
    m.lathe([(0.0, -0.2), (0.26, -0.14), (0.36, 0.04), (0.27, 0.2), (0.12, 0.3), (0.15, 0.38), (0.0, 0.36)], 9).paint("porcelain")
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.05, 0.2, 0.07).turn(-math.degrees(a)).at(0.22 * math.cos(a), 0.12, 0.22 * math.sin(a)).paint("porcelainShade")
    # A leaf under it, so that it shows on pale water.
    m.cylinder(0.4, 0.05, 7).at(0, -0.22, 0).paint("steamGreen" if v else "leavesLight")


@moment("lantern", 2)
def lantern(m, v):
    """A paper lantern on its little raft. The second is red."""
    m.box(0.62, 0.08, 0.62).at(0, 0.0, 0).paint("woodPale")
    m.box(0.44, 0.05, 0.44).at(0, 0.08, 0).paint("plankDark")
    m.lathe([(0.15, 0.12), (0.25, 0.24), (0.25, 0.44), (0.15, 0.58)], 8).paint("lampRose" if v else "lampPaper").use("lamp")
    for y in (0.11, 0.57):
        m.cylinder(0.17, 0.05, 8).at(0, y, 0).paint("plankDark")
    m.box(0.05, 0.14, 0.05).at(0, 0.6, 0).paint("plankDark")
    m.light(0, 0.4, 0)


def finger(m, base, lengths, bend, width, color):
    """A finger of three bones that curls over towards +z as it goes."""
    x, y, z = base
    turn = bend * 0.35
    for i, long in enumerate(lengths):
        a = math.radians(turn)
        w = width * (1 - 0.16 * i)
        with m.group() as bone:
            m.box(w, long * 0.94, w).paint(color).use("glow")
            m.box(w * 1.3, w * 0.55, w * 1.3).at(0, long * 0.86, 0).paint("moonWhite").use("glow")
        bone.tilt(x=turn).at(x, y, z)
        y += long * math.cos(a)
        z += long * math.sin(a)
        turn += bend


@moment("hand", 2)
def hand(m, v):
    """
    The Old Hand, up out of the water to the cuff, 2.4 m of him. The first is open and feels
    about, the second has shut on something. Palm towards +z.
    """
    bend = 52 if v else 14
    pale, shade = "spiritPale", "ghostCloth"
    # The sleeve of a mate, and three buttons that have kept.
    m.lathe([(0.56, -0.3), (0.5, 0.34), (0.62, 0.42), (0.6, 0.62), (0.4, 0.62)], 9).paint("steamDark").use("glow")
    m.lathe([(0.63, 0.44), (0.63, 0.52)], 9).paint("reedGlow").use("glow")
    for i in range(3):
        m.box(0.12, 0.12, 0.1).at(-0.2 + i * 0.2, 0.12, 0.5).paint("reedGlow").use("glow")
    # The bones of the wrist and the palm.
    for x in (-0.13, 0.13):
        m.box(0.16, 0.42, 0.18).at(x, 0.56, 0).paint(shade).use("glow")
    for i in range(4):
        x = -0.36 + i * 0.24
        m.box(0.16, 0.58, 0.18).tilt(z=-(i - 1.5) * 9).at(x * 0.8, 0.92, 0).paint(pale).use("glow")
    m.box(0.8, 0.12, 0.16).at(0, 0.98, -0.02).paint(shade).use("glow")
    for i, long in enumerate((0.3, 0.37, 0.4, 0.34)):
        finger(m, (-0.46 + i * 0.307, 1.44, 0.0), (long * 1.1, long * 0.92, long * 0.7), bend, 0.155, pale)
    # The thumb, out to one side.
    with m.group() as thumb:
        finger(m, (0, 0, 0), (0.36, 0.3), bend * 0.8, 0.2, pale)
    thumb.tilt(z=-48 if not v else -18).at(0.42, 1.0, 0.06)
    # Weed, for he has been down there some time.
    for x, z, long in ((-0.5, 0.34, 0.5), (0.46, 0.3, 0.36)):
        m.box(0.1, long, 0.05).at(x, 0.62 - long, z).paint("steamVein").use("glow")


@moment("ship")
def ship(m, v):
    """
    The Compromise as she remembers herself, 8 m of her and 7 m to the top, bow towards +z.
    All of it is light: a hull, two masts, torn sails, and windows with somebody in.
    """
    hull, rail, sail, dark = "ghostWall", "moonWhite", "ghostCloth", "steamDark"

    def rib(z, wide, low, high):
        return [(-wide, high, z), (-wide * 0.86, high * 0.42 + low * 0.58, z), (0, low, z), (wide * 0.86, high * 0.42 + low * 0.58, z), (wide, high, z)]

    m.loft([rib(-4.0, 0.9, -0.1, 2.5), rib(-2.6, 1.15, -0.7, 2.2), rib(-0.6, 1.25, -0.9, 1.5), rib(1.6, 1.1, -0.8, 1.5), rib(3.2, 0.6, -0.3, 1.9), rib(4.1, 0.06, 0.9, 2.2)]).paint(hull).use("glow")
    # Her rails and a wale along each side.
    for side in (-1, 1):
        for z0, z1, x0, x1, y0, y1 in ((-4.0, -2.4, 0.92, 1.18, 2.52, 2.24), (-2.4, 1.6, 1.24, 1.12, 1.56, 1.56), (1.6, 3.2, 1.12, 0.62, 1.56, 1.96), (3.2, 4.1, 0.62, 0.08, 1.96, 2.26)):
            a, b = (side * x0, y0, z0), (side * x1, y1, z1)
            m.loft([[(p[0] + dx, p[1] + dy, p[2]) for dx, dy in ((-0.07, 0), (0.07, 0), (0.07, 0.16), (-0.07, 0.16))] for p in (a, b)]).paint(rail).use("glow")
        for i in range(4):
            m.box(0.1, 0.24, 0.24).at(side * 1.2, 0.72, -1.9 + i * 1.0).paint(dark)
    # The stern, with its windows lit.
    m.box(1.7, 1.0, 0.8).at(0, 2.2, -3.7).paint(hull).use("glow")
    for i in range(3):
        m.box(0.34, 0.46, 0.08).at(-0.5 + i * 0.5, 2.44, -4.12).paint("reedGlow").use("glow")
    m.box(0.3, 0.36, 0.3).at(0, 3.24, -4.0).paint("wisp").use("lamp")
    # Two masts, their yards, and what is left of the sails.
    for z, tall, wide in ((-1.3, 6.6, 1.5), (1.5, 5.6, 1.25)):
        m.box(0.16, tall - 1.2, 0.16).at(0, 1.2, z).paint(rail).use("glow")
        for y, w in ((tall * 0.52, wide), (tall * 0.84, wide * 0.7)):
            m.box(w * 2, 0.12, 0.12).at(0, y, z).paint(rail).use("glow")
            low = y - tall * 0.27
            for k in range(4):
                x0, x1 = -w + k * w / 2, -w + (k + 1) * w / 2
                torn = (0.0, 0.34, 0.12, 0.5)[(k + (z > 0)) % 4]
                m.loft([
                    [(x0 + 0.03, y, z + 0.06), (x1 - 0.03, y, z + 0.06), (x1 - 0.03, y, z + 0.12), (x0 + 0.03, y, z + 0.12)],
                    [(x0 + 0.05, low + torn, z + 0.3), (x1 - 0.05, low + torn * 0.6, z + 0.3), (x1 - 0.05, low + torn * 0.6, z + 0.36), (x0 + 0.05, low + torn, z + 0.36)],
                ]).paint(sail).use("glow")
    # The bowsprit.
    m.box(0.12, 0.12, 1.6).tilt(x=-22).at(0, 2.5, 4.5).paint(rail).use("glow")


@moment("lid")
def lid(m, v):
    """The lid of a very large kettle, 4 m across: black iron, a copper rim, and a knob one could sit on."""
    m.lathe([(2.0, 0.0), (2.0, 0.16), (1.72, 0.46), (1.1, 0.8), (0.42, 0.96), (0.0, 0.98)], 14).paint("iron")
    m.lathe([(1.9, -0.06), (2.12, 0.0), (2.12, 0.16), (1.98, 0.2)], 14).paint("wetCopper")
    m.lathe([(1.12, 0.79), (1.14, 0.86), (0.98, 0.87)], 14).paint("wetCopper")
    m.cylinder(0.16, 0.24, 8).at(0, 0.94, 0).paint("wetCopperDark")
    m.lathe([(0.0, 1.14), (0.36, 1.2), (0.42, 1.36), (0.28, 1.52), (0.0, 1.56)], 9).paint("wetCopper")
    # Glowing under the rim, where it has come off the fire.
    m.lathe([(1.7, -0.1), (1.86, -0.06), (1.7, 0.02)], 14).paint("emberMid").use("glow")


@moment("crumb")
def crumb(m, v):
    """A crumb of daylight, as large as a loaf: a lump with corners, and points all round it."""
    m.box(0.36, 0.36, 0.36).tilt(x=45, z=35).at(0, -0.1, 0).paint("lampYellow").use("lamp")
    m.box(0.3, 0.3, 0.3).at(0, -0.04, 0).paint("sparkWhite").use("glow")
    for i in range(6):
        a = i / 6 * math.tau
        with m.group() as ray:
            m.cone(0.07, 0.2, 4).tilt(x=90).at(0, 0, 0.3).paint("sunGold").use("glow")
        ray.turn(math.degrees(a)).at(0, 0.1, 0)
    m.light(0, 0.2, 0)


@moment("conker")
def conker(m, v):
    """A conker in its husk, open along one side, with spines."""
    m.ball(0.3).at(0, -0.3, 0).paint("glassGreen")
    m.ball(0.2).at(0, -0.17, 0.15).paint("foundryBrickDark")
    m.box(0.1, 0.08, 0.05).at(0.05, 0.03, 0.32).paint("ivoryLight")
    for i in range(14):
        up = math.radians(-60 + 24 * (i % 6))
        a = i * 2.4
        if math.cos(a) * math.cos(up) > 0.72:
            continue
        with m.group() as spine:
            m.cone(0.05, 0.2, 4).tilt(x=90).at(0, 0, 0.26).paint("leavesLight")
        spine.tilt(x=-math.degrees(up)).turn(math.degrees(a))


@moment("slipper", 2)
def slipper(m, v):
    """A slipper of felt, the left and then the right, toe towards +z, with a tassel."""
    s = -1 if v == 0 else 1
    m.loft([[(x * w + s * lean, y, z) for x, z in ((-1, -0.34), (1, -0.34), (1.05, 0.1), (0.7, 0.38), (-0.7, 0.38), (-1.05, 0.1))] for w, y, lean in ((0.15, 0.0, 0), (0.17, 0.06, 0))]).paint("ivoryShade")
    m.loft([[(x * w, y, z) for x, z in ((-1, -0.02), (1, -0.02), (1, 0.14), (0.66, 0.36), (-0.66, 0.36), (-1, 0.14))] for w, y in ((0.16, 0.06), (0.13, 0.2))]).paint("feltRed")
    m.box(0.3, 0.12, 0.08).at(0, 0.06, -0.3).paint("feltRed")
    m.box(0.24, 0.03, 0.26).at(0, 0.06, -0.14).paint("clothPurple")
    m.ball(0.07).at(s * 0.03, 0.2, 0.24).paint("lampYellow").use("glow")


@moment("second")
def second(m, v):
    """The second fish: only a shadow with a rim of light, 1.2 m long, head towards +z. Nobody knows its kind."""
    body = [(-0.42, 0.05), (-0.2, 0.2), (0.12, 0.26), (0.4, 0.18), (0.58, 0.0)]
    def shape(grow, y):
        right = [(x * grow, y, z * (1 + (grow - 1) * 0.5)) for z, x in body]
        return right + [(-x, y, z) for x, y, z in right[::-1][1:]]
    m.loft([shape(1.22, -0.06), shape(1.22, 0.0)]).paint("paneRose").use("glow")
    m.loft([shape(1.0, 0.0), shape(0.82, 0.12)]).paint("inkIndigo")
    for grow, y0, y1, colour in ((1.2, -0.05, 0.0, "paneRose"), (0.92, 0.0, 0.09, "inkIndigo")):
        tail = [(0, -0.34), (0.26 * grow, -0.72 * grow), (0, -0.58), (-0.26 * grow, -0.72 * grow)]
        part = m.loft([[(x, y, z) for x, z in tail] for y in (y0, y1)]).paint(colour)
        if colour == "paneRose":
            part.use("glow")
    for x in (-0.1, 0.1):
        m.box(0.06, 0.04, 0.06).at(x, 0.11, 0.34).paint("sparkWhite").use("glow")


@moment("pocket")
def pocket(m, v):
    """A pocket with nothing round it, 1.3 m wide and open at the top, sewn with gold. Its face is towards +z."""
    front = [(-0.62, 0.42), (-0.6, -0.36), (-0.36, -0.62), (0.36, -0.62), (0.6, -0.36), (0.62, 0.42)]
    m.loft([[(x, y + 0.1, -0.16) for x, y in front], [(x, y + 0.1, -0.1) for x, y in front]]).paint("inkIndigo")
    m.loft([[(x, y, -0.1) for x, y in front], [(x * 0.94, y * 0.96, 0.2) for x, y in front]]).paint("clothPurple")
    m.box(1.34, 0.16, 0.42).at(0, 0.34, 0.03).paint("oddRose")
    m.box(1.0, 0.03, 0.22).at(0, 0.5, 0.02).paint("voidBlack")
    # The stitches, and a button that does not match.
    for i in range(6):
        m.box(0.12, 0.04, 0.03).at(-0.4 + i * 0.16, 0.24, 0.215).paint("crownGold").use("glow")
    for i in range(4):
        for x in (-0.5, 0.5):
            m.box(0.04, 0.12, 0.03).at(x, -0.36 + i * 0.15, 0.2).paint("crownGold").use("glow")
        m.box(0.12, 0.04, 0.03).at(-0.27 + i * 0.18, -0.52, 0.2).paint("crownGold").use("glow")
    m.cylinder(0.13, 0.07, 8).tilt(x=90).at(0, -0.06, 0.2).paint("crownGoldLight").use("glow")
    for x in (-0.04, 0.04):
        m.box(0.03, 0.03, 0.02).at(x, -0.075, 0.28).paint("eye")


@moment("grapnel")
def grapnel(m, v):
    """A grapnel of four hooks, points up, 1.3 m across, on a rope that goes up out of sight."""
    m.cylinder(0.1, 0.62, 6).at(0, -0.1, 0).paint("iron")
    m.cylinder(0.15, 0.1, 8).at(0, 0.36, 0).paint("crownGold")
    m.cylinder(0.15, 0.1, 8).at(0, -0.12, 0).paint("crownGold")
    for i in range(4):
        with m.group() as hook:
            for (z0, y0), (z1, y1), wide in (((0.04, 0.0), (0.34, -0.24), 0.12), ((0.34, -0.24), (0.58, -0.1), 0.11), ((0.58, -0.1), (0.62, 0.2), 0.1)):
                m.loft([[(x, y0 + dy, z0) for x, dy in ((-wide / 2, -wide / 2), (wide / 2, -wide / 2), (wide / 2, wide / 2), (-wide / 2, wide / 2))], [(x, y1 + dy, z1 + 0.01) for x, dy in ((-wide / 2, -wide / 2), (wide / 2, -wide / 2), (wide / 2, wide / 2), (-wide / 2, wide / 2))]]).paint("stormSlateTop")
            m.pyramid(0.2, 0.34, 0.14).at(0, 0.16, 0.62).paint("cloudWhite").use("glow")
        hook.turn(45 + 90 * i)
    m.box(0.12, 0.12, 0.12).tilt(x=45, z=45).at(0, 0.56, 0).paint("paneViolet").use("lamp")
    for i in range(7):
        m.box(0.07, 0.3, 0.07).at(0.02 * (-1) ** i, 0.6 + i * 0.28, 0).paint(("rope", "woodPale")[i % 2])


@moment("owl", 2)
def owl(m, v):
    """A wooden owl, 0.8 m tall, face towards +z. The second has both eyes shut, and leans."""
    m.lathe([(0.17, 0), (0.27, 0.14), (0.26, 0.4), (0.18, 0.58), (0.0, 0.64)], 9).paint("boxWood")
    m.box(0.34, 0.26, 0.06).at(0, 0.12, 0.23).paint("ivoryLight").use("glow")
    for s in (-1, 1):
        m.pyramid(0.12, 0.18, 0.1).tilt(z=-s * 14).at(s * 0.13, 0.54, 0).paint("boxWoodLight")
        m.box(0.08, 0.3, 0.26).at(s * 0.26, 0.12, -0.02).paint("boxWoodDark")
        m.cylinder(0.105, 0.06, 8).tilt(x=90).at(s * 0.11, 0.47, 0.2).paint("ivoryShade" if v else "lampYellow").use("glow")
        if v:
            m.box(0.15, 0.03, 0.03).at(s * 0.11, 0.45, 0.27).paint("eye")
            m.box(0.03, 0.05, 0.03).at(s * 0.18, 0.47, 0.27).paint("eye")
        else:
            m.box(0.08, 0.09, 0.03).at(s * 0.11, 0.425, 0.27).paint("eye")
    m.pyramid(0.07, 0.11, 0.07).tilt(x=165).at(0, 0.43, 0.26).paint("crownGold")
    if v:
        # A nightcap.
        m.cone(0.2, 0.3, 7).tilt(z=-24).at(0.02, 0.58, 0).paint("blanketBlue")
        m.ball(0.07).at(0.18, 0.8, 0).paint("pillowWhite").use("glow")


@moment("note", 2)
def note(m, v):
    """A note, alight, 0.6 m tall, with its face towards +z: one with a flag, and two on one beam."""
    if v == 0:
        m.ball(0.14).scale(1.2, 0.8, 0.7).at(-0.08, -0.3, 0).paint("moonWhite").use("lamp")
        m.box(0.06, 0.52, 0.06).at(0.05, -0.2, 0).paint("moonWhite").use("glow")
        m.box(0.2, 0.12, 0.06).tilt(z=-28).at(0.14, 0.18, 0).paint("moonWhite").use("glow")
        return
    for x in (-0.2, 0.16):
        m.ball(0.12).scale(1.2, 0.8, 0.7).at(x - 0.06, -0.3, 0).paint("lampYellow").use("lamp")
        m.box(0.06, 0.48, 0.06).at(x + 0.05, -0.22, 0).paint("lampYellow").use("glow")
    m.box(0.42, 0.11, 0.06).at(0.03, 0.2, 0).paint("lampYellow").use("glow")


@moment("moon")
def cradle_moon(m, v):
    """A crescent that lies on its back as a cradle does, 2.4 m from horn to horn, with a pillow in it."""
    def ring(count, r, cy, a0, a1):
        return [(r * math.cos(math.radians(a0 + (a1 - a0) * i / count)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / count))) for i in range(count + 1)]
    outer, inner = ring(10, 1.2, 0.9, 170, 370), ring(10, 1.14, 1.32, 194, 346)
    for i in range(10):
        a, b, c, d = outer[i], outer[i + 1], inner[i + 1], inner[i]
        m.loft([[(x, y, z) for x, y in (a, b, c, d)] for z in (-0.18, 0.18)]).paint(("moonWhite", "ivoryLight")[i % 2]).use("lamp")
    m.box(0.62, 0.14, 0.44).at(0, 0.18, 0).paint("pillowWhite").use("glow")
    m.box(0.8, 0.09, 0.5).tilt(z=4).at(0.24, 0.29, 0).paint("blanketBlueLight").use("glow")
    # Two shut eyes and a small mouth, on its face.
    for x in (-0.24, 0.24):
        m.box(0.2, 0.04, 0.03).at(x, 0.0, 0.18).paint("slateViolet")
        m.box(0.04, 0.07, 0.03).at(x + (0.1 if x > 0 else -0.1), 0.02, 0.18).paint("slateViolet")
    m.box(0.12, 0.04, 0.03).at(0, -0.14, 0.18).paint("slateViolet")
    # Stars on strings from its horns.
    for x, y in ((-1.04, 0.62), (1.04, 0.5)):
        m.box(0.02, 0.4, 0.02).at(x, y, 0).paint("ivoryLight").use("glow")
        m.box(0.16, 0.16, 0.08).tilt(z=45).at(x, y - 0.1, 0).paint("lampYellow").use("lamp")


@moment("dream", 6)
def dream(m, v):
    """
    A dream: a cloud with two small ones under it, 1.9 m wide, and before it what it is of. A
    feather that falls, a great fish, a bed, the moon in a pond, a clover with four leaves, and
    a school bell. Its face is towards +z.
    """
    for x, y, r in ((0.0, 0.26, 0.56), (-0.52, 0.16, 0.4), (0.54, 0.18, 0.42), (-0.28, 0.52, 0.4), (0.3, 0.54, 0.4)):
        m.ball(r).scale(1, 0.84, 0.34).at(x, y - r * 0.84, 0).paint("cloudWhite").use("glow")
    for x, y, r in ((-0.36, -0.62, 0.13), (-0.26, -0.9, 0.08)):
        m.ball(r).at(x, y, 0).paint("cloudWhite").use("glow")

    def flat(points, colour, z=0.2, thick=0.12, glow=False):
        part = m.loft([[(x, y, z) for x, y in points], [(x, y, z + thick) for x, y in points]]).paint(colour)
        return part.use("glow") if glow else part

    def disc(x, y, r, colour, z=0.2, sides=9, tall=1.0):
        return flat([(x + r * math.cos(i / sides * math.tau), y + r * tall * math.sin(i / sides * math.tau)) for i in range(sides)], colour, z)

    if v == 0:
        flat([(-0.34, -0.12), (-0.12, -0.08), (0.24, 0.2), (0.4, 0.56), (0.08, 0.46), (-0.18, 0.18)], "feltBlue")
        flat([(-0.46, -0.24), (-0.38, -0.26), (0.36, 0.5), (0.3, 0.52)], "ivoryLight", 0.32, 0.04)
        for x, y in ((-0.5, 0.42), (-0.36, 0.56), (0.5, 0.06)):
            m.box(0.05, 0.2, 0.05).at(x, y - 0.1, 0.26).paint("inkIndigo")
    elif v == 1:
        flat([(-0.42, 0.18), (-0.2, 0.42), (0.16, 0.48), (0.48, 0.24), (0.42, 0.04), (0.1, -0.1), (-0.22, -0.04)], "paintBlue")
        flat([(-0.36, 0.16), (-0.66, 0.42), (-0.58, 0.16), (-0.68, -0.08)], "paintBlue")
        flat([(-0.1, -0.02), (0.44, 0.06), (0.1, -0.1)], "ivoryLight", 0.3, 0.04)
        m.box(0.08, 0.08, 0.04).at(0.28, 0.24, 0.31).paint("eye")
    elif v == 2:
        m.box(1.0, 0.16, 0.14).at(0, 0.0, 0.24).paint("boxWoodDark")
        m.box(0.12, 0.6, 0.16).at(-0.5, -0.12, 0.24).paint("boxWood")
        m.box(0.12, 0.36, 0.16).at(0.5, -0.12, 0.24).paint("boxWood")
        m.box(0.62, 0.18, 0.18).at(0.12, 0.14, 0.26).paint("blanketBlue")
        m.box(0.26, 0.14, 0.18).at(-0.3, 0.16, 0.26).paint("pillowShade")
    elif v == 3:
        disc(0, 0.04, 0.58, "feltBlue", 0.18, 11, 0.42)
        disc(0, 0.42, 0.24, "lampYellow", 0.22).use("lamp")
        disc(0.1, 0.48, 0.17, "cloudWhite", 0.32).use("glow")
        for y, wide in ((0.1, 0.4), (0.0, 0.26), (-0.08, 0.36)):
            m.box(wide, 0.05, 0.05).at(0, y, 0.31).paint("lampYellow").use("glow")
    elif v == 4:
        for x, y in ((-0.17, 0.42), (0.17, 0.42), (-0.17, 0.1), (0.17, 0.1)):
            disc(x, y, 0.19, "leaves")
            disc(x * 0.9, 0.26 + (y - 0.26) * 0.9, 0.08, "leavesLight", 0.3)
        flat([(-0.04, 0.02), (0.05, 0.02), (0.16, -0.32), (0.07, -0.34)], "leaves")
    else:
        flat([(-0.36, -0.02), (0.36, -0.02), (0.26, 0.16), (0.2, 0.46), (0.0, 0.58), (-0.2, 0.46), (-0.26, 0.16)], "crownGoldDark")
        m.box(0.84, 0.09, 0.16).at(0, -0.08, 0.26).paint("crownGold")
        m.ball(0.09).at(0, -0.24, 0.26).paint("iron")
        m.box(0.1, 0.2, 0.1).at(0, 0.54, 0.26).paint("boxWoodDark")
        for s in (-1, 1):
            m.box(0.05, 0.24, 0.05).tilt(z=-s * 24).at(s * 0.52, 0.26, 0.26).paint("inkIndigo")


@model("gable-skylight", "islet-crookgable-slates")
def skylight(m, v):
    """
    The box of a skylight on the roofs, 1.9 m wide, higher at its back, with violet light in it
    and a card. Its window (`gable-skylight-leaf`) is hung by the page. Faces +z.
    """
    dark, trim_ = "stormSlateDeep", "stormSlateTop"
    m.box(1.96, 1.06, 0.14).at(0, 0, -0.66).paint(dark)
    m.box(1.96, 0.5, 0.14).at(0, 0, 0.62).paint(dark)
    for s in (-1, 1):
        x0, x1 = s * 0.84, s * 0.98
        side = [(-0.6, 0.0), (0.62, 0.0), (0.62, 0.5), (-0.6, 1.06)]
        m.loft([[(x, y, z) for z, y in side] for x in (min(x0, x1), max(x0, x1))]).paint(dark)
        m.box(0.2, 0.16, 0.2).at(s * 0.92, 0.48, 0.62).paint(trim_)
    m.box(1.7, 0.06, 1.16).at(0, 0.06, 0).paint("nightDeep")
    m.box(1.3, 0.05, 0.8).at(0, 0.11, 0).paint("paneViolet").use("glow")
    # Slates laid up against it, and the card.
    for i in range(6):
        m.box(0.32, 0.1, 0.24).at(-0.84 + i * 0.34, 0, 0.8).tilt(x=16).paint(("slateViolet", "stormSlateLight")[i % 2])
    m.box(0.42, 0.24, 0.04).at(-0.5, 0.16, 0.72).tilt(z=4).paint("ivoryLight")
    m.box(0.28, 0.03, 0.02).at(-0.5, 0.3, 0.745).tilt(z=4).paint("inkRed")
    m.box(0.2, 0.03, 0.02).at(-0.5, 0.22, 0.745).tilt(z=4).paint("inkIndigo")
    # A chimney pot beside it, with a cat's worth of warmth, and a small lamp.
    m.lathe([(0.2, 0), (0.17, 0.6), (0.24, 0.68), (0.22, 0.86), (0.14, 0.86)], 8).at(1.28, 0, -0.44).paint("foundryBrickDark")
    m.box(0.14, 0.18, 0.14).at(-0.92, 0.66, 0.62).paint("lampYellow").use("lamp")
    m.light(-0.92, 0.8, 0.7)
    m.stands(2.1, 1.5)


SLOPE = 24.6


@model("gable-skylight-leaf", "islet-crookgable-slates", sits="joint")
def skylight_leaf(m, v):
    """The window, hung at its upper edge (the origin) and leaning down towards +z: four panes and a lower rail of brass."""
    with m.group() as leaf:
        for x in (-0.94, 0.0, 0.94):
            m.box(0.12, 0.1, 1.4).at(x, 0, 0.68).paint("iron")
        for z in (0.05, 0.62):
            m.box(1.98, 0.1, 0.12).at(0, 0, z).paint("iron")
        m.box(1.98, 0.12, 0.36).at(0, 0, 1.22).paint("brass")
        for x in (-0.47, 0.47):
            for z, colour in ((0.34, "paneViolet"), (0.86, "clothPurple")):
                m.box(0.82, 0.05, 0.46).at(x, 0.02, z).paint(colour).use("glow" if colour == "paneViolet" else "solid")
    leaf.tilt(x=SLOPE)
    m.stands()


@model("gable-skylight-key", "islet-crookgable-slates", variants=2, sits="joint")
def skylight_key(m, v):
    """A keyhole in a round plate, face up (+y). The second has been turned, by a key in the shape of a fish, and is alight."""
    m.cylinder(0.115, 0.05, 8).at(0, 0.02, 0).paint("lampYellow" if v else "iron").use("lamp" if v else "solid")
    if v == 0:
        m.cylinder(0.04, 0.02, 6).at(0, 0.07, -0.02).paint("sparkWhite")
        m.box(0.035, 0.02, 0.09).at(0, 0.07, 0.03).paint("sparkWhite")
    else:
        m.box(0.05, 0.16, 0.05).at(0, 0.05, 0).paint("crownGoldLight")
        m.box(0.24, 0.12, 0.05).at(0, 0.2, 0).paint("crownGoldLight").use("glow")
        m.box(0.07, 0.2, 0.05).at(0.14, 0.16, 0).paint("crownGoldLight").use("glow")
    m.stands()


@model("kettle-pipe-base", "islet-simmerdown-kettle")
def kettle_pipe_base(m, v):
    """The foot of a steam pipe, which stays where it is."""
    m.cylinder(0.34, 0.14, 10).paint("wetCopperDark")
    m.cylinder(0.19, 0.42, 8).at(0, 0.12, 0).paint("wetCopper")
    m.stands(0.6)


@model("kettle-pipe", "islet-simmerdown-kettle", variants=2, sits="joint")
def kettle_pipe(m, v):
    """
    A steam pipe that turns on its foot. Its mouth points towards +z, and out of the second,
    which points where it should, comes steam.
    """
    m.ball(0.27).at(0, 0.5, 0).paint("wetCopper")
    with m.group() as arm:
        m.cylinder(0.18, 0.5, 8).tilt(x=90).at(0, 0, 0).paint("wetCopper")
        m.cylinder(0.24, 0.12, 8).tilt(x=90).at(0, 0, 0.16).paint("copperGreen")
        m.cylinder(0.2, 0.22, 8, top=0.32).tilt(x=90).at(0, 0, 0.46).paint("wetCopper")
    arm.at(0, 0.78, 0.12)
    # A wheel on top, red, to take hold of.
    m.cylinder(0.05, 0.2, 6).at(0, 1.02, 0).paint("iron")
    m.cylinder(0.22, 0.06, 8).at(0, 1.2, 0).paint("paintRed")
    if v:
        for z, y, r in ((0.95, 0.62, 0.16), (1.2, 0.7, 0.22), (1.44, 0.86, 0.15)):
            m.ball(r).at(0.0, y, z).paint("cloudWhite")
    m.stands()


@model("compromise-locker", "islet-hollowkeel-ship")
def locker(m, v):
    """
    A locker let into the captain's half of the hold: a frame of black oak with a shelf in it,
    green light at its back, and a hand's worth of holes over the door. Opens towards +z.
    """
    for x in (-0.86, 0.86):
        m.box(0.22, 2.3, 0.6).at(x, 0, 0).paint("wreckTar")
    m.box(2.0, 0.24, 0.66).at(0, 2.2, 0).paint("wreckTar")
    m.box(1.6, 0.16, 0.6).at(0, 0, 0).paint("wreckHull")
    m.box(1.5, 2.06, 0.08).at(0, 0.14, -0.24).paint("steamDark")
    m.box(0.9, 1.3, 0.04).at(0, 0.5, -0.18).paint("reedGlow").use("glow")
    # Two hooks that hold up what is in it.
    for y in (0.7, 1.5):
        m.box(0.12, 0.08, 0.2).at(0.3, y, -0.08).paint("brass")
    # A lintel carved with the crest: half a crown and half a mop.
    m.box(0.9, 0.3, 0.1).at(0, 2.4, 0.3).paint("wreckHullTop")
    m.box(0.36, 0.2, 0.1).at(-0.2, 2.62, 0.3).paint("brass")
    m.box(0.3, 0.26, 0.1).at(0.2, 2.62, 0.3).paint("rope")
    for x in (-0.86, 0.86):
        m.box(0.26, 0.1, 0.64).at(x, 1.1, 0).paint("verdigris")
    m.stands(2.0, 0.6)


@moment("stone")
def stone(m, v):
    """A stone that was too round for a wall, 0.7 m through."""
    m.ball(0.35).at(0, -0.35, 0).paint("rockLight")
    m.box(0.3, 0.1, 0.26).at(0.05, 0.24, 0).tilt(z=-10).paint("snow")
    m.box(0.12, 0.05, 0.3).at(-0.27, 0.0, 0.05).tilt(z=60).paint("ruinMoss")


@moment("bell")
def bell(m, v):
    """The other bell, far off and as pale as an echo, 1.3 m high."""
    m.box(0.9, 0.08, 0.1).at(0, 1.26, 0).paint("ghostCloth").use("glow")
    m.box(0.05, 0.16, 0.05).at(0, 1.12, 0).paint("ghostCloth").use("glow")
    m.lathe([(0.04, 1.14), (0.22, 1.08), (0.28, 0.7), (0.36, 0.4), (0.5, 0.2), (0.5, 0.12)], 10).paint("crownGoldPale").use("glow")
    m.lathe([(0.53, 0.1), (0.53, 0.2)], 10).paint("crownGoldLight").use("glow")
    m.lathe([(0.32, 0.62), (0.32, 0.68)], 10).paint("crownGoldLight").use("glow")
    m.ball(0.11).at(0, -0.06, 0).paint("crownGold").use("glow")


@moment("storm")
def storm(m, v):
    """A small storm, 3 m across: white heads, a flat dark foot, and lights in it."""
    for x, y, z, r, colour in (
        (-0.9, 0.3, 0.1, 0.5, "stormSlateTop"), (-0.3, 0.35, 0.35, 0.62, "cloudShade"), (0.4, 0.32, -0.2, 0.66, "stormSlateTop"), (1.0, 0.28, 0.15, 0.46, "stormSlateLight"),
        (-0.5, 0.75, -0.1, 0.52, "cloudBlue"), (0.2, 0.95, 0.05, 0.6, "cloudWhite"), (0.75, 0.68, 0.05, 0.42, "cloudBlue"), (0.0, 1.4, -0.05, 0.36, "sparkWhite"),
    ):
        m.ball(r).at(x, y - r, z).paint(colour)
    m.lathe([(1.2, 0), (1.35, 0.12), (1.0, 0.3)], 10).paint("stormSlate")
    for x, z in ((-0.6, 0.5), (0.5, 0.55), (0.1, -0.6)):
        m.box(0.18, 0.05, 0.14).at(x, -0.03, z).paint("lampYellow").use("lamp")


@moment("bolt")
def bolt(m, v):
    """One stroke of lightning, 2.6 m high, with its foot on the water and its face towards +z."""
    line = [(0.1, 2.6), (-0.28, 1.7), (0.06, 1.7), (-0.34, 0.87), (0.0, 0.87), (-0.16, 0.0), (0.42, 1.1), (0.1, 1.1), (0.46, 1.9), (0.14, 1.9), (0.5, 2.6)]
    m.loft([[(x, y, z) for x, y in line] for z in (-0.05, 0.05)]).paint("sparkWhite").use("lamp")
    m.box(0.05, 0.6, 0.05).at(0.42, 0.8, 0).tilt(z=-40).paint("lampYellow").use("lamp")


@model("compromise-locker-door", "islet-hollowkeel-ship", sits="joint")
def locker_door(m, v):
    """The door, hung at its left edge (x = 0), with the palm of a wooden hand on it. Its face is towards +z."""
    for i in range(4):
        m.box(0.36, 2.0, 0.12).at(0.19 + i * 0.375, 0.0, 0).paint("wreckHull" if i % 2 else "wreckDeckDark")
    for y in (0.24, 1.66):
        m.box(1.5, 0.12, 0.16).at(0.75, y, 0).paint("verdigris")
    m.box(0.5, 0.46, 0.14).at(0.75, 0.62, 0.1).paint("woodPale")
    m.box(0.32, 0.26, 0.12).at(0.75, 0.38, 0.1).paint("woodPale")
    m.cylinder(0.12, 0.04, 8).tilt(x=90).at(0.75, 0.86, 0.17).paint("brass")
    m.stands()


@model("compromise-locker-finger", "islet-hollowkeel-ship", variants=2, sits="joint")
def locker_finger(m, v):
    """A finger of the hand on the door, upward from its joint. Open first; and shut over what it was given, alight."""
    if v:
        m.box(0.11, 0.2, 0.12).at(0, 0, 0.02).paint("woodPale")
        m.box(0.11, 0.12, 0.26).at(0, 0.14, 0.12).paint("woodPale")
        m.box(0.13, 0.16, 0.1).at(0, 0.0, 0.2).paint("reedGlow").use("glow")
    else:
        m.box(0.11, 0.24, 0.12).paint("woodPale")
        m.box(0.1, 0.2, 0.1).at(0, 0.25, 0).paint("woodPale")
        m.box(0.12, 0.05, 0.13).at(0, 0.22, 0).paint("fenWood")
    m.stands()


@moment("drink", 4)
def drink(m, v):
    """
    What comes up with a catch on the Last Straw, 0.9 m tall, with its face towards +z: a float
    with a foghorn in it, a glass with barnacles, cocoa with somebody in it, and a green shake.
    """
    glass, fill = (("paneBlue", "pillowWhite"), ("ivoryShade", "coralPink"), ("feltRed", "bootLeather"), ("glassPale", "leavesLight"))[v]
    if v == 2:
        # A mug, with an ear.
        m.lathe([(0.24, 0), (0.29, 0.06), (0.29, 0.4), (0.25, 0.42)], 9).paint(glass)
        m.cylinder(0.25, 0.04, 9).at(0, 0.4, 0).paint(fill)
        for y in (0.1, 0.28):
            m.box(0.16, 0.07, 0.08).at(0.34, y, 0).paint(glass)
        m.box(0.07, 0.25, 0.08).at(0.42, 0.1, 0).paint(glass)
        for x, z, tall, lean in ((-0.12, 0.06, 0.3, 14), (0.06, -0.08, 0.42, -8), (0.15, 0.08, 0.24, -24)):
            with m.group() as arm:
                m.cylinder(0.055, tall, 5).paint("coralMagenta")
                m.box(0.18, 0.08, 0.09).at(-0.05, tall - 0.02, 0).paint("coralMagenta")
                m.ball(0.035).at(-0.1, tall - 0.06, 0.05).paint("coralPink").use("glow")
            arm.tilt(z=lean).at(x, 0.42, z)
        for x in (-0.09, 0.09):
            m.box(0.1, 0.12, 0.04).at(x, 0.18, 0.28).paint("pillowWhite")
            m.box(0.05, 0.06, 0.04).at(x, 0.19, 0.3).paint("eye")
        return
    # The glass above and below, and between them what is in it.
    m.lathe([(0.13, 0), (0.17, 0.03), (0.185, 0.12)], 9).paint(glass)
    m.lathe([(0.175, 0.12), (0.215, 0.4)], 9).paint(fill).use("glow")
    m.lathe([(0.23, 0.4), (0.245, 0.52)], 9).paint(glass)
    # A bendy straw, as on the rod.
    for i in range(4):
        m.box(0.06, 0.12, 0.06).at(0.13 + i * 0.012, 0.42 + i * 0.12, 0).paint(("coralPink", "pillowWhite")[i % 2])
    m.box(0.2, 0.06, 0.06).at(0.25, 0.86, 0).paint("coralPink")
    if v == 0:
        for x, y, r in ((-0.09, 0.46, 0.15), (0.07, 0.48, 0.13)):
            m.ball(r).at(x, y, 0).paint("cloudWhite").use("glow")
        # The horn, which is a wafer.
        with m.group() as horn:
            m.cone(0.16, 0.34, 7).paint("sunGold")
            m.cylinder(0.17, 0.05, 7).at(0, -0.05, 0).paint("bronze")
        horn.tilt(z=-140).at(-0.24, 0.88, 0)
    elif v == 1:
        for x, y, r in ((-0.2, 0.08, 0.08), (0.2, 0.16, 0.09), (-0.22, 0.28, 0.07), (0.1, 0.02, 0.08), (-0.05, 0.1, 0.06)):
            m.cone(r, r * 1.3, 6).tilt(x=60).at(x, y, 0.14).paint("ivoryLight")
            m.box(0.04, 0.04, 0.04).at(x, y + 0.03, 0.14 + r).paint("eye")
        for x, y, r in ((-0.1, 0.56, 0.06), (0.02, 0.64, 0.04), (-0.05, 0.74, 0.05)):
            m.ball(r).at(x, y, 0).paint("sparkAqua").use("glow")
    else:
        m.ball(0.2).scale(1, 0.55, 1).at(0, 0.46, 0).paint("leaves")
        for x, tall, lean in ((-0.13, 0.32, 18), (-0.04, 0.42, 4), (-0.2, 0.22, 34)):
            m.box(0.08, tall, 0.04).tilt(z=lean).at(x, 0.52, 0.02).paint("shoreLeafDark")
        m.cylinder(0.14, 0.05, 9).tilt(x=90).at(0.14, 0.42, 0.2).paint("lampYellow").use("glow")
    # A lemon on the rim of what has none yet.
    if v == 1:
        m.cylinder(0.13, 0.05, 9).tilt(x=90).at(-0.2, 0.46, 0.05).paint("lampYellow").use("glow")


@moment("posser")
def posser(m, v):
    """The bell of the posser, 1.1 m across, mouth down, and enough of its stick to see that somebody has it."""
    m.lathe([(0.12, 0.62), (0.2, 0.56), (0.44, 0.4), (0.5, 0.08)], 12).paint("wetCopper")
    m.lathe([(0.5, 0.0), (0.56, 0.0), (0.56, 0.1), (0.5, 0.1)], 12).paint("crownGoldLight")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.13, 0.13, 0.05).turn(math.degrees(a)).at(0.475 * math.sin(a), 0.2, 0.475 * math.cos(a)).paint("wetCopperDark")
    m.cylinder(0.15, 0.1, 8).at(0, 0.6, 0).paint("crownGold")
    m.cylinder(0.075, 1.1, 6).at(0, 0.68, 0).paint("woodPale")
    m.box(0.66, 0.1, 0.1).at(0, 1.6, 0).paint("boxWood")
    for x in (-0.33, 0.33):
        m.box(0.08, 0.13, 0.13).at(x, 1.585, 0).paint("crownGold")
    for i in range(7):
        a = i / 7 * math.tau + 0.2
        m.ball(0.1 + 0.03 * (i % 3)).at(0.55 * math.sin(a), -0.04, 0.55 * math.cos(a)).paint("sparkWhite").use("glow")


@moment("curtain", 4)
def curtain(m, v):
    """One curtain of a pair, 1.5 m wide and 2.4 tall, with its face towards +z: the left and the right, of the night and of the day."""
    side = -1 if v % 2 == 0 else 1
    day = v >= 2
    m.box(1.7, 0.07, 0.07).at(0, 2.38, 0).paint("crownGold").use("glow")
    m.ball(0.12).at(side * 0.88, 2.29, 0).paint("crownGoldLight").use("glow")
    for i in range(7):
        x0, x1 = -0.75 + i * 0.214, -0.75 + (i + 1) * 0.214
        z = 0.07 if i % 2 else -0.04
        m.box(0.225, 2.2, 0.1).at((x0 + x1) / 2, 0.1, z).paint((("sunGold", "crownGoldPale") if day else ("nightDeep", "blanketBlueDark"))[i % 2])
        m.box(0.23, 0.09, 0.12).at((x0 + x1) / 2, 0.04, z).paint("crownGoldLight").use("glow")
        if i % 2 == 0:
            m.box(0.05, 0.2, 0.18).at((x0 + x1) / 2, 2.27, 0).paint("crownGoldLight").use("glow")
    if day:
        # A sun that comes up from the hem, and three small clouds.
        half = [(math.cos(math.radians(i * 22.5)) * 0.4, 0.2 + math.sin(math.radians(i * 22.5)) * 0.4) for i in range(9)]
        m.loft([[(x, y, z) for x, y in half] for z in (0.1, 0.16)]).paint("emberMid").use("glow")
        for i in range(5):
            a = math.radians(18 + i * 36)
            m.box(0.07, 0.26, 0.05).tilt(z=math.degrees(a) - 90).at(math.cos(a) * 0.48, 0.2 + math.sin(a) * 0.48, 0.13).paint("lampYellow").use("lamp")
        for x, y in ((-0.4, 1.8), (0.35, 1.5), (-0.2, 1.2)):
            m.box(0.36, 0.1, 0.05).at(x * side, y, 0.13).paint("cloudWhite").use("glow")
            m.box(0.2, 0.1, 0.05).at(x * side, y + 0.08, 0.13).paint("cloudWhite").use("glow")
        return
    for x, y, r in ((-0.5, 1.7, 0.13), (0.1, 1.95, 0.09), (0.45, 1.45, 0.15), (-0.15, 1.15, 0.1), (-0.55, 0.7, 0.14), (0.3, 0.65, 0.09)):
        corners = [((r if i % 2 == 0 else r * 0.4) * math.sin(i * math.pi / 4) + x * side, (r if i % 2 == 0 else r * 0.4) * math.cos(i * math.pi / 4) + y) for i in range(8)]
        m.loft([[(px, py, z) for px, py in corners] for z in (0.1, 0.16)]).paint("lampYellow").use("lamp")


@moment("copy")
def copy(m, v):
    """A sheet of paper, 1.1 m wide, with a fish on it in pencil, and the pencil, face towards +z."""
    m.box(1.1, 0.74, 0.04).at(0, 0.0, 0).paint("pillowWhite").use("glow")
    m.box(1.02, 0.66, 0.02).at(0, 0.04, 0.025).paint("cloudWhite").use("glow")
    # Drawn round the edge alone, and shaded on one side.
    body = [(-0.2, 0.36), (-0.02, 0.52), (0.2, 0.52), (0.38, 0.37), (0.2, 0.22), (-0.02, 0.22)]
    tail = [(-0.2, 0.37), (-0.42, 0.54), (-0.36, 0.37), (-0.42, 0.2)]
    for shape in (body, tail):
        m.loft([[(x, y, z) for x, y in shape] for z in (0.045, 0.06)]).paint("iron")
        cx, cy = (0.09, 0.37) if shape is body else (-0.34, 0.37)
        m.loft([[(cx + (x - cx) * 0.82, cy + (y - cy) * 0.76, z) for x, y in shape] for z in (0.06, 0.07)]).paint("cloudShade")
    m.box(0.05, 0.05, 0.02).at(0.24, 0.4, 0.07).paint("eye")
    for i in range(3):
        m.box(0.03, 0.14, 0.02).tilt(z=20).at(-0.02 + i * 0.08, 0.3, 0.07).paint("clothGrey")
    with m.group() as pencil:
        m.cylinder(0.05, 0.6, 6).at(0, 0.14, 0).paint("sunGold")
        m.cylinder(0.055, 0.09, 6).at(0, 0.74, 0).paint("coralPink")
        m.cone(0.05, 0.14, 6).tilt(x=180).at(0, 0.14, 0).paint("woodPale")
        m.box(0.03, 0.05, 0.03).paint("eye")
    pencil.tilt(z=-32).at(0.4, 0.22, 0.12)


@moment("whirl")
def whirl(m, v):
    """
    A whirlpool 2 m across that turns to the right: a dish of light water, four arms of foam that
    run in to a dark eye, and the edge that it lifts out of the sea.
    """
    m.lathe([(0.0, 0.01), (0.3, 0.02), (0.72, 0.07), (0.98, 0.13), (1.06, 0.02)], 16).paint("poolTurquoise")
    m.lathe([(0.0, 0.05), (0.2, 0.055), (0.24, 0.02)], 10).paint("poolDeep")
    for arm in range(4):
        for i in range(7):
            t = i / 6
            a = math.tau * arm / 4 + t * 2.5
            r = 0.98 - t * 0.74
            wide = 0.15 - 0.08 * t
            m.box(0.38 - 0.18 * t, 0.06, wide).turn(math.degrees(a) + 12).at(math.sin(a) * r, 0.05 + 0.1 * r * r, math.cos(a) * r).paint("sparkWhite" if i < 5 else "sparkAqua").use("glow")
    # Petals that have been drawn in with the rest.
    for a, r in ((0.4, 0.62), (2.3, 0.8), (3.9, 0.5), (5.2, 0.84)):
        m.box(0.13, 0.04, 0.09).turn(math.degrees(a)).at(math.sin(a) * r, 0.17, math.cos(a) * r).paint("blossomLight")


@moment("sprat")
def sprat(m, v):
    """A small fish in the air, 0.6 m long, nose towards +z, and more surprised than hurt."""
    m.loft([[(x * w, y * h, z) for x, y in ((-1, 0), (0, 1), (1, 0), (0, -1))] for z, w, h in ((-0.2, 0.03, 0.05), (-0.04, 0.08, 0.13), (0.14, 0.09, 0.13), (0.3, 0.03, 0.04))]).paint("fishSilver")
    m.loft([[(x * w, y * h + 0.03, z) for x, y in ((-1, 0), (0, 1), (1, 0))] for z, w, h in ((-0.16, 0.03, 0.05), (-0.02, 0.07, 0.12), (0.12, 0.07, 0.12), (0.24, 0.03, 0.05))]).paint("canvasBlue")
    for up in (-1, 1):
        m.box(0.04, 0.17, 0.09).tilt(x=up * 38 if up > 0 else 180 - 38).at(0, 0.0, -0.24).paint("canvasBlue")
    for x in (-0.08, 0.08):
        m.box(0.03, 0.08, 0.08).at(x, 0.0, 0.17).paint("sparkWhite").use("glow")
        m.box(0.035, 0.04, 0.04).at(x * 1.05, 0.02, 0.18).paint("eye")


@moment("gift")
def gift(m, v):
    """A parcel in rose paper with a bow, 0.7 m wide, and the tail of a fish out of one side of it."""
    m.box(0.7, 0.46, 0.4).at(0, 0, 0).paint("blossomLight")
    m.box(0.74, 0.1, 0.44).at(0, 0.4, 0).paint("coralPink")
    m.box(0.13, 0.51, 0.45).at(0, 0, 0).paint("crownGoldLight").use("glow")
    m.box(0.75, 0.1, 0.45).at(0, 0.19, 0).paint("crownGoldLight").use("glow")
    for s in (-1, 1):
        m.box(0.27, 0.15, 0.12).tilt(z=s * 24).at(s * 0.16, 0.54, 0).paint("crownGoldLight").use("glow")
        m.box(0.1, 0.07, 0.13).tilt(z=s * 24).at(s * 0.17, 0.57, 0).paint("crownGoldDark")
    m.box(0.12, 0.13, 0.14).at(0, 0.5, 0).paint("crownGold")
    tail = [(0.34, 0.24), (0.5, 0.28), (0.68, 0.44), (0.62, 0.24), (0.68, 0.04), (0.5, 0.2)]
    m.loft([[(x, y, z) for x, y in tail] for z in (-0.05, 0.05)]).paint("canvasBlue")


@moment("find", 3)
def find(m, v):
    """What comes up besides the fish, about 0.8 m wide: a crate, a bottle with a map in it, a chest."""
    if v == 0:
        m.box(0.7, 0.54, 0.46).paint("woodPale")
        for y in (0.0, 0.22, 0.45):
            m.box(0.76, 0.1, 0.52).at(0, y, 0).paint("boxWood")
        for x in (-0.32, 0.32):
            m.box(0.12, 0.56, 0.54).at(x, 0, 0).paint("boxWoodDark")
        m.box(0.1, 0.4, 0.05).at(0.06, 0.58, 0).tilt(z=-14).paint("shoreLeafDark")
        m.box(0.24, 0.12, 0.54).at(-0.1, 0.5, 0.03).paint("shoreLeafDark")
    elif v == 1:
        with m.group() as bottle:
            m.lathe([(0.16, 0), (0.2, 0.06), (0.2, 0.42), (0.08, 0.56), (0.08, 0.7)], 9).paint("steamGreen").use("glow")
            m.cylinder(0.07, 0.12, 7).at(0, 0.7, 0).paint("woodPale")
            m.box(0.24, 0.34, 0.03).at(0, 0.08, 0.2).paint("pillowWhite")
            m.box(0.05, 0.05, 0.02).at(0.04, 0.2, 0.22).tilt(z=45).paint("feltRed")
            for x, y in ((-0.07, 0.33), (-0.03, 0.28), (0.0, 0.24)):
                m.box(0.03, 0.03, 0.02).at(x, y, 0.22).paint("eye")
        bottle.tilt(z=-22).at(-0.1, 0.05, 0)
    else:
        m.box(0.8, 0.36, 0.5).paint("boxWoodDark")
        m.loft([[(x, 0.36 + 0.22 * math.sin(a), 0.25 * math.cos(a)) for a in (i * math.pi / 6 for i in range(7))] for x in (-0.4, 0.4)]).paint("boxWood")
        for x in (-0.33, 0.0, 0.33):
            m.box(0.09, 0.37, 0.54).at(x, 0, 0).paint("crownGold")
            m.box(0.09, 0.13, 0.4).at(x, 0.46, 0).paint("crownGold")
        m.box(0.84, 0.07, 0.54).at(0, 0.32, 0).paint("crownGoldLight").use("glow")
        m.box(0.16, 0.18, 0.06).at(0, 0.24, 0.26).paint("crownGoldLight").use("glow")
        m.box(0.05, 0.08, 0.03).at(0, 0.28, 0.3).paint("eye")


@moment("hoop")
def hoop(m, v):
    """A brass hoop 2 m wide with twelve studs, one for each hour, that shuts round a bobber."""
    for i in range(20):
        a = math.tau * i / 20
        m.box(0.33, 0.09, 0.08).turn(math.degrees(a)).at(math.sin(a), 0, math.cos(a)).paint("crownGoldLight" if i % 2 else "crownGold").use("glow")
    for i in range(12):
        a = math.tau * i / 12
        m.box(0.09 if i % 3 else 0.16, 0.16, 0.12).turn(math.degrees(a)).at(math.sin(a), 0.03, math.cos(a)).paint("sparkWhite" if i % 3 == 0 else "wetCopper").use("glow")


@moment("hammer")
def hammer(m, v):
    """A steam hammer 1.3 m wide, head down, with its piston over it. Its face is at y = 0."""
    m.box(1.1, 0.5, 0.8).paint("iron")
    m.box(1.24, 0.16, 0.94).at(0, 0, 0).paint("fishSilver")
    m.box(1.2, 0.1, 0.9).at(0, 0.42, 0).paint("crownGold")
    m.cylinder(0.15, 0.9, 8).at(0, 0.52, 0).paint("fishSilver")
    m.cylinder(0.34, 0.6, 10).at(0, 1.3, 0).paint("wetCopper")
    for y in (1.26, 1.82):
        m.cylinder(0.4, 0.12, 10).at(0, y, 0).paint("crownGoldLight").use("glow")
    for x in (-0.42, 0.42):
        m.box(0.12, 0.12, 0.86).at(x, 0.2, 0).paint("crownGoldLight").use("glow")


@moment("piece", 4)
def piece(m, v):
    """What a rod is made of once it has come apart: a cogwheel, its reel, a length of it, a spring."""
    if v == 0:
        m.cylinder(0.26, 0.12, 10).paint("crownGold").use("glow")
        for i in range(8):
            a = math.tau * i / 8
            m.box(0.13, 0.12, 0.13).turn(math.degrees(a)).at(math.sin(a) * 0.3, 0, math.cos(a) * 0.3).paint("crownGoldLight").use("glow")
        m.cylinder(0.09, 0.15, 6).paint("iron")
    elif v == 1:
        m.cylinder(0.3, 0.07, 10).paint("wetCopper").use("glow")
        m.cylinder(0.2, 0.26, 8).paint("sparkWhite")
        m.cylinder(0.3, 0.07, 10).at(0, 0.22, 0).paint("wetCopper").use("glow")
        m.box(0.3, 0.06, 0.08).at(0.18, 0.28, 0).paint("iron")
        m.box(0.08, 0.17, 0.08).at(0.3, 0.29, 0).paint("boxWoodDark")
    elif v == 2:
        with m.group() as rod:
            m.cylinder(0.08, 0.86, 6).paint("boxWood")
            for y in (0.0, 0.38, 0.74):
                m.cylinder(0.11, 0.12, 6).at(0, y, 0).paint("crownGoldLight").use("glow")
        rod.tilt(z=78).at(0.4, 0.05, 0)
    else:
        for i in range(12):
            a = math.tau * i / 6
            m.box(0.22, 0.05, 0.07).turn(math.degrees(a)).at(math.sin(a) * 0.18, i * 0.045, math.cos(a) * 0.18).paint("fishSilver" if i % 2 else "fishSilver").use("glow")


@moment("letter")
def letter(m, v):
    """A parcel 0.6 m wide in brown paper and string, with a red seal, that nobody asked for."""
    m.box(0.62, 0.4, 0.44).at(0, -0.2, 0).paint("boxWood")
    m.box(0.09, 0.44, 0.48).at(0.05, -0.22, 0).paint("sparkWhite").use("glow")
    m.box(0.66, 0.44, 0.09).at(0, -0.22, 0).paint("sparkWhite").use("glow")
    m.box(0.18, 0.06, 0.18).at(0.05, 0.21, 0).turn(45).paint("feltRed").use("glow")
    for s in (-1, 1):
        m.box(0.16, 0.07, 0.07).tilt(z=s * 24).at(0.05 + s * 0.13, 0.25, 0).paint("sparkWhite").use("glow")


@moment("whistle")
def whistle(m, v):
    """The top of a boiler with a tall brass whistle on it, 2 m high, out of the water."""
    m.lathe([(0.0, 0.62), (0.4, 0.56), (0.72, 0.34), (0.84, 0.0), (0.84, -0.3)], 12).paint("wetCopper")
    m.cylinder(0.89, 0.12, 12).at(0, 0.02, 0).paint("crownGold")
    for i in range(8):
        a = math.tau * i / 8
        m.box(0.1, 0.1, 0.1).at(math.sin(a) * 0.88, 0.03, math.cos(a) * 0.88).paint("crownGoldLight").use("glow")
    m.cylinder(0.12, 0.5, 8).at(0, 0.55, 0).paint("crownGold")
    m.cylinder(0.27, 0.14, 10).at(0, 0.98, 0).paint("crownGoldLight").use("glow")
    m.cylinder(0.24, 0.6, 10).at(0, 1.22, 0).paint("crownGoldLight").use("glow")
    m.lathe([(0.26, 1.82), (0.18, 1.94), (0.0, 1.98)], 10).paint("crownGold")
    m.box(0.12, 0.12, 0.12).at(0, 1.96, 0).paint("sparkWhite").use("glow")
    m.box(0.56, 0.07, 0.07).at(0.28, 0.82, 0).tilt(z=16).paint("iron")
    m.box(0.13, 0.13, 0.13).at(0.55, 0.94, 0).paint("feltRed").use("glow")


@moment("foil")
def foil(m, v):
    """A foil of light with its point (the origin) down and its cup of gold above, 1.7 m long and flat towards +z."""
    m.loft([[(0, 0, 0), (0.01, 0, 0), (0, 0, 0.01)], [(-0.05, 0.5, 0), (0.05, 0.5, 0), (0, 0.5, 0.05)], [(-0.07, 1.2, 0), (0.07, 1.2, 0), (0, 1.2, 0.07)]]).paint("sparkWhite").use("glow")
    m.loft([[(-0.02, 0.1, -0.02), (0.02, 0.1, -0.02), (0, 0.1, 0.01)], [(-0.09, 1.2, -0.04), (0.09, 1.2, -0.04), (0, 1.2, 0.02)]]).paint("fishBlue")
    m.lathe([(0.05, 1.12), (0.2, 1.17), (0.27, 1.3), (0.22, 1.29), (0.05, 1.22)], 9).paint("crownGoldLight").use("glow")
    m.box(0.08, 0.36, 0.08).at(0, 1.22, 0).paint("inkIndigo")
    m.ball(0.075).at(0, 1.56, 0).paint("crownGoldLight").use("glow")
    m.box(0.045, 0.32, 0.05).at(0.22, 1.27, 0).paint("crownGold")
    m.box(0.22, 0.045, 0.05).at(0.12, 1.57, 0).paint("crownGold")
    ribbon = [(-0.05, 1.22), (-0.3, 1.36), (-0.52, 1.3), (-0.46, 1.2), (-0.28, 1.24), (-0.06, 1.12)]
    m.loft([[(x, y, z) for x, y in ribbon] for z in (-0.02, 0.02)]).paint("blossom")


@moment("block", 2)
def block(m, v):
    """A cornerstone 1.3 m wide with its foot at the origin: on a rope, and set free."""
    m.box(1.3, 0.8, 0.95).at(0, 0.06, 0).paint("marbleLight")
    m.box(1.42, 0.13, 1.06).paint("marbleShade")
    m.box(1.42, 0.13, 1.06).at(0, 0.8, 0).paint("marble")
    # A year in gold on its face, and moss that came with it.
    for i, tall in enumerate((0.3, 0.22, 0.3, 0.26)):
        m.box(0.08, tall, 0.04).at(-0.24 + i * 0.16, 0.32, 0.48).paint("crownGoldDark")
    m.box(0.34, 0.07, 0.4).at(-0.4, 0.91, 0.2).paint("ruinMossTop")
    m.box(0.16, 0.3, 0.05).at(-0.5, 0.62, 0.48).paint("ruinMoss")
    if v == 0:
        for x in (-0.36, 0.36):
            m.box(0.08, 0.95, 1.12).at(x, 0, 0).paint("rope")
            m.cylinder(0.035, 0.72, 5).tilt(z=30 if x > 0 else -30).at(x, 0.92, 0).paint("rope")
        m.lathe([(0.1, 0), (0.16, 0.06), (0.1, 0.14)], 7).at(0, 1.52, 0).paint("iron")
        m.cylinder(0.04, 0.9, 5).at(0, 1.62, 0).paint("rope")


@moment("shade", 2)
def shade(m, v):
    """A fish seen from above, 1.3 m long with its nose to +z, flat on the water: a dark one that has eyes, and a mere shadow."""
    colour = "inkIndigo" if v == 0 else "stormSlateDark"
    outline = [(0, 0.62), (0.13, 0.5), (0.2, 0.24), (0.17, -0.06), (0.07, -0.36), (0.22, -0.66), (0, -0.56), (-0.22, -0.66), (-0.07, -0.36), (-0.17, -0.06), (-0.2, 0.24), (-0.13, 0.5)]
    m.loft([[(x, y, z) for x, z in outline] for y in (0.0, 0.05)]).paint(colour)
    for s in (-1, 1):
        fin = [(s * 0.15, 0.26), (s * 0.38, 0.02), (s * 0.15, 0.06)]
        m.loft([[(x, y, z) for x, z in fin] for y in (0.0, 0.04)]).paint(colour)
    if v == 0:
        m.box(0.07, 0.03, 0.66).at(0, 0.05, 0.02).paint("finViolet")
        for s in (-1, 1):
            m.box(0.07, 0.04, 0.07).at(s * 0.1, 0.05, 0.42).paint("sparkWhite").use("glow")


@model("gracefall-coat-door", "islet-gracefall")
def coat_door(m, v):
    """
    The niche of the Cloakroom in the wall of the terrace, 2.6 m wide and 3.1 high, open to +z: a
    frame of marble under a small gable, a lamp, and in the dark behind the door coats on a rail and
    umbrellas in a stand. Its door (`gracefall-coat-door-leaf`) is hung by the page.
    """
    m.box(2.5, 2.75, 0.12).at(0, 0, -0.56).paint("wineFadedDark")
    for s in (-1, 1):
        m.box(0.46, 2.6, 0.92).at(s * 0.99, 0, -0.16).paint("marbleShade")
        m.box(0.36, 2.2, 0.12).at(s * 0.99, 0.24, 0.34).paint("marbleLight")
        m.box(0.52, 0.24, 0.2).at(s * 0.99, 0, 0.32).paint("marble")
        m.box(0.5, 0.18, 0.2).at(s * 0.99, 2.44, 0.32).paint("marble")
    m.box(2.56, 0.38, 1.0).at(0, 2.46, -0.12).paint("marbleShade")
    m.box(2.76, 0.12, 1.16).at(0, 2.82, -0.1).paint("marbleLight")
    m.loft([[(-1.3, 2.94, z), (1.3, 2.94, z), (0, 3.44, z)] for z in (-0.5, 0.34)]).paint("marble")
    m.loft([[(-0.86, 3.0, z), (0.86, 3.0, z), (0, 3.33, z)] for z in (0.34, 0.37)]).paint("marbleShade")
    m.box(0.2, 0.16, 0.05).at(0, 3.05, 0.38).paint("crownGold")
    m.box(1.56, 0.08, 1.0).at(0, 0, -0.06).paint("wineFaded")
    # The rail with coats, each of another cut, and hats on the shelf over them.
    m.box(1.56, 0.06, 0.4).at(0, 2.14, -0.34).paint("boxWoodDark")
    m.box(1.56, 0.04, 0.04).at(0, 1.96, -0.34).paint("crownGold")
    for x, colour, long in ((-0.6, "canvasBlue", 1.1), (-0.36, "roseDeep", 1.36), (0.38, "ruinMoss", 1.0), (0.62, "clothMustard", 1.24)):
        m.loft([[(x - 0.12, 1.92 - long, -0.5), (x + 0.12, 1.92 - long, -0.5), (x + 0.12, 1.92 - long, -0.2), (x - 0.12, 1.92 - long, -0.2)], [(x - 0.08, 1.92, -0.44), (x + 0.08, 1.92, -0.44), (x + 0.08, 1.92, -0.26), (x - 0.08, 1.92, -0.26)]]).paint(colour)
    m.lathe([(0.2, 0), (0.12, 0.03), (0.12, 0.2), (0, 0.2)], 8).at(-0.5, 2.2, -0.34).paint("inkIndigo")
    m.lathe([(0.24, 0), (0.12, 0.03), (0.1, 0.11), (0, 0.13)], 8).at(0.1, 2.2, -0.34).paint("ivoryLight")
    # The stand with umbrellas.
    m.lathe([(0.17, 0), (0.2, 0.5), (0.17, 0.5)], 8).at(0.44, 0.08, 0.02).paint("copperGreen")
    for x, z, colour in ((0.38, -0.02, "parasolRed"), (0.5, 0.06, "inkIndigo")):
        m.cone(0.07, 0.8, 6).tilt(x=180).at(x, 1.0, z).paint(colour)
        m.box(0.05, 0.16, 0.05).at(x, 0.98, z).paint("boxWood")
    m.box(1.3, 0.04, 0.05).at(0, 2.38, 0.2).paint("lampYellow").use("lamp")
    m.light(0, 2.3, 0.6)
    # Roses that have asked for nothing and hung up nothing.
    for x, y, z, r in ((-1.24, 2.5, 0.34, 0.26), (-1.3, 2.05, 0.38, 0.2), (-1.18, 2.9, 0.4, 0.24), (-0.8, 3.02, 0.44, 0.18), (1.28, 0.5, 0.36, 0.2)):
        m.ball(r).at(x, y - r, z).paint("leaves")
    for x, y, z in ((-1.2, 2.55, 0.56), (-1.36, 2.2, 0.5), (-1.02, 2.95, 0.58), (-0.76, 3.0, 0.56), (1.24, 0.44, 0.52)):
        m.ball(0.08).at(x, y, z).paint("blossom")
    m.stands(2.76, 1.3, 0, -0.1)


@model("gracefall-coat-door-leaf", "islet-gracefall", sits="joint")
def coat_door_leaf(m, v):
    """The door, 1.5 m wide and 2.3 high from its hinge (the origin) to +x: pale panels with gold, a card, and a rail for five hooks."""
    m.box(1.5, 2.34, 0.1).at(0.75, 0.02, 0).paint("ivoryShade")
    for x in (0.4, 1.1):
        for y, tall in ((0.16, 0.86), (1.66, 0.52)):
            m.box(0.56, tall, 0.03).at(x, y, 0.06).paint("crownGoldDark")
            m.box(0.48, tall - 0.08, 0.04).at(x, y + 0.04, 0.062).paint("ivoryLight")
    m.box(1.44, 0.14, 0.05).at(0.75, 1.34, 0.07).paint("boxWoodDark")
    m.box(0.3, 0.2, 0.03).at(0.75, 1.78, 0.09).paint("porcelain")
    for y in (1.92, 1.86):
        m.box(0.2, 0.025, 0.02).at(0.75, y, 0.11).paint("inkIndigo")
    m.ball(0.06).at(1.38, 1.06, 0.1).paint("crownGold")
    m.stands()


@model("gracefall-coat-door-hook", "islet-gracefall", variants=2, sits="joint")
def coat_door_hook(m, v):
    """A hook with its number over it. On the second hangs a small fish by its tail, as a coat would, and the number is alight."""
    m.box(0.15, 0.11, 0.03).at(0, 0.05, 0.02).paint("lampYellow" if v else "crownGoldDark").use("lamp" if v else "solid")
    m.box(0.035, 0.07, 0.02).at(0, 0.07, 0.04).paint("inkIndigo")
    m.box(0.04, 0.05, 0.12).at(0, -0.04, 0.07).paint("crownGold")
    m.box(0.04, 0.09, 0.04).at(0, -0.04, 0.12).paint("crownGoldLight")
    if v:
        body = [(-0.09, -0.02), (0, -0.08), (0.09, -0.02), (0.05, -0.12), (0.1, -0.26), (0.06, -0.4), (0, -0.47), (-0.06, -0.4), (-0.1, -0.26), (-0.05, -0.12)]
        m.loft([[(x, y, z) for x, y in body] for z in (0.07, 0.14)]).paint("fishSilver").use("glow")
        m.box(0.04, 0.04, 0.02).at(0.03, -0.4, 0.15).paint("eye")
    m.stands()


# ---- the rods of Longwhile: a year, a post that never finds one, an order and a black sun


@moment("petal", 2)
def petal(m, v):
    """A sprig of blossom 0.6 m wide, with five petals round a gold heart, or a small one still half shut."""
    for i in range(5):
        a = math.tau * i / 5
        x, z = math.sin(a), math.cos(a)
        r = 0.2 if v == 0 else 0.13
        m.box(0.24, 0.07, 0.24).turn(45 + math.degrees(a)).at(x * r, 0.03 + (0.06 if v else 0), z * r).paint("blossom" if i % 2 else "blossomLight")
    m.ball(0.09).at(0, 0.06, 0).paint("sunGold").use("glow")
    m.box(0.26, 0.05, 0.1).turn(20).at(0.26, 0, -0.18).paint("leavesLight")


@moment("leafwave")
def leaf_wave(m, v):
    """A gust 3.4 m wide and 1.7 high, all of maple leaves, that rolls over towards +z with a pale curl of wind in it."""
    random = [0.13, 0.71, 0.42, 0.93, 0.28, 0.57, 0.85, 0.06, 0.37, 0.66, 0.51]
    for i in range(46):
        s = -1 + (i % 12) / 5.5
        a = math.radians(-40 + (i // 12) * 62 + random[i % 11] * 40)
        high = 1 - 0.45 * s * s
        y, z = 0.72 + math.cos(a) * 0.72, math.sin(a) * 0.62
        m.box(0.3, 0.07, 0.24).tilt(x=math.degrees(a), z=random[(i * 3) % 11] * 60 - 30).at(s * 1.65, y * high, z - 0.35 * s * s).paint(("maple", "mapleOrange", "mapleGold", "wheat")[i % 4])
    for i in range(3):
        s = -0.6 + i * 0.6
        m.loft([[(s * 1.6 + x, y, z) for y, z in ((0.3, -0.3), (1.1, -0.1), (1.35, 0.3), (1.2, 0.34), (1.0, 0.02), (0.3, -0.18))] for x in (-0.05, 0.05)]).paint("sparkWhite").use("glow")


@moment("floe", 2)
def floe(m, v):
    """A plate of ice 0.9 m wide on the water with one small footprint in its snow, a left and a right."""
    corners = [(math.sin(math.tau * i / 7) * (0.46 if i % 2 else 0.4), math.cos(math.tau * i / 7) * (0.42 if i % 3 else 0.47)) for i in range(7)]
    m.loft([[(x, y, z) for x, z in corners] for y in (-0.12, 0.05)]).paint("iceBlue")
    m.loft([[(x * 0.86, y, z * 0.86) for x, z in corners] for y in (0.05, 0.1)]).paint("sparkWhite")
    s = 1 if v else -1
    m.box(0.13, 0.03, 0.2).at(s * 0.03, 0.095, 0.07).paint("fishBlue")
    m.box(0.1, 0.03, 0.11).at(s * 0.02, 0.095, -0.13).paint("fishBlue")


@moment("signal", 6)
def signal(m, v):
    """A signal lamp on a float, 1.3 m high, with one, two or three pips: the first three are dark, the others burn."""
    number, lit = v % 3, v >= 3
    light = ("lampRose", "lampYellow", "lampSky")[number]
    m.lathe([(0.0, -0.1), (0.3, -0.06), (0.36, 0.06), (0.24, 0.16), (0, 0.18)], 9).paint("wetCopperDark")
    m.cylinder(0.06, 0.46, 6).at(0, 0.14, 0).paint("crownGoldDark")
    m.lathe([(0.2, 0.56), (0.25, 0.62), (0.25, 0.68)], 8).paint("crownGoldDark")
    glass = m.lathe([(0.2, 0.68), (0.24, 0.86), (0.2, 1.06)], 8).paint(light if lit else "stormSlateDark")
    if lit:
        glass.use("lamp")
    m.lathe([(0.27, 1.05), (0.24, 1.12), (0.08, 1.27), (0, 1.29)], 8).paint("wetCopper")
    for i in range(number + 1):
        x = (i - number / 2) * 0.16
        pip = m.box(0.1, 0.1, 0.06).at(x, 0.27, 0.27).paint("sparkWhite")
        if lit:
            pip.use("glow")


@moment("eclipse", 2)
def eclipse(m, v):
    """The black sun, 2.4 m wide and flat towards +z, with its middle at the origin: a small dull moon first, and then the ring of fire."""
    if v == 0:
        m.cylinder(0.62, 0.1, 14).tilt(x=90).at(0, 0, -0.05).paint("stormSlateDark")
        for x, y, r in ((-0.2, 0.18, 0.14), (0.22, -0.08, 0.1), (-0.1, -0.28, 0.08)):
            m.cylinder(r, 0.04, 8).tilt(x=90).at(x, y, 0.05).paint("stormSlateDeep")
        m.lathe([(0.6, -0.02), (0.68, -0.02), (0.68, 0.02), (0.6, 0.02)], 16).tilt(x=90).paint("emberMid").use("glow")
        return
    for ring, (inner, outer, count, colour, z) in enumerate(((0.58, 1.22, 12, "emberDeep", -0.09), (0.58, 0.98, 12, "emberGold", -0.05))):
        for i in range(count):
            a = math.tau * (i + ring * 0.5) / count
            far = outer * (1 if i % 2 else 0.78)
            points = [(math.sin(a - 0.2) * inner, math.cos(a - 0.2) * inner), (math.sin(a + 0.07) * far, math.cos(a + 0.07) * far), (math.sin(a + 0.2) * inner, math.cos(a + 0.2) * inner)]
            m.loft([[(x, y, z + dz) for x, y in points] for dz in (-0.02, 0.02)]).paint(colour).use("glow")
    m.lathe([(0.58, -0.03), (0.7, -0.03), (0.7, 0.03), (0.58, 0.03)], 18).tilt(x=90).paint("emberWhite").use("glow")
    m.cylinder(0.6, 0.12, 18).tilt(x=90).at(0, 0, -0.04).paint("voidBlack")
    m.ball(0.11).at(0.44, 0.34, 0.06).paint("sparkWhite").use("glow")


@moment("chute")
def chute(m, v):
    """A parachute of brown paper, 1.7 m wide, on four strings that meet at the origin, over whatever hangs there."""
    m.lathe([(0.86, 1.3), (0.7, 1.62), (0.38, 1.84), (0, 1.92)], 8).paint("boxWoodLight")
    m.lathe([(0.8, 1.28), (0.64, 1.56), (0, 1.76)], 8).paint("boxWood")
    for i in range(4):
        a = math.tau * (i + 0.5) / 4
        m.loft([[(math.sin(a) * r + d, y, math.cos(a) * r) for d in (-0.02, 0.02)] + [(math.sin(a) * r, y, math.cos(a) * r + 0.03)] for r, y in ((0.03, 0.2), (0.82, 1.34))]).paint("sparkWhite")
    m.box(0.3, 0.02, 0.2).tilt(x=52).at(0, 1.58, 0.66).paint("canvasRed")


@moment("tempest")
def tempest(m, v):
    """The storm of Twice in One Place, 3.4 m across: layers of dark violet with a glow between them, and copper rings that hold it together."""
    for x, y, z, r, colour in (
        (-1.0, 0.36, 0.0, 0.56, "stormSlateDeep"), (-0.35, 0.3, 0.34, 0.66, "slateViolet"), (0.45, 0.32, -0.2, 0.7, "stormSlateDeep"), (1.12, 0.34, 0.1, 0.5, "slateViolet"),
        (-0.62, 0.92, -0.1, 0.56, "finViolet"), (0.2, 1.05, 0.1, 0.66, "slateViolet"), (0.86, 0.86, 0.0, 0.44, "finViolet"), (0.0, 1.62, 0.0, 0.4, "snowViolet"),
    ):
        m.ball(r).roughen(0.08).scale(1.1, 0.74, 1).at(x, y - r * 0.6, z).paint(colour)
    m.lathe([(1.1, 0.28), (1.46, 0.36), (1.1, 0.44)], 12).paint("paneViolet").use("glow")
    m.lathe([(0.66, 0.96), (0.9, 1.02), (0.66, 1.08)], 10).paint("snowViolet").use("glow")
    for r, y, lean in ((1.6, 0.2, 0.14), (1.1, 1.3, -0.18)):
        spots = [(r * math.cos(k / 14 * math.tau), y + r * lean * math.cos(k / 14 * math.tau), r * math.sin(k / 14 * math.tau)) for k in range(15)]
        for a, b in zip(spots, spots[1:]):
            tube(m, a, b, 0.06, 0.06, "wetCopper")


@moment("fork", 2)
def fork(m, v):
    """One fork of its lightning, 2.6 m high, its foot on the water and its face towards +z."""
    line = ([(0.1, 3.0), (-0.3, 2.0), (0.04, 2.0), (-0.3, 1.0), (0.02, 1.0), (-0.1, 0.0), (0.4, 1.24), (0.12, 1.24), (0.46, 2.2), (0.16, 2.2), (0.44, 3.0)],
            [(-0.3, 3.0), (0.1, 1.9), (-0.16, 1.9), (0.28, 0.8), (0.02, 0.8), (0.16, 0.0), (-0.24, 0.98), (0.0, 0.98), (-0.44, 2.06), (-0.16, 2.06), (-0.6, 3.0)])[v]
    m.loft([[(x, y * 0.86, z) for x, y in line] for z in (-0.05, 0.05)]).paint("sparkWhite").use("lamp")
    m.box(0.06, 0.7, 0.06).tilt(z=-42 if v == 0 else 42).at(0.36 if v == 0 else -0.2, 0.9, 0).paint("paneViolet").use("lamp")


@moment("bomb")
def bomb(m, v):
    """A round black bomb, 1.2 m high, with a red band, a fuse and a spark, afloat with a third of it under water."""
    m.ball(0.42, 2).at(0, 0.0, 0).paint("voidBlack")
    m.lathe([(0.4, 0.3), (0.44, 0.38), (0.4, 0.46)], 12).at(0, 0.02, 0).paint("canvasRed")
    m.cylinder(0.15, 0.14, 8).at(0, 0.78, 0).paint("iron")
    m.box(0.05, 0.3, 0.05).tilt(z=-28).at(0.02, 0.88, 0).paint("boxWoodLight")
    m.ball(0.11, 0).at(0.17, 1.08, 0).paint("sunGold").use("lamp")
    m.ball(0.07).at(-0.16, 0.5, 0.34).paint("sparkWhite")


@moment("page", 5)
def page(m, v):
    """The page of Eternal Student, 1.3 m high, seen from +z: one line more in each version, and in the last a gold star at the end."""
    m.loft([[(-0.5, 0.0, z), (0.5, 0.03, z), (0.52, 1.28, z), (-0.48, 1.3, z)] for z in (-0.03, 0.03)]).paint("porcelain").use("glow")
    m.box(0.92, 0.05, 0.05).at(0.02, 1.27, 0.03).paint("paintRed")
    for i in range(min(4, v + 1)):
        long = (0.72, 0.6, 0.76, 0.42)[i]
        m.box(long, 0.07, 0.03).at(-0.38 + long / 2, 1.02 - i * 0.22, 0.05).paint("nightViolet")
    if v == 4:
        star = [(math.sin(math.tau * k / 10) * (0.2 if k % 2 == 0 else 0.09), math.cos(math.tau * k / 10) * (0.2 if k % 2 == 0 else 0.09)) for k in range(10)]
        m.loft([[(x + 0.3, y + 0.3, z) for x, y in star] for z in (0.04, 0.1)]).paint("sunGold").use("lamp")


@moment("pale")
def pale(m, v):
    """What As I Recall remembers: a pale fish of light, 1.2 m long, its nose towards +x."""
    m.loft([[(x, y * s, z * s) for y, z in ((0.0, -0.1), (0.2, 0.0), (0.0, 0.1), (-0.2, 0.0))] for x, s in ((-0.36, 0.25), (-0.05, 0.9), (0.25, 1.0), (0.6, 0.12))]).paint("spiritPale").use("glow")
    for y in (0.2, -0.2):
        m.loft([[(-0.34, 0.0, z), (-0.66, y * 1.3, z), (-0.52, y * 0.3, z)] for z in (-0.02, 0.02)]).paint("ghostCloth").use("glow")
    m.loft([[(0.3, 0.16, z), (-0.02, 0.36, z), (-0.14, 0.15, z)] for z in (-0.02, 0.02)]).paint("ghostCloth").use("glow")
    m.ball(0.035, 0).at(0.4, 0.04, 0.07).paint("nightViolet")


@moment("beam", 3)
def beam(m, v):
    """One of the three places of One of Three: 0 a ring of light on the water, 1 a blow that comes down in it, 2 the lamp that is true."""
    colour = ("lantern", "paintRed", "spiritPale")[v]
    m.lathe([(0.5, 0.0), (0.64, 0.03), (0.5, 0.06)], 12).paint(colour).use("lamp")
    if v == 1:
        m.lathe([(0.34, 0.0), (0.26, 1.1), (0.4, 2.5)], 8).paint("emberMid").use("lamp")
        m.lathe([(0.2, 0.0), (0.12, 1.25), (0.24, 2.58)], 6).paint("sparkWhite").use("lamp")
    if v == 2:
        m.cylinder(0.05, 0.7, 6).at(0, 0.0, 0).paint("iron")
        m.ball(0.2).at(0, 0.86, 0).paint("sparkWhite").use("lamp")
        m.lathe([(0.24, 0.0), (0.02, 0.2)], 6).at(0, 1.02, 0).paint("iron")


@moment("wish")
def wish(m, v):
    """A falling star of Wishful Thinking, 0.8 m across, seen from +z, with a tail that runs up to the left."""
    star = [(math.sin(math.tau * k / 10) * (0.4 if k % 2 == 0 else 0.18), math.cos(math.tau * k / 10) * (0.4 if k % 2 == 0 else 0.18)) for k in range(10)]
    m.loft([[(x * s, y * s, z) for x, y in star] for z, s in ((-0.12, 0.3), (0.0, 1.0), (0.12, 0.3))]).paint("sunGold").use("lamp")
    m.ball(0.12, 0).at(0, 0, 0.08).paint("sparkWhite").use("lamp")
    for off, long, colour in ((-0.14, 1.0, "crownGoldLight"), (0.02, 1.5, "sparkWhite"), (0.16, 0.8, "crownGoldLight")):
        a = (off - 0.05, 0.2 + off * 0.4)
        m.loft([[(a[0] - 0.05, a[1] - 0.03, z), (a[0] + 0.05, a[1] + 0.05, z), (a[0] - long * 0.5, a[1] + long * 0.86, z)] for z in (-0.02, 0.02)]).paint(colour).use("glow")


@moment("hole", 2)
def hole(m, v):
    """The hole of Heavy Hint, 3 m across, flat on the sea and seen from above: black in the middle, with a ring of fire, and arms that wind into it. In the second it is a thread of light that shuts."""
    if v == 1:
        m.lathe([(0.1, 0.0), (0.3, 0.06), (0.1, 0.12)], 12).paint("sparkWhite").use("lamp")
        m.lathe([(0.09, 0.0), (0.05, 1.4), (0.0, 2.55)], 7).paint("dreamSeamHot").use("lamp")
        return
    m.lathe([(0.0, 0.05), (0.74, 0.07), (0.82, 0.03)], 18).paint("nightDeep")
    m.lathe([(0.76, 0.04), (0.86, 0.12), (0.96, 0.04)], 18).paint("dreamSeamHot").use("lamp")
    for i in range(5):
        for k in range(9):
            a, b = (i / 5 * math.tau + t * 2.1 for t in (k / 9, (k + 1) / 9))
            r0, r1 = (1.5 - 0.56 * t for t in (k / 9, (k + 1) / 9))
            w = 0.03 + 0.1 * k / 9
            m.loft([[(r * math.sin(t), y, r * math.cos(t)), ((r - w) * math.sin(t), y, (r - w) * math.cos(t)), ((r - w) * math.sin(t), y + 0.04, (r - w) * math.cos(t)), (r * math.sin(t), y + 0.04, r * math.cos(t))] for r, t, y in ((r0, a, 0.03), (r1, b, 0.04))]).paint(("dreamSeam", "dreamLilacDeep", "dreamRoseDeep")[i % 3]).use("glow")


@moment("topsy", 3)
def topsy(m, v):
    """What floats up while This Way Up has it all turned over, each about 0.7 m: 0 a rock with its grass below, 1 a hat with the brim on top, 2 a fish on its back. Seen from +z."""
    if v == 0:
        m.rock(0.34, 0.2, 1).at(0, 0.14, 0).paint("dreamRock")
        m.cylinder(0.3, 0.08, 9).at(0, 0.1, 0).paint("dreamTurfDeep")
        for i in range(5):
            m.cone(0.05, 0.16, 4).tilt(x=180).at((i - 2) * 0.1, 0.1, 0.08 * (i % 2)).paint("dreamTurf")
    elif v == 1:
        m.lathe([(0, 0), (0.2, 0.02), (0.24, 0.34)], 10).paint("dreamRockDark")
        m.lathe([(0.245, 0.24), (0.255, 0.33)], 10).paint("coralRed")
        m.lathe([(0.24, 0.34), (0.42, 0.36), (0.42, 0.4), (0.2, 0.4)], 12).paint("dreamRockDark")
    else:
        m.loft([[(x, 0.25 + y * s, z * s) for y, z in ((-0.18, 0), (0, 0.1), (0.18, 0), (0, -0.1))] for x, s in ((-0.24, 0.3), (0.05, 1), (0.24, 0.8), (0.38, 0.1))]).paint("emberMid")
        m.loft([[(-0.22, 0.25, z), (-0.46, 0.06, z), (-0.4, 0.25, z), (-0.46, 0.44, z)] for z in (-0.02, 0.02)]).paint("dreamSeam")
        m.ball(0.045).at(0.22, 0.2, 0.08).paint("sparkWhite")
        m.ball(0.022).at(0.24, 0.19, 0.115).paint("inkIndigo")


@moment("seam", 2)
def seam(m, v):
    """A seam in the sea that has burst, 2.2 m long and flat: 0 gaping, with the stuffing out, 1 sewn up with a thread that goes over and under."""
    wide = 0.24 if v == 0 else 0.07
    for s in (-1, 1):
        m.loft([[(x, y, s * (wide * (1 - (x / 1.1) ** 2) + d)) for x in (-1.1, -0.55, 0, 0.55, 1.1)] for d, y in ((0.0, 0.05), (0.12, 0.05))]).paint("dreamRose").use("glow")
        m.loft([[(x, y, s * (wide * (1 - (x / 1.1) ** 2) + d)) for x in (-1.1, -0.55, 0, 0.55, 1.1)] for d, y in ((0.0, 0.12), (0.12, 0.05))]).paint("dreamRoseDeep")
    if v == 0:
        for i in range(7):
            m.ball(0.13 + 0.05 * dice(i, 3)).at((i - 3) * 0.24, 0.02 + 0.07 * (i % 2), 0).paint("dreamCloud")
    else:
        for i in range(6):
            m.box(0.07, 0.07, 0.42).turn(24).at((i - 2.5) * 0.34, 0.08, 0).paint("canvasBlue").use("glow")


@moment("doll")
def rag_doll(m, v):
    """Who comes of it when three seams are sewn: a rag doll 1.3 m high, seen from +z, one arm up."""
    from place_nodaway_gear import doll

    doll(m, 1.15)


@moment("bow", 7)
def bow(m, v):
    """One colour of Some of Each, a half round that stands on the water and is seen from +z: the first is the widest, 4.4 m across, and each fits into the last."""
    colour = ("coralRed", "emberMid", "sunGold", "dreamTurfDeep", "dreamWater", "canvasBlue", "dreamLilacDeep")[v]
    far, near = 2.2 - v * 0.17, 2.2 - (v + 1) * 0.17 + 0.01
    for k in range(14):
        a, b = math.pi * k / 14, math.pi * (k + 1) / 14
        m.loft([[(r * math.cos(t), r * math.sin(t), z) for r, t in ((far, a), (far, b), (near, b), (near, a))] for z in (-0.05, 0.05)]).paint(colour).use("glow")

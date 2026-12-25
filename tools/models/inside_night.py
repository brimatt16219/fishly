"""
Where the Unquiet Night is dreamt (task 5.30): a round pool in the dark and a bank
round it, five times the same, since five parties may sleep at once. The outlines are
in packages/content/src/insides/nightInsides.json, and what stands where in
nightInsides.ts beside it. All of it is bedding, seen from as near as a fish would:
quilt underfoot, a hem for a wall, lamps like the one beside a bed, and one window.
"""

import math

from inside_ember import blobs
from insides import Room, model, plain
from kit import model as any_model

GROUP = "inside-night"

for n in range(1, 6):
    room = Room("nightInsides.json", f"unquiet-night-{n}", GROUP)
    room.floor(
        blobs(("inkIndigo", "clothNavy", "slateViolet"), 30, 1.3, 2.8),
        stub="clothNavy",
        under="inkIndigo",
        rim="snowViolet",
    )
    room.walls(plain("inkIndigo", "clothNavy", "slateViolet", foot_high=0.5))


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("night-lamp")
def night_lamp(m, v):
    """A lamp from beside some very large bed: a turned foot, and a pleated shade."""
    m.lathe([(0.42, 0), (0.46, 0.1), (0.2, 0.2), (0.12, 0.5), (0.2, 0.72), (0.1, 0.95), (0.08, 1.5)], 10).paint("brass")
    m.lathe([(0.24, 1.42), (0.24, 1.72), (0.0, 1.78)], 8).paint("lantern").use("lamp")
    m.lathe([(0.62, 1.34), (0.36, 2.02), (0.33, 2.02), (0.58, 1.34)], 12).paint("canvas")
    m.lathe([(0.64, 1.3), (0.63, 1.4), (0.58, 1.4), (0.59, 1.3)], 12).paint("clothMustard")
    m.ball(0.08).at(0, 2.06, 0).paint("brass")
    m.light(0, 1.5, 0)
    m.stands(0.9, 0.9)


@here("night-anvil")
def night_anvil(m, v):
    """An anvil on a bolster, as somebody would have it who dreams of one."""
    m.box(1.5, 0.34, 0.74).paint("clothNavy")
    for x in (-0.76, 0.76):
        m.cylinder(0.3, 0.1, 8).tilt(z=90).at(x + (0.05 if x < 0 else 0.05), 0.3, 0).paint("slateViolet")
    m.box(0.62, 0.2, 0.46).at(0, 0.34, 0).paint("iron")
    m.box(0.34, 0.26, 0.3).at(0, 0.54, 0).paint("iron")
    m.box(0.96, 0.24, 0.42).at(0, 0.8, 0).paint("fenStoneTop")
    m.loft([[(0.48, 0.84, -0.18), (0.48, 1.04, -0.18), (0.48, 1.04, 0.18), (0.48, 0.84, 0.18)], [(0.92, 0.97, -0.03), (0.92, 1.04, -0.03), (0.92, 1.04, 0.03), (0.92, 0.97, 0.03)]]).paint("fenStoneTop")
    m.box(0.12, 0.12, 0.3).turn(24).at(-0.2, 1.04, 0.02).paint("iron")
    m.box(0.62, 0.07, 0.07).turn(24).at(-0.42, 1.06, -0.12).paint("crate")
    m.stands(1.6, 0.8)


@here("night-window")
def night_window(m, v):
    """The window of the room one fell asleep in. It stands by itself, and it is morning in it."""
    m.box(2.3, 0.16, 0.6).paint("woodPale")
    m.box(1.9, 2.3, 0.12).at(0, 0.3, 0).paint("windowLit").use("window")
    for x in (-1.0, 0.0, 1.0):
        m.box(0.14, 2.5, 0.2).at(x, 0.16, 0).paint("paintWhite")
    for y in (0.2, 1.38, 2.56):
        m.box(2.14, 0.14, 0.2).at(0, y, 0).paint("paintWhite")
    m.cylinder(0.05, 2.9, 6).tilt(z=90).at(1.45, 2.9, 0.16).paint("brass")
    for side in (-1, 1):
        for i in range(3):
            m.box(0.2, 2.5 - i * 0.04, 0.1).at(side * (1.3 - i * 0.17), 0.34 + i * 0.04, 0.16 + (i % 2) * 0.05).paint(("clothMustard", "sunGold")[i % 2])
        m.box(0.56, 0.12, 0.2).at(side * 1.12, 1.2, 0.2).paint("canvasRed")
    m.light(0, 1.5, 0.28)
    m.stands(2.4, 0.7)


@here("night-cushion", 2)
def night_cushion(m, v):
    """A pillow as long as a boat, that somebody has already been thrown on."""
    body, back, tuft = (("ivoryLight", "ivoryShade", "clothNavy"), ("slateViolet", "clothNavy", "sunGold"))[v]
    long = (3.2, 2.5)[v]
    rings = []
    for x, wide, high in ((-0.5, 0.4, 0.2), (-0.38, 1.35, 0.72), (0.0, 1.62, 0.9), (0.38, 1.35, 0.72), (0.5, 0.4, 0.2)):
        rings.append([(x * long, 0.1, -wide / 2), (x * long, 0.1 + high * 0.6, -wide * 0.42), (x * long, high, 0), (x * long, 0.1 + high * 0.6, wide * 0.42), (x * long, 0.1, wide / 2), (x * long, 0, 0)])
    m.loft(rings).paint(body)
    m.box(long * 0.74, 0.1, 1.3).paint(back)
    m.ball(0.13).at(0, 0.9, 0).paint(tuft)
    for x in (-0.5, 0.5):
        m.ball(0.14).at(x * long, 0.14, 0).paint(tuft)
    m.stands(long, 1.4)


# What a watch leaves with whoever slept through it.


def tail(m, steps, start, reach, drop, tip):
    """The end of a nightcap, longer and longer, hanging over one ear and down the back."""
    from character import cloth, second

    for i in range(steps):
        share = i / max(1, steps - 1)
        x = start + reach * math.sin(share * 1.5)
        y = 0.62 - drop * share * share
        size = 0.15 - 0.06 * share
        cloth(m.box(size, drop / steps + 0.11, size).tilt(z=-60 + 60 * share).at(x, y, -0.04 - share * 0.06), "clothNavy" if i % 2 else "paintBlue")
    second(m.ball(tip).at(start + reach, 0.62 - drop - 0.07, -0.1))


def cap(m):
    from character import TOP, cloth, second

    cloth(m.lathe([(0.27, TOP - 0.03), (0.22, TOP + 0.12), (0.12, TOP + 0.24), (0.0, TOP + 0.25)], 8), "paintBlue")
    second(m.box(0.53, 0.09, 0.49).at(0, TOP - 0.05, 0))


@any_model("hat-longcap", "character", sits="joint")
def hat_longcap(m, v):
    cap(m)
    tail(m, 5, 0.06, 0.34, 0.5, 0.075)


@any_model("hat-longercap", "character", sits="joint")
def hat_longercap(m, v):
    cap(m)
    tail(m, 9, 0.06, 0.38, 1.05, 0.1)
    from character import second

    second(m.box(0.14, 0.05, 0.12).at(0.42, -0.1, -0.09))


@any_model("decor-own-pillow", "aquarium")
def decor_own_pillow(m, v):
    """The giant's pillow, for a fish to lay its head on."""
    m.loft(
        [
            [(-0.58, 0, -0.26), (0.58, 0, -0.26), (0.58, 0, 0.26), (-0.58, 0, 0.26)],
            [(-0.65, 0.1, -0.32), (0.65, 0.1, -0.32), (0.65, 0.1, 0.32), (-0.65, 0.1, 0.32)],
            [(-0.54, 0.21, -0.24), (0.54, 0.21, -0.24), (0.54, 0.21, 0.24), (-0.54, 0.21, 0.24)],
        ]
    ).paint("ivoryLight")
    m.cylinder(0.23, 0.02, 10).scale(1.25, 1, 0.8).at(0, 0.205, 0).paint("ivoryShade")
    for x in (-0.63, 0.63):
        for z in (-0.3, 0.3):
            m.ball(0.06).at(x, 0.05, z).paint("sunGold")

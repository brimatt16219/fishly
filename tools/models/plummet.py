"""
The plummet (task 5.45), the diving bird that catches what one sees: a stout,
upright sea bird, built like the lead of a sounding line, with far too much
bill, two stiff quills for eyebrows and a ring round one eye like an eyeglass.

It is a model for each way it holds itself, and the page changes from one to the
next, a few pictures a second: `plummet-sits`, `-looks` (its head turned), `-hides`
(its head under its wing), `-full` (it has eaten what it was sent for), `-up` and
`-down` (the two beats of its wings) and `-dives`. Each has four versions, one for
each plumage in the order of packages/content/src/bird.ts. The origin is what it
stands on, and of those that fly the middle of the body. All face +z, and it is
larger than life, or it would be six pixels tall.

Beside it here: its perch on the lookout of Long Legs, and Philippa Stint, its deputy.
"""

import math

from kit import model
from townsfolk import FRONT, HEAD, HIP, TORSO, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

# back, wing, front, bill, its tip, quills, eyeglass, feet
PLUMAGES = (
    ("blackSand", "blackSandDark", "porcelain", "tentOrange", "sunGold", "paintWhite", "brass", "tentOrange"),
    ("ashLight", "ashDark", "cloudWhite", "coralPink", "blossomLight", "cloudWhite", "brass", "coralPink"),
    ("brass", "bronzeDark", "emberWhite", "inkRed", "emberGold", "bronze", "porcelain", "inkRed"),
    ("paintBlue", "clothNavy", "paintWhite", "canvasRed", "sunGold", "canvasRed", "sunGold", "sunGold"),
)


def head(m, plumage, full=False):
    """The head by itself: its origin is the neck, and the bill points along +z."""
    back, wing, front, bill, tip, quill, ring, _ = plumage
    m.ball(0.165, 2).scale(1, 0.95, 1.05).at(0, 0.1, 0).paint(back)
    # Pale cheeks, a small stern eye in each, and the eyeglass round its left one.
    for side in (-1, 1):
        m.box(0.05, 0.13, 0.15).at(side * 0.135, 0.02, 0.06).paint(front)
        m.box(0.03, 0.055, 0.055).at(side * 0.172, 0.09, 0.075).paint("eye")
    for y, z, h, d in ((0.05, 0.075, 0.03, 0.15), (0.155, 0.075, 0.03, 0.15), (0.05, 0.005, 0.13, 0.03), (0.05, 0.15, 0.13, 0.03)):
        m.box(0.035, h, d).at(0.17, y, z).paint(ring)
    # The bill: as deep as the face and longer than the head, with a hook at the end. It is
    # the heaviest thing about it, and the reason why it goes down so well.
    gape = 0.05 if full else 0.0
    m.loft(
        [
            [(-0.1, -0.02 + gape, 0.08), (0.1, -0.02 + gape, 0.08), (0.075, 0.18 + gape, 0.1), (-0.075, 0.18 + gape, 0.1)],
            [(-0.095, -0.03 + gape, 0.26), (0.095, -0.03 + gape, 0.26), (0.055, 0.12 + gape, 0.26), (-0.055, 0.12 + gape, 0.26)],
            [(-0.06, -0.03 + gape, 0.38), (0.06, -0.03 + gape, 0.38), (0.035, 0.08 + gape, 0.38), (-0.035, 0.08 + gape, 0.38)],
        ]
    ).paint(bill)
    m.box(0.075, 0.12, 0.065).at(0, -0.08 + gape, 0.375).paint(tip)
    if full:
        m.box(0.16, 0.05, 0.26).at(0, -0.06, 0.2).paint(bill)
        # What is left to be seen of it.
        m.box(0.06, 0.06, 0.16).at(0.0, 0.0, 0.42).paint("fishSilver")
        for side in (-1, 1):
            m.box(0.05, 0.14, 0.05).at(0, 0.0 + 0.04 * side, 0.52).tilt(x=side * 38).paint("fishBlue")
    # The eyebrows: two stiff quills from over the bill, along the head and well out behind it.
    for side in (-1, 1):
        m.box(0.055, 0.34, 0.05).tilt(x=-80, z=side * -9).at(side * 0.09, 0.2, 0.12).paint(quill)
        m.box(0.05, 0.16, 0.045).tilt(x=-42, z=side * -26).at(side * 0.145, 0.25, -0.2).paint(quill)


def standing(m, plumage, wide=1.0):
    """The body upright on two large feet, its wings folded."""
    back, wing, front, bill, tip, quill, ring, feet = plumage
    for side in (-1, 1):
        m.box(0.11, 0.05, 0.2).at(side * 0.085, 0, 0.05).paint(feet)
        m.box(0.05, 0.1, 0.05).at(side * 0.08, 0.03, 0).paint(feet)
    profile = [(0.09, 0.05), (0.21, 0.1), (0.225, 0.22), (0.165, 0.4), (0.1, 0.56)]
    m.lathe([(r * wide, y) for r, y in profile], 8).scale(1, 1, 0.92).paint(back)
    # The shirt front.
    m.loft(
        [
            [(-0.12 * wide, 0.09, 0.17 * wide), (0.12 * wide, 0.09, 0.17 * wide), (0.08, 0.09, 0.05), (-0.08, 0.09, 0.05)],
            [(-0.125 * wide, 0.22, 0.23 * wide), (0.125 * wide, 0.22, 0.23 * wide), (0.1, 0.22, 0.05), (-0.1, 0.22, 0.05)],
            [(-0.06, 0.46, 0.14), (0.06, 0.46, 0.14), (0.05, 0.46, 0.03), (-0.05, 0.46, 0.03)],
        ]
    ).paint(front)
    for side in (-1, 1):
        # Shut like the sides of a coat, their ends crossed over the tail.
        m.box(0.07, 0.36, 0.2).tilt(x=14, z=side * 4).at(side * 0.205 * wide, 0.12, -0.06).paint(wing)
        m.box(0.05, 0.2, 0.09).tilt(x=34).at(side * 0.12, 0.03, -0.22).paint(wing)
    m.box(0.16, 0.05, 0.16).tilt(x=-24).at(0, 0.07, -0.22).paint(wing)


def plummet(name, sits="ground"):
    return model("plummet-" + name, "flotsam", variants=4, sits=sits)


@plummet("sits")
def sits(m, v):
    plumage = PLUMAGES[v]
    standing(m, plumage)
    with m.group() as top:
        head(m, plumage)
    top.at(0, 0.52, 0.02)


@plummet("looks")
def looks(m, v):
    plumage = PLUMAGES[v]
    standing(m, plumage)
    with m.group() as top:
        head(m, plumage)
    top.turn(-62).at(0, 0.53, 0.02)


@plummet("hides")
def hides(m, v):
    """Its head under its wing: there is no weather."""
    plumage = PLUMAGES[v]
    back, wing, front, bill, tip, quill, ring, feet = plumage
    standing(m, plumage)
    m.ball(0.155, 2).at(0.04, 0.53, -0.03).paint(back)
    m.box(0.09, 0.34, 0.26).tilt(z=-24).at(0.17, 0.3, 0.02).paint(wing)
    m.box(0.05, 0.26, 0.05).tilt(x=-58, z=18).at(-0.05, 0.62, -0.06).paint(quill)
    m.box(0.05, 0.22, 0.05).tilt(x=-66, z=-8).at(0.05, 0.64, -0.08).paint(quill)


@plummet("full")
def full(m, v):
    plumage = PLUMAGES[v]
    standing(m, plumage, wide=1.22)
    with m.group() as top:
        head(m, plumage, full=True)
    top.at(0, 0.53, 0.03)


def flying(m, plumage, lift, spread=1.0, swept=0.0):
    """The body lying along z, and its two short wings, `lift` metres up or down at their ends."""
    back, wing, front, bill, tip, quill, ring, feet = plumage
    m.loft(
        [
            [(-0.06, -0.05, -0.36), (0.06, -0.05, -0.36), (0.05, 0.05, -0.36), (-0.05, 0.05, -0.36)],
            [(-0.17, -0.12, -0.1), (0.17, -0.12, -0.1), (0.15, 0.14, -0.1), (-0.15, 0.14, -0.1)],
            [(-0.17, -0.12, 0.12), (0.17, -0.12, 0.12), (0.15, 0.14, 0.12), (-0.15, 0.14, 0.12)],
            [(-0.09, -0.06, 0.3), (0.09, -0.06, 0.3), (0.08, 0.1, 0.3), (-0.08, 0.1, 0.3)],
        ]
    ).paint(back)
    m.box(0.24, 0.07, 0.4).at(0, -0.17, -0.0).paint(front)
    m.box(0.2, 0.04, 0.16).at(0, -0.02, -0.44).paint(wing)
    for side in (-1, 1):
        # The feet trail behind. It has never known what to do with them.
        m.box(0.09, 0.05, 0.2).at(side * 0.08, -0.12, -0.42).paint(feet)
        a, b = 0.36 * spread, 0.66 * spread
        ring_of = lambda x, y, z, w, t=0.05: [
            (x * side, y, z - w), (x * side, y, z + w), (x * side, y + t, z + w), (x * side, y + t, z - w)
        ]
        rings = [
            ring_of(0.12, 0.05, 0.06, 0.16),
            ring_of(a, 0.05 + lift * 0.62, 0.05 - swept * 0.5, 0.15),
            ring_of(b, 0.05 + lift, -0.06 - swept, 0.07),
        ]
        m.loft(rings if side > 0 else rings[::-1]).paint(wing)
    with m.group() as top:
        head(m, plumage)
    top.at(0, -0.02, 0.34)


@plummet("up", sits="free")
def up(m, v):
    flying(m, PLUMAGES[v], 0.36)


@plummet("down", sits="free")
def down(m, v):
    flying(m, PLUMAGES[v], -0.26)


@plummet("dives", sits="free")
def dives(m, v):
    """Bill first and straight down, with everything else folded away."""
    with m.group() as whole:
        flying(m, PLUMAGES[v], 0.02, spread=0.5, swept=0.3)
    whole.tilt(x=90)


# --- Its perch, and its deputy --------------------------------------------------


@model("lookout-perch", "islet-long-legs")
def lookout_perch(m, v):
    """A post with a bar worn pale in the middle, a brass plate, and a shelf for the log."""
    m.cylinder(0.24, 0.07, 8).paint("plankDark")
    m.box(0.13, 1.0, 0.13).at(0, 0.04, 0).paint("post")
    m.box(0.72, 0.09, 0.11).at(0, 0.97, 0).paint("plankDark")
    m.box(0.3, 0.095, 0.115).at(0, 0.9725, 0).paint("woodPale")
    m.box(0.34, 0.17, 0.04).at(0, 0.62, 0.075).paint("brass")
    m.box(0.22, 0.03, 0.02).at(0, 0.71, 0.1).paint("plankDark")
    m.box(0.16, 0.03, 0.02).at(0, 0.655, 0.1).paint("plankDark")
    for side in (-1, 1):
        m.box(0.06, 0.3, 0.06).tilt(z=side * -46).at(side * 0.05, 0.74, 0).paint("post")


@townsperson("philippa")
def philippa(m, v):
    """Philippa Stint, deputy lookout: a long navy coat with two rows of buttons, a spyglass, a log under the arm."""
    legs(m, "clothGrey", "eye", leg=0.17)
    m.loft(
        [
            [(-0.31, 0.3, -0.2), (0.31, 0.3, -0.2), (0.31, 0.3, 0.2), (-0.31, 0.3, 0.2)],
            [(-0.24, HIP + 0.06, -0.15), (0.24, HIP + 0.06, -0.15), (0.24, HIP + 0.06, 0.15), (-0.24, HIP + 0.06, 0.15)],
        ]
    ).paint("clothNavy")
    body(m, "clothNavy", width=0.48, depth=0.3)
    m.box(0.5, 0.08, 0.32).at(0, HIP + 0.02, 0).paint("rope")
    for x in (-0.11, 0.11):
        for y in (0.14, 0.28, 0.42):
            m.box(0.06, 0.06, 0.03).at(x, HIP + y, 0.15).paint("sunGold")
    # A scarf somebody knitted without stopping to measure.
    m.box(0.4, 0.13, 0.36).at(0, HIP + TORSO - 0.05, 0).paint("clothMustard")
    m.box(0.14, 0.62, 0.06).at(-0.12, 0.62, -0.19).tilt(z=-5).paint("clothMustard")
    m.box(0.14, 0.09, 0.065).at(-0.13, 0.68, -0.19).tilt(z=-5).paint("canvasRed")
    # The log, held to her side.
    arm(m, -1, "clothNavy", "skinMid", width=0.48, forward=8, bend=66, out=6)
    m.box(0.1, 0.34, 0.26).at(-0.3, 0.74, 0.12).paint("canvasRed")
    m.box(0.07, 0.31, 0.27).at(-0.3, 0.755, 0.12).paint("canvas")
    # The spyglass, at the ready and never used without leave.
    hand = arm(m, 1, "clothNavy", "skinMid", width=0.48, forward=34, bend=92, out=4)
    with hand, m.group() as glass:
        m.cylinder(0.065, 0.22, 8).paint("bootLeatherDark")
        m.cylinder(0.055, 0.2, 8).at(0, 0.21, 0).paint("brass")
        m.cylinder(0.042, 0.16, 8).at(0, 0.4, 0).paint("sunGold")
    glass.tilt(x=38).at(0, -0.4, 0.02)


@head_of("philippa")
def philippa_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.09)
    # Eyebrows a little raised, as of somebody who waits to be told.
    for x in (-0.11, 0.11):
        m.box(0.12, 0.035, 0.03).at(x, 0.36, FRONT).paint("hairGinger")
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("roofDark")
    hair_cap(m, "hairGinger", back=0.3)
    # One plait, out to the side in any wind there is.
    for i, (x, y, z) in enumerate(((0.2, 0.12, -0.24), (0.29, 0.06, -0.28), (0.37, 0.02, -0.3))):
        m.ball(0.085 - i * 0.012).at(x, y, z).paint("hairGinger")
    m.box(0.07, 0.07, 0.07).at(0.44, 0.0, -0.31).paint("clothMustard")
    # The cap of the lookout before her, two sizes too large.
    m.cylinder(0.27, 0.1, 9, top=0.27).at(0, 0.44, 0).paint("clothNavy")
    m.cylinder(0.32, 0.1, 9, top=0.28).at(0, 0.53, -0.01).tilt(x=-4).paint("paintWhite")
    m.box(0.36, 0.035, 0.18).at(0, 0.43, 0.27).tilt(x=12).paint("eye")
    m.box(0.12, 0.09, 0.03).at(0, 0.46, 0.27).paint("sunGold")

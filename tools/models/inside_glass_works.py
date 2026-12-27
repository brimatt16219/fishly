"""
Under the neck of the Upturned Glass (task 5.103): a room of warm stone and brass round a
pool, with the two great wheels that were to turn the whole glass over, and have not.

The outline is in packages/content/src/insides/glassWorks.json, and what stands where in
glassWorks.ts beside it.
"""

import math

from inside_caves import slabs
from insides import Room, THICK
from kit import model

GROUP = "inside-glass-works"


def works(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def courses(m, long, high, edge):
    """A wall of sandstone in three courses, with a band of brass, and sand that has come through a joint."""
    wide = long + THICK * 0.9
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("plankDark")
    rows = ((0.0, 1.3, "bluffRock"), (1.36, 1.2, "sand"), (2.86, 1.6, "bluffRock"))
    for r, (y, tall, colour) in enumerate(rows):
        count = max(1, round(long / 1.7))
        each = long / count
        for i in range(count):
            tone = "lagoonSand" if (i * 3 + r + edge.way) % 5 == 0 else colour
            m.box(each - 0.07, tall - 0.06, 0.12).at(-long / 2 + (i + 0.5) * each, y, 0.05).paint(tone)
    m.box(wide, 0.2, 0.2).at(0, 2.6, 0.06).paint("brass")
    if edge.way % 2 == 0:
        m.box(0.1, 1.3, 0.05).at(long * 0.22, 0, 0.14).paint("oddGold")
        m.pyramid(0.8, 0.36, 0.5).at(long * 0.22, 0, 0.24).paint("lagoonSand")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("rockDark")


_room = Room("glassWorks.json", "glass-works", GROUP)
_room.floor(slabs(("bluffRock", "sand", "woodPale", "rockLight"), 151, 0.6, 1.4), stub="bluffRock", under="plankDark", rim="brass")
_room.walls(courses)


@works("works-wheel", variants=2, sits="free")
def works_wheel(m, v):
    """One of the two great wheels: brass, taller than anybody, with teeth that have never met another's."""
    r = (1.75, 1.5)[v]
    teeth = 12
    with m.group() as wheel:
        m.lathe([(r - 0.34, -0.14), (r, -0.14), (r, 0.14), (r - 0.34, 0.14), (r - 0.34, -0.14)], 12).paint("brass")
        m.cylinder(0.32, 0.5, 8).at(0, -0.25, 0).paint("crownGoldDark")
        for i in range(teeth):
            a = i / teeth * math.tau
            m.box(0.26, 0.24, 0.3).turn(math.degrees(a)).at((r + 0.12) * math.sin(a), -0.12, (r + 0.12) * math.cos(a)).paint("crownGoldDark")
    wheel.tilt(x=90).at(0, r + 0.16, 0)
    for i in range(3):
        with m.group() as spoke:
            m.box(0.18, (r - 0.2) * 2, 0.12).at(0, -(r - 0.2), 0).paint("crownGold")
        spoke.tilt(z=60 * i).at(0, r + 0.16, 0)
    m.box(0.5, r + 0.1, 0.4).at(0, 0, -0.42).paint("rock")
    m.box(1.2, 0.2, 0.9).at(0, 0, -0.2).paint("rockDark")
    m.stands(2.6, 0.9, 0, -0.15)


@works("works-heap", sits="free")
def works_heap(m, v):
    """A heap that sand comes down on out of the dark. It never gets any higher."""
    for r, y, colour in ((1.2, 0.34, "sand"), (0.85, 0.62, "lagoonSand"), (0.42, 0.88, "oddGold")):
        ring = [(r * math.sin(i / 9 * math.tau), r * 0.85 * math.cos(i / 9 * math.tau)) for i in range(9)]
        m.land(m.uneven(ring, 3, 0.1), y, -0.05, 0.34).paint(colour)
    m.box(0.09, 3.9, 0.09).at(0, 0.8, 0).paint("oddGold").use("glow")
    m.light(0, 1.6, 0)
    m.stands(2.0, 1.7)


@works("works-desk")
def works_desk(m, v):
    """Her desk: a drawer that sticks out a little, a lamp, a plan of the whole glass, and a note under a cup."""
    for x in (-0.8, 0.8):
        m.box(0.14, 0.76, 0.7).at(x, 0, 0).paint("plankDark")
    m.box(1.96, 0.1, 0.9).at(0, 0.76, 0).paint("plank")
    m.box(0.6, 0.2, 0.7).at(-0.4, 0.54, 0.14).paint("woodPale")
    m.box(0.14, 0.05, 0.06).at(-0.4, 0.62, 0.52).paint("brass")
    m.box(0.8, 0.02, 0.56).turn(6).at(0.1, 0.86, 0.04).paint("paintWhite")
    for x in (-0.12, 0.3):
        m.box(0.24, 0.012, 0.2).turn(6).at(x, 0.88, 0.04).paint("sand")
    m.box(0.22, 0.02, 0.16).turn(-12).at(0.68, 0.86, 0.18).paint("lagoonSand")
    m.cylinder(0.08, 0.13, 8).at(0.72, 0.88, 0.16).paint("paintBlue")
    m.cylinder(0.12, 0.05, 8).at(-0.72, 0.86, -0.2).paint("brass")
    m.box(0.05, 0.36, 0.05).at(-0.72, 0.9, -0.2).paint("brass")
    m.box(0.24, 0.24, 0.24).at(-0.72, 1.24, -0.2).paint("lantern").use("lamp")
    m.box(0.3, 0.05, 0.3).at(-0.72, 1.48, -0.2).paint("brass")
    m.cylinder(0.24, 0.46, 8).at(0.1, 0, 0.92).paint("plankDark")
    m.cylinder(0.26, 0.08, 8).at(0.1, 0.46, 0.92).paint("clothTeal")
    m.light(-0.72, 1.36, -0.2)
    m.stands(1.9, 0.9)


@works("works-mat")
def works_mat(m, v):
    """The way up into the sun: the lowest of its steps, and the light that falls down it onto the floor."""
    m.land([(-1.0, -1.5), (1.0, -1.5), (0.72, 0.5), (-0.72, 0.5)], 0.03, -0.04).paint("oddGold").use("glow")
    m.box(1.7, 0.16, 0.42).at(0, 0, 0.42).paint("rockLight")
    m.box(1.7, 0.34, 0.4).at(0, 0, 0.8).paint("rock")
    for side in (-1, 1):
        m.box(0.12, 0.9, 0.12).at(side * 0.94, 0, 0.5).paint("brass")
    m.light(0, 0.8, 0)
    m.stands(1.9, 1.0, 0, 0.3)

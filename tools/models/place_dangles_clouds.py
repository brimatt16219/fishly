"""
The sea of clouds under the Dangles (task 5.123.4): three punts that anybody may take, the ladder
down to them, the four white sheets that have blown away, and a chimney. Where they lie is in
packages/content/src/danglesPunts.ts. The cloud itself, and the wake that shuts behind a punt
without a sound, are the page's (apps/client/src/dangles/PuntSea.ts).

A punt floats with the cloud at y = 0, its front to +z.
"""

import math

from place_dangles import thing

HULLS = (("clothTeal", "paintWhite", "sunGold"), ("parasolRed", "paintWhite", "clothNavy"), ("coralLavender", "paintWhite", "coralPink"))


@thing("dangles-punt", 3, sits="water")
def punt(m, v):
    """Flat, light and square at both ends, with two cushions, a lamp on a stalk, and a pennon to find it by."""
    hull, trim, cushion = HULLS[v]
    line = ((-2.4, 0.5, 0.34), (-1.7, 0.72, 0), (1.7, 0.72, 0), (2.4, 0.5, 0.34))
    m.loft([[(-w, y - 0.14, z), (w, y - 0.14, z), (w + 0.06, 0.42, z), (-w - 0.06, 0.42, z)] for z, w, y in line]).paint(hull)
    m.box(1.24, 0.05, 3.5).at(0, 0.4, 0).paint("woodPale")
    for i in range(6):
        m.box(1.2, 0.03, 0.06).at(0, 0.45, -1.5 + i * 0.6).paint("crate")
    for s in (-1, 1):
        m.box(0.1, 0.16, 3.6).at(s * 0.74, 0.38, 0).paint(trim)
        m.box(1.2, 0.18, 0.5).at(0, 0.36, s * 2.1).paint(trim)
    m.box(1.0, 0.2, 0.56).at(0, 0.44, -0.9).paint(cushion)
    m.box(1.0, 0.5, 0.16).tilt(x=-12).at(0, 0.5, -1.24).paint(cushion)
    m.box(1.0, 0.2, 0.5).at(0, 0.44, 0.9).paint(cushion)
    # The pole one pushes off the cloud with lies along the side: there is nothing to push against.
    m.cylinder(0.05, 3.6, 5).tilt(x=90).at(0.6, 0.58, -1.8).paint("woodPale")
    m.cylinder(0.04, 1.5, 5).at(0, 0.5, 2.1).paint("clothNavy")
    m.box(0.22, 0.26, 0.22).at(0, 1.9, 2.1).paint("lantern").use("lamp")
    m.box(0.3, 0.06, 0.3).at(0, 2.16, 2.1).paint("clothNavy")
    m.cylinder(0.05, 2.0, 5).at(0, 0.5, -2.1).paint("paintWhite")
    m.loft([[(0.02, 2.48, z), (0.02, 2.02, z), (0.95, 2.25, z)] for z in (-2.13, -2.07)]).paint(cushion)
    m.light(0, 2.0, 2.1)
    m.stands(1.6, 4.8)


@thing("dangles-ladder", sits="water")
def ladder(m, v):
    """From the end of the jetty down into the cloud, with its front to +z. Its top is the height of the boards."""
    for s in (-1, 1):
        m.box(0.09, 3.7, 0.09).at(s * 0.3, -3.1, 0).paint("clothNavy")
        m.ball(0.09, 1).at(s * 0.3, 0.62, 0).paint("sunGold")
    for k in range(8):
        m.box(0.6, 0.08, 0.12).at(0, -2.9 + k * 0.4, 0).paint("paintWhite" if k % 2 else "parasolRed")
    m.stands(0.6, 0.2)


@thing("dangles-sheet", 2, sits="water")
def bed_sheet(m, v):
    """A white sheet, spread out on a white cloud: a hem in blue all round, and the corner that somebody embroidered."""
    if v == 0:
        ripple = lambda x, z: 0.12 + 0.09 * math.sin(x * 2.1 + z)
        rows = [(-1.1 + i * 0.44) for i in range(6)]
        m.loft([[(-1.5, ripple(-1.5, z), z), (-0.5, ripple(-0.5, z), z), (0.5, ripple(0.5, z), z), (1.5, ripple(1.5, z), z), (1.5, -0.1, z), (-1.5, -0.1, z)] for z in rows]).paint("paintWhite")
        for s in (-1, 1):
            m.box(3.0, 0.06, 0.12).at(0, 0.18, s * 1.06).paint("fishBlue")
            m.box(0.12, 0.06, 2.2).at(s * 1.46, 0.18, 0).paint("fishBlue")
        m.box(0.4, 0.05, 0.12).at(1.0, 0.24, 0.72).paint("canvasRed")
        m.box(0.12, 0.05, 0.4).at(1.0, 0.24, 0.72).paint("canvasRed")
        return
    # Folded, with a ribbon.
    for k in range(4):
        m.box(0.9, 0.1, 0.62).turn(k * 3 - 4).at(0, -0.02 + k * 0.1, 0).paint("paintWhite" if k % 2 else "fishBlue")
    m.box(0.16, 0.44, 0.66).paint("canvasRed")


@thing("dangles-chimney", sits="water")
def chimney(m, v):
    """The top of a chimney, coming up out of the cloud: two pots, one of them warm, and a weathercock that faces down."""
    for k in range(5):
        for i in range(3):
            m.box(0.52, 0.3, 1.1).at(-0.55 + i * 0.55 + (k % 2) * 0.06 - 0.03, -0.7 + k * 0.32, 0).paint(("foundryBrick", "kilnBrick", "foundryBrickDark")[(k + i) % 3])
    m.box(1.9, 0.2, 1.36).at(0, 0.88, 0).paint("ivoryShade")
    for s in (-1, 1):
        m.cylinder(0.27, 0.62, 8, top=0.22).at(s * 0.45, 1.06, 0).paint("roof")
        m.cylinder(0.26, 0.08, 8).at(s * 0.45, 1.62, 0).paint("roofDark")
    m.cylinder(0.16, 0.05, 7).at(0.45, 1.7, 0).paint("emberMid").use("lamp")
    # A boot, hung up to dry.
    m.box(0.16, 0.4, 0.18).at(-0.95, 0.3, 0.64).paint("bootLeather")
    m.box(0.16, 0.14, 0.36).at(-0.95, 0.24, 0.74).paint("bootLeather")
    m.light(0.45, 1.74, 0)
    m.stands(1.9, 1.4)

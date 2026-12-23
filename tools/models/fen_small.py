"""
Small and living things of Mistmere Fen (task 3.2): a heron, the kiln's cat,
and the odds and ends that show somebody was here a moment ago. Nobody
explains them.
"""

import math

from fen_growth import limb
from kit import model
from mistmere_fen import GROUP


def small(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@small("heron", 3)
def heron(m, v):
    """A grey S on one leg, facing +z: standing, striking, flying."""
    if v == 2:
        m.lathe([(0.0, -0.42), (0.15, -0.1), (0.13, 0.2), (0.04, 0.42)], 6).tilt(x=88).at(0, 0.13, 0).paint("fishSilver")
        for side in (-1, 1):
            m.loft([
                [(side * 0.1, 0.19, -0.16), (side * 0.1, 0.19, 0.22), (side * 0.12, 0.25, 0.02)],
                [(side * 0.62, 0.41, -0.18), (side * 0.62, 0.41, 0.2), (side * 0.62, 0.45, 0.02)],
                [(side * 1.05, 0.23, -0.26)] * 3,
            ]).paint("fishSilver" if side > 0 else "fishSilver")
            m.box(0.03, 0.03, 0.5).at(side * 0.05, 0.07, -0.62).paint("bogWood")
        limb(m, [(0, 0.17, 0.4, 0.06), (0, 0.29, 0.56, 0.05), (0, 0.25, 0.7, 0.06)], "paintWhite", 5)
        m.loft([[(-0.03, 0.23, 0.72), (0.03, 0.23, 0.72), (0, 0.29, 0.72)], [(0, 0.23, 1.0)] * 3]).paint("sunGold")
        return
    for x, bent in ((-0.05, False), (0.06, True)):
        if bent and v == 0:
            m.box(0.03, 0.24, 0.03).at(x, 0.36, 0.02).paint("bogWood")
            m.box(0.03, 0.03, 0.2).at(x, 0.36, 0.1).paint("bogWood")
        else:
            m.box(0.035, 0.62, 0.035).at(x, 0, 0).paint("bogWood")
    m.lathe([(0.0, -0.3), (0.16, -0.12), (0.17, 0.1), (0.06, 0.36)], 6).tilt(x=60).at(0, 0.7, 0.02).paint("fishSilver")
    m.loft([[(-0.1, 0.62, -0.2), (0.1, 0.62, -0.2), (0, 0.72, -0.2)], [(0, 0.5, -0.5)] * 3]).paint("clothNavy")
    if v == 0:
        neck = [(0, 0.82, 0.2, 0.075), (0, 0.98, 0.34, 0.06), (0, 1.12, 0.24, 0.05), (0, 1.24, 0.3, 0.06)]
        head = (1.24, 0.34)
    else:
        neck = [(0, 0.8, 0.2, 0.075), (0, 0.72, 0.46, 0.06), (0, 0.44, 0.62, 0.05), (0, 0.3, 0.7, 0.055)]
        head = (0.28, 0.74)
    limb(m, neck, "paintWhite", 5)
    y, z = head
    m.ball(0.075).at(0, y - 0.05, z).paint("paintWhite")
    m.box(0.05, 0.03, 0.24).at(0, y + 0.06, z - 0.1).paint("clothNavy")
    if v == 0:
        m.loft([[(-0.025, y, z + 0.06), (0.025, y, z + 0.06), (0, y + 0.05, z + 0.06)], [(0, y, z + 0.34)] * 3]).paint("sunGold")
    else:
        m.loft([[(-0.025, y, z + 0.04), (0.025, y, z + 0.04), (0, y, z + 0.09)], [(0, 0.02, z + 0.2)] * 3]).paint("sunGold")


@small("kiln-cat")
def kiln_cat(m, v):
    """A loaf with a tail."""
    m.box(0.26, 0.18, 0.42).bevel(0.05).paint("clothGrey")
    m.box(0.2, 0.17, 0.18).bevel(0.04).at(0, 0.12, 0.2).paint("clothGrey")
    for x in (-0.06, 0.06):
        m.pyramid(0.07, 0.09, 0.05).at(x, 0.27, 0.2).paint("clothGrey")
        m.box(0.045, 0.012, 0.012).at(x, 0.2, 0.292).paint("eye")
    m.box(0.12, 0.08, 0.02).at(0, 0.02, 0.21).paint("ivoryLight")
    m.box(0.07, 0.07, 0.3).turn(35).at(0.16, 0.02, -0.14).paint("clothGrey")


@small("doormat", 2)
def doormat(m, v):
    """A pale patch where a mat was; and the mat, which turned out to be a fish, very flat."""
    if v == 0:
        m.box(1.1, 0.02, 0.7).paint("thatch")
        m.box(0.9, 0.025, 0.5).paint("fenRootTop")
    else:
        m.box(1.0, 0.06, 0.66).paint("thatchWet")
        m.box(0.84, 0.08, 0.1).at(0, 0, 0.14).paint("thatch")
        m.box(0.84, 0.08, 0.1).at(0, 0, -0.14).paint("thatch")
        for x in (-0.36, -0.24):
            m.box(0.05, 0.05, 0.05).at(x, 0.06, 0.24).paint("eye")


@small("fen-oddment", 9)
def fen_oddment(m, v):
    if v == 0:  # A row of boots by the water, toes outward, biggest first.
        for i in range(4):
            k = 1 - i * 0.16
            for x in (-0.09, 0.09):
                with m.group() as boot:
                    m.box(0.12, 0.3, 0.13).paint("bogWood" if i % 2 else "clothNavy")
                    m.box(0.12, 0.1, 0.24).at(0, 0, 0.08).paint("bogWood" if i % 2 else "clothNavy")
                boot.scale(k).at(-0.66 + i * 0.42 + x * k * 1.2, 0, 0)
    elif v == 1:  # Paper boats.
        for x, z, turn, colour in ((-0.2, 0, 20, "paintWhite"), (0.22, 0.14, -40, "canvas"), (0.05, -0.24, 80, "blossomLight")):
            with m.group() as boat:
                m.loft([[(-0.03, 0, -0.1), (0.03, 0, -0.1), (0.03, 0, 0.1), (-0.03, 0, 0.1)],
                        [(-0.08, 0.09, -0.2), (0.08, 0.09, -0.2), (0.08, 0.09, 0.2), (-0.08, 0.09, 0.2)]]).paint(colour)
                m.pyramid(0.05, 0.16, 0.2).at(0, 0.06, 0).paint(colour)
            boat.at(x, 0, z).turn(turn)
    elif v == 2:  # A game left in the middle of a move.
        m.box(0.62, 0.1, 0.62).at(0, 0.3, 0).paint("woodPale")
        m.box(0.3, 0.3, 0.3).paint("fenWood")
        for i in range(4):
            for j in range(4):
                if (i + j) % 2:
                    m.box(0.13, 0.012, 0.13).at(-0.21 + i * 0.14, 0.4, -0.21 + j * 0.14).paint("bogWood")
        for x, z, colour in ((-0.21, 0.07, "paintWhite"), (0.07, -0.07, "paintWhite"), (0.07, 0.21, "paintBlue"), (0.21, -0.07, "paintBlue")):
            m.cylinder(0.05, 0.06, 6).at(x, 0.41, z).paint(colour)
    elif v == 3:  # A chair facing the water.
        for x in (-0.18, 0.18):
            m.box(0.06, 0.92, 0.06).at(x, 0, -0.18).paint("fenWood")
            m.box(0.06, 0.42, 0.06).at(x, 0, 0.18).paint("fenWood")
        m.box(0.44, 0.06, 0.44).at(0, 0.42, 0).paint("woodPale")
        for y in (0.6, 0.78):
            m.box(0.4, 0.08, 0.04).at(0, y, -0.18).paint("fenWood")
        m.box(0.36, 0.05, 0.3).at(0, 0.48, 0.02).paint("coralLavender")
    elif v == 4:  # A swing, hung from whatever is over it.
        for x in (-0.28, 0.28):
            m.box(0.035, 1.9, 0.035).at(x, 0.02, 0).paint("rope")
        m.box(0.72, 0.06, 0.24).at(0, 0, 0).paint("woodPale")
    elif v == 5:  # An umbrella, open, on its side.
        with m.group() as umbrella:
            m.lathe([(0.55, 0.0), (0.4, 0.2), (0.0, 0.32)], 8).paint("paintWhite")
            m.lathe([(0.56, 0.0), (0.5, 0.08)], 8).paint("paintBlue")
            m.box(0.035, 0.7, 0.035).at(0, -0.5, 0).paint("bogWood")
        umbrella.tilt(x=62).at(0, 0.45, 0)
    elif v == 6:  # A cup that is always warm, and fruit.
        m.cylinder(0.16, 0.02, 8).paint("paintWhite")
        m.cylinder(0.06, 0.09, 7, top=0.08).at(-0.04, 0.02, 0).paint("paintBlue")
        m.cylinder(0.055, 0.01, 7).at(-0.04, 0.105, 0).paint("fenRoot")
        for x, z in ((0.09, 0.05), (0.08, -0.06), (0.16, 0.0)):
            m.ball(0.05).at(x, 0.02, z).paint("coralOrange")
    elif v == 7:  # A garden gate with no garden.
        for x in (-0.55, 0.55):
            m.box(0.12, 1.1, 0.12).at(x, 0, 0).paint("bogWood")
        with m.group() as gate:
            for i in range(5):
                m.box(0.09, 0.8 + 0.05 * (i % 2), 0.05).at(0.12 + i * 0.2, 0.08, 0).paint("paintWhite")
            for y in (0.24, 0.62):
                m.box(0.98, 0.07, 0.06).at(0.5, y, -0.01).paint("paintWhite")
        gate.at(-0.5, 0, 0).turn(-28)
    else:  # A hand cart, packed, that never left.
        for x in (-0.4, 0.4):
            m.cylinder(0.3, 0.07, 9).tilt(z=90).at(x + 0.035, 0.3, 0).paint("bogWood")
        m.box(0.66, 0.08, 1.0).at(0, 0.34, 0).paint("fenWood")
        for x in (-0.3, 0.3):
            m.box(0.06, 0.24, 1.0).at(x, 0.4, 0).paint("fenWood")
            m.box(0.05, 0.05, 0.6).at(x * 0.8, 0.34, 0.72).paint("fenWood")
        m.box(0.4, 0.3, 0.4).at(-0.04, 0.42, -0.2).paint("crate")
        m.box(0.3, 0.2, 0.3).turn(12).at(0.06, 0.42, 0.24).paint("paintBlue")
        m.cylinder(0.1, 0.2, 7).at(0.05, 0.72, -0.2).paint("bronze")


@small("supper-card")
def supper_card(m, v):
    m.loft([[(-0.15, 0, -0.08), (0.15, 0, -0.08), (0.15, 0.17, 0), (-0.15, 0.17, 0)],
            [(-0.15, 0, -0.1), (0.15, 0, -0.1), (0.15, 0.19, 0), (-0.15, 0.19, 0)]]).paint("paintWhite")
    m.loft([[(-0.15, 0, 0.08), (0.15, 0, 0.08), (0.15, 0.17, 0), (-0.15, 0.17, 0)],
            [(-0.15, 0, 0.1), (0.15, 0, 0.1), (0.15, 0.19, 0), (-0.15, 0.19, 0)]]).paint("paintWhite")


@small("bell-tongue")
def bell_tongue(m, v):
    """A bright bronze drop as long as an arm: the clapper of a bell."""
    with m.group() as tongue:
        m.lathe([(0.0, 0), (0.12, 0.05), (0.15, 0.2), (0.07, 0.36), (0.045, 0.78), (0.045, 0.82)], 8).paint("brass")
        m.lathe([(0.08, 0.8), (0.08, 0.88)], 7).paint("bronze")
        m.box(0.05, 0.16, 0.05).at(0, 0.86, 0).paint("rope")
    tongue.tilt(x=80).at(0, 0.1, -0.45)

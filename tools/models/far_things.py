"""
What the Far Isles give to keep (task 4.5), made as the bobbers in bobbers.py are.
"""

import math

from kit import model


@model("bobber-drop-of-sky", "bobbers", variants=2, sits="water")
def drop_of_sky(m, v):
    """A drop of glass with the sky in it, and one small cloud. From a bite on it rains."""
    body = "wisp" if v == 0 else "serpentSheen"
    m.lathe([(0.02, -0.16), (0.2, -0.06), (0.28, 0.08), (0.25, 0.2), (0.14, 0.34), (0.05, 0.46), (0.0, 0.54)], 9).paint(body)
    m.lathe([(0.285, 0.07), (0.265, 0.15)], 9).paint("fishBlue" if v == 0 else "inkIndigo")
    # The cloud goes round it, so that it is seen from every side.
    cloud = "sparkWhite" if v == 0 else "fishSilver"
    for a in (0.3, 2.4, 4.5):
        for da, y, size in ((-0.3, 0.14, 0.07), (0.0, 0.17, 0.09), (0.3, 0.14, 0.065)):
            m.ball(size, 1).scale(1, 0.8, 1).at(0.235 * math.cos(a + da), y, 0.235 * math.sin(a + da)).paint(cloud)
        if v:
            for da in (-0.25, 0.0, 0.25):
                m.box(0.022, 0.11, 0.022).at(0.285 * math.cos(a + da), 0.03, 0.285 * math.sin(a + da)).paint("sparkAqua")
    m.box(0.05, 0.05, 0.05).at(0, 0.5, 0).paint("sparkWhite")

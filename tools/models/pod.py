"""
The travelling whales (task 5.77), the Swallow's nieces: `packages/content/src/pod.ts`.
One is drawn nine metres long, nose at +z, about her own middle where the water crosses
her; the page makes each larger or smaller, beats her flukes and rolls her over the water.
"""

import math

from kit import model

GROUP = "islet-pod"
# Her aunt's colours (`place_swallow.py`).
SKIN = "slateViolet"
SKIN_DARK = "inkDark"
SKIN_LIGHT = "snowViolet"
BELLY = "snowLilac"

# Along her: how far, half her width, the top of her back and the lowest of her belly.
BODY = (
    (4.5, 0.35, 0.18, -0.25),
    (4.2, 0.85, 0.45, -0.55),
    (3.3, 1.3, 0.72, -0.95),
    (1.8, 1.5, 0.92, -1.15),
    (0.2, 1.42, 0.94, -1.05),
    (-1.4, 1.05, 0.76, -0.75),
    (-2.9, 0.55, 0.5, -0.35),
    (-3.7, 0.3, 0.32, -0.12),
)


def _round(z, w, top, low, n=10):
    middle, tall = (top + low) / 2, (top - low) / 2
    return [(w * math.cos(k / n * math.tau), middle + tall * math.sin(k / n * math.tau), z) for k in range(n)]


@model("pod-whale", GROUP, variants=2, sits="joint")
def whale(m, v):
    """One of them without her flukes. The second is the calf: a larger head and no barnacles."""
    big = 1.14 if v else 1.0
    m.loft([_round(z, w * (big if z > 1 else 1), top * (big if z > 1 else 1), low) for z, w, top, low in BODY]).paint(SKIN)
    # A pale throat, a little outside of her, with its folds.
    throat = [(z, w, low) for z, w, _, low in BODY if z > 0]
    m.loft([[(-w * 0.86 * big, low * 0.42, z), (-w * 0.5 * big, low * 1.0 - 0.05, z), (w * 0.5 * big, low * 1.0 - 0.05, z), (w * 0.86 * big, low * 0.42, z)] for z, w, low in throat]).paint(BELLY)
    for s in (-1, 1):
        # Her mouth turns up at the end, as her aunt's does, and over it is an eye.
        m.loft([[(s * (w * big + 0.03), y, z), (s * (w * big + 0.03), y + 0.1, z), (s * (w * big - 0.1), y + 0.1, z), (s * (w * big - 0.1), y, z)] for z, w, y in ((4.15, 0.84, -0.12), (3.3, 1.28, -0.1), (2.7, 1.36, 0.08))]).paint(SKIN_DARK)
        m.ball(0.3 * big, 1).scale(0.5, 1, 1.15).at(s * 1.38 * big, 0.12, 2.35).paint("porcelain")
        m.ball(0.19 * big, 1).scale(0.6, 1, 1).at(s * 1.5 * big, 0.2, 2.4).paint("eye")
        # Flippers, held out a little under the water.
        m.loft([[(s * 1.2, -0.45, 1.6), (s * 1.2, -0.45, 0.5), (s * 1.2, -0.25, 0.5), (s * 1.2, -0.25, 1.6)], [(s * 2.2, -0.6, 1.0), (s * 2.2, -0.6, 0.0), (s * 2.2, -0.48, 0.0), (s * 2.2, -0.48, 1.0)], [(s * 2.9, -0.62, 0.1), (s * 2.9, -0.62, -0.4), (s * 2.9, -0.56, -0.4), (s * 2.9, -0.56, 0.1)]]).paint(SKIN_DARK)
    # Down her back: a ridge, the blowhole, and pale spots, no two whales alike.
    m.loft([[(-0.1, 0.86, 1.4), (0.1, 0.86, 1.4), (0, 0.99, 1.4)], [(-0.16, 0.72, -1.3), (0.16, 0.72, -1.3), (0, 1.16, -1.3)], [(-0.08, 0.48, -2.6), (0.08, 0.48, -2.6), (0, 0.62, -2.6)]]).paint(SKIN_DARK)
    m.box(0.46, 0.1, 0.4).at(0, 0.88 * big, 2.5).paint(SKIN_DARK)
    for x, y, z, r in ((0.7, 0.72, 1.4, 0.24), (-0.8, 0.66, 0.6, 0.3), (0.62, 0.66, -0.5, 0.2), (-0.5, 0.78, 2.0, 0.18), (0.3, 0.7, -1.2, 0.14), (-0.42, 0.66, -0.9, 0.16)):
        m.cylinder(r, 0.12, 6).tilt(z=-x * 48).at(x, y, z).paint(SKIN_LIGHT)
    if v == 0:
        for x, z in ((0.25, 3.7), (-0.15, 3.95), (0.02, 3.5)):
            m.cylinder(0.11, 0.14, 5, top=0.07).at(x, 0.58, z).paint("ivoryCool")


@model("pod-flukes", GROUP, sits="joint")
def flukes(m, v):
    """Round the joint they beat at, which is the end of her."""
    m.loft([[(0.3 * math.cos(k / 8 * math.tau), 0.1 + 0.22 * math.sin(k / 8 * math.tau), 0.15) for k in range(8)], [(0.16 * math.cos(k / 8 * math.tau), 0.04 + 0.1 * math.sin(k / 8 * math.tau), -0.9) for k in range(8)]]).paint(SKIN)
    for s in (-1, 1):
        edge = [((0, -0.6), (0, -1.15)), ((0.9, -0.75), (0.9, -1.45)), ((1.75, -1.35), (1.75, -1.6))]
        m.loft([[(s * x0, -0.03, z0), (s * x1, -0.03, z1), (s * x1, 0.08, z1), (s * x0, 0.08, z0)] for (x0, z0), (x1, z1) in edge]).paint(SKIN_DARK)
        m.loft([[(s * (x1 + 0.02), -0.05, z1 - 0.02), (s * (x1 + 0.02), 0.1, z1 - 0.02), (s * (x1 + 0.02), 0.1, z1 + 0.14), (s * (x1 + 0.02), -0.05, z1 + 0.14)] for _, (x1, z1) in edge]).paint(BELLY)


@model("pod-breath", GROUP, variants=3, sits="joint")
def breath(m, v):
    """What she breathes out, one drawing after the other."""
    puffs = (
        ((0, 0.2, 0.26, 0), (0, 0.75, 0.3, 1), (0, 1.4, 0.26, 0)),
        ((0, 0.8, 0.22, 0), (0, 1.5, 0.36, 1), (-0.4, 2.2, 0.42, 0), (0.45, 2.4, 0.44, 1)),
        ((-0.8, 2.3, 0.26, 1), (0.85, 2.5, 0.28, 0), (0, 3.0, 0.32, 1), (-0.4, 3.3, 0.18, 0)),
    )[v]
    for x, y, r, k in puffs:
        m.ball(r, 1).turn(x * 50).at(x, y - r, 0.12 * k).paint("cloudBlue" if k else "cloudWhite")

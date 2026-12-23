"""
What grows in Mistmere Fen (task 3.2). Reeds stand in the water: their stems
sway, and the tips of the candlereeds breathe with a light of their own.
"""

import math

from kit import model
from mistmere_fen import GROUP


def grown(name, variants=1, sits="water"):
    return model(name, GROUP, variants=variants, sits=sits)


def spike(m, x, z, foot, tx, tz, tall, thick, colour, slot="leaves"):
    """A three-sided blade from one spot up to a point: four triangles."""
    ring = [
        (x + thick * math.cos(k / 3 * math.tau + 0.5), foot, z + thick * math.sin(k / 3 * math.tau + 0.5))
        for k in range(3)
    ]
    return m.loft([ring, [(tx, tall, tz)] * 3]).paint(colour).use(slot)


@grown("candlereed", 4)
def candlereed(m, v):
    """Four or five stems with dark plumes; the last two versions carry one that is lit."""
    count = (4, 5, 4, 5)[v]
    for i in range(count):
        a = math.radians((i + m.between(-0.2, 0.2)) / count * 360)
        r, lean = m.between(0.1, 0.42), m.between(0.02, 0.16)
        x, z = r * math.cos(a), r * math.sin(a)
        lit = v >= 2 and i == 0
        tall = (1.45 if lit else m.between(0.85, 1.45)) * (1.1 if v % 2 else 0.95)
        tx, tz = x + lean * math.cos(a), z + lean * math.sin(a)
        spike(m, x, z, -0.5, tx, tz, tall, 0.06, "reedStem" if i % 2 or lit else "thatchWet")
        px, pz = x + (tx - x) * 0.7, z + (tz - z) * 0.7
        if lit:
            m.loft([
                [(px + 0.075 * c, y, pz + 0.075 * d) for c, d in ((1, 0), (-0.5, 0.87), (-0.5, -0.87))]
                for y in (tall * 0.68, tall + 0.05)
            ]).paint("reedGlow").use("glow")
        else:
            spike(m, px, pz, tall * 0.72, tx, tz, tall + 0.12, 0.09, "fenRoot")

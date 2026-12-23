"""
The proving ground (task 5.2): plain ground for trying out large places, which
no player ever sees. Five bands, each a step higher, cut into ten parts. Every
part is two models in a group, and so a file, of its own, as those of every
large place are: what grass grows on is `isle-<place>-<part>-green`, and the
rest of it `isle-<place>-<part>`. Its outlines are in
packages/content/src/places/provingGround.json, and where everything stands is
in provingGround.ts beside it.
"""

from kit import grow, model
from near_kit import outline, shapes

_SHAPE = shapes("provingGround")
TOPS = _SHAPE["levels"]
COLOURS = (("sand", "seabed"), ("grass", "rock"), ("grassDark", "rock"), ("ivoryWarm", "ivoryShade"), ("rockLight", "rockDark"))
GREEN = (1, 2)


def slab(m, corners, band):
    """One band of a part, its cliff a shade darker than its top."""
    top, side = COLOURS[band]
    # Down to below the sea, so that it stands on its own whatever lies beside it.
    foot = -1.2 if band == 0 else -0.3
    m.land(corners, TOPS[band] - 0.12, foot, 1.8 if band == 0 else 0.3).paint(side)
    m.land(corners, TOPS[band], TOPS[band] - 0.14, 0.02).paint(top)


def add(part, shape):
    group = "islet-proving-ground-" + part
    bands = [(i, outline(corners)) for i, corners in enumerate(shape["bands"]) if corners]

    @model("isle-proving-ground-" + part, group, sits="water")
    def ground(m, v):
        for band, corners in bands:
            if band not in GREEN:
                slab(m, corners, band)
        # The sea floor falls away from the two long shores.
        x0, z0, x1, z1 = shape["box"]
        low, high = (92, 100) if z1 > 0 else (-100, -92)
        bank = [(x0, low), (x1, low), (x1, high), (x0, high)]
        m.land(grow(bank, 2), -1.1, -2.6, 4.5).paint("seabed")
        m.land(grow(bank, 8), -2.6, -6.5, 9).paint("seabedDeep")
        # The beds of its pools, in bands of depth.
        for pool in _SHAPE["pools"]:
            if not (x0 < pool["x"] < x1 and z0 < pool["z"] + 4 <= z1):
                continue
            edge, y = outline(pool["outline"]), TOPS[pool["band"]]
            m.land(grow(edge, 0.35), y + 0.2, y - 0.1, 0.1).paint("ivoryDark")
            m.land(edge, y + 0.205, y - 0.1, 0.02).paint("poolMint")
            m.land(grow(edge, -0.7), y + 0.21, y - 0.1, 0.02).paint("poolTurquoise")
            m.land(grow(edge, -1.6), y + 0.215, y - 0.1, 0.02).paint("poolDeep")

    @model("isle-proving-ground-" + part + "-green", group, sits="water")
    def green(m, v):
        for band, corners in bands:
            if band in GREEN:
                slab(m, corners, band)


for _part, _outline in _SHAPE["parts"].items():
    add(_part, _outline)

"""
How the ground of a big island is laid from the outlines that `big_shape.py` cut
(task 5.133): a beach, a step up to its lawn, and its ways, each part by itself
and with nothing to be seen where two of them meet. The colours are the island's.
"""

from kit import grow
from near_kit import outline, sea_floor
from place_frostspire import blotches, inside
from place_old_daylight import floor, rim
from place_swelter import smooth, way


def box_has(box, x, z, by=0.0):
    return box[0] + by <= x <= box[2] - by and box[1] + by <= z <= box[3] - by


def lay(m, shape, name, sand, lawn, sea=("stormShallow", "basinDeep"), many=(26, 40), holes=()):
    """
    The ground of one part. `sand` and `lawn` are a colour and those of the patches
    on it. `holes` are left open in the lawn, for what is lower or higher.
    """
    part, levels = shape["parts"][name], shape["levels"]
    lawns = [outline(one) for one in part["lawn"].values()]
    for corners in part["sand"].values():
        beach = outline(corners)
        floor(m, beach, levels["sand"]).paint(sand[0])
        rim(m, beach, levels["sand"], -1.1, 1.4).paint(sand[1][0])
        sea_floor(m, beach, near=2.4, far=6.0, shallow=sea[0], deep=sea[1])
        blotches(m, beach, levels["sand"], sand[1], many[0], (0.9, 2.8), avoid=lawns)
    for land in lawns:
        within = [hole for hole in holes if all(inside(land, *p) for p in hole)]
        floor(m, land, levels["lawn"], within).paint(lawn[0])
        rim(m, land, levels["lawn"], levels["sand"] - 0.1, 0.45).paint(lawn[1][0])
        blotches(m, land, levels["lawn"], lawn[1], many[1], (1.2, 4.2), avoid=holes)


def lay_ways(m, shape, name, colours, wide=1.15, only=None, heights=None):
    """The ways of the island, as far as they run through a part. `colours`: on sand and on lawn, each with its edge."""
    box, part, levels = shape["boxes"][name], shape["parts"][name], shape["levels"]
    lawns = [outline(one) for one in part["lawn"].values()]
    for key, points in shape["ways"].items():
        if only is not None and key not in only:
            continue
        run, kind = [], None
        line = smooth([tuple(p) for p in points], 2.2)
        for i, spot in enumerate([*line, None]):
            on = None
            if spot is not None and box_has(box, *spot, -1.2):
                on = "lawn" if any(inside(one, *spot) for one in lawns) else "sand"
            if on != kind and run:
                if len(run) > 1:
                    y = levels[kind] if heights is None else heights(key, kind)
                    if y is not None:
                        way(m, run, wide, y, *colours[kind])
                run = run[-1:] if on else []
            kind = on
            if on:
                run.append(spot)


__all__ = ["box_has", "grow", "lay", "lay_ways"]

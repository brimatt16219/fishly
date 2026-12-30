"""
The Upbeat (task 5.123.4): three islets of wet slate and dark grass round a podium in the
sea, half an orchestra of stone seats, one great cymbal, and two horns that grew out of a
rock. The cloud over them is only ever seen as its shadow, which the page draws
(apps/client/src/isles/upbeatShade.ts).

The outlines are game data in packages/content/src/places/theUpbeat.json, round the
place's own middle; what stands where is in theUpbeat.ts beside it.
"""

from kit import grow, model
from near_kit import moved, outline, ring, shapes
from townsfolk import FRONT, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_SHAPE = shapes("theUpbeat")
GROUP = "islet-the-upbeat"
BANK = 0.5
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-the-upbeat", sits="water")
def isle_the_upbeat(m, v):
    for name in ("front", "left", "right"):
        bank = m.uneven(outline(_SHAPE["land"][name]), 2.0, 0.2)
        m.land(grow(bank, 0.3), 0.22, -1.2, 1.4).paint("rockDark")
        m.land(bank, BANK, 0.1, 0.3).paint("rock")
        lawn = m.uneven(outline(_SHAPE["lawn"][name]), 1.8, 0.18)
        m.land(grow(lawn, 0.12), LAWN - 0.12, BANK - 0.1, 0.25).paint("fenRoot")
        m.land(lawn, LAWN, LAWN - 0.14, 0.1).paint("stormMoss")
        cx = sum(x for x, _ in lawn) / len(lawn)
        cz = sum(z for _, z in lawn) / len(lawn)
        for x, z, size in ((1.8, 1.4, 1.5), (-2.4, -0.6, 1.2), (0.4, -2.6, 1.0)):
            patch = m.uneven(moved(ring(1, 8, squash=0.7), cx + x, cz + z, size), 9, 0.12)
            m.land(patch, LAWN + 0.012, LAWN - 0.05, 0.04).paint("stormMossLight")
        # Rain that has lain down.
        for x, z, size in ((-1.4, 2.6, 0.6), (2.9, -1.4, 0.5)):
            wet = m.uneven(moved(ring(1, 7, squash=0.72), cx + x, cz + z, size), 9, 0.08)
            m.land(grow(wet, 0.12), LAWN + 0.014, LAWN - 0.04, 0.03).paint("fenRootTop")
            m.land(wet, LAWN + 0.02, LAWN - 0.04, 0.02).paint("wallBlue")


@here("upbeat-way", sits="water")
def upbeat_way(m, v):
    """A piece of a way over the tarn: old grey boards on posts, wide enough for two."""
    for i in range(6):
        z = -1.25 + i * 0.5
        m.box(2.75 + 0.2 * m.between(-1, 1), 0.12, 0.45).at(m.between(-0.06, 0.06), 0.68, z).turn(m.between(-1.5, 1.5)).paint(m.pick(("ruinTop", "stormSlateTop", "ruinStone", "stormSlateTop")))
    for x in (-1.15, 1.15):
        m.box(0.16, 0.18, 3.0).at(x, 0.5, 0).paint("plankDark")
        m.cylinder(0.13, 3.2, 6).at(x * 1.12, -2.3, -1.1).paint("plankDark")
        m.cylinder(0.16, 0.08, 6).at(x * 1.12, 0.9, -1.1).paint("snow")


@here("upbeat-podium", sits="water")
def upbeat_podium(m, v):
    """Where somebody stood: eight-sided, level with the ways to it, and pale, because it is dry."""
    m.cylinder(2.7, 0.2, 8).at(0, 0.6, 0).turn(22.5).paint("ruinTop")
    m.cylinder(2.35, 0.03, 8).at(0, 0.8, 0).turn(22.5).paint("dawnAshLight")
    m.cylinder(1.1, 0.02, 8).at(0, 0.83, 0).turn(22.5).paint("rustStoneDark")
    m.cylinder(0.85, 0.02, 8).at(0, 0.85, 0).turn(22.5).paint("dawnAshLight")
    m.cylinder(1.5, 2.6, 8, top=1.9).at(0, -2.0, 0).paint("ruinStone")
    # A stick lies there still, exactly where it was put down.
    m.box(0.05, 0.05, 0.8).at(0.3, 0.87, -0.5).turn(35).paint("dustWhite")
    m.ball(0.08, 1).at(0.07, 0.89, -0.83).paint("plankDark")


@here("upbeat-cymbal")
def upbeat_cymbal(m, v):
    """One great cymbal in a frame, polished by a sleeve in its middle and green at its rim."""
    for s in (-1, 1):
        m.box(0.16, 3.0, 0.16).at(s * 1.35, 0, 0).paint("plankDark")
        m.box(0.22, 0.14, 1.1).at(s * 1.35, 0, 0).paint("plankDark")
    m.box(3.1, 0.18, 0.2).at(0, 2.95, 0).paint("post")
    m.box(0.05, 0.6, 0.05).at(0, 2.4, 0).paint("rope")
    with m.group() as plate:
        m.cylinder(1.12, 0.06, 16).paint("copperGreen")
        m.cylinder(1.0, 0.1, 16).paint("brass")
        m.cylinder(0.55, 0.13, 12).paint("sunGold")
        m.lathe([(0.3, 0.12), (0.22, 0.26), (0.05, 0.32)], 8).paint("brass")
    plate.tilt(x=90).at(0, 1.55, 0)


@here("upbeat-horn", variants=2)
def upbeat_horn(m, v):
    """A horn of old bronze that has grown up out of the rock, bent over to listen at the water."""
    m.rock(0.8).scale(1.2, 0.7, 1).at(0, 0, 0).paint("rockDark")
    high = 1.5 - v * 0.4
    m.cylinder(0.2, high, 8, top=0.26).at(0, 0.2, 0).paint("copperGreen")
    m.cylinder(0.32, 0.12, 8).at(0, 0.7, 0).paint("brass")
    with m.group() as bell:
        m.lathe([(0.26, 0), (0.32, 0.4), (0.52, 0.8), (0.95, 1.05), (0.98, 1.12)], 10).paint(
            "copperGreen"
        )
        m.cylinder(0.84, 0.03, 10).at(0, 1.11, 0).paint("hairDark")
        m.cylinder(0.36, 0.1, 10).at(0, 0.34, 0).paint("brass")
    bell.tilt(x=48).at(0, high + 0.12, 0)


@here("upbeat-seat", variants=2)
def upbeat_seat(m, v):
    """A seat of slate with a straight back. On every other one somebody has left their music."""
    m.box(0.8, 0.42, 0.7).paint("rock")
    m.box(0.9, 0.1, 0.8).at(0, 0.42, 0).paint("rockLight")
    m.box(0.8, 0.95, 0.14).at(0, 0.5, -0.33).paint("rock")
    m.box(0.5, 0.12, 0.16).at(0, 1.42, -0.33).paint("rockLight")
    if v:
        m.box(0.36, 0.03, 0.46).at(0.05, 0.52, 0.06).turn(14).paint("dustWhite")
        m.box(0.24, 0.012, 0.03).at(0.05, 0.55, 0.1).turn(14).paint("hairDark")


@here("upbeat-stand", variants=2)
def upbeat_stand(m, v):
    """A music stand of iron with a page of slate: four lines, and a rest."""
    for turn in (0, 120, 240):
        with m.group() as foot:
            m.box(0.06, 0.06, 0.5).at(0, 0.02, 0.24).paint("iron")
        foot.turn(turn)
    m.cylinder(0.05, 1.15, 6).paint("iron")
    with m.group() as page:
        m.box(0.86, 0.6, 0.06).paint("rockDark")
        for i in range(4):
            m.box(0.72, 0.02, 0.02).at(0, 0.16 + i * 0.09, 0.035).paint("dustWhite")
        m.box(0.1, 0.12, 0.03).at(-0.1 + v * 0.2, 0.26, 0.04).paint("dustWhite")
    page.tilt(x=-22).at(0, 1.1, 0)


@here("upbeat-lamp", sits="free")
def upbeat_lamp(m, v):
    """A desk lamp for players, on a long neck, under a hood that keeps its flame dry."""
    m.cylinder(0.2, 0.08, 8).paint("iron")
    m.cylinder(0.05, 1.7, 6).paint("iron")
    m.box(0.05, 0.05, 0.5).at(0, 1.68, 0.2).paint("iron")
    m.cylinder(0.12, 0.2, 6).at(0, 1.4, 0.42).paint("lampYellow").use("lamp")
    m.cylinder(0.32, 0.16, 8, top=0.1).at(0, 1.58, 0.42).paint("roof")
    m.light(0, 1.45, 0.42)


@townsperson("ambrose-tacet")
def ambrose_tacet(m, v):
    """Ambrose Tacet: evening dress, wet through, buttoned to the top, and both hands held ready."""
    legs(m, "hairDark", "bootLeatherDark", leg=0.18)
    body(m, "hairDark", width=0.5, depth=0.32)
    # Tails at the back, a white front, and a tie that has kept its shape.
    for s in (-1, 1):
        m.box(0.2, 0.42, 0.06).at(s * 0.13, 0.26, -0.18).paint("hairDark")
    m.box(0.24, 0.42, 0.03).at(0, 0.72, 0.165).paint("dustWhite")
    m.box(0.2, 0.07, 0.05).at(0, 1.1, 0.18).paint("dustWhite")
    for s in (-1, 1):
        hand = arm(m, s, "hairDark", "skinMid", width=0.5, forward=38, bend=48)
        with hand:
            m.box(0.17, 0.06, 0.17).at(0, -0.3, 0).paint("dustWhite")


@head_of("ambrose-tacet")
def ambrose_tacet_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", height=0.1, back=0.24)
    # Wet hair, parted with great care.
    m.box(0.3, 0.05, 0.4).at(0.1, 0.5, 0.03).paint("hairGrey")
    for s in (-1, 1):
        m.box(0.12, 0.03, 0.03).at(s * 0.11, 0.32, FRONT).paint("hairGrey")
    m.box(0.22, 0.04, 0.04).at(0, 0.12, FRONT).paint("hairGrey")

"""
Clothes made for their small powers, the forked stick that holds a second rod
at the water (task 5.110), and the pennant that a boat without a sail flies in
the colours of a fish (task 5.50).
"""

from character import BACK, CHEST, TOP, back, cloth, hat, neck, second, straps, string
from kit import model


@hat("flyhat")
def hat_flyhat(m, v):
    """A soft hat with a turned-down brim, and three flies hooked into the band."""
    cloth(m.lathe([(0.47, TOP - 0.09), (0.3, TOP + 0.03), (0.27, TOP + 0.2), (0.0, TOP + 0.24)], 10), "clothGreen")
    second(m.lathe([(0.305, TOP + 0.04), (0.295, TOP + 0.1), (0.0, TOP + 0.101)], 10), "canvas")
    for x, z, color in ((-0.2, 0.25, "feltRed"), (0.03, 0.32, "sunGold"), (0.24, 0.2, "poolTurquoise")):
        m.pyramid(0.09, 0.09, 0.12).at(x, TOP + 0.06, z).paint(color)
        m.box(0.035, 0.05, 0.035).at(x, TOP + 0.17, z).paint("eye")


@neck("hotbottle")
def neck_hotbottle(m, v):
    """A hot water bottle on a string, with its stopper up."""
    string(m, "rope", 0.42, 4, 0.03, "rope")
    with m.group() as bottle:
        cloth(m.box(0.27, 0.27, 0.08).bevel(0.03).at(0, 0, 0), "feltRed")
        second(m.box(0.2, 0.035, 0.02).at(0, 0.07, 0.045), "canvas")
        second(m.box(0.2, 0.035, 0.02).at(0, 0.15, 0.045), "canvas")
        cloth(m.box(0.1, 0.06, 0.06).at(0, 0.27, 0), "feltRed")
        m.box(0.08, 0.045, 0.08).at(0, 0.33, 0).paint("woodPale")
    bottle.at(0, 0.06, CHEST + 0.07)


@neck("whistle")
def neck_whistle(m, v):
    """A tin whistle on a red cord, which is louder than it looks."""
    string(m, "canvasRed", 0.38, 4, 0.035)
    m.box(0.17, 0.08, 0.07).at(0.02, 0.27, CHEST + 0.04).paint("fishSilver")
    m.cylinder(0.065, 0.075, 8).tilt(x=90).at(-0.07, 0.3, CHEST + 0.005).paint("fishSilver")
    m.box(0.045, 0.03, 0.05).at(0.04, 0.345, CHEST + 0.04).paint("eye")


@back("brolly")
def back_brolly(m, v):
    """A furled umbrella slung across the back, handle up."""
    straps(m)
    with m.group() as brolly:
        m.cylinder(0.022, 0.92, 5).at(0, -0.12, 0).paint("woodPale")
        cloth(m.lathe([(0.0, -0.06), (0.05, 0.0), (0.1, 0.34), (0.05, 0.48), (0.0, 0.5)], 6), "canvasBlue")
        second(m.lathe([(0.085, 0.2), (0.105, 0.25), (0.09, 0.29)], 6), "canvas")
        m.box(0.045, 0.045, 0.12).at(0, 0.79, 0.04).paint("woodPale")
        m.box(0.045, 0.1, 0.045).at(0, 0.72, 0.1).paint("woodPale")
    brolly.tilt(z=-34).at(-0.16, -0.02, BACK + 0.06)


@model("rod-rest", "props")
def rod_rest(m, v):
    """Two forked sticks in a heap of stones, and a tin pail for what comes."""
    for z, tall in ((0.0, 0.62), (-0.55, 0.4)):
        m.cylinder(0.035, tall, 5).at(0, 0, z).paint("post")
        for side in (-1, 1):
            m.box(0.045, 0.17, 0.045).tilt(z=side * -28).at(side * 0.02, tall - 0.03, z).paint("post")
    for x, z, size in ((-0.1, 0.06, 0.17), (0.11, 0.03, 0.15), (0.02, -0.12, 0.16), (0.06, -0.6, 0.14), (-0.08, -0.5, 0.13)):
        m.box(size, size * 0.6, size).bevel(0.03).at(x, 0, z).paint("rock")
    m.lathe([(0.13, 0), (0.19, 0.27), (0.21, 0.28), (0.21, 0.31)], 8).at(0.46, 0, -0.35).paint("iron")
    m.cylinder(0.175, 0.03, 8).at(0.46, 0.24, -0.35).paint("poolDeep")
    m.box(0.34, 0.03, 0.03).at(0.46, 0.36, -0.35).paint("rope")


@model("coat-pennant", "props", sits="water")
def coat_pennant(m, v):
    """A thin mast with a long pennant. Its two cloths take the colours of a fish."""
    m.cylinder(0.035, 1.76, 5).at(0, -0.06, 0).paint("post")
    m.ball(0.06, 1).at(0, 1.74, 0).paint("sunGold")
    for i, high in enumerate((0.4, 0.32, 0.24, 0.16)):
        side = (0.0, 0.04, 0.0, -0.04)[i]
        z = -0.17 - i * 0.24
        top = 1.62 - i * 0.03
        m.box(0.05, high * 0.55, 0.25).at(side, top - high * 0.55, z).paint("canvasRed")
        m.box(0.05, high * 0.45, 0.25).at(side, top - high, z).paint("canvas")

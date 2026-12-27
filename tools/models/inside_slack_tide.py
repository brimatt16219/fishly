"""
The Slack Tide (task 5.15): the inn at number seven of Ebb Street, warm and brown, with the
sea against its window and in its cellar.

The outline is in packages/content/src/insides/slackTide.json, and what stands where in
slackTide.ts beside it.
"""

import math

from insides import Room, boards, studs
from kit import model

GROUP = "inside-slack-tide"


def slack(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


_room = Room("slackTide.json", "slack-tide", GROUP)
_room.floor(boards(("plank", "plankDark", "plank", "woodPale"), 0.5), stub="plankDark", under="wreckTar", rim="ruinStone")
_room.walls(studs("clothGreen", "plankDark", "woodPale", 1.9))


@slack("slack-bar")
def slack_bar(m, v):
    """The bar: a long front of panels, a brass rail, two taps, and one glass that is being polished."""
    m.box(4.6, 0.95, 0.7).paint("plankDark")
    for i in range(6):
        m.box(0.62, 0.62, 0.06).at(-1.9 + i * 0.76, 0.18, 0.35).paint("door")
    m.box(4.8, 0.1, 0.9).at(0, 0.95, 0).paint("woodPale")
    m.box(4.5, 0.06, 0.06).at(0, 0.14, 0.48).paint("brass")
    for x in (0.2, 0.6):
        m.box(0.1, 0.4, 0.1).at(x, 1.05, 0).paint("brass")
        m.box(0.08, 0.22, 0.08).at(x, 1.45, 0).paint("paintWhite" if x < 0.4 else "paintRed")
    for i in range(3):
        m.cylinder(0.08, 0.2, 7).at(1.2 + i * 0.28, 1.05, 0.1).paint("glassPale")


@slack("slack-shelf")
def slack_shelf(m, v):
    """Shelves to the ceiling behind the bar: bottles of every colour, glasses in rows, and nobody to drink from them."""
    m.box(4.4, 2.5, 0.1).at(0, 0, -0.2).paint("plankDark")
    for y in (0.8, 1.4, 2.0):
        m.box(4.4, 0.08, 0.4).at(0, y, 0).paint("woodPale")
    tones = ("glassGreen", "coralRed", "oddGold", "paneBlue", "glassDeep", "coralOrange")
    for row, y in enumerate((0.88, 1.48, 2.08)):
        for i in range(10):
            x = -1.98 + i * 0.44
            if row == 1:
                m.cylinder(0.09, 0.2, 6).at(x, y, 0.02).paint("glassPale")
            else:
                m.cylinder(0.1, 0.26, 6).at(x, y, 0.02).paint(tones[(i * 5 + row) % 6])
                m.box(0.07, 0.14, 0.07).at(x, y + 0.26, 0.02).paint(tones[(i * 5 + row) % 6])


@slack("slack-table")
def slack_table(m, v):
    """A round table with two chairs, set for whoever comes down the hill again."""
    m.cylinder(0.62, 0.08, 10).at(0, 0.72, 0).paint("woodPale")
    m.cylinder(0.1, 0.72, 7).paint("plankDark")
    m.cylinder(0.34, 0.08, 8).paint("plankDark")
    for side in (-1, 1):
        m.box(0.46, 0.08, 0.46).at(side * 0.98, 0.44, 0).paint("paintRed")
        for x in (-0.18, 0.18):
            for z in (-0.18, 0.18):
                m.box(0.06, 0.44, 0.06).at(side * 0.98 + x, 0, z).paint("plankDark")
        m.box(0.07, 0.5, 0.46).at(side * 1.2, 0.5, 0).paint("plankDark")
    m.cylinder(0.08, 0.16, 7).at(-0.24, 0.8, 0.16).paint("glassPale")
    m.cylinder(0.08, 0.16, 7).at(0.28, 0.8, -0.14).paint("glassPale")


@slack("slack-piano")
def slack_piano(m, v):
    """A piano with a crab on it. The crab has been asked not to."""
    m.box(2.0, 1.25, 0.6).paint("door")
    m.box(2.1, 0.1, 0.7).at(0, 1.25, 0).paint("plankDark")
    m.box(1.9, 0.12, 0.4).at(0, 0.66, 0.44).paint("plankDark")
    m.box(1.7, 0.05, 0.3).at(0, 0.78, 0.44).paint("paintWhite")
    for i in range(9):
        if i % 4 != 3:
            m.box(0.07, 0.04, 0.16).at(-0.72 + i * 0.18, 0.82, 0.38).paint("eye")
    m.box(0.6, 0.4, 0.05).at(0, 0.86, 0.32).paint("paintWhite")
    m.box(0.3, 0.14, 0.22).at(0.62, 1.35, 0).paint("coralRed")
    for x in (0.4, 0.84):
        m.box(0.12, 0.14, 0.1).at(x, 1.4, 0.12).paint("coralRed")
    for x in (0.55, 0.69):
        m.box(0.05, 0.1, 0.05).at(x, 1.48, 0.1).paint("eye")


@slack("slack-window", sits="wall")
def slack_window(m, v):
    """A great window with the sea on the other side: blue-green, a fish that looks in, and the lamp of the street."""
    m.box(2.2, 1.7, 0.1).at(0, 0.8, 0.05).paint("woodPale")
    m.box(1.96, 1.46, 0.12).at(0, 0.92, 0.05).paint("poolDeep").use("window")
    m.box(1.96, 0.4, 0.13).at(0, 0.92, 0.05).paint("glassDeep")
    for x, y, w in ((-0.4, 1.7, 0.42), (0.3, 1.4, 0.3)):
        m.box(w, 0.2, 0.03).at(x, y, 0.12).paint("oddGold")
        m.box(0.12, 0.3, 0.03).at(x - w / 2 - 0.04, y - 0.05, 0.12).paint("oddGold")
        m.box(0.05, 0.06, 0.03).at(x + w * 0.3, y + 0.09, 0.14).paint("eye")
    for x in (-0.33, 0.33):
        m.box(0.08, 1.5, 0.16).at(x, 0.9, 0.06).paint("woodPale")
    m.box(2.4, 0.12, 0.36).at(0, 0.7, 0.16).paint("woodPale")
    for x in (-1.16, 1.16):
        m.box(0.3, 1.8, 0.14).at(x, 0.76, 0.12).paint("paintRed")


@slack("slack-board", sits="wall")
def slack_board(m, v):
    """The slate with the lamplighter's rhyme on it, and over it his hat."""
    m.box(1.5, 1.2, 0.08).at(0, 0.9, 0.04).paint("woodPale")
    m.box(1.3, 1.0, 0.1).at(0, 1.0, 0.05).paint("stormSlateDeep")
    for i in range(5):
        m.box(0.9 - (i * 37 % 3) * 0.14, 0.05, 0.02).at(-0.06, 1.8 - i * 0.17, 0.11).paint("paintWhite")
    for i in range(5):
        m.box(0.09, 0.09, 0.02).at(-0.4 + i * 0.2, 1.04, 0.11).paint("lampYellow")
    m.box(0.06, 0.06, 0.2).at(0, 2.2, 0.1).paint("brass")
    m.cylinder(0.24, 0.05, 9).tilt(x=80).at(0, 2.18, 0.16).paint("clothNavy")
    m.cylinder(0.15, 0.2, 9).tilt(x=80).at(0, 2.18, 0.18).paint("clothNavy")

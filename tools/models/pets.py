"""
The animals won by kindness (task 5.48), their hats, and the heart that goes up
when one is stroked. All in one file the game loads when the first is near.

Each animal is two models. `pet-<id>` is the body without its head, in five
versions the page changes between, a few pictures a second, as pixel art moves:
0 and 1 sitting (a tail or an ear is elsewhere in the second), 2 and 3 the two
halves of a step, 4 lying down. `pet-<id>-head` has its origin at the neck and
two versions, awake and asleep, so that the page can turn it. All face +z.

Where the neck is in each version, and where a hat sits on the head, is in
packages/content/src/petJoints.json, which the page reads too: change a body
here and its neck there.

They are larger than life: a cat of its true size would be five pixels high. An
eye is a whole pixel (0.06 m) or it does not show.
"""

import json
import math
import os

from kit import model

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, "..", "..", "packages", "content", "src", "petJoints.json"), encoding="utf-8") as file:
    JOINTS = json.load(file)

SITS, SITS_TOO, STEP_A, STEP_B, LIES = range(5)


def body(name):
    return model("pet-" + name, "pets", variants=5)


def head(name):
    return model("pet-{:s}-head".format(name), "pets", variants=2, sits="joint")


def rung(w, y0, y1, z, top=0.8):
    """One outline of a trunk that lies along z, narrower above."""
    return [(-w, y0, z), (w, y0, z), (w * top, y1, z), (-w * top, y1, z)]


def legs_of(m, v, color, foot, at, long, thick=0.1, swing=24):
    """Four legs in the middle of a step: `at` is how far aside, and the z of the front and the back pair."""
    x, front, back = at
    way = 1 if v == STEP_A else -1
    # Swung out, a leg reaches less far down: so much longer it is drawn that its toes still touch the ground.
    turn = math.radians(swing)
    down = (long + 0.03 - thick * 0.825 * math.sin(turn)) / math.cos(turn)
    for side in (-1, 1):
        for z, forward in ((front, side * way), (back, -side * way)):
            with m.group() as leg:
                m.box(thick, down, thick).at(0, -down, 0).paint(color)
                m.box(thick * 1.1, 0.06, thick * 1.35).at(0, -down, thick * 0.15).paint(foot)
            leg.tilt(x=forward * -swing).at(side * x, long + 0.03, z)


def eyes(m, shut, x, y, z, color="eye", size=0.065):
    """Two eyes on the front of a face, or the lines they are when it sleeps."""
    for side in (-1, 1):
        if shut:
            m.box(size * 1.25, 0.03, 0.03).at(side * x, y, z).paint(color)
        else:
            m.box(size, size * 1.15, 0.03).at(side * x, y - size * 0.4, z).paint(color)


def ears(m, x, y, z, w, h, color, inner=None, lean=14, deep=0.07):
    for side in (-1, 1):
        with m.group() as ear:
            m.pyramid(w, h, deep).paint(color)
            if inner:
                m.pyramid(w * 0.55, h * 0.66, 0.03).at(0, 0.01, deep * 0.4).paint(inner)
        ear.tilt(z=-side * lean).at(side * x, y, z)


# --- The quay cat -----------------------------------------------------------------

CAT, PATCH = "cloudWhite", "blackSandLight"


@body("cat")
def cat(m, v):
    """White with black patches, like a cow that has been told no."""
    if v in (SITS, SITS_TOO):
        m.lathe([(0.17, 0), (0.22, 0.08), (0.2, 0.22), (0.13, 0.4), (0.1, 0.46)], 8).scale(1, 1, 1.05).at(0, 0, -0.04).paint(CAT)
        m.ball(0.14, 1).scale(1, 1, 0.8).at(0.1, 0.1, -0.15).paint(PATCH)
        for side in (-1, 1):
            m.box(0.085, 0.27, 0.09).at(side * 0.065, 0, 0.13).paint(CAT)
        # Round its feet, or flicked out to the side.
        if v == SITS:
            for x, z in ((0.23, -0.1), (0.25, 0.03), (0.2, 0.15)):
                m.box(0.09, 0.07, 0.15).at(x, 0, z).paint(PATCH)
        else:
            for i, (x, y) in enumerate(((0.24, 0.0), (0.34, 0.05), (0.38, 0.17))):
                m.box(0.09, 0.1 if i < 2 else 0.16, 0.09).at(x, y, -0.1).paint(PATCH)
    elif v == LIES:
        m.lathe([(0.24, 0), (0.29, 0.09), (0.22, 0.2), (0.08, 0.25)], 9).scale(1.05, 1, 0.85).at(0, 0, -0.04).paint(CAT)
        m.ball(0.15, 1).scale(1.1, 0.6, 0.9).at(-0.08, 0.1, -0.08).paint(PATCH)
        for x, z in ((0.27, -0.06), (0.24, 0.08), (0.14, 0.2)):
            m.box(0.13, 0.08, 0.13).at(x, 0, z).paint(PATCH)
    else:
        m.loft([rung(0.11, 0.21, 0.4, -0.27), rung(0.13, 0.19, 0.42, -0.1), rung(0.12, 0.2, 0.41, 0.2)]).paint(CAT)
        m.loft([rung(0.135, 0.28, 0.43, -0.2), rung(0.135, 0.28, 0.43, 0.02)]).paint(PATCH)
        legs_of(m, v, CAT, CAT, (0.075, 0.14, -0.2), 0.22, 0.08)
        # Straight up, as of a cat on its way to its supper.
        m.box(0.07, 0.3, 0.07).tilt(x=-10).at(0, 0.36, -0.26).paint(PATCH)
        m.box(0.07, 0.11, 0.07).tilt(x=30 if v == STEP_A else -34).at(0, 0.64, -0.31).paint(PATCH)


@head("cat")
def cat_head(m, v):
    m.ball(0.17, 2).scale(1.08, 0.88, 0.95).at(0, -0.03, 0.03).paint(CAT)
    # One black ear, and the patch over the eye under it.
    m.ball(0.115, 1).scale(0.8, 1, 0.9).at(0.1, 0.075, 0.06).paint(PATCH)
    for side, color in ((-1, CAT), (1, PATCH)):
        m.pyramid(0.12, 0.14, 0.08).tilt(z=-side * 10).at(side * 0.105, 0.2, 0.02).paint(color)
    for side in (-1, 1):
        if v:
            m.box(0.08, 0.03, 0.03).at(side * 0.08, 0.1, 0.18).paint("eye" if side < 0 else "cloudShade")
        else:
            m.box(0.065, 0.075, 0.03).at(side * 0.08, 0.085, 0.175).paint("reedGlow")
            m.box(0.03, 0.075, 0.03).at(side * 0.08, 0.085, 0.183).paint("eye")
    m.box(0.055, 0.04, 0.04).at(0, 0.055, 0.185).paint("coralPink")


# --- The rain duck -----------------------------------------------------------------

DUCK, BILL = "sunGold", "tentOrange"


@body("duck")
def duck(m, v):
    """A loaf of a duck, yellow all over, with a tail that says what it thinks."""
    low = v in (SITS, SITS_TOO, LIES)
    y = 0.0 if low else 0.13
    m.loft(
        [
            rung(0.07, y + 0.16, y + 0.27, -0.33, 0.7),
            rung(0.17, y + 0.04, y + 0.3, -0.16),
            rung(0.19, y, y + 0.31, 0.04),
            rung(0.12, y + 0.05, y + 0.28, 0.2),
        ]
    ).paint(DUCK)
    up = 0.05 if v in (SITS_TOO, STEP_A) else 0.0
    m.box(0.12, 0.05, 0.12).tilt(x=-34).at(0, y + 0.25 + up, -0.36).paint("coralYellow")
    for side in (-1, 1):
        m.loft([rung(0.03, y + 0.16, y + 0.24, -0.24), rung(0.035, y + 0.1, y + 0.27, -0.02), rung(0.03, y + 0.14, y + 0.24, 0.1)]).at(side * 0.175, 0, 0).paint("coralYellow")
        # The one blue feather that all of them have.
        m.box(0.03, 0.05, 0.1).at(side * 0.2, y + 0.15, -0.12).paint("paintBlue")
    if low:
        return
    way = 1 if v == STEP_A else -1
    for side in (-1, 1):
        ahead = side * way
        lifted = 0.05 if ahead > 0 else 0.0
        m.box(0.05, 0.14, 0.05).at(side * 0.08, lifted, 0.02 + ahead * 0.05).paint(BILL)
        m.box(0.13, 0.035, 0.16).at(side * 0.085, lifted, 0.07 + ahead * 0.08).paint(BILL)


@head("duck")
def duck_head(m, v):
    m.cylinder(0.085, 0.14, 8, top=0.08).at(0, -0.06, 0).paint(DUCK)
    m.ball(0.14, 2).scale(0.95, 1, 1.05).at(0, 0.05, 0.03).paint(DUCK)
    m.box(0.15, 0.045, 0.17).at(0, 0.1, 0.22).paint(BILL)
    m.box(0.12, 0.03, 0.12).at(0, 0.075, 0.2).paint("tentOrangeDark")
    # On the sides of the head, where a duck has them.
    for side in (-1, 1):
        if v:
            m.box(0.03, 0.03, 0.08).at(side * 0.13, 0.18, 0.08).paint("eye")
        else:
            m.box(0.03, 0.075, 0.065).at(side * 0.127, 0.17, 0.085).paint("eye")
    # Three feathers that never lie down.
    for tip in (-18, 0, 18):
        m.box(0.03, 0.09, 0.03).tilt(z=tip, x=-20).at(0, 0.31, 0.0).paint("coralYellow")


# --- The barnacle pup --------------------------------------------------------------

SEAL, SPOT = "cloudShade", "rockLight"


@body("seal")
def seal(m, v):
    """A seal the shape of a drop. On land it goes by its stomach."""
    if v == LIES:
        rings = [rung(0.05, 0.02, 0.1, -0.42), rung(0.15, 0, 0.2, -0.2), rung(0.21, 0, 0.27, 0.04), rung(0.16, 0, 0.23, 0.24)]
    elif v == STEP_B:
        # Humped, about to be longer.
        rings = [rung(0.05, 0.02, 0.1, -0.32), rung(0.16, 0.05, 0.3, -0.12), rung(0.2, 0.06, 0.36, 0.06), rung(0.14, 0.08, 0.38, 0.2)]
    else:
        rings = [rung(0.05, 0.02, 0.1, -0.44), rung(0.15, 0, 0.21, -0.22), rung(0.21, 0, 0.32, 0.02), rung(0.15, 0.08, 0.42, 0.18)]
    m.loft(rings).paint(SEAL)
    back = max(point[1] for point in rings[2])
    for x, z in ((0.07, -0.1), (-0.08, -0.02), (0.02, -0.22)):
        m.box(0.09, 0.05, 0.09).at(x, back - 0.09 + z * 0.28, z).paint(SPOT)
    lifted = v in (SITS_TOO, STEP_A)
    for side in (-1, 1):
        m.box(0.2, 0.05, 0.13).tilt(z=side * (-24 if lifted else 8)).turn(side * 24).at(side * 0.24, 0.03 if lifted else 0.0, 0.1).paint(SPOT)
        # The tail claps now and then, by itself.
        m.box(0.09, 0.045, 0.19).tilt(x=20 if v == SITS_TOO else 0).turn(side * 24).at(side * 0.07, 0.03, -0.5 if v != STEP_B else -0.4).paint(SPOT)


@head("seal")
def seal_head(m, v):
    m.ball(0.175, 2).scale(1, 0.94, 1).at(0, -0.04, 0.03).paint(SEAL)
    for side in (-1, 1):
        m.ball(0.075, 1).scale(1, 0.8, 0.9).at(side * 0.055, 0.02, 0.17).paint("cloudWhite")
        m.box(0.12, 0.02, 0.02).tilt(z=side * 10).at(side * 0.15, 0.06, 0.2).paint("cloudWhite")
    m.box(0.07, 0.05, 0.05).at(0, 0.105, 0.21).paint("eye")
    eyes(m, v, 0.09, 0.165, 0.165, size=0.07)
    if not v:
        for side in (-1, 1):
            m.box(0.03, 0.03, 0.02).at(side * 0.095 - 0.02, 0.19, 0.185).paint("cloudWhite")
    # Its barnacle.
    m.cone(0.055, 0.07, 6).at(-0.08, 0.265, 0.0).paint("ivoryWarm")


# --- The stair tortoise --------------------------------------------------------------

SKIN, PLATE = "steamLime", "leafLitterDark"


@body("tortoise")
def tortoise(m, v):
    """A dome of brown plates with a little garden on top that it has not noticed."""
    y = {STEP_A: 0.1, STEP_B: 0.12, LIES: 0.0}.get(v, 0.05)
    m.lathe([(0.3, 0), (0.32, 0.07), (0.27, 0.2), (0.16, 0.31), (0.0, 0.35)], 8).scale(0.95, 1, 1.1).at(0, y, 0).paint(PLATE)
    m.lathe([(0.33, 0), (0.33, 0.05)], 8).scale(0.95, 1, 1.1).at(0, y, 0).paint("meadowGold")
    for i in range(6):
        a = math.tau * (i + 0.5) / 6
        m.box(0.13, 0.05, 0.13).tilt(x=52).turn(-math.degrees(a) + 90).at(0.235 * math.cos(a), y + 0.165, 0.27 * math.sin(a)).paint("meadowGold")
    m.lathe([(0.12, 0), (0.09, 0.04)], 7).at(0, y + 0.325, -0.02).paint("ruinMossTop")
    m.box(0.03, 0.12, 0.03).at(0.03, y + 0.34, -0.04).paint("steamGreen")
    m.box(0.09, 0.07, 0.09).at(0.03, y + 0.44, -0.04).paint("coralPink")
    if v == LIES:
        return
    way = {STEP_A: 1, STEP_B: -1}.get(v, 0)
    for side in (-1, 1):
        for z, ahead in ((0.2, side * way), (-0.22, -side * way)):
            m.box(0.13, y + 0.06, 0.14).at(side * 0.23, 0, z + ahead * 0.07).paint(SKIN)
    m.box(0.07, 0.05, 0.12).at(0.03 if v == SITS_TOO else 0, y, -0.38).paint(SKIN)


@head("tortoise")
def tortoise_head(m, v):
    m.box(0.12, 0.13, 0.2).at(0, -0.06, -0.02).paint(SKIN)
    m.ball(0.125, 2).scale(1, 0.95, 1.1).at(0, -0.02, 0.12).paint(SKIN)
    eyes(m, v, 0.075, 0.12, 0.225, size=0.06)
    m.box(0.14, 0.025, 0.03).at(0, 0.03, 0.24).paint("steamGreen")


# --- The moth fox --------------------------------------------------------------------

FOX, FOX_PALE, FOX_DARK = "dawnAshLight", "cloudWhite", "nightViolet"


@body("fox")
def fox(m, v):
    """Small, silver, and mostly tail, with a tip the violet of a moth."""
    if v in (SITS, SITS_TOO):
        m.lathe([(0.15, 0), (0.18, 0.08), (0.16, 0.22), (0.1, 0.4)], 8).at(0, 0, -0.03).paint(FOX)
        m.box(0.15, 0.2, 0.06).at(0, 0.17, 0.085).paint(FOX_PALE)
        for side in (-1, 1):
            m.box(0.075, 0.25, 0.08).at(side * 0.06, 0, 0.11).paint(FOX)
            m.box(0.08, 0.08, 0.09).at(side * 0.06, 0, 0.115).paint(FOX_DARK)
        turned = -1 if v == SITS_TOO else 1
        m.ball(0.13, 1).scale(1, 0.85, 1.3).at(turned * 0.24, 0, -0.08).paint(FOX)
        m.ball(0.1, 1).scale(1, 0.85, 1.2).at(turned * 0.27, 0.0, 0.12).paint(FOX_DARK)
    elif v == LIES:
        m.lathe([(0.22, 0), (0.25, 0.08), (0.17, 0.18), (0.05, 0.21)], 9).at(0, 0, -0.04).paint(FOX)
        # The tail is the blanket.
        for x, z, color in ((-0.22, 0.02, FOX), (-0.13, 0.17, FOX), (0.04, 0.22, FOX_DARK)):
            m.ball(0.12, 1).scale(1.1, 0.8, 1).at(x, 0, z).paint(color)
    else:
        m.loft([rung(0.09, 0.23, 0.38, -0.23), rung(0.11, 0.21, 0.4, -0.06), rung(0.11, 0.21, 0.42, 0.18)]).paint(FOX)
        m.box(0.13, 0.12, 0.05).at(0, 0.22, 0.19).paint(FOX_PALE)
        legs_of(m, v, FOX, FOX_DARK, (0.07, 0.14, -0.17), 0.24, 0.07, 30)
        lift = 0.05 if v == STEP_A else 0.0
        m.ball(0.12, 1).scale(0.95, 0.95, 1.5).at(0, 0.24 + lift, -0.38).paint(FOX)
        m.ball(0.095, 1).scale(1, 1, 1.2).at(0, 0.29 + lift, -0.58).paint(FOX_DARK)


@head("fox")
def fox_head(m, v):
    m.ball(0.14, 2).scale(1.1, 0.88, 0.95).at(0, -0.02, 0.02).paint(FOX)
    m.loft([rung(0.1, 0.0, 0.11, 0.1), rung(0.035, 0.02, 0.07, 0.24)]).paint(FOX_PALE)
    m.box(0.055, 0.045, 0.045).at(0, 0.045, 0.24).paint("eye")
    eyes(m, v, 0.08, 0.12, 0.135)
    # Ears first. The rest of it came later.
    low = 34 if v else 20
    ears(m, 0.115, 0.15, 0.0, 0.17, 0.32, FOX, "blossom", low)
    for side in (-1, 1):
        # Feelers, like those of what it listens to.
        m.box(0.025, 0.13, 0.025).tilt(z=-side * 22, x=26).at(side * 0.03, 0.2, 0.08).paint(FOX_DARK)


# --- The ferry dog -------------------------------------------------------------------

DOG, DOG_DARK = "ivoryLight", "fenRootTop"


@body("dog")
def dog(m, v):
    """Pale and old and large, with a red scarf from somebody it does not talk about."""
    if v in (SITS, SITS_TOO):
        m.loft([rung(0.2, 0, 0.2, -0.27), rung(0.21, 0, 0.34, -0.12), rung(0.16, 0.12, 0.56, 0.06), rung(0.12, 0.26, 0.56, 0.17)]).paint(DOG)
        for side in (-1, 1):
            m.box(0.1, 0.36, 0.11).at(side * 0.09, 0, 0.14).paint(DOG)
            m.box(0.11, 0.07, 0.17).at(side * 0.09, 0, 0.17).paint("cloudWhite")
            m.ball(0.12, 1).scale(0.7, 1, 1.1).at(side * 0.18, 0, -0.1).paint(DOG)
        wag = 0.13 if v == SITS_TOO else -0.13
        m.box(0.09, 0.08, 0.2).at(wag * 0.5, 0.02, -0.36).paint(DOG)
        m.box(0.09, 0.1, 0.13).at(wag, 0.05, -0.46).paint("cloudWhite")
        scarf = (0.52, 0.09)
    elif v == LIES:
        m.loft([rung(0.17, 0, 0.18, -0.38), rung(0.2, 0, 0.25, -0.18), rung(0.19, 0, 0.27, 0.06), rung(0.14, 0, 0.23, 0.2)]).paint(DOG)
        for side in (-1, 1):
            m.box(0.1, 0.08, 0.3).at(side * 0.11, 0, 0.3).paint("cloudWhite")
        m.box(0.09, 0.07, 0.24).turn(38).at(0.14, 0, -0.42).paint(DOG)
        scarf = (0.13, 0.17)
    else:
        m.loft([rung(0.14, 0.28, 0.5, -0.32), rung(0.16, 0.25, 0.54, -0.08), rung(0.16, 0.25, 0.56, 0.2)]).paint(DOG)
        legs_of(m, v, DOG, "cloudWhite", (0.1, 0.15, -0.24), 0.28, 0.1)
        wag = 26 if v == STEP_A else -26
        m.box(0.08, 0.28, 0.08).tilt(x=-42, z=wag).at(0, 0.44, -0.32).paint(DOG)
        scarf = (0.5, 0.17)
    y, z = scarf
    m.box(0.32, 0.1, 0.24).at(0, y, z).paint("canvasRed")
    m.box(0.1, 0.17, 0.05).at(0.1, y - 0.12 if v != LIES else y - 0.1, z + 0.13).paint("canvasRed")


@head("dog")
def dog_head(m, v):
    m.box(0.3, 0.25, 0.25).at(0, 0, 0.02).bevel(0.04).paint(DOG)
    m.box(0.19, 0.13, 0.17).at(0, 0.0, 0.21).bevel(0.02).paint("cloudWhite")
    m.box(0.09, 0.065, 0.05).at(0, 0.085, 0.29).paint("eye")
    eyes(m, v, 0.085, 0.165, 0.15)
    for side in (-1, 1):
        # Ears that have given up, and brows that have not.
        m.box(0.075, 0.22, 0.15).tilt(z=side * 10).at(side * 0.175, 0.03, 0.0).paint(DOG_DARK)
        m.box(0.07, 0.03, 0.03).tilt(z=side * 16).at(side * 0.085, 0.225, 0.15).paint(DOG_DARK)


# --- The bluff goat -------------------------------------------------------------------

GOAT, HORN = "dustWhite", "boneOldDark"


@body("goat")
def goat(m, v):
    """A barrel with a goat at one end, and a strip of somebody's kite."""
    if v in (SITS, SITS_TOO, LIES):
        m.loft([rung(0.15, 0, 0.24, -0.33), rung(0.21, 0, 0.32, -0.12), rung(0.2, 0, 0.34, 0.1), rung(0.13, 0.04, 0.32, 0.22)]).paint(GOAT)
        for side in (-1, 1):
            m.box(0.09, 0.09, 0.22).at(side * 0.11, 0, 0.26).paint("fenWood")
            m.box(0.05, 0.1, 0.4).at(side * 0.2, 0.02, -0.06).paint("cloudWhite")
        up = 0.05 if v == SITS_TOO else 0
        y = 0.22
    else:
        m.loft([rung(0.14, 0.3, 0.52, -0.3), rung(0.18, 0.25, 0.56, -0.08), rung(0.16, 0.27, 0.56, 0.18)]).paint(GOAT)
        for side in (-1, 1):
            m.box(0.05, 0.12, 0.38).at(side * 0.165, 0.24, -0.06).paint("cloudWhite")
        legs_of(m, v, "fenWood", "eye", (0.1, 0.14, -0.22), 0.3, 0.075, 28)
        up = 0.04 if v == STEP_A else 0
        y = 0.48
    m.box(0.08, 0.13, 0.05).tilt(x=-26).at(0, y + up, -0.33).paint("cloudWhite")


@head("goat")
def goat_head(m, v):
    m.box(0.16, 0.24, 0.17).at(0, -0.1, -0.02).paint(GOAT)
    with m.group() as face:
        m.loft([rung(0.115, 0, 0.21, -0.08), rung(0.105, -0.01, 0.17, 0.12), rung(0.07, 0, 0.11, 0.25)]).paint(GOAT)
        m.box(0.1, 0.05, 0.03).at(0, 0.055, 0.25).paint("blossom")
        for side in (-1, 1):
            if v:
                m.box(0.03, 0.03, 0.08).at(side * 0.107, 0.12, 0.05).paint("eye")
            else:
                # Eyes that look both ways, and slots in them lying down.
                m.box(0.03, 0.075, 0.09).at(side * 0.105, 0.09, 0.055).paint("coralYellow")
                m.box(0.03, 0.03, 0.09).at(side * 0.112, 0.112, 0.055).paint("eye")
            m.box(0.16, 0.05, 0.08).tilt(z=side * -14).at(side * 0.18, 0.13, -0.04).paint(GOAT)
            for i in range(3):
                m.box(0.07 - i * 0.012, 0.11, 0.075 - i * 0.012).tilt(x=-14 - i * 34).at(side * (0.06 + i * 0.015), 0.19 + i * 0.09, -0.04 - i * i * 0.035).paint(HORN)
        m.box(0.07, 0.15, 0.06).tilt(x=-8).at(0, -0.13, 0.16).paint("cloudWhite")
        # What is left of the kite.
        m.box(0.13, 0.03, 0.05).at(-0.1, 0.02, 0.24).paint("canvasRed")
        m.box(0.05, 0.13, 0.04).at(-0.16, -0.09, 0.24).paint("canvasRed")
    face.tilt(x=14).at(0, 0.05, 0.02)


# --- The hearth newt --------------------------------------------------------------------

NEWT = "blackSandLight"


@body("salamander")
def salamander(m, v):
    """Long and low and black, with embers down its back that never go out."""
    up = 0.0 if v == LIES else 0.05
    bend = {SITS: 0.1, SITS_TOO: -0.1, STEP_A: 0.13, STEP_B: -0.13, LIES: 0.16}[v]
    m.loft(
        [
            [(bend * 2.1 + x, y, z) for x, y, z in rung(0.02, up, up + 0.05, -0.62)],
            [(bend * 1.5 + x, y, z) for x, y, z in rung(0.06, up, up + 0.12, -0.45)],
            [(bend * 0.4 + x, y, z) for x, y, z in rung(0.12, up, up + 0.18, -0.22)],
            rung(0.15, up, up + 0.21, -0.02),
            rung(0.11, up + 0.02, up + 0.2, 0.17),
        ]
    ).paint(NEWT)
    for x, y, z, w in ((bend * 1.4, 0.1, -0.43, 0.07), (bend * 0.5, 0.155, -0.25, 0.1), (0.04, 0.185, -0.08, 0.1), (-0.05, 0.18, 0.06, 0.08)):
        m.box(w, 0.05, 0.09).at(x, up + y, z).paint("emberGold").use("flame")
    way = {STEP_A: 1, STEP_B: -1}.get(v, 0)
    for side in (-1, 1):
        for z, ahead in ((0.1, side * way), (-0.19, -side * way)):
            m.box(0.16, 0.06, 0.07).turn(-side * ahead * 24).at(side * 0.19, 0.0, z + ahead * 0.05).paint(NEWT)
            m.box(0.08, 0.045, 0.1).at(side * 0.26, 0, z + 0.02 + ahead * 0.08).paint("emberMid")


@head("salamander")
def salamander_head(m, v):
    m.loft([rung(0.12, -0.05, 0.12, -0.04), rung(0.17, -0.06, 0.13, 0.1), rung(0.13, -0.05, 0.08, 0.23)]).paint(NEWT)
    m.box(0.24, 0.03, 0.03).at(0, -0.02, 0.215).paint("emberGold").use("flame")
    # Two eyes on top, very far apart, and very pleased.
    for side in (-1, 1):
        m.ball(0.06, 1).at(side * 0.115, 0.07, 0.1).paint(NEWT)
        if v:
            m.box(0.07, 0.03, 0.03).at(side * 0.115, 0.115, 0.15).paint("emberGold")
        else:
            m.box(0.07, 0.07, 0.03).at(side * 0.115, 0.095, 0.15).paint("sunGold")
            m.box(0.03, 0.06, 0.03).at(side * 0.115, 0.1, 0.16).paint("eye")
    # Gills, like a collar put on in a hurry.
    for side in (-1, 1):
        for y, tip in ((0.02, 80), (0.09, 48)):
            m.box(0.04, 0.13, 0.04).tilt(z=-side * tip).at(side * 0.12, y, -0.03).paint("emberPetal")


# --- The usher penguin ---------------------------------------------------------------------


@body("penguin")
def penguin(m, v):
    """Upright, in black and white, with a bow tie it was born with or has never explained."""
    lean = {STEP_A: 9, STEP_B: -9}.get(v, 0)
    with m.group() as whole:
        if v == LIES:
            # On its stomach, which is how they do it.
            m.loft([rung(0.08, 0.02, 0.12, -0.36), rung(0.19, 0, 0.27, -0.14), rung(0.2, 0, 0.3, 0.06), rung(0.13, 0.02, 0.24, 0.22)]).paint("clothNavy")
            for side in (-1, 1):
                m.box(0.2, 0.045, 0.12).turn(side * 30).at(side * 0.24, 0.03, 0.02).paint("clothNavy")
                m.box(0.09, 0.04, 0.14).at(side * 0.08, 0.02, -0.42).paint("tentOrange")
            m.box(0.28, 0.06, 0.2).at(0, 0, 0.1).paint("cloudWhite")
        else:
            m.lathe([(0.15, 0.04), (0.21, 0.12), (0.2, 0.28), (0.13, 0.48)], 8).paint("clothNavy")
            m.loft(
                [
                    [(-0.13, 0.05, 0.16), (0.13, 0.05, 0.16), (0.1, 0.05, 0.02), (-0.1, 0.05, 0.02)],
                    [(-0.15, 0.17, 0.225), (0.15, 0.17, 0.225), (0.1, 0.17, 0.02), (-0.1, 0.17, 0.02)],
                    [(-0.08, 0.47, 0.13), (0.08, 0.47, 0.13), (0.06, 0.47, 0.02), (-0.06, 0.47, 0.02)],
                ]
            ).paint("cloudWhite")
            # Its flippers: at its sides, or one held out, to show the way.
            for side in (-1, 1):
                out = 62 if (v == SITS_TOO and side > 0) else 34 if v in (STEP_A, STEP_B) else 12
                with m.group() as wing:
                    m.box(0.05, 0.27, 0.12).at(0, -0.27, 0).paint("clothNavy")
                wing.tilt(z=side * out).at(side * 0.16, 0.42, 0)
            for side in (-1, 1):
                m.box(0.08, 0.075, 0.05).tilt(z=side * 10).at(side * 0.055, 0.41, 0.165).paint("canvasRed")
            m.box(0.04, 0.05, 0.06).at(0, 0.42, 0.175).paint("inkRed")
            for side in (-1, 1):
                raised = 0.05 if lean * side > 0 else 0.0
                m.box(0.12, 0.05, 0.19).at(side * 0.09, raised, 0.07).paint("tentOrange")
    whole.tilt(z=lean)


@head("penguin")
def penguin_head(m, v):
    m.ball(0.15, 2).scale(1, 0.95, 1).at(0, -0.03, 0).paint("clothNavy")
    for side in (-1, 1):
        m.ball(0.07, 1).scale(0.8, 1.1, 0.8).at(side * 0.075, 0.04, 0.09).paint("cloudWhite")
        # A yellow brow each, raised.
        m.box(0.11, 0.035, 0.035).tilt(z=side * -22).at(side * 0.1, 0.185, 0.09).paint("sunGold")
    eyes(m, v, 0.075, 0.12, 0.145, size=0.06)
    m.box(0.08, 0.05, 0.13).at(0, 0.06, 0.18).paint("tentOrange")


# --- The tray sloth --------------------------------------------------------------------------

SLOTH, SLOTH_DARK = "furShade", "bootLeatherDark"


def tray(m, turned):
    """A tea tray on four wheels, with a string to pull it by."""
    m.box(0.56, 0.05, 0.6).at(0, 0.11, 0).paint("canvasRed")
    for side in (-1, 1):
        m.box(0.05, 0.09, 0.6).at(side * 0.27, 0.12, 0).paint("brass")
        m.box(0.5, 0.09, 0.05).at(0, 0.12, side * 0.29).paint("brass")
        for z in (-0.19, 0.19):
            with m.group() as wheel:
                m.cylinder(0.085, 0.06, 8).at(0, -0.03, 0).paint("iron")
                m.box(0.13, 0.07, 0.035).turn(45 if turned else 0).at(0, -0.035, 0).paint("sunGold")
            wheel.tilt(z=90).at(side * 0.25, 0.085, z)
    m.box(0.03, 0.03, 0.26).tilt(x=-12).at(0, 0.14, 0.42).paint("rope")


@body("sloth")
def sloth(m, v):
    """It sits as other things are put down. One arm waves in the end."""
    tray(m, v == STEP_B)
    y = 0.16
    if v == LIES:
        m.loft([rung(0.18, y, y + 0.17, -0.24), rung(0.22, y, y + 0.26, -0.06), rung(0.18, y, y + 0.22, 0.12)]).paint(SLOTH)
        m.box(0.24, 0.06, 0.2).at(0, y + 0.22, -0.08).paint("ruinMossTop")
        for side in (-1, 1):
            # Over the edge, as far as they go.
            m.box(0.09, 0.08, 0.28).turn(side * 60).at(side * 0.26, y, 0.1).paint(SLOTH)
            m.box(0.08, 0.15, 0.06).at(side * 0.37, y - 0.12, 0.17).paint(SLOTH_DARK)
        return
    m.lathe([(0.2, 0), (0.23, 0.1), (0.19, 0.27), (0.12, 0.4)], 8).at(0, y, -0.07).paint(SLOTH)
    m.box(0.22, 0.2, 0.07).at(0, y + 0.07, 0.11).paint("furPale")
    # Moss, from sitting out in all weathers.
    m.box(0.26, 0.18, 0.08).at(0.02, y + 0.17, -0.25).paint("ruinMossTop")
    for side in (-1, 1):
        m.box(0.1, 0.09, 0.24).turn(side * 20).at(side * 0.15, y, 0.12).paint(SLOTH)
        m.box(0.1, 0.05, 0.07).at(side * 0.19, y + 0.02, 0.25).paint(SLOTH_DARK)
        waves = v == SITS_TOO and side > 0
        with m.group() as limb:
            m.box(0.09, 0.32, 0.09).at(0, -0.3, 0).paint(SLOTH)
            m.box(0.1, 0.1, 0.05).at(0, -0.39, 0.02).paint(SLOTH_DARK)
        if waves:
            limb.tilt(z=140).at(0.16, y + 0.36, -0.04)
        else:
            limb.tilt(z=side * 16, x=-24).at(side * 0.18, y + 0.34, -0.03)


@head("sloth")
def sloth_head(m, v):
    m.ball(0.17, 2).scale(1.08, 0.92, 0.9).at(0, -0.03, 0).paint(SLOTH)
    m.box(0.25, 0.18, 0.05).at(0, 0.03, 0.12).bevel(0.02).paint("furPale")
    for side in (-1, 1):
        # The dark stripes that make it look as if it had been up all night. It has not.
        m.box(0.12, 0.055, 0.03).tilt(z=side * 20).at(side * 0.095, 0.1, 0.145).paint(SLOTH_DARK)
        if not v:
            m.box(0.04, 0.045, 0.03).at(side * 0.075, 0.11, 0.155).paint("cloudWhite")
    m.box(0.08, 0.055, 0.04).at(0, 0.07, 0.155).paint("eye")
    # A very small, very steady smile.
    m.box(0.13, 0.025, 0.03).at(0, 0.04, 0.145).paint(SLOTH_DARK)
    m.box(0.15, 0.05, 0.13).at(0.03, 0.255, -0.04).paint("ruinMossTop")


# --- Their hats -------------------------------------------------------------------------------


def hat(name):
    """Its origin is the top of a head about 0.3 m wide."""
    return model("pet-hat-" + name, "pets", sits="joint")


@hat("paper")
def hat_paper(m, v):
    """Folded out of the Harbour News, sports pages outward."""
    m.loft([[(-0.19, 0, -0.07), (0.19, 0, -0.07), (0.19, 0, 0.07), (-0.19, 0, 0.07)], [(-0.02, 0.2, -0.01), (0.02, 0.2, -0.01), (0.02, 0.2, 0.01), (-0.02, 0.2, 0.01)]]).paint("porcelain")
    m.box(0.36, 0.065, 0.17).at(0, 0, 0).paint("cloudBlue")
    m.box(0.1, 0.03, 0.02).at(-0.03, 0.09, 0.055).paint("rockDark")


@hat("souwester")
def hat_souwester(m, v):
    m.lathe([(0.16, 0), (0.15, 0.09), (0.08, 0.16), (0, 0.17)], 8).paint("coralYellow")
    m.loft([[(-0.15, 0.0, 0.17), (0.15, 0.0, 0.17), (0.15, 0.035, 0.17), (-0.15, 0.035, 0.17)], [(-0.2, -0.0, 0), (0.2, -0.0, 0), (0.2, 0.035, 0), (-0.2, 0.035, 0)], [(-0.17, -0.09, -0.27), (0.17, -0.09, -0.27), (0.17, -0.055, -0.27), (-0.17, -0.055, -0.27)]]).paint("sunGold")


@hat("shell")
def hat_shell(m, v):
    """A scallop, set on end, as it was found."""
    m.cylinder(0.13, 0.05, 8).paint("lagoonSand")
    for i, tip in enumerate((-56, -28, 0, 28, 56)):
        m.box(0.075, 0.2, 0.06).tilt(z=tip).at(-math.sin(math.radians(tip)) * 0.04, 0.03, 0).paint("coralPink" if i % 2 else "blossomLight")


@hat("candle")
def hat_candle(m, v):
    m.cylinder(0.12, 0.03, 8).paint("brass")
    m.cylinder(0.07, 0.13, 7).at(0, 0.02, 0).paint("porcelain")
    m.box(0.05, 0.07, 0.03).at(0.05, 0.08, 0.04).paint("porcelain")
    m.cone(0.045, 0.12, 5).at(0, 0.16, 0).paint("lantern").use("flame")


@hat("tricorne")
def hat_tricorne(m, v):
    m.lathe([(0.13, 0), (0.12, 0.1), (0.05, 0.13)], 8).paint("clothNavy")
    for turn in (0, 120, 240):
        with m.group() as brim:
            m.box(0.34, 0.11, 0.04).tilt(x=24).at(0, 0, 0.12).paint("clothNavy")
            m.box(0.35, 0.03, 0.045).tilt(x=24).at(0, 0.1, 0.165).paint("sunGold")
        brim.turn(turn + 60)


@hat("pot")
def hat_pot(m, v):
    m.lathe([(0.15, 0), (0.17, 0.05), (0.16, 0.15), (0.14, 0.17)], 8).paint("iron")
    m.lathe([(0.185, 0), (0.185, 0.035)], 8).paint("rockDark")
    m.box(0.05, 0.05, 0.2).at(0, 0.09, -0.24).paint("rockDark")
    m.box(0.08, 0.06, 0.03).at(0.05, 0.05, 0.15).paint("emberGold")


@hat("bobble")
def hat_bobble(m, v):
    m.lathe([(0.17, 0), (0.17, 0.07)], 8).paint("cloudWhite")
    m.lathe([(0.155, 0.06), (0.14, 0.14), (0.07, 0.21)], 8).paint("feltRed")
    m.lathe([(0.152, 0.1), (0.137, 0.145)], 8).paint("cloudWhite")
    m.ball(0.065, 1).at(0, 0.19, 0).paint("cloudWhite")


@hat("bloom")
def hat_bloom(m, v):
    """One flower of Swelter, worn over one ear and most of the other."""
    for i in range(6):
        a = math.tau * i / 6
        m.box(0.13, 0.045, 0.17).tilt(x=-24).turn(90 - math.degrees(a)).at(0.12 * math.cos(a), 0.03, 0.12 * math.sin(a)).paint("steamBloom" if i % 2 else "cloudBlue")
    m.lathe([(0.07, 0.02), (0.06, 0.1)], 7).paint("sunGold")


@hat("crown")
def hat_crown(m, v):
    m.lathe([(0.14, 0), (0.15, 0.08)], 8).paint("sunGold")
    for i in range(5):
        a = math.tau * (i + 0.25) / 5
        m.pyramid(0.075, 0.1, 0.05).turn(90 - math.degrees(a)).at(0.125 * math.cos(a), 0.075, 0.125 * math.sin(a)).paint("sunGold")
        m.box(0.05, 0.05, 0.04).turn(90 - math.degrees(a)).at(0.145 * math.cos(a), 0.02, 0.145 * math.sin(a)).paint("canvasRed" if i % 2 else "paintBlue")


@model("pet-heart", "pets", sits="free")
def heart(m, v):
    """Goes up from under a hand. Flat, for the page turns it to the camera."""
    for side in (-1, 1):
        m.box(0.13, 0.125, 0.05).at(side * 0.065, 0.125, 0).paint("coralRed")
        m.box(0.0625, 0.0625, 0.05).at(side * 0.09375, 0.25, 0).paint("coralRed")
        m.box(0.0625, 0.0625, 0.05).at(side * 0.03125, 0.0625, 0).paint("coralRed")
        m.box(0.0625, 0.0625, 0.05).at(side * 0.15625, 0.1875, 0).paint("coralRed")
    m.box(0.0625, 0.0625, 0.06).at(-0.09375, 0.1875, 0).paint("cloudWhite")

"""
What the Wall Watch of Lee Harbour gives (task 5.22): a hat that keeps nothing
off, and a bell without a clapper. The third thing, their flag, the page draws.
"""

import math

from character import TOP
from kit import model
from place_lashings_crews import prop


@model("hat-watch", "character", sits="joint")
def hat_watch(m, v):
    """A souwester with its brim turned up in front, and a small gold bell where the wind can get at it."""
    m.lathe([(0.28, TOP - 0.05), (0.26, TOP + 0.13), (0.15, TOP + 0.21), (0.0, TOP + 0.22)], 8).paint("lampYellow").use("tint")
    m.lathe([(0.3, TOP - 0.03), (0.3, TOP + 0.03)], 8).paint("clothNavy").use("trim")
    m.box(0.44, 0.17, 0.05).tilt(x=-16).at(0, TOP - 0.02, 0.29).paint("lampYellow").use("tint")
    m.box(0.52, 0.05, 0.3).tilt(x=24).at(0, TOP - 0.1, -0.36).paint("lampYellow").use("tint")
    m.box(0.03, 0.2, 0.03).at(0, TOP + 0.2, 0).paint("iron")
    m.box(0.16, 0.03, 0.03).at(0.06, TOP + 0.38, 0).paint("iron")
    m.lathe([(0.08, 0), (0.05, 0.06), (0.03, 0.12)], 6).at(0.12, TOP + 0.26, 0).paint("crownGold")


@prop("dumb-bell")
def dumb_bell(m, v):
    """Her first bell. It swings very well."""
    m.cylinder(0.035, 0.24, 6).at(0, -0.08, 0).paint("stormPlankDark")
    m.cylinder(0.05, 0.04, 6).at(0, 0.16, 0).paint("brass")
    m.lathe([(0.17, 0), (0.12, 0.08), (0.1, 0.2), (0.04, 0.26)], 8).at(0, 0.18, 0).paint("crownGold")
    m.lathe([(0.18, 0), (0.18, 0.03)], 8).at(0, 0.18, 0).paint("crownGoldDark")

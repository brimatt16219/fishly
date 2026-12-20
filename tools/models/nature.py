"""Rocks, trees and other things that grow."""

import math

from kit import model


@model("rock", "nature", variants=4)
def rock(m, v):
    radius = (0.45, 0.6, 0.38, 0.75)[v]
    m.rock(radius).scale(m.between(1.0, 1.5), m.between(0.7, 1.0), m.between(1.0, 1.4)).turn(
        m.between(0, 360)
    ).paint(("rock", "rockDark", "rock", "rockLight")[v])
    if v % 2 == 1:
        m.rock(radius * 0.5, 0.25).at(radius * 1.2, 0, radius * 0.3).paint("rockDark")


@model("boulder", "nature", variants=3)
def boulder(m, v):
    radius = (1.2, 1.5, 1.0)[v]
    m.rock(radius, 0.2, detail=2).scale(1.2, 0.85, 1.0).turn(m.between(0, 360)).paint("rock")
    m.rock(radius * 0.55).scale(1.1, 0.9, 1.2).at(radius * 1.0, 0, radius * 0.5).turn(
        m.between(0, 360)
    ).paint("rockDark")
    if v != 2:
        m.rock(radius * 0.35).at(-radius * 0.9, 0, radius * 0.7).paint("rockLight")


@model("tree-round", "nature", variants=3)
def tree_round(m, v):
    height = (2.6, 2.1, 3.0)[v]
    m.cylinder(0.28, height, 6, top=0.2).paint("trunk")
    m.ball(1.5).at(0, height - 0.9, 0).paint("leaves").use("leaves")
    m.ball(1.05).at(0.5, height + 0.45, 0.3).paint("leavesLight").use("leaves")
    if v == 2:
        m.ball(0.9).at(-0.9, height - 0.5, -0.4).paint("leavesLight").use("leaves")


@model("tree-pine", "nature", variants=3)
def tree_pine(m, v):
    size = (1.0, 1.25, 0.8)[v]
    with m.group() as whole:
        m.cylinder(0.2, 1.2, 6, top=0.15).paint("trunk")
        m.cone(1.3, 1.5, 7).at(0, 0.85, 0).paint("pineDark").use("leaves")
        m.cone(1.0, 1.35, 7).at(0, 1.75, 0).turn(25).paint("pine").use("leaves")
        m.cone(0.66, 1.15, 7).at(0, 2.65, 0).turn(50).paint("pineDark").use("leaves")
    whole.scale(size).turn(m.between(0, 360))


@model("bush", "nature", variants=3)
def bush(m, v):
    m.ball(0.55).at(0, -0.15, 0).paint("leaves").use("leaves")
    m.ball(0.42).at(0.5, -0.12, 0.15).paint("leavesLight").use("leaves")
    if v >= 1:
        m.ball(0.38).at(-0.42, -0.1, 0.25).paint("leaves").use("leaves")
    if v == 2:
        m.ball(0.3).at(0.1, 0.35, -0.1).paint("leavesLight").use("leaves")


@model("flowers", "nature", variants=3)
def flowers(m, v):
    petals = ("paintRed", "paintWhite", "lantern")[v]
    m.ball(0.2).scale(1.3, 0.5, 1.3).at(0, -0.04, 0).paint("leaves").use("leaves")
    for i in range(5):
        angle = math.radians(i * 72 + m.between(-20, 20))
        away = m.between(0.08, 0.24)
        m.box(0.11, 0.11, 0.11).at(
            math.cos(angle) * away, m.between(0.12, 0.24), math.sin(angle) * away
        ).paint(petals).use("leaves")


@model("stump", "nature")
def stump(m, v):
    m.cylinder(0.38, 0.42, 7, top=0.31).paint("trunk")
    m.cylinder(0.25, 0.02, 7).at(0, 0.42, 0).paint("woodPale")


@model("log-pile", "nature")
def log_pile(m, v):
    for x, y in ((-0.21, 0.2), (0.21, 0.2), (0, 0.55)):
        m.cylinder(0.2, 1.6, 6).tilt(x=90).at(x, y, -0.8).paint("trunk")
        m.cylinder(0.14, 0.02, 6).tilt(x=90).at(x, y, 0.8).paint("woodPale")

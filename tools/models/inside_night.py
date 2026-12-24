"""
The Unquiet Night (task 5.30): the floor one stands on in the sleepers' dream, a
quilt round a pool, with a hem all round it. The outline is in
packages/content/src/insides/unquietNight.json, and what stands where in
unquietNight.ts beside it. What lies on it is in far_hunts.py.
"""

from insides import Room, plain, tiles

room = Room("unquietNight.json", "unquiet-night", "inside-night")
room.floor(tiles(("nightIceDark", "nightIce", "nightDeep"), 3.8, gap=0.1), stub="nightViolet", under="belowRock")
room.walls(plain("nightDeep", "nightViolet", "snowViolet"))

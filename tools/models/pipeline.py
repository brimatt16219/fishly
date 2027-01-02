"""
Builds every model in Blender and writes them out for the game.

Used two ways: `pnpm models` runs it in a Blender without a window, and from
an open Blender (through the Blender MCP server, or its Python console) it can
be run with:

    import sys; sys.path.insert(0, r"<repository>/tools/models")
    import pipeline; pipeline.build_all()

Each group of models becomes one .glb file in apps/client/public/models, and
catalog.json beside them lists what is inside.
"""

import importlib
import json
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.normpath(os.path.join(HERE, "..", ".."))
PALETTE_PATH = os.path.join(REPO, "apps", "client", "src", "models", "palette.json")
OUT_DIR = os.path.join(REPO, "apps", "client", "public", "models")
MODULES = (
    "props",
    "post",
    "nature",
    "buildings",
    "quay_districts",
    "quay_yard",
    "boats",
    "fleet",
    "terrain",
    "islets",
    "coral_steps",
    "corals",
    "stair_village",
    "mistmere_fen",
    "fen_village",
    "fen_growth",
    "fen_lair",
    "room_below",
    "fen_past",
    "fen_small",
    "ithmere",
    "character",
    "clothes",
    "townsfolk",
    "bobbers",
    "rods",
    "traps",
    "flotsam",
    "quests",
    "aquarium",
    "comforts",
    "festival",
    "festival_winter",
    "festival_hollow",
    "festival_supper",
    "sea_events",
    "guilds",
    "grotto",
    "town",
    "town_folk",
    "coral_town",
    "fen_town",
    "jaw_town",
    "place_windfall_orchard",
    "place_long_legs",
    "place_mothwick_wood",
    "midway_folk",
    "plummet",
    "pets",
    "place_dawdler",
    "place_whistling_arches",
    "near_kit",
    "overgrown",
    "place_drizzle_end",
    "place_kettle_rock",
    "place_snuffed_light",
    "place_open_palm",
    "near_folk",
    "near_things",
    "place_stopclock",
    "place_weighhouse",
    "trade_folk",
    "place_raftmarket",
    "place_quarterholm",
    "quarterholm_folk",
    "emberjaw",
    "emberjaw_town",
    "emberjaw_folk",
    "emberjaw_things",
    "place_skyglass_flats",
    "place_low_hold",
    "far_folk",
    "far_things",
    "insides",
    "inside_coral",
    "high_moss",
    "inside_fen",
    "inside_ember",
    "inside_caves",
    "inside_larder",
    "trial_rods",
    "town_tales",
    "coral_folk",
    "other_folk",
    "within_folk",
    "inside_quay",
    "inside_quay_shops",
    "quay_folk",
    "inside_inn",
    "inside_flat",
    "passengers",
    "opening",
    "lie_down",
    "inside_lie_down",
    "inside_night",
    "asks",
    "place_slagwater_cut",
    "place_slagwater_folk",
    "place_bellows",
    "place_bellows_folk",
    "place_glasswrack",
    "place_cinderbloom_beds",
    "place_kitehook_bluff",
    "ember_blown",
    "ember_folk",
    "hunts",
    "far_hunts",
    "near_hunts",
    "loud_hunts",
    "place_proving_ground",
    "kit_growth",
    "kit_steam",
    "kit_dawn",
    "kit_glim",
    "kit_shore",
    "kit_ruins",
    "kit_wrecks",
    "kit_clutter",
    "place_kit_ground",
    "place_frostspire",
    "place_frostspire_things",
    "place_frostspire_boot",
    "place_frostspire_climb",
    "place_frostspire_insides",
    "place_frostspire_more",
    "place_frostspire_folk",
    "frost_town",
    "place_frostspire_gear",
    "orrowen",
    "place_lashings",
    "place_lashings_folk",
    "place_lashings_crews",
    "place_lashings_rods",
    "inside_lash",
    "weather_gear",
    "place_swelter",
    "place_swelter_things",
    "place_swelter_folk",
    "place_swelter_pour",
    "place_swelter_insides",
    "place_swelter_more",
    "place_swelter_rods",
    "place_old_daylight",
    "place_old_daylight_things",
    "place_old_daylight_beasts",
    "place_old_daylight_folk",
    "place_old_daylight_tale",
    "place_old_daylight_insides",
    "place_old_daylight_gear",
    "place_dangles",
    "place_dangles_folk",
    "place_dangles_town",
    "place_dangles_clouds",
    "place_storm",
    "place_storm_things",
    "place_storm_folk",
    "place_storm_rods",
    "weatherback",
    "place_storm_town",
    "place_storm_insides",
    "place_storm_watch",
    "place_choir",
    "place_choir_city",
    "place_choir_folk",
    "place_choir_town",
    "place_choir_rods",
    "clamorne",
    "place_godsdeep",
    "place_godsdeep_ledges",
    "place_godsdeep_folk",
    "place_godsdeep_rods",
    "place_godsdeep_town",
    "place_godsdeep_later",
    "still_on_line",
    "place_seven_alone",
    "place_toadstools",
    "inside_upper_crust",
    "inside_rest_of_winter",
    "place_dullstone",
    "inside_geode",
    "inside_slack_tide",
    "place_the_unmoved",
    "place_upturned_glass",
    "inside_glass_works",
    "inside_cloakroom",
    "berth_guests",
    "place_turnturtle",
    "place_the_upbeat",
    "place_late_isles",
    "place_late_insides",
    "place_sea_marks",
    "place_overnight_wood",
    "place_copperwood",
    "place_lodestone_rock",
    "place_fort_pretend",
    "place_everybodys_evening",
    "place_brushwork_cove",
    "inside_fleeting",
    "inside_enough",
    "place_lending_rocks",
    "inside_lending",
    "undersold",
    "undersold_folk",
    "unlanded",
    "place_candle_insides",
    "place_candlemouth",
    "place_swallow",
    "place_swallow_insides",
    "place_swallow_folk",
    "place_half_pint",
    "place_half_pint_deep",
    "place_half_pint_corks",
    "place_half_pint_inside",
    "place_half_pint_lower",
    "place_half_pint_lower_inside",
    "summer_beach",
    "place_overlock",
    "place_ninepenny_line",
    "place_long_way_down",
    "place_long_way_chase",
    "place_long_way_insides",
    "place_half_made",
    "place_drift",
    "place_plughole",
    "place_rehearsal",
    "place_upright_fleet",
    "late_rods",
    "band_rods",
    "small_powers",
    "firsts",
    "finds",
    "furniture",
    "joke_boats",
    "pod",
    "more_boats",
    "wear_more",
    "gliders",
    "together",
    "shore",
    "landings",
    "touches",
    "more_crews",
    # The big islands made of small ones: after every ground they borrow from.
    "big_ground",
    "place_hollowkeel",
    "place_hollowkeel_ship",
    "place_hollowkeel_things",
    "place_hollowkeel_folk",
    "place_hollowkeel_gear",
    "inside_hollowkeel",
    "place_simmerdown",
    "place_simmerdown_things",
    "place_simmerdown_folk",
    "place_simmerdown_gear",
    "place_crookgable",
    "place_crookgable_things",
    "place_crookgable_folk",
    "place_crookgable_gear",
    "inside_crookgable",
    "place_owlight",
    "place_owlight_things",
    "place_owlight_folk",
    "place_owlight_gear",
    "place_rosewater_folk",
    "place_rosewater_gear",
    "place_burnishaw_folk",
    "place_burnishaw_gear",
    "place_highlorn_folk",
    "place_highlorn_gear",
    "place_gracefall_folk",
    "place_gracefall_gear",
    "place_rosewater",
    "place_rosewater_things",
    # They are built with its stones, so they come after it.
    "rose_terrace",
    "place_ebb_street",
    "place_the_lowering",
    "place_rosewater_tower",
    "place_burnishaw",
    "place_burnishaw_things",
    "place_burnishaw_moves",
    "place_highlorn",
    "place_highlorn_things",
    "place_gracefall",
    "place_gracefall_things",
    "place_longwhile",
    "place_longwhile_tower",
    "place_longwhile_things",
    "place_longwhile_folk",
    "place_longwhile_gear",
    "place_thunderhearth",
    "place_glowering",
    "place_thunderhearth_things",
    "place_thunderhearth_folk",
    "place_thunderhearth_gear",
    "place_nodaway",
    "place_nodaway_things",
    "place_duskquill_gear",
    "place_nodaway_gear",
    "place_duskquill_folk",
    "place_nodaway_folk",
    "place_duskquill",
    "place_duskquill_castle",
    "place_duskquill_things",
    "inside_glass_engine",
    "inside_the_hush",
    "inside_longwhile",
    "inside_thunderhearth",
    "inside_glowering",
    "place_glowering_things",
    "place_glowering_dress",
    "place_glowering_folk",
    "inside_duskquill",
    "inside_nodaway",
    "rod_moments",
    "old_moments",
    "place_glowering_gear",
)
COLLECTION = "Fishly models"
# Space between models where they stand in the Blender scene, for looking at.
GAP = 1.0
ROW = 9.0


def _load():
    """Loads the kit and every file of models afresh, so edits are picked up."""
    if HERE not in sys.path:
        sys.path.insert(0, HERE)
    for name in ("kit", *MODULES):
        if name in sys.modules:
            importlib.reload(sys.modules[name])
        else:
            importlib.import_module(name)
    return sys.modules["kit"]


def _materials(kit):
    """One material per slot, set up to show the painted colours in Blender."""
    out = {}
    for slot in kit.SLOTS:
        material = bpy.data.materials.get(slot) or bpy.data.materials.new(slot)
        try:
            if material.node_tree is None:
                material.use_nodes = True
            nodes = material.node_tree.nodes
            shader = next((n for n in nodes if n.type == "BSDF_PRINCIPLED"), None)
            if shader and not any(n.type == "VERTEX_COLOR" for n in nodes):
                paint = nodes.new("ShaderNodeVertexColor")
                paint.layer_name = "Color"
                material.node_tree.links.new(paint.outputs["Color"], shader.inputs["Base Color"])
                shader.inputs["Roughness"].default_value = 1.0
        except Exception as error:  # The colours still export; only the preview is plainer.
            print("Could not set up the preview material {:s}: {!s}".format(slot, error))
        out[slot] = material
    return out


def _collection():
    """An empty collection to build into, replacing the one from the last build."""
    old = bpy.data.collections.get(COLLECTION)
    if old:
        for obj in list(old.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if mesh and mesh.users == 0:
                bpy.data.meshes.remove(mesh)
        bpy.data.collections.remove(old)
    collection = bpy.data.collections.new(COLLECTION)
    bpy.context.scene.collection.children.link(collection)
    return collection


def _bounds(obj):
    xs, ys, zs = [], [], []
    for v in obj.data.vertices:
        xs.append(v.co.x)
        ys.append(v.co.z)
        zs.append(-v.co.y)
    low = [round(min(axis), 3) for axis in (xs, ys, zs)]
    high = [round(max(axis), 3) for axis in (xs, ys, zs)]
    return low, high


# How high above a model's base a person bumps into it, in metres. Roofs,
# awnings and treetops above this do not stand in anyone's way.
BODY_HEIGHT = 1.5


def _feet(obj):
    """
    The ground a model covers at body height, seen from above:
    [lowest x, lowest z, highest x, highest z], or None if all of it is
    higher than a person.
    """
    low = [(v.co.x, -v.co.y) for v in obj.data.vertices if v.co.z <= BODY_HEIGHT]
    if not low:
        return None
    xs = [x for x, _ in low]
    zs = [z for _, z in low]
    return [round(min(xs), 3), round(min(zs), 3), round(max(xs), 3), round(max(zs), 3)]


def _export(path, objects):
    for obj in bpy.context.view_layer.objects:
        obj.select_set(False)
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_texcoords=False,
        export_normals=True,
        export_materials="EXPORT",
        export_vertex_color="ACTIVE",
        export_all_vertex_colors=False,
        export_active_vertex_color_when_no_material=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
    )


def build_all(out_dir=OUT_DIR, log=print, only=()):
    """
    Builds and writes every model. With `only`, the beginnings of some groups'
    names, just those are written, and the catalogue keeps all it says of the
    others: for trying one place while it is made. All are built together, with
    nothing left out, before the work is done.
    """
    kit = _load()
    if only:
        kit.MODELS[:] = [one for one in kit.MODELS if one.group.startswith(tuple(only))]
    with open(PALETTE_PATH, encoding="utf-8") as file:
        palette = json.load(file)
    materials = _materials(kit)
    collection = _collection()
    os.makedirs(out_dir, exist_ok=True)

    groups = []
    for definition in kit.MODELS:
        if definition.group not in groups:
            groups.append(definition.group)

    by_group = {group: [] for group in groups}
    cursor = {group: 0.0 for group in groups}
    entries = []
    triangles_in_all = 0
    for definition in kit.MODELS:
        variants = []
        for variant in range(definition.variants):
            sketch = kit.Sketch(palette, kit.seed_for(definition.name, variant))
            definition.build(sketch, variant)
            node = "{:s}__{:d}".format(definition.name, variant)
            obj, triangles = sketch.to_object(node, materials)
            collection.objects.link(obj)
            low, high = _bounds(obj)

            # Stand them in rows, one row per group, so they can be looked over.
            group = definition.group
            width = high[0] - low[0]
            obj.location = (cursor[group] - low[0], -groups.index(group) * ROW, 0)
            cursor[group] += width + GAP

            by_group[group].append(obj)
            triangles_in_all += triangles
            version = {
                "node": node,
                "triangles": triangles,
                "min": low,
                "max": high,
                "lights": sketch.lights(),
            }
            feet = sketch.feet or _feet(obj)
            if feet is not None:
                version["feet"] = feet
            variants.append(version)
        entries.append(
            {
                "name": definition.name,
                "group": definition.group,
                "sits": definition.sits,
                "variants": variants,
            }
        )

    packs = {}
    for group in groups:
        packs[group] = "{:s}.glb".format(group)
        _export(os.path.join(out_dir, packs[group]), by_group[group])

    if only:
        with open(os.path.join(out_dir, "catalog.json"), encoding="utf-8") as file:
            before = json.load(file)
        packs = {**before["packs"], **packs}
        entries = [one for one in before["models"] if one["group"] not in groups] + entries

    with open(os.path.join(out_dir, "catalog.json"), "w", encoding="utf-8", newline="\n") as file:
        json.dump({"packs": packs, "models": entries}, file, indent=1)
        file.write("\n")

    shapes = sum(len(entry["variants"]) for entry in entries)
    log(
        "Built {:d} models ({:d} with their versions), {:d} triangles in all.".format(
            len(entries), shapes, triangles_in_all
        )
    )
    return {"models": len(entries), "shapes": shapes, "triangles": triangles_in_all}

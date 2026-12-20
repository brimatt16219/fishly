"""
Run by `pnpm models`:  blender --background --factory-startup --python build.py -- <log> [<blend>]

Builds every model, writes them out for the game, and saves the Blender scene
so the models can be looked at in Blender. What happened goes into the log
file, whose last line is DONE or FAILED.
"""

import os
import sys
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
log_path = arguments[0] if arguments else None
blend_path = arguments[1] if len(arguments) > 1 else None


def log(text):
    print(text)
    if log_path:
        with open(log_path, "a", encoding="utf-8") as file:
            file.write(text + "\n")


try:
    import bpy

    import pipeline

    log("Blender {:s}".format(bpy.app.version_string))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pipeline.build_all(log=log)
    if blend_path:
        bpy.ops.wm.save_as_mainfile(filepath=blend_path)
        log("Saved the scene to {:s}".format(blend_path))
    log("DONE")
except Exception:
    log(traceback.format_exc())
    log("FAILED")

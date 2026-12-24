"""
The model kit: a few shape tools for building Fishly's scenery in Blender.

A model is a function that adds shapes to a Sketch. Sizes are in metres and
positions are in the game's directions: x to the right, y up, z towards the
camera's starting side. Every shape starts standing on the ground, centred on
the model's origin, and is then placed with `.at()`, `.turn()`, `.tilt()` and
`.scale()`. Those four always apply in the same order whatever order they are
written in: scale, tilt, turn, move.

Colours are names from the shared palette (apps/client/src/models/palette.json),
never raw numbers, so every model matches the rest of the game.
"""

import math
import random
import zlib

import bmesh
import bpy
from mathutils import Matrix, Vector

# What a surface does in the game. Most are `solid`. Leaves sway in the wind,
# lamp glass and windows light up at dusk. `glow` is the tip of a plant that
# breathes with a light of its own, and sways with the leaves under it.
# Character parts: `tint` takes the colour the player chose for the part, `trim` its second colour, `skin`
# and `hair` take those colours, and `crown` is hair that a hat hides.
SLOTS = ("solid", "leaves", "glow", "lamp", "flame", "window", "tint", "trim", "skin", "hair", "crown")

MODELS = []


class ModelDef:
    def __init__(self, name, group, variants, sits, build):
        self.name = name
        self.group = group
        self.variants = variants
        self.sits = sits
        self.build = build


def model(name, group, variants=1, sits="ground"):
    """
    Registers a model. `variants` is how many different-looking versions it
    has; the build function is given the version's number. `sits` is `ground`
    for things that stand on a surface, `water` for things whose origin is
    at the sea's surface, `joint` for character parts hung from a joint, `air`
    for what hangs over everything else, such as a treetop, or
    `wall` for things fixed to a wall, their backs at z = 0.
    """

    def wrap(build):
        if any(m.name == name for m in MODELS):
            raise ValueError("Two models are called {:s}".format(name))
        MODELS.append(ModelDef(name, group, variants, sits, build))
        return build

    return wrap


def to_blender(x, y, z):
    """Game directions (y up) to Blender's (z up)."""
    return Vector((x, -z, y))


def to_game(v):
    return (v.x, v.z, -v.y)


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear(text):
    value = int(text.lstrip("#"), 16)
    return tuple(srgb_to_linear(((value >> shift) & 255) / 255) for shift in (16, 8, 0))


def grow(outline, by):
    """
    Moves an outline of (x, z) corners outward by `by` metres all the way
    round. A negative number shrinks it.
    """
    count = len(outline)
    area = sum(
        x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(outline, outline[1:] + outline[:1])
    )
    sign = 1 if area > 0 else -1

    def outward(ax, az, bx, bz):
        dx, dz = bx - ax, bz - az
        length = math.hypot(dx, dz) or 1.0
        return sign * dz / length, -sign * dx / length

    out = []
    for i in range(count):
        before, here, after = outline[i - 1], outline[i], outline[(i + 1) % count]
        n1 = outward(*before, *here)
        n2 = outward(*here, *after)
        mx, mz = n1[0] + n2[0], n1[1] + n2[1]
        length = math.hypot(mx, mz) or 1.0
        mx, mz = mx / length, mz / length
        # A sharp corner moves further, so that the edges on each side move by `by`.
        reach = by / max(0.5, mx * n1[0] + mz * n1[1])
        out.append((here[0] + mx * reach, here[1] + mz * reach))
    return out


class Node:
    """Something that can be placed: a shape, or a group of shapes."""

    def __init__(self, sketch):
        self.sketch = sketch
        self.parent = sketch._open[-1] if sketch._open else None
        self._at = Vector((0, 0, 0))
        self._turn = 0.0
        self._tilt = (0.0, 0.0)
        self._scale = Vector((1, 1, 1))

    def at(self, x=0.0, y=0.0, z=0.0):
        """Moves the base of the shape to this spot."""
        self._at = to_blender(x, y, z)
        return self

    def turn(self, degrees):
        """Turns it about the upright axis."""
        self._turn = math.radians(degrees)
        return self

    def tilt(self, x=0.0, z=0.0):
        """Leans it over: `x` tips the top towards +z, `z` tips it towards -x."""
        self._tilt = (math.radians(x), math.radians(z))
        return self

    def scale(self, x, y=None, z=None):
        """Stretches it. One number scales every direction."""
        if y is None:
            y = z = x
        self._scale = Vector((x, z, y))
        return self

    def matrix(self):
        tilt = Matrix.Rotation(self._tilt[0], 4, "X") @ Matrix.Rotation(-self._tilt[1], 4, "Y")
        local = (
            Matrix.Translation(self._at)
            @ Matrix.Rotation(self._turn, 4, "Z")
            @ tilt
            @ Matrix.Diagonal((*self._scale, 1))
        )
        return self.parent.matrix() @ local if self.parent else local


class Group(Node):
    """Shapes made inside `with m.group() as g:` move together when `g` is placed."""

    def __enter__(self):
        self.sketch._open.append(self)
        return self

    def __exit__(self, *_):
        self.sketch._open.pop()
        return False


class Part(Node):
    """One shape of one colour."""

    def __init__(self, sketch, bm):
        super().__init__(sketch)
        self.bm = bm
        self.color = "plank"
        self.slot = "solid"

    def paint(self, color):
        if color not in self.sketch.palette:
            raise ValueError("{:s} is not a palette colour".format(color))
        self.color = color
        return self

    def use(self, slot):
        """Says what the surface does in the game: see SLOTS."""
        if slot not in SLOTS:
            raise ValueError("{:s} is not a slot".format(slot))
        self.slot = slot
        return self

    def bevel(self, width):
        """Cuts every edge back by `width`, before the shape is scaled."""
        bmesh.ops.bevel(
            self.bm,
            geom=self.bm.edges[:],
            offset=width,
            offset_type="OFFSET",
            segments=1,
            profile=0.5,
            affect="EDGES",
        )
        return self

    def roughen(self, amount):
        """Pushes each corner in or out by up to `amount` of its distance from the middle."""
        rng = self.sketch.rng
        bm = self.bm
        centre = sum((v.co for v in bm.verts), Vector()) / max(1, len(bm.verts))
        for v in bm.verts:
            v.co = centre + (v.co - centre) * (1 + rng.uniform(-amount, amount))
        return self

    def cut_below(self, height=0.0):
        """Slices off whatever is below `height`, leaving a flat underside."""
        bm = self.bm
        cut = bmesh.ops.bisect_plane(
            bm,
            geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
            dist=1e-5,
            plane_co=(0, 0, height),
            plane_no=(0, 0, 1),
            clear_inner=True,
        )
        edges = [e for e in cut["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
        if edges:
            bmesh.ops.holes_fill(bm, edges=edges, sides=0)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        return self


class Sketch:
    """What a model's build function draws on."""

    def __init__(self, palette, seed):
        self.palette = palette
        self.rng = random.Random(seed)
        self.parts = []
        self._lights = []
        self._open = []
        # What of it stands in a player's way, where the model says so itself: see `stands`.
        self.feet = None

    # --- Random choices, the same every time for the same model and version ---

    def between(self, low, high):
        return self.rng.uniform(low, high)

    def pick(self, options):
        return options[self.rng.randrange(len(options))]

    # --- Shapes ---

    def _add(self, bm):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        part = Part(self, bm)
        self.parts.append(part)
        return part

    def loft(self, rings):
        """
        A skin stretched over a row of outlines. Each outline is a list of
        (x, y, z) corners; all have the same number of corners. An outline
        whose corners are all in one place makes a point. The two end
        outlines are capped, so the result is a closed solid.
        """
        bm = bmesh.new()
        rows = []
        for ring in rings:
            points = [to_blender(*p) for p in ring]
            if all((p - points[0]).length < 1e-7 for p in points):
                rows.append([bm.verts.new(points[0])])
            else:
                rows.append([bm.verts.new(p) for p in points])
        count = max(len(row) for row in rows)
        for end in (rows[0], rows[-1]):
            if len(end) >= 3:
                bm.faces.new(end)
        for a, b in zip(rows, rows[1:]):
            for j in range(count):
                k = (j + 1) % count
                corners = []
                for v in (a[j % len(a)], a[k % len(a)], b[k % len(b)], b[j % len(b)]):
                    if v not in corners:
                        corners.append(v)
                if len(corners) >= 3:
                    try:
                        bm.faces.new(corners)
                    except ValueError:
                        # The face is already there.
                        pass
        return self._add(bm)

    def uneven(self, outline, step=2.5, amount=0.3):
        """
        Makes an outline of (x, z) corners look natural: long edges get extra
        corners, at most `step` metres apart, and every corner is nudged by
        up to `amount` metres. The same every build.
        """
        out = []
        for (ax, az), (bx, bz) in zip(outline, outline[1:] + outline[:1]):
            pieces = max(1, math.ceil(math.hypot(bx - ax, bz - az) / step))
            for i in range(pieces):
                t = i / pieces
                out.append(
                    (
                        ax + (bx - ax) * t + self.rng.uniform(-amount, amount),
                        az + (bz - az) * t + self.rng.uniform(-amount, amount),
                    )
                )
        return out

    def land(self, outline, top, foot, spread=0.0):
        """
        A slab of ground. `outline` is a list of (x, z) corners going round
        its top edge, which is at height `top`. Its sides run down to height
        `foot`, leaning outward by `spread` metres, which makes a bank or a
        beach.
        """
        wide = grow(outline, spread)
        return self.loft([[(x, foot, z) for x, z in wide], [(x, top, z) for x, z in outline]])

    def box(self, width, height, depth):
        w, d = width / 2, depth / 2
        ring = lambda y: [(-w, y, -d), (w, y, -d), (w, y, d), (-w, y, d)]
        return self.loft([ring(0), ring(height)])

    def lathe(self, profile, sides=8):
        """A shape spun about the upright axis. `profile` is a list of (radius, height)."""
        rings = []
        for radius, y in profile:
            rings.append(
                [
                    (
                        radius * math.cos((i + 0.5) / sides * math.tau),
                        y,
                        radius * math.sin((i + 0.5) / sides * math.tau),
                    )
                    for i in range(sides)
                ]
            )
        return self.loft(rings)

    def cylinder(self, radius, height, sides=8, top=None):
        """A round post. `top` gives the top a different radius."""
        return self.lathe([(radius, 0), (radius if top is None else top, height)], sides)

    def cone(self, radius, height, sides=8):
        return self.lathe([(radius, 0), (0, height)], sides)

    def pyramid(self, width, height, depth):
        w, d = width / 2, depth / 2
        return self.loft(
            [[(-w, 0, -d), (w, 0, -d), (w, 0, d), (-w, 0, d)], [(0, height, 0)] * 4]
        )

    def prism(self, width, height, depth):
        """A pitched roof: a triangle across x, with its ridge running along z."""
        w, d = width / 2, depth / 2
        ring = lambda z: [(-w, 0, z), (w, 0, z), (0, height, z)]
        return self.loft([ring(-d), ring(d)])

    def ball(self, radius, detail=1):
        """A faceted ball. `detail` 1 has 20 faces, 2 has 80."""
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=radius)
        bmesh.ops.translate(bm, verts=bm.verts[:], vec=(0, 0, radius))
        return self._add(bm)

    def rock(self, radius, rough=0.22, detail=1):
        """A lumpy ball, part buried so that it sits flat on the ground."""
        part = self.ball(radius, detail).roughen(rough)
        bmesh.ops.translate(part.bm, verts=part.bm.verts[:], vec=(0, 0, -radius * 0.42))
        return part.cut_below(0)

    def group(self):
        return Group(self)

    def light(self, x, y, z):
        """Marks where a lamp's light comes from."""
        self._lights.append((self._open[-1] if self._open else None, to_blender(x, y, z)))

    def stands(self, width=0.0, depth=None, x=0.0, z=0.0):
        """
        Says what of the model a person bumps into: a box this wide and deep
        about (x, z), such as a trunk under leaves that hang to the ground.
        With no size it is in nobody's way. Without this the pipeline takes the
        box of everything below head height.
        """
        w, d = width / 2, (width if depth is None else depth) / 2
        self.feet = [round(c, 3) for c in (x - w, z - d, x + w, z + d)]

    # --- Turning the sketch into a Blender mesh ---

    def lights(self):
        out = []
        for group, point in self._lights:
            world = group.matrix() @ point if group else point
            out.append([round(c, 3) for c in to_game(world)])
        return out

    def to_object(self, name, materials):
        """
        Joins every shape into one mesh object. Faces are flat, coloured per
        corner, and assigned one material per slot. Returns the object and
        its triangle count.
        """
        verts, faces, slots, colors = [], [], [], []
        for part in self.parts:
            matrix = part.matrix()
            flipped = matrix.determinant() < 0
            rgb = hex_to_linear(self.palette[part.color])
            bm = part.bm.copy()
            bmesh.ops.triangulate(bm, faces=bm.faces[:])
            for face in bm.faces:
                corners = [matrix @ v.co for v in face.verts]
                if (corners[1] - corners[0]).cross(corners[2] - corners[0]).length < 1e-9:
                    continue
                if flipped:
                    corners.reverse()
                base = len(verts)
                verts.extend(corners)
                faces.append((base, base + 1, base + 2))
                slots.append(part.slot)
                colors.append(rgb)
            bm.free()

        used = [slot for slot in SLOTS if slot in slots]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([tuple(v) for v in verts], [], faces)
        for slot in used:
            mesh.materials.append(materials[slot])
        mesh.polygons.foreach_set("material_index", [used.index(slot) for slot in slots])
        layer = mesh.color_attributes.new("Color", "FLOAT_COLOR", "CORNER")
        flat = []
        for rgb in colors:
            flat.extend((*rgb, 1.0) * 3)
        layer.data.foreach_set("color", flat)
        mesh.color_attributes.active_color = layer
        mesh.color_attributes.render_color_index = 0
        mesh.update()
        mesh.validate()

        obj = bpy.data.objects.new(name, mesh)
        return obj, len(faces)


def seed_for(name, variant):
    return zlib.crc32(name.encode("utf-8")) + 7919 * variant

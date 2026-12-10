"""Repack Khronos BoomBox for the web. Geometry is unchanged. Requires Pillow."""
import argparse
import io
import json
import struct
from pathlib import Path
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument("original", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
if args.original.resolve() == args.output.resolve():
    parser.error("Use a separate output path")
data = args.original.read_bytes()
jl = struct.unpack_from("<I", data, 12)[0]
doc = json.loads(data[20:20+jl])
binary = data[28+jl:]
images = {im["bufferView"]: i for i, im in enumerate(doc["images"])}
packed = bytearray()
for i, view in enumerate(doc["bufferViews"]):
    offset = view.get("byteOffset", 0)
    block = binary[offset:offset+view["byteLength"]]
    if i in images:
        image = Image.open(io.BytesIO(block))
        image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        # Keep packed roughness and normals lossless. The colour and emissive maps are opaque.
        if images[i] in (0, 3):
            image.convert("RGB").save(out, "JPEG", quality=91, subsampling=0, optimize=True)
            doc["images"][images[i]]["mimeType"] = "image/jpeg"
        else:
            image.convert("RGB").save(out, "PNG", optimize=True)
        block = out.getvalue()
    view["byteOffset"], view["byteLength"] = len(packed), len(block)
    packed += block
    packed += bytes((-len(packed)) % 4)
doc["buffers"][0]["byteLength"] = len(packed)
meta = json.dumps(doc, separators=(",", ":")).encode()
meta += b" " * ((-len(meta)) % 4)
args.output.write_bytes(struct.pack("<4sIIII", b"glTF", 2, 28+len(meta)+len(packed), len(meta), 0x4e4f534a)
                        + meta + struct.pack("<II", len(packed), 0x004e4942) + packed)

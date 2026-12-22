# huge.py <Fredoka.ttf>: the letters of Extinct and Apex, 48 dots high, for font.json. Same way of making dots as ../sizes/glyphs.py.
import sys, json, freetype
F = freetype.FT_LOAD_RENDER | freetype.FT_LOAD_TARGET_MONO | freetype.FT_LOAD_FORCE_AUTOHINT
face = freetype.Face(sys.argv[1]); face.set_var_design_coords([600, 100] if len(face.get_variation_info().axes) > 1 and face.get_variation_info().axes[0].tag == 'wght' else [100, 600]); face.set_pixel_sizes(0, 69); out = {}
for c in 'ExtincApe':
    face.load_char(c, F); m = face.glyph.bitmap
    out[c] = [face.glyph.bitmap_top, [''.join('#' if (m.buffer[y * m.pitch + (x >> 3)] >> (7 - (x & 7))) & 1 else '.' for x in range(m.width)) for y in range(m.rows)]]
json.dump(out, open(__file__.replace('.py', '.json'), 'w'), separators=(',', ':')); print({k: (len(v[1]), len(v[1][0])) for k, v in out.items()})

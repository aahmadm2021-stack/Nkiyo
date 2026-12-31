#!/usr/bin/env python3
"""يحوّل كل تخطيطات res/layout إلى شجرة JSON جاهزة للعرض مع مواردها الحقيقية.

المدخلات (متغيرات بيئة):
  KIYO_RES_LAYOUT  مجلد res من full-resources-archive.zip
  KIYO_RES_VALUES  مجلد res من gradle-scaffold (فيه values/ و values-ar/)
المخرجات:
  app/data/layouts/<name>.json   شجرة العرض
  app/data/index.json            فهرس كل التخطيطات
  app/assets/res/<asset>         الصور والرسوم المستخدمة فعلياً
"""
import os
import re
import json
import shutil
import tempfile
import xml.etree.ElementTree as ET

LAYOUT_RES = os.environ["KIYO_RES_LAYOUT"]
LAYOUT_RES_EXTRA = os.environ.get("KIYO_RES_LAYOUT_EXTRA", "")
VALUES_RES = os.environ["KIYO_RES_VALUES"]
OUT = os.environ.get("KIYO_OUT", "app/data")
ASSETS_OUT = os.environ.get("KIYO_ASSETS", "app/assets/res")

AND = '{http://schemas.android.com/apk/res/android}'
APP = '{http://schemas.android.com/apk/res-auto}'


def load_values(folder, tag):
    out = {}
    path = os.path.join(VALUES_RES, folder)
    if not os.path.isdir(path):
        return out
    for f in sorted(os.listdir(path)):
        if not f.endswith(".xml"):
            continue
        try:
            root = ET.parse(os.path.join(path, f)).getroot()
        except Exception:
            continue
        for el in root:
            if el.tag == tag and el.get("name"):
                out[el.get("name")] = (el.text or "").strip()
    return out


STR_AR = load_values("values-ar", "string")
STR = load_values("values", "string")
DIM = load_values("values", "dimen")
COL = load_values("values", "color")


# سمات السمة (?attr/) التي تظهر كمقاسات في التخطيطات؛ قيم AppCompat القياسية
THEME_DIMS = {
    "actionBarSize": "56",
    "actionBarSplitStyle": "56",
    "listPreferredItemHeight": "48",
    "listPreferredItemHeightSmall": "40",
}


def dim(v):
    if v is None:
        return None
    m = re.fullmatch(r"@dimen/(\w+)", v)
    if m:
        v = DIM.get(m.group(1), v)
    m = re.fullmatch(r"\??(?:android:)?attr/(\w+)", str(v))
    if m:
        v = THEME_DIMS.get(m.group(1), v)
    if not isinstance(v, str):
        return None
    for unit in ("dp", "dip", "sp", "px"):
        if v.endswith(unit):
            return v[: -len(unit)]
    return v


def argb(v):
    """#AARRGGBB إلى rgba() لأن المتصفح يقرأ #RRGGBBAA."""
    if not isinstance(v, str):
        return v
    m = re.fullmatch(r"#([0-9a-fA-F]{8})", v)
    if not m:
        return v
    a, r, g, b = (int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4, 6))
    return f"rgba({r},{g},{b},{a / 255:.3f})"


def color(v):
    if v is None:
        return None
    v = argb(v)
    m = re.fullmatch(r"@color/(\w+)", v)
    if m:
        return argb(COL.get(m.group(1), v))
    m = re.fullmatch(r"@android:color/(\w+)", v)
    if m:
        return {"transparent": "transparent", "white": "#FFFFFF", "black": "#000000"}.get(
            m.group(1), "#000000")
    return v


def text(v):
    if v is None:
        return None
    m = re.fullmatch(r"@string/(\w+)", v)
    if m:
        return STR_AR.get(m.group(1)) or STR.get(m.group(1)) or m.group(1).replace("_", " ")
    return v


def ref(v):
    if not isinstance(v, str):
        return None, None
    m = re.fullmatch(r"@\+?(drawable|mipmap|color|layout|raw|anim|xml)/(\w+)", v)
    return (m.group(1), m.group(2)) if m else (None, None)


def res_roots():
    roots = [LAYOUT_RES]
    if LAYOUT_RES_EXTRA:
        roots.append(LAYOUT_RES_EXTRA)
    return roots


def layout_dirs():
    out = []
    for r in res_roots():
        d = os.path.join(r, "layout")
        if os.path.isdir(d):
            out.append(d)
    return out


def layout_path(name):
    for d in layout_dirs():
        p = os.path.join(d, name + ".xml")
        if os.path.exists(p):
            return p
    return None


def find_asset(name, kind):
    dirs = []
    for r in res_roots():
        dirs += [d for d in os.listdir(r) if d == kind or d.startswith(kind + "-")]
    dirs = [os.path.join(r, d) for r in res_roots() for d in os.listdir(r)
            if d == kind or d.startswith(kind + "-")]
    dirs.sort(key=lambda d: (0 if "xxhdpi" in d else 1 if "xhdpi" in d
                             else 2 if "hdpi" in d else 3 if "mdpi" in d else 4, d))
    for d in dirs:
        for ext in (".webp", ".png", ".jpg", ".jpeg", ".gif", ".9.png"):
            p = os.path.join(d, name + ext)
            if os.path.exists(p):
                return p
    return None


def find_xml_drawable(name):
    for r in res_roots():
        for d in ("drawable", "drawable-v21", "drawable-anydpi-v21", "drawable-anydpi-v24"):
            p = os.path.join(r, d, name + ".xml")
            if os.path.exists(p):
                return p
    return None


def shape_css(node):
    css = {}
    solid = node.find("solid")
    grad = node.find("gradient")
    corners = node.find("corners")
    stroke = node.find("stroke")
    if solid is not None:
        c = color(solid.get(AND + "color"))
        if c:
            css["background"] = c
    if grad is not None:
        s = color(grad.get(AND + "startColor")) or "#00000000"
        e = color(grad.get(AND + "endColor")) or s
        cen = color(grad.get(AND + "centerColor"))
        ang = grad.get(AND + "angle") or "270"
        deg = {"0": "90deg", "45": "135deg", "90": "180deg", "135": "225deg",
               "180": "0deg", "225": "45deg", "270": "180deg", "315": "315deg"}.get(ang, "180deg")
        stops = f"{s} 0%, {cen} 50%, {e} 100%" if cen else f"{s} 0%, {e} 100%"
        css["background"] = f"linear-gradient({deg},{stops})"
    if corners is not None:
        r = corners.get(AND + "radius")
        if r:
            css["borderRadius"] = f"{dim(r)}px"
        else:
            vals = [dim(corners.get(AND + k) or "0dp")
                    for k in ("topLeftRadius", "topRightRadius", "bottomRightRadius", "bottomLeftRadius")]
            if any(v not in ("0", None) for v in vals):
                css["borderRadius"] = " ".join(f"{v}px" for v in vals)
    if stroke is not None:
        w = dim(stroke.get(AND + "width") or "1dp")
        c = color(stroke.get(AND + "color"))
        if c:
            css["border"] = f"{w}px solid {c}"
    if node.get("shape") == "oval":
        css["borderRadius"] = "50%"
    return css or None


def shape_to_css(path):
    try:
        root = ET.parse(path).getroot()
    except Exception:
        return None
    if root.tag == "shape":
        return shape_css(root)
    if root.tag == "selector":
        items = [c for c in root if c.tag == "item"]
        for it in items:
            kids = [c for c in it if isinstance(c.tag, str)]
            if kids and kids[0].tag == "shape":
                return shape_css(kids[0])
        return None
    if root.tag == "layer-list":
        for it in root:
            for c in it:
                if isinstance(c.tag, str) and c.tag == "shape":
                    return shape_css(c)
        return None
    return None


def vector_to_svg(path):
    try:
        root = ET.parse(path).getroot()
    except Exception:
        return None
    if root.tag != "vector":
        return None
    w = dim(root.get(AND + "width") or "24dp")
    h = dim(root.get(AND + "height") or "24dp")
    vb = root.get(AND + "viewportWidth") or "24"
    vbh = root.get(AND + "viewportHeight") or "24"
    parts = []
    for p in root.iter("path"):
        d = p.get(AND + "pathData")
        if not d:
            continue
        fill = color(p.get(AND + "fillColor")) or "none"
        stroke = color(p.get(AND + "strokeColor"))
        sw = dim(p.get(AND + "strokeWidth") or "0dp")
        extra = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        parts.append(f'<path d="{d}" fill="{fill}"{extra}/>')
    if not parts:
        return None
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
            f'viewBox="0 0 {vb} {vbh}">{"".join(parts)}</svg>')


ASSET_MAP = {}


def asset_url(name, kind):
    key = f"{kind}/{name}"
    if key in ASSET_MAP:
        return ASSET_MAP[key]
    p = find_asset(name, kind)
    if p:
        fn = os.path.basename(p)
        os.makedirs(ASSETS_OUT, exist_ok=True)
        dst = os.path.join(ASSETS_OUT, fn)
        if not os.path.exists(dst):
            shutil.copy2(p, dst)
        ASSET_MAP[key] = f"assets/res/{fn}"
        return ASSET_MAP[key]
    if kind == "drawable":
        xp = find_xml_drawable(name)
        if xp:
            svg = vector_to_svg(xp)
            if svg:
                os.makedirs(ASSETS_OUT, exist_ok=True)
                fn = name + ".svg"
                with open(os.path.join(ASSETS_OUT, fn), "w") as f:
                    f.write(svg)
                ASSET_MAP[key] = f"assets/res/{fn}"
                return ASSET_MAP[key]
    return None


def background_of(v):
    kind, name = ref(v)
    if not kind:
        return color(v)
    if kind in ("drawable", "mipmap"):
        xp = find_xml_drawable(name) if kind == "drawable" else None
        if xp:
            css = shape_to_css(xp)
            if css:
                return css
        u = asset_url(name, kind)
        if u:
            return {"backgroundImage": f'url("{u}")', "backgroundSize": "100% 100%",
                    "backgroundRepeat": "no-repeat"}
        return None
    if kind == "color":
        return color(v)
    return None


def prop(el, name):
    v = el.get(AND + name)
    return v if v is not None else el.get(APP + name)


RL_RULES = [
    ("layout_centerInParent", "center"),
    ("layout_centerHorizontal", "center_h"),
    ("layout_centerVertical", "center_v"),
    ("layout_alignParentTop", "top"),
    ("layout_alignParentBottom", "bottom"),
    ("layout_alignParentLeft", "left"),
    ("layout_alignParentRight", "right"),
    ("layout_alignParentStart", "start"),
    ("layout_alignParentEnd", "end"),
    ("layout_below", "below"),
    ("layout_above", "above"),
    ("layout_toEndOf", "to_end_of"),
    ("layout_toStartOf", "to_start_of"),
    ("layout_toRightOf", "to_end_of"),
    ("layout_toLeftOf", "to_start_of"),
    ("layout_alignTop", "align_top"),
    ("layout_alignBottom", "align_bottom"),
    ("layout_alignStart", "align_start"),
    ("layout_alignEnd", "align_end"),
]


def rl_constraints(el):
    """ترجمة قواعد RelativeLayout إلى قيود مكافئة لمحرّك القيود."""
    c = {}
    for attr, kind in RL_RULES:
        v = prop(el, attr)
        if v is None:
            continue
        target = "parent" if str(v) == "true" else v.split("/")[-1]
        if kind == "center":
            c.update(ss="parent", ee="parent", tt="parent", bb="parent")
        elif kind == "center_h":
            c.update(ss="parent", ee="parent")
        elif kind == "center_v":
            c.update(tt="parent", bb="parent")
        elif kind == "top":
            c["tt"] = "parent"
        elif kind == "bottom":
            c["bb"] = "parent"
        elif kind in ("left", "start"):
            c["ss"] = "parent"
        elif kind in ("right", "end"):
            c["ee"] = "parent"
        elif kind == "below":
            c["tb"] = target
        elif kind == "above":
            c["bt"] = target
        elif kind == "to_end_of":
            c["se"] = target
        elif kind == "to_start_of":
            c["es"] = target
        elif kind == "align_top":
            c["tt"] = target
        elif kind == "align_bottom":
            c["bb"] = target
        elif kind == "align_start":
            c["ss"] = target
        elif kind == "align_end":
            c["ee"] = target
    return c


def node(el):
    tag = el.tag if isinstance(el.tag, str) else "merge"
    short = tag.split(".")[-1]
    n = {"t": short}
    if "." in tag and not tag.startswith("android.") and not tag.startswith("androidx."):
        n["cls"] = tag

    def put(k, v):
        if v not in (None, ""):
            n[k] = v

    put("id", (prop(el, "id") or "").replace("@+id/", "").replace("@id/", "") or None)
    put("w", dim(prop(el, "layout_width")))
    put("h", dim(prop(el, "layout_height")))
    put("ratio", prop(el, "layout_constraintDimensionRatio"))
    for a, k in (("layout_marginStart", "ms"), ("layout_marginEnd", "me"),
                 ("layout_marginTop", "mt"), ("layout_marginBottom", "mb"),
                 ("layout_marginLeft", "ml"), ("layout_marginRight", "mr"),
                 ("layout_marginHorizontal", "mh"), ("layout_marginVertical", "mv"),
                 ("layout_margin", "m")):
        put(k, dim(prop(el, a)))
    for a, k in (("paddingLeft", "pl"), ("paddingTop", "pt"), ("paddingRight", "pr"),
                 ("paddingBottom", "pb"), ("paddingStart", "ps"), ("paddingEnd", "pe"),
                 ("paddingHorizontal", "ph"), ("paddingVertical", "pv"), ("padding", "p")):
        put(k, dim(prop(el, a)))
    put("text", text(prop(el, "text")))
    put("hint", text(prop(el, "hint")))
    put("size", dim(prop(el, "textSize")))
    put("color", color(prop(el, "textColor")))
    put("bold", "bold" in (prop(el, "textStyle") or ""))
    put("gravity", prop(el, "gravity"))
    put("lgravity", prop(el, "layout_gravity"))
    put("orient", prop(el, "orientation"))
    put("weight", prop(el, "layout_weight"))
    put("vis", prop(el, "visibility"))
    # Guideline / Barrier / chain
    gv = prop(el, "layout_constraintGuide_percent")
    if gv:
        n["guide"] = {"kind": "percent", "v": float(gv)}
    for a, k in (("layout_constraintGuide_begin", "begin"), ("layout_constraintGuide_end", "end")):
        v = prop(el, a)
        if v:
            n["guide"] = {"kind": k, "v": float(dim(v) or 0)}
    bd = prop(el, "barrierDirection")
    refs = prop(el, "constraint_referenced_ids")
    if bd and refs:
        n["barrier"] = {"dir": bd, "refs": refs.split(",")}
    # Group: وضوحه ينسحب على العناصر المشار إليها (Visibility.setVisibilityForReferencedIds)
    if short == "Group" and refs:
        n["group"] = refs.split(",")
    ch = prop(el, "layout_constraintHorizontal_chainStyle")
    if ch:
        n["chain"] = ch
    vch = prop(el, "layout_constraintVertical_chainStyle")
    if vch:
        n["vchain"] = vch
    put("wp", prop(el, "layout_constraintWidth_percent"))
    put("hp", prop(el, "layout_constraintHeight_percent"))
    put("maxw", dim(prop(el, "layout_constraintWidth_max")))
    put("maxh", dim(prop(el, "layout_constraintHeight_max")))
    put("lines", prop(el, "maxLines"))
    put("minw", dim(prop(el, "minWidth")))
    put("minh", dim(prop(el, "minHeight")))

    bg = prop(el, "background")
    if bg:
        n["bg"] = background_of(bg)

    # SVGAImageView: app:source + loopCount/autoPlay (مشغّل SVGA 2.x الأصلي)
    svga_src = prop(el, "source")
    if svga_src and svga_src.lower().endswith(".svga"):
        n["svga"] = {
            "src": "assets/svga/" + svga_src.lstrip("/"),
            "loop": int(prop(el, "loopCount") or 0),
            "auto": prop(el, "autoPlay") in ("true", "1"),
        }

    src = prop(el, "src") or prop(el, "srcCompat")
    if src:
        kind, name = ref(src)
        if kind in ("drawable", "mipmap"):
            xp = find_xml_drawable(name) if kind == "drawable" else None
            svg = vector_to_svg(xp) if xp else None
            if svg:
                n["svg"] = svg
            else:
                u = asset_url(name, kind)
                if u:
                    n["src"] = u
        else:
            n["src"] = src

    c = {}
    for a, k in (("layout_constraintTop_toTopOf", "tt"), ("layout_constraintTop_toBottomOf", "tb"),
                 ("layout_constraintBottom_toBottomOf", "bb"), ("layout_constraintBottom_toTopOf", "bt"),
                 ("layout_constraintStart_toStartOf", "ss"), ("layout_constraintStart_toEndOf", "se"),
                 ("layout_constraintEnd_toEndOf", "ee"), ("layout_constraintEnd_toStartOf", "es"),
                 ("layout_constraintLeft_toLeftOf", "ll"), ("layout_constraintLeft_toRightOf", "lr"),
                 ("layout_constraintRight_toRightOf", "rr"), ("layout_constraintRight_toLeftOf", "rl"),
                 ("layout_constraintHorizontal_bias", "hb"), ("layout_constraintVertical_bias", "vb")):
        v = prop(el, a)
        if v:
            c[k] = v.replace("@+id/", "").replace("@id/", "")
    # قواعد RelativeLayout تُكتب على الابن لا على الأب، فتُقرأ لكل عنصر
    for k, v in rl_constraints(el).items():
        c.setdefault(k, v)
    if c:
        n["c"] = c

    if short == "include":
        lay = prop(el, "layout")
        if lay:
            n["include"] = lay.replace("@layout/", "")
        return n

    kids = [node(ch) for ch in el if isinstance(ch.tag, str)]
    if kids:
        n["kids"] = kids
    return n


INCLUDE_DEPTH = 3


def inline_includes(n, depth=0):
    if depth > INCLUDE_DEPTH:
        return n
    if n.get("include"):
        name = n["include"]
        path = layout_path(name)
        if path:
            child = node(ET.parse(path).getroot())
            child["inlinedFrom"] = name
            # احتفظ بمعرّف include إن وُجد
            if n.get("id"):
                child["id"] = n["id"]
            return inline_includes(child, depth + 1)
        return n
    if n.get("kids"):
        n["kids"] = [inline_includes(k, depth + 1) for k in n["kids"]]
    return n


def main():
    os.makedirs(os.path.join(OUT, "layouts"), exist_ok=True)
    names = sorted({f[:-4] for d in layout_dirs() for f in os.listdir(d) if f.endswith(".xml")})
    index = []
    fails = []
    for i, name in enumerate(names):
        try:
            tree = inline_includes(node(ET.parse(layout_path(name)).getroot()))
        except Exception as e:
            fails.append(name)
            continue
        with open(os.path.join(OUT, "layouts", name + ".json"), "w") as f:
            json.dump(tree, f, ensure_ascii=False, separators=(",", ":"))
        index.append({"name": name})
        if i and i % 150 == 0:
            print(i, name, flush=True)
    with open(os.path.join(OUT, "index.json"), "w") as f:
        json.dump(index, f, ensure_ascii=False, indent=0)
    print("layouts:", len(index), "fails:", len(fails), "assets:", len(ASSET_MAP))
    if fails:
        print("failed:", fails[:10])


if __name__ == "__main__":
    main()

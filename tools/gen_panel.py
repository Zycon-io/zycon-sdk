#!/usr/bin/env python3
"""Generate the typed panel areas of BOTH SDKs from spec/panel-ops.json.

    python tools/gen_panel.py           # write the files
    python tools/gen_panel.py --check   # exit 1 if any file is stale

One table, two languages: the Python and JavaScript areas cannot drift
apart, and the coverage tests (each SDK against the real gateway) check
the table itself. Every operation becomes a function with its path
parameters as named arguments; options (body, query, raw...) pass through.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPEC = ROOT / "spec" / "panel-ops.json"
PY_DIR = ROOT / "python" / "src" / "zycon" / "panel" / "areas"
JS_DIR = ROOT / "javascript" / "src" / "panel" / "areas"
HEADER = "generated from spec/panel-ops.json by tools/gen_panel.py: do not edit"


def camel(name):
    head, *rest = name.split("_")
    return head + "".join(p.title() for p in rest)


def pascal(name):
    return "".join(p.title() for p in name.split("_"))


def params(path):
    return re.findall(r"{(\w+)}", path)


def areas(spec):
    return {a: ops for a, ops in spec.items() if not a.startswith("_")}


def py_area(area, ops):
    out = [f'"""{area}: {HEADER}."""', "from .._area import Area", "", "",
           f"class {pascal(area)}(Area):", f"    ROUTES = {{"]
    out += [f'        "{n}": ("{v[0]}", "{v[1]}"),' for n, v in ops.items()]
    out.append("    }")
    for name, (method, path, *flags) in ops.items():
        ps = params(path)
        raw = ", raw=True" if flags and flags[0].get("raw") else ""
        sig = ", ".join(["self", *ps, "**kw"])
        args = "{" + ", ".join(f'"{p}": {p}' for p in ps) + "}"
        out += ["", f"    def {name}({sig}):", f'        """{method} {path}"""',
                f'        return self._call("{method}", "{path}", {args}, kw{raw})']
    return "\n".join(out) + "\n"


def js_area(area, ops):
    out = [f"// {area}: {HEADER}.", 'import type { CallOptions, Id, PanelCall } from "../call.js";',
           "", f"export const {area.upper()}_ROUTES = {{"]
    out += [f'  {camel(n)}: ["{v[0]}", "{v[1]}"],' for n, v in ops.items()]
    out += ["} as const;", "", f"export function {camel(area)}(c: PanelCall) {{", "  return {"]
    for name, (method, path, *flags) in ops.items():
        ps = params(path)
        raw = ", true" if flags and flags[0].get("raw") else ""
        sig = ", ".join([f"{p}: Id" for p in ps] + ["opts?: CallOptions"])
        args = "{ " + ", ".join(ps) + " }" if ps else "{}"
        out += [f"    /** {method} {path} */",
                f'    {camel(name)}: ({sig}) => c("{method}", "{path}", {args}, opts{raw}),']
    out += ["  };", "}"]
    return "\n".join(out) + "\n"


def indexes(names):
    py = [f'"""Panel areas: {HEADER}."""']
    py += [f"from .{a} import {pascal(a)}" for a in names]
    py += ["", "AREAS = {"] + [f'    "{a}": {pascal(a)},' for a in names] + ["}"]
    js = [f"// Panel areas: {HEADER}.", 'import type { PanelCall } from "../call.js";']
    js += [f'import {{ {a.upper()}_ROUTES, {camel(a)} }} from "./{a}.js";' for a in names]
    js += ["", "export function buildAreas(c: PanelCall) {", "  return {"]
    js += [f"    {camel(a)}: {camel(a)}(c)," for a in names] + ["  };", "}", ""]
    js += ["export const ROUTES = {"] + [f"  {camel(a)}: {a.upper()}_ROUTES," for a in names]
    js += ["} as const;"]
    return "\n".join(py) + "\n", "\n".join(js) + "\n"


def files():
    spec = json.loads(SPEC.read_text(encoding="utf-8"))
    out = {}
    for area, ops in areas(spec).items():
        out[PY_DIR / f"{area}.py"] = py_area(area, ops)
        out[JS_DIR / f"{area}.ts"] = js_area(area, ops)
    py_index, js_index = indexes(list(areas(spec)))
    out[PY_DIR / "__init__.py"] = py_index
    out[JS_DIR / "index.ts"] = js_index
    return out


def main(argv):
    stale = []
    for path, text in files().items():
        if "--check" in argv:
            if not path.exists() or path.read_text(encoding="utf-8") != text:
                stale.append(str(path.relative_to(ROOT)))
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    if stale:
        print("stale generated files (run tools/gen_panel.py):\n  " + "\n  ".join(stale))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

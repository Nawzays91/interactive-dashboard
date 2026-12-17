"""Turn data/geo/peninsular-states.geojson into SVG paths for the dashboard map.

The GeoJSON is Natural Earth's 1:10m admin-1 states (public domain), filtered to
Peninsular Malaysia and simplified with mapshaper:
    npx mapshaper ne_10m_admin_1_states_provinces.geojson -filter "adm0_a3=='MYS' && !['Sabah','Sarawak','Labuan'].includes(name)" \
        -simplify 18% keep-shapes -filter-islands min-area=4km2 -o format=geojson precision=0.001 data/geo/peninsular-states.geojson

Writes data/geo/peninsular-paths.json, which scripts/build.py puts into index.html.
"""
import json
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
GEO = ROOT / "data" / "geo"
NAME = {"Pulau Pinang": "PENANG"}  # sheet spelling for each state, where it differs from upper-case


def rings(g):
    if g["type"] == "Polygon":
        yield from g["coordinates"]
    else:
        for poly in g["coordinates"]:
            yield from poly


def main():
    d = json.loads((GEO / "peninsular-states.geojson").read_text())
    pts = [p for f in d["features"] for r in rings(f["geometry"]) for p in r]
    lon0, lon1 = min(p[0] for p in pts), max(p[0] for p in pts)
    lat0, lat1 = min(p[1] for p in pts), max(p[1] for p in pts)
    k, scale = math.cos(math.radians((lat0 + lat1) / 2)), 100  # equirectangular, fine this close to the equator

    def proj(p):
        return (p[0] - lon0) * k * scale, (lat1 - p[1]) * scale

    states = []
    for f in d["features"]:
        name = f["properties"]["name"]
        path = ""
        for r in rings(f["geometry"]):
            path += "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in map(proj, r)) + "Z"
        big = [proj(p) for p in max(rings(f["geometry"]), key=len)]
        lx = (min(x for x, _ in big) + max(x for x, _ in big)) / 2
        ly = (min(y for _, y in big) + max(y for _, y in big)) / 2
        states.append({"key": NAME.get(name, name.upper()), "name": name, "d": path, "lx": round(lx, 1), "ly": round(ly, 1)})
    out = {"w": round((lon1 - lon0) * k * scale, 1), "h": round((lat1 - lat0) * scale, 1), "states": states}
    (GEO / "peninsular-paths.json").write_text(json.dumps(out, separators=(",", ":")))
    print(len(states), "states")


if __name__ == "__main__":
    main()

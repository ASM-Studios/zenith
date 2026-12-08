import csv
import json
import math
import sys

DECIMALS = 3
TOLERANCE_DEGREES = 0.01
MIN_RING_POINTS = 4


def distance_to_chord(point, start, end):
    (x, y), (x1, y1), (x2, y2) = point, start, end
    length = math.hypot(x2 - x1, y2 - y1)
    if length == 0:
        return math.hypot(x - x1, y - y1)
    return abs((y2 - y1) * (x - x1) - (x2 - x1) * (y - y1)) / length


def simplified(points):
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    spans = [(0, len(points) - 1)]
    while spans:
        first, last = spans.pop()
        farthest, distance = None, TOLERANCE_DEGREES
        for index in range(first + 1, last):
            candidate = distance_to_chord(points[index], points[first], points[last])
            if candidate > distance:
                farthest, distance = index, candidate
        if farthest is not None:
            keep[farthest] = True
            spans += [(first, farthest), (farthest, last)]
    return [point for point, kept in zip(points, keep) if kept]


def rounded(ring):
    points = []
    for longitude, latitude in ring:
        point = [round(longitude, DECIMALS), round(latitude, DECIMALS)]
        if not points or points[-1] != point:
            points.append(point)
    return points


def outline_ring(ring):
    smaller = rounded(simplified(ring))
    return smaller if len(smaller) >= MIN_RING_POINTS else rounded(ring)


def polygons_of(geometry):
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    return geometry["coordinates"]


def zones(collection):
    result = {}
    for feature in sorted(collection["features"], key=lambda f: (f["properties"]["country"], f["properties"]["code"])):
        code, country = feature["properties"]["code"], feature["properties"]["country"]
        polygons = [[outline_ring(ring) for ring in polygon] for polygon in polygons_of(feature["geometry"])]
        result.setdefault(country, {})[code] = [
            [ring for ring in polygon if len(ring) >= MIN_RING_POINTS]
            for polygon in polygons
            if len(polygon[0]) >= MIN_RING_POINTS
        ]
    return result


def aliases(rows):
    result = {}
    for row in sorted(rows, key=lambda r: (r["ALIAS_TYPE"], r["ALIAS_CODE"])):
        result.setdefault(row["ALIAS_TYPE"], {})[row["ALIAS_CODE"]] = row["CODE"]
    return result


def write(path, data):
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(data, handle, separators=(",", ":"))
        handle.write("\n")


def main(geocodes, alias_table, zones_target, aliases_target):
    with open(geocodes, encoding="utf-8") as handle:
        write(zones_target, zones(json.load(handle)))
    with open(alias_table, encoding="utf-8", newline="") as handle:
        write(aliases_target, aliases(csv.DictReader(handle)))


if __name__ == "__main__":
    main(*sys.argv[1:5])

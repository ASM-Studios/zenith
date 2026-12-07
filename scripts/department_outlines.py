import json
import sys

DECIMALS = 3


def rounded_ring(ring):
    points = []
    for longitude, latitude in ring:
        point = [round(longitude, DECIMALS), round(latitude, DECIMALS)]
        if not points or points[-1] != point:
            points.append(point)
    return points


def polygons_of(geometry):
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    return geometry["coordinates"]


def outlines(collection):
    result = {}
    for feature in sorted(collection["features"], key=lambda f: f["properties"]["code"]):
        polygons = [[rounded_ring(ring) for ring in polygon] for polygon in polygons_of(feature["geometry"])]
        result[feature["properties"]["code"]] = polygons
    return result


def main(source, target):
    with open(source, encoding="utf-8") as handle:
        collection = json.load(handle)
    with open(target, "w", encoding="utf-8") as handle:
        json.dump(outlines(collection), handle, separators=(",", ":"))
        handle.write("\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

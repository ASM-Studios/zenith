import argparse
import json
import math
from pathlib import Path

KM_PER_DEGREE = 6371 * math.pi / 180


def polygons_of(feature):
    geometry = feature["geometry"]
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    return geometry["coordinates"]


def bounds_of(rings):
    longitudes = [point[0] for ring in rings for point in ring]
    latitudes = [point[1] for ring in rings for point in ring]
    return min(latitudes), min(longitudes), max(latitudes), max(longitudes)


def with_bounds(polygons):
    return [(bounds_of(rings), rings) for rings in polygons]


def in_bounds(bounds, latitude, longitude, margin=0.0):
    south, west, north, east = bounds
    return south - margin <= latitude <= north + margin and west - margin <= longitude <= east + margin


def rings_contain(rings, latitude, longitude):
    inside = False
    for ring in rings:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            if (y1 > latitude) != (y2 > latitude) and longitude < (x2 - x1) * (latitude - y1) / (y2 - y1) + x1:
                inside = not inside
    return inside


def contains(polygons, latitude, longitude):
    return any(
        in_bounds(bounds, latitude, longitude) and rings_contain(rings, latitude, longitude)
        for bounds, rings in polygons
    )


def longitude_scale(latitude):
    return max(math.cos(math.radians(latitude)), 0.1)


def near(polygons, latitude, longitude, margin_km):
    scale = longitude_scale(latitude)
    margin_degrees = margin_km / KM_PER_DEGREE / scale
    for bounds, rings in polygons:
        if not in_bounds(bounds, latitude, longitude, margin_degrees):
            continue
        for ring in rings:
            for x, y in ring:
                if math.hypot((x - longitude) * scale, y - latitude) * KM_PER_DEGREE <= margin_km:
                    return True
    return False


def kept_cells(country, others, step, margin_km):
    south = min(bounds[0] for bounds, _ in country)
    west = min(bounds[1] for bounds, _ in country)
    north = max(bounds[2] for bounds, _ in country)
    east = max(bounds[3] for bounds, _ in country)
    pad = margin_km / KM_PER_DEGREE / longitude_scale(max(abs(south), abs(north)))
    rows = {}
    for row in range(math.floor((south - pad) / step), math.ceil((north + pad) / step)):
        for column in range(math.floor((west - pad) / step), math.ceil((east + pad) / step)):
            center = ((row + 0.5) * step, (column + 0.5) * step)
            if contains(country, *center) or (near(country, *center, margin_km) and not contains(others, *center)):
                rows.setdefault(row, []).append(column)
    return rows


def row_spans(columns):
    spans = []
    for column in columns:
        if spans and column == spans[-1][1] + 1:
            spans[-1][1] = column
        else:
            spans.append([column, column])
    return [tuple(span) for span in spans]


def stacked(rows, step):
    open_boxes = {}
    boxes = []
    for row in sorted(rows):
        reached = {}
        for span in row_spans(rows[row]):
            box = open_boxes.get(span)
            if box is None:
                box = {"south": row, "west": span[0], "north": row, "east": span[1]}
                boxes.append(box)
            box["north"] = row + 1
            reached[span] = box
        open_boxes = reached
    return [
        {
            "south": round(box["south"] * step, 4),
            "west": round(box["west"] * step, 4),
            "north": round(box["north"] * step, 4),
            "east": round((box["east"] + 1) * step, 4),
        }
        for box in boxes
    ]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("countries", type=Path, help="Natural Earth admin 0 countries GeoJSON")
    parser.add_argument("output", type=Path)
    parser.add_argument("codes", nargs="+", help="ISO 3166-1 alpha-2 codes")
    parser.add_argument("--step", type=float, default=0.25)
    parser.add_argument("--margin-km", type=float, default=30)
    arguments = parser.parse_args()

    features = json.loads(arguments.countries.read_text())["features"]
    by_code = {feature["properties"]["ISO_A2_EH"]: feature for feature in features}
    result = json.loads(arguments.output.read_text()) if arguments.output.exists() else {}
    for code in arguments.codes:
        country = with_bounds(polygons_of(by_code[code]))
        others = with_bounds(
            [polygon for other, feature in by_code.items() if other != code for polygon in polygons_of(feature)]
        )
        rows = kept_cells(country, others, arguments.step, arguments.margin_km)
        result[code] = stacked(rows, arguments.step)
    arguments.output.write_text(json.dumps(dict(sorted(result.items())), separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()

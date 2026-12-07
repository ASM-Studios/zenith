import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

USER_AGENT = "zenith-sky-catalog"
VIZIER_HOSTS = ["vizier.cds.unistra.fr", "vizier.cfa.harvard.edu"]
STICK_FIGURES_URL = (
    "https://raw.githubusercontent.com/dcf21/constellation-stick-figures/master/constellation_lines_iau.dat"
)
DATA_DIRECTORY = Path("packages/core/src/constellations/data")
STARS_PATH = DATA_DIRECTORY / "stars.json"
LINES_PATH = DATA_DIRECTORY / "constellation-lines.json"

CONSTELLATION_ABBREVIATIONS = {
    "Andromeda": "And", "Antlia": "Ant", "Apus": "Aps", "Aquarius": "Aqr", "Aquila": "Aql",
    "Ara": "Ara", "Aries": "Ari", "Auriga": "Aur", "Bootes": "Boo", "Caelum": "Cae",
    "Camelopardalis": "Cam", "Cancer": "Cnc", "CanesVenatici": "CVn", "CanisMajor": "CMa",
    "CanisMinor": "CMi", "Capricornus": "Cap", "Carina": "Car", "Cassiopeia": "Cas",
    "Centaurus": "Cen", "Cepheus": "Cep", "Cetus": "Cet", "Chamaeleon": "Cha", "Circinus": "Cir",
    "Columba": "Col", "ComaBerenices": "Com", "CoronaAustralis": "CrA", "CoronaBorealis": "CrB",
    "Corvus": "Crv", "Crater": "Crt", "Crux": "Cru", "Cygnus": "Cyg", "Delphinus": "Del",
    "Dorado": "Dor", "Draco": "Dra", "Equuleus": "Equ", "Eridanus": "Eri", "Fornax": "For",
    "Gemini": "Gem", "Grus": "Gru", "Hercules": "Her", "Horologium": "Hor", "Hydra": "Hya",
    "Hydrus": "Hyi", "Indus": "Ind", "Lacerta": "Lac", "Leo": "Leo", "LeoMinor": "LMi",
    "Lepus": "Lep", "Libra": "Lib", "Lupus": "Lup", "Lynx": "Lyn", "Lyra": "Lyr", "Mensa": "Men",
    "Microscopium": "Mic", "Monoceros": "Mon", "Musca": "Mus", "Norma": "Nor", "Octans": "Oct",
    "Ophiuchus": "Oph", "Orion": "Ori", "Pavo": "Pav", "Pegasus": "Peg", "Perseus": "Per",
    "Phoenix": "Phe", "Pictor": "Pic", "Pisces": "Psc", "PiscisAustrinus": "PsA", "Puppis": "Pup",
    "Pyxis": "Pyx", "Reticulum": "Ret", "Sagitta": "Sge", "Sagittarius": "Sgr", "Scorpius": "Sco",
    "Sculptor": "Scl", "Scutum": "Sct", "SerpensA": "Ser", "SerpensB": "Ser", "Sextans": "Sex",
    "Taurus": "Tau", "Telescopium": "Tel", "Triangulum": "Tri", "TriangulumAustrale": "TrA",
    "Tucana": "Tuc", "UrsaMajor": "UMa", "UrsaMinor": "UMi", "Vela": "Vel", "Virgo": "Vir",
    "Volans": "Vol", "Vulpecula": "Vul",
}


def fetch_text(url):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read().decode("utf-8", errors="replace")


def fetch_vizier_rows(source, columns):
    query = urllib.parse.urlencode(
        {"-source": source, "-out": ",".join(columns), "-out.max": "unlimited"}, safe="/,"
    )
    failures = []
    for host in VIZIER_HOSTS:
        try:
            text = fetch_text(f"https://{host}/viz-bin/asu-tsv?{query}")
        except OSError as error:
            failures.append(f"{host}: {error}")
            continue
        rows = parse_vizier_tsv(text, columns)
        if rows:
            return rows
        failures.append(f"{host}: no rows")
    raise RuntimeError(f"VizieR {source} unreachable: {failures}")


def parse_vizier_tsv(text, columns):
    rows = []
    header_seen = False
    separator_seen = False
    for line in text.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        fields = line.split("\t")
        if not header_seen:
            if fields != columns:
                return []
            header_seen = True
            continue
        if not separator_seen:
            if set(line.replace("\t", "")) == {"-"}:
                separator_seen = True
            continue
        if len(fields) == len(columns):
            rows.append(dict(zip(columns, (field.strip() for field in fields))))
    return rows


def sexagesimal_to_decimal(text):
    parts = text.split()
    if len(parts) != 3:
        return None
    sign = -1.0 if parts[0].startswith("-") else 1.0
    whole, minutes, seconds = abs(float(parts[0])), float(parts[1]), float(parts[2])
    return sign * (whole + minutes / 60 + seconds / 3600)


def build_stars():
    stars = {}
    for row in fetch_vizier_rows("V/50/catalog", ["HR", "RAJ2000", "DEJ2000", "Vmag"]):
        if not row["HR"] or not row["Vmag"]:
            continue
        right_ascension_hours = sexagesimal_to_decimal(row["RAJ2000"])
        declination_degrees = sexagesimal_to_decimal(row["DEJ2000"])
        if right_ascension_hours is None or declination_degrees is None:
            continue
        harvard_number = int(row["HR"])
        stars[harvard_number] = [
            harvard_number,
            round(right_ascension_hours * 15, 4),
            round(declination_degrees, 4),
            round(float(row["Vmag"]), 2),
        ]
    return [stars[harvard_number] for harvard_number in sorted(stars)]


def build_hipparcos_to_harvard():
    hipparcos_to_harvard = {}
    for row in fetch_vizier_rows("IV/27A/catalog", ["HR", "HIP"]):
        if row["HR"] and row["HIP"]:
            hipparcos_number = int(row["HIP"])
            harvard_number = int(row["HR"])
            current = hipparcos_to_harvard.get(hipparcos_number)
            if current is None or harvard_number < current:
                hipparcos_to_harvard[hipparcos_number] = harvard_number
    return hipparcos_to_harvard


def parse_stick_figures(text):
    polylines_by_name = {}
    current_name = None
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if stripped.startswith("*"):
            current_name = stripped[1:].strip()
            polylines_by_name.setdefault(current_name, [])
            continue
        if current_name is None:
            raise ValueError(f"polyline before any constellation: {stripped}")
        polylines_by_name[current_name].append([int(number) for number in re.findall(r"\d+", stripped)])
    return polylines_by_name


def build_constellation_lines(polylines_by_name, hipparcos_to_harvard, known_harvard_numbers):
    segments_by_abbreviation = {}
    dropped_pairs = []
    for name, polylines in polylines_by_name.items():
        abbreviation = CONSTELLATION_ABBREVIATIONS[name]
        segments = segments_by_abbreviation.setdefault(abbreviation, [])
        seen = {frozenset(segment) for segment in segments}
        for polyline in polylines:
            for start_hipparcos, end_hipparcos in zip(polyline, polyline[1:]):
                start_harvard = hipparcos_to_harvard.get(start_hipparcos)
                end_harvard = hipparcos_to_harvard.get(end_hipparcos)
                if start_harvard not in known_harvard_numbers or end_harvard not in known_harvard_numbers:
                    dropped_pairs.append((abbreviation, start_hipparcos, end_hipparcos))
                    continue
                key = frozenset((start_harvard, end_harvard))
                if start_harvard == end_harvard or key in seen:
                    continue
                seen.add(key)
                segments.append([start_harvard, end_harvard])
    return {abbreviation: segments_by_abbreviation[abbreviation] for abbreviation in sorted(segments_by_abbreviation)}, dropped_pairs


def write_compact_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, separators=(",", ":")) + "\n", encoding="utf-8")


def main():
    stars = build_stars()
    known_harvard_numbers = {star[0] for star in stars}
    hipparcos_to_harvard = build_hipparcos_to_harvard()
    polylines_by_name = parse_stick_figures(fetch_text(STICK_FIGURES_URL))
    constellation_lines, dropped_pairs = build_constellation_lines(
        polylines_by_name, hipparcos_to_harvard, known_harvard_numbers
    )
    write_compact_json(STARS_PATH, stars)
    write_compact_json(LINES_PATH, constellation_lines)
    print(f"stars kept: {len(stars)}")
    print(f"segments kept: {sum(len(segments) for segments in constellation_lines.values())}")
    print(f"segments dropped: {len(dropped_pairs)}")
    for abbreviation, start_hipparcos, end_hipparcos in dropped_pairs:
        print(f"  {abbreviation} HIP {start_hipparcos} - HIP {end_hipparcos}")
    print(f"constellations: {len(constellation_lines)}")


if __name__ == "__main__":
    main()

#!/bin/sh
# --- Topography (notes/topography.md): the ground of July 1863. The park's own
# GIS of the 1863 landscape (NPS IRMA Data Store, Curt Musselman, Gettysburg
# NMP, 1997-1999: woods and orchards, fences, single trees, streams, the
# railroad, the town's streets, earthworks; and the 1895 roads), each with its
# FGDC metadata; the park's reports on the 1863 landscape (Tilberg and Pfanz's
# Historical Base Map of 1958, the 2004 treatment philosophy, the cultural
# landscape inventories for the whole park, Little Round Top and Pickett's
# Charge); OpenStreetMap extracts from Overpass (queries/osm-*.overpassql); a
# USGS 3DEP bare-earth extract (to see how much of GLO-30 is canopy); the
# Copernicus GLO-30 tile into ../.terrain-cache/ (what tools/terrain.mjs and
# dem.mjs read).
# Skips files already present unless REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads
UA="battle-map-research/1.0"
topo_src() { # topo_src <file> <url>
  if [ -s "downloads/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 3 --retry-delay 20 -A "$UA" -o "downloads/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/$1"
}
# PDF to plain text beside it (same name, .txt), for grep and quoting.
topo_pdftext() { # topo_pdftext <file.pdf>
  [ -s "downloads/${1%.pdf}.txt" ] && [ -z "$REFETCH" ] && return 0
  pdftotext -layout "downloads/$1" "downloads/${1%.pdf}.txt"
}

# The 1863 landscape as vector data, from the park's GIS (IRMA Data Store,
# public domain as work of the US government). Each is a zipped shapefile in
# NAD27 longitude/latitude, digitized at 1:7,200 from the park's 1999 General
# Management Plan base sheets, onto which the park historians had compiled the
# 1863 ground from the Warren survey (1868-69) and early photographs. Unpacked
# into downloads/nps/<name>/. IRMA reference -> file id (shapefile, metadata):
#   1032539 cover63   woods and orchards of 1863          368007, 539677
#   1032546 fenall63  fences of 1863                      368014, 539684
#   1032570 tree63    single trees of 1863                368038, 539708
#   1032565 stream63  streams of 1863 (metadata says streets) 368033, 539703
#   1032567 street63  streets of the 1863 borough         368035, 539705
#   1032553 rail1863  the railroad of 1863                368021, 539691
#   1032563 stmpy63   stream polygons of 1863             368031, 539701
#   1032541 damageln  1863 fences destroyed (1), earthworks (2) 368009, 539679
#   1032542 damagept  1863 damage points                  368010, 539680
#   1032534 bldghist  historic buildings standing today   368002, 539672
#   1032557 road1895  roads of 1895 (the War Department's)  368025, 539695
#   1032571 veg1895   woods and orchards of 1895          368039, 539709
IRMA=https://irma.nps.gov/DataStore/DownloadFile
mkdir -p downloads/nps
for spec in cover63:368007:539677 fenall63:368014:539684 tree63:368038:539708 stream63:368033:539703 \
  street63:368035:539705 rail1863:368021:539691 stmpy63:368031:539701 damageln:368009:539679 \
  damagept:368010:539680 bldghist:368002:539672 road1895:368025:539695 veg1895:368039:539709; do
  name=${spec%%:*}; rest=${spec#*:}; zip=${rest%%:*}; meta=${rest#*:}
  topo_src "nps/$name.zip" "$IRMA/$zip"
  topo_src "nps/$name.xml" "$IRMA/$meta"
  if [ ! -d "downloads/nps/$name" ] || [ -n "$REFETCH" ]; then
    rm -rf "downloads/nps/$name"; mkdir -p "downloads/nps/$name"
    unzip -q -o "downloads/nps/$name.zip" -d "downloads/nps/$name"
  fi
done

# The park's reports on the 1863 landscape (IRMA), with plain text for grep:
# Tilberg and Pfanz, Historical Base Map (1958): the corrected Warren map's
# notes, grid by grid, with the kinds of fences and the walls used for
# defence; Campbell, The 1863 Landscape: Treatment Philosophy (2004); the
# Gettysburg Landscape CLI (2025), Little Round Top CLI (2020, rev.), and the
# Pickett's Charge CLI (npshistory.com copy).
topo_src topo-nps-tilberg-pfanz-1958-base-map.pdf "$IRMA/472812"
topo_src topo-nps-campbell-2004-1863-landscape.pdf "$IRMA/472822"
topo_src topo-nps-cli-gettysburg-landscape-2025.pdf "$IRMA/733629"
topo_src topo-nps-cli-little-round-top-2020.pdf "$IRMA/740967"
topo_src topo-nps-cli-picketts-charge.pdf "https://www.npshistory.com/publications/gett/cli-picketts-charge-battlefield.pdf"
for f in topo-nps-tilberg-pfanz-1958-base-map topo-nps-campbell-2004-1863-landscape topo-nps-cli-gettysburg-landscape-2025 \
  topo-nps-cli-little-round-top-2020 topo-nps-cli-picketts-charge; do
  topo_pdftext "$f.pdf"
done

# OpenStreetMap extracts from Overpass, one per file in queries/osm-*.overpassql
# (bbox 39.76-39.87 N, 77.30-77.15 W), tried on three servers in turn, with
# backoff when all are busy.
for q in named water roads modern buildings landcover; do
  head -c 1 "downloads/osm-$q.json" 2>/dev/null | grep -q "{" && [ -z "$REFETCH" ] && continue
  wait=15
  for round in 1 2 3 4 5 6; do
    for ep in https://overpass-api.de/api/interpreter https://overpass.kumi.systems/api/interpreter https://overpass.private.coffee/api/interpreter; do
      curl -s -A "$UA" --data-urlencode "data@queries/osm-$q.overpassql" "$ep" -o "downloads/osm-$q.json" || true
      head -c 1 "downloads/osm-$q.json" 2>/dev/null | grep -q '{' && break 2
      rm -f "downloads/osm-$q.json"
    done
    sleep $wait; wait=$((wait * 2))
  done
  [ -f "downloads/osm-$q.json" ] || { echo "Overpass gave no answer for queries/osm-$q.overpassql" >&2; exit 1; }
  echo "downloads/osm-$q.json"
  sleep 5
done

# Wikipedia articles on single places (wikitext), 6 s apart.
for t in Rose_Woods Herbst_Woods Wheatfield_Road Gettysburg_Railroad; do
  if [ ! -s "downloads/topo-wp-en-$t.wikitext" ] || [ -n "$REFETCH" ]; then
    topo_src "topo-wp-en-$t.wikitext" "https://en.wikipedia.org/w/index.php?title=$t&action=raw"
    sleep 6
  fi
done

# USGS 3DEP bare earth (lidar; public domain) for the view +-25 %, about 10 m
# cells, from the 3DEP ImageServer: the server answers with the address of a
# GeoTIFF it has just made. dem.mjs --bare reads it.
if [ ! -s downloads/topo-3dep-bare-earth.tif ] || [ -n "$REFETCH" ]; then
  href=$(curl -fsS -A "$UA" "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-77.2861,39.7692,-77.1839,39.8638&bboxSR=4326&imageSR=4326&size=876,1050&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=json" \
    | python3 -I -c 'import sys, json; print(json.load(sys.stdin)["href"])')
  curl -fsS -A "$UA" -o downloads/topo-3dep-bare-earth.tif "$href"
  echo downloads/topo-3dep-bare-earth.tif
fi

# Copernicus GLO-30 tile N39 W078 (the whole view and its margin), fetched the
# way tools/terrain.mjs fetches it.
mkdir -p ../.terrain-cache
for t in N39_00_W078; do
  name="Copernicus_DSM_COG_10_${t}_00_DEM"
  if [ ! -s "../.terrain-cache/$name.tif" ] || [ -n "$REFETCH" ]; then
    curl -fsSL -A "$UA" -o "../.terrain-cache/$name.tif" "https://copernicus-dem-30m.s3.amazonaws.com/$name/$name.tif" || { echo "fetch failed: $name" >&2; exit 1; }
    echo ".terrain-cache/$name.tif"
  fi
done

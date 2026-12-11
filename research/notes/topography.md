# The ground of Gettysburg, 1–3 July 1863

What the ground was like in July 1863, for drawing `terrain` in `battle.yaml`:
the frame, the hills and ridges with their heights, the roads, streams and
railroad, the woods, crops, fences and walls, the town, the modern works to
leave out of the relief, and the proposed relief and ground. Every coordinate
is `[lon, lat]` (WGS 84). Claims from the time or from the park's study of the
1863 landscape are **[attested: …]**; what is measured today or reasoned
from today's ground is **[modern: …]**; **sure**, **fair** and **guess** say
how far to trust a place.

The forces, people and timing are in the other notes of this folder; this
note only places things.

## Files

| File | What it is |
|---|---|
| `fetch.d/topography.sh` | Fetches everything below into `downloads/` (git-ignored) and the GLO-30 tile into `.terrain-cache/`. |
| `downloads/nps/<layer>/` | The park's GIS of the 1863 landscape (IRMA Data Store): `cover63` woods and orchards, `fenall63` fences, `tree63` single trees, `stream63` streams, `street63` the borough's streets, `rail1863` the railroad, `stmpy63` stream areas, `damageln`/`damagept` fences torn down and earthworks, `bldghist` historic buildings standing today, `road1895`/`veg1895` the 1895 roads and woods; each with its FGDC metadata (`<layer>.xml`). |
| `nps1863.mjs` → `notes/nps-1863.geojson` | Fits the park's layers (NAD27) to today's map and writes them as GeoJSON, clipped to the view ± 25 %. |
| `queries/osm-*.overpassql` | OpenStreetMap queries (bbox 39.76–39.87 N, 77.30–77.15 W): named places, water, roads and railways, modern works, buildings, land cover. |
| `osm-features.mjs` → `notes/osm-features.geojson` | Today's roads that follow 1863 roads, streams, railroad and cuts, hills, the 1863 buildings, today's woods, and the modern works to leave out, each with its OSM ids. |
| `dem.mjs` | Samples GLO-30 (`at`, `top`, `low`, `line`); `--bare` samples the USGS 3DEP bare-earth extract instead. |
| `downloads/topo-3dep-bare-earth.tif` | USGS 3DEP bare earth (lidar, trees and buildings removed), about 10 m cells, for the view ± 25 %. |
| `downloads/topo-nps-*.pdf` (and `.txt`) | Tilberg and Pfanz, *Historical Base Map* (1958); Campbell, *The 1863 Landscape: Treatment Philosophy* (2004); the cultural landscape inventories (CLI) for the park (2025), Little Round Top (2020 rev.) and Pickett's Charge. |
| `downloads/topo-wp-en-*.wikitext` | Wikipedia: Rose Woods, Herbst Woods, Wheatfield Road, Gettysburg Railroad. |

To rebuild: `sh research/fetch.sh`, then
`node research/nps1863.mjs geojson > research/notes/nps-1863.geojson` and
`node research/osm-features.mjs > research/notes/osm-features.geojson`.
`node research/nps1863.mjs` prints the fit and its residuals.

## Sources

### The 1863 landscape as vector data (used)

The park's own GIS of the battle-era landscape, made by Curt Musselman
(historian and GIS specialist, Gettysburg NMP) for the 1999 General
Management Plan, published on the NPS IRMA Data Store (references 1032534–
1032574). Its metadata: "1863 ground condition taken from terrestrial photos
and the 1868-1869 Warren maps"; "the features were compiled by GNMP
historians onto GNMP GMP Base maps", digitized at 1:7,200, "Recommended for
use at 1:12000 and smaller scales", NAD27 longitude/latitude **[attested:
FGDC metadata, `downloads/nps/cover63.xml`, `fenall63.xml`]**. Work of the US
government: public domain; the metadata's disclaimer asks only that the data
be taken from the NPS server (the fetch does).

What is in it, inside the view ± 25 %:

| Layer | 1863? | Records | Kinds |
|---|---|---|---|
| `cover63` | yes | 411 polygons | 212 woods (794 ha in the view), 137 orchards (140 ha), 62 "other" (70 ha) |
| `fenall63` | yes | 2,088 lines | fences, all from the "Small Warren" map except 51 "GMP Compilation"; **no fence type** |
| `tree63` | yes | 1,053 points | single trees outside the woods ("not all trees are included") |
| `stream63` | yes | 265 lines | streams (the metadata's abstract wrongly says streets) |
| `stmpy63` | yes | 4 polygons | wide stream beds |
| `street63` | yes | 70 lines | streets of the 1863 borough (both edges of each street) |
| `rail1863` | yes | 2 lines | the Gettysburg Railroad east of the depot |
| `damageln` | 1863 | 191 + 38 lines | type 1 fences torn down in the battle, type 2 earthworks |
| `damagept` | 1863 | 11 points | damage points |
| `bldghist` | today | 82 points | historic buildings still standing, named |
| `road1895` | 1895 | 401 lines | roads and lanes of 1895 (includes the new park avenues) |

Not in it: the roads of 1863 as such (road1895 and the fence pairs that line
them stand in), the buildings that stood in 1863 but are gone (Bliss, Wentz,
Rogers, McPherson house; only standing buildings are in `bldghist`), crops,
and fence types. "There is no data between East Cavalry Field and the main
Battle Field" **[attested: cover63.xml]**; in the view the layers cover
everything west of about 77.200 W (the strip east of it, along US 15, has
none).

**The fit to today's map** (`nps1863.mjs`): an affine fit (least squares)
from the layers' NAD27 lon/lat to WGS 84 on 30 control points: the park's
historic buildings (`bldghist`) paired with the same building's outline in
OpenStreetMap (14 named pairs such as Leister house = way 710678007, Klingel
house = way 451797629, McPherson barn = way 711545174; 16 more paired with
the nearest OSM building within 12 m after the mean shift). Shift at the
centre: 41 m east, 18 m north (NAD27 to WGS 84 plus the digitizing). **RMS
residual 3.7 m**; the worst are Slyder house (22 m) and Wills barn (19 m).
Independent checks after the fit: the 1863 railroad lies a median 11 m from
today's track, the borough's street edges a median 15 m from today's street
centre lines (they are edges, 5–10 m off the centre), with no systematic
offset (mean 6 m east, 2 m south). **Sure** to about 10–15 m.

So no scanned map needed fitting: the Warren survey (1868–69, 1:2,400,
contours every 4 ft; National Archives; reduced for the 1876 War Department
map with Bachelder's troop positions) **is** the source of these layers, as
corrected by the park historians **[attested: Tilberg and Pfanz 1958,
"Sources" 1–3]**. The Library of Congress copies of the Warren and Bachelder
maps refuse automated requests; the Bachelder sheets another agent fetched
(`downloads/bachelder-map-*.jpg`) can be fitted later the same way if troop
positions need them.

### Reports on the 1863 landscape (used)

- Tilberg and Pfanz, *Historical Base Map* (NPS, 23 June 1958): the
  corrected Warren map's notes grid square by grid square: which walls were
  breastworks, which buildings stood, which Warren features postdate the
  battle (the Katalysine Springs hotel and its horse railway 1868–69, the
  fair grounds 1867, the Orphans' Home 1867, the Timber buildings). It also
  says the Warren map used one symbol for worm fence and for stone wall with
  rider fence.
- Campbell, *The 1863 Landscape: Treatment Philosophy* (NPS, 2004): roads,
  fences by type, woodlots (Herbst, Rose, Culp), orchards (Sherfy), fields,
  thickets, with quotations from the participants.
- Cultural landscape inventories: Gettysburg landscape (2025, crop mix of
  1863), Little Round Top (2020 rev.: the west face logged before the
  battle; Plum Run's thickets and wet ground), Pickett's Charge (field by
  field: which were corn, meadow, orchard).
- Official Records, vol. 27 (fetched by the forces agent, `or-27-*.txt`).

### Not used, and why

- NPS vegetation map (2233298) and the 1997 "vege1997": today's vegetation.
- The 1927 layers (fen1927, vege1927, …): after the War Department's changes.
- American Battlefield Trust maps: images, not data; their ground follows the
  same Warren and park sources.
- Anne Knowles's Gettysburg GIS (Middlebury, Smithsonian): not published as
  open data.

## 1. The view

**Centre [-77.2355, 39.8165], size [7.0, 8.4] km** (west 77.2764, east
77.1946, south 39.7787, north 39.8543; kx = 85,640 m and ky = 111,030 m per
degree at 39.8° N).

| Edge | What it takes in |
|---|---|
| North (39.8543) | Oak Hill (39.8495) with 0.5 km to spare; Barlow's Knoll (39.8456); the Mummasburg and Carlisle roads north of town |
| West (77.2764) | Herr Ridge crest (77.2695 at the pike, Herr Tavern 77.2637) with 0.7 km to spare |
| East (77.1946) | Wolf's Hill (77.2041) and Benner's Hill (77.2140) with 0.9 km to spare; US 15 runs just inside the edge |
| South (39.7787) | Big Round Top (39.7863) with 0.8 km to spare; Bushman's Hill, the south cavalry field (Farnsworth, 39.780) on the edge |

The field is taller than wide (6.2 × 7.9 km for the places asked for). The
other battle sites open on landscape views (Cannae 11 × 8.5, Waterloo 10.4 ×
8.6); a landscape view would widen this to about 10 × 8.4 km with Marsh
Creek to the west and US 15 to the east as empty margin.

**East Cavalry Field: leave it out.** The Rummel farm and Cress Ridge (77.170,
39.833) are 5.6 km east of the centre: a view taking them in needs about 12 ×
8.6 km centred at [-77.223, 39.8165], half of it ground the battle of 1–3 July
did not use, and the park's 1863 layers have nothing between the main field
and East Cavalry Field (above), so that strip (Brinkerhoff's Ridge, the
Hanover Road) would be guessed. The cavalry fight of 3 July can be a moment
whose marker sits on the view's east edge, or a battle of its own.

## 2. Ridges and hills

Heights from `dem.mjs top` (highest cell within the radius) on GLO-30 and on
3DEP bare earth. GLO-30 reads 2 m above bare earth in today's woods (median
over 1,055 points in OSM woods; −0.1 m in the open) **[modern: dem.mjs]**: the
Copernicus surface is close enough to the ground here, and smoothing takes
the rest. The 1863 names are those of the Official Records, Warren and
Bachelder, as the park uses them **[attested: Tilberg and Pfanz 1958; NPS
CLIs]**.

| 1863 name (today's, if different) | Top (bare earth) | GLO-30 | Bare | What it is |
|---|---|---|---|---|
| Oak Hill | [-77.2432, 39.8495] | 208 m | 197 m | The north end of Seminary/Oak Ridge; Rodes' guns on 1 July; open in 1863 (woods 3 lies 300 m north) |
| Oak Ridge | [-77.2427, 39.8475] | 187 m | 185 m | The ridge running south from Oak Hill to the railroad cut |
| Blocher's Knoll (Barlow's Knoll) | [-77.2264, 39.8456] | 161 m | 161 m | A low knoll 20 m above Rock Creek, north of town by the Harrisburg Road |
| Herr Ridge | [-77.2695, 39.8362] | 192 m | 188 m | West of Willoughby Run; Herr Tavern on the pike at its east foot |
| McPherson's Ridge, west crest | [-77.2531, 39.8358] | 176 m | 172 m | Herbst's woods across it south of the pike; swells 5–12 m above Willoughby Run (157 m at the pike) |
| McPherson's Ridge, east crest | [-77.2484, 39.8375] | 176 m | 177 m | McPherson's barn on it |
| Seminary Ridge at the Seminary | [-77.2439, 39.8294] | 183 m | 175 m | The Lutheran Seminary's Old Dorm; Lee's headquarters by the pike |
| Seminary Ridge at Spangler's woods | [-77.2471, 39.8190] | 182 m | 175 m | The Confederate line of 2–3 July |
| Warfield Ridge | [-77.2543, 39.7884] | 188 m | 179 m | Seminary Ridge's south continuation, west of the Emmitsburg Road |
| Cemetery Hill | [-77.2289, 39.8219] | 189 m | 188 m | Evergreen Cemetery and its gatehouse (1855); the Union centre |
| East Cemetery Hill | [-77.2290, 39.8218] | 187 m | 188 m | Its east shoulder, over the Baltimore Pike |
| Cemetery Ridge at the Angle | [-77.2347, 39.8144] | 186 m | 185 m | A broad swell only 10–13 m above the ground the charge crossed (172 m at Seminary Ridge's foot, 181 m at the wall, profile below) |
| Cemetery Ridge, south | [-77.2317, 39.8019] | 185 m | 182 m | George Weikert's; falls to Plum Run west and the Taneytown Road east |
| Culp's Hill | [-77.2205, 39.8203] | 196 m | 192 m | Wooded and rocky; the Union right |
| Culp's Hill, lower (south) crest | [-77.2184, 39.8167] | 165 m | 165 m | Spangler's Spring and meadow below it |
| McKnight's Hill (Stevens' Knoll) | [-77.2247, 39.8192] | 178 m | 177 m | Between Cemetery and Culp's Hills |
| Wolf's Hill | [-77.2041, 39.8179] | 198 m | 197 m | Wooded, east of Rock Creek |
| Benner's Hill | [-77.2140, 39.8262] | 178 m | 176 m | Open; Latimer's guns on 2 July |
| Powers Hill | [-77.2196, 39.8061] | 176 m | 177 m | By the Baltimore Pike; Union artillery and Slocum's headquarters |
| Little Round Top | [-77.2367, 39.7921] | 207 m | 202 m | West face open and rocky, logged before the battle; 47 m above Devil's Den over 530 m (profile: 155 → 200 m) |
| Big Round Top | [-77.2392, 39.7863] | 241 m | 238 m | The highest ground; wooded |
| Houck's Ridge | [-77.2420, 39.7936] | 170 m | 167 m | Devil's Den at its south end |
| Stony Hill | [-77.2453, 39.7990] | 172 m | 169 m | Wooded knoll west of the Wheatfield |
| Bushman's Hill | [-77.2466, 39.7833] | 176 m | 174 m | Wooded, south-west of Big Round Top |
| The Peach Orchard | [-77.2494, 39.8013] | 179 m | 180 m | The rise at the Emmitsburg and Wheatfield roads |

Low ground: Rock Creek 137 m by Spangler's Spring [-77.2140, 39.8124]; Plum
Run 155 m at the Wheatfield Road [-77.2387, 39.7947]; Willoughby Run 153 m at
the Fairfield Road [-77.2581, 39.8278]. The whole view spans about 137–241 m.

Profiles **[modern: dem.mjs line, bare earth]**: along the line of Pickett's
Charge from Seminary Ridge [-77.2500, 39.8150] to the wall [-77.2360,
39.8130]: 172.6, 168 (the swale), 170–174 over the Emmitsburg Road swell,
175.5, 181.2 m. Along the Chambersburg Pike from Herr Ridge to the Seminary:
186, 178 (the slope), 164–157 (Willoughby Run), 168 (McPherson's west crest),
164, 171 (east crest), 166, 170, 167 m.

## 3. Roads of 1863

Ten roads met at the Diamond, three of them macadamized turnpikes, "always
enclosed on both sides by fencing" **[attested: Campbell 2004, pp. 15–16]**.
Today's roads that keep their line (`osm-features.geojson`, kind
`road-1863`; `on_1895_road` = share of the road in the view within 20 m of a
road of the park's 1895 survey or a street of 1863, a weak test because the
1895 layer covers only the park):

| 1863 road | Today | OSM ways | on 1895 road | Note |
|---|---|---|---|---|
| Chambersburg Pike (turnpike) | US 30 west, Chambersburg St | 7 | 0.47 | **sure**; fences both sides (photo, Campbell fig. 2-2) |
| Fairfield or Hagerstown Road | PA 116 west, W. Middle St | 10 | 0.45 | **sure** |
| Mummasburg Road | Mummasburg Rd | 4 | 0.65 | **sure** |
| Carlisle Road | PA 34 Biglerville Rd, Carlisle St | 10 | 0.70 | **sure** |
| Harrisburg (Heidlersburg) Road | Old Harrisburg Rd, US 15 Bus. | 16 | 0.31 | **fair** north of the Almshouse |
| York Pike (turnpike) | US 30 east, York St | 30 | 0.12 | **fair**: widened, outside the 1895 layer |
| Hanover Road | PA 116 east, Hanover St | 7 | 0.20 | **fair** |
| Baltimore Pike (turnpike) | PA 97, Baltimore St | 37 | 0.54 | **sure** in town and over Cemetery Hill; **fair** south of Powers Hill (straightened) |
| Taneytown Road | PA 134, S. Washington St | 17 | 0.83 | **sure** |
| Emmitsburg Road | US 15 Bus., Steinwehr Ave at the town end | 20 | 0.89 | **sure**; post and rail fences both sides (below) |
| Wheatfield Road | Wheatfield Rd | 3 | 1.00 | **sure**: "established around 1829" **[attested: LRT CLI 2020, p. 33]** |
| Millerstown Road | Millerstown Rd | 2 | 1.00 | **sure** |
| Granite Schoolhouse Lane | Granite Schoolhouse Ln | 2 | 0.88 | **sure** |
| McAllister's Mill road | McCallister Mill Rd | 1 | 0.66 | **fair**; the mill is gone **[attested: Tilberg and Pfanz, 3K]** |
| Herr's Ridge road, Black Horse Tavern road, Old Mill road, Low Dutch road, Hunterstown road | same names | 3–5 each | 0–0.35 | **fair** (country roads; outside or on the edge of the 1895 layer) |
| Long Lane | none: S. Russell's field's fence-enclosed lane from town to the Bliss farm **[attested: Pickett's Charge CLI]** | – | – | draw from the 1863 fence pairs (`fenall63`) |
| Farm lanes (Rose, Bushman, Slyder, Codori) | partly | – | 0.14–0.15 | the 1863 fence pairs are the better guide |

Not 1863: the park avenues (Confederate, Hancock, Sedgwick, Sykes, Warren
and the rest, 1880s–1930s; kind `road-later`), Steinwehr Avenue south of
the Emmitsburg Road's old line, the US 15 bypass. The Emmitsburg Road
entered town by today's Steinwehr Avenue to Baltimore Street.

## 4. Streams, the railroad and its cuts

Streams (OSM ways in `osm-features.geojson`; the 1863 courses in
`nps-1863.geojson`, kind `stream`): **Willoughby Run** (between Herr and
McPherson's ridges), **Stevens Run** (through the west of town and Long
Lane's fields), **Rock Creek** (east of town, under Culp's Hill and Wolf's
Hill; McAllister's mill dams raised it for half a mile upstream in 1863
**[attested: Tilberg and Pfanz, 3J]**), **Plum Run** ("headwaters on the
Codori farm", south past the Trostle farm to the Valley of Death and Big
Round Top; its "bogs or swamps" and thickets slowed troops **[attested: LRT
CLI 2020, p. 48]**), **Rose Run** (with sunken banks by the Wheatfield's
south-west corner **[attested: Campbell 2004]**), **Spangler Spring Run**,
**Pitzer Run**, **Guinn Run**, **Winebrenner Run**, **Jones Bridge Run**,
**Blocher's Run**, **Benner Run**, **White Run**; **Marsh Creek** lies west
of the view.

Railroad **[attested: Campbell 2004, p. 15 and fig. 2-1; rail1863]**:

- The Gettysburg (Hanover and Gettysburg) Railroad reached the town in 1858;
  its depot is on Carlisle Street ([-77.2308, 39.8320], way 453171438). East
  of the depot it is today's CSX line (way 391694055), on an embankment over
  Rock Creek's flat.
- West of town the bed of the unfinished "Tapeworm" line was graded but had
  no track; "as evident here, was being used as a wagon road"; it was the
  scene of the fight of 1 July. Today's CSX line (1884) runs on it (ways
  1078695840, 1078695841). The three cuts, deepest first, as 3DEP reads them
  today **[modern: dem.mjs --bare across the line]**: through Seminary
  Ridge [-77.2451, 39.8359], 5–7 m; through McPherson's east crest (the cut
  of the 1 July fight, OSM node 6689858736) [-77.2482, 39.8377], about 5 m;
  through the west crest [-77.2510, 39.8390], about 2 m. West of Willoughby
  Run the bed is on a fill 3–4 m high ("railroad fill shown on Cope, Warren
  and Bachelder maps" **[attested: Tilberg and Pfanz, 10D]**). How much the
  1884 line deepened the cuts is not known: **fair**.
- Later lines to leave out: the Round Top Branch (1884, abandoned; ways
  96575925, 1117498844–7) on banks and in cuts across Cemetery Ridge and
  Plum Run, and the Gettysburg and Northern line north from the cut (1884).

## 5. Woods of 1863

From `cover63` (record numbers; areas on today's map). 794 ha of woods in the
view in 1863, 1,343 ha today (OSM natural=wood and landuse=forest); 584 ha
are woods in both, 210 ha were woods in 1863 and are open now, 759 ha are
woods now that were open **[modern: rasterized at 25 m]**. "Most of the
woodlots ... were carefully managed": open, without underbrush, of large
trees; the woodland along streams was not **[attested: Campbell 2004, pp.
43–44, 87]**.

| Woods (1863 name) | cover63 | Area | Where | 1863 | Today |
|---|---|---|---|---|---|
| Herbst's woods (McPherson's, Reynolds' woods) | 123 | 7.8 ha | [-77.2515, 39.8345], both McPherson's crests south of the pike | "an 18-acre rectangular shaped deciduous woodlot"; "thinly studded with trees of a large growth" **[attested: Campbell 2004, p. 43]** | woods (OSM way 804263102 is larger, running south to the Fairfield Road) |
| Culp's Hill woods | 151 | 43.3 ha | the whole hill | woods, rocky **[attested: Campbell 2004; OR]** | woods |
| Spangler's Spring woods (the lower hill and the meadow's edge) | 202 | 9.2 ha | [-77.2190, 39.8145] | woods | woods |
| Wolf's Hill woods | 158 (+214) | 52.6 (+24.9) ha | [-77.2089, 39.8174] | woods | woods, larger |
| Rose woods | 306, 298, 308 | 20.6 ha | round the Wheatfield's west, south and east sides and Houck's Ridge's west slope; 298 is Stony Hill | "approximately 51 acres, that wrapped around the west, south and east boundaries of the Wheatfield ... largely free of undergrowth, numerous rocks and boulders" **[attested: Campbell 2004, p. 45]** | woods |
| Big Round Top and Little Round Top's east slope | 314 | 107.4 ha | [-77.2383, 39.7873] | woods; "woodlot on east slope" (George Bushman) **[attested: LRT CLI 2020, p. 33]** | woods |
| Little Round Top's west face | 313 ("other") | 13.4 ha | [-77.2386, 39.7919] | open: "cleared lot on west slope" (Hanaway), "cleared by prior logging"; Brady's photograph of 15 July 1863 **[attested: LRT CLI 2020, pp. 21, 33]** | mostly open, rocks |
| Bushman's woods (Bushman's Hill) | 359 | 38.2 ha | [-77.2477, 39.7841] | woods | woods |
| Biesecker's woods | 295 | 12.3 ha | [-77.2569, 39.7943] | woods | woods |
| Pitzer's and Sherfy's woods (north end of Warfield Ridge) | 183 | 41.1 ha | [-77.2586, 39.8103] | woods; Confederate cover on 2–3 July **[attested: Pickett's Charge CLI, "S. Pitzer Woods"]** | woods; parts cut and replanted about 1904 |
| Spangler's and McMillan's woods (Seminary Ridge) | 396 | 15.2 ha | [-77.2491, 39.8169], a strip along the ridge's crest | woods; the north third (Horting's) cut later and regrown as cedar **[attested: Pickett's Charge CLI, "McMillan Woods"]** | woods |
| Shultz's woods (south of the Seminary) | 146 (+133) | 2.7 (+3.2) ha | [-77.2440, 39.8290] | woods | partly built over |
| Sheads' woods (Oak Ridge, north of the railroad cut) | 94 | 12.9 ha | [-77.2442, 39.8391] | woods | woods (OSM names it "McPherson Woods", which it is not) |
| Woods north of Oak Hill | 3 | 27.8 ha | [-77.2456, 39.8532] | woods | partly |
| Weikert's woods (east of Plum Run, south of the Trostle farm) | 261 | 18.4 ha | [-77.2322, 39.7999] | woods; the 1st Minnesota's and Caldwell's ground | woods |
| Ziegler's Grove | 198 | 1.1 ha | [-77.2341, 39.8155] | a grove, "a prominent feature of the battle area" **[attested: Tilberg and Pfanz, 6I]** | partly; the Cyclorama site beside it |
| The copse of trees | 217 | 0.1 ha | [-77.2359, 39.8124] | a small clump on the ridge, the aiming point of 3 July **[attested: Tilberg and Pfanz, 6J]**; younger and lower than the oaks there now | kept, fenced (way 794649329) |
| Powers Hill woods | 239 | 5.2 ha | [-77.2198, 39.8060] | woods | woods |
| Herr Ridge woods | 110 | 26.3 ha | [-77.2635, 39.8351] | woods, west slope | partly |

"Other" cover (62 polygons, 70 ha): the metadata names only woods and
orchards. Where they lie (the west face of Little Round Top, Devil's Den and
the Slaughter Pen, Plum Run below Trostle's, the Valley of Death, the crest
of Oak Hill) they match the thickets and rock the park's reports describe:
"thickets were usually located in areas where woodlots had been recently
harvested ... or where rock outcroppings ... encouraged shrubby growth"; "the
wooded area in the centre of the square was described by ... Wilcox as a
thicket" (Plum Run below the Trostle farm) **[attested: Campbell 2004, p.
87; Tilberg and Pfanz, 7K]**. Reading them as **thicket and rough ground**
is **fair**.

Where today differs most: woods have grown since along Rock Creek and its
side runs (east of town, round Benner's Hill's foot, between Culp's and
Wolf's Hill), east of Cemetery Hill, south of Big Round Top and on the
northern slope of Oak Hill; woods of 1863 now cleared lie north of the view's
north edge (77.211, 39.853), south-east of Big Round Top, and on Herr Ridge
and Wolf's Hill's east side **[modern: rasterized comparison]**. Draw the
1863 polygons, not OSM's.

## 6. Crops, July 1863

The pattern: small fields, mostly under 15 acres, each fenced; an average
farm had "15 acres of corn, 7 acres of oats, 5 acres of wheat, 1 acre of rye
... a small apple or peach orchard, and small tracts of grassland for hay and
pasture" **[attested: Gettysburg landscape CLI 2025, p. 25]**. Wheat was ripe
and being cut; corn was young; hay mostly made.

- **Wheat, ripe, standing:** on McPherson's Ridge north of the railroad cut,
  1 July: "The field was covered with wheat ... heads of rebels bobbing up
  and down on the north side of the wheat"; "lying ... in a wheatfield ready
  for harvest ... the zipping of their bullets cut the grain" (147th New
  York) **[attested: J. V. Pierce and J. Coey, quoted in Campbell 2004, p.
  31]**. North of town, Rodes' line on 1 July went "in places through
  full-grown wheat, in others over plowed ground, through orchards, gardens,
  over wood and stone fences" **[attested: OR 27/2, p. 596, 5th Alabama]**.
  The Bliss farm, 3 July: "the standing grain afforded considerable
  protection from view" (14th Connecticut's skirmishers) **[attested:
  Campbell 2004, p. 32]**.
- **The Wheatfield** (George Rose's farm, about 20 acres, between Stony Hill
  and Houck's Ridge, bounded north by the Wheatfield Road and on the other
  sides by Rose woods): Kershaw from the Rose house, 2 July: "a large
  wheat-field was seen. In rear of the wheat-field ... was the enemy's main
  line of battle, posted behind a stone wall" **[attested: OR 27/2, p.
  368]**. Standing wheat at the start of the fight, trampled flat by evening
  (**guess** for the trampling; the crop is sure).
- **Corn, young:** S. R. Russell's field on Stevens Run, Barrett's field and
  Jacob Culp's field on Seminary Ridge's east slope, Jacob Benner's field on
  the Emmitsburg Road: "Planted in corn at the time of the battle, the
  immature crop would not have interfered with troop movement" **[attested:
  Pickett's Charge CLI, fields]**. The National Cemetery's ground on
  Cemetery Hill "is reputed to have contained a cornfield" **[attested:
  Tilberg and Pfanz, 6H]**.
- **Meadow and garden:** the Rogers field on the Emmitsburg Road, "open and
  in garden and meadow" **[attested: Pickett's Charge CLI]**; the Bliss crop
  fields and meadows; the wet meadows along Plum Run north and south of the
  Wheatfield Road **[attested: LRT CLI 2020]**; Spangler's meadow below
  Culp's Hill (the lane to it **[attested: Campbell 2004, p. 23]**).
- **Pasture:** the fields at Little Round Top's west foot **[attested: LRT
  CLI 2020, citing CLR 2012 — for the commemorative era; for 1863 a
  **fair** reading]**.
- **Orchards:** 137 orchards (140 ha) in `cover63`, nearly one at every farm.
  Sherfy's Peach Orchard was two: south of the Wheatfield Road about 4 acres
  of mature trees ("the famous Peach Orchard"), north of it about 6 acres of
  three-year-old trees **[attested: Campbell 2004, p. 52]** (`cover63` 271,
  2.8 ha, and 259, 3.6 ha). Others: Bliss (192, 4.3 ha), Codori (409),
  McMillan, Rogers, Rose (301, 6.0 ha), Weikert, Trostle.
- **Not known field by field:** which field was oats, which hay. Oats and
  clover "offered no cover" **[attested: Campbell 2004, p. 29]**.

## 7. Fences and stone walls

`fenall63` draws every fence line of 1863 (6,600 vertices) but not its kind.
The Warren map had one symbol for worm fence and for stone wall with rider;
post and rail and dry stone wall had their own **[attested: Tilberg and Pfanz
1958, Sources 1]**. Kinds in use: Virginia worm (the commonest, about 5 ft,
seven rails), post and rail (five rails, about 5 ft), stone wall (3–4½ ft),
stone and rail, stone and rider, sawn board, plank **[attested: Campbell
2004, pp. 59–61]**.

Walls and fences that mattered, each from Tilberg and Pfanz's grid notes
(with the OR pages they cite):

- **The stone wall at the Angle** (Webb's brigade, 2–3 July): on the 1863
  fence layer it runs north along the ridge's west face from [-77.2363,
  39.8126] to the Angle at **[-77.2364, 39.8135]**, turns east to [-77.2356,
  39.8135] and north again to [-77.2355, 39.8144] towards the Bryan farm
  (Hays' wall, 7I/6I) **[attested: Tilberg and Pfanz 6I, 7I, OR 27/1 pp.
  416, 427–428; geometry from fenall63 via the fit]**. The OSM node "Bloody
  Angle" (6682212382) is 35 m south-west of the corner.
- **The Emmitsburg Road fences**: "lined on both sides with five-rail-high
  post and rail fences"; "a lane enclosed by two stout post and plank
  fences. This was a very great obstruction to us" (Shepard) **[attested:
  Campbell 2004, p. 7]**. The fence layer has fence within 14 m of the road
  for 81 % of both sides between 39.797 and 39.820 **[modern: fenall63 measured against the OSM road]**.
- Stone walls used as breastworks: east foot of Cemetery Hill (von Gilsa,
  "granite boulders ... now about three feet high", 5H); the foot of East
  Cemetery Hill (Ames, 5G); east of the Emmitsburg and Taneytown roads'
  junction (Smith, 6H); Oak Ridge's crest (Robinson, 1 July; 7C, 8C);
  north and south of the Mummasburg Road (7B); the Trostle farm (8L); either
  side of the Wheatfield Road at the Wheatfield (8M); Plum Run's east and
  west sides (7L, 7M; McCandless); Little Round Top's west slope (Weed, built
  the night of 2 July, 7M); Vincent's spur (7O); Devil's Den (Benning, 8N);
  Warfield Ridge and Biesecker's (Law, Robertson, 8O, 8P, 10L–11O);
  McDougall's second line on Culp's Hill (3I).
- Fences torn down during the battle: `damageln` type 1 (191 lines).

Draw: the Angle's walls, the Emmitsburg Road's fences, the walls listed above
as `wall` lines; the rest of `fenall63` as `hedge` lines (fences) where the
map has room, or not at all on a small screen (an open choice).

## 8. The town in 1863

A borough of about 2,400 (**[modern: census of 1860, 2,390]**; not in the
downloads), the county seat, ten roads meeting at the Diamond (today's
Lincoln Square, [-77.2311, 39.8309]) **[attested: Campbell 2004, p. 15]**.
The 1863 streets are in `street63` (both edges of each street), on today's
map within 15 m. The streets they match today: Chambersburg, York,
Baltimore, Carlisle, Washington, Stratton, Middle, High, Railroad, West,
Liberty, Franklin and Breckenridge streets, Hanover Street, and the alleys
between them; the built-up area ran about from Stratton Street to
Washington Street and from the depot (39.832) south to Breckenridge Street
(39.826), with houses strung out along Baltimore Street to the cemetery hill
and along the Chambersburg Pike to the west **[attested: street63 extent
-77.2399 to -77.2247, 39.8216 to 39.8401]**.

Buildings that stood: the courthouse (1859), Christ Lutheran, St. James
Lutheran (rebuilt since), Trinity Reformed, Presbyterian, St. Francis Xavier
and United Presbyterian churches (all hospitals), the High Street school, the
David Wills house, the depot, Pennsylvania College's Pennsylvania Hall (1837)
and the president's house (1860), the Seminary's Old Dorm (1832); not yet:
the Stevens Institute (1868), the Katalysine Springs hotel and its horse
railway (1868–69), the fair grounds (1867), the National Orphans' Home
(1867) **[attested: Tilberg and Pfanz, 5E–6G, 9E, 10D]**.

Blocks: draw each block between the 1863 streets as one `block` polygon
with the houses along its street fronts and gardens behind (OSM buildings
today stand on the old lots but the big ones are later, section 9). The
Diamond as the `square`. Churches as `church` points.

## 9. Modern works to leave out of the relief

All in `notes/osm-features.geojson` (kind `modern`, `modern-road`,
`modern-rail`) with their ids.

| Work | OSM | Note |
|---|---|---|
| Valley Quarries | way 433033354 | A pit of 38 ha at [-77.2124, 39.8006], south-east of Powers Hill by Rock Creek: the one large hole in the view |
| Quarry Pond | way 711545181 | A flooded quarry, 1.8 ha, at [-77.2419, 39.8376] just north of the railroad cut |
| US 15 bypass and ramps | 93 ways | Runs north–south 77.193–77.208 W inside the view's east edge, on banks and in cuttings past Wolf's Hill and Rock Creek |
| Round Top Branch (1884, abandoned) and the Gettysburg and Northern (1884) | 5 + 8 ways | Banks and cuts across Cemetery Ridge, Plum Run and Oak Ridge; small enough for the smoothing |
| Built-up, retail and industrial land | 32 ways | The outlet shops (77.201, 39.794), the plaza by US 15, the FCC site west of the Seminary, the industrial strip on the railroad |
| Big buildings over about 1,500 m² | 77 ways | College halls and stadium, schools (high school 1.9 ha, middle school 1.5 ha), supermarkets, the Visitor Center (2008) |
| Stadiums, sports grounds, golf | 6 ways | Musselman Stadium, the school district stadium, Meadow Brook golf course (south-east, mostly outside) |
| Ponds, basins, reservoirs | 103 ways | Farm ponds and storm basins, most under 1 ha; the larger ones by Willoughby Run (way 711545175, 0.8 ha) and Rock Creek |
| Wastewater plants | 2 ways | By Rock Creek north of the Hanover Road and north of town |
| The Cyclorama site and observation towers | ways 299890831, 711733739, 776492922, 711037074 | Towers are thin (no relief); the Cyclorama ground was regraded |

## 10. Proposed relief

```yaml
relief:
  base_smoothing_m: 60      # Gaussian sigma; keeps McPherson's two crests (300 m apart, 5–12 m) at about half, drops buildings and field banks
  exaggeration: 2           # 100 m of relief in the view; at 2 Cemetery Ridge's 10 m swell reads and the Round Tops do not look alpine
  contour_interval_m: 5     # 137–241 m: about 20 levels; 10 m would lose Cemetery and McPherson's ridges
  exclude: the works in 9 (the quarry and Quarry Pond above all; US 15; big buildings; ponds and basins)
  landforms:
    - { kind: valley, name: Railroad cut through Seminary Ridge, line: [[-77.2440, 39.8353], [-77.2462, 39.8366]], depth_m: 5, width_m: 25, estimate: true, why: "3DEP reads 5-7 m today; the 1884 line may have deepened it" }
    - { kind: valley, name: Railroad cut through McPherson's Ridge, line: [[-77.2476, 39.8373], [-77.2489, 39.8381]], depth_m: 4, width_m: 25, estimate: true }
    - { kind: valley, name: Railroad cut, west crest, line: [[-77.2500, 39.8386], [-77.2516, 39.8395]], depth_m: 2, width_m: 20, estimate: true }
    - { kind: bank, name: Railroad fill west of Willoughby Run, line: [[-77.2540, 39.8411], [-77.2575, 39.8431]], height_m: 3, width_m: 25, source: "Tilberg and Pfanz 10D", estimate: true }
```

GLO-30 is close to bare earth here (2 m in woods), so it needs no canopy
correction. With σ = 60 m the cuts (20–25 m wide) vanish, hence the
landforms; draw them also as `earthwork` lines. Culp's Hill's breastworks
(two feet today) are too small for the relief: features, not landforms.

## 11. Proposed ground

```yaml
ground:
  default: { kind: pasture, text: "Small fenced fields of corn, oats, wheat, hay and pasture, 5-15 acres each: open going, broken every 100-300 m by a worm or post and rail fence.",
             source: "Gettysburg landscape CLI 2025 (crop mix); fenall63", estimate: true, why: "Which field held which crop is known only for a few" }
  areas:
    - woods: every cover63 "woods" polygon in the view (212), named as in 5; text from Campbell (open, managed, large trees) — source NPS GIS cover63
    - heath (thicket and rock): every cover63 "other" polygon (62): Little Round Top's west face, Devil's Den, Plum Run's thickets, Oak Hill's crest — fair
    - gardens: every cover63 orchard (137), the Peach Orchard named (label "Peach Orchard", aliases ["Sherfy's peach orchard"]) — NPS GIS; Campbell p. 52
    - winter-grain (ripe wheat, standing): the Wheatfield (label "The Wheatfield"; polygon: the open ground between Rose woods 306/308, Stony Hill 298 and the Wheatfield Road); the 147th New York's field north of the railroad cut on McPherson's Ridge; the Bliss fields — OR 27/2 p. 368; Campbell pp. 31-32; field limits from fenall63, estimate
    - ploughland (young corn): Russell's, Barrett's, Jacob Culp's and Jacob Benner's fields; Cemetery Hill's cornfield — Pickett's Charge CLI; Tilberg and Pfanz 6H
    - meadow: Plum Run's and Rose Run's bottoms, Spangler's meadow, the Rogers field, Rock Creek's flats, Willoughby Run's bottoms — LRT CLI; Pickett's Charge CLI; guess for the widths (50 m either side)
    - marsh: Plum Run in the Valley of Death and below the Trostle farm ("bogs or swamps") — LRT CLI p. 48; guess for the extent
    - gardens: the town's blocks behind the houses
```

Field limits for the crop areas: polygonize `fenall63` (the fences close
nearly every field) and pick the fields the sources name; the CLI field names
(Bliss Fields 1–6, Codori Fields 1–6, Russell, Barrett, Jacob Culp, Benner,
Rogers) can be matched by their stated neighbours.

## Uncertainties and open choices

- **View:** [7.0, 8.4] km portrait, or about 10 × 8.4 landscape like the other
  sites; East Cavalry Field left out either way (12 × 8.6 to take it in).
- **Default ground:** pasture with a mixed-crop text (proposed), or
  stubble/winter-grain everywhere (wrong for corn and hay).
- **Fences:** all 2,088 fence lines as `hedge`, or only the walls and the
  road fences that the sources name; kinds are unknown for most.
- **"Other" cover** read as thicket and rough ground (heath): fair, not
  stated by the metadata.
- **Railroad cuts:** depths from today's 3DEP; 1863 depth unknown.
- **The Wheatfield's crop on the evening of 2 July**, trampled or standing:
  not drawn as a change unless `from`/`until` are wanted.
- **Bare earth:** 3DEP lidar would remove buildings and trees exactly;
  `tools/terrain.mjs` reads only GLO-30. Not needed here (2 m difference).
- **Bachelder maps** (fetched by another agent) could be fitted with
  `nps1863.mjs`'s method if troop positions or roads need them.

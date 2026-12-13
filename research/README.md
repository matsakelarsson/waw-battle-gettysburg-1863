# Research for the Battle of Gettysburg (1-3 July 1863)

`downloads/` is git-ignored. Rebuild it with:

```sh
sh research/fetch.sh            # fetch what is missing
REFETCH=1 sh research/fetch.sh  # fetch everything again
```

`fetch.sh` runs each block in `fetch.d/*.sh` in turn. They send the
User-Agent `battle-map-research/1.0` and stop at the first failed request.

## Forces and people

### Notes

| File | What it holds |
|---|---|
| `notes/forces.md` | Strength of each army (the returns of 30 June and 31 May, Battles and Leaders' reckoning, Busey and Martin via Wikipedia); the order of battle of both armies to brigade with commanders, strength and losses (Stone Sentinels, after the OR); ground taken by a line of infantry, a battery and cavalry (Casey, *Instruction for Field Artillery*, Cooke, Georg); frontages the sources give for the main positions; losses by army, corps, division and single actions (OR 27.1, 187; OR 27.2, 346; B&L; Busey and Martin); a proposed split into 60 map units (+6 optional) with strength, front × depth and commander; what the map has to choose. |
| `notes/people.md` | Each person to follow (Meade, Hancock, Reynolds, Buford, Howard, Sickles, Warren, Vincent, Chamberlain, Hunt, Cushing, John Burns, Jennie Wade; Lee, Longstreet, Ewell, A. P. Hill, Stuart, Pickett, Armistead, Garnett, Kemper, Pettigrew, Trimble, Heth, Hood, Barksdale, Early, Gordon, Alexander): role, where and when, what became of them, whether to draw them with a unit. Inferred places and the "usual" details not found in a downloaded text are marked. |

### Downloads (`fetch.d/forces.sh`)

| File | Text |
|---|---|
| `or-27-1.txt`, `or-27-2.txt` | Official Records, series I, vol. 27, parts 1 and 2 (Internet Archive OCR): orders of battle, returns of 30 June (27.1, 151), returns of casualties (27.1, 173–187; 27.2, 338–346), the reports (Chamberlain 27.1, 622–626; Dawes 27.1, 275–277). Also fetched by `chronology.sh`. |
| `bl-3.txt` | *Battles and Leaders* vol. 3 (1888): "The opposing forces at Gettysburg" (434–440, brigade losses and "Relative strength of the armies"); Hunt, "The Third Day at Gettysburg" (369 ff.). Also fetched by `chronology.sh`. |
| `fox-regimental-losses.txt` | Fox, *Regimental Losses in the American Civil War* (1889). Fetched, not yet quoted. |
| `alexander-memoirs.txt` | E. P. Alexander, *Military Memoirs of a Confederate* (1907); 418–424 the guns, the formation and the notes to Pickett. |
| `casey-infantry-tactics-1.txt` | Casey, *Infantry Tactics* (1862) vol. 1: two ranks, 13 inches between them. |
| `field-artillery-1864.txt` | *Instruction for Field Artillery* (1864 ed.): order in battery, 14 yards between pieces, 6 and 11 yards to limbers and caissons (184–185). |
| `cooke-cavalry-tactics.txt` | Cooke, *Cavalry Tactics* (1861), the regiment's evolutions (§ 428). The OCR copy lacks the school of the trooper. |
| `nps-aop-orderofbattle.html`, `nps-anv-orderofbattle.html` | NPS orders of battle to regiment, with commanders and their fates. |
| `nps-{federals,confederates}-gettysburg.html`, `nps-meade-and-lee-at-gettysburg.html`, `nps-civilians-at-gettysburg.html` | NPS overview articles (their lists of people load by script and are not in the HTML). |
| `nps-people-*.html` | NPS people pages: Meade, Lee, Longstreet, Ewell, A. P. Hill, Reynolds, Hancock, Warren, Chamberlain, Hood, Barksdale, Gordon, Early, Pickett, Jennie Wade. |
| `nps-common-pride-fame-{1,2,3}.pdf` and `.txt` | Kathleen R. Georg (Harrison), *"A Common Pride and Fame": The Attack and Repulse of Pickett's Division* (GNMP, 1981–82), from npshistory.com: brigade frontages (III, 480), Pickett at the Wentz barn (II, 368–369). |
| `nps-seminar-12-essay{1,4,10}.pdf` and `.txt` | Gettysburg Seminar papers 12 (2008), the third day: the plan, Barnett on Lee and the cannonade, the Hunt–Hancock quarrel. Fetched, not yet quoted. |
| `abt-gettysburg.html` | American Battlefield Trust battle page. Also fetched by `chronology.sh`. |
| `abt-*.html` (people) | ABT biographies: Meade, Lee, Longstreet, Ewell, Stuart, Reynolds, Buford, Hancock, Howard, Sickles, Warren, Chamberlain, Pickett, Armistead, Hood, Barksdale, Gordon, Early, Heth, Alexander, Cushing, Burns, Jennie Wade. |
| `ss-strength-casualties-{usa,csa}.html`, `ss-strength-comparison-of-the-armies.html`, `ss-casualty-comparison-of-the-armies.html` | Stone Sentinels: strength and k/w/m for every corps, division and brigade. Its Confederate Anderson's division line copies Birney's (see `forces.md` § 2.2). |
| `wp-*.json`, `wp-*.wikitext` | English Wikipedia, plain text and wikitext: Battle of Gettysburg, its first and second day, Pickett's Charge, the third-day cavalry battles, both orders of battle, Gettysburg campaign, Little Round Top, 20th Maine, 1st Minnesota, Iron Brigade, Philadelphia Brigade, Stonewall Brigade, Louisiana Tigers, Field artillery in the American Civil War, Army of the Potomac, Army of Northern Virginia, and each person in `people.md`. |

### What could not be fetched

- Busey and Martin, *Regimental Strengths and Losses at Gettysburg* (2005):
  not open. Used through Wikipedia (army and corps) and Stone Sentinels
  (rounded, after the OR) for brigades.
- No ABT biography at the expected addresses for A. P. Hill, Strong Vincent,
  Richard Garnett, James Kemper, Johnston Pettigrew, Isaac Trimble or Henry
  Hunt; no NPS people page for Buford, Howard, Sickles, Vincent, Armistead,
  Garnett, Kemper, Pettigrew, Trimble, Heth, Alexander, Hunt, Cushing or
  Burns. Wikipedia covers them.
- Wikipedia answered 429 (too many requests) while three fetch scripts ran
  together; `forces.sh` waits 6 s between articles and can simply be run
  again.
- Not open online: Coddington, Pfanz's three volumes, Sears, Hess, Stewart.
  Public domain but not yet fetched: Haskell, *The Battle of Gettysburg*
  (Meade at the repulse), Oates, *The War between the Union and the
  Confederacy* (the 15th Alabama's strength).

## Topography: the ground of 1863

### Notes and scripts

| File | What it holds |
|---|---|
| `notes/topography.md` | The view; ridges and hills with GLO-30 and bare-earth heights and their 1863 names; the 1863 roads and today's roads on their line; streams, the railroad and its cuts; the woods of 1863 against today's; crops of July 1863; fences and stone walls; the town; modern works to leave out of the relief; the proposed relief and ground. Claims marked **[attested: …]** or **[modern: …]**. |
| `nps1863.mjs` → `notes/nps-1863.geojson` | Reads the park's 1863 GIS layers (shapefiles, NAD27), fits them to today's map (affine, 30 buildings paired with OSM, RMS 3.7 m) and writes them as GeoJSON for the view ± 25 %: woods, orchards, "other" cover, fences, single trees, streams, streets, railroad, earthworks, torn-down fences, standing historic buildings, the 1895 roads. `node research/nps1863.mjs` prints the fit. |
| `osm-features.mjs` → `notes/osm-features.geojson` | From the OSM extracts: today's roads on 1863 lines (with their share on the 1895 survey), the railroad, the unfinished bed and its cuts, the later lines, streams, hills and places, about 45 buildings of 1863, today's woods and orchards, and the modern works to leave out (quarry, US 15, big buildings, ponds, built-up land), each with its OSM ids. |
| `dem.mjs` | Samples the GLO-30 tile: `at`, `top`, `low`, `line`; `--bare` samples the USGS 3DEP bare-earth extract instead. |
| `queries/osm-*.overpassql` | The Overpass queries: named places, water, roads and railways, modern works, buildings, land cover. |
| `raster.mjs` | A grid over lon/lat for `geometry.mjs`: marks lines and polygons in cells, finds the runs of joined cells, and traces a run's outline along the cell edges. |
| `geometry.mjs` → `downloads/geometry.yaml` | Every outline and line `battle.yaml` draws, each as `# group: name` and a flow list: the 1863 woods (named after topography.md 5), orchards and thickets, the wall at the Angle, the fences, the breastworks, the roads and lanes on their 1863 lines, the railroad and the unfinished bed, the streams, the town's blocks traced between the 1863 street edges, the fields of wheat and corn the sources name (closed by the 1863 fences), the meadows and marsh along the runs, the cemetery, and the modern works for the relief to leave out. |
| `battle.in.yaml`, `units.mjs`, `assemble.mjs` | `battle.yaml` is made, not written by hand: `battle.in.yaml` holds everything but the outlines (`@@AREAS@@`, `@@FEATURES@@`, `@@EXCLUDES@@`, filled from `geometry.yaml`) and the units (from `units.mjs`, which places each unit at its times by lon/lat, from the notes, carries its frontage and depth on, lets a column deploy in the last minutes before it stands in line, keeps a formed unit standing until it must march, and turns a breaking line about where it stands). Edit those, then `node research/assemble.mjs` writes `battle.yaml`. |
| `check-allow.txt` | The findings of `npm run tracks` (what the build does not check in `battle.yaml`) that the battle means, each with its reason; the pre-commit hook and CI fail on any other. |

### Downloads (`fetch.d/topography.sh`)

| File | Text |
|---|---|
| `nps/<layer>.zip`, `nps/<layer>.xml`, `nps/<layer>/` | Gettysburg NMP GIS (Musselman, 1997–99), NPS IRMA Data Store: `cover63`, `fenall63`, `tree63`, `stream63`, `stmpy63`, `street63`, `rail1863`, `damageln`, `damagept`, `bldghist`, `road1895`, `veg1895`, with FGDC metadata. Compiled from the Warren survey of 1868–69 and early photographs. US government work, public domain. |
| `topo-nps-tilberg-pfanz-1958-base-map.pdf` | Tilberg and Pfanz, *Historical Base Map* (1958): grid-square notes on walls, works, buildings, what postdates the battle. |
| `topo-nps-campbell-2004-1863-landscape.pdf` | Campbell, *The 1863 Landscape: Treatment Philosophy* (2004): roads, fences by type, woodlots, orchards, fields, with participants' words. |
| `topo-nps-cli-gettysburg-landscape-2025.pdf`, `topo-nps-cli-little-round-top-2020.pdf`, `topo-nps-cli-picketts-charge.pdf` | Cultural landscape inventories: crop mix of 1863; Little Round Top's cleared west face and Plum Run; Pickett's Charge field by field. |
| `*.txt` beside each PDF | `pdftotext -layout` text, for grep and quoting. |
| `topo-wp-en-*.wikitext` | Wikipedia: Rose Woods, Herbst Woods, Wheatfield Road, Gettysburg Railroad. |
| `osm-{named,water,roads,modern,buildings,landcover}.json` | OpenStreetMap (ODbL) via Overpass, bbox 39.76–39.87 N, 77.30–77.15 W. |
| `topo-3dep-bare-earth.tif` | USGS 3DEP bare earth (lidar), about 10 m cells, public domain. |
| `../.terrain-cache/Copernicus_DSM_COG_10_N39_00_W078_00_DEM.tif` | Copernicus GLO-30 (what `tools/terrain.mjs` reads). |

### What could not be fetched

- The Warren survey (1868–69) and the Bachelder maps at the Library of
  Congress refuse automated requests. The park's GIS is drawn from Warren,
  so nothing needed fitting by hand.
- No 1863 crop map exists: crops are known only for the fields the sources
  name (`topography.md` § 6).

## Chronology and time of day

### Notes

| File | What it holds |
|---|---|
| `notes/chronology.md` | The campaign in brief (P: Chancellorsville, Lee north, Stuart's ride, Meade for Hooker, 30 June), then each day step by step with the times the reports give: A 1 July, B 2 July, C 3 July, D 4 July and the retreat; E where the sources disagree (first shot, Reynolds' death, Hood's start, Sickles, Hancock's arrival, end of Culp's Hill, the cannonade's start and length, East Cemetery Hill, Ewell, Longstreet's delay). |
| `notes/time-of-day.md` | What clock the reports use (local time, unsynchronised watches); every report time per event with its spread; sun and moon for 1–4 July 1863 (computed, local mean time); Jacobs' weather readings and the rain of 4 July; a recommended map clock with ranges. |

### Downloads (`fetch.d/chronology.sh`)

| File | Text |
|---|---|
| `or-27-1.txt`, `or-27-2.txt`, `or-27-3.txt` | Official Records, series I, vol. 27, parts 1–3 (Internet Archive OCR): the reports with their clock times; Meade's and Buford's dispatches (27.1, 66–80, 924); part 3 the correspondence. 27.1 and 27.2 are shared with `forces.sh`. |
| `jacobs-1864-notes.txt` | Michael Jacobs, *Notes on the Rebel Invasion* (1864): the battle seen and heard from the town, with times (cited by line; the OCR's page heads are unreliable). |
| `bachelder-1864-key.txt`, `bachelder-1873-what-to-see.txt` | Bachelder's key to his isometric drawing (1864) and his guide *Gettysburg: What to See* (1873), with a narrative and times. |
| `bachelder-map-*.jpg`, `.json` | Internet Archive copies: the War Department map of the first day (11605001) and Maxon's cavalry maps of 3 July, sheets "4–11 a.m.", "11 a.m.–2 p.m.", "2–5 p.m." (12441003–005), with metadata. |
| `itinerary-aop-1888.txt` | *Itinerary of the Army of the Potomac*, 5 June–31 July 1863: where each corps marched each day. |
| `bl-3.txt` | *Battles and Leaders* vol. 3: Alexander (the signal guns, the notes to Pickett, 362–364), Imboden (the retreat and the rain, 419–424), Longstreet's reply. Shared with `forces.sh`. |
| `weather-*.html`, `.txt` | Pages that print Jacobs' weather register: Emerging Civil War (2023, from Henry Jacobs 1885), TeachersFirst, The Gettysburg Experience (2018), HistoryNet (the heat on 3 July), AMS 2024 abstract. |
| `nps-{gettysburg-overview,first-days-battlefield,confederate-line,us-line,east-cavalry-field,town,cemetery}.html`, `.txt`; `nps-meade-and-lee-at-gettysburg.txt` | NPS history pages. |
| `abt-gettysburg.txt`, `abt-{mount-cavalry-operations-gettysburg-campaign,7-gettysburg-myths-and-misconceptions,10-facts-gettysburg}.html`, `.txt` | American Battlefield Trust battle page and articles. |
| `wp-*.json`, `wp-*.wikitext` | English Wikipedia: Battle of Gettysburg and its first and second day, Pickett's Charge, third-day cavalry battles, Culp's Hill, East Cemetery Hill, Little Round Top, Devil's Den, Cemetery Hill, Gettysburg campaign, Chancellorsville, Retreat from Gettysburg, Standard time. |

The sun and moon times in `time-of-day.md` are computed (NOAA/Meeus), not
downloaded.

### What could not be fetched

- Jacobs' own weather register (American Philosophical Society, Mss
  551.5.J12; NARA RG 27, T907 reel 445), Henry Jacobs' "Meteorology of the
  Battle" (*Star and Sentinel*, 1885) and Ludlum's *Weatherwise* article
  (1960) are not online; the weather is taken from the pages above, which
  disagree in small things.
- *The Bachelder Papers* (Ladd and Ladd, 1994) and Bachelder's manuscript
  history are not open online.
- blog.ametsoc.org, hmdb.org and the Library of Congress search answer 403 to
  automated requests; the AMS abstract, NPS and Wikipedia were used instead.
- The ABT timeline page and the NPS "battle of Gettysburg" page give 404 at
  the expected addresses.
- Wikipedia's "Michael Jacobs" is a disambiguation page, and there is no
  article for Stuart's ride or the Peach Orchard on their own.

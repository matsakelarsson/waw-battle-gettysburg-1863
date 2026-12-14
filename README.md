# The Battle of Gettysburg, 1-3 July 1863

The three days hour by hour, from Heth's march at five on the morning of
1 July to the thunderstorm on the evening of 3 July: part of
[World at War](https://matsakelarsson.github.io/world-at-war/#/war/american-civil-war/9),
where it opens from the American Civil War's step "Chancellorsville and
Gettysburg".

**Site:** https://matsakelarsson.github.io/waw-battle-gettysburg-1863/
(`#/t/16:30+1/follow/chamberlain` follows the 20th Maine on Little Round Top;
`+1` and `+2` are the second and third days).

- 63 units, most of them brigades or divisions: Buford's cavalry, the I, XI,
  XII, II, III and V Corps brigade by brigade where they fought, the VI Corps
  in reserve, the lines of guns on Cemetery Hill, along Plum Run and behind
  the Angle; Heth's, Pender's, Rodes's, Early's, Johnson's, Hood's, McLaws's,
  Anderson's and Pickett's brigades, and the guns on Seminary Ridge.
- 29 people to follow: Meade, Hancock, Reynolds, Buford, Howard, Sickles,
  Warren, Vincent, Chamberlain, Hunt, Cushing, John Burns and Jennie Wade;
  Lee, Longstreet, Ewell, A. P. Hill, Heth, Early, Gordon, Hood, Barksdale,
  Pickett, Garnett, Kemper, Armistead, Pettigrew, Trimble and Alexander.
- 26 moments, from the first shots on 1 July through the railroad cut,
  Barlow's Knoll and Cemetery Hill, Little Round Top, the Wheatfield and the
  Peach Orchard on 2 July, to Culp's Hill, the cannonade and Pickett's Charge
  on 3 July. Where the reports disagree (above all on the hours) the text
  says so.

Every watch kept its own time, and reports put the same event an hour or
more apart. The clock is the one the research notes recommend: the middle
of independent reports, checked against the light, in Gettysburg local mean
time. The cavalry fight east of the town on 3 July is outside the map and
told in the text.

## Sources

- The reports in the Official Records, vol. 27 (1889), with Battles and
  Leaders vol. 3 (1888), E. P. Alexander's memoirs (1907), Bachelder's guide
  (1873) and Michael Jacobs's notes (1864): Jacobs watched from the town and
  kept the weather
- Georg (Harrison), "A Common Pride and Fame" (NPS, 1981-82), for Pickett's
  division; Stone Sentinels' tables for the strengths
- The National Park Service's studies of the 1863 landscape (Tilberg and
  Pfanz 1958; Campbell 2004; the cultural landscape inventories) and the
  park's GIS of the 1863 woods, orchards, fences, streets and roads
- English Wikipedia and the American Battlefield Trust for the modern
  accounts
- OpenStreetMap (today's roads, streams and works)

What each source says, step by step and marked attested or modern, is in
`research/notes/`.

## The ground

The ground is the battle's, not today's. The relief is estimated: today's
elevation (Copernicus GLO-30 DEM, © DLR e.V. 2010–2014 and © Airbus Defence and
Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA)
smoothed over 60 m, with the quarry, the US 15 bypass, the later railroads,
big buildings and ponds left out and filled in from the ground round them,
and the cuts of the unfinished railroad put back. Contours are every 5 m.

The woods, orchards, thickets, fences, the town's streets and the railroad are
those of 1863, from the park's maps of the landscape at the time of the
battle, fitted to today's map; fences show only when zoomed in close. Which
field held which crop is known for only a few: the Wheatfield, the wheat on
McPherson's Ridge and at the Bliss farm, and the corn on Cemetery Hill. The
rest are drawn as mixed fields and pasture. How each outline was traced:
`research/README.md`.

## Working on it

Made from [waw-battle-template](https://github.com/matsakelarsson/waw-battle-template):
its README tells the `battle.yaml` format and BATTLES.md how battle sites
work. `npm install`, `npm test`, `npm run build`, `node tools/serve.mjs`.
`battle.yaml` is made from `research/battle.in.yaml` and `research/units.mjs`
by `node research/assemble.mjs` (research/README.md): edit those, not it.

GPL-3.0 (LICENSE), with the attribution terms in NOTICE.md.

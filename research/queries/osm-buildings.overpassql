[out:json][timeout:180];
// Every building round the field (the town and the farms): today's footprints, to tell
// the 1863 houses and barns from later ones and to find the big modern buildings.
(
  way["building"](39.760,-77.300,39.870,-77.150);
  relation["building"](39.760,-77.300,39.870,-77.150);
);
out geom;

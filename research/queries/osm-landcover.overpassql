[out:json][timeout:180];
// Today's woods, orchards, meadows and fields, to set beside the woods and orchards of 1863.
(
  nwr["natural"~"^(wood|scrub|grassland|heath|bare_rock|scree|stone)$"](39.760,-77.300,39.870,-77.150);
  nwr["landuse"~"^(forest|orchard|meadow|farmland|grass|vineyard|farmyard|cemetery)$"](39.760,-77.300,39.870,-77.150);
  way["barrier"~"^(wall|fence|hedge|retaining_wall)$"](39.760,-77.300,39.870,-77.150);
);
out geom;

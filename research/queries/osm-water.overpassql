[out:json][timeout:180];
// Streams, runs and ponds round the field, and wet ground.
(
  way["waterway"](39.760,-77.300,39.870,-77.150);
  relation["waterway"](39.760,-77.300,39.870,-77.150);
  nwr["natural"~"^(water|wetland|spring)$"](39.760,-77.300,39.870,-77.150);
  nwr["water"](39.760,-77.300,39.870,-77.150);
);
out geom;

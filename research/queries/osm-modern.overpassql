[out:json][timeout:180];
// Modern works to leave out of the relief: quarries, US-15 and other banks, built-up
// and industrial land, reservoirs and basins, big buildings.
(
  nwr["landuse"~"^(quarry|residential|industrial|commercial|retail|landfill|construction|brownfield|railway|basin|reservoir)$"](39.760,-77.300,39.870,-77.150);
  nwr["man_made"~"^(embankment|dyke|dam|bridge|wastewater_plant|water_tower|reservoir_covered|tower|mast)$"](39.760,-77.300,39.870,-77.150);
  way["embankment"](39.760,-77.300,39.870,-77.150);
  way["cutting"](39.760,-77.300,39.870,-77.150);
  nwr["water"~"^(reservoir|basin|pond|wastewater)$"](39.760,-77.300,39.870,-77.150);
  nwr["amenity"~"^(parking|school|college|university|hospital)$"](39.760,-77.300,39.870,-77.150);
  nwr["leisure"~"^(golf_course|stadium|pitch|sports_centre|park)$"](39.760,-77.300,39.870,-77.150);
);
out geom;

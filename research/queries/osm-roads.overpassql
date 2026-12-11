[out:json][timeout:180];
// Roads, streets, lanes and tracks, and the railways (the 1863 Gettysburg Railroad,
// the unfinished Tapeworm cut, and later lines), to find those that follow 1863 lines.
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|track|living_street|pedestrian|road)(_link)?$"](39.760,-77.300,39.870,-77.150);
  way["railway"](39.760,-77.300,39.870,-77.150);
  relation["route"~"^(road|railway)$"]["name"](39.760,-77.300,39.870,-77.150);
);
out geom;

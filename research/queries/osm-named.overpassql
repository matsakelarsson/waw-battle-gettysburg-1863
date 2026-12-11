[out:json][timeout:180];
// Everything named round the field (Herr Ridge to East Cavalry Field, Oak Hill to
// south of Big Round Top) that is not a road or a building: hills, farms, historic
// sites, memorials that name a place, the Seminary and the College, springs.
(
  nwr["name"]["natural"](39.760,-77.300,39.870,-77.150);
  nwr["name"]["historic"](39.760,-77.300,39.870,-77.150);
  nwr["name"]["place"](39.760,-77.300,39.870,-77.150);
  nwr["name"]["tourism"](39.760,-77.300,39.870,-77.150);
  nwr["name"]["amenity"~"^(place_of_worship|college|university|grave_yard)$"](39.760,-77.300,39.870,-77.150);
  nwr["name"]["landuse"~"^(cemetery|religious|education)$"](39.760,-77.300,39.870,-77.150);
  nwr["name"]["building"~"^(farm|barn|house|farm_auxiliary|church|chapel|university|college|train_station|detached|yes|historic|school)$"](39.760,-77.300,39.870,-77.150);
  nwr["name"~"[Ff]arm|[Bb]arn|[Hh]ouse|[Ss]pring|[Ww]oods|[Hh]ill|[Kk]nob|[Rr]idge|[Dd]en|[Oo]rchard|[Ww]heatfield|[Aa]ngle|[Cc]opse|[Ss]eminary|[Cc]ollege|[Cc]ut|[Gg]atehouse|[Ss]chool|[Tt]avern|[Mm]ill"](39.760,-77.300,39.870,-77.150);
);
out geom;

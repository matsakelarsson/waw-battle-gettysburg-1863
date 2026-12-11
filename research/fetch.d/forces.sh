#!/bin/sh
# --- Forces and people (notes/forces.md, notes/people.md): the Official
# Records vol. 27 (orders of battle, returns of casualties, reports) and
# Battles and Leaders vol. 3 as Internet Archive OCR; the drill books for
# frontage (Casey's infantry, the 1864 artillery instruction, Cooke's
# cavalry); Fox's Regimental Losses and Alexander's memoirs; NPS orders of
# battle and people pages; NPS studies from npshistory.com; American
# Battlefield Trust biographies; Stone Sentinels' strength and loss tables;
# English Wikipedia (plain text through the API, and wikitext for references).
# Skips files already present unless REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads
UA="battle-map-research/1.0"
src() { # src <file> <url>
  if [ -s "downloads/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 5 --retry-delay 30 -A "$UA" -o "downloads/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/$1"
}
ia() { # ia <file> <Internet Archive identifier>: the item's OCR text
  src "$1" "https://archive.org/download/$2/$2_djvu.txt"
}

# Official Records, series I, vol. 27: part 1 (Union reports; the order of
# battle and the return of casualties of the Army of the Potomac, pp. 155-194)
# and part 2 (Confederate reports; the order of battle and the returns of
# casualties of the Army of Northern Virginia, pp. 283-346).
ia or-27-1.txt warofrebellion271unit
ia or-27-2.txt warofrebellion272unit
# Battles and Leaders of the Civil War, vol. 3 (1888): Hunt, Longstreet,
# Alexander, Doubleday, Howard and others on Gettysburg, and "The opposing
# forces at Gettysburg" with strengths and losses by brigade.
ia bl-3.txt battlesleadersof03john
# Fox, Regimental Losses in the American Civil War (1889): losses by regiment
# and brigade, and the regiments with the heaviest losses at Gettysburg.
ia fox-regimental-losses.txt regimentallosses00foxwuoft
# E. P. Alexander, Military Memoirs of a Confederate (1907): the cannonade.
ia alexander-memoirs.txt militarymemoirs00alexgoog
# Drill books for frontage: Casey, Infantry Tactics (1862), vol. 1 (the
# school of the soldier and company: files, ranks, intervals); Instruction
# for Field Artillery (1864): the battery in line; Cooke, Cavalry Tactics (1861).
ia casey-infantry-tactics-1.txt infantrytactics01casegoog
ia field-artillery-1864.txt instructionforf00huntgoog
ia cooke-cavalry-tactics.txt cavalrytacticso00deptgoog

# NPS, Gettysburg National Military Park: the two orders of battle (to
# regiment, with commanders and their fates), the people pages, and the park's
# articles on the soldiers and civilians.
NPS=https://www.nps.gov
src nps-aop-orderofbattle.html "$NPS/gett/learn/historyculture/aop-orderofbattle.htm"
src nps-anv-orderofbattle.html "$NPS/gett/learn/historyculture/anv-orderofbattle.htm"
for a in federals-gettysburg confederates-gettysburg meade-and-lee-at-gettysburg civilians-at-gettysburg; do
  src "nps-$a.html" "$NPS/articles/000/$a.htm"
done
for p in george-g-meade robert-e-lee james-longstreet richard-s-ewell ambrose-powell-hill john-f-reynolds winfield-scott-hancock gouverneur-warren joshua-chamberlain john-bell-hood william-barksdale john-b-gordon jubal-early george-edward-pickett jennie-wade; do
  src "nps-people-$p.html" "$NPS/people/$p.htm"
done
# NPS studies on npshistory.com: Harrison (Georg) and Busey, "A Common Pride
# and Fame" on Pickett's division (three parts), and the 2008 Gettysburg
# seminar on the third day (the cannonade; the Hunt-Hancock quarrel).
NH=https://npshistory.com
for i in 1 2 3; do src "nps-common-pride-fame-$i.pdf" "$NH/publications/gett/common-pride-fame-$i.pdf"; done
for i in 1 4 10; do src "nps-seminar-12-essay$i.pdf" "$NH/series/symposia/gettysburg_seminars/12/essay$i.pdf"; done

# American Battlefield Trust: the battle page and a biography of each person
# it has one for (none found for A. P. Hill, Vincent, Garnett, Kemper,
# Pettigrew, Trimble or Hunt).
ABT=https://www.battlefields.org/learn
src abt-gettysburg.html "$ABT/civil-war/battles/gettysburg"
for p in george-g-meade robert-e-lee james-longstreet richard-s-ewell j-e-b-stuart john-f-reynolds john-buford winfield-scott-hancock oliver-o-howard daniel-e-sickles gouverneur-k-warren joshua-lawrence-chamberlain george-e-pickett lewis-armistead john-bell-hood william-barksdale john-b-gordon jubal-early henry-heth edward-porter-alexander alonzo-h-cushing john-l-burns mary-virginia-jennie-wade; do
  src "abt-$p.html" "$ABT/biographies/$p"
done

# Stone Sentinels: strength and losses of each army by corps, division and
# brigade (rounded, after the Official Records and Busey and Martin).
SS=https://gettysburg.stonesentinels.com/battle-of-gettysburg-facts
for p in strength-casualties-usa strength-casualties-csa strength-comparison-of-the-armies casualty-comparison-of-the-armies; do
  src "ss-$p.html" "$SS/$p/"
done

# English Wikipedia: the battle, its days, the orders of battle, the units the
# map splits out, and each person.
for p in Battle_of_Gettysburg "Battle_of_Gettysburg,_first_day" "Battle_of_Gettysburg,_second_day" "Pickett's_Charge" "Battle_of_Gettysburg,_third_day_cavalry_battles" "Battle_of_Gettysburg_order_of_battle:_Union" "Battle_of_Gettysburg_order_of_battle:_Confederate" Gettysburg_campaign Little_Round_Top 20th_Maine_Infantry_Regiment 1st_Minnesota_Infantry_Regiment Iron_Brigade Philadelphia_Brigade Stonewall_Brigade Louisiana_Tigers Field_artillery_in_the_American_Civil_War Army_of_the_Potomac Army_of_Northern_Virginia George_Meade Robert_E._Lee James_Longstreet Richard_S._Ewell A._P._Hill J._E._B._Stuart John_F._Reynolds John_Buford Winfield_Scott_Hancock Oliver_Otis_Howard Daniel_Sickles Gouverneur_K._Warren Joshua_Chamberlain Strong_Vincent George_Pickett Lewis_Armistead Richard_B._Garnett James_L._Kemper J._Johnston_Pettigrew Isaac_R._Trimble John_Bell_Hood William_Barksdale John_B._Gordon Jubal_Early Henry_Heth Edward_Porter_Alexander Henry_Jackson_Hunt Alonzo_Cushing John_L._Burns Jennie_Wade; do
  f=$(echo "$p" | tr -d "(),.'" | tr ':' '-')
  q=$(echo "$p" | sed "s/(/%28/g; s/)/%29/g; s/,/%2C/g; s/'/%27/g; s/:/%3A/g")
  if [ -s "downloads/wp-$f.json" ] && [ -s "downloads/wp-$f.wikitext" ] && [ -z "$REFETCH" ]; then continue; fi
  src "wp-$f.json" "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&formatversion=2&redirects=1&titles=$q"
  src "wp-$f.wikitext" "https://en.wikipedia.org/w/index.php?title=$q&action=raw"
  sleep 6 # Wikipedia limits the request rate
done

# Plain text of the PDFs, for grep and quoting (needs pdftotext, poppler).
if command -v pdftotext >/dev/null 2>&1; then
  for p in downloads/nps-common-pride-fame-*.pdf downloads/nps-seminar-12-*.pdf; do
    t="${p%.pdf}.txt"
    if [ -s "$t" ] && [ -z "$REFETCH" ]; then continue; fi
    pdftotext -layout "$p" "$t" && echo "$t"
  done
else
  echo "pdftotext not found: the PDFs stay without text" >&2
fi

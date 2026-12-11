#!/bin/sh
# --- The campaign, the three days and the hour (notes/chronology.md,
# notes/time-of-day.md): the Official Records, Series I vol. 27 parts 1-3
# (reports and dispatches, with their clock times), as Internet Archive OCR;
# Jacobs' Notes (1864), with his weather observations; Bachelder's guide
# (1873), his key to the isometric drawing (1864) and his maps (1876, 1880,
# with their hours in the titles) from the Internet Archive (David Rumsey's
# scans); the Itinerary of the Army of the Potomac (1888); Battles and Leaders
# vol. 3 (1884-88); the NPS Gettysburg pages; the American Battlefield Trust;
# English Wikipedia (plain text through the API, and wikitext for its
# references).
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
# HTML to plain text beside it (same name, .txt), for grep and quoting.
src_text() { # src_text <file.html>
  [ -s "downloads/${1%.html}.txt" ] && [ -z "$REFETCH" ] && return 0
  python3 -I -c '
import sys, html, re
t = open(sys.argv[1], encoding="utf-8", errors="replace").read()
t = re.sub(r"(?s)<(script|style|nav|header|footer).*?</\1>", "", t)
t = re.sub(r"<br\s*/?>|</p>|</div>|</h\d>|</li>|</tr>|</td>", "\n", t)
t = html.unescape(re.sub(r"<[^>]+>", "", t))
open(sys.argv[2], "w").write(re.sub(r"\n\s*\n+", "\n\n", t))' "downloads/$1" "downloads/${1%.html}.txt"
  echo "downloads/${1%.html}.txt"
}
IA=https://archive.org/download

# The Official Records, Series I vol. 27 (Washington, 1889): part 1 the Union
# reports and Meade's dispatches, part 2 the Confederate reports, part 3 the
# correspondence. Internet Archive OCR of the University of California scans
# (page numbers stand on their own lines; the running head gives the chapter).
src or-27-1.txt "$IA/warofrebellion271unit/warofrebellion271unit_djvu.txt"
src or-27-2.txt "$IA/warofrebellion272unit/warofrebellion272unit_djvu.txt"
src or-27-3.txt "$IA/warofrebellion273unit/warofrebellion273unit_djvu.txt"
# Michael Jacobs, Notes on the Rebel Invasion of Maryland and Pennsylvania and
# the Battle of Gettysburg (Philadelphia, 1864): an eyewitness in the town,
# with clock times heard from the town (his weather register is not in it).
src jacobs-1864-notes.txt "$IA/notesonrebelinva00jaco/notesonrebelinva00jaco_djvu.txt"
# John B. Bachelder: Key to the isometrical drawing (1864); Gettysburg: What
# to See, and How to See It (1873). His papers (ed. Ladd and Ladd, 1994) are
# not open online.
src bachelder-1864-key.txt "$IA/keytobacheldersi00bach/keytobacheldersi00bach_djvu.txt"
src bachelder-1873-what-to-see.txt "$IA/gettysburgwhatto00bach/gettysburgwhatto00bach_djvu.txt"
# Bachelder's maps as scanned by David Rumsey: the 1876 War Department map of
# the first day, and Maxon's survey of the cavalry field east of town (1880),
# drawn for "4-11 a.m.", "11 a.m.-2 p.m." and "2-5 p.m." of 3 July. Item
# metadata (titles and notes, with the hours) and the scans.
for n in 11605001:dr_map-of-the-battle-field-of-gettysburg-july-1st-2nd-3rd-1863-first-day-b-11605001 \
         12441003:dr_map-of-the-field-of-operations-of-greggs-union--stuarts-confederate-12441003 \
         12441004:dr_map-of-the-field-of-operations-of-greggs-union--stuarts-confederate-12441004 \
         12441005:dr_map-of-the-field-of-operations-of-greggs-union--stuarts-confederate-12441005; do
  id=${n#*:}; n=${n%%:*}
  src "bachelder-map-$n.json" "https://archive.org/metadata/$id"
  src "bachelder-map-$n.jpg" "$IA/$id/$n.jpg"
done
# Jacobs' weather register for July 1863 is not online; these pages print it.
# Jon Tracey, Emerging Civil War (2023): the 7 a.m., 2 p.m. and 9 p.m.
# temperatures, from Henry E. Jacobs' reprint in the Star and Sentinel, 11
# August 1885. TeachersFirst, "Gettysburg by the Numbers: Weather": the sky,
# wind and the rain of 4 July (1.39 inches). The Gettysburg Experience (2018):
# where the register is kept, and Ludlum's "The Weather at Gettysburg" (1960).
# HistoryNet: Harding and Nese on 2 p.m. on 3 July and the heat index. The AMS
# 2024 abstract of Nese's paper.
src weather-ecw-2023.html "https://emergingcivilwar.com/2023/02/22/the-thunder-seemed-tame-weather-at-the-battle-of-gettysburg/"
src weather-teachersfirst.html "https://teachersfirst.org/gettysburg/weather.cfm"
src weather-gettysburg-experience-2018.html "https://www.thegettysburgexperience.com/dr-michael-jacobs-gettysburgs-weatherman"
src weather-historynet-heat.html "https://historynet.com/gettysburg-heat/"
src weather-ams-2024.html "https://ams.confex.com/ams/104ANNUAL/webprogram/Paper435374.html"
for f in weather-ecw-2023 weather-teachersfirst weather-gettysburg-experience-2018 weather-historynet-heat weather-ams-2024; do
  src_text "$f.html"
done
# The Itinerary of the Army of the Potomac, 5 June-31 July 1863 (1888): each
# corps' marches day by day, with hours of starting and arriving.
src itinerary-aop-1888.txt "$IA/itineraryofarmy00united/itineraryofarmy00united_djvu.txt"
# Battles and Leaders of the Civil War, vol. 3 (Century, 1887-88): the
# Gettysburg articles by Doubleday, Howard, Hancock, Hunt, Longstreet, Law,
# Imboden, Gregg and others.
src bl-3.txt "$IA/battlesleadersof03john/battlesleadersof03john_djvu.txt"
# The NPS Gettysburg pages: the overview, the first day's field, the lines,
# East Cavalry Field, the town, the cemetery, Meade and Lee.
for p in gettysburg-overview first-days-battlefield confederate-line us-line east-cavalry-field town cemetery; do
  src "nps-$p.html" "https://www.nps.gov/gett/learn/historyculture/$p.htm"
  src_text "nps-$p.html"
done
# (the same file and name as fetch.d/forces.sh)
src nps-meade-and-lee-at-gettysburg.html "https://www.nps.gov/articles/000/meade-and-lee-at-gettysburg.htm"
src_text nps-meade-and-lee-at-gettysburg.html
# The American Battlefield Trust: the battle page, and its articles on the
# cavalry in the campaign and on myths of the battle.
src abt-gettysburg.html "https://www.battlefields.org/learn/civil-war/battles/gettysburg"
src_text abt-gettysburg.html
for p in mount-cavalry-operations-gettysburg-campaign 7-gettysburg-myths-and-misconceptions 10-facts-gettysburg; do
  src "abt-$p.html" "https://www.battlefields.org/learn/articles/$p"
  src_text "abt-$p.html"
done
# English Wikipedia (names as in fetch.d/forces.sh, which fetches some of
# the same articles).
for p in Battle_of_Gettysburg "Battle_of_Gettysburg,_first_day" "Battle_of_Gettysburg,_second_day" \
         "Pickett's_Charge" "Battle_of_Gettysburg,_third_day_cavalry_battles" "Culp's_Hill" \
         East_Cemetery_Hill Little_Round_Top "Devil's_Den" Cemetery_Hill Gettysburg_campaign \
         Battle_of_Chancellorsville Retreat_from_Gettysburg Standard_time; do
  f=$(echo "$p" | tr -d "(),.'" | tr ':' '-')
  p=$(echo "$p" | sed "s/(/%28/g; s/)/%29/g; s/,/%2C/g; s/'/%27/g; s/:/%3A/g")
  if [ -s "downloads/wp-$f.json" ] && [ -s "downloads/wp-$f.wikitext" ] && [ -z "$REFETCH" ]; then continue; fi
  src "wp-$f.json" "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&formatversion=2&redirects=1&titles=$p"
  src "wp-$f.wikitext" "https://en.wikipedia.org/w/index.php?title=$p&action=raw"
  sleep 5 # Wikipedia limits the request rate
done

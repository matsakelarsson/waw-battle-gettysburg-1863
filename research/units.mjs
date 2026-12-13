// The units of battle.yaml and their tracks over the three days, from
// notes/forces.md (who, how many, how wide), notes/chronology.md (when: the
// step ids A1… for 1 July, B… for 2 July, C… for 3 July) and
// notes/topography.md (where: the places and their lon/lat). The clock is the
// recommended one of notes/time-of-day.md. Where a unit stood between the
// moments the sources describe is a sketch, and the notes say so.
// Run by assemble.mjs; prints YAML, and warns on stderr of a point outside the
// view or a track out of time order.
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { kx, ky } from './dem.mjs';

const { view } = YAML.parse(readFileSync(new URL('battle.in.yaml', import.meta.url), 'utf8').split('\n').find((l) => l.startsWith('view:')));
const half = [(view.size_km[0] * 500) / kx, (view.size_km[1] * 500) / ky];
const warn = (m) => process.stderr.write(m + '\n');
const T = (s) => { const [d, hm] = s.split(' '); return `1863-07-0${d}T${hm}`; };
const minutes = (s) => { const [d, hm] = s.split(' '), [h, m] = hm.split(':'); return (+d - 1) * 1440 + +h * 60 + +m; };

const units = [];
/**
 * A unit; `pts` are [time "d hh:mm", [lon, lat], facing, frontage_m, depth_m, state, note?]. A frontage or depth
 * left null carries the last one on (the format does not: each point falls back to the type's default).
 */
function U(id, side, name, short, type, echelon, strength, commander, pts) { units.push({ id, side, name, short, type, echelon, strength, commander, pts }); }
const col = (n = 1) => [60, 250 * n];   // a brigade or division in column of march

// ======================= Union =======================

// Buford's cavalry, 1 July: dismounted on McPherson's Ridge until the I Corps came (A2, A3), then on the flanks; gone to Westminster on 2 July.
U('us-gamble', 'us', "Gamble's cavalry brigade (dismounted)", 'Gamble', 'cavalry', 'brigade', 1600, null, [
  ['1 05:00', [-77.2525, 39.8330], 270, 1100, 20, 'formed', "Buford's First Brigade, dismounted on McPherson's Ridge with pickets out west towards Marsh Creek (A2). Buford had 'one man per yard' (forces.md)."],
  ['1 07:30', [-77.2525, 39.8330], 270, null, null, 'engaged', "Gamble's picket reports the enemy coming from Cashtown: 'About 8 o'clock' (OR 27.1, p. 934); the first shots about 7:30 in modern accounts (A2)."],
  ['1 10:20', [-77.2525, 39.8330], 270, null, null, 'engaged'],
  ['1 10:40', [-77.2470, 39.8270], 250, 600, 20, 'formed', 'Relieved by the I Corps, to the south flank by the Fairfield road (A3; place a sketch).'],
  ['1 15:50', [-77.2455, 39.8235], 250, null, null, 'engaged', "Behind 'a low stone fence' south of the Seminary, helping hold Pender's attack for a time (OR 27.1, p. 927)."],
  ['1 16:30', [-77.2380, 39.8170], 270, 800, 30, 'formed', 'West and south of Cemetery Hill for the night (place inferred).'],
  ['2 11:30', [-77.2380, 39.8170], 180, null, null, 'moving', "Most of Buford's division leaves for Westminster, uncovering the left (people.md)."],
  ['2 12:00', [-77.2330, 39.7930], 180, 60, 300, 'gone'],
]);
U('us-devin', 'us', "Devin's cavalry brigade (dismounted)", 'Devin', 'cavalry', 'brigade', 1150, null, [
  ['1 05:00', [-77.2500, 39.8425], 300, 1000, 20, 'formed', "Buford's Second Brigade, north of the pike towards the Mummasburg road (forces.md)."],
  ['1 10:00', [-77.2500, 39.8425], 300, null, null, 'engaged'],
  ['1 11:00', [-77.2330, 39.8470], 0, 900, 20, 'formed', 'Moved to the north of the town, watching the roads from Carlisle and Harrisburg (place a sketch).'],
  ['1 13:00', [-77.2290, 39.8500], 20, null, null, 'engaged'],
  ['1 13:25', [-77.2215, 39.8470], 160, 60, 250, 'moving'],
  ['1 14:00', [-77.2225, 39.8400], 45, 700, 30, 'formed', 'Gives the ground to the XI Corps and covers its right towards Rock Creek (sketch).'],
  ['1 15:30', [-77.2225, 39.8400], 45, null, null, 'moving', "Falls back as Early's division comes down the Harrisburg road (sketch)."],
  ['1 16:15', [-77.2400, 39.8090], 270, 600, 30, 'formed', 'Back round the town to the left of Cemetery Hill, beside Gamble for the night (sketch).'],
  ['2 11:30', [-77.2400, 39.8090], 180, null, null, 'moving'],
  ['2 12:00', [-77.2330, 39.7930], 180, 60, 300, 'gone'],
]);

// The I Corps, 1 July (A3–A11), then Culp's Hill and Cemetery Hill.
U('us-iron', 'us', 'Iron Brigade (less the 6th Wisconsin)', 'Iron Brigade', 'infantry', 'brigade', 1545, null, [
  ['1 09:40', [-77.2420, 39.8240], 330, ...col(), 'moving', "Meredith's 2nd, 7th Wisconsin, 19th Indiana and 24th Michigan, turned off the Emmitsburg road across the fields (OR 27.1, pp. 265–266)."],
  ['1 10:05', [-77.2470, 39.8330], 280, ...col(), 'moving'],
  ['1 10:15', [-77.2505, 39.8343], 270, 460, 10, 'engaged', "Into Herbst's woods against Archer, before the line is formed (A4, A5)."],
  ['1 10:35', [-77.2555, 39.8340], 270, null, null, 'engaged', "Archer's brigade driven back over Willoughby Run; Archer himself taken by Private Patrick Maloney of the 2nd Wisconsin (OR 27.1, p. 245)."],
  ['1 11:15', [-77.2535, 39.8340], 270, null, null, 'formed', "Holding Herbst's woods along the run through the midday lull (A7)."],
  ['1 14:30', [-77.2535, 39.8340], 270, null, null, 'engaged', "Pettigrew's North Carolinians come over the run; the fight of the afternoon (A9)."],
  ['1 15:30', [-77.2505, 39.8338], 270, 400, 10, 'engaged', "Driven back to the east edge of the woods; the 24th Michigan loses about four men in five (forces.md)."],
  ['1 15:50', [-77.2455, 39.8310], 270, 350, 10, 'engaged', "A last stand at the Seminary: 'at 3.45 o'clock I ordered the command to retire' (Wadsworth, OR 27.1, p. 266)."],
  ['1 16:20', [-77.2330, 39.8290], 135, 80, 200, 'routed', 'Back through the town, losing many prisoners (A11).'],
  ['1 16:50', [-77.2217, 39.8219], 45, 300, 10, 'formed', "Sent to Culp's Hill, which Wadsworth's men hold first (A12)."],
]);
U('us-railcut', 'us', '6th Wisconsin, 95th and 84th New York', 'Railroad cut', 'infantry', 'brigade', 900, null, [
  ['1 10:00', [-77.2465, 39.8352], 270, ...col(0.5), 'moving', "Doubleday's reserve: the 6th Wisconsin, with the 95th New York and the 14th Brooklyn (84th New York) (A6)."],
  ['1 10:50', [-77.2475, 39.8360], 0, 270, 10, 'moving', 'Sent north of the pike against Davis, who has turned Cutler\'s flank (A6).'],
  ['1 11:00', [-77.2480, 39.8372], 0, null, null, 'engaged', "Davis's men 'took refuge in a railroad cut … from which they opened a murderous fire upon us' (Dawes, OR 27.1, p. 276). The 6th Wisconsin takes the cut, the colours and many of the 2nd Mississippi."],
  ['1 11:30', [-77.2485, 39.8385], 300, null, null, 'formed'],
  ['1 14:30', [-77.2485, 39.8385], 300, null, null, 'engaged'],
  ['1 15:50', [-77.2455, 39.8340], 300, null, null, 'engaged'],
  ['1 16:20', [-77.2340, 39.8312], 135, 60, 150, 'routed'],
  ['1 16:50', [-77.2200, 39.8225], 45, 250, 10, 'formed', "To Culp's Hill with the rest of Wadsworth's division."],
]);
U('us-cutler', 'us', "Cutler's brigade", 'Cutler', 'infantry', 'brigade', 1580, null, [
  ['1 09:50', [-77.2455, 39.8325], 300, ...col(), 'moving', "The first infantry on the field, with Hall's battery: 'about 10 a. m.' (Wadsworth, OR 27.1, pp. 265–266)."],
  ['1 10:10', [-77.2520, 39.8395], 270, 470, 10, 'engaged', 'North of the pike on McPherson\'s Ridge; Davis turns its right. The 147th New York, cut off, loses 207 of 380 in half an hour (OR 27.1, p. 282).'],
  ['1 10:45', [-77.2450, 39.8400], 290, 400, 20, 'routed', "Back to Sheads' woods on Seminary Ridge (A6)."],
  ['1 11:30', [-77.2450, 39.8400], 290, null, null, 'formed'],
  ['1 14:15', [-77.2450, 39.8410], 300, null, null, 'engaged', "Rodes's brigades come on from Oak Hill (A8)."],
  ['1 15:50', [-77.2440, 39.8380], 300, null, null, 'engaged'],
  ['1 16:15', [-77.2330, 39.8300], 135, 60, 150, 'routed'],
  ['1 16:50', [-77.2190, 39.8230], 45, 400, 10, 'formed', "To Culp's Hill."],
]);
U('us-robinson', 'us', "Robinson's division", 'Robinson', 'infantry', 'division', 3000, null, [
  ['1 12:30', [-77.2430, 39.8260], 330, ...col(2), 'moving', "Robinson's division 'reached the field at one o'clock' (Bachelder 1873)."],
  ['1 13:00', [-77.2440, 39.8310], 330, ...col(2), 'moving'],
  ['1 13:30', [-77.2411, 39.8457], 300, 700, 10, 'formed', 'On Oak Ridge behind a stone wall, facing the attack from Oak Hill (A8).'],
  ['1 14:15', [-77.2411, 39.8457], 300, null, null, 'engaged', "Iverson's brigade walks into its fire: 'His dead lay in a distinctly marked line of battle' (Rodes, OR 27.2, p. 553)."],
  ['1 15:30', [-77.2415, 39.8420], 320, 700, 10, 'engaged', 'Pressed from the north and west as Rodes and Heth come on together.'],
  ['1 16:00', [-77.2365, 39.8320], 140, 80, 250, 'routed', 'Back through the town (A11).'],
  ['1 16:40', [-77.2318, 39.8160], 270, 350, 20, 'formed', 'Rallied on Cemetery Hill, on its west slope where it runs into Cemetery Ridge (place a sketch).'],
  ['2 09:00', [-77.2318, 39.8160], 270, null, null, 'formed'],
  ['3 11:00', [-77.2330, 39.8165], 270, 400, 20, 'formed', 'In support behind Ziegler\'s Grove (sketch).'],
]);
U('us-rowley', 'us', "Doubleday's division (Biddle, Stone)", 'Rowley', 'infantry', 'division', 2675, null, [
  ['1 11:30', [-77.2440, 39.8280], 300, ...col(2), 'moving', "Doubleday's own division under Rowley 'arrived on the field at twelve o'clock' (Bachelder 1873)."],
  ['1 12:00', [-77.2500, 39.8310], 270, 800, 10, 'formed', "On McPherson's Ridge south of the woods and at the McPherson farm (Stone's Pennsylvanians; one block drawn for the two brigades)."],
  ['1 14:30', [-77.2500, 39.8310], 270, null, null, 'engaged', "Heth's division renews the attack (A9). Doubleday's report puts it 'About 4 p. m.': 'the enemy … advanced in large numbers … overlapping our left for a third of a mile' (OR 27.1, p. 250)."],
  ['1 15:25', [-77.2500, 39.8310], 270, null, null, 'engaged'],
  ['1 15:45', [-77.2455, 39.8295], 270, 600, 10, 'engaged', 'Back to the barricade at the Seminary (A9).'],
  ['1 16:15', [-77.2340, 39.8290], 120, 80, 250, 'routed'],
  ['1 16:45', [-77.2318, 39.8195], 270, 300, 20, 'formed', 'On the west slope of Cemetery Hill, behind the guns (sketch).'],
]);
U('us-stannard', 'us', "Stannard's Vermont brigade", 'Stannard', 'infantry', 'brigade', 1950, null, [
  ['2 07:00', [-77.2310, 39.8080], 270, 560, 10, 'formed', 'Nine-months men from Vermont, joined the I Corps on the evening of 1 July (forces.md); in reserve behind Cemetery Ridge.'],
  ['3 12:00', [-77.2380, 39.8075], 260, null, null, 'formed', 'Forward of the ridge south of the copse of trees (sketch).'],
  ['3 15:25', [-77.2380, 39.8075], 260, null, null, 'engaged'],
  ['3 15:35', [-77.2385, 39.8095], 320, 350, 10, 'engaged', "Two regiments wheel right and take Pickett's right flank (Stannard, OR 27.1, p. 349; Hunt, p. 239)."],
  ['3 16:15', [-77.2380, 39.8075], 270, 560, null, 'formed'],
]);

// The XI Corps (A7, A10, A11; B12).
U('us-barlow', 'us', "Barlow's division", 'Barlow', 'infantry', 'division', 2476, null, [
  ['1 12:40', [-77.2300, 39.8250], 0, ...col(2), 'moving', "'At 1 p.m., two divisions of this corps … hurried through the town' (Jacobs 1864)."],
  ['1 13:05', [-77.2310, 39.8320], 0, ...col(2), 'moving'],
  ['1 13:45', [-77.2264, 39.8452], 30, 700, 10, 'formed', "Barlow pushes forward onto the knoll beyond Rock Creek's branch, ahead of the rest of the corps (A10)."],
  ['1 15:00', [-77.2264, 39.8452], 30, null, null, 'engaged', "Gordon's Georgians come down the Harrisburg road: Barlow's division is routed and Barlow 'severely wounded' and taken (Early, OR 27.2, pp. 468–469)."],
  ['1 15:30', [-77.2285, 39.8400], 20, 500, 30, 'routed'],
  ['1 16:00', [-77.2300, 39.8320], 180, 80, 200, 'routed'],
  ['1 16:30', [-77.2262, 39.8228], 45, 300, 20, 'formed', "Under Ames, on East Cemetery Hill behind a stone wall (Tilberg and Pfanz 5G, topography.md 7)."],
  ['2 19:45', [-77.2262, 39.8228], 45, null, null, 'engaged', "Hays's Louisianans and Avery's North Carolinians come up East Cemetery Hill to the guns (B12)."],
  ['2 21:30', [-77.2262, 39.8228], 45, null, null, 'formed', "'At 9.30 p. m. the old position was resumed' (Howard, OR 27.1, p. 706)."],
]);
U('us-schurz', 'us', "Schurz's division", 'Schurz', 'infantry', 'division', 3111, null, [
  ['1 12:40', [-77.2310, 39.8250], 0, ...col(2), 'moving', 'Under Schimmelfennig while Schurz commands the corps.'],
  ['1 13:10', [-77.2325, 39.8340], 0, ...col(2), 'moving'],
  ['1 13:45', [-77.2335, 39.8430], 345, 900, 10, 'formed', 'On the open plain north of the town, its left towards Oak Hill in the air (A10).'],
  ['1 14:45', [-77.2335, 39.8430], 345, null, null, 'engaged', "'About this time (2.45 p. m.) the enemy showed himself in force in front of the Eleventh Corps' (Howard, OR 27.1, p. 703): Doles from the north-west."],
  ['1 15:45', [-77.2320, 39.8370], 0, 700, 20, 'routed'],
  ['1 16:15', [-77.2305, 39.8290], 180, 80, 200, 'routed'],
  ['1 16:40', [-77.2302, 39.8238], 15, 350, 20, 'formed', 'Cemetery Hill, facing the town.'],
]);
U('us-steinwehr', 'us', "Von Steinwehr's division (Coster, Smith)", 'Steinwehr', 'infantry', 'division', 2860, null, [
  ['1 12:00', [-77.2290, 39.8180], 0, ...col(2), 'moving'],
  ['1 12:30', [-77.2340, 39.8215], 300, 450, 20, 'formed', "Kept on Cemetery Hill by Howard as the reserve and rallying point (OR 27.1, p. 702). (Coster's brigade, sent to the brickyard at the end, is not drawn apart.)"],
  ['2 19:45', [-77.2340, 39.8215], 300, null, null, 'engaged'],
  ['2 21:00', [-77.2340, 39.8215], 300, null, null, 'formed'],
]);
U('us-art-cemhill', 'us', 'Guns on Cemetery Hill (about 40)', 'Cemetery Hill guns', 'artillery', 'brigade', 1200, null, [
  ['1 12:30', [-77.2290, 39.8212], 0, 300, 46, 'formed', "Wiedrich's battery 'placed on the hill in front of the cemetery entrance' (Hunt, OR 27.1, p. 230); more come up as the corps fall back."],
  ['1 16:30', [-77.2288, 39.8215], 20, 600, 46, 'formed', 'Osborn and Wainwright, about forty guns (forces.md).'],
  ['2 16:00', [-77.2288, 39.8215], 40, null, null, 'engaged', "Duel with Latimer's guns on Benner's Hill (B11)."],
  ['2 17:15', [-77.2288, 39.8215], 40, null, null, 'formed'],
  ['2 19:45', [-77.2288, 39.8215], 40, null, null, 'engaged', "'a rebel brigade charged from the town upon the hill and upon Captain Wiedrich's battery' (Osborn, OR 27.1, p. 749)."],
  ['2 21:00', [-77.2288, 39.8215], 40, null, null, 'formed'],
  ['3 13:00', [-77.2292, 39.8212], 250, 300, null, 'engaged', 'The cannonade, firing into the flank of the Confederate guns on Seminary Ridge.'],
  ['3 14:30', [-77.2292, 39.8212], 250, null, null, 'formed', "'At 2.30 p. m. we ceased our artillery fire' (Howard, OR 27.1, p. 706)."],
  ['3 15:10', [-77.2292, 39.8212], 250, null, null, 'engaged', "Into the flank of Pettigrew's and Trimble's lines."],
  ['3 16:00', [-77.2292, 39.8212], 250, null, null, 'formed'],
]);

// The XII Corps on Culp's Hill (A14, B1, B11, C1).
U('us-greene', 'us', "Greene's brigade", 'Greene', 'infantry', 'brigade', 1425, null, [
  ['1 19:30', [-77.2240, 39.8160], 0, ...col(), 'moving', "Geary's division of the XII Corps, from Two Taverns (OR 27.1, p. 825)."],
  ['1 19:50', [-77.2240, 39.8160], 0, null, null, 'formed', 'Halted for the night (place a sketch).'],
  ['2 06:00', [-77.2200, 39.8199], 80, 600, 10, 'formed', "Greene's New Yorkers dig in on Culp's Hill: 'By 12 o'clock we had a good cover for the men' (OR 27.1, p. 856)."],
  ['2 18:50', [-77.2198, 39.8190], 80, 800, 8, 'formed', "Alone on the hill: the rest of the XII Corps is ordered away to the left 'at 6.30 p. m.'; Greene stretches his line into the empty works (OR 27.1, p. 856)."],
  ['2 19:00', [-77.2198, 39.8190], 80, null, null, 'engaged', "'attacked on the whole of our front by a large force a few minutes before 7 p. m. … four distinct charges between 7 and 9.30 p. m.' (Greene, OR 27.1, p. 856)."],
  ['2 22:00', [-77.2200, 39.8199], 80, 600, 10, 'formed', "Geary: the enemy 'discontinued their attack at about 10 p. m.' (OR 27.1, p. 827)."],
  ['3 04:00', [-77.2200, 39.8199], 80, null, null, 'engaged', "The Union guns open on Culp's Hill at dawn (C1)."],
  ['3 10:30', [-77.2200, 39.8199], 80, null, null, 'engaged', "'continued until 10.30 a. m.' (Greene, OR 27.1, p. 857)."],
  ['3 11:00', [-77.2200, 39.8199], 80, null, null, 'formed'],
]);
U('us-geary', 'us', "Geary's division (Candy, Kane)", 'Geary', 'infantry', 'division', 2500, null, [
  ['1 19:30', [-77.2250, 39.8125], 0, ...col(1.5), 'moving'],
  ['1 19:50', [-77.2250, 39.8125], 0, null, null, 'formed', 'Halted for the night (place a sketch).'],
  ['2 06:00', [-77.2185, 39.8180], 100, 700, 50, 'formed', "On Culp's Hill south of Greene (B1)."],
  ['2 18:40', [-77.2180, 39.8150], 190, ...col(1.5), 'moving', 'Ordered to the left with the rest of the XII Corps at 6.30 (Greene, OR 27.1, p. 856); where it went is a sketch.'],
  ['2 19:30', [-77.2120, 39.8020], 190, ...col(1.5), 'moving'],
  ['2 22:30', [-77.2150, 39.8080], 0, ...col(1.5), 'moving', 'Back in the dark.'],
  ['2 23:00', [-77.2185, 39.8150], 340, ...col(1.5), 'moving'],
  ['2 23:20', [-77.2212, 39.8192], 80, 400, 50, 'formed', "Back behind Greene's line, its own works on the lower hill taken (place a sketch)."],
  ['3 03:30', [-77.2212, 39.8192], 80, null, null, 'engaged', "'at 3.30 a. m. (early dawn) a simultaneous attack was made by artillery and the infantry' (Geary, OR 27.1, p. 828)."],
  ['3 10:30', [-77.2212, 39.8192], 80, null, null, 'engaged'],
  ['3 11:00', [-77.2212, 39.8192], 80, null, null, 'formed', "'by 11 o'clock the line was reestablished' (Bachelder 1873)."],
]);
U('us-williams', 'us', "Williams's division (under Ruger)", 'Williams', 'infantry', 'division', 5260, null, [
  ['1 19:00', [-77.2080, 39.8150], 270, ...col(2), 'moving', 'The XII Corps comes up the Baltimore pike; the division towards Wolf\'s Hill (A14; place a sketch).'],
  ['1 19:20', [-77.2080, 39.8150], 270, null, null, 'formed'],
  ['2 06:00', [-77.2170, 39.8155], 110, 1000, 30, 'formed', "The lower hill and the woods by Spangler's Spring (B1)."],
  ['2 18:30', [-77.2165, 39.8130], 240, ...col(2), 'moving', "Ordered to the left 'at 6.30 p. m.' (Greene, OR 27.1, p. 856), leaving its works empty."],
  ['2 19:30', [-77.2325, 39.7985], 270, 800, 30, 'formed', 'Behind the broken left, near the George Weikert farm (sketch).'],
  ['2 22:00', [-77.2240, 39.8100], 60, ...col(2), 'moving'],
  ['2 23:59', [-77.2195, 39.8120], 50, 800, 30, 'formed', "Back on the pike, it finds its works on the lower hill taken: 'I did not learn this state of affairs until nearly 12 o'clock at night' (Williams, OR 27.1, p. 775)."],
  ['3 04:00', [-77.2185, 39.8130], 50, null, null, 'engaged', 'The guns open at dawn; the fight for the lower hill (C1).'],
  ['3 10:00', [-77.2178, 39.8140], 60, 600, null, 'engaged', "The 2nd Massachusetts and 27th Indiana charge across Spangler's meadow (C1)."],
  ['3 11:00', [-77.2170, 39.8155], 110, 800, null, 'formed', "Slocum: 'regaining possession of our entire line of intrenchments' (OR 27.1, p. 761)."],
]);

// The II Corps on Cemetery Ridge (B1, B8, B10, C3–C5).
U('us-hays', 'us', "Hays's division (Smyth)", 'Hays', 'infantry', 'division', 1198, null, [
  ['2 06:00', [-77.2320, 39.8083], 0, ...col(1.5), 'moving', "The II Corps up the Taneytown road 'about 7 a. m.' (Hancock, OR 27.1, p. 369)."],
  ['2 07:00', [-77.2352, 39.8148], 270, 240, 10, 'formed', "At Ziegler's Grove and the Bryan farm, behind a stone wall (topography.md 7)."],
  ['3 05:00', [-77.2352, 39.8148], 270, 240, 10, 'formed', "Smyth's brigade at the wall by the Bryan barn; Hays held about 260 yards of it (forces.md)."],
  ['3 15:30', [-77.2352, 39.8148], 270, null, null, 'engaged', "Pettigrew's and Trimble's lines reach the Emmitsburg road in front: the wall holds."],
  ['3 16:00', [-77.2355, 39.8148], 270, null, null, 'formed'],
]);
U('us-carroll', 'us', "Carroll's brigade", 'Carroll', 'infantry', 'brigade', 940, null, [
  ['2 06:00', [-77.2305, 39.8053], 0, ...col(), 'moving'],
  ['2 07:00', [-77.2335, 39.8152], 270, 250, 20, 'formed', "Hays's second line at Ziegler's Grove (place a sketch)."],
  ['2 20:00', [-77.2335, 39.8152], 270, null, null, 'formed'],
  ['2 20:20', [-77.2278, 39.8215], 45, 200, 20, 'engaged', "Crosses to East Cemetery Hill: 'it being perfectly dark … I had to find the enemy's line entirely by their fire' (Carroll, OR 27.1, p. 457)."],
  ['2 21:30', [-77.2278, 39.8215], 45, null, null, 'formed', 'Stays on East Cemetery Hill.'],
]);
U('us-willard', 'us', "Willard's brigade", 'Willard', 'infantry', 'brigade', 1510, null, [
  ['2 06:00', [-77.2305, 39.8029], 0, ...col(), 'moving'],
  ['2 07:00', [-77.2320, 39.8122], 270, 450, 20, 'formed', "Hays's third brigade, New Yorkers, in reserve (place a sketch)."],
  ['2 18:45', [-77.2360, 39.8050], 240, null, null, 'moving', 'Led by Hancock against Barksdale as he comes towards the ridge (B9).'],
  ['2 19:00', [-77.2390, 39.8045], 240, null, null, 'engaged', 'Barksdale is stopped near Plum Run and falls mortally wounded; Willard is killed (B9).'],
  ['2 19:30', [-77.2320, 39.8060], 270, null, null, 'formed'],
  ['3 08:00', [-77.2340, 39.8160], 270, null, null, 'formed', "Back to Ziegler's Grove behind Hays (sketch)."],
]);
U('us-webb', 'us', 'Philadelphia Brigade', 'Webb', 'infantry', 'brigade', 1250, null, [
  ['2 06:00', [-77.2305, 39.8005], 0, ...col(), 'moving'],
  ['2 07:00', [-77.2361, 39.8130], 270, 380, 60, 'formed', 'At the Angle, where the stone wall turns: the 69th Pennsylvania at the wall, the 72nd behind (forces.md).'],
  ['2 19:00', [-77.2361, 39.8130], 270, null, null, 'engaged', "Wright's Georgians come up to the crest near the copse of trees (B10); 'The enemy made the assault of the 2d at about 6.30 p. m.' (Webb, OR 27.1, p. 427)."],
  ['2 19:40', [-77.2361, 39.8130], 270, null, null, 'formed'],
  ['3 15:20', [-77.2361, 39.8130], 270, null, null, 'engaged', "'At 3 o'clock the enemy's line of battle left the woods in our front; moved in perfect order across the Emmitsburg road' (Webb, OR 27.1, p. 428)."],
  ['3 15:35', [-77.2360, 39.8137], 270, 300, 60, 'engaged', 'Armistead crosses the wall with about a hundred men (C5).'],
  ['3 16:00', [-77.2361, 39.8130], 270, 380, 60, 'formed'],
]);
U('us-gibbon', 'us', "Gibbon's division (Harrow, Hall)", 'Gibbon', 'infantry', 'division', 2068, null, [
  ['2 06:00', [-77.2305, 39.7975], 0, ...col(1.5), 'moving'],
  ['2 07:00', [-77.2362, 39.8080], 270, 560, 20, 'formed', 'South of the copse of trees (forces.md).'],
  ['2 19:00', [-77.2362, 39.8080], 270, null, null, 'engaged'],
  ['2 19:40', [-77.2362, 39.8080], 270, null, null, 'formed'],
  ['3 15:25', [-77.2362, 39.8080], 270, null, null, 'engaged', "Pickett's right comes on against it; Hall's brigade then closes in to the right on the men over the wall (Hall, OR 27.1, p. 440)."],
  ['3 15:40', [-77.2360, 39.8091], 280, 400, null, 'engaged', "'the contest raged with almost unparalleled ferocity for nearly an hour, when the enemy was routed' (Harrow, OR 27.1, p. 420)."],
  ['3 16:10', [-77.2362, 39.8080], 270, 560, null, 'formed'],
]);
U('us-1mn', 'us', '1st Minnesota', '1st Minn.', 'infantry', 'regiment', 262, null, [
  ['2 06:00', [-77.2305, 39.79525], 0, ...col(0.3), 'moving'],
  ['2 07:00', [-77.2365, 39.8052], 270, 70, 4, 'formed', "Eight companies, 262 men (forces.md), south of Gibbon's line (place a sketch)."],
  ['2 19:00', [-77.2365, 39.8052], 240, null, null, 'moving', "Hancock sends 'the only troops at hand' at Wilcox's brigade to buy minutes (B10; time from the order of the brigades, a sketch)."],
  ['2 19:05', [-77.2388, 39.8062], 240, null, null, 'engaged', 'At Plum Run they stop the Alabamians long enough for the reserves to come.'],
  ['2 19:20', [-77.2368, 39.8054], 60, 50, 6, 'routed', 'Of the 262 who charged, 215 are hit within minutes (chronology.md F).', 47],
  ['2 19:40', [-77.2350, 39.8051], 270, 30, 4, 'formed'],
  ['3 08:00', [-77.2362, 39.8109], 270, 30, 4, 'formed', 'Rejoined by its detached companies C and F, whose strength is not given (forces.md), on the ridge by the copse (sketch).'],
  ['3 15:20', [-77.2362, 39.8109], 270, null, null, 'engaged'],
  ['3 15:35', [-77.2360, 39.8112], 290, null, null, 'engaged', "Into the fight at the copse; Private Marshall Sherman takes the 28th Virginia's colours (chronology.md F)."],
  ['3 16:10', [-77.2362, 39.8109], 270, null, null, 'formed'],
]);
U('us-caldwell', 'us', "Caldwell's division", 'Caldwell', 'infantry', 'division', 3212, null, [
  ['2 06:00', [-77.2305, 39.7925], 0, ...col(2), 'moving'],
  ['2 06:45', [-77.2310, 39.8030], 0, ...col(2), 'moving'],
  ['2 07:00', [-77.2360, 39.8030], 270, 300, 150, 'formed', 'The left of the II Corps on Cemetery Ridge (B1), drawn massed (place a sketch).'],
  ['2 17:20', [-77.2358, 39.8030], 220, ...col(2), 'moving', "'between 4 and 5 o'clock, I received orders to report with my command to General Sykes' (Caldwell, OR 27.1, p. 379)."],
  ['2 17:50', [-77.2428, 39.7980], 230, 800, 10, 'engaged', 'Cross, the Irish Brigade, Zook and Brooke sweep the Wheatfield and Stony Hill (B8).'],
  ['2 18:40', [-77.2370, 39.7995], 60, 600, 30, 'routed', 'Taken in flank from the Peach Orchard side as the salient falls (B8).'],
  ['2 19:30', [-77.2340, 39.8017], 270, 600, 10, 'formed', 'Back on the ridge behind the guns (place a sketch).'],
]);

// The III Corps (A14, B3, B5–B10).
U('us-humphreys', 'us', "Humphreys's division", 'Humphreys', 'infantry', 'division', 4935, null, [
  ['2 01:00', [-77.2390, 39.8020], 30, ...col(2), 'moving', 'Up the Emmitsburg road in the night (A14).'],
  ['2 01:40', [-77.2360, 39.7995], 270, 400, 150, 'formed', 'On Cemetery Ridge, the right of the III Corps (B1), drawn massed (place a sketch).'],
  ['2 15:30', [-77.2360, 39.7995], 260, null, null, 'moving', "'About 4 p. m., in compliance with General Sickles' orders, I moved my division forward' (Humphreys, OR 27.1, p. 532)."],
  ['2 16:00', [-77.2432, 39.8080], 290, 1000, 60, 'formed', 'Along the Emmitsburg road from the Klingel house north towards the Rogers house: half a mile ahead of the line Meade wanted (B3).'],
  ['2 18:30', [-77.2432, 39.8080], 290, null, null, 'engaged', "Barksdale's turn north from the Peach Orchard takes it in flank, and Anderson's brigades strike its front (B9, B10)."],
  ['2 19:00', [-77.2390, 39.8065], 80, 800, 50, 'routed', 'Back to the ridge, fighting.'],
  ['2 19:30', [-77.2335, 39.8075], 270, 600, 60, 'formed', "'It was now near dusk, and the contest for the day was closed' (Humphreys, OR 27.1, p. 533)."],
  ['3 08:00', [-77.2335, 39.8075], 270, 600, 60, 'formed', 'In reserve behind the ridge (sketch).'],
]);
U('us-graham', 'us', "Graham's brigade", 'Graham', 'infantry', 'brigade', 1516, null, [
  ['1 19:00', [-77.2385, 39.8000], 0, ...col(), 'moving', "Birney's division 'at 5.30 p. m.' (OR 27.1, p. 482); camps on the south of the ridge."],
  ['1 19:40', [-77.2360, 39.7951], 270, 480, 10, 'formed'],
  ['2 15:00', [-77.2360, 39.7951], 250, null, null, 'moving', 'Sickles moves his corps forward to the Peach Orchard (B3).'],
  ['2 15:30', [-77.2490, 39.8020], 250, 480, 10, 'formed', "In Sherfy's peach orchard, the salient of the new line, facing west and south."],
  ['2 16:00', [-77.2490, 39.8020], 250, null, null, 'engaged', 'Under the fire of Longstreet\'s guns from the start (B5).'],
  ['2 18:15', [-77.2430, 39.8015], 60, 400, 30, 'routed', "Barksdale breaks the salient; the brigade 'held the peach orchard until nearly dusk' (Birney, OR 27.1, p. 483). Graham is wounded and taken."],
  ['2 18:45', [-77.2370, 39.8025], 70, 300, 40, 'routed'],
  ['2 19:30', [-77.2305, 39.8015], 270, 300, 40, 'formed', 'Rallied behind the ridge (place a sketch).'],
]);
U('us-ward', 'us', "Ward's brigade", 'Ward', 'infantry', 'brigade', 2190, null, [
  ['1 19:00', [-77.2392, 39.7950], 0, ...col(), 'moving'],
  ['1 19:40', [-77.2360, 39.7895], 270, 700, 10, 'formed'],
  ['2 15:00', [-77.2360, 39.7895], 250, null, null, 'moving'],
  ['2 15:30', [-77.2420, 39.7925], 240, 700, 10, 'formed', "On Houck's Ridge above Devil's Den, with Smith's battery (B6)."],
  ['2 16:40', [-77.2420, 39.7925], 240, null, null, 'engaged', "Robertson's Texans, Law's and then Benning's Georgians come on (B6): 'For an hour and upward … one of the hottest contests' (Robertson, OR 27.2, p. 404)."],
  ['2 18:00', [-77.2380, 39.7960], 60, 500, 30, 'routed', "Devil's Den falls about 18:00 (B6)."],
  ['2 18:30', [-77.2305, 39.7974], 270, 500, 30, 'formed', 'Rallied behind the ridge (place a sketch).'],
]);
U('us-detrobriand', 'us', "De Trobriand's brigade", 'De Trobriand', 'infantry', 'brigade', 1390, null, [
  ['1 19:00', [-77.2365, 39.7965], 0, ...col(), 'moving'],
  ['1 19:40', [-77.2330, 39.7930], 270, 440, 10, 'formed'],
  ['2 15:00', [-77.2330, 39.7930], 240, null, null, 'moving'],
  ['2 15:30', [-77.2426, 39.7952], 230, 440, 10, 'formed', 'At the south edge of the Wheatfield, between Stony Hill and Houck\'s Ridge (B8).'],
  ['2 17:00', [-77.2426, 39.7952], 230, null, null, 'engaged', "Kershaw's and Anderson's attacks come through the Rose woods (B8)."],
  ['2 18:00', [-77.2385, 39.7990], 60, 350, 30, 'routed'],
  ['2 18:30', [-77.2290, 39.7985], 270, 350, 30, 'formed', 'Rallied behind the ridge (place a sketch).'],
]);

// The V Corps (B1, B7, B8).
U('us-vincent', 'us', "Vincent's brigade (less the 20th Maine)", 'Vincent', 'infantry', 'brigade', 949, 'vincent', [
  ['2 07:00', [-77.2215, 39.8050], 220, ...col(0.7), 'formed', "The V Corps in reserve by the Baltimore pike, 'at 5 a. m.' (Slocum, OR 27.1, p. 759; place a sketch)."],
  ['2 16:00', [-77.2215, 39.8050], 220, ...col(0.7), 'moving', "'Somewhere near 4 p. m. a sharp cannonade … was the signal for a sudden and rapid movement of our whole division' (Chamberlain, OR 27.1, p. 622)."],
  ['2 16:30', [-77.2378, 39.7912], 230, 290, 10, 'formed', "Vincent takes the brigade onto Little Round Top's south spur 'without waiting for permission', minutes before the Alabamians and Texans (B7)."],
  ['2 16:45', [-77.2378, 39.7912], 230, null, null, 'engaged', "The enemy 'tried for an hour in vain to break the lines of the Forty-fourth New York and Eighty-third Pennsylvania' (Rice, OR 27.1, p. 617)."],
  ['2 18:40', [-77.2378, 39.7912], 230, null, null, 'formed', 'Under Rice after Vincent falls.'],
]);
U('us-20me', 'us', '20th Maine', '20th Maine', 'infantry', 'regiment', 386, 'chamberlain', [
  ['2 07:00', [-77.2205, 39.8059], 220, 40, 60, 'formed', "'We went into the fight with 386, all told' (Chamberlain, OR 27.1, p. 626)."],
  ['2 16:00', [-77.2205, 39.8059], 220, 40, 60, 'moving'],
  ['2 16:35', [-77.2366, 39.7900], 190, 100, 4, 'formed', 'The left end of the brigade and of the whole army, on the spur below the summit, facing Big Round Top (B7).'],
  ['2 17:00', [-77.2366, 39.7900], 190, null, null, 'engaged', "Oates's 15th Alabama, come 'over the top of the mountain' (OR 27.2, p. 392): 'for an hour the fighting was severe' (Chamberlain, OR 27.1, p. 624). The line is stretched and bent back."],
  ['2 18:15', [-77.2382, 39.7886], 220, 120, 4, 'engaged', 'Out of ammunition, the bayonet charge: the line swings down like a door on its right (B7; time a sketch, about 18:00–18:30).'],
  ['2 18:35', [-77.2366, 39.7900], 190, 100, 4, 'formed'],
  ['2 20:45', [-77.2380, 39.7878], 200, 60, 20, 'moving', "'It was now 9 p. m.': the regiment climbs Big Round Top in the dark (OR 27.1, p. 625)."],
  ['2 21:15', [-77.2390, 39.7866], 200, 100, 6, 'formed'],
]);
U('us-barnes', 'us', "Barnes's division (Tilton, Sweitzer)", 'Barnes', 'infantry', 'division', 2075, null, [
  ['2 07:00', [-77.2188, 39.8075], 220, ...col(1.5), 'formed'],
  ['2 16:00', [-77.2188, 39.8075], 220, ...col(1.5), 'moving'],
  ['2 16:40', [-77.2360, 39.7990], 260, ...col(1.5), 'moving', 'Down the Wheatfield road south of the II Corps (route a sketch).'],
  ['2 17:00', [-77.2461, 39.7982], 230, 450, 60, 'formed', 'Onto Stony Hill, beside the Wheatfield (B8).'],
  ['2 17:15', [-77.2461, 39.7982], 230, null, null, 'engaged', "Kershaw's South Carolinians come up through the Rose farm."],
  ['2 17:45', [-77.2405, 39.8010], 60, 250, 30, 'routed', 'Barnes withdraws it from Stony Hill, uncovering the troops beside it (chronology.md F).'],
  ['2 18:30', [-77.2275, 39.8085], 270, 450, 30, 'formed', 'Rallied behind the ridge (place a sketch).'],
]);
U('us-ayres', 'us', "Ayres's division (regulars, with Weed)", 'Ayres', 'infantry', 'division', 4025, null, [
  ['2 07:00', [-77.2148, 39.8111], 220, ...col(2), 'formed'],
  ['2 16:00', [-77.2148, 39.8111], 220, ...col(2), 'moving'],
  ['2 17:00', [-77.2358, 39.7940], 260, 1000, 60, 'formed', "On the north shoulder of Little Round Top; Weed's brigade to the summit, where Weed and Hazlett are killed (B7)."],
  ['2 18:15', [-77.2395, 39.7965], 240, null, null, 'moving'],
  ['2 18:30', [-77.2422, 39.7966], 240, 800, 60, 'engaged', "The regulars into the Wheatfield; 'This combat lasted till dusk' (Sykes, OR 27.1, p. 593)."],
  ['2 19:00', [-77.2370, 39.7950], 60, 700, 60, 'routed', 'Driven back across Plum Run, with heavy loss.'],
  ['2 19:30', [-77.2355, 39.7945], 260, 700, 60, 'formed'],
]);
U('us-crawford', 'us', 'Pennsylvania Reserves (Crawford)', 'Crawford', 'infantry', 'division', 2850, null, [
  ['2 12:00', [-77.2114, 39.8142], 220, ...col(1.5), 'formed', 'Up with the V Corps (time and place a sketch).'],
  ['2 16:30', [-77.2114, 39.8142], 220, ...col(1.5), 'moving'],
  ['2 17:30', [-77.2325, 39.7935], 250, 600, 60, 'formed', 'On the north slope of Little Round Top, behind Ayres.'],
  ['2 19:15', [-77.2395, 39.7960], 250, 800, null, 'engaged', "Counterattack down across Plum Run at dusk, 'gaining considerable ground' (Sykes, OR 27.1, p. 593)."],
  ['2 19:45', [-77.2405, 39.7970], 250, null, null, 'formed', 'At the stone wall along the Wheatfield\'s east edge.'],
  ['3 17:00', [-77.2438, 39.7978], 250, null, null, 'engaged', "Clears the Wheatfield front: 'This took place about 5 p. m., and with it ended the battle of Gettysburg' (Jacobs 1864)."],
  ['3 17:40', [-77.2420, 39.7975], 250, null, null, 'formed'],
]);
U('us-vi', 'us', 'VI Corps', 'VI Corps', 'infantry', 'corps', 13601, null, [
  ['2 14:00', [-77.2050, 39.8000], 300, ...col(4), 'moving', "'At 2 p. m. the Sixth Corps arrived, after a march of 32 miles' (Meade, OR 27.1, p. 116)."],
  ['2 15:30', [-77.2185, 39.7990], 300, 700, 120, 'formed', 'In reserve by the Baltimore pike.'],
  ['2 17:30', [-77.2280, 39.7950], 270, 700, 120, 'formed', 'Brigades sent to the left behind Little Round Top as the fight there grows; drawn as one block (sketch).'],
]);

// The guns of 3 July (C3–C5).
U('us-art-hazard', 'us', 'II Corps guns (Hazard), less Cushing', 'Hazard', 'artillery', 'brigade', 500, null, [
  ['3 08:00', [-77.2353, 39.8105], 270, 450, 46, 'formed', "'The morning of July 3 was quiet until about 8 o'clock' (Hazard, OR 27.1, p. 480)."],
  ['3 13:00', [-77.2353, 39.8105], 270, null, null, 'engaged', "Hancock has his own batteries answer the cannonade, against Hunt's wish to save ammunition (C3)."],
  ['3 14:45', [-77.2353, 39.8105], 270, null, null, 'formed', "'By 2.45 o'clock [the enemy] had silenced the Rhode Island battery and all the guns but one of Cushing's battery' (Webb, OR 27.1, p. 428)."],
  ['3 15:15', [-77.2353, 39.8105], 270, null, null, 'engaged', 'Fresh batteries and canister as the lines come over the Emmitsburg road.'],
  ['3 16:00', [-77.2353, 39.8105], 270, null, null, 'formed'],
]);
U('us-cushing', 'us', 'Battery A, 4th US Artillery', 'Cushing', 'artillery', 'company', 110, 'cushing', [
  ['3 08:00', [-77.2355, 39.8133], 270, 75, 46, 'formed', 'Six guns behind the Angle (forces.md).'],
  ['3 13:00', [-77.2355, 39.8133], 270, null, null, 'engaged'],
  ['3 14:45', [-77.2355, 39.8133], 270, 40, 30, 'formed', 'All but one or two guns silenced (Webb, OR 27.1, p. 428).'],
  ['3 15:15', [-77.2361, 39.8133], 270, 30, 20, 'engaged', 'The last guns run down to the wall, firing canister (C5).'],
  ['3 15:25', [-77.2361, 39.8133], 270, 30, 20, 'destroyed', 'Cushing is killed at his guns (C5).'],
]);
U('us-art-mcgilvery', 'us', "McGilvery's line of guns (41)", 'McGilvery', 'artillery', 'brigade', 400, null, [
  ['2 18:30', [-77.2368, 39.8020], 250, 400, 46, 'engaged', "The guns along Plum Run that held the gap after the Peach Orchard fell, until 'about 8 o'clock' (McGilvery, OR 27.1, p. 883)."],
  ['2 20:00', [-77.2365, 39.8017], 270, 700, 46, 'formed'],
  ['3 13:00', [-77.2365, 39.8017], 270, null, null, 'formed', "Hunt's order: hold fire, save it for the infantry (C3)."],
  ['3 15:05', [-77.2365, 39.8017], 290, null, null, 'engaged', "'At about 3 p. m. a line of battle of about 3,000 or 4,000 men appeared' (McGilvery, OR 27.1, p. 883): the guns take Pickett's right in flank."],
  ['3 16:00', [-77.2365, 39.8017], 270, null, null, 'formed'],
]);
U('us-cav-south', 'us', "Kilpatrick's cavalry (Farnsworth, Merritt)", 'Kilpatrick', 'cavalry', 'division', 3245, null, [
  ['3 12:30', [-77.2420, 39.7800], 300, ...col(2), 'moving', "Merritt 'about 12 m.' (OR 27.1, p. 943); Farnsworth at about 1 p.m. (C7)."],
  ['3 13:30', [-77.2490, 39.7810], 330, 1500, 30, 'formed', "South of Big Round Top and Bushman's Hill, against the right of Hood's division."],
  ['3 15:00', [-77.2490, 39.7810], 330, null, null, 'engaged'],
  ['3 17:15', [-77.2470, 39.7860], 340, 400, 60, 'engaged', "After Pickett's repulse, Kilpatrick orders Farnsworth to charge the infantry by the Bushman and Slyder farms; Farnsworth is killed (OR 27.1, p. 1005; hour a sketch)."],
  ['3 17:45', [-77.2440, 39.7810], 160, 1000, 40, 'routed'],
  ['3 18:15', [-77.2440, 39.7800], 330, 1000, 40, 'formed', "Merritt's fight 'was finally brought to a close by a heavy rain' (OR 27.1, p. 943)."],
]);

// ======================= Confederates =======================

// Heth's division (A1, A2, A5, A6, A9; C4, C5).
U('cs-archer', 'cs', "Archer's brigade", 'Archer', 'infantry', 'brigade', 1200, null, [
  ['1 07:30', [-77.2700, 39.8410], 100, ...col(), 'moving', "Heth's division on the Chambersburg pike from Cashtown, 'at 5 a. m.' (Heth, OR 27.2, p. 637)."],
  ['1 08:30', [-77.2640, 39.8370], 90, 380, 10, 'formed', 'Deployed south of the pike on Herr Ridge, pushing the cavalry back (A2).'],
  ['1 10:00', [-77.2580, 39.8345], 90, null, null, 'moving'],
  ['1 10:15', [-77.2560, 39.8342], 90, null, null, 'engaged', "Over Willoughby Run into Herbst's woods, where the Iron Brigade comes on 'before the line was formed' (A4)."],
  ['1 10:40', [-77.2605, 39.8340], 270, 300, 20, 'routed', "Driven back over the run; Archer and several hundred taken (OR 27.1, p. 266)."],
  ['1 11:15', [-77.2625, 39.8286], 90, 300, 10, 'formed'],
  ['1 14:30', [-77.2570, 39.8310], 90, null, null, 'engaged', "In the afternoon attack under Fry, south of Pettigrew (A9; place a sketch)."],
  ['1 16:00', [-77.2520, 39.8300], 90, null, null, 'formed'],
  ['3 12:00', [-77.2515, 39.8152], 90, 135, 10, 'formed', "Under Fry, the right of Pettigrew's line, next to Pickett's left (C2).", 500],
  ['3 15:00', [-77.2515, 39.8152], 85, null, null, 'moving', 'The lines step off about 3 p.m. (C4; Alexander puts it earlier, E8).'],
  ['3 15:20', [-77.2400, 39.8140], 85, null, null, 'moving'],
  ['3 15:32', [-77.2366, 39.8140], 90, 200, 10, 'engaged', 'At the wall just north of the Angle.'],
  ['3 15:50', [-77.2420, 39.8140], 270, 200, 30, 'routed'],
  ['3 16:20', [-77.2515, 39.8152], 90, 100, 20, 'formed'],
]);
U('cs-davis', 'cs', "Davis's brigade", 'Davis', 'infantry', 'brigade', 2305, null, [
  ['1 07:30', [-77.2720, 39.8420], 100, ...col(), 'moving'],
  ['1 08:30', [-77.2630, 39.8430], 90, 670, 10, 'formed', 'North of the pike (A2).'],
  ['1 10:15', [-77.2545, 39.8405], 90, null, null, 'engaged', "'About 10.30 o'clock a line of battle was formed' (Davis, OR 27.2, p. 649); it turns Cutler's right."],
  ['1 10:50', [-77.2485, 39.8382], 120, 400, 20, 'engaged', 'Into the railroad cut, which becomes a trap (A6).'],
  ['1 11:10', [-77.2560, 39.8410], 280, 400, 30, 'routed', 'Many of the 2nd Mississippi taken in the cut with their colours.'],
  ['1 11:45', [-77.2625, 39.8450], 90, 500, 10, 'formed'],
  ['1 15:00', [-77.2545, 39.8405], 90, null, null, 'engaged', "'About 3 p. m. a division of Lieutenant-General Ewell's corps came up on our left … and the brigade was again moved forward' (Davis, OR 27.2, p. 649)."],
  ['1 16:00', [-77.2480, 39.8390], 100, null, null, 'formed'],
  ['3 12:00', [-77.2515, 39.8203], 90, 325, 10, 'formed', "In Pettigrew's line (C2).", 1200],
  ['3 15:00', [-77.2515, 39.8203], 95, null, null, 'moving'],
  ['3 15:25', [-77.2395, 39.8160], 95, null, null, 'moving', 'Over the Emmitsburg road fences under canister.'],
  ['3 15:38', [-77.2368, 39.8155], 95, 350, 10, 'engaged', "Against Hays's wall by the Bryan barn."],
  ['3 15:55', [-77.2420, 39.8160], 270, 300, 30, 'routed'],
  ['3 16:25', [-77.2515, 39.8203], 90, 250, 20, 'formed'],
]);
U('cs-pettigrew', 'cs', "Pettigrew's brigade", 'Pettigrew', 'infantry', 'brigade', 2584, 'pettigrew', [
  ['1 13:00', [-77.2700, 39.8350], 90, ...col(), 'moving'],
  ['1 13:45', [-77.2620, 39.8335], 90, 740, 10, 'formed'],
  ['1 14:30', [-77.2560, 39.8338], 90, null, null, 'engaged', "Over Willoughby Run against the Iron Brigade in Herbst's woods (A9); the 26th North Carolina, 839 strong, has about 212 left by evening (forces.md 4.4)."],
  ['1 15:30', [-77.2518, 39.8335], 90, 600, 10, 'engaged'],
  ['1 16:00', [-77.2510, 39.8330], 90, 500, 10, 'formed', 'Spent: Heth is wounded and Pettigrew takes the division (people.md).'],
  ['3 12:00', [-77.2515, 39.8173], 90, 300, 10, 'formed', 'Under Marshall; Pettigrew commands the whole division (C2).', 1100],
  ['3 15:00', [-77.2515, 39.8173], 90, null, null, 'moving'],
  ['3 15:22', [-77.2398, 39.8150], 90, null, null, 'moving'],
  ['3 15:35', [-77.2368, 39.8148], 90, 350, 10, 'engaged', "At the wall: Marshall is killed (forces.md)."],
  ['3 15:52', [-77.2420, 39.8150], 270, 300, 30, 'routed'],
  ['3 16:22', [-77.2515, 39.8173], 90, 200, 20, 'formed'],
]);
U('cs-brockenbrough', 'cs', "Brockenbrough's brigade", 'Brockenbrough', 'infantry', 'brigade', 1840, null, [
  ['1 13:00', [-77.2700, 39.8400], 90, ...col(), 'moving'],
  ['1 13:45', [-77.2620, 39.8395], 90, 540, 10, 'formed'],
  ['1 14:30', [-77.2540, 39.8375], 90, null, null, 'engaged', "Against Stone's Pennsylvanians at the McPherson farm (A9)."],
  ['1 15:45', [-77.2505, 39.8372], 90, null, null, 'formed'],
  ['3 12:00', [-77.2515, 39.8232], 90, 270, 10, 'formed', 'The left end of the whole line (C2).', 1000],
  ['3 15:00', [-77.2515, 39.8232], 100, null, null, 'moving'],
  ['3 15:20', [-77.2430, 39.8185], 100, null, null, 'moving'],
  ['3 15:28', [-77.2420, 39.8185], 100, null, null, 'engaged', "Its open left flank is struck by the 8th Ohio and the guns on Cemetery Hill, and it breaks first (chronology.md F)."],
  ['3 15:40', [-77.2445, 39.8195], 280, 300, 30, 'routed'],
  ['3 16:10', [-77.2515, 39.8232], 90, 200, 20, 'formed'],
]);

// Pender's division (A9; Trimble on 3 July).
U('cs-pender-l', 'cs', "Lane's and Scales's brigades", 'Lane, Scales', 'infantry', 'division', 3140, null, [
  ['1 13:00', [-77.2700, 39.8320], 90, ...col(2), 'moving', "Pender's division behind Heth's (A1)."],
  ['1 14:00', [-77.2660, 39.8262], 90, 1000, 10, 'formed', "On Herr Ridge; drawn as one block for the two brigades, which fought on either side of Perrin's."],
  ['1 15:50', [-77.2520, 39.8290], 90, 900, null, 'moving', "'stepped through the exhausted lines of Heth's men at about 4:00 p.m.' (A9)."],
  ['1 16:10', [-77.2468, 39.8285], 90, null, null, 'engaged', "Scales's brigade is shot to pieces before the Seminary; Lane works round the left of the Union line by the Fairfield road (A9)."],
  ['1 16:40', [-77.2450, 39.8285], 90, null, null, 'formed'],
  ['2 07:00', [-77.2470, 39.8190], 90, 1000, 10, 'formed', 'On Seminary Ridge (sketch).'],
  ['3 12:00', [-77.2545, 39.8185], 90, 800, 10, 'formed', 'Under Trimble, in a second line behind Pettigrew (C2, C4).'],
  ['3 15:05', [-77.2545, 39.8185], 90, null, null, 'moving'],
  ['3 15:30', [-77.2400, 39.8163], 90, null, null, 'moving'],
  ['3 15:42', [-77.2375, 39.8160], 90, 600, 10, 'engaged', 'Up to the Emmitsburg road and beyond, as Pettigrew\'s line breaks.'],
  ['3 15:58', [-77.2425, 39.8165], 270, 500, 30, 'routed'],
  ['3 16:30', [-77.2545, 39.8185], 90, 500, 20, 'formed'],
]);
U('cs-pender-r', 'cs', "Perrin's and Thomas's brigades", 'Perrin, Thomas', 'infantry', 'division', 3205, null, [
  ['1 13:00', [-77.2700, 39.8370], 90, ...col(2), 'moving'],
  ['1 14:00', [-77.2660, 39.8360], 90, 1000, 10, 'formed'],
  ['1 15:50', [-77.2515, 39.8318], 90, null, null, 'moving', "'I remained in this position probably until after 4 o'clock, when I was ordered by General Pender to advance' (Perrin, OR 27.2, p. 661)."],
  ['1 16:10', [-77.2462, 39.8318], 90, null, null, 'engaged', "Perrin's South Carolinians break the line at the Seminary (A9)."],
  ['1 16:30', [-77.2430, 39.8315], 90, null, null, 'moving', 'On into the west end of the town.'],
  ['1 17:00', [-77.2430, 39.8285], 90, 800, 10, 'formed'],
  ['2 07:00', [-77.2410, 39.8215], 100, 900, 10, 'formed', 'Along Long Lane and the ridge west of the town (sketch).'],
]);

// Rodes's division (A8, A11).
U('cs-iverson', 'cs', "Iverson's brigade", 'Iverson', 'infantry', 'brigade', 1385, null, [
  ['1 13:00', [-77.2480, 39.8540], 160, ...col(), 'moving', "Rodes along the wooded ridge to 'a prominent hill' (Oak Hill) (OR 27.2, p. 552)."],
  ['1 13:45', [-77.2457, 39.8470], 150, 420, 10, 'formed'],
  ['1 14:15', [-77.2450, 39.8450], 120, null, null, 'moving', 'Across the open field towards Oak Ridge (A8).'],
  ['1 14:25', [-77.2445, 39.8442], 120, null, null, 'engaged', "Into the fire of Robinson's men behind the wall: 'His dead lay in a distinctly marked line of battle' (Rodes, OR 27.2, p. 553)."],
  ['1 14:40', [-77.2445, 39.8442], 120, 380, 10, 'destroyed', "Of about 1,385, some 900 are lost in the battle, most of them here (forces.md)."],
]);
U('cs-rodes', 'cs', "Rodes's division (O'Neal, Daniel, Ramseur; from the night of 2 July Ramseur only)", 'Rodes', 'infantry', 'division', 4873, null, [
  ['1 13:00', [-77.2440, 39.8540], 180, ...col(3), 'moving'],
  ['1 13:45', [-77.2430, 39.8488], 160, 1200, 100, 'formed', 'On and below Oak Hill; Carter\'s guns open on the flank of the I Corps (A8).'],
  ['1 14:30', [-77.2440, 39.8460], 180, 1000, null, 'engaged', "O'Neal's attack goes in 'in confusion' and is repulsed; Daniel attacks along the railroad cut; Ramseur breaks through (Rodes, OR 27.2, pp. 553–554)."],
  ['1 15:45', [-77.2420, 39.8420], 180, null, null, 'engaged'],
  ['1 16:15', [-77.2380, 39.8360], 160, null, null, 'moving'],
  ['1 16:45', [-77.2355, 39.8300], 180, 900, 100, 'formed', 'Into the town, taking prisoners (A11).'],
  ['2 07:00', [-77.2365, 39.8270], 180, 900, 30, 'formed', 'In the town and along Middle Street, facing Cemetery Hill (sketch).'],
  ['2 21:00', [-77.2345, 39.8250], 160, 700, null, 'moving', "To attack from the town on Early's right 'just at dark', but too late (Rodes, OR 27.2, p. 555)."],
  ['2 21:30', [-77.2365, 39.8270], 180, 900, null, 'formed'],
  ['2 23:30', [-77.2365, 39.8270], 180, 400, 30, 'formed', "Daniel's and O'Neal's brigades go in the night to Culp's Hill, under Johnson (B13); Ramseur stays in the town.", 1025],
]);
U('cs-doles', 'cs', "Doles's brigade", 'Doles', 'infantry', 'brigade', 1325, null, [
  ['1 13:00', [-77.2400, 39.8540], 180, ...col(), 'moving'],
  ['1 13:45', [-77.2350, 39.8480], 170, 400, 10, 'formed', 'On the plain east of Oak Hill, facing the XI Corps (A8).'],
  ['1 14:45', [-77.2355, 39.8455], 165, null, null, 'engaged'],
  ['1 15:45', [-77.2335, 39.8395], 170, null, null, 'engaged'],
  ['1 16:30', [-77.2320, 39.8340], 180, 300, 20, 'formed'],
]);

// Early's division (A10–A13; B12).
U('cs-gordon', 'cs', "Gordon's brigade", 'Gordon', 'infantry', 'brigade', 1813, 'gordon', [
  ['1 14:40', [-77.2190, 39.8535], 210, ...col(), 'moving', "Early on the Harrisburg road: 'on arriving in sight of that place … I discovered that General Rodes' division was engaged' (Early, OR 27.2, p. 468)."],
  ['1 15:00', [-77.2240, 39.8490], 210, 560, 10, 'engaged', "'About 3 p. m. I was ordered to move my brigade forward' (Gordon, OR 27.2, p. 492)."],
  ['1 15:30', [-77.2262, 39.8462], 210, null, null, 'engaged', "Barlow's Knoll taken; Barlow, wounded, among the prisoners (A10)."],
  ['1 16:00', [-77.2275, 39.8420], 200, null, null, 'formed'],
  ['1 18:00', [-77.2220, 39.8380], 90, 400, 10, 'formed', 'Sent out to the York pike against a reported Union force (A13; place a sketch).'],
  ['2 19:30', [-77.2270, 39.8290], 160, 400, 10, 'formed', 'In support of the attack on East Cemetery Hill, not sent in (people.md: inferred).'],
]);
U('cs-hays-avery', 'cs', "Hays's and Avery's brigades", 'Hays, Avery', 'infantry', 'division', 2539, null, [
  ['1 15:00', [-77.2160, 39.8520], 210, ...col(2), 'moving'],
  ['1 15:30', [-77.2225, 39.8440], 220, 800, 10, 'formed', 'East of Rock Creek, coming down on the second line of the XI Corps (A10).'],
  ['1 15:50', [-77.2250, 39.8400], 220, null, null, 'engaged', "Krzyzanowski's and Coster's brigades driven back into the town (OR 27.2, p. 469)."],
  ['1 16:20', [-77.2268, 39.8330], 200, null, null, 'moving', "'A very large number of prisoners were captured in the town' (Early, OR 27.2, p. 469)."],
  ['1 17:00', [-77.2262, 39.8268], 180, 800, 10, 'formed', 'At the south-east edge of the town, facing Cemetery Hill; Ewell does not order the attack (A13).'],
  ['2 19:40', [-77.2262, 39.8268], 180, null, null, 'moving', "'A little before 8 p. m.' (Hays, OR 27.2, p. 480)."],
  ['2 19:55', [-77.2273, 39.8232], 200, 600, 10, 'engaged', 'Up East Cemetery Hill to the guns of Wiedrich and Ricketts (B12).'],
  ['2 20:40', [-77.2265, 39.8265], 200, 500, 30, 'routed', "Driven off when Carroll's brigade comes up in the dark (B12)."],
  ['2 21:15', [-77.2262, 39.8272], 180, 600, 10, 'formed'],
]);

// Johnson's division on Culp's Hill (A13; B11; C1).
U('cs-johnson', 'cs', "Johnson's division", 'Johnson', 'infantry', 'division', 4745, null, [
  ['1 21:00', [-77.2080, 39.8340], 230, ...col(3), 'moving', "'Late on the night of July 1, I moved … to the northeast of the town' (Johnson, OR 27.2, p. 504)."],
  ['1 23:00', [-77.2108, 39.8285], 230, 1300, 100, 'formed'],
  ['2 19:00', [-77.2155, 39.8215], 240, null, null, 'moving', "Over Rock Creek 'about dusk' (Ewell, OR 27.2, p. 447)."],
  ['2 19:15', [-77.2185, 39.8195], 250, null, null, 'engaged', "Against Greene's works on the upper hill; four charges between 7 and 9.30 (B11)."],
  ['2 21:00', [-77.2178, 39.8165], 250, null, null, 'engaged', "Steuart takes the empty works on the lower hill near Spangler's Spring and holds them 'till ordered out at noon next day' (Ewell, OR 27.2, p. 447)."],
  ['2 22:00', [-77.2178, 39.8170], 250, null, null, 'formed'],
  ['3 03:30', [-77.2178, 39.8170], 250, 1300, 150, 'engaged', "Reinforced in the night by Daniel's, O'Neal's and Smith's brigades (B13); attacked at dawn by the guns and the returning XII Corps (C1).", 8593],
  ['3 08:00', [-77.2182, 39.8178], 250, null, null, 'engaged', "'About 8 a. m. the enemy redoubled their efforts' (Geary, OR 27.1, p. 829): Steuart's charge across Pardee Field fails."],
  ['3 10:45', [-77.2150, 39.8200], 60, 1000, 150, 'routed', 'Driven out of the works: about 11 a.m. by the Union reports, about 1 p.m. by Ewell and Lee (E6).'],
  ['3 12:30', [-77.2120, 39.8235], 240, 1000, 100, 'formed', 'Back over Rock Creek.'],
]);
U('cs-art-ewell', 'cs', "Latimer's guns on Benner's Hill", 'Latimer', 'artillery', 'battalion', 350, null, [
  ['2 15:30', [-77.2160, 39.8290], 220, 60, 200, 'moving'],
  ['2 16:00', [-77.2142, 39.8260], 225, 300, 46, 'engaged', "'at which hour I ordered Major Latimer to open fire' (Johnson, OR 27.2, p. 504); Ewell has it about 5 p.m. (p. 446)."],
  ['2 17:15', [-77.2142, 39.8260], 225, 200, 46, 'routed', "After 'an hour's firing' the battalion is beaten down and withdrawn; Latimer is mortally wounded (Ewell, OR 27.2, p. 446)."],
  ['2 17:45', [-77.2110, 39.8320], 45, 60, 200, 'gone'],
]);

// Hood's division (B4–B7; C7).
U('cs-law', 'cs', "Law's brigade (less the 15th Alabama)", 'Law', 'infantry', 'brigade', 1430, null, [
  ['2 14:30', [-77.2780, 39.8130], 150, ...col(), 'moving', "The long march round from Black Horse Tavern by a concealed road (B4). Law's brigade 'joined about noon on the 2d' (Longstreet, OR 27.2, p. 358)."],
  ['2 15:30', [-77.2545, 39.7884], 80, 430, 10, 'formed', "On Warfield Ridge, the right of the army: 'By half-past three, p. m., Hood's division was in position' (Bachelder 1873)."],
  ['2 16:30', [-77.2545, 39.7884], 75, null, null, 'moving', 'Hood attacks; Law takes the division when Hood is hit (B5).'],
  ['2 16:55', [-77.2405, 39.7895], 60, null, null, 'moving', 'Over Plum Run below Devil\'s Den.'],
  ['2 17:05', [-77.2390, 39.7910], 60, null, null, 'engaged', "Up the west slope of Little Round Top against Vincent's brigade (B7)."],
  ['2 18:30', [-77.2405, 39.7895], 240, 350, 30, 'routed'],
  ['2 19:00', [-77.2430, 39.7900], 60, 350, 10, 'formed', "Holding Devil's Den and the foot of the hills for the night."],
  ['3 16:30', [-77.2480, 39.7855], 180, 350, 10, 'formed', 'Facing south against the Union cavalry (C7; place a sketch).'],
  ['3 17:15', [-77.2480, 39.7855], 180, null, null, 'engaged', "Farnsworth's charge is shot down (C7)."],
  ['3 17:45', [-77.2480, 39.7855], 180, null, null, 'formed'],
]);
U('cs-15al', 'cs', '15th Alabama', '15th Ala.', 'infantry', 'regiment', 500, null, [
  ['2 14:30', [-77.27693, 39.81156], 150, 40, 80, 'moving'],
  ['2 15:30', [-77.2540, 39.7853], 80, 130, 4, 'formed', "Oates's regiment, about 500 strong (forces.md: an estimate), on the right of the whole line."],
  ['2 16:30', [-77.2540, 39.7853], 80, null, null, 'moving'],
  ['2 16:55', [-77.2400, 39.7862], 70, null, null, 'moving', "'over the top of the mountain' (Oates, OR 27.2, p. 392): over Big Round Top."],
  ['2 17:10', [-77.2378, 39.7888], 20, 130, 4, 'engaged', 'Against the 20th Maine at the end of the Union line: charge after charge for an hour (B7).'],
  ['2 18:20', [-77.2400, 39.7858], 200, 100, 20, 'routed', "Broken by the 20th Maine's bayonet charge, fleeing back round Big Round Top (B7)."],
  ['2 19:00', [-77.2460, 39.7880], 60, 100, 10, 'formed'],
]);
U('cs-robertson', 'cs', 'Texas Brigade (Robertson)', 'Robertson', 'infantry', 'brigade', 1735, null, [
  ['2 14:30', [-77.27874, 39.81509], 150, ...col(), 'moving'],
  ['2 15:30', [-77.2558, 39.7929], 75, 510, 10, 'formed', 'On Warfield Ridge left of Law.'],
  ['2 16:30', [-77.2558, 39.7929], 75, null, null, 'moving', "'Fix bayonets, my brave Texans!' (Hood, in modern accounts, B5). Hood is hit by a shell minutes later."],
  ['2 16:50', [-77.2440, 39.7925], 70, null, null, 'engaged', "Against Ward's men on Houck's Ridge (B6)."],
  ['2 18:00', [-77.2428, 39.7925], 60, null, null, 'formed', "Devil's Den taken."],
]);
U('cs-anderson-benning', 'cs', "G. T. Anderson's and Benning's brigades", 'Anderson, Benning', 'infantry', 'division', 3295, null, [
  ['2 14:30', [-77.2825, 39.8195], 150, ...col(2), 'moving'],
  ['2 15:30', [-77.2585, 39.7922], 75, 1000, 10, 'formed', "Hood's second line."],
  ['2 16:50', [-77.2585, 39.7922], 70, null, null, 'moving'],
  ['2 17:20', [-77.2445, 39.7938], 60, 900, 10, 'engaged', "Benning on Devil's Den, Anderson into the Rose woods against the Wheatfield (B6, B8)."],
  ['2 18:00', [-77.2432, 39.7930], 60, null, null, 'engaged'],
  ['2 18:30', [-77.2435, 39.7932], 60, 700, null, 'formed'],
]);

// McLaws's division (B4, B8, B9).
U('cs-kershaw-semmes', 'cs', "Kershaw's and Semmes's brigades", 'Kershaw', 'infantry', 'division', 3515, null, [
  ['2 14:30', [-77.2700, 39.8080], 120, ...col(2), 'moving', "'About 3 p. m. the head of my column came into the open field in front of a stone wall, and in view of the enemy' (Kershaw, OR 27.2, p. 367)."],
  ['2 15:30', [-77.2552, 39.7995], 95, 650, 60, 'formed', 'Behind the stone wall on the ridge west of the Emmitsburg road, opposite the Rose farm.'],
  ['2 17:30', [-77.2552, 39.7995], 100, null, null, 'moving', "'By 5:30 p.m., when the first of Kershaw's regiments neared the Rose farmhouse' (modern, B8)."],
  ['2 17:45', [-77.2485, 39.7978], 100, null, null, 'engaged', "'a large wheat-field was seen. In rear of the wheat-field … was the enemy's main line of battle, posted behind a stone wall' (Kershaw, OR 27.2, p. 368)."],
  ['2 18:15', [-77.2460, 39.7985], 70, null, null, 'engaged', 'Stony Hill.'],
  ['2 19:00', [-77.2428, 39.7960], 70, null, null, 'engaged', "Through the Wheatfield as the Union lines break; on 'past Houck's Ridge into the Valley of Death at about 7:30 p.m.' (B8)."],
  ['2 19:45', [-77.2480, 39.7945], 70, null, null, 'formed'],
]);
U('cs-barksdale', 'cs', "Barksdale's brigade", 'Barksdale', 'infantry', 'brigade', 1620, 'barksdale', [
  ['2 14:30', [-77.2700, 39.8120], 120, ...col(), 'moving'],
  ['2 15:30', [-77.2555, 39.8030], 95, 480, 10, 'formed', 'In Pitzer\'s woods opposite the Peach Orchard.'],
  ['2 18:00', [-77.2555, 39.8030], 95, null, null, 'moving', "The Mississippians step off: about 6 p.m. (B9; some accounts 5:30, people.md)."],
  ['2 18:12', [-77.2490, 39.8022], 80, null, null, 'engaged', 'Into the Peach Orchard, breaking the salient (B9).'],
  ['2 18:40', [-77.2425, 39.8040], 60, null, null, 'engaged', "Turning north-east past the Trostle farm towards Plum Run, rolling up Humphreys' flank."],
  ['2 19:00', [-77.2392, 39.8045], 70, 400, 10, 'engaged', 'Met by Willard near Plum Run; Barksdale falls mortally wounded (B9).'],
  ['2 19:20', [-77.2455, 39.8035], 250, 350, 30, 'routed'],
  ['2 19:45', [-77.2505, 39.8000], 70, 350, 10, 'formed'],
]);
U('cs-wofford', 'cs', "Wofford's brigade", 'Wofford', 'infantry', 'brigade', 1400, null, [
  ['2 14:30', [-77.2735, 39.8105], 120, ...col(), 'moving'],
  ['2 15:30', [-77.2575, 39.8035], 95, 440, 10, 'formed'],
  ['2 18:30', [-77.2575, 39.8035], 95, null, null, 'moving', 'Down the Wheatfield road behind Barksdale (B9).'],
  ['2 18:45', [-77.2480, 39.8000], 100, null, null, 'moving'],
  ['2 19:10', [-77.2410, 39.8005], 100, null, null, 'engaged', 'Past the Wheatfield to the foot of Little Round Top.'],
  ['2 19:40', [-77.2475, 39.8022], 280, 400, 30, 'routed', "Crawford's counterattack drives it back (B8)."],
  ['2 20:00', [-77.2475, 39.8022], 100, 400, 10, 'formed'],
]);

// Anderson's division (B10; C5).
U('cs-wilcox-lang', 'cs', "Wilcox's and Lang's brigades", 'Wilcox, Lang', 'infantry', 'division', 2465, null, [
  ['2 12:00', [-77.2520, 39.8065], 90, 770, 10, 'formed', "Anderson's division on Seminary Ridge (B10)."],
  ['2 18:20', [-77.2520, 39.8065], 90, null, null, 'moving', "The cannonade 'continued until 6.20 p. m., when McLaws' troops advanced to the attack' (Wilcox, OR 27.2, p. 618)."],
  ['2 18:40', [-77.2445, 39.8068], 90, null, null, 'engaged', 'Over the Emmitsburg road against Humphreys.'],
  ['2 19:00', [-77.2395, 39.8095], 90, 600, null, 'engaged', 'To Plum Run, where the 1st Minnesota comes on (B10).'],
  ['2 19:30', [-77.2470, 39.8065], 270, 600, 30, 'routed'],
  ['2 20:00', [-77.2510, 39.8065], 90, 600, 10, 'formed'],
  ['3 15:20', [-77.2510, 39.8065], 90, null, null, 'moving', "Late, to cover Pickett's right (C5)."],
  ['3 15:45', [-77.2410, 39.8055], 90, null, null, 'engaged', "Into McGilvery's guns and Stannard's Vermonters, and driven back (Wilcox, OR 27.2, p. 619)."],
  ['3 16:05', [-77.2470, 39.8060], 270, 500, 30, 'routed'],
  ['3 16:30', [-77.2510, 39.8065], 90, 500, 10, 'formed'],
]);
U('cs-wright', 'cs', "Wright's brigade", 'Wright', 'infantry', 'brigade', 1415, null, [
  ['2 12:00', [-77.2505, 39.8110], 90, 430, 10, 'formed'],
  ['2 18:30', [-77.2505, 39.8110], 90, null, null, 'moving'],
  ['2 18:50', [-77.2405, 39.8108], 90, null, null, 'engaged', 'Past the Codori farm.'],
  ['2 19:05', [-77.2370, 39.8115], 90, null, null, 'engaged', 'Up to the crest of Cemetery Ridge near the copse of trees, but unsupported (B10).'],
  ['2 19:30', [-77.2445, 39.8110], 270, 350, 30, 'routed'],
  ['2 20:00', [-77.2500, 39.8110], 90, 350, 10, 'formed'],
]);

// Pickett's division, 3 July (C2–C5).
const pickett = (id, name, short, strength, commander, start, contact, note1, note2, d0, back = [0.004, 0.0012]) => U(id, 'cs', name, short, 'infantry', 'brigade', strength, commander, [
  ['2 17:00', [start[0] - 0.012, start[1] + 0.004], 120, ...col(), 'moving', "Pickett's division 'arrived near the battle-field during the afternoon of the 2d' (Lee, OR 27.2, p. 320)."],
  ['2 18:00', [start[0] - 0.006, start[1]], 90, d0[0], d0[1], 'formed'],
  ['3 09:00', start, 90, d0[0], d0[1], 'formed', note1],
  ['3 15:00', start, 90, null, null, 'moving', 'The lines step off about 3 p.m. (C4); they oblique left to close on Pettigrew.'],
  ['3 15:15', [contact[0] - 0.0035, contact[1] - 0.0012], 60, null, null, 'moving', 'Over the Emmitsburg road fences by the Codori farm, under canister and McGilvery\'s guns from the right (C4).'],
  ['3 15:27', contact, 80, null, null, 'engaged', note2],
  ['3 15:48', [contact[0] - back[0], contact[1] - back[1]], 255, Math.round(d0[0] * 0.5), 30, 'routed'],
  ['3 16:20', start, 90, Math.round(d0[0] * 0.4), 20, 'formed', 'Back on Seminary Ridge: all three brigadiers and fifteen regimental commanders lost (people.md).'],
]);
pickett('cs-kemper', "Kemper's brigade", 'Kemper', 1635, 'kemper', [-77.2527, 39.8082], [-77.2372, 39.8110],
  "Pickett's right front, by the Spangler farm, 'scarcely 300 yards behind' the guns (Alexander, Memoirs, 423; C2).", "South of the copse against Harrow and Hall, with Stannard's Vermonters coming in on the flank (C4, C5). Kemper falls badly wounded.", [500, 10]);
pickett('cs-garnett', "Garnett's brigade", 'Garnett', 1460, 'garnett', [-77.2525, 39.8125], [-77.2368, 39.8127],
  "Pickett's left front, behind the Spangler woods (C2).", 'At the stone wall south of the Angle; Garnett is killed near the wall, his body never found (C5).', [450, 10]);
pickett('cs-armistead', "Armistead's brigade", 'Armistead', 1950, 'armistead', [-77.2537, 39.8118], [-77.2360, 39.8132],
  "Pickett's second line, about 100 m behind Garnett (forces.md).", "Over the wall at the Angle with about a hundred men, among Cushing's guns; Armistead falls mortally wounded (C5).", [590, 10], [0.0035, 0.0003]);

// The guns of 3 July (C3).
U('cs-art-alexander', 'cs', "Longstreet's guns (Alexander), 75", 'Alexander', 'artillery', 'brigade', 1700, null, [
  ['3 09:00', [-77.2490, 39.8075], 90, 1200, 46, 'formed', "'in an irregular line about 1300 yards long, beginning in the Peach Orchard and ending near the northeast corner of the Spangler wood' (Alexander, Memoirs, 418)."],
  ['3 13:00', [-77.2490, 39.8075], 90, null, null, 'engaged', "'At exactly 1 o'clock by my watch the two signal-guns were heard in quick succession. In another minute every gun was at work' (Alexander, B&L 3, p. 363)."],
  ['3 15:00', [-77.2490, 39.8075], 90, null, null, 'formed', 'Low on ammunition (C4).'],
  ['3 16:30', [-77.2490, 39.8075], 90, null, null, 'formed'],
]);
U('cs-art-hill', 'cs', "Hill's and Ewell's guns on Seminary Ridge", 'Hill guns', 'artillery', 'brigade', 1000, null, [
  ['3 09:00', [-77.2482, 39.8205], 90, 1700, 46, 'formed', "About 60 of Hill's guns and 20 of Ewell's on Seminary Ridge and Oak Hill (forces.md)."],
  ['3 13:00', [-77.2482, 39.8205], 90, null, null, 'engaged', "'At 1 o'clock our artillery opened, and for two hours rained an incessant storm of missiles' (Hill, OR 27.2, p. 608)."],
  ['3 15:00', [-77.2482, 39.8205], 90, null, null, 'formed', "'The artillery ceased firing at 3 o'clock' (Davis, OR 27.2, p. 651)."],
]);

// ---- Print, carrying frontage and depth on, and checking each point lies in the view.
// A block's shape is drawn changing evenly between two points; a column (deeper
// than wide) turning into a line, or back, would swell through a great square
// on the way. So a column marches as a column and deploys in the last few
// minutes before the point where it stands in line (or forms column in the first
// few after leaving one): an extra point is put in.
const DEPLOY = 6;
const hhmm = (m) => `${(m / 1440 | 0) + 1} ${String((m % 1440) / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const out = [];
for (const u of units) {
  out.push(`  - id: ${u.id}\n    side: ${u.side}\n    name: ${JSON.stringify(u.name)}\n    short: ${JSON.stringify(u.short)}\n    type: ${u.type}\n    echelon: ${u.echelon}${u.strength ? `\n    strength: ${u.strength}` : ''}${u.commander ? `\n    commander: ${u.commander}` : ''}\n    track:`);
  // Carry the shape on, then put in the deploying points.
  let fr = null, d = null;
  // A point may end with the unit's strength from then on.
  const pts = u.pts.map(([t, at, facing, f, dd, state, note, strength]) => { if (f != null) fr = f; if (dd != null) d = dd; return { m: minutes(t), at, facing, fr, d, state, note, strength }; });
  // A unit standing formed stays where it is and as it faces: when the next point
  // is elsewhere it stands until it has just time to march there (infantry 70 m a
  // minute, horse 150, in whole five minutes; five minutes to turn or change
  // shape), then moves.
  for (let i = pts.length - 2; i >= 0; i--) {
    const a = pts[i], b = pts[i + 1];
    const dist = Math.hypot((b.at[0] - a.at[0]) * kx, (b.at[1] - a.at[1]) * ky), turn = Math.abs(((b.facing - a.facing + 540) % 360) - 180);
    const reshape = Math.abs(b.fr - a.fr) > 0.1 * a.fr || Math.abs(b.d - a.d) > 0.1 * a.d;
    if (a.state !== 'formed' || (dist <= 120 && turn <= 5 && !reshape)) continue;
    const travel = 5 * Math.max(1, Math.ceil(dist / (u.type === 'cavalry' ? 150 : 70) / 5)), go = Math.max(a.m + 2, b.m - travel);
    if (go < b.m - 1) pts.splice(i + 1, 0, { ...a, m: go, state: 'moving', note: null, strength: null });
  }
  // A line that breaks fights on where it stands, turns about in five minutes
  // and runs (100 m a minute); a routed one runs back as it faces and turns
  // round where it rallies, in the last five: so no line swings round on the way.
  for (let i = pts.length - 2; i >= 0; i--) {
    const a = pts[i], b = pts[i + 1], turn = Math.abs(((b.facing - a.facing + 540) % 360) - 180);
    if (turn <= 90 || b.m - a.m <= 10 || a.d >= a.fr || b.d >= b.fr) continue;
    if (a.state === 'routed') pts.splice(i + 1, 0, { ...a, m: b.m - 5, at: b.at, note: null, strength: null });
    else if (a.state === 'engaged' && b.state === 'routed') {
      const run = Math.ceil(Math.hypot((b.at[0] - a.at[0]) * kx, (b.at[1] - a.at[1]) * ky) / 100), turned = Math.max(a.m + 5, b.m - run);
      pts.splice(i + 1, 0, ...(turned - 5 > a.m + 1 ? [{ ...a, m: turned - 5, note: null, strength: null }] : []), { ...a, m: turned, facing: b.facing, state: 'routed', note: null, strength: null });
    }
  }
  const all = [];
  pts.forEach((p, i) => {
    const q = pts[i - 1];
    if (q && (q.d > q.fr) !== (p.d > p.fr) && p.m - q.m > 2 * DEPLOY) {
      // A column comes up facing the way it marches, and turns as it deploys.
      const dx = (p.at[0] - q.at[0]) * kx, dy = (p.at[1] - q.at[1]) * ky, way = Math.hypot(dx, dy) > 50 ? Math.round((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360 : p.facing;
      all.push(q.d > q.fr ? { ...q, m: p.m - DEPLOY, at: p.at, facing: way, state: q.state === 'formed' ? 'moving' : q.state, note: null, strength: null }
        : { ...p, m: q.m + DEPLOY, at: q.at, facing: q.facing, state: q.state === 'formed' ? 'moving' : q.state, note: null, strength: null });
    }
    all.push(p);
  });
  let last = -1;
  for (const p of all) {
    if (p.m <= last) warn(`${u.id} ${hhmm(p.m)}: out of time order`);
    last = p.m;
    if (Math.abs(p.at[0] - view.center[0]) > half[0] || Math.abs(p.at[1] - view.center[1]) > half[1]) warn(`${u.id} ${hhmm(p.m)}: outside the view`);
    out.push(`      - { t: "${T(hhmm(p.m))}", at: [${p.at.map((v) => +v.toFixed(5)).join(', ')}], facing: ${p.facing}, frontage_m: ${p.fr}, depth_m: ${p.d}, state: ${p.state}${p.strength ? `, strength: ${p.strength}` : ''}${p.note ? `, note: ${JSON.stringify(p.note)}` : ''} }`);
  }
}
console.log(out.join('\n'));
process.stderr.write(`${units.length} units\n`);

// RD8200 manual 90/RD8200-OM-ENG/06, paraphrased. Page numbers are the printed ones.
const LOC10 = ['PDL','PDLU','PXL','TL','PL','DL','SL','SLQ','H2O+','RD4K','72','82'];
const LOC10B = ['PTL','PTLM',...LOC10];
// label | Hz | connection codes (D direct, I induction, C clamp, K CD clamp, L live connectors) | one mark per locator
const F10 = `512 Hz|512|DK|111111010011
570 Hz|570|DK|100000000001
577 Hz|577|DK|101000000001
640 Hz|640|DK|101111000011
760 Hz|760|DK|100000000001
870 Hz|870|DK|101000000001
920 Hz|920|DK|100000000001
940 Hz|940|DIK|111000000001
4 kHz|4096|DICKL|111000000101
8 kHz|8192|DICL|111111111111
9.8 kHz|9820|DICKL|100000001001
33 kHz|32768|DICL|111111111111
65 kHz|65536|DICKL|101111111111
83 kHz (83,000 Hz)|83000|DICKL|000000000101
83 kHz (83,077 Hz)|83077|DICKL|101000111011
131 kHz|131072|DICKL|101111111011
200 kHz|200000|DICKL|101100001011`;
const F10B = `163 Hz|163|DK|11000000000000
208 Hz|208|DK|11000000000000
273 Hz|273|DK|11000000000000
340 Hz|340|DK|11000000000000
400 Hz|400|DK|11000000000000
440 Hz|440|DK|11000000000000
460 Hz|460|DK|11000000000000
480 Hz|480|DK|11000000000000
484 Hz|484|DK|11000000000000
491 Hz|491|DK|11000000000000
512 Hz|512|DK|11111111010011
570 Hz|570|DK|11100000000001
577 Hz|577|DK|11101000000001
640 Hz|640|DK|11101111000011
760 Hz|760|DK|11100000000001
870 Hz|870|DK|11101000000001
920 Hz|920|DK|00100000000001
940 Hz|940|DIK|11111000000001
982 Hz|982|DK|00110000000000
1090 Hz|1090|DK|00110000000001
1450 Hz|1450|DK|00110000000001
4 kHz|4096|DICKL|11111000000101
8 kHz|8192|DICL|11111111111111
8440 Hz|8440|DICL|00110000000001
9.8 kHz|9820|DICKL|11100000001001
33 kHz|32768|DICL|11111111111111
65 kHz|65536|DICKL|11101111111111
82 kHz|82000|DICKL|00110000000011
83 kHz (83,000 Hz)|83000|DICKL|00000000000100
83 kHz (83,077 Hz)|83077|DICKL|11101000111011
131 kHz|131072|DICKL|11101111111011
200 kHz|200000|DICKL|11101100001011`;
const parseF = (t, locs) => t.split('\n').map(r => { const [n, hz, m, b] = r.split('|'); return { n, hz: +hz, m, l: locs.filter((_, i) => b[i] === '1') }; });
const PAIRS = {
  tx5: [['8KFF fault find', 'PDL TL PL 72 82']],
  tx10: [['8KFF fault find', 'PDL TL PL 72 82'], ['CDFF fault find', 'PDL PDLU H2O+ 82'],
    ['256 / 512 Hz', 'PDL 82'], ['285 / 570 Hz', 'PDL 82'], ['320 / 640 Hz', 'PDL 82'], ['380 / 760 Hz', 'PDL PDLU 82'], ['460 / 920 Hz', 'PDL 82'], ['4096 / 8192 Hz (MFCD)', 'PDL PDLU H2O+ 82']],
  tx10b: [['8KFF fault find', 'PTL PTLM PDL TL PL 82'], ['CDFF fault find', 'PTL PTLM PDL PDLU H2O+ 82'],
    ['219.9 / 439.8 Hz', 'PTL PTLM 82'], ['256 / 512 Hz', 'PTL PTLM PDL 82'], ['280 / 560 Hz', 'PTL PTLM PDL 82'], ['285 / 570 Hz', 'PTL PTLM 82'], ['320 / 640 Hz', 'PTL PTLM PDL 82'], ['380 / 760 Hz', 'PTL PTLM PDL PDLU 82'], ['460 / 920 Hz', 'PDL 82'],
    ...['680 / 340', '800 / 400', '920 / 460', '968 / 484', '1168 / 584', '1248 / 624'].map(p => [p + ' Hz (inverted)', 'PTL PTLM 82']), ['4096 / 8192 Hz (MFCD)', 'PTL PTLM PDL PDLU H2O+ 82']]
};
const TX = {
  tx5: { n: 'Tx-5', f: parseF(F10, LOC10), l: LOC10, p: PAIRS.tx5, pg: '53–54' },
  tx10: { n: 'Tx-10', f: parseF(F10, LOC10), l: LOC10, p: PAIRS.tx10, pg: '53–54' },
  tx10b: { n: 'Tx-10B (iLOC)', f: parseF(F10B, LOC10B), l: LOC10B, p: PAIRS.tx10b, pg: '55–57' }
};

const LIVE = 'Direct connection to a live conductor is potentially lethal. Only fully qualified people, using the live plug or live cable connector.';
const TXOFF = 'Switch the transmitter off before you connect or disconnect the direct connection lead.';
const PROVE = 'Only on a cable proved dead under your own safety rules.';
// m: L = live, D = dead. New ids whenever steps change, because saved ticks are stored by step number.
const PROCS = [
{ id:'preuse', m:'LD', t:'Before you leave the depot', p:'4–5, 11, 51', w:['Not approved for areas where hazardous gases may be present.'], s:[
 'Check locator, transmitter, leads and accessories for damage. Do not use anything damaged or faulty.',
 'Check battery level on both units, and that the battery type set in BATT matches what is fitted.',
 'Set POWER to your network frequency (50 or 60 Hz).',
 'Run the self-test away from vehicles, large metal objects and strong electrical signals: INFO, then TEST, then YES. It should show PASS. Do this weekly or before each use.',
 'Check the calibration date under INFO (CAL or ECERT). Service is recommended at least once a year.',
 'Confirm StrikeAlert is on and the volume is above 0. Muting silences the StrikeAlert and swing alarms.',
 'Save and clear old survey records if you will be logging: memory holds 1,000.',
 'Carry out the site risk assessment.']},
{ id:'d-direct', m:'D', t:'Direct connection', p:'22–23, 33', w:[PROVE, TXOFF], s:[
 'Confirm the cable is not energised.',
 'Switch the transmitter off.',
 'Plug the direct connection lead into the transmitter accessory socket.',
 'Clip red to the cable conductor or sheath on a clean contact area.',
 'Check there are no shallow services where the earth stake will go.',
 'Run black as far away as possible, at 90° to the cable, to the earth stake. If you cannot use a stake, try a manhole cover, drain grate, metal railing or fence post.',
 'Avoid earthing to structures that other buried lines may be bonded to.',
 'Switch the transmitter on and check the direct connection icon appears.',
 'Pick the frequency, then set the locator to the same one.',
 'If the signal is weak on a high-impedance cable, set MAX V to HIGH (90 V instead of 30 V). It returns to low each time you switch off.']},
{ id:'d-double', m:'D', t:'Double-ended connection', p:'33', w:[PROVE, TXOFF], s:[
 'Use this in congested ground when you can reach both ends of the cable.',
 'Transmitter off. Connect red to the cable at the near end.',
 'Run a long lead from the transmitter earth terminal to the far access point and connect it to the same cable.',
 'Keep that long lead as far as possible from the expected route.',
 'Switch on. The circuit closes through the cable and the lead, with no return through the ground.',
 'Trace it. Current should stay the same all the way round, and the display steady where depth does not change.']},
{ id:'d-cd', m:'D', t:'Identify the cable with Current Direction', p:'36–37', w:[PROVE, TXOFF], s:[
 'Check transmitter and locator share a CD frequency. CD needs a Tx-10 or Tx-10B.',
 'Connect directly to the cable, with the earth stake well away.',
 'Select the same CD frequency on both units and check the CD icon.',
 'Near the transmitter, over the known cable, hold the frequency key to reset CD. Do this every time you select a CD frequency.',
 'Arrow forward, away from the transmitter: this is your cable. Arrow back: it is a neighbour carrying return current.',
 'If the arrows start flashing on a long cable, go back to the last good point and reset CD again.']},
{ id:'d-sheath', m:'D', t:'Sheath fault with the A-frame', p:'34–35', w:[PROVE, '8KFF lets the transmitter output high voltage. A warning icon shows on its display.', TXOFF], s:[
 'Locate the cable and mark its route.',
 'Remove all earth bonds from the cable for the survey. The signal prefers a bond to the fault and will lead you there.',
 'Transmitter off. Connect red to the cable sheath, black to an earth stake as far away as possible at 90° to the route. Never use a water pipe or another cable.',
 'Transmitter on. Select 8KFF. A Tx-10 or Tx-10B also offers CDFF. Use BOOST on a long or high-resistance cable.',
 'Plug the A-frame lead into the locator. Check the A-frame icon and match the frequency.',
 'About 2 m from the earth stake, push the frame in with the green spike towards the stake. The arrow should point away from the stake.',
 'Record the dB value as your reference.',
 'Step away from the stake until the arrow struggles to lock. That distance is your maximum survey interval.',
 'Start from the transmitter, green spike pointing away from it, and read at that interval.',
 'When the arrow locks forward and dB rises, shorten the steps. When it points back, you have passed the fault.',
 'Directly over the fault the dB drops. Turn the frame 90° and repeat to find the exact point. Mark it.',
 'Compare the highest dB just in front of the fault with the reference. About equal means one fault. Lower means keep surveying.',
 'On hard surfaces, wet the spike points or work in the soil alongside with closer readings.',
 'Put back every earth bond you removed.']},
{ id:'l-clamp2', m:'L', t:'Transmitter clamp', p:'23, 45–46', w:['Never clamp around uninsulated live conductors.','Keep the clamp connected to the transmitter whenever you fit it to, or remove it from, a power cable.'], s:[
 'Pick the place: insulated cable below the near-end termination to trace one way, or beside a joint in a pit to trace both ways. Keep your safe distance from exposed live parts. (Field practice, not in the manual.)',
 'Choose the clamp for the cable diameter: 50, 100, 130 or 215 mm.',
 'Plug the clamp into the transmitter first.',
 'Put it around the insulated cable and check the jaws are fully closed.',
 'Switch on and check the clamp icon appears. No ground lead is needed.',
 'Check the cable is earthed on each side of the clamp, or has a reasonable buried length either side.',
 'Use 8 kHz to 200 kHz with a standard or small clamp. Lower CD frequencies need the CD clamp.',
 'Trace the cable with the strongest signal. Others carry the weaker return.',
 'Buzzing or vibration on a cable with significant net current is normal.']},
{ id:'l-power', m:'L', t:'Power mode and Power Filters', p:'14, 22, 25–26, 29', w:['Some live cables cannot be detected in Power mode. No signal does not mean no cable.'], s:[
 'Set POWER to your network frequency (50 or 60 Hz).',
 'Press the frequency key until Power mode shows. No transmitter is needed.',
 'Set sensitivity to maximum. Reduce it only to keep the bar graph on scale.',
 'Walk a grid at a steady pace, blade in line with your direction of travel and at right angles to any cable you may cross.',
 'Stop when the response rises. Pinpoint it, mark it, and trace it out of the area.',
 'If there is too much signal, lift the locator 50 mm, or press the antenna key to step through the five Power Filters.',
 'Compare filters to tell one strong cable from several close together.',
 'Repeat the grid in Radio mode, which can find lines that give no power signal.',
 'The compass does not work in Power mode. Confirm depth with a transmitter signal.']},
{ id:'l-cd', m:'L', t:'Identify the cable with a CD clamp', p:'36–37, 46', w:['Never clamp around uninsulated live conductors.','Keep the clamp connected to the transmitter whenever you fit it to, or remove it from, a power cable.'], s:[
 'Check transmitter and locator share a CD frequency. CD needs a Tx-10 or Tx-10B.',
 'Use the transmitter CD clamp. A standard clamp will not carry low CD frequencies.',
 'Plug the CD clamp into the transmitter, then close it around the insulated cable.',
 'Select the same CD frequency on both units and check the CD icon.',
 'Near the transmitter, over the known cable, hold the frequency key to reset CD. Do this every time you select a CD frequency.',
 'Arrow forward, away from the transmitter: this is your cable. Arrow back: it is a neighbour carrying return current.',
 'If the arrows start flashing on a long cable, go back to the last good point and reset CD again.']},
{ id:'l-induct', m:'L', t:'Two-person inductive search', p:'27', w:['Induction puts signal on every nearby conductor, not only your cable.'], s:[
 'Define the search area and the likely direction of the cables.',
 'Switch the transmitter on in induction mode, its length aligned with the assumed cable direction.',
 'Stand the locator about 15 m away, antennas at right angles to the cables.',
 'Set sensitivity as high as possible without picking up the transmitter through the air.',
 'Walk forward in parallel, sweeping the locator back and forth and keeping it vertical.',
 'Move the transmitter side to side for the highest signal, so it is directly above the cable.',
 'Mark each peak, then repeat along other possible paths.',
 'Place the transmitter over each marked cable in turn and trace it out of the area.']},
{ id:'l-null', m:'L', t:'Null out a masking cable', p:'27–28, 32', w:[], s:[
 'Put the transmitter near the cables. From about 10 m away, pinpoint the strongest signal.',
 'Set sensitivity so the bar graph reads about 75%.',
 'Release the transmitter side support arm.',
 'Hold the transmitter at waist level on its side, arm pointing down.',
 'Move it side to side to find the null between two signals, then lower it to the ground in the null.',
 'At ground level, aim for a null no wider than 50 mm.',
 'Leave the transmitter there. Check for other cables either side of the nulled one.']},
{ id:'bundle', m:'LD', t:'Pick one cable from a group', p:'44–45, 48', w:['Never clamp around uninsulated live conductors.'], s:[
 'Put the signal on your cable at the far end first.',
 'At the chamber, tray or trench, plug the locator clamp into the locator. Clamps fit up to 50, 100 or 130 mm.',
 'Set the locator to the transmitter frequency.',
 'Clamp each cable in turn and note the bar graph.',
 'The cable with a substantially stronger response is the one carrying your signal.',
 'No room for a clamp? Press a stethoscope head against each cable instead.',
 'Swap the transmitter and locator positions and repeat. The same cable should still be strongest.']},
{ id:'pin', m:'LD', t:'Pinpoint and mark', p:'25–26', w:['Never use the depth reading to set mechanical digging depth.'], s:[
 'Start with medium transmitter power, a medium frequency, and Peak or Peak+.',
 'Set sensitivity to about 50%.',
 'With the antenna perpendicular to the cable, cross it and find the maximum.',
 'Turn the locator on the spot and stop at the maximum.',
 'Hold it vertical just above the ground, move side to side and stop at the maximum.',
 'Repeat the turn and side-to-side steps with the tip close to the ground.',
 'Mark position and direction.',
 'Hold the antenna key in Peak+ to change to null arrows, and find the null.',
 'If peak and null coincide, the mark is good. If not, the cable lies on the far side of the peak from the null, by half the gap between them.']},
{ id:'iloc', m:'LD', t:'Pair iLOC with a Tx-10B', p:'41–43', w:['No wireless connection where it is considered hazardous, such as petrochemical or medical sites or near navigation equipment.'], s:[
 'Switch off nearby Bluetooth devices.',
 'On the locator, open ILOC and scroll to PAIR.',
 'On the transmitter, open iLOC and scroll to PAIR.',
 'Confirm on the transmitter, then on the locator, within 30 seconds.',
 'Wait up to a minute for a steady Bluetooth icon.',
 'Power-cycle the transmitter to finish.',
 'Press the Tx key to send a frequency. SEND then OK means it worked.',
 'For best range (up to 450 m line of sight), raise the transmitter 30–60 cm and point the locator screen at it.']},
{ id:'survey', m:'LD', t:'Log and export survey points', p:'38–39', w:['At 1,000 records the next save erases all earlier ones. Export first.'], s:[
 'For position data, use an 8200G with GPS locked, or pair a GPS-capable device.',
 'To pair Android: SMLOG, then PAIR on the locator; pick 82(G)-xxxx in the phone Bluetooth list; passkey 1234 if asked.',
 'Set SMLOG, COM to ON to send points as you take them.',
 'Pinpoint, hold the locator still, and press the survey key.',
 'If depth or current flashes, the reading is poor. Take it again.',
 'Transfer with RD Map over Bluetooth, or RD Manager Online over USB.',
 'After checking the export, erase with SMLOG, DATA, DEL, YES. This cannot be undone.']}
];

// category | term | meaning | page
const REF = `Error code|BT001|Bluetooth not configured for this unit|39, 42
Error code|BT002|Internal Bluetooth error|39, 42
Error code|BT003|Locator not paired with the transmitter. Pair again|42
Error code|BT004|Locator not paired with the phone or PC|39
Error code|BT005|Paired, but the connection attempt failed. Try power cycling|40, 42
Error code|BT006|Corrupt response from the transmitter|42
Error code|BT007|Indeterminate response from the transmitter|42
Error code|BT008|No response from the transmitter. Move closer and retry|42
Error code|BT009|Corrupt response from the paired device|40
Error code|BT010|Transmission to the paired device failed|40
Error code|TX???|Transmitter cannot change to that frequency. Check MODEL on the transmitter matches your locator|42
Error code|ERROR + 3 digits|Internal clock fault at start-up (8200G). Note the code and contact a service centre|52
Symptom|Mode icon flashing|Overload from strong interference. Depth and current are disabled. Move away from the source|17
Symptom|Depth or current flashing|Poor measurement. Take it again, away from nearby conductors or interference|38
Symptom|No depth or current shown|Locator not square over the line, signal too poor, PASSIV mode selected, or A-frame still plugged in|17, 29, 35
Symptom|Flashing asterisks and warble|StrikeAlert: possible shallow utility|17
Symptom|LOW BATT, volume drops|Alkaline cells running low at volume 4 or 5|11
Symptom|Locator will not start, shows a day count|CALSafe: the service date is near or has passed. The count starts 30 days out|20
Symptom|Locator waits at TICKT / UTIL|UTIL is on. Choose a utility type to continue|20
Symptom|Locator switched itself off|Auto power-off after 5 minutes without a key press|14
Symptom|Transmitter gives 3 beeps, then 2 a minute|Eco mode has cut output power because alkaline cells are low|19
Symptom|Peak and null do not line up|Distorted field, usually signal on a neighbouring cable|24, 26
Symptom|Sudden drop in current along a cable|The cable or its condition has changed: a tee, a bend or damage|30
Symptom|CD arrows flashing on and off|Phase shift on a long line. Return to the last good point and reset CD|37
Symptom|A-frame arrow flickers back and forth|No fault nearby, or too far from the fault or stake to lock|35
Symptom|Weak signal with direct connection|High-impedance cable. Improve the earth, then try MAX V HIGH (90 V) or BOOST|18, 19, 33
Symptom|Unstable bar graph with a phone fitted|The phone may be interfering. Mount it in front only, unplug its cables, or remove it|50
Locator key|Power|Press: open the menu. Hold: switch off|14
Locator key|Frequency (f)|Press: next frequency. Hold: SideStep when active locating, CD reset in Current Direction|14
Locator key|Antenna|Press: change antenna mode, or Power Filter in Power mode. Hold: swap guidance and null arrows in Peak+|14
Locator key|Up / down|Press: gain, first press sets mid-point. Hold: fast 1 dB steps|14
Locator key|Survey|Press: save a measurement. Hold: switch utility type in UTIL mode|14
Locator key|Tx|Press: send iLOC command. Hold: transmitter power menu|14
Locator key|f + down|Scroll frequencies from high to low (transmitter too)|15
Transmitter key|Power|Press: open the menu. Hold: switch off|15
Transmitter key|Frequency (f)|Press: next frequency|15
Transmitter key|Measure (V/A/Ω)|Press: voltage and impedance at the selected frequency. Hold: at a standard frequency|15
Transmitter key|Up / down|Press: output level. Hold down: standby. Hold up: maximum standard power, or BOOST if configured|15, 18
Locator menu|VOL|Speaker volume, 0 (mute) to 5|10
Locator menu|SMLOG|Survey measurements and Bluetooth transfer|10
Locator menu|ILOC|Enable, disable, reset or pair iLOC|10
Locator menu|GPS|Internal GPS and SBAS (8200G), or an external source|10, 21
Locator menu|UNITS|Metric or imperial|10
Locator menu|UTIL / ULIST|Utility tagging on or off, and which types are listed|10, 20
Locator menu|LANG|Menu language|10
Locator menu|POWER|Network frequency, 50 or 60 Hz|10
Locator menu|ANT|Enable or disable antenna modes. Peak cannot be disabled|10, 24
Locator menu|FREQ|Enable or disable individual frequencies|10
Locator menu|ALERT|StrikeAlert on or off|10
Locator menu|BATT|Alkaline, NiMH or Li-Ion|10
Locator menu|ARROW|Null or guidance arrows in Peak+|10
Locator menu|COMPA|Compass display on or off|10
Locator menu|VALRT|Handle vibration warnings on or off|10
Locator menu|AUDIO|Audio tone high or low|10
Locator menu|SWING|Swing warning on or off|10
Locator menu|INFO|Self-test, software version, calibration date|10
Locator menu|CDR|CD reset, shown in CD mode|10
Transmitter menu|VOL|Speaker volume, 0 (mute) to 3|10
Transmitter menu|FREQ|Enable or disable individual frequencies|10
Transmitter menu|BOOST|Full output for 5, 10, 15 or 20 minutes, or continuous (Tx-10, Tx-10B)|10, 18
Transmitter menu|LANG|Menu language|10
Transmitter menu|OPT F|SideStepauto: measures the line and recommends a frequency. Direct connection only|10, 18
Transmitter menu|BATT|Battery type, and Eco mode for alkaline cells|10, 19
Transmitter menu|MAX P|Maximum output wattage|10
Transmitter menu|MODEL|Match the transmitter to your locator model|10
Transmitter menu|MAX V|Output voltage: 30 V normal, 90 V high|10, 19
Transmitter menu|iLOC|Bluetooth pairing (Tx-10B)|10
Transmitter menu|INFO|Software version|10
Key figure|Depth precision, good conditions|±3%|29
Key figure|Depth error with signal on an adjacent line|Often ±50%|30
Key figure|Transmitter to locator, induction|10 m minimum, 15 m when taking depth|23, 29
Key figure|Distance from bends or tees for depth|5 m|29
Key figure|Bluetooth range|10 m to a phone or PC, up to 450 m iLOC line of sight|39, 41
Key figure|Survey memory|1,000 records|38
Key figure|Usage log (8200G)|One record per second, at least 500 days at 8 hours a day|20
Key figure|Transmitter clamp range|8 to 200 kHz, cables up to 215 mm|23, 46
Key figure|Transmitter output voltage|30 V normal, 90 V with MAX V on HIGH|19
Key figure|Charging temperature|0 to 45 °C|13
Key figure|Batteries|Locator 2 × D cell, transmitter 8 × D cell, or Li-Ion packs|11
Key figure|Bluetooth antenna clearance from body|200 mm while in use|2
Key figure|CD reset interval on long lines|As rarely as every 20 km in some cases|37
Key figure|Custom frequencies|Up to 5, from 50 to 999 Hz. Turn audio off at 692–704 and 981–993 Hz|22
Key figure|Warranty|1 year, or 3 years if registered within 3 months of purchase|52`.split('\n').map(r => r.split('|'));

const ACC = `Locator|High gain stethoscope|10/RX-STETHOSCOPE-HG
Locator|Small stethoscope|10/RX-STETHOSCOPE-S
Locator|Large stethoscope|10/RX-STETHOSCOPE-L
Locator|CD stethoscope|10/RX-CD-STETHOSCOPE
Locator|Submersible antenna 640 Hz, 10 m cable|10/RX-SUBANTENNA-640
Locator|Submersible antenna 8 kHz, 10 m cable|10/RX-SUBANTENNA-8K
Locator|Submersible antenna 512 Hz, 10 m cable|10/RX-SUBANTENNA-512
Locator|Extra submersible cable, per metre|10/RX-SUBANTENNA-CABLE
Locator|Submersible antenna adaptor|10/RX-SUBANTENNA-ADAPTOR
Locator|Headphones|10/RX-HEADPHONES
Locator|A-frame with lead|10/RX-AFRAME
Locator|A-frame bag|10/RX-AFRAME-BAG
Locator|A-frame lead|10/RX-AFRAME-LEAD
Locator|Locator clamp 50 mm|10/RX-CLAMP-2 or 10/RX-CLAMP-50
Locator|Locator clamp 100 mm|10/RX-CLAMP-4 or 10/RX-CLAMP-100
Locator|Locator clamp 130 mm|10/RX-CLAMP-5 or 10/RX-CLAMP-130
Locator|Locator CD/CM clamp|10/RX-CD-CLAMP
Locator|Phone holder, complete kit|10/RX-PHONE-HOLDER-K
Locator|Tablet holder, complete kit|10/RX-TABLET-7-8-HOLDER-K
Locator|Device bracket and arm|10/RX-HOLDER-MOUNT
Locator|Phone holder|10/RX-PHONE-HOLDER
Locator|Tablet holder 7–8 in|10/RX-TABLET-7-8-HOLDER
Locator|Bracket adapter for RAM mounts|10/RX-RAM-ADPT
Locator|Bracket O-rings, spare pair|10/RX-RAM-ADPT-ORING
Transmitter|Live plug connector|10/TX-LPC-XX (EU, UK, US)
Transmitter|Live cable connector, crocodile clips|10/TX-LCC
Transmitter|Transmitter clamp 50 mm|10/TX-CLAMP-2 or 10/TX-CLAMP-50
Transmitter|Transmitter clamp 100 mm|10/TX-CLAMP-4 or 10/TX-CLAMP-100
Transmitter|Transmitter clamp 130 mm|10/TX-CLAMP-5 or 10/TX-CLAMP-130
Transmitter|Transmitter clamp 215 mm|10/TX-CLAMP-8.5 or 10/TX-CLAMP-215
Transmitter|CD transmitter clamp|10/TX-CD-CLAMP
Transmitter|Clamp extension rod|10/TX-CLAMP-EXTROD
Transmitter|Connection kit: reel, stake, lead, magnet|10/TX-CONNECTION-KIT
Transmitter|Connection kit, banana connectors|10/TX-CONNECTION-KIT-BAN
Transmitter|Earth lead 10 m and magnet|10/TX-EARTHLEAD-KIT
Transmitter|Earth lead 10 m|10/TX-EARTHLEAD
Transmitter|Magnet with M4 eyebolt|10/TX-MAGNET
Transmitter|Spiral earth stake|10/TX-EARTHSTAKE
Transmitter|Direct connection lead|10/TX-DC-LEAD
Transmitter|Direct connection lead, crocodile clip|10/TX-DC-LEAD-TEL
Transmitter|Direct connection lead, banana|10/TX-DC-LEAD-BAN
Transmitter|Direct connection lead, banana, Open Grid Europe|10/TX-DC-LEAD-OPEN
Transmitter|Tx-10 isolation transformer, 3-phase core-to-core shorts|10/TX121-XX (DE, EN, FR, NL)
Power|Locator Li-Ion pack, mains charger|10/RX-MBATPACK-LION-K-XX
Power|Locator Li-Ion pack, auto charger|10/RX-ABATPACK-LION-K
Power|Locator Li-Ion pack, mains and auto chargers|10/RX-MABATPACK-LION-K-XX
Power|Locator battery tray, 2 × D cell|10/RX-2DCELL-TRAY
Power|Transmitter mains supply|10/TX-MPSU-XX
Power|Transmitter 12 V car lead, isolated|10/TX-APSU
Power|Transmitter Li-Ion pack, mains charger|10/TX-MBATPACK-LION-K-XX
Power|Transmitter Li-Ion pack, auto charger|10/TX-ABATPACK-LION-K
Power|Transmitter Li-Ion pack, mains and auto chargers|10/TX-MABATPACK-LION-K-XX
Power|Transmitter Li-Ion auto charger|10/TX-ACHARGER-LION
Power|Transmitter Li-Ion mains charger|10/TX-MCHARGER-LION-XX
Power|Transmitter Li-Ion pack, no charger|10/TX-BATPACK-LION
Power|Transmitter battery tray, 8 × D cell|10/TX-8DCELL-TRAY
Power|C7 mains lead 2 m|10/MAINS-LEAD-C7-XX
Power|C13 mains lead 2 m|10/MAINS-LEAD-C13-XX
Carrying and calibration|Locator backpack and transmitter bag|10/LOCATOR-BACKPACK-SET
Carrying and calibration|Locator backpack|10/LOCATOR-BACKPACK
Carrying and calibration|Transmitter soft bag|10/TX-BAG
Carrying and calibration|Locator and transmitter soft bag|10/LOCATORBAG
Carrying and calibration|Locator and transmitter hard case|10/RD7K8KCASE-USA
Carrying and calibration|Hard flight case with wheels|10/RD7K8KCASE
Carrying and calibration|Locator calibration certificate (order with the locator)|10/CALCERT`.split('\n').map(r => { const [a, n, p] = r.split('|'); return ['Accessory', n, p + '. ' + a, '57–66']; });

const ERRATA = [
['CD reset key','Page 37 first says hold the frequency key, then in the numbered steps says hold the antenna key.','Use the frequency key. The key table on page 14 agrees.'],
['LCC in the frequency tables','The footnote on pages 53 and 56 calls both LPC and LCC “Live Plug Connector”.','LCC is the live cable connector, as in the parts list on page 60.'],
['8 kHz coupling','Page 23 says 8 kHz has limited coupling to “wanted” lines.','Read it as unwanted lines.'],
['CD reset distance','Page 37 gives 20 km (15 miles).','20 km is about 12 miles.'],
['iLOC transmitter height','Page 42 prints 30–60 cm (12ft).','It should be 1–2 ft.'],
['Section references','Several cross-references are out of date. For example, pages 18, 24, 34 and 42 send you to Section 13 for iLOC.','iLOC is Section 11, accessories Section 12, fault-finding Section 8.']
];

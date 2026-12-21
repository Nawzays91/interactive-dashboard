# Arc Flash in ETAP

## Purpose

Calculate incident energy and arc flash boundary at each work location, define PPE, produce labels, and find mitigation. Results affect worker safety, so data quality and review are critical.

## Standards

- **IEEE 1584-2018** (current method). Valid range: 208 V to 15 kV three-phase AC, bolted fault current 500 A to 106 kA (208 to 600 V) and 200 A to 65 kA (601 V to 15 kV), specified gap and enclosure size ranges. Uses electrode configurations VCB, VCBB, HCB, VOA, HOA, and enclosure size correction.
- **IEEE 1584-2002** (older method, still selectable in ETAP for legacy studies). Range 208 V to 15 kV, 700 A to 106 kA. Above 15 kV ETAP uses the Lee method.
- **NFPA 70E** for PPE categories, boundaries and labelling. Arc flash boundary is the distance where incident energy equals 1.2 cal/cm² (5 J/cm²).
- IEEE 1584-2018 notes that sustained arcs are less likely in three-phase systems at 240 V or less with bolted fault current below 2 kA. The old 2002 "125 kVA transformer" exemption is not part of the 2018 method.
- Many sites cap arc duration at 2 s, based on IEEE 1584 guidance that a person will likely move away. Document this choice.

ETAP added the IEEE 1584-2018 method around ETAP 19 (2019). Older versions only offer 2002. Check the Study Case Standard/Method page in your version.

## ETAP workflow

1. Run short circuit first and make sure all protective devices have correct TCC data (Star library + settings).
2. Bus data (Arc Flash page or Rating page depending on version): equipment type (switchgear, MCC, panelboard, cable junction box, open air), electrode configuration (2018), gap, working distance, enclosure dimensions (2018).
3. Arc Flash Study Case: method, fault clearing time source (automatic from protective devices is preferred), max clearing time cap, arcing current variation (2018 uses a variation correction factor, ETAP evaluates min and max arcing current), motor contribution decay, which buses to study.
4. Run Arc Flash. Review the Arc Flash result analyzer / report: incident energy, AFB, source PD, trip time, arcing current.
5. Generate labels (Label template) and the arc flash summary report.

## Typical working distances (IEEE 1584-2018 Table)

| Equipment | Working distance |
|---|---|
| 15 kV and 5 kV switchgear | 914.4 mm (36 in) |
| LV switchgear | 609.6 mm (24 in) |
| LV MCC and panelboards | 457.2 mm (18 in) |
| Cable junction box | 457.2 mm (18 in) |

## NFPA 70E PPE categories (arc rating minimum)

| PPE category | Minimum arc rating |
|---|---|
| 1 | 4 cal/cm² |
| 2 | 8 cal/cm² |
| 3 | 25 cal/cm² |
| 4 | 40 cal/cm² |

Above 40 cal/cm² most companies treat the location as "No safe PPE, de-energize". Note: NFPA 70E allows either the incident energy method or the PPE category table method, not both mixed for the same task.

## Review checklist

- Which protective device clears the fault? Make sure it is the device that actually protects the worker location (for example the main breaker line side is NOT protected by the main breaker itself; the upstream device clears it).
- Is the reduced arcing current (lower arcing current) giving a longer trip time and higher energy? This is common with inverse time curves.
- Is the trip time near the 2 s cap? Then energy is limited by the assumption, not by protection.
- Are there buses fed by multiple sources (ties, generators)? Each source contribution and its clearing time matter.
- Are transformer secondary (LV main) locations high? Typical problem: the primary fuse or relay is slow for LV faults.

## Mitigation options

| Option | Effect |
|---|---|
| Lower instantaneous / short-time pickup or delay | Faster clearing |
| Maintenance mode switch (ARMS) on LV breakers | Temporary fast instantaneous during work |
| Zone selective interlocking (ZSI) | Fast clearing while keeping selectivity |
| Bus differential (87B) or transformer differential (87T) | Very fast clearing |
| Arc flash relay with light + current sensing | Clearing in a few ms plus breaker time |
| Current limiting fuses | Reduced arcing current and time |
| Remote racking, remote operation | Increase distance |
| Arc resistant switchgear | Containment (only with doors closed) |
| Split bus / reduce fault level | Lower arcing current |

After mitigation, re-run protection coordination to check selectivity is still acceptable.

## Labels

Typical label content: nominal voltage, arc flash boundary, incident energy at working distance (or PPE category), working distance, limited and restricted approach boundaries (NFPA 70E Table 130.4), study date and equipment ID. Labels must be updated when the system changes or at least every 5 years per NFPA 70E.

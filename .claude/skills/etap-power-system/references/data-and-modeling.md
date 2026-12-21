# Data Collection and Modeling in ETAP

Bad data is the most common cause of bad ETAP results. Review data before running any study.

## Data checklist per element

| Element | Required data | Typical source |
|---|---|---|
| Utility / Grid (Power Grid) | Nominal kV, 3-phase SC MVA (or kA) and X/R, 1-phase SC MVA and X/R, max and min cases, operating mode (Swing) | Utility letter (PLN, etc.) |
| Generator (Synchronous Generator) | MW, kV, PF, Xd'', Xd', Xd, X2, X0, X/R, H (inertia), grounding, operating mode (Swing / Voltage Control / MVAR Control / PF Control), Q limits, exciter and governor models (for stability) | Nameplate, test report, OEM data sheet |
| Transformer (2W / 3W) | MVA (ONAN/ONAF), kV prim/sec, %Z, X/R, vector group, grounding type and resistor, tap position and range, LTC settings | Nameplate, factory test report |
| Cable | Size, conductor (Cu/Al), insulation (XLPE/PVC/EPR), cores, length, installation (tray, conduit, direct buried), parallel runs, library entry | Cable schedule |
| Line (overhead) | Conductor, length, configuration/spacing, ground wire | Drawing, conductor data |
| Induction Motor | kW/HP, kV, PF and efficiency at load, load factor, LRC (%) and LR PF, starting method, load torque model, inertia (motor + load) | Nameplate, data sheet |
| Static / Lumped Load | kVA, PF, % motor vs % static (lumped load), loading category | Load list |
| Capacitor / Filter | kvar, kV, steps, tuning order, reactor % | Data sheet |
| Protective devices | CT/PT ratio, relay model and settings, breaker type and ratings, fuse type and rating, trip unit settings | Relay setting sheet, drawings |
| Bus | Nominal kV, equipment type (switchgear, MCC, panel) and ratings (continuous A, momentary/peak kA, interrupting kA) | SLD, equipment data |

## Typical values (use only as labelled assumptions)

Transformer impedance, IEC 60076-5 minimum short-circuit impedance:

| Rating | Minimum %Z |
|---|---|
| up to 630 kVA | 4.0 % |
| 631 to 1250 kVA | 5.0 % |
| 1251 to 2500 kVA | 6.0 % |
| 2501 to 6300 kVA | 7.0 % |
| 6301 to 25000 kVA | 8.0 % |

Typical transformer X/R (rough, grows with size): 500 kVA about 4 to 5, 1 MVA about 5 to 6, 2.5 MVA about 7 to 9, 10 MVA about 12 to 18, 30 MVA about 20 to 30, 100 MVA about 35 to 45. ETAP can fill typical X/R from its typical data button. Use it only when no test data exists.

Induction motors: LRC about 600 % (500 to 700 %), LR PF about 0.15 to 0.30 (lower for large motors), running PF about 0.80 to 0.90, efficiency 90 to 96 %.

Generator subtransient Xd'': about 0.12 to 0.25 pu on machine base (diesel sets often 0.12 to 0.18). Inertia constant H: about 1 to 3 s for small diesel sets, 2 to 9 s for large steam/gas units.

Grid X/R at transmission level often 10 to 30. At distribution level often 3 to 10.

## Modeling good practice

- Exactly one swing source per island. Every energized island needs a swing source (grid or generator in swing mode), otherwise load flow will not run.
- Use Loading Categories (Design, Normal, Max, Min, Emergency) and Generation Categories instead of editing loads for each case.
- Use Configuration Status (Normal, Maintenance, Emergency, etc.) to switch breaker states per scenario instead of building duplicate one-lines.
- Use Revision Data for "what if" changes so the Base data stays clean.
- Model motor contribution correctly. Large MV motors individually, LV motor groups as lumped loads with a correct % motor split.
- Keep cable lengths real. A zero or near-zero length cable can cause numerical problems and hides voltage drop.
- Enter tap positions as installed, not as nominal, for load flow studies.
- Set transformer grounding (solid, resistance, ungrounded) correctly. It controls single line to ground fault currents.
- For arc flash, link each bus to the correct source protective device and enter equipment type, gap and working distance.
- Use ETAP library entries for cables, relays, fuses and breakers where possible, then verify the library entry against the actual device data sheet.

## Data quality review questions

1. Is the grid SC level the latest utility figure, and do we have both max (for duty) and min (for protection sensitivity) values?
2. Are transformer %Z and X/R from test reports or typical?
3. Are all motors at the correct load factor and status (running/standby/spare)?
4. Are duplicate loads double counted (for example a panel modeled both as lumped load and as individual loads)?
5. Are cable sizes and lengths from the latest cable schedule?
6. Are relay settings from the as-left setting sheets?

Always list assumed values in the report's assumptions table.

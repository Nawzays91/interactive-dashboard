# Short Circuit in ETAP (ANSI/IEEE and IEC)

## Purpose

Compute fault currents for equipment duty evaluation (breaker interrupting and making/momentary ratings, bus bracing, cable withstand) and as input to protection coordination and arc flash.

## ETAP setup

1. Short-Circuit Analysis mode.
2. Study Case:
   - **Standard**: ANSI/IEEE or IEC (Standard tab).
   - **Faults**: select buses to fault (Fault/Don't Fault on buses or from the Study Case bus list).
   - **Fault types**: 3-phase, LG, LL, LLG.
   - **Prefault voltage**: fixed (for example 100 % or 105 %) or from load flow.
   - **Motor contribution**: by status, by loading category, or all motors on (worst case).
   - **Device duty**: enable to compare against device ratings.
3. Run Device Duty (3-phase) and the unbalanced fault reports as needed. Read the Alert View for overstressed devices.

## ANSI/IEEE (C37 series) concepts

| Network | Time | Used for |
|---|---|---|
| 1/2 cycle (first cycle, momentary) | subtransient | HV breaker closing and latching, LV breakers, fuses, bus bracing |
| 1.5 to 4 cycle (interrupting) | transient, motor contribution decays | HV/MV breaker interrupting duty |
| 30 cycle (steady state) | generators only, motors removed | Relay settings, minimum fault |

Key ideas:
- Interrupting duty is corrected by multiplying factors that depend on X/R and on whether the source is local or remote (generators near the fault).
- LV device test X/R matters. Typical test values: LV power circuit breaker unfused X/R 6.6 (fused 4.9). MCCB/ICCB: X/R 1.73 for rating ≤ 10 kA, 3.18 for 10 to 20 kA, 4.9 for > 20 kA. If the system X/R is higher than the test X/R, ETAP derates the device capability (or adjusts the duty). This is why a 25 kA breaker can fail at 23 kA.
- MV/HV breaker rated on symmetrical current basis per C37.04/C37.06 with standard X/R 17 (60 Hz).

## IEC 60909 concepts

| Quantity | Meaning | Compare with |
|---|---|---|
| Ik" | initial symmetrical SC current | |
| ip | peak current = κ·√2·Ik" | rated making current, bus peak withstand |
| Ib | symmetrical breaking current (at minimum time delay) | rated breaking current |
| Ik | steady state SC current | relay minimum, generator decrement |
| Ith | thermal equivalent current | rated short-time current (for example kA for 1 s or 3 s) |

- Voltage factor c: cmax 1.05 (LV, systems with +6 % tolerance) or 1.10 (LV with +10 % tolerance, and MV/HV). cmin 0.95 (LV) or 1.00 (MV/HV). Use cmax for duty, cmin for protection sensitivity.
- κ = 1.02 + 0.98·e^(−3R/X). Methods A (uniform ratio), B (ratio at fault location ×1.15), C (equivalent frequency) for meshed networks. ETAP lets you choose.
- Correction factors KT (network transformers), KG and KS/KSO (generators and power station units) are applied by ETAP when selected.
- Far-from-generator vs near-to-generator faults affect Ib and Ik.

## Device duty checks

| Device | Check |
|---|---|
| MV breaker | Interrupting (ANSI) or Ib (IEC) ≤ rated breaking. Momentary/peak ≤ closing and latching / making |
| LV breaker | Adjusted 1/2 cycle current ≤ interrupting rating at test X/R |
| Fuse | 1/2 cycle current ≤ interrupting rating |
| Bus / switchgear | Peak and short-time (for example 1 s) withstand |
| Cable | I²t withstand: S ≥ I·√t / k (see cable-sizing.md) |

Rule of thumb: keep calculated duty below about 90 to 95 % of rating to allow for future grid strengthening, or state the margin explicitly.

## Hand checks

Transformer secondary 3-phase fault (infinite or finite source):
`python scripts/etap_calc.py xfmr-fault --mva 2.5 --z-pct 6 --kv 0.4 --source-mva 500`

MVA method chain (source, transformer, cable converted to MVA):
`python scripts/etap_calc.py mva-series --mva 500 41.7 25`

IEC peak factor:
`python scripts/etap_calc.py iec-peak --ik-ka 50 --xr 8`

A hand check that ignores motor contribution should be a bit lower than ETAP. The difference roughly equals the motor contribution (each running motor contributes about its LRC at the first cycle).

## Common mistakes

- Using minimum grid fault level for duty (should be maximum).
- Forgetting motor contribution or generator contribution in parallel operation.
- Wrong transformer grounding, giving wrong LG faults.
- Comparing ANSI results with IEC rated devices (or the other way round) without understanding the different definitions.

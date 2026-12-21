# Protection Coordination in ETAP (Star / TCC)

## Purpose

Set relays, breaker trip units and fuses so the device closest to a fault clears it first, equipment is protected within its damage limits, and normal operation (inrush, motor starting) does not cause trips.

## ETAP tools

- **Star Protective Device Coordination** mode: create Star Views (TCC plots) for a path from source to load.
- **Sequence-of-Operation**: place a fault on the one-line and ETAP lists the device operation sequence and times. Use this to prove selectivity quickly.
- **Auto-Evaluation / Protection & Coordination Evaluation** (newer versions): rule-based checks of CTI, pickup and protection margins.
- Library: relays (manufacturer curves), LV breaker trip units, fuses, overload heaters. Always verify against the device manual.

## Coordination margins (typical, confirm with project spec)

| Pair | Typical CTI |
|---|---|
| Relay to relay (numerical, with breaker time) | 0.2 to 0.3 s |
| Relay to relay (electromechanical) | 0.3 to 0.4 s |
| Relay upstream of fuse | 0.2 to 0.3 s |
| Fuse to fuse | Use manufacturer selectivity ratio (often 1.6:1 to 2:1 by rating) |
| LV breaker to LV breaker | Curves (including tolerance bands) do not overlap, or use manufacturer selectivity tables |

## Typical settings guidance

| Function | Typical guidance |
|---|---|
| 51 phase pickup (feeder) | Above max load (often 1.25 to 1.5 × FLA or cable ampacity), below minimum fault current |
| 51 transformer primary | Above full-load and permitted overload, below ANSI C57.109 damage curve. Check NEC 450.3 or local code max setting |
| 50 instantaneous | Above max through-fault at the next downstream device (often × 1.25 or more), and above transformer inrush |
| 51N / 50N ground | Set by grounding system. Resistance grounded systems: well below resistor let-through current |
| Motor 50 | Above asymmetrical LRC (about 1.6 to 2 × symmetrical LRC) |
| Motor 49 / 51 | Above acceleration curve, below hot/cold stall points |

Transformer inrush point: typically 8 to 12 × FLA at 0.1 s (check manufacturer). Cable damage curve: I²t from conductor short-circuit limit. Motor: plot starting curve from Motor Acceleration study for accuracy.

## Inverse time curve equations

IEC 60255 / IEC 60255-151: t = TMS × k / ((I/Is)^α − 1)

| Curve | k | α |
|---|---|---|
| Standard Inverse (SI) | 0.14 | 0.02 |
| Very Inverse (VI) | 13.5 | 1 |
| Extremely Inverse (EI) | 80 | 2 |
| Long Time Inverse (LTI) | 120 | 1 |

IEEE C37.112: t = TD × (A / (M^p − 1) + B)

| Curve | A | B | p |
|---|---|---|---|
| Moderately Inverse | 0.0515 | 0.114 | 0.02 |
| Very Inverse | 19.61 | 0.491 | 2 |
| Extremely Inverse | 28.2 | 0.1217 | 2 |

Note: some relay vendors scale TD differently (for example TD/7 or TD/5). Always check how the relay model in ETAP defines the time dial.

Hand check: `python scripts/etap_calc.py relay --curve iec-si --tms 0.1 --multiple 10`

## Workflow

1. Get fault levels at each bus (max and min) from Short Circuit.
2. Build Star Views per path: utility, main, tie, feeder, MCC, largest motor, largest transformer.
3. Plot damage curves (transformer, cable, motor) and operating points (FLA, inrush, motor start).
4. Set devices from the load side upward.
5. Check with Sequence-of-Operation for faults at each level, both max and min fault.
6. Check ground fault coordination separately.
7. Check arc flash impact, then iterate.
8. Produce a setting table: device, CT ratio, function, pickup (primary and secondary A), curve, TMS/TD, instantaneous, delay.

## Typical issues

- Primary fuse of a distribution transformer not coordinating with LV main: check ratio and use the fuse total clearing curve vs LV breaker short-time band.
- Tolerance bands overlapping in LV: use short-time delay and I²t ON/OFF carefully.
- Relay curves not shifting with voltage on TCC: make sure the Star View reference voltage is set and devices are connected to the correct buses.

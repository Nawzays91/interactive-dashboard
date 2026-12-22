# ETAP Troubleshooting

Always read the error message and the Alert View first. Then check the items below.

## Load flow does not converge

1. **Island without swing source.** Every energized island needs one swing source (grid or generator in swing mode). Check open breakers that split the system.
2. **Impossible loading.** Load far greater than source or transformer capability, or voltage collapse. Try a lower loading category to see if it converges, then find the weak link.
3. **Extreme impedances.** Zero-length cables, near-zero impedance ties, or very large impedances next to very small ones. Give realistic lengths, model ties as closed breakers instead of tiny impedances.
4. **Wrong voltage base.** Bus nominal kV not matching transformer ratings (for example 20 kV bus on a 150/20.5 kV transformer is fine, but 0.4 kV bus on a 20/0.4 transformer secondary entered as 20 kV is not).
5. **Generator control conflicts.** Two voltage controlled generators trying to hold different voltages on the same bus, or Q limits too tight.
6. **Tap settings** far off nominal, or LTC with too narrow a band.
7. Increase max iterations, try Adaptive Newton-Raphson, or start from flat start 1.0 pu.

## Short circuit results look wrong

- Grid SC data entered as MVA where kA was intended (or the other way round).
- Motor status set to spare, so no contribution. Or the study case excludes motor contribution.
- Generators off in the configuration used.
- Transformer X/R missing, so ETAP used default.
- LG fault very low: transformer winding is delta or ungrounded on the faulted side, or neutral resistor value is large.
- Device duty flags breakers that are fine: check the device test X/R or standard selected (ANSI vs IEC).

## Arc flash problems

- "Source PD not found" or energy at cap: bus not linked to an upstream device with TCC data. Check device connections and library curves.
- Very high energy at LV main bus: the primary side device clears it, often slowly. Expected. Consider mitigation.
- Results different from manual IEEE 1584 calc: check gap, electrode configuration, enclosure size, working distance, and which arcing current (min or max) gave the worst case.

## Star / TCC problems

- Curve missing: device has no library curve or settings. Assign from library.
- Curves not shown on correct voltage: Star View plot voltage base, or device connected to wrong bus.
- Sequence-of-Operation shows no trip: device pickup above fault current, CT ratio wrong, or function disabled.

## Motor acceleration problems

- Motor never reaches speed: load torque higher than motor torque at reduced voltage, wrong inertia unit (H vs WR²), wrong load model.
- Instant acceleration: inertia far too small or missing.

## Transient stability problems

- Simulation diverges: time step too large, missing dynamic model data, unrealistic exciter/governor parameters. Start with simple models.

## General

- Use **Check / Data Validation** where available before running.
- Compare with a hand calculation (scripts/etap_calc.py).
- Make a copy of the project before large edits. Use Revision Data for experiments.
- Restart ETAP if the database seems inconsistent after a crash, and check the project folder is not on a synced cloud folder that locks files.

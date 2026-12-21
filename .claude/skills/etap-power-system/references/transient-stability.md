# Transient Stability in ETAP

## Purpose

Check whether generators stay in synchronism and the system recovers (voltage, frequency) after disturbances such as faults, generator trips, loss of grid (islanding), large motor starting, and load shedding. Also used to find Critical Clearing Time (CCT) and to design load shedding and fast transfer schemes.

## Data needed

Synchronous machines: dynamic model (round rotor or salient pole, subtransient model), Xd, Xd', Xd'', Xq..., time constants T'do, T''do, inertia H. Exciter/AVR model (IEEE types such as AC/DC/ST series) and governor/turbine model with parameters. Motors: dynamic model and load torque. Protection relevant to the event (under frequency 81, under voltage 27, out of step). Grid equivalent (SC level and X/R). Inverter-based resources: inverter dynamic model / grid code settings (newer versions).

Without real exciter and governor data, results are qualitative. State this clearly.

## ETAP setup

1. Transient Stability mode.
2. Study Case: total simulation time (often 5 to 20 s, longer for frequency/governor response), time step (ETAP default is usually fine, reduce if numerical issues), plot step.
3. Events tab: define actions with times, for example
   - t = 1.0 s: 3-phase fault at Bus X
   - t = 1.1 s: clear fault and open breaker CB-Y
   - t = 1.5 s: shed load L1 (if under frequency)
4. Select plots: generator rotor angle (relative), speed/frequency, terminal voltage, MW/Mvar, bus voltages, motor slip.
5. Run and review plots and the action summary.

## Acceptance criteria (typical, confirm with grid code / spec)

| Item | Criterion |
|---|---|
| Rotor angle | Relative angles damp out and remain bounded (first swing and subsequent swings) |
| Voltage recovery | Bus voltage recovers above, for example, 80 to 90 % within about 1 s after clearing |
| Frequency | Stays within under/over frequency trip settings, settles within allowed band |
| Motors | Reaccelerate after fault clearing without stalling |

PLN grid code (Aturan Jaringan) and other utility grid codes define fault ride through and frequency requirements for generators. Check the latest document.

## CCT search

Repeat the fault case with increasing clearing time until the system loses synchronism. CCT is the last stable clearing time. Compare with actual protection clearing time (relay + breaker). Keep a margin.

## Typical results and fixes

| Problem | Fix |
|---|---|
| Loss of synchronism after fault | Faster protection, faster exciter, power system stabilizer, reduce generator loading |
| Frequency collapse after islanding | Under frequency load shedding (UFLS) scheme, spinning reserve, faster governor |
| Motors stall after fault | Faster clearing, staggered restart, voltage support |
| Voltage oscillation | Check AVR gains, add PSS |

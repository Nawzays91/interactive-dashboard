# Motor Starting and Acceleration in ETAP

## Study types

| ETAP study | Use |
|---|---|
| Static Motor Starting | Motor modeled as locked rotor impedance during start. Fast screening of voltage dip |
| Dynamic Motor Acceleration | Uses motor dynamic model (circuit model or characteristic curve), load torque curve and inertia. Gives acceleration time, current, torque and voltage versus time |

## Data needed

Motor: rated kW, kV, FLA, PF and efficiency, LRC %, LR PF, model (single cage, double cage, characteristic), inertia (motor + coupling + load, as H or WR²/J). Load: torque curve (fan, pump, compressor, conveyor; quadratic, linear or constant). Starter: DOL, star-delta, autotransformer, reactor, soft starter, VFD settings. Source: grid strength or generator with exciter/governor (for generator-fed starts).

## ETAP setup

1. Motor Acceleration mode.
2. Study Case: events (start motor at t = x s), total simulation time, time step, loading category, which motors are running before the start.
3. Set starting device in the motor editor (Starting Device page) and load torque model (Load page).
4. Run and plot: motor terminal voltage, bus voltages, current, slip/speed, acceleration time.

## Typical criteria (confirm with spec)

| Check | Typical limit |
|---|---|
| Voltage at starting motor terminals | ≥ 80 % (motor must still develop enough torque) |
| Voltage at other buses during start | ≥ 85 to 90 % (contactor dropout and sensitive loads) |
| Lighting flicker | Per utility or IEEE 141 flicker curve when starts are frequent |
| Acceleration time | Below motor safe stall time (hot) with margin |
| Generator-fed start | Frequency and voltage dip within generator capability. ISO 8528 performance class |

## Starting methods (approx. effect relative to DOL)

| Method | Line current | Torque |
|---|---|---|
| DOL | 100 % LRC | 100 % LRT |
| Star-delta | about 33 % | about 33 % |
| Autotransformer at tap k | about k² | about k² |
| Primary reactor | reduced to about k | about k² |
| Soft starter | adjustable current limit, for example 300 to 400 % FLA | reduced, check load torque |
| VFD | about 100 to 150 % FLA | controlled |

## Hand check

Approximate voltage dip from short circuit strength:
`python scripts/etap_calc.py motor-dip --sc-mva 25 --motor-kw 250 --lrc-pct 600 --pf 0.88 --eff 0.95`

This uses V ≈ Ssc / (Ssc + Sstart). It ignores prefault load and the angle difference, so it is a screening estimate. ETAP static starting should be close, and dynamic starting may be slightly different.

## Problems and fixes

| Symptom | Fix |
|---|---|
| Motor does not accelerate (stalls) | Increase voltage (tap), reduced load torque at start (closed valve/damper), larger transformer, soft starter with torque control, VFD |
| Excessive voltage dip | Reduced voltage starter, capacitor assist starting, dedicated transformer, stronger source |
| Generator trip on start | Larger generator, sequence large motors first, VFD/soft starter, better AVR settings |

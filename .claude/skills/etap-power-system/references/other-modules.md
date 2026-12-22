# Other ETAP Modules: DC, Battery, Renewables, Unbalanced, Reliability, Optimization

Module availability depends on the ETAP license. A greyed out mode or toolbar usually means the module is not licensed.

## DC systems

- **DC Load Flow** and **DC Short Circuit** (IEEE 946 method for battery, charger and rectifier contributions).
- **Battery Sizing** per IEEE 485 (lead acid) or IEEE 1115 (NiCd): define duty cycle (load profile in periods), minimum cell voltage, temperature, aging factor (commonly 1.25 for lead acid end-of-life at 80 % capacity), design margin (often 1.10 to 1.15), temperature correction factor.
- **Battery Discharge** simulation to verify voltage over time.
- **DC Arc Flash** (Stokes and Oppenlander, Paukert, or maximum power method, depending on version).

Checks: minimum voltage at the most remote DC load, charger capacity (recharge time plus standing load), battery short circuit current versus DC breaker ratings.

## Photovoltaic and inverter-based resources

- PV Array editor: panel library (newer versions include large manufacturer libraries), series/parallel configuration, irradiance and temperature, inverter connection.
- Inverter: rating, efficiency, AC/DC limits, reactive power control mode, grid code functions (Volt-VAR, Volt-Watt, FRT) in newer versions.
- Studies: load flow at different irradiance profiles, time domain load flow (quasi dynamic, newer versions) for daily profiles, short circuit contribution (usually limited to about 1.1 to 1.5 × rated current), harmonics from inverters, hosting capacity in newer versions.
- For a solar plant with battery (BESS), model the battery and the converter with its control mode.

## Wind turbines

Wind Turbine Generator (WTG) editor supports type 1 to type 4 models and wind profiles. Use for load flow, short circuit, and dynamic studies with suitable models.

## Unbalanced load flow

Use when single-phase loads, open delta transformers, or untransposed lines matter. Reports phase voltages and Voltage Unbalance Factor (VUF). Typical limit about 2 % (IEC 61000-2-2 / ANSI C84.1 recommends under 3 % at no load).

## Reliability Assessment

Computes SAIFI, SAIDI, CAIDI, ASAI, EENS, expected interruption cost from component failure rates and repair times. Use for comparing configurations (radial vs ring vs double ended).

## Optimal Power Flow, Optimal Capacitor Placement, Contingency Analysis

- OPF: minimize losses or cost under constraints.
- Optimal Capacitor Placement: best locations and sizes for loss reduction and voltage support.
- Contingency Analysis: automatic N-1 (and N-2) outage list with violations ranking.

## Other modules frequently seen

Ground grid (see grounding.md), Cable Pulling, Underground Raceway, Panel Systems, Control System Diagram (CSD) for control circuits voltage drop, Load Shedding / ILS, Switching Sequence Management, eTraX (railway), ETAP Real-Time / Operator / SCADA products for operations, data exchange (DataX) with Excel, AutoCAD and other tools, and scripting or API access in newer versions (depending on license).

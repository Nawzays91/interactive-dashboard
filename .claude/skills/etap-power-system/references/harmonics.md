# Harmonic Analysis in ETAP

## Study types

- **Harmonic Load Flow**: harmonic voltage and current distribution, THD, TDD, IHD, transformer K-factor or derating, capacitor stress.
- **Frequency Scan**: driving point impedance versus frequency. Finds parallel and series resonances.
- Newer versions also include unbalanced harmonic analysis and frequency scan for unbalanced networks.

## Data needed

Harmonic sources from ETAP library (6-pulse VFD, 12-pulse, PWM drives, rectifiers, arc furnace, UPS, LED/SMPS) or measured spectra. Assign the harmonic library entry in the load or source editor (Harmonic page). Capacitor banks and filters (tuning order, Q factor, reactor %). Grid harmonic background voltage if known. Grid SC level (it sets resonance).

## IEEE 519 limits (2014 edition, 2022 revision keeps the same core tables, confirm the edition required)

Voltage distortion at PCC:

| Bus voltage | Individual harmonic | THD |
|---|---|---|
| V ≤ 1 kV | 5.0 % | 8.0 % |
| 1 kV < V ≤ 69 kV | 3.0 % | 5.0 % |
| 69 kV < V ≤ 161 kV | 1.5 % | 2.5 % |
| V > 161 kV | 1.0 % | 1.5 % |

Current distortion (120 V to 69 kV), in % of IL (max demand load current):

| Isc/IL | h < 11 | 11 ≤ h < 17 | 17 ≤ h < 23 | 23 ≤ h < 35 | 35 ≤ h ≤ 50 | TDD |
|---|---|---|---|---|---|---|
| < 20 | 4.0 | 2.0 | 1.5 | 0.6 | 0.3 | 5.0 |
| 20 to 50 | 7.0 | 3.5 | 2.5 | 1.0 | 0.5 | 8.0 |
| 50 to 100 | 10.0 | 4.5 | 4.0 | 1.5 | 0.7 | 12.0 |
| 100 to 1000 | 12.0 | 5.5 | 5.0 | 2.0 | 1.0 | 15.0 |
| > 1000 | 15.0 | 7.0 | 6.0 | 2.5 | 1.4 | 20.0 |

Even harmonics are limited to 25 % of the odd limits. Limits apply at the PCC, not at every internal bus.

TDD uses the maximum demand current IL, not the present current. Using the present light-load current makes TDD look worse than it is.

## Resonance

Parallel resonance order between capacitor bank and system: h ≈ √(Ssc / Qc).

`python scripts/etap_calc.py resonance --sc-mva 30 --qc-mvar 1.2`

If h is close to a characteristic harmonic (5, 7, 11, 13 for 6-pulse), expect amplification. Fix with detuned reactors.

Detuned reactor: tuning order h = 1/√p, where p is the reactor % relative to capacitor. 7 % gives about 3.78 (189 Hz at 50 Hz). 14 % gives about 2.67 (134 Hz at 50 Hz, used when 3rd harmonic exists). Capacitor voltage rises by 1/(1−p), so choose capacitor voltage rating accordingly.

## Mitigation options

Detuned capacitor banks, single tuned passive filters (for example tuned 4.7th for the 5th), active harmonic filters, 12/18-pulse drives, active front end drives, line reactors and DC chokes on VFDs, K-rated or derated transformers.

## Interpreting ETAP results

- Check THD at PCC against the voltage table and TDD against the current table using correct Isc/IL.
- Check capacitor stress (IEEE 18: peak voltage 120 %, RMS voltage 110 %, RMS current 135 %, kvar 135 %).
- Check frequency scan plots for impedance peaks close to injected harmonic orders.
- Check transformer derating or K-factor for heavily non-linear loads.

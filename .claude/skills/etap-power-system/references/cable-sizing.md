# Cable Sizing in ETAP

## Criteria (cable must pass all)

1. **Ampacity** after derating (installation, ambient, grouping, depth, soil thermal resistivity).
2. **Voltage drop** at full load (and at motor starting where relevant).
3. **Short-circuit withstand** for the fault clearing time.
4. **Protection** coordination with upstream device (device rating ≤ cable ampacity, and cable damage curve above device clearing curve).
5. Optional: economic sizing (losses over life), earth fault loop impedance for LV (IEC 60364 automatic disconnection).

## ETAP tools

- Cable editor: Sizing (Ampacity, Voltage Drop, Short Circuit pages), Ampacity page (installation method per standard: IEEE 399/NEC/ICEA or IEC 60364-5-52 / IEC 60287 / BS 7671).
- **Underground Raceway System (UGS)**: Neher-McGrath or IEC 60287 thermal calculation for duct banks and direct buried cables. Gives true ampacity and temperature, and optimizes size.
- **Cable Pulling**: pulling tension and sidewall pressure.
- **Cable Thermal**: transient temperature.
- Load flow with cable resistance temperature correction to verify voltage drop on the real system.

## Voltage drop limits (typical)

| Reference | Limit |
|---|---|
| IEC 60364-5-52 Annex G, LV supplied from public network | 3 % lighting, 5 % other uses |
| IEC 60364-5-52, LV supplied from private substation | 6 % lighting, 8 % other uses |
| NEC informational note | 3 % branch, 5 % feeder plus branch |
| PUIL 2011 (Indonesia) | Check the applicable clause. Many projects use 5 % total as design criterion |
| Motor starting | Terminal voltage ≥ 80 % typical |

Formula (3-phase): ΔV = √3 · I · L · (R·cosφ + X·sinφ). Single phase: ΔV = 2 · I · L · (R·cosφ + X·sinφ).

`python scripts/etap_calc.py vdrop --kv 0.4 --amps 250 --length-m 150 --r-ohm-km 0.193 --x-ohm-km 0.08 --pf 0.85`

## Short-circuit withstand (adiabatic, IEC 60364-5-54 / IEC 60949)

S_min = I · √t / k (S in mm², I in A, t in s)

| Conductor / insulation | k |
|---|---|
| Copper, PVC (≤ 300 mm²) | 115 |
| Copper, XLPE/EPR | 143 |
| Aluminium, PVC | 76 |
| Aluminium, XLPE/EPR | 94 |

`python scripts/etap_calc.py cable-sc --ka 25 --time-s 0.5 --k 143`

Use the actual clearing time of the protective device (backup device time if the main device may fail is a conservative choice).

## Ampacity derating reminders

- Ambient temperature correction relative to the table base (for example 30 °C air, 20 °C ground in IEC tables). Indonesian ambient is often 35 to 40 °C in air, so derating matters.
- Grouping factor for multiple circuits in tray or duct.
- Soil thermal resistivity (IEC tables base 2.5 K·m/W for some tables, 1.5 for others, check table). Dry soil increases resistivity.
- Parallel cables must have equal length and size to share current.

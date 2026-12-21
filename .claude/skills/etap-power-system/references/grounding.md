# Ground Grid Systems (GGS) in ETAP

## Purpose

Design substation and plant grounding so that touch and step voltages during a ground fault stay below tolerable limits, and compute grid resistance and Ground Potential Rise (GPR).

## Methods in ETAP

- **IEEE 80 method** (simplified equations): for regular rectangular, L, T shaped grids in uniform soil.
- **FEM (Finite Element Method)**: arbitrary conductor layout, rods, two-layer soil, more accurate. Use for irregular grids or two-layer soil.
- IEC 61936 / EN 50522 criteria are available in newer versions for permissible touch voltage.

## Data needed

Soil resistivity measurements (Wenner 4-pin at several spacings), surface layer (crushed rock) resistivity and thickness, grid area and conductor layout, conductor size and material, rods (number, length), burial depth, fault current flowing into the grid (3I0), split factor Sf (portion of fault current that returns through earth rather than shield wires/neutrals), decrement factor Df, fault duration tf and shock duration ts, body weight criterion (50 kg or 70 kg).

## IEEE 80 key equations

Tolerable touch voltage: E_touch50 = (1000 + 1.5·Cs·ρs) · 0.116 / √ts, E_touch70 = (1000 + 1.5·Cs·ρs) · 0.157 / √ts

Tolerable step voltage: E_step50 = (1000 + 6·Cs·ρs) · 0.116 / √ts, E_step70 = (1000 + 6·Cs·ρs) · 0.157 / √ts

Surface layer derating: Cs = 1 − 0.09·(1 − ρ/ρs) / (2·hs + 0.09)

Grid current: IG = Df · Sf · 3I0. GPR = IG · Rg.

Sverak grid resistance: Rg = ρ · [1/LT + 1/√(20·A) · (1 + 1/(1 + h·√(20/A)))]

`python scripts/etap_calc.py touch-step --rho 100 --rho-s 3000 --hs 0.1 --ts 0.5 --weight 50`

`python scripts/etap_calc.py grid-r --rho 100 --area-m2 2500 --length-m 1200 --depth-m 0.6`

## Conductor size (IEEE 80 / Onderdonk)

Use ETAP's conductor sizing in GGS or the IEEE 80 equation with material constants (TCAP, αr, ρr, Tm). Copper bare is commonly 70 to 120 mm² or larger depending on fault level and duration.

## Design workflow

1. Fit soil model (uniform or two-layer) from Wenner data.
2. Start with perimeter conductor plus mesh and rods.
3. Run and compare actual touch and step with tolerable values.
4. If touch fails: reduce mesh spacing, add rods at perimeter, increase surface layer resistivity/thickness, extend grid beyond fence, reduce IG (shield wires, lower Sf).
5. Check GPR vs tolerable touch: if GPR < tolerable touch, design is generally acceptable per IEEE 80.
6. Check transferred potentials (fences, pipes, communication circuits).
